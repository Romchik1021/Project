// Этап 6: регрессия подтверждения покупки автомобиля: modal не должен «съедаться» общим action-lock.
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond, extra = '') { if (cond) pass++; else { fail++; console.log('FAIL:', name, extra); } }
const start = html.indexOf('      const buyCarFinal = (skipConfirm = false) => {');
const end = html.indexOf('      const handleBuyCar = buyCarFinal;', start);
const fn = html.slice(start, end);
const confirmIdx = fn.indexOf("if (settings.confirmPurchases && finalPrice >= 100000 && skipConfirm !== true)");
const lockIdx = fn.indexOf('if (!tryAcquireActionLock(400)) return;');
ok('buyCarFinal извлекается', start > 0 && end > start && fn.length > 1000);
ok('buyCarFinal: подтверждение показывается до захвата action-lock', confirmIdx > 0 && lockIdx > confirmIdx, JSON.stringify({ confirmIdx, lockIdx }));
ok('buyCarFinal: до ветки подтверждения нет tryAcquireActionLock', confirmIdx > 0 && !fn.slice(0, confirmIdx).includes('tryAcquireActionLock'));
ok('buyCarFinal: после подтверждения lock всё ещё защищает сделку', lockIdx > confirmIdx && fn.slice(lockIdx).includes('setMarketCars'));
const modalCall = html.indexOf('buyCarFinal(true)');
ok('подтверждение в UI вызывает buyCarFinal(true)', modalCall > start);
console.log(`\nSTAGE 6 REGRESSION: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
