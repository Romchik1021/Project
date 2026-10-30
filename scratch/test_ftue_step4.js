const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9227',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9227/json');
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page');
    if (!page) { proc.kill(); return; }

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({ id: 2, method: 'Log.enable' }));

      // Setup initial player state in inspect screen for Cheburek on FTUE_04_PAINT_GAUGE
      setTimeout(() => {
        ws.send(JSON.stringify({
          id: 10,
          method: 'Runtime.evaluate',
          params: {
            expression: `(function() {
              const save = {
                player: {
                  name: 'Саня Кабан',
                  hasCompletedIntro: true,
                  level: 1,
                  currentCity: 'Москва',
                  homeCity: 'Москва',
                  cash: 90000,
                  energy: 100,
                  equipment: { gaugeTier: 1, obdTier: 0, garageTier: 0 },
                  perks: {}
                }
              };
              localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(save));
              localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_04_PAINT_GAUGE' }));
              location.reload();
            })()`
          }
        }));
      }, 3000);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map(a => a.value || a.description || '').join(' ');
        console.log('[BROWSER CONSOLE]', msg.params.type, text);
      }
    };
  } catch (e) {
    console.error('Error:', e);
    proc.kill();
  }
}, 2000);
