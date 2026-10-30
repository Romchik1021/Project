const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== LINES 31880 - 31930 ===');
console.log(lines.slice(31880, 31930).map((l, i) => `${31881 + i}: ${l}`).join('\n'));
