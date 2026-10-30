const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9247',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  let page;
  for (let i = 0; i < 15; i++) {
    try {
      const r = await fetch('http://127.0.0.1:9247/json');
      page = (await r.json()).find(p => p.type === 'page');
      if (page) break;
    } catch (e) {}
    await sleep(500);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(res => { if (ws.readyState === 1) res(); else ws.addEventListener('open', res); });
  
  let id = 1;
  function evaluate(expr) {
    return new Promise((res, rej) => {
      const cur = id++;
      const h = e => {
        const m = JSON.parse(e.data);
        if (m.id === cur) { ws.removeEventListener('message', h); res(m.result?.result?.value); }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: cur, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } }));
    });
  }

  ws.send(JSON.stringify({ id: 999, method: 'Runtime.enable' }));
  await sleep(2500);

  // Init save & reload
  await evaluate(`(function() {
    localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify({ player: { name: 'Саня', hasCompletedIntro: true, cash: 100000, energy: 100, maxEnergy: 100, currentCity: 'Москва', homeCity: 'Москва', equipment: { gaugeTier: 1 } } }));
    localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
    setTimeout(() => window.location.reload(), 50);
    return true;
  })()`);

  await sleep(2500);
  await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
  await sleep(1000);
  await evaluate(`document.querySelector('#ftue-dialog-card button').click()`);
  await sleep(1200);
  await evaluate(`document.querySelector('[data-ftue-target="inspect-cheburek"]').click()`);
  await sleep(1500);

  // Click fender
  await evaluate(`(function() {
    const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
    const k = Object.keys(fender).find(k => k.startsWith('__reactProps'));
    fender[k]?.onClick({ preventDefault(){}, stopPropagation(){} });
  })()`);
  await sleep(800);

  // Inspect button before click
  const b1 = await evaluate(`document.querySelector('[data-ftue-target="gauge-measure-btn"]')?.innerText`);
  console.log('Button before measure click:', b1);

  // Click measure button
  const clickRes = await evaluate(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (!btn) return 'no btn';
    const k = Object.keys(btn).find(k => k.startsWith('__reactProps'));
    if (btn[k]?.onClick) {
      btn[k].onClick({ preventDefault(){}, stopPropagation(){} });
      return 'clicked react';
    }
    btn.click();
    return 'clicked native';
  })()`);
  console.log('Click res:', clickRes);

  await sleep(800);
  const b2 = await evaluate(`document.querySelector('[data-ftue-target="gauge-measure-btn"]')?.innerText`);
  console.log('Button after 800ms:', b2);
  const bodyText = await evaluate(`document.body.innerText`);
  console.log('Has Err: TILT?', bodyText.includes('TILT'));
  console.log('Has 580?', bodyText.includes('580'));
  console.log('ftueStep in storage:', await evaluate(`JSON.parse(localStorage.getItem('ftue_state_v2') || '{}').step`));

  proc.kill();
  process.exit(0);
})().catch(err => {
  console.error('Err:', err);
  proc.kill();
  process.exit(1);
});
