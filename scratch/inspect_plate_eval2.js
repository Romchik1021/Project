const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('function evaluateLicensePlate');
console.log(html.substring(idx + 1800, idx + 4500));
