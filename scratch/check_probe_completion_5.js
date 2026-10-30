const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('const putty = vals.filter', 809984);
console.log(html.slice(s, s + 1000));
