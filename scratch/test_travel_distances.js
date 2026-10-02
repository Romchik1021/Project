const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

// Extract CITY_DISTANCES, CITIES_DB, getDistance, getMaxTravelDistByLevel from index.html:
const citiesDbMatch = html.match(/const CITIES_DB = (\[[\s\S]*?\]);/);
const cityDistancesMatch = html.match(/const CITY_DISTANCES = (\{[\s\S]*?\n    \});/);
const getDistanceMatch = html.match(/function getDistance\([\s\S]*?\n    \}/);
const getMaxTravelDistMatch = html.match(/function getMaxTravelDistByLevel\([\s\S]*?\n    \}/);

if (!citiesDbMatch || !cityDistancesMatch || !getDistanceMatch || !getMaxTravelDistMatch) {
  console.error('Failed to extract functions or tables from index.html');
  process.exit(1);
}

const evalContext = `
${citiesDbMatch[0]}
${cityDistancesMatch[0]}
${getDistanceMatch[0]}
${getMaxTravelDistMatch[0]}
module.exports = { CITIES_DB, CITY_DISTANCES, getDistance, getMaxTravelDistByLevel };
`;

const contextModule = {};
eval(`(function(module) { ${evalContext} })(contextModule)`);
const { CITIES_DB, CITY_DISTANCES, getDistance, getMaxTravelDistByLevel } = contextModule.exports;

console.log('--- TEST 1: CITIES COUNT & REGIONS ---');
console.log('Total cities in CITIES_DB:', CITIES_DB.length);
if (CITIES_DB.length !== 16) throw new Error('Expected 16 cities');
console.log('✓ Test 1 passed!');

console.log('\n--- TEST 2: MATRIX COMPLETENESS & SYMMETRY ---');
const cityNames = CITIES_DB.map(c => c.name);
let checkedPairs = 0;
for (let i = 0; i < cityNames.length; i++) {
  for (let j = 0; j < cityNames.length; j++) {
    const c1 = cityNames[i];
    const c2 = cityNames[j];
    const d1 = getDistance(c1, c2);
    const d2 = getDistance(c2, c1);
    if (i === j) {
      if (d1 !== 0) throw new Error(`Self distance for ${c1} must be 0, got ${d1}`);
    } else {
      if (d1 <= 0) throw new Error(`Distance between ${c1} and ${c2} must be > 0, got ${d1}`);
      if (d1 !== d2) throw new Error(`Asymmetry between ${c1} and ${c2}: ${d1} !== ${d2}`);
      checkedPairs++;
    }
  }
}
console.log(`✓ All ${checkedPairs} directional pairs are verified and symmetric!`);

console.log('\n--- TEST 3: REAL-WORLD ANCHOR DISTANCES ---');
const checks = [
  ['Москва', 'Подольск', 42],
  ['Москва', 'Тверь', 182],
  ['Москва', 'Санкт-Петербург', 706],
  ['Москва', 'Краснодар', 1348],
  ['Москва', 'Владивосток', 8715],
  ['Краснодар', 'Новороссийск', 150],
  ['Санкт-Петербург', 'Краснодар', 2060],
  ['Омск', 'Красноярск', 1424],
  ['Владивосток', 'Хабаровск', 756],
  ['Новосибирск', 'Красноярск', 785]
];

checks.forEach(([c1, c2, expected]) => {
  const actual = getDistance(c1, c2);
  console.log(`  ${c1} <-> ${c2}: ${actual} km (expected ${expected} km)`);
  if (actual !== expected) throw new Error(`Mismatch for ${c1}-${c2}: got ${actual}, expected ${expected}`);
});
console.log('✓ All real-world anchor distances match expected reality!');

console.log('\n--- TEST 4: ARRIVAL IN CITY X SIMULATION ---');
cityNames.forEach(arrivedCity => {
  // Simulate sortedCitiesForTravel when player is in arrivedCity:
  const player = { currentCity: arrivedCity, level: 1, perks: { logistics: 2 } };
  const sorted = CITIES_DB.filter(c => c.name !== player.currentCity).map(city => {
    const dist = getDistance(player.currentCity, city.name);
    const isLocked = dist > getMaxTravelDistByLevel(player.level);
    const logDiscount = Math.max(0.40, 1 - ((player.perks.logistics || 0) * 0.10));
    const hasFlight = dist >= 200;
    const planeCost = hasFlight ? Math.max(1500, Math.round((5000 + dist * 4.8) * logDiscount)) : 0;
    const trainCost = Math.max(700, Math.round((2200 + dist * 2.2) * logDiscount));
    const poputkaCost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
    return { ...city, dist, isLocked, hasFlight, planeCost, trainCost, poputkaCost };
  }).sort((a, b) => a.dist - b.dist);

  if (sorted.length !== 15) throw new Error(`Expected 15 destination cities from ${arrivedCity}`);
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].dist > sorted[i+1].dist) {
      throw new Error(`Sorting failure from ${arrivedCity}: ${sorted[i].dist} > ${sorted[i+1].dist}`);
    }
  }

  // Check no flights for < 200 km
  sorted.forEach(dest => {
    if (dest.dist < 200) {
      if (dest.hasFlight !== false || dest.planeCost !== 0) {
        throw new Error(`Expected no flight for ${dest.name} (${dest.dist} km) from ${arrivedCity}`);
      }
    } else {
      if (dest.hasFlight !== true || dest.planeCost <= 0) {
        throw new Error(`Expected flight for ${dest.name} (${dest.dist} km) from ${arrivedCity}`);
      }
    }
  });
});
console.log('✓ All 16 cities simulated upon arrival: correct distances, ascending sorting, and flight eligibility!');

console.log('\n--- ALL TRAVEL & CITY DISTANCE TESTS PASSED! ---');
