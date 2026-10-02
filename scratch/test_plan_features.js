const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

// Extract definitions:
const citiesDbMatch = html.match(/const CITIES_DB = (\[[\s\S]*?\]);/);
const cityDistancesMatch = html.match(/const CITY_DISTANCES = (\{[\s\S]*?\n    \});/);
const getDistanceMatch = html.match(/function getDistance\([\s\S]*?\n    \}/);
const getCarTransportCostMatch = html.match(/function getCarTransportCost\([\s\S]*?\n    \}/);
const getFlightRealTimeMatch = html.match(/function getFlightRealTime\([\s\S]*?\n    \}/);
const getTrainRealTimeMatch = html.match(/function getTrainRealTime\([\s\S]*?\n    \}/);
const getPoputkaRealTimeMatch = html.match(/function getPoputkaRealTime\([\s\S]*?\n    \}/);

if (!citiesDbMatch || !cityDistancesMatch || !getDistanceMatch || !getCarTransportCostMatch || !getFlightRealTimeMatch || !getTrainRealTimeMatch || !getPoputkaRealTimeMatch) {
  console.error('Failed to extract helper functions from index.html');
  process.exit(1);
}

const evalContext = `
${citiesDbMatch[0]}
${cityDistancesMatch[0]}
${getDistanceMatch[0]}
${getCarTransportCostMatch[0]}
${getFlightRealTimeMatch[0]}
${getTrainRealTimeMatch[0]}
${getPoputkaRealTimeMatch[0]}
module.exports = {
  CITIES_DB,
  CITY_DISTANCES,
  getDistance,
  getCarTransportCost,
  getFlightRealTime,
  getTrainRealTime,
  getPoputkaRealTime
};
`;

const contextModule = {};
eval(`(function(module) { ${evalContext} })(contextModule)`);
const {
  CITIES_DB,
  CITY_DISTANCES,
  getDistance,
  getCarTransportCost,
  getFlightRealTime,
  getTrainRealTime,
  getPoputkaRealTime
} = contextModule.exports;

console.log('--- TEST 1: LAT/LON IN ALL 16 CITIES ---');
CITIES_DB.forEach(c => {
  if (typeof c.lat !== 'number' || typeof c.lon !== 'number') {
    throw new Error(`City ${c.name} missing valid lat/lon`);
  }
});
console.log(`✓ All ${CITIES_DB.length} cities have valid numeric lat and lon coordinates!`);

console.log('\n--- TEST 2: HAVERSINE FALLBACK ---');
// Test with an imaginary / new city added to CITIES_DB without being in CITY_DISTANCES:
CITIES_DB.push({ id: 'sochi', name: 'Сочи', lat: 43.6028, lon: 39.7342, dist: 1600 });
const fallbackDist = getDistance('Москва', 'Сочи');
console.log(`  Fallback distance Москва <-> Сочи via Haversine*1.25: ${fallbackDist} km`);
if (fallbackDist < 1500 || fallbackDist > 1800) {
  throw new Error(`Unexpected fallback distance for Sochi: ${fallbackDist}`);
}
console.log('✓ Haversine fallback calculates realistic road distances smoothly!');

console.log('\n--- TEST 3: CAR TRANSPORT COST HELPER ---');
const cost42 = getCarTransportCost(42);
const cost706 = getCarTransportCost(706);
const cost8715 = getCarTransportCost(8715);
console.log(`  Подольск (42 km): ${cost42} ₽`);
console.log(`  СПб (706 km): ${cost706} ₽`);
console.log(`  Владивосток (8715 km): ${cost8715} ₽`);
if (cost42 !== 5483 || cost706 !== 13119 || cost8715 !== 105223) {
  throw new Error('Car transport cost formula mismatch');
}
console.log('✓ Car transport cost formula (5000 + dist*11.5) works exactly as expected!');

console.log('\n--- TEST 4: REALISTIC TIME FORMATTERS ---');
console.log('  Москва -> Подольск (42 km):');
console.log('    Plane:', getFlightRealTime(42));
console.log('    Train:', getTrainRealTime(42));
console.log('    Poputka:', getPoputkaRealTime(42));

console.log('  Москва -> СПб (706 km):');
console.log('    Plane:', getFlightRealTime(706));
console.log('    Train:', getTrainRealTime(706));
console.log('    Poputka:', getPoputkaRealTime(706));

console.log('  Москва -> Владивосток (8715 km):');
console.log('    Plane:', getFlightRealTime(8715));
console.log('    Train:', getTrainRealTime(8715));
console.log('    Poputka:', getPoputkaRealTime(8715));

if (getFlightRealTime(42) !== null) throw new Error('Expected no flight for 42 km');
if (!getTrainRealTime(42).includes('мин')) throw new Error('Expected minutes for 42 km');
if (!getFlightRealTime(706).includes('ч в небе')) throw new Error('Expected hours in sky for 706 km');
if (!getTrainRealTime(8715).includes('сут')) throw new Error('Expected days for 8715 km');
console.log('✓ Realistic time strings format accurately across all ranges!');

console.log('\n--- ALL PLAN FEATURE TESTS PASSED! ---');
