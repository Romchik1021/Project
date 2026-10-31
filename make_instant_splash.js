const fs = require('fs');
const { execSync } = require('child_process');

let html = fs.readFileSync('index.html', 'utf8');
fs.writeFileSync('index.html.bak_instant_splash', html, 'utf8');

// 1. Диагностика размера графики
['assets/splash.png', 'assets/splash.jpg'].forEach(file => {
  if (fs.existsSync(file)) {
    const sizeMb = (fs.statSync(file).size / (1024 * 1024)).toFixed(2);
    console.log(`ℹ️ Файл ${file}: ${sizeMb} MB`);
  }
});

// 2. Перехват автозапуска Babel в <head> для мгновенной отрисовки первого кадра
const babelScriptTag = '<script src="vendor/babel.min.js"></script>';
const babelInterceptor = `<script src="vendor/babel.min.js"></script>
  <script>
    (function() {
      if (typeof window !== 'undefined') {
        window.__babelReadyToRun = false;
        window.__runBabelCompilation = function() {
          if (window.__babelReadyToRun || !window.Babel) return;
          window.__babelReadyToRun = true;
          if (typeof window.__originalBabelTransform === 'function') {
            window.__originalBabelTransform.call(window.Babel);
          }
        };
        if (window.Babel && !window.__originalBabelTransform) {
          window.__originalBabelTransform = window.Babel.transformScriptTags;
          window.Babel.transformScriptTags = function() {
            // Блокируем тяжелую синхронную компиляцию на DOMContentLoaded,
            // чтобы браузер гарантированно успел нарисовать сплэш-скрин
          };
        }
      }
    })();
  </script>`;

if (html.includes(babelScriptTag) && !html.includes('__originalBabelTransform')) {
  html = html.replace(babelScriptTag, babelInterceptor);
  console.log('✅ 1. Подключен перехватчик отложенного запуска Babel');
}

// 3. Удаление старой разметки сплэша
if (html.includes('id="game-splash"')) {
  const startIdx = html.indexOf('<!-- ПОЛНОЭКРАННЫЙ СПЛЭШ-СКРИН') !== -1
    ? html.indexOf('<!-- ПОЛНОЭКРАННЫЙ СПЛЭШ-СКРИН')
    : html.indexOf('<div id="game-splash"');
  const rootIdx = html.indexOf('<div id="root"');
  if (startIdx !== -1 && rootIdx !== -1 && startIdx < rootIdx) {
    html = html.slice(0, startIdx) + html.slice(rootIdx);
  }
}

// 4. Полноэкранный сплэш с аппаратным вращением колеса на GPU
const instantSplashMarkup = `  <!-- ПОЛНОЭКРАННЫЙ СПЛЭШ-СКРИН (МГНОВЕННЫЙ СТАРТ И GPU-КОЛЕСО) -->
  <style id="splash-pure-style">
    @keyframes wheel-loader-spin {
      from { transform: translateZ(0) rotate(0deg); }
      to { transform: translateZ(0) rotate(360deg); }
    }
  </style>
  <div id="game-splash" style="position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 9999999; background-color: #070e18; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; overflow: hidden; user-select: none; -webkit-user-select: none; transition: opacity 0.5s ease-out;">
    <img src="assets/splash.png" alt="Заставка" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: center; pointer-events: none; z-index: 1;" />
    
    <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 160px; background: linear-gradient(to top, rgba(7,14,24,0.95) 0%, rgba(7,14,24,0.5) 50%, transparent 100%); pointer-events: none; z-index: 2;"></div>

    <div style="position: relative; z-index: 10; display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 320px; padding: 0 20px 28px; text-align: center; box-sizing: border-box;">
      
      <!-- Крутящееся колесо с аппаратным ускорением на GPU -->
      <div style="position: relative; width: 68px; height: 68px; margin-bottom: 12px;">
        <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 1;">
          <div style="width: 44px; height: 44px; border-radius: 50%; background: #1e293b; border: 1px solid #334155;"></div>
          <div style="position: absolute; right: 8px; top: 14px; width: 12px; height: 22px; background: #e11d48; border-radius: 3px; box-shadow: 0 0 10px rgba(225,29,72,0.9);"></div>
        </div>
        
        <!-- Аппаратный слой композитора (не замирает при нагрузке на JS-поток) -->
        <div style="position: absolute; inset: 0; width: 100%; height: 100%; will-change: transform; transform: translateZ(0); animation: wheel-loader-spin 0.75s linear infinite; transform-origin: center; z-index: 2;">
          <svg viewBox="0 0 100 100" style="width: 100%; height: 100%; display: block;">
            <circle cx="50" cy="50" r="46" fill="none" stroke="#090d16" stroke-width="8"/>
            <circle cx="50" cy="50" r="42" fill="none" stroke="#334155" stroke-width="1.8" stroke-dasharray="6 3"/>
            <circle cx="50" cy="50" r="37" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.5"/>
            <g stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round">
              <line x1="50" y1="16" x2="50" y2="84"/>
              <line x1="16" y1="50" x2="84" y2="50"/>
              <line x1="26" y1="26" x2="74" y2="74"/>
              <line x1="26" y1="74" x2="74" y2="26"/>
            </g>
            <circle cx="50" cy="50" r="11" fill="#020617" stroke="#e2e8f0" stroke-width="1.5"/>
            <circle cx="50" cy="50" r="3.5" fill="#f59e0b"/>
          </svg>
        </div>
      </div>

      <div id="splash-status-text" style="font-family: system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 900; color: #f8fafc; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; min-height: 16px; text-shadow: 0 2px 6px rgba(0,0,0,0.9);">
        Прогреваем мотор...
      </div>

      <div style="width: 100%; height: 5px; background: #0f172a; border: 1px solid #1e293b; border-radius: 9999px; overflow: hidden; padding: 1px; box-sizing: border-box;">
        <div id="splash-progress-bar" style="height: 100%; width: 25%; background: linear-gradient(90deg, #f59e0b 0%, #eab308 50%, #38bdf8 100%); border-radius: 9999px; transition: width 0.3s ease; box-shadow: 0 0 10px rgba(245,158,11,0.6);"></div>
      </div>
    </div>
  </div>

  <script>
    (function() {
      const splash = document.getElementById('game-splash');
      if (!splash) return;
      const statusEl = document.getElementById('splash-status-text');
      const barEl = document.getElementById('splash-progress-bar');
      const phrases = [
        'Калибруем толщиномер...',
        'Сверяем VIN с базами...',
        'Прогреваем мотор...',
        'Ищем живые варианты на рынке...',
        'Заезжаем в гараж...'
      ];
      let pIdx = 0;
      let progress = 25;
      const startTime = Date.now();

      const interval = setInterval(function() {
        pIdx = (pIdx + 1) % phrases.length;
        if (statusEl) statusEl.textContent = phrases[pIdx];
        progress = Math.min(92, progress + 14);
        if (barEl) barEl.style.width = progress + '%';
      }, 350);

      window.__dismissGameSplash = function() {
        clearInterval(interval);
        if (barEl) barEl.style.width = '100%';
        if (statusEl) statusEl.textContent = 'Готово к выезду!';
        
        const elapsed = Date.now() - startTime;
        const delay = Math.max(150, 1000 - elapsed);
        
        setTimeout(function() {
          splash.style.opacity = '0';
          splash.style.pointerEvents = 'none';
          setTimeout(function() {
            splash.style.display = 'none';
          }, 500);
        }, delay);
      };

      // Первый кадр отдаем браузеру для мгновенного рендера заставки,
      // а тяжелую компиляцию Babel запускаем через 80 мс в фоне
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          setTimeout(function() {
            if (typeof window.__runBabelCompilation === 'function') {
              window.__runBabelCompilation();
            }
          }, 80);
        });
      });

      // Резервный таймер запуска компиляции
      setTimeout(function() {
        if (typeof window.__runBabelCompilation === 'function') {
          window.__runBabelCompilation();
        }
      }, 400);

      splash.addEventListener('click', function() {
        if (barEl && barEl.style.width === '100%') {
          window.__dismissGameSplash();
        }
      });
    })();
  </script>
`;

html = html.replace('<div id="root"', instantSplashMarkup + '\n  <div id="root"');
console.log('✅ 2. Заставка с GPU-лоадером встроена в разметку');

fs.writeFileSync('index.html', html, 'utf8');

// 5. AST-валидация и синхронизация
try {
  console.log('🔍 Проверка AST-валидатором...');
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ AST-валидация успешно пройдена!');
  console.log('🚀 Синхронизация ассетов...');
  execSync('node scratch/sync_assets.js', { stdio: 'inherit' });
  console.log('🎉 Готово! Проверьте запуск в браузере через Ctrl + F5.');
} catch (err) {
  console.error('⚠️ Ошибка валидатора, восстанавливаем бэкап...', err.message);
  fs.copyFileSync('index.html.bak_instant_splash', 'index.html');
  process.exit(1);
}