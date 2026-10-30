const fs = require('fs');

const file = 'index.html';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split(/\r?\n/);

console.log('=== 1. ВСЕ ВХОЖДЕНИЯ "МРЭО" / "mreo" В КОДЕ ===');
let mreoMatches = [];
lines.forEach((l, idx) => {
  if (l.includes('МРЭО') || l.includes('mreo')) {
    mreoMatches.push({ line: idx + 1, text: l.trim() });
  }
});
console.log(`Найдено строк: ${mreoMatches.length}`);
mreoMatches.slice(0, 10).forEach(m => console.log(`[Строка ${m.line}] ${m.text.slice(0, 90)}`));

console.log('\n=== 2. СЕТКА КНОПОК ХАБА (вокруг "Заявки") ===');
const ordersIdx = lines.findIndex(l => l.includes('Заявки') && (l.includes('<button') || lines[Math.max(0, lines.indexOf(l)-2)].includes('<button')));
if (ordersIdx !== -1) {
  const start = Math.max(0, ordersIdx - 4);
  const end = Math.min(lines.length - 1, ordersIdx + 40);
  for (let i = start; i <= end; i++) {
    console.log(`${(i + 1).toString().padStart(5, ' ')} | ${lines[i]}`);
  }
} else {
  console.log('⚠️ Кнопка "Заявки" не найдена по прямому запросу.');
}
