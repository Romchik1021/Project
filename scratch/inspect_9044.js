const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split(/\r?\n/);

console.log('--- КОНТЕКСТ СТРОКИ 9044 ---');
for (let i = 9025; i <= 9055; i++) {
  const prefix = (i + 1 === 9044) ? '>> ' : '   ';
  console.log(`${prefix}${(i + 1).toString().padStart(5, ' ')} | ${lines[i]}`);
}
