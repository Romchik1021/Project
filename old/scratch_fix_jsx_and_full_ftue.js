const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ИСПРАВЛЕНИЕ ЛИШНЕГО </div> ПЕРЕД ЗАКРЫТИЕМ APP ---
// Находим конец разметки App вокруг EnergyStatementModal
const endAppRegex = /(<EnergyStatementModal[\s\S]*?\/>\s*<\/div>\s*)(<\/div>\s*<\/div>\s*\);\s*\})/g;

if (endAppRegex.test(html)) {
  html = html.replace(endAppRegex, '$1</div>\n        );\n      }');
  console.log('2. ✅ Лишний тег </div> в конце App удален (ошибка TS2304 устранена).');
} else {
  // Запасной вариант замены по точной сигнатуре
  const badEnd = `            <EnergyStatementModal
              isOpen={energyStatementState.isOpen}
              onClose={() => setEnergyStatementState(prev => ({ ...prev, isOpen: false }))}
              player={player}
              initialDay={energyStatementState.day}
            />
          </div>
        </div>
      );
    }`;

  const cleanEnd = `            <EnergyStatementModal
              isOpen={energyStatementState.isOpen}
              onClose={() => setEnergyStatementState(prev => ({ ...prev, isOpen: false }))}
              player={player}
              initialDay={energyStatementState.day}
            />
        </div>
      );
    }`;

  if (html.includes(badEnd)) {
    html = html.replace(badEnd, cleanEnd);
    console.log('2. ✅ Завершающие теги App сбалансированы.');
  }
}

// --- 2. ГАРАНТИРУЕМ ДЕФЕКТ LIFTERS ДЛЯ ЧЕБУРЕКА В СТЕТОСКОПЕ ---
html = html.replace(
  /const inspectEngineNode = \(nodeKey\) => \{/,
  `const inspectEngineNode = (nodeKey) => {
        // Гарантируем дефект цокота клапанов в обучающем Чебуреке деда
        if (activeCar && (activeCar.id === 'car_tutorial_cheburek' || ftueStep !== 'COMPLETED')) {
          if (!activeCar.hidden) activeCar.hidden = {};
          activeCar.hidden.engineFault = 'lifters';
        }`
);

// --- 3. ИСПРАВЛЯЕМ ЗАКРЫТИЕ ОТЧЁТА ГИБДД (ЧТОБЫ НЕ ПЕРЕСКАКИВАЛО) ---
html = html.replace(
  /const finishLegalForensics = \(\) => \{/,
  `const finishLegalForensics = () => {
        if (ftueStep === 'FTUE_05_CLOSE_DOCS' || ftueStep === 'FTUE_05_DOCS_CHECK') {
          handleSetFtueStep('FTUE_06_STETHOSCOPE');
        }`
);

// Селектор закрытия отчета ГИБДД
html = html.replace(
  "{diagnosticGame.isReadOnly ? 'Закрыть отчёт ГИБДД' : 'Зафиксировать отчёт ГИБДД'}",
  "{diagnosticGame.isReadOnly ? 'Закрыть отчёт ГИБДД' : 'Зафиксировать отчёт ГИБДД'}"
);

// --- 4. КЛИК ПО ГБЦ ПРИНУДИТЕЛЬНО ВКЛЮЧАЕТ ЦОКОТ И ВЕДЕТ К ДИАЛОГУ ПОЛОМКИ ---
html = html.replace(
  /<g\s+data-ftue-target="stethoscope-gbc"[\s\S]*?<\/g>/,
  `<g data-ftue-target="stethoscope-gbc" onClick={() => {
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

// --- 5. ВЕРХНЯЯ КНОПКА "В ЧАТ" ПЕРЕКЛЮЧАЕТ ТУТОРИАЛ НА ЗВЕЗДЫ ТЕРПЕНИЯ ---
html = html.replace(
  /(<button[^>]*onClick=\{\(\) => navigateToApp\('chat'\)\}[^>]*>)/,
  `<button
    data-ftue-target="goto-chat-btn"
    onClick={() => {
      navigateToApp('chat');
      if (ftueStep === 'FTUE_06_GOTO_CHAT' || ftueStep === 'FTUE_06_STETHOSCOPE' || ftueStep === 'FTUE_06_ENGINE_DEFECT') {
        handleSetFtueStep('FTUE_07_BARGAIN_PATIENCE');
      }
    }}`
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. index.html сохранён.');

console.log('4. Запуск валидатора AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('🎉 0 ОШИБОК! Валидатор полностью пройден.');
  console.log('5. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🚀 ГОТОВО! Перезагрузите страницу в браузере через Ctrl+F5.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}