const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log(JSON.stringify(html.slice(1061650, 1061800)));
