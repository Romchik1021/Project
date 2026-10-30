const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9237',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(2000);
  const listRes = await fetch('http://127.0.0.1:9237/json');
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
    await sleep(3000);

    // Setup FTUE at FTUE_04_PAINT_GAUGE with Cheburek active
    const setup = await evaluate(`(function() {
      const raw = localStorage.getItem('baryga_ultimate_v18_save');
      const save = raw ? JSON.parse(raw) : { player: {} };
      save.player.hasCompletedIntro = true;
      localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(save));
      localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_03_MARKET_SELECT' }));
      window.location.reload();
    })()`);
    await sleep(3000);

    // Click inspect Cheburek
    const clickedInspect = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
      if (btn) { btn.click(); return true; }
      return false;
    })()`);
    console.log('clickedInspect:', clickedInspect);
    await sleep(1500);

    // Click fender_rr
    const clickedFender = await evaluate(`(function() {
      const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
      if (fender) {
        fender.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return true;
      }
      return false;
    })()`);
    console.log('clickedFender:', clickedFender);
    await sleep(1000);

    // Inspect gauge modal state before click
    const beforeClick = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        hasBtn: !!btn,
        btnText: btn ? btn.innerText.trim() : null,
        ftueStep: JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step
      };
    })()`);
    console.log('beforeClick:', beforeClick);

    // Click gauge button
    const clickResult = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      if (btn) btn.click();
      return true;
    })()`);
    console.log('clickResult:', clickResult);
    await sleep(1000);

    // Inspect state after 1st click
    const after1stClick = await evaluate(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        hasBtn: !!btn,
        btnText: btn ? btn.innerText.trim() : null,
        ftueStep: JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step,
        modalText: (document.querySelector('.paint-gauge-modal') || document.body).innerText
      };
    })()`);
    console.log('after1stClick:');
    console.log('btnText:', after1stClick.btnText);
    console.log('ftueStep:', after1stClick.ftueStep);
    console.log('has Err: TILT?:', after1stClick.modalText.includes('Err: TILT'));

    proc.kill();
    process.exit(0);
  };
})();
