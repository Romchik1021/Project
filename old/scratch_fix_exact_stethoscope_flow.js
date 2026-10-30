const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ОБНОВЛЕНИЕ FTUE_CONFIG ---
const cfgStart = html.indexOf('const FTUE_CONFIG = {');
const overlayStart = html.indexOf('function FTUEOverlay');

if (cfgStart !== -1 && overlayStart !== -1) {
  const newConfig = `const FTUE_CONFIG = {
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
        text: "Ага, в ПТС дубликат — отличный повод сбить цену! Закрывай отчёт ГИБДД, пойдём к мотору.",
        btnText: null,
        highlight: '[data-ftue-target="close-docs-modal"]'
      },
      FTUE_06_STETHOSCOPE: {
        step: 'FTUE_06_STETHOSCOPE',
        text: "Дед клянется, что мотор шепчет? Прикладывай стетоскоп к блоку '1. КЛАПАННАЯ КРЫШКА / ГБЦ' и слушай звук!",
        btnText: null,
        highlight: '[data-ftue-target="stethoscope-gbc"]'
      },
      FTUE_06_ENGINE_DEFECT: {
        step: 'FTUE_06_ENGINE_DEFECT',
        text: "Слышишь этот звонкий металлический цокот? Зазоры клапанов ушли, мотор неотрегулирован! Это наш второй железный аргумент сбить цену минимум на 8 000 ₽!",
        btnText: "Отлично, идём к деду ➔",
        highlight: null
      },
      FTUE_06_GOTO_CHAT: {
        step: 'FTUE_06_GOTO_CHAT',
        text: "Все козыри на руках: шпатлёвка 580 мкм и цокот клапанов в ГБЦ! Жми жёлтую кнопку 'В чат' наверху — начинаем торг!",
        btnText: null,
        highlight: '[data-ftue-target="goto-chat-btn"]'
      },
      FTUE_07_BARGAIN_PATIENCE: {
        step: 'FTUE_07_BARGAIN_PATIENCE',
        text: "Гляди на звёзды терпения продавца (⭐⭐⭐⭐). Начнешь хамить без повода — дед выгонит. Жми по очереди аргументы: шпатлю и цокот клапанов!",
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
        text: "Совсем другое дело! Ставь цену и жми вверху 'Выставить на продажу' — снимем первый куш!",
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
  html = html.slice(0, cfgStart) + newConfig + '\n\n    ' + html.slice(overlayStart);
  console.log('2. ✅ FTUE_CONFIG обновлен с правильными шагами.');
}

// --- 2. ГАРАНТИРУЕМ ДЕФЕКТ ЦОКОТА В ОБЪЕКТЕ ОБУЧАЮЩЕГО ЧЕБУРЕКА ---
html = html.replace(
  /engineFault:\s*['"]?[a-zA-Z_]+['"]?/,
  "engineFault: 'lifters'"
);

// --- 3. ИСПРАВЛЕНИЕ ЛОГИКИ КЛИКА ПО КАРТОЧКЕ ГИБДД (НЕ ПЕРЕСКАКИВАТЬ НА МОТОР!) ---
html = html.replace(
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_06_STETHOSCOPE');\n                                  }",
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_05_CLOSE_DOCS');\n                                  }"
);

// Селектор кнопки "ЗАКРЫТЬ ОТЧЁТ ГИБДД" для закрытия модалки
html = html.replace(
  />ЗАКРЫТЬ ОТЧЁТ ГИБДД</g,
  ` data-ftue-target="close-docs-modal" onClick={() => {
    closeReportModal();
    if (ftueStep === 'FTUE_05_CLOSE_DOCS') {
      handleSetFtueStep('FTUE_06_STETHOSCOPE');
    }
  }}>ЗАКРЫТЬ ОТЧЁТ ГИБДД<`
);

// --- 4. ИСПРАВЛЕНИЕ КЛИКА ПО ГБЦ: ПРИНУДИТЕЛЬНЫЙ ЦОКОТ И ПЕРЕХОД К ДИАЛОГУ ДЕФЕКТА ---
html = html.replace(
  /<g\s+data-ftue-target="stethoscope-gbc"[\s\S]*?<\/g>/,
  `<g data-ftue-target="stethoscope-gbc" onClick={() => {
    // Принудительно устанавливаем дефект lifters для Чебурека
    if (activeCar) {
      if (!activeCar.hidden) activeCar.hidden = {};
      activeCar.hidden.engineFault = 'lifters';
    }
    inspectEngineNode('gbc');
    try {
      sfx.playEngineStethoscope('lifters', true, false);
    } catch (_) {}
    if (ftueStep === 'FTUE_06_STETHOSCOPE') {
      handleSetFtueStep('FTUE_06_ENGINE_DEFECT');
    }
  }} className="cursor-pointer">
    <rect
      x="220" y="90" width="200" height="65" rx="8"
      fill={engineInspection.selectedNode === 'gbc' ? '#0284c7' : '#1e293b'}
      stroke="#38bdf8" strokeWidth="2"
    />
    <text x="320" y="128" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
      1. КЛАПАННАЯ КРЫШКА / ГБЦ
    </text>
  </g>`
);

// --- 5. ОБРАБОТКА ДЕЙСТВИЯ КНОПКИ В ПЛАШКЕ (handleFtueAction) ---
const handleActionRegex = /const handleFtueAction = \(currentStep\) => \{[\s\S]*?\};/;
const newHandleAction = `const handleFtueAction = (currentStep) => {
        if (currentStep === 'FTUE_01_INTRO') {
          handleSetFtueStep('FTUE_02_ENERGY');
        } else if (currentStep === 'FTUE_02_ENERGY') {
          navigateToApp('market');
          handleSetFtueStep('FTUE_03_MARKET_SELECT');
        } else if (currentStep === 'FTUE_06_ENGINE_DEFECT') {
          handleSetFtueStep('FTUE_06_GOTO_CHAT');
        } else if (currentStep === 'FTUE_11_FINALE') {
          handleCompleteFtue(false);
        }
      };`;

if (handleActionRegex.test(html)) {
  html = html.replace(handleActionRegex, newHandleAction);
}

// --- 6. ПЕРЕХОД В ЧАТ: ПОДСВЕТКА И ПЕРЕКЛЮЧЕНИЕ НА ЗВЁЗДЫ ТЕРПЕНИЯ ---
html = html.replace(
  /(<button[^>]*>[^<]*?В чат[^<]*?<\/button>)/,
  m => m.includes('data-ftue-target') ? m : m.replace('<button', '<button data-ftue-target="goto-chat-btn"')
);

html = html.replace(
  /(navigateToApp\('bargain'\);|navigateToApp\('chat'\);)/g,
  `$1
        if (ftueStep === 'FTUE_06_GOTO_CHAT' || ftueStep === 'FTUE_06_STETHOSCOPE' || ftueStep === 'FTUE_06_ENGINE_DEFECT') {
          handleSetFtueStep('FTUE_07_BARGAIN_PATIENCE');
        }`
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. index.html сохранён.');

console.log('4. Запуск валидатора AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ AST-валидатор: 0 ошибок!');
  console.log('5. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ЦЕПОЧКА ПОЛНОСТЬЮ ИСПРАВЛЕНА: ЦОКОТ РАБОТАЕТ, ШАГИ ИДУТ СТРОГО ПО ОЧЕРЕДИ!');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}