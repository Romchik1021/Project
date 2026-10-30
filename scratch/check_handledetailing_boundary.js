const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const handleDetailing =');
const endMarker = 'showPush(\'✨ Детейлинг завершен!\'';
const endIdx = html.indexOf(endMarker, idx);
const closeBrace = html.indexOf('};', endIdx) + 2;

console.log('handleDetailing slice:');
console.log(JSON.stringify(html.slice(idx, closeBrace)));
