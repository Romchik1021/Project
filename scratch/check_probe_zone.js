const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const { zoneKey, target, zoneWidth } = paintGame;');
console.log(html.slice(idx, idx + 800));
