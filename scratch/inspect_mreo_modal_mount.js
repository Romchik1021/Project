const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(30410, 30435).map((l, i) => (30411 + i) + ': ' + l).join('\n'));
