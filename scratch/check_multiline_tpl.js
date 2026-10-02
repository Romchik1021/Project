const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split(/\r?\n/);

lines.forEach((line, idx) => {
  if (line.includes('${') && !line.includes('}')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
