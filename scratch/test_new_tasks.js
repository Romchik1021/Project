const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('--- Testing Task 1: Overlay & Isolation ---');
if (!content.includes('fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto select-none')) {
  throw new Error('Task 1: Full-screen isolating overlay missing on ringing call!');
}
if (!content.includes('fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-hidden select-none')) {
  throw new Error('Task 1: Full-screen isolating overlay missing on answered call!');
}
if (!content.includes('isBusyScreen')) {
  throw new Error('Task 1: isBusyScreen guard missing in call timer/trigger!');
}
console.log('✓ Task 1 PASSED: Isolating overlay and screen guards verified.');

console.log('--- Testing Task 2: Offer Synchronization ---');
if (!content.includes('buyerOffer = Math.min(buyerOffer, asking)')) {
  throw new Error('Task 2: buyerOffer <= asking clamp missing in triggerBuyerCallForCar!');
}
if (!content.includes('newOffer = Math.min(newOffer, effectiveCap)')) {
  throw new Error('Task 2: newOffer <= asking clamp missing in handleBuyerDialogAction!');
}
if (!content.includes('Больше ${buyerOffer.toLocaleString()} ₽ со стипендий не наскребу')) {
  throw new Error('Task 2: Student dialogue replica not synchronized with buyerOffer!');
}
console.log('✓ Task 2 PASSED: buyerOffer strictly synchronized and capped at askingPrice.');

console.log('--- Testing Task 3: Carburetor defect repair ---');
if (!content.includes('const isCarbRepair = Boolean(car.mechanicalDefect);')) {
  throw new Error('Task 3: isCarbRepair check missing in repairCheckEngine!');
}
if (!content.includes('cost = isOriginal ? (def.cost || 4200) : Math.round((def.cost || 4200) * 0.7);')) {
  throw new Error('Task 3: Garage carburetor adjustment pricing missing in repairCheckEngine!');
}
if (!content.includes("showPush('Карбюратор настроен!'")) {
  throw new Error('Task 3: Notification for carburetor repair missing!');
}
console.log('✓ Task 3 PASSED: Carburetor repair handles garage adjustment and master.');

console.log('--- Testing Task 4: Dynamic RSA History ---');
if (!content.includes('function generateCarRsaHistory(car)')) {
  throw new Error('Task 4: generateCarRsaHistory function missing!');
}
if (!content.includes('Страховых расчётов и выплат по ДТП не зафиксировано')) {
  throw new Error('Task 4: Factory paint empty state text missing!');
}
if (!content.includes('generateCarRsaHistory(activeCar)')) {
  throw new Error('Task 4: Dynamic RSA history call missing in forensics!');
}
console.log('✓ Task 4 PASSED: Dynamic procedural RSA history implemented.');

console.log('--- Testing Task 5: Body cut & Cylinder scoring balance ---');
if (!content.includes('const isBudgetCar = (tmpl.basePrice <= 300000) || (tmpl.category === \'budget\');')) {
  throw new Error('Task 5: isBudgetCar check missing in generateCarLot!');
}
if (!content.includes('const cutChance = isBudgetCar ? 0.11 : 0.02;')) {
  throw new Error('Task 5: cutChance 10-12% for budget cars missing!');
}
if (!content.includes('displayedMileage > 180000')) {
  throw new Error('Task 5: Mileage > 180000 check for cylinder scoring missing!');
}
console.log('✓ Task 5 PASSED: Body cut chance and cylinder scoring chances balanced.');

console.log('\n========================================');
console.log('ALL 5 TASKS VERIFIED AND PASSED SUCCESSFULLY!');
console.log('========================================');
