const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('Line 29616 surroundings (29600-29630):');
console.log(lines.slice(29600, 29635).map((l, i) => `${29601 + i}: ${l}`).join('\n'));
