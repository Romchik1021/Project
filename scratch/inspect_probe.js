const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Check etari button
const idxBtn = html.indexOf('data-ftue-target="gauge-measure-btn"');
console.log('idxBtn:', idxBtn);
if (idxBtn !== -1) {
  const start = html.lastIndexOf('<button', idxBtn);
  const end = html.indexOf('</button>', idxBtn) + 9;
  const actualBtn = html.slice(start, end);
  console.log('ACTUAL BTN:');
  console.log(JSON.stringify(actualBtn));
}

// Check finishPaintProbe
const idxProbe = html.indexOf('let isHit = Math.abs');
console.log('idxProbe:', idxProbe);
if (idxProbe !== -1) {
  const actualProbe = html.slice(idxProbe, idxProbe + 2600);
  console.log('ACTUAL PROBE:');
  console.log(JSON.stringify(actualProbe));
}
