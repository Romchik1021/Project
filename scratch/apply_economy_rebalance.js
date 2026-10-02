const fs = require('fs');
const path = require('path');
const { NEW_CAR_TEMPLATES } = require('./new_car_templates.js');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

console.log('Original content length:', content.length);

// 1. BACKUP
fs.writeFileSync(path.join(__dirname, '..', 'index.html.bak_economy'), content, 'utf8');
console.log('✓ Created backup index.html.bak_economy');

// 2. REPLACE CAR_TEMPLATES
const carTemplatesStart = content.indexOf('const CAR_TEMPLATES = [');
if (carTemplatesStart === -1) throw new Error('CAR_TEMPLATES not found');
const carTemplatesEnd = content.indexOf('];', content.indexOf('Rewuelto', carTemplatesStart)) + 2;

const templatesStr = 'const CAR_TEMPLATES = [\n' + NEW_CAR_TEMPLATES.map(t => {
  return `      { make: '${t.make}', model: '${t.model}', category: '${t.category}', drive: '${t.drive}', years: [${t.years.join(', ')}], basePrice: ${t.basePrice}, maxPrice: ${t.maxPrice}, speed: ${t.speed}, color: '${t.color}', body: '${t.body}', svg: '${t.svg}', minLvl: ${t.minLvl} }`;
}).join(',\n') + '\n    ];';

console.log('Replacing CAR_TEMPLATES from', carTemplatesStart, 'to', carTemplatesEnd);
content = content.substring(0, carTemplatesStart) + templatesStr + content.substring(carTemplatesEnd);
console.log('✓ Replaced CAR_TEMPLATES with 105 rebalanced entries');

// 3. UPDATE getMaxMarkupForTier
const oldMarkupFunc = `function getMaxMarkupForTier(tier = 'budget', playerLevel = 1) {
      // Базовая планка: высокий % на дешевках, жесткий % на гиперкарах
      const baseMarkupByTier = {
        budget: 45,    // До 250k: быстрый оборот без гринда (+35%..+50%)
        comfort: 28,   // 280k - 850k: баланс маржи и времени (+20%..+30%)
        business: 18,  // 900k - 4.5M: высокая абсолютная сумма (+14%..+20%)
        premium: 16,   // Кроссоверы и внедорожники
        sport: 22,     // JDM и спорт: надбавка за редкость (+18%..+25%)
        luxury: 10     // 9M - 45M: защита от гиперинфляции (+7%..+12%)
      };

      const base = baseMarkupByTier[tier] || 25;
      // Прокачка уровня дает небольшой бонус к уверенности в продажах (+0.5% за уровень)
      const levelBonus = Math.min(10, Math.floor(playerLevel * 0.5));
      
      return base + levelBonus;
    }`;

const newMarkupFunc = `function getMaxMarkupForTier(tier = 'budget', playerLevel = 1) {
      // Базовая планка наценки по тирам
      const baseMarkupByTier = {
        budget: 45,    // Класс 1 (до 280k): быстрый оборот без гринда (+35%..+50%)
        comfort: 35,   // Класс 2 (300k - 950k): баланс маржи и времени
        business: 30,  // Класс 3 (1.3M - 3.2M): высокая абсолютная сумма
        premium: 28,   // Класс 4 (5M - 16M): тяжелый премиум и внедорожники
        sport: 30,     // Класс 3 Sport (1.35M - 3.2M): JDM и спорткары
        luxury: 30     // Класс 5 Luxury (40M - 75M): для 50 млн ₽ позволяет выставить до 65 млн ₽ (+30%)!
      };

      const base = baseMarkupByTier[tier] || 25;
      // Прокачка уровня дает небольшой бонус к уверенности в продажах (+0.5% за уровень)
      const levelBonus = Math.min(10, Math.floor(playerLevel * 0.5));
      
      return base + levelBonus;
    }`;

if (!content.includes(oldMarkupFunc)) {
  console.warn('oldMarkupFunc not exact match, using regex...');
  const markupRegex = /function getMaxMarkupForTier\([\s\S]*?return base \+ levelBonus;\s*\}/;
  content = content.replace(markupRegex, newMarkupFunc);
} else {
  content = content.replace(oldMarkupFunc, newMarkupFunc);
}
console.log('✓ Updated getMaxMarkupForTier');

// 4. UPDATE getMarkupAnalysis (clean 70% minSellFloor)
const oldFloorPattern = `const minSellFloor = Math.round((Math.min(effectiveCost, marketVal * 0.70) * 0.70) / 1000) * 1000;`;
const newFloorPattern = `const minSellFloor = Math.round((marketVal * 0.70) / 1000) * 1000;`;
if (content.includes(oldFloorPattern)) {
  content = content.replace(oldFloorPattern, newFloorPattern);
  console.log('✓ Updated minSellFloor in getMarkupAnalysis');
}

// 5. UPDATE CONTAINER_SHIPMENTS_TEMPLATES
const shipRegex = /const CONTAINER_SHIPMENTS_TEMPLATES = \[[\s\S]*?\];/;
const newShipmentsPattern = `const CONTAINER_SHIPMENTS_TEMPLATES = [
      {
        code: 'VLD-902',
        name: 'Дальневосточные контейнеры',
        portCity: 'Владивосток',
        portTitle: 'Морской порт «Восточный»',
        desc: 'Неоформленные контейнеры с правым рулем, спортивные JDM-седаны и японский автопром.',
        rarity: 'JDM',
        rarityColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        icon: '🇯🇵',
        ticketPrice: 800000,
        primaryClasses: ['sport', 'comfort', 'budget']
      },
      {
        code: 'SPB-415',
        name: 'Балтийские контейнеры',
        portCity: 'Санкт-Петербург',
        portTitle: 'Морской торговый порт «Балтика»',
        desc: 'Европейский конфискат: строгие немецкие седаны, универсалы и ликвидный бизнес-класс.',
        rarity: 'Евро-Бизнес',
        rarityColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        icon: '🇪🇺',
        ticketPrice: 1100000,
        primaryClasses: ['business', 'comfort', 'budget']
      },
      {
        code: 'NVR-770',
        name: 'Черноморские контейнеры',
        portCity: 'Новороссийск',
        portTitle: 'Черноморский терминал «Юг»',
        desc: 'Партия из портов Средиземноморья и Ближнего Востока: проверенные кроссоверы и седаны.',
        rarity: 'Кроссоверы & Бизнес',
        rarityColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        icon: '⚓',
        ticketPrice: 1350000,
        primaryClasses: ['business', 'comfort', 'budget']
      },
      {
        code: 'DXB-888',
        name: 'Арабские контейнеры',
        portCity: 'Владивосток',
        portTitle: 'Морской терминал «Восточный»',
        desc: 'Топовый конфискат: легендарный JDM, представительский бизнес и спорт-купе.',
        rarity: 'Топ JDM & Бизнес',
        rarityColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        icon: '🇦🇪',
        ticketPrice: 1600000,
        primaryClasses: ['sport', 'business', 'comfort']
      }
    ];`;

content = content.replace(shipRegex, newShipmentsPattern);
console.log('✓ Updated CONTAINER_SHIPMENTS_TEMPLATES');

// 6. UPDATE generateContainerAuctionBatch
const batchFuncStart = content.indexOf('function generateContainerAuctionBatch(manifest, ticketPrice) {');
if (batchFuncStart === -1) throw new Error('generateContainerAuctionBatch start not found');
const batchFuncEnd = content.indexOf('function buildContainerCarInstance(', batchFuncStart);
if (batchFuncEnd === -1) throw new Error('buildContainerCarInstance start not found');

const newBatchFunc = `function generateContainerAuctionBatch(manifest, ticketPrice) {
      const maxAllowedPool = ticketPrice * 10 * 1.20; // Жесткий лимит валовой прибыли партии: +20%

      // Допустимые пулы строго 1-3 тиров (без luxury и суперкаров > 4.5 млн)
      const allBudget = CONTAINER_AUCTION_CARS_DB.budget;
      const allComfort = CONTAINER_AUCTION_CARS_DB.comfort;
      const allBusiness = CONTAINER_AUCTION_CARS_DB.business;
      const allSport = CONTAINER_AUCTION_CARS_DB.sport;
      // Внедорожники 1-3 тиров (кроссоверы до 4.5 млн)
      const liquidCrossovers = (CONTAINER_AUCTION_CARS_DB.premium || []).filter(c =>
        !['Cube G63 Biturbo', 'Cyber Truck Offroad', 'Land Titan 300 GR', 'Cube G500 V8'].includes(\`\${c.make} \${c.model}\`) &&
        (!c.basePrice || c.basePrice <= 4500000)
      );

      function pickRand(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
      }

      // 1. Джекпот партии (1 авто): строго 2.20x - 2.80x от взноса, потолок 4.5M ₽, строго Tiers 1-3
      const jackpotMult = 2.20 + Math.random() * 0.60; // 2.20 .. 2.80
      const rawJackpotTarget = Math.round(ticketPrice * jackpotMult);
      const jackpotPrice = Math.min(rawJackpotTarget, Math.min(Math.round(ticketPrice * 2.80), 4500000));
      // Выбираем топовый лот из JDM/Sport или флагманский Business/Crossover (строго не luxury)
      const jackpotCandidates = [...allSport, ...allBusiness.slice(-4), ...liquidCrossovers.slice(-3)];
      const jackpotRaw = pickRand(jackpotCandidates);
      const jackpotCar = buildContainerCarInstance(jackpotRaw, ticketPrice, 'jackpot', jackpotPrice);

      // 2. Три окупа (3 авто): строго 1.40x - 1.50x от взноса
      const profitCars = [];
      for (let i = 0; i < 3; i++) {
        const profitMult = 1.40 + Math.random() * 0.10; // 1.40 .. 1.50
        const profitPrice = Math.min(4500000, Math.round(ticketPrice * profitMult));
        const profitPool = (manifest && manifest.primaryClasses && manifest.primaryClasses.includes('business'))
          ? [...allBusiness, ...allComfort]
          : [...allSport, ...allBusiness, ...liquidCrossovers];
        const rawCar = pickRand(profitPool);
        profitCars.push(buildContainerCarInstance(rawCar, ticketPrice, 'profit', profitPrice));
      }

      // 3. Три «в ноль» (3 авто): строго 0.95x - 1.05x от взноса
      const breakevenCars = [];
      for (let i = 0; i < 3; i++) {
        const beMult = 0.95 + Math.random() * 0.10; // 0.95 .. 1.05
        const bePrice = Math.round(ticketPrice * beMult);
        const bePool = [...allComfort, ...allBudget.slice(-4)];
        const rawCar = pickRand(bePool);
        breakevenCars.push(buildContainerCarInstance(rawCar, ticketPrice, 'breakeven', bePrice));
      }

      // 4. Три «слива» (3 авто): строго 0.55x - 0.65x от взноса
      const lossCars = [];
      for (let i = 0; i < 3; i++) {
        const lossMult = 0.55 + Math.random() * 0.10; // 0.55 .. 0.65
        const lossPrice = Math.round(ticketPrice * lossMult);
        const lossPool = [...allBudget, ...allComfort.slice(0, 4)];
        const rawCar = pickRand(lossPool);
        lossCars.push(buildContainerCarInstance(rawCar, ticketPrice, 'loss', lossPrice));
      }

      let batch = [jackpotCar, ...profitCars, ...breakevenCars, ...lossCars];

      // 5. Жесткий математический лимит доходности партии: суммарная цена всех 10 авто <= 120% от общего банка взносов
      const totalBatchSum = batch.reduce((sum, c) => sum + (c.marketValue || c.currentValue || 0), 0);
      if (totalBatchSum > maxAllowedPool) {
        const scaleFactor = maxAllowedPool / totalBatchSum;
        batch.forEach(c => {
          c.currentValue = Math.round((c.currentValue * scaleFactor) / 1000) * 1000;
          c.marketValue = Math.min(4500000, c.currentValue);
          c.govPrice = c.marketValue;
          c.askingPrice = c.marketValue;
          c.agreedPrice = c.marketValue;
          if (c.customSellingPrice) {
            c.customSellingPrice = Math.round((c.customSellingPrice * scaleFactor) / 1000) * 1000;
          }
        });
      }

      // Финальная проверка: абсолютный запрет дропа автомобилей дороже 4 500 000 ₽
      batch.forEach(c => {
        if (c.marketValue > 4500000) {
          c.marketValue = 4500000;
          c.currentValue = 4500000;
          c.govPrice = 4500000;
          c.askingPrice = 4500000;
          c.agreedPrice = 4500000;
        }
      });

      // Перемешиваем массив
      for (let i = batch.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [batch[i], batch[j]] = [batch[j], batch[i]];
      }

      // Собираем 10 контейнеров
      return batch.map((car, idx) => {
        const theme = CONTAINER_THEMES[idx % CONTAINER_THEMES.length];
        return {
          index: idx,
          number: idx + 1,
          serial: \`\${theme.code}-\${Math.floor(1000 + Math.random() * 9000)}-\${Math.floor(1 + Math.random() * 9)}\`,
          theme: theme,
          car: car,
          assignedTo: null,
          isOpened: false,
          queueNumber: null
        };
      });
    }

    `;

content = content.substring(0, batchFuncStart) + newBatchFunc + content.substring(batchFuncEnd);
console.log('✓ Updated generateContainerAuctionBatch with 3-3-3-1 distribution & 120% cap');

// 7. UPDATE buildContainerCarInstance price capping
const oldBuildPrice = `      let price;
      if (overridePrice !== null) {
        price = overridePrice;
      } else if (outcomeType === 'jackpot') {
        if (template.basePrice) {
          const conditionRatio = condition / 100;
          const randomSpread = 0.95 + Math.random() * 0.10; // +/-5% вариативность рынка
          let val = Math.round((template.basePrice * conditionRatio * randomSpread) / 10000) * 10000;
          if (template.minPrice && template.maxPrice) {
            val = Math.max(template.minPrice, Math.min(template.maxPrice, val));
          }
          price = val;
        } else {
          price = Math.round(ticketPrice * (template.mult || 5.0));
        }
      } else if (template.basePrice && (template.tier === 'luxury' || template.tier === 'premium')) {
        const conditionRatio = condition / 100;
        let val = Math.round((template.basePrice * conditionRatio) / 10000) * 10000;
        if (template.minPrice && template.maxPrice) {
          val = Math.max(template.minPrice, Math.min(template.maxPrice, val));
        }
        price = val;
      } else {
        price = Math.round(ticketPrice * template.mult);
      }`;

const newBuildPrice = `      let price;
      if (overridePrice !== null) {
        price = Math.min(4500000, overridePrice);
      } else if (outcomeType === 'jackpot') {
        price = Math.min(4500000, Math.round(ticketPrice * Math.min(2.80, template.mult || 2.5)));
      } else {
        price = Math.min(4500000, Math.round(ticketPrice * (template.mult || 1.0)));
      }`;

if (content.includes(oldBuildPrice)) {
  content = content.replace(oldBuildPrice, newBuildPrice);
  console.log('✓ Updated price calculation in buildContainerCarInstance');
} else {
  console.warn('oldBuildPrice not matched directly');
}

// 8. UPDATE GARAGE AUCTION CARS (Stage 4)
const oldJackpotCars = `            const jackpotCars = [
              { make: 'Ubermacht', model: 'W3 E30 1990', year: 1990, price: 1250000, desc: 'Коллекционная классика баварского инжиниринга. Идеальный салон и легендарный кузов!' },
              { make: 'Benefactor', model: 'S-series W140', year: 1996, price: 1350000, desc: 'Знаменитый пятилитровый «Кабан» на коже и двойных стёклах! 18 лет стоял в чехле под консервацией!' },
              { make: 'Karin', model: 'Superia A80', year: 1997, price: 1650000, desc: 'Легендарная твин-турбо ракета из Японии! Заводской спойлер, тарга, сухой гараж спас кузов от коррозии!' },
              { make: 'Vzlet', model: 'Classic 07', year: 1984, price: 540000, desc: 'Экспортный люкс в заводской упаковке СССР! Пробег всего 850 км, нетронутый хром и красный велюр!' },
              { make: 'Vulcar', model: 'Ingot 240GL', year: 1988, price: 750000, desc: 'Неубиваемый шведский универсал из гаража иностранного консульства! Родное ЛКП и велюровый салон.' },
              { make: 'Bravado', model: 'Gauntlet Classic 1970', year: 1970, price: 1450000, desc: 'Настоящий американский маслкар с V8! Завезен моряком в 80-х и укрыт брезентом на 35 лет!' }
            ];`;

const newJackpotCars = `            const jackpotCars = [
              { make: 'Ubermacht', model: 'W3 E30 1990', year: 1990, price: 1850000, desc: 'Коллекционная классика баварского инжиниринга. Идеальный салон и легендарный кузов!' },
              { make: 'Benefactor', model: 'S-series W140', year: 1996, price: 1950000, desc: 'Знаменитый пятилитровый «Кабан» на коже и двойных стёклах! 18 лет стоял в чехле под консервацией!' },
              { make: 'Karin', model: 'Superia A80', year: 1997, price: 2150000, desc: 'Легендарная твин-турбо ракета из Японии! Заводской спойлер, тарга, сухой гараж спас кузов от коррозии!' },
              { make: 'Vzlet', model: 'Classic 07', year: 1984, price: 280000, desc: 'Экспортный люкс в заводской упаковке СССР! Пробег всего 850 км, нетронутый хром и красный велюр!' },
              { make: 'Vulcar', model: 'Ingot 240GL', year: 1988, price: 750000, desc: 'Неубиваемый шведский универсал из гаража иностранного консульства! Родное ЛКП и велюровый салон.' },
              { make: 'Bravado', model: 'Gauntlet Classic 1970', year: 1970, price: 1450000, desc: 'Настоящий американский маслкар с V8! Завезен моряком в 80-х и укрыт брезентом на 35 лет!' }
            ];`;

if (content.includes(oldJackpotCars)) {
  content = content.replace(oldJackpotCars, newJackpotCars);
  console.log('✓ Updated garage auction jackpotCars');
}

// 9. UPDATE BUYER ARCHETYPES (Stage 5)
const oldMajorPattern = `          {
            name: 'Никита (Золотая молодёжь / Мажор)',
            type: 'major',
            minBudget: 2500000,
            allowedCategories: ['sport', 'luxury', 'premium'],
            offer: Math.round(safeAskingBase * 0.97),
            patience: 4,
            motive: 'Ищет броский суперкар для тусовок и понтов',
            preference: 'Звук выхлопа, эксклюзивные колеса, дерзкий вид',
            risk: 'Уйдёт, если машина покажется блеклой',
            greeting: \`«Салют! Аппарат просто пушка, выглядит люто. Если выхлоп звучит как надо и состояние огонь — переведу деньги хоть сейчас.»\`
          },
          {
            name: 'Аркадий Борисович (Солидный инвестор)',
            type: 'vip',
            minBudget: 4000000,
            allowedCategories: ['business', 'premium', 'luxury'],
            offer: Math.round(safeAskingBase * 0.99),
            patience: 3,
            motive: 'Обновляет личный представительский автопарк',
            preference: 'Максимальный комфорт, идеальный статус, только оригинальное ТО',
            risk: 'Категорически не приемлет перекупские уловки и обман',
            greeting: \`«Добрый день. Интересует ваш представительский \${car.fullName}. Если юридически безупречен и обслужен по высшему разряду — мой водитель подъедет на оформление.»\`
          }`;

const newMajorPattern = `          {
            name: 'Никита (Золотая молодёжь / Мажор)',
            type: 'major',
            minBudget: 2500000,
            maxBudget: 70000000,
            allowedCategories: ['sport', 'luxury', 'premium'],
            offer: Math.round(safeAskingBase * 0.97),
            patience: 4,
            motive: 'Ищет броский суперкар для тусовок и понтов с бюджетом до 70 млн ₽',
            preference: 'Звук выхлопа, эксклюзивные колеса, дерзкий вид',
            risk: 'Уйдёт, если машина покажется блеклой',
            greeting: \`«Салют! Аппарат просто пушка, выглядит люто. Если выхлоп звучит как надо и состояние огонь — переведу деньги хоть сейчас.»\`
          },
          {
            name: 'Аркадий Борисович (Солидный инвестор)',
            type: 'vip',
            minBudget: 4000000,
            maxBudget: 75000000,
            allowedCategories: ['business', 'premium', 'luxury'],
            offer: Math.round(safeAskingBase * 0.99),
            patience: 3,
            motive: 'Обновляет личный представительский автопарк с бюджетом до 75 млн ₽',
            preference: 'Максимальный комфорт, идеальный статус, только оригинальное ТО',
            risk: 'Категорически не приемлет перекупские уловки и обман',
            greeting: \`«Добрый день. Интересует ваш представительский \${car.fullName}. Если юридически безупречен и обслужен по высшему разряду — мой водитель подъедет на оформление.»\`
          }`;

if (content.includes(oldMajorPattern)) {
  content = content.replace(oldMajorPattern, newMajorPattern);
  console.log('✓ Updated buyer archetypes budgets (Nikita up to 70M, Arkadiy up to 75M)');
}

// 10. UPDATE DEPOSIT AMOUNT CALCULATION (Exactly 5% of actual deal price)
const oldDepositCalc1 = `        const currentCarPrice = asking || car.customSellingPrice || car.askingPrice || car.currentValue || 100000;
        const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);`;

const newDepositCalc1 = `        const currentCarPrice = asking || car.customSellingPrice || car.askingPrice || car.currentValue || 100000;
        const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 1000) * 1000);`;

if (content.includes(oldDepositCalc1)) {
  content = content.replace(oldDepositCalc1, newDepositCalc1);
  console.log('✓ Updated depositAmount calculation in incoming call (5% exact)');
}

const oldDepositCalc2 = `        const currentCarPrice = incomingCall.car ? (Number(incomingCall.car.customSellingPrice || incomingCall.car.askingPrice || incomingCall.car.currentValue) || 100000) : 100000;
        const fallbackDeposit = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);`;

const newDepositCalc2 = `        const currentCarPrice = incomingCall.car ? (Number(incomingCall.car.customSellingPrice || incomingCall.car.askingPrice || incomingCall.car.currentValue) || 100000) : 100000;
        const fallbackDeposit = Math.max(10000, Math.round((currentCarPrice * 0.05) / 1000) * 1000);`;

if (content.includes(oldDepositCalc2)) {
  content = content.replace(oldDepositCalc2, newDepositCalc2);
  console.log('✓ Updated fallbackDeposit calculation in acceptBuyerDeposit');
}

// 11. ADD DYNAMIC PRICE SLIDER IN GARAGE WORKSTATION
const garagePriceInputMarker = `<div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={targetCar.customSellingPrice !== undefined ? targetCar.customSellingPrice : ''}
                            onChange={(e) => updateGarageCustomPrice(targetCar.id, e.target.value)}
                            placeholder="Введите цену продажи ₽"
                            className="min-w-0 flex-1 bg-slate-900 border border-slate-700/80 px-3.5 py-2.5 rounded-xl font-mono font-bold text-white text-sm outline-none focus:border-amber-500 shadow-inner"
                          />`;

const garagePriceInputWithSlider = `{/* Динамический интерактивный слайдер цены продажи */}
                        <div className="space-y-1 py-1">
                          <input
                            type="range"
                            min={analysis.minSellFloor}
                            max={analysis.maxAllowedRub}
                            step={analysis.maxAllowedRub > 20000000 ? 500000 : (analysis.maxAllowedRub > 2000000 ? 50000 : 5000)}
                            value={Math.min(analysis.maxAllowedRub, Math.max(analysis.minSellFloor, Number(sellingPrice) || analysis.minSellFloor))}
                            onChange={(e) => updateGarageCustomPrice(targetCar.id, Number(e.target.value))}
                            className="w-full accent-amber-400 h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>{analysis.minSellFloor.toLocaleString()} ₽ (70% Мин)</span>
                            <span className="text-amber-400 font-bold">{Math.round((targetCar.currentValue || targetCar.marketValue || 0)).toLocaleString()} ₽ (Рынок)</span>
                            <span>{analysis.maxAllowedRub.toLocaleString()} ₽ (Макс)</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={targetCar.customSellingPrice !== undefined ? targetCar.customSellingPrice : ''}
                            onChange={(e) => updateGarageCustomPrice(targetCar.id, e.target.value)}
                            placeholder="Введите цену продажи ₽"
                            className="min-w-0 flex-1 bg-slate-900 border border-slate-700/80 px-3.5 py-2.5 rounded-xl font-mono font-bold text-white text-sm outline-none focus:border-amber-500 shadow-inner"
                          />`;

if (content.includes(garagePriceInputMarker)) {
  content = content.replace(garagePriceInputMarker, garagePriceInputWithSlider);
  console.log('✓ Added dynamic interactive price slider in Garage Workstation');
}

// 12. WRITE OUT UPDATED index.html
fs.writeFileSync(indexPath, content, 'utf8');
console.log('✓ Successfully wrote updated index.html, new length:', content.length);
