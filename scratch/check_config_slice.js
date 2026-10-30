const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const pos1 = html.indexOf('const FTUE_CONFIG = {');
const pos2 = html.indexOf('};\n\n    function FTUEOverlay', pos1) + 2;

console.log('pos1:', pos1, 'pos2:', pos2);
const slice = html.slice(pos1, pos2);
console.log('slice start:', JSON.stringify(slice.slice(0, 100)));
console.log('slice end:', JSON.stringify(slice.slice(-100)));
