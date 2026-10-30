const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('data-ftue-target="part-fender_rr"');
console.log('idx part-fender_rr:', idx);
if (idx !== -1) {
  console.log(html.slice(idx - 100, idx + 400));
}
