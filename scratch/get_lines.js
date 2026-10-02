const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split(/\r?\n/);

function findLine(str) {
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(str)) return i + 1;
  }
  return -1;
}

console.log('1. Hub action handlers (handleStartBarnAuction, handleSelectFreelanceOrder):', findLine('const handleStartBarnAuction ='));
console.log('1b. ExtraIncomeModal z-[80]:', findLine('showExtraIncomeModal && (\n              <div className="fixed inset-0 z-[80]'));
console.log('1c. Game modals z-[110]:', findLine('garageAuctionModal && garageAuctionBox && (\n              <div className="fixed inset-0 z-[110]'));
console.log('2. Daily freelance orders refresh in nextDay:', findLine('// 4. Обновление заявок на выездной осмотр (фриланс)'));
console.log('2b. Freelance orders refresh on arrival:', findLine('// 2. Refresh freelance in destination city'));
console.log('2c. freelanceCount useMemo:', findLine('const freelanceCount = useMemo'));
console.log('3. Bottom Navigation bar (wide-screen responsive 4x2):', findLine('w-full max-w-3xl lg:max-w-4xl xl:max-w-5xl mx-auto px-3 sm:px-6 md:px-8'));
console.log('4. Dashboard Day Card (full-width):', findLine('День {player.day || 1}'));
console.log('5. ExtraIncomeModal tabs (fixed h-11, no GSK):', findLine('nav className="grid grid-cols-3 gap-2 w-full shrink-0"'));
console.log('6. Market car card price & action buttons:', findLine('Гос. оценка: {(car.govPrice || car.marketValue || 0).toLocaleString()} ₽'));
console.log('7. Trunk/glovebox inspect without farming (handleInspectTrunkAndGlovebox):', findLine('const handleInspectTrunkAndGlovebox ='));
console.log('7b. Trunk/glovebox UI badge in inspect screen:', findLine('🎁 Будет доступно в гараже после покупки авто'));
console.log('7c. buyCarFinal bonuses (+4% service book, +2.5% key, cash stash):', findLine('// Начисление бонусов за найденные предметы строго при покупке'));
console.log('8. html2canvas in head:', findLine('html2canvas.min.js'));
console.log('8b. Deal modal share button & card:', findLine('id="shareDealCard"'));
console.log('9. Poputka realistic travel time calculation:', findLine('// <= 50 км (Москва — Подольск) -> ~45 минут.'));
console.log('9b. Dynamic highway in transit dashboard:', findLine('{getTravelHighwayName(travelState.originCity, travelState.targetCity)}'));
