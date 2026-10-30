const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9232',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9232/json');
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      setTimeout(() => {
        ws.send(JSON.stringify({
          id: 2,
          method: 'Runtime.evaluate',
          params: {
            expression: `(function() {
              const el = document.getElementById('ftue-dialog-card');
              const btns = Array.from(document.querySelectorAll('button')).map(b => ({
                text: b.innerText,
                className: b.className,
                id: b.id
              }));
              return {
                cardExists: !!el,
                outer: el ? el.outerHTML : 'none',
                btnsCount: btns.length,
                btnsSample: btns.slice(0, 10),
                bodyTextSample: document.body.innerText.slice(0, 400)
              };
            })()`,
            returnByValue: true
          }
        }));
      }, 7000);
    };
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.id === 2) {
        console.log('Result:', JSON.stringify(d.result.result.value, null, 2));
        proc.kill();
        process.exit(0);
      }
    };
  } catch (err) {
    console.error(err);
    proc.kill();
    process.exit(1);
  }
}, 1500);
