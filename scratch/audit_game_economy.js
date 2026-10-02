const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

console.log('=== AUDITING CAR TEMPLATES AND ECONOMY ===');

// Extract CAR_TEMPLATES or regular car database
// Let's find where CAR_TEMPLATES or regular cars array is defined
const lines = content.split('\r\n');

// 1. Regular market cars
let marketCarsSection = [];
let inMarketCars = false;
let containerCarsSection = [];
let inContainerCars = false;
let garageAuctionCars = [];

lines.forEach((l, idx) => {
  if (l.includes('const CAR_TEMPLATES =') || l.includes('const CARS_DB =') || l.includes('basePrice:') && idx < 5000) {
    // console.log('Market car line:', idx + 1, l.trim());
  }
});

// Let's parse all car definitions by regex
// Regular cars have format: { make: '...', model: '...', category: '...', ... basePrice: ..., maxPrice: ... }
const regularCarRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*category:\s*'([^']+)'[^\}]*basePrice:\s*(\d+)[^\}]*maxPrice:\s*(\d+)[^\}]*\}/g;
let match;
const regularCars = [];
while ((match = regularCarRegex.exec(content)) !== null) {
  regularCars.push({
    make: match[1],
    model: match[2],
    category: match[3],
    basePrice: parseInt(match[4], 10),
    maxPrice: parseInt(match[5], 10),
    channel: 'Рынок'
  });
}

console.log('Found regular market cars:', regularCars.length);

// 2. Container auction cars: in CONTAINER_AUCTION_CARS_DB
const containerCarRegex = /\{\s*(?:key:\s*'([^']+)',\s*)?make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*year:\s*(\d+),\s*tier:\s*'([^']+)'[^\}]*(?:basePrice:\s*(\d+))?[^\}]*mult:\s*([\d\.]+)[^\}]*\}/g;
const containerCars = [];
while ((match = containerCarRegex.exec(content)) !== null) {
  containerCars.push({
    key: match[1] || '',
    make: match[2],
    model: match[3],
    year: parseInt(match[4], 10),
    tier: match[5],
    basePrice: match[6] ? parseInt(match[6], 10) : null,
    mult: parseFloat(match[7]),
    channel: 'Контейнеры'
  });
}

console.log('Found container cars:', containerCars.length);

// 3. Garage auction cars:
// jackpotCars, classicCars, barnCars
const garageRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*year:\s*(\d+),\s*price:\s*(\d+),\s*desc:\s*'([^']+)'\s*\}/g;
const garageCars = [];
while ((match = garageRegex.exec(content)) !== null) {
  garageCars.push({
    make: match[1],
    model: match[2],
    year: parseInt(match[3], 10),
    price: parseInt(match[4], 10),
    desc: match[5],
    channel: 'Аукцион гаражей'
  });
}

console.log('Found garage auction cars:', garageCars.length);

console.log('\n--- SAMPLE REGULAR CARS BY CATEGORY ---');
const cats = {};
regularCars.forEach(c => {
  if (!cats[c.category]) cats[c.category] = [];
  cats[c.category].push(c);
});

for (const [cat, list] of Object.entries(cats)) {
  const minBase = Math.min(...list.map(c => c.basePrice));
  const maxBase = Math.max(...list.map(c => c.basePrice));
  console.log(`Категория [${cat}] (всего: ${list.length}): мин basePrice = ${minBase.toLocaleString()} ₽, макс = ${maxBase.toLocaleString()} ₽`);
}

console.log('\n--- CONTAINER CARS BY TIER ---');
const tiers = {};
containerCars.forEach(c => {
  if (!tiers[c.tier]) tiers[c.tier] = [];
  tiers[c.tier].push(c);
});

for (const [tier, list] of Object.entries(tiers)) {
  console.log(`Тир контейнеров [${tier}] (всего: ${list.length}):`);
  list.forEach(c => {
    console.log(`  - ${c.make} ${c.model}: basePrice = ${c.basePrice ? c.basePrice.toLocaleString() + ' ₽' : 'N/A'}, mult = ${c.mult}`);
  });
}

console.log('\n--- GARAGE AUCTION CARS ---');
garageCars.forEach(c => {
  console.log(`  - ${c.make} ${c.model} (${c.year}): цена = ${c.price.toLocaleString()} ₽`);
});

// Check buyer archetypes
console.log('\n--- BUYER ARCHETYPES ---');
const buyerRegex = /name:\s*'([^']+)',\s*type:\s*'([^']+)',[^\}]*minBudget:\s*(\d+)?[^\}]*(?:maxBudget:\s*(\d+))?/g;
while ((match = buyerRegex.exec(content)) !== null) {
  console.log(`Покупатель: ${match[1]}, тип: ${match[2]}, minBudget: ${match[3] || 'none'}, maxBudget: ${match[4] || 'none'}`);
}
