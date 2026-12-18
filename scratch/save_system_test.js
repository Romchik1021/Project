// Изолированные тесты сохранений. Реальные сохранения игрока не используются.
// Запуск: node scratch/save_system_test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const SAVE_KEY = 'baryga_ultimate_v18_save';
const SAVE_BACKUP_KEY = 'baryga_ultimate_v18_backup';
const SAVE_PRE_LOGISTICS_BACKUP_KEY = 'baryga_ultimate_v18_pre_logistics_backup';
const SAVE_VERSION = 2;
const LOGISTICS_SCHEMA_VERSION = 1;

const helpersBegin = '// === SAVE_INTEGRITY_HELPERS_BEGIN ===';
const helpersEnd = '// === SAVE_INTEGRITY_HELPERS_END ===';
const hStart = html.indexOf(helpersBegin);
const hEnd = html.indexOf(helpersEnd, hStart);
if (hStart < 0 || hEnd < 0) throw new Error('SAVE_INTEGRITY_HELPERS markers not found');
const helpers = html.slice(hStart, hEnd + helpersEnd.length);
const ensStart = html.indexOf('function ensureLogisticsSchema(inputSave)');
if (ensStart < 0 || ensStart > hStart) throw new Error('ensureLogisticsSchema not found');
const ensureLogistics = html.slice(ensStart, html.indexOf('    // === SAVE_INTEGRITY_HELPERS_BEGIN ===', ensStart));

const context = {
  SAVE_KEY, SAVE_BACKUP_KEY, SAVE_PRE_LOGISTICS_BACKUP_KEY, SAVE_VERSION, LOGISTICS_SCHEMA_VERSION,
  console: { warn() {}, error() {}, log() {} },
  getHomeBranchInfo(playerLike) {
    const name = (playerLike && (playerLike.homeCity || playerLike.currentCity || playerLike.city)) || 'Москва';
    const id = name === 'Москва' ? 'moscow' : String(name).toLowerCase();
    return { homeCityId: id, homeCityName: name, homeBranchId: 'branch_home_' + id };
  },
  resolveCityIdentity(city) {
    const name = city || 'Москва';
    return { id: name === 'Москва' ? 'moscow' : String(name).toLowerCase(), name };
  }
};
vm.createContext(context);
vm.runInContext(ensureLogistics + '\n' + helpers + '\nthis.__H = { validateSaveRecord, parseSaveRecord, recoverMainSaveFromBackup, writeAutosavePayload, buildSaveExportMap, prepareImportedSaveMap, writeImportedSaveKeys, restoreImportedSaveKeys };', context, { filename: 'save-helpers.js' });
const H = context.__H;

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL:', name, extra);
}

function makeSave(over = {}) {
  const player = Object.assign({ name: 'Тест', hasCompletedIntro: true, cash: 1000, day: 1, level: 1, currentCity: 'Москва' }, over.player || {});
  const save = {
    version: 2, savedAt: 1000,
    player,
    settings: { soundEnabled: true },
    garage: [], marketCars: [], contracts: [], freelanceOrders: [], pendingScandals: [], bankHistory: [],
    branches: {}, deliveries: [], dailyStats: {}, ...over
  };
  save.player = player;
  return save;
}
function makeOldSave() {
  // Упрощённый старый сейв: version 1, без branches/deliveries/логистических полей.
  return {
    version: 1, savedAt: 1,
    player: { name: 'Старый игрок', hasCompletedIntro: true, cash: 7777, day: 4, level: 3, currentCity: 'Москва' },
    settings: { soundEnabled: false },
    garage: [], marketCars: [], contracts: [], freelanceOrders: [], pendingScandals: [], bankHistory: []
  };
}
function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    _map: map,
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    get length() { return map.size; }
  };
}

// 1. Обычное автосохранение + запись резервной копии (предыдущее проверенное состояние).
{
  const storage = makeStorage();
  const first = JSON.stringify(makeSave({ player: { cash: 1100 } }));
  const second = JSON.stringify(makeSave({ player: { cash: 1200 } }));
  const r1 = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, first, '', 1000, 0);
  ok('autosave: первая запись основного сохранения', r1.mainOk && r1.mainWritten && storage.getItem(SAVE_KEY) === first);
  ok('autosave: на первой записи backup не пишется', !r1.backupAttempted && storage.getItem(SAVE_BACKUP_KEY) === null);
  const r2 = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, second, first, 35000, 0);
  ok('autosave: основное сохранение обновлено', r2.mainOk && storage.getItem(SAVE_KEY) === second);
  ok('autosave: backup получил предыдущее сохранение', r2.backupOk && r2.backupAttempted && storage.getItem(SAVE_BACKUP_KEY) === first);
  ok('autosave: успешный backup обновил timestamp', r2.backupTimestamp === 35000);
  const third = JSON.stringify(makeSave({ player: { cash: 1300 } }));
  const r3 = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, third, second, 40000, r2.backupTimestamp);
  ok('autosave: throttle backup (30с) не перезаписывает backup', r3.mainOk && r3.mainWritten && !r3.backupAttempted && storage.getItem(SAVE_BACKUP_KEY) === first);
  ok('autosave: основное сохранение новее backup', storage.getItem(SAVE_KEY) === third);
}

// 2. Ошибка записи резервной копии НЕ блокирует основное сохранение.
{
  const base = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const next = JSON.stringify(makeSave({ player: { cash: 200 } }));
  const oldBackup = JSON.stringify(makeSave({ player: { cash: 50 } }));
  const storage = makeStorage({ [SAVE_KEY]: base, [SAVE_BACKUP_KEY]: oldBackup });
  const originalSet = storage.setItem.bind(storage);
  let backupAttempts = 0;
  storage.setItem = (key, value) => {
    if (key === SAVE_BACKUP_KEY) { backupAttempts++; throw new Error('QuotaExceededError (backup)'); }
    return originalSet(key, value);
  };
  let r;
  try { r = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, next, base, 100000, 0); } catch (e) { r = { threw: e }; }
  ok('backup error: исключение не вылетает наружу', !r.threw);
  ok('backup error: основное сохранение записано', r.mainOk && r.mainWritten && storage.getItem(SAVE_KEY) === next);
  ok('backup error: backup остался прежним', backupAttempts === 1 && storage.getItem(SAVE_BACKUP_KEY) === oldBackup);
  ok('backup error: backup не помечен успешным, throttle не сдвинут', r.backupOk === false && r.backupAttempted === true && r.backupTimestamp === 0);
  // Следующая попытка после временной ошибки должна снова попытаться записать backup.
  const next2 = JSON.stringify(makeSave({ player: { cash: 300 } }));
  let attempts2 = 0;
  storage.setItem = (key, value) => { if (key === SAVE_BACKUP_KEY) attempts2++; return originalSet(key, value); };
  const r2 = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, next2, next, 100001, r.backupTimestamp);
  ok('backup error: следующий autosave повторяет backup', r2.mainOk && r2.backupAttempted && r2.backupOk && attempts2 === 1 && storage.getItem(SAVE_BACKUP_KEY) === next);
}

// 3. Backup, который «записался» без ошибки, но не читается обратно, считается неуспешным.
{
  const base = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const next = JSON.stringify(makeSave({ player: { cash: 200 } }));
  const storage = makeStorage({ [SAVE_KEY]: base });
  const originalSet = storage.setItem.bind(storage);
  storage.setItem = (key, value) => {
    if (key === SAVE_BACKUP_KEY) return; // имитация молчаливой потери записи
    return originalSet(key, value);
  };
  const r = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, next, base, 100000, 0);
  ok('backup readback: основное сохранение всё равно записано', r.mainOk && storage.getItem(SAVE_KEY) === next);
  ok('backup readback: несовпадение чтения => backup не успешен', r.backupAttempted && !r.backupOk && r.backupTimestamp === 0);
}

// 4. Ошибка записи основного сохранения не портит рабочее сохранение и не выдаёт ложный успех.
{
  const base = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const next = JSON.stringify(makeSave({ player: { cash: 200 } }));
  const storage = makeStorage({ [SAVE_KEY]: base });
  const originalSet = storage.setItem.bind(storage);
  storage.setItem = (key, value) => { if (key === SAVE_KEY) throw new Error('QuotaExceededError (main)'); return originalSet(key, value); };
  const r = H.writeAutosavePayload(storage, SAVE_KEY, SAVE_BACKUP_KEY, next, base, 100000, 0);
  ok('main error: mainOk=false и backup не тронут', !r.mainOk && storage.getItem(SAVE_KEY) === base && storage.getItem(SAVE_BACKUP_KEY) === null);
}

// 5. Восстановление основного сохранения из backup при повреждённом/отсутствующем main.
{
  const backup = JSON.stringify(makeSave({ player: { cash: 555 } }));
  let storage = makeStorage({ [SAVE_KEY]: '{broken-json', [SAVE_BACKUP_KEY]: backup });
  ok('recovery: битый JSON восстановлен из backup', H.recoverMainSaveFromBackup(storage) === true && storage.getItem(SAVE_KEY) === backup);
  storage = makeStorage({ [SAVE_BACKUP_KEY]: backup });
  ok('recovery: отсутствующий main восстановлен из backup', H.recoverMainSaveFromBackup(storage) === true && storage.getItem(SAVE_KEY) === backup);
  const goodMain = JSON.stringify(makeSave({ player: { cash: 777 } }));
  storage = makeStorage({ [SAVE_KEY]: goodMain, [SAVE_BACKUP_KEY]: backup });
  ok('recovery: валидный main не перезаписывается backup', H.recoverMainSaveFromBackup(storage) === false && storage.getItem(SAVE_KEY) === goodMain);
  storage = makeStorage({ [SAVE_KEY]: '{broken-json', [SAVE_BACKUP_KEY]: '{broken-backup' });
  ok('recovery: битый backup не восстанавливается и не затирает main', H.recoverMainSaveFromBackup(storage) === false && storage.getItem(SAVE_KEY) === '{broken-json');
  storage = makeStorage({ [SAVE_KEY]: '{}', [SAVE_BACKUP_KEY]: backup });
  ok('recovery: несовместимый main («{}») заменяется валидным backup', H.recoverMainSaveFromBackup(storage) === true && storage.getItem(SAVE_KEY) === backup);
  storage = makeStorage({ [SAVE_KEY]: '{"player":{}}', [SAVE_BACKUP_KEY]: backup });
  ok('recovery: main с пустым player заменяется валидным backup', H.recoverMainSaveFromBackup(storage) === true && storage.getItem(SAVE_KEY) === backup);
  const oldMain = JSON.stringify(makeOldSave());
  storage = makeStorage({ [SAVE_KEY]: oldMain, [SAVE_BACKUP_KEY]: backup });
  ok('recovery: старый валидный main не заменяется backup', H.recoverMainSaveFromBackup(storage) === false && storage.getItem(SAVE_KEY) === oldMain);
}

// 6. Валидация и импорт: корректный снимок и старый формат.
{
  const current = makeSave({ player: { cash: 2222 } });
  const oldSave = makeOldSave();
  ok('validate: текущий сейв валиден', H.validateSaveRecord(current).ok === true);
  ok('validate: старый сейв (version 1, без branches/deliveries) валиден', H.validateSaveRecord(oldSave).ok === true);
  ok('validate: пустой объект отклонён', H.validateSaveRecord({}).ok === false);
  ok('validate: null/массив/не объект отклонены', H.validateSaveRecord(null).ok === false && H.validateSaveRecord([]).ok === false && H.validateSaveRecord('x').ok === false);
  ok('validate: отсутствие player отклонено', H.validateSaveRecord({ garage: [] }).ok === false);
  ok('validate: повреждённый garage отклонён', H.validateSaveRecord(makeSave({ garage: 'oops' })).ok === false);

  const importMap = { [SAVE_KEY]: JSON.stringify(current), 'reseller_tutorial_completed': 'true', 'baryga_notifications_v2': '[]' };
  const prep = H.prepareImportedSaveMap(importMap);
  ok('import: корректный снимок принят', prep.ok === true && JSON.parse(prep.data[SAVE_KEY]).player.cash === 2222 && prep.data['reseller_tutorial_completed'] === 'true');

  const oldPrep = H.prepareImportedSaveMap({ [SAVE_KEY]: JSON.stringify(oldSave) });
  const oldMigrated = oldPrep.ok ? JSON.parse(oldPrep.data[SAVE_KEY]) : null;
  ok('import: старый сейв принят и мигрирован', oldPrep.ok === true && oldMigrated.version === 2 && oldMigrated.logisticsSchema === 1 && oldMigrated.player.cash === 7777 && !!oldMigrated.branches && Array.isArray(oldMigrated.deliveries));

  // legacy cloud-вариант, где main сохранён объектом, а не строкой
  const objectPrep = H.prepareImportedSaveMap({ [SAVE_KEY]: current });
  ok('import: main-объект (старый облачный формат) принимается и нормализуется в строку', objectPrep.ok && typeof objectPrep.data[SAVE_KEY] === 'string' && JSON.parse(objectPrep.data[SAVE_KEY]).player.cash === 2222);
}

// 7. Отказ от пустых, повреждённых и несовместимых файлов до любой записи.
{
  const badInputs = [
    ['null', null],
    ['массив', []],
    ['пустой объект', {}],
    ['без SAVE_KEY', { 'reseller_tutorial_completed': 'true' }],
    ['main пустая строка', { [SAVE_KEY]: '' }],
    ['main = null', { [SAVE_KEY]: 'null' }],
    ['main = {}', { [SAVE_KEY]: '{}' }],
    ['main = []', { [SAVE_KEY]: '[]' }],
    ['main = битый JSON', { [SAVE_KEY]: '{oops' }],
    ['main = строка', { [SAVE_KEY]: '"just string"' }],
    ['main = число', { [SAVE_KEY]: '42' }],
    ['main = объект без player', { [SAVE_KEY]: { garage: [] } }],
    ['main = объект с пустым player', { [SAVE_KEY]: { player: {} } }],
    ['main = объект с player без имени', { [SAVE_KEY]: { player: { cash: 100, hasCompletedIntro: true } } }],
    ['main = объект с name=null', { [SAVE_KEY]: { player: { name: null, hasCompletedIntro: true } } }],
    ['main = объект с неверным garage', { [SAVE_KEY]: { player: { name: 'X', hasCompletedIntro: true }, garage: 'bad' } }],
    ['main = недопустимый тип значения', { [SAVE_KEY]: 123 }]
  ];
  for (const [label, input] of badInputs) {
    const storage = makeStorage({ [SAVE_KEY]: JSON.stringify(makeSave({ player: { cash: 999 } })), 'reseller_tutorial_completed': 'false' });
    const beforeMain = storage.getItem(SAVE_KEY), beforeFlag = storage.getItem('reseller_tutorial_completed');
    const prep = H.prepareImportedSaveMap(input);
    ok('reject: ' + label, prep.ok === false, JSON.stringify(prep));
    // prepareImportedSaveMap сам не пишет в storage; проверяем, что до writeImportedSaveKeys ничего не менялось.
    ok('reject without storage write: ' + label, storage.getItem(SAVE_KEY) === beforeMain && storage.getItem('reseller_tutorial_completed') === beforeFlag);
  }
}

// 8. Успешная транзакция импорта: main пишется последним, все ключи читаются обратно.
{
  const oldMain = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const storage = makeStorage({ [SAVE_KEY]: oldMain, 'reseller_tutorial_completed': 'false', 'baryga_notifications_v2': '[]' });
  const importedSave = makeSave({ player: { cash: 8888 } });
  const prep = H.prepareImportedSaveMap({ [SAVE_KEY]: JSON.stringify(importedSave), 'reseller_tutorial_completed': 'true', 'baryga_notifications_v2': '[1]' });
  const writes = [];
  const origSet = storage.setItem.bind(storage);
  storage.setItem = (key, value) => { writes.push(key); return origSet(key, value); };
  const r = H.writeImportedSaveKeys(storage, prep.data, SAVE_KEY);
  ok('import commit: успех', r.ok === true && r.rollbackOk === true);
  ok('import commit: main записан последним', writes[writes.length - 1] === SAVE_KEY && writes.length === 3);
  ok('import commit: значения применены', JSON.parse(storage.getItem(SAVE_KEY)).player.cash === 8888 && storage.getItem('reseller_tutorial_completed') === 'true' && storage.getItem('baryga_notifications_v2') === '[1]');
}

// 9. Сбой записи импорта (в том числе на основном ключе) — безопасный откат.
{
  const oldMain = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const oldNotifications = '[]';
  for (const failKey of [SAVE_KEY, 'reseller_tutorial_completed', 'baryga_notifications_v2']) {
    const storage = makeStorage({ [SAVE_KEY]: oldMain, 'reseller_tutorial_completed': 'false', 'baryga_notifications_v2': oldNotifications });
    const importedSave = makeSave({ player: { cash: 9999 } });
    const prep = H.prepareImportedSaveMap({ [SAVE_KEY]: JSON.stringify(importedSave), 'reseller_tutorial_completed': 'true', 'baryga_notifications_v2': '[1]' });
    const origSet = storage.setItem.bind(storage);
    let failed = false;
    storage.setItem = (key, value) => {
      if (key === failKey && !failed) { failed = true; throw new Error('quota'); }
      return origSet(key, value);
    };
    const r = H.writeImportedSaveKeys(storage, prep.data, SAVE_KEY);
    ok('import rollback on ' + failKey + ': ошибка возвращена', r.ok === false && r.rollbackOk === true);
    ok('import rollback on ' + failKey + ': main сохранён', storage.getItem(SAVE_KEY) === oldMain);
    ok('import rollback on ' + failKey + ': флаг и уведомления откатились', storage.getItem('reseller_tutorial_completed') === 'false' && storage.getItem('baryga_notifications_v2') === oldNotifications);
  }
  // Ошибка после успешной записи (например, при обновлении React-состояния) — restoreImportedSaveKeys возвращает всё назад.
  const storage = makeStorage({ [SAVE_KEY]: oldMain, 'reseller_tutorial_completed': 'false' });
  const prep = H.prepareImportedSaveMap({ [SAVE_KEY]: JSON.stringify(makeSave({ player: { cash: 9999 } })), 'reseller_tutorial_completed': 'true' });
  const r = H.writeImportedSaveKeys(storage, prep.data, SAVE_KEY);
  ok('post-write restore: запись прошла', r.ok === true && JSON.parse(storage.getItem(SAVE_KEY)).player.cash === 9999);
  const restored = H.restoreImportedSaveKeys(storage, r.previous, r.written);
  ok('post-write restore: полный откат', restored === true && storage.getItem(SAVE_KEY) === oldMain && storage.getItem('reseller_tutorial_completed') === 'false');
}

// 10. Экспорт: перед чтением вызывается flush; свежее состояние попадает в карту.
{
  const stale = JSON.stringify(makeSave({ player: { cash: 100 } }));
  const fresh = JSON.stringify(makeSave({ player: { cash: 5555 } }));
  const storage = makeStorage({ [SAVE_KEY]: stale, 'reseller_tutorial_completed': 'true', 'unrelated_key': 'x' });
  let flushed = 0;
  const result = H.buildSaveExportMap(storage, () => { flushed++; storage.setItem(SAVE_KEY, fresh); return true; });
  ok('export: flush вызван один раз до чтения', flushed === 1);
  ok('export: карта содержит свежий main, а не stale', result.ok === true && JSON.parse(result.map[SAVE_KEY]).player.cash === 5555);
  ok('export: whitelist ключей сохранён', result.map['reseller_tutorial_completed'] === 'true' && result.map['unrelated_key'] === undefined);
  ok('export: при отказе flush экспорт отменяется', H.buildSaveExportMap(storage, () => false).ok === false);
  ok('export: исключение flush отменяет экспорт', H.buildSaveExportMap(storage, () => { throw new Error('write failed'); }).ok === false);
  // main после flush повреждён — экспорт не должен отдавать битые данные
  const corrupt = makeStorage({ [SAVE_KEY]: stale });
  const bad = H.buildSaveExportMap(corrupt, () => { corrupt.setItem(SAVE_KEY, '{oops'); return true; });
  ok('export: повреждённый main после flush не экспортируется', bad.ok === false && bad.error.startsWith('main_'));
}

// 11. Интеграционные проверки: реальные места вызова используют защитные helper'ы.
{
  const saveNowFn = html.slice(html.indexOf('const saveNow = useCallback(() => {'), html.indexOf('const saveNowRef = useRef(null);'));
  ok('integration: saveNow пишет main через writeAutosavePayload', saveNowFn.includes('writeAutosavePayload(') && !/localStorage\.setItem\(SAVE_BACKUP_KEY/.test(saveNowFn));
  ok('integration: saveNow изолирован от исключений helper', saveNowFn.includes('if (!writeResult.mainOk) return false;'));
  const collectFn = html.slice(html.indexOf('const collectSaveBackup = () => {'), html.indexOf('const buildSaveCode = async'));
  ok('integration: collectSaveBackup вызывает flush saveNowRef до экспорта', collectFn.includes('buildSaveExportMap(localStorage, () => saveNowRef.current?.())'));
  const importFn = html.slice(html.indexOf('const applyImportedSaveText = async'), html.indexOf('const handleApplyImportCode'));
  ok('integration: импорт валидирует до записи', importFn.indexOf('prepareImportedSaveMap(data)') < importFn.indexOf('writeImportedSaveKeys(localStorage'));
  ok('integration: импорт откатывает запись после сбоя', importFn.includes('restoreImportedSaveKeys(localStorage'));
  ok('integration: импорт приостанавливает старые автосохранения', importFn.includes('saveWriteSuspendedRef.current = true'));
  const migration = html.slice(html.indexOf('// Автоматическая санитизация сохранений'), html.indexOf('// Осциллограф реального времени'));
  ok('integration: startup вызывает восстановление backup до миграции', migration.indexOf('recoverMainSaveFromBackup(localStorage);') >= 0 && migration.indexOf('recoverMainSaveFromBackup(localStorage);') < migration.indexOf('const rawSave = localStorage.getItem(SAVE_KEY);'));
}

console.log(`\nSAVE TESTS: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
