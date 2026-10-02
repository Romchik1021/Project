const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');
const lines = s.split('\n');

console.log(lines.slice(10770, 10835).join('\n'));
