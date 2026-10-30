const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('let isHit = Math.abs');
console.log(html.slice(idx, idx + 400));
