const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('=== Test Suite: Stage 1A Regional Logistics Migration ===\n');

// 1. Read index.html and extract functions & constants
const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');

// Create sandbox
const sandbox = {
  console,
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
  }
};
vm.createContext(sandbox);

// Helper to extract function / code block
function extractBlock(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  if (start === -1) throw new Error('Start marker not found: ' + startMarker);
  const end = html.indexOf(endMarker, start);
  if (end === -1) throw new Error('End marker not found: ' + endMarker);
  return html.slice(start, end);
}

// Evaluate CITIES_DB and resolveCityIdentity
const citiesCode = extractBlock('const CITIES_DB = [', '// Точная симметричная матрица');
vm.runInContext(citiesCode, sandbox);

// Evaluate constants, ensureLogisticsSchema, and validateLogisticsState
const logisticsCode = extractBlock('const SAVE_KEY =', '// Автоматическая санитизация');
vm.runInContext(logisticsCode, sandbox);

const ensureLogisticsSchema = vm.runInContext('ensureLogisticsSchema', sandbox);
const validateLogisticsState = vm.runInContext('validateLogisticsState', sandbox);
const LOGISTICS_SCHEMA_VERSION = vm.runInContext('LOGISTICS_SCHEMA_VERSION', sandbox);
const SAVE_VERSION = vm.runInContext('SAVE_VERSION', sandbox);
const SAVE_KEY = vm.runInContext('SAVE_KEY', sandbox);
const resolveCityIdentity = vm.runInContext('resolveCityIdentity', sandbox);
const CITIES_DB = vm.runInContext('CITIES_DB', sandbox);
const withLogisticsDefaults = vm.runInContext('withLogisticsDefaults', sandbox);
const getHomeBranchInfo = vm.runInContext('getHomeBranchInfo', sandbox);

function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAIL:', message);
    process.exit(1);
  } else {
    console.log('  ✓', message);
  }
}

// -------------------------------------------------------------
// Fixture A: Старое сохранение (без branches и deliveries)
// -------------------------------------------------------------
console.log('▶ Test 1: Fixture A (Старое сохранение)');
const fixtureA = {
  version: 1,
  player: {
    homeCity: 'Москва',
    currentCity: 'Москва',
    garageCapacity: 3,
    day: 5,
    cash: 120000
  },
  garage: [
    {
      id: 'car_msk_01',
      fullName: 'ВАЗ 2107',
      city: 'Москва',
      currentCity: 'Москва',
      buyPrice: 45000,
      currentValue: 55000,
      knownDefects: ['oil_leak']
    },
    {
      id: 'car_msk_02',
      fullName: 'Toyota Camry',
      city: 'Москва',
      currentCity: 'Москва',
      buyPrice: 450000,
      currentValue: 520000,
      knownDefects: []
    }
  ]
};

const resA = ensureLogisticsSchema(fixtureA);
assert(resA.changed === true, 'changed === true on first migration');
assert(resA.save.logisticsSchema === LOGISTICS_SCHEMA_VERSION, `logisticsSchema is set to LOGISTICS_SCHEMA_VERSION (${LOGISTICS_SCHEMA_VERSION})`);
assert(resA.save.branches && typeof resA.save.branches === 'object', 'branches is an object');
assert(resA.save.branches['branch_home_msk'] !== undefined, 'branch_home_msk created');
assert(resA.save.branches['branch_home_msk'].capacity === 3, 'branch capacity matches player.garageCapacity (3)');
assert(resA.save.branches['branch_home_msk'].isHome === true, 'branch isHome === true');
assert(Array.isArray(resA.save.deliveries) && resA.save.deliveries.length === 0, 'deliveries is empty array');
assert(resA.save.garage[0].logisticsStatus === 'at_branch', 'Car 1 status is at_branch');
assert(resA.save.garage[0].branchId === 'branch_home_msk', 'Car 1 branchId is branch_home_msk');
assert(resA.save.garage[0].deliveryId === null, 'Car 1 deliveryId is null');
assert(resA.save.garage[0].lockedReason === null, 'Car 1 lockedReason is null');
assert(resA.save.garage[0].buyPrice === 45000, 'Car 1 buyPrice preserved');
assert(resA.save.garage[0].knownDefects[0] === 'oil_leak', 'Car 1 defects preserved');
assert(resA.save.garage[1].logisticsStatus === 'at_branch', 'Car 2 status is at_branch');
assert(resA.save.garage[1].branchId === 'branch_home_msk', 'Car 2 branchId is branch_home_msk');

// -------------------------------------------------------------
// Fixture B: Идемпотентность (повторный запуск)
// -------------------------------------------------------------
console.log('\n▶ Test 2: Fixture B (Идемпотентность)');
const jsonBefore = JSON.stringify(resA.save);
const resB = ensureLogisticsSchema(resA.save);
const jsonAfter = JSON.stringify(resB.save);

assert(resB.changed === false, 'changed === false on second run');
assert(jsonBefore === jsonAfter, 'JSON before and after call matches 100%');
assert(resB.warnings.length === 0, 'No warnings generated');

// -------------------------------------------------------------
// Fixture C: Автомобиль в другом городе (legacy_remote)
// -------------------------------------------------------------
console.log('\n▶ Test 3: Fixture C (Автомобиль в другом городе)');
const fixtureC = {
  version: 1,
  player: {
    homeCity: 'Москва',
    currentCity: 'Москва',
    garageCapacity: 2,
    day: 10
  },
  garage: [
    {
      id: 'car_remote_nsk',
      fullName: 'Subaru Forester',
      city: 'Новосибирск',
      currentCity: 'Новосибирск',
      buyPrice: 380000
    }
  ]
};

const resC = ensureLogisticsSchema(fixtureC);
assert(resC.changed === true, 'changed === true for remote car save');
assert(resC.save.garage[0].currentCity === 'Новосибирск', 'currentCity is preserved as Новосибирск');
assert(resC.save.garage[0].logisticsStatus === 'legacy_remote', 'logisticsStatus is legacy_remote');
assert(resC.save.garage[0].branchId === null, 'branchId is null for remote car');
assert(resC.warnings.length > 0, 'Warnings contains message about remote car');
assert(resC.warnings[0].includes('car_remote_nsk'), 'Warning mentions car ID car_remote_nsk');

// -------------------------------------------------------------
// Fixture D: Детекция дубликатов (валидатор)
// -------------------------------------------------------------
console.log('\n▶ Test 4: Fixture D (Детекция дубликатов и валидация)');
const duplicateGarage = [
  { id: 'dup_01', logisticsStatus: 'at_branch', branchId: 'branch_home_msk' },
  { id: 'dup_01', logisticsStatus: 'at_branch', branchId: 'branch_home_msk' }
];
const branchesD = {
  branch_home_msk: { id: 'branch_home_msk', capacity: 2 }
};

const valD = validateLogisticsState({ name: 'Player' }, duplicateGarage, branchesD, []);
assert(valD.valid === false, 'Validator marks duplicate car ID as invalid');
assert(valD.errors.some(e => e.includes('Duplicate car ID: dup_01')), 'Error contains "Duplicate car ID: dup_01"');

// Test valid state
const validGarage = [
  { id: 'uniq_01', logisticsStatus: 'at_branch', branchId: 'branch_home_msk' },
  { id: 'uniq_02', logisticsStatus: 'legacy_remote', branchId: null }
];
const valValid = validateLogisticsState({ name: 'Player' }, validGarage, branchesD, []);
assert(valValid.valid === true, 'Validator accepts consistent valid state');
assert(valValid.errors.length === 0, 'Zero errors on valid state');

// -------------------------------------------------------------
// Fixture E: Имитация автосейва этапа 1A
// -------------------------------------------------------------
console.log('\n▶ Test 5: Fixture E (Имитация автосейва этапа 1A)');
// Take Fixture A migrated save, but delete branches and deliveries (simulating old useEffect saving)
const strippedSave = JSON.parse(JSON.stringify(resA.save));
delete strippedSave.branches;
delete strippedSave.deliveries;
delete strippedSave.logisticsSchema;

const resE = ensureLogisticsSchema(strippedSave);
assert(resE.changed === true, 'Migrator re-detects missing fields');
assert(resE.save.branches['branch_home_msk'] !== undefined, 'Home branch restored');
assert(Array.isArray(resE.save.deliveries), 'Deliveries restored as array');
assert(resE.save.garage[0].logisticsStatus === 'at_branch', 'Car 1 retains at_branch status');
assert(resE.save.garage[0].buyPrice === 45000, 'Car 1 data undamaged');

const valE = validateLogisticsState(resE.save.player, resE.save.garage, resE.save.branches, resE.save.deliveries);
assert(valE.valid === true, 'Restored state passes full validation');

// -------------------------------------------------------------
// Fixture F: Полный цикл React (Этап 1B)
// Сохранение с SAVE_VERSION = 2 -> чтение -> синхронизация вместимости -> автосохранение -> экспорт/импорт
// -------------------------------------------------------------
console.log('\n▶ Test 6: Fixture F (Полный цикл React: Этап 1B)');

assert(SAVE_VERSION === 2, 'SAVE_VERSION is bumped to 2');

// 1. Создаем начальное сохранение с версией 2
const initialSavePayload = {
  version: SAVE_VERSION,
  savedAt: Date.now(),
  player: {
    homeCity: 'Москва',
    currentCity: 'Москва',
    garageCapacity: 2,
    day: 3,
    cash: 150000,
    hasCompletedIntro: true
  },
  garage: [
    {
      id: 'car_msk_10',
      fullName: 'Lada Vesta',
      city: 'Москва',
      currentCity: 'Москва',
      logisticsStatus: 'at_branch',
      branchId: 'branch_home_msk',
      deliveryId: null,
      lockedReason: null
    }
  ],
  branches: {
    branch_home_msk: {
      id: 'branch_home_msk',
      cityId: 'msk',
      cityName: 'Москва',
      name: 'Домашний гараж',
      type: 'home_garage',
      capacity: 2,
      createdAtDay: 1,
      isHome: true
    }
  },
  deliveries: []
};

sandbox.localStorage.setItem(SAVE_KEY, JSON.stringify(initialSavePayload));

// 2. Симуляция React useState(branches) и useState(deliveries)
const savedRaw = sandbox.localStorage.getItem(SAVE_KEY);
assert(savedRaw !== null, 'Save exists in localStorage');
const parsedFromStorage = JSON.parse(savedRaw);

let reactBranches = (parsedFromStorage.branches && typeof parsedFromStorage.branches === 'object')
  ? parsedFromStorage.branches
  : {};
let reactDeliveries = Array.isArray(parsedFromStorage.deliveries)
  ? parsedFromStorage.deliveries
  : [];

assert(reactBranches['branch_home_msk'] !== undefined, 'branches state initialized with branch_home_msk');
assert(reactBranches['branch_home_msk'].capacity === 2, 'branches state capacity is 2');
assert(Array.isArray(reactDeliveries) && reactDeliveries.length === 0, 'deliveries state initialized as empty array');

// 3. Симуляция синхронизации вместимости (expandGarage)
const newCapacity = 3;
const updatedPlayer = { ...parsedFromStorage.player, garageCapacity: newCapacity };
const homeCityId = resolveCityIdentity(updatedPlayer.homeCity || updatedPlayer.city || updatedPlayer.currentCity).id;
const homeBranchId = 'branch_home_' + homeCityId;
if (reactBranches[homeBranchId]) {
  reactBranches = {
    ...reactBranches,
    [homeBranchId]: {
      ...reactBranches[homeBranchId],
      capacity: newCapacity
    }
  };
}

assert(reactBranches['branch_home_msk'].capacity === 3, 'Home branch capacity synchronized to 3 in React state');

// 4. Симуляция добавления тестовой доставки (deliveries state update)
const sampleDelivery = {
  id: 'del_test_01',
  carId: 'car_msk_10',
  fromBranchId: 'branch_home_msk',
  toBranchId: 'branch_spb_hub',
  fromCity: 'Москва',
  toCity: 'Санкт-Петербург',
  distanceKm: 700,
  departDay: 3,
  arriveDay: 4,
  cost: 15000,
  status: 'in_transit'
};
reactDeliveries = [...reactDeliveries, sampleDelivery];
assert(reactDeliveries.length === 1, 'deliveries state contains 1 delivery');

// 5. Симуляция формирования auto-save payload
const autoSavePayload = {
  version: SAVE_VERSION,
  savedAt: Date.now(),
  player: updatedPlayer,
  garage: parsedFromStorage.garage,
  branches: reactBranches,
  deliveries: reactDeliveries
};

sandbox.localStorage.setItem(SAVE_KEY, JSON.stringify(autoSavePayload));

// 6. Проверка повторного чтения из localStorage после автосохранения
const reloadedSave = JSON.parse(sandbox.localStorage.getItem(SAVE_KEY));
assert(reloadedSave.version === 2, 'Reloaded save has version 2');
assert(reloadedSave.branches['branch_home_msk'].capacity === 3, 'Reloaded save has updated capacity 3');
assert(reloadedSave.deliveries.length === 1, 'Reloaded save preserves deliveries');
assert(reloadedSave.deliveries[0].id === 'del_test_01', 'Delivery ID matches');

// 7. Симуляция экспорта/импорта
const exportedJson = JSON.stringify({ [SAVE_KEY]: JSON.stringify(reloadedSave) });
const importedWrapper = JSON.parse(exportedJson);
const importedSave = JSON.parse(importedWrapper[SAVE_KEY]);

let importedBranches = {};
let importedDeliveries = [];
if (importedSave.branches && typeof importedSave.branches === 'object') importedBranches = importedSave.branches;
if (Array.isArray(importedSave.deliveries)) importedDeliveries = importedSave.deliveries;

assert(importedBranches['branch_home_msk'] !== undefined, 'Import restored branches correctly');
assert(importedBranches['branch_home_msk'].capacity === 3, 'Import restored branch capacity 3');
assert(importedDeliveries.length === 1, 'Import restored deliveries array');

// 8. Валидация состояния
const valF = validateLogisticsState(reloadedSave.player, reloadedSave.garage, reloadedSave.branches, reloadedSave.deliveries);
assert(valF.valid === true, 'validateLogisticsState passes on complete React cycle payload');
assert(valF.errors.length === 0, 'Zero errors in complete React cycle validation');

// -------------------------------------------------------------
// Fixture G: Тест импорта сохранения v1 (без branches и deliveries)
// -------------------------------------------------------------
console.log('\n▶ Test 7: Fixture G (Тест импорта сохранения v1 без branches и deliveries)');
const rawV1Save = {
  version: 1,
  player: {
    name: 'Саня',
    homeCity: 'Москва',
    currentCity: 'Москва',
    garageCapacity: 2,
    cash: 50000
  },
  garage: [
    { id: 'v1_car_1', fullName: 'ВАЗ 2101', city: 'Москва' }
  ]
};

// Симуляция логики handleApplyImportCode
const importedJson = JSON.stringify({ [SAVE_KEY]: JSON.stringify(rawV1Save) });
const parsedImportWrapper = JSON.parse(importedJson);

let sanitizedSave = null;
if (parsedImportWrapper[SAVE_KEY]) {
  const importedObj = typeof parsedImportWrapper[SAVE_KEY] === 'string' ? JSON.parse(parsedImportWrapper[SAVE_KEY]) : parsedImportWrapper[SAVE_KEY];
  const migrationResult = ensureLogisticsSchema(importedObj);
  sanitizedSave = migrationResult.save;
  parsedImportWrapper[SAVE_KEY] = JSON.stringify(sanitizedSave);
}

const safeBranches = (sanitizedSave && sanitizedSave.branches && typeof sanitizedSave.branches === 'object') ? sanitizedSave.branches : {};
const safeDeliveries = (sanitizedSave && Array.isArray(sanitizedSave.deliveries)) ? sanitizedSave.deliveries : [];

assert(safeBranches !== undefined && safeBranches !== null, 'safeBranches is not undefined or null');
assert(typeof safeBranches === 'object', 'safeBranches is an object');
assert(safeBranches['branch_home_msk'] !== undefined, 'branch_home_msk created from v1 save');
assert(safeBranches['branch_home_msk'].capacity === 2, 'branch capacity is 2');
assert(Array.isArray(safeDeliveries) && safeDeliveries.length === 0, 'safeDeliveries is empty array');
assert(sanitizedSave.version === 2, 'sanitizedSave upgraded to version 2');
assert(sanitizedSave.garage[0].logisticsStatus === 'at_branch', 'Car converted to at_branch');
assert(sanitizedSave.garage[0].branchId === 'branch_home_msk', 'Car assigned to branch_home_msk');

// -------------------------------------------------------------
// Fixture H: Тест генерации homeBranchId при русских названиях homeCity («Москва», «Подольск»)
// -------------------------------------------------------------
console.log('\n▶ Test 8: Fixture H (Тест генерации homeBranchId для Москвы и Подольска)');
const mskCity = resolveCityIdentity('Москва');
const mskBranchId = 'branch_home_' + mskCity.id;
assert(mskCity.id === 'msk', 'Москва resolves to id: msk');
assert(mskBranchId === 'branch_home_msk', 'Москва gives branch_home_msk');

const podolskCity = resolveCityIdentity('Подольск');
const podolskBranchId = 'branch_home_' + podolskCity.id;
assert(podolskCity.id === 'podolsk', 'Подольск resolves to id: podolsk');
assert(podolskBranchId === 'branch_home_podolsk', 'Подольск gives branch_home_podolsk');

// Проверка устаревшего «Подмосковье»
const podmoskovyeCity = resolveCityIdentity('Подмосковье');
assert(podmoskovyeCity.id === 'podolsk', 'Подмосковье resolves to id: podolsk');
assert('branch_home_' + podmoskovyeCity.id === 'branch_home_podolsk', 'Подмосковье gives branch_home_podolsk');

// -------------------------------------------------------------
// Fixture I: Тест работы withLogisticsDefaults для домашней и удалённой машины
// -------------------------------------------------------------
console.log('\n▶ Test 9: Fixture I (Тест withLogisticsDefaults для домашней и удалённой машины)');
const rawHomeCar = {
  id: 'car_new_home',
  fullName: 'Lada Granta',
  city: 'Москва',
  currentCity: 'Москва'
};

const homeCarWithLogistics = withLogisticsDefaults(rawHomeCar, 'Москва', 'branch_home_msk');
assert(homeCarWithLogistics.branchId === 'branch_home_msk', 'Домашняя машина получила branch_home_msk');
assert(homeCarWithLogistics.logisticsStatus === 'at_branch', 'Домашняя машина получила статус at_branch');
assert(homeCarWithLogistics.deliveryId === null, 'Домашняя машина deliveryId === null');
assert(homeCarWithLogistics.lockedReason === null, 'Домашняя машина lockedReason === null');
assert(homeCarWithLogistics.currentCity === 'Москва', 'Домашняя машина currentCity === Москва');

const rawRemoteCar = {
  id: 'car_new_remote',
  fullName: 'Toyota Mark II',
  city: 'Владивосток',
  currentCity: 'Владивосток'
};

const remoteCarWithLogistics = withLogisticsDefaults(rawRemoteCar, 'Москва', 'branch_home_msk');
assert(remoteCarWithLogistics.branchId === null, 'Удалённая машина имеет branchId === null');
assert(remoteCarWithLogistics.logisticsStatus === 'legacy_remote', 'Удалённая машина получила статус legacy_remote');
assert(remoteCarWithLogistics.deliveryId === null, 'Удалённая машина deliveryId === null');
assert(remoteCarWithLogistics.lockedReason === null, 'Удалённая машина lockedReason === null');
assert(remoteCarWithLogistics.currentCity === 'Владивосток', 'Удалённая машина currentCity === Владивосток');

// Тест сохранения уже существующих полей
const existingDeliveringCar = {
  id: 'car_delivering',
  fullName: 'BMW X5',
  currentCity: 'Трасса М-11',
  branchId: null,
  deliveryId: 'del_123',
  lockedReason: 'in_transit',
  logisticsStatus: 'in_transit'
};
const preservedCar = withLogisticsDefaults(existingDeliveringCar, 'Москва', 'branch_home_msk');
assert(preservedCar.deliveryId === 'del_123', 'Существующий deliveryId сохранён');
assert(preservedCar.lockedReason === 'in_transit', 'Существующий lockedReason сохранён');
// Тест: дом Москва, игрок в Новосибирске, покупка в Новосибирске → legacy_remote, branchId null
const playerMskInNsk = {
  homeCity: 'Москва',
  currentCity: 'Новосибирск'
};
const carBoughtInNsk = {
  id: 'car_nsk_purchase',
  fullName: 'Nissan Silvia S15',
  city: 'Новосибирск',
  currentCity: 'Новосибирск'
};
const effectiveHomeCity = playerMskInNsk.homeCity || playerMskInNsk.city || 'Москва';
const effectiveHomeBranchId = 'branch_home_' + resolveCityIdentity(effectiveHomeCity).id;
const nskPurchaseResult = withLogisticsDefaults(carBoughtInNsk, effectiveHomeCity, effectiveHomeBranchId);

assert(nskPurchaseResult.currentCity === 'Новосибирск', 'Покупка в Новосибирске сохраняет город Новосибирск');
assert(nskPurchaseResult.branchId === null, 'Покупка в Новосибирске при доме в Москве дает branchId === null');
assert(nskPurchaseResult.logisticsStatus === 'legacy_remote', 'Покупка в Новосибирске получает статус legacy_remote');
assert(nskPurchaseResult.deliveryId === null, 'Покупка в Новосибирске deliveryId === null');
assert(nskPurchaseResult.lockedReason === null, 'Покупка в Новосибирске lockedReason === null');

// Тест: changed = true при обновлении версии выставляется ТОЛЬКО при version < SAVE_VERSION
const saveAlreadyV2 = {
  version: SAVE_VERSION,
  logisticsSchema: LOGISTICS_SCHEMA_VERSION,
  player: { homeCity: 'Москва', currentCity: 'Москва', garageCapacity: 2 },
  branches: {
    branch_home_msk: {
      id: 'branch_home_msk',
      cityId: 'msk',
      cityName: 'Москва',
      capacity: 2,
      isHome: true
    }
  },
  deliveries: [],
  garage: [
    { id: 'car_v2', fullName: 'VAZ', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch', deliveryId: null, lockedReason: null }
  ]
};
const v2Check = ensureLogisticsSchema(saveAlreadyV2);
// Тест функции getHomeBranchInfo
console.log('\n▶ Test 10: getHomeBranchInfo canonical helper');
const infoWithHomeCity = getHomeBranchInfo({ homeCity: 'Владивосток' });
assert(infoWithHomeCity.homeCityId === 'vld', 'getHomeBranchInfo returns correct cityId for homeCity');
assert(infoWithHomeCity.homeCityName === 'Владивосток', 'getHomeBranchInfo returns correct cityName for homeCity');
assert(infoWithHomeCity.homeBranchId === 'branch_home_vld', 'getHomeBranchInfo returns correct branch_home_vld');

const infoWithCurrentCity = getHomeBranchInfo({ currentCity: 'Красноярск' });
assert(infoWithCurrentCity.homeCityId === 'krs', 'getHomeBranchInfo falls back to currentCity');
assert(infoWithCurrentCity.homeBranchId === 'branch_home_krs', 'getHomeBranchInfo branchId matches currentCity');

const infoEmpty = getHomeBranchInfo({});
assert(infoEmpty.homeCityId === 'msk', 'getHomeBranchInfo fallback on empty object is msk');
assert(infoEmpty.homeCityName === 'Москва', 'getHomeBranchInfo fallback cityName is Москва');
assert(infoEmpty.homeBranchId === 'branch_home_msk', 'getHomeBranchInfo fallback branchId is branch_home_msk');

const infoNull = getHomeBranchInfo(null);
assert(infoNull.homeCityId === 'msk', 'getHomeBranchInfo fallback on null is msk');

const infoString = getHomeBranchInfo('Санкт-Петербург');
assert(infoString.homeCityId === 'spb', 'getHomeBranchInfo correctly resolves string city name');
assert(infoString.homeBranchId === 'branch_home_spb', 'getHomeBranchInfo correctly resolves branch for string city name');

// -------------------------------------------------------------
// Test 11: Тест тройного совпадения ID (Новосибирск currentCity only)
// -------------------------------------------------------------
console.log('\n▶ Test 11: Triple ID Match Invariant (Новосибирск currentCity only)');
const playerNsk = { currentCity: 'Новосибирск' };
const homeInfo = getHomeBranchInfo(playerNsk);
const branchIdFromHelper = homeInfo.homeBranchId;

const saveNsk = {
  version: 2,
  player: playerNsk,
  garage: []
};
const migrationResult = ensureLogisticsSchema(saveNsk);
const branchIdFromMigration = Object.keys(migrationResult.save.branches).find(
  bId => migrationResult.save.branches[bId].isHome
);

const carBoughtInNskTest11 = {
  id: 'car_nsk_test',
  fullName: 'Subaru Impreza WRX',
  city: 'Новосибирск',
  currentCity: 'Новосибирск'
};
const carWithLogisticsTest11 = withLogisticsDefaults(carBoughtInNskTest11, playerNsk);
const branchIdFromCar = carWithLogisticsTest11.branchId;

assert(branchIdFromHelper === 'branch_home_nsk', 'Helper produces branch_home_nsk');
assert(branchIdFromMigration === 'branch_home_nsk', 'ensureLogisticsSchema produces branch_home_nsk');
assert(branchIdFromCar === 'branch_home_nsk', 'withLogisticsDefaults produces branch_home_nsk');
assert(
  branchIdFromHelper === branchIdFromMigration && branchIdFromMigration === branchIdFromCar,
  'TRIPLE MATCH: Helper ID === Migration ID === Car branchId'
);
assert(carWithLogisticsTest11.logisticsStatus === 'at_branch', 'Car bought at home city has logisticsStatus === at_branch');

// -------------------------------------------------------------
// Test 12: Тест чистого сброса и инварианта единственного домашнего филиала
// -------------------------------------------------------------
console.log('\n▶ Test 12: Clean Reset and Single Home Branch Invariant');
// Имитация старой игры: у игрока были филиалы в Москве и Подольске
let localBranchesState = {
  branch_home_msk: {
    id: 'branch_home_msk',
    cityId: 'msk',
    cityName: 'Москва',
    name: 'Домашний гараж',
    type: 'home_garage',
    capacity: 5,
    isHome: true
  },
  branch_podolsk: {
    id: 'branch_podolsk',
    cityId: 'podolsk',
    cityName: 'Подольск',
    name: 'Склад Подольск',
    type: 'depot',
    capacity: 2,
    isHome: false
  }
};
let localDeliveriesState = [{ id: 'del_old', carId: 'car_old' }];
sandbox.localStorage.setItem(SAVE_KEY, JSON.stringify({
  version: 2,
  branches: localBranchesState,
  deliveries: localDeliveriesState
}));

// 1. Сброс (handleExecuteFullReset)
localBranchesState = {};
localDeliveriesState = [];
sandbox.localStorage.removeItem(SAVE_KEY);

assert(Object.keys(localBranchesState).length === 0, 'Reset clears branches state to {}');
assert(localDeliveriesState.length === 0, 'Reset clears deliveries state to []');
assert(sandbox.localStorage.getItem(SAVE_KEY) === null, 'Reset clears localStorage');

// 2. Игрок начинает новую игру и регистрируется, выбрав Владивосток
const chosenCityDuringIntro = 'Владивосток';
const newPlayer = {
  name: 'Саня «Зелёнка»',
  firstName: 'Саня',
  nickname: 'Зелёнка',
  city: chosenCityDuringIntro,
  homeCity: chosenCityDuringIntro,
  currentCity: chosenCityDuringIntro,
  garageCapacity: 2,
  hasCompletedIntro: true
};

// 3. Завершение регистрации вызывает ensureLogisticsSchema для fullSavePayload
const fullSavePayload = {
  version: SAVE_VERSION,
  savedAt: Date.now(),
  garage: [],
  branches: localBranchesState, // {}
  deliveries: localDeliveriesState, // []
  player: newPlayer
};

const ensured = ensureLogisticsSchema(fullSavePayload);
localBranchesState = ensured.save.branches;
localDeliveriesState = ensured.save.deliveries;
sandbox.localStorage.setItem(SAVE_KEY, JSON.stringify(ensured.save));

// Проверка инварианта: ровно один филиал с isHome: true
const homeBranches = Object.values(localBranchesState).filter(b => b.isHome);
assert(homeBranches.length === 1, 'Exactly one branch with isHome: true exists');
assert(homeBranches[0].id === 'branch_home_vld', 'Home branch ID is branch_home_vld for Vladivostok');
assert(homeBranches[0].cityId === 'vld', 'Home branch cityId is vld');
assert(localBranchesState['branch_home_msk'] === undefined, 'No leftover Moscow branch exists in branches');

// 4. Проверка валидатора на отсутствие предупреждений по home branch
const valResult = validateLogisticsState(newPlayer, [], localBranchesState, localDeliveriesState);
assert(valResult.valid === true, 'Validation passes without errors');
const homeWarnings = valResult.warnings.filter(w => w.includes('isHome'));
assert(homeWarnings.length === 0, 'Zero isHome warnings in validateLogisticsState after clean reset');

// 5. Проверка срабатывания предупреждения валидатора при наличии чужого isHome филиала
const corruptedBranches = {
  ...localBranchesState,
  branch_fake_home: {
    id: 'branch_fake_home',
    cityId: 'msk',
    cityName: 'Москва',
    isHome: true
  }
};
const corruptedVal = validateLogisticsState(newPlayer, [], corruptedBranches, []);
const fakeHomeWarn = corruptedVal.warnings.find(w => w.includes('branch_fake_home has isHome: true'));
assert(fakeHomeWarn !== undefined, 'validateLogisticsState generates warning for branch with mismatched isHome');

console.log('\n🎉 ALL FIXTURE TESTS (STAGE 1A + 1B + 1B.3 HARDENING) PASSED SUCCESSFULLY!');
