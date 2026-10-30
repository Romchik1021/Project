const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('Крупные цифры замера');
const start = html.lastIndexOf('{/*', s);
const end = html.indexOf('</div>\n                      </div>', s) + '</div>\n                      </div>'.length;

const actualLcd = html.slice(start, end);
console.log('ACTUAL LCD:');
console.log(JSON.stringify(actualLcd));
