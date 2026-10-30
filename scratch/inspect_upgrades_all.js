const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const r = /['"]upgrades['"]/g;
let m;
while ((m = r.exec(html)) !== null) {
  console.log(m.index, html.substring(Math.max(0, m.index - 80), Math.min(html.length, m.index + 120)).replace(/\n/g, ' '));
}
