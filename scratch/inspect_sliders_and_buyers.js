const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');

// Find type="range"
const regex = /<input[^>]+type=['"]range['"][^>]*>/g;
let m;
console.log('=== RANGE INPUTS ===');
while ((m = regex.exec(s)) !== null) {
  const line = s.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${m[0]}`);
}

// Find buyer archetypes
console.log('\n=== BUYER ARCHETYPES ===');
const buyerIdx = s.indexOf('buyerArchetypes');
if (buyerIdx !== -1) {
  console.log(s.substring(buyerIdx - 100, buyerIdx + 2000));
} else {
  const bIdx = s.indexOf('BUYER_ARCHETYPES');
  if (bIdx !== -1) console.log(s.substring(bIdx - 100, bIdx + 2000));
}

// Find depositAmount
console.log('\n=== DEPOSIT AMOUNT ===');
let dIdx = 0;
while ((dIdx = s.indexOf('deposit', dIdx)) !== -1) {
  const line = s.substring(0, dIdx).split('\n').length;
  console.log(`Line ${line}: ${s.substring(dIdx - 30, dIdx + 80).replace(/\n/g, ' ')}`);
  dIdx += 'deposit'.length;
}
