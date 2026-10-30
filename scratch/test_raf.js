const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9236',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(2000);
  const listRes = await fetch('http://127.0.0.1:9236/json');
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
    const positions = await evaluate(`(async function() {
      const res = [];
      for (let i = 0; i < 5; i++) {
        res.push(window.performance.now());
        await new Promise(r => requestAnimationFrame(r));
      }
      return res;
    })()`);
    console.log('RAF timestamps:', positions);
    proc.kill();
    process.exit(0);
  };
})();
