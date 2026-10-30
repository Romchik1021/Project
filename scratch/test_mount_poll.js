const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9234',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9234/json');
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({ id: 2, method: 'Log.enable' }));

      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        ws.send(JSON.stringify({
          id: 100 + attempts,
          method: 'Runtime.evaluate',
          params: {
            expression: `({
              rootChildren: document.getElementById('root')?.children?.length || 0,
              hasCard: !!document.getElementById('ftue-dialog-card'),
              dialogText: document.getElementById('ftue-dialog-card')?.innerText?.slice(0, 50) || ''
            })`,
            returnByValue: true
          }
        }));
        if (attempts > 20) {
          clearInterval(interval);
          proc.kill();
          process.exit(1);
        }
      }, 1000);

      ws.onmessage = (e) => {
        const d = JSON.parse(e.data);
        if (d.id >= 101) {
          console.log(`[sec ${d.id - 100}]`, d.result?.result?.value);
          if (d.result?.result?.value?.rootChildren > 0) {
            console.log('REACT MOUNTED AT SECOND', d.id - 100);
            clearInterval(interval);
            proc.kill();
            process.exit(0);
          }
        }
      };
    };
  } catch (err) {
    console.error(err);
    proc.kill();
    process.exit(1);
  }
}, 1500);
