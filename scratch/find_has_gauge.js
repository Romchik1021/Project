const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const hasGauge = gaugeTier >= 1;');
console.log('idx hasGauge:', idx);
if (idx !== -1) {
  console.log(html.slice(idx - 100, idx + 100));
}
