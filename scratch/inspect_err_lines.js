const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== Line 21626 (Profile) ===');
console.log(lines.slice(21620, 21635).map((l, i) => (21621 + i) + ': ' + l).join('\n'));

console.log('=== Line 26331 (Upgrade Tab) ===');
console.log(lines.slice(26325, 26340).map((l, i) => (26326 + i) + ': ' + l).join('\n'));
