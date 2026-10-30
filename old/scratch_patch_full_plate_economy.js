const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

function replaceExactlyOnce(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) {
    throw new Error(`Target not found for: ${label}`);
  }
  const nextIdx = str.indexOf(target, idx + target.length);
  if (nextIdx !== -1) {
    throw new Error(`Target found multiple times for: ${label}`);
  }
  return str.replace(target, replacement);
}

// 1. Lower spin base costs in getMreoSpinCost
const oldCosts = `      const baseCosts = {
        digits: 12000,
        letters: 18000,
        all: 25000
      };`;

const newCosts = `      const baseCosts = {
        digits: 8000,
        letters: 12000,
        all: 18000
      };`;

content = replaceExactlyOnce(content, oldCosts, newCosts, 'Lower base spin costs');

// 2. In calculateCarMarketValue: car price + plate value + 20% synergy markup for having plate installed
const oldCarPlateBonus = `      // 5. Аддитивный бонус красивого номера
      const plateBonus = (car.mods?.hasCoolPlate && car.mods?.coolPlateObj?.value)
        ? Number(car.mods.coolPlateObj.value)
        : 0;
      if (plateBonus > 0) {
        breakdown.push(\`Коллекционный госномер: +\${plateBonus.toLocaleString()} ₽\`);
      }

      const estimate = Math.round(baseMarket * conditionFactor * bonusMultiplier + plateBonus);`;

const newCarPlateBonus = `      // 5. Аддитивный бонус красивого номера (+20% синергетическая премия за авто на блат-номерах)
      const rawPlateBonus = (car.mods?.hasCoolPlate && car.mods?.coolPlateObj?.value)
        ? Number(car.mods.coolPlateObj.value)
        : 0;
      const plateSynergyBonus = rawPlateBonus > 0 ? Math.round(rawPlateBonus * 0.20) : 0;
      const plateBonus = rawPlateBonus + plateSynergyBonus;
      if (plateBonus > 0) {
        breakdown.push(\`ГРЗ на авто: +\${rawPlateBonus.toLocaleString()} ₽ (+20% синергия: +\${plateSynergyBonus.toLocaleString()} ₽)\`);
      }

      const estimate = Math.round(baseMarket * conditionFactor * bonusMultiplier + plateBonus);`;

content = replaceExactlyOnce(content, oldCarPlateBonus, newCarPlateBonus, 'Car + plate + 20% synergy bonus');

// 3. Update instant buyout in handleInstantPlateSell from 55% to 70%
const oldInstantPayout = `        const payout = evalRes.value > 0 ? Math.round(evalRes.value * 0.55) : 500;`;
const newInstantPayout = `        const payout = evalRes.value > 0 ? Math.round(evalRes.value * 0.70) : 500;`;

content = replaceExactlyOnce(content, oldInstantPayout, newInstantPayout, 'handleInstantPlateSell 70% express payout');

// 4. Update buyoutValue in Roulette UI
const oldBuyoutFormula = `const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.55) : 500;`;
const newBuyoutFormula = `const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.70) : 500;`;

content = replaceExactlyOnce(content, oldBuyoutFormula, newBuyoutFormula, 'Roulette UI buyoutValue 70%');

// 5. Update Safe sell to 100% FULL PRICE in handleSellSavedPlate
const oldSafeSellLogic = `        const sellPrice = effectiveValue > 0 ? Math.round(effectiveValue * 0.60) : 500;`;
const newSafeSellLogic = `        const sellPrice = effectiveValue > 0 ? effectiveValue : 500;`;

content = replaceExactlyOnce(content, oldSafeSellLogic, newSafeSellLogic, 'handleSellSavedPlate 100% full price');

// 6. Update Safe UI sellValue to 100% FULL PRICE
const oldSafeRenderSell = `const sellValue = effectiveValue > 0 ? Math.round(effectiveValue * 0.60) : 500;`;
const newSafeRenderSell = `const sellValue = effectiveValue > 0 ? effectiveValue : 500;`;

content = replaceExactlyOnce(content, oldSafeRenderSell, newSafeRenderSell, 'Safe UI sellValue 100% full price');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully updated full price safe sales, cheaper spins, and car synergy bonus!');
