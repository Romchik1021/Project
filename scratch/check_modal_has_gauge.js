const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.lastIndexOf('if (!hasGauge)');
console.log(html.slice(idx - 1600, idx - 1100));
