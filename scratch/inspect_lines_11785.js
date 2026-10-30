const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== LINES 11785 - 11840 ===');
console.log(lines.slice(11784, 11845).join('\n'));
