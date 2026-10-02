const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

const gridStart = content.indexOf('<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">');
const gridEnd = content.indexOf('{/* КНОПКА ЗАВЕРШЕНИЯ / ОТЧЕТА */}', gridStart);

console.log('Length:', gridEnd - gridStart);
console.log(content.slice(gridStart, gridEnd));
