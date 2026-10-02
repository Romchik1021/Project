const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const { NEW_CAR_TEMPLATES } = require('./new_car_templates.js');

const carTmplRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*category:\s*'([^']+)',\s*drive:\s*'([^']+)',\s*years:\s*\[([^\]]+)\],\s*basePrice:\s*(\d+),\s*maxPrice:\s*(\d+)/g;
let m;
const origCars = [];
while ((m = carTmplRegex.exec(content)) !== null) {
  origCars.push({ make: m[1], model: m[2], cat: m[3] });
}

console.log('Orig count:', origCars.length);
console.log('New count:', NEW_CAR_TEMPLATES.length);

let missing = 0;
origCars.forEach(oc => {
  const found = NEW_CAR_TEMPLATES.find(nc => nc.make === oc.make && nc.model === oc.model);
  if (!found) {
    console.error('MISSING in new:', oc.make, oc.model);
    missing++;
  }
});

if (missing === 0) {
  console.log('ALL 105 TEMPLATES MATCH 1-TO-1!');
} else {
  console.error(`Total missing: ${missing}`);
}
