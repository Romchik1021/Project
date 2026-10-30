const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('gauge-measure-btn', 1060000);
console.log(html.slice(s - 100, s + 700));
