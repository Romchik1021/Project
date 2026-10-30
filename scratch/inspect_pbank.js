const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log('--- 29050-29100 ---');
console.log(lines.slice(29050, 29100).join('\n'));
console.log('--- 29310-29375 ---');
console.log(lines.slice(29310, 29375).join('\n'));
