const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.match(/wash|clean|detail|мойк|полиров/i)) {
    if (l.includes('function') || l.includes('const ') || l.includes('=>') || l.includes('onClick')) {
      console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
    }
  }
});
