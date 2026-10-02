const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const carTmplRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*category:\s*'([^']+)',\s*drive:\s*'([^']+)',\s*years:\s*\[([^\]]+)\],\s*basePrice:\s*(\d+),\s*maxPrice:\s*(\d+)/g;
let m;
const cars = [];
while ((m = carTmplRegex.exec(content)) !== null) {
  cars.push({ make: m[1], model: m[2], cat: m[3], drive: m[4], basePrice: parseInt(m[6], 10), maxPrice: parseInt(m[7], 10) });
}

const byCat = {};
cars.forEach(c => {
  if (!byCat[c.cat]) byCat[c.cat] = [];
  byCat[c.cat].push(c);
});

for (const [cat, list] of Object.entries(byCat)) {
  console.log('=== ' + cat.toUpperCase() + ' (' + list.length + ') ===');
  list.forEach(c => {
    console.log('  ' + c.make + ' ' + c.model + ' (' + c.drive + '): base ' + c.basePrice.toLocaleString() + ' ₽, max ' + c.maxPrice.toLocaleString() + ' ₽');
  });
}
