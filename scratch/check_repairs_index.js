const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const repairs = [
  'const repairCylinderScoring',
  'const repairGbcEmulsion',
  'const repairValveDefects',
  'const repairBodyPaint',
  'const repairFuelInjection',
  'const repairCheckEngine'
];

repairs.forEach(name => {
  const idx = content.indexOf(name);
  console.log(name, 'found at index:', idx);
});
