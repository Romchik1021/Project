const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split(/\r?\n/);
console.log('--- СЕТКА КНОПОК ЗАРАБОТКА (строки 28405-28472) ---');
for (let i = 28405; i <= 28471; i++) {
  console.log(`${(i + 1).toString().padStart(5, ' ')} | ${lines[i]}`);
}
