const fs = require('fs');
const parser = require('@babel/parser');

let content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

console.log('1. Adding getRepairPartsDiscount to BALANCE_CONFIG...');
const balanceConfigTarget = `        return Math.max(action.floorEnergy, action.baseEnergy - discount);\n      },`;
const balanceConfigReplacement = `        return Math.max(action.floorEnergy, action.baseEnergy - discount);
      },

      getRepairPartsDiscount: (masteryStats = {}) => {
        const count = masteryStats.repairsCount || 0;
        const step = [...BALANCE_CONFIG.MASTERY_THRESHOLDS.REPAIRS].reverse().find(t => count >= t.count);
        return step ? step.partsDiscount : 0;
      },`;

if (!content.includes(balanceConfigTarget)) {
  throw new Error('balanceConfigTarget not found');
}
content = content.replace(balanceConfigTarget, balanceConfigReplacement);
console.log('✓ getRepairPartsDiscount added to BALANCE_CONFIG');

console.log('2. Updating repair functions...');
// 2a. repairCylinderScoring
const oldRepairCylinder = `      const repairCylinderScoring = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 22000 : (car.tier === 'comfort' ? 32000 : 45000);
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(10000, Math.round(baseCost * Math.max(0.4, discount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На гильзовку блока ЦПГ требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          repairsCount: (p.repairsCount || 0) + 1,
          rep: Math.min(5.0, p.rep + 0.15)
        }));
        addBankRecord('expense', \`Капремонт ЦПГ (гильзовка блока): \${car.fullName}\`, cost, 'repair');
        addXP(60);
        checkAchievements('auction_restorer');
        sfx.playCash();

        setGarage(prev => prev.map(c => {
          if (c.id !== carId) return c;
          const nextVal = c.currentValue + Math.round(cost * 1.35);
          return {
            ...c,
            hasCylinderScuffs: false,
            endoscopeChecked: true,
            currentValue: nextVal,
            customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
            repairSpent: (c.repairSpent || 0) + cost,
            knownDefects: (c.knownDefects || []).filter(d => d !== 'cylinder_scoring'),
            hidden: {
              ...(c.hidden || {}),
              cylinderScoring: [false, false, false, false]
            }
          };
        }));
        showPush('ЦПГ восстановлена!', 'Задиры гильз устранены. Блок загильзован, мотор шепчет!');
      };`;

const newRepairCylinder = `      const repairCylinderScoring = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 22000 : (car.tier === 'comfort' ? 32000 : 45000);
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const cost = Math.max(8000, Math.round(baseCost * Math.max(0.4, discount) * (1 - partsDiscount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На гильзовку блока ЦПГ требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - cost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.15)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + cost }));
          addBankRecord('expense', \`Капремонт ЦПГ (гильзовка блока): \${car.fullName}\`, cost, 'repair');
          addXP(60);
          checkAchievements('auction_restorer');
          sfx.playCash();

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const nextVal = c.currentValue + Math.round(cost * 1.35);
            return {
              ...c,
              hasCylinderScuffs: false,
              endoscopeChecked: true,
              currentValue: nextVal,
              customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
              repairSpent: (c.repairSpent || 0) + cost,
              knownDefects: (c.knownDefects || []).filter(d => d !== 'cylinder_scoring'),
              hidden: {
                ...(c.hidden || {}),
                cylinderScoring: [false, false, false, false]
              }
            };
          }));
          showPush('ЦПГ восстановлена!', 'Задиры гильз устранены. Блок загильзован, мотор шепчет!');
        });
      };`;

if (!content.includes(oldRepairCylinder)) {
  throw new Error('oldRepairCylinder not found');
}
content = content.replace(oldRepairCylinder, newRepairCylinder);
console.log('✓ repairCylinderScoring wrapped');

// 2b. repairGbcEmulsion
const oldRepairGbc = `      const repairGbcEmulsion = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 14000 : (car.tier === 'comfort' ? 22000 : (car.tier === 'business' ? 32000 : 48000));
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(8000, Math.round(baseCost * Math.max(0.4, discount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На ремонт ГБЦ и устранение эмульсии требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          repairsCount: (p.repairsCount || 0) + 1,
          rep: Math.min(5.0, p.rep + 0.12)
        }));
        addBankRecord('expense', \`Капремонт ГБЦ (замена прокладки / шлифовка плоскости): \${car.fullName}\`, cost, 'repair');
        addXP(50);
        checkAchievements('auction_restorer');
        sfx.playCash();

        setGarage(prev => prev.map(c => {
          if (c.id !== carId) return c;
          const nextVal = c.currentValue + Math.round(cost * 1.35);
          return {
            ...c,
            hasEmulsion: false,
            dipstickChecked: true,
            currentValue: nextVal,
            customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
            repairSpent: (c.repairSpent || 0) + cost,
            knownDefects: (c.knownDefects || []).filter(d => d !== 'smoke' && d !== 'emulsion'),
            hidden: {
              ...(c.hidden || {}),
              engineSmoke: false
            }
          };
        }));
        showPush('ГБЦ восстановлена!', 'Прокладка ГБЦ заменена, плоскость отшлифована, масло и антифриз свежие!');
      };`;

const newRepairGbc = `      const repairGbcEmulsion = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 14000 : (car.tier === 'comfort' ? 22000 : (car.tier === 'business' ? 32000 : 48000));
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const cost = Math.max(6000, Math.round(baseCost * Math.max(0.4, discount) * (1 - partsDiscount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На ремонт ГБЦ и устранение эмульсии требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - cost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.12)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + cost }));
          addBankRecord('expense', \`Капремонт ГБЦ (замена прокладки / шлифовка плоскости): \${car.fullName}\`, cost, 'repair');
          addXP(50);
          checkAchievements('auction_restorer');
          sfx.playCash();

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const nextVal = c.currentValue + Math.round(cost * 1.35);
            return {
              ...c,
              hasEmulsion: false,
              dipstickChecked: true,
              currentValue: nextVal,
              customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
              repairSpent: (c.repairSpent || 0) + cost,
              knownDefects: (c.knownDefects || []).filter(d => d !== 'smoke' && d !== 'emulsion'),
              hidden: {
                ...(c.hidden || {}),
                engineSmoke: false
              }
            };
          }));
          showPush('ГБЦ восстановлена!', 'Прокладка ГБЦ заменена, плоскость отшлифована, масло и антифриз свежие!');
        });
      };`;

if (!content.includes(oldRepairGbc)) {
  throw new Error('oldRepairGbc not found');
}
content = content.replace(oldRepairGbc, newRepairGbc);
console.log('✓ repairGbcEmulsion wrapped');

// 2c. repairValveDefects
const oldRepairValves = `      const repairValveDefects = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 12000 : (car.tier === 'comfort' ? 18000 : 26000);
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(6000, Math.round(baseCost * Math.max(0.4, discount)));

        if (player.cash < cost) {
          addBankRecord('expense', \`Ремонт ГБЦ (притирка и регулировка клапанов): \${car.fullName}\`, cost, 'repair');
          return;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          repairsCount: (p.repairsCount || 0) + 1,
          rep: Math.min(5.0, p.rep + 0.1)
        }));
        addBankRecord('expense', \`Ремонт ГБЦ (притирка и регулировка клапанов): \${car.fullName}\`, cost, 'repair');
        addXP(45);
        checkAchievements('auction_restorer');
        sfx.playCash();

        setGarage(prev => prev.map(c => {
          if (c.id !== carId) return c;
          const nextVal = c.currentValue + Math.round(cost * 1.3);
          return {
            ...c,
            hasValveDefect: false,
            engineChecked: true,
            currentValue: nextVal,
            customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
            repairSpent: (c.repairSpent || 0) + cost,
            knownDefects: (c.knownDefects || []).filter(d => d !== 'burnt_valve' && d !== 'carbon_deposit' && d !== 'valves_slack' && d !== 'lifters'),
            hidden: {
              ...(c.hidden || {}),
              valveDefects: [null, null, null, null],
              engineFault: (c.hidden?.engineFault === 'lifters') ? 'normal' : c.hidden?.engineFault
            }
          };
        }));
        showPush('ГБЦ обслужена!', 'Клапаны отрегулированы и притёрты, нагар удалён, цокот устранён!');
      };`;

const newRepairValves = `      const repairValveDefects = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        if ((player.equipment?.garageTier || 0) < 3) {
          showPush('Нужен цех 3 уровня', 'Для переборки ГБЦ требуется оборудование: «Моторный кран + сварка».');
          return;
        }

        const baseCost = car.tier === 'budget' ? 4500 : (car.tier === 'comfort' ? 12000 : 26000);
        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const cost = Math.max(2500, Math.round(baseCost * Math.max(0.4, discount) * (1 - partsDiscount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \\\`На переборку ГБЦ и регулировку клапанов требуется \\\\\${cost.toLocaleString()} ₽.\\\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - cost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.1)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + cost }));
          addBankRecord('expense', \\\`Ремонт ГБЦ (притирка и регулировка клапанов): \\\\\${car.fullName}\\\`, cost, 'repair');
          addXP(45);
          checkAchievements('auction_restorer');
          sfx.playCash();

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const nextVal = c.currentValue + Math.round(cost * 1.3);
            return {
              ...c,
              hasValveDefect: false,
              engineChecked: true,
              currentValue: nextVal,
              customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
              repairSpent: (c.repairSpent || 0) + cost,
              knownDefects: (c.knownDefects || []).filter(d => d !== 'burnt_valve' && d !== 'carbon_deposit' && d !== 'valves_slack' && d !== 'lifters'),
              hidden: {
                ...(c.hidden || {}),
                valveDefects: [null, null, null, null],
                engineFault: (c.hidden?.engineFault === 'lifters') ? 'normal' : c.hidden?.engineFault
              }
            };
          }));
          showPush('ГБЦ обслужена!', 'Клапаны отрегулированы и притёрты, нагар удалён, цокот устранён!');
        });
      };`;
if (!content.includes(oldRepairValves)) {
  throw new Error('oldRepairValves not found');
}
content = content.replace(oldRepairValves, newRepairValves);
console.log('✓ repairValveDefects wrapped');

// 2d. repairBodyPaint
const oldRepairBody = `      const repairBodyPaint = (carId, targetPartId = null) => {
  const car = garage.find(c => c.id === carId);
  if (!car) return;

  const bodyParts = car.bodyParts || getCarBodyParts(car);
  const damagedParts = Object.values(bodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');

  const partsToFix = targetPartId
    ? damagedParts.filter(p => p.id === targetPartId)
    : damagedParts;

  if (partsToFix.length === 0) {
    showPush('Кузов в норме', 'На этом автомобиле нет повреждённых элементов кузова.');
    return;
  }

  const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
  const totalCost = Math.max(
    targetPartId ? 3000 : 7000,
    Math.round(partsToFix.reduce((acc, p) => acc + (p.cost || 6000), 0) * Math.max(0.4, discount))
  );

  if (player.cash < totalCost) {
    showPush('Недостаточно денег', \`На кузовные работы (\${partsToFix.length} дет.) требуется \${totalCost.toLocaleString()} ₽.\`);
          return;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - totalCost,
          repairsCount: (p.repairsCount || 0) + 1,
          rep: Math.min(5.0, p.rep + 0.1)
        }));
        addBankRecord('expense', \`Кузовной ремонт (\${partsToFix.length} дет.): \${car.fullName}\`, totalCost, 'repair');
        addXP(40 + partsToFix.length * 10);
        checkAchievements('auction_restorer');
        sfx.playCash();

        setGarage(prev => prev.map(c => {
          if (c.id !== carId) return c;
          const nextParts = { ...(c.bodyParts || getCarBodyParts(c)) };
          const nextPaint = { ...(c.paint || {}) };
          partsToFix.forEach(p => {
            nextParts[p.id] = { ...p, status: 'factory', cost: 0, thickness: 115 };
            nextPaint[p.id] = 115;
          });
          const nextVal = c.currentValue + Math.round(totalCost * 1.25);
          return {
            ...c,
            bodyParts: nextParts,
            paint: nextPaint,
            currentValue: nextVal,
            customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
            repairSpent: (c.repairSpent || 0) + totalCost,
            knownDefects: (c.knownDefects || []).filter(d => !partsToFix.some(p => p.id === d))
          };
        }));
        showPush(
          'Кузов восстановлен!',
          targetPartId
            ? \`Деталь «\${partsToFix[0].name}» выправлена и перекрашена в заводской слой!\`
            : \`Все \${partsToFix.length} элементов кузова восстановлены в заводской слой ЛКП!\`
        );
      };`;

const newRepairBody = `      const repairBodyPaint = (carId, targetPartId = null) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const bodyParts = car.bodyParts || getCarBodyParts(car);
        const damagedParts = Object.values(bodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');

        const partsToFix = targetPartId
          ? damagedParts.filter(p => p.id === targetPartId)
          : damagedParts;

        if (partsToFix.length === 0) {
          showPush('Кузов в норме', 'На этом автомобиле нет повреждённых элементов кузова.');
          return;
        }

        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const isOutsourced = (player.equipment?.garageTier || 0) === 0;
        let totalCost = Math.max(
          targetPartId ? 2500 : 6000,
          Math.round(partsToFix.reduce((acc, p) => acc + (p?.cost || 6000), 0) * Math.max(0.4, discount) * (1 - partsDiscount))
        );
        if (isOutsourced) {
          totalCost = Math.round(totalCost * 1.40);
        }

        if (player.cash < totalCost) {
          showPush('Недостаточно денег', \`На кузовные работы (\${partsToFix.length} дет.) требуется \${totalCost.toLocaleString()} ₽.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - totalCost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.1)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + totalCost }));
          addBankRecord('expense', \`Кузовной ремонт (\${partsToFix.length} дет.): \${car.fullName}\`, totalCost, 'repair');
          addXP(40 + partsToFix.length * 10);
          checkAchievements('auction_restorer');
          sfx.playCash();

          const cleanProbed = { ...(car.probedParts || {}) };
          const cleanPaint = { ...(car.paint || {}) };
          const newBodyParts = { ...(car.bodyParts || getCarBodyParts(car)) };

          partsToFix.forEach(p => {
            cleanProbed[p.id] = '115 мкм (Fe)';
            cleanPaint[p.id] = 115;
            newBodyParts[p.id] = {
              ...p,
              thickness: 115,
              status: 'factory',
              cost: 0
            };
          });

          const remainingDamaged = Object.values(newBodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');
          const bodyKeys = ['hood', 'roof', 'trunk', 'fender_fl', 'fender_fr', 'fender_rl', 'fender_rr', 'door_fl', 'door_fr', 'door_rl', 'door_rr', 'pillar_l', 'pillar_r'];

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const updated = {
              ...c,
              paint: cleanPaint,
              probedParts: cleanProbed,
              bodyParts: newBodyParts,
              repairSpent: (c.repairSpent || 0) + totalCost,
              knownDefects: remainingDamaged.length === 0
                ? (c.knownDefects || []).filter(d => !bodyKeys.includes(d))
                : c.knownDefects
            };
            return syncCarPriceAfterRepair(updated, player.level);
          }));

          showPush(
            'Кузов восстановлен!',
            targetPartId
              ? \`Деталь «\${partsToFix[0].name}» выправлена и перекрашена в заводской слой!\`
              : \`Все \${partsToFix.length} элементов кузова восстановлены в заводской слой ЛКП!\`
          );
        });
      };`;

if (!content.includes(oldRepairBody)) {
  throw new Error('oldRepairBody not found');
}
content = content.replace(oldRepairBody, newRepairBody);
console.log('✓ repairBodyPaint wrapped');

const newRepairBody = `      const repairBodyPaint = (carId, targetPartId = null) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const bodyParts = car.bodyParts || getCarBodyParts(car);
        const damagedParts = Object.values(bodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');

        const partsToFix = targetPartId
          ? damagedParts.filter(p => p.id === targetPartId)
          : damagedParts;

        if (partsToFix.length === 0) {
          showPush('Кузов в норме', 'На этом автомобиле нет повреждённых элементов кузова.');
          return;
        }

        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const totalCost = Math.max(
          targetPartId ? 2500 : 6000,
          Math.round(partsToFix.reduce((acc, p) => acc + (p.cost || 6000), 0) * Math.max(0.4, discount) * (1 - partsDiscount))
        );

        if (player.cash < totalCost) {
          showPush('Недостаточно денег', \`На кузовные работы (\${partsToFix.length} дет.) требуется \${totalCost.toLocaleString()} ₽.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - totalCost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.1)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + totalCost }));
          addBankRecord('expense', \`Кузовной ремонт (\${partsToFix.length} дет.): \${car.fullName}\`, totalCost, 'repair');
          addXP(40 + partsToFix.length * 10);
          checkAchievements('auction_restorer');
          sfx.playCash();

          const cleanProbed = { ...(car.probedParts || {}) };
          const cleanPaint = { ...(car.paint || {}) };
          const newBodyParts = { ...(car.bodyParts || getCarBodyParts(car)) };

          partsToFix.forEach(p => {
            cleanProbed[p.id] = '115 мкм (Fe)';
            cleanPaint[p.id] = 115;
            newBodyParts[p.id] = {
              ...p,
              thickness: 115,
              status: 'factory',
              cost: 0
            };
          });

          const remainingDamaged = Object.values(newBodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');
          const bodyKeys = ['hood', 'roof', 'trunk', 'fender_fl', 'fender_fr', 'fender_rl', 'fender_rr', 'door_fl', 'door_fr', 'door_rl', 'door_rr', 'pillar_l', 'pillar_r'];

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const valueBoost = Math.round(totalCost * 1.38);
            const nextVal = c.currentValue + valueBoost;
            return {
              ...c,
              paint: cleanPaint,
              probedParts: cleanProbed,
              bodyParts: newBodyParts,
              currentValue: nextVal,
              customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
              repairSpent: (c.repairSpent || 0) + totalCost,
              knownDefects: remainingDamaged.length === 0
                ? (c.knownDefects || []).filter(d => !bodyKeys.includes(d))
                : c.knownDefects
            };
          }));

          showPush(
            'Кузов восстановлен!',
            targetPartId
              ? \`Деталь «\${partsToFix[0].name}» выправлена и перекрашена в заводской слой!\`
              : \`Все \${partsToFix.length} элементов кузова восстановлены в заводской слой ЛКП!\`
          );
        });
      };`;

if (!content.includes(oldRepairBody)) {
  throw new Error('oldRepairBody not found');
}
content = content.replace(oldRepairBody, newRepairBody);
console.log('✓ repairBodyPaint wrapped');

// 2e. repairFuelInjection
const oldRepairFuel = `      const repairFuelInjection = (carId, isUltrasound = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const baseCost = isUltrasound ? 6500 : 2800;
        const discount = 1 - (player.perks.mechanic * 0.05);
        const cost = Math.round(baseCost * Math.max(0.5, discount));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На обслуживание топливной системы требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          repairsCount: (p.repairsCount || 0) + 1,
          rep: Math.min(5.0, p.rep + 0.08)
        }));
        addBankRecord('expense', \`Чистка топливной системы (\${isUltrasound ? 'Ультразвук' : 'Промывка дросселя'}): \${car.fullName}\`, cost, 'repair');
        addXP(25);
        sfx.playCash();

        setGarage(prev => prev.map(c => {
          if (c.id !== carId) return c;
          const nextVal = c.currentValue + Math.round(cost * 1.35);
          return {
            ...c,
            hasInjectorClog: false,
            currentValue: nextVal,
            customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
            repairSpent: (c.repairSpent || 0) + cost,
            knownDefects: (c.knownDefects || []).filter(d => d !== 'fuel_system' && d !== 'injectors')
          };
        }));
        showPush(
          'Топливная система очищена!',
          isUltrasound ? 'Форсунки промыты на ультразвуковом стенде, факел распыла в норме!' : 'Дроссельная заслонка очищена, обороты стабильны!'
        );
      };`;

const newRepairFuel = `      const repairFuelInjection = (carId, isUltrasound = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const baseCost = isUltrasound ? 6500 : 2800;
        const discount = 1 - (player.perks.mechanic * 0.05);
        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);
        const cost = Math.round(baseCost * Math.max(0.5, discount) * (1 - partsDiscount));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На обслуживание топливной системы требуется \${cost.toLocaleString()} ₽.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          setPlayer(p => ({
            ...p,
            cash: p.cash - cost,
            repairsCount: (p.repairsCount || 0) + 1,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.08)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + cost }));
          addBankRecord('expense', \`Чистка топливной системы (\${isUltrasound ? 'Ультразвук' : 'Промывка дросселя'}): \${car.fullName}\`, cost, 'repair');
          addXP(25);
          sfx.playCash();

          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const nextVal = c.currentValue + Math.round(cost * 1.35);
            return {
              ...c,
              hasInjectorClog: false,
              currentValue: nextVal,
              customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
              repairSpent: (c.repairSpent || 0) + cost,
              knownDefects: (c.knownDefects || []).filter(d => d !== 'fuel_system' && d !== 'injectors')
            };
          }));
          showPush(
            'Топливная система очищена!',
            isUltrasound ? 'Форсунки промыты на ультразвуковом стенде, факел распыла в норме!' : 'Дроссельная заслонка очищена, обороты стабильны!'
          );
        });
      };`;

if (!content.includes(oldRepairFuel)) {
  throw new Error('oldRepairFuel not found');
}
content = content.replace(oldRepairFuel, newRepairFuel);
console.log('✓ repairFuelInjection wrapped');

// 2f. repairCheckEngine
const oldRepairCheck = `      const repairCheckEngine = (carId, isOriginal = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const isCarbRepair = Boolean(car.mechanicalDefect);
        if (!isCarbRepair && (!car.obdErrors || car.obdErrors.length === 0)) return;

        let cost = 0;
        let defectName = '';

        if (isCarbRepair) {
          const def = car.mechanicalDefect;
          defectName = def.name || 'Засор жиклёров карбюратора';
          cost = isOriginal ? (def.cost || 4200) : Math.round((def.cost || 4200) * 0.7);
        } else {
          const err = car.obdErrors[0];
          defectName = \`[\${err.code}] \${err.name || 'Check Engine'}\`;

          const garageTier = player.equipment.garageTier || 0;
          let discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
          if (garageTier === 1) discount *= 0.75;
          if (garageTier >= 2) discount *= 0.50;

          const tierMultipliers = {
            budget: 0.8,
            comfort: 1.3,
            business: 2.2,
            premium: 3.5,
            sport: 5.0,
            luxury: 6.0
          };
          const multiplier = tierMultipliers[car.tier] || 1.0;

          cost = Math.round(err.cost * multiplier * Math.max(0.2, discount));
          if (isOriginal) cost = Math.round(cost * 1.35);
        }

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`Нужно \${cost.toLocaleString()} ₽ на ремонт.\`);
          return;
        }

        sfx.playCash();
        const newOriginalCount = isOriginal ? (player.originalRepairsCount || 0) + 1 : (player.originalRepairsCount || 0);

        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          repairsCount: (p.repairsCount || 0) + 1,
          originalRepairsCount: newOriginalCount,
          rep: Math.min(5.0, p.rep + 0.1)
        }));

        if (isCarbRepair) {
          addBankRecord('expense', \`Ремонт [\${defectName}] \${isOriginal ? '(Ремкомплект / Мастер)' : '(Настройка в гараже)'}: \${car.fullName}\`, cost, 'repair');
        } else {
          addBankRecord('expense', \`Ремонт \${defectName} \${isOriginal ? '(Оригинал с чеками)' : ''}: \${car.fullName}\`, cost, 'repair');
        }
        addXP(30);
        checkAchievements('repair');
        if (newOriginalCount >= 3) checkAchievements('white_history');
        completeStarterQuestStep(2);

        setGarage(prev => prev.map(c => {
          if (c.id === carId) {
            if (isCarbRepair) {
              const def = c.mechanicalDefect || { cost: 4200 };
              const origBonus = isOriginal ? (0.35 + player.perks.garage_boss * 0.15) : 0.20;
              const nextVal = c.currentValue + Math.round((def.cost || 4200) * (1 + origBonus));
              return {
                ...c,
                mechanicalDefect: null,
                currentValue: nextVal,
                isOriginalServiced: isOriginal,
                repairSpent: (c.repairSpent || 0) + cost,
                customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
                knownDefects: (c.knownDefects || []).filter(d => d !== 'obd' && d !== 'mechanical_defect' && d !== 'carb_jets')
              };
            } else {
              const err = c.obdErrors[0];
              const tierMultipliers = { budget: 0.8, comfort: 1.3, business: 2.2, premium: 3.5, sport: 5.0, luxury: 6.0 };
              const multiplier = tierMultipliers[c.tier] || 1.0;
              const origBonus = isOriginal ? (0.35 + player.perks.garage_boss * 0.15) : 0.20;
              const nextVal = c.currentValue + Math.round(err.cost * multiplier * (1 + origBonus));
              return {
                ...c,
                obdErrors: [],
                currentValue: nextVal,
                isOriginalServiced: isOriginal,
                repairSpent: (c.repairSpent || 0) + cost,
                customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
                knownDefects: (c.knownDefects || []).filter(d => d !== 'obd')
              };
            }
          }
          return c;
        }));

        if (isCarbRepair) {
          showPush('Карбюратор настроен!', isOriginal ? 'Установлен новый ремкомплект жиклёров с гарантией!' : 'Жиклёры прочищены, зажигание и холостые отрегулированы!');
        } else {
          showPush('Чек устранен!', \`\${isOriginal ? 'Установлен оригинал с гарантией!' : 'Качественный ремонт завершен!'}\`);
        }
      };`;

const newRepairCheck = `      const repairCheckEngine = (carId, isOriginal = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const isCarbRepair = Boolean(car.mechanicalDefect);
        if (!isCarbRepair && (!car.obdErrors || car.obdErrors.length === 0)) return;

        let cost = 0;
        let defectName = '';

        const partsDiscount = BALANCE_CONFIG.getRepairPartsDiscount(player.mastery);

        if (isCarbRepair) {
          const def = car.mechanicalDefect;
          defectName = def.name || 'Засор жиклёров карбюратора';
          cost = isOriginal ? (def.cost || 4200) : Math.round((def.cost || 4200) * 0.7);
          cost = Math.round(cost * (1 - partsDiscount));
        } else {
          const err = car.obdErrors[0];
          defectName = \`[\${err.code}] \${err.name || 'Check Engine'}\`;

          const garageTier = player.equipment.garageTier || 0;
          let discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
          if (garageTier === 1) discount *= 0.75;
          if (garageTier >= 2) discount *= 0.50;

          const tierMultipliers = {
            budget: 0.8,
            comfort: 1.3,
            business: 2.2,
            premium: 3.5,
            sport: 5.0,
            luxury: 6.0
          };
          const multiplier = tierMultipliers[car.tier] || 1.0;

          cost = Math.round(err.cost * multiplier * Math.max(0.2, discount) * (1 - partsDiscount));
          if (isOriginal) cost = Math.round(cost * 1.35);
        }

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`Нужно \${cost.toLocaleString()} ₽ на ремонт.\`);
          return;
        }

        performAction('REPAIR_PART', () => {
          sfx.playCash();
          const newOriginalCount = isOriginal ? (player.originalRepairsCount || 0) + 1 : (player.originalRepairsCount || 0);

          setPlayer(p => ({
            ...p,
            cash: p.cash - cost,
            repairsCount: (p.repairsCount || 0) + 1,
            originalRepairsCount: newOriginalCount,
            mastery: {
              ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              repairsCount: ((p.mastery && p.mastery.repairsCount) || 0) + 1
            },
            rep: Math.min(5.0, p.rep + 0.1)
          }));
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + cost }));

          if (isCarbRepair) {
            addBankRecord('expense', \`Ремонт [\${defectName}] \${isOriginal ? '(Ремкомплект / Мастер)' : '(Настройка в гараже)'}: \${car.fullName}\`, cost, 'repair');
          } else {
            addBankRecord('expense', \`Ремонт \${defectName} \${isOriginal ? '(Оригинал с чеками)' : ''}: \${car.fullName}\`, cost, 'repair');
          }
          addXP(30);
          checkAchievements('repair');
          if (newOriginalCount >= 3) checkAchievements('white_history');
          completeStarterQuestStep(2);

          setGarage(prev => prev.map(c => {
            if (c.id === carId) {
              if (isCarbRepair) {
                const def = c.mechanicalDefect || { cost: 4200 };
                const origBonus = isOriginal ? (0.35 + player.perks.garage_boss * 0.15) : 0.20;
                const nextVal = c.currentValue + Math.round((def.cost || 4200) * (1 + origBonus));
                return {
                  ...c,
                  mechanicalDefect: null,
                  currentValue: nextVal,
                  isOriginalServiced: isOriginal,
                  repairSpent: (c.repairSpent || 0) + cost,
                  customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
                  knownDefects: (c.knownDefects || []).filter(d => d !== 'obd' && d !== 'mechanical_defect' && d !== 'carb_jets')
                };
              } else {
                const err = c.obdErrors[0];
                const tierMultipliers = { budget: 0.8, comfort: 1.3, business: 2.2, premium: 3.5, sport: 5.0, luxury: 6.0 };
                const multiplier = tierMultipliers[c.tier] || 1.0;
                const origBonus = isOriginal ? (0.35 + player.perks.garage_boss * 0.15) : 0.20;
                const nextVal = c.currentValue + Math.round(err.cost * multiplier * (1 + origBonus));
                return {
                  ...c,
                  obdErrors: [],
                  currentValue: nextVal,
                  isOriginalServiced: isOriginal,
                  repairSpent: (c.repairSpent || 0) + cost,
                  customSellingPrice: Math.max(c.customSellingPrice || 0, nextVal),
                  knownDefects: (c.knownDefects || []).filter(d => d !== 'obd')
                };
              }
            }
            return c;
          }));

          if (isCarbRepair) {
            showPush('Карбюратор настроен!', isOriginal ? 'Установлен новый ремкомплект жиклёров с гарантией!' : 'Жиклёры прочищены, зажигание и холостые отрегулированы!');
          } else {
            showPush('Чек устранен!', \`\${isOriginal ? 'Установлен оригинал с гарантией!' : 'Качественный ремонт завершен!'}\`);
          }
        });
      };`;

if (!content.includes(oldRepairCheck)) {
  throw new Error('oldRepairCheck not found');
}
content = content.replace(oldRepairCheck, newRepairCheck);
console.log('✓ repairCheckEngine wrapped');

console.log('3. Adding Detailing block to renderGarageWorkstation...');
const targetLaunchProsBlock = `{/* Блок 6: Launch PROS (по эпохам) */}`;
const detailingBlockJSX = `{/* Блок 7: Детейлинг & Полировка кузова */}
                        <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <i className="fa-solid fa-wand-magic-sparkles text-amber-400"></i>
                              <span>Детейлинг & Полировка кузова</span>
                              {targetCar.isDetailed && (
                                <span className="text-[9px] bg-amber-500/20 border border-amber-500/40 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">
                                  ЗЕРКАЛО
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {BALANCE_CONFIG.ACTIONS.DETAILING.baseEnergy}⚡ (2 500 ₽)
                            </span>
                          </div>
                          <button
                            onClick={() => handleDetailing(targetCar.id)}
                            disabled={targetCar.isDetailed}
                            className={\`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 \${targetCar.isDetailed
                              ? 'bg-amber-950/60 border border-amber-500/40 text-amber-300 cursor-default'
                              : 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white shadow-lg shadow-amber-950/30 active:scale-95'
                              }\`}
                          >
                            <i className={\`fa-solid \${targetCar.isDetailed ? 'fa-check' : 'fa-spray-can-sparkles'}\`}></i>
                            <span>
                              {targetCar.isDetailed
                                ? '✓ Автомобиль отполирован (+6% к оценке)'
                                : 'Сделать детейлинг-полировку (+6% к цене, 10⚡)'}
                            </span>
                          </button>
                        </div>

                        {/* Блок 6: Launch PROS (по эпохам) */}`;

if (!content.includes(targetLaunchProsBlock)) {
  throw new Error('targetLaunchProsBlock not found');
}
content = content.replace(targetLaunchProsBlock, detailingBlockJSX);
console.log('✓ Detailing block added to renderGarageWorkstation');

console.log('4. Adding Energy Bar & Day Button in Hub Header...');
const targetHubBalance = `                        {/* Баланс и прибыль */}
                        <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 border-t border-slate-800/60">
                          <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                            <div className="text-[10px] text-slate-400">Баланс :</div>
                            <div className="text-sm sm:text-base font-mono font-black text-emerald-400 tracking-tight truncate">
                              {(player.cash || 0).toLocaleString()} ₽
                            </div>
                          </div>
                          <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                            <div className="text-[10px] text-slate-400">Прибыль :</div>
                            <div className="text-sm sm:text-base font-mono font-black text-sky-400 tracking-tight truncate">
                              +{(player.totalProfit || 0).toLocaleString()} ₽
                            </div>
                          </div>
                        </div>`;

const newHubBalanceAndEnergy = `                        {/* Баланс и прибыль */}
                        <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 border-t border-slate-800/60">
                          <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                            <div className="text-[10px] text-slate-400">Баланс :</div>
                            <div className="text-sm sm:text-base font-mono font-black text-emerald-400 tracking-tight truncate">
                              {(player.cash || 0).toLocaleString()} ₽
                            </div>
                          </div>
                          <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                            <div className="text-[10px] text-slate-400">Прибыль :</div>
                            <div className="text-sm sm:text-base font-mono font-black text-sky-400 tracking-tight truncate">
                              +{(player.totalProfit || 0).toLocaleString()} ₽
                            </div>
                          </div>
                        </div>

                        {/* Шкала энергии / бодрости */}
                        <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold flex items-center gap-1.5 text-slate-200">
                              <span className={(player.energy || 0) <= 15 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}>⚡</span>
                              <span>Бодрость:</span>
                              <span className={\`font-mono font-black \${(player.energy || 0) <= 15 ? 'text-rose-400 animate-pulse' : (player.energy || 0) <= 40 ? 'text-amber-400' : 'text-emerald-400'}\`}>
                                {player.energy || 0} / {BALANCE_CONFIG.ENERGY.BASE_MAX}
                              </span>
                            </span>
                            <div className="flex items-center gap-2">
                              {(player.coffeeCountToday || 0) < BALANCE_CONFIG.ENERGY.COFFEE_DAILY_LIMIT && (
                                <button
                                  type="button"
                                  onClick={handleBuyCoffee}
                                  className="text-[10px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 px-2 py-0.5 rounded-lg transition active:scale-95 flex items-center gap-1"
                                  title={\`Кофе: +\${BALANCE_CONFIG.ENERGY.COFFEE_RESTORE}⚡ (\${BALANCE_CONFIG.ENERGY.COFFEE_PRICE} ₽)\`}
                                >
                                  <span>☕ Кофе ({BALANCE_CONFIG.ENERGY.COFFEE_PRICE} ₽)</span>
                                </button>
                              )}
                              {(player.energy || 0) <= 15 && (
                                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider animate-pulse">
                                  Усталость!
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-800/90 overflow-hidden p-0.5 border border-slate-700/50">
                            <div
                              className={\`h-full rounded-full transition-all duration-500 \${(player.energy || 0) <= 15
                                ? 'bg-gradient-to-r from-red-600 to-rose-500 animate-pulse shadow-lg shadow-rose-950/60'
                                : (player.energy || 0) <= 40
                                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                }\`}
                              style={{ width: \`\${Math.min(100, Math.max(0, player.energy || 0))}%\` }}
                            ></div>
                          </div>
                        </div>`;

if (!content.includes(targetHubBalance)) {
  throw new Error('targetHubBalance not found');
}
content = content.replace(targetHubBalance, newHubBalanceAndEnergy);
console.log('✓ Energy bar added to Hub Profile');

// Day button
const targetDayButton = `                        <button
                          type="button"
                          onClick={handleNextDay}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs transition shadow-md shadow-indigo-600/25 flex items-center gap-1.5"
                        >
                          <span>След. день</span>
                          <i className="fa-solid fa-arrow-right text-[10px]"></i>
                        </button>`;

const newDayButton = `                        <button
                          type="button"
                          onClick={handleNextDay}
                          className={\`px-3.5 py-1.5 rounded-xl font-black text-xs transition flex items-center gap-1.5 active:scale-95 \${(player.energy || 0) === 0
                            ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/60 animate-pulse'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-indigo-600/25'
                            }\`}
                        >
                          <span>{(player.energy || 0) === 0 ? 'Лечь спать 🛏' : 'След. день'}</span>
                          <i className={\`fa-solid \${(player.energy || 0) === 0 ? 'fa-bed' : 'fa-arrow-right'} text-[10px]\`}></i>
                        </button>`;

if (!content.includes(targetDayButton)) {
  throw new Error('targetDayButton not found');
}
content = content.replace(targetDayButton, newDayButton);
console.log('✓ Day button updated with Sleep mode and indigo pulse');

console.log('5. Updating Transport ticket buttons with energy indicators...');
const targetTravelButtons = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <button
                                disabled={!c.hasFlight}
                                onClick={() => executeDirectTravel(c.name, 'plane', targetedCarId)}
                                className={\`p-2 rounded-xl transition travel-btn-plane \${!c.hasFlight
                                  ? 'bg-slate-950/40 border border-slate-800/60 opacity-40 cursor-not-allowed'
                                  : 'bg-indigo-950/70 border border-indigo-500/40 hover:bg-indigo-900 active:scale-95'
                                  }\`}
                              >
                                <div className={\`text-[10px] font-bold \${!c.hasFlight ? 'text-slate-500' : 'text-indigo-300'}\`}>
                                  ✈️ {!c.hasFlight ? 'Нет рейса' : 'Самолёт (15с)'}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">
                                  {!c.hasFlight ? '—' : \`\${c.planeCost.toLocaleString()} ₽\`}
                                </div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'train', targetedCarId)}
                                className="p-2 bg-sky-950/70 border border-sky-500/40 hover:bg-sky-900 rounded-xl active:scale-95 transition travel-btn-train"
                              >
                                <div className="text-[10px] text-sky-300 font-bold">🚆 Поезд (35с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.trainCost.toLocaleString()} ₽</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'poputka', targetedCarId)}
                                className="p-2 bg-emerald-950/70 border border-emerald-500/40 hover:bg-emerald-900 rounded-xl active:scale-95 transition travel-btn-poputka"
                              >
                                <div className="text-[10px] text-emerald-300 font-bold">🚗 Попутка (60с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.poputkaCost.toLocaleString()} ₽</div>
                              </button>
                            </div>`;

const newTravelButtons = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <button
                                disabled={!c.hasFlight}
                                onClick={() => executeDirectTravel(c.name, 'plane', targetedCarId)}
                                className={\`p-2 rounded-xl transition travel-btn-plane \${!c.hasFlight
                                  ? 'bg-slate-950/40 border border-slate-800/60 opacity-40 cursor-not-allowed'
                                  : (player.energy || 0) < 15
                                    ? 'bg-rose-950/40 border border-rose-500/40 opacity-70'
                                    : 'bg-indigo-950/70 border border-indigo-500/40 hover:bg-indigo-900 active:scale-95'
                                  }\`}
                              >
                                <div className={\`text-[10px] font-bold \${!c.hasFlight ? 'text-slate-500' : 'text-indigo-300'}\`}>
                                  ✈️ {!c.hasFlight ? 'Нет рейса' : 'Самолёт'}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">
                                  {!c.hasFlight ? '—' : \`\${c.planeCost.toLocaleString()} ₽\`}
                                </div>
                                {c.hasFlight && (
                                  <div className="text-[9px] font-mono font-bold text-indigo-400 mt-0.5">15⚡</div>
                                )}
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'train', targetedCarId)}
                                className={\`p-2 rounded-xl active:scale-95 transition travel-btn-train \${(player.energy || 0) < (c.trainEnergy || 25)
                                  ? 'bg-rose-950/40 border border-rose-500/40 opacity-70'
                                  : 'bg-sky-950/70 border border-sky-500/40 hover:bg-sky-900'
                                  }\`}
                              >
                                <div className="text-[10px] text-sky-300 font-bold">🚆 Поезд</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.trainCost.toLocaleString()} ₽</div>
                                <div className="text-[9px] font-mono font-bold text-sky-400 mt-0.5">{c.trainEnergy || 25}⚡</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'poputka', targetedCarId)}
                                className={\`p-2 rounded-xl active:scale-95 transition travel-btn-poputka \${(player.energy || 0) < (c.poputkaEnergy || 45)
                                  ? 'bg-rose-950/40 border border-rose-500/40 opacity-70'
                                  : 'bg-emerald-950/70 border border-emerald-500/40 hover:bg-emerald-900'
                                  }\`}
                              >
                                <div className="text-[10px] text-emerald-300 font-bold">🚗 Попутка</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.poputkaCost.toLocaleString()} ₽</div>
                                <div className="text-[9px] font-mono font-bold text-emerald-400 mt-0.5">{c.poputkaEnergy || 45}⚡</div>
                              </button>
                            </div>`;

if (!content.includes(targetTravelButtons)) {
  throw new Error('targetTravelButtons not found');
}
content = content.replace(targetTravelButtons, newTravelButtons);
console.log('✓ Transport ticket buttons updated with energy costs');

console.log('6. Adding ExhaustionModal and DailyReportModal JSX before end of App...');
const targetAppClosing = `                  {/* Кнопка Закрыть */}
                  <button
                    onClick={() => setDealShareModal(null)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs active:scale-95 transition"
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      );`;

const modalsJSX = `                  {/* Кнопка Закрыть */}
                  <button
                    onClick={() => setDealShareModal(null)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs active:scale-95 transition"
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            )}

            {/* МОДАЛКА УСТАЛОСТИ (EXHAUSTION MODAL) */}
            {exhaustionModal.isOpen && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in select-none">
                <div className="bg-slate-900 border border-amber-500/50 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl relative">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-2xl animate-pulse">
                      <i className="fa-solid fa-battery-empty"></i>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">Закончилась энергия!</h3>
                      <div className="text-xs text-amber-400 font-medium">
                        Нужно {exhaustionModal.requiredEnergy}⚡ на «{exhaustionModal.actionName}»
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Вы выдохлись за этот день. Чтобы восстановить силы, выпейте крепкого кофе или отправляйтесь спать — завтра вас ждут свежие лоты и финансовый отчёт!
                  </p>

                  <div className="space-y-2.5 pt-1">
                    {/* Кнопка Кофе */}
                    <button
                      onClick={handleBuyCoffee}
                      disabled={(player.coffeeCountToday || 0) >= BALANCE_CONFIG.ENERGY.COFFEE_DAILY_LIMIT || (player.cash || 0) < BALANCE_CONFIG.ENERGY.COFFEE_PRICE}
                      className={\`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition active:scale-95 \${(player.coffeeCountToday || 0) >= BALANCE_CONFIG.ENERGY.COFFEE_DAILY_LIMIT || (player.cash || 0) < BALANCE_CONFIG.ENERGY.COFFEE_PRICE
                        ? 'bg-slate-950/60 border-slate-800 opacity-50 cursor-not-allowed'
                        : 'bg-amber-950/40 border-amber-500/50 hover:bg-amber-900/40'
                        }\`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">☕</span>
                        <div>
                          <div className="text-xs font-black text-white">Выпить кофе (+{BALANCE_CONFIG.ENERGY.COFFEE_RESTORE}⚡)</div>
                          <div className="text-[10px] text-slate-400">
                            {(player.coffeeCountToday || 0) >= BALANCE_CONFIG.ENERGY.COFFEE_DAILY_LIMIT
                              ? 'Лимит 1 чашка в день исчерпан'
                              : 'Взбодриться прямо сейчас'}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-amber-400 text-xs">
                        {BALANCE_CONFIG.ENERGY.COFFEE_PRICE} ₽
                      </span>
                    </button>

                    {/* Видеореклама под консервацией */}
                    {BALANCE_CONFIG.ENERGY.ADS_ENABLED && (
                      <button
                        onClick={handleWatchAdForEnergy}
                        className="w-full p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/50 hover:bg-indigo-900/40 text-left flex items-center justify-between transition active:scale-95"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🥤</span>
                          <div>
                            <div className="text-xs font-black text-white">Энергетик (+{BALANCE_CONFIG.ENERGY.AD_ENERGY_RESTORE}⚡)</div>
                            <div className="text-[10px] text-slate-400">За просмотр ролика спонсора</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-indigo-400 text-xs">0 ₽</span>
                      </button>
                    )}

                    {/* Лечь спать */}
                    <button
                      onClick={handleNightTransition}
                      className="w-full p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 active:scale-95 transition"
                    >
                      <i className="fa-solid fa-bed text-sm"></i>
                      <span>Лечь спать (Бесплатно, 100⚡)</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setExhaustionModal(prev => ({ ...prev, isOpen: false }))}
                    className="w-full py-2 text-center text-xs font-bold text-slate-400 hover:text-white transition"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}

            {/* МОДАЛКА НОЧНОГО ОТЧЁТА (DAILY REPORT MODAL — «ЧЕК ПЕРЕКУПА») */}
            {dailyReportModal.isOpen && (
              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in select-none overflow-y-auto">
                <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl relative my-auto">
                  {/* Шапка чека */}
                  <div className="text-center space-y-1 border-b border-slate-800 pb-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[10px] font-black uppercase tracking-wider">
                      <i className="fa-solid fa-receipt"></i>
                      <span>Чек перекупа • День {dailyReportModal.day}</span>
                    </div>
                    <h2 className="text-lg font-black text-white tracking-tight">Суточный финансовый аудит</h2>
                    <p className="text-[11px] text-slate-400">Итоги активности за прошедшие сутки</p>
                  </div>

                  {/* Сетка ключевых показателей */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Осмотры</div>
                      <div className="font-mono font-black text-sky-400 text-sm mt-0.5">
                        {dailyReportModal.stats.inspectionsCount || 0}
                      </div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Энергия</div>
                      <div className="font-mono font-black text-amber-400 text-sm mt-0.5">
                        {dailyReportModal.stats.energySpent || 0}⚡
                      </div>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Опыт</div>
                      <div className="font-mono font-black text-emerald-400 text-sm mt-0.5">
                        +{dailyReportModal.stats.xpGained || 0} XP
                      </div>
                    </div>
                  </div>

                  {/* Карточка Сделка дня (если была продажа) */}
                  {dailyReportModal.stats.bestDeal && (
                    <div className="p-3 bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/40 border border-amber-500/40 rounded-2xl space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-black text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <i className="fa-solid fa-trophy"></i> Сделка дня
                        </span>
                        <span className="font-mono font-bold text-emerald-400">
                          +{dailyReportModal.stats.bestDeal.profit.toLocaleString()} ₽
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white truncate">
                        {dailyReportModal.stats.bestDeal.carName}
                      </div>
                      <div className="text-[10px] text-slate-400 flex justify-between">
                        <span>Куплен: {dailyReportModal.stats.bestDeal.buyPrice.toLocaleString()} ₽</span>
                        <span>Продан: {dailyReportModal.stats.bestDeal.salePrice.toLocaleString()} ₽</span>
                      </div>
                    </div>
                  )}

                  {/* Сводка доходов и расходов */}
                  <div className="space-y-2 text-xs">
                    {/* Доходы */}
                    <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                      <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                        Доходы суток:
                      </div>
                      <div className="flex justify-between text-slate-300 text-[11px]">
                        <span>Продажи на авторынке ({dailyReportModal.stats.carsSold || 0} шт.):</span>
                        <span className="font-mono font-bold text-emerald-400">
                          +{dailyReportModal.stats.carSalesRevenue.toLocaleString()} ₽
                        </span>
                      </div>
                      {dailyReportModal.stats.freelanceEarnings > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Выездной подбор (Фриланс):</span>
                          <span className="font-mono font-bold text-emerald-400">
                            +{dailyReportModal.stats.freelanceEarnings.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      {dailyReportModal.overnight.blogIncome > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Реклама в АвтоБлоге:</span>
                          <span className="font-mono font-bold text-emerald-400">
                            +{dailyReportModal.overnight.blogIncome.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-white pt-1 border-t border-emerald-500/20 text-xs">
                        <span>Итого доходы:</span>
                        <span className="font-mono text-emerald-300">
                          +{dailyReportModal.summary.totalIncome.toLocaleString()} ₽
                        </span>
                      </div>
                    </div>

                    {/* Расходы */}
                    <div className="p-3 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1.5">
                      <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                        Расходы суток:
                      </div>
                      {dailyReportModal.stats.carPurchaseCosts > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Покупка авто ({dailyReportModal.stats.carsBought || 0} шт.):</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.stats.carPurchaseCosts.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      {dailyReportModal.stats.repairCosts > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Ремонт и детейлинг:</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.stats.repairCosts.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      {dailyReportModal.stats.travelCosts > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Межгород (Билеты):</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.stats.travelCosts.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      {dailyReportModal.stats.coffeeCosts > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Кофе и бодрость:</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.stats.coffeeCosts.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-300 text-[11px]">
                        <span>Аренда гаража:</span>
                        <span className="font-mono font-bold text-rose-400">
                          -{dailyReportModal.overnight.rent.toLocaleString()} ₽
                        </span>
                      </div>
                      {dailyReportModal.overnight.holdingFee > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Простой авто в гараже:</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.overnight.holdingFee.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      {dailyReportModal.overnight.loanInterest > 0 && (
                        <div className="flex justify-between text-slate-300 text-[11px]">
                          <span>Проценты по кредиту (0.8%):</span>
                          <span className="font-mono font-bold text-rose-400">
                            -{dailyReportModal.overnight.loanInterest.toLocaleString()} ₽
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-white pt-1 border-t border-rose-500/20 text-xs">
                        <span>Итого расходы:</span>
                        <span className="font-mono text-rose-300">
                          -{dailyReportModal.summary.totalExpenses.toLocaleString()} ₽
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Итоговое сальдо суток */}
                  <div className={\`p-3.5 rounded-2xl border flex items-center justify-between shadow-lg \${dailyReportModal.summary.netDayProfit >= 0
                    ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-emerald-500/50'
                    : 'bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 border-rose-500/50'
                    }\`}>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-black">Сальдо за сутки:</div>
                      <div className={\`text-base font-black font-mono \${dailyReportModal.summary.netDayProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}\`}>
                        {dailyReportModal.summary.netDayProfit >= 0 ? '+' : ''}{dailyReportModal.summary.netDayProfit.toLocaleString()} ₽
                      </div>
                    </div>
                    <div className={\`px-2.5 py-1 rounded-xl text-xs font-black \${dailyReportModal.summary.netDayProfit >= 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }\`}>
                      {dailyReportModal.summary.netDayProfit >= 0 ? 'ПРИБЫЛЬ 📈' : 'УБЫТОК 📉'}
                    </div>
                  </div>

                  {/* Кнопка закрытия модалки чека */}
                  <button
                    onClick={() => setDailyReportModal(prev => ({ ...prev, isOpen: false }))}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 active:scale-95 shadow-xl shadow-indigo-600/30 transition"
                  >
                    <span>Встретить рассвет (День {dailyReportModal.day + 1})</span>
                    <i className="fa-solid fa-sun text-amber-300"></i>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      );`;

if (!content.includes(targetAppClosing)) {
  throw new Error('targetAppClosing not found');
}
content = content.replace(targetAppClosing, modalsJSX);
console.log('✓ ExhaustionModal and DailyReportModal added to index.html');

console.log('7. Validating with Babel parser...');
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  throw new Error('Script tag not found');
}

const ast = parser.parse(scriptMatch[1], {
  sourceType: 'module',
  plugins: ['jsx']
});
console.log('✓ Babel AST parsed cleanly! Total top-level body statements:', ast.program.body.length);

// Ensure no BOM
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

fs.writeFileSync('index.html', content.replace(/\n/g, '\r\n'), 'utf8');
console.log('✓ index.html successfully written! File size:', fs.statSync('index.html').size);
