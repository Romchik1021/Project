const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_disable_ads_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');
fs.writeFileSync(backupFile, content, 'utf8');

console.log('🔧 Применение патча отключения рекламы...\n');

let patchCount = 0;

// 1. Установка глобального флага ADS_ENABLED
if (!content.includes('window.ADS_ENABLED')) {
  content = content.replace(
    /(<script[^>]*>)/i,
    `$1\n  window.ADS_ENABLED = false;\n  const ADS_ENABLED = false;`
  );
  console.log('✔ Добавлен глобальный флаг ADS_ENABLED = false');
  patchCount++;
}

// 2. Блокировка открытия модального окна дополнительного дохода
const prevSetModalCount = (content.match(/setShowExtraIncomeModal\s*\(\s*true\s*\)/g) || []).length;
if (prevSetModalCount > 0) {
  content = content.replace(/setShowExtraIncomeModal\s*\(\s*true\s*\)/g, '/* ADS_OFF */ (false)');
  console.log(`✔ Заблокировано вызовов открытия ExtraIncomeModal: ${prevSetModalCount}`);
  patchCount++;
}

// 3. Отключение рендера самого компонента ExtraIncomeModal
const modalFuncRegex = /(function\s+ExtraIncomeModal\s*\([^)]*\)\s*\{)/;
const modalConstRegex = /(const\s+ExtraIncomeModal\s*=\s*(?:React\.memo\()?\(?[^=]*?\)?\s*=>\s*\{)/;

if (modalFuncRegex.test(content)) {
  content = content.replace(modalFuncRegex, '$1\n  if (typeof window !== "undefined" && !window.ADS_ENABLED) return null;');
  console.log('✔ Компонент ExtraIncomeModal заглушен (возвращает null)');
  patchCount++;
} else if (modalConstRegex.test(content)) {
  content = content.replace(modalConstRegex, '$1\n  if (typeof window !== "undefined" && !window.ADS_ENABLED) return null;');
  console.log('✔ Компонент ExtraIncomeModal заглушен (возвращает null)');
  patchCount++;
}

// 4. Заглушка функций просмотра рекламы (безопасный no-op)
const adFunctions = ['showRewardedAd', 'watchAd', 'watchRewardedAd', 'playRewardVideo', 'handleWatchAd'];
adFunctions.forEach(fn => {
  const funcPattern = new RegExp(`(function\\s+${fn}\\s*\\([^)]*\\)\\s*\\{)`, 'g');
  if (funcPattern.test(content)) {
    content = content.replace(funcPattern, `$1\n  if (typeof window !== "undefined" && !window.ADS_ENABLED) { return false; }`);
    console.log(`✔ Функция ${fn} переведена в безопасный no-op режим`);
    patchCount++;
  }
});

// 5. CSS-скрытие кнопок с атрибутами или классами рекламы
const cssHideRules = `
  /* Временное скрытие рекламных элементов до интеграции SDK */
  .ad-button, .btn-ad, [data-ad], [data-action="watch-ad"], .extra-income-btn {
    display: none !important;
  }
`;

if (!content.includes('.extra-income-btn')) {
  if (content.includes('</style>')) {
    content = content.replace('</style>', `${cssHideRules}\n</style>`);
    console.log('✔ В стили добавлено CSS-правило скрытия рекламных кнопок');
    patchCount++;
  }
}

fs.writeFileSync(targetFile, content, 'utf8');

console.log(`\n✅ ГОТОВО: Реклама успешно отключена (внесено правок: ${patchCount}).`);
console.log(`📁 Бэкап сохранён: ${backupFile}`);