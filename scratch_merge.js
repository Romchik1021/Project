const fs = require('fs');
const veh = fs.readFileSync('f:/Project/scratch_veh_1.txt', 'utf8');
const carsCode = fs.readFileSync('f:/Project/src/constants/cars.ts', 'utf8');

// Parse 72 vehicles
const regex = /\{ id: '([^']+)', name: '([^']+)', year: (\d+), class: '([^']+)', basePrice: (\d+), marketRange: \[(\d+), (\d+)\] \}/g;
const veh72 = [];
let m;
while ((m = regex.exec(veh)) !== null) {
  const parts = m[2].split(' ');
  const make = parts[0];
  const model = parts.slice(1).join(' ');
  const tier = m[4] === 'suv' ? 'premium' : m[4];
  const year = parseInt(m[3]);
  const basePrice = parseInt(m[5]);
  const maxPrice = parseInt(m[7]);
  
  let body = 'Седан';
  let svg = 'sedan';
  let drive = 'FWD';
  let speed = 180;
  let color = '#38bdf8';

  if (tier === 'budget') {
    color = '#94a3b8';
    if (model.includes('2106') || model.includes('Classic') || model.includes('Volga')) { body = 'Седан'; svg = 'classic'; drive = 'RWD'; speed = 150; }
    else if (model.includes('MK1') || model.includes('2109') || model.includes('Oka') || model.includes('Polo')) { body = 'Хэтчбек'; svg = 'hatch'; drive = 'FWD'; speed = 160; }
    else { body = 'Седан'; svg = 'sedan'; drive = 'FWD'; speed = 175; }
  } else if (tier === 'comfort') {
    color = '#2563eb';
    if (model.includes('Golf')) { body = 'Хэтчбек'; svg = 'hatch'; drive = 'FWD'; speed = 210; }
    else { body = 'Седан'; svg = 'sedan'; drive = 'FWD'; speed = 205; }
  } else if (tier === 'business') {
    color = '#0f172a';
    body = 'Седан'; svg = 'sedan'; drive = model.includes('Quattro') || model.includes('Long') ? 'AWD' : 'RWD'; speed = 250;
  } else if (tier === 'premium') {
    color = '#15803d';
    body = model.includes('Trooper') || model.includes('4x4') ? 'Внедорожник' : 'Кроссовер';
    svg = 'suv'; drive = 'AWD'; speed = 210;
  } else if (tier === 'sport') {
    color = '#dc2626';
    body = model.includes('Tourer') || model.includes('Skyline') || model.includes('WRX') || model.includes('Evolution') ? 'Седан' : 'Купе';
    svg = 'sport'; drive = model.includes('Skyline') || model.includes('WRX') || model.includes('Evolution') ? 'AWD' : 'RWD'; speed = 260;
  } else if (tier === 'luxury') {
    color = '#a855f7';
    body = model.includes('Callinon') || model.includes('Urus') ? 'Кроссовер' : (model.includes('Phantasm') || model.includes('Taycan') ? 'Седан' : 'Гиперкар');
    svg = model.includes('Callinon') || model.includes('Urus') ? 'suv' : 'sport';
    drive = 'AWD'; speed = 340;
  }

  veh72.push({
    make,
    model,
    category: tier,
    drive,
    years: [year - 2, year, year + 1],
    basePrice,
    maxPrice,
    speed,
    color,
    body,
    svg
  });
}

// Parse existing CAR_TEMPLATES from cars.ts
const existingCars = [];
const carRegex = /\{ make: '([^']+)', model: '([^']+)', category: '([^']+)', drive: '([^']+)', years: \[([^\]]+)\], basePrice: (\d+), maxPrice: (\d+), speed: (\d+), color: '([^']+)', body: '([^']+)', svg: '([^']+)' \}/g;
while ((m = carRegex.exec(carsCode)) !== null) {
  existingCars.push({
    make: m[1],
    model: m[2],
    category: m[3],
    drive: m[4],
    years: m[5].split(',').map(y => parseInt(y.trim())),
    basePrice: parseInt(m[6]),
    maxPrice: parseInt(m[7]),
    speed: parseInt(m[8]),
    color: m[9],
    body: m[10],
    svg: m[11]
  });
}

// Balance selections:
// veh72: 14 budget, 12 comfort, 12 business, 12 premium, 12 sport, 10 luxury
// Pick: 2 budget, 4 comfort, 6 business, 6 premium, 7 sport, 8 luxury
const pickByTier = {
  budget: 2,
  comfort: 4,
  business: 6,
  premium: 6,
  sport: 7,
  luxury: 8
};

const selectedAdditional = [];
for (const [tier, count] of Object.entries(pickByTier)) {
  const candidates = existingCars.filter(c => c.category === tier && !veh72.some(v => v.make.toLowerCase() === c.make.toLowerCase() && v.model.toLowerCase() === c.model.toLowerCase()));
  selectedAdditional.push(...candidates.slice(0, count));
}

const total105 = [...veh72, ...selectedAdditional];
console.log('Total unified cars:', total105.length);

const tierCounts = {};
total105.forEach(c => tierCounts[c.category] = (tierCounts[c.category] || 0) + 1);
console.log('Balanced Tier distribution:', tierCounts);

const uniqueSet = new Set(total105.map(c => (c.make + ' ' + c.model).toLowerCase()));
console.log('Unique count:', uniqueSet.size);

fs.writeFileSync('f:/Project/scratch_105.json', JSON.stringify(total105, null, 2));
