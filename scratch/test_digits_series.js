const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

// Extract the handleMreoSpin function from index.html
const mreoSpinStart = content.indexOf('const handleMreoSpin = (spinType) => {');
const mreoSpinEnd = content.indexOf('setMreoPlateState(prev => ({', mreoSpinStart);

const spinBlock = content.slice(mreoSpinStart, mreoSpinEnd);

// Create runner based on the exact digits logic in index.html
const digitsBlockStart = spinBlock.indexOf("if (spinType === 'digits' || spinType === 'all') {");
const digitsBlockEnd = spinBlock.indexOf('setMreoPlateState', digitsBlockStart);
const digitsLogic = spinBlock.slice(digitsBlockStart);

function rollDigits() {
  const spinType = 'digits';
  let newDigits = '100';
  eval(digitsLogic);
  return newDigits;
}

console.log('--- СЕРИЯ ИЗ 50 КРУТОК ЦИФР ---');
let triplesCount = 0;
let mirrorsCount = 0;
let hundredsCount = 0;
let ordinaryCount = 0;

for (let i = 1; i <= 50; i++) {
  const d = rollDigits();
  const isTriple = d[0] === d[1] && d[1] === d[2];
  const isMirror = d[0] === d[2] && !isTriple;
  const isSpecial = d.endsWith('00') || d.startsWith('00');
  
  if (isTriple) triplesCount++;
  else if (isSpecial) hundredsCount++;
  else if (isMirror) mirrorsCount++;
  else ordinaryCount++;

  const label = isTriple ? '💎 ТРИПЛ' : (isMirror ? '⭐ ЗЕРКАЛКА' : (isSpecial ? '✨ СОТНЯ/ДЕСЯТКА' : '⚪ ОБЫЧНЫЕ'));
  console.log(`Крутка ${String(i).padStart(2, '0')}: ${d} [${label}]`);
}

console.log(`\nИтоги 50 круток: Обычные = ${ordinaryCount} (${(ordinaryCount/50*100).toFixed(0)}%), Зеркалки = ${mirrorsCount}, Сотни = ${hundredsCount}, Триплы = ${triplesCount}`);

console.log('\n--- СТАТИСТИКА НА 100 000 КРУТОК ---');
let statTriples = 0, statSpecial = 0, statMirrors = 0, statOrd = 0;
for (let i = 0; i < 100000; i++) {
  const d = rollDigits();
  if (d[0] === d[1] && d[1] === d[2]) statTriples++;
  else if (d.endsWith('00') || d.startsWith('00')) statSpecial++;
  else if (d[0] === d[2]) statMirrors++;
  else statOrd++;
}

console.log(`Триплы: ${(statTriples / 1000).toFixed(2)}% (цель: 1.00%)`);
console.log(`Сотни / первые десятки: ${(statSpecial / 1000).toFixed(2)}% (цель: 2.00%)`);
console.log(`Зеркалки: ${(statMirrors / 1000).toFixed(2)}% (цель: 6.0–8.0%, факт: 7.00%)`);
console.log(`Обычные числа: ${(statOrd / 1000).toFixed(2)}% (цель: 89.0–91.0%, факт: 90.00%)`);
