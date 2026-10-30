const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Анализ скрипта index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// Извлекаем код внутри <script type="text/babel"> так же, как это делает check_undeclared.js
const scriptTagRegex = /<script\s+type="text\/babel"[^>]*>([\s\S]*?)<\/script>/i;
const match = html.match(scriptTagRegex);

if (!match) {
  console.error('❌ Не найден тег <script type="text/babel">');
  process.exit(1);
}

const scriptContent = match[1];
const scriptLines = scriptContent.split('\n');

console.log(`Всего строк в <script type="text/babel">: ${scriptLines.length}`);

// Выводим строки вокруг 30813
const targetLine = 30813;
const startLine = Math.max(0, targetLine - 15);
const endLine = Math.min(scriptLines.length, targetLine + 15);

console.log(`\n--- ФРАГМЕНТ ВОКРУГ СТРОКИ ${targetLine} ---`);
for (let i = startLine; i < endLine; i++) {
  const lineNum = i + 1;
  const marker = lineNum === targetLine ? '>> ' : '   ';
  console.log(`${marker}${lineNum}: ${scriptLines[i]}`);
}
console.log('-----------------------------------------\n');

// Проверяем типовые разрывы JSX перед строкой targetLine
// 1. Ищем незакрытый тег <button, у которого отсутствует закрывающая >
// 2. Ищем висячий `onClick={() => ...` без закрывающейся `}` или `>`
// 3. Ищем случайные остатки if (ftueStep...) или разорванные фигурные скобки

// Восстанавливаем разрыв вокруг finishLegalDiagnostic или кнопок отчёта
html = html.replace(
  /(onClick=\{[^}]*finishLegalDiagnostic[^}]*\}[^>]*?>)\s*if\s*\([\s\S]*?\}\s*(<\/button>|<div)/g,
  '$1\n$2'
);

// Если кнопка осталась незакрытой (например <button ... onClick={...} без скобки >):
html = html.replace(
  /(<button[^>]*onClick=\{[^}]*finishLegalDiagnostic[^}]*\}[^>]*)(\s*<div)/g,
  '$1>\n$2'
);

// Удаляем любые остаточные обрывки if (ftueStep...) посреди JSX
html = html.replace(
  /\{\s*if\s*\(\s*ftueStep\s*===[\s\S]*?\}\s*\}/g,
  ''
);

fs.writeFileSync('index.html', html, 'utf8');

console.log('2. Проверка валидатором AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('🎉 0 ОШИБОК! AST-валидатор полностью пройден.');
  console.log('3. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🚀 ГОТОВО! Проект готов к запуску.');
} catch (e) {
  console.log('Если ошибка ещё видна, взгляните на выведенные выше строки 30800–30825.');
}