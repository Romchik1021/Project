const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('Крупные цифры замера');
const start = html.lastIndexOf('{/*', s);
const endMarker = 'Врезка / Сварной шов ☠️';
const endIdx = html.indexOf(endMarker, s);
const endDiv = html.indexOf('</div>', html.indexOf('</div>', html.indexOf('</div>', endIdx) + 6) + 6) + 6;

const actualLcd = html.slice(start, endDiv);
console.log('actualLcd:');
console.log(JSON.stringify(actualLcd));
