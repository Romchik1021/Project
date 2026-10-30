const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log(html.substring(1802000, 1805000));
