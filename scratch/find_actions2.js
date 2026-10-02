const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('=== inspect navigation ===');
lines.forEach((l, i) => {
  if (l.includes("setActiveApp('inspect')") || l.includes('navigateToApp(\'inspect\')') || l.includes('handleInspect')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});

console.log('=== repair / wash actions ===');
lines.forEach((l, i) => {
  if (l.includes('repairPart(') || l.includes('handleRepairPart') || l.includes('handleWash') || l.includes('handleDetailing') || l.includes('repairCost')) {
    console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
  }
});

console.log('=== buyCar / deal ===');
lines.forEach((l, i) => {
  if (l.includes('buyCarFinal') || l.includes('handleBuyCar') || l.includes('handleConfirmDeal')) {
    console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
  }
});

console.log('=== sellCar / buyer dialog ===');
lines.forEach((l, i) => {
  if (l.includes('handleSellCar') || l.includes('finalizeSale') || l.includes('soldCar') || l.includes('handleBuyerDialogAction')) {
    console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
  }
});
