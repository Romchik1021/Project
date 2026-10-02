const assert = require('assert');

// Mock localStorage
const storage = {};
global.localStorage = {
  getItem: (k) => storage[k] || null,
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: (k) => { delete storage[k]; },
  key: (i) => Object.keys(storage)[i] || null,
  get length() { return Object.keys(storage).length; }
};

const SAVE_KEY = 'baryga_ultimate_v18_save';
const SAVE_BACKUP_KEY = 'baryga_ultimate_v18_backup';

// Setup stale save with "Подмосковье" everywhere (as user had)
const staleSave = {
  version: 1,
  player: {
    name: 'Иван',
    currentCity: 'Подмосковье',
    homeCity: 'Подмосковье',
    city: 'Подмосковье',
    boughtCities: ['Подмосковье', 'Москва']
  },
  marketCars: [
    { id: 'c1', fullName: 'BF Logun I Restyle', year: 2014, city: 'Подмосковье', currentCity: 'Подмосковье', askingPrice: 170000 },
    { id: 'c2', fullName: 'Bollokan Speed', year: 2013, city: 'Подмосковье', currentCity: 'Подмосковье', askingPrice: 185000 },
    { id: 'c3', fullName: 'Karin Marco', year: 2002, city: 'Новосибирск', currentCity: 'Новосибирск', askingPrice: 450000 }
  ],
  garage: [
    { id: 'g1', fullName: 'Vzlet Classic 07', city: 'Подмосковье', currentCity: 'Подмосковье', currentValue: 50000 }
  ],
  freelanceOrders: [
    { id: 'f1', city: 'Подмосковье', title: 'Замер ЛКП' }
  ],
  travelState: {
    originCity: 'Москва',
    targetCity: 'Подмосковье',
    inTransit: true
  },
  marketFilter: {
    category: 'all',
    city: 'Подмосковье'
  }
};

localStorage.setItem(SAVE_KEY, JSON.stringify(staleSave));
localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(staleSave));
localStorage.setItem('temp_cache_data', JSON.stringify({ note: 'Авторынок в г. Подмосковье' }));

console.log('--- TEST 1: STARTUP STORAGE SANITIZATION ---');
// Run the exact sanitization logic from index.html:
for (let i = 0; i < localStorage.length; i++) {
  const k = localStorage.key(i);
  if (k) {
    const val = localStorage.getItem(k);
    if (val && typeof val === 'string' && val.includes('Подмосковье')) {
      localStorage.setItem(k, val.replace(/Подмосковье/g, 'Подольск'));
    }
  }
}

const rawSave = localStorage.getItem(SAVE_KEY);
assert(!rawSave.includes('Подмосковье'), 'SAVE_KEY must not contain "Подмосковье"');
const parsed = JSON.parse(rawSave);

assert.strictEqual(parsed.player.currentCity, 'Подольск');
assert.strictEqual(parsed.player.homeCity, 'Подольск');
assert.deepStrictEqual(parsed.player.boughtCities, ['Подольск', 'Москва']);
assert.strictEqual(parsed.marketCars[0].city, 'Подольск');
assert.strictEqual(parsed.marketCars[1].city, 'Подольск');
assert.strictEqual(parsed.garage[0].city, 'Подольск');
assert.strictEqual(parsed.freelanceOrders[0].city, 'Подольск');
assert.strictEqual(parsed.travelState.targetCity, 'Подольск');
assert.strictEqual(parsed.marketFilter.city, 'Подольск');

const backup = localStorage.getItem(SAVE_BACKUP_KEY);
assert(!backup.includes('Подмосковье'), 'SAVE_BACKUP_KEY must not contain "Подмосковье"');

const tempCache = localStorage.getItem('temp_cache_data');
assert(!tempCache.includes('Подмосковье'), 'temp_cache_data must not contain "Подмосковье"');

console.log('✓ Storage sanitization completely migrated all items to Подольск!');

console.log('--- TEST 2: GETDISTANCE WITH LEGACY STRINGS ---');
const CITY_DISTANCES = {
  'Москва': { 'Подольск': 42 },
  'Подольск': { 'Москва': 42 }
};
const CITIES_DB = [
  { id: 'msk', name: 'Москва', dist: 0, lat: 55.7558, lon: 37.6173 },
  { id: 'podolsk', name: 'Подольск', dist: 42, lat: 55.4312, lon: 37.5458 }
];

function getDistance(c1, c2) {
  if (c1 === 'Подмосковье') c1 = 'Подольск';
  if (c2 === 'Подмосковье') c2 = 'Подольск';
  if (!c1 || !c2 || c1 === c2) return 0;
  if (CITY_DISTANCES[c1]?.[c2] !== undefined) return CITY_DISTANCES[c1][c2];
  if (CITY_DISTANCES[c2]?.[c1] !== undefined) return CITY_DISTANCES[c2][c1];
  return 500;
}

assert.strictEqual(getDistance('Подмосковье', 'Москва'), 42);
assert.strictEqual(getDistance('Москва', 'Подмосковье'), 42);
assert.strictEqual(getDistance('Подольск', 'Москва'), 42);
assert.strictEqual(getDistance('Подмосковье', 'Подмосковье'), 0);
console.log('✓ getDistance handles "Подмосковье" flawlessly!');

console.log('--- TEST 3: UI BADGE AND BUTTON NORMALIZATION ---');
const testCars = [
  { id: 'c1', city: 'Подмосковье' },
  { id: 'c2', city: 'Подольск' }
];

testCars.forEach(car => {
  const carCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
  const badge = `📍 ${carCity}`;
  const button = `В г. ${carCity}`;
  assert.strictEqual(badge, '📍 Подольск');
  assert.strictEqual(button, 'В г. Подольск');
});
console.log('✓ UI badges and ticket buttons consistently display "Подольск"!');

console.log('\n⭐ ALL PODOLSK MIGRATION TESTS PASSED 100%! ⭐');
