const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log(lines.slice(31930, 31975).map((l, i) => (31931 + i) + ': ' + l).join('\n'));
