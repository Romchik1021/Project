const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

if (content.charCodeAt(0) === 0xFEFF) {
  throw new Error('UTF-8 BOM detected in input!');
}

console.log('Read index.html, length:', content.length);

function replaceExact(oldStr, newStr, name) {
  if (content.includes(oldStr)) {
    content = content.replace(oldStr, newStr);
    console.log(`✓ Applied ${name}`);
    return;
  }
  // Try CRLF / LF conversion
  const oldCrlf = oldStr.replace(/\r?\n/g, '\r\n');
  const newCrlf = newStr.replace(/\r?\n/g, '\r\n');
  if (content.includes(oldCrlf)) {
    content = content.replace(oldCrlf, newCrlf);
    console.log(`✓ Applied ${name} (CRLF)`);
    return;
  }
  const oldLf = oldStr.replace(/\r?\n/g, '\n');
  const newLf = newStr.replace(/\r?\n/g, '\n');
  if (content.includes(oldLf)) {
    content = content.replace(oldLf, newLf);
    console.log(`✓ Applied ${name} (LF)`);
    return;
  }
  throw new Error(`Failed to find target for: ${name}`);
}

// =========================================================================
// 1. Task 4: Insert generateCarRsaHistory below DEFECT_TITLES
// =========================================================================
const old_defect_titles_end = `      cylinder_scoring: 'ЦПГ: Продольные задиры в цилиндрах',
      engine_audio: 'Двигатель: Посторонний стук / шумы'
    };

    function formatDefectName(defectKey, car) {`;

const new_defect_titles_end = `      cylinder_scoring: 'ЦПГ: Продольные задиры в цилиндрах',
      engine_audio: 'Двигатель: Посторонний стук / шумы'
    };

    function generateCarRsaHistory(car) {
      if (!car) return [];
      if (car.rsaHistory && Array.isArray(car.rsaHistory) && car.rsaHistory.length > 0) return car.rsaHistory;
      if (car.accidents && Array.isArray(car.accidents) && car.accidents.length > 0) return car.accidents;

      const damagedParts = [];
      const paintObj = car.paint || {};
      Object.keys(BODY_ZONE_LABELS).forEach(key => {
        const val = paintObj[key];
        const probedVal = car.probedParts?.[key];
        const isProbedDamaged = probedVal && (
          String(probedVal).includes('Окрас') ||
          String(probedVal).includes('Шпакля') ||
          String(probedVal).includes('Шпатл') ||
          String(probedVal).includes('Врезка') ||
          String(probedVal).includes('Распил') ||
          String(probedVal).includes('шов') ||
          (parseInt(String(probedVal).replace(/\\D/g, ''), 10) || 0) > 180
        );
        const isBodyDamaged = car.hidden?.bodyCondition?.[key] === 'repainted' || car.hidden?.bodyCondition?.[key] === 'putty';
        if ((val !== undefined && val > 180) || isProbedDamaged || isBodyDamaged) {
          damagedParts.push({ key, label: BODY_ZONE_LABELS[key] });
        }
      });

      if (damagedParts.length === 0) {
        return [];
      }

      let seed = 0;
      const seedStr = String(car.id || car.plateNumber || 'rsa_seed');
      for (let i = 0; i < seedStr.length; i++) {
        seed = (seed * 31 + seedStr.charCodeAt(i)) & 0xffffffff;
      }
      const pseudoRandom = () => {
        seed = (seed * 1664525 + 1013904223) & 0xffffffff;
        return (seed >>> 0) / 4294967296;
      };

      const claims = [];
      const chunkCount = damagedParts.length > 3 && pseudoRandom() < 0.6 ? 2 : 1;
      const accidentsTypes = ['ДТП / Столкновение', 'Наезд на препятствие', 'Столкновение на перекрестке'];

      const carYear = car.year || 2015;
      const currentYear = 2025;

      if (chunkCount === 1) {
        const partsList = damagedParts.map(p => p.label).join(', ');
        const day = String(Math.floor(1 + pseudoRandom() * 28)).padStart(2, '0');
        const month = String(Math.floor(1 + pseudoRandom() * 12)).padStart(2, '0');
        const accidentYear = Math.min(currentYear, Math.max(carYear + 1, currentYear - Math.floor(pseudoRandom() * 4)));
        const baseSum = 15000 + Math.round(pseudoRandom() * 105000 / 1000) * 1000;
        claims.push({
          date: \`\${day}.\${month}.\${accidentYear}\`,
          type: accidentsTypes[Math.floor(pseudoRandom() * accidentsTypes.length)],
          parts: partsList,
          sum: \`\${baseSum.toLocaleString('ru-RU')} ₽\`
        });
      } else {
        const mid = Math.ceil(damagedParts.length / 2);
        const chunk1 = damagedParts.slice(0, mid);
        const chunk2 = damagedParts.slice(mid);

        const day1 = String(Math.floor(1 + pseudoRandom() * 28)).padStart(2, '0');
        const month1 = String(Math.floor(1 + pseudoRandom() * 12)).padStart(2, '0');
        const year1 = Math.min(currentYear, Math.max(carYear + 1, currentYear - 2));
        const sum1 = 15000 + Math.round(pseudoRandom() * 55000 / 1000) * 1000;
        claims.push({
          date: \`\${day1}.\${month1}.\${year1}\`,
          type: 'ДТП / Столкновение',
          parts: chunk1.map(p => p.label).join(', '),
          sum: \`\${sum1.toLocaleString('ru-RU')} ₽\`
        });

        const day2 = String(Math.floor(1 + pseudoRandom() * 28)).padStart(2, '0');
        const month2 = String(Math.floor(1 + pseudoRandom() * 12)).padStart(2, '0');
        const year2 = Math.min(currentYear, Math.max(year1, currentYear - 1));
        const sum2 = 15000 + Math.round(pseudoRandom() * 60000 / 1000) * 1000;
        claims.push({
          date: \`\${day2}.\${month2}.\${year2}\`,
          type: 'Наезд на препятствие',
          parts: chunk2.map(p => p.label).join(', '),
          sum: \`\${sum2.toLocaleString('ru-RU')} ₽\`
        });
      }

      return claims;
    }

    function formatDefectName(defectKey, car) {`;

replaceExact(old_defect_titles_end, new_defect_titles_end, '1. Task 4: Insert generateCarRsaHistory');

// =========================================================================
// 2. Task 5: generateCarLot damage generation (body cuts & cylinder scoring)
// =========================================================================
const old_generate_carlot_damage = `      const year = tmpl.years[Math.floor(Math.random() * tmpl.years.length)];
      const city = forceCity || CITIES_DB[Math.floor(Math.random() * CITIES_DB.length)].name;
      const govPrice = tmpl.govPrice || tmpl.maxPrice;

      const paint = {
        hood: Math.random() < 0.15 ? 580 : (Math.random() < 0.20 ? 220 : 115),
        roof: Math.random() < 0.05 ? 420 : 105,
        trunk: Math.random() < 0.12 ? 510 : (Math.random() < 0.18 ? 240 : 110),
        fender_fl: Math.random() < 0.18 ? 620 : (Math.random() < 0.25 ? 210 : 115),
        fender_fr: Math.random() < 0.18 ? 480 : (Math.random() < 0.25 ? 230 : 120),
        fender_rl: Math.random() < 0.20 ? 750 : (Math.random() < 0.30 ? 260 : 110),
        fender_rr: Math.random() < 0.20 ? 540 : (Math.random() < 0.30 ? 245 : 115),
        door_fl: Math.random() < 0.15 ? 440 : (Math.random() < 0.22 ? 215 : 125),
        door_fr: Math.random() < 0.15 ? 610 : (Math.random() < 0.22 ? 225 : 110),
        door_rl: Math.random() < 0.15 ? 490 : (Math.random() < 0.22 ? 240 : 115),
        door_rr: Math.random() < 0.15 ? 520 : (Math.random() < 0.22 ? 235 : 120),
        pillar_l: Math.random() < 0.03 ? 1200 : 100,
        pillar_r: Math.random() < 0.03 ? 1150 : 105,
      };

      const isClassicCarb = !specs.hasEcu;
      const isEV = specs.engineType === 'electric';

      const hidden = {
        hasLegalBan: Math.random() < 0.15,
        hasPledge: !!arch.tricks?.hasPledge || Math.random() < 0.18,
        hasAntifraudVin: arch.type === 'Опытный перекуп' && Math.random() < 0.25,
        hasVinMismatch: Math.random() < 0.08,
        hasEngineMismatch: isEV ? false : Math.random() < 0.10,
        hasFakeSeller: Math.random() < 0.14,
        isDuplicateTitle: Math.random() < 0.18,
        towerVinAltered: Math.random() < 0.07,
        engineNumberAltered: isEV ? false : Math.random() < 0.08,
        ownerMatches: Math.random() >= 0.14,
        engineSmoke: (isEV || isClassicCarb) ? false : Math.random() < 0.22,
        engineFault: (isEV || isClassicCarb) ? 'normal' : (Math.random() < 0.22 ? ['lifters', 'chain', 'bearing', 'rod_knock'][Math.floor(Math.random() * 4)] : 'normal'),
        cylinderScoring: isEV ? [false, false, false, false] : Array.from({ length: 4 }, () => Math.random() < 0.16),
        valveDefects: isEV ? [null, null, null, null] : Array.from({ length: 4 }, () => (Math.random() < 0.20 ? (Math.random() < 0.5 ? 'burnt_valve' : 'carbon_deposit') : null)),
        pistonCarbon: isEV ? [0, 0, 0, 0] : Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 4)),
        hasFoamSill: !!arch.tricks?.hiddenFoam,
        hasTwistedOdo: isClassicCarb ? false : !!arch.tricks?.twistedOdo,
        hasErasedErrors: isClassicCarb ? false : !!arch.tricks?.erasedErrors,
        hasMaskedSRS: isClassicCarb ? false : !!arch.tricks?.maskedSRS,
        realMileageDelta: (arch.tricks?.twistedOdo && !isClassicCarb) ? Math.floor(40000 + Math.random() * 80000) : 0,
        obdModuleDelta: (isClassicCarb || isEV) ? 0 : (arch.tricks?.twistedOdo ? Math.floor(40000 + Math.random() * 80000) : (Math.random() < 0.08 ? Math.floor(5000 + Math.random() * 25000) : 0))
      };`;

const new_generate_carlot_damage = `      const year = tmpl.years[Math.floor(Math.random() * tmpl.years.length)];
      const city = forceCity || CITIES_DB[Math.floor(Math.random() * CITIES_DB.length)].name;
      const govPrice = tmpl.govPrice || tmpl.maxPrice;

      const displayedMileage = Math.floor(45000 + Math.random() * 195000);
      const carAge = Math.max(1, 2026 - year);

      // Кузов: для бюджетных авто (до 300 000 ₽) базовый шанс врезок / сварных швов (планка, задняя четверть) 10–12%
      const isBudgetCar = (tmpl.basePrice <= 300000) || (tmpl.category === 'budget');
      const cutChance = isBudgetCar ? 0.11 : 0.02;

      const paint = {
        hood: Math.random() < 0.15 ? 580 : (Math.random() < 0.20 ? 220 : 115),
        roof: Math.random() < 0.05 ? 420 : 105,
        trunk: Math.random() < 0.12 ? 510 : (Math.random() < 0.18 ? 240 : 110),
        fender_fl: Math.random() < 0.18 ? 620 : (Math.random() < 0.25 ? 210 : 115),
        fender_fr: Math.random() < 0.18 ? 480 : (Math.random() < 0.25 ? 230 : 120),
        fender_rl: Math.random() < cutChance ? 1280 : (Math.random() < 0.20 ? 750 : (Math.random() < 0.30 ? 260 : 110)),
        fender_rr: Math.random() < cutChance ? 1220 : (Math.random() < 0.20 ? 540 : (Math.random() < 0.30 ? 245 : 115)),
        door_fl: Math.random() < 0.15 ? 440 : (Math.random() < 0.22 ? 215 : 125),
        door_fr: Math.random() < 0.15 ? 610 : (Math.random() < 0.22 ? 225 : 110),
        door_rl: Math.random() < 0.15 ? 490 : (Math.random() < 0.22 ? 240 : 115),
        door_rr: Math.random() < 0.15 ? 520 : (Math.random() < 0.22 ? 235 : 120),
        pillar_l: Math.random() < cutChance ? 1200 : 100,
        pillar_r: Math.random() < cutChance ? 1150 : 105,
      };

      const isClassicCarb = !specs.hasEcu;
      const isEV = specs.engineType === 'electric';

      // Эндоскопия ДВС: привязка шанса задиров к пробегу и возрасту:
      // При пробеге более 180 000 км шанс обнаружения задиров в цилиндрах ~25–30%
      const cylinderScoringChance = isEV ? 0 : (
        displayedMileage > 180000
          ? (0.25 + Math.min(0.05, carAge * 0.003))
          : Math.max(0.04, Math.min(0.18, (displayedMileage / 180000) * 0.12 + (carAge / 30) * 0.06))
      );

      const hasCutBody = Object.values(paint).some(v => v > 1000);

      const hidden = {
        hasLegalBan: Math.random() < 0.15,
        hasPledge: !!arch.tricks?.hasPledge || Math.random() < 0.18,
        hasAntifraudVin: arch.type === 'Опытный перекуп' && Math.random() < 0.25,
        hasVinMismatch: hasCutBody || Math.random() < 0.08,
        hasEngineMismatch: isEV ? false : Math.random() < 0.10,
        hasFakeSeller: Math.random() < 0.14,
        isDuplicateTitle: Math.random() < 0.18,
        towerVinAltered: hasCutBody ? Math.random() < 0.40 : Math.random() < 0.07,
        engineNumberAltered: isEV ? false : Math.random() < 0.08,
        ownerMatches: Math.random() >= 0.14,
        engineSmoke: (isEV || isClassicCarb) ? false : Math.random() < 0.22,
        engineFault: (isEV || isClassicCarb) ? 'normal' : (Math.random() < 0.22 ? ['lifters', 'chain', 'bearing', 'rod_knock'][Math.floor(Math.random() * 4)] : 'normal'),
        cylinderScoring: isEV ? [false, false, false, false] : Array.from({ length: 4 }, () => Math.random() < cylinderScoringChance),
        valveDefects: isEV ? [null, null, null, null] : Array.from({ length: 4 }, () => (Math.random() < 0.20 ? (Math.random() < 0.5 ? 'burnt_valve' : 'carbon_deposit') : null)),
        pistonCarbon: isEV ? [0, 0, 0, 0] : Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 4)),
        isCut: hasCutBody,
        hasFoamSill: !!arch.tricks?.hiddenFoam,
        hasTwistedOdo: isClassicCarb ? false : !!arch.tricks?.twistedOdo,
        hasErasedErrors: isClassicCarb ? false : !!arch.tricks?.erasedErrors,
        hasMaskedSRS: isClassicCarb ? false : !!arch.tricks?.maskedSRS,
        realMileageDelta: (arch.tricks?.twistedOdo && !isClassicCarb) ? Math.floor(40000 + Math.random() * 80000) : 0,
        obdModuleDelta: (isClassicCarb || isEV) ? 0 : (arch.tricks?.twistedOdo ? Math.floor(40000 + Math.random() * 80000) : (Math.random() < 0.08 ? Math.floor(5000 + Math.random() * 25000) : 0))
      };`;

replaceExact(old_generate_carlot_damage, new_generate_carlot_damage, '2. Task 5: generateCarLot body cut & scoring');

const old_displayed_mileage_redundant = `      const displayedMileage = Math.floor(45000 + Math.random() * 195000);
      let baseAsking = Math.round(tmpl.basePrice * (0.97 + Math.random() * 0.13) / 5000) * 5000;`;

const new_displayed_mileage_redundant = `      let baseAsking = Math.round(tmpl.basePrice * (0.97 + Math.random() * 0.13) / 5000) * 5000;`;

replaceExact(old_displayed_mileage_redundant, new_displayed_mileage_redundant, '2b. Task 5: remove redundant displayedMileage declaration');

const old_return_carlot_rsa = `        probedParts: {},
        knownDefects: [],`;

const new_return_carlot_rsa = `        rsaHistory: null,
        probedParts: {},
        knownDefects: [],`;

replaceExact(old_return_carlot_rsa, new_return_carlot_rsa, '2c. Task 4: add rsaHistory to car lot return object');

// =========================================================================
// 3. Task 1 & Task 2: triggerBuyerCallForCar screen guard and offer synchronization
// =========================================================================
const old_trigger_buyer_call_start = `      const triggerBuyerCallForCar = (specificCar = null) => {
        const currentGarage = garageRef.current;
        if (!currentGarage || currentGarage.length === 0) return;`;

const new_trigger_buyer_call_start = `      const triggerBuyerCallForCar = (specificCar = null) => {
        const isBusyScreen = activeApp === 'settings' ||
          (typeof settingsOpen !== 'undefined' && settingsOpen) ||
          activeApp === 'inspect' ||
          Boolean(activeInspectingPart || paintGame || diagnosticGame) ||
          Boolean(tutorialActive) ||
          !playerRef.current?.hasCompletedIntro;
        if (isBusyScreen) return;

        const currentGarage = garageRef.current;
        if (!currentGarage || currentGarage.length === 0) return;`;

replaceExact(old_trigger_buyer_call_start, new_trigger_buyer_call_start, '3a. Task 1: triggerBuyerCallForCar busy screen check');

const old_buyer_archetypes_start = `          {
            name: 'Артём (Студент / Молодой пацан)',
            type: 'young',
            maxBudget: 550000,
            allowedCategories: ['budget', 'comfort', 'sport'],
            offer: Math.round(safeAskingBase * 0.92),
            patience: 5,
            motive: 'Ищет первую пацанскую тачку на последние накопления',
            preference: 'Музыка, диски, стиль, чтобы басы качали',
            risk: 'Передумает, если автомобиль окажется скучным стоком',
            greeting: \`«Здорово! Тачка чёткая, диски и саб на месте? Больше \${Math.round(safeAskingBase * 0.92).toLocaleString()} ₽ со стипендий не наскребу, отдашь по-пацански?»\`
          },`;

const new_buyer_archetypes_start = `          {
            name: 'Артём (Студент / Молодой пацан)',
            type: 'young',
            maxBudget: 550000,
            allowedCategories: ['budget', 'comfort', 'sport'],
            offer: Math.round(safeAskingBase * 0.92),
            patience: 5,
            motive: 'Ищет первую пацанскую тачку на последние накопления',
            preference: 'Музыка, диски, стиль, чтобы басы качали',
            risk: 'Передумает, если автомобиль окажется скучным стоком',
            greeting: \`«Здорово! Тачка чёткая, диски и саб на месте? Отдашь по-пацански?»\`
          },`;

replaceExact(old_buyer_archetypes_start, new_buyer_archetypes_start, '3b. Task 2: Student archetype template greeting');

const old_arkadiy_offer = `          {
            name: 'Аркадий Борисович (Солидный инвестор)',
            type: 'vip',
            minBudget: 4000000,
            allowedCategories: ['business', 'premium', 'luxury'],
            offer: Math.round(safeAskingBase * 1.02),`;

const new_arkadiy_offer = `          {
            name: 'Аркадий Борисович (Солидный инвестор)',
            type: 'vip',
            minBudget: 4000000,
            allowedCategories: ['business', 'premium', 'luxury'],
            offer: Math.round(safeAskingBase * 0.99),`;

replaceExact(old_arkadiy_offer, new_arkadiy_offer, '3c. Task 2: Arkadiy base offer clamp <= asking');

const old_trigger_offer_calc = `        selected.offer = Math.round(selected.offer * buyerMoodFactor);
        selected.patience = Math.max(2, selected.patience + (Math.random() < 0.35 ? -1 : (Math.random() < 0.3 ? 1 : 0)));

        // Реакция покупателей «Пацан» (young), «Ценитель» (clean) и «Подборщик» (pro) на снятые ништяки
        const hasStripped = car.strippedMods && car.strippedMods.length > 0;
        if (hasStripped && (selected.type === 'young' || selected.type === 'drifter' || selected.type === 'major' || selected.type === 'clean' || selected.type === 'pro')) {
          const cutPct = 0.08 + Math.random() * 0.07; // Срез ставки на 8–15%
          selected.offer = Math.round(selected.offer * (1 - cutPct));
          selected.patience = Math.max(1, selected.patience - (Math.random() < 0.5 ? 2 : 1)); // Потеря 1–2 терпения

          const strippedNames = car.strippedMods.map(m => m === 'sub' ? 'сабвуфер' : (m === 'wheels' ? 'литые диски' : 'красивый номер')).join(', ');
          if (selected.type === 'young') {
            selected.greeting = \`«Слышь, а куда \${strippedNames} делись?! В объявлении тачка заряженная висела, а тут ободрыш на штампах! Срезаю ценник до \${selected.offer.toLocaleString()} ₽ или я пас!»\`;
          } else if (selected.type === 'clean') {
            selected.greeting = \`«Здравствуйте... Смотрю, с машины скрутили \${strippedNames} и заменили на дешёвку. За разукомплектованный автомобиль платить полную цену не буду. Моё предложение: \${selected.offer.toLocaleString()} ₽.»\`;
          } else if (selected.type === 'pro') {
            selected.greeting = \`«Добрый день. При сопоставлении истории и комплектации обнаружена пропажа доп. оборудования (\${strippedNames}). Снижаю ставку до \${selected.offer.toLocaleString()} ₽ в счёт разукомплектации.»\`;
          }
        }

        const offersDeposit = Math.random() < 0.35 && !car.reservedDeposit;
        sfx.playPhoneRing();
        setIncomingCall({
          car,
          buyer: selected,
          currentOffer: selected.offer,
          isAnswered: false,
          isEnded: false,
          offersDeposit: offersDeposit,
          depositAmount: 10000,
          logs: [
            selected.greeting,
            ...(offersDeposit ? ['💬 «Кстати, тачка очень нравится! Готов перевести 10 000 ₽ задатка прямо сейчас на П-Банк, если придержишь до завтра!»'] : [])
          ]
        });`;

const new_trigger_offer_calc = `        // Единый расчет buyerOffer с жестким ограничением buyerOffer <= askingPrice
        let buyerOffer = Math.round(selected.offer * buyerMoodFactor);
        selected.patience = Math.max(2, selected.patience + (Math.random() < 0.35 ? -1 : (Math.random() < 0.3 ? 1 : 0)));

        // Реакция покупателей «Пацан» (young), «Ценитель» (clean) и «Подборщик» (pro) на снятые ништяки
        const hasStripped = car.strippedMods && car.strippedMods.length > 0;
        if (hasStripped && (selected.type === 'young' || selected.type === 'drifter' || selected.type === 'major' || selected.type === 'clean' || selected.type === 'pro')) {
          const cutPct = 0.08 + Math.random() * 0.07; // Срез ставки на 8–15%
          buyerOffer = Math.round(buyerOffer * (1 - cutPct));
          selected.patience = Math.max(1, selected.patience - (Math.random() < 0.5 ? 2 : 1)); // Потеря 1–2 терпения
        }

        // Жесткое ограничение: оффер покупателя ни при каких условиях не превышает цену выставления
        buyerOffer = Math.min(buyerOffer, asking);
        buyerOffer = Math.max(1000, buyerOffer);
        selected.offer = buyerOffer;

        // Синхронизация реплик покупателя с итоговым оффером
        if (hasStripped && (selected.type === 'young' || selected.type === 'drifter' || selected.type === 'major' || selected.type === 'clean' || selected.type === 'pro')) {
          const strippedNames = car.strippedMods.map(m => m === 'sub' ? 'сабвуфер' : (m === 'wheels' ? 'литые диски' : 'красивый номер')).join(', ');
          if (selected.type === 'young') {
            selected.greeting = \`«Слышь, а куда \${strippedNames} делись?! В объявлении тачка заряженная висела, а тут ободрыш на штампах! Срезаю ценник до \${buyerOffer.toLocaleString()} ₽ или я пас!»\`;
          } else if (selected.type === 'clean') {
            selected.greeting = \`«Здравствуйте... Смотрю, с машины скрутили \${strippedNames} и заменили на дешёвку. За разукомплектованный автомобиль платить полную цену не буду. Моё предложение: \${buyerOffer.toLocaleString()} ₽.»\`;
          } else if (selected.type === 'pro') {
            selected.greeting = \`«Добрый день. При сопоставлении истории и комплектации обнаружена пропажа доп. оборудования (\${strippedNames}). Снижаю ставку до \${buyerOffer.toLocaleString()} ₽ в счёт разукомплектации.»\`;
          }
        } else if (selected.type === 'young') {
          selected.greeting = \`«Здорово! Тачка чёткая, диски и саб на месте? Больше \${buyerOffer.toLocaleString()} ₽ со стипендий не наскребу, отдашь по-пацански?»\`;
        }

        const offersDeposit = Math.random() < 0.35 && !car.reservedDeposit;
        sfx.playPhoneRing();
        setIncomingCall({
          car,
          buyer: selected,
          currentOffer: buyerOffer,
          isAnswered: false,
          isEnded: false,
          offersDeposit: offersDeposit,
          depositAmount: 10000,
          logs: [
            selected.greeting,
            ...(offersDeposit ? ['💬 «Кстати, тачка очень нравится! Готов перевести 10 000 ₽ задатка прямо сейчас на П-Банк, если придержишь до завтра!»'] : [])
          ]
        });`;

replaceExact(old_trigger_offer_calc, new_trigger_offer_calc, '3d. Task 2: Synchronize buyerOffer calculation and clamp <= asking');

// =========================================================================
// 4. Task 1: Incoming call scheduling useEffect guard
// =========================================================================
const old_useeffect_timer = `      useEffect(() => {
        const listedCars = garage.filter(c => c.isListed);

        if (nextCallScheduleTimerRef.current) {
          clearTimeout(nextCallScheduleTimerRef.current);
          nextCallScheduleTimerRef.current = null;
        }

        if (listedCars.length === 0 || incomingCall) return;

        const now = Date.now();
        let minWaitMs = 10000;
        listedCars.forEach(c => {
          const elapsed = now - (c.listedAt || now);
          if (elapsed < 10000) {
            minWaitMs = Math.max(minWaitMs, 10000 - elapsed);
          }
        });

        // Расчет времени экспозиции по каждому выставленному авто
        const exposures = listedCars.map(c => {
          const asking = c.customSellingPrice || c.currentValue;
          const cost = (c.buyPrice || Math.round(c.currentValue * 0.85)) + (c.repairSpent || 0);
          return {
            car: c,
            exposure: calculateDealExposure(c, asking, cost)
          };
        });

        // Отбираем независшие лоты
        const activeExposures = exposures.filter(e => !e.exposure.isFrozen);
        if (activeExposures.length === 0) {
          // Все выставленные авто с завышенной ценой (> maxMarkup) — лоты зависли, звонков нет
          return;
        }

        // Вычисляем задержку до звонка по минимальному времени среди активных лотов
        const minSec = Math.min(...activeExposures.map(e => e.exposure.estimatedSeconds));
        const randomizedSec = Math.max(10, Math.round(minSec * (0.85 + Math.random() * 0.30)));
        const finalDelayMs = Math.max(minWaitMs, randomizedSec * 1000);

        nextCallScheduleTimerRef.current = setTimeout(() => {
          const currentListed = garageRef.current.filter(c => c.isListed);
          if (currentListed.length > 0 && !incomingCall) {
            triggerBuyerCallForCar();
          }
        }, finalDelayMs);

        return () => {
          if (nextCallScheduleTimerRef.current) {
            clearTimeout(nextCallScheduleTimerRef.current);
          }
        };
      }, [listedCarsKey, incomingCall]);`;

const new_useeffect_timer = `      useEffect(() => {
        const listedCars = garage.filter(c => c.isListed);

        if (nextCallScheduleTimerRef.current) {
          clearTimeout(nextCallScheduleTimerRef.current);
          nextCallScheduleTimerRef.current = null;
        }

        if (listedCars.length === 0 || incomingCall) return;

        // Если открыт экран настроек, осмотр авто или обучение — звонок не должен планироваться
        const isBusyScreen = activeApp === 'settings' ||
          (typeof settingsOpen !== 'undefined' && settingsOpen) ||
          activeApp === 'inspect' ||
          Boolean(activeInspectingPart || paintGame || diagnosticGame) ||
          Boolean(tutorialActive) ||
          !playerRef.current?.hasCompletedIntro;

        if (isBusyScreen) return;

        const now = Date.now();
        let minWaitMs = 10000;
        listedCars.forEach(c => {
          const elapsed = now - (c.listedAt || now);
          if (elapsed < 10000) {
            minWaitMs = Math.max(minWaitMs, 10000 - elapsed);
          }
        });

        // Расчет времени экспозиции по каждому выставленному авто
        const exposures = listedCars.map(c => {
          const asking = c.customSellingPrice || c.currentValue;
          const cost = (c.buyPrice || Math.round(c.currentValue * 0.85)) + (c.repairSpent || 0);
          return {
            car: c,
            exposure: calculateDealExposure(c, asking, cost)
          };
        });

        // Отбираем независшие лоты
        const activeExposures = exposures.filter(e => !e.exposure.isFrozen);
        if (activeExposures.length === 0) {
          // Все выставленные авто с завышенной ценой (> maxMarkup) — лоты зависли, звонков нет
          return;
        }

        // Вычисляем задержку до звонка по минимальному времени среди активных лотов
        const minSec = Math.min(...activeExposures.map(e => e.exposure.estimatedSeconds));
        const randomizedSec = Math.max(10, Math.round(minSec * (0.85 + Math.random() * 0.30)));
        const finalDelayMs = Math.max(minWaitMs, randomizedSec * 1000);

        nextCallScheduleTimerRef.current = setTimeout(() => {
          const currentListed = garageRef.current.filter(c => c.isListed);
          const isCurrentlyBusy = activeApp === 'settings' ||
            (typeof settingsOpen !== 'undefined' && settingsOpen) ||
            activeApp === 'inspect' ||
            Boolean(activeInspectingPart || paintGame || diagnosticGame) ||
            Boolean(tutorialActive) ||
            !playerRef.current?.hasCompletedIntro;

          if (currentListed.length > 0 && !incomingCall && !isCurrentlyBusy) {
            triggerBuyerCallForCar();
          }
        }, finalDelayMs);

        return () => {
          if (nextCallScheduleTimerRef.current) {
            clearTimeout(nextCallScheduleTimerRef.current);
          }
        };
      }, [listedCarsKey, incomingCall, activeApp, activeInspectingPart, Boolean(paintGame), Boolean(diagnosticGame), tutorialActive, player?.hasCompletedIntro]);`;

replaceExact(old_useeffect_timer, new_useeffect_timer, '4. Task 1: Incoming call timer guard and dependencies');

// =========================================================================
// 5. Task 4: Dynamic RSA Claims generation in legal forensics
// =========================================================================
const old_rsa_forensics = `        const rsaClaims = [];
        const hasBodyDamage = Object.values(activeCar.hidden?.bodyCondition || {}).some(v => v === 'repainted' || v === 'putty') || Object.keys(activeCar.probedParts || {}).length > 0;
        if (hasBodyDamage) {
          rsaClaims.push({
            date: '14.09.2023',
            type: 'ДТП / Столкновение',
            parts: 'Передний бампер, капот, фара',
            sum: '74 800 ₽'
          });
        }`;

const new_rsa_forensics = `        const rsaClaims = (activeCar.rsaHistory && activeCar.rsaHistory.length > 0)
          ? activeCar.rsaHistory
          : (activeCar.accidents && activeCar.accidents.length > 0)
            ? activeCar.accidents
            : generateCarRsaHistory(activeCar);
        activeCar.rsaHistory = rsaClaims;`;

replaceExact(old_rsa_forensics, new_rsa_forensics, '5. Task 4: Dynamic RSA claims generation in forensics');

// =========================================================================
// 6. Task 3: Fix repairCheckEngine for classic carburetor defects
// =========================================================================
const old_repair_check_engine = `      const repairCheckEngine = (carId, isOriginal = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car || !car.obdErrors || car.obdErrors.length === 0) return;
        const err = car.obdErrors[0];

        const garageTier = player.equipment.garageTier || 0;
        let discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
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

        let cost = Math.round(err.cost * multiplier * Math.max(0.2, discount));
        if (isOriginal) cost = Math.round(cost * 1.35);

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
        addBankRecord('expense', \`Ремонт [\${err.code}] \${isOriginal ? '(Оригинал с чеками)' : ''}: \${car.fullName}\`, cost, 'repair');
        addXP(30);
        checkAchievements('repair');
        if (newOriginalCount >= 3) checkAchievements('white_history');
        completeStarterQuestStep(2);

        setGarage(prev => prev.map(c => {
          if (c.id === carId) {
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
          return c;
        }));
        showPush('Чек устранен!', \`\${isOriginal ? 'Установлен оригинал с гарантией!' : 'Качественный ремонт завершен!'}\`);
      };`;

const new_repair_check_engine = `      const repairCheckEngine = (carId, isOriginal = false) => {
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
          let discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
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

replaceExact(old_repair_check_engine, new_repair_check_engine, '6. Task 3: Carburetor and OBD repair in repairCheckEngine');

// =========================================================================
// 7. Task 2: handleBuyerDialogAction offer capping and dialog sync
// =========================================================================
const old_handle_buyer_dialog = `      const handleBuyerDialogAction = (actionType) => {
        if (!incomingCall || incomingCall.isEnded) return;
        sfx.playTap();
        const { car, buyer, currentOffer } = incomingCall;

        const baseCost = (car.buyPrice || Math.round(car.currentValue * 0.85)) + (car.repairSpent || 0);
        const carAnalysis = getMarkupAnalysis(car, car.customSellingPrice || car.currentValue, baseCost, player.level);
        const maxOfferCap = carAnalysis.maxAllowedRub || Math.round(car.currentValue * 1.25);

        const isTunnelGlitch = travelState?.inTransit && travelState?.mode === 'train';
        let newOffer = currentOffer;
        let newPatience = (buyer.patience || 4) - (isTunnelGlitch ? 2 : 1);
        let reply = '';

        if (actionType === 'hold_price') {
          const hasStripped = car.strippedMods && car.strippedMods.length > 0;
          if (hasStripped && (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'pro')) {
            newPatience = Math.max(0, newPatience - 1);
            if (buyer.type === 'young') {
              reply = '«Ты надо мной угораешь? Сам саб с дисками скрутил, а теперь цену держишь?! Больше не дам ни рубля!»';
            } else if (buyer.type === 'clean') {
              reply = '«Держать цену за разукомплектованный автомобиль? Это просто несерьёзно, у меня пропадает интерес.»';
            } else {
              reply = '«Факты налицо: сняли ништяки — получайте обоснованный дисконт, торговаться вверх здесь бессмысленно.»';
            }
          } else {
            const hasMods = car.mods?.hasSub || car.mods?.hasWheels || car.mods?.hasCoolPlate;
            if (buyer.type === 'young') {
              if (hasMods) {
                newOffer = Math.round(newOffer * 1.06);
                reply = \`«Офигеть, тут и звук, и литьё реальное! Скорость \${car.speed} км/ч валит! Поднимаю до \${newOffer.toLocaleString()} ₽!»\`;
                newPatience += 1;
              } else {
                reply = '«Да я глянул, тут обычные штампы и музыка штатная... Не накидывай!»';
                newPatience -= 1;
              }
            } else if (hasMods) {
              newOffer = Math.round(newOffer * 1.03);
              reply = \`«Убедили, допы действительно ценные. Подниму ставку до \${newOffer.toLocaleString()} ₽!»\`;
            } else {
              reply = '«Слишком упрямитесь, комплектация самая рядовая...»';
              newPatience -= 1;
            }
          }
        } else if (actionType === 'bluff_client') {
          if (buyer.type === 'bargain' || buyer.type === 'reseller' || buyer.type === 'busy') {
            if (Math.random() < 0.65) {
              newOffer = Math.round(newOffer * 1.05);
              reply = \`«Эй, подожди другого, я уже выезжаю! Накину сверху до \${newOffer.toLocaleString()} ₽, только никому не отдавай!»\`;
              newPatience += 1;
            } else {
              reply = '«Знаем мы эти перекупские байки про "другой уже едет". Не надо мне цену набивать!»';
              newPatience -= 2;
            }
          } else {
            reply = '«Ну раз есть покупатель — отдавайте ему, я навязываться не стану.»';
            newPatience -= 1;
          }
        } else if (actionType === 'praise_original') {
          if (car.isOriginalServiced) {
            newOffer = Math.round(newOffer * 1.05);
            reply = \`«Чеки и оригинальные запчасти — это редкость в наши дни! За такой уход готов дать \${newOffer.toLocaleString()} ₽!»\`;
            newPatience += 1;
          } else if (!car.obdErrors || car.obdErrors.length === 0) {
            newOffer = Math.round(newOffer * 1.02);
            reply = \`«По технике вроде чисто, убедили немного прибавить: \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            reply = '«В объявлении всё красиво, а на деле ещё посмотрим ваши чеки...»';
            newPatience -= 1;
          }
        } else if (actionType === 'small_discount') {
          const discount = Math.round((car.customSellingPrice || car.currentValue) * 0.04);
          newOffer = Math.max(1000, (car.customSellingPrice || car.currentValue) - discount);
          reply = \`«Спасибо за адекватность! Скидка в \${discount.toLocaleString()} ₽ принимается. Забираю за \${newOffer.toLocaleString()} ₽.»\`;
          newPatience += 1;
        } else if (actionType === 'show_history') {
          if (car.isOriginalServiced || car.repairSpent > 0) {
            newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.03));
            newPatience += 1;
            reply = \`«Покажу клиенту историю: вижу \${car.isOriginalServiced ? 'оригинальные чеки и гарантию' : \`обслуживание на \${car.repairSpent.toLocaleString()} ₽\`}. Это добавляет доверия, готов поднять до \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newPatience -= 1;
            reply = '«Истории обслуживания нет? Тогда закладываю диагностику и риск в цену.»';
          }
        } else if (actionType === 'offer_test_drive') {
          const isNsk = player.currentCity === 'Новосибирск' || player.homeCity === 'Новосибирск';
          const isOldSUV = (car.bodyType === 'suv' || car.category === 'suv' || (car.fullName || '').toLowerCase().includes('дизель') || (car.fullName || '').toLowerCase().includes('крузак') || (car.fullName || '').toLowerCase().includes('patrol') || (car.fullName || '').toLowerCase().includes('pajero') || (car.fullName || '').toLowerCase().includes('uaz')) && (car.year <= 2012);
          if (isNsk && isOldSUV) {
            checkAchievements('cold_start_king');
          }
          if (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'family') {
            newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.02));
            newPatience += 1;
            reply = \`«Прокатился — \${car.speed} км/ч для неё достаточно, посторонних звуков не услышал. Готов дать \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newPatience -= 1;
            reply = '«Тест-драйв потом. Сначала назовите окончательную цену и оформим без лишних процедур.»';
          }
        } else if (actionType === 'explain_defects') {
          const defects = (car.knownDefects || []).length;
          if (defects > 0) {
            const discount = Math.min(0.08, defects * 0.02);
            newOffer = Math.max(1000, Math.round(newOffer * (1 - discount)));
            newPatience += buyer.type === 'pro' || buyer.type === 'clean' ? 1 : 0;
            reply = \`«Честно показываю \${defects} пункт(а) в досье и закладываю ремонт. За прозрачность оставляю предложение \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.02));
            reply = '«Проверки чистые, это хороший знак. Могу немного добавить за прозрачную историю.»';
          }
        } else if (actionType === 'rush_close') {
          if (buyer.type === 'busy' || buyer.type === 'reseller' || buyer.type === 'bargain') {
            newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.04));
            newPatience += 1;
            reply = \`«Оформляем сегодня, без повторного звонка и ожидания. Поднимаю ставку до \${newOffer.toLocaleString()} ₽, если фиксируем сейчас.»\`;
          } else {
            newPatience -= 1;
            reply = '«Давить не нужно. Я хочу спокойно проверить автомобиль и документы.»';
          }
        }

        newOffer = Math.min(newOffer, maxOfferCap);`;

const new_handle_buyer_dialog = `      const handleBuyerDialogAction = (actionType) => {
        if (!incomingCall || incomingCall.isEnded) return;
        sfx.playTap();
        const { car, buyer, currentOffer } = incomingCall;

        const askingPrice = car.customSellingPrice || car.currentValue;
        const baseCost = (car.buyPrice || Math.round(car.currentValue * 0.85)) + (car.repairSpent || 0);
        const carAnalysis = getMarkupAnalysis(car, askingPrice, baseCost, player.level);
        const maxOfferCap = carAnalysis.maxAllowedRub || Math.round(car.currentValue * 1.25);
        const effectiveCap = Math.min(askingPrice, maxOfferCap);

        const isTunnelGlitch = travelState?.inTransit && travelState?.mode === 'train';
        let newOffer = currentOffer;
        let newPatience = (buyer.patience || 4) - (isTunnelGlitch ? 2 : 1);
        let reply = '';

        if (actionType === 'hold_price') {
          const hasStripped = car.strippedMods && car.strippedMods.length > 0;
          if (hasStripped && (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'pro')) {
            newPatience = Math.max(0, newPatience - 1);
            if (buyer.type === 'young') {
              reply = '«Ты надо мной угораешь? Сам саб с дисками скрутил, а теперь цену держишь?! Больше не дам ни рубля!»';
            } else if (buyer.type === 'clean') {
              reply = '«Держать цену за разукомплектованный автомобиль? Это просто несерьёзно, у меня пропадает интерес.»';
            } else {
              reply = '«Факты налицо: сняли ништяки — получайте обоснованный дисконт, торговаться вверх здесь бессмысленно.»';
            }
          } else {
            const hasMods = car.mods?.hasSub || car.mods?.hasWheels || car.mods?.hasCoolPlate;
            if (buyer.type === 'young') {
              if (hasMods) {
                newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.06));
                reply = \`«Офигеть, тут и звук, и литьё реальное! Скорость \${car.speed} км/ч валит! Поднимаю до \${newOffer.toLocaleString()} ₽!»\`;
                newPatience += 1;
              } else {
                reply = '«Да я глянул, тут обычные штампы и музыка штатная... Не накидывай!»';
                newPatience -= 1;
              }
            } else if (hasMods) {
              newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.03));
              reply = \`«Убедили, допы действительно ценные. Подниму ставку до \${newOffer.toLocaleString()} ₽!»\`;
            } else {
              reply = '«Слишком упрямитесь, комплектация самая рядовая...»';
              newPatience -= 1;
            }
          }
        } else if (actionType === 'bluff_client') {
          if (buyer.type === 'bargain' || buyer.type === 'reseller' || buyer.type === 'busy') {
            if (Math.random() < 0.65) {
              newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.05));
              reply = \`«Эй, подожди другого, я уже выезжаю! Накину сверху до \${newOffer.toLocaleString()} ₽, только никому не отдавай!»\`;
              newPatience += 1;
            } else {
              reply = '«Знаем мы эти перекупские байки про "другой уже едет". Не надо мне цену набивать!»';
              newPatience -= 2;
            }
          } else {
            reply = '«Ну раз есть покупатель — отдавайте ему, я навязываться не стану.»';
            newPatience -= 1;
          }
        } else if (actionType === 'praise_original') {
          if (car.isOriginalServiced) {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.05));
            reply = \`«Чеки и оригинальные запчасти — это редкость в наши дни! За такой уход готов дать \${newOffer.toLocaleString()} ₽!»\`;
            newPatience += 1;
          } else if (!car.obdErrors || car.obdErrors.length === 0) {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.02));
            reply = \`«По технике вроде чисто, убедили немного прибавить: \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            reply = '«В объявлении всё красиво, а на деле ещё посмотрим ваши чеки...»';
            newPatience -= 1;
          }
        } else if (actionType === 'small_discount') {
          const discount = Math.round(askingPrice * 0.04);
          newOffer = Math.min(effectiveCap, Math.max(1000, askingPrice - discount));
          reply = \`«Спасибо за адекватность! Скидка в \${discount.toLocaleString()} ₽ принимается. Забираю за \${newOffer.toLocaleString()} ₽.»\`;
          newPatience += 1;
        } else if (actionType === 'show_history') {
          if (car.isOriginalServiced || car.repairSpent > 0) {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.03));
            newPatience += 1;
            reply = \`«Покажу клиенту историю: вижу \${car.isOriginalServiced ? 'оригинальные чеки и гарантию' : \`обслуживание на \${car.repairSpent.toLocaleString()} ₽\`}. Это добавляет доверия, готов поднять до \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newPatience -= 1;
            reply = '«Истории обслуживания нет? Тогда закладываю диагностику и риск в цену.»';
          }
        } else if (actionType === 'offer_test_drive') {
          const isNsk = player.currentCity === 'Новосибирск' || player.homeCity === 'Новосибирск';
          const isOldSUV = (car.bodyType === 'suv' || car.category === 'suv' || (car.fullName || '').toLowerCase().includes('дизель') || (car.fullName || '').toLowerCase().includes('крузак') || (car.fullName || '').toLowerCase().includes('patrol') || (car.fullName || '').toLowerCase().includes('pajero') || (car.fullName || '').toLowerCase().includes('uaz')) && (car.year <= 2012);
          if (isNsk && isOldSUV) {
            checkAchievements('cold_start_king');
          }
          if (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'family') {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.02));
            newPatience += 1;
            reply = \`«Прокатился — \${car.speed} км/ч для неё достаточно, посторонних звуков не услышал. Готов дать \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newPatience -= 1;
            reply = '«Тест-драйв потом. Сначала назовите окончательную цену и оформим без лишних процедур.»';
          }
        } else if (actionType === 'explain_defects') {
          const defects = (car.knownDefects || []).length;
          if (defects > 0) {
            const discount = Math.min(0.08, defects * 0.02);
            newOffer = Math.min(effectiveCap, Math.max(1000, Math.round(newOffer * (1 - discount))));
            newPatience += buyer.type === 'pro' || buyer.type === 'clean' ? 1 : 0;
            reply = \`«Честно показываю \${defects} пункт(а) в досье и закладываю ремонт. За прозрачность оставляю предложение \${newOffer.toLocaleString()} ₽.»\`;
          } else {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.02));
            reply = '«Проверки чистые, это хороший знак. Могу немного добавить за прозрачную историю.»';
          }
        } else if (actionType === 'rush_close') {
          if (buyer.type === 'busy' || buyer.type === 'reseller' || buyer.type === 'bargain') {
            newOffer = Math.min(effectiveCap, Math.round(newOffer * 1.04));
            newPatience += 1;
            reply = \`«Оформляем сегодня, без повторного звонка и ожидания. Поднимаю ставку до \${newOffer.toLocaleString()} ₽, если фиксируем сейчас.»\`;
          } else {
            newPatience -= 1;
            reply = '«Давить не нужно. Я хочу спокойно проверить автомобиль и документы.»';
          }
        }

        // Жесткое ограничение: оффер покупателя не может превышать цену выставления игрока
        newOffer = Math.min(newOffer, effectiveCap);
        newOffer = Math.max(1000, newOffer);`;

replaceExact(old_handle_buyer_dialog, new_handle_buyer_dialog, '7. Task 2: handleBuyerDialogAction offer clamping <= asking');

// =========================================================================
// 8. Task 4: RSA Tab empty state text
// =========================================================================
const old_rsa_tab_empty = `<div className="font-bold flex items-center gap-1.5 text-slate-800">
                                  <i className="fa-solid fa-circle-check text-emerald-600"></i>
                                  Страховых расчётов не зафиксировано
                                </div>`;

const new_rsa_tab_empty = `<div className="font-bold flex items-center gap-1.5 text-slate-800">
                                  <i className="fa-solid fa-circle-check text-emerald-600"></i>
                                  Страховых расчётов и выплат по ДТП не зафиксировано
                                </div>`;

replaceExact(old_rsa_tab_empty, new_rsa_tab_empty, '8. Task 4: RSA tab empty state text');

// =========================================================================
// 9. Task 1: Incoming call overlay & modal isolation
// =========================================================================
const old_incoming_call_overlay_ringing = `          {/* 4. ИНТЕРАКТИВНОЕ ОКНО ВХОДЯЩЕГО ЗВОНКА ПОКУПАТЕЛЯ (СТРОГО 4 КНОПКИ ПО СКРИНШОТУ 1) */}
          {incomingCall && (
            !incomingCall.isAnswered ? (
              <div className="fixed inset-0 z-50 bg-slate-950 overlay-solid p-4 flex flex-col justify-center items-center">
                <div className="w-full max-w-sm bg-slate-900 border border-emerald-500/50 rounded-3xl p-6 shadow-2xl space-y-4 text-center">`;

const new_incoming_call_overlay_ringing = `          {/* 4. ИНТЕРАКТИВНОЕ ОКНО ВХОДЯЩЕГО ЗВОНКА ПОКУПАТЕЛЯ (СТРОГО 4 КНОПКИ ПО СКРИНШОТУ 1) */}
          {incomingCall && (
            !incomingCall.isAnswered ? (
              <div className="fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto select-none">
                <div className="w-full max-w-sm bg-slate-900 border border-emerald-500/50 rounded-3xl p-6 shadow-2xl space-y-4 text-center">`;

replaceExact(old_incoming_call_overlay_ringing, new_incoming_call_overlay_ringing, '9a. Task 1: Ringing call full-screen isolating overlay');

const old_incoming_call_overlay_answered = `            ) : (
              /* ЭКРАН ТОРГОВ С ПОКУПАТЕЛЕМ С ФИКСИРОВАННОЙ 3-СОСТАВНОЙ СТРУКТУРОЙ */
              <div className="fixed inset-0 z-50 flex flex-col h-[100dvh] max-h-[100dvh] bg-slate-950 overflow-hidden w-full max-w-md mx-auto shadow-2xl">`;

const new_incoming_call_overlay_answered = `            ) : (
              /* ЭКРАН ТОРГОВ С ПОКУПАТЕЛЕМ С ФИКСИРОВАННОЙ 3-СОСТАВНОЙ СТРУКТУРОЙ */
              <div className="fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-hidden select-none">
                <div className="flex flex-col h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[92vh] bg-slate-900 border border-slate-800 rounded-none sm:rounded-2xl overflow-hidden w-full max-w-md mx-auto shadow-2xl">`;

replaceExact(old_incoming_call_overlay_answered, new_incoming_call_overlay_answered, '9b. Task 1: Answered bargaining full-screen isolating overlay');

const old_incoming_call_answered_end = `                  <button
                    disabled={incomingCall.isEnded}
                    onClick={acceptIncomingCallFinal}
                    title={\`Продать за \${incomingCall.currentOffer.toLocaleString('ru-RU')} ₽\`}
                    className="flex-1 min-w-0 py-3 px-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold rounded-2xl text-xs active:scale-95 transition shadow-lg"
                  >
                    Продать ({formatCompactNumber(incomingCall.currentOffer)} ₽)
                  </button>
                </div>
              </div>
            )
          )}`;

const new_incoming_call_answered_end = `                  <button
                    disabled={incomingCall.isEnded}
                    onClick={acceptIncomingCallFinal}
                    title={\`Продать за \${incomingCall.currentOffer.toLocaleString('ru-RU')} ₽\`}
                    className="flex-1 min-w-0 py-3 px-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold rounded-2xl text-xs active:scale-95 transition shadow-lg"
                  >
                    Продать ({formatCompactNumber(incomingCall.currentOffer)} ₽)
                  </button>
                </div>
                </div>
              </div>
            )
          )}`;

replaceExact(old_incoming_call_answered_end, new_incoming_call_answered_end, '9c. Task 1: Close isolating wrapper around answered screen');

// =========================================================================
// Save to index.html (UTF-8 without BOM)
// =========================================================================
fs.writeFileSync(filePath, content, { encoding: 'utf8' });
console.log('Successfully wrote index.html without BOM! New length:', content.length);
