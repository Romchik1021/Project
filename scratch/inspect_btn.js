const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idxBtn = html.indexOf('data-ftue-target="gauge-measure-btn"');
console.log('idxBtn:', idxBtn);
if (idxBtn !== -1) {
  const start = html.lastIndexOf('<button', idxBtn);
  const end = html.indexOf('</button>', idxBtn) + 9;
  const actualBtn = html.slice(start, end);
  console.log('ACTUAL BTN:');
  console.log(JSON.stringify(actualBtn));
}
