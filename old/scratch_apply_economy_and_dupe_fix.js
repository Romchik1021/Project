const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Update evaluateLicensePlate and generateRandomPlate
const evalStartMarker = 'function evaluateLicensePlate(letters, digits, region) {';
const evalEndMarker = 'const RUSSIAN_REGIONS_DATABASE = [';

const sEval = content.indexOf(evalStartMarker);
const eEval = content.indexOf(evalEndMarker);

if (sEval === -1 || eEval === -1) {
  console.error('Cannot locate evaluateLicensePlate markers', { sEval, eEval });
  process.exit(1);
}

const newEvalFunction = `function evaluateLicensePlate(letters, digits, region) {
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

      const moscowGovRegions = ['77', '97', '99', '177', '197', '777', '797', '799', '977'];
      if (lStr === 'АМР' && moscowGovRegions.includes(rStr)) {
        if (dStr === '001') {
          return { plate: plateCode, value: 350000, desc: 'Правительственный АМР (Первая сотня)', rarity: 'legendary' };
        }
        return { plate: plateCode, value: 220000, desc: 'Серия АМР (Госведомство)', rarity: 'legendary' };
      }
      if (lStr === 'ЕКХ' && moscowGovRegions.includes(rStr)) {
        return { plate: plateCode, value: 240000, desc: 'Спецсерия ЕКХ (ФСО РФ)', rarity: 'legendary' };
      }
      if (lStr === 'ВОР') {
        const val = dStr === '777' ? 160000 : 95000;
        return { plate: plateCode, value: val, desc: 'Серия ВОР (Блатная классика)', rarity: 'elite' };
      }
      if (lStr === 'ХАМ') {
        return { plate: plateCode, value: 65000, desc: 'Серия ХАМ', rarity: 'rare' };
      }
      if (lStr === 'САС' || lStr === 'КРА') {
        return { plate: plateCode, value: 55000, desc: \`Серия \${lStr} (Спецгараж)\`, rarity: 'rare' };
      }

      const allLettersSame = (lArr[0] === lArr[1] && lArr[1] === lArr[2]);
      if (allLettersSame) {
        if (dStr === '777') {
          return { plate: plateCode, value: 130000, desc: \`Три семерки + \${lStr}\`, rarity: 'elite' };
        }
        if (dStr[0] === dStr[1] && dStr[1] === dStr[2]) {
          return { plate: plateCode, value: 85000, desc: \`Три одинаковых цифры + \${lStr}\`, rarity: 'rare' };
        }
        if (dStr[0] === dStr[2]) {
          return { plate: plateCode, value: 45000, desc: \`Зеркалка + \${lStr}\`, rarity: 'rare' };
        }
        return { plate: plateCode, value: 35000, desc: \`Серия \${lStr}\`, rarity: 'rare' };
      }

      if (dStr === '777') {
        const bonus = (rStr === '777' || rStr === '77') ? 20000 : 0;
        return { plate: plateCode, value: 75000 + bonus, desc: bonus > 0 ? 'Три топора 777 под регион' : 'Три топора (777)', rarity: 'rare' };
      }
      if (dStr[0] === dStr[1] && dStr[1] === dStr[2]) {
        return { plate: plateCode, value: 55000, desc: \`Три одинаковых (\${dStr})\`, rarity: 'rare' };
      }
      if (['001', '002', '003', '004', '005', '006', '007', '008', '009'].includes(dStr)) {
        return { plate: plateCode, value: 35000, desc: \`Первый десяток (\${dStr})\`, rarity: 'special' };
      }
      if (dStr.endsWith('00')) {
        return { plate: plateCode, value: 25000, desc: \`Круглая сотня (\${dStr})\`, rarity: 'special' };
      }
      if (dStr[0] === dStr[2] && dStr[0] !== dStr[1]) {
        return { plate: plateCode, value: 18000, desc: \`Зеркальный номер (\${dStr})\`, rarity: 'special' };
      }

      if (dStr === rStr || ('0' + rStr === dStr)) {
        return { plate: plateCode, value: 15000, desc: \`Номер под регион (\${rStr})\`, rarity: 'special' };
      }

      // 6. Обычный рядовой номер (не имеет коллекционной наценки на авто)
      return { plate: plateCode, value: 0, desc: 'Обычный рядовой госномер', rarity: 'common' };
    }

    function generateRandomPlate(region = '777') {
      const l1 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const l2 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const l3 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const num = String(Math.floor(100 + Math.random() * 899));
      return {
        region: String(region),
        letters: [l1, l2, l3],
        digits: num,
        isSpinning: false,
        isSold: false,
        isClaimed: false
      };
    }

    `;

content = content.substring(0, sEval) + newEvalFunction + content.substring(eEval);

// 2. Update state and handlers in main component
const sHandlerMarker = 'const [mreoModalOpen, setMreoModalOpen] = useState(false);';
const eHandlerMarker = 'const handleOpenPlateInstall = (item) => {';

const sH = content.indexOf(sHandlerMarker);
const eH = content.indexOf(eHandlerMarker);

if (sH === -1 || eH === -1) {
  console.error('Cannot locate handler markers', { sH, eH });
  process.exit(1);
}

const newHandlers = `const [mreoModalOpen, setMreoModalOpen] = useState(false);
      const [mreoSubTab, setMreoSubTab] = useState('roulette'); // 'roulette' | 'safe'
      const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
      const [regionSearchQuery, setRegionSearchQuery] = useState('');
      const [mreoPlateState, setMreoPlateState] = useState(() => (typeof generateRandomPlate === 'function' ? generateRandomPlate('777') : {
        region: '777',
        letters: ['А', 'В', 'Е'],
        digits: '342',
        isSpinning: false,
        isSold: false,
        isClaimed: false
      }));
      const [mreoPlateInstallTarget, setMreoPlateInstallTarget] = useState(null);

      const handleMreoSpin = (spinType) => {
        if (mreoPlateState.isSpinning) return;
        const cost = spinType === 'digits' ? 12000 : (spinType === 'letters' ? 18000 : 25000);
        if (player.cash < cost) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Недостаточно средств', \`На крутку требуется \${cost.toLocaleString()} ₽ с баланса!\`);
          return;
        }

        if (typeof sfx?.playDice === 'function') sfx.playDice();
        else if (typeof sfx?.playTap === 'function') sfx.playTap();

        setPlayer(p => ({
          ...p,
          cash: Math.max(0, p.cash - cost)
        }));
        const spinDesc = spinType === 'digits' ? 'Крутка цифр' : (spinType === 'letters' ? 'Крутка букв' : 'Полная крутка знака');
        addBankRecord('expense', \`Терминал МРЭО: \${spinDesc}\`, cost, 'mreo_spin');

        let newLetters = [...mreoPlateState.letters];
        let newDigits = mreoPlateState.digits;

        if (spinType === 'letters' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.005) {
            newLetters = ['А', 'М', 'Р'];
          } else if (roll < 0.010) {
            newLetters = ['Е', 'К', 'Х'];
          } else if (roll < 0.020) {
            newLetters = ['В', 'О', 'Р'];
          } else if (roll < 0.035) {
            newLetters = ['Х', 'А', 'М'];
          } else if (roll < 0.065) {
            const sameL = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
            newLetters = [sameL, sameL, sameL];
          } else {
            newLetters = [
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)]
            ];
          }
        }

        if (spinType === 'digits' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.015) {
            newDigits = '777';
          } else if (roll < 0.050) {
            const triples = ['111', '222', '333', '444', '555', '666', '888', '999'];
            newDigits = triples[Math.floor(Math.random() * triples.length)];
          } else if (roll < 0.090) {
            const d = Math.floor(1 + Math.random() * 9);
            newDigits = \`00\${d}\`;
          } else if (roll < 0.150) {
            const hundreds = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
            newDigits = hundreds[Math.floor(Math.random() * hundreds.length)];
          } else if (roll < 0.230) {
            const d1 = Math.floor(1 + Math.random() * 9);
            const d2 = Math.floor(Math.random() * 10);
            newDigits = \`\${d1}\${d2}\${d1}\`;
          } else {
            newDigits = String(Math.floor(100 + Math.random() * 899));
          }
        }

        setMreoPlateState(prev => ({
          ...prev,
          letters: newLetters,
          digits: newDigits,
          isSpinning: false,
          isSold: false,
          isClaimed: false
        }));
      };

      const handleSavePlateToSafe = () => {
        if (mreoPlateState.isClaimed || mreoPlateState.isSold) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Номер уже забран', 'Этот госномер уже забран в сейф или сдан на биржу. Крутите новый!');
          return;
        }

        const curSaved = player.savedPlates || [];
        if (curSaved.length >= 6) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Сейф переполнен', 'В сейфе максимум 6 номеров. Освободите место!');
          return;
        }

        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);

        if (curSaved.some(sp => sp.plate === evalRes.plate)) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Номер уже в сейфе', \`ГРЗ \${evalRes.plate} уже есть в вашей коллекции!\`);
          return;
        }

        const newPlateItem = {
          id: 'plate_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          plate: evalRes.plate,
          letters: [...mreoPlateState.letters],
          digits: mreoPlateState.digits,
          region: mreoPlateState.region,
          value: evalRes.value,
          desc: evalRes.desc,
          rarity: evalRes.rarity,
          savedAt: Date.now()
        };

        setMreoPlateState(prev => ({ ...prev, isClaimed: true }));
        setPlayer(p => ({
          ...p,
          savedPlates: [...(p.savedPlates || []), newPlateItem]
        }));

        if (typeof sfx?.playSuccess === 'function') sfx.playSuccess();
        else if (typeof sfx?.playCash === 'function') sfx.playCash();

        showPush('Номер сохранен!', \`ГРЗ \${evalRes.plate} отправлен в сейф (\${curSaved.length + 1}/6)\`);
      };

      const handleInstantPlateSell = () => {
        if (mreoPlateState.isClaimed || mreoPlateState.isSold || mreoPlateState.isSpinning) return;
        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);
        const payout = evalRes.value > 0 ? Math.round(evalRes.value * 0.55) : 500;

        setMreoPlateState(prev => ({ ...prev, isSold: true }));
        setPlayer(p => ({
          ...p,
          cash: p.cash + payout,
          totalProfit: (p.totalProfit || 0) + payout
        }));

        addBankRecord('income', \`Сдача ГРЗ на бирже: \${evalRes.plate}\`, payout, 'mreo_sell');
        if (typeof sfx?.playCash === 'function') sfx.playCash();
        showPush('Номер сдан на биржу', \`ГРЗ \${evalRes.plate} выкуплен за \${payout.toLocaleString()} ₽\`);
      };

      `;

content = content.substring(0, sH) + newHandlers + content.substring(eH);

// 3. Update buttons and pricing labels in roulette UI
const oldSpinButtonsMarker = '<div className="grid grid-cols-3 gap-2">';
const oldSpinButtonsEnd = '{/* Действия с текущим знаком (с защитой от дюпа isSold) */}';

const sSpin = content.indexOf(oldSpinButtonsMarker);
const eSpin = content.indexOf(oldSpinButtonsEnd);

if (sSpin === -1 || eSpin === -1) {
  console.error('Cannot locate spin button markers', { sSpin, eSpin });
  process.exit(1);
}

const newSpinButtons = `<div className="grid grid-cols-3 gap-2">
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
                          </div>
                        </div>

                        `;

content = content.substring(0, sSpin) + newSpinButtons + content.substring(eSpin);

// 4. Update the Action Buttons under roulette (В сейф / Сдать)
const oldActionsMarker = '{/* Действия с текущим знаком (с защитой от дюпа isSold) */}';
const oldActionsEnd = '{/* 4. ТЕЛО: ВКЛАДКА 2 (СЕЙФ И ПЕРЕВЕС НА МАШИНЫ) */}';

const sAct = content.indexOf(oldActionsMarker);
const eAct = content.indexOf(oldActionsEnd);

if (sAct === -1 || eAct === -1) {
  console.error('Cannot locate actions markers', { sAct, eAct });
  process.exit(1);
}

const newActionsBlock = `{/* Действия с текущим знаком (с полной защитой от дублирования isClaimed & isSold) */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isSafeFull || mreoPlateState.isClaimed || mreoPlateState.isSold}
                            onClick={handleSavePlateToSafe}
                            className={'py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 ' + (
                              (isSafeFull || mreoPlateState.isClaimed || mreoPlateState.isSold)
                                ? 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                                : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20'
                            )}
                          >
                            <i className={mreoPlateState.isClaimed ? 'fa-solid fa-check' : 'fa-solid fa-vault'}></i>
                            <span>
                              {mreoPlateState.isClaimed
                                ? '✓ Уже в сейфе'
                                : (mreoPlateState.isSold
                                  ? 'Уже продан'
                                  : (isSafeFull ? 'Сейф полон (6/6)' : 'В сейф (' + savedCount + '/6)'))}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={mreoPlateState.isSold || mreoPlateState.isClaimed || mreoPlateState.isSpinning}
                            onClick={handleInstantPlateSell}
                            className={'py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg ' + (
                              (mreoPlateState.isSold || mreoPlateState.isClaimed)
                                ? 'bg-slate-800 text-slate-500 border border-slate-700/60 cursor-not-allowed shadow-none'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                            )}
                          >
                            <i className={mreoPlateState.isSold ? 'fa-solid fa-check' : 'fa-solid fa-ruble-sign'}></i>
                            <span>
                              {mreoPlateState.isSold
                                ? '✓ Продан на биржу'
                                : (mreoPlateState.isClaimed
                                  ? 'Уже в сейфе'
                                  : (buyoutValue > 500 ? 'Сдать (+' + buyoutValue.toLocaleString() + ' ₽)' : 'Утиль (500 ₽)'))}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  `;

content = content.substring(0, sAct) + newActionsBlock + content.substring(eAct);

// 5. Update buyoutValue formula in roulette render:
const oldBuyoutFormula = 'const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.75) : 2500;';
const newBuyoutFormula = 'const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.55) : 500;';

if (content.includes(oldBuyoutFormula)) {
  content = content.replace(oldBuyoutFormula, newBuyoutFormula);
}

// 6. In Safe Tab sell value:
const oldSafeSell = 'const sellValue = item.value > 0 ? Math.round(item.value * 0.85) : 2500;';
const newSafeSell = 'const sellValue = item.value > 0 ? Math.round(item.value * 0.60) : 500;';

if (content.includes(oldSafeSell)) {
  content = content.replace(oldSafeSell, newSafeSell);
}

fs.writeFileSync(indexPath, content, 'utf8');
console.log('✅ Successfully applied economy rebalance and anti-duplication protection to index.html');
