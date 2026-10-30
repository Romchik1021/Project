const { spawn } = require('child_process');
const http = require('http');
const WebSocket = require('ws');

(async () => {
  const proc = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
    '--headless=new',
    '--remote-debugging-port=9254',
    '--no-sandbox',
    '--disable-gpu',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));
  const targets = await new Promise(r => http.get('http://127.0.0.1:9254/json', res => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => r(JSON.parse(d)));
  }));
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise(r => ws.on('open', r));

  function send(method, params) {
    return new Promise(r => {
      const h = msg => {
        const d = JSON.parse(msg);
        if (d.id === 1) { ws.off('message', h); r(d); }
      };
      ws.on('message', h);
      ws.send(JSON.stringify({ id: 1, method, params }));
    });
  }

  const res = await send('Runtime.evaluate', { expression: '1 + 2', returnByValue: true });
  console.log('Exact CDP msg:', JSON.stringify(res));
  proc.kill();
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
