const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('=== inspect bottom: lines 26620-26665 ===');
console.log(lines.slice(26619, 26665).map((l, i) => (26620+i) + ': ' + l).join('\n'));

console.log('=== chat bottom: lines 26740-26785 ===');
console.log(lines.slice(26739, 26785).map((l, i) => (26740+i) + ': ' + l).join('\n'));

console.log('=== garage bottom: lines 27950-28000 ===');
console.log(lines.slice(27949, 28000).map((l, i) => (27950+i) + ': ' + l).join('\n'));
