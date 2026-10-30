const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(12070, 12110).map((l, i) => (12071 + i) + ': ' + l).join('\n'));
