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

// 1. Replace evaluateLicensePlate with synergistic combo formula & add getMreoSpinCost
const oldEvalTarget = `    function evaluateLicensePlate(letters, digits, region) {
      const lArr = Array.isArray(letters) ? letters : [letters[0] || 'А', letters[1] || 'А', letters[2] || 'А'];
      const lStr = lArr.join('');
      const dStr = String(digits || '100').padStart(3, '0');
      const rStr = String(region || '777');
      const plateCode = \`\${lArr[0]}\${dStr}\${lArr[1]}\${lArr[2]}\${rStr}\`;

      if (typeof MOD_POOLS !== 'undefined' && MOD_POOLS.premium && MOD_POOLS.premium.plates) {
        const foundExact = MOD_POOLS.premium.plates.find(p => p.plate === plateCode);
        if (foundExact) {
          return {
            plate: plateCode,
            value: foundExact.value,
            desc: foundExact.desc,
            rarity: foundExact.value >= 200000 ? 'legendary' : (foundExact.value >= 70000 ? 'elite' : 'rare')
          };
        }
      }

      const moscowGovRegions = ['77', '97', '99', '177', '197', '777', '797', '799'];
      if (lStr === 'АМР' && moscowGovRegions.includes(rStr)) {
        if (dStr === '001') {
          return { plate: plateCode, value: 380000, desc: 'Правительственный АМР (Первая сотня)', rarity: 'legendary' };
        }
        return { plate: plateCode, value: 240000, desc: 'Серия АМР (Госведомство)', rarity: 'legendary' };
      }
      if (lStr === 'ЕКХ' && moscowGovRegions.includes(rStr)) {
        return { plate: plateCode, value: 260000, desc: 'Спецсерия ЕКХ (ФСО РФ)', rarity: 'legendary' };
      }
      if (lStr === 'ВОР') {
        const val = dStr === '777' ? 180000 : 120000;
        return { plate: plateCode, value: val, desc: 'Серия ВОР (Блатная классика)', rarity: 'elite' };
      }
      if (lStr === 'ХАМ') {
        return { plate: plateCode, value: 85000, desc: 'Серия ХАМ', rarity: 'rare' };
      }
      if (lStr === 'САС' || lStr === 'КРА') {
        return { plate: plateCode, value: 75000, desc: \`Серия \${lStr} (Спецгараж)\`, rarity: 'rare' };
      }

      const allLettersSame = (lArr[0] === lArr[1] && lArr[1] === lArr[2]);
      if (allLettersSame) {
        if (dStr === '777') {
          return { plate: plateCode, value: 140000, desc: \`Три семерки + \${lStr}\`, rarity: 'elite' };
        }
        if (dStr[0] === dStr[1] && dStr[1] === dStr[2]) {
          return { plate: plateCode, value: 95000, desc: \`Три одинаковых цифры + \${lStr}\`, rarity: 'elite' };
        }
        if (dStr[0] === dStr[2]) {
          return { plate: plateCode, value: 55000, desc: \`Зеркалка + \${lStr}\`, rarity: 'rare' };
        }
        return { plate: plateCode, value: 40000, desc: \`Серия \${lStr}\`, rarity: 'rare' };
      }

      if (dStr === '777') {
        const bonus = (rStr === '777' || rStr === '77') ? 25000 : 0;
        return { plate: plateCode, value: 85000 + bonus, desc: bonus > 0 ? 'Три топора 777 в цвет региона' : 'Три топора (777)', rarity: 'elite' };
      }
      if (dStr[0] === dStr[1] && dStr[1] === dStr[2]) {
        return { plate: plateCode, value: 65000, desc: \`Три одинаковых (\${dStr})\`, rarity: 'rare' };
      }
      if (['001', '002', '003', '004', '005', '006', '007', '008', '009'].includes(dStr)) {
        return { plate: plateCode, value: 45000, desc: \`Первый десяток (\${dStr})\`, rarity: 'rare' };
      }
      if (dStr.endsWith('00')) {
        return { plate: plateCode, value: 35000, desc: \`Круглая сотня (\${dStr})\`, rarity: 'special' };
      }
      if (dStr[0] === dStr[2] && dStr[0] !== dStr[1]) {
        return { plate: plateCode, value: 25000, desc: \`Зеркальный номер (\${dStr})\`, rarity: 'special' };
      }

      if (dStr === rStr || ('0' + rStr === dStr)) {
        return { plate: plateCode, value: 20000, desc: \`Номер под регион (\${rStr})\`, rarity: 'special' };
      }

      // 6. Обычный рядовой номер (без наценки к авто)
      return { plate: plateCode, value: 0, desc: 'Обычный рядовой госномер', rarity: 'common' };
    }`;

const newEvalCode = `    function getMreoSpinCost(spinType, region) {
      const rStr = String(region || '777');
      const moscowCodes = ['77', '97', '99', '177', '197', '199', '777', '797', '799', '977'];
      const spbCodes = ['78', '98', '178', '198'];
      const popularCodes = ['50', '90', '150', '190', '750', '790', '23', '93', '123', '193'];

      let coef = 0.4; // Базовая региональная ставка (дешевле в 2.5 раза)
      if (moscowCodes.includes(rStr)) {
        coef = 1.0;
      } else if (spbCodes.includes(rStr)) {
        coef = 0.75;
      } else if (popularCodes.includes(rStr)) {
        coef = 0.6;
      }

      const baseCosts = {
        digits: 12000,
        letters: 18000,
        all: 25000
      };

      const rawCost = (baseCosts[spinType] || 25000) * coef;
      return Math.round(rawCost / 100) * 100;
    }

    function evaluateLicensePlate(letters, digits, region) {
      const lArr = Array.isArray(letters) ? letters : [letters[0] || 'А', letters[1] || 'А', letters[2] || 'А'];
      const lStr = lArr.join('');
      const dStr = String(digits || '100').padStart(3, '0');
      const rStr = String(region || '777');
      const plateCode = \`\${lArr[0]}\${dStr}\${lArr[1]}\${lArr[2]}\${rStr}\`;

      if (typeof MOD_POOLS !== 'undefined' && MOD_POOLS.premium && MOD_POOLS.premium.plates) {
        const foundExact = MOD_POOLS.premium.plates.find(p => p.plate === plateCode);
        if (foundExact) {
          return {
            plate: plateCode,
            value: foundExact.value,
            desc: foundExact.desc,
            rarity: foundExact.value >= 300000 ? 'legendary' : (foundExact.value >= 120000 ? 'elite' : 'rare')
          };
        }
      }

      const moscowGovRegions = ['77', '97', '99', '177', '197', '199', '777', '797', '799', '977'];
      const spbRegions = ['78', '98', '178', '198'];
      const isMoscow = moscowGovRegions.includes(rStr);
      const isSpb = spbRegions.includes(rStr);

      // --- 1. ОЦЕНКА БУКВЕННОЙ СЕРИИ ---
      let letterBase = 0;
      let letterDesc = '';
      let letterRarity = 'common';

      if (lStr === 'АМР') {
        letterBase = isMoscow ? 300000 : 160000;
        letterDesc = isMoscow ? 'Правительственный АМР' : 'Серия АМР';
        letterRarity = 'legendary';
      } else if (lStr === 'ЕКХ') {
        letterBase = isMoscow ? 280000 : 150000;
        letterDesc = isMoscow ? 'Спецсерия ЕКХ (ФСО РФ)' : 'Серия ЕКХ';
        letterRarity = 'legendary';
      } else if (lStr === 'ВОР') {
        letterBase = 150000;
        letterDesc = 'Серия ВОР (Блатная классика)';
        letterRarity = 'elite';
      } else if (lStr === 'ХАМ') {
        letterBase = 85000;
        letterDesc = 'Серия ХАМ';
        letterRarity = 'rare';
      } else if (lStr === 'САС' || lStr === 'КРА') {
        letterBase = 75000;
        letterDesc = \`Серия \${lStr} (Спецгараж)\`;
        letterRarity = 'rare';
      } else if (lArr[0] === lArr[1] && lArr[1] === lArr[2]) {
        letterBase = 90000;
        letterDesc = \`Серия \${lStr} (Одинаковые буквы)\`;
        letterRarity = 'elite';
      }

      // --- 2. ОЦЕНКА ЦИФРОВОЙ КОМБИНАЦИИ ---
      let digitMultiplier = 1.0;
      let digitStandaloneValue = 0;
      let digitDesc = '';
      let digitRarity = 'common';

      const isAllDigitsSame = (dStr[0] === dStr[1] && dStr[1] === dStr[2]);

      if (dStr === '777') {
        digitMultiplier = 2.6; // Синергетический мультипликатор для комбо
        digitStandaloneValue = 120000;
        digitDesc = 'Три семерки (777)';
        digitRarity = 'elite';
      } else if (dStr === '666') {
        digitMultiplier = 2.3; // Синергетический мультипликатор для трех шестерок
        digitStandaloneValue = 100000;
        digitDesc = 'Три шестерки (666)';
        digitRarity = 'elite';
      } else if (isAllDigitsSame) {
        digitMultiplier = 2.0;
        digitStandaloneValue = 85000;
        digitDesc = \`Три одинаковые (\${dStr})\`;
        digitRarity = 'rare';
      } else if (dStr === '001') {
        digitMultiplier = 2.4;
        digitStandaloneValue = 95000;
        digitDesc = 'Первый номер (001)';
        digitRarity = 'elite';
      } else if (['002', '003', '004', '005', '006', '007', '008', '009'].includes(dStr)) {
        digitMultiplier = 1.6;
        digitStandaloneValue = 55000;
        digitDesc = \`Первый десяток (\${dStr})\`;
        digitRarity = 'rare';
      } else if (dStr.endsWith('00')) {
        digitMultiplier = 1.35;
        digitStandaloneValue = 40000;
        digitDesc = \`Круглая сотня (\${dStr})\`;
        digitRarity = 'special';
      } else if (dStr[0] === dStr[2] && dStr[0] !== dStr[1]) {
        digitMultiplier = 1.25;
        digitStandaloneValue = 28000;
        digitDesc = \`Зеркалка (\${dStr})\`;
        digitRarity = 'special';
      }

      // --- 3. РЕГИОНАЛЬНЫЙ КОЭФФИЦИЕНТ И БОНУСЫ ---
      let regionMultiplier = 1.0;
      if (isMoscow) {
        regionMultiplier = 1.35;
      } else if (isSpb) {
        regionMultiplier = 1.15;
      }

      let directRegionBonus = 0;
      if (dStr === '777' && (rStr === '777' || rStr === '77')) {
        directRegionBonus += 60000;
      }
      if (dStr === rStr || ('0' + rStr === dStr)) {
        directRegionBonus += 45000;
      }

      // --- 4. СИНЕРГЕТИЧЕСКИЙ РАСЧЕТ ИТОГОВОЙ НАЦЕНКИ ---
      let totalValue = 0;
      let finalDesc = '';
      let finalRarity = 'common';

      if (letterBase > 0 && digitMultiplier > 1.0) {
        totalValue = Math.round((letterBase * digitMultiplier * regionMultiplier) + directRegionBonus);
        finalDesc = \`\${letterDesc} + \${digitDesc}\`;
        finalRarity = totalValue >= 350000 ? 'legendary' : 'elite';
      } else if (letterBase > 0) {
        totalValue = Math.round((letterBase * regionMultiplier) + directRegionBonus);
        finalDesc = letterDesc;
        finalRarity = letterRarity;
      } else if (digitStandaloneValue > 0) {
        totalValue = Math.round((digitStandaloneValue * regionMultiplier) + directRegionBonus);
        finalDesc = (directRegionBonus > 0 && dStr === '777') ? 'Три топора 777 в цвет региона' : digitDesc;
        finalRarity = digitRarity;
      } else if (directRegionBonus > 0) {
        totalValue = directRegionBonus;
        finalDesc = \`Номер под регион (\${rStr})\`;
        finalRarity = 'special';
      } else {
        totalValue = 0;
        finalDesc = 'Обычный рядовой госномер';
        finalRarity = 'common';
      }

      return {
        plate: plateCode,
        value: totalValue,
        desc: finalDesc,
        rarity: finalRarity
      };
    }`;

content = replaceExactlyOnce(content, oldEvalTarget, newEvalCode, 'Synergistic evaluateLicensePlate');

// 2. Update handleMreoSpin to use getMreoSpinCost
const oldSpinCostLine = `        const cost = spinType === 'digits' ? 12000 : (spinType === 'letters' ? 18000 : 25000);`;
const newSpinCostLine = `        const cost = getMreoSpinCost(spinType, mreoPlateState.region);`;

content = replaceExactlyOnce(content, oldSpinCostLine, newSpinCostLine, 'handleMreoSpin Cost calculation');

// 3. Update spin buttons UI to display dynamic regional costs
const oldSpinButtonsUI = `                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('digits')}
                              className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                            >
                              <span className="font-black text-xs text-sky-400">Цифры</span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-mono">12 000 ₽</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('letters')}
                              className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                            >
                              <span className="font-black text-xs text-amber-400">Буквы</span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-mono">18 000 ₽</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('all')}
                              className="py-3 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 flex flex-col items-center justify-center transition active:scale-95 shadow-md shadow-amber-500/15"
                            >
                              <span className="font-black text-xs">Всё сразу</span>
                              <span className="text-[10px] text-slate-900 font-mono font-bold mt-0.5">25 000 ₽</span>
                            </button>
                          </div>`;

const newSpinButtonsUI = `                          {(() => {
                            const costDigits = getMreoSpinCost('digits', mreoPlateState.region);
                            const costLetters = getMreoSpinCost('letters', mreoPlateState.region);
                            const costAll = getMreoSpinCost('all', mreoPlateState.region);
                            return (
                              <div className="grid grid-cols-3 gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleMreoSpin('digits')}
                                  className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                                >
                                  <span className="font-black text-xs text-sky-400">Цифры</span>
                                  <span className="text-[10px] text-slate-400 mt-0.5 font-mono">{costDigits.toLocaleString()} ₽</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMreoSpin('letters')}
                                  className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                                >
                                  <span className="font-black text-xs text-amber-400">Буквы</span>
                                  <span className="text-[10px] text-slate-400 mt-0.5 font-mono">{costLetters.toLocaleString()} ₽</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMreoSpin('all')}
                                  className="py-3 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 flex flex-col items-center justify-center transition active:scale-95 shadow-md shadow-amber-500/15"
                                >
                                  <span className="font-black text-xs">Всё сразу</span>
                                  <span className="text-[10px] text-slate-900 font-mono font-bold mt-0.5">{costAll.toLocaleString()} ₽</span>
                                </button>
                              </div>
                            );
                          })()}`;

content = replaceExactlyOnce(content, oldSpinButtonsUI, newSpinButtonsUI, 'Dynamic Spin Buttons UI');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully updated MREO synergy and regional tariffs!');
