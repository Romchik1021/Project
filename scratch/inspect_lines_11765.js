const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== LINES 11765 - 11785 ===');
console.log(lines.slice(11764, 11786).join('\n'));
