const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log(html.substring(1214000, 1216500));
