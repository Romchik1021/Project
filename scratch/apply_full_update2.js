const fs = require('fs');
const parser = require('@babel/parser');

function applyFullUpdate() {
  let content = fs.readFileSync('index.html', 'utf8');

  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.slice(1);
    console.log('Stripped BOM from input.');
  }

  // --- Step 2: Player state defaults & localStorage ---
  console.log('Applying Step 2: player defaults & localStorage...');
  
  // In defaultPlayer:
  const defaultPlayerTarget = /containerCooldownUntilDay:\s*0,/;
  if (!defaultPlayerTarget.test(content)) {
    throw new Error('containerCooldownUntilDay: 0 not found in defaultPlayer');
  }
  const defaultPlayerAdditions = `containerCooldownUntilDay: 0,
          energy: 100,
          coffeeCountToday: 0,
          energyDrinksToday: 0,
          mastery: { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 },`;
  content = content.replace(defaultPlayerTarget, defaultPlayerAdditions);

  // In localStorage loaded state:
  const loadedPlayerTarget = /endgameGoal:\s*p\.endgameGoal\s*\|\|\s*'monopoly'/;
  if (!loadedPlayerTarget.test(content)) {
    throw new Error('endgameGoal: p.endgameGoal || \'monopoly\' not found in loaded player');
  }
  const loadedPlayerAdditions = `endgameGoal: p.endgameGoal || 'monopoly',
                energy: p.energy !== undefined ? Math.max(0, Math.min(BALANCE_CONFIG.ENERGY.BASE_MAX, Number(p.energy))) : 100,
                coffeeCountToday: Number(p.coffeeCountToday) || 0,
                energyDrinksToday: Number(p.energyDrinksToday) || 0,
                mastery: {
                  inspectionsCount: Number(p.mastery?.inspectionsCount) || 0,
                  bargainsCount: Number(p.mastery?.bargainsCount) || 0,
                  repairsCount: Number(p.mastery?.repairsCount) || 0
                }`;
  content = content.replace(loadedPlayerTarget, loadedPlayerAdditions);

  // --- Step 2 & 3: Add dailyStats, modals, performAction, coffee, watchAd ---
  console.log('Adding state variables & guard functions...');
  const afterPlayerStateTarget = /const \[marketTipIdx, setMarketTipIdx\] = useState\(0\);/;
  if (!afterPlayerStateTarget.test(content)) {
    throw new Error('const [marketTipIdx, setMarketTipIdx] not found');
  }

  const stateAndGuardsCode = `const [marketTipIdx, setMarketTipIdx] = useState(0);

      // Суточный ритм: статистика текущих суток (сбрасывается каждое утро)
      const initialDailyStats = {
        carsBought: 0,
        carsSold: 0,
        carPurchaseCosts: 0,
        carSalesRevenue: 0,
        bestDeal: null,
        freelanceEarnings: 0,
        repairCosts: 0,
        travelCosts: 0,
        coffeeCosts: 0,
        inspectionsCount: 0,
        energySpent: 0,
        xpGained: 0
      };
      const [dailyStats, setDailyStats] = useState(initialDailyStats);

      // Модальные окна суточного ритма и аудита
      const [exhaustionModal, setExhaustionModal] = useState({
        isOpen: false,
        requiredEnergy: 0,
        actionName: ''
      });

      const [dailyReportModal, setDailyReportModal] = useState({
        isOpen: false,
        day: 1,
        overnight: { rent: 0, holdingFee: 0, loanInterest: 0, blogIncome: 0, totalExpenses: 0, netFlow: 0 },
        stats: initialDailyStats,
        summary: { totalIncome: 0, totalExpenses: 0, netDayProfit: 0 }
      });

      // Единый Guard списания энергии (performAction)
      const performAction = (actionKey, callback) => {
        const cost = BALANCE_CONFIG.getActionEnergyCost(actionKey, player.mastery);
        const actionInfo = BALANCE_CONFIG.ACTIONS[actionKey];

        if ((player.energy || 0) < cost) {
          if (sfx?.playBuzzer) sfx.playBuzzer();
          setExhaustionModal({
            isOpen: true,
            requiredEnergy: cost,
            actionName: actionInfo?.label || 'Действие'
          });
          return false;
        }

        // Списание энергии и учет сожженных очков за сутки
        setPlayer(prev => ({
          ...prev,
          energy: Math.max(0, (prev.energy || 0) - cost)
        }));
        setDailyStats(prev => ({ ...prev, energySpent: prev.energySpent + cost }));

        if (typeof callback === 'function') callback();
        return true;
      };

      // Восполнение энергии: кофе за рубли
      const handleBuyCoffee = () => {
        const cfg = BALANCE_CONFIG.ENERGY;
        if ((player.coffeeCountToday || 0) >= cfg.COFFEE_DAILY_LIMIT) {
          showPush('Лимит', 'Одной чашки крепкого кофе в день достаточно!');
          return;
        }
        if ((player.cash || 0) < cfg.COFFEE_PRICE) {
          showPush('Нет денег', 'Не хватает на кофе!');
          return;
        }

        setPlayer(prev => ({
          ...prev,
          cash: prev.cash - cfg.COFFEE_PRICE,
          energy: Math.min(cfg.BASE_MAX, (prev.energy || 0) + cfg.COFFEE_RESTORE),
          coffeeCountToday: (prev.coffeeCountToday || 0) + 1
        }));
        setDailyStats(prev => ({ ...prev, coffeeCosts: prev.coffeeCosts + cfg.COFFEE_PRICE }));
        setExhaustionModal(prev => ({ ...prev, isOpen: false }));
        showPush('Бодрость!', \`Кофе вернул силы (+\${cfg.COFFEE_RESTORE}⚡)!\`);
        if (sfx?.playCash) sfx.playCash();
      };

      // Просмотр ролика (архитектура на будущее, скрыта в UI)
      const handleWatchAdForEnergy = () => {
        if (!BALANCE_CONFIG.ENERGY.ADS_ENABLED) return;
        // Архитектура на будущее: вызов AndroidBridge для Rewarded Ad
      };`;

  content = content.replace(afterPlayerStateTarget, stateAndGuardsCode);

  // --- Step 4 & 5: handleNightTransition and nextDay connection ---
  console.log('Adding handleNightTransition and connecting to nextDay...');
  const nextDayStartTarget = /const nextDay = \(\) => \{/;
  if (!nextDayStartTarget.test(content)) {
    throw new Error('const nextDay = () => { not found');
  }

  // Also replace old holding cost in nextDay to prevent double-charging:
  const oldHoldingCostRegex = /\/\/\s*2\.7b\.\s*Издержки владения[\s\S]*?showPush\('🏢 Издержки владения автопарком'[\s\S]*?\r?\n\s*\}/;
  if (!oldHoldingCostRegex.test(content)) {
    throw new Error('Old holding cost section in nextDay not found');
  }
  content = content.replace(oldHoldingCostRegex, `// 2.7b. Издержки владения и аренда бокса теперь рассчитываются в ночном аудите (BALANCE_CONFIG)`);

  const nightTransitionCode = `
      // Завершение суток (Ночной финансовый аудит «Чек перекупа»)
      const handleNightTransition = () => {
        setExhaustionModal(prev => ({ ...prev, isOpen: false }));

        const playerWithGarage = {
          ...player,
          garageCars: garage,
          bankLoan: player.debt || player.bankLoan || 0
        };
        const overnight = BALANCE_CONFIG.calculateOvernightDeductions(playerWithGarage);

        const totalIncome = dailyStats.carSalesRevenue + dailyStats.freelanceEarnings + overnight.blogIncome;
        const totalExpenses = dailyStats.carPurchaseCosts + dailyStats.repairCosts + 
                              dailyStats.travelCosts + dailyStats.coffeeCosts + overnight.totalExpenses;
        const netDayProfit = totalIncome - totalExpenses;

        if (overnight.rent > 0) {
          addBankRecord('expense', \`Аренда гаража (\${player.garageTier || 'бокс'})\`, overnight.rent, 'other');
        }
        if (overnight.holdingFee > 0) {
          addBankRecord('expense', \`Стоянка автопарка (\${garage.length} авто)\`, overnight.holdingFee, 'other');
        }
        if (overnight.loanInterest > 0) {
          addBankRecord('expense', \`Проценты по кредиту (0.8%)\`, overnight.loanInterest, 'other');
        }
        if (overnight.blogIncome > 0) {
          addBankRecord('income', \`Доход от блога (\${player.subscribers || 0} подписчиков)\`, overnight.blogIncome, 'other');
        }

        // Обновление состояния игрока
        setPlayer(prev => ({
          ...prev,
          cash: Math.max(0, prev.cash + overnight.netFlow),
          energy: BALANCE_CONFIG.ENERGY.BASE_MAX,
          coffeeCountToday: 0,
          energyDrinksToday: 0
        }));

        // Открытие подробного чека перекупа
        setDailyReportModal({
          isOpen: true,
          day: player.day,
          overnight,
          stats: { ...dailyStats },
          summary: { totalIncome, totalExpenses, netDayProfit }
        });

        // Очистка суточного счетчика
        setDailyStats(initialDailyStats);

        // Штатная смена суток и ротация рынка
        nextDay();

        if (sfx?.playSuccess) sfx.playSuccess();
        else if (sfx?.playCash) sfx.playCash();
      };
`;

  content = content.replace(nextDayStartTarget, nightTransitionCode + '\n      const nextDay = () => {');

  // Replace handleNextDay calling nextDay() -> handleNightTransition()
  const handleNextDayTarget = /const handleNextDay = \(\) => \{\r?\n\s*sfx\?\.playTap\?\.\(\);\r?\n\s*nextDay\(\);\r?\n\s*\};/;
  if (!handleNextDayTarget.test(content)) {
    throw new Error('handleNextDay not found');
  }
  content = content.replace(handleNextDayTarget, `const handleNextDay = () => {\r\n                sfx?.playTap?.();\r\n                handleNightTransition();\r\n              };`);

  // --- Step 4: handleInspectCar ---
  console.log('Adding handleInspectCar and wrapping inspection...');
  const beforeBuyCarTarget = /const buyCarFinal = \(skipConfirm = false\) => \{/;
  if (!beforeBuyCarTarget.test(content)) {
    throw new Error('const buyCarFinal not found');
  }

  const handleInspectCarCode = `const handleInspectCar = (car) => {
        if (!car) return;
        const isOwnCar = Boolean(garage && garage.some(g => g.id === car.id));
        if (isOwnCar) {
          setActiveCarId(car.id);
          navigateToApp('inspect');
          return;
        }

        performAction('INSPECT_CAR', () => {
          setActiveCarId(car.id);
          const carCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
          const isLocalCity = carCity === player.currentCity;
          if (isLocalCity) {
            setMarketCars(prev => prev.map(c => c.id === car.id ? { ...c, isInspected: true, inspectedAtHood: true } : c));
          }
          setPlayer(prev => ({
            ...prev,
            mastery: {
              ...(prev.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
              inspectionsCount: ((prev.mastery?.inspectionsCount) || 0) + 1
            }
          }));
          setDailyStats(prev => ({ ...prev, inspectionsCount: prev.inspectionsCount + 1 }));
          navigateToApp('inspect');
        });
      };

      `;

  content = content.replace(beforeBuyCarTarget, handleInspectCarCode + 'const buyCarFinal = (skipConfirm = false) => {');

  // Wrap buyCarFinal:
  const buyCarInnerRegex = /(const buyCarFinal = \(skipConfirm = false\) => \{\r?\n\s*if \(!tryAcquireActionLock\(400\)\) return;\r?\n\s*if \(!activeCar \|\| activeCar\.isBlocked\) return;\r?\n\s*if \(!marketCarsRef\.current\.some\(c => c\.id === activeCar\.id\)\) \{[\s\S]*?const finalPrice = activeCar\.agreedPrice \|\| activeCar\.askingPrice;)/;
  if (!buyCarInnerRegex.test(content)) {
    throw new Error('buyCarFinal inner structure not matched');
  }

  const buyCarEnergyCheck = `$1
        const dealEnergyCost = BALANCE_CONFIG.getActionEnergyCost('MAKE_DEAL', player.mastery);
        if ((player.energy || 0) < dealEnergyCost) {
          if (sfx?.playBuzzer) sfx.playBuzzer();
          setExhaustionModal({
            isOpen: true,
            requiredEnergy: dealEnergyCost,
            actionName: BALANCE_CONFIG.ACTIONS.MAKE_DEAL.label
          });
          return;
        }`;
  content = content.replace(buyCarInnerRegex, buyCarEnergyCheck);

  // In buyCarFinal when purchase succeeds:
  const buyCarSuccessRegex = /(setPlayer\(p => \(\{\r?\n\s*\.\.\.p,\r?\n\s*cash: p\.cash - finalPrice,\r?\n\s*boughtCities: updatedCities\r?\n\s*\}\)\);)/;
  if (!buyCarSuccessRegex.test(content)) {
    throw new Error('buyCarSuccess setPlayer not matched');
  }
  const buyCarSuccessReplacement = `setPlayer(p => ({
          ...p,
          energy: Math.max(0, (p.energy || 0) - dealEnergyCost),
          mastery: {
            ...(p.mastery || { inspectionsCount: 0, bargainsCount: 0, repairsCount: 0 }),
            bargainsCount: ((p.mastery?.bargainsCount) || 0) + 1
          },
          cash: p.cash - finalPrice,
          boughtCities: updatedCities
        }));
        setDailyStats(prev => ({
          ...prev,
          energySpent: prev.energySpent + dealEnergyCost,
          carsBought: prev.carsBought + 1,
          carPurchaseCosts: prev.carPurchaseCosts + finalPrice
        }));`;
  content = content.replace(buyCarSuccessRegex, buyCarSuccessReplacement);

  // Aliases for buyCar:
  const buyCarEndRegex = /(checkAchievements\('fed_network'\);\r?\n\s*\}\r?\n\s*\};)/;
  if (!buyCarEndRegex.test(content)) {
    throw new Error('buyCarEnd not matched');
  }
  content = content.replace(buyCarEndRegex, `$1\r\n      const handleBuyCar = buyCarFinal;\r\n      const handleConfirmDeal = buyCarFinal;`);

  // Wrap acceptIncomingCallFinal (sales & blog):
  const saleProfitRegex = /(const finalSafeOffer = reservedDep > 0 \? Math\.max\(0, offerPrice - reservedDep\) : offerPrice;\r?\n\s*const calculatedProfit = Math\.max\(0, offerPrice - baseCost\);)/;
  if (!saleProfitRegex.test(content)) {
    throw new Error('saleProfit in acceptIncomingCallFinal not matched');
  }
  const saleStatsAndBlog = `$1
        const thisSalePrice = offerPrice;
        const thisBuyPrice = Number(car.buyPrice) || Math.round(Number(car.currentValue || 0) * 0.85);

        // Суточный учет продаж и MVP-сделки
        const thisDeal = {
          carName: car.fullName,
          profit: calculatedProfit,
          salePrice: thisSalePrice,
          buyPrice: thisBuyPrice,
          marginPct: Math.round((calculatedProfit / Math.max(1, baseCost)) * 100)
        };
        setDailyStats(prev => {
          const isBest = !prev.bestDeal || calculatedProfit > prev.bestDeal.profit;
          return {
            ...prev,
            carsSold: prev.carsSold + 1,
            carSalesRevenue: prev.carSalesRevenue + thisSalePrice,
            bestDeal: isBest ? thisDeal : prev.bestDeal
          };
        });

        // Интеграция с АвтоБлогом: честность vs хейт
        const isDeceptiveSale = Boolean(car.mods?.checkTaped || car.mods?.elmCleared || car.hidden?.hasLegalBan || car.hidden?.hasTwistedOdo);
        if (isDeceptiveSale) {
          setPlayer(p => ({ ...p, subscribers: Math.max(0, (p.subscribers || 0) - 80) }));
          showPush('Хейт в блоге!', 'Покупатель обнаружил скрытый дефект: отписки в блоге (-80 подписчиков)!');
        } else {
          const subGain = Math.floor(30 + Math.random() * 30);
          setPlayer(p => ({ ...p, subscribers: (p.subscribers || 0) + subGain }));
          showPush('Прирост блога!', \`Честная сделка привлекла подписчиков (+\${subGain} сабов)!\`);
        }`;

  content = content.replace(saleProfitRegex, saleStatsAndBlog);

  // Alias handleSellCar after acceptIncomingCallFinal
  const saleEndRegex = /(showPush\('🎉 МАШИНА ПРОДАНА!', `Сделка закрыта![\s\S]*?\r?\n\s*\}\r?\n\s*\};)/;
  if (!saleEndRegex.test(content)) {
    throw new Error('saleEnd not matched');
  }
  content = content.replace(saleEndRegex, `$1\r\n      const handleSellCar = acceptIncomingCallFinal;`);

  // Detailing function
  const detailingCode = `
      // Детейлинг и предпродажная подготовка
      const handleDetailing = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        if (car.isDetailed) {
          showPush('Уже в блеске', 'Автомобиль уже прошел детейлинг-полировку кузова!');
          return;
        }
        const detailingPrice = 2500;
        if (player.cash < detailingPrice) {
          showPush('Недостаточно денег', \`На детейлинг требуется \${detailingPrice.toLocaleString()} ₽.\`);
          return;
        }

        performAction('DETAILING', () => {
          sfx?.playCash?.();
          setPlayer(p => ({ ...p, cash: p.cash - detailingPrice }));
          setGarage(prev => prev.map(c => c.id === carId ? {
            ...c,
            isDetailed: true,
            currentValue: Math.round(c.currentValue * 1.06),
            customSellingPrice: Math.round((c.customSellingPrice || c.currentValue) * 1.06),
            repairSpent: (c.repairSpent || 0) + detailingPrice
          } : c));
          addBankRecord('expense', \`Детейлинг и полировка: \${car.fullName}\`, detailingPrice, 'repair');
          setDailyStats(prev => ({ ...prev, repairCosts: prev.repairCosts + detailingPrice }));
          showPush('✨ Детейлинг завершен!', \`\${car.fullName} отполирован до зеркального блеска (+6% к оценке)!\`);
        });
      };
`;
  content = content.replace('const handleSellCar = acceptIncomingCallFinal;', 'const handleSellCar = acceptIncomingCallFinal;\r\n' + detailingCode);

  // In addXP: record dailyStats.xpGained
  const addXPRegex = /(const addXP = \(amount\) => \{)/;
  if (!addXPRegex.test(content)) {
    throw new Error('addXP not found');
  }
  content = content.replace(addXPRegex, `$1\r\n        setDailyStats(prev => ({ ...prev, xpGained: prev.xpGained + amount }));`);

  // In startFreelanceInspection:
  const freelanceStartRegex = /(const startFreelanceInspection = \(order\) => \{\r?\n\s*if \(order\.type === 'paint'[\s\S]*?showPush\('Неполный комплект!'[\s\S]*?return;\r?\n\s*\})/;
  if (!freelanceStartRegex.test(content)) {
    throw new Error('startFreelanceInspection start not matched');
  }
  const freelanceEnergyWrap = `$1
        const freelanceEnergy = BALANCE_CONFIG.getActionEnergyCost('FREELANCE_ORDER', player.mastery);
        if ((player.energy || 0) < freelanceEnergy) {
          if (sfx?.playBuzzer) sfx.playBuzzer();
          setExhaustionModal({
            isOpen: true,
            requiredEnergy: freelanceEnergy,
            actionName: BALANCE_CONFIG.ACTIONS.FREELANCE_ORDER.label
          });
          return;
        }
        setPlayer(prev => ({ ...prev, energy: Math.max(0, (prev.energy || 0) - freelanceEnergy) }));
        setDailyStats(prev => ({ ...prev, energySpent: prev.energySpent + freelanceEnergy }));`;
  content = content.replace(freelanceStartRegex, freelanceEnergyWrap);

  // In completeFreelanceOrder:
  const freelanceCompleteRegex = /(addBankRecord\('income', `Выездной осмотр: \$\{order\.car\}`, order\.price, 'freelance'\);)/;
  if (!freelanceCompleteRegex.test(content)) {
    throw new Error('completeFreelanceOrder bank record not matched');
  }
  content = content.replace(freelanceCompleteRegex, `$1\r\n        setDailyStats(prev => ({ ...prev, freelanceEarnings: prev.freelanceEarnings + (order.price || 0) }));`);

  // In handleBuyAuctionBox:
  const auctionBoxRegex = /(function handleBuyAuctionBox\(price\) \{[\s\S]*?if \(!tryAcquireActionLock\(400\)\) return;)/;
  if (!auctionBoxRegex.test(content)) {
    throw new Error('handleBuyAuctionBox start not matched');
  }
  const auctionBoxEnergy = `$1
        const auctionEnergy = BALANCE_CONFIG.getActionEnergyCost('AUCTION_BOX', player.mastery);
        if ((player.energy || 0) < auctionEnergy) {
          if (sfx?.playBuzzer) sfx.playBuzzer();
          setExhaustionModal({
            isOpen: true,
            requiredEnergy: auctionEnergy,
            actionName: BALANCE_CONFIG.ACTIONS.AUCTION_BOX.label
          });
          return;
        }
        setPlayer(p => ({ ...p, energy: Math.max(0, (p.energy || 0) - auctionEnergy) }));
        setDailyStats(prev => ({ ...prev, energySpent: prev.energySpent + auctionEnergy, carPurchaseCosts: prev.carPurchaseCosts + finalPrice }));`;
  content = content.replace(auctionBoxRegex, auctionBoxEnergy);

  // In executeDirectTravel:
  const travelStartRegex = /(const executeDirectTravel = \(targetCityName, mode, carIdToFocus = null\) => \{[\s\S]*?if \(dist > maxAllowedDist\) \{[\s\S]*?return;\r?\n\s*\})/;
  if (!travelStartRegex.test(content)) {
    throw new Error('executeDirectTravel start not matched');
  }
  const travelEnergyCheck = `$1
        const travelNormalizedMode = (mode === 'blabla') ? 'poputka' : mode;
        const travelType = travelNormalizedMode === 'plane' ? 'plane' : (travelNormalizedMode === 'train' ? 'train' : 'car');
        const travelReq = BALANCE_CONFIG.calculateTravel(travelType, dist);

        if ((player.energy || 0) < travelReq.energy) {
          if (sfx?.playBuzzer) sfx.playBuzzer();
          setExhaustionModal({
            isOpen: true,
            requiredEnergy: travelReq.energy,
            actionName: \`Поездка в г. \${cityObj.name} (\${travelReq.energy}⚡)\`
          });
          return;
        }`;
  content = content.replace(travelStartRegex, travelEnergyCheck);

  // In executeDirectTravel cash deduction:
  const travelDeductRegex = /(sfx\.playCash\?\.?\(\);\r?\n\s*setPlayer\(p => \(\{ \.\.\.p, cash: p\.cash - cost \}\)\);)/;
  if (!travelDeductRegex.test(content)) {
    throw new Error('executeDirectTravel setPlayer not matched');
  }
  const travelDeductReplacement = `sfx.playCash?.();
        setPlayer(p => ({
          ...p,
          cash: p.cash - cost,
          energy: Math.max(0, (p.energy || 0) - travelReq.energy)
        }));
        setDailyStats(prev => ({
          ...prev,
          energySpent: prev.energySpent + travelReq.energy,
          travelCosts: prev.travelCosts + cost
        }));`;
  content = content.replace(travelDeductRegex, travelDeductReplacement);

  // Travel alias
  content = content.replace('const executeDirectTravel =', 'const handleTravel = (targetCityName, mode, carIdToFocus = null) => executeDirectTravel(targetCityName, mode, carIdToFocus);\r\n      const executeDirectTravel =');

  // sortedCitiesForTravel energy calculations:
  const sortedCitiesRegex = /(return \{ \.\.\.city, dist, isLocked, hasFlight, planeCost, trainCost, poputkaCost \};)/;
  if (!sortedCitiesRegex.test(content)) {
    throw new Error('sortedCitiesForTravel return not matched');
  }
  const sortedCitiesEnergy = `const planeEnergy = BALANCE_CONFIG.calculateTravel('plane', dist).energy;
          const trainEnergy = BALANCE_CONFIG.calculateTravel('train', dist).energy;
          const poputkaEnergy = BALANCE_CONFIG.calculateTravel('car', dist).energy;
          return { ...city, dist, isLocked, hasFlight, planeCost, trainCost, poputkaCost, planeEnergy, trainEnergy, poputkaEnergy };`;
  content = content.replace(sortedCitiesRegex, sortedCitiesEnergy);

  // In market inspection buttons:
  console.log('Hooking handleInspectCar into market buttons...');
  const marketInspectBtnRegex = /onClick=\{\(e\) => \{\r?\n\s*e\.stopPropagation\(\);\r?\n\s*setActiveCarId\(car\.id\);\r?\n\s*if \(isLocalCity\) \{\r?\n\s*setMarketCars\(prev => prev\.map\(c => c\.id === car\.id \? \{ \.\.\.c, isInspected: true, inspectedAtHood: true \} : c\)\);\r?\n\s*\}\r?\n\s*navigateToApp\('inspect'\);\r?\n\s*\}\}/g;
  content = content.replace(marketInspectBtnRegex, `onClick={(e) => { e.stopPropagation(); handleInspectCar(car); }}`);

  const carDetailInspectBtn1 = /onClick=\{\(\) => \{\r?\n\s*setActiveCarId\(selectedCar\.id\);\r?\n\s*if \(isSelectedCarLocal\) \{\r?\n\s*setMarketCars\(prev => prev\.map\(c => c\.id === selectedCar\.id \? \{ \.\.\.c, isInspected: true, inspectedAtHood: true \} : c\)\);\r?\n\s*\}\r?\n\s*navigateToApp\('inspect'\);\r?\n\s*\}\}/g;
  content = content.replace(carDetailInspectBtn1, `onClick={() => handleInspectCar(selectedCar)}`);

  console.log('✓ Action hooks and state updates prepared.');

  // Validate AST before continuing
  const sm2 = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
  parser.parse(sm2[1], { sourceType: 'module', plugins: ['jsx'] });
  console.log('✓ AST valid after action hooks!');

  fs.writeFileSync('index.html', content, 'utf8');
  console.log('Progress written to file.');
}

applyFullUpdate();
