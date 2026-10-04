// FIX-Q1 v2: точечные правки index.html без ИИ. Повторный запуск безопасен.
// Запуск: node fix_q1.js
const fs = require('fs');
const FILE = process.argv[2] || 'index.html';
let s = fs.readFileSync(FILE, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n';
let ok = true, changed = 0;
function rule(name, re, to, doneMark, minCount = 1) {
  const m = s.match(re);
  const n = m ? m.length : 0;
  if (n >= minCount) { s = s.replace(re, to); changed++; console.log(`✓ ${name} (${n})`); return; }
  if (doneMark && s.includes(doneMark)) { console.log(`• ${name}: уже сделано`); return; }
  console.log(`✗ ${name}: не найдено`); ok = false;
}
rule('pricingModel ?? 2 → ?? 1', /car\?\.pricingModel\s*\?\?\s*2\b/g, 'car?.pricingModel ?? 1', 'car?.pricingModel ?? 1', 1);
rule('Контейнер: pricingModel 2', /withLogisticsDefaults\(car,\s*player,\s*homeBranchId\)/g,
  'withLogisticsDefaults({ ...car, pricingModel: car.pricingModel ?? 2 }, player, homeBranchId)', '{ ...car, pricingModel: car.pricingModel ?? 2 }, player, homeBranchId)');
rule('СВХ: pricingModel 2', /withLogisticsDefaults\(svhCar,\s*player,\s*homeBranchId,\s*branches\)/g,
  'withLogisticsDefaults({ ...svhCar, pricingModel: svhCar.pricingModel ?? 2 }, player, homeBranchId, branches)', 'svhCar.pricingModel ?? 2');
rule('Аукцион: pricingModel 2', /withLogisticsDefaults\(\{ \.\.\.car, isOwned: true \}/g,
  'withLogisticsDefaults({ ...car, isOwned: true, pricingModel: car.pricingModel ?? 2 }', 'isOwned: true, pricingModel: car.pricingModel ?? 2');
rule('Оценка в гараже без скрытых дефектов', /const marketInfo = getCarMarketEstimate\(targetCar\);/g,
  'const isDiagnosed = Boolean(targetCar.obdChecked && (targetCar.engineChecked || targetCar.endoscopeChecked));' + nl +
  '                const marketInfo = getCarMarketEstimate(targetCar, { onlyKnownDefects: !isDiagnosed });', 'onlyKnownDefects: !isDiagnosed');
if (s.includes('Скрытые дефекты: не исследованы')) console.log('• Плашка: уже сделано');
else {
  const a = s.indexOf('{marketInfo.breakdown.map((item, idx) => (');
  const d = a >= 0 ? s.indexOf('</details>', a) : -1;
  const c = d >= 0 ? s.indexOf(')}', d) : -1;
  if (a < 0 || d < 0 || c < 0 || c - d > 200) { console.log('✗ Плашка: блок <details> не найден'); ok = false; }
  else { s = s.slice(0, c + 2) + nl + '                          {!isDiagnosed && (<div className="mt-1 text-[9px] text-slate-500">• Скрытые дефекты: не исследованы (нужна диагностика)</div>)}' + s.slice(c + 2); changed++; console.log('✓ Плашка «Скрытые дефекты»'); }
}
rule('Ништяк: потолок 25 000 ₽', /return Math\.max\(minBonus, Math\.round\(dynamicBonus \/ 500\) \* 500\);/g,
  'return Math.min(25000, Math.max(minBonus, Math.round(dynamicBonus / 500) * 500));', 'Math.min(25000, Math.max(minBonus');
rule('Ништяк: та же сумма при продаже', /const eggBonus = car\.easterEgg \? \(Number\(car\.easterEgg\.bonusPrice\) \|\| 0\) : 0;/g,
  'const eggBonus = car.easterEgg ? getPerkBonusValue(car, car.easterEgg) : 0;', 'getPerkBonusValue(car, car.easterEgg) : 0');
if (!ok) {
  console.log('\nФАЙЛ НЕ ИЗМЕНЁН. Пришли этот вывод и строки ниже:');
  s.split(/\r?\n/).forEach((l, i) => { if (l.includes('pricingModel')) console.log(`  ${i + 1}: ${l.trim().slice(0, 140)}`); });
  process.exit(1);
}
if (changed) fs.writeFileSync(FILE, s, 'utf8');
console.log(changed ? '\nГотово: index.html изменён. Дальше: npm run sync' : '\nВсё уже было применено ранее.');
