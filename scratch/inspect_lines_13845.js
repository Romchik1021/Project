const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== LINES 13845 - 13960 ===');
console.log(lines.slice(13844, 13965).join('\n'));
