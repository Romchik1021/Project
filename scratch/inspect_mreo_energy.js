const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const r = /handleMreoEnergySpin/g;
let m;
while ((m = r.exec(html)) !== null) {
  console.log(m.index, html.substring(Math.max(0, m.index - 50), Math.min(html.length, m.index + 200)).replace(/\n/g, ' '));
}
