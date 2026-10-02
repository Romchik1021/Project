const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

console.log('Original content length:', content.length);

// 1. Update getMarkupAnalysis
const oldMarkupFunc = `    function getMarkupAnalysis(car, sellingPrice, baseCost, playerLevel = 1) {
      const effectiveCost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || Number(car?.askingPrice) || 50000);
      const maxMarkupPct = getMaxMarkupForTier(car?.tier || car?.category || 'budget', playerLevel);
      
      const minSellFloor = Math.round((effectiveCost * 0.70) / 1000) * 1000;
      const maxAllowedRub = Math.round((effectiveCost * (1 + maxMarkupPct / 100)) / 1000) * 1000;
      
      if (!sellingPrice || sellingPrice <= 0) {
        return { pct: 0, status: 'empty', label: 'Укажите цену', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }

      const pct = Math.round(((sellingPrice - effectiveCost) / effectiveCost) * 100);

      if (sellingPrice < minSellFloor) {
        return { pct, status: 'below_floor', label: 'Слишком дешево (подозрение в утиле)', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (sellingPrice > maxAllowedRub) {
        return { pct, status: 'overpriced', label: \`⚠️ Завышена (>+\${maxMarkupPct}%) — лот зависнет\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (pct < 0) {
        return { pct, status: 'loss', label: \`В минус (\${pct}%) / Быстрый сброс\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (pct <= 5) {
        return { pct, status: 'fast', label: 'Быстрый выкуп со скидкой', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (pct <= maxMarkupPct * 0.6) {
        return { pct, status: 'market', label: \`Рыночная цена (+\${pct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      return { pct, status: 'great', label: \`Максимальный навар (+\${pct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
    }`;

const newMarkupFunc = `    function getMarkupAnalysis(car, sellingPrice, baseCost, playerLevel = 1) {
      const effectiveCost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || Number(car?.askingPrice) || 50000);
      const marketVal = Math.max(1000, Number(car?.currentValue || car?.marketValue || car?.govPrice) || effectiveCost);
      // Для контейнерных конфискатов, аукционов и джекпотов референсная цена рассчитывается от честного рынка, 
      // чтобы игрок мог продавать выигранные авто по их реальной рыночной стоимости
      const referenceVal = Math.max(effectiveCost, marketVal);
      const maxMarkupPct = getMaxMarkupForTier(car?.tier || car?.category || 'budget', playerLevel);
      
      const minSellFloor = Math.round((Math.min(effectiveCost, marketVal * 0.70) * 0.70) / 1000) * 1000;
      const maxAllowedRub = Math.round((referenceVal * (1 + maxMarkupPct / 100)) / 1000) * 1000;
      
      if (!sellingPrice || sellingPrice <= 0) {
        return { pct: 0, marketDiffPct: 0, status: 'empty', label: 'Укажите цену', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }

      const costRoiPct = Math.round(((sellingPrice - effectiveCost) / effectiveCost) * 100);
      const marketDiffPct = Math.round(((sellingPrice - marketVal) / marketVal) * 100);

      if (sellingPrice < minSellFloor) {
        return { pct: costRoiPct, marketDiffPct, status: 'below_floor', label: 'Слишком дешево (подозрение в утиле)', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (sellingPrice > maxAllowedRub) {
        return { pct: costRoiPct, marketDiffPct, status: 'overpriced', label: \`⚠️ Завышена (>+\${maxMarkupPct}% к рынку) — лот зависнет\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (sellingPrice < effectiveCost) {
        return { pct: costRoiPct, marketDiffPct, status: 'loss', label: \`В минус (\${costRoiPct}%) / Быстрый сброс\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }

      // Для автомобилей с большой разницей между покупкой и рынком (контейнеры, джекпоты, капсулы):
      const isHighSpreadCar = marketVal > effectiveCost * 1.25;

      if (isHighSpreadCar) {
        if (marketDiffPct <= -25) {
          return { pct: costRoiPct, marketDiffPct, status: 'fast', label: \`Горячий сброс ниже рынка (\${marketDiffPct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
        }
        if (marketDiffPct <= 0) {
          return { pct: costRoiPct, marketDiffPct, status: 'market', label: \`Рыночная цена (\${marketDiffPct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
        }
        if (marketDiffPct <= maxMarkupPct * 0.6) {
          return { pct: costRoiPct, marketDiffPct, status: 'great', label: \`Навар к рынку (+\${marketDiffPct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
        }
        return { pct: costRoiPct, marketDiffPct, status: 'great', label: \`Максимальный навар (+\${marketDiffPct}% к рынку)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }

      if (costRoiPct <= 5) {
        return { pct: costRoiPct, marketDiffPct, status: 'fast', label: 'Быстрый выкуп со скидкой', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      if (costRoiPct <= maxMarkupPct * 0.6) {
        return { pct: costRoiPct, marketDiffPct, status: 'market', label: \`Рыночная цена (+\${costRoiPct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
      }
      return { pct: costRoiPct, marketDiffPct, status: 'great', label: \`Максимальный навар (+\${costRoiPct}%)\`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
    }`;

// 2. Update calculateDealExposure
const oldExposureFunc = `    function calculateDealExposure(car, sellingPrice, baseCost) {
      const cost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || 50000);
      const markupPct = ((sellingPrice - cost) / cost) * 100;
      
      let baseWaitSeconds = 45;
      const tier = car?.tier || car?.category || 'budget';

      // Базовое время экспозиции по классам
      const tierTimeMultiplier = {
        budget: 0.6,   // Бюджетки разбирают быстрее всего
        comfort: 1.0,
        business: 1.4,
        premium: 1.5,
        sport: 1.8,    // Требует энтузиаста
        luxury: 2.8    // Капитал заморожен дольше
      }[tier] || 1.0;

      if (markupPct <= 0) {
        baseWaitSeconds = 12; // Мгновенный слив (10-25 сек)
      } else if (markupPct <= 10) {
        baseWaitSeconds = 35; // Рыночная цена (45-90 сек)
      } else if (markupPct <= 25) {
        baseWaitSeconds = 70;
      } else {
        baseWaitSeconds = 140; // Максимальная наценка (150-300 сек с риском зависания)
      }

      // Штраф, если с машины сняли ништяки (-35% к скорости продажи)
      let penaltyMultiplier = 1.0;
      if (car?.mods?.audioStripped || car?.mods?.wheelsStripped || car?.strippedMods?.includes('sub') || car?.strippedMods?.includes('wheels')) {
        penaltyMultiplier += 0.35; // +35% к времени ожидания
      }

      const estimatedSeconds = Math.round(baseWaitSeconds * tierTimeMultiplier * penaltyMultiplier);

      return {
        estimatedSeconds,
        callChancePerTick: Math.min(0.85, (1 / (estimatedSeconds * 0.4))),
        isFrozen: markupPct > getMaxMarkupForTier(tier)
      };
    }`;

const newExposureFunc = `    function calculateDealExposure(car, sellingPrice, baseCost) {
      const cost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || 50000);
      const marketVal = Math.max(1000, Number(car?.currentValue || car?.marketValue || car?.govPrice) || cost);
      
      // Покупатели оценивают наценку относительно реального рынка автомобиля, а не цены аукционного билета
      const marketMarkupPct = ((sellingPrice - marketVal) / marketVal) * 100;
      const costMarkupPct = ((sellingPrice - cost) / cost) * 100;
      const effectiveMarkup = (cost > marketVal) ? Math.max(marketMarkupPct, costMarkupPct) : marketMarkupPct;
      
      let baseWaitSeconds = 45;
      const tier = car?.tier || car?.category || 'budget';

      // Базовое время экспозиции по классам
      const tierTimeMultiplier = {
        budget: 0.6,   // Бюджетки разбирают быстрее всего
        comfort: 1.0,
        business: 1.4,
        premium: 1.5,
        sport: 1.8,    // Требует энтузиаста
        luxury: 2.8    // Капитал заморожен дольше
      }[tier] || 1.0;

      if (effectiveMarkup <= -15) {
        baseWaitSeconds = 12; // Мгновенный слив (10-25 сек)
      } else if (effectiveMarkup <= 0) {
        baseWaitSeconds = 25; // Честный рынок (20-40 сек)
      } else if (effectiveMarkup <= 10) {
        baseWaitSeconds = 50; // Небольшая наценка к рынку (40-80 сек)
      } else if (effectiveMarkup <= 25) {
        baseWaitSeconds = 90; // Высокая цена (80-150 сек)
      } else {
        baseWaitSeconds = 180; // Предельная цена с риском зависания
      }

      // Штраф, если с машины сняли ништяки (-35% к скорости продажи)
      let penaltyMultiplier = 1.0;
      if (car?.mods?.audioStripped || car?.mods?.wheelsStripped || car?.strippedMods?.includes('sub') || car?.strippedMods?.includes('wheels')) {
        penaltyMultiplier += 0.35; // +35% к времени ожидания
      }

      const estimatedSeconds = Math.round(baseWaitSeconds * tierTimeMultiplier * penaltyMultiplier);
      const maxMarkupPct = getMaxMarkupForTier(tier);

      return {
        estimatedSeconds,
        callChancePerTick: Math.min(0.85, (1 / (estimatedSeconds * 0.4))),
        isFrozen: effectiveMarkup > maxMarkupPct
      };
    }`;

// 3. Update migratedGarage in save loading
const oldMigrateSnippet = `                const baseCost = (migratedCar.buyPrice || Math.round(migratedCar.currentValue * 0.85)) + (migratedCar.repairSpent || 0);
                const savedPrice = Number(migratedCar.customSellingPrice);
                const maxAllowedRub = getMarkupAnalysis(migratedCar, migratedCar.currentValue, baseCost, p.player?.level || 1).maxAllowedRub;
                return {
                  ...migratedCar,
                  customSellingPrice: savedPrice > 0 ? Math.min(savedPrice, maxAllowedRub) : Math.round((migratedCar.currentValue * 1.15) / 1000) * 1000
                };`;

const newMigrateSnippet = `                const baseCost = (migratedCar.buyPrice || Math.round(migratedCar.currentValue * 0.85)) + (migratedCar.repairSpent || 0);
                const marketVal = Number(migratedCar.currentValue || migratedCar.marketValue || migratedCar.govPrice) || baseCost;
                const savedPrice = Number(migratedCar.customSellingPrice);
                const maxAllowedRub = getMarkupAnalysis(migratedCar, marketVal, baseCost, p.player?.level || 1).maxAllowedRub;

                // Исправление бага заниженной цены: если цена авто была принудительно зажата старым лимитом от цены билета (например, 1 008 000 ₽ при рынке 3 600 000 ₽)
                const isSquashedByBug = savedPrice > 0 && marketVal >= 500000 && savedPrice < marketVal * 0.70 && marketVal > baseCost * 1.35;
                const effectiveSellingPrice = (savedPrice > 0 && !isSquashedByBug)
                  ? Math.min(savedPrice, maxAllowedRub)
                  : Math.round((marketVal * 1.0) / 1000) * 1000;
                return {
                  ...migratedCar,
                  customSellingPrice: effectiveSellingPrice
                };`;

// 4. Update Pavel buyer archetype offer logic
const oldPavelOffer = `offer: Math.round(safeAskingBase * (analysis.pct > 25 ? 0.90 : 1.01)),`;
const newPavelOffer = `offer: Math.round(safeAskingBase * ((analysis.marketDiffPct !== undefined ? analysis.marketDiffPct > 15 : analysis.pct > 25) ? 0.90 : 1.01)),`;

// 5. Update applyQuickMarkup
const oldQuickMarkup = `      const applyQuickMarkup = (car, markupType) => {
        sfx.playTap();
        const base = (car.buyPrice || Math.round(car.currentValue * 0.85)) + (car.repairSpent || 0);
        const market = car.currentValue || car.marketValue || Math.round(base * 1.15);
        const analysis = getMarkupAnalysis(car, base, base, player.level);
        const maxRub = analysis.maxAllowedRub;

        let targetPrice = base;
        if (markupType === 'cost') {
          targetPrice = base;
        } else if (markupType === 'plus20') {
          targetPrice = Math.min(maxRub, Math.round((base * 1.20) / 1000) * 1000);
        } else if (markupType === 'market') {
          const rawMarket = Math.round(market / 1000) * 1000;
          if (rawMarket < maxRub && rawMarket > base) {
            targetPrice = rawMarket;
          } else {
            targetPrice = Math.round((maxRub * 0.86) / 1000) * 1000;
          }
          if (targetPrice >= maxRub) {
            targetPrice = Math.max(base, Math.round((maxRub * 0.88) / 1000) * 1000);
          }
        } else if (markupType === 'max') {
          targetPrice = maxRub;
        }

        setGarage(prev => prev.map(c => c.id === car.id ? { ...c, customSellingPrice: targetPrice } : c));
      };`;

const newQuickMarkup = `      const applyQuickMarkup = (car, markupType) => {
        sfx.playTap();
        const base = (car.buyPrice || Math.round(car.currentValue * 0.85)) + (car.repairSpent || 0);
        const market = car.currentValue || car.marketValue || Math.round(base * 1.15);
        const analysis = getMarkupAnalysis(car, market, base, player.level);
        const maxRub = analysis.maxAllowedRub;

        let targetPrice = base;
        if (markupType === 'cost') {
          targetPrice = Math.round(base / 1000) * 1000;
        } else if (markupType === 'plus20') {
          targetPrice = Math.min(maxRub, Math.round((base * 1.20) / 1000) * 1000);
        } else if (markupType === 'market') {
          targetPrice = Math.min(maxRub, Math.max(1000, Math.round(market / 1000) * 1000));
        } else if (markupType === 'max') {
          targetPrice = maxRub;
        }

        setGarage(prev => prev.map(c => c.id === car.id ? { ...c, customSellingPrice: targetPrice } : c));
      };`;

// 6. Update boot save healing (around line 5720)
const oldBootGarage = `            const val = Number(c.currentValue || c.askingPrice || c.govPrice) || 50000;
            return {
              ...c,
              city: c.city === 'Подмосковье' ? 'Подольск' : (c.city || 'Москва'),
              currentCity: c.currentCity === 'Подмосковье' ? 'Подольск' : (c.currentCity || c.city || 'Москва'),
              currentValue: val,
              customSellingPrice: Number(c.customSellingPrice) || Math.round(val * 1.15),
              askingPrice: Number(c.askingPrice) || val
            };`;

const newBootGarage = `            const val = Number(c.currentValue || c.askingPrice || c.govPrice) || 50000;
            const buyP = Number(c.buyPrice) || val;
            const sPrice = Number(c.customSellingPrice) || 0;
            const isSquashed = sPrice > 0 && val >= 500000 && sPrice < val * 0.70 && val > buyP * 1.35;
            const customPrice = isSquashed ? Math.round(val) : (sPrice || Math.round(val * 1.15));
            return {
              ...c,
              city: c.city === 'Подмосковье' ? 'Подольск' : (c.city || 'Москва'),
              currentCity: c.currentCity === 'Подмосковье' ? 'Подольск' : (c.currentCity || c.city || 'Москва'),
              currentValue: val,
              customSellingPrice: customPrice,
              askingPrice: Number(c.askingPrice) || val
            };`;

// 7. Update useState garage initialization (around line 9610)
const oldInitialGarage = `                const safeVal = Number(car.currentValue || car.askingPrice || car.govPrice || car.marketValue) || 50000;
                return {
                  ...car,
                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: Number(car.customSellingPrice) || Math.round(safeVal * 1.15),
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };`;

const newInitialGarage = `                const safeVal = Number(car.currentValue || car.askingPrice || car.govPrice || car.marketValue) || 50000;
                const safeBuy = Number(car.buyPrice) || safeVal;
                const savedP = Number(car.customSellingPrice) || 0;
                const isSquashed = savedP > 0 && safeVal >= 500000 && savedP < safeVal * 0.70 && safeVal > safeBuy * 1.35;
                const customPrice = isSquashed ? Math.round(safeVal) : (savedP || Math.round(safeVal * 1.15));
                return {
                  ...car,
                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: customPrice,
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };`;

function normalize(str) {
  return str.replace(/\r\n/g, '\n');
}

let normContent = normalize(content);

function replaceExact(source, find, repl, name) {
  const normFind = normalize(find);
  const normRepl = normalize(repl);
  if (!source.includes(normFind)) {
    console.error(`FAIL: Could not find target for ${name}`);
    return source;
  }
  console.log(`SUCCESS: Replaced ${name}`);
  return source.replace(normFind, normRepl);
}

normContent = replaceExact(normContent, oldMarkupFunc, newMarkupFunc, 'getMarkupAnalysis');
normContent = replaceExact(normContent, oldExposureFunc, newExposureFunc, 'calculateDealExposure');
normContent = replaceExact(normContent, oldMigrateSnippet, newMigrateSnippet, 'migratedGarage');
normContent = replaceExact(normContent, oldPavelOffer, newPavelOffer, 'pavelOffer');
normContent = replaceExact(normContent, oldQuickMarkup, newQuickMarkup, 'applyQuickMarkup');
normContent = replaceExact(normContent, oldBootGarage, newBootGarage, 'bootGarageHealing');
normContent = replaceExact(normContent, oldInitialGarage, newInitialGarage, 'initialGarageHealing');

// Restore CRLF for Windows consistency
const finalContent = normContent.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('Successfully wrote updated index.html! New length:', finalContent.length);
