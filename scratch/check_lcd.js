const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('Крупные цифры замера');
console.log('idx Крупные цифры замера:', idx);
if (idx !== -1) {
  console.log(JSON.stringify(html.slice(idx - 50, idx + 600)));
} else {
  const p = html.indexOf('expectedVal');
  console.log('idx expectedVal:', p);
  if (p !== -1) {
    console.log(JSON.stringify(html.slice(p - 150, p + 450)));
  }
}
