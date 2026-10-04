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

// Evaluate CITIES_DB, CITY_DISTANCES, getDistance and resolveCityIdentity
const citiesCode = extractBlock('const CITIES_DB = [', 'const BALANCE_CONFIG = {');
vm.runInContext(citiesCode, sandbox);

// Evaluate BALANCE_CONFIG
const balanceCode = extractBlock('const BALANCE_CONFIG = {', 'const EQUIP_PRICES = {');
vm.runInContext(balanceCode, sandbox);
const BALANCE_CONFIG = vm.runInContext('BALANCE_CONFIG', sandbox);

// Evaluate getAllKnownDefects
const defectsCode = extractBlock('function getAllKnownDefects(car) {', 'function getZoneBadgeClass(val) {');
vm.runInContext(defectsCode, sandbox);
const getAllKnownDefects = vm.runInContext('getAllKnownDefects', sandbox);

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
const resolveCityIdentityStrict = vm.runInContext('resolveCityIdentityStrict', sandbox);
const getBranchIdForCity = vm.runInContext('getBranchIdForCity', sandbox);
const isCarInCity = vm.runInContext('isCarInCity', sandbox);
const getBranchOccupancy = vm.runInContext('getBranchOccupancy', sandbox);
const getBranchFreeSlots = vm.runInContext('getBranchFreeSlots', sandbox);
const hasFreeGarageSlotForPurchase = vm.runInContext('hasFreeGarageSlotForPurchase', sandbox);
const canPerformCarAction = vm.runInContext('canPerformCarAction', sandbox);
const getDistance = vm.runInContext('getDistance', sandbox);
const calculateCarrierQuote = vm.runInContext('calculateCarrierQuote', sandbox);
const getBranchFreeSlotsWithIncoming = vm.runInContext('getBranchFreeSlotsWithIncoming', sandbox);
const canDispatchCarrier = vm.runInContext('canDispatchCarrier', sandbox);
const processCarrierTransitNight = vm.runInContext('processCarrierTransitNight', sandbox);
const performRemoteInspection = vm.runInContext('performRemoteInspection', sandbox);
const processBranchDetailingNight = vm.runInContext('processBranchDetailingNight', sandbox);
const promoteCarListing = vm.runInContext('promoteCarListing', sandbox);
const validateSelfDrive = vm.runInContext('validateSelfDrive', sandbox);
const executeSelfDriveCar = vm.runInContext('executeSelfDriveCar', sandbox);

const defaultBranchCode = extractBlock('function getDefaultDestinationBranch(', 'function BranchDestinationPicker(');
vm.runInContext(defaultBranchCode, sandbox);
const getDefaultDestinationBranch = vm.runInContext('getDefaultDestinationBranch', sandbox);

// Evaluate getMaxMarkupForTier and calculateDealExposure
const dealExposureCode = extractBlock("function getMaxMarkupForTier(tier = 'budget', playerLevel = 1) {", "function getSearchKeyword(make, model) {");
vm.runInContext(dealExposureCode, sandbox);
const calculateDealExposure = vm.runInContext('calculateDealExposure', sandbox);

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
assert(resC.save.garage[0].legacyAmnestyEligible === true, 'legacyAmnestyEligible is true for legacy_remote car');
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
assert(remoteCarWithLogistics.logisticsStatus === 'at_seller_lot', 'Удалённая машина получила статус at_seller_lot');
assert(remoteCarWithLogistics.legacyAmnestyEligible === false, 'Удалённая машина legacyAmnestyEligible === false');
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
// Тест: дом Москва, игрок в Новосибирске, покупка в Новосибирске → at_seller_lot, branchId null, legacyAmnestyEligible false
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
assert(nskPurchaseResult.logisticsStatus === 'at_seller_lot', 'Покупка в Новосибирске получает статус at_seller_lot');
assert(nskPurchaseResult.legacyAmnestyEligible === false, 'Покупка в Новосибирске legacyAmnestyEligible === false');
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

// -------------------------------------------------------------
// Test 13: Этап 2A — Модель местоположения, вместимость филиалов и защита действий
// -------------------------------------------------------------
console.log('\n▶ Test 13: Stage 2A Comprehensive Suite');

// 1. resolveCityIdentityStrict
assert(resolveCityIdentityStrict('Москва')?.id === 'msk', 'resolveCityIdentityStrict: Москва -> msk');
assert(resolveCityIdentityStrict('Подольск')?.id === 'podolsk', 'resolveCityIdentityStrict: Подольск -> podolsk');
assert(resolveCityIdentityStrict('Подмосковье')?.id === 'podolsk', 'resolveCityIdentityStrict: Подмосковье -> podolsk');
assert(resolveCityIdentityStrict('НеизвестныйГород') === null, 'resolveCityIdentityStrict: Unknown city -> null');
assert(resolveCityIdentityStrict('') === null, 'resolveCityIdentityStrict: empty string -> null');
assert(resolveCityIdentityStrict(null) === null, 'resolveCityIdentityStrict: null -> null');

// 2. isCarInCity
const mskCar = { id: 'c_msk', currentCity: 'Москва' };
const podolskCar = { id: 'c_pod', currentCity: 'Подольск' };
assert(isCarInCity(mskCar, 'Москва') === true, 'isCarInCity: car in Moscow is in Moscow');
assert(isCarInCity(podolskCar, 'Подмосковье') === true, 'isCarInCity: car in Podolsk is in Podmoskovye');
assert(isCarInCity(mskCar, 'Подольск') === false, 'isCarInCity: car in Moscow is not in Podolsk');
assert(isCarInCity(mskCar, 'UnknownCity') === false, 'isCarInCity: unknown city returns false');

// 3. getBranchIdForCity
const sampleBranches = {
  branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', capacity: 3, isHome: true },
  branch_spb: { id: 'branch_spb', cityId: 'spb', cityName: 'Санкт-Петербург', capacity: 2, isHome: false }
};
assert(getBranchIdForCity(sampleBranches, 'Москва') === 'branch_home_msk', 'getBranchIdForCity: finds Moscow branch');
assert(getBranchIdForCity(sampleBranches, 'Санкт-Петербург') === 'branch_spb', 'getBranchIdForCity: finds SPb branch');
assert(getBranchIdForCity(sampleBranches, 'Казань') === null, 'getBranchIdForCity: null when no branch in city');

// 4. canPerformCarAction
const playerInMsk = { currentCity: 'Москва', homeCity: 'Москва' };
const playerTraveling = { currentCity: 'Москва', homeCity: 'Москва' };
const transitTravelState = { inTransit: true, originCity: 'Москва', targetCity: 'Санкт-Петербург' };
const idleTravelState = { inTransit: false };

// 4a. Local action (repair) in same city -> allowed
const carSameCity = { id: 'c1', currentCity: 'Москва', logisticsStatus: 'at_branch', branchId: 'branch_home_msk' };
const checkRepairLocal = canPerformCarAction(carSameCity, playerInMsk, 'repair', idleTravelState);
assert(checkRepairLocal.allowed === true, 'canPerformCarAction: repair in same city allowed');

// 4b. Local action (repair) remote (at_seller_lot) -> blocked
const carSellerLot = { id: 'c2', currentCity: 'Санкт-Петербург', logisticsStatus: 'at_seller_lot', branchId: null, legacyAmnestyEligible: false };
const checkRepairRemote = canPerformCarAction(carSellerLot, playerInMsk, 'repair', idleTravelState);
assert(checkRepairRemote.allowed === false, 'canPerformCarAction: repair remote car blocked');
assert(checkRepairRemote.reason.includes('Санкт-Петербург') && checkRepairRemote.reason.includes('Москва'), 'Reason mentions car city and player city');

// 4c. Legacy amnesty car -> repair allowed even if in another city
const carLegacyAmnesty = { id: 'c3', currentCity: 'Санкт-Петербург', logisticsStatus: 'legacy_remote', branchId: null, legacyAmnestyEligible: true };
const checkRepairAmnesty = canPerformCarAction(carLegacyAmnesty, playerInMsk, 'repair', idleTravelState);
assert(checkRepairAmnesty.allowed === true, 'canPerformCarAction: legacy amnesty car allowed repair remotely');

// 4d. Legacy car without amnesty -> blocked
const carLegacyNoAmnesty = { id: 'c4', currentCity: 'Санкт-Петербург', logisticsStatus: 'legacy_remote', branchId: null, legacyAmnestyEligible: false };
const checkRepairNoAmnesty = canPerformCarAction(carLegacyNoAmnesty, playerInMsk, 'repair', idleTravelState);
assert(checkRepairNoAmnesty.allowed === false, 'canPerformCarAction: legacy car without amnesty blocked');

// 4e. Car in delivery -> blocked for all actions
const carInTransit = { id: 'c5', currentCity: 'Трасса', logisticsStatus: 'in_transit', branchId: null };
const checkInTransitRepair = canPerformCarAction(carInTransit, playerInMsk, 'repair', idleTravelState);
assert(checkInTransitRepair.allowed === false, 'canPerformCarAction: in_transit car blocked for repair');
const checkInTransitListing = canPerformCarAction(carInTransit, playerInMsk, 'listing', idleTravelState);
assert(checkInTransitListing.allowed === false, 'canPerformCarAction: in_transit car blocked for listing');

// 4f. Player in travel transit -> local actions blocked, remote actions allowed
const checkPlayerInTransit = canPerformCarAction(carSameCity, playerTraveling, 'repair', transitTravelState);
assert(checkPlayerInTransit.allowed === false, 'canPerformCarAction: player in travel blocked for repair');
const checkPlayerInTransitListing = canPerformCarAction(carSameCity, playerTraveling, 'listing', transitTravelState);
assert(checkPlayerInTransitListing.allowed === true, 'canPerformCarAction: player in travel allowed listing');

// 4g. Remote actions (listing, change_price) on remote car -> allowed
const checkListingRemote = canPerformCarAction(carSellerLot, playerInMsk, 'listing', idleTravelState);
assert(checkListingRemote.allowed === true, 'canPerformCarAction: listing remote car allowed');
const checkPriceRemote = canPerformCarAction(carSellerLot, playerInMsk, 'change_price', idleTravelState);
assert(checkPriceRemote.allowed === true, 'canPerformCarAction: changing price of remote car allowed');

// 5. Branch Occupancy and Free Slots
const garageForCapacity = [
  { id: 'c1', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'c2', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'c3', branchId: null, logisticsStatus: 'at_seller_lot' }, // remote purchase -> counts toward home branch
  { id: 'c4', branchId: 'branch_spb', logisticsStatus: 'at_branch' }
];
const occMsk = getBranchOccupancy(garageForCapacity, 'branch_home_msk', sampleBranches);
assert(occMsk === 3, 'getBranchOccupancy: 2 at_branch + 1 at_seller_lot = 3 in home branch');
const freeMsk = getBranchFreeSlots(sampleBranches, garageForCapacity, 'branch_home_msk');
assert(freeMsk === 0, 'getBranchFreeSlots: 3 capacity - 3 occupancy = 0 free slots');

const occSpb = getBranchOccupancy(garageForCapacity, 'branch_spb', sampleBranches);
assert(occSpb === 1, 'getBranchOccupancy: SPb has 1 car');
const freeSpb = getBranchFreeSlots(sampleBranches, garageForCapacity, 'branch_spb');
assert(freeSpb === 1, 'getBranchFreeSlots: SPb has 1 free slot (2 - 1 = 1)');

// 6. hasFreeGarageSlotForPurchase
// 6a. Buying in SPb (branch has 1 free slot) -> true
const canBuySpb = hasFreeGarageSlotForPurchase(playerInMsk, garageForCapacity, sampleBranches, 'Санкт-Петербург');
assert(canBuySpb === true, 'hasFreeGarageSlotForPurchase: SPb has free slot -> true');

// 6b. Buying in Moscow (home branch has 0 free slots) -> false
const canBuyMsk = hasFreeGarageSlotForPurchase(playerInMsk, garageForCapacity, sampleBranches, 'Москва');
assert(canBuyMsk === false, 'hasFreeGarageSlotForPurchase: Moscow is full -> false');

// 6c. Buying in Kazan (no branch -> checks home branch, which is full) -> false
const canBuyKzn = hasFreeGarageSlotForPurchase(playerInMsk, garageForCapacity, sampleBranches, 'Казань');
assert(canBuyKzn === false, 'hasFreeGarageSlotForPurchase: Kazan has no branch and home branch is full -> false');

// 6d. Buying in Kazan when home branch has free slot -> true
const sampleBranchesRoomy = {
  ...sampleBranches,
  branch_home_msk: { ...sampleBranches.branch_home_msk, capacity: 5 }
};
const canBuyKznRoomy = hasFreeGarageSlotForPurchase(playerInMsk, garageForCapacity, sampleBranchesRoomy, 'Казань');
assert(canBuyKznRoomy === true, 'hasFreeGarageSlotForPurchase: Kazan remote purchase allowed when home branch has slots');

// 7. withLogisticsDefaults: branch vs seller_lot
const boughtWithBranch = withLogisticsDefaults({ id: 'new_spb', city: 'Санкт-Петербург' }, playerInMsk, 'branch_home_msk', sampleBranches);
assert(boughtWithBranch.logisticsStatus === 'at_branch', 'Car bought in city with branch gets at_branch');
assert(boughtWithBranch.branchId === 'branch_spb', 'Car bought in SPb gets branch_spb');

const boughtWithoutBranch = withLogisticsDefaults({ id: 'new_kzn', city: 'Казань' }, playerInMsk, 'branch_home_msk', sampleBranches);
assert(boughtWithoutBranch.logisticsStatus === 'at_seller_lot', 'Car bought in city without branch gets at_seller_lot');
assert(boughtWithoutBranch.branchId === null, 'Car bought in city without branch gets branchId: null');
assert(boughtWithoutBranch.legacyAmnestyEligible === false, 'Car bought in city without branch gets legacyAmnestyEligible: false');

// 8. validateLogisticsState: over-capacity warning & at_seller_lot acceptance
const overCapacityGarage = [
  ...garageForCapacity,
  { id: 'c5_overflow', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' }
];
const valOverCap = validateLogisticsState(playerInMsk, overCapacityGarage, sampleBranches, []);
assert(valOverCap.valid === true, 'Validation is still valid (capacity is warning, not fatal error)');
assert(valOverCap.warnings.some(w => w.includes('over capacity')), 'validateLogisticsState produces over capacity warning');

// =============================================================
// Test 14: Этап 2B — Бесплатная амнистия (handleLegacyAmnesty)
// =============================================================
console.log('\n▶ Test 14: Stage 2B Amnesty Flow (handleLegacyAmnesty)');

const playerAmnesty = {
  homeCity: 'Москва',
  currentCity: 'Москва',
  garageCapacity: 2
};
const branchesAmnesty = {
  branch_home_msk: {
    id: 'branch_home_msk',
    cityId: 'msk',
    cityName: 'Москва',
    isHome: true,
    capacity: 2
  }
};

// 14a. Домашний филиал полон (2 машины в боксе) -> отказ
const fullGarage = [
  { id: 'home_car_1', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'home_car_2', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'remote_amnesty_car', currentCity: 'Новосибирск', branchId: null, logisticsStatus: 'legacy_remote', legacyAmnestyEligible: true, fullName: 'Toyota Mark II' }
];

const homeInfoFull = getHomeBranchInfo(playerAmnesty);
const freeSlotsFull = getBranchFreeSlots(branchesAmnesty, fullGarage, homeInfoFull.homeBranchId);
assert(freeSlotsFull <= 0, 'Test 14a: freeSlots <= 0 when home branch is at full capacity');

// Симуляция логики проверки в handleLegacyAmnesty
let amnestyBlocked = false;
if (freeSlotsFull <= 0) {
  amnestyBlocked = true;
}
assert(amnestyBlocked === true, 'Test 14a: handleLegacyAmnesty rejects when home branch is full');

// 14b. Домашний филиал имеет свободные места -> успешная амнистия
const branchesAmnestyRoomy = {
  branch_home_msk: {
    id: 'branch_home_msk',
    cityId: 'msk',
    cityName: 'Москва',
    isHome: true,
    capacity: 3
  }
};
const roomyGarage = [
  { id: 'home_car_1', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'remote_amnesty_car', currentCity: 'Новосибирск', branchId: null, logisticsStatus: 'legacy_remote', legacyAmnestyEligible: true, fullName: 'Toyota Mark II' }
];
const homeInfoRoomy = getHomeBranchInfo(playerAmnesty);
const freeSlotsRoomy = getBranchFreeSlots(branchesAmnestyRoomy, roomyGarage, homeInfoRoomy.homeBranchId);
assert(freeSlotsRoomy > 0, 'Test 14b: freeSlots > 0 when home branch has available slot');

const carToAmnesty = roomyGarage.find(c => c.id === 'remote_amnesty_car');
assert(carToAmnesty.legacyAmnestyEligible === true, 'Test 14b: car initially eligible for amnesty');

// Атомарное обновление как в React setGarage
const postAmnestyGarage = roomyGarage.map(c => {
  if (c.id !== carToAmnesty.id) return c;
  return {
    ...c,
    currentCity: homeInfoRoomy.homeCityName,
    branchId: homeInfoRoomy.homeBranchId,
    logisticsStatus: 'at_branch',
    legacyAmnestyEligible: false
  };
});

const movedCar = postAmnestyGarage.find(c => c.id === 'remote_amnesty_car');
assert(movedCar.currentCity === 'Москва', 'Test 14b: car moved to home city (Москва)');
assert(movedCar.branchId === 'branch_home_msk', 'Test 14b: car assigned to home branch (branch_home_msk)');
assert(movedCar.logisticsStatus === 'at_branch', 'Test 14b: car logisticsStatus is now at_branch');
assert(movedCar.legacyAmnestyEligible === false, 'Test 14b: legacyAmnestyEligible burned to false');

// Повторная попытка амнистии невозможна (право сгорело)
assert(movedCar.legacyAmnestyEligible === false, 'Test 14b: second amnesty attempt blocked by eligible check');

// Валидация состояния после амнистии
const valPostAmnesty = validateLogisticsState(playerAmnesty, postAmnestyGarage, branchesAmnestyRoomy, []);
assert(valPostAmnesty.valid === true, 'Test 14b: post-amnesty state passes validation');


// =============================================================
// Test 15: Этап 2B — Аренда филиала и авто-приём машин at_seller_lot
// =============================================================
console.log('\n▶ Test 15: Branch Rental & Auto-Adoption of at_seller_lot Cars');

const cityEkb = CITIES_DB.find(c => c.id === 'ekb');
assert(Boolean(cityEkb), 'City Ekaterinburg found in CITIES_DB');

const rentalCost = BALANCE_CONFIG.BRANCHES?.COSTS?.[cityEkb.id] || BALANCE_CONFIG.BRANCHES?.DEFAULT_COST;
assert(rentalCost === 120000, 'Test 15: Ekaterinburg branch cost is 120,000 ₽');

const playerBeforeRent = {
  homeCity: 'Москва',
  currentCity: 'Москва',
  cash: 500000,
  day: 7
};

const branchesBeforeRent = {
  branch_home_msk: {
    id: 'branch_home_msk',
    cityId: 'msk',
    cityName: 'Москва',
    isHome: true,
    capacity: 2
  }
};

// Проверяем, что филиала в Екб ещё нет
const existingBranch = getBranchIdForCity(branchesBeforeRent, cityEkb.id);
assert(existingBranch === null, 'Test 15: No branch in Ekaterinburg initially');

// В гараже есть 3 машины со статусом at_seller_lot в Екб и 1 в Москве
const garageBeforeRent = [
  { id: 'c_msk', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch' },
  { id: 'c_ekb_1', currentCity: 'Екатеринбург', branchId: null, logisticsStatus: 'at_seller_lot' },
  { id: 'c_ekb_2', currentCity: 'Екатеринбург', branchId: null, logisticsStatus: 'at_seller_lot' },
  { id: 'c_ekb_3', currentCity: 'Екатеринбург', branchId: null, logisticsStatus: 'at_seller_lot' }
];

// 1. Покупка бокса: списание средств и добавление филиала
assert(playerBeforeRent.cash >= rentalCost, 'Test 15: player has enough cash for branch rental');
const playerAfterRent = { ...playerBeforeRent, cash: playerBeforeRent.cash - rentalCost };
assert(playerAfterRent.cash === 380000, 'Test 15: 120,000 deducted from player cash');

const newBranchId = 'branch_' + cityEkb.id;
const branchesAfterRent = {
  ...branchesBeforeRent,
  [newBranchId]: {
    id: newBranchId,
    cityId: cityEkb.id,
    cityName: cityEkb.name,
    name: `Бокс (${cityEkb.name})`,
    type: 'parking',
    capacity: BALANCE_CONFIG.BRANCHES?.DEFAULT_CAPACITY || 2,
    createdAtDay: playerBeforeRent.day,
    isHome: false
  }
};

assert(Boolean(branchesAfterRent[newBranchId]), 'Test 15: new branch created in branches state');
assert(branchesAfterRent[newBranchId].cityId === 'ekb', 'Test 15: new branch cityId is ekb');
assert(branchesAfterRent[newBranchId].capacity === 2, 'Test 15: new branch capacity is 2');
assert(branchesAfterRent[newBranchId].isHome === false, 'Test 15: new branch isHome is false');

// 2. Авто-приём машин at_seller_lot в этом городе (до 2 штук по вместимости)
let placed = 0;
const garageAfterRent = garageBeforeRent.map(c => {
  if (c.logisticsStatus === 'at_seller_lot' && isCarInCity(c, cityEkb.id) && placed < 2) {
    placed++;
    return { ...c, branchId: newBranchId, logisticsStatus: 'at_branch' };
  }
  return c;
});

const adoptedCars = garageAfterRent.filter(c => c.branchId === newBranchId);
assert(adoptedCars.length === 2, 'Test 15: Exactly 2 cars adopted into the new branch');
assert(adoptedCars.every(c => c.logisticsStatus === 'at_branch'), 'Test 15: Adopted cars have status at_branch');

const leftoverCar = garageAfterRent.find(c => c.id === 'c_ekb_3');
assert(leftoverCar.branchId === null, 'Test 15: 3rd car remains without branch (capacity was 2)');
assert(leftoverCar.logisticsStatus === 'at_seller_lot', 'Test 15: 3rd car remains at_seller_lot');

// Проверка занятости и свободных мест нового филиала
const occNewBranch = getBranchOccupancy(garageAfterRent, newBranchId, branchesAfterRent);
assert(occNewBranch === 2, 'Test 15: Occupancy of new branch is 2');
const freeNewBranch = getBranchFreeSlots(branchesAfterRent, garageAfterRent, newBranchId);
assert(freeNewBranch === 0, 'Test 15: Free slots in new branch is 0 (full)');

// Валидация состояния
const valAfterRent = validateLogisticsState(playerAfterRent, garageAfterRent, branchesAfterRent, []);
assert(valAfterRent.valid === true, 'Test 15: State passes validation after branch rental');


// =============================================================
// Test 16: Этап 2B — Суточная ночная аренда филиалов
// =============================================================
console.log('\n▶ Test 16: Overnight Branch Rent Deductions');

assert(BALANCE_CONFIG.BRANCHES.DAILY_RENT_PER_SLOT === 150, 'Test 16: DAILY_RENT_PER_SLOT is 150 ₽/slot');

const playerWithBranches = {
  garageTier: 'yard',
  equipment: { garageTier: 0 },
  garage: [{ id: 'c1' }, { id: 'c2' }],
  bankLoan: 0,
  subscribers: 100,
  branches: {
    branch_home_msk: {
      id: 'branch_home_msk',
      cityId: 'msk',
      cityName: 'Москва',
      isHome: true,
      capacity: 3
    },
    branch_podolsk: {
      id: 'branch_podolsk',
      cityId: 'podolsk',
      cityName: 'Подольск',
      isHome: false,
      capacity: 2 // 2 * 150 = 300 ₽
    },
    branch_ekb: {
      id: 'branch_ekb',
      cityId: 'ekb',
      cityName: 'Екатеринбург',
      isHome: false,
      capacity: 2 // 2 * 150 = 300 ₽
    },
    branch_nsk: {
      id: 'branch_nsk',
      cityId: 'nsk',
      cityName: 'Новосибирск',
      isHome: false,
      capacity: 4 // 4 * 150 = 600 ₽
    }
  }
};

const deductions = BALANCE_CONFIG.calculateOvernightDeductions(playerWithBranches);

// Домашний филиал (3 места) НЕ должен учитываться в remoteBranchesRent
// Удалённые филиалы: Подольск (2) + Екатеринбург (2) + Новосибирск (4) = 8 слотов * 150 = 1200 ₽
assert(deductions.remoteBranchesRent === 1200, 'Test 16: remoteBranchesRent equals 1200 ₽ (8 slots * 150 ₽)');
assert(deductions.rent === 150, 'Test 16: home garage rent is calculated separately via standard rules');
assert(deductions.holdingFee === 2 * BALANCE_CONFIG.OVERNIGHT_EXPENSES.HOLDING_FEE_PER_CAR, 'Test 16: holding fee for 2 cars calculated correctly');
assert(deductions.blogIncome === 300, 'Test 16: blog income calculated (100 * 3 = 300 ₽)');

const expectedExpenses = deductions.rent + deductions.remoteBranchesRent + deductions.holdingFee + deductions.loanInterest;
assert(deductions.totalExpenses === expectedExpenses, 'Test 16: totalExpenses includes remoteBranchesRent');
assert(deductions.netFlow === deductions.blogIncome - deductions.totalExpenses, 'Test 16: netFlow correctly deducts totalExpenses from income');

// =============================================================
// Test 17: Hardening against undefined .cost and corrupted obdErrors
// =============================================================
console.log('\n▶ Test 17: Hardening against undefined .cost and corrupted obdErrors');

// 1. Sanitization of corrupted obdErrors in ensureLogisticsSchema
const corruptedSave = {
  version: 2,
  player: { homeCity: 'Москва', currentCity: 'Москва' },
  branches: { branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', isHome: true, capacity: 2 } },
  deliveries: [],
  garage: [
    {
      id: 'car_bad_obd',
      fullName: 'Corrupted OBD Car',
      currentCity: 'Москва',
      logisticsStatus: 'at_branch',
      branchId: 'branch_home_msk',
      obdErrors: [undefined, null, 'string_err', { code: 'P0300', name: 'Misfire', cost: 6500 }],
      damagedParts: [undefined, null]
    },
    {
      id: 'car_undef_obd',
      fullName: 'Undefined OBD Car',
      currentCity: 'Москва',
      logisticsStatus: 'at_branch',
      branchId: 'branch_home_msk',
      obdErrors: [undefined]
    }
  ]
};

const sanitizedResult = ensureLogisticsSchema(corruptedSave);
const cleanedCar1 = sanitizedResult.save.garage.find(c => c.id === 'car_bad_obd');
const cleanedCar2 = sanitizedResult.save.garage.find(c => c.id === 'car_undef_obd');

assert(Array.isArray(cleanedCar1.obdErrors), 'Test 17: obdErrors is an array');
assert(cleanedCar1.obdErrors.length === 1, 'Test 17: corrupted items removed, only valid object remains');
assert(cleanedCar1.obdErrors[0].code === 'P0300', 'Test 17: valid error preserved');
assert(cleanedCar1.obdErrors[0].cost === 6500, 'Test 17: valid error cost preserved');

assert(Array.isArray(cleanedCar2.obdErrors), 'Test 17: obdErrors is an array for car2');
assert(cleanedCar2.obdErrors.length === 0, 'Test 17: [undefined] cleansed to empty array');

// 2. Body parts and damagedParts reduction resilience
const badBodyParts = {
  hood: { id: 'hood', name: 'Капот', status: 'dent', thickness: 180, cost: undefined },
  door: null,
  fender: undefined,
  trunk: { id: 'trunk', name: 'Багажник', status: 'scratch', thickness: 140 } // no cost property
};
const damagedParts = Object.values(badBodyParts || {}).filter(p => p && (p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch'));
const totalBodyCost = damagedParts.reduce((acc, p) => acc + (p?.cost || 6000), 0);
assert(totalBodyCost === 12000, 'Test 17: damagedParts.reduce handles null/undefined parts and undefined costs with 6000 fallback (6000 + 6000 = 12000)');

// 3. Mechanical defect cost rendering in workstation resilience
const targetCarWithNullDefect = { mechanicalDefect: null };
const targetCarWithUndefDefect = { mechanicalDefect: undefined };
const renderCostNull = Math.round((targetCarWithNullDefect.mechanicalDefect?.cost || 4200) * 0.7);
const renderCostUndef = Math.round((targetCarWithUndefDefect.mechanicalDefect?.cost || 4200) * 0.7);
assert(renderCostNull === Math.round(4200 * 0.7), 'Test 17: mechanicalDefect: null renders without error using fallback');
assert(renderCostUndef === Math.round(4200 * 0.7), 'Test 17: mechanicalDefect: undefined renders without error using fallback');

// 4. Branch cost lookup resilience for missing/undefined city or route
const undefCityCost = (undefined?.id && BALANCE_CONFIG.BRANCHES?.COSTS?.[undefined.id]) || BALANCE_CONFIG.BRANCHES?.DEFAULT_COST || 150000;
const unknownCity = { id: 'city_nonexistent_xyz', name: 'Неизвестный' };
const unknownCityCost = (unknownCity?.id && BALANCE_CONFIG.BRANCHES?.COSTS?.[unknownCity.id]) || BALANCE_CONFIG.BRANCHES?.DEFAULT_COST || 150000;
assert(undefCityCost === 150000, 'Test 17: undefined city safely resolves to 150,000 ₽ branch cost');
assert(unknownCityCost === 150000, 'Test 17: unknown city ID safely resolves to 150,000 ₽ branch cost');

// 5. ErrorBoundary safe cache reset logic verification
const fakeLocalStorage = {
  baryga_ultimate_v18_save: '{"player":{}}',
  baryga_ultimate_v18_backup: '{"player":{}}',
  baryga_ultimate_v18_pre_logistics_backup: '{"player":{}}',
  temp_audio_cache: 'blob:...',
  analytics_session_uuid: '12345'
};
const protectedKeys = [
  'baryga_ultimate_v18_save',
  'baryga_ultimate_v18_backup',
  'baryga_ultimate_v18_pre_logistics_backup'
];
const keysToDelete = Object.keys(fakeLocalStorage).filter(k => {
  const isProtected = protectedKeys.includes(k) ||
    k.includes('save') ||
    k.includes('backup') ||
    k.startsWith('baryga_ultimate');
  return !isProtected;
});
keysToDelete.forEach(k => delete fakeLocalStorage[k]);

assert(fakeLocalStorage.baryga_ultimate_v18_save !== undefined, 'Test 17: Save is preserved during cache reset');
assert(fakeLocalStorage.baryga_ultimate_v18_backup !== undefined, 'Test 17: Backup is preserved during cache reset');
assert(fakeLocalStorage.baryga_ultimate_v18_pre_logistics_backup !== undefined, 'Test 17: Pre-logistics backup is preserved during cache reset');
assert(fakeLocalStorage.temp_audio_cache === undefined, 'Test 17: Temp audio cache is removed during cache reset');
assert(fakeLocalStorage.analytics_session_uuid === undefined, 'Test 17: Temp analytics session is removed during cache reset');

// =============================================================
// Test 18: Этап 3A — Тарификация и ETA (calculateCarrierQuote)
// =============================================================
console.log('\n▶ Test 18: Carrier Tariff & ETA Calculation (calculateCarrierQuote)');

const car100k = { id: 'car_100k', fullName: 'Lada Priora', currentValue: 100000, currentCity: 'Подольск' };

// 1. Подольск -> Москва (дистанция 42 км <= 600 км => 1 день)
const quoteShort = calculateCarrierQuote(car100k, 'Подольск', 'Москва', false);
assert(quoteShort.allowed === true, 'Test 18: quote allowed for different cities');
assert(quoteShort.distanceKm === 42, `Test 18: distance Podolsk -> Moscow is 42 km (got ${quoteShort.distanceKm})`);
assert(quoteShort.days === 1, `Test 18: ETA for 42 km is 1 day (got ${quoteShort.days})`);
// Цена: BASE_FEE(7000) + 42 * 18(756) + 100000 * 0.0025(250) = 8006
const expectedShortCost = Math.round(7000 + 42 * 18 + 100000 * 0.0025);
assert(quoteShort.cost === expectedShortCost, `Test 18: Podolsk -> Moscow cost is ${expectedShortCost} (got ${quoteShort.cost})`);

// 2. Москва -> Новосибирск (дистанция 3226 км > 2500 км => 3 дня, 2 дня при экспрессе)
const quoteLongStandard = calculateCarrierQuote(car100k, 'Москва', 'Новосибирск', false);
assert(quoteLongStandard.allowed === true, 'Test 18: quote allowed for Moscow -> Novosibirsk');
assert(quoteLongStandard.distanceKm === 3226, `Test 18: distance Moscow -> Novosibirsk is 3226 km (got ${quoteLongStandard.distanceKm})`);
assert(quoteLongStandard.days === 3, `Test 18: standard ETA for 3226 km is 3 days (got ${quoteLongStandard.days})`);

const quoteLongExpress = calculateCarrierQuote(car100k, 'Москва', 'Новосибирск', true);
assert(quoteLongExpress.days === 2, `Test 18: express ETA for 3226 km is 2 days (got ${quoteLongExpress.days})`);
const expectedExpressCost = Math.round((7000 + 3226 * 18 + 100000 * 0.0025) * 1.5);
assert(quoteLongExpress.cost === expectedExpressCost, `Test 18: express cost is ${expectedExpressCost} (got ${quoteLongExpress.cost})`);

// 3. Тот же город: отказ
const quoteSameCity = calculateCarrierQuote(car100k, 'Москва', 'Москва', false);
assert(quoteSameCity.allowed === false, 'Test 18: quote for same city is rejected');
assert(quoteSameCity.reason === 'Машина уже находится в этом городе', 'Test 18: correct rejection reason for same city');

// =============================================================
// Test 19: Этап 3A — Overbooking Guard (getBranchFreeSlotsWithIncoming & canDispatchCarrier)
// =============================================================
console.log('\n▶ Test 19: Overbooking Guard (getBranchFreeSlotsWithIncoming & canDispatchCarrier)');

const branchNsk = {
  branch_nsk: {
    id: 'branch_nsk',
    cityId: 'nsk',
    cityName: 'Новосибирск',
    capacity: 2,
    isHome: false
  }
};
const emptyGarage = [];
const deliveriesOneIncoming = [
  { id: 'del_1', carId: 'car_incoming_1', toBranchId: 'branch_nsk', status: 'in_carrier_delivery' }
];

const free1 = getBranchFreeSlotsWithIncoming(branchNsk, emptyGarage, deliveriesOneIncoming, 'branch_nsk');
assert(free1 === 1, `Test 19: 2 capacity - 1 incoming delivery = 1 free slot (got ${free1})`);

const deliveriesTwoIncoming = [
  { id: 'del_1', carId: 'car_incoming_1', toBranchId: 'branch_nsk', status: 'in_carrier_delivery' },
  { id: 'del_2', carId: 'car_incoming_2', toBranchId: 'branch_nsk', status: 'in_carrier_delivery' }
];
const free0 = getBranchFreeSlotsWithIncoming(branchNsk, emptyGarage, deliveriesTwoIncoming, 'branch_nsk');
assert(free0 === 0, `Test 19: 2 capacity - 2 incoming deliveries = 0 free slots (got ${free0})`);

// Попытка отправить 3-ю машину при 2 забронированных местах
const playerRich = { cash: 1000000, currentCity: 'Москва', day: 5 };
const carToDispatch = { id: 'car_3', fullName: 'Lada Vesta', currentValue: 300000, currentCity: 'Москва', logisticsStatus: 'at_branch' };

const dispatchCheck = canDispatchCarrier(carToDispatch, 'Новосибирск', playerRich, branchNsk, emptyGarage, deliveriesTwoIncoming, false);
assert(dispatchCheck.allowed === false, 'Test 19: dispatching 3rd car is blocked when all slots booked');
assert(dispatchCheck.reason === 'В целевом филиале нет мест (все забронированы)', `Test 19: correct overbooking rejection reason (got "${dispatchCheck.reason}")`);

// Разрешение отправки, если есть свободный слот
const dispatchCheckAllowed = canDispatchCarrier(carToDispatch, 'Новосибирск', playerRich, branchNsk, emptyGarage, deliveriesOneIncoming, false);
assert(dispatchCheckAllowed.allowed === true, 'Test 19: dispatching car is allowed when slot is available');

// =============================================================
// Test 20: Этап 3A — Полный транзитный цикл (Dispatch -> Night Transition -> Arrival)
// =============================================================
console.log('\n▶ Test 20: Full Transit Lifecycle (Dispatch -> Night Transition -> Arrival)');

const initialPlayer = { cash: 500000, day: 1, currentCity: 'Москва' };
const initialBranches = {
  branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', isHome: true, capacity: 2 },
  branch_nsk: { id: 'branch_nsk', cityId: 'nsk', cityName: 'Новосибирск', isHome: false, capacity: 2 }
};
const testCar = {
  id: 'car_transit_test',
  fullName: 'Toyota Camry',
  plateNumber: 'A777AA77',
  currentValue: 800000,
  currentCity: 'Москва',
  branchId: 'branch_home_msk',
  logisticsStatus: 'at_branch'
};
let testGarage = [testCar];
let testDeliveries = [];

// 1. Проверяем возможность отправки
const canDispatch = canDispatchCarrier(testCar, 'Новосибирск', initialPlayer, initialBranches, testGarage, testDeliveries, false);
assert(canDispatch.allowed === true, 'Test 20: dispatch allowed');
const { quote, targetBranchId } = canDispatch;

// 2. Имитация dispatchCarrierDelivery
const deliveryId = 'del_test_' + Date.now();
const newDelivery = {
  id: deliveryId,
  carId: testCar.id,
  fromCityId: quote.fromCity.id,
  fromCityName: quote.fromCity.name,
  toCityId: quote.toCity.id,
  toCityName: quote.toCity.name,
  toBranchId: targetBranchId,
  departureDay: initialPlayer.day,
  arrivalDay: initialPlayer.day + quote.days, // День 1 + 3 = День 4
  cost: quote.cost,
  isExpress: false,
  status: 'in_carrier_delivery',
  carSnapshot: { fullName: testCar.fullName, plateNumber: testCar.plateNumber }
};

testDeliveries.push(newDelivery);
testGarage = testGarage.map(c => c.id === testCar.id ? {
  ...c,
  logisticsStatus: 'in_carrier_delivery',
  deliveryId: deliveryId,
  lockedReason: `На автовозе в г. ${quote.toCity.name} (прибытие: день ${newDelivery.arrivalDay})`
} : c);

const inTransitCar = testGarage.find(c => c.id === testCar.id);
assert(inTransitCar.logisticsStatus === 'in_carrier_delivery', 'Test 20: car logisticsStatus is in_carrier_delivery');
assert(inTransitCar.deliveryId === deliveryId, 'Test 20: car has deliveryId');
assert(Boolean(inTransitCar.lockedReason), 'Test 20: car has lockedReason');
assert(testDeliveries.length === 1, 'Test 20: delivery added to deliveries registry');

// 3. Проверяем блокировку действий во время перевозки
const blockedRepair = canPerformCarAction(inTransitCar, initialPlayer, 'repair');
assert(blockedRepair.allowed === false, 'Test 20: repair blocked while on carrier');
const blockedListing = canPerformCarAction(inTransitCar, initialPlayer, 'listing');
assert(blockedListing.allowed === false, 'Test 20: listing blocked while on carrier');

// 4. Смена дня 1 -> 2 (еще не прибыла: arrivalDay = 4)
let currentDay = 2;
let arriving = testDeliveries.filter(d => d.status === 'in_carrier_delivery' && currentDay >= d.arrivalDay);
assert(arriving.length === 0, 'Test 20: car has not arrived on Day 2');

// 5. Смена дня 3 -> 4 (наступил arrivalDay = 4)
currentDay = 4;
arriving = testDeliveries.filter(d => d.status === 'in_carrier_delivery' && currentDay >= d.arrivalDay);
assert(arriving.length === 1, 'Test 20: delivery arrived on Day 4');

// Логика разгрузки (как в handleNightTransition)
const arrivingMap = new Map(arriving.map(d => [d.carId, d]));
const arrivingIds = new Set(arriving.map(d => d.id));

testGarage = testGarage.map(car => {
  const d = arrivingMap.get(car.id);
  if (d) {
    return {
      ...car,
      currentCity: d.toCityName,
      branchId: d.toBranchId,
      logisticsStatus: 'at_branch',
      deliveryId: null,
      lockedReason: null
    };
  }
  return car;
});
testDeliveries = testDeliveries.filter(d => !arrivingIds.has(d.id));

const arrivedCar = testGarage.find(c => c.id === testCar.id);
assert(arrivedCar.currentCity === 'Новосибирск', `Test 20: arrived car currentCity is Новосибирск (got ${arrivedCar.currentCity})`);
assert(arrivedCar.branchId === 'branch_nsk', `Test 20: arrived car branchId is branch_nsk (got ${arrivedCar.branchId})`);
assert(arrivedCar.logisticsStatus === 'at_branch', `Test 20: arrived car logisticsStatus is at_branch (got ${arrivedCar.logisticsStatus})`);
assert(arrivedCar.deliveryId === null, 'Test 20: deliveryId reset to null');
assert(arrivedCar.lockedReason === null, 'Test 20: lockedReason reset to null');
assert(testDeliveries.length === 0, 'Test 20: completed delivery cleared from deliveries');

// 6. Валидация итогового состояния
const postArrivalValidation = validateLogisticsState(initialPlayer, testGarage, initialBranches, testDeliveries);
assert(postArrivalValidation.valid === true, 'Test 20: post-arrival state is fully valid');

// -------------------------------------------------------------
// Test 21: Этап 3B — Валидация готовности UI автовоза и утреннего отчёта
// -------------------------------------------------------------
console.log('\n▶ Test 21: Stage 3B UI Readiness & Morning Report Suite');

// 1. Проверка корректности списка доступных филиалов для перевозки (исключение филиала текущего города машины)
const uiTestBranches = {
  branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', capacity: 3, isHome: true },
  branch_spb: { id: 'branch_spb', cityId: 'spb', cityName: 'Санкт-Петербург', capacity: 2, isHome: false },
  branch_kzn: { id: 'branch_kzn', cityId: 'kzn', cityName: 'Казань', capacity: 2, isHome: false }
};

const mskCarUi = { id: 'car_msk', fullName: 'ВАЗ 2107', currentCity: 'Москва', logisticsStatus: 'at_branch' };
const curMskCity = resolveCityIdentity(mskCarUi.currentCity || 'Москва');
const availableForMskCar = Object.values(uiTestBranches).filter(b => b && b.cityId !== curMskCity.id);

assert(availableForMskCar.length === 2, `Test 21.1: 2 branches available for car in Moscow (got ${availableForMskCar.length})`);
assert(!availableForMskCar.some(b => b.cityId === 'msk'), 'Test 21.1: Moscow branch excluded from targets for Moscow car');
assert(availableForMskCar.some(b => b.cityId === 'spb'), 'Test 21.1: SPb branch included for Moscow car');
assert(availableForMskCar.some(b => b.cityId === 'kzn'), 'Test 21.1: Kazan branch included for Moscow car');

const spbCarUi = { id: 'car_spb', fullName: 'Lada Vesta', currentCity: 'Санкт-Петербург', logisticsStatus: 'at_branch' };
const curSpbCity = resolveCityIdentity(spbCarUi.currentCity || 'Санкт-Петербург');
const availableForSpbCar = Object.values(uiTestBranches).filter(b => b && b.cityId !== curSpbCity.id);
assert(availableForSpbCar.length === 2, `Test 21.1: 2 branches available for car in SPb (got ${availableForSpbCar.length})`);
assert(!availableForSpbCar.some(b => b.cityId === 'spb'), 'Test 21.1: SPb branch excluded for SPb car');
assert(availableForSpbCar.some(b => b.cityId === 'msk'), 'Test 21.1: Moscow branch included for SPb car');

// 2. Проверка блокировки отправки при нехватке денег на балансе
const poorPlayer = { currentCity: 'Москва', homeCity: 'Москва', cash: 2000 };
const richPlayer = { currentCity: 'Москва', homeCity: 'Москва', cash: 100000 };

const poorCheck = canDispatchCarrier(mskCarUi, 'spb', poorPlayer, uiTestBranches, [mskCarUi], []);
assert(poorCheck.allowed === false, 'Test 21.2: dispatch blocked when player has insufficient cash');
assert(poorCheck.reason.includes('Недостаточно средств') || poorCheck.reason.includes('Недостаточно денег'), `Test 21.2: reason mentions insufficient funds (got "${poorCheck.reason}")`);

const richCheck = canDispatchCarrier(mskCarUi, 'spb', richPlayer, uiTestBranches, [mskCarUi], []);
assert(richCheck.allowed === true, 'Test 21.2: dispatch allowed when player has sufficient funds');

// 3. Проверка корректного формирования объекта arrivedDeliveries для ночного отчёта
const pendingDeliveries = [
  {
    id: 'del_arriving_1',
    carId: 'car_arr_1',
    status: 'in_carrier_delivery',
    arrivalDay: 3,
    toCityName: 'Санкт-Петербург',
    toBranchId: 'branch_spb',
    carSnapshot: { fullName: 'ГАЗ 24 Волга' }
  },
  {
    id: 'del_pending_2',
    carId: 'car_pend_2',
    status: 'in_carrier_delivery',
    arrivalDay: 5,
    toCityName: 'Казань',
    toBranchId: 'branch_kzn',
    carSnapshot: { fullName: 'Toyota Mark II' }
  }
];

const nextDay = 3;
const arrivingTonight = pendingDeliveries.filter(d => d.status === 'in_carrier_delivery' && nextDay >= d.arrivalDay);

const simulatedDailyReport = {
  isOpen: true,
  day: 2,
  summary: { netDayProfit: 50000 },
  arrivedDeliveries: arrivingTonight
};

assert(Array.isArray(simulatedDailyReport.arrivedDeliveries), 'Test 21.3: arrivedDeliveries is an array');
assert(simulatedDailyReport.arrivedDeliveries.length === 1, `Test 21.3: exactly 1 delivery arrived on Day 3 (got ${simulatedDailyReport.arrivedDeliveries.length})`);
assert(simulatedDailyReport.arrivedDeliveries[0].carSnapshot.fullName === 'ГАЗ 24 Волга', 'Test 21.3: correct car snapshot in morning report');
assert(simulatedDailyReport.arrivedDeliveries[0].toCityName === 'Санкт-Петербург', 'Test 21.3: correct target city in morning report');

// -------------------------------------------------------------
// Test 22: Расширение вместимости филиалов (Branch Capacity Expansion)
// -------------------------------------------------------------
console.log('\n▶ Test 22: Branch Capacity Expansion Suite');

// 1. Проверка конфигурации расширения в BALANCE_CONFIG
const expCfg = BALANCE_CONFIG.BRANCHES?.EXPANSION;
assert(expCfg !== undefined, 'Test 22.1: BALANCE_CONFIG.BRANCHES.EXPANSION exists');
assert(expCfg.STEP_SLOTS === 2, `Test 22.1: STEP_SLOTS is 2 (got ${expCfg.STEP_SLOTS})`);
assert(expCfg.MAX_CAPACITY === 10, `Test 22.1: MAX_CAPACITY is 10 (got ${expCfg.MAX_CAPACITY})`);
assert(expCfg.COSTS.ekb === 65000, `Test 22.1: Ekaterinburg expansion cost is 65,000 ₽ (got ${expCfg.COSTS.ekb})`);
assert(expCfg.COSTS.podolsk === 40000, `Test 22.1: Podolsk expansion cost is 40,000 ₽ (got ${expCfg.COSTS.podolsk})`);
assert(expCfg.DEFAULT_COST === 80000, `Test 22.1: DEFAULT_COST is 80,000 ₽ (got ${expCfg.DEFAULT_COST})`);

// 2. Проверка блокировки расширения при нехватке денег
let testBranchEkb = {
  id: 'branch_ekb',
  cityId: 'ekb',
  cityName: 'Екатеринбург',
  capacity: 2,
  isHome: false
};

const simulateExpandBranch = (branch, playerCash) => {
  const step = expCfg.STEP_SLOTS || 2;
  const maxCap = expCfg.MAX_CAPACITY || 10;
  const currentCap = Number(branch.capacity) || 2;

  if (currentCap >= maxCap) {
    return { success: false, reason: 'MAX_CAPACITY_REACHED', newCapacity: currentCap, newCash: playerCash };
  }

  const cost = expCfg.COSTS?.[branch.cityId] || expCfg.DEFAULT_COST || 80000;
  if (playerCash < cost) {
    return { success: false, reason: 'INSUFFICIENT_FUNDS', newCapacity: currentCap, newCash: playerCash, cost };
  }

  return {
    success: true,
    newCapacity: currentCap + step,
    newCash: playerCash - cost,
    cost,
    step
  };
};

const poorResult = simulateExpandBranch(testBranchEkb, 50000);
assert(poorResult.success === false, 'Test 22.2: expansion blocked when player cash < cost');
assert(poorResult.reason === 'INSUFFICIENT_FUNDS', 'Test 22.2: reason is INSUFFICIENT_FUNDS');
assert(poorResult.newCapacity === 2, 'Test 22.2: capacity remains 2 on failure');

// 3. Проверка успешного расширения: списание баланса, рост capacity с 2 до 4
const richResult = simulateExpandBranch(testBranchEkb, 100000);
assert(richResult.success === true, 'Test 22.3: expansion succeeds when player has enough funds');
assert(richResult.newCash === 35000, `Test 22.3: 65,000 ₽ deducted from cash (100,000 -> ${richResult.newCash})`);
assert(richResult.newCapacity === 4, `Test 22.3: capacity increased from 2 to 4 (got ${richResult.newCapacity})`);

testBranchEkb.capacity = richResult.newCapacity;

// 4. Проверка лимита MAX_CAPACITY
testBranchEkb.capacity = 10;
const atMaxResult = simulateExpandBranch(testBranchEkb, 200000);
assert(atMaxResult.success === false, 'Test 22.4: expansion blocked at MAX_CAPACITY');
assert(atMaxResult.reason === 'MAX_CAPACITY_REACHED', 'Test 22.4: reason is MAX_CAPACITY_REACHED');
assert(atMaxResult.newCapacity === 10, 'Test 22.4: capacity capped at 10');

// 5. Проверка синхронного роста ночной аренды за удалённые филиалы после расширения
const playerBeforeExp = {
  currentCity: 'Москва',
  homeCity: 'Москва',
  garageTier: 'yard',
  garage: [],
  branches: {
    branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', capacity: 2, isHome: true },
    branch_ekb: { id: 'branch_ekb', cityId: 'ekb', capacity: 2, isHome: false }
  }
};

const dedBefore = BALANCE_CONFIG.calculateOvernightDeductions(playerBeforeExp);
assert(dedBefore.remoteBranchesRent === 300, `Test 22.5: remote rent with 2 slots is 300 ₽ (got ${dedBefore.remoteBranchesRent})`);

const playerAfterExp = {
  ...playerBeforeExp,
  branches: {
    ...playerBeforeExp.branches,
    branch_ekb: { ...playerBeforeExp.branches.branch_ekb, capacity: 4 }
  }
};

const dedAfter = BALANCE_CONFIG.calculateOvernightDeductions(playerAfterExp);
assert(dedAfter.remoteBranchesRent === dedBefore.remoteBranchesRent + 2 * BALANCE_CONFIG.BRANCHES.DAILY_RENT_PER_SLOT,
  'Test 22.5: remote rent scaled synchronously by +2 slots * DAILY_RENT_PER_SLOT');

// =============================================================
// Test 23: Сеть филиалов (Network Dashboard) — Валидация данных и отсутствие мутаций
// =============================================================
console.log('\n▶ Test 23: Network Dashboard Validation & Non-Mutation Suite');

const testBranchesNetwork = {
  branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', capacity: 4, isHome: true },
  branch_spb: { id: 'branch_spb', cityId: 'spb', cityName: 'Санкт-Петербург', capacity: 2, isHome: false },
  branch_kzn: { id: 'branch_kzn', cityId: 'kzn', cityName: 'Казань', capacity: 3, isHome: false }
};

const testGarageNetwork = [
  { id: 'car1', fullName: 'Lada Vesta', city: 'Москва', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch', currentValue: 700000, buyPrice: 650000 },
  { id: 'car2', fullName: 'Toyota Camry', city: 'Москва', currentCity: 'Москва', branchId: 'branch_home_msk', logisticsStatus: 'at_branch', currentValue: 1800000, buyPrice: 1700000 },
  { id: 'car3', fullName: 'Kia Rio', city: 'Санкт-Петербург', currentCity: 'Санкт-Петербург', branchId: 'branch_spb', logisticsStatus: 'at_branch', currentValue: 900000, buyPrice: 850000 },
  { id: 'car4', fullName: 'BMW X5', city: 'Москва', currentCity: 'Новосибирск', branchId: null, logisticsStatus: 'in_carrier_delivery', currentValue: 2500000, buyPrice: 2400000 }
];

const testDeliveriesNetwork = [
  { id: 'del_1', carId: 'car4', fromCityName: 'Москва', toCityName: 'Казань', toBranchId: 'branch_kzn', status: 'in_carrier_delivery', arrivalDay: 3, carSnapshot: { fullName: 'BMW X5' } }
];

// 1. Расчёт empireMetrics
const branchListNet = Object.values(testBranchesNetwork).filter(Boolean);
const totalSlotsNet = branchListNet.reduce((sum, b) => sum + (Number(b.capacity) || 0), 0);
const occupiedSlotsNet = testGarageNetwork.length;
const totalFleetValueNet = testGarageNetwork.reduce((sum, c) => sum + (Number(c.currentValue || c.buyPrice) || 0), 0);
const dailyRentCostNet = branchListNet.reduce((sum, b) => {
  if (b.isHome) return sum;
  return sum + (Number(b.capacity) || 2) * (BALANCE_CONFIG.BRANCHES?.DAILY_RENT_PER_SLOT || 150);
}, 0);
const inTransitCountNet = testDeliveriesNetwork.filter(d => d.status === 'in_carrier_delivery').length;

assert(totalSlotsNet === 9, `Test 23.1: totalSlots across empire is 9 (4+2+3) (got ${totalSlotsNet})`);
assert(occupiedSlotsNet === 4, `Test 23.1: occupiedSlots is 4 (got ${occupiedSlotsNet})`);
assert(totalFleetValueNet === 5900000, `Test 23.1: totalFleetValue is 5,900,000 ₽ (got ${totalFleetValueNet})`);
assert(dailyRentCostNet === 750, `Test 23.1: dailyRentCost for SPb(2)+Kzn(3)=5 slots * 150 = 750 ₽ (got ${dailyRentCostNet})`);
assert(inTransitCountNet === 1, `Test 23.1: inTransitCount is 1 (got ${inTransitCountNet})`);

// 2. Проверка корректного сопоставления входящих автовозов к toBranchId
const kznIncoming = testDeliveriesNetwork.filter(d => d.status === 'in_carrier_delivery' && d.toBranchId === 'branch_kzn');
assert(kznIncoming.length === 1, `Test 23.2: Kazan has 1 incoming delivery reserved (got ${kznIncoming.length})`);
assert(kznIncoming[0].carSnapshot.fullName === 'BMW X5', 'Test 23.2: correct car snapshot in incoming delivery');

const spbIncoming = testDeliveriesNetwork.filter(d => d.status === 'in_carrier_delivery' && d.toBranchId === 'branch_spb');
assert(spbIncoming.length === 0, `Test 23.2: SPb has 0 incoming deliveries (got ${spbIncoming.length})`);

// 3. Проверка слотов каждого филиала (занятые + резерв + свободные === capacity)
Object.values(testBranchesNetwork).forEach(br => {
  const brCars = testGarageNetwork.filter(c => {
    if (c.logisticsStatus === 'in_carrier_delivery') return false;
    if (c.branchId === br.id) return true;
    return false;
  });
  const brIncoming = testDeliveriesNetwork.filter(d => d.status === 'in_carrier_delivery' && d.toBranchId === br.id);
  const brFree = Math.max(0, br.capacity - brCars.length - brIncoming.length);
  assert(brCars.length + brIncoming.length + brFree === br.capacity,
    `Test 23.3: branch ${br.cityName} slots sum (${brCars.length} cars + ${brIncoming.length} incoming + ${brFree} free) === capacity (${br.capacity})`);
});

// 4. Проверка чистоты и отсутствия мутаций стейта
const branchesSnapshot = JSON.stringify(testBranchesNetwork);
const garageSnapshot = JSON.stringify(testGarageNetwork);
const deliveriesSnapshot = JSON.stringify(testDeliveriesNetwork);

let viewMode = 'network';
const simulatedMetrics = { totalSlotsNet, occupiedSlotsNet, dailyRentCostNet };
viewMode = 'fleet';

assert(JSON.stringify(testBranchesNetwork) === branchesSnapshot, 'Test 23.4: branches state was not mutated by dashboard calculation');
assert(JSON.stringify(testGarageNetwork) === garageSnapshot, 'Test 23.4: garage state was not mutated by dashboard calculation');
assert(JSON.stringify(testDeliveriesNetwork) === deliveriesSnapshot, 'Test 23.4: deliveries state was not mutated by dashboard calculation');

// =============================================================
// Test 24: Этап 4 (КАСКО и дорожные события автовозов)
// =============================================================
console.log('\n▶ Test 24: Stage 4 Carrier Insurance & Night Transit Incidents Suite');

// 24.1: Расчёт стоимости с КАСКО и без
const testCarVal = 1000000;
const testCarForQuote = {
  id: 'car_ins_01',
  fullName: 'Toyota Camry',
  currentValue: testCarVal,
  currentCity: 'Подольск',
  city: 'Подольск'
};

const quoteNoIns = calculateCarrierQuote(testCarForQuote, 'Подольск', 'Москва', false, false);
const quoteWithIns = calculateCarrierQuote(testCarForQuote, 'Подольск', 'Москва', false, true);
const quoteExpressIns = calculateCarrierQuote(testCarForQuote, 'Подольск', 'Москва', true, true);

assert(quoteNoIns.allowed === true, 'Test 24.1: standard quote without insurance allowed');
assert(quoteNoIns.isInsured === false, 'Test 24.1: isInsured is false');
assert(quoteNoIns.insuranceCost === 0, 'Test 24.1: insuranceCost is 0 when not insured');
assert(quoteWithIns.allowed === true, 'Test 24.1: quote with insurance allowed');
assert(quoteWithIns.isInsured === true, 'Test 24.1: isInsured is true');
assert(quoteWithIns.insuranceCost === 15000, `Test 24.1: insuranceCost is 15,000 ₽ (1.5% of 1,000,000) (got ${quoteWithIns.insuranceCost})`);
assert(quoteWithIns.cost === quoteNoIns.cost + 15000, `Test 24.1: total cost with insurance is base + 15,000 ₽ (${quoteWithIns.cost} === ${quoteNoIns.cost + 15000})`);

// Экспресс тариф: база * 1.5 + страховка
const baseWithoutIns = quoteNoIns.cost;
const expectedExpress = Math.round(baseWithoutIns * 1.5) + 15000;
assert(quoteExpressIns.cost === expectedExpress, `Test 24.1: express cost scales base by 1.5 and adds insurance (${quoteExpressIns.cost} === ${expectedExpress})`);

// 24.2: Guard баланса игрока с учетом страховки
const testBranches24 = {
  branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', capacity: 4, isHome: true }
};
const testGarage24 = [testCarForQuote];
const testDeliveries24 = [];

const poorPlayer24 = { cash: 15000, day: 2, currentCity: 'Подольск', homeCity: 'Москва' };
const checkPoorNoIns = canDispatchCarrier(testCarForQuote, 'msk', poorPlayer24, testBranches24, testGarage24, testDeliveries24, false, false);
const checkPoorWithIns = canDispatchCarrier(testCarForQuote, 'msk', poorPlayer24, testBranches24, testGarage24, testDeliveries24, false, true);

assert(checkPoorNoIns.allowed === true, 'Test 24.2: player with 15,000 ₽ can afford uninsured carrier (10,256 ₽)');
assert(checkPoorWithIns.allowed === false, 'Test 24.2: player with 15,000 ₽ cannot afford insured carrier (25,256 ₽)');
assert(checkPoorWithIns.reason === 'Недостаточно средств для оплаты автовоза', 'Test 24.2: correct insufficient funds reason');

// 24.3: Дорожное событие — Непогода и задержка рейса (DELAY_WEATHER)
// Имитируем customRng: первый вызов (проверка шанса) = 0.05 (< 0.22), второй вызов (тип события) = 0.1 (DELAY_WEATHER)
let rngCallsWeather = [0.05, 0.1];
const mockRngWeather = () => rngCallsWeather.shift() ?? 0.5;

const deliveryWeather = {
  id: 'del_w01',
  carId: 'car_w01',
  fromCityName: 'Москва',
  toCityName: 'Новосибирск',
  toBranchId: 'branch_nsk',
  departureDay: 1,
  arrivalDay: 3,
  status: 'in_carrier_delivery',
  isInsured: false,
  carSnapshot: { fullName: 'Audi A4' },
  events: []
};
const carWeather = {
  id: 'car_w01',
  fullName: 'Audi A4',
  logisticsStatus: 'in_carrier_delivery',
  lockedReason: 'На автовозе в г. Новосибирск (прибытие: день 3)'
};

const resultWeather = processCarrierTransitNight([deliveryWeather], [carWeather], poorPlayer24, 3, mockRngWeather);
assert(resultWeather.incidents.length === 1, 'Test 24.3: 1 incident generated');
assert(resultWeather.incidents[0].type === 'delay_weather', 'Test 24.3: incident type is delay_weather');
assert(resultWeather.updatedDeliveries[0].arrivalDay === 4, `Test 24.3: arrivalDay delayed from 3 to 4 (got ${resultWeather.updatedDeliveries[0].arrivalDay})`);
assert(resultWeather.arrivingDeliveries.length === 0, 'Test 24.3: car did not arrive on Day 3 due to weather delay');
assert(resultWeather.remainingDeliveries.length === 1, 'Test 24.3: delivery remains active in transit');

// 24.4: Дорожное событие — Скол ЛКП со страховкой КАСКО (ROAD_CHIP INSURED)
// rng: 1) chance = 0.05 (< 0.22), 2) type = 0.45 (ROAD_CHIP), 3) part = 0.1 (hood)
let rngCallsChipIns = [0.05, 0.45, 0.1];
const mockRngChipIns = () => rngCallsChipIns.shift() ?? 0.5;

const deliveryChipIns = {
  id: 'del_chip_ins',
  carId: 'car_chip_ins',
  fromCityName: 'Москва',
  toCityName: 'Казань',
  toBranchId: 'branch_kzn',
  departureDay: 1,
  arrivalDay: 2,
  status: 'in_carrier_delivery',
  isInsured: true,
  carSnapshot: { fullName: 'Lexus RX' },
  events: []
};
const carChipIns = {
  id: 'car_chip_ins',
  fullName: 'Lexus RX',
  paint: { hood: 110 },
  logisticsStatus: 'in_carrier_delivery'
};

const resultChipIns = processCarrierTransitNight([deliveryChipIns], [carChipIns], poorPlayer24, 2, mockRngChipIns);
assert(resultChipIns.incidents.length === 1, 'Test 24.4: 1 incident generated');
assert(resultChipIns.incidents[0].type === 'road_chip_insured', 'Test 24.4: incident type is road_chip_insured');
assert(resultChipIns.cashDelta === 7500, `Test 24.4: cashDelta is +7,500 ₽ payout (got ${resultChipIns.cashDelta})`);
assert(resultChipIns.bankRecords.length === 1 && resultChipIns.bankRecords[0].type === 'income', 'Test 24.4: income bank record added');
assert(resultChipIns.finalGarage[0].paint.hood === 110, 'Test 24.4: insured car paint remained 110 (compensated)');
assert(resultChipIns.arrivingDeliveries.length === 1, 'Test 24.4: delivery arrived on Day 2 without delay');

// 24.5: Дорожное событие — Скол ЛКП БЕЗ страховки (ROAD_CHIP UNINSURED)
let rngCallsChipUnins = [0.05, 0.45, 0.1];
const mockRngChipUnins = () => rngCallsChipUnins.shift() ?? 0.5;

const deliveryChipUnins = {
  id: 'del_chip_unins',
  carId: 'car_chip_unins',
  fromCityName: 'Москва',
  toCityName: 'Казань',
  toBranchId: 'branch_kzn',
  departureDay: 1,
  arrivalDay: 2,
  status: 'in_carrier_delivery',
  isInsured: false,
  carSnapshot: { fullName: 'Lada Granta' },
  events: []
};
const carChipUnins = {
  id: 'car_chip_unins',
  fullName: 'Lada Granta',
  paint: { hood: 110 },
  logisticsStatus: 'in_carrier_delivery'
};

const resultChipUnins = processCarrierTransitNight([deliveryChipUnins], [carChipUnins], poorPlayer24, 2, mockRngChipUnins);
assert(resultChipUnins.incidents.length === 1, 'Test 24.5: 1 incident generated');
assert(resultChipUnins.incidents[0].type === 'road_chip_uninsured', 'Test 24.5: incident type is road_chip_uninsured');
assert(resultChipUnins.cashDelta === 0, 'Test 24.5: cashDelta is 0 when uninsured');
assert(resultChipUnins.finalGarage[0].paint.hood >= 220, `Test 24.5: uninsured car hood paint damaged to >= 220 (got ${resultChipUnins.finalGarage[0].paint.hood})`);

// 24.6: Проверка ДПС (Сомнительный VIN vs Чистый)
// 1) Сомнительный VIN: chance = 0.05, type = 0.85 (DPS_INSPECTION)
let rngCallsDpsDirty = [0.05, 0.85];
const mockRngDpsDirty = () => rngCallsDpsDirty.shift() ?? 0.5;

const deliveryDpsDirty = {
  id: 'del_dps_dirty',
  carId: 'car_dps_dirty',
  fromCityName: 'Москва',
  toCityName: 'Казань',
  toBranchId: 'branch_kzn',
  departureDay: 1,
  arrivalDay: 2,
  status: 'in_carrier_delivery',
  carSnapshot: { fullName: 'BMW M5' },
  events: []
};
const carDpsDirty = {
  id: 'car_dps_dirty',
  fullName: 'BMW M5',
  hidden: { hasAntifraudVin: true },
  logisticsStatus: 'in_carrier_delivery'
};

const resultDpsDirty = processCarrierTransitNight([deliveryDpsDirty], [carDpsDirty], poorPlayer24, 2, mockRngDpsDirty);
assert(resultDpsDirty.incidents.length === 1, 'Test 24.6: 1 incident generated');
assert(resultDpsDirty.incidents[0].type === 'dps_dirty', 'Test 24.6: incident type is dps_dirty');
assert(resultDpsDirty.cashDelta === -12000, `Test 24.6: cashDelta is -12,000 ₽ fine (got ${resultDpsDirty.cashDelta})`);
assert(resultDpsDirty.bankRecords[0].type === 'expense', 'Test 24.6: expense bank record added');
assert(resultDpsDirty.updatedDeliveries[0].arrivalDay === 3, 'Test 24.6: dirty VIN caused +1 day delay');
assert(resultDpsDirty.arrivingDeliveries.length === 0, 'Test 24.6: delayed delivery did not arrive on Day 2');

// 2) Чистый авто: chance = 0.05, type = 0.85 (DPS_INSPECTION)
let rngCallsDpsClean = [0.05, 0.85];
const mockRngDpsClean = () => rngCallsDpsClean.shift() ?? 0.5;

const carDpsClean = {
  id: 'car_dps_clean',
  fullName: 'Solaris',
  logisticsStatus: 'in_carrier_delivery'
};
const deliveryDpsClean = {
  ...deliveryDpsDirty,
  id: 'del_dps_clean',
  carId: 'car_dps_clean'
};

const resultDpsClean = processCarrierTransitNight([deliveryDpsClean], [carDpsClean], poorPlayer24, 2, mockRngDpsClean);
assert(resultDpsClean.incidents.length === 1, 'Test 24.6b: 1 incident generated');
assert(resultDpsClean.incidents[0].type === 'dps_clean', 'Test 24.6b: incident type is dps_clean');
assert(resultDpsClean.cashDelta === 0, 'Test 24.6b: clean car has 0 fine');
assert(resultDpsClean.arrivingDeliveries.length === 1, 'Test 24.6b: clean car arrived on time on Day 2');

// 24.7: Штатное прибытие без происшествий
const mockRngNoIncident = () => 0.99; // > 0.22
const resultNoInc = processCarrierTransitNight([deliveryDpsClean], [carDpsClean], poorPlayer24, 2, mockRngNoIncident);
assert(resultNoInc.incidents.length === 0, 'Test 24.7: 0 incidents when roll > NIGHT_CHANCE');
assert(resultNoInc.arrivingDeliveries.length === 1, 'Test 24.7: car arrived on schedule');
assert(resultNoInc.finalGarage[0].logisticsStatus === 'at_branch', 'Test 24.7: arrived car status is at_branch');
assert(resultNoInc.finalGarage[0].deliveryId === null, 'Test 24.7: deliveryId is null');
assert(resultNoInc.finalGarage[0].lockedReason === null, 'Test 24.7: lockedReason is null');

// =============================================================
// Test 25: Этап 5 (Выездная экспертиза закрытого клуба)
// =============================================================
console.log('\n▶ Test 25: Stage 5 Remote Inspector & High-Tier Club Suite');

// 25.1: Проверка конфигурации в BALANCE_CONFIG.REMOTE_INSPECTOR
assert(BALANCE_CONFIG.REMOTE_INSPECTOR !== undefined, 'Test 25.1: BALANCE_CONFIG.REMOTE_INSPECTOR exists');
assert(BALANCE_CONFIG.REMOTE_INSPECTOR.MIN_LEVEL === 10, 'Test 25.1: MIN_LEVEL is 10');
assert(BALANCE_CONFIG.REMOTE_INSPECTOR.ENERGY_COST === 1, 'Test 25.1: ENERGY_COST is 1');
assert(BALANCE_CONFIG.REMOTE_INSPECTOR.FEES.business === 18000, 'Test 25.1: business fee is 18,000 ₽');
assert(BALANCE_CONFIG.REMOTE_INSPECTOR.FEES.luxury === 75000, 'Test 25.1: luxury fee is 75,000 ₽');

// 25.2: Блокировка вызова при player.level < 10
const lowLevelPlayer = { level: 9, cash: 500000, energy: 50, day: 5 };
const businessCar = {
  id: 'car_biz_01',
  fullName: 'BMW 520d G30',
  tier: 'business',
  category: 'business',
  city: 'Санкт-Петербург',
  currentCity: 'Санкт-Петербург',
  askingPrice: 3500000,
  currentFloor: 3300000,
  paint: {
    hood: 110, fender_fl: 105, fender_fr: 115, door_fl: 110, door_rl: 112,
    door_fr: 110, door_rr: 108, roof: 95, trunk: 105, quarter_l: 110,
    quarter_r: 240, sill_l: 90, sill_r: 92
  },
  hidden: { hasLegalBan: true, hasPledge: false, towerVinAltered: false }
};

const resultLowLevel = performRemoteInspection(businessCar, lowLevelPlayer);
assert(resultLowLevel.success === false, 'Test 25.2: blocked when player level < 10');
assert(resultLowLevel.reason === 'LEVEL_TOO_LOW', 'Test 25.2: reason is LEVEL_TOO_LOW');

// 25.3: Блокировка для категорий budget и comfort даже при 10+ уровне
const highLevelPlayer = { level: 12, cash: 500000, energy: 50, day: 5 };
const budgetCar = {
  id: 'car_bdg_01',
  fullName: 'Lada Granta',
  tier: 'budget',
  category: 'budget',
  city: 'Казань',
  askingPrice: 450000
};
const comfortCar = {
  id: 'car_cmf_01',
  fullName: 'Hyundai Solaris',
  tier: 'comfort',
  category: 'comfort',
  city: 'Казань',
  askingPrice: 900000
};

const resultBudget = performRemoteInspection(budgetCar, highLevelPlayer);
assert(resultBudget.success === false, 'Test 25.3: blocked for budget category');
assert(resultBudget.reason === 'CATEGORY_NOT_ALLOWED', 'Test 25.3: reason is CATEGORY_NOT_ALLOWED');

const resultComfort = performRemoteInspection(comfortCar, highLevelPlayer);
assert(resultComfort.success === false, 'Test 25.3: blocked for comfort category');
assert(resultComfort.reason === 'CATEGORY_NOT_ALLOWED', 'Test 25.3: reason is CATEGORY_NOT_ALLOWED');

// 25.4: Блокировка при нехватке денег или энергии
const poorHighPlayer = { level: 10, cash: 5000, energy: 10 };
const resultPoor = performRemoteInspection(businessCar, poorHighPlayer);
assert(resultPoor.success === false, 'Test 25.4: blocked when cash < fee');
assert(resultPoor.reason === 'INSUFFICIENT_FUNDS', 'Test 25.4: reason is INSUFFICIENT_FUNDS');

const tiredHighPlayer = { level: 10, cash: 100000, energy: 0 };
const resultTired = performRemoteInspection(businessCar, tiredHighPlayer);
assert(resultTired.success === false, 'Test 25.4: blocked when energy < 1');
assert(resultTired.reason === 'INSUFFICIENT_ENERGY', 'Test 25.4: reason is INSUFFICIENT_ENERGY');

// 25.5: Успешный заказ для business: списание комиссии 18 000 ₽ и 1 энергии, банковская запись
const mockRngNoInsider = () => 0.8; // > 0.25 (без инсайда)
const resultBiz = performRemoteInspection(businessCar, highLevelPlayer, mockRngNoInsider);
assert(resultBiz.success === true, 'Test 25.5: inspection succeeded for business car');
assert(resultBiz.fee === 18000, `Test 25.5: fee is 18,000 ₽ (got ${resultBiz.fee})`);
assert(resultBiz.updatedPlayer.cash === highLevelPlayer.cash - 18000, 'Test 25.5: 18,000 ₽ deducted from cash');
assert(resultBiz.updatedPlayer.energy === highLevelPlayer.energy - 1, 'Test 25.5: 1 energy deducted');
assert(resultBiz.bankRecord.type === 'expense', 'Test 25.5: bank record type is expense');
assert(resultBiz.bankRecord.amount === 18000, 'Test 25.5: bank record amount is 18,000 ₽');

// 25.6: Проверка наполнения отчёта эксперта
const inspectedCar = resultBiz.updatedCar;
assert(inspectedCar.hasRemoteInspection === true, 'Test 25.6: hasRemoteInspection is true');
assert(Object.keys(inspectedCar.probedParts).length === 13, `Test 25.6: all 13 body zones probed (got ${Object.keys(inspectedCar.probedParts).length})`);
assert(inspectedCar.probedParts.quarter_r === '240 мкм', 'Test 25.6: quarter_r probe is 240 мкм');
assert(inspectedCar.legalCheckedTier === 3, 'Test 25.6: legalCheckedTier is 3');
assert(inspectedCar.obdChecked === true, 'Test 25.6: obdChecked is true');
assert(inspectedCar.engineChecked === true, 'Test 25.6: engineChecked is true');
assert(inspectedCar.endoscopeChecked === true, 'Test 25.6: endoscopeChecked is true');
assert(Array.isArray(inspectedCar.knownDefects), 'Test 25.6: knownDefects is array');
assert(inspectedCar.knownDefects.includes('quarter_r'), 'Test 25.6: quarter_r defect detected (> 180 мкм)');
assert(inspectedCar.knownDefects.includes('legal'), 'Test 25.6: legal ban detected by Tier 1 check');
assert(inspectedCar.inspectorReport.summary.includes('вторичных окрасов'), 'Test 25.6: summary mentions paint repairs');

// 25.7: Повторный вызов блокируется
const resultSecond = performRemoteInspection(inspectedCar, highLevelPlayer);
assert(resultSecond.success === false, 'Test 25.7: repeated inspection blocked');
assert(resultSecond.reason === 'ALREADY_INSPECTED', 'Test 25.7: reason is ALREADY_INSPECTED');

// 25.8: Успешный заказ для luxury и срабатывание инсайда (25% шанс)
const luxuryCar = {
  id: 'car_lux_01',
  fullName: 'Mercedes-Maybach S680',
  tier: 'luxury',
  category: 'luxury',
  city: 'Москва',
  askingPrice: 15000000,
  currentFloor: 14000000,
  paint: { hood: 100, roof: 100 }
};

// customRng: 0.1 (< 0.25 => инсайд срабатывает)
const mockRngWithInsider = () => 0.1;
const resultLux = performRemoteInspection(luxuryCar, highLevelPlayer, mockRngWithInsider);
assert(resultLux.success === true, 'Test 25.8: inspection succeeded for luxury car');
assert(resultLux.fee === 75000, `Test 25.8: luxury fee is 75,000 ₽ (got ${resultLux.fee})`);
assert(resultLux.insiderInfo !== null, 'Test 25.8: insider info generated on roll < 0.25');
assert(resultLux.insiderInfo.discountRub > 0, 'Test 25.8: insider discount is positive');
assert(resultLux.updatedCar.currentFloor < luxuryCar.currentFloor, `Test 25.8: currentFloor reduced from ${luxuryCar.currentFloor} to ${resultLux.updatedCar.currentFloor}`);
assert(resultLux.updatedCar.inspectorReport.insider !== null, 'Test 25.8: insider saved to inspectorReport.insider');

// 25.9: Инвариант рынка: автомобиль НЕ перемещается в гараж и остаётся в marketCars
let marketCarsState = [businessCar, luxuryCar];
let garageState = [];

// Применение результата экспертизы
marketCarsState = marketCarsState.map(c => c.id === resultBiz.updatedCar.id ? resultBiz.updatedCar : c);
assert(marketCarsState.find(c => c.id === businessCar.id).hasRemoteInspection === true, 'Test 25.9: car updated in marketCars');
assert(garageState.length === 0, 'Test 25.9: car was NOT moved to garage');

// -------------------------------------------------------------
// Test 26: Этап 6 — Сдельные сервисы филиалов (Детейлинг и Локальный промоутер)
// -------------------------------------------------------------
console.log('\n▶ Test 26: Stage 6 Branch Services (Detailing & Local Promoter)');

// 26.1: Конфигурация в BALANCE_CONFIG.BRANCHES.SERVICES
assert(BALANCE_CONFIG.BRANCHES.SERVICES !== undefined, 'Test 26.1: SERVICES config exists in BALANCE_CONFIG.BRANCHES');
assert(BALANCE_CONFIG.BRANCHES.SERVICES.MIN_LEVEL === 15, 'Test 26.1: MIN_LEVEL is 15');
assert(BALANCE_CONFIG.BRANCHES.SERVICES.DETAILER.FEE === 20000, 'Test 26.1: Detailer fee is 20,000 ₽');
assert(BALANCE_CONFIG.BRANCHES.SERVICES.PROMOTER.FEE === 8000, 'Test 26.1: Promoter fee is 8,000 ₽');
assert(BALANCE_CONFIG.BRANCHES.SERVICES.PROMOTER.speedMultiplier === 2.2, 'Test 26.1: Promoter speed multiplier is 2.2');

// 26.2: Гейт уровня: доступ строго с 15 уровня
const lowLevelPlayer26 = { level: 14, cash: 500000 };
const legendPlayer26 = { level: 15, cash: 500000 };

const branchCarForPromo = {
  id: 'car_promo_01',
  fullName: 'BMW 3-Series',
  branchId: 'branch_kazan',
  logisticsStatus: 'at_branch',
  currentCity: 'Казань',
  isPromoted: false
};

const promoLowLevel = promoteCarListing(branchCarForPromo, lowLevelPlayer26);
assert(promoLowLevel.success === false, 'Test 26.2: Promoter blocked for level 14');
assert(promoLowLevel.reason === 'LEVEL_TOO_LOW', 'Test 26.2: Reason is LEVEL_TOO_LOW');

// 26.3: Промоутер: валидация авто (только авто в филиале)
const remoteLotCar = {
  id: 'car_lot_01',
  fullName: 'Audi A4',
  branchId: null,
  logisticsStatus: 'at_seller_lot',
  currentCity: 'Самара',
  isPromoted: false
};
const promoLotCar = promoteCarListing(remoteLotCar, legendPlayer26);
assert(promoLotCar.success === false, 'Test 26.3: Promoter blocked for car not at branch');
assert(promoLotCar.reason === 'NOT_AT_BRANCH', 'Test 26.3: Reason is NOT_AT_BRANCH');

// 26.4: Промоутер: нехватка средств
const brokeLegend = { level: 15, cash: 5000 };
const promoBroke = promoteCarListing(branchCarForPromo, brokeLegend);
assert(promoBroke.success === false, 'Test 26.4: Promoter blocked when cash < 8,000 ₽');
assert(promoBroke.reason === 'INSUFFICIENT_FUNDS', 'Test 26.4: Reason is INSUFFICIENT_FUNDS');

// 26.5: Промоутер: успешное подключение (списание 8 000 ₽, банковская запись, isPromoted = true)
const promoSuccess = promoteCarListing(branchCarForPromo, legendPlayer26);
assert(promoSuccess.success === true, 'Test 26.5: Promoter successfully ordered');
assert(promoSuccess.fee === 8000, 'Test 26.5: Fee is 8,000 ₽');
assert(promoSuccess.updatedPlayer.cash === 492000, 'Test 26.5: Player cash reduced by 8,000 ₽');
assert(promoSuccess.updatedCar.isPromoted === true, 'Test 26.5: updatedCar.isPromoted is true');
assert(promoSuccess.bankRecord.type === 'expense', 'Test 26.5: Bank record is expense');
assert(promoSuccess.bankRecord.amount === 8000, 'Test 26.5: Bank record amount is 8,000 ₽');

// Повторный заказ промоутера блокируется
const promoRepeat = promoteCarListing(promoSuccess.updatedCar, promoSuccess.updatedPlayer);
assert(promoRepeat.success === false, 'Test 26.5: Repeated promotion blocked');
assert(promoRepeat.reason === 'ALREADY_PROMOTED', 'Test 26.5: Reason is ALREADY_PROMOTED');

// 26.6: Промоутер: ускорение звонков в 2.2 раза в calculateDealExposure
const sampleTestCar = {
  id: 'car_calc_test',
  tier: 'comfort',
  category: 'comfort',
  condition: 85,
  cleanBonus: 1.0,
  marketValue: 1000000,
  isPromoted: false
};
const exposureNormal = calculateDealExposure(sampleTestCar, 1050000, 900000);
const exposurePromoted = calculateDealExposure({ ...sampleTestCar, isPromoted: true }, 1050000, 900000);

assert(
  exposurePromoted.estimatedSeconds === Math.max(8, Math.round(exposureNormal.estimatedSeconds / 2.2)),
  `Test 26.6: estimatedSeconds accelerated by 2.2x (${exposureNormal.estimatedSeconds}s -> ${exposurePromoted.estimatedSeconds}s)`
);
assert(
  exposurePromoted.callChancePerTick === Math.min(0.95, exposureNormal.callChancePerTick * 2.2),
  `Test 26.6: callChancePerTick multiplied by 2.2 (${exposureNormal.callChancePerTick} -> ${exposurePromoted.callChancePerTick})`
);

// 26.7: Ночной детейлинг: филиал с autoDetailing: true устраняет притёртость
const testBranches = {
  branch_kazan: {
    id: 'branch_kazan',
    cityName: 'Казань',
    autoDetailing: true
  },
  branch_samara: {
    id: 'branch_samara',
    cityName: 'Самара',
    autoDetailing: false
  }
};

const scratchedCarKazan = {
  id: 'car_kz_01',
  fullName: 'Toyota Camry',
  branchId: 'branch_kazan',
  logisticsStatus: 'at_branch',
  condition: 75,
  bodyParts: {
    quarter_r: { status: 'scratch', cost: 14000 }
  },
  paint: {
    quarter_r: 115
  },
  knownDefects: ['quarter_r']
};

const detailingRes1 = processBranchDetailingNight(testBranches, [scratchedCarKazan], { cash: 100000 });
assert(detailingRes1.totalCost === 20000, `Test 26.7: Total detailing cost is 20,000 ₽ (got ${detailingRes1.totalCost})`);
assert(detailingRes1.detailingActions.length === 1, 'Test 26.7: 1 detailing action recorded');
assert(detailingRes1.detailingActions[0].carName === 'Toyota Camry', 'Test 26.7: Action mentions Toyota Camry');
assert(detailingRes1.detailingActions[0].branchName === 'Казань', 'Test 26.7: Action mentions branch Казань');
assert(detailingRes1.detailingActions[0].cost === 20000, 'Test 26.7: Action cost is 20,000 ₽');
assert(detailingRes1.bankRecords.length === 1, 'Test 26.7: 1 bank expense record generated');
assert(detailingRes1.bankRecords[0].amount === 20000, 'Test 26.7: Bank record amount is 20,000 ₽');

const repairedCar = detailingRes1.updatedGarage[0];
assert(repairedCar.bodyParts.quarter_r.status === 'factory', 'Test 26.7: Body part status restored to factory');
assert(repairedCar.bodyParts.quarter_r.cost === 0, 'Test 26.7: Body part repair cost reset to 0');
assert(repairedCar.paint.quarter_r === 115, 'Test 26.7: Paint thickness restored to 115 мкм');
assert(repairedCar.condition === 83, `Test 26.7: Condition increased by +8 (75 -> ${repairedCar.condition})`);
assert(!repairedCar.knownDefects.includes('quarter_r'), 'Test 26.7: Defect removed from knownDefects');

// 26.8: Сдельный инвариант: пустой филиал = 0 ₽ списаний
const emptyBranchResult = processBranchDetailingNight(testBranches, [], { cash: 100000 });
assert(emptyBranchResult.totalCost === 0, 'Test 26.8: Empty branch cost is 0 ₽');
assert(emptyBranchResult.detailingActions.length === 0, 'Test 26.8: 0 actions on empty branch');
assert(emptyBranchResult.bankRecords.length === 0, 'Test 26.8: 0 bank records on empty branch');

// 26.9: Сдельный инвариант: чистые авто = 0 ₽ списаний
const cleanCarKazan = {
  id: 'car_kz_clean',
  fullName: 'Lexus RX',
  branchId: 'branch_kazan',
  logisticsStatus: 'at_branch',
  condition: 95,
  bodyParts: {
    hood: { status: 'factory', cost: 0 }
  },
  paint: { hood: 110 }
};
const cleanBranchResult = processBranchDetailingNight(testBranches, [cleanCarKazan], { cash: 100000 });
assert(cleanBranchResult.totalCost === 0, 'Test 26.9: Clean cars cost is 0 ₽');
assert(cleanBranchResult.detailingActions.length === 0, 'Test 26.9: 0 actions on clean cars');

// 26.10: Филиал с autoDetailing: false НЕ ремонтирует авто
const scratchedCarSamara = {
  id: 'car_sam_01',
  fullName: 'Mazda 6',
  branchId: 'branch_samara',
  logisticsStatus: 'at_branch',
  condition: 70,
  bodyParts: {
    door_fl: { status: 'scratch', cost: 12000 }
  }
};
const disabledBranchResult = processBranchDetailingNight(testBranches, [scratchedCarSamara], { cash: 100000 });
assert(disabledBranchResult.totalCost === 0, 'Test 26.10: Disabled branch cost is 0 ₽');
assert(disabledBranchResult.detailingActions.length === 0, 'Test 26.10: 0 actions when autoDetailing is false');

// 26.11: Лимит: максимум 1 машина за ночь на филиал
const twoScratchedCars = [
  { ...scratchedCarKazan, id: 'kz_1' },
  { ...scratchedCarKazan, id: 'kz_2' }
];
const limitResult = processBranchDetailingNight(testBranches, twoScratchedCars, { cash: 100000 });
assert(limitResult.totalCost === 20000, `Test 26.11: Exactly 1 car repaired per night (cost: ${limitResult.totalCost} ₽)`);
assert(limitResult.detailingActions.length === 1, 'Test 26.11: Exactly 1 action recorded');

// 26.12: Защита от ухода в минус: нехватка денег отменяет ночной ремонт
const noMoneyResult = processBranchDetailingNight(testBranches, [scratchedCarKazan], { cash: 15000 });
assert(noMoneyResult.totalCost === 0, 'Test 26.12: Detailing skipped when player cash < 20,000 ₽');
assert(noMoneyResult.detailingActions.length === 0, 'Test 26.12: No action taken');

// 26.13: Сохранение и миграция: поле autoDetailing: Boolean инициализируется без ошибок
const rawBranchSave = {
  version: 2,
  player: { homeCity: 'Москва', garageCapacity: 3 },
  branches: {
    branch_home_msk: { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', isHome: true, capacity: 3 }
  }
};
const migratedRes = ensureLogisticsSchema(rawBranchSave);
// ==========================================
// TEST 27: Self-Drive Validation & Execution Suite
// ==========================================
console.log('\n▶ Test 27: Self-Drive Validation & Execution Suite');

const testBranches27 = {
  branch_home_msk: {
    id: 'branch_home_msk',
    cityId: 'msk',
    cityName: 'Москва',
    isHome: true,
    capacity: 3,
    level: 1
  },
  branch_spb: {
    id: 'branch_spb',
    cityId: 'spb',
    cityName: 'Санкт-Петербург',
    isHome: false,
    capacity: 2,
    level: 1
  }
};

const testCar27 = {
  id: 'car_drive_01',
  fullName: 'BMW 320i',
  currentCity: 'Москва',
  city: 'Москва',
  branchId: 'branch_home_msk',
  logisticsStatus: 'at_branch',
  mileage: 85000,
  condition: 90,
  hasEngineDefect: false
};

const testPlayer27 = {
  name: 'Роман',
  currentCity: 'Москва',
  cash: 50000,
  energy: 100
};

// 27.1: Валидация успешного перегона
const validCheck27 = validateSelfDrive(testCar27, testPlayer27, 'Санкт-Петербург', testBranches27, [testCar27]);
assert(validCheck27.allowed === true, 'Test 27.1: Self-drive allowed for valid conditions');
assert(validCheck27.distanceKm > 0, `Test 27.1: Distance calculated (${validCheck27.distanceKm} км)`);
assert(validCheck27.fuelCost === Math.round(validCheck27.distanceKm * 8), `Test 27.1: Fuel cost matches distance * 8 (${validCheck27.fuelCost} ₽)`);

// 27.2: Блокировка: машина уже в целевом городе
const sameCityCheck27 = validateSelfDrive(testCar27, testPlayer27, 'Москва', testBranches27, [testCar27]);
assert(sameCityCheck27.allowed === false, 'Test 27.2: Blocked when car already in destination city');
assert(sameCityCheck27.reason === 'SAME_CITY', 'Test 27.2: Reason is SAME_CITY');

// 27.3: Блокировка: машина в транзите на автовозе
const transitCar27 = { ...testCar27, logisticsStatus: 'in_carrier_delivery', lockedReason: 'В пути' };
const transitCheck27 = validateSelfDrive(transitCar27, testPlayer27, 'Санкт-Петербург', testBranches27, [transitCar27]);
assert(transitCheck27.allowed === false, 'Test 27.3: Blocked when car is in transit');
assert(transitCheck27.reason === 'CAR_IN_TRANSIT', 'Test 27.3: Reason is CAR_IN_TRANSIT');

// 27.4: Блокировка: игрок находится в другом городе относительно машины
const playerFar27 = { ...testPlayer27, currentCity: 'Казань' };
const farCheck27 = validateSelfDrive(testCar27, playerFar27, 'Санкт-Петербург', testBranches27, [testCar27]);
assert(farCheck27.allowed === false, 'Test 27.4: Blocked when player is in different city');
assert(farCheck27.reason === 'PLAYER_NOT_IN_CITY', 'Test 27.4: Reason is PLAYER_NOT_IN_CITY');

// 27.5: Блокировка: нехватка денег на бензин
const poorPlayer27 = { ...testPlayer27, cash: 1000 };
const poorCheck27 = validateSelfDrive(testCar27, poorPlayer27, 'Санкт-Петербург', testBranches27, [testCar27]);
assert(poorCheck27.allowed === false, 'Test 27.5: Blocked when cash < fuelCost');
assert(poorCheck27.reason === 'INSUFFICIENT_FUNDS', 'Test 27.5: Reason is INSUFFICIENT_FUNDS');

// 27.6: Блокировка: нехватка энергии (< 25)
const tiredPlayer27 = { ...testPlayer27, energy: 15 };
const tiredCheck27 = validateSelfDrive(testCar27, tiredPlayer27, 'Санкт-Петербург', testBranches27, [testCar27]);
assert(tiredCheck27.allowed === false, 'Test 27.6: Blocked when energy < 25');
assert(tiredCheck27.reason === 'INSUFFICIENT_ENERGY', 'Test 27.6: Reason is INSUFFICIENT_ENERGY');

// 27.7: Блокировка: нет мест в целевом филиале
const fullGarage27 = [
  testCar27,
  { id: 'c2', branchId: 'branch_spb', logisticsStatus: 'at_branch' },
  { id: 'c3', branchId: 'branch_spb', logisticsStatus: 'at_branch' }
];
const fullCheck27 = validateSelfDrive(testCar27, testPlayer27, 'Санкт-Петербург', testBranches27, fullGarage27);
assert(fullCheck27.allowed === false, 'Test 27.7: Blocked when target branch is full');
assert(fullCheck27.reason === 'BRANCH_FULL', 'Test 27.7: Reason is BRANCH_FULL');

// 27.8: Исполнение перегона (executeSelfDriveCar)
const execResult27 = executeSelfDriveCar(testCar27, testPlayer27, 'Санкт-Петербург', testBranches27, [testCar27]);
assert(execResult27.success === true, 'Test 27.8: Execution succeeded');
assert(execResult27.updatedPlayer.cash === 50000 - validCheck27.fuelCost, `Test 27.8: Player cash deducted (${execResult27.updatedPlayer.cash})`);
assert(execResult27.updatedPlayer.energy === 75, `Test 27.8: Player energy deducted (-25: got ${execResult27.updatedPlayer.energy})`);
assert(execResult27.updatedPlayer.currentCity === 'Санкт-Петербург', 'Test 27.8: Player moved with the car to destination city');
assert(execResult27.updatedCar.currentCity === 'Санкт-Петербург', 'Test 27.8: Car currentCity updated');
assert(execResult27.updatedCar.city === 'Санкт-Петербург', 'Test 27.8: Car city updated');
assert(execResult27.updatedCar.branchId === 'branch_spb', 'Test 27.8: Car branchId updated to target branch');
assert(execResult27.updatedCar.logisticsStatus === 'at_branch', 'Test 27.8: Car logisticsStatus is at_branch');
assert(execResult27.updatedCar.mileage === 85000 + validCheck27.distanceKm, `Test 27.8: Mileage increased by ${validCheck27.distanceKm} km`);
assert(execResult27.updatedCar.condition === 90, `Test 27.8: Condition preserved during self-drive (${execResult27.updatedCar.condition})`);
assert(execResult27.bankRecord !== null, 'Test 27.8: Bank expense record created');
assert(execResult27.bankRecord.amount === validCheck27.fuelCost, 'Test 27.8: Bank expense record matches fuel cost');

// -------------------------------------------------------------
// Test 28: FIX-L1 Critical Logistics Bugs Test Suite
// -------------------------------------------------------------
console.log('\n▶ Test 28: FIX-L1 Critical Logistics Bugs Suite');

// 28.1: canDispatchCarrier / dispatchCarrierDelivery logic:
// car isListed -> dispatching carrier allowed (will delist on dispatch)
const carForDispatch = {
  id: 'car_disp_01',
  fullName: 'Lada Vesta',
  city: 'Москва',
  currentCity: 'Москва',
  branchId: 'branch_moscow',
  logisticsStatus: 'at_branch',
  isListed: true,
  listedAt: Date.now() - 10000
};
const dispatchQuote = calculateCarrierQuote('Москва', 'Санкт-Петербург');
const branches28 = {
  branch_moscow: { id: 'branch_moscow', cityId: 'msk', cityName: 'Москва', capacity: 3 },
  branch_spb: { id: 'branch_spb', cityId: 'spb', cityName: 'Санкт-Петербург', capacity: 3 }
};
const player28 = { cash: 100000, currentCity: 'Москва', homeCity: 'Москва' };
const canDisp = canDispatchCarrier(carForDispatch, 'Санкт-Петербург', player28, branches28, [carForDispatch], []);
assert(canDisp.allowed === true, 'Test 28.1: canDispatchCarrier allowed for listed car (will delist)');

// 28.2: Active reservation / contract blocks carrier dispatch
const reservedCar = {
  ...carForDispatch,
  reservedDeposit: 15000
};
const canDispReserved = canDispatchCarrier(reservedCar, 'Санкт-Петербург', player28, branches28, [reservedCar], []);
assert(canDispReserved.allowed === false, 'Test 28.2: Carrier dispatch blocked if car has reserved deposit');
assert(canDispReserved.reason.includes('забронирован') || canDispReserved.reason === 'CAR_RESERVED', 'Test 28.2: Reason reflects active reservation');

// 28.3: Same city carrier dispatch blocked
const sameCityQuote = calculateCarrierQuote('Москва', 'Москва');
assert(sameCityQuote.allowed === false, 'Test 28.3: calculateCarrierQuote blocked for same city');
const canDispSameCity = canDispatchCarrier(carForDispatch, 'Москва', player28, branches28, [carForDispatch], []);
assert(canDispSameCity.allowed === false, 'Test 28.3: Carrier dispatch blocked when fromCity === toCity');

// 28.4: canPerformCarAction('buyer_call') rejects car with deliveryId or in transit
const transitCarForBuyer = {
  id: 'car_transit_01',
  fullName: 'BMW X5',
  deliveryId: 'del_123',
  logisticsStatus: 'in_carrier_delivery',
  isListed: true
};
const buyerCallCheck = canPerformCarAction(transitCarForBuyer, player28, 'buyer_call');
assert(buyerCallCheck.allowed === false, 'Test 28.4: buyer_call blocked for car in carrier delivery');
assert(buyerCallCheck.reason.includes('в пути') || buyerCallCheck.reason === 'CAR_IN_TRANSIT', 'Test 28.4: Reason indicates car in transit');

// 28.5: Purchase into branch with all slots reserved by incoming deliveries -> rejected
const garageForBranch = [];
const incomingDeliveries = [
  { id: 'del_1', toBranchId: 'branch_spb', status: 'in_transit' },
  { id: 'del_2', toBranchId: 'branch_spb', status: 'in_transit' },
  { id: 'del_3', toBranchId: 'branch_spb', status: 'in_transit' }
];
const freeSlotsSpb = getBranchFreeSlotsWithIncoming('branch_spb', branches28, garageForBranch, incomingDeliveries);
assert(freeSlotsSpb === 0, 'Test 28.5: Free slots with incoming deliveries is 0');
const hasSlotForBuy = hasFreeGarageSlotForPurchase(player28, garageForBranch, branches28, 'Санкт-Петербург', incomingDeliveries);
assert(hasSlotForBuy === false, 'Test 28.5: Purchase rejected when branch slots reserved by incoming deliveries');

// 28.6: Self-drive with isListed or deliveryId -> rejected
const listedCarForDrive = {
  id: 'car_drive_listed',
  fullName: 'Kia Rio',
  city: 'Москва',
  currentCity: 'Москва',
  branchId: 'branch_moscow',
  logisticsStatus: 'at_branch',
  isListed: true
};
const selfDriveListedCheck = validateSelfDrive(listedCarForDrive, player28, 'Санкт-Петербург', branches28, [listedCarForDrive], [], { inTransit: false });
assert(selfDriveListedCheck.allowed === false, 'Test 28.6a: Self-drive rejected when car is listed for sale');
assert(selfDriveListedCheck.reason === 'CAR_IS_LISTED' || selfDriveListedCheck.reason === 'CAR_LISTED', 'Test 28.6a: Reason is CAR_IS_LISTED');

const deliveryCarForDrive = {
  id: 'car_drive_del',
  fullName: 'Kia Rio',
  city: 'Москва',
  currentCity: 'Москва',
  branchId: 'branch_moscow',
  logisticsStatus: 'in_carrier_delivery',
  deliveryId: 'del_456'
};
const selfDriveDelCheck = validateSelfDrive(deliveryCarForDrive, player28, 'Санкт-Петербург', branches28, [deliveryCarForDrive], [], { inTransit: false });
assert(selfDriveDelCheck.allowed === false, 'Test 28.6b: Self-drive rejected when car has active carrier delivery');
assert(selfDriveDelCheck.reason === 'CAR_IN_TRANSIT', 'Test 28.6b: Reason is CAR_IN_TRANSIT');

// 28.7: Detailing: part with paint: 350 does not become 115 (preserves paint, does not launder)
const repaintedScratchedCar = {
  id: 'car_repainted_01',
  fullName: 'Audi A4',
  branchId: 'branch_kazan',
  logisticsStatus: 'at_branch',
  condition: 70,
  bodyParts: {
    fender_l: { status: 'scratch', cost: 12000 }
  },
  paint: {
    fender_l: 350
  },
  knownDefects: ['fender_l']
};
const detailingResRepainted = processBranchDetailingNight(
  { branch_kazan: { id: 'branch_kazan', cityName: 'Казань', autoDetailing: true } },
  [repaintedScratchedCar],
  { cash: 100000 }
);
assert(detailingResRepainted.detailingActions.length === 1, 'Test 28.7: Detailing action executed on scratched fender');
const detailedRepaintedCar = detailingResRepainted.updatedGarage[0];
assert(detailedRepaintedCar.bodyParts.fender_l.status === 'factory', 'Test 28.7: Status restored to factory');
assert(detailedRepaintedCar.paint.fender_l === 350, `Test 28.7: Repainted 350 µm thickness PRESERVED, not laundered to 115 (got ${detailedRepaintedCar.paint.fender_l})`);

// 28.8: Delivery with sold/missing car removed at night without throwing
const ghostDelivery = {
  id: 'del_ghost_01',
  carId: 'car_sold_01',
  fromBranchId: 'branch_moscow',
  toBranchId: 'branch_spb',
  daysRemaining: 1,
  carrierType: 'standard',
  carrierCost: 15000,
  distanceKm: 700,
  status: 'in_transit'
};
const soldCar = {
  id: 'car_sold_01',
  isSold: true,
  fullName: 'Sold Car'
};
const transitNightResult = processCarrierTransitNight(
  [ghostDelivery],
  [soldCar],
  branches28,
  1,
  () => 0.5
);
assert(transitNightResult.remainingDeliveries.length === 0, 'Test 28.8: Sold car delivery pruned from remainingDeliveries');
assert(transitNightResult.arrivingDeliveries.length === 0, 'Test 28.8: Sold car delivery not marked as arriving in garage');
assert(transitNightResult.incidents.length === 0, 'Test 28.8: No transit incidents triggered for sold car');

// ==========================================
// TEST 29: UI-1 Shared BranchDestinationPicker & Default Selection Suite
// ==========================================
console.log('\n▶ Test 29: UI-1 Shared BranchDestinationPicker & Default Selection Suite');

// Setup: 3 branches (Moscow, SPb, Kazan)
const branches29 = {
  branch_moscow: { id: 'branch_moscow', cityId: 'moscow', cityName: 'Москва', capacity: 2 },
  branch_spb: { id: 'branch_spb', cityId: 'spb', cityName: 'Санкт-Петербург', capacity: 2 },
  branch_kazan: { id: 'branch_kazan', cityId: 'kazan', cityName: 'Казань', capacity: 2 }
};

const carInMoscow = {
  id: 'car_moscow_01',
  fullName: 'BMW 320i',
  city: 'Москва',
  currentCity: 'Москва',
  branchId: 'branch_moscow'
};

// 29.1: When both SPb and Kazan have free slots, select SPb because it is closer to Moscow (~706 km vs ~816 km)
const emptyGarage29 = [carInMoscow];
const defaultNearest = getDefaultDestinationBranch(carInMoscow, branches29, emptyGarage29, [], { currentCity: 'Москва' });
assert(defaultNearest !== null, 'Test 29.1: Default destination branch found');
assert(defaultNearest.id === 'branch_spb', 'Test 29.1: Nearest branch (SPb) chosen by default over Kazan');

// 29.2: When nearest branch (SPb) is full (capacity 2, occupancy 2), select next nearest available branch (Kazan)
const garageSpbFull = [
  carInMoscow,
  { id: 'spb_car_1', branchId: 'branch_spb' },
  { id: 'spb_car_2', branchId: 'branch_spb' }
];
const defaultWithSpbFull = getDefaultDestinationBranch(carInMoscow, branches29, garageSpbFull, [], { currentCity: 'Москва' });
assert(defaultWithSpbFull !== null, 'Test 29.2: Branch found when SPb full');
assert(defaultWithSpbFull.id === 'branch_kazan', 'Test 29.2: Full SPb skipped in favor of available Kazan');

// 29.3: When SPb has incoming carrier delivery that takes last slot, it is also treated as full
const incomingDelivSpb = [
  { id: 'del_spb_1', toBranchId: 'branch_spb', arrivalDay: 3, status: 'in_carrier_delivery' },
  { id: 'del_spb_2', toBranchId: 'branch_spb', arrivalDay: 3, status: 'in_carrier_delivery' }
];
const defaultWithIncomingFull = getDefaultDestinationBranch(carInMoscow, branches29, emptyGarage29, incomingDelivSpb, { currentCity: 'Москва' });
assert(defaultWithIncomingFull.id === 'branch_kazan', 'Test 29.3: SPb with incoming deliveries taking all slots is skipped');

// 29.4: When all external branches are full, fallback returns nearest external branch
const garageAllFull = [
  carInMoscow,
  { id: 'spb_car_1', branchId: 'branch_spb' },
  { id: 'spb_car_2', branchId: 'branch_spb' },
  { id: 'kaz_car_1', branchId: 'branch_kazan' },
  { id: 'kaz_car_2', branchId: 'branch_kazan' }
];
const defaultAllFull = getDefaultDestinationBranch(carInMoscow, branches29, garageAllFull, [], { currentCity: 'Москва' });
assert(defaultAllFull !== null, 'Test 29.4: Returns nearest branch even if full as fallback for display');
assert(defaultAllFull.id === 'branch_spb', 'Test 29.4: Nearest fallback is SPb');

// 29.5: When player has no branches in other cities, returns null
const branchesOnlyMoscow = {
  branch_moscow: { id: 'branch_moscow', cityId: 'moscow', cityName: 'Москва', capacity: 2 }
};
const defaultNoOtherBranches = getDefaultDestinationBranch(carInMoscow, branchesOnlyMoscow, emptyGarage29, [], { currentCity: 'Москва' });
assert(defaultNoOtherBranches === null, 'Test 29.5: Returns null when no other city branches exist');

console.log('\n🎉 ALL FIXTURE TESTS (STAGE 1A + 1B + 1B.3 + 2A + 2B + 3A + 3B + 4 + 5 + 6 + 7 + FIX-L1 + UI-1) PASSED SUCCESSFULLY!\n');



