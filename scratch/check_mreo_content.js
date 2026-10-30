const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split(/\r?\n/);

console.log('=== 1. ВСЕ УПОМИНАНИЯ "MREO" / "МРЭО" В КОДЕ ===');
lines.forEach((l, idx) => {
  if (l.toLowerCase().includes('mreo') || l.includes('МРЭО')) {
    console.log(`[Строка ${idx + 1}] ${l.trim().slice(0, 100)}`);
  }
});

console.log('\n=== 2. СЕКЦИИ КОНТЕНТА ВКЛАДОК ДОП. ДОХОДА ===');
// Ищем, где рендерится контент под кнопками (containers, freelance, barn)
const pos = content.lastIndexOf("incomeTab === 'containers'");
if (pos !== -1) {
  const lineNum = content.slice(0, pos).split('\n').length;
  console.log(`Контент вкладок найден около строки ${lineNum}:`);
  const start = Math.max(0, lineNum - 8);
  const end = Math.min(lines.length - 1, lineNum + 40);
  for (let i = start; i <= end; i++) {
    console.log(`${(i + 1).toString().padStart(5, ' ')} | ${lines[i]}`);
  }
}
