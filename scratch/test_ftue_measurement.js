const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9226',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9226/json');
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page');
    if (!page) { proc.kill(); return; }

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({ id: 2, method: 'Log.enable' }));

      // Wait 6 seconds for Babel to compile and game to mount
      setTimeout(() => {
        // Evaluate: check current state and simulate measurement
        ws.send(JSON.stringify({
          id: 10,
          method: 'Runtime.evaluate',
          params: {
            expression: `(function() {
              const res = {};
              // Check ftue in localStorage
              res.localFtue = localStorage.getItem('ftue_state_v2');
              res.dialogText = document.getElementById('ftue-dialog-card') ? document.getElementById('ftue-dialog-card').innerText : 'NO CARD';
              return res;
            })()`,
            returnByValue: true
          }
        }));
      }, 7000);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === 10) {
        console.log('INITIAL STATE:', msg.result?.result?.value);
        // Now simulate entering market, clicking inspect, clicking fender_rr, and finishing probe!
        ws.send(JSON.stringify({
          id: 11,
          method: 'Runtime.evaluate',
          params: {
            expression: `(function() {
              // Click action on intro
              const btn = document.querySelector('#ftue-dialog-card button');
              if (btn) btn.click(); // Intro -> Energy
              return { clicked: !!btn };
            })()`,
            returnByValue: true
          }
        }));
        setTimeout(() => {
          ws.send(JSON.stringify({
            id: 12,
            method: 'Runtime.evaluate',
            params: {
              expression: `(function() {
                const btn = document.querySelector('#ftue-dialog-card button');
                if (btn) btn.click(); // Energy -> Market
                return {
                  cardText: document.getElementById('ftue-dialog-card')?.innerText,
                  localFtue: localStorage.getItem('ftue_state_v2')
                };
              })()`,
              returnByValue: true
            }
          }));
        }, 1000);
      } else if (msg.id === 12) {
        console.log('MARKET STATE:', msg.result?.result?.value);
        // Now click inspect on cheburek
        setTimeout(() => {
          ws.send(JSON.stringify({
            id: 13,
            method: 'Runtime.evaluate',
            params: {
              expression: `(function() {
                const inspectBtn = document.querySelector('[data-ftue-target="inspect-cheburek"]');
                if (inspectBtn) inspectBtn.click();
                return {
                  hasInspectBtn: !!inspectBtn,
                  cardText: document.getElementById('ftue-dialog-card')?.innerText,
                  localFtue: localStorage.getItem('ftue_state_v2')
                };
              })()`,
              returnByValue: true
            }
          }));
        }, 1000);
      } else if (msg.id === 13) {
        console.log('INSPECT STATE:', msg.result?.result?.value);
        // Now click rear right fender
        setTimeout(() => {
          ws.send(JSON.stringify({
            id: 14,
            method: 'Runtime.evaluate',
            params: {
              expression: `(function() {
                const fender = document.querySelector('[data-ftue-target="part-fender_rr"]');
                if (fender) fender.dispatchEvent(new MouseEvent('click', { bubbles: true }));
                return {
                  hasFender: !!fender,
                  hasPaintGameModal: !!document.querySelector('.paint-gauge-track')
                };
              })()`,
              returnByValue: true
            }
          }));
        }, 1000);
      } else if (msg.id === 14) {
        console.log('GAUGE OPEN STATE:', msg.result?.result?.value);
        // Now click gauge measure button (finishPaintProbe)
        setTimeout(() => {
          ws.send(JSON.stringify({
            id: 15,
            method: 'Runtime.evaluate',
            params: {
              expression: `(function() {
                // Find probe button in modal
                const modal = document.querySelector('.paint-gauge-track')?.closest('.fixed');
                const measureBtn = modal ? modal.querySelector('button') : null;
                // Click measureBtn
                if (measureBtn) measureBtn.click();
                return {
                  hasMeasureBtn: !!measureBtn,
                  cardTextAfter: document.getElementById('ftue-dialog-card')?.innerText,
                  localFtueAfter: localStorage.getItem('ftue_state_v2')
                };
              })()`,
              returnByValue: true
            }
          }));
        }, 1000);
      } else if (msg.id === 15) {
        console.log('AFTER MEASURE STATE:', msg.result?.result?.value);
        setTimeout(() => {
          ws.close();
          proc.kill();
          process.exit(0);
        }, 1000);
      }
    };
  } catch (e) {
    console.error('Error:', e);
    proc.kill();
  }
}, 2000);
