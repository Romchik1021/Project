const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(11960, 12030).map((l, i) => (11961 + i) + ': ' + l).join('\n'));
