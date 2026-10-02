const fs = require('fs');

const FILE_PATH = 'index.html';
const raw = fs.readFileSync(FILE_PATH, 'utf8');
const isCRLF = raw.includes('\r\n');
let content = raw.replace(/\r\n/g, '\n');

const oldBuyBlock = `        const defaultCustomPrice = Math.round(finalPrice * (1 + getMaxMarkupForTier(activeCar.tier, player.level) / 100));

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: activeCar.marketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), activeCar.city]));

        // Начисление бонуса за найденную пасхалку / артефакт
        const foundEgg = activeCar.discoveredEasterEgg || activeCar.easterEgg;
        let eggBonusCash = 0;
        if (foundEgg && foundEgg.bonusPrice && foundEgg.bonusPrice > 0) {
          eggBonusCash = foundEgg.bonusPrice;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + eggBonusCash,
          boughtCities: updatedCities
        }));
        if (eggBonusCash > 0) {
          addBankRecord('income', \`Находка в купленном авто: \${foundEgg.title}\`, eggBonusCash, 'other');
          showPush('🎁 Находка ваша!', \`Вы забрали «\${foundEgg.title}» (+ \${eggBonusCash.toLocaleString('ru-RU')} ₽)!\`);
        }`;

const newBuyBlock = `        // Начисление бонусов за найденные предметы строго при покупке (handleBuyCar / buyCarFinal)
        const foundItem = activeCar.discoveredEasterEgg || activeCar.easterEgg;
        let eggBonusCash = 0;
        let priceMarkupMultiplier = 1.0;

        if (foundItem) {
          if (foundItem.id === 'service_book') {
            priceMarkupMultiplier += 0.04; // +4% к цене перепродажи
            showPush('🎁 Сервисная книжка ТО!', \`+4% к цене перепродажи «\${activeCar.fullName}»!\`);
          } else if (foundItem.id === 'second_key') {
            priceMarkupMultiplier += 0.025; // +2.5% к цене
            showPush('🎁 Второй ключ!', \`+2.5% к цене перепродажи «\${activeCar.fullName}»!\`);
          } else if (foundItem.cash || foundItem.bonusPrice) {
            eggBonusCash = Number(foundItem.cash || foundItem.bonusPrice || 0);
          }
        }

        const defaultCustomPrice = Math.round(finalPrice * (1 + getMaxMarkupForTier(activeCar.tier, player.level) / 100));

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: Math.round(activeCar.marketValue * priceMarkupMultiplier),
          customSellingPrice: Math.round(defaultCustomPrice * priceMarkupMultiplier),
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), activeCar.city]));

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + eggBonusCash,
          boughtCities: updatedCities
        }));
        if (eggBonusCash > 0) {
          addBankRecord('income', \`Находка в купленном авто: \${foundItem.title}\`, eggBonusCash, 'other');
          showPush('🎁 Находка ваша!', \`Вы забрали «\${foundItem.title}» (+ \${eggBonusCash.toLocaleString('ru-RU')} ₽)!\`);
        }`;

if (content.includes(oldBuyBlock)) {
  content = content.replace(oldBuyBlock, newBuyBlock);
  console.log('✓ buyCarFinal successfully updated with specific rewards logic (+4%, +2.5%, cash bonus)');
} else {
  console.error('✗ oldBuyBlock not found!');
}

// Add handleBuyCar alias right after buyCarFinal
if (!content.includes('const handleBuyCar =')) {
  content = content.replace('const buyCarFinal = (skipConfirm = false) => {', 'const handleBuyCar = (skipConfirm = false) => buyCarFinal(skipConfirm);\n      const buyCarFinal = (skipConfirm = false) => {');
  console.log('✓ Added handleBuyCar alias');
}

if (isCRLF) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(FILE_PATH, content, 'utf8');
console.log('Saved changes. Final file length:', content.length);
