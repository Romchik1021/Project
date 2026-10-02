const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');
const lines = s.split('\n');

console.log('=== Lines 7200-7240 ===');
console.log(lines.slice(7200, 7240).join('\n'));

console.log('\n=== customSellingPrice and price inputs in Garage ===');
for (let i = 14200; i < 14700; i++) {
  if (lines[i] && (lines[i].includes('customSellingPrice') || lines[i].includes('maxAllowedRub') || lines[i].includes('minSellFloor') || lines[i].includes('slider') || lines[i].includes('type="range"'))) {
    console.log(`Line ${i+1}: ${lines[i]}`);
  }
}

console.log('\n=== Buyer archetypes all ===');
for (let i = 10700; i < 10830; i++) {
  if (lines[i] && (lines[i].includes('name:') || lines[i].includes('maxBudget:') || lines[i].includes('type:') || lines[i].includes('allowedCategories:'))) {
    console.log(`Line ${i+1}: ${lines[i]}`);
  }
}
