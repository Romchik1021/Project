const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log('--- 14865-14935 ---');
console.log(lines.slice(14865, 14935).join('\n'));
console.log('--- 20250-20300 ---');
console.log(lines.slice(20250, 20300).join('\n'));
console.log('--- 27650-27670 ---');
console.log(lines.slice(27650, 27670).join('\n'));
