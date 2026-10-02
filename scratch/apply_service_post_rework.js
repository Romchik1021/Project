const fs = require('fs');

console.log('=== SERVICE POST REWORK SCRIPT ===');

let content = fs.readFileSync('index.html', 'utf8');

// Check BOM
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.substring(1);
}

// Normalize all line endings to \n for replacement operations
content = content.replace(/\r\n/g, '\n');

// -------------------------------------------------------------
// 1. ADD HELPERS: BODY_PARTS_13, getCarBodyParts, getCarDiagInfo
// -------------------------------------------------------------
const helperTarget = '      return { engineType, hasEcu, hasCanBus, transmissionType };\n    }';

const helperReplacement = `      return { engineType, hasEcu, hasCanBus, transmissionType };
    }

    const BODY_PARTS_13 = [
      { id: 'hood', name: 'Капот' },
      { id: 'roof', name: 'Крыша' },
      { id: 'trunk', name: 'Крышка багажника' },
      { id: 'fender_fl', name: 'Переднее левое крыло' },
      { id: 'fender_fr', name: 'Переднее правое крыло' },
      { id: 'fender_rl', name: 'Заднее левое крыло' },
      { id: 'fender_rr', name: 'Заднее правое крыло' },
      { id: 'door_fl', name: 'Передняя левая дверь' },
      { id: 'door_fr', name: 'Передняя правая дверь' },
      { id: 'door_rl', name: 'Задняя левая дверь' },
      { id: 'door_rr', name: 'Задняя правая дверь' },
      { id: 'pillar_l', name: 'Левая стойка' },
      { id: 'pillar_r', name: 'Правая стойка' },
    ];

    function getCarBodyParts(car) {
      if (car && car.bodyParts && typeof car.bodyParts === 'object' && Object.keys(car.bodyParts).length === 13) {
        return car.bodyParts;
      }
      const parts = {};
      const paint = (car && car.paint) || {};
      const probed = (car && car.probedParts) || {};

      BODY_PARTS_13.forEach(({ id, name }) => {
        let thickness = paint[id];
        if (thickness === undefined) {
          if (id === 'door_fl' && paint.doorFL !== undefined) thickness = paint.doorFL;
          else if (id === 'door_fr' && paint.doorFR !== undefined) thickness = paint.doorFR;
          else if (id === 'door_rl' && paint.doorRL !== undefined) thickness = paint.doorRL;
          else if (id === 'door_rr' && paint.doorRR !== undefined) thickness = paint.doorRR;
          else if (id === 'fender_fl' && paint.fenderFL !== undefined) thickness = paint.fenderFL;
          else if (id === 'fender_fr' && paint.fenderFR !== undefined) thickness = paint.fenderFR;
          else if (id === 'fender_rl' && paint.fenderRL !== undefined) thickness = paint.fenderRL;
          else if (id === 'fender_rr' && paint.fenderRR !== undefined) thickness = paint.fenderRR;
          else thickness = 115;
        }

        const probedStr = String(probed[id] || '');
        let status = 'factory';
        let cost = 0;

        if (thickness > 800 || probedStr.includes('Шпатл') || probedStr.includes('шов') || probedStr.includes('Шпакля')) {
          status = 'bondo';
          cost = (car && car.tier === 'budget') ? 6500 : ((car && car.tier === 'comfort') ? 8500 : 12000);
        } else if (thickness > 350 || probedStr.includes('Вмят') || probedStr.includes('Глубок')) {
          status = 'dent';
          cost = (car && car.tier === 'budget') ? 5000 : ((car && car.tier === 'comfort') ? 7000 : 9500);
        } else if (thickness > 150 || probedStr.includes('Окрас') || probedStr.includes('Разнотон') || probedStr.includes('Царап')) {
          status = 'scratch';
          cost = (car && car.tier === 'budget') ? 3800 : ((car && car.tier === 'comfort') ? 5200 : 7500);
        }

        parts[id] = { id, name, thickness, status, cost };
      });

      return parts;
    }

    function getCarDiagInfo(car) {
      if (!car) {
        return {
          diagType: 'gen3_can',
          generation: 3,
          hasEcu: true,
          hasCanBus: true,
          hasObd2: true,
          protocol: 'CAN-Bus (ISO 15765-4)',
          canCodePro: true,
          badgeText: 'CAN-Bus (OBD-II)',
          proMessage: null
        };
      }

      if (car.diagType) {
        if (car.diagType === 'gen1_carb') {
          return {
            diagType: 'gen1_carb',
            generation: 1,
            hasEcu: false,
            hasCanBus: false,
            hasObd2: false,
            protocol: 'Механика (Трамблёр / Карбюратор)',
            canCodePro: false,
            badgeText: 'Без ЭБУ (Карбюратор)',
            proMessage: 'Кодирование блоков Launch PROS недоступно (на авто нет шины CAN)'
          };
        }
        if (car.diagType === 'gen2_kline') {
          return {
            diagType: 'gen2_kline',
            generation: 2,
            hasEcu: true,
            hasCanBus: false,
            hasObd2: true,
            protocol: 'K-Line (ISO 9141-2 / KWP2000)',
            canCodePro: false,
            badgeText: 'K-Line (Ранний инжектор)',
            proMessage: 'Кодирование Launch PROS недоступно (K-Line протокол, нет электронных блоков BCM)'
          };
        }
        if (car.diagType === 'gen3_can') {
          return {
            diagType: 'gen3_can',
            generation: 3,
            hasEcu: true,
            hasCanBus: true,
            hasObd2: true,
            protocol: 'CAN-Bus (Высокоскоростная шина)',
            canCodePro: true,
            badgeText: 'CAN-Bus (OBD-II)',
            proMessage: null
          };
        }
      }

      // Поколение 1: Механика / Карбюратор (до ~2000 г., ВАЗ-классика, ретро)
      const isCarbModel = (
        car.engineType === 'carburetor' ||
        car.isClassicCarb ||
        car.hasEcu === false ||
        (car.year && car.year < 2000 && (car.tier === 'budget' || (car.make || '').toLowerCase().includes('vzlet') || (car.model || '').toLowerCase().includes('210') || (car.model || '').toLowerCase().includes('classic') || (car.model || '').toLowerCase().includes('oka') || (car.model || '').toLowerCase().includes('volga') || (car.model || '').toLowerCase().includes('moskvich')))
      );

      if (isCarbModel) {
        return {
          diagType: 'gen1_carb',
          generation: 1,
          hasEcu: false,
          hasCanBus: false,
          hasObd2: false,
          protocol: 'Механика (Трамблёр / Карбюратор)',
          canCodePro: false,
          badgeText: 'Без ЭБУ (Карбюратор)',
          proMessage: 'Кодирование блоков Launch PROS недоступно (на авто нет шины CAN)'
        };
      }

      // Поколение 2: Ранний инжектор / K-Line (конец 90-х – середина 2000-х, до ~2006–2008 гг.)
      const isModernBrand = ['bavaria', 'bmw', 'mercedes', 'vag', 'audi', 'porsche', 'lexus'].some(b => 
        (car.make || '').toLowerCase().includes(b) || (car.fullName || '').toLowerCase().includes(b)
      );
      const year = car.year || 2005;
      const isGen2 = !car.hasCanBus && (year < 2008 && !(year >= 2005 && isModernBrand) && car.engineType !== 'electric');

      if (isGen2) {
        return {
          diagType: 'gen2_kline',
          generation: 2,
          hasEcu: true,
          hasCanBus: false,
          hasObd2: true,
          protocol: 'K-Line (ISO 9141-2 / KWP2000)',
          canCodePro: false,
          badgeText: 'K-Line (Ранний инжектор)',
          proMessage: 'Кодирование Launch PROS недоступно (K-Line протокол, нет электронных блоков BCM)'
        };
      }

      // Поколение 3: Современная CAN-шина (от ~2006–2008 гг., VAG, BMW, Mercedes, свежие авто)
      return {
        diagType: 'gen3_can',
        generation: 3,
        hasEcu: true,
        hasCanBus: true,
        hasObd2: true,
        protocol: 'CAN-Bus (Высокоскоростная шина)',
        canCodePro: true,
        badgeText: 'CAN-Bus (OBD-II)',
        proMessage: null
      };
    }`;

if (content.includes(helperTarget)) {
  content = content.replace(helperTarget, helperReplacement);
  console.log('✓ 1. Helpers BODY_PARTS_13, getCarBodyParts, getCarDiagInfo inserted');
} else {
  console.error('✗ 1. Helper target not found!');
  process.exit(1);
}

// -------------------------------------------------------------
// 2. SYNCHRONIZE INSPECTION TOOLS (completeDipstick, finishEndoscopeInspection, completeEngineInspection)
// -------------------------------------------------------------

// 2a: completeDipstick
const dipstickTarget = `        const hasEmulsion = Boolean(activeCar.hidden?.engineSmoke);
        setMarketCars(prev => prev.map(c => {
          if (c.id === activeCar.id) {
            const defects = [...c.knownDefects];
            if (hasEmulsion && !defects.includes('smoke')) {
              defects.push('smoke');
            }
            if (defects.length >= 2) checkAchievements('detective', defects.length);
            return { ...c, dipstickChecked: true, knownDefects: defects };
          }
          return c;
        }));`;

const dipstickReplacement = `        const hasEmulsion = Boolean(activeCar.hidden?.engineSmoke);
        setMarketCars(prev => prev.map(c => {
          if (c.id === activeCar.id) {
            const defects = [...c.knownDefects];
            if (hasEmulsion && !defects.includes('smoke')) {
              defects.push('smoke');
            }
            if (defects.length >= 2) checkAchievements('detective', defects.length);
            return { ...c, dipstickChecked: true, hasEmulsion: hasEmulsion, knownDefects: defects };
          }
          return c;
        }));
        updateActiveCarState(car => ({ ...car, dipstickChecked: true, hasEmulsion: hasEmulsion }));`;

if (content.includes(dipstickTarget)) {
  content = content.replace(dipstickTarget, dipstickReplacement);
  console.log('✓ 2a. completeDipstick updated with hasEmulsion');
} else {
  console.error('✗ 2a. dipstickTarget not found!');
  process.exit(1);
}

// 2b: completeEngineInspection
const engineInspTarget = `        const actualFault = activeCar.hidden.engineFault || (activeCar.hidden.engineSmoke ? 'rod_knock' : 'normal');
        const isCorrect = (diagnosis === actualFault) || (actualFault === 'rod_knock' && diagnosis === 'rod_knock');

        const defects = [...(activeCar.knownDefects || [])];
        if (actualFault !== 'normal' && !defects.includes('engine_audio')) {
          defects.push('engine_audio');
          checkAchievements('detective', defects.length);
        }

        setMarketCars(prev => prev.map(car => car.id === activeCar.id ? { ...car, engineChecked: true, knownDefects: defects } : car));`;

const engineInspReplacement = `        const actualFault = activeCar.hidden.engineFault || (activeCar.hidden.engineSmoke ? 'rod_knock' : 'normal');
        const isCorrect = (diagnosis === actualFault) || (actualFault === 'rod_knock' && diagnosis === 'rod_knock');
        const isValveFault = actualFault === 'lifters' || Boolean(activeCar.hidden?.valveDefects?.some(Boolean));

        const defects = [...(activeCar.knownDefects || [])];
        if (actualFault !== 'normal' && !defects.includes('engine_audio')) {
          defects.push('engine_audio');
          if (isValveFault && !defects.includes('valves_slack')) defects.push('valves_slack');
          checkAchievements('detective', defects.length);
        }

        setMarketCars(prev => prev.map(car => car.id === activeCar.id ? { ...car, engineChecked: true, hasValveDefect: isValveFault, knownDefects: defects } : car));
        updateActiveCarState(car => ({ ...car, engineChecked: true, hasValveDefect: isValveFault, knownDefects: defects }));`;

if (content.includes(engineInspTarget)) {
  content = content.replace(engineInspTarget, engineInspReplacement);
  console.log('✓ 2b. completeEngineInspection updated with hasValveDefect');
} else {
  console.error('✗ 2b. engineInspTarget not found!');
  process.exit(1);
}

// 2c: finishEndoscopeInspection
const endoscopeTarget = `        if (hasCapturedScoring && !defects.includes('cylinder_scoring')) {
          defects.push('cylinder_scoring');
          updateActiveCarState(car => ({ ...car, endoscopeChecked: true, knownDefects: defects }));
          showPush('Задиры подтверждены!', 'Фото дефекта гильзы прикреплено к протоколу торга.');
        } else {
          updateActiveCarState(car => ({ ...car, endoscopeChecked: true }));
          showPush('Осмотр завершён', hasCapturedScoring ? 'Дефект занесён в протокол.' : 'Критических дефектов на сохранённых фото не зафиксировано.');
        }`;

const endoscopeReplacement = `        const hasCapturedValve = (endoscopeInspection?.photos || []).some(p => p.defectType === 'burnt_valve' || p.defectType === 'carbon_deposit');
        if (hasCapturedScoring && !defects.includes('cylinder_scoring')) {
          defects.push('cylinder_scoring');
        }
        updateActiveCarState(car => ({
          ...car,
          endoscopeChecked: true,
          hasCylinderScuffs: hasCapturedScoring,
          hasValveDefect: hasCapturedValve || Boolean(car.hasValveDefect),
          knownDefects: defects
        }));
        showPush('Осмотр завершён', hasCapturedScoring ? 'Дефект ЦПГ занесён в протокол.' : 'Критических задиров на сохранённых фото не зафиксировано.');`;

if (content.includes(endoscopeTarget)) {
  content = content.replace(endoscopeTarget, endoscopeReplacement);
  console.log('✓ 2c. finishEndoscopeInspection updated with hasCylinderScuffs and hasValveDefect');
} else {
  console.error('✗ 2c. endoscopeTarget not found!');
  process.exit(1);
}

// -------------------------------------------------------------
// 3. REWORK REPAIR FUNCTIONS (from repairCylinderScoring to repairCheckEngine)
// -------------------------------------------------------------
const repairStartTag = '      const repairCylinderScoring = (carId) => {';
const repairEndTag = '      const repairCheckEngine = (carId, isOriginal = false) => {';

const repStartIndex = content.indexOf(repairStartTag);
const repEndIndex = content.indexOf(repairEndTag);

if (repStartIndex === -1 || repEndIndex === -1) {
  console.error('✗ 3. Repair tags not found!', { repStartIndex, repEndIndex });
  process.exit(1);
}

const newRepairMethods = `      const repairCylinderScoring = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 22000 : (car.tier === 'comfort' ? 32000 : 45000);
        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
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
      };

      const repairGbcEmulsion = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 14000 : (car.tier === 'comfort' ? 22000 : (car.tier === 'business' ? 32000 : 48000));
        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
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
      };

      const repairValveDefects = (carId) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;
        const baseCost = car.tier === 'budget' ? 12000 : (car.tier === 'comfort' ? 18000 : 26000);
        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(6000, Math.round(baseCost * Math.max(0.4, discount)));

        if (player.cash < cost) {
          showPush('Недостаточно денег', \`На переборку ГБЦ и регулировку клапанов требуется \${cost.toLocaleString()} ₽.\`);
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
      };

      const repairBodyPaint = (carId, targetPartId = null) => {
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

        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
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
      };

      const repairFuelInjection = (carId, isUltrasound = false) => {
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const baseCost = isUltrasound ? 6500 : 2800;
        const discount = 1 - (player.perks.mechanic * 0.20);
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
      };

      const runWorkbenchDefectInspection = (carId, checkType) => {
        if (!tryAcquireActionLock(400)) return;
        const car = garage.find(c => c.id === carId);
        if (!car) return;

        const fee = checkType === 'endoscope' ? 1500 : 500;
        if (player.cash < fee) {
          showPush('Недостаточно денег', \`На проведение дефектовки требуется \${fee.toLocaleString()} ₽.\`);
          return;
        }

        setPlayer(p => ({ ...p, cash: p.cash - fee }));
        addBankRecord('expense', \`Дефектовка узла (\${checkType}): \${car.fullName}\`, fee, 'inspection');
        sfx.playTap();

        if (checkType === 'endoscope') {
          const hasScuffs = Boolean(car.hidden?.cylinderScoring?.some(Boolean));
          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const defs = [...(c.knownDefects || [])];
            if (hasScuffs && !defs.includes('cylinder_scoring')) defs.push('cylinder_scoring');
            return {
              ...c,
              endoscopeChecked: true,
              hasCylinderScuffs: hasScuffs,
              knownDefects: defs
            };
          }));
          if (hasScuffs) {
            triggerHaptic(25);
            showPush('⚠️ Обнаружены задиры!', 'Эндоскоп зафиксировал продольные борозды на стенках цилиндров ЦПГ.');
          } else {
            showPush('✓ ЦПГ в идеале', 'Стенки цилиндров чистые, заводской хон сохранен, задиров нет.');
          }
        } else if (checkType === 'dipstick') {
          const hasEm = Boolean(car.hidden?.engineSmoke);
          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const defs = [...(c.knownDefects || [])];
            if (hasEm && !defs.includes('smoke')) defs.push('smoke');
            return {
              ...c,
              dipstickChecked: true,
              hasEmulsion: hasEm,
              knownDefects: defs
            };
          }));
          if (hasEm) {
            triggerHaptic(25);
            showPush('⚠️ Эмульсия в масле!', 'На щупе обнаружена белая пена/эмульсия (пробита прокладка ГБЦ).');
          } else {
            showPush('✓ Масло в норме', 'Следов антифриза и эмульсии на щупе не обнаружено.');
          }
        } else if (checkType === 'stethoscope') {
          const isValve = Boolean(car.hidden?.valveDefects?.some(Boolean) || car.hidden?.engineFault === 'lifters');
          setGarage(prev => prev.map(c => {
            if (c.id !== carId) return c;
            const defs = [...(c.knownDefects || [])];
            if (isValve && !defs.includes('valves_slack')) defs.push('valves_slack');
            return {
              ...c,
              engineChecked: true,
              hasValveDefect: isValve,
              knownDefects: defs
            };
          }));
          if (isValve) {
            triggerHaptic(25);
            showPush('⚠️ Обнаружен цокот!', 'Стетоскоп зафиксировал стук клапанов и зазоров толкателей под клапанной крышкой.');
          } else {
            showPush('✓ Клапаны в норме', 'Посторонних металлических шумов в ГБЦ не зафиксировано.');
          }
        }
      };

`;

content = content.substring(0, repStartIndex) + newRepairMethods + content.substring(repEndIndex);
console.log('✓ 3. Repair methods updated and expanded (repairCylinderScoring, repairGbcEmulsion, repairValveDefects, repairBodyPaint, repairFuelInjection, runWorkbenchDefectInspection)');

// -------------------------------------------------------------
// 3b: Update applyProCoding with CAN-Bus check
// -------------------------------------------------------------
const proCodingTarget = 'const targetCar = garageRef.current.find(c => c.id === carId);\n        if (!targetCar || targetCar.isCodedExtra) {';
const proCodingReplacement = `const targetCar = garageRef.current.find(c => c.id === carId);
        if (!targetCar) return;

        const diagInfo = getCarDiagInfo(targetCar);
        if (!diagInfo.canCodePro) {
          showPush('Кодирование недоступно', diagInfo.proMessage || 'На этом автомобиле нет блоков комфорта с CAN-шиной.');
          return;
        }

        if (targetCar.isCodedExtra) {`;

if (content.includes(proCodingTarget)) {
  content = content.replace(proCodingTarget, proCodingReplacement);
  console.log('✓ 3b. applyProCoding updated with CAN-bus era guard');
} else {
  console.error('✗ 3b. proCodingTarget not found!');
  process.exit(1);
}

// -------------------------------------------------------------
// 4. UPDATE renderGarageWorkstationDetail VARIABLES AND BLOCK Г
// -------------------------------------------------------------
const workstationVarsTarget = 'const scrapValue = Math.max(8000, Math.round((targetCar.currentValue || targetCar.marketValue || targetCar.govPrice || 50000) * 0.30));';

const workstationVarsReplacement = `const scrapValue = Math.max(8000, Math.round((targetCar.currentValue || targetCar.marketValue || targetCar.govPrice || 50000) * 0.30));

                const diagInfo = getCarDiagInfo(targetCar);
                const bodyParts = targetCar.bodyParts || getCarBodyParts(targetCar);
                const damagedParts = Object.values(bodyParts).filter(p => p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch');
                const totalBodyCost = damagedParts.reduce((acc, p) => acc + (p.cost || 6000), 0);

                const hasMechDefects = Boolean(
                  targetCar.hasCylinderScuffs ||
                  targetCar.hasEmulsion ||
                  targetCar.hasValveDefect ||
                  targetCar.mechanicalDefect ||
                  targetCar.hasInjectorClog ||
                  targetCar.knownDefects?.includes('cylinder_scoring') ||
                  targetCar.knownDefects?.includes('smoke') ||
                  targetCar.knownDefects?.includes('burnt_valve') ||
                  targetCar.knownDefects?.includes('carbon_deposit') ||
                  targetCar.knownDefects?.includes('valves_slack') ||
                  targetCar.knownDefects?.includes('carb_jets')
                );`;

if (content.includes(workstationVarsTarget)) {
  content = content.replace(workstationVarsTarget, workstationVarsReplacement);
  console.log('✓ 4a. workstation variables added');
} else {
  console.error('✗ 4a. workstationVarsTarget not found!');
  process.exit(1);
}

// 4b: Replace Block Г
const blockGStart = `{/* [БЛОК Г — Зона СТО и сервисного обслуживания] */}`;
const blockGEnd = `{/* [БЛОК Д — Панель действий с автомобилем] */}`;

const blockGStartIndex = content.indexOf(blockGStart);
const blockGEndIndex = content.indexOf(blockGEnd);

if (blockGStartIndex !== -1 && blockGEndIndex !== -1 && blockGEndIndex > blockGStartIndex) {
  const newBlockG = `{/* [БЛОК Г — Зона СТО и сервисного обслуживания] */}
                      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3.5">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold">
                              <i className="fa-solid fa-car-on"></i>
                            </div>
                            <h4 className="text-sm font-black text-white">Сервисный пост (СТО)</h4>
                          </div>
                          <span className={\`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold \${
                            diagInfo.generation === 1 ? 'bg-amber-950/60 border border-amber-500/40 text-amber-300' :
                            diagInfo.generation === 2 ? 'bg-sky-950/60 border border-sky-500/40 text-sky-300' :
                            'bg-indigo-950/60 border border-indigo-500/40 text-indigo-300'
                          }\`}>
                            {diagInfo.badgeText}
                          </span>
                        </div>

                        {/* 1. ЭЛЕКТРОННАЯ ДИАГНОСТИКА (ЭБУ / DTC) */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <i className="fa-solid fa-microchip text-slate-500"></i>
                            <span>Бортовая электроника и ЭБУ</span>
                          </div>

                          {diagInfo.generation === 1 ? (
                            <div className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-slate-400">
                                <i className="fa-solid fa-microchip text-slate-600 text-sm"></i>
                                <span>Электронный блок управления отсутствует (Карбюраторная система)</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">Трамблёр</span>
                            </div>
                          ) : hasErrors ? (
                            <div className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-2xl space-y-2.5">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                                  <i className="fa-solid fa-triangle-exclamation text-rose-400"></i>
                                  <span>Обнаружены активные коды DTC: [{targetCar.obdErrors[0]?.code || 'Check'}] {targetCar.obdErrors[0]?.name || 'Ошибка датчика'}</span>
                                </span>
                                <span className="text-[10px] text-rose-400/80 font-mono">Check Engine</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                  onClick={() => repairCheckEngine(targetCar.id, false)}
                                  className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold rounded-xl text-xs active:scale-95 transition"
                                >
                                  Ремонт дубликатом
                                </button>
                                <button
                                  onClick={() => repairCheckEngine(targetCar.id, true)}
                                  className="p-2 bg-emerald-950 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold rounded-xl text-xs active:scale-95 transition"
                                >
                                  Оригинал + чеки (+реп)
                                </button>
                                <button
                                  onClick={() => tapeCheckEngine(targetCar.id)}
                                  className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-bold rounded-xl text-xs active:scale-95 transition"
                                >
                                  Изолента (300 ₽)
                                </button>
                                <button
                                  onClick={() => clearWithELM(targetCar.id)}
                                  className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-bold rounded-xl text-xs active:scale-95 transition"
                                >
                                  Сброс ELM (500 ₽)
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                                <i className="fa-solid fa-circle-check text-emerald-400 text-sm"></i>
                                <span>Ошибок ЭБУ не обнаружено. Электроника исправна</span>
                              </div>
                              <span className="text-[10px] text-emerald-400/80 font-mono">DTC: 0</span>
                            </div>
                          )}
                        </div>

                        {/* 2. МЕХАНИЧЕСКАЯ ЧАСТЬ (ДВС И НАВЕСНОЕ) */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <i className="fa-solid fa-gears text-slate-500"></i>
                            <span>Механическое состояние силового агрегата</span>
                          </div>

                          {hasMechDefects ? (
                            <div className="p-2.5 bg-rose-950/50 border border-rose-500/50 rounded-2xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-rose-300 font-bold">
                                <i className="fa-solid fa-triangle-exclamation text-rose-400 text-sm animate-pulse"></i>
                                <span>Внимание! Обнаружены механические повреждения силового агрегата</span>
                              </div>
                              <span className="text-[10px] text-rose-400 font-mono font-bold">СТО</span>
                            </div>
                          ) : (!hasErrors) ? (
                            <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                                <i className="fa-solid fa-shield-halved text-emerald-400 text-sm"></i>
                                <span>Двигатель в полном порядке. Механических дефектов не обнаружено</span>
                              </div>
                              <span className="text-[10px] text-emerald-400/80 font-mono">100% Здоров</span>
                            </div>
                          ) : (
                            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-slate-300">
                                <i className="fa-solid fa-gears text-emerald-400 text-sm"></i>
                                <span>Механическая часть ДВС исправна (требуется устранение кодов DTC)</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">ДВС ОК</span>
                            </div>
                          )}
                        </div>

                        {/* 3. БЛОКИ РЕМОНТА СТРОГО ПО НАЛИЧИЮ ДЕФЕКТОВ */}

                        {/* Блок 1: ЦПГ / Капремонт (Задиры гильз) */}
                        {targetCar.hasCylinderScuffs === true ? (
                          <div className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-triangle-exclamation text-rose-400"></i>
                                <span>Критический дефект: задиры в цилиндрах ЦПГ</span>
                              </span>
                              <span className="text-[10px] text-rose-400/80 font-mono">Эндоскопия</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Выявлены глубокие продольные борозды на зеркале цилиндров. Требуется капремонт: расточка блока и запрессовка ремонтных гильз.
                            </div>
                            <button
                              onClick={() => repairCylinderScoring(targetCar.id)}
                              className="w-full py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl text-xs active:scale-95 transition shadow-lg shadow-rose-950/40 flex items-center justify-center gap-1.5"
                            >
                              <i className="fa-solid fa-wrench"></i>
                              <span>Капремонт ЦПГ: гильзовка блока (~{targetCar.tier === 'budget' ? '22 000' : '32 000'} ₽)</span>
                            </button>
                          </div>
                        ) : (!targetCar.endoscopeChecked && targetCar.hidden?.cylinderScoring?.some(Boolean)) ? (
                          <div className="p-3 bg-slate-950/80 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-2">
                            <div className="min-w-0 pr-2">
                              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-microscope text-amber-400"></i>
                                <span>ЦПГ: Требуется дефектовка узла</span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                Цилиндры не проверялись эндоскопом при покупке. Возможны скрытые задиры.
                              </div>
                            </div>
                            <button
                              onClick={() => runWorkbenchDefectInspection(targetCar.id, 'endoscope')}
                              className="shrink-0 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 rounded-xl text-[11px] font-bold transition active:scale-95"
                            >
                              Дефектовка (1 500 ₽)
                            </button>
                          </div>
                        ) : null}

                        {/* Блок 2: ГБЦ / Охлаждение (Эмульсия / Прогар прокладки) */}
                        {targetCar.hasEmulsion === true ? (
                          <div className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-droplet text-rose-400"></i>
                                <span>Дефект ГБЦ: эмульсия / прогар прокладки</span>
                              </span>
                              <span className="text-[10px] text-rose-400/80 font-mono">Щуп масла</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Антифриз попадает в масляные каналы (белая эмульсия). Требуется демонтаж ГБЦ, шлифовка привалочной плоскости и замена прокладки.
                            </div>
                            <button
                              onClick={() => repairGbcEmulsion(targetCar.id)}
                              className="w-full py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl text-xs active:scale-95 transition shadow-lg shadow-rose-950/40 flex items-center justify-center gap-1.5"
                            >
                              <i className="fa-solid fa-wrench"></i>
                              <span>Ремонт ГБЦ: замена прокладки и шлифовка (~{targetCar.tier === 'budget' ? '14 000' : '22 000'} ₽)</span>
                            </button>
                          </div>
                        ) : (!targetCar.dipstickChecked && targetCar.hidden?.engineSmoke) ? (
                          <div className="p-3 bg-slate-950/80 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-2">
                            <div className="min-w-0 pr-2">
                              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-droplet text-amber-400"></i>
                                <span>ГБЦ / Масло: Требуется дефектовка узла</span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                Щуп масла не проверялся. Требуется осмотр на предмет эмульсии и запаха гари.
                              </div>
                            </div>
                            <button
                              onClick={() => runWorkbenchDefectInspection(targetCar.id, 'dipstick')}
                              className="shrink-0 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 rounded-xl text-[11px] font-bold transition active:scale-95"
                            >
                              Проверить щуп (500 ₽)
                            </button>
                          </div>
                        ) : null}

                        {/* Блок 3: Клапанный механизм (Цокот гидрокомпенсаторов / Зазоры) */}
                        {targetCar.hasValveDefect === true ? (
                          <div className="bg-amber-950/40 border border-amber-500/40 p-3 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-gears text-amber-400"></i>
                                <span>Цокот гидрокомпенсаторов / зазоры клапанов</span>
                              </span>
                              <span className="text-[10px] text-amber-400/80 font-mono">Стетоскоп</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Зафиксирован металлический стук в верхней части ГБЦ. Требуется замена толкателей/гидрокомпенсаторов, притирка тарелок и чистка нагара.
                            </div>
                            <button
                              onClick={() => repairValveDefects(targetCar.id)}
                              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs active:scale-95 transition shadow-lg shadow-amber-950/40 flex items-center justify-center gap-1.5"
                            >
                              <i className="fa-solid fa-screwdriver-wrench"></i>
                              <span>Ремонт ГБЦ: притирка и регулировка клапанов (~{targetCar.tier === 'budget' ? '12 000' : '18 000'} ₽)</span>
                            </button>
                          </div>
                        ) : (!targetCar.engineChecked && (targetCar.hidden?.valveDefects?.some(Boolean) || targetCar.hidden?.engineFault === 'lifters')) ? (
                          <div className="p-3 bg-slate-950/80 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-2">
                            <div className="min-w-0 pr-2">
                              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-stethoscope text-amber-400"></i>
                                <span>Клапанный механизм: Требуется дефектовка</span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                ДВС не прослушивался стетоскопом. Возможен скрытый цокот клапанов.
                              </div>
                            </div>
                            <button
                              onClick={() => runWorkbenchDefectInspection(targetCar.id, 'stethoscope')}
                              className="shrink-0 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 rounded-xl text-[11px] font-bold transition active:scale-95"
                            >
                              Прослушать (500 ₽)
                            </button>
                          </div>
                        ) : null}

                        {/* Блок 4: Топливная система (Карбюратор vs Инжектор) */}
                        {(diagInfo.generation === 1 && targetCar.mechanicalDefect) ? (
                          <div className="bg-amber-950/40 border border-amber-500/40 p-3 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-wrench text-amber-400"></i>
                                <span>Засор жиклёров карбюратора</span>
                              </span>
                              <span className="text-[10px] text-amber-400/80">{targetCar.mechanicalDefect?.desc || 'Питание'}</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Нестабильный холостой ход, провалы при открытии второй камеры карбюратора.
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <button
                                onClick={() => repairCheckEngine(targetCar.id, false)}
                                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-bold rounded-xl text-xs active:scale-95 transition"
                              >
                                Настройка в гараже (~{Math.round((targetCar.mechanicalDefect.cost || 4200) * 0.7)} ₽)
                              </button>
                              <button
                                onClick={() => repairCheckEngine(targetCar.id, true)}
                                className="p-2 bg-emerald-950 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold rounded-xl text-xs active:scale-95 transition"
                              >
                                Ремкомплект жиклёров ({targetCar.mechanicalDefect?.cost || 4500} ₽)
                              </button>
                            </div>
                          </div>
                        ) : (diagInfo.generation >= 2 && targetCar.hasInjectorClog) ? (
                          <div className="bg-amber-950/40 border border-amber-500/40 p-3 rounded-2xl space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-spray-can text-amber-400"></i>
                                <span>Загрязнение форсунок / дросселя</span>
                              </span>
                              <span className="text-[10px] text-amber-400/80 font-mono">Инжектор</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Нагар на дроссельной заслонке и смолистые отложения на иглах электромагнитных форсунок.
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <button
                                onClick={() => repairFuelInjection(targetCar.id, false)}
                                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-bold rounded-xl text-xs active:scale-95 transition"
                              >
                                Промывка дросселя (2 800 ₽)
                              </button>
                              <button
                                onClick={() => repairFuelInjection(targetCar.id, true)}
                                className="p-2 bg-emerald-950 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold rounded-xl text-xs active:scale-95 transition"
                              >
                                Ультразвук на стенде (6 500 ₽)
                              </button>
                            </div>
                          </div>
                        ) : null}

                        {/* Блок 5: Малярно-кузовной цех */}
                        {damagedParts.length === 0 ? (
                          <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs text-emerald-300 font-bold">
                              <i className="fa-solid fa-circle-check text-emerald-400 text-sm"></i>
                              <span>Кузов в идеале: все 13 элементов в заводском окрасе</span>
                            </div>
                            <span className="text-[10px] text-emerald-400/80 font-mono">100% Завод</span>
                          </div>
                        ) : (
                          <div className="bg-slate-950 border border-sky-500/40 p-3 rounded-2xl space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-paint-roller text-sky-400"></i>
                                <span>Малярно-кузовной цех: {damagedParts.length} из 13 элементов под ремонт</span>
                              </span>
                              <span className="text-[10px] text-sky-400/80 font-mono">
                                Итого: ~{totalBodyCost.toLocaleString()} ₽
                              </span>
                            </div>

                            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                              {damagedParts.map(part => (
                                <div key={part.id} className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-slate-200 font-bold text-[11px]">{part.name}:</span>
                                    <span className={\`text-[10px] font-bold px-1.5 py-0.5 rounded \${
                                      part.status === 'bondo' ? 'bg-rose-950 text-rose-300 border border-rose-500/40' :
                                      part.status === 'dent' ? 'bg-amber-950 text-amber-300 border border-amber-500/40' :
                                      'bg-sky-950 text-sky-300 border border-sky-500/40'
                                    }\`}>
                                      {part.status === 'bondo' ? \`Шпатлёвка (\${part.thickness} мкм)\` :
                                       part.status === 'dent' ? \`Вмятина (\${part.thickness} мкм)\` :
                                       \`Вторичный окрас (\${part.thickness} мкм)\`}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-mono font-bold text-amber-400">~{part.cost.toLocaleString()} ₽</span>
                                    <button
                                      onClick={() => repairBodyPaint(targetCar.id, part.id)}
                                      className="py-1 px-2 bg-sky-600/30 hover:bg-sky-600 border border-sky-500/50 hover:border-sky-400 text-sky-200 hover:text-white rounded-lg text-[10px] font-bold transition active:scale-95"
                                    >
                                      Окрас
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <button
                              onClick={() => repairBodyPaint(targetCar.id, null)}
                              className="w-full py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition shadow-lg shadow-sky-950/40 flex items-center justify-center gap-1.5"
                            >
                              <i className="fa-solid fa-spray-can"></i>
                              <span>Восстановить все повреждённые элементы в завод (~{totalBodyCost.toLocaleString()} ₽)</span>
                            </button>
                          </div>
                        )}

                        {/* Блок 6: Launch PROS (по эпохам) */}
                        <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <i className="fa-solid fa-microchip text-indigo-400"></i>
                              <span>Кодирование блоков Launch PROS</span>
                              {targetCar.isCodedExtra && (
                                <span className="text-[9px] bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 px-1.5 py-0.5 rounded font-mono font-bold">
                                  PROS
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {targetCar.isCodedExtra ? '+8..15% к цене' : 'Скрытые опции'}
                            </span>
                          </div>

                          {diagInfo.generation === 1 ? (
                            <div className="py-2.5 px-3 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-400 text-xs flex items-center gap-2">
                              <i className="fa-solid fa-ban text-rose-400 shrink-0"></i>
                              <span>Кодирование блоков Launch PROS недоступно (на авто нет шины CAN)</span>
                            </div>
                          ) : diagInfo.generation === 2 ? (
                            <div className="py-2.5 px-3 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-400 text-xs flex items-center gap-2">
                              <i className="fa-solid fa-ban text-amber-400 shrink-0"></i>
                              <span>Кодирование Launch PROS недоступно (K-Line протокол, нет электронных блоков BCM)</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => applyProCoding(targetCar.id)}
                              disabled={targetCar.isCodedExtra || (player.equipment?.obdTier || 0) < 3}
                              className={\`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 \${targetCar.isCodedExtra
                                ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 cursor-default'
                                : (player.equipment?.obdTier || 0) >= 3
                                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 active:scale-95'
                                  : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                                }\`}
                            >
                              <i className={\`fa-solid \${targetCar.isCodedExtra ? 'fa-check' : 'fa-bolt'}\`}></i>
                              <span>
                                {targetCar.isCodedExtra
                                  ? '✓ Закодировано (Сертификат прикреплен: +12% к цене)'
                                  : (player.equipment?.obdTier || 0) >= 3
                                    ? 'Кодировать ЭБУ (+8..15% к цене)'
                                    : 'Требуется Launch PROS (Тир 3)'}
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Замер ЛКП и статус ПТС */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                            <span className="text-slate-400 text-[10px]">Замер ЛКП:</span>
                            <span className={\`font-bold font-mono \${probedCount > 0 ? 'text-sky-400' : 'text-slate-500'}\`}>
                              {probedCount > 0 ? \`\${probedCount} / 13 зон\` : '0 / 13 зон'}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                            <span className="text-slate-400 text-[10px]">ПТС:</span>
                            <span className={\`font-bold \${!isPtsChecked ? 'text-slate-400' : isDublikat ? 'text-amber-400' : 'text-emerald-400'}\`}>
                              {!isPtsChecked ? 'Не проверено' : isDublikat ? 'Дубликат (-10%)' : 'Оригинал'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    `;

  content = content.substring(0, blockGStartIndex) + newBlockG + content.substring(blockGEndIndex);
  console.log('✓ 4b. Block Г replaced with separated statuses and strict conditional rendering');
} else {
  console.error('✗ 4b. Block Г start or end index not found!');
  process.exit(1);
}

// Convert back to CRLF
content = content.replace(/\n/g, '\r\n');

// Ensure no BOM
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.substring(1);
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ Successfully wrote changes to index.html');
console.log('File size:', fs.statSync('index.html').size, 'bytes');
