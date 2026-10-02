const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const lines = content.split(/\r?\n/);
lines.forEach((line, idx) => {
  if (line.includes('1.0.') || line.includes('107') || line.includes('Версия') || line.includes('версия') || line.includes('v1.')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
