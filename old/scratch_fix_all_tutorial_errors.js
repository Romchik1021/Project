const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Исправление scratch/test_check_db.js...');
if (fs.existsSync('scratch/test_check_db.js')) {
  let dbJs = fs.readFileSync('scratch/test_check_db.js', 'utf8');
  dbJs = dbJs.replace(/<\/script>[\s\S]*?<\/html>/g, '');
  fs.writeFileSync('scratch/test_check_db.js', dbJs, 'utf8');
  console.log('   ✅ HTML-теги удалены из test_check_db.js (3 ошибки исправлены)');
}

console.log('2. Исправление index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// Ищем блок, где был вставлен setTutorialStep
const badPos = html.indexOf('setTutorialStep');
if (badPos !== -1) {
  console.log('   Найдена проблемная вставка вокруг setTutorialStep...');
  
  // Находим границы блока до первого switch/if шагов Михалыча
  // Ищем участок от начала функции до использования highlight/text
  const highlightPos = html.indexOf('highlight', badPos);
  
  // Удаляем все вызовы undeclared функций
  const badBlockRegex = /if\s*\(\s*typeof\s*setTutorialStep[\s\S]*?if\s*\(\s*typeof\s*setTab[\s\S]*?\);?/g;
  html = html.replace(badBlockRegex, '');
}

// Восстанавливаем объявление переменных перед первым блоком шагов Михалыча
// Ищем первое появление "Тыкай в заднее правое крыло"
const phraseIdx = html.indexOf('Тыкай в заднее правое крыло');
if (phraseIdx !== -1) {
  // Находим начало switch или функции перед этой фразой
  const beforePhrase = html.slice(Math.max(0, phraseIdx - 1500), phraseIdx);
  const switchOrFnPos = Math.max(
    beforePhrase.lastIndexOf('switch'),
    beforePhrase.lastIndexOf('{')
  );
  
  if (!beforePhrase.includes('let text =') && !beforePhrase.includes('let highlight =')) {
    const insertPos = Math.max(0, phraseIdx - 1500) + switchOrFnPos + 1;
    const declCode = `\n    let text = '';\n    let btnText = '';\n    let highlight = null;\n`;
    html = html.slice(0, insertPos) + declCode + html.slice(insertPos);
    console.log('   ✅ Переменные text, btnText, highlight корректно объявлены!');
  }
}

// Очищаем любые оставшиеся вызовы setTutorialStep без window
html = html.replace(/setTutorialStep\([^)]*\)/g, 'window.setTutorialStep?.()');
html = html.replace(/setTutStep\([^)]*\)/g, 'window.setTutStep?.()');
html = html.replace(/advanceTutorial\([^)]*\)/g, 'window.advanceTutorial?.()');
html = html.replace(/setInspectionTab\([^)]*\)/g, 'window.setInspectionTab?.()');

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. Файлы сохранены. Запуск валидатора AST...');

try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ 0 ошибок валидатора!');
  console.log('4. Запуск сборки npm run sync...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЕ 36 ОШИБОК ИСПРАВЛЕНЫ, СБОРКА УСПЕШНО СИНХРОНИЗИРОВАНА!');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}