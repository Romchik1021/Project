const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const performAction =');
console.log('idx performAction:', idx);
if (idx !== -1) {
  console.log(html.slice(idx, idx + 400));
}
