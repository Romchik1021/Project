const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const target1 = html.slice(1061700, 1062200);
console.log(JSON.stringify(target1));
