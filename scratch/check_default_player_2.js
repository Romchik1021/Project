const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const defaultPlayer =');
console.log(html.slice(idx + 600, idx + 1600));
