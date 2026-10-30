const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.slice(11350, 11430).forEach((l, i) => {
  if (l.includes('RF_REGIONS_DATABASE')) {
    console.log((11351 + i) + ': ' + l.trim());
  }
});
