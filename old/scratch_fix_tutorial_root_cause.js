const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. ПРИНУДИТЕЛЬНО СТАВИМ ЧЕБУРЕК НА 1-Е МЕСТО В СПИСКЕ РЫНКА ВО ВРЕМЯ ОБУЧЕНИЯ
html = html.replace(
  /const filteredCars = useMemo\(\(\) => \{[\s\S]*?let list = marketCars/g,
  `const filteredCars = useMemo(() => {
        let list = (marketCars || []);
        if (ftueStep !== 'COMPLETED') {
          list = [
            ...list.filter(c => c.id === 'car_tutorial_cheburek'),
            ...list.filter(c => c.id !== 'car_tutorial_cheburek')
          ];
        }`
);

// Селектор inspect-cheburek вешаем ТОЛЬКО на Cheburek деда
html = html.replace(
  'data-ftue-target={(car.id === \'car_tutorial_cheburek\' || ftueStep === \'FTUE_03_MARKET_SELECT\') ? "inspect-cheburek" : undefined}',
  'data-ftue-target={car.id === \'car_tutorial_cheburek\' ? "inspect-cheburek" : undefined}'
);

// В FTUE_CONFIG убираем общий класс .market-btn-inspect
html = html.replace(
  "highlight: '[data-ftue-target=\"inspect-cheburek\"], .market-btn-inspect'",
  "highlight: '[data-ftue-target=\"inspect-cheburek\"]'"
);

// 2. ИСПРАВЛЕНИЕ КЛИКА ПО БАЗЕ ГИБДД (НЕ ПЕРЕСКАКИВАТЬ НА МОТОР!)
html = html.replace(
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_06_STETHOSCOPE');\n                                  }",
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_05_CLOSE_DOCS');\n                                  }"
);

// Закрытие отчёта ГИБДД переводит на стетоскоп
html = html.replace(
  /diagnosticGame\.isReadOnly \? 'Закрыть отчёт ГИБДД' : 'Зафиксировать отчёт ГИБДД'/g,
  `diagnosticGame.isReadOnly ? 'Закрыть отчёт ГИБДД' : 'Зафиксировать отчёт ГИБДД'`
);

html = html.replace(
  /(<button[^>]*onClick=\{[^}]*finishLegalDiagnostic[^}]*\}[^>]*>)/g,
  `$1
    if (ftueStep === 'FTUE_05_CLOSE_DOCS' || ftueStep === 'FTUE_05_DOCS_CHECK') {
      handleSetFtueStep('FTUE_06_STETHOSCOPE');
    }`
);

// 3. ГАРАНТИРУЕМ ДЕФЕКТ И ЗВУК ЦОКОТА В ГБЦ ПРИ ОСМОТРЕ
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

// 4. ВЕРХНЯЯ КНОПКА "В ЧАТ" ПЕРЕВОДИТ НА ЗВЁЗДЫ ТЕРПЕНИЯ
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
console.log('2. index.html сохранён.');

console.log('3. Проверка AST-валидатором...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ AST-валидатор: 0 ошибок!');
  console.log('4. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЕ ПРИЧИНЫ УСТРАНЕНЫ! Обновите страницу через Ctrl+F5.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}