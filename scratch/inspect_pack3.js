const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes('handleDriveCarSelf') || l.includes('driveCarModal') || l.includes('140') || l.includes('Своим ходом')) {
    console.log(i + 1, l.trim());
  }
});
