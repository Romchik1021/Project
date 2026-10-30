const fs = require('fs');

const RUSSIAN_PLATE_LETTERS = ['А', 'В', 'Е', 'К', 'М', 'Н', 'О', 'Р', 'С', 'Т', 'У', 'Х'];

const content = fs.readFileSync('index.html', 'utf8');
const evalStart = content.indexOf('function evaluateLicensePlate(');
const evalEnd = content.indexOf('function generateRandomPlate(', evalStart);
eval(content.slice(evalStart, evalEnd));

// Test 1: Payout verification
console.log('--- TEST 1: PAYOUTS ---');
const ordEval = evaluateLicensePlate(['А', 'В', 'С'], '247', '777');
console.log('Обычный номер:', ordEval.plate, 'Наценка:', ordEval.value, 'Сдача (75%):', Math.round(ordEval.value * 0.75));

const mirrEval = evaluateLicensePlate(['А', 'В', 'С'], '101', '777');
console.log('Зеркалка:', mirrEval.plate, 'Наценка:', mirrEval.value, 'Сдача (75%):', Math.round(mirrEval.value * 0.75));

const tripEval = evaluateLicensePlate(['А', 'В', 'С'], '555', '777');
console.log('Три цифры:', tripEval.plate, 'Наценка:', tripEval.value, 'Сдача (75%):', Math.round(tripEval.value * 0.75));

const jackEval = evaluateLicensePlate(['А', 'А', 'А'], '555', '777');
console.log('Джекпот:', jackEval.plate, 'Наценка:', jackEval.value, 'Сдача (75%):', Math.round(jackEval.value * 0.75));

// Test 2: Simulate digits roll
function rollDigits() {
  const roll = Math.random();
  if (roll < 0.01) {
    const d = Math.floor(1 + Math.random() * 9);
    return `${d}${d}${d}`;
  } else if (roll < 0.03) {
    if (Math.random() < 0.5) {
      const d = Math.floor(1 + Math.random() * 9);
      return `00${d}`;
    } else {
      const d = Math.floor(1 + Math.random() * 9);
      return `${d}00`;
    }
  } else if (roll < 0.11) {
    const d1 = Math.floor(1 + Math.random() * 9);
    let d2 = Math.floor(Math.random() * 10);
    while (d2 === d1) {
      d2 = Math.floor(Math.random() * 10);
    }
    return `${d1}${d2}${d1}`;
  } else {
    let ordNum = '';
    for (let tries = 0; tries < 20; tries++) {
      const cand = String(Math.floor(100 + Math.random() * 900));
      if (cand[0] !== cand[2] && !cand.endsWith('00')) {
        ordNum = cand;
        break;
      }
    }
    return ordNum || '247';
  }
}

// Test 3: Simulate letters roll
function rollLetters() {
  const roll = Math.random();
  if (roll < 0.015) {
    if (roll < 0.005) {
      return ['А', 'М', 'Р'];
    } else if (roll < 0.010) {
      return ['Е', 'К', 'Х'];
    } else {
      return ['В', 'О', 'Р'];
    }
  } else {
    const pickL = () => RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
    let l1 = pickL();
    let l2 = pickL();
    let l3 = pickL();
    const s = `${l1}${l2}${l3}`;
    if (s === 'АМР' || s === 'ЕКХ' || s === 'ВОР') {
      l3 = RUSSIAN_PLATE_LETTERS[(RUSSIAN_PLATE_LETTERS.indexOf(l3) + 1) % RUSSIAN_PLATE_LETTERS.length];
    }
    return [l1, l2, l3];
  }
}

console.log('\n--- TEST 2: 20 КРУТОК ЦИФР ---');
for (let i = 1; i <= 20; i++) {
  const d = rollDigits();
  const isTriple = d[0] === d[1] && d[1] === d[2];
  const isMirror = d[0] === d[2] && !isTriple;
  const isSpecial = d.endsWith('00') || d.startsWith('00');
  console.log(`Крутка ${i}: ${d} ${isTriple ? '[ТРИПЛ]' : (isMirror ? '[ЗЕРКАЛКА]' : (isSpecial ? '[СОТНЯ/ДЕСЯТКА]' : '[ОБЫЧНЫЕ]'))}`);
}

console.log('\n--- TEST 3: 20 КРУТОК БУКВ ---');
for (let i = 1; i <= 20; i++) {
  const l = rollLetters();
  const s = l.join('');
  const isSame = l[0] === l[1] && l[1] === l[2];
  const isSpec = ['АМР', 'ЕКХ', 'ВОР'].includes(s);
  console.log(`Крутка ${i}: ${s} ${isSame ? '[ТРИ БУКВЫ]' : (isSpec ? '[СПЕЦСЕРИЯ]' : '[ОБЫЧНЫЕ]')}`);
}

// Test 4: 100,000 spins statistical convergence test
console.log('\n--- TEST 4: СТАТИСТИКА 100 000 КРУТОК ---');
let digitsTriples = 0, digitsSpecial = 0, digitsMirrors = 0, digitsOrd = 0;
for (let i = 0; i < 100000; i++) {
  const d = rollDigits();
  if (d[0] === d[1] && d[1] === d[2]) digitsTriples++;
  else if (d.endsWith('00') || d.startsWith('00')) digitsSpecial++;
  else if (d[0] === d[2]) digitsMirrors++;
  else digitsOrd++;
}
console.log(`Цифры: Триплы: ${(digitsTriples / 1000).toFixed(2)}% (ожидалось 1.0%), Сотни/00X: ${(digitsSpecial / 1000).toFixed(2)}% (ожидалось 2.0%), Зеркалки: ${(digitsMirrors / 1000).toFixed(2)}% (ожидалось 8.0%), Обычные: ${(digitsOrd / 1000).toFixed(2)}% (ожидалось 89.0%)`);

let lettersSame = 0, lettersSpec = 0, lettersOrd = 0;
for (let i = 0; i < 100000; i++) {
  const l = rollLetters();
  const s = l.join('');
  if (['АМР', 'ЕКХ', 'ВОР'].includes(s)) lettersSpec++;
  else if (l[0] === l[1] && l[1] === l[2]) lettersSame++;
  else lettersOrd++;
}
console.log(`Буквы: Спецсерии: ${(lettersSpec / 1000).toFixed(2)}% (ожидалось <=1.5%), Три одинаковые: ${(lettersSame / 1000).toFixed(2)}% (ожидалось ~0.7%), Обычные: ${(lettersOrd / 1000).toFixed(2)}% (ожидалось ~97.8%)`);
