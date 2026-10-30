const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(11390, 11425).map((l, i) => (11391 + i) + ': ' + l).join('\n'));
