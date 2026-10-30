const { spawn } = require('child_process');
const http = require('http');
const WebSocket = require('ws');

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const proc = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9247',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\Users\\Roman\\AppData\\Local\\Temp\\edge_debug_' + Date.now()
  ]);

  await sleep(2000);

  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9247/json', res => {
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

  const evalExp = async (exp) => {
    const res = await send('Runtime.evaluate', { expression: exp, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  };

  await send('Page.enable');
  await send('Page.navigate', { url: 'http://localhost:5173' });
  await sleep(3000);

  // Set step 4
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

  // Fender click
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
  await sleep(1000);

  const initialBtn = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    return btn ? btn.innerText.trim() : 'NO_BTN';
  })()`);
  console.log('1. initialBtn:', initialBtn);

  // Click 1
  await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    if (btn) {
      const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
      const props = reactKey ? btn[reactKey] : null;
      if (props && typeof props.onClick === 'function') {
        props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
      }
    }
  })()`);
  await sleep(800);

  const afterClick1 = await evalExp(`(function() {
    const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
    const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
    return {
      btnText: btn ? btn.innerText.trim() : 'NO_BTN',
      includesRetry: btn ? btn.innerText.includes('Перемерить') : false,
      step: ftue.step
    };
  })()`);
  console.log('2. afterClick1:', afterClick1);

  // If includesRetry: click retry, then click measure
  if (afterClick1.includesRetry) {
    console.log('3. Clicking retry...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      if (btn) {
        const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
        const props = reactKey ? btn[reactKey] : null;
        if (props && typeof props.onClick === 'function') {
          props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
        }
      }
    })()`);
    await sleep(600);

    console.log('4. Clicking measure 2...');
    await evalExp(`(function() {
      const btn = document.querySelector('[data-ftue-target="gauge-measure-btn"]');
      if (btn) {
        const reactKey = Object.keys(btn).find(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
        const props = reactKey ? btn[reactKey] : null;
        if (props && typeof props.onClick === 'function') {
          props.onClick({ preventDefault: () => {}, stopPropagation: () => {} });
        }
      }
    })()`);
    await sleep(1500);

    const afterClick2 = await evalExp(`(function() {
      const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
      return { step: ftue.step };
    })()`);
    console.log('5. afterClick2:', afterClick2);
  } else {
    console.log('3. Not retry mode! Waiting for auto-advance or inspecting step...');
    await sleep(1000);
    const afterDirectHit = await evalExp(`(function() {
      const ftue = JSON.parse(localStorage.getItem('ftue_state_v2') || '{}');
      return { step: ftue.step };
    })()`);
    console.log('4. afterDirectHit:', afterDirectHit);
  }

  proc.kill();
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
