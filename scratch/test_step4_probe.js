const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9261',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  await sleep(2000);
  let page;
  for (let i = 0; i < 15; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9261/json');
      const pages = await listRes.json();
      page = pages.find(p => p.type === 'page');
      if (page) break;
    } catch (e) {}
    await sleep(500);
  }

  if (!page) {
    console.error('Failed to connect to headless Edge');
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

  async function waitForMount(timeoutMs = 25000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const mounted = await evaluate(`(function() {
          return (document.getElementById('root')?.children?.length || 0) > 0;
        })()`);
        if (mounted) return true;
      } catch (e) {}
      await sleep(1000);
    }
    throw new Error('Timeout waiting for React to mount');
  }

  async function waitForSelector(selector, timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const found = await evaluate(`!!document.querySelector('${selector}')`);
        if (found) return true;
      } catch (e) {}
      await sleep(300);
    }
    throw new Error('Timeout waiting for selector: ' + selector);
  }

  async function clickElement(selector) {
    return await evaluate(`(function() {
      const el = document.querySelector('${selector}');
      if (!el) return { success: false, error: 'not found: ${selector}' };
      const propsKey = Object.keys(el).find(k => k.startsWith('__reactProps'));
      if (el[propsKey] && typeof el[propsKey].onClick === 'function') {
        try {
          el[propsKey].onClick({ preventDefault: () => {}, stopPropagation: () => {} });
          return { success: true, method: 'reactProps' };
        } catch (err) {
          return { success: false, error: String(err) };
        }
      }
      const fiberKey = Object.keys(el).find(k => k.startsWith('__reactFiber'));
      if (el[fiberKey]?.memoizedProps?.onClick) {
        try {
          el[fiberKey].memoizedProps.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
          return { success: true, method: 'fiber' };
        } catch (err) {
          return { success: false, error: String(err) };
        }
      }
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (typeof el.click === 'function') el.click();
      return { success: true, method: 'native' };
    })()`);
  }

  await new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.OPEN) return resolve();
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });

  ws.send(JSON.stringify({ id: 999, method: 'Runtime.enable' }));
  console.log('Connected to Edge DevTools. Waiting for React to mount...');
  await waitForMount();
  console.log('React initially mounted! Initializing player and FTUE...');

  // Set player as registered and tutorial active at FTUE_01_INTRO
  await evaluate(`(function() {
    localStorage.removeItem('ftue_state_v2');
    localStorage.removeItem('baryga_garage_v1');
    localStorage.removeItem('baryga_cars_v1');
    localStorage.removeItem('baryga_player_v1');
    localStorage.removeItem('reseller_tutorial_completed');
    localStorage.removeItem('auto_empire_tutorial_completed');

    const saveObj = {
      player: {
        name: 'Саня «Кабан»',
        firstName: 'Саня',
        nickname: 'Кабан',
        hasCompletedIntro: true,
        cash: 100000,
        energy: 100,
        maxEnergy: 100,
        currentCity: 'Москва',
        homeCity: 'Москва',
        equipment: { gaugeTier: 1 }
      }
    };
    localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(saveObj));
    localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
    setTimeout(() => window.location.reload(), 50);
    return true;
  })()`);

  console.log('Page reloaded. Waiting for React to remount with FTUE active...');
  await sleep(500);
  await waitForMount();
  await sleep(2000);

  console.log('\n--- TESTING STEP 4 PAINT GAUGE & PROBE ---');

  // Step 1: Click Intro
  console.log('1. Step 1 Intro button click...');
  await evaluate(`(function() {
    const btn = document.querySelector('#ftue-dialog-card button.ftue-btn') || document.querySelector('#ftue-dialog-card button');
    if (btn) btn.click();
  })()`);
  await sleep(1000);

  // Step 2: Click Energy button
  console.log('2. Step 2 Energy button click...');
  await evaluate(`(function() {
    const btn = document.querySelector('#ftue-dialog-card button.ftue-btn') || document.querySelector('#ftue-dialog-card button');
    if (btn) btn.click();
  })()`);
  await sleep(1200);

  // Step 3: Click Cheburek inspect
  console.log('3. Step 3 Cheburek inspect click...');
  await waitForSelector('[data-ftue-target="inspect-cheburek"]', 12000);
  await evaluate(`(function() {
    const btn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
    if (btn) btn.click();
  })()`);
  await sleep(1200);

  // Step 4: FTUE_04_PAINT_GAUGE
  console.log('4. Step 4 waiting for fender_rr...');
  await waitForSelector('[data-ftue-target="part-fender_rr"]', 12000);

  const clickFenderRes = await clickElement('[data-ftue-target="part-fender_rr"]');
  console.log('4. Click fender_rr res:', clickFenderRes);
  await waitForSelector('[data-ftue-target="gauge-measure-btn"]', 12000);
  await sleep(500);

  // Anti-spoiler verification: display shows --- мкм and ОЖИДАНИЕ КОНТАКТА before measurement
  const preMeasureCheck = await evaluate(`(function() {
    const text = document.body.innerText || '';
    return {
      hasWaitingBadge: text.includes('ОЖИДАНИЕ КОНТАКТА'),
      hasPlaceholderDashes: text.includes('---')
    };
  })()`);
  console.log('4. Anti-spoiler LCD check:', preMeasureCheck);
  if (!preMeasureCheck.hasWaitingBadge || !preMeasureCheck.hasPlaceholderDashes) {
    throw new Error('Anti-spoiler LCD check failed!');
  }

  // First measurement click (fail-safe miss/tilt)
  const firstMeasureRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
  console.log('4. First measure click res:', firstMeasureRes);
  await sleep(800);

  const btnState = await evaluate(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    const text = document.body.innerText;
    return {
      exists: !!btn,
      text: btn ? btn.innerText.trim() : null,
      hasTilt: text.includes('TILT'),
      hasShpat: text.includes('ШПАТЛЁВКА') || text.includes('Шпакля'),
      ftueStep: JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step
    };
  })()`);
  console.log('4. btnState after first click:', btnState);

  const isRetryMode = btnState.exists && btnState.text && btnState.text.toUpperCase().includes('ПЕРЕМЕРИТЬ');
  if (isRetryMode) {
    console.log('4. Fail-safe error verified! Testing «🔄 Перемерить деталь» retry flow...');
    const retryClickRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
    console.log('4. Click retry res:', retryClickRes);
    await sleep(600);

    const secondMeasureRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
    console.log('4. Second measure click res:', secondMeasureRes);
    await sleep(1200);
  }

  // Wait for auto-advance to FTUE_05_DOCS_CHECK
  let step5Step = null;
  const startStep5Wait = Date.now();
  while (Date.now() - startStep5Wait < 6000) {
    step5Step = await evaluate(`JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step`);
    if (step5Step === 'FTUE_05_DOCS_CHECK') break;
    await sleep(300);
  }
  console.log('4. Step after probe measurement:', step5Step);
  if (step5Step !== 'FTUE_05_DOCS_CHECK') {
    throw new Error('Expected auto-transition to FTUE_05_DOCS_CHECK, got: ' + step5Step);
  }

  console.log('\n======================================================');
  console.log('✅ TEST STEP 4 PROBE PASSED 100%!');
  console.log('======================================================\n');

  proc.kill();
  process.exit(0);
})().catch(err => {
  console.error('Test error:', err);
  proc.kill();
  process.exit(1);
});
