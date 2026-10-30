const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9240',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(2000);
  const listRes = await fetch('http://127.0.0.1:9240/json');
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

  ws.onopen = async () => {
    ws.send(JSON.stringify({ id: 999, method: 'Runtime.enable' }));
    console.log('Waiting for mount...');
    await waitForMount();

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
          currentCity: 'Москва',
          equipment: { gaugeTier: 1 }
        }
      };
      localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(saveObj));
      localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
      window.location.reload();
    })()`);

    await waitForMount();
    await sleep(2000);

    // Step 1
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(1000);

    // Step 2
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(1200);

    // Step 3
    await evaluate(`document.querySelector('[data-ftue-target="inspect-cheburek"]').click()`);
    await sleep(1500);

    // Check Step 4
    const res = await evaluate(`(function() {
      const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
      const gaugeBtnBefore = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      
      // Dispatch proper click event
      const rect = fender.getBoundingClientRect();
      const evt = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2
      });
      fender.dispatchEvent(evt);

      const gaugeBtnAfter = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        fenderFound: !!fender,
        rect: rect,
        gaugeBtnBefore: !!gaugeBtnBefore,
        gaugeBtnAfter: !!gaugeBtnAfter,
        modalAfter: !!document.querySelector('.paint-gauge-modal') || !!document.querySelector('.paint-gauge-track')
      };
    })()`);
    console.log('Result:', JSON.stringify(res, null, 2));

    await sleep(800);

    const checkTrack = await evaluate(`(function() {
      const track = document.querySelector('.paint-gauge-track');
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        hasTrack: !!track,
        hasMeasureBtn: !!btn,
        btnText: btn ? btn.innerText.trim() : null
      };
    })()`);
    console.log('checkTrack after 800ms:', JSON.stringify(checkTrack, null, 2));

    proc.kill();
    process.exit(0);
  };
})();
