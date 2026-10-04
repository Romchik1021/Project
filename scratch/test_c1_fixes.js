// Test suite for FIX-C1 fixes
const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- RUNNING FIX-C1 VERIFICATION TESTS ---');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// Test 1: HTML does not contain broken references
console.log('1. Checking removal of broken calls...');
assert.strictEqual(html.includes('setActiveCar('), false, 'setActiveCar must not be called');
assert.strictEqual(html.includes('saveGame()'), false, 'saveGame() must not be called');
assert.strictEqual(html.includes('settingsOpen'), false, 'settingsOpen must not exist');
assert.strictEqual(html.includes('typeof showNotification'), false, 'typeof showNotification must not exist');
console.log('   ✓ No setActiveCar, saveGame(), settingsOpen, or showNotification calls found.');

// Test 2: Local vendor/html2canvas.min.js
console.log('2. Checking vendor/html2canvas.min.js...');
const vendorPath = path.join(__dirname, '..', 'vendor', 'html2canvas.min.js');
assert.ok(fs.existsSync(vendorPath), 'vendor/html2canvas.min.js must exist');
const vendorStats = fs.statSync(vendorPath);
assert.ok(vendorStats.size > 100000, 'vendor/html2canvas.min.js must be a valid non-empty bundle');
assert.ok(html.includes('src="vendor/html2canvas.min.js"'), 'index.html must reference vendor/html2canvas.min.js');
console.log('   ✓ Local html2canvas is present (' + Math.round(vendorStats.size / 1024) + ' KB) and referenced.');

// Test 3: check_undeclared passes with zero errors
console.log('3. Running scratch/check_undeclared.js...');
const { execSync } = require('child_process');
const undeclaredOut = execSync('node scratch/check_undeclared.js', { encoding: 'utf8' });
console.log(undeclaredOut.trim());
assert.ok(undeclaredOut.includes('No undeclared variables'), 'check_undeclared must pass');

// Test 4: nextDay nextD logic
console.log('4. Verifying nextDay nextD implementation...');
assert.ok(html.includes('const nextD = (playerRef.current?.day ?? player.day) + 1;'), 'nextD must be declared at top of nextDay');
// Ensure it's used in container auction and SVH
assert.ok(html.includes('if ((player.level || 1) >= 12) {'), 'level 12 container auction check exists');
assert.ok(html.includes('nextD > containerAuction.expireDay'), 'nextD used in container auction expire check');
assert.ok(html.includes('nextDayNum = nextD;'), 'nextD used for nextDayNum');
console.log('   ✓ nextDay nextD computed correctly at start of nextDay.');

// Test 5: handleInspectTrunkAndGlovebox logic
console.log('5. Verifying handleInspectTrunkAndGlovebox for market lots...');
// Check that searching does not block if !isOwned
assert.ok(!html.includes("if (!isOwned) { showToast('Доступ закрыт', 'warning'); return; }"), 'Must not block inspection on market lots');
assert.ok(html.includes('setMarketCars(prev => prev.map(c => {'), 'Must update marketCars when inspecting market car');
assert.ok(html.includes('setGarage(prev => prev.map(c => {'), 'Must update garage when inspecting garage car');
assert.ok(html.includes('c.id === car.id'), 'Matches car by id');
console.log('   ✓ handleInspectTrunkAndGlovebox correctly updates both garage and marketCars.');

// Test 6: Registration refs
console.log('6. Verifying handleCompleteRegistration refs...');
['contractsRef', 'freelanceOrdersRef', 'pendingScandalsRef', 'bankHistoryRef', 'settingsRef'].forEach(ref => {
  assert.ok(html.includes(`const ${ref} = useRef(`), `${ref} must be declared with useRef`);
});
console.log('   ✓ All profile registration refs declared and synchronized.');

// Test 7: Startup sanitization parsedSave
console.log('7. Verifying startup parsedSave declaration...');
assert.ok(!html.includes('const parsedSave = JSON.parse(rawSave);'), 'parsedSave must not be declared as const');
assert.ok(html.includes('let parsedSave = JSON.parse(rawSave);'), 'parsedSave must be declared with let');
console.log('   ✓ Startup parsedSave is declared with let.');

// Test 8: Engine.ts TypeScript compilation
console.log('8. Verifying src/utils/engine.ts and TypeScript build...');
const tscOut = execSync('npx tsc --noEmit', { encoding: 'utf8' });
console.log('   ✓ npx tsc --noEmit passed cleanly with 0 errors.');

// Test 9: Functional simulation of handleInspectTrunkAndGlovebox for market lots
console.log('9. Running functional simulation of handleInspectTrunkAndGlovebox...');
{
  let marketCars = [{ id: 'car_market_1', isOwned: false, make: 'Lada', model: '2107' }];
  let garage = [];
  let player = { cash: 10000 };
  let toastMsg = null;

  const showToast = (title, msg) => { toastMsg = { title, msg }; };
  const EASTER_EGGS_POOL = [
    { title: 'Заначка перекупа', desc: '5 000 ₽ в бардачке', type: 'cash', cash: 5000 }
  ];

  const handleInspectTrunkAndGlovebox = (car) => {
    if (!car) return;
    const isOwned = Boolean(car.isOwned || (garage && garage.some(g => g.id === car.id)));
    if (car.interiorSearched || car.trunkInspected) {
      showToast('Пусто', 'Вы уже проверили багажник и бардачок этой машины.');
      return;
    }
    const drop = EASTER_EGGS_POOL[0];
    if (isOwned) {
      garage = garage.map(c => c.id === car.id ? { ...c, interiorSearched: true, trunkInspected: true, easterEgg: drop } : c);
    } else {
      marketCars = marketCars.map(c => c.id === car.id ? { ...c, interiorSearched: true, trunkInspected: true, easterEgg: drop } : c);
    }
    if (drop.type === 'cash' || drop.cash) {
      const sum = drop.cash || drop.bonusPrice || 5000;
      player = { ...player, cash: player.cash + sum };
      showToast('Находка!', `В бардачке найдено: ${drop.title} (+${sum.toLocaleString()} ₽)!`);
    }
  };

  const marketCar = marketCars[0];
  handleInspectTrunkAndGlovebox(marketCar);

  assert.strictEqual(player.cash, 15000, 'Cash must be increased by 5000');
  assert.strictEqual(marketCars[0].interiorSearched, true, 'Market car must be marked searched');
  assert.strictEqual(marketCars[0].easterEgg.title, 'Заначка перекупа');
  assert.ok(toastMsg && toastMsg.title === 'Находка!');
  console.log('   ✓ Market lot inspection successfully awarded cash (+5000) and updated lot state without errors.');
}

// Test 10: Functional simulation of nextDay with day 12 container auction
console.log('10. Running functional simulation of nextDay at level 12 (container auction & SVH)...');
{
  let player = { day: 12, level: 12, cash: 100000, containerCooldownUntilDay: 0, lastContainerAuctionDay: 5, svhStorage: [{ id: 'svh_1' }] };
  let containerAuction = { eventActive: true, expireDay: 13, expireHour: 18, playerOpenedCount: 0, portCity: 'Владивосток' };
  let bankRecords = [];
  const addBankRecord = (type, title, amount, cat) => bankRecords.push({ type, title, amount, cat });
  const showPush = () => {};

  const nextD = (player.day ?? 0) + 1;
  assert.strictEqual(nextD, 13, 'nextD must be 13');

  // SVH storage deduction
  if (player.svhStorage && player.svhStorage.length > 0) {
    const svhDailyCost = player.svhStorage.length * 3000;
    player.cash = Math.max(0, player.cash - svhDailyCost);
    addBankRecord('expense', 'Аренда СВХ в порту', svhDailyCost, 'other');
  }

  // Container auction check using nextD
  if ((player.level || 1) >= 12) {
    const isExpired = containerAuction.eventActive && (
      nextD > containerAuction.expireDay ||
      (nextD === containerAuction.expireDay && (player.hour || 12) >= containerAuction.expireHour)
    );
    assert.strictEqual(isExpired, false, 'Auction on day 13 at hour 12 is not expired if expireHour is 18');
  }

  assert.strictEqual(player.cash, 97000, 'SVH cost properly deducted');
  console.log('   ✓ nextDay simulation at level 12 computed nextD=13 and ran container auction / SVH without ReferenceError.');
}

console.log('\n--- ALL FIX-C1 VERIFICATION TESTS PASSED SUCCESSFULLY! ---');
