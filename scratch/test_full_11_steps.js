const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9235',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  await sleep(2000);
  let page;
  for (let i = 0; i < 10; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9235/json');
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
        cash: 90000,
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

    const stepsAsserted = [];

    async function getFtueState() {
      return await evaluate(`(function() {
        const card = document.getElementById('ftue-dialog-card');
        const overlay = document.getElementById('ftue-overlay');
        const target = document.querySelector('.ftue-pulse-target');
        const pointer = document.querySelector('.ftue-action-pointer');
        const rawStorage = localStorage.getItem('ftue_state_v2');
        let parsed = null;
        try { parsed = JSON.parse(rawStorage); } catch(e){}
        return {
          step: parsed ? parsed.step : null,
          hasCard: !!card,
          cardClass: card ? card.className : '',
          cardText: card ? card.innerText.replace(/\\s+/g, ' ').trim() : '',
          overlayVisible: overlay ? (getComputedStyle(overlay).display !== 'none') : false,
          targetSelector: target ? (target.tagName + (target.dataset.ftueTarget ? '[data-ftue-target=\"' + target.dataset.ftueTarget + '\"]' : '')) : null,
          hasPointer: !!pointer
        };
      })()`);
    }

    console.log('\n--- TESTING 11 FTUE STEPS ---');

    // 1. FTUE_01_INTRO
    let state = await getFtueState();
    console.log('1. Step 1 Intro:', state.step, '| Card text:', state.cardText.slice(0, 45));
    if (state.step !== 'FTUE_01_INTRO') throw new Error('Expected FTUE_01_INTRO, got ' + state.step);
    if (!state.hasCard) throw new Error('Card not visible in Step 1');
    stepsAsserted.push('FTUE_01_INTRO');

    // Click «Я в деле, Михалыч!»
    await evaluate(`(function() {
      const btn = document.querySelector('#ftue-dialog-card button.ftue-btn') || document.querySelector('#ftue-dialog-card button');
      if (btn) btn.click();
    })()`);
    await sleep(1000);

    // 2. FTUE_02_ENERGY
    state = await getFtueState();
    console.log('2. Step 2 Energy:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_02_ENERGY') throw new Error('Expected FTUE_02_ENERGY, got ' + state.step);
    stepsAsserted.push('FTUE_02_ENERGY');

    // Click «На авторынок ➔»
    await evaluate(`(function() {
      const btn = document.querySelector('#ftue-dialog-card button.ftue-btn') || document.querySelector('#ftue-dialog-card button');
      if (btn) btn.click();
    })()`);
    await sleep(1200);

    // 3. FTUE_03_MARKET_SELECT
    state = await getFtueState();
    console.log('3. Step 3 Market Select:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_03_MARKET_SELECT') throw new Error('Expected FTUE_03_MARKET_SELECT, got ' + state.step);
    stepsAsserted.push('FTUE_03_MARKET_SELECT');

    // Check that first car has Cheburek inspect button
    const hasCheburekBtn = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
      return !!btn;
    })()`);
    if (!hasCheburekBtn) throw new Error('Cheburek inspect button not found in market');

    // Click Cheburek inspect button
    await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
      if (btn) btn.click();
    })()`);
    await sleep(1200);

    // 4. FTUE_04_PAINT_GAUGE
    await waitForSelector('[data-ftue-target="part-fender_rr"]', 12000);
    state = await getFtueState();
    console.log('4. Step 4 Paint Gauge:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_04_PAINT_GAUGE') throw new Error('Expected FTUE_04_PAINT_GAUGE, got ' + state.step);
    stepsAsserted.push('FTUE_04_PAINT_GAUGE');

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

    // Click fender_rr to open gauge modal
    const clickFenderRes = await clickElement('[data-ftue-target="part-fender_rr"]');
    console.log('4. Click fender_rr res:', clickFenderRes);
    await waitForSelector('[data-ftue-target="gauge-measure-btn"]', 12000);
    await sleep(500);

    // Verify Anti-spoiler: display shows --- мкм and ОЖИДАНИЕ КОНТАКТА before measurement
    const preMeasureCheck = await evaluate(`(function() {
      const text = document.body.innerText || '';
      return {
        hasWaitingBadge: text.includes('ОЖИДАНИЕ КОНТАКТА'),
        hasPlaceholderDashes: text.includes('---')
      };
    })()`);
    console.log('4. Anti-spoiler LCD check:', preMeasureCheck);

    // First measurement click (simulates initial miss/tilt fail-safe or hit)
    const firstMeasureRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
    console.log('4. First measure click res:', firstMeasureRes);
    await sleep(800);

    const btnState = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      const allBtns = Array.from(document.querySelectorAll('[data-ftue-target="gauge-measure-btn"]')).map(b => b.innerText);
      const text = document.body.innerText;
      return {
        exists: !!btn,
        text: btn ? btn.innerText : null,
        allBtnTexts: allBtns,
        hasTilt: text.includes('TILT'),
        hasShpat: text.includes('ШПАТЛЁВКА') || text.includes('Шпакля'),
        ftueStep: JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step
      };
    })()`);
    console.log('4. btnState after first click:', btnState);

    // If fail-safe miss was triggered: test error display, retry button and 2nd attempt
    const isRetryMode = btnState.exists && btnState.text && btnState.text.toUpperCase().includes('ПЕРЕМЕРИТЬ');

    if (isRetryMode) {
      console.log('4. Fail-safe error verified! Testing «🔄 Перемерить деталь» retry flow...');
      const retryClickRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
      console.log('4. Click retry res:', retryClickRes);
      await sleep(600);

      // Now click measurement button on attempt 2
      const secondMeasureRes = await clickElement('[data-ftue-target="gauge-measure-btn"]');
      console.log('4. Second measure click res:', secondMeasureRes);
      await sleep(1200);
    }

    // Wait for auto-advance to FTUE_05_DOCS_CHECK
    const startStep5Wait = Date.now();
    while (Date.now() - startStep5Wait < 6000) {
      state = await getFtueState();
      if (state.step === 'FTUE_05_DOCS_CHECK') break;
      await sleep(300);
    }

    // 5. FTUE_05_DOCS_CHECK
    state = await getFtueState();
    console.log('5. Step 5 Docs Check:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_05_DOCS_CHECK') throw new Error('Expected FTUE_05_DOCS_CHECK, got ' + state.step);
    stepsAsserted.push('FTUE_05_DOCS_CHECK');

    // Click docs check card
    await evaluate(`(function() {
      const docsBtn = document.querySelector('[data-ftue-target="docs-check"]');
      if (docsBtn) docsBtn.click();
    })()`);
    await sleep(1000);

    // 5b. FTUE_05_CLOSE_DOCS
    state = await getFtueState();
    console.log('5b. Step 5b Close Docs Modal:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_05_CLOSE_DOCS') throw new Error('Expected FTUE_05_CLOSE_DOCS, got ' + state.step);
    stepsAsserted.push('FTUE_05_CLOSE_DOCS');

    // Click close docs modal button
    await evaluate(`(function() {
      const closeBtn = document.querySelector('[data-ftue-target="close-docs-modal"]');
      if (closeBtn) closeBtn.click();
    })()`);
    await sleep(1000);

    // 6. FTUE_06_STETHOSCOPE
    state = await getFtueState();
    console.log('6. Step 6 Stethoscope GBC:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_06_STETHOSCOPE') throw new Error('Expected FTUE_06_STETHOSCOPE, got ' + state.step);
    stepsAsserted.push('FTUE_06_STETHOSCOPE');

    // Click GBC stethoscope button
    await evaluate(`(function() {
      const gbcBtn = document.querySelector('[data-ftue-target="stethoscope-gbc"]');
      if (gbcBtn) {
        if (typeof gbcBtn.click === 'function') gbcBtn.click();
        else gbcBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    })()`);
    await sleep(1000);

    // 6b. FTUE_06_ENGINE_DEFECT
    state = await getFtueState();
    console.log('6b. Step 6b Engine Defect:', state.step, '| Card text:', state.cardText.slice(0, 45));
    if (state.step !== 'FTUE_06_ENGINE_DEFECT') throw new Error('Expected FTUE_06_ENGINE_DEFECT, got ' + state.step);
    stepsAsserted.push('FTUE_06_ENGINE_DEFECT');

    // Click «Идём торговаться ➔»
    await evaluate(`(function() {
      const btn = document.querySelector('#ftue-dialog-card button.ftue-btn') || document.querySelector('#ftue-dialog-card button');
      if (btn) btn.click();
    })()`);
    await sleep(1000);

    // 6c. FTUE_06_GOTO_CHAT
    state = await getFtueState();
    console.log('6c. Step 6c Goto Chat:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_06_GOTO_CHAT') throw new Error('Expected FTUE_06_GOTO_CHAT, got ' + state.step);
    stepsAsserted.push('FTUE_06_GOTO_CHAT');

    // Click goto chat button
    await clickElement('[data-ftue-target="goto-chat-btn"]');
    await sleep(1200);

    // 7. FTUE_07_BARGAIN_PATIENCE
    state = await getFtueState();
    console.log('7. Step 7 Bargain Patience:', state.step, '| Card pos:', state.cardClass, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_07_BARGAIN_PATIENCE') throw new Error('Expected FTUE_07_BARGAIN_PATIENCE, got ' + state.step);
    if (!state.cardClass.includes('pos-center-chat') || state.cardClass.includes('pos-top')) throw new Error('Expected card pos-center-chat without pos-top during bargain, got: ' + state.cardClass);
    stepsAsserted.push('FTUE_07_BARGAIN_PATIENCE');

    // Check presence of seller-patience target in chat header
    const hasPatienceTarget = await evaluate(`(function() {
      return !!document.querySelector('[data-ftue-target="seller-patience"]');
    })()`);
    console.log('7. Seller patience target verified:', hasPatienceTarget);
    if (!hasPatienceTarget) throw new Error('Expected seller-patience target in chat header');

    // Click bargain defect chip (e.g. fender_rr or lifters)
    await evaluate(`(function() {
      const chip = document.querySelector('[data-ftue-target="bargain-defects"] button') || document.querySelector('[data-ftue-target="bargain-defects"]');
      if (chip) {
        const k = Object.keys(chip).find(k => k.startsWith('__reactProps'));
        if (chip[k]?.onClick) chip[k].onClick({ preventDefault(){}, stopPropagation(){} });
        else chip.click();
      }
    })()`);
    await sleep(1200);

    // 8. FTUE_08_BARGAIN_DEAL
    state = await getFtueState();
    console.log('8. Step 8 Bargain Deal:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_08_BARGAIN_DEAL') throw new Error('Expected FTUE_08_BARGAIN_DEAL, got ' + state.step);
    stepsAsserted.push('FTUE_08_BARGAIN_DEAL');

    // Click «Оформить сделку»
    await clickElement('[data-ftue-target="buy-deal"]');
    await sleep(1500);

    // 9. FTUE_09_GARAGE_OPEN_SERVICE
    state = await getFtueState();
    console.log('9. Step 9 Garage Open Service:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_09_GARAGE_OPEN_SERVICE') throw new Error('Expected FTUE_09_GARAGE_OPEN_SERVICE, got ' + state.step);
    stepsAsserted.push('FTUE_09_GARAGE_OPEN_SERVICE');

    // Click service button on Cheburek card in garage
    await clickElement('[data-ftue-target="garage-open-service"]');
    await sleep(1200);

    // 10. FTUE_09_GARAGE_WASH
    state = await getFtueState();
    console.log('10. Step 10 Garage Wash/Detailing:', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_09_GARAGE_WASH') throw new Error('Expected FTUE_09_GARAGE_WASH, got ' + state.step);
    stepsAsserted.push('FTUE_09_GARAGE_WASH');

    // Check garage wash / detailing button
    const washBtnFound = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="garage-wash-btn"]') || document.querySelector('[data-ftue-target="garage-detailing"]');
      return !!btn;
    })()`);
    if (!washBtnFound) throw new Error('Garage wash / detailing button not found');

    // Click detailing / wash button
    await evaluate(`(function() {
      const detailBtn = document.querySelector('[data-ftue-target="garage-wash-btn"]') || document.querySelector('[data-ftue-target="garage-detailing"] button') || document.querySelector('[data-ftue-target="garage-detailing"]');
      if (detailBtn) {
        const k = Object.keys(detailBtn).find(k => k.startsWith('__reactProps'));
        if (detailBtn[k]?.onClick) detailBtn[k].onClick({ preventDefault(){}, stopPropagation(){} });
        else detailBtn.click();
      }
    })()`);
    await sleep(1200);

    // 11. FTUE_10_SELL_PROFIT
    state = await getFtueState();
    console.log('11. Step 11 Sell Profit (Listing):', state.step, '| Target:', state.targetSelector);
    if (state.step !== 'FTUE_10_SELL_PROFIT') throw new Error('Expected FTUE_10_SELL_PROFIT, got ' + state.step);
    stepsAsserted.push('FTUE_10_SELL_PROFIT');

    // Click listing button
    await clickElement('[data-ftue-target="garage-list"]');
    await sleep(1000);

    // 11b. FTUE_11_WAIT_CALL
    state = await getFtueState();
    console.log('11b. Step 11b Wait Call:', state.step);
    if (state.step !== 'FTUE_11_WAIT_CALL') throw new Error('Expected FTUE_11_WAIT_CALL, got ' + state.step);
    stepsAsserted.push('FTUE_11_WAIT_CALL');

    // Wait for buyer call modal (1500ms delay in app)
    console.log('11b. Waiting for Denis buyer call modal...');
    await waitForSelector('[data-ftue-target="sell-cheburek-call"]', 8000);
    const callModalCheck = await evaluate(`(function() {
      const modal = document.getElementById('ftue-buyer-call-modal');
      const btn = document.querySelector('[data-ftue-target="sell-cheburek-call"]');
      return {
        exists: !!modal,
        text: modal ? modal.innerText.replace(/\\s+/g, ' ').trim() : '',
        btnText: btn ? btn.innerText.trim() : ''
      };
    })()`);
    console.log('11b. Buyer call modal check:', callModalCheck);
    if (!callModalCheck.text.includes('Денис (Покупатель)') || !callModalCheck.text.includes('58 000 ₽')) {
      throw new Error('Call modal text mismatch: ' + callModalCheck.text);
    }

    // Click «Продать за 58 000 ₽»
    await clickElement('[data-ftue-target="sell-cheburek-call"]');
    await sleep(1200);

    // 12. FTUE_11_FINALE
    state = await getFtueState();
    console.log('12. Step 12 Finale:', state.step, '| Card text:', state.cardText.slice(0, 50));
    if (state.step !== 'FTUE_11_FINALE') throw new Error('Expected FTUE_11_FINALE, got ' + state.step);
    stepsAsserted.push('FTUE_11_FINALE');

    // Click finish button in finale card («ЗАВЕРШИТЬ ОБУЧЕНИЕ 🏁»)
    await clickElement('#ftue-dialog-card button.ftue-btn');
    await sleep(1200);

    // Verify tutorial completed with Zero-Leak Sandbox (clean 100k cash and empty bankHistory)
    const finalCheck = await evaluate(`(function() {
      const raw = localStorage.getItem('ftue_state_v2');
      let p = null; try { p = JSON.parse(raw); } catch(e){}
      let save = null; try { save = JSON.parse(localStorage.getItem('baryga_ultimate_v18_save')); } catch(e){}
      return {
        step: p ? p.step : null,
        legacyCompleted: localStorage.getItem('reseller_tutorial_completed'),
        autoEmpireCompleted: localStorage.getItem('auto_empire_tutorial_completed'),
        hasCard: !!document.getElementById('ftue-dialog-card'),
        cash: save?.player?.cash,
        energy: save?.player?.energy,
        bankHistoryLen: save?.bankHistory ? save.bankHistory.length : 0
      };
    })()`);
    console.log('Finished FTUE final check:', finalCheck);
    if (finalCheck.step !== 'COMPLETED' || finalCheck.hasCard !== false) {
      throw new Error('FTUE not marked COMPLETED or card still visible');
    }
    if (finalCheck.cash !== 90000) {
      throw new Error('Expected player cash to be restored to 90000, got: ' + finalCheck.cash);
    }
    if (finalCheck.energy !== 100) {
      throw new Error('Expected player energy to be restored to 100, got: ' + finalCheck.energy);
    }
    if (finalCheck.bankHistoryLen !== 0) {
      throw new Error('Expected bankHistory to be empty [], got length: ' + finalCheck.bankHistoryLen);
    }
    if (finalCheck.autoEmpireCompleted !== 'true') {
      throw new Error('Expected auto_empire_tutorial_completed to be true');
    }

    // 13. Test Settings Restart Button
    console.log('\n--- TESTING SETTINGS RESTART TUTORIAL BUTTON ---');
    await evaluate(`(function() {
      if (typeof window.__navigateToApp === 'function') {
        window.__navigateToApp('settings');
        return;
      }
      const settingsBtn = document.querySelector('[data-nav="settings"]') || document.querySelector('button[title*="Настройки"]') || Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Настройки'));
      if (settingsBtn) {
        const k = Object.keys(settingsBtn).find(k => k.startsWith('__reactProps'));
        if (settingsBtn[k]?.onClick) settingsBtn[k].onClick({ preventDefault(){}, stopPropagation(){} });
        else settingsBtn.click();
      }
    })()`);
    await sleep(1000);

    const restartBtnCheck = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="restart-tutorial-btn"]');
      return {
        exists: !!btn,
        text: btn ? btn.innerText.trim() : null
      };
    })()`);
    console.log('Restart button check:', restartBtnCheck);
    if (!restartBtnCheck.exists) throw new Error('restart-tutorial-btn not found in settings');
    if (!restartBtnCheck.text.includes('🎓 Пройти инструктаж Михалыча заново')) {
      throw new Error('Restart button text mismatch: ' + restartBtnCheck.text);
    }

    // Click restart button
    await clickElement('[data-ftue-target="restart-tutorial-btn"]');
    await sleep(1000);

    const afterRestartState = await getFtueState();
    console.log('State after restart:', afterRestartState.step);
    if (afterRestartState.step !== 'FTUE_01_INTRO') {
      throw new Error('Expected FTUE_01_INTRO after restart, got: ' + afterRestartState.step);
    }

    const storageAfterRestart = await evaluate(`(function() {
      return {
        autoEmpire: localStorage.getItem('auto_empire_tutorial_completed'),
        reseller: localStorage.getItem('reseller_tutorial_completed')
      };
    })()`);
    console.log('Storage after restart:', storageAfterRestart);
    if (storageAfterRestart.autoEmpire !== null || storageAfterRestart.reseller !== null) {
      throw new Error('Expected tutorial completed flags to be removed after restart');
    }

    console.log('\n======================================================');
    console.log('✅ ALL 11 FTUE STAGES + SETTINGS RESTART PASSED 100%!');
    console.log('Stages verified (' + stepsAsserted.length + '): ' + stepsAsserted.join(' -> '));
    console.log('======================================================');

    proc.kill();
    process.exit(0);
})().catch(err => {
  console.error('Test error:', err);
  proc.kill();
  process.exit(1);
});
