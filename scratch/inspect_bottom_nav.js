const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const r = /Нижняя навигация|bottom-nav|bottomNav/gi;
let m;
while ((m = r.exec(html)) !== null) {
  console.log(m.index, html.substring(m.index - 50, m.index + 300));
}
