// Этап 6: реальные UI-сценарии в headless Edge через CDP (не Android).
// Запуск: node scratch/stage6_browser_e2e_test.js
// Сервер статики поднимается временно на 127.0.0.1:8127; используются только временные профили.
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path'); const http = require('http'); const os = require('os');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const WEB_ROOT = path.resolve(__dirname, '..', 'site', 'play');
const HTTP_PORT = 8127;
const SAVE_KEY = 'baryga_ultimate_v18_save';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
function check(name, cond, extra = '') { results.push({ name, ok: !!cond, extra }); if (!cond) console.log('FAIL:', name, extra); else console.log('PASS:', name); }
function startServer() {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/play' || p === '/play/') p = '/play/index.html';
      if (p.startsWith('/play/')) p = p.slice(5);
      const file = path.join(WEB_ROOT, p.replace(/^\/+/, ''));
      if (!file.startsWith(WEB_ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); res.end('not found'); return; } res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' }); res.end(data); });
    }).listen(HTTP_PORT, '127.0.0.1', () => resolve(srv));
  });
}
async function openBrowser({ port, save, label }) {
  const profile = path.join(os.tmpdir(), 'edge-stage6-' + label + '-' + Date.now()); fs.mkdirSync(profile, { recursive: true });
  const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--window-size=430,900', 'about:blank'], { stdio: 'ignore' });
  let list = null; for (let i = 0; i < 80; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break; } catch (_) { } await sleep(250); }
  if (!list) throw new Error('CDP not ready ' + label);
  const page = list.find(t => t.type === 'page'); const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map(); const exceptions = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'EXCEPTION'); };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error('eval: ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text)); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__pageErrors=[]; window.addEventListener('error', e => window.__pageErrors.push(String(e.message||e.error))); window.addEventListener('unhandledrejection', e => window.__pageErrors.push('REJ:'+String(e.reason)));` });
  if (save) {
    const inj = `(() => { try { localStorage.setItem(${JSON.stringify(SAVE_KEY)}, ${JSON.stringify(JSON.stringify(save))}); localStorage.setItem('reseller_tutorial_completed','true'); localStorage.setItem('auto_empire_tutorial_completed','true'); } catch(_) {} })();`;
    const added = await send('Page.addScriptToEvaluateOnNewDocument', { source: inj });
    var saveInjectionId = added?.result?.identifier;
  }
  await send('Page.navigate', { url: `http://127.0.0.1:${HTTP_PORT}/play/` });
  let ready = false; for (let i = 0; i < 80; i++) { if (await evalJs("!!document.querySelector('.app-root-shell')")) { ready = true; break; } await sleep(500); }
  if (!ready) throw new Error('app not ready ' + label);
  await sleep(500);
  const clickContains = async text => evalJs(`(() => { const b = Array.from(document.querySelectorAll('button')).find(x => !x.disabled && (x.innerText||'').replace(/\\s+/g,' ').includes(${JSON.stringify(text)})); if(!b) return null; b.click(); return (b.innerText||'').trim().replace(/\\s+/g,' ').slice(0,80); })()`);
  const clickExact = async text => evalJs(`(() => { const b = Array.from(document.querySelectorAll('button')).find(x => !x.disabled && (x.innerText||'').trim() === ${JSON.stringify(text)}); if(!b) return null; b.click(); return true; })()`);
  const bodyText = async () => evalJs(`document.body.innerText`);
  const saveNow = async () => { await evalJs(`(() => { window.dispatchEvent(new Event('beforeunload')); return true; })()`); await sleep(350); const s = await evalJs(`localStorage.getItem(${JSON.stringify(SAVE_KEY)})`); return s ? JSON.parse(s) : null; };
  const close = async () => { try { ws.close(); } catch (_) { } try { edge.kill(); } catch (_) { } await sleep(300); };
  const removeInjection = async () => { if (typeof saveInjectionId === 'string') { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: saveInjectionId }); saveInjectionId = null; } };
  return { send, evalJs, clickContains, clickExact, bodyText, saveNow, exceptions, close, label, removeInjection };
}

(async () => {
  const server = await startServer();
  let baseline = null;
  // ── A. Новая игра, онбординг, пропуск обучения, сохранение и повторный запуск ──
  {
    const b = await openBrowser({ port: 9371, label: 'fresh' });
    const initialText = await b.bodyText();
    check('fresh: показан онбординг с именем и стартовым капиталом', initialText.includes('ИМЯ И ПОЗЫВНОЙ ПЕРЕКУПА') && /90[\s\u00a0]000\s*₽/.test(initialText), initialText.slice(0, 300));
    const setName = await b.evalJs(`(() => { const inp = Array.from(document.querySelectorAll('input')).find(i => (i.placeholder||'').includes('Имя')); if(!inp) return null; const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(inp, 'QA Тест'); inp.dispatchEvent(new Event('input', { bubbles:true })); return inp.value; })()`);
    check('fresh: имя персонажа вводится через input', setName === 'QA Тест', String(setName));
    const started = await b.clickContains('ВЫЙТИ НА АВТОРЫНОК'); await sleep(1800);
    check('fresh: после старта появляется выбор хранения', started && (await b.bodyText()).includes('Где хранить сохранение?'));
    const local = await b.clickExact('Только на устройстве'); await sleep(1800);
    const tut = await b.bodyText();
    check('fresh: локальный старт открывает обучение', Boolean(local) && tut.includes('ШАГ 1: АВТОРЫНОК'));
    const skippedOpen = await b.clickContains('Пропустить'); await sleep(500);
    const skipped = await b.clickContains('Да, пропустить'); await sleep(1800);
    const afterSkip = await b.bodyText();
    check('fresh: обучение пропускается через подтверждение', Boolean(skippedOpen) && Boolean(skipped) && !afterSkip.includes('ШАГ 1: АВТОРЫНОК') && !afterSkip.includes('Да, пропустить'));
    baseline = await b.saveNow();
    check('fresh: сохранение содержит QA Тест, intro, день 1, капитал 90000, энергию 100', Boolean(baseline) && baseline.player?.name === 'QA Тест' && baseline.player?.hasCompletedIntro === true && baseline.player?.day === 1 && Number(baseline.player?.cash) === 90000 && Number(baseline.player?.energy) === 100, JSON.stringify(baseline && baseline.player && { name: baseline.player.name, intro: baseline.player.hasCompletedIntro, day: baseline.player.day, cash: baseline.player.cash, energy: baseline.player.energy }));
    await b.send('Page.reload', { ignoreCache: true }); await sleep(4500);
    for (let i = 0; i < 30; i++) { if ((await b.bodyText()).includes('QA Тест')) break; await sleep(500); }
    const reloadedText = await b.bodyText();
    check('fresh: после reload нет онбординга/обучения, персонаж и баланс сохранились', reloadedText.includes('QA Тест') && reloadedText.includes('90\u00a0000 ₽') && !reloadedText.includes('ИМЯ И ПОЗЫВНОЙ ПЕРЕКУПА') && !reloadedText.includes('ШАГ 1: АВТОРЫНОК'), reloadedText.slice(0, 300));
    const errs = [...b.exceptions, ...(await b.evalJs('window.__pageErrors'))];
    check('fresh: нет JS-исключений', errs.length === 0, JSON.stringify(errs));
    await b.close();
  }
  // ── B. Исследовательский UI-путь покупки отключён: для регрессии buyCarFinal используется stage6_regression_test.js ──
  if (false) {
    if (!baseline) throw new Error('no baseline save');
    const s = JSON.parse(JSON.stringify(baseline));
    s.player.cash = 1000000; s.player.energy = 100; s.settings = { ...(s.settings || {}), confirmPurchases: true };
    const car = (s.marketCars || []).find(c => !c.isBlocked && !c.isDepositPaid && String(c.city || '').includes('Москва') && Number(c.askingPrice || c.price) >= 100000) || (s.marketCars || []).find(c => !c.isBlocked && Number(c.askingPrice || c.price) >= 100000);
    if (!car) throw new Error('no suitable market car in save');
    s.marketCars = [JSON.parse(JSON.stringify(car))];
    const b = await openBrowser({ port: 9372, save: s, label: 'buy' });
    await b.clickContains('Авторынок'); await sleep(1200);
    const searched = await b.evalJs(`(() => { const inp = Array.from(document.querySelectorAll('input')).find(i => (i.placeholder||'').includes('Поиск')); if(!inp) return null; const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(inp, ${JSON.stringify(String(car.model || car.fullName || ''))}); inp.dispatchEvent(new Event('input', { bubbles:true })); return inp.value; })()`);
    await sleep(1000);
    const inspected = await b.evalJs(`(() => { const btn = Array.from(document.querySelectorAll('button')).find(x => !x.disabled && (x.innerText||'').trim() === 'Осмотр'); if(!btn) return { ok:false, buttons: Array.from(document.querySelectorAll('button')).map(x=>(x.innerText||'').trim()).filter(Boolean).slice(-30) }; btn.click(); return { ok:true }; })()`);
    await sleep(1600);
    const toDeal = await b.clickContains('Перейти к торгу и сделке'); await sleep(1200);
    const buyButtons = await b.evalJs(`Array.from(document.querySelectorAll('button')).map(x => ({ t: (x.innerText||'').trim().replace(/\\s+/g,' ').slice(0,80), d: !!x.disabled })).filter(x => x.t)`);
    // На экране осмотра ищем кнопку покупки и в течение <400 мс подтверждаем её.
    const fast = await b.evalJs(`(async () => {
      const norm = b => (b.innerText||'').replace(/\\s+/g,' ').trim();
      const find = re => Array.from(document.querySelectorAll('button')).find(x => !x.disabled && re.test(norm(x)));
      const buy = find(/^Купить/);
      if (!buy) return { stage: 'no_buy', buttons: Array.from(document.querySelectorAll('button')).map(x => norm(x)).filter(Boolean).slice(-40) };
      const t0 = Date.now(); buy.click();
      for (let i = 0; i < 60; i++) {
        await new Promise(r => setTimeout(r, 5));
        const confirm = find(/Подтверд|Оформить|Купить за/);
        if (confirm && confirm !== buy) { const title = norm(confirm); confirm.click(); return { stage: 'confirmed', elapsed: Date.now() - t0, confirmTitle: title }; }
      }
      return { stage: 'no_confirm', elapsed: Date.now() - t0, buttons: Array.from(document.querySelectorAll('button')).map(x => norm(x)).filter(Boolean).slice(-40) };
    })()`);
    await sleep(1200);
    const after = await b.saveNow();
    const bought = after && (after.garage || []).find(c => c.id === car.id);
    const removed = after && !(after.marketCars || []).some(c => c.id === car.id);
    check('buy: быстрый клик «Купить» → подтверждение успевает приобрести авто (lock не съедает покупку)', Boolean(inspected.ok) && fast.stage === 'confirmed' && fast.elapsed < 400, JSON.stringify({ searched, carId: car.id, carPrice: car.askingPrice || car.price, inspected, toDeal, fast, candidates: buyButtons.filter(x => /куп|перейти|торг|сделк/i.test(x.t)).slice(-20) }));
    check('buy: авто ровно одно в гараже, лот удалён с рынка, деньги списаны один раз', Boolean(bought) && removed && (after.garage || []).filter(c => c.id === car.id).length === 1 && Number(after.player.cash) < 1000000 && Number(after.player.cash) > 0 && (after.dailyStats?.carsBought || 0) === 1, JSON.stringify({ cash: after?.player?.cash, garage: after?.garage?.map(c => c.id), marketLeft: after?.marketCars?.length, daily: after?.dailyStats }));
    const errs2 = [...b.exceptions, ...(await b.evalJs('window.__pageErrors'))];
    check('buy: нет JS-исключений', errs2.length === 0, JSON.stringify(errs2));
    await b.close();
  }
  // ── C. Сон через UI, чек дня, сохранение и reload; два перехода суток на синтетических сейвах ──
  if (baseline) {
    let lastSave = JSON.parse(JSON.stringify(baseline));
    lastSave.player.cash = 1000000; lastSave.player.debt = 0; lastSave.player.day = 3; lastSave.player.energy = 5; lastSave.player.hour = 10; lastSave.player.minute = 0;
    lastSave.marketCars = []; lastSave.garage = [];
    const days = [];
    for (let step = 0; step < 2; step++) {
      const b = await openBrowser({ port: 9373 + step, save: lastSave, label: 'day' + step });
      const beforeDay = Number(lastSave.player.day);
      const clicked = await b.clickContains('След. день'); await sleep(1600);
      let st = await b.saveNow();
      if (!st || Number(st.player?.day) !== beforeDay + 1) {
        const c2 = await b.clickContains('Встретить рассвет') || await b.clickContains('Лечь спать') || await b.clickContains('Спать') || await b.clickContains('Продолжить');
        await sleep(1200); st = await b.saveNow();
        if (!st || Number(st.player?.day) !== beforeDay + 1) console.log('DAY_DEBUG', JSON.stringify({ step, beforeDay, clicked, c2, day: st?.player?.day, body: (await b.bodyText()).slice(0, 500) }));
      }
      // Закрываем модалку «Чек перекупа», если она открыта; затем сохраняем и переживаем reload.
      await b.clickContains('Встретить рассвет'); await sleep(700);
      st = await b.saveNow();
      days.push(st && { before: beforeDay, day: st.player?.day, cash: st.player?.cash, energy: st.player?.energy, hour: st.player?.hour });
      await b.removeInjection();
      await b.send('Page.reload', { ignoreCache: true }); await sleep(4000);
      const afterReload = await b.saveNow();
      const errs3 = [...b.exceptions, ...(await b.evalJs('window.__pageErrors'))];
      check(`days: переход ${step + 1} — день ${beforeDay}→${beforeDay + 1} через UI, reload сохраняет день, ошибок JS нет`, Boolean(st) && Number(st.player?.day) === beforeDay + 1 && Boolean(afterReload) && Number(afterReload.player?.day) === beforeDay + 1 && errs3.length === 0 && days[step] && Number.isFinite(Number(days[step].cash)), JSON.stringify({ days: days[step], afterReloadDay: afterReload?.player?.day, errs3 }));
      lastSave = JSON.parse(JSON.stringify(st || lastSave));
      lastSave.player.energy = 5; // синтетически опускаем энергию для следующего ночного перехода
      await b.close();
    }
  }
  const failed = results.filter(r => !r.ok).length;
  console.log(`\nSTAGE 6 BROWSER E2E: ${results.length - failed} passed, ${failed} failed`);
  server.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
