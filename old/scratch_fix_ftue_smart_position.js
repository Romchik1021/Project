const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// Ищем определение компонента FTUEOverlay
const ftueOverlayRegex = /function FTUEOverlay\(\{[\s\S]*?return \([\s\S]*?<\/React\.Fragment>\s*\);\s*\}/;

const newFTUEOverlay = `function FTUEOverlay({ ftueStep, onSkip, onAction }) {
      const conf = FTUE_CONFIG[ftueStep];
      const [cardPosition, setCardPosition] = React.useState('bottom'); // 'bottom' | 'top'

      React.useEffect(() => {
        document.querySelectorAll('.ftue-pulse-target').forEach(el => {
          el.classList.remove('ftue-pulse-target');
          const hint = el.querySelector('.ftue-action-pointer');
          if (hint) hint.remove();
        });

        if (conf?.highlight) {
          const el = document.querySelector(conf.highlight);
          if (el) {
            el.classList.add('ftue-pulse-target');

            // 1. Умный расчет положения плашки: избегаем перекрытия цели
            const rect = el.getBoundingClientRect();
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
            
            // Если цель в нижней половине (или ближе 240px к низу) - плашку убираем НАВЕРХ
            if (rect.top > viewportHeight / 2 || rect.bottom > viewportHeight - 240) {
              setCardPosition('top');
            } else {
              setCardPosition('bottom');
            }

            // 2. Плавный автоскролл к цели, если она вне видимости
            try {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch (e) { }

            // 3. Добавляем мерцающий указатель "👉 НАЖМИ СЮДА" над элементом
            if (!el.querySelector('.ftue-action-pointer') && getComputedStyle(el).position !== 'static') {
              const pointer = document.createElement('div');
              pointer.className = 'ftue-action-pointer';
              pointer.innerHTML = '👉 ЖМИ СЮДА';
              el.appendChild(pointer);
            }
          } else {
            setCardPosition('bottom');
          }
        } else {
          setCardPosition('bottom');
        }

        return () => {
          document.querySelectorAll('.ftue-pulse-target').forEach(el => {
            el.classList.remove('ftue-pulse-target');
            const hint = el.querySelector('.ftue-action-pointer');
            if (hint) hint.remove();
          });
        };
      }, [ftueStep, conf?.highlight]);

      if (!conf || ftueStep === 'COMPLETED') return null;

      const isTop = cardPosition === 'top';

      return (
        <React.Fragment>
          <style>{\`
            #ftue-overlay {
              position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
              background: rgba(10, 15, 25, 0.45); z-index: 9990;
              pointer-events: none; transition: opacity 0.3s;
            }
            #ftue-dialog-card {
              position: fixed; left: 50%; transform: translateX(-50%);
              width: 92%; max-width: 480px; background: #1a2233; border: 2px solid #f39c12;
              border-radius: 16px; padding: 14px 16px; box-shadow: 0 10px 35px rgba(0,0,0,0.92);
              z-index: 9999; color: #fff; font-family: inherit;
              transition: top 0.3s ease, bottom 0.3s ease;
            }
            #ftue-dialog-card.pos-bottom {
              bottom: 20px; top: auto;
              animation: ftueSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #ftue-dialog-card.pos-top {
              top: 20px; bottom: auto;
              animation: ftueSlideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }
            @keyframes ftueSlideUp {
              from { transform: translate(-50%, 20px); opacity: 0; }
              to { transform: translate(-50%, 0); opacity: 1; }
            }
            @keyframes ftueSlideDown {
              from { transform: translate(-50%, -20px); opacity: 0; }
              to { transform: translate(-50%, 0); opacity: 1; }
            }
            .ftue-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
            .ftue-avatar { font-weight: 800; color: #f1c40f; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
            .ftue-skip { background: transparent; border: none; color: #8892b0; font-size: 11px; cursor: pointer; text-decoration: underline; }
            .ftue-skip:hover { color: #cbd5e1; }
            .ftue-text { font-size: 13px; line-height: 1.45; color: #ecf0f1; margin-bottom: 12px; }
            .ftue-btn {
              width: 100%; padding: 10px; background: #27ae60; border: none; border-radius: 10px;
              color: #fff; font-weight: 800; font-size: 13px; cursor: pointer; text-transform: uppercase;
              box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4); transition: transform 0.1s, background 0.2s;
            }
            .ftue-btn:hover { background: #2ecc71; }
            .ftue-btn:active { transform: scale(0.98); }
            
            /* МОЩНАЯ НЕОНОВАЯ ПОДСВЕТКА ЦЕЛИ */
            .ftue-pulse-target {
              position: relative !important; z-index: 9995 !important;
              pointer-events: auto !important;
              box-shadow: 0 0 0 3px #f1c40f, 0 0 25px 6px rgba(243, 156, 18, 0.85) !important;
              animation: ftueGlow 1.2s infinite alternate !important;
            }
            @keyframes ftueGlow {
              from { box-shadow: 0 0 0 3px #f1c40f, 0 0 15px rgba(243, 156, 18, 0.6); transform: scale(1); }
              to { box-shadow: 0 0 0 4px #e67e22, 0 0 32px 8px rgba(230, 126, 34, 0.95); transform: scale(1.02); }
            }
            .ftue-action-pointer {
              position: absolute; top: -28px; left: 50%; transform: translateX(-50%);
              background: #f39c12; color: #0f172a; font-weight: 900; font-size: 10px;
              padding: 2px 8px; border-radius: 6px; white-space: nowrap; pointer-events: none;
              box-shadow: 0 2px 8px rgba(0,0,0,0.5); animation: ftueBob 0.8s infinite alternate;
              z-index: 10000;
            }
            @keyframes ftueBob {
              from { transform: translate(-50%, 0); }
              to { transform: translate(-50%, -5px); }
            }
          \`}</style>
          <div id="ftue-overlay" />
          <div id="ftue-dialog-card" className={\`pointer-events-auto \${isTop ? 'pos-top' : 'pos-bottom'}\`}>
            <div className="ftue-header">
              <span className="ftue-avatar">🧔 Михалыч (Наставник)</span>
              <button type="button" className="ftue-skip" onClick={onSkip}>
                Пропустить
              </button>
            </div>
            <div className="ftue-text">{conf.text}</div>
            {conf.btnText && (
              <button
                type="button"
                className="ftue-btn"
                onClick={() => {
                  if (onAction) onAction(ftueStep);
                }}
              >
                {conf.btnText}
              </button>
            )}
          </div>
        </React.Fragment>
      );
    }`;

if (ftueOverlayRegex.test(html)) {
  html = html.replace(ftueOverlayRegex, newFTUEOverlay);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('2. ✅ Компонент FTUEOverlay обновлен с умным позиционированием и неоновой подсветкой!');
  
  console.log('3. Проверка AST-валидатором...');
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('4. Синхронизация ассетов...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ГОТОВО! Теперь плашка автоматически перепрыгивает наверх, а кнопки ярко светятся.');
} else {
  console.error('❌ Не удалось найти блок FTUEOverlay в index.html');
}