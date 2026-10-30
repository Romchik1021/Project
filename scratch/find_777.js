const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.slice(11500, 12200).forEach((l, i) => {
  if (l.includes('777')) {
    console.log((11501 + i) + ': ' + l.trim());
  }
});
