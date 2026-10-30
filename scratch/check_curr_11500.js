const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(11500, 11570).map((l, i) => (11501 + i) + ': ' + l).join('\n'));
