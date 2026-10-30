const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('setPaintGame(prev => prev ? { ...prev, isTesting: false } : null);', 812515);
console.log('s end of probe:', s);
if (s !== -1) {
  console.log(html.slice(s - 500, s + 400));
}
