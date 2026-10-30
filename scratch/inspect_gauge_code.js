const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log('--- 17180-17250 ---');
console.log(lines.slice(17180, 17250).join('\n'));
console.log('--- 22350-22400 ---');
console.log(lines.slice(22350, 22400).join('\n'));
