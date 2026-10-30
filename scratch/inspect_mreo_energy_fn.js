const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log(html.substring(584200, 586500));
