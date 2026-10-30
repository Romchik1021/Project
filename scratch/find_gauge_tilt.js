const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Err: TILT') || line.includes('ETARI') || line.includes('handleMeasureGauge') || line.includes('startPaintGame') || line.includes('gauge-measure-btn')) {
    console.log((idx + 1) + ': ' + line.trim().slice(0, 100));
  }
});
