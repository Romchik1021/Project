const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9238',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(2000);
  const listRes = await fetch('http://127.0.0.1:9238/json');
  const pages = await listRes.json();
  const page = pages.find(p => p.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);

  let msgId = 1;
  function evaluate(expr) {
    return new Promise((resolve, reject) => {
      const curId = msgId++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === curId) {
          ws.removeEventListener('message', handler);
          if (msg.result?.exceptionDetails) reject(msg.result.exceptionDetails);
          else resolve(msg.result?.result?.value);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: curId, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } }));
    });
  }

  ws.onopen = async () => {
    ws.send(JSON.stringify({ id: 999, method: 'Runtime.enable' }));
    await sleep(2000);

    await evaluate(`(function() {
      localStorage.removeItem('ftue_state_v2');
      localStorage.removeItem('reseller_tutorial_completed');
      localStorage.removeItem('auto_empire_tutorial_completed');
      const saveObj = {
        player: {
          name: 'Саня «Кабан»',
          hasCompletedIntro: true,
          cash: 100000,
          energy: 100,
          maxEnergy: 100,
          equipment: { gaugeTier: 1 }
        }
      };
      localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(saveObj));
      localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
      window.location.reload();
    })()`);
    await sleep(2500);

    // Step 1: click «Я в деле»
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(1000);

    // Step 2: click «На авторынок»
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(1200);

    // Step 3: click Cheburek inspect
    await evaluate(`document.querySelector('[data-ftue-target="inspect-cheburek"]').click()`);
    await sleep(1500);

    // Now in Step 4!
    const step4Info = await evaluate(`(function() {
      const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
      const gaugeBtn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        step: JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step,
        hasFender: !!fender,
        fenderTag: fender ? fender.tagName : null,
        hasGaugeBtn: !!gaugeBtn,
        gaugeBtnText: gaugeBtn ? gaugeBtn.innerText.trim() : null
      };
    })()`);
    console.log('step4Info before clicking fender:', step4Info);

    // Now click fender
    const clickFenderResult = await evaluate(`(function() {
      const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
      if (!fender) return { error: 'no fender' };
      // Simulate click
      fender.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return { clicked: true };
    })()`);
    console.log('clickFenderResult:', clickFenderResult);
    await sleep(1000);

    const step4AfterFender = await evaluate(`(function() {
      const gaugeBtn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        hasGaugeBtn: !!gaugeBtn,
        gaugeBtnText: gaugeBtn ? gaugeBtn.innerText.trim() : null,
        modalVisible: !!document.querySelector('.paint-gauge-modal') || (gaugeBtn && getComputedStyle(gaugeBtn).display !== 'none')
      };
    })()`);
    console.log('step4AfterFender:', step4AfterFender);

    proc.kill();
    process.exit(0);
  };
})();
