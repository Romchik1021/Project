const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Анализ строк вокруг 30692 в index.html...');
let html = fs.readFileSync('index.html', 'utf8');

const match = html.match(/<script\s+type="text\/babel"[^>]*>([\s\S]*?)<\/script>/i);
if (!match) {
  console.error('Не найден тег script babel');
  process.exit(1);
}

const scriptContent = match[1];
const lines = scriptContent.split('\n');

const target = 30692;
console.log(`\n--- СТРОКИ ${target - 20} - ${target + 10} ---`);
for (let i = Math.max(0, target - 25); i < Math.min(lines.length, target + 10); i++) {
  const lineNum = i + 1;
  const marker = lineNum === target ? '>> ' : '   ';
  console.log(`${marker}${lineNum}: ${lines[i]}`);
}
console.log('--------------------------------------------\n');

// Проверяем, какой тег или скобка сломались перед строкой target
// Чаще всего это незакрытый onClick={...} или случайно отрезанный '>' у button/div
// 1. Ищем тег <button без закрывающего > перед 30692
const badButtonRegex = /(<button[^>]*onClick=\{[^}]*\})([ \t\r\n]*<div)/g;
if (badButtonRegex.test(html)) {
  html = html.replace(badButtonRegex, '$1>$2');
  console.log('✅ Восстановлен закрывающий символ ">" у кнопки перед <div>');
}

// 2. Ищем разрыв с фигурной скобкой или лишний закрывающий тег
// Если строка 30692 - это закрывающий или открывающий </div>, проверяем баланс тегов
fs.writeFileSync('index.html', html, 'utf8');

console.log('2. Проверка валидатором AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('🎉 0 ОШИБОК! AST-валидатор полностью пройден.');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🚀 ГОТОВО!');
} catch (e) {
  console.log('Изучите выведенный фрагмент кода выше, чтобы увидеть незакрытый элемент.');
}