const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('--- 1051718 context: ---');
console.log(html.slice(1051500, 1052100));

console.log('--- 1061750 context: ---');
console.log(html.slice(1061500, 1062100));
