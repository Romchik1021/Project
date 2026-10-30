const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes('handleRepair') || l.includes('repairBodyPart') || l.includes('clearObdErrors') || l.includes('handleDetailing') || l.includes('startDetailing')) {
    console.log(i + 1, l.trim());
  }
});
