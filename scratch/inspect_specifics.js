const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== 1. PITY COUNTER IN MREO ===');
for (let i = 11385; i < 11460; i++) {
  if (cur[i].includes('pity') || cur[i].includes('randomDigits') || cur[i].includes('handleSpin')) {
    console.log(`${i + 1}: ${cur[i]}`);
  }
}
for (let i = 11700; i < 11900; i++) {
  if (cur[i].includes('pity') || cur[i].includes('randomDigits') || cur[i].includes('handleSpin') || cur[i].includes('randomLetter')) {
    console.log(`${i + 1}: ${cur[i]}`);
  }
}
for (let i = 11990; i < 12050; i++) {
  if (cur[i].includes('Гарант') || cur[i].includes('Крутки')) {
    console.log(`${i + 1}: ${cur[i]}`);
  }
}

console.log('=== 2. GARAGE DEBT NOTIFICATION ===');
cur.forEach((l, i) => {
  if (l.includes('минут') || l.includes('задолженность')) {
    console.log(`${i + 1}: ${l}`);
  }
});

console.log('=== 3. CONTAINER PORT CARD ===');
for (let i = 29750; i < 29870; i++) {
  if (cur[i].includes('порт') || cur[i].includes('Порт') || cur[i].includes('Таможенный') || cur[i].includes('Поездка') || cur[i].includes('portCity')) {
    console.log(`${i + 1}: ${cur[i]}`);
  }
}
