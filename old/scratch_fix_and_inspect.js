const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Èñïğàâëÿåì activeCar â îáó÷åíèè òîğãà
const badStr = '{(activeCar?.agreedPrice || activeCar?.currentFloor || sellerPrice).toLocaleString()}';
if (html.includes(badStr)) {
  html = html.replace(badStr, '{sellerPrice.toLocaleString()}');
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('? Îøèáêà activeCar â ñòğîêå 9044 èñïğàâëåíà.');
} else {
  console.log('?? Ñòğîêà ñ activeCar íå íàéäåíà èëè óæå èñïğàâëåíà.');
}

// 2. Ñìîòğèì òåêóùåå ñîäåğæèìîå êîìïîíåíòà EnergyWidget
const start = html.indexOf('function EnergyWidget(');
const end = html.indexOf('function ', start + 50);
console.log('\n=== ÒÅÊÓÙÈÉ ÊÎÄ EnergyWidget ===');
console.log(html.slice(start, end > 0 ? end : start + 1200));
