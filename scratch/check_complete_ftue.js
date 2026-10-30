const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('const handleCompleteFtue =');
console.log('idx handleCompleteFtue:', idx);
if (idx !== -1) {
  console.log(html.slice(idx, idx + 600));
}
