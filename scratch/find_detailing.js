const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while (true) {
  const idx = html.indexOf('garage-detailing', pos);
  if (idx === -1) break;
  console.log('garage-detailing at:', idx);
  console.log(html.slice(Math.max(0, idx - 60), Math.min(html.length, idx + 140)));
  pos = idx + 'garage-detailing'.length;
}
