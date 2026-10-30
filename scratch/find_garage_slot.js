const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('+1 место') || line.includes('расширение') || line.includes('Филиал') || line.includes('50 000') || line.includes('getGarageSlotCost') || line.includes('expandBranch')) {
    console.log((idx + 1) + ': ' + line.trim().slice(0, 100));
  }
});
