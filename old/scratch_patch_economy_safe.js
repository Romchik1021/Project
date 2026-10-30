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

// 1. Update ordinary plate return in evaluateLicensePlate
const targetOrdinary = `      // 6. Обычный рядовой номер (базовая стоимость 2 500 – 3 500 ₽)
      const baseHash = (plateCode.charCodeAt(0) + plateCode.charCodeAt(1) + plateCode.charCodeAt(2) + Number(dStr)) % 3;
      const baseOrdinaryValue = 2500 + baseHash * 500; // 2500, 3000, 3500 ₽
      return { plate: plateCode, value: baseOrdinaryValue, desc: 'Рядовой госномер', rarity: 'common' };`;

const replacementOrdinary = `      // 6. Обычный рядовой номер (без наценки к авто)
      return { plate: plateCode, value: 0, desc: 'Обычный рядовой госномер', rarity: 'common' };`;

content = replaceExactlyOnce(content, targetOrdinary, replacementOrdinary, 'Ordinary Plate Eval');

// 2. Update generateRandomPlate to include isClaimed: false
const targetGenRandom = `    function generateRandomPlate(region = '777') {
      const l1 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const l2 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const l3 = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
      const num = String(Math.floor(100 + Math.random() * 899));
      return {
        region: String(region),
        letters: [l1, l2, l3],
        digits: num,
        isSpinning: false,
        isSold: false
      };
    }`;

const replacementGenRandom = `    function generateRandomPlate(region = '777') {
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
    }`;

content = replaceExactlyOnce(content, targetGenRandom, replacementGenRandom, 'generateRandomPlate isClaimed');

// 3. Update mreoPlateState initial state
const targetInitState = `      const [mreoPlateState, setMreoPlateState] = useState(() => (typeof generateRandomPlate === 'function' ? generateRandomPlate('777') : {
        region: '777',
        letters: ['А', 'В', 'Е'],
        digits: '342',
        isSpinning: false,
        isSold: false
      }));`;

const replacementInitState = `      const [mreoPlateState, setMreoPlateState] = useState(() => (typeof generateRandomPlate === 'function' ? generateRandomPlate('777') : {
        region: '777',
        letters: ['А', 'В', 'Е'],
        digits: '342',
        isSpinning: false,
        isSold: false,
        isClaimed: false
      }));`;

content = replaceExactlyOnce(content, targetInitState, replacementInitState, 'mreoPlateState Initial State');

// 4. Update handleMreoSpin, handleSavePlateToSafe, handleInstantPlateSell, handleSellSavedPlate
const targetHandlers = `      const handleMreoSpin = (spinType) => {
        if (mreoPlateState.isSpinning) return;
        const cost = spinType === 'digits' ? 5000 : (spinType === 'letters' ? 8000 : 10000);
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
          if (roll < 0.03) {
            newLetters = ['А', 'М', 'Р'];
          } else if (roll < 0.06) {
            newLetters = ['Е', 'К', 'Х'];
          } else if (roll < 0.10) {
            newLetters = ['В', 'О', 'Р'];
          } else if (roll < 0.18) {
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
          if (roll < 0.05) {
            newDigits = '777';
          } else if (roll < 0.14) {
            const triples = ['111', '222', '333', '444', '555', '666', '888', '999'];
            newDigits = triples[Math.floor(Math.random() * triples.length)];
          } else if (roll < 0.22) {
            const hundreds = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
            newDigits = hundreds[Math.floor(Math.random() * hundreds.length)];
          } else if (roll < 0.30) {
            const d1 = Math.floor(1 + Math.random() * 9);
            const d2 = Math.floor(Math.random() * 10);
            newDigits = \`\${d1}\${d2}\${d1}\`;
          } else if (roll < 0.35) {
            const d = Math.floor(1 + Math.random() * 9);
            newDigits = \`00\${d}\`;
          } else {
            newDigits = String(Math.floor(100 + Math.random() * 899));
          }
        }

        setMreoPlateState(prev => ({
          ...prev,
          letters: newLetters,
          digits: newDigits,
          isSpinning: false,
          isSold: false
        }));
      };

      const handleSavePlateToSafe = () => {
        if (mreoPlateState.isSold) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Номер уже сдан', 'Этот госномер уже продан на бирже. Сделайте новую крутку!');
          return;
        }

        const curCount = (player.savedPlates || []).length;
        if (curCount >= 6) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Сейф переполнен', 'В сейфе максимум 6 номеров. Освободите место!');
          return;
        }

        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);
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

        setPlayer(p => ({
          ...p,
          savedPlates: [...(p.savedPlates || []), newPlateItem]
        }));

        if (typeof sfx?.playSuccess === 'function') sfx.playSuccess();
        else if (typeof sfx?.playCash === 'function') sfx.playCash();

        showPush('Номер сохранен!', \`ГРЗ \${evalRes.plate} отправлен в сейф (\${curCount + 1}/6)\`);
      };

      const handleInstantPlateSell = () => {
        if (mreoPlateState.isSold || mreoPlateState.isSpinning) return;
        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);
        const payout = evalRes.value > 0 ? Math.round(evalRes.value * 0.75) : 2500;

        setMreoPlateState(prev => ({ ...prev, isSold: true }));
        setPlayer(p => ({
          ...p,
          cash: p.cash + payout,
          totalProfit: (p.totalProfit || 0) + payout
        }));

        addBankRecord('income', \`Сдача ГРЗ на бирже: \${evalRes.plate}\`, payout, 'mreo_sell');
        if (typeof sfx?.playCash === 'function') sfx.playCash();
        showPush('Номер сдан на биржу', \`ГРЗ \${evalRes.plate} выкуплен за \${payout.toLocaleString()} ₽\`);
      };`;

const replacementHandlers = `      const handleMreoSpin = (spinType) => {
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
          if (roll < 0.008) {
            newLetters = ['А', 'М', 'Р'];
          } else if (roll < 0.018) {
            newLetters = ['Е', 'К', 'Х'];
          } else if (roll < 0.040) {
            newLetters = ['В', 'О', 'Р'];
          } else if (roll < 0.065) {
            newLetters = ['Х', 'А', 'М'];
          } else if (roll < 0.090) {
            newLetters = Math.random() < 0.5 ? ['С', 'А', 'С'] : ['К', 'Р', 'А'];
          } else if (roll < 0.150) {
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
          } else if (roll < 0.045) {
            const triples = ['111', '222', '333', '444', '555', '666', '888', '999'];
            newDigits = triples[Math.floor(Math.random() * triples.length)];
          } else if (roll < 0.080) {
            const d = Math.floor(1 + Math.random() * 9);
            newDigits = \`00\${d}\`;
          } else if (roll < 0.140) {
            const hundreds = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
            newDigits = hundreds[Math.floor(Math.random() * hundreds.length)];
          } else if (roll < 0.220) {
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
        if (mreoPlateState.isSold) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Номер уже сдан', 'Этот госномер уже продан на бирже. Сделайте новую крутку!');
          return;
        }
        if (mreoPlateState.isClaimed) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Номер уже в сейфе', 'Этот госномер уже сохранен в вашем сейфе!');
          return;
        }

        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);

        const curSaved = player.savedPlates || [];
        if (curSaved.some(sp => sp.plate === evalRes.plate)) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Дубликат номера', \`Знак \${evalRes.plate} уже хранится в вашем сейфе!\`);
          return;
        }

        if (curSaved.length >= 6) {
          if (typeof sfx?.playBeep === 'function') sfx.playBeep();
          showPush('Сейф переполнен', 'В сейфе максимум 6 номеров. Освободите место!');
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
        if (mreoPlateState.isSold || mreoPlateState.isClaimed || mreoPlateState.isSpinning) return;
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
      };`;

content = replaceExactlyOnce(content, targetHandlers, replacementHandlers, 'MREO Handlers');

// 5. Update handleSellSavedPlate from 0.85/1000 to 0.60/500
const targetSafeSell = `      const handleSellSavedPlate = (item) => {
        if (!item) return;
        const sellPrice = item.value > 0 ? Math.round(item.value * 0.85) : 1000;`;

const replacementSafeSell = `      const handleSellSavedPlate = (item) => {
        if (!item) return;
        const sellPrice = item.value > 0 ? Math.round(item.value * 0.60) : 500;`;

content = replaceExactlyOnce(content, targetSafeSell, replacementSafeSell, 'handleSellSavedPlate Payout');

// 6. Update Spin Buttons in Roulette UI
const targetSpinButtons = `                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('digits')}
                              className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                            >
                              <span className="font-black text-xs text-sky-400">Цифры</span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-mono">5 000 ₽</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('letters')}
                              className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 flex flex-col items-center justify-center transition active:scale-95"
                            >
                              <span className="font-black text-xs text-amber-400">Буквы</span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-mono">8 000 ₽</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMreoSpin('all')}
                              className="py-3 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 flex flex-col items-center justify-center transition active:scale-95 shadow-md shadow-amber-500/15"
                            >
                              <span className="font-black text-xs">Всё сразу</span>
                              <span className="text-[10px] text-slate-900 font-mono font-bold mt-0.5">10 000 ₽</span>
                            </button>
                          </div>`;

const replacementSpinButtons = `                          <div className="grid grid-cols-3 gap-2">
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

content = replaceExactlyOnce(content, targetSpinButtons, replacementSpinButtons, 'Spin Buttons UI');

// 7. Update Action buttons in Roulette UI (Save + Instant Sell)
const targetActionButtons = `                        {/* Действия с текущим знаком (с защитой от дюпа isSold) */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isSafeFull || mreoPlateState.isSold}
                            onClick={handleSavePlateToSafe}
                            className={'py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 ' + (
                              (isSafeFull || mreoPlateState.isSold)
                                ? 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                                : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20'
                            )}
                          >
                            <i className="fa-solid fa-vault"></i>
                            <span>{isSafeFull ? 'Сейф полон (6/6)' : (mreoPlateState.isSold ? 'Номер уже продан' : 'В сейф (' + savedCount + '/6)')}</span>
                          </button>
                          <button
                            type="button"
                            disabled={mreoPlateState.isSold || mreoPlateState.isSpinning}
                            onClick={handleInstantPlateSell}
                            className={'py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg ' + (
                              mreoPlateState.isSold
                                ? 'bg-slate-800 text-slate-500 border border-slate-700/60 cursor-not-allowed shadow-none'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                            )}
                          >
                            <i className={mreoPlateState.isSold ? 'fa-solid fa-check' : 'fa-solid fa-ruble-sign'}></i>
                            <span>{mreoPlateState.isSold ? '✓ Номер уже продан' : \`Сдать (+\${buyoutValue.toLocaleString()} ₽)\`}</span>
                          </button>
                        </div>`;

const replacementActionButtons = `                        {/* Действия с текущим знаком (с взаимной блокировкой сейфа и биржи) */}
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
                            <i className="fa-solid fa-vault"></i>
                            <span>
                              {mreoPlateState.isClaimed ? '✓ Уже в сейфе' :
                               mreoPlateState.isSold ? 'Номер уже продан' :
                               isSafeFull ? 'Сейф полон (6/6)' :
                               \`В сейф (\${savedCount}/6)\`}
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
                              {mreoPlateState.isSold ? '✓ Продан на биржу' :
                               mreoPlateState.isClaimed ? 'Уже в сейфе' :
                               \`Сдать (+\${buyoutValue.toLocaleString()} ₽)\`}
                            </span>
                          </button>
                        </div>`;

content = replaceExactlyOnce(content, targetActionButtons, replacementActionButtons, 'Action Buttons UI');

// 8. Update buyoutValue formula in Roulette tab
const targetBuyoutCalc = `const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.75) : 2500;`;
const replacementBuyoutCalc = `const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.55) : 500;`;

content = replaceExactlyOnce(content, targetBuyoutCalc, replacementBuyoutCalc, 'buyoutValue formula');

// 9. Update sellValue formula in Safe tab
const targetSafeSellVal = `const sellValue = item.value > 0 ? Math.round(item.value * 0.85) : 2500;`;
const replacementSafeSellVal = `const sellValue = item.value > 0 ? Math.round(item.value * 0.60) : 500;`;

content = replaceExactlyOnce(content, targetSafeSellVal, replacementSafeSellVal, 'sellValue formula in Safe');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully updated index.html with economy and duplicate protection!');
