const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('data-ftue-target="garage-detailing"');
console.log('idx garage-detailing:', idx);
if (idx !== -1) {
  const start = html.lastIndexOf('<button', idx);
  const end = html.indexOf('</button>', idx) + 9;
  console.log(JSON.stringify(html.slice(start, end)));
}
