const { spawn } = require('child_process');
const http = require('http');
const WebSocket = require('ws');

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const proc = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9248',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\Users\\Roman\\AppData\\Local\\Temp\\edge_trace_' + Date.now()
  ]);

  await sleep(2000);

  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9248/json', res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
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

  ws.on('message', (msg) => {
    const data = JSON.parse(msg);
    if (data.method === 'Runtime.consoleAPICalled') {
      console.log('BROWSER CONSOLE:', data.params.type, data.params.args.map(a => a.value || a.description).join(' '));
    }
  });

  const evalExp = async (exp) => {
    const res = await send('Runtime.evaluate', { expression: exp, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:5500/index.html' });
  await sleep(3000);

  // Set step 4
  await evalExp(`(function() {
    localStorage.setItem('ftue_state_v2', JSON.stringify({
      step: 'FTUE_04_PAINT_GAUGE',
      active: true,
      lastSeen: Date.now()
    }));
  })()`);
  await send('Page.navigate', { url: 'http://127.0.0.1:5500/index.html' });
  await sleep(3000);

  // Inspect market and click Cheburek
  const carBtn = await evalExp(`!!document.querySelector('[data-ftue-target="inspect-cheburek"]')`);
  console.log('Has Cheburek btn:', carBtn);
  if (carBtn) {
    await evalExp(`document.querySelector('[data-ftue-target="inspect-cheburek"]').click()`);
  }
  await sleep(2000);

  // Check fender
  const fenderInfo = await evalExp(`(function() {
    const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
    if (!fender) return { err: 'no fender' };
    const reactKey = Object.keys(fender).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? fender[reactKey] : null;
    return {
      hasFender: true,
      hasOnClick: typeof props?.onClick === 'function'
    };
  })()`);
  console.log('Fender info:', fenderInfo);

  // Click fender
  await evalExp(`(function() {
    const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
    if (fender) {
      const reactKey = Object.keys(fender).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? fender[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      }
    }
  })()`);
  await sleep(1500);

  // Inspect gauge button and modal
  const gaugeInfo = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (!btn) return { err: 'no gauge btn' };
    const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? btn[reactKey] : null;
    return {
      btnText: btn.innerText.trim(),
      hasOnClick: typeof props?.onClick === 'function'
    };
  })()`);
  console.log('Gauge btn info:', gaugeInfo);

  // Click gauge button (attempt 1)
  const click1Res = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (!btn) return { err: 'no btn' };
    const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
    const props = reactKey ? btn[reactKey] : null;
    if (props && typeof props.onClick === 'function') {
      props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      return { clickedVia: 'reactProps' };
    }
    btn.click();
    return { clickedVia: 'domClick' };
  })()`);
  console.log('Click 1 res:', click1Res);
  await sleep(1000);

  // Inspect state after click 1
  const afterClick1 = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
    return {
      btnText: btn ? btn.innerText.trim() : null,
      step: ftue.step
    };
  })()`);
  console.log('After click 1:', afterClick1);

  if (afterClick1.btnText && afterClick1.btnText.includes('Перемерить')) {
    console.log('Attempting retry click...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? btn[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      }
    })()`);
    await sleep(600);

    console.log('Attempting measure attempt 2 click...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? btn[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      }
    })()`);
    await sleep(1500);

    const afterClick2 = await evalExp(`(function() {
      const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
      return { step: ftue.step };
    })()`);
    console.log('After click 2:', afterClick2);
  }

  proc.kill();
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
