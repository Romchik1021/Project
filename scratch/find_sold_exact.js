const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('МАШИНА ПРОДАНА') || line.includes('машина продана') || line.includes('Авто продано') || line.includes('Машина продана')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
