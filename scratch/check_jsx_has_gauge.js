const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.lastIndexOf('if (!hasGauge)');
console.log(html.slice(idx - 600, idx + 100));
