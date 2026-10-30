const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log(html.slice(1623900, 1624500));
