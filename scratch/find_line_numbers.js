const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split(/\r?\n/);

function findLine(predicate) {
  for (let i = 0; i < lines.length; i++) {
    if (predicate(lines[i], i)) return i + 1;
  }
  return -1;
}

console.log('1.1 EQUIP_PRICES line:', findLine(l => l.includes('const EQUIP_PRICES = {')));
console.log('1.2 pushToast line:', findLine(l => l.includes('top-16 sm:top-20 z-[200]')));
console.log('2.1 Title (Гаражные торги) line:', findLine(l => l.includes('Гаражные торги «Кот в мешке»')));
console.log('2.2 Button (Начать гаражные торги) line:', findLine(l => l.includes('Начать гаражные торги')));
console.log('2.3 Gates text (ворота бокса) line:', findLine(l => l.includes('тяжелые ворота бокса')));
console.log('3. Tabs grid-cols-3 line:', findLine(l => l.includes('grid grid-cols-3 gap-2 w-full shrink-0')));
console.log('4. Bottom Dock icons line:', findLine(l => l.includes('w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20')));
console.log('5.1 getTravelHighwayName line:', findLine(l => l.includes('function getTravelHighwayName')));
console.log('5.2 poputka dynamic time line:', findLine(l => l.includes('const travelDist = getDistance(player.currentCity || \'Москва\', cityObj.name);')));
console.log('5.3 travel UI highway line:', findLine(l => l.includes('{getTravelHighwayName(travelState.originCity, travelState.targetCity)}')));
console.log('6.1 html2canvas script line:', findLine(l => l.includes('html2canvas.min.js')));
console.log('6.2 #shareDealCard line:', findLine(l => l.includes('id="shareDealCard"')));
console.log('6.3 handleExportDealCard line:', findLine(l => l.includes('html2canvas(cardElem')));
console.log('7.1 ExtraIncomeModal z-[85] line:', findLine(l => l.includes('z-[85]')));
console.log('7.2 Freelance inspect z-[105] line:', findLine((l, i) => l.includes('z-[105]') && lines[i-1] && lines[i-1].includes('activeFreelanceOrder')));
console.log('7.3 Container travel prompt z-[105] line:', findLine((l, i) => l.includes('z-[105]') && lines[i-1] && lines[i-1].includes('travelPromptModal')));
console.log('7.4 Container auction main z-[105] line:', findLine((l, i) => l.includes('z-[105]') && lines[i-1] && lines[i-1].includes('containerAuction.isOpen')));
console.log('7.5 Garage auction modal z-[105] line:', findLine((l, i) => l.includes('z-[105]') && lines[i-1] && lines[i-1].includes('garageAuctionModal')));
console.log('7.6 Container inspect submodal z-[105] line:', findLine((l, i) => l.includes('z-[105]') && lines[i-1] && lines[i-1].includes('return (')));
