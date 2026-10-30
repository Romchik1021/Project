const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('--- All .map inside Bank screen ---');
let inBank = false;
lines.forEach((l, i) => {
  if (l.includes("activeApp === 'bank'")) inBank = true;
  if (inBank) {
    if (l.includes('.map(')) console.log(i + 1, l.trim());
    if (l.includes("activeApp === 'blog'")) inBank = false;
  }
});

console.log('--- Other bankHistory occurrences ---');
lines.forEach((l, i) => {
  if (l.includes('bankHistory') && l.includes('.map(')) {
    console.log(i + 1, l.trim());
  }
});
