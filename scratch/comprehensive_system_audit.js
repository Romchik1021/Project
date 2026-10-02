const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('--- 1. BASIC FILE STATS ---');
console.log('Length:', content.length);
console.log('Lines:', content.split(/\r?\n/).length);
console.log('Has BOM:', content.charCodeAt(0) === 0xFEFF);

console.log('\n--- 2. APPS / SCREENS ROUTING ---');
const appMatches = content.match(/activeApp === '([a-zA-Z0-9_-]+)'/g) || [];
const uniqueApps = [...new Set(appMatches.map(m => m.match(/activeApp === '([a-zA-Z0-9_-]+)'/)[1]))];
console.log('Active apps found:', uniqueApps);

console.log('\n--- 3. MODALS AND OVERLAYS ---');
const modalMatches = content.match(/([a-zA-Z0-9_]+Modal(Open|Visible)?)\s*&&/g) || [];
console.log('Modals found:', [...new Set(modalMatches)]);

console.log('\n--- 4. CRITICAL GAME HOOKS & MANAGERS ---');
const checks = [
  'localStorage.getItem',
  'localStorage.setItem',
  'EQUIP_PRICES',
  'CITIES_DB',
  'CAR_TEMPLATES',
  'SKILLS_DB',
  'PLAYER_RANKS',
  'nextDay',
  'buyCarFinal',
  'sellCarToBuyer',
  'handleExecuteFullReset',
  'repairBodyPaint',
  'containerAuction',
  'garageAuctionDaily',
  'freelanceOrders'
];

checks.forEach(c => {
  console.log(`- ${c}:`, content.includes(c) ? '✓ Found' : '✗ Missing');
});

console.log('\n--- 5. CHECK FOR POTENTIAL SYNTAX / RUNTIME HAZARDS ---');
const hazards = [
  { name: 'undefined function call (undefined())', test: /undefined\s*\(/ },
  { name: 'NaN in default states', test: /:\s*NaN/ },
  { name: 'unclosed template literal syntax errors', test: /\${[^}]*$/m }
];

hazards.forEach(h => {
  console.log(`- ${h.name}:`, h.test.test(content) ? '⚠️ DETECTED' : '✓ Clean');
});
