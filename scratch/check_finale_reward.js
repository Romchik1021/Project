const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf("currentStep === 'FTUE_11_FINALE'");
console.log('idx FTUE_11_FINALE action:', idx);
if (idx !== -1) {
  console.log(html.slice(idx, idx + 400));
}
