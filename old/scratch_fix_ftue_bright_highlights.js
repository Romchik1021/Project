const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ОБНОВЛЕНИЕ FTUE_CONFIG СО ВСЕМИ ШАГАМИ И КОРРЕКТНЫМИ СЕЛЕКТОРАМИ ---
const newFtueConfig = `const FTUE_CONFIG = {
      FTUE_01_INTRO: {
        step: 'FTUE_01_INTRO',
        text: "Здорово, студент! Рынок б/у тачек — не салон с шампанским. Либо ты варишь маржу, либо тебя обувают на первом же перекрёстке. Слушай меня — останешься с деньгами.",
        btnText: "Я в деле, Михалыч!",
        highlight: null
      },
      FTUE_02_ENERGY: {
        step: 'FTUE_02_ENERGY',
        text: "Видишь молнию (⚡)? Это твои силы на день. Осмотр, проверка доков, споры у капота и бокс жрут силы. Ноль на шкале — с ног свалишься. Запомнил? Погнали на рынок!",
        btnText: "На авторынок ➔",
        highlight: '[data-ftue-target="energy"]'
      },
      FTUE_03_MARKET_SELECT: {
        step: 'FTUE_03_MARKET_SELECT',
        text: "Вон дед выкатил 'Чебурек'. Не верь на слово про идеальное состояние, жми яркую кнопку 'Осмотр'!",
        btnText: null,
        highlight: '[data-ftue-target="inspect-cheburek"], .market-btn-inspect'
      },
      FTUE_04_PAINT_GAUGE: {
        step: 'FTUE_04_PAINT_GAUGE',
        text: "Доставай толщиномер! Тыкай в заднее правое крыло и жми кнопку 'СНЯТЬ ПОКАЗАНИЕ' строго в зелёной зоне!",
        btnText: null,
        highlight: '[data-ftue-target="gauge-measure-btn"], [data-ftue-target="part-fender_rr"]'
      },
      FTUE_05_DOCS_CHECK: {
        step: 'FTUE_05_DOCS_CHECK',
        text: "Никогда не бери тачку без проверки ПТС! Жми карточку 'ГИБДД / ФССП' и проверь дубликат!",
        btnText: null,
        highlight: '[data-ftue-target="docs-check"]'
      },
      FTUE_05_CLOSE_DOCS: {
        step: 'FTUE_05_CLOSE_DOCS',
        text: "В ПТС статус дубликата — отличный повод сбить цену! Жми 'ЗАКРЫТЬ ОТЧЁТ ГИБДД', пойдём к мотору.",
        btnText: null,
        highlight: '[data-ftue-target="close-docs-modal"]'
      },
      FTUE_06_STETHOSCOPE: {
        step: 'FTUE_06_STETHOSCOPE',
        text: "Дед клянется, что мотор шепчет? Прикладывай стетоскоп к клапанной крышке и слушай цокот!",
        btnText: null,
        highlight: '[data-ftue-target="stethoscope-gbc"]'
      },
      FTUE_06_GOTO_CHAT: {
        step: 'FTUE_06_GOTO_CHAT',
        text: "Все дефекты зафиксированы: шпатля на крыле и цокот в моторе! Жми 'В чат' / 'Перейти к торгу'!",
        btnText: null,
        highlight: '[data-ftue-target="goto-chat-btn"]'
      },
      FTUE_07_BARGAIN_PATIENCE: {
        step: 'FTUE_07_BARGAIN_PATIENCE',
        text: "Гляди на звёзды терпения продавца (⭐⭐⭐⭐). Нажимай по очереди аргументы: шпатлю и цокот клапанов!",
        btnText: null,
        highlight: '[data-ftue-target="bargain-defects"]'
      },
      FTUE_08_BARGAIN_DEAL: {
        step: 'FTUE_08_BARGAIN_DEAL',
        text: "Красава! Сбили тринадцать штук чистыми фактами до 52 000 ₽. Жми 'Оформить сделку'!",
        btnText: null,
        highlight: '[data-ftue-target="buy-deal"]'
      },
      FTUE_09_GARAGE_OPEN_SERVICE: {
        step: 'FTUE_09_GARAGE_OPEN_SERVICE',
        text: "Тачка в боксе! Жми синюю кнопку 'Сервис' у машины — наведём блеск перед продажей!",
        btnText: null,
        highlight: '[data-ftue-target="garage-open-service"]'
      },
      FTUE_09_GARAGE_WASH: {
        step: 'FTUE_09_GARAGE_WASH',
        text: "Теперь жми 'Детейлинг & Полировка кузова' — уберём царапины и поднимем наценку к авто!",
        btnText: null,
        highlight: '[data-ftue-target="garage-detailing"]'
      },
      FTUE_10_SELL_PROFIT: {
        step: 'FTUE_10_SELL_PROFIT',
        text: "Совсем другое дело! Жми вверху 'Выставить на продажу' — снимем первый куш!",
        btnText: null,
        highlight: '[data-ftue-target="garage-list"]'
      },
      FTUE_11_FINALE: {
        step: 'FTUE_11_FINALE',
        text: "Первая сделка запущена! Ты научился замерять ЛКП, слушать ДВС, проверять реестры, торговаться и готовить авто к продаже. Забирай стартовую премию!",
        btnText: "Забрать награду (+15 200 ₽) 🏆",
        highlight: null
      }
    };`;

html = html.replace(/const FTUE_CONFIG = \{[\s\S]*?\};/, newFtueConfig);
console.log('2. ✅ FTUE_CONFIG обновлен с правильными селекторами.');

// --- 2. КОМПОНЕНТ FTUEOverlay: ОТКЛЮЧЕНИЕ ЗАТЕМНЕНИЯ + УЛЬТРА-ЯРКАЯ ПОДСВЕТКА ---
const newFtueOverlay = `function FTUEOverlay({ ftueStep, onSkip, onAction }) {
      const conf = FTUE_CONFIG[ftueStep];
      const [pos, setPos] = React.useState('bottom');

      React.useEffect(() => {
        document.querySelectorAll('.ftue-pulse-target').forEach(el => {
          el.classList.remove('ftue-pulse-target');
          const p = el.querySelector('.ftue-action-pointer');
          if (p) p.remove();
        });

        if (conf?.highlight) {
          const el = document.querySelector(conf.highlight);
          if (el) {
            el.classList.add('ftue-pulse-target');
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;

            // Если цель в нижней половине экрана - плашка Михалыча уходит НАВЕРХ
            if (rect.top > vh * 0.45 || rect.bottom > vh - 220) {
              setPos('top');
            } else {
              setPos('bottom');
            }

            try {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch (e) { }

            // Яркий золотой бейдж с указателем
            if (!el.querySelector('.ftue-action-pointer')) {
              const ptr = document.createElement('div');
              ptr.className = 'ftue-action-pointer';
              ptr.innerHTML = '👉 НАЖМИ СЮДА';
              el.appendChild(ptr);
            }
          } else {
            setPos('bottom');
          }
        } else {
          setPos('bottom');
        }

        return () => {
          document.querySelectorAll('.ftue-pulse-target').forEach(el => {
            el.classList.remove('ftue-pulse-target');
            const p = el.querySelector('.ftue-action-pointer');
            if (p) p.remove();
          });
        };
      }, [ftueStep, conf?.highlight]);

      if (!conf || ftueStep === 'COMPLETED') return null;
      const isTop = pos === 'top';

      return (
        <React.Fragment>
          <style>{\`
            /* ЗАТЕМНЕНИЕ ЭКРАНА ПОЛНОСТЬЮ ОТКЛЮЧЕНО, ЧТОБЫ КНОПКИ НЕ БЫЛИ СЕРЫМИ */
            #ftue-overlay {
              display: none !important;
            }
            #ftue-dialog-card {
              position: fixed; left: 50%; transform: translateX(-50%);
              width: 92%; max-width: 480px; background: #0f172a; border: 2.5px solid #f59e0b;
              border-radius: 18px; padding: 14px 18px; box-shadow: 0 12px 45px rgba(0,0,0,0.95);
              z-index: 9999; color: #fff; transition: top 0.25s ease, bottom 0.25s ease;
            }
            #ftue-dialog-card.pos-bottom { bottom: 20px; top: auto; }
            #ftue-dialog-card.pos-top { top: 20px; bottom: auto; }
            .ftue-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
            .ftue-avatar { font-weight: 900; color: #f59e0b; font-size: 13px; text-transform: uppercase; }
            .ftue-skip { background: transparent; border: none; color: #94a3b8; font-size: 11px; cursor: pointer; text-decoration: underline; }
            .ftue-text { font-size: 13px; line-height: 1.45; color: #f8fafc; margin-bottom: 12px; }
            .ftue-btn {
              width: 100%; padding: 12px; background: #10b981; border: none; border-radius: 12px;
              color: #022c22; font-weight: 900; font-size: 13px; cursor: pointer; text-transform: uppercase;
              box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
            }

            /* УЛЬТРА-ЯРКОЕ СВЕЧЕНИЕ АКТИВНОЙ КНОПКИ БЕЗ ЗАТЕМНЕНИЯ */
            .ftue-pulse-target {
              position: relative !important; z-index: 9996 !important;
              pointer-events: auto !important;
              opacity: 1 !important;
              filter: brightness(1.3) contrast(1.15) !important;
              outline: 3.5px solid #f59e0b !important;
              outline-offset: 3px !important;
              box-shadow: 0 0 0 4px #f59e0b, 0 0 28px 8px rgba(245, 158, 11, 0.95) !important;
              animation: ftueTargetPulse 1.1s infinite alternate !important;
            }
            @keyframes ftueTargetPulse {
              from { box-shadow: 0 0 0 3px #f59e0b, 0 0 16px rgba(245, 158, 11, 0.7); transform: scale(1); }
              to { box-shadow: 0 0 0 5px #fbbf24, 0 0 36px 12px rgba(251, 191, 36, 1); transform: scale(1.02); }
            }
            .ftue-action-pointer {
              position: absolute; top: -30px; left: 50%; transform: translateX(-50%);
              background: #f59e0b; color: #020617; font-weight: 900; font-size: 11px;
              padding: 3px 9px; border-radius: 7px; white-space: nowrap; pointer-events: none;
              box-shadow: 0 4px 12px rgba(0,0,0,0.7); z-index: 10000;
              animation: ftueHop 0.7s infinite alternate;
            }
            @keyframes ftueHop {
              from { transform: translate(-50%, 0); }
              to { transform: translate(-50%, -6px); }
            }
          \`}</style>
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
                  if (ftueStep === 'FTUE_11_FINALE') {
                    if (onSkip) onSkip();
                  } else if (onAction) {
                    onAction(ftueStep);
                  }
                }}
              >
                {conf.btnText}
              </button>
            )}
          </div>
        </React.Fragment>
      );
    }`;

html = html.replace(/function FTUEOverlay\(\{[\s\S]*?return \([\s\S]*?<\/React\.Fragment>\s*\);\s*\}/, newFtueOverlay);
console.log('3. ✅ FTUEOverlay обновлен: затемнение снято, кнопки горят неоном.');

// --- 3. ПРИВЯЗКА data-ftue-target КО ВСЕМ КНОПКАМ ПРОЕКТА ---

// 1. Кнопка замера толщиномера
if (!html.includes('data-ftue-target="gauge-measure-btn"')) {
  html = html.replace(
    'СНЯТЬ ПОКАЗАНИЕ ДАТЧИКОМ',
    'СНЯТЬ ПОКАЗАНИЕ ДАТЧИКОМ" data-ftue-target="gauge-measure-btn'
  );
}

// 2. Кнопка «ЗАКРЫТЬ ОТЧЁТ ГИБДД»
if (!html.includes('data-ftue-target="close-docs-modal"')) {
  html = html.replace(
    /ЗАКРЫТЬ ОТЧЁТ ГИБДД/g,
    'ЗАКРЫТЬ ОТЧЁТ ГИБДД" data-ftue-target="close-docs-modal'
  );
}

// 3. Кнопка перехода в чат
if (!html.includes('data-ftue-target="goto-chat-btn"')) {
  html = html.replace(
    'Перейти к торгу и сделке',
    'Перейти к торгу и сделке" data-ftue-target="goto-chat-btn'
  );
  html = html.replace(
    /(<button[^>]*>[^<]*?В чат[^<]*?<\/button>)/,
    m => m.replace('<button', '<button data-ftue-target="goto-chat-btn"')
  );
}

// 4. Кнопка «Сервис» в карточке Чебурека в гараже
if (!html.includes('data-ftue-target="garage-open-service"')) {
  html = html.replace(
    /(<button[^>]*>[^<]*?Сервис[^<]*?<\/button>)/,
    m => m.replace('<button', '<button data-ftue-target="garage-open-service"')
  );
}

// 5. Кнопка «Выставить на продажу» на карточке авто
if (!html.includes('data-ftue-target="garage-list"')) {
  html = html.replace(
    /Выставить на продажу/g,
    'Выставить на продажу" data-ftue-target="garage-list'
  );
}

// --- 4. ИСПРАВЛЕНИЕ ЛОГИКИ ПЕРЕХОДОВ ---
// При клике на проверку баз переходим к шагу закрытия отчета
html = html.replace(
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_06_STETHOSCOPE');\n                                  }",
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_05_CLOSE_DOCS');\n                                  }"
);

// При прослушивании стетоскопа переходим к кнопке "В чат"
html = html.replace(
  "if (ftueStep === 'FTUE_06_STETHOSCOPE') {\n                                  handleSetFtueStep('FTUE_07_BARGAIN_PATIENCE');\n                                }",
  "if (ftueStep === 'FTUE_06_STETHOSCOPE') {\n                                  handleSetFtueStep('FTUE_06_GOTO_CHAT');\n                                }"
);

// При покупке машины переходим к открытию сервиса в гараже
html = html.replace(
  "if (ftueStep === 'FTUE_08_BARGAIN_DEAL') {\n          handleSetFtueStep('FTUE_09_GARAGE_WASH');\n        }",
  "if (ftueStep === 'FTUE_08_BARGAIN_DEAL') {\n          handleSetFtueStep('FTUE_09_GARAGE_OPEN_SERVICE');\n        }"
);

// При клике "Выставить на продажу" показываем финал FTUE_11_FINALE
html = html.replace(
  "if (ftueStep === 'FTUE_10_SELL_PROFIT') {\n                                handleCompleteFtue(false);\n                              }",
  "if (ftueStep === 'FTUE_10_SELL_PROFIT') {\n                                handleSetFtueStep('FTUE_11_FINALE');\n                              }"
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. index.html успешно сохранён.');

console.log('5. Запуск валидатора AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ AST-валидатор: 0 ошибок!');
  console.log('6. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЕ КНОПКИ ТЕПЕРЬ ПОДСВЕЧИВАЮТСЯ ЯРКО, ЗАТЕМНЕНИЕ СНЯТО!');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}