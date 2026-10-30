const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9239',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(2000);
  const listRes = await fetch('http://127.0.0.1:9239/json');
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
    ws.send(JSON.stringify({ id: 998, method: 'Log.enable' }));

    // Listen to console
    ws.addEventListener('message', (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Runtime.consoleAPICalled') {
        console.log('[BROWSER CONSOLE]', d.params.type, d.params.args.map(a => a.value));
      }
    });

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
          currentCity: 'Москва',
          equipment: { gaugeTier: 1 }
        }
      };
      localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(saveObj));
      localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
      window.location.reload();
    })()`);
    await sleep(2500);

    // Step 1
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(800);

    // Step 2
    await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
    await sleep(1000);

    // Step 3
    await evaluate(`document.querySelector('[data-ftue-target="inspect-cheburek"]').click()`);
    await sleep(1200);

    // In step 4: check DOM for fender_rr
    const fenderCheck = await evaluate(`(function() {
      const el = document.querySelector('[data-ftue-target="part-fender_rr"]');
      return {
        exists: !!el,
        tagName: el ? el.tagName : null,
        parentTag: el ? el.parentElement?.tagName : null,
        bbox: el ? el.getBoundingClientRect() : null
      };
    })()`);
    console.log('fenderCheck:', fenderCheck);

    // Click fender_rr using multiple ways (click() and dispatchEvent)
    const clickFenderRes = await evaluate(`(function() {
      const el = document.querySelector('[data-ftue-target="part-fender_rr"]');
      if (!el) return 'no element';
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (typeof el.click === 'function') el.click();
      return 'clicked';
    })()`);
    console.log('clickFenderRes:', clickFenderRes);
    await sleep(1000);

    // Check what is in the DOM now
    const afterFenderClick = await evaluate(`(function() {
      const allButtons = Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.innerText.trim(),
        ftueTarget: b.dataset.ftueTarget,
        visible: getComputedStyle(b).display !== 'none'
      }));
      const measureBtn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      return {
        hasMeasureBtn: !!measureBtn,
        measureBtnText: measureBtn ? measureBtn.innerText.trim() : null,
        buttons: allButtons.filter(b => b.ftueTarget || b.text.includes('датчик') || b.text.includes('замер') || b.text.includes('детал') || b.text.includes('Осмотр') || b.text.includes('В чат'))
      };
    })()`);
    console.log('afterFenderClick:', JSON.stringify(afterFenderClick, null, 2));

    proc.kill();
    process.exit(0);
  };
})();
