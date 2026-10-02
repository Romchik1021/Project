const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('const BALANCE_CONFIG = {')) {
    console.log('BALANCE_CONFIG starts at line', i + 1);
    for (let j = i; j < i + 100 && j < lines.length; j++) {
      console.log(`${j + 1}: ${lines[j]}`);
      if (lines[j].includes('};') && j > i + 10) break;
    }
    break;
  }
}
