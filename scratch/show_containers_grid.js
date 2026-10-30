const fs = require('fs');

const file = 'index.html';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split(/\r?\n/);

console.log('--- ПОИСК КНОПКИ "Контейнеры" ---');
lines.forEach((l, idx) => {
  if (l.includes('Контейнеры')) {
    console.log(`🎯 Найдено на строке ${idx + 1}:`);
    const start = Math.max(0, idx - 12);
    const end = Math.min(lines.length - 1, idx + 15);
    for (let i = start; i <= end; i++) {
      console.log(`${(i + 1).toString().padStart(5, ' ')} | ${lines[i]}`);
    }
  }
});
