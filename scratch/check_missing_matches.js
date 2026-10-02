const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');

console.log('Includes oldJackpotCars:', s.includes('W3 E30 1990'));
console.log('Includes oldMajorPattern:', s.includes('Никита (Золотая молодёжь / Мажор)'));
console.log('Includes buildContainerCarInstance:', s.includes('function buildContainerCarInstance'));
console.log('Includes oldDepositCalc1:', s.includes('const depositAmount = Math.max(10000'));
console.log('Includes garagePriceInputMarker:', s.includes('placeholder="Введите цену продажи ₽"'));

// Let's inspect snippet for buildContainerCarInstance price calculation
const bIdx = s.indexOf('function buildContainerCarInstance');
if (bIdx !== -1) {
  console.log('\n--- buildContainerCarInstance snippet ---');
  console.log(s.substring(bIdx + 800, bIdx + 1700));
}

// Let's inspect snippet for major buyer
const mIdx = s.indexOf('Никита (Золотая молодёжь / Мажор)');
if (mIdx !== -1) {
  console.log('\n--- Nikita snippet ---');
  console.log(s.substring(mIdx - 50, mIdx + 800));
}

// Let's inspect price input in garage
const pIdx = s.indexOf('placeholder="Введите цену продажи ₽"');
if (pIdx !== -1) {
  console.log('\n--- Garage price input snippet ---');
  console.log(s.substring(pIdx - 200, pIdx + 200));
}
