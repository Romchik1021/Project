const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const lines = content.split(/\r?\n/);
lines.forEach((l, i) => {
  if (l.match(/(const|let|var)\s+activeCar\s*=/)) {
    console.log(`Line ${i + 1}: ${l}`);
  }
});
