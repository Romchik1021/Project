const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const r = /Очки навыков/g;
let m;
while ((m = r.exec(html)) !== null) {
  console.log(m.index, html.substring(m.index - 100, m.index + 200));
}
