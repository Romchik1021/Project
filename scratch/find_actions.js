const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

const patterns = [
  { name: 'INSPECT', re: /setActiveApp\(['"]inspect['"]\)|openInspect/ },
  { name: 'BUY_DEAL', re: /buyCarFinal|confirmDeal|handleBuy/ },
  { name: 'SELL_CAR', re: /handleSell|sellCar|acceptOffer|handleBuyerDialogAction/ },
  { name: 'TRAVEL', re: /travelState|executeTravel|startTravel|handleTravel/ },
  { name: 'REPAIR', re: /repairPart|handleRepair|detailing|washCar|cleanCar/ },
  { name: 'AUCTION_BOX', re: /handleBuyAuctionBox|garageAuctionBox/ }
];

lines.forEach((l, i) => {
  patterns.forEach(p => {
    if (p.re.test(l)) {
      console.log(`[${p.name}] ${i+1}: ${l.trim().slice(0, 110)}`);
    }
  });
});
