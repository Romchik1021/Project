const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const target = `  <script>
    if (typeof window !== 'undefined' && !window.__DEV__) {
      const noop = function () { };
      window.console.log = noop;
      window.console.info = noop;
      window.console.debug = noop;
    }
  </script>`.replace(/\r?\n/g, '\r\n');

const replacement = `  <script>
    if (typeof window !== 'undefined' && !window.__DEV__) {
      const noop = function () { };
      window.console.log = noop;
      window.console.info = noop;
      window.console.debug = noop;
    }
    window.addEventListener('error', function (e) {
      var root = document.getElementById('root');
      if (root && (!root.children || root.children.length === 0)) {
        root.innerHTML = '<div style="color:#f87171;background:#030712;padding:24px;font-family:sans-serif;height:100vh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;"><div style="font-size:32px;margin-bottom:12px;">⚠️</div><h2 style="font-size:16px;font-weight:bold;margin-bottom:8px;color:#fff;">Сбой запуска интерфейса</h2><p style="font-size:12px;color:#94a3b8;max-width:320px;margin-bottom:16px;">' + (e.message || 'Ошибка загрузки модулей') + '</p><button onclick="location.reload()" style="background:#2563eb;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">Повторить</button></div>';
      }
    });
  </script>`.replace(/\r?\n/g, '\r\n');

if (html.includes(target)) {
  html = html.replace(target, replacement);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('✅ Added error handler to index.html');
} else {
  console.log('Target not found');
}
