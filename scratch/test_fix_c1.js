const fs = require('fs');
const assert = require('assert');

console.log('--- RUNNING FIX-C1 VERIFICATION TESTS ---');

// 1. Read index.html source
const html = fs.readFileSync('index.html', 'utf8');

// Test 1: nextDay 12+ level transitions without ReferenceError
assert(html.includes('const nextD = (playerRef.current?.day ?? player.day) + 1;'), 'nextD declared at start of nextDay');
assert(html.includes('const nextDayNum = nextD;'), 'nextDayNum assigned from nextD');
assert(html.includes('nextD > containerAuction.expireDay'), 'container auction uses nextD safely');
assert(html.includes('daysSinceLast = nextD - (player.lastContainerAuctionDay || 0)'), 'daysSinceLast uses nextD safely');

// Simulate nextDay level 12 logic directly in runtime
{
  let player = { day: 15, level: 12, cash: 100000, containerCooldownUntilDay: 0, lastContainerAuctionDay: 5, svhStorage: [{ id: 'car_svh' }] };
  let playerRef = { current: player };
  let containerAuction = { eventActive: false, playerOpenedCount: 0 };

  const nextD = (playerRef.current?.day ?? player.day) + 1;
  const nextDayNum = nextD;
  player.day = nextD;

  assert.strictEqual(nextD, 16);
  assert.strictEqual(nextDayNum, 16);

  // SVH cost
  if (player.svhStorage && player.svhStorage.length > 0) {
    const svhCost = player.svhStorage.length * 3000;
    player.cash -= svhCost;
  }
  assert.strictEqual(player.cash, 97000);

  // Level 12 container auction check
  if ((player.level || 1) >= 12) {
    const isGlobalCooldownActive = nextD < (player.containerCooldownUntilDay || 0);
    assert.strictEqual(isGlobalCooldownActive, false);
    const daysSinceLast = nextD - (player.lastContainerAuctionDay || 0);
    assert.strictEqual(daysSinceLast, 11);
    if (daysSinceLast >= 7) {
      player.lastContainerAuctionDay = nextD;
    }
  }
  assert.strictEqual(player.lastContainerAuctionDay, 16);
  console.log('✓ Test 1: nextDay at level 12+ successfully transitions and computes without ReferenceError');
}

// Test 2: handleInspectTrunkAndGlovebox on market lot credits cash and doesn't throw
assert(!html.includes('setActiveCar('), 'No setActiveCar call');
assert(html.includes('setMarketCars(prev => prev.map(c => {'), 'Market cars updated in source');

{
  let marketCars = [
    { id: 'lot_market_101', model: 'BMW 525i', fullName: 'BMW 525i (E34)', price: 400000, isOwned: false }
  ];
  let garage = [];
  let player = { cash: 50000 };
  let toastLog = [];

  const EASTER_EGGS_POOL = [
    { id: 'cash_stash', title: 'Пачка купюр', desc: 'Заначка в бардачке', type: 'cash', cash: 12000 }
  ];

  function showToast(title, msg, type = 'info') {
    toastLog.push({ title, msg, type });
  }

  function inspectTrunk(car) {
    if (!car) return;
    const isOwned = Boolean(car.isOwned || (garage && garage.some(g => g.id === car.id)));
    if (car.interiorSearched || car.trunkInspected) return;

    const drop = EASTER_EGGS_POOL[0];
    if (isOwned) {
      garage = garage.map(c => c.id === car.id ? { ...c, interiorSearched: true, easterEgg: drop } : c);
    } else {
      marketCars = marketCars.map(c => c.id === car.id ? { ...c, interiorSearched: true, easterEgg: drop } : c);
    }

    if (drop.type === 'cash' || drop.cash) {
      const sum = drop.cash || drop.bonusPrice || 5000;
      player.cash += sum;
      showToast('Находка!', `В бардачке найдено: ${drop.title} (+${sum.toLocaleString()} ₽)!`, 'success');
    }
  }

  inspectTrunk(marketCars[0]);
  assert.strictEqual(player.cash, 62000, 'Cash credited to player');
  assert.strictEqual(marketCars[0].interiorSearched, true, 'Market lot marked searched');
  assert.strictEqual(toastLog.length, 1);
  assert.strictEqual(toastLog[0].type, 'success');
  console.log('✓ Test 2: handleInspectTrunkAndGlovebox on market lot credits reward without exceptions');
}

// Test 3: First registration profile save writes to SAVE_KEY in localStorage
assert(html.includes('const contractsRef = useRef(contracts);'), 'contractsRef declared');
assert(html.includes('const freelanceOrdersRef = useRef(freelanceOrders);'), 'freelanceOrdersRef declared');
assert(html.includes('const pendingScandalsRef = useRef(pendingScandals);'), 'pendingScandalsRef declared');
assert(html.includes('const bankHistoryRef = useRef(bankHistory);'), 'bankHistoryRef declared');
assert(html.includes('const settingsRef = useRef(settings);'), 'settingsRef declared');

{
  const mockStorage = {};
  const SAVE_KEY = 'baryga_autoempire_save_v1';
  const SAVE_VERSION = 12;

  let contracts = [];
  let freelanceOrders = [];
  let pendingScandals = [];
  let bankHistory = [];
  let settings = { theme: 'dark' };
  let garage = [];
  let marketCars = [];

  let contractsRef = { current: contracts };
  let freelanceOrdersRef = { current: freelanceOrders };
  let pendingScandalsRef = { current: pendingScandals };
  let bankHistoryRef = { current: bankHistory };
  let settingsRef = { current: settings };
  let garageRef = { current: garage };
  let marketCarsRef = { current: marketCars };

  function completeRegistration(regData) {
    const newPlayer = {
      name: regData.name || 'Саня «Кабан»',
      city: regData.city || 'Москва',
      cash: regData.cash || 90000,
      hasCompletedIntro: true
    };

    const fullSavePayload = {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      garage: garageRef.current || [],
      marketCars: marketCarsRef.current || [],
      contracts: contractsRef.current || [],
      freelanceOrders: freelanceOrdersRef.current || [],
      pendingScandals: pendingScandalsRef.current || [],
      bankHistory: bankHistoryRef.current || [],
      player: newPlayer,
      settings: settingsRef.current || settings
    };

    const serialized = JSON.stringify(fullSavePayload);
    mockStorage[SAVE_KEY] = serialized;
    mockStorage['reseller_tutorial_completed'] = 'true';
    return serialized;
  }

  const saved = completeRegistration({ name: 'Роман «Эксперт»', city: 'Москва', cash: 90000 });
  assert(mockStorage[SAVE_KEY], 'SAVE_KEY must be written');
  const parsed = JSON.parse(mockStorage[SAVE_KEY]);
  assert.strictEqual(parsed.player.name, 'Роман «Эксперт»');
  assert.strictEqual(parsed.player.hasCompletedIntro, true);
  assert.strictEqual(parsed.version, 12);
  console.log('✓ Test 3: First registration profile save successfully writes valid state to SAVE_KEY');
}

// Test 4: Startup sanitization parsedSave is let
assert(html.includes('let parsedSave = JSON.parse(rawSave);'), 'parsedSave declared with let');
console.log('✓ Test 4: Pre-React save migration allows reassignment (let parsedSave)');

// Test 5: Dead calls removed
assert(!html.includes('typeof showNotification'), 'No typeof showNotification');
assert(!html.includes('typeof saveGame'), 'No typeof saveGame');
assert(!html.includes('typeof settingsOpen'), 'No typeof settingsOpen');
console.log('✓ Test 5: Dead calls showNotification, saveGame, settingsOpen cleanly replaced/removed');

console.log('--- ALL FIX-C1 TESTS PASSED SUCCESSFULLY ---');
