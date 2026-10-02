const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

console.log('--- Checking critical phrases in index.html ---');
const checks = [
  'referenceVal = Math.max(effectiveCost, marketVal)',
  'isHighSpreadCar = marketVal > effectiveCost * 1.25',
  'effectiveMarkup = (cost > marketVal)',
  'isSquashedByBug = savedPrice > 0',
  'targetPrice = Math.min(maxRub, Math.max(1000, Math.round(market / 1000) * 1000))'
];

checks.forEach(c => {
  const found = content.includes(c);
  console.log((found ? '✓' : '✗') + ' ' + c);
  if (!found) process.exit(1);
});

console.log('All critical phrases confirmed in index.html!');
