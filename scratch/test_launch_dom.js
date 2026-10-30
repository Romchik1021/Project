const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9229',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9229/json');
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
              return {
                card: !!document.getElementById('ftue-dialog-card'),
                text: document.getElementById('ftue-dialog-card')?.innerText,
                ftueStorage: localStorage.getItem('ftue_state_v2'),
                saveKey: localStorage.getItem('baryga_save_v1')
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
        console.log('DOM check:', d.result.result.value);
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
