const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('=== Task 2: activeApp search ===');
lines.forEach((l, i) => {
  if (l.includes("activeApp ===") || l.includes("setActiveApp(")) {
    if (i < 16650 && i > 16500) console.log(i + 1, l.trim());
    if (l.includes("'hub'") || l.includes('"hub"')) console.log('HUB:', i + 1, l.trim());
  }
});

console.log('=== Task 3: smart lock & spinType ===');
lines.forEach((l, i) => {
  if (l.includes('setSmartLockCountdown') || l.includes('spinType') || l.includes('smartLockCountdown')) {
    console.log(i + 1, l.trim());
  }
});

console.log('=== Task 4: incomingCall & buyerOffer ===');
lines.forEach((l, i) => {
  if (l.includes('incomingCall') || l.includes('buyerOffer')) {
    if (l.includes('const [incomingCall') || l.includes('handleArg') || l.includes('listingPrice')) {
      console.log(i + 1, l.trim());
    }
  }
});

console.log('=== Task 5: bankHistory.map ===');
lines.forEach((l, i) => {
  if (l.includes('bankHistory.map') || (l.includes('bankHistory') && l.includes('.map'))) {
    console.log(i + 1, l.trim());
  }
});
