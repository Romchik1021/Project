const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('restart-tutorial-btn');
console.log('idx restart-tutorial-btn:', idx);
if (idx !== -1) {
  console.log(html.slice(idx - 150, idx + 350));
} else {
  const p = html.indexOf('Перепройти обучение');
  console.log('p Перепройти обучение:', p);
  if (p !== -1) {
    console.log(html.slice(p - 50, p + 400));
  }
}
