const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(11545, 11585).map((l, i) => (11546 + i) + ': ' + l).join('\n'));
