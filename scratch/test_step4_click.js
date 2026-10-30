const { spawn } = require('child_process');
const http = require('http');
const WebSocket = require('ws');

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const proc = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9246',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\Users\\Roman\\AppData\\Local\\Temp\\edge_step4_' + Date.now()
  ]);

  await sleep(2000);

  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9246/json', res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const wsUrl = targets[0].webSocketDebuggerUrl;
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.on('open', r));

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const curId = id++;
    const handler = (msg) => {
      const res = JSON.parse(msg);
      if (res.id === curId) {
        ws.off('message', handler);
        resolve(res.result);
      }
    };
    ws.on('message', handler);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

  const evalExp = async (exp) => {
    const res = await send('Runtime.evaluate', { expression: exp, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  };

  await send('Page.enable');
  await send('Page.navigate', { url: 'http://localhost:5173' });
  await sleep(3000);

  // Advance to step 4
  await evalExp(`(function() {
    localStorage.setItem('ftue_state_v2', JSON.stringify({
      step: 'FTUE_04_PAINT_GAUGE',
      active: true,
      lastSeen: Date.now()
    }));
  })()`);
  await send('Page.navigate', { url: 'http://localhost:5173' });
  await sleep(3000);

  // Click Cheburek in market
  await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
    if (btn) btn.click();
  })()`);
  await sleep(1500);

  // Click fender
  const fenderRes = await evalExp(`(function() {
    const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
    if (!fender) return { err: 'no fender' };
    const reactKey = Object.keys(fender).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? fender[reactKey] : null;
    if (props && typeof props.onClick === 'function') {
      props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      return { ok: true, via: 'reactProps' };
    }
    fender.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return { ok: true, via: 'mouseEvent' };
  })()`);
  console.log('fenderRes:', fenderRes);
  await sleep(1000);

  // Inspect gauge button
  const btnInfo = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (!btn) return { err: 'no btn' };
    const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? btn[reactKey] : null;
    return {
      text: btn.innerText.trim(),
      hasOnClick: typeof props?.onClick === 'function',
      tag: btn.tagName
    };
  })()`);
  console.log('btnInfo before click:', btnInfo);

  // Click gauge button directly via React props!
  const clickRes1 = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (!btn) return { err: 'no btn' };
    const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? btn[reactKey] : null;
    if (props && typeof props.onClick === 'function') {
      props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      return { ok: true, via: 'reactProps' };
    }
    btn.click();
    return { ok: true, via: 'domClick' };
  })()`);
  console.log('clickRes1:', clickRes1);
  await sleep(1000);

  // Check state after click 1
  const after1 = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
    return {
      btnText: btn ? btn.innerText.trim() : null,
      step: ftue.step
    };
  })()`);
  console.log('after click 1:', after1);

  // If retry button: click retry
  if (after1.btnText && after1.btnText.includes('Перемерить')) {
    console.log('Clicking retry button...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? btn[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      } else {
        btn.click();
      }
    })()`);
    await sleep(600);

    console.log('Clicking measure button attempt 2...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? btn[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      } else {
        btn.click();
      }
    })()`);
    await sleep(1500);

    const after2 = await evalExp(`(function() {
      const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
      return { step: ftue.step };
    })()`);
    console.log('after click 2:', after2);
  }

  proc.kill();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
