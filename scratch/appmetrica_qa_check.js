// QA-проверки интеграции AppMetrica (без запуска на устройстве).
// Запуск: node scratch/appmetrica_qa_check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const appTsx = read('App.tsx');
const html = read('index.html');
const kotlin = read('android/app/src/main/java/com/baryga/game/YandexAdsModule.kt');
const entry = fs.readFileSync(path.join(root, 'node_modules/expo/AppEntry.js'), 'utf8');
let passed = 0, failed = 0;
const log = (ok, name, extra = '') => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${extra ? ' — ' + extra : ''}`);
};
const extractFunction = (src, name) => {
  const needle = `function ${name}`;
  const start = src.indexOf(needle);
  if (start < 0) return '';
  if (name === 'trackAnalyticsEvent') {
    const end = src.indexOf('// Удалённый задаток за лот', start);
    return end > start ? src.slice(start, end).trim() : '';
  }
  return '';
};

// --- API key / initialization / package ---
const key = '3055ad86-fb3f-4ca7-b401-41f0f90024a4';
log(appTsx.includes(`apiKey: '${key}'`), 'AppMetrica API key совпадает с выданным');
log(new RegExp(`apiKey: '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'`).test(appTsx), 'API key имеет UUID-формат');
log((appTsx.match(/apiKey:\s*'/g) || []).length === 1, 'В App.tsx только один apiKey');
log((appTsx.match(/AppMetrica\.activate\(/g) || []).length === 1, 'AppMetrica.activate вызывается ровно один раз в App.tsx');
log(appTsx.includes("sessionTimeout: 120") && appTsx.includes("appVersion: '1.0.8'") && appTsx.includes('appBuildNumber: 124'), 'Параметры activate: sessionTimeout, appVersion, appBuildNumber');
log(/useEffect\(\(\) => \{\s*try \{\s*AppMetrica\.activate\(/.test(appTsx), 'activate находится в useEffect с try/catch');
log(appTsx.includes("AppMetrica.reportEvent('app_started')"), 'app_started отправляется после activate');
log(!entry.includes('StrictMode') && !fs.readFileSync(path.join(root, 'node_modules/expo/src/launch/registerRootComponent.tsx'), 'utf8').includes('<StrictMode'), 'Expo entry не оборачивает App в StrictMode');
const pkg = JSON.parse(read('node_modules/@appmetrica/react-native-analytics/package.json'));
log(pkg.version === '4.2.0', 'Установлена @appmetrica/react-native-analytics 4.2.0', pkg.version);
const libJs = read('node_modules/@appmetrica/react-native-analytics/lib/commonjs/public/appMetrica.js');
log(libJs.includes('static activate(config)') && libJs.includes('if (!activated)'), 'JS-обёртка AppMetrica использует activate и защиту от повторной активации');
log(!libJs.includes('activateWithConfig'), 'Установленная версия не использует устаревший activateWithConfig');

// --- App.tsx: whitelist + sanitizer ---
const aStart = appTsx.indexOf('const ANALYTICS_EVENTS = new Set([');
const sEnd = appTsx.indexOf('// OAuth', aStart);
let appBlock = appTsx.slice(aStart, sEnd).trim();
let esbuild = null;
try { esbuild = require('esbuild'); } catch (_) { }
if (esbuild) {
  const js = esbuild.transformSync(appBlock + '\n;globalThis.__qa = { ANALYTICS_EVENTS, sanitizeAnalyticsParams };', { loader: 'ts', format: 'cjs' }).code;
  const ctx = { globalThis: {} };
  vm.createContext(ctx);
  vm.runInContext(js, ctx);
  const { ANALYTICS_EVENTS, sanitizeAnalyticsParams } = ctx.globalThis.__qa;
  const expected = ['game_loaded','tutorial_completed','day_started','day_completed','ad_requested','ad_rewarded','ad_failed'];
  log(expected.every(e => ANALYTICS_EVENTS.has(e)) && ANALYTICS_EVENTS.size === expected.length, 'Whitelist содержит ровно 7 ожидаемых событий');
  log(!ANALYTICS_EVENTS.has('app_started') && !ANALYTICS_EVENTS.has('unknown_event'), 'Whitelist не пропускает app_started/неизвестные события из WebView');
  const clean = sanitizeAnalyticsParams({
    s: 'я'.repeat(200), n: 123, neg: -5, zero: 0, nan: NaN, inf: Infinity, boolT: true, boolF: false,
    obj: { a: 1 }, arr: [1, 2], nul: null, undef: undefined,
    k1: 1, k2: 2, k3: 3, k4: 4, k5: 5, k6: 6, k7: 7, k8: 8, k9: 9, k10: 10, k11: 11, k12: 12, k13: 13,
  });
  log(clean.s.length === 120, 'sanitizeApp обрезает строку до 120 символов');
  log(clean.n === 123 && clean.neg === -5 && clean.zero === 0 && clean.nan === undefined && clean.inf === undefined, 'sanitizeApp сохраняет только конечные числа, включая 0 и отрицательные');
  log(clean.boolT === true && clean.boolF === false, 'sanitizeApp сохраняет boolean');
  log(!('obj' in clean) && !('arr' in clean) && !('nul' in clean) && !('undef' in clean), 'sanitizeApp отбрасывает объекты/массивы/null/undefined');
  const twelve = sanitizeAnalyticsParams({ k1: 1, k2: 2, k3: 3, k4: 4, k5: 5, k6: 6, k7: 7, k8: 8, k9: 9, k10: 10, k11: 11, k12: 12, k13: 13 });
  log(Object.keys(twelve).length === 12, 'sanitizeApp ограничивает число параметров 12', String(Object.keys(twelve).length));
  log(Object.keys(sanitizeAnalyticsParams(null)).length === 0 && Object.keys(sanitizeAnalyticsParams(['x'])).length === 0, 'sanitizeApp безопасно обрабатывает null/массив');
} else {
  log(false, 'esbuild доступен для выполнения sanitizeAnalyticsParams');
}
log(/if \(data\?\.type === 'TRACK_EVENT'\)/.test(appTsx) && /if \(ANALYTICS_EVENTS\.has\(eventName\)\)/.test(appTsx), 'TRACK_EVENT проверяет eventName через whitelist');
log(/AppMetrica\.reportEvent\(eventName, sanitizeAnalyticsParams\(data\?\.params\)\)/.test(appTsx), 'TRACK_EVENT передаёт очищенные параметры в reportEvent');
log(/if \(data\?\.type === 'TRACK_EVENT'\) \{[\s\S]*?return;\s*\}/.test(appTsx), 'TRACK_EVENT завершает обработку через return (без проваливания в другие ветки)');
log(/ANALYTICS_EVENTS\.has\(eventName\)\) \{[\s\S]*?try \{[\s\S]*?AppMetrica\.reportEvent\(eventName/.test(appTsx), 'reportEvent в TRACK_EVENT обёрнут в try/catch');

// --- index.html: helper + event call sites ---
const funcSrc = extractFunction(html, 'trackAnalyticsEvent');
log(!!funcSrc, 'trackAnalyticsEvent найден в index.html');
if (funcSrc) {
  const ctx = { window: {}, JSON, Object, String, Number, Math, RegExp, console };
  vm.createContext(ctx);
  vm.runInContext(funcSrc + '\nglobalThis.__track = trackAnalyticsEvent;', ctx);
  let threw = false;
  try { ctx.__track('game_loaded'); ctx.__track('day_completed', { day: 1, income: 100 }); } catch (_) { threw = true; }
  log(!threw && !ctx.window.ReactNativeWebView, 'В браузере (без ReactNativeWebView) helper не бросает ошибку');
  let captured = [];
  ctx.window.ReactNativeWebView = { postMessage: (m) => captured.push(JSON.parse(m)) };
  ctx.__track('ad_requested', { placement: 'energy' });
  ctx.__track('day_completed', { day: 2, income: 1234, expenses: 500, profit: 734, cars_sold: 1, cars_bought: 2 });
  log(captured.length >= 2 && captured.some(m => m.type === 'TRACK_EVENT' && m.eventName === 'ad_requested' && m.params.placement === 'energy'), 'В native-окружении helper отправляет TRACK_EVENT с корректным payload');
  const dayMsg = captured.find(m => m.eventName === 'day_completed');
  log(dayMsg && typeof dayMsg.params.income === 'number' && typeof dayMsg.params.expenses === 'number' && typeof dayMsg.params.profit === 'number' && typeof dayMsg.params.day === 'number', 'Числовые параметры дохода/расхода/прибыли остаются number в JSON');
  captured = [];
  ctx.__track('test_event', { s: 'a'.repeat(200), n: 5, nan: NaN, inf: Infinity, b: true, f: false, obj: { x: 1 }, arr: [1] });
  ctx.__track('UPPER_bad');
  ctx.__track('ok_event', { v: true });
  const sanitized = captured.find(m => m.eventName === 'test_event')?.params;
  log(sanitized && sanitized.s.length === 120 && sanitized.n === 5 && sanitized.nan === undefined && sanitized.inf === undefined && sanitized.b === 1 && sanitized.f === 0 && !('obj' in sanitized) && !('arr' in sanitized), 'trackAnalyticsEvent очищает строки/числа/boolean и отбрасывает объекты/NaN');
  log(!captured.some(m => m.eventName === 'UPPER_bad') && captured.some(m => m.eventName === 'ok_event' && m.params.v === 1), 'trackAnalyticsEvent фильтрует некорректные имена событий и приводит boolean к 1/0');
  captured = [];
  ctx.__track('limit_event', { a1: 1,a2: 2,a3: 3,a4: 4,a5: 5,a6: 6,a7: 7,a8: 8,a9: 9,a10: 10,a11: 11,a12: 12,a13: 13 });
  log(Object.keys(captured.find(m => m.eventName === 'limit_event')?.params || {}).length === 12, 'trackAnalyticsEvent ограничивает число параметров 12');
  ctx.window.ReactNativeWebView = { postMessage: () => { throw new Error('bridge down'); } };
  let bridgeError = false;
  try { ctx.__track('game_loaded', { a: 1 }); } catch (_) { bridgeError = true; }
  log(!bridgeError, 'trackAnalyticsEvent глотает ошибку недоступного postMessage');
  ctx.window.ReactNativeWebView = { postMessage: 'not-a-function' };
  let badBridgeError = false;
  try { ctx.__track('game_loaded', { a: 1 }); } catch (_) { bridgeError = true; }
  log(!badBridgeError, 'trackAnalyticsEvent не падает, если postMessage не функция');
}
const callNames = [...html.matchAll(/trackAnalyticsEvent\('([a-z_]+)'/g)].map(m => m[1]);
const counts = callNames.reduce((a, n) => { a[n] = (a[n] || 0) + 1; return a; }, {});
log((counts.game_loaded || 0) === 1, 'game_loaded: ровно один вызов в index.html', JSON.stringify(counts));
log((counts.tutorial_completed || 0) === 1, 'tutorial_completed: ровно один вызов');
log((counts.day_started || 0) === 1, 'day_started: ровно один вызов');
log((counts.day_completed || 0) === 1, 'day_completed: ровно один вызов');
log((counts.ad_requested || 0) === 1, 'ad_requested: один общий вызов в requestRewardedAd');
log((counts.ad_rewarded || 0) === 2, 'ad_rewarded: ровно два вызова (energy/turbo)');
log((counts.ad_failed || 0) === 2, 'ad_failed: ровно два вызова (energy/turbo)');
log((counts.app_started || 0) === 0, 'app_started не отправляется из WebView (только из App.tsx)');
const whitelist = ['game_loaded','tutorial_completed','day_started','day_completed','ad_requested','ad_rewarded','ad_failed'];
log(Object.keys(counts).every(n => whitelist.includes(n)), 'Все события из index.html входят в whitelist');

// --- event parameters / numeric fields / ad gating ---
log(/trackAnalyticsEvent\('tutorial_completed', \{ skipped: skipped \? 1 : 0 \}\)/.test(html), 'tutorial_completed передаёт skipped числом (1/0)');
log(/trackAnalyticsEvent\('day_completed', \{\s*day: Number\(player\.day\) \|\| 1,\s*income: Math\.round\(totalIncome \+ transitIncome\),\s*expenses: Math\.round\(totalExpenses \+ detailingCost \+ transitExpense\),\s*profit: Math\.round\(netDayProfit \+ transitDelta - detailingCost\),\s*cars_sold: Number\(dailyStats\.carsSold\) \|\| 0,\s*cars_bought: Number\(dailyStats\.carsBought\) \|\| 0\s*\}\)/.test(html), 'day_completed: income/expenses/profit/cars — числа (Math.round/Number), не строки');
log(/trackAnalyticsEvent\('day_started', \{ day: nextD, level: Number\(player\.level\) \|\| 1 \}\)/.test(html), 'day_started: day и level — числа');
log(html.includes("trackAnalyticsEvent('ad_requested', { placement: String(placement) })"), 'ad_requested передаёт placement');
log(html.includes("trackAnalyticsEvent('ad_rewarded', { placement: 'energy', reward: 50 })"), 'ad_rewarded energy передаёт placement и reward');
log(html.includes("trackAnalyticsEvent('ad_rewarded', { placement: 'turbo', reward: 'buyer_call' })"), 'ad_rewarded turbo передаёт placement и reward');
log(/trackAnalyticsEvent\('ad_failed', \{ placement: 'energy', reason: String\(e\?\.message \|\| 'ad_error'\)\.slice\(0, 120\) \}\)/.test(html) && /trackAnalyticsEvent\('ad_failed', \{ placement: 'turbo'/.test(html), 'ad_failed передаёт placement и reason в обеих ветках');
const energyAwait = html.indexOf("await requestRewardedAd('energy')");
const energyRewarded = html.indexOf("trackAnalyticsEvent('ad_rewarded', { placement: 'energy'");
const turboAwait = html.indexOf("await requestRewardedAd('turbo')");
const turboRewarded = html.indexOf("trackAnalyticsEvent('ad_rewarded', { placement: 'turbo'");
log(energyAwait > 0 && energyRewarded > energyAwait && energyRewarded - energyAwait < 400, 'energy: ad_rewarded строго после await requestRewardedAd (успешное разрешение)');
log(turboAwait > 0 && turboRewarded > turboAwait && turboRewarded - turboAwait < 400, 'turbo: ad_rewarded строго после await requestRewardedAd (успешное разрешение)');
log(html.includes("if (e && e.message === 'reward_not_earned')"), 'JS распознаёт reward_not_earned как закрытие без награды');
log((html.match(/if \(e && e\.message === 'reward_not_earned'\)/g) || []).length === 2, 'Обе ветки (energy/turbo) обрабатывают reward_not_earned отдельно');
log(appTsx.includes("errorCode === 'E_DISMISSED' || /dismissed without reward/i.test(errorMessage)"), 'App.tsx нормализует E_DISMISSED → reward_not_earned');
log(appTsx.includes("? 'reward_not_earned'") && appTsx.includes(": (errorCode || errorMessage || 'ad_error')"), 'App.tsx передаёт в HTML короткий код ошибки/нормализованный reason');
const showAdKotlin = kotlin.slice(kotlin.indexOf('private fun showAd'));
log((showAdKotlin.match(/promise\.resolve\(true\)/g) || []).length === 2, 'Kotlin: resolve(true) в showAd только в ветках с rewarded=true');
log(/if \(rewarded\) \{[\s\S]*?promise\.resolve\(true\)/.test(kotlin) && /onRewarded[\s\S]*?rewarded = true/.test(kotlin), 'Kotlin: награда выдаётся только после onRewarded, затем onAdDismissed');
log(html.includes('onRewarded: (isRewarded) =>') && html.includes('if (isRewarded) done(resolve, true);') && html.includes("else done(reject, new Error('reward_not_earned'));"), 'Web: resolve только при onRewarded(true), иначе reward_not_earned');
log((html.match(/trackAnalyticsEvent\('game_loaded'\)/g) || []).length === 1, 'game_loaded вызывается из одного useEffect');
log((html.match(/\bnextDay\(\)/g) || []).length === 1, 'nextDay() вызывается один раз (day_started без дублирования)');
log(html.includes("const handleCompleteTutorial = (skipped = false)") && html.includes("trackAnalyticsEvent('tutorial_completed', { skipped: skipped ? 1 : 0 })"), 'tutorial_completed пишется в общем обработчике завершения/пропуска обучения');
log(!/trackAnalyticsEvent\(/.test(appTsx), 'App.tsx не вызывает HTML-helper напрямую (события идут через мост)');
log(appTsx.includes('const ANALYTICS_EVENTS = new Set([') && appTsx.includes('const sanitizeAnalyticsParams'), 'App.tsx содержит whitelist и sanitizer');

// --- sync ---
const asset = read('android/app/src/main/assets/index.html');
const site = read('site/play/index.html').replace(/\r\n/g, '\n');
const normRoot = html.replace(/\r\n/g, '\n');
log(asset.includes('function trackAnalyticsEvent') && asset.includes('trackAnalyticsEvent("day_completed"') && asset.includes('trackAnalyticsEvent("ad_rewarded", { placement: "energy"') && asset.includes('trackAnalyticsEvent("ad_failed", { placement: "turbo"'), 'android assets index.html содержит актуальную analytics-интеграцию');
log(site === normRoot, 'site/play/index.html синхронизирован с корнем');
log(read('src/assets/htmlContent.ts').includes('trackAnalyticsEvent'), 'src/assets/htmlContent.ts содержит analytics-helper');

console.log(`\nAPPPMETRICA QA: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
