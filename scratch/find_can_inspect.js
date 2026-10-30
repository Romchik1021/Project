const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while (true) {
  const idx = html.indexOf('canInspectPhysicalCar', pos);
  if (idx === -1) break;
  console.log('canInspectPhysicalCar at:', idx);
  console.log(html.slice(Math.max(0, idx - 60), Math.min(html.length, idx + 140)));
  pos = idx + 21;
}
