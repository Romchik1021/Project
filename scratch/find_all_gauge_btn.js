const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while (true) {
  const idx = html.indexOf('gauge-measure-btn', pos);
  if (idx === -1) break;
  console.log('Found gauge-measure-btn at:', idx);
  console.log(html.slice(Math.max(0, idx - 100), Math.min(html.length, idx + 200)));
  pos = idx + 'gauge-measure-btn'.length;
}
