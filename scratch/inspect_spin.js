const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(11700, 11760).map((l, i) => (11701 + i) + ': ' + l).join('\n'));
