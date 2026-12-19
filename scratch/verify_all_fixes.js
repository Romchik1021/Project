#!/usr/bin/env node
/**
 * Актуальный релизный чек-лист «Барыга: Автоимперия».
 *
 * Проверяет состояние index.html и собранных артефактов, а также прогоняет
 * ключевые игровые инварианты в изолированной VM (без браузера).
 *
 * Запуск: node scratch/verify_all_fixes.js
 * Выход: 0 — всё зелёное, 1 — есть падения.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('index.html');

const results = [];
function check(name, fn) {
  let ok = false;
  let note = '';
  try {
    const r = fn();
    if (r && typeof r === 'object') {
      ok = Boolean(r.ok);
      note = r.note || '';
    } else {
      ok = Boolean(r);
    }
  } catch (err) {
    ok = false;
    note = err.message;
  }
  results.push({ name, ok, note });
}

const has = (s) => html.includes(s);
const lacks = (s) => !html.includes(s);
const countMatches = (re) => (html.match(re) || []).length;

// ─────────────────────────── Туториал ───────────────────────────
check('Туториал: изоляция банка', () => /addBankRecord = \(type[\s\S]{0,220}tutorialActiveRef\.current\) return;/.test(html));
check('Туториал: изоляция опыта', () => /const addXP = \(amount\) => \{[\s\S]{0,180}tutorialActiveRef\.current\) return;/.test(html));
check('Туториал: изоляция достижений', () => /checkAchievements = \(type[\s\S]{0,180}tutorialActiveRef\.current\) return;/.test(html));
check('Туториал: сохранение заблокировано', () => /const curPlayer = playerRef\.current \|\| player;[\s\S]{0,220}tutorialActiveRef\.current\) return(?: false)?;/.test(html));
check('Туториал: покупка без списания', () => has('cash: tutorialActive ? p.cash : p.cash - finalPrice'));
check('Туториал: история банка восстанавливается', () => has('if (tutorialHistoryRef.current) {'));
check('Туториал: финальное сохранение', () => has('persistSoon(150);'));
check('Туториал: капитал по сложности при потере снимка', () => has('isFreshRun') && has('tier ? tier.cash : 90000'));
check('Туториал: шаг замера после проверки города', () => /if \(!canInspectPhysicalCar\) \{\s*showPush\('Осмотр недоступен'[\s\S]{0,400}?\}\s*if \(tutorialStep === 'STEP_3_INSPECT'\)/.test(html));

// ─────────────────────── Цена учебной сделки ───────────────────────
check('Цена 65 000: единая константа', () => has('const TUTORIAL_DEAL_PRICE = 65000'));
check('Цена 65 000: лот использует константу', () => has('const baseAsking = TUTORIAL_DEAL_PRICE'));
check('Цена 65 000: модалка использует константу', () => countMatches(/formatNumber\(TUTORIAL_DEAL_PRICE\)/g) >= 3);
check('Цена 65 000: нет захардкоженных 65 000 в модалке', () => !/Продать за 65 000/.test(html));

// ─────────────────────── Имена и клички ───────────────────────
check('Клички: без автомобильного сленга', () => !has("'Турбо', 'Кабан', 'Коленвал'") && !has("'Кабан', 'Чайзер', 'Марковник'") && !has("'Саня «Кабан»'"));
check('Клички: нейтральный пул позывных', () => has('const CALLSIGNS = [') && has("'Коммерсант'") && has("'Север'"));
check('Имя обязательно, кличка — нет', () => has('Кличка (необязательно)') && has("setNickname('')") && has("firstName.trim() || 'Перекуп'"));
check('Регистрация не подставляет кличку по умолчанию', () => has("const [nickname, setNickname] = useState('');"));

// ─────────────────────── Правки по ревью геймплея ───────────────────────
check('МРЭО: легендарный номер без частичной прокрутки', () => has('const isLegendaryPlate') && has("if (mode !== 'all' && isLegendaryPlate)"));
check('МРЭО: снятый знак возвращается в сейф', () => has('buildReturnedPlateEntry') && has('canReturnOldPlate'));
check('МРЭО: предупреждение о полном сейфе', () => has('утерян: в сейфе нет свободной ячейки'));
check('Органолептика: промах искажает вердикт', () => has('const organolepticMiss') && has('Показался разнотон (на глаз)') && has('Заводской глянец (на глаз)'));
check('Органолептика: усталость глаз', () => has('Глаза замылились'));
check('Органолептика: продавец теряет терпение', () => has('Продавец нервничает'));
check('Торг: сомнительный довод даёт половину скидки', () => has('isUncertainArg ? 0.5 : 1'));
check('Торг: ложная тревога получает отпор', () => has('Глазомер тебя подвёл'));
check('Осмотр: чистый вердикт снимает старый дефект', () => has('defects.splice(staleIdx, 1)'));
check('Юр-проверки: тир 1 только ГИБДД', () => has("verifiedDefects.push('legal')") && has("verifiedDefects.push('duplicate_title')"));
check('Юр-проверки: тир 2 РСА и залог', () => has("verifiedDefects.push('rsa_claim')") && has("verifiedDefects.push('pledge')"));
check('Юр-проверки: тир 3 антифрод', () => has("verifiedDefects.push('vin_mismatch')") && has("verifiedDefects.push('engine_swap')"));
check('Юр-проверки: без каскада tier >=', () => lacks('if (tier >= 1 && c.hidden.hasLegalBan'));
check('Юр-проверки: отметка конкретного тира', () => has('legalCheckedTiers: updatedTiers'));
check('Перки: «Глаз-алмаз» спасает от промаха', () => has('eyeSavesMiss') && has('eyeLevel * 0.15'));
check('Перки: «IT-Диагност» усиливает кодирование', () => has('prosItBoost') && has('IT-Диагност'));
check('Перки: «Аукционист» влияет на джекпот', () => has('auctionLuck * 0.02'));
check('Перки: описания совпадают с кодом', () => has('Скидка -10% за ранг на платные базы') && has('+15% за ранг к оплате сервисных заказов'));
check('Ачивки: ultrasound_pro вызывается', () => has("checkAchievements('ultrasound_pro')"));
check('Ачивки: accountant вызывается', () => has("checkAchievements('accountant')"));
check('Ачивки: коллекционер считается за всё время', () => has('(player.collectedCars || []).length >= 105') && has('collectedCars: []'));
check('Перки: Шеф Гаража экономит энергию на ремонте', () => has('bossEnergyCut'));
check('Перки: Шеф Гаража даёт +15% с сервисных заказов', () => has('bossProfitMul'));
check('Перки: скидку на ремонт даёт только Механик', () => lacks('garage_boss * 0.15'));
check('Ачивки: награды сбалансированы', () => has("reward: 60000, xp: 300") && has("reward: 10000000, xp: 5000") && has("reward: 40000, xp: 140") && has("reward: 30000, xp: 160") && has("reward: 20000, xp: 90"));
check('Торг: компактные кнопки без прокрутки', () => has('Нал −5%') && has('Аргументы дефектов ·') && lacks('overflow-x-auto no-scrollbar text-[11px]'));
check('Торг: суммы в чате кратны 500', () => has('const discountAmount = roundPrice') && has('const mkOffer'));
check('Оборудование: цена кнопки совпадает со списанием', () => has('function EquipBuyButton') && has('Number(price).toLocaleString()'));
check('Оборудование: блокировка по уровню видна', () => has('locked ? `Ур. ${minLvl}`'));
check('РСА-карточка: учитывает отмеченные выплаты РСА', () => has("const hasRsaMarked = knownLegal.includes('rsa_claim')") && has('markedRsaCount'));
check('Ачивка «Феникс» требует реальный ремонт', () => has('car.hasRealRepair === true') && countMatches(/hasRealRepair: true/g) >= 6);
check('Продажа: кнопка учитывает ништяк', () => has('incomingCall.currentOffer + (incomingCall.car.easterEgg'));
check('Покупатель не перезванивает после отказа', () => has('rejectedBuyers'));
check('Соцсети: «Нельзяграм» убрана', () => lacks('Нельзяграм'));
check('Навар дня считается по сделкам', () => has('dealProfit: (prev.dealProfit || 0) + totalDealProfit'));
check('Тосты не перекрывают шапку', () => has('top-[76px]'));
check('Стетоскоп: нужен купленный цех', () => has('player.level >= 2 && (player.equipment?.garageTier || 0) >= 1'));
check('Эмульсия не выдаётся за стук вкладышей', () => has("car.engineDefect === 'rod_knock')) return 'rod_knock';") && lacks("hidden.engineSmoke)) return 'rod_knock';"));
check('Щуп: эмульсия идёт в дефекты и отчёт', () => has("defects.push('smoke')") && has("knownDefects?.includes('smoke')"));
check('OBD 2–3: косвенный признак эмульсии', () => has('smokeHintChance') && has("P0171 (бедная смесь): косвенный признак"));
check('Юр-проверка: нарушения только по отметкам', () => has('if (findings.fsspBan) {') && lacks('findings.fsspBan || caseData.isFsspBanned'));
check('Юр-проверка: пропуски дают претензию', () => has("missedIssues.push('legal_ban')") && has('missedLegal: Array.from'));
check('СМС-претензии после продажи', () => has('isSmsClaim') && has("scandal.problem === 'pledge'"));
check('Банк: отступ у фильтров', () => has('mt-2.5 flex flex-wrap gap-1.5'));
check('Юр-карточки: только отмеченные нарушения', () => has("knownLegal.includes('legal')") && has('Проверено ✓'));
check('Скрытые юр-дефекты не подмешиваются', () => lacks("if (car.hidden?.hasPledge) set.add('pledge')") && lacks("if (isTier3Checked)"));
check('Гараж: залог только по отметке', () => has("const hasPledge = (selectedCar.knownDefects || []).includes('pledge')"));
check('Толщиномер: цифровой — мини-игра, Коршун — клик', () => lacks('if (ownedGaugeTier >= 1)') && has('if (ownedGaugeTier >= 2)') && has('Калибровка толщиномера'));
check('Экономика: XP за сделку зависит от класса', () => has('DEAL_XP_BY_TIER[car.tier]') && has('luxury: 250'));
check('Экономика: кривая XP сглажена', () => has('100 * Math.pow(lvl, 1.15)'));
check('Экономика: маркет гейтится по уровню', () => has('MARKET_TIER_UNLOCK') && has('getAllowedMarketCategories(playerLevel)'));
check('Прокачка: SP закрывает 10 из 11 перков', () => has('milestoneBonus'));
check('Оборудование: OBD2 видит затёртые ошибки', () => has("hasErasedErrors && !defectsFound.includes('erased_errors')"));
check('Оборудование: «Коршун» точен при промахе', () => has('ultraPrecise'));
check('Оборудование: лестница уровней открытия', () => has("garageTier', 2, EQUIP_PRICES.garageTier[2], 5") && has("garageTier', 3, EQUIP_PRICES.garageTier[3], 8"));
check('Ремонт: слесарные работы требуют цех', () => has('const ensureRepairWorkshop') && countMatches(/if \(!ensureRepairWorkshop\(\)\) return;/g) >= 4);
check('Ремонт: статус «на стороне» показан в UI', () => has('стороннее СТО') && has('+35–40%'));
check('Экономика: потолки наценки снижены по классам', () => has('business: 9') && has('luxury: 9'));
check('Экономика: стоянка зависит от стоимости авто', () => has('Math.round(carValue * 0.0008)'));
check('Экономика: уступка продавца ограничена', () => has('budget: 0.82') && has('budget: 0.12') && has('baseAsking * 0.70'));
check('Торг: «Набить цену» — риск 50/50', () => has('newOffer * 1.08') && has('Набить цену (риск)'));
check('Коллекция: контейнерные авто учитываются', () => has('registerCollectedCar(ownedCar)') && has('const registerCollectedCar'));
check('Версия UI совпадает с конфигом', () => has("APP_VERSION = '1.0.8'") && has('APP_VERSION_CODE = 124') && has('v{APP_VERSION}') && lacks('v1.0.5'));
check('Dev: названия перков из SKILLS_DB', () => has('SKILLS_DB.find(s => s.key === key)') && has('SKILLS_DB.find(s => s.key === perkKey)'));
check('OBD: безопасный доступ к hidden', () => has('activeCar.hidden?.hasErasedErrors') && lacks('activeCar.hidden.hasErasedErrors'));
check('Ремонт: цена привязана к приросту оценки', () => has('function getBodyRepairQuote') && has('valueGain * 0.9') && has('getBodyRepairQuote(targetCar'));
check('Карты: ставка списывается и при выигрыше', () => has('p.cash - 5000 + prize'));
check('Брони: выплата вне setGarage-апдейтера', () => has('getReservedSalesForNight(closingGarage, nextD)') && lacks('const reservedToSell = (garageRef.current || garage || []).filter'));
check('Деньги: обработчики защищены локом', () => has('const acquirePlateLock') && countMatches(/tryAcquireActionLock/g) >= 25);
check('Фриланс: выплата в UI совпадает с начислением', () => has('function getFreelancePayout') && countMatches(/getFreelancePayout\(order, player\)/g) >= 3);
check('Стетоскоп: вердикт фиксируется один раз', () => has('if (engineInspection.completed) return;') && has('const verdictCorrect'));
check('Стетоскоп: неверный вердикт не пишет дефект', () => has('if (!verdictCorrect)') && lacks("showPush('Диагностика: Не подтвердилось', 'Характер акустического шума"));
check('Цены: округление в сделках с авто', () => has('function roundPrice') && has('roundPrice(Math.max(0, offer - reservedDeposit) + eggBonus)'));
check('Расходы: аренда, кофе и стоянка без округления', () => has('yard: 150') && has('COFFEE_PRICE: 800') && has('HOLDING_FEE_PER_CAR: 50') && has('Math.round(carValue * 0.0008)'));
check('Контейнер: город = порт аукциона', () => has("city: portCity || 'Владивосток'") && countMatches(/manifest\?\.portCity/g) >= 3);
check('Торг: использованные фразы блокируются', () => has('disabled={isUsed}') && has('incomingCall.usedTactics.includes(tactic.key)'));
check('Торг: «нет истории» снижает оффер', () => has('Math.round(newOffer * 0.97)'));
check('Дефекты: ключи двигателя в словаре', () => has("valves_slack: 'Двигатель") && has("rod_knock: 'Двигатель") && has("chain: 'Двигатель"));
check('Уведомления: открытие шторки сбрасывает счётчик', () => has('const openNotificationDrawer') && has('markAllNotificationsRead();'));
check('Кнопка продажи: формат по настройке', () => has('settings.compactNumbers ? formatCompactNumber(incomingCall.currentOffer + (incomingCall.car.easterEgg'));
check('Туториал: шаг 3 без обещания толщиномера', () => lacks('Тыкай толщиномером') && has('Оценить деталь взглядом'));
check('Гараж: обрезка цены объясняется игроку', () => has('Цена скорректирована'));
check('Номер: приоритет установленного из МРЭО', () => has('if (car.customPlate) return car.customPlate;'));
check('МРЭО: пишет номер во все поля модов', () => has('customPlate: plateItem.fullText') && has('hasCoolPlate: true') && has('plate: plateItem.fullText'));
check('Гараж: номер через единый геттер', () => has('const plateName = getCarPlateNumber(targetCar)') && has('const plateName = getCarPlateNumber(selectedCar)'));

// ─────────────────────── Ориентация и вёрстка ───────────────────────
check('Ориентация: app.json default', () => JSON.parse(read('app.json')).expo.orientation === 'default');
check('Ориентация: манифест user', () => /screenOrientation="user"/.test(read('android/app/src/main/AndroidManifest.xml')));
check('Вёрстка: фолбэк dvh', () => has('@supports not (height: 100dvh)'));
check('Вёрстка: сжатие flex-детей', () => has('.app-root-shell>*'));
check('Вёрстка: truncate сжимается', () => has('.truncate {'));
check('Вёрстка: главный экран прокручивается', () => has('overflow-y-auto overflow-x-hidden select-none hub-screen'));

// ─────────────────────────── Логистика ───────────────────────────
check('Логистика: авто в пути не занимает бокс', () => has("if (car.logisticsStatus === 'in_carrier_delivery') return false;"));
check('Логистика: амнистия учитывает входящие', () => has('getBranchFreeSlotsWithIncoming(branchesRef.current || branches, garageRef.current || garage, deliveriesRef.current || deliveries'));

// ─────────────────────────── Экономика ───────────────────────────
check('Рынок: порог заморозки по уровню', () => has('function calculateDealExposure(car, sellingPrice, baseCost, playerLevel = 1)') && has('function getListingLeadDays(car, playerLevel = 1, homeCluster = \'\', deterministic = false)') && has('exposure.isFrozen'));
check('Гараж: нижняя граница цены', () => has('Math.max(parsed, analysis.minSellFloor)'));
check('Рынок: брони не выпадают из ротации', () => has('c.isDepositPaid || (!c.isBlocked && Math.random() > 0.20)'));
check('Опыт: начисление от актуального состояния', () => has('(Number(p.xp) || 0) + amount'));
check('Достижения: опыт через addXP', () => has('if (xpBonus > 0) addXP(xpBonus);'));

// ─────────────────────── Диагностика автомобиля ───────────────────────
check('Диагностика: единый резолвер неисправности', () => has('function resolveEngineFault(car)'));
check('Диагностика: узлы двигателя', () => has('function engineFaultAtNode(car, nodeKey)'));
check('Диагностика: нормализатор', () => has('function syncCarDiagnostics(car)'));
check('Диагностика: применяется к лотам', () => has('return syncCarDiagnostics(builtCar);'));
check('Диагностика: применяется к контейнерам', () => has('return syncCarDiagnostics(containerCar);'));
check('Диагностика: применяется при загрузке', () => countMatches(/\.map\(syncCarDiagnostics\)/g) >= 2);
check('Диагностика: осциллограф читает неисправность', () => has('isDefect={Boolean(engineFaultAtNode(activeCar, engineInspection.selectedNode))}'));
check('Диагностика: нет чтения устаревшего флага', () => !/engineInspection\.hasDefectAtCurrentNode\s*\?/.test(html));

// ─────────────────────────── Чистота кода ───────────────────────────
const dead = ['getCarTransportCost', 'getFlightRealTime', 'getTrainRealTime', 'getPoputkaRealTime', 'formatGoalValue', 'getDefectUserPrompt', 'getDefectBadgeLabel', 'getZoneBadgeClass'];
check('Мёртвый код удалён', () => ({ ok: dead.every(n => !new RegExp('\\b' + n + '\\b').test(html)), note: dead.filter(n => new RegExp('\\b' + n + '\\b').test(html)).join(', ') }));
check('Нет отладочных маркеров', () => !/\bFIXME\b|\bdebugger\b|console\.log\(|window\.confirm/.test(html));
check('Нет остатков «13 зон»', () => !/13 зон|13 элементов/.test(html));
check('Протокол ЛКП в гараже', () => has('title="Протокол замеров ЛКП"'));
check('Вердикт по номеру ДВС скрыт до очистки', () => has("!diagnosticGame.grimeCleaned ? 'НЕ ПРОВЕРЕНО'"));
check('Текст финала без обещания навара', () => lacks('с наваром!»') && has('не переносятся'));

// ─────────────────────── Собранные артефакты ───────────────────────
check('Бандл: htmlContent.ts == android asset', () => {
  const bundle = read('src/assets/htmlContent.ts');
  let body = bundle.slice('export const htmlContent = '.length).trim();
  if (body.endsWith(';')) body = body.slice(0, -1);
  const prod = JSON.parse(body);
  return { ok: prod === read('android/app/src/main/assets/index.html'), note: 'размеры: bundle=' + prod.length };
});
check('Бандл: Babel не попадает в прод', () => !read('src/assets/htmlContent.ts').includes('vendor/babel.min.js'));

// Свежесть бандла: в нём должны быть маркеры последних правок (ASCII, т.к. esbuild экранирует кириллицу)
check('Бандл: синхронизация диагностики внутри', () => {
  const raw = read('src/assets/htmlContent.ts');
  let body = raw.slice('export const htmlContent = '.length).trim();
  if (body.endsWith(';')) body = body.slice(0, -1);
  const prod = JSON.parse(body);
  return {
    ok: prod.includes('syncCarDiagnostics(builtCar)') &&
      prod.includes('engineFaultAtNode') &&
      !prod.includes('getFlightRealTime') &&
      !prod.includes('getZoneBadgeClass') &&
      (prod.match(/InspectionBlueprintProtocol/g) || []).length >= 3 &&
      (prod.match(/grimeCleaned/g) || []).length >= 4,
    note: 'маркеры последних правок'
  };
});

// ─────────────────────── Инварианты в VM ───────────────────────
function runVmChecks() {
  let ts;
  try {
    ts = require('typescript');
  } catch (_) {
    return { ok: false, note: 'typescript не установлен — пропущено' };
  }
  const tag = '<script type="text/babel">';
  const jsx = html.slice(html.indexOf(tag) + tag.length, html.lastIndexOf('</script>'));
  const code = ts.transpileModule(jsx, {
    compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None }
  }).outputText;
  const names = ['generateCarLot', 'generateTutorialCheburekLot', 'resolveEngineFault', 'engineFaultAtNode', 'syncCarDiagnostics', 'generateRandomCallsign'];
  const appended = code + '\n;globalThis.__E=(function(){var o={},n=' + JSON.stringify(names) + ';for(var i=0;i<n.length;i++){try{o[n[i]]=eval(n[i])}catch(e){}}return o})();';
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, addEventListener() {}, removeEventListener() {}, appendChild() {}, setAttribute() {}, getAttribute() { return null; }, querySelector() { return el(); }, querySelectorAll() { return []; }, getBoundingClientRect() { return { top: 0, left: 0, width: 1, height: 1, right: 1, bottom: 1 }; }, closest() { return null; }, dataset: {}, textContent: '' });
  const noop = () => {};
  const store = {};
  function Base(props) { this.props = props || {}; this.state = {}; }
  Base.prototype.setState = function (u) { this.state = Object.assign({}, this.state, u); };
  Base.prototype.render = () => null;
  const ReactStub = { Component: Base, PureComponent: Base, createElement: () => ({ props: {} }), Fragment: 'F', memo: (f) => f, useState: (v) => [typeof v === 'function' ? v() : v, noop], useEffect: noop, useRef: (v) => ({ current: v }), useMemo: (f) => f(), useCallback: (f) => f, useLayoutEffect: noop, useReducer: (r, i) => [i, noop], useContext: () => ({}), createContext: () => ({ Provider: () => null }), forwardRef: (f) => f, createRef: () => ({ current: null }), cloneElement: (e) => e, isValidElement: () => true, Children: { map: (c, f) => [].concat(c).map(f), toArray: (c) => [].concat(c), count: (c) => [].concat(c).length } };
  const ctx = {
    console: { log: noop, warn: noop, error: noop, info: noop, debug: noop },
    React: ReactStub, ReactDOM: { createRoot: () => ({ render: noop }), render: noop },
    document: { getElementById: () => el(), createElement: () => el(), querySelector: () => el(), querySelectorAll: () => [], addEventListener: noop, removeEventListener: noop, body: el(), head: el(), documentElement: el(), hidden: false, visibilityState: 'visible', createTextNode: () => ({}) },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }, clear() {}, key: () => null, length: 0 },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    navigator: { userAgent: 'node', vibrate: noop, maxTouchPoints: 0 },
    location: { href: 'x', reload: noop },
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    addEventListener: noop, removeEventListener: noop,
    AudioContext: function () { return { createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, value: 0 } }), createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, value: 0 } }), destination: {}, currentTime: 0, state: 'running', resume: () => Promise.resolve() }; },
    Audio: function () { return { play: noop, pause: noop, addEventListener: noop }; },
    fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }),
    btoa: (s) => Buffer.from(s).toString('base64'), atob: (s) => Buffer.from(s, 'base64').toString(),
    alert: noop, confirm: () => true, prompt: () => '',
    Math, Date, JSON, Intl, Number, String, Array, Object, Boolean, Error, TypeError, Map, Set, WeakMap, Symbol, Promise, RegExp, isNaN, isFinite, parseFloat, parseInt, encodeURIComponent, decodeURIComponent,
    Blob: function () {}, URL, Uint8Array, Float32Array, Int32Array, ArrayBuffer, TextEncoder, TextDecoder,
    crypto: { randomUUID: () => 'u' },
    HTMLElement: function () {}, HTMLCanvasElement: function () {}, CanvasRenderingContext2D: function () {}, Image: function () { return { addEventListener: noop }; }, URLSearchParams,
    MutationObserver: function () { this.observe = noop; this.disconnect = noop; },
    matchMedia: () => ({ matches: false, addEventListener: noop }), getComputedStyle: () => el(),
    devicePixelRatio: 2, innerWidth: 400, innerHeight: 800, scrollTo: noop, scrollX: 0, scrollY: 0
  };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
  const vm = require('vm');
  vm.createContext(ctx);
  vm.runInContext('Math.random=(function(){var s=2026;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();', ctx);
  vm.runInContext(appended, ctx, { filename: 'game-verify.js' });
  const E = ctx.__E;

  let phantom = 0;
  let missing = 0;
  let idempotent = true;
  const MECH = ['P0300', 'P0016', 'P0301', 'P0302', 'P0303', 'P0304'];
  for (let i = 0; i < 80; i++) {
    const car = E.generateCarLot(i + 1, 'Москва');
    const fault = E.resolveEngineFault(car);
    const codes = (car.obdErrors || []).map((e) => e.code);
    const scoring = Boolean(car.hidden && car.hidden.cylinderScoring && car.hidden.cylinderScoring.some(Boolean));
    const noEcu = Boolean(car.isClassicCarb || car.mechanicalDefect) || car.hasEcu === false;
    if (codes.includes('P0300') && !(fault === 'rod_knock' || scoring)) phantom++;
    if (codes.includes('P0016') && !(fault === 'chain' || fault === 'bearing')) phantom++;
    if (!noEcu && (fault === 'rod_knock' || scoring) && !codes.includes('P0300')) missing++;
    if (!noEcu && (fault === 'chain' || fault === 'bearing') && !codes.includes('P0016')) missing++;
    const s2 = E.syncCarDiagnostics(car);
    if (JSON.stringify((s2.obdErrors || []).map((e) => e.code)) !== JSON.stringify(codes)) idempotent = false;
  }
  const lot = E.generateTutorialCheburekLot('Москва');
  const nodeOk =
    E.engineFaultAtNode({ hidden: { engineFault: 'lifters' } }, 'gbc') === true &&
    E.engineFaultAtNode({ hidden: { engineFault: 'lifters' } }, 'block') === false &&
    E.engineFaultAtNode({ hidden: { engineFault: 'rod_knock' } }, 'block') === true &&
    E.engineFaultAtNode({ hidden: { engineFault: 'chain' } }, 'timing') === true &&
    E.engineFaultAtNode({ hidden: { engineFault: 'bearing' } }, 'pulley') === true &&
    E.engineFaultAtNode({ hidden: { engineFault: 'normal' } }, 'block') === false;

  // Имена: без сленга, в пределах лимита, допустимый формат
  const slang = /Кабан|Коленвал|Толщиномер|Масложор|Чайзер|Марковник|Без-Шпакли|Скрутчик|Дядя|Батя/;
  let nameBad = 0;
  let withNick = 0;
  for (let i = 0; i < 150; i++) {
    const s = E.generateRandomCallsign();
    if (typeof s !== 'string' || s.length > 18 || slang.test(s) || !/^[А-ЯЁа-яё]+( «[А-ЯЁа-яё\-]+»)?$/.test(s)) nameBad++;
    if (s.includes('«')) withNick++;
  }

  return {
    ok: phantom === 0 && missing === 0 && idempotent && lot.askingPrice === 65000 && nodeOk && nameBad === 0 && withNick > 0,
    note: `фантомы=${phantom}, пропуски=${missing}, идемпотентность=${idempotent ? 'ok' : 'нет'}, лот=${lot.askingPrice}, узлы=${nodeOk ? 'ok' : 'нет'}, имена=${nameBad === 0 ? 'ok' : nameBad + ' брак'}`
  };
}
check('VM: учебный лот 65 000 и синхронизация дефектов', runVmChecks);

check('Коршун: мгновенный замер, цифровой — мини-игра', () => has('if (ownedGaugeTier >= 2)') && lacks('if (ownedGaugeTier >= 1)'));
check('Мёртвый код удалён', () => lacks('const probeZone = (zoneKey)') && lacks('canUseEngineStethoscopeInfo'));
check('Претензии покрывают все типы нарушений', () => ["pledge","duplicate_title","rsa_claim","fake_seller","engine_swap","twisted_odo","legal_ban","vin_cut"].every(p => has("scandal.problem === '" + p + "'")));
check('Версия релиза 1.0.8 (124)', () => has('APP_VERSION_CODE = 124') && has('v{APP_VERSION}'));

check('Схема кузова не раскрывает незамеренные дефекты', () => lacks('const status = carParts[zoneId]?.status') && has('if (!val) {'));
check('Сводка кузова не врёт без замеров', () => lacks('probedCount > 0 || (car?.paint'));
check('Гараж: нижние действия не в 3 колонки', () => has('grid grid-cols-2 gap-2') && has('col-span-2 h-12 px-3'));

check('Реклама: звонки не идут во время ролика', () => has('adPausedRef.current') && has('if (adPausedRef.current) return false;'));
check('Реклама: турбо закрывается после ролика', () => has("await requestRewardedAd('turbo')") && has('setTurboModalCar(null)'));

check('Энергетик: дневной лимит в ref', () => has('energyDrinksTodayRef.current >= limit') && has('energyDrinksTodayRef.current += 1'));
check('Реклама: звонки блокируются до закрытия', () => has('if (adPausedRef.current) return false;'));

check('Реклама: таймаут не 15 секунд', () => lacks("ad_timeout')), 15000") && has('300000'));

check('Энергетик: офлайн-фолбэк', () => has('AD_ENERGY_FALLBACK_PRICE') && has('handleBuyEnergyDrinkFallback') && has('handleEnergyDrinkClick'));

check('Турбо: офлайн-фолбэк', () => has('TURBO_FALLBACK_PRICE') && has('handleTurboFallback'));

check('Штрафы: один скандал на сделку', () => has('let saleScandalQueued = false') && has('!saleScandalQueued && claimCandidates.length'));
check('Штрафы: без побочных эффектов в updater', () => has('dueScandals.forEach(scandal =>') && has('setPendingScandals(remainingScandals)'));

check('Штрафы: дубли претензий отсекаются', () => has('seenScandalKeys') && has('claimKey'));

check('Кузовной цех: без внутренней прокрутки', () => lacks('max-h-36') && has('Восстановить всё в завод'));

check('Гараж: модалка на всю ширину', () => has("isModal ? 'max-w-none pb-10 pt-1'") && has('overflow-y-auto px-0 pt-3'));

check('Слабые устройства: low-end режим', () => has('low-end-performance') && has("classList.add('low-end')") && has('requestIdleCallback'));
check('Слабые устройства: сплэш ждёт React', () => has('__dismissGameSplash?.()') && has('9000'));

check('Светлая тема: контраст кнопок', () => has('theme-light button[class*="from-blue-6"]') && has('theme-light .overlay-solid'));
check('Светлая тема: тёмная карточка улова', () => has('deal-share-card') && has('theme-light .deal-share-card'));
check('Гараж: цена с разделителем', () => has('inputMode="numeric"') && has("toLocaleString('ru-RU')"));
check('Антифрод: один скролл', () => has('max-h-[92vh] overflow-y-auto custom-scrollbar bg-slate-900 border border-amber-500/50'));

check('Центр уведомлений: настройки', () => has('baryga_notification_settings_v1') && has('NOTIF_TYPE_META') && has('isNotifSettingsOpen') && has('visibleNotifications'));
check('Центр уведомлений: все события', () => lacks("parsed.filter(n => isImportantNotification") && has('setNotifications(prev => {'));

// ─────────────────────────── Итог ───────────────────────────
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.note ? '  [' + r.note + ']' : ''}`);
}
console.log('\nИтог: ' + (results.length - failed) + ' из ' + results.length + ' проверок пройдено.');
if (failed) {
  console.log('Есть падения — релиз блокировать.');
  process.exit(1);
}
console.log('Все проверки зелёные.');
