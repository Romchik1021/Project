const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');
const lines = content.split(/\r?\n/);

console.log('Поиск всех строк, где используется "activeCar"...');
const matches = [];

lines.forEach((line, idx) => {
  if (line.includes('activeCar')) {
    matches.push({ lineNum: idx + 1, text: line });
  }
});

console.log(`Найдено вхождений: ${matches.length}`);
matches.forEach(m => {
  console.log(`[Строка ${m.lineNum.toString().padStart(5, ' ')}] ${m.text.trim()}`);
});

// Если найдена строка, где activeCar используется дважды на одной строке
const doubleActive = matches.find(m => {
  const count = (m.text.match(/\bactiveCar\b/g) || []).length;
  return count >= 2;
});

if (doubleActive) {
  console.log('\n🎯 Найдена целевая проблемная строка:', doubleActive.lineNum);
  console.log('Текст строки:', doubleActive.text);
}
