const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const defaultPlayer =');
const sEq = html.indexOf('gaugeTier:', idx);
console.log(html.slice(sEq - 50, sEq + 100));
