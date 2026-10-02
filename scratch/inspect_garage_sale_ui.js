const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');
const lines = s.split('\n');

console.log('=== Lines 7180-7250 (Intro / First car sale) ===');
console.log(lines.slice(7180, 7250).join('\n'));

console.log('\n=== Garage Sale / Price Setting UI ===');
for (let i = 18800; i < 19200; i++) {
  if (lines[i] && (lines[i].includes('customSellingPrice') || lines[i].includes('handleSellingPriceChange') || lines[i].includes('applyQuickMarkup') || lines[i].includes('maxAllowedRub'))) {
    console.log(`Line ${i+1}: ${lines[i]}`);
  }
}
