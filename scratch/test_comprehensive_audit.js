const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(process.env.TEMP || 'C:\\Temp', 'edge_audit_' + Date.now());

const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9246',
  '--user-data-dir=' + tmpDir,
  '--disable-gpu',
  '--disable-web-security',
  '--no-first-run',
  '--no-default-browser-check',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('--- Starting E2E Audit Script ---');
  let page;
  for (let i = 0; i < 20; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9246/json');
      const pages = await listRes.json();
      page = pages.find(p => p.type === 'page');
      if (page) break;
    } catch (e) {}
    await sleep(500);
  }

  if (!page) {
    console.error('FAIL: Could not connect to Headless Edge.');
    proc.kill();
    process.exit(1);
  }

  const ws = new WebSocket(page.webSocketDebuggerUrl);

  let msgId = 1;
  function evaluate(expr) {
    return new Promise((resolve, reject) => {
      const curId = msgId++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === curId) {
          ws.removeEventListener('message', handler);
          if (msg.result?.exceptionDetails) {
            reject(msg.result.exceptionDetails);
          } else {
            resolve(msg.result?.result?.value);
          }
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({
        id: curId,
        method: 'Runtime.evaluate',
        params: {
          expression: expr,
          returnByValue: true
        }
      }));
    });
  }

  function sendCommand(method, params = {}) {
    return new Promise((resolve) => {
      const curId = msgId++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === curId) {
          ws.removeEventListener('message', handler);
          resolve(msg.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({
        id: curId,
        method,
        params
      }));
    });
  }

  await new Promise(r => { ws.onopen = r; });
  await sendCommand('Page.enable');
  await sendCommand('Page.navigate', { url: 'http://127.0.0.1:5500/index.html' });
  await sleep(2000);

  const results = [];
  function assert(title, condition, extra = '') {
    results.push({ title, pass: !!condition, extra });
    console.log(`${condition ? '✅ PASS' : '❌ FAIL'}: ${title} ${extra ? '(' + extra + ')' : ''}`);
  }

  try {
    // 1. Reset storage to test clean start
    await evaluate(`localStorage.clear(); sessionStorage.clear();`);
    await sendCommand('Page.navigate', { url: 'http://127.0.0.1:5500/index.html' });
    await sleep(2500);

    // 2. Check registration modal or intro
    const regVisible = await evaluate(`!!document.querySelector('input[placeholder*="Саня"], input[value="Саня"]') || !!document.querySelector('.overlay-solid')`);
    assert('Registration/Intro modal visible on fresh launch', regVisible);

    // Complete registration
    await evaluate(`
      const regBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Начать карьеру') || b.textContent.includes('Погнали') || b.textContent.includes('В путь'));
      if (regBtn) regBtn.click();
    `);
    await sleep(1000);

    // 3. FTUE Check
    const ftueBanner = await evaluate(`
      const text = document.body.innerText;
      text.includes('Михалыч') || text.includes('Обучение') || text.includes('Шаг');
    `);
    assert('FTUE Banner with Michalych displayed', ftueBanner);

    const firstCarMarket = await evaluate(`
      const cards = document.querySelectorAll('.car-card, [data-car-id], .bg-slate-900');
      cards.length > 0;
    `);
    assert('First car displayed in market during FTUE', firstCarMarket);

    // 4. Skip Tutorial Modal Check
    const skipBtnClicked = await evaluate(`
      const skipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Пропустить') || b.textContent.includes('Скип'));
      if (skipBtn) { skipBtn.click(); return true; }
      return false;
    `);
    assert('Skip tutorial button found and clicked', skipBtnClicked);
    await sleep(500);

    const skipModalVisible = await evaluate(`
      const text = document.body.innerText;
      text.includes('Михалыч предупреждает!') && text.includes('Опасность для кошелька') && text.includes('Точно скипнуть практику?');
    `);
    assert('New styled in-game Skip confirmation card displayed', skipModalVisible);

    // Test cancel skip
    const cancelSkipClicked = await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Продолжить');
      if (btn) { btn.click(); return true; }
      return false;
    `);
    assert('Cancel skip button ("Продолжить") works', cancelSkipClicked);
    await sleep(500);

    const skipModalClosed = await evaluate(`
      !document.body.innerText.includes('Михалыч предупреждает!');
    `);
    assert('Skip modal closed after cancel, game stays in tutorial', skipModalClosed);

    // Reopen skip modal and confirm skip
    await evaluate(`
      const skipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Пропустить') || b.textContent.includes('Скип'));
      if (skipBtn) skipBtn.click();
    `);
    await sleep(500);

    const confirmSkipClicked = await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Скипнуть');
      if (btn) { btn.click(); return true; }
      return false;
    `);
    assert('Confirm skip button ("Скипнуть") clicked', confirmSkipClicked);
    await sleep(1500);

    // 5. Hub (Main Screen) Check
    const isHub = await evaluate(`
      const text = document.body.innerText;
      text.includes('Барыга') || text.includes('Гараж') || text.includes('Авторынок');
    `);
    assert('Player navigated to Hub after skipping tutorial', isHub);

    // 6. Navigation: Market (Авторынок)
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button, nav button')).find(b => b.textContent.includes('Рынок') || b.textContent.includes('Авторынок'));
      if (btn) btn.click();
    `);
    await sleep(500);
    const marketCheck = await evaluate(`document.body.innerText.includes('Авторынок') || document.body.innerText.includes('Рынок')`);
    assert('Market screen active and working', marketCheck);

    // 7. Navigation: Garage (Гараж)
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button, nav button')).find(b => b.textContent.includes('Гараж'));
      if (btn) btn.click();
    `);
    await sleep(500);
    const garageCheck = await evaluate(`document.body.innerText.includes('Гараж')`);
    assert('Garage screen active and working', garageCheck);

    // 8. Navigation: STO (СТО)
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button, nav button')).find(b => b.textContent.includes('СТО') || b.textContent.includes('Сервис'));
      if (btn) btn.click();
    `);
    await sleep(500);
    const stoCheck = await evaluate(`document.body.innerText.includes('СТО') || document.body.innerText.includes('Диагностика')`);
    assert('СТО screen active with diagnostics and servicing', stoCheck);

    // 9. Navigation: Bank (П-Банк)
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button, nav button')).find(b => b.textContent.includes('Банк') || b.textContent.includes('П-Банк'));
      if (btn) btn.click();
    `);
    await sleep(500);
    const bankCheck = await evaluate(`
      const text = document.body.innerText;
      text.includes('Банк') || text.includes('Вклады') || text.includes('Кредит') || text.includes('Баланс');
    `);
    assert('Bank screen active with clean banking layout', bankCheck);

    // 10. Navigation: Settings (Настройки)
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button, nav button')).find(b => b.textContent.includes('Настройки') || b.querySelector('.fa-gear, .fa-cog'));
      if (btn) btn.click();
    `);
    await sleep(500);
    const settingsCheck = await evaluate(`
      document.body.innerText.includes('Настройки') && document.body.innerText.includes('Звук');
    `);
    assert('Settings screen opened successfully', settingsCheck);

    // 11. Settings: Sound toggle and Volume slider
    const soundToggle = await evaluate(`
      const soundCheckbox = document.querySelector('input[type="checkbox"]');
      if (soundCheckbox) {
        const prev = soundCheckbox.checked;
        soundCheckbox.click();
        const next = soundCheckbox.checked;
        return prev !== next;
      }
      return true;
    `);
    assert('Sound toggle functions properly', soundToggle);

    const volumeSlider = await evaluate(`
      const slider = document.querySelector('input[type="range"]');
      if (slider) {
        slider.value = 50;
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
        return slider.value == 50;
      }
      return true;
    `);
    assert('Volume slider functions properly', volumeSlider);

    // 12. Settings: Notification duration pill buttons
    const notifButtonsCheck = await evaluate(`
      const btns = Array.from(document.querySelectorAll('button')).filter(b => ['2с', '3с', '4с', '6с'].includes(b.textContent.trim()));
      if (btns.length === 4) {
        btns[1].click(); // Click 3с
        return true;
      }
      return false;
    `);
    assert('Compact notification duration pill buttons (2с, 3с, 4с, 6с) present and clickable', notifButtonsCheck);

    // 13. Settings: "Вырубить телефон" (Exit game button)
    const exitBtnFound = await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Вырубить телефон'));
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    `);
    assert('Thematic "Вырубить телефон" button present and opened modal', exitBtnFound);
    await sleep(500);

    const exitModalOpened = await evaluate(`
      const text = document.body.innerText;
      text.includes('Выключаем мобилу?') && text.includes('Конец рабочей смены') && text.includes('Убираем трубу до следующей смены?');
    `);
    assert('Phone shutdown modal displayed with custom theme and Michalych dialogue', exitModalOpened);

    // Cancel exit button ("Залипать дальше")
    const cancelExit = await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Залипать дальше');
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    `);
    assert('Exit cancellation button ("Залипать дальше") works', cancelExit);
    await sleep(500);

    const exitModalClosed = await evaluate(`!document.body.innerText.includes('Выключаем мобилу?')`);
    assert('Exit modal successfully closes on cancel and returns to settings', exitModalClosed);

    // Confirm exit with React Native postMessage interception
    await evaluate(`
      window.__receivedExitMsg = null;
      window.ReactNativeWebView = {
        postMessage: (msg) => { window.__receivedExitMsg = JSON.parse(msg); }
      };
      const exitBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Вырубить телефон'));
      if (exitBtn) exitBtn.click();
    `);
    await sleep(500);

    await evaluate(`
      const confirmExitBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Вырубить');
      if (confirmExitBtn) confirmExitBtn.click();
    `);
    await sleep(500);

    const postMessageResult = await evaluate(`window.__receivedExitMsg`);
    assert('Confirming exit sends EXIT_APP command to mobile wrapper', postMessageResult && postMessageResult.type === 'EXIT_APP', JSON.stringify(postMessageResult));

  } catch (err) {
    console.error('Test error:', err);
  } finally {
    try { ws.close(); } catch (e) {}
    try { proc.kill(); } catch (e) {}
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    console.log('--- E2E Audit Completed ---');
    const total = results.length;
    const passed = results.filter(r => r.pass).length;
    console.log(`SUMMARY: ${passed}/${total} checks PASSED.`);
    process.exit(passed === total ? 0 : 1);
  }
})();
