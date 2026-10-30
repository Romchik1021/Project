const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(12030, 12075).map((l, i) => (12031 + i) + ': ' + l).join('\n'));
