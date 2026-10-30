const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes('fixed inset-0') && (l.includes('modal') || l.includes('Modal') || l.includes('flex items-center') || l.includes('flex items-end'))) {
    console.log((i+1) + ': ' + l.trim());
  }
});
