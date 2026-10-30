const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Update evaluateLicensePlate return value for ordinary plates & add generateRandomPlate and RUSSIAN_REGIONS_DATABASE
const oldEvalEnd = `      if (dStr === rStr || ('0' + rStr === dStr)) {
        return { plate: plateCode, value: 20000, desc: \`Номер под регион (\${rStr})\`, rarity: 'special' };
      }

      return { plate: plateCode, value: 0, desc: 'Обычный рядовой госномер', rarity: 'common' };
    }`;

const newEvalEnd = `      if (dStr === rStr || ('0' + rStr === dStr)) {
        return { plate: plateCode, value: 20000, desc: \`Номер под регион (\${rStr})\`, rarity: 'special' };
      }

      // 6. Обычный рядовой номер (базовая стоимость 2 500 – 3 500 ₽)
      const baseHash = (plateCode.charCodeAt(0) + plateCode.charCodeAt(1) + plateCode.charCodeAt(2) + Number(dStr)) % 3;
      const baseOrdinaryValue = 2500 + baseHash * 500; // 2500, 3000, 3500 ₽
      return { plate: plateCode, value: baseOrdinaryValue, desc: 'Рядовой госномер', rarity: 'common' };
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
        isSold: false
      };
    }

    const RUSSIAN_REGIONS_DATABASE = [
      { name: 'Москва', codes: ['77', '97', '99', '177', '197', '199', '777', '797', '799', '977'], icon: 'fa-landmark' },
      { name: 'Санкт-Петербург', codes: ['78', '98', '178', '198'], icon: 'fa-monument' },
      { name: 'Московская область', codes: ['50', '90', '150', '190', '750', '790'], icon: 'fa-tree' },
      { name: 'Новосибирская область', codes: ['54', '154'], icon: 'fa-snowflake' },
      { name: 'Краснодарский край (Кубань)', codes: ['23', '93', '123', '193'], icon: 'fa-sun' },
      { name: 'Республика Татарстан', codes: ['16', '116', '716'], icon: 'fa-mosque' },
      { name: 'Свердловская область (Екб)', codes: ['66', '96', '196'], icon: 'fa-mountain' },
      { name: 'Нижегородская область', codes: ['52', '152'], icon: 'fa-water' },
      { name: 'Самарская область', codes: ['63', '163', '763'], icon: 'fa-ship' },
      { name: 'Приморский край (Владивосток)', codes: ['25', '125'], icon: 'fa-anchor' },
      { name: 'Челябинская область', codes: ['74', '174', '774'], icon: 'fa-industry' },
      { name: 'Ростовская область', codes: ['61', '161', '761'], icon: 'fa-wheat-awn' },
      { name: 'Республика Башкортостан', codes: ['02', '102', '702'], icon: 'fa-horse' },
      { name: 'Красноярский край', codes: ['24', '124'], icon: 'fa-tree' },
      { name: 'Пермский край', codes: ['59', '159'], icon: 'fa-compass' },
      { name: 'Волгоградская область', codes: ['34', '134'], icon: 'fa-star' },
      { name: 'Воронежская область', codes: ['36', '136'], icon: 'fa-seedling' },
      { name: 'Саратовская область', codes: ['64', '164'], icon: 'fa-bridge' },
      { name: 'Иркутская область (Байкал)', codes: ['38', '138'], icon: 'fa-gem' },
      { name: 'Хабаровский край', codes: ['27'], icon: 'fa-train' },
      { name: 'Омская область', codes: ['55'], icon: 'fa-compass' },
      { name: 'Тюменская область', codes: ['72', '172'], icon: 'fa-oil-well' },
      { name: 'Ставропольский край', codes: ['26', '126'], icon: 'fa-mountain-sun' },
      { name: 'ХМАО — Югра', codes: ['86', '186'], icon: 'fa-snowflake' },
      { name: 'ЯНАО', codes: ['89'], icon: 'fa-icicles' },
      { name: 'Кемеровская область (Кузбасс)', codes: ['42', '142'], icon: 'fa-hammer' },
      { name: 'Алтайский край', codes: ['22', '122'], icon: 'fa-mountain' },
      { name: 'Калининградская область', codes: ['39', '91'], icon: 'fa-shield' },
      { name: 'Республика Крым', codes: ['82'], icon: 'fa-umbrella-beach' },
      { name: 'Севастополь', codes: ['92'], icon: 'fa-anchor' },
      { name: 'Республика Дагестан', codes: ['05'], icon: 'fa-mountain' },
      { name: 'Чеченская Республика', codes: ['95'], icon: 'fa-star-and-crescent' }
    ];`;

if (!content.includes(oldEvalEnd)) {
  console.error('Failed to locate oldEvalEnd in index.html');
  process.exit(1);
}
content = content.replace(oldEvalEnd, newEvalEnd);

// 2. Update state declarations and handlers around line 14008
const oldMreoStateBlock = `const [mreoModalOpen, setMreoModalOpen] = useState(false);
      const [mreoSubTab, setMreoSubTab] = useState('roulette'); // 'roulette' | 'safe'
      const [mreoPlateState, setMreoPlateState] = useState(() => ({
        region: '777',
        letters: ['А', 'М', 'Р'],
        digits: '777',
        isSpinning: false
      }));
      const [mreoPlateInstallTarget, setMreoPlateInstallTarget] = useState(null);

      const handleMreoSpin = (spinType) => {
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
          isSpinning: false
        }));
      };

      const handleSavePlateToSafe = () => {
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
        const evalRes = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);
        const payout = evalRes.value > 0 ? Math.round(evalRes.value * 0.75) : 1000;

        setPlayer(p => ({
          ...p,
          cash: p.cash + payout,
          totalProfit: (p.totalProfit || 0) + payout
        }));

        addBankRecord('income', \`Сдача ГРЗ на бирже: \${evalRes.plate}\`, payout, 'mreo_sell');
        if (typeof sfx?.playCash === 'function') sfx.playCash();
        showPush('Номер сдан на биржу', \`ГРЗ \${evalRes.plate} выкуплен за \${payout.toLocaleString()} ₽\`);
      };`;

const newMreoStateBlock = `const [mreoModalOpen, setMreoModalOpen] = useState(false);
      const [mreoSubTab, setMreoSubTab] = useState('roulette'); // 'roulette' | 'safe'
      const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
      const [regionSearchQuery, setRegionSearchQuery] = useState('');
      const [mreoPlateState, setMreoPlateState] = useState(() => (typeof generateRandomPlate === 'function' ? generateRandomPlate('777') : {
        region: '777',
        letters: ['А', 'В', 'Е'],
        digits: '342',
        isSpinning: false,
        isSold: false
      }));
      const [mreoPlateInstallTarget, setMreoPlateInstallTarget] = useState(null);

      const handleMreoSpin = (spinType) => {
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

if (!content.includes(oldMreoStateBlock)) {
  console.error('Failed to locate oldMreoStateBlock in index.html');
  process.exit(1);
}
content = content.replace(oldMreoStateBlock, newMreoStateBlock);

// 3. Update the MREO modal markup in index.html (with isSold button styles, click-to-region, and isRegionModalOpen dialog)
const oldModalBlockStart = `{/* ГЛАВНОЕ МОДАЛЬНОЕ ОКНО: ТЕРМИНАЛ МРЭО ГИБДД («ЛОВЕЦ ГОСНОМЕРОВ») */}
            {mreoModalOpen && (`;

const oldModalEnd = `      {/* 5. ПОДМОДАЛКА: ВЫБОР АВТОМОБИЛЯ ДЛЯ УСТАНОВКИ НОМЕРА */}
                  {mreoPlateInstallTarget && (
                    <div className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
                      <div className="w-full max-w-md bg-slate-900 border border-sky-500/40 rounded-3xl p-5 shadow-2xl space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <div className="flex items-center gap-2">
                            <i className="fa-solid fa-car text-sky-400 text-sm"></i>
                            <h4 className="text-sm font-black text-white">Установка знака {mreoPlateInstallTarget.plate}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMreoPlateInstallTarget(null)}
                            className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="text-xs text-slate-300">
                          Выберите автомобиль в вашем гараже для перевеса. Наценка к оценке составит <strong>+{mreoPlateInstallTarget.value.toLocaleString()} ₽</strong>.
                        </p>
                        <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                          {garage.length === 0 ? (
                            <div className="p-4 rounded-xl bg-slate-950 text-center text-xs text-slate-400">
                              В гараже нет автомобилей.
                            </div>
                          ) : (
                            garage.map(car => (
                              <button
                                key={car.id}
                                type="button"
                                onClick={() => handleInstallPlateOnCar(mreoPlateInstallTarget, car)}
                                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 flex items-center justify-between text-left transition active:scale-95"
                              >
                                <div>
                                  <div className="text-xs font-black text-slate-100">{car.fullName || (car.make + ' ' + car.model)}</div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">Текущий ГРЗ: {car.plateNumber || 'стандарт'}</div>
                                </div>
                                <span className="text-xs font-bold text-sky-400">Выбрать</span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}`;

const startIdx = content.indexOf(oldModalBlockStart);
const endIdx = content.indexOf(oldModalEnd);

if (startIdx === -1 || endIdx === -1) {
  console.error('Failed to locate modal start/end indices', { startIdx, endIdx });
  process.exit(1);
}

const targetSlice = content.substring(startIdx, endIdx + oldModalEnd.length);

const newModalComplete = `{/* ГЛАВНОЕ МОДАЛЬНОЕ ОКНО: ТЕРМИНАЛ МРЭО ГИБДД («ЛОВЕЦ ГОСНОМЕРОВ») */}
            {mreoModalOpen && (
              <div className="fixed inset-0 z-[105] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
                <div className="w-full max-w-2xl bg-[#090e1c] border border-sky-500/40 rounded-3xl p-4 sm:p-6 shadow-2xl relative flex flex-col max-h-[96vh] text-slate-100 overflow-y-auto custom-scrollbar">
                  {/* 1. ШАПКА ТЕРМИНАЛА */}
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-400/30 flex items-center justify-center text-lg shrink-0 shadow-lg shadow-sky-500/10">
                        <i className="fa-solid fa-id-card"></i>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                            МРЭО ГИБДД
                          </span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono">
                            ГОСТ Р 50577
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wide truncate mt-0.5">
                          Терминал спецсерий и ГРЗ
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-black">
                        <i className="fa-solid fa-wallet text-[11px]"></i>
                        <span>{formatCompactNumber(player.cash)} ₽</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx?.playTap?.();
                          setMreoModalOpen(false);
                        }}
                        className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold active:scale-95 transition"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* 2. ВКЛАДКИ МРЭО: КРУТИЛКА / СЕЙФ */}
                  <div className="grid grid-cols-2 gap-2 mt-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        sfx?.playTap?.();
                        setMreoSubTab('roulette');
                      }}
                      className={'py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ' + (mreoSubTab === 'roulette' ? 'bg-sky-500 text-slate-950 font-black shadow-lg shadow-sky-500/20' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800')}
                    >
                      <i className="fa-solid fa-dice"></i>
                      <span>Ловец номеров</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx?.playTap?.();
                        setMreoSubTab('safe');
                      }}
                      className={'py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ' + (mreoSubTab === 'safe' ? 'bg-sky-500 text-slate-950 font-black shadow-lg shadow-sky-500/20' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800')}
                    >
                      <i className="fa-solid fa-vault"></i>
                      <span>Сейф номеров ({(player.savedPlates || []).length}/6)</span>
                    </button>
                  </div>

                  {/* 3. ТЕЛО: ВКЛАДКА 1 (РУЛЕТКА / ЛОВЕЦ) */}
                  {mreoSubTab === 'roulette' && (() => {
                    const currentEval = evaluateLicensePlate(mreoPlateState.letters, mreoPlateState.digits, mreoPlateState.region);
                    const savedCount = (player.savedPlates || []).length;
                    const isSafeFull = savedCount >= 6;
                    const buyoutValue = currentEval.value > 0 ? Math.round(currentEval.value * 0.75) : 2500;

                    return (
                      <div className="mt-3.5 space-y-3.5 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                        {/* Выбор региона РФ */}
                        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                              <i className="fa-solid fa-map-location-dot text-sky-400"></i>
                              <span>Регион выдачи ГРЗ РФ</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                sfx?.playTap?.();
                                setIsRegionModalOpen(true);
                              }}
                              className="text-[10px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 py-0.5 px-2 rounded-lg bg-sky-500/15 border border-sky-500/30 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-earth-europe"></i>
                              <span>Все 89 регионов РФ (0 ₽)</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {['777', '178', '154', '196', '116', '123', '125', '50', '77'].map(reg => (
                              <button
                                key={reg}
                                type="button"
                                onClick={() => {
                                  sfx?.playTap?.();
                                  setMreoPlateState(prev => ({ ...prev, region: reg }));
                                }}
                                className={'px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ' + (mreoPlateState.region === reg ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20' : 'bg-slate-800 text-slate-300 hover:bg-slate-700')}
                              >
                                {reg}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                sfx?.playTap?.();
                                setIsRegionModalOpen(true);
                              }}
                              className="ml-auto px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 flex items-center gap-1 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-list-ul"></i>
                              <span>Выбрать регион...</span>
                            </button>
                          </div>
                        </div>

                        {/* Витрина ГРЗ: ГОСТ номер */}
                        <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900 border border-sky-500/30 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-inner">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-3">
                            Текущий регистрационный знак
                          </div>

                          {/* Реалистичный российский номерной знак с кликабельным регионом */}
                          <div className="russian-plate text-2xl sm:text-3xl px-4 py-2 border-2 border-slate-950 shadow-2xl bg-white select-none">
                            <span className="font-mono font-black tracking-wider text-slate-950">
                              {mreoPlateState.letters[0]} {mreoPlateState.digits} {mreoPlateState.letters[1]}{mreoPlateState.letters[2]}
                            </span>
                            <div
                              onClick={() => {
                                sfx?.playTap?.();
                                setIsRegionModalOpen(true);
                              }}
                              title="Нажмите для выбора региона РФ (0 ₽)"
                              className="plate-region pl-2.5 ml-2.5 border-l-2 border-slate-950 flex flex-col items-center justify-center cursor-pointer hover:bg-amber-100/60 active:scale-95 transition rounded px-1 group"
                            >
                              <span className="font-mono font-black text-sm sm:text-base leading-none text-slate-950 group-hover:text-amber-600 transition">
                                {mreoPlateState.region}
                              </span>
                              <div className="flex items-center gap-0.5 mt-0.5">
                                <span className="text-[7px] font-bold text-slate-700 tracking-tighter">RUS</span>
                                <span className="w-2.5 h-1.5 bg-gradient-to-b from-white via-blue-600 to-red-600 border border-slate-400 inline-block"></span>
                              </div>
                            </div>
                          </div>

                          {/* Карточка статуса и оценки */}
                          <div className="mt-4 flex flex-col items-center gap-1">
                            <div className="flex items-center gap-2">
                              <span className={'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ' + (
                                currentEval.rarity === 'legendary' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                                currentEval.rarity === 'elite' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                                currentEval.rarity === 'rare' ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' :
                                currentEval.rarity === 'special' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                                'bg-slate-800 text-slate-400 border-slate-700'
                              )}>
                                {currentEval.rarity === 'legendary' ? '💎 Легендарная серия' :
                                 currentEval.rarity === 'elite' ? '🔥 Элитный блат' :
                                 currentEval.rarity === 'rare' ? '⭐ Редкий номер' :
                                 currentEval.rarity === 'special' ? '✨ Красивый номер' :
                                 '⚪ Рядовой знак'}
                              </span>
                              <span className="text-xs font-bold text-slate-200">{currentEval.desc}</span>
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              Рыночная наценка к авто: <strong className={currentEval.value > 0 ? 'text-emerald-400' : 'text-slate-400'}>
                                +{currentEval.value.toLocaleString()} ₽
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* Кнопки прокрутки */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            Крутки ведомственной базы (без расхода энергии дня)
                          </div>
                          <div className="grid grid-cols-3 gap-2">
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
                          </div>
                        </div>

                        {/* Действия с текущим знаком (с защитой от дюпа isSold) */}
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
                        </div>
                      </div>
                    );
                  })()}

                  {/* 4. ТЕЛО: ВКЛАДКА 2 (СЕЙФ И ПЕРЕВЕС НА МАШИНЫ) */}
                  {mreoSubTab === 'safe' && (() => {
                    const savedPlates = player.savedPlates || [];
                    return (
                      <div className="mt-3.5 space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                        {savedPlates.length === 0 ? (
                          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center flex flex-col items-center justify-center">
                            <div className="w-14 h-14 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-2xl mb-3">
                              <i className="fa-solid fa-vault"></i>
                            </div>
                            <h4 className="text-sm font-black text-white">Сейф номеров пуст</h4>
                            <p className="text-xs text-slate-400 mt-1 max-w-xs">
                              Выбивайте красивые серии и редкие знаки в терминале, чтобы сохранять их в коллекцию или устанавливать на авто.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                sfx?.playTap?.();
                                setMreoSubTab('roulette');
                              }}
                              className="mt-4 px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-black text-xs transition active:scale-95"
                            >
                              Перейти к круткам
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <div className="flex justify-between items-center text-[11px] text-slate-400 px-1">
                              <span>Сохраненные госномера ({savedPlates.length}/6):</span>
                              <span>Вместимость: 6 знаков</span>
                            </div>
                            {savedPlates.map(item => {
                              const sellValue = item.value > 0 ? Math.round(item.value * 0.85) : 2500;
                              return (
                                <div key={item.id} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div className="russian-plate text-xs sm:text-sm px-2.5 py-1 border border-slate-950 bg-white shrink-0 select-none">
                                      <span className="font-mono font-black text-slate-950">
                                        {item.plate.slice(0, 6)}
                                      </span>
                                      <div className="plate-region pl-1.5 ml-1.5 border-l border-slate-950 flex flex-col items-center">
                                        <span className="font-mono font-black text-[10px] leading-tight text-slate-950">{item.plate.slice(6)}</span>
                                        <span className="text-[6px] font-bold text-slate-700 leading-none">RUS</span>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-xs font-bold text-slate-100">{item.desc}</div>
                                      <div className="text-[11px] text-emerald-400 font-mono font-semibold">
                                        +{item.value.toLocaleString()} ₽ к стоимости авто
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                    {/* Кнопка перевеса на авто */}
                                    <button
                                      type="button"
                                      onClick={() => handleOpenPlateInstall(item)}
                                      className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-car"></i>
                                      <span>На авто</span>
                                    </button>
                                    {/* Кнопка продажи на бирже */}
                                    <button
                                      type="button"
                                      onClick={() => handleSellSavedPlate(item)}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-ruble-sign"></i>
                                      <span>{sellValue.toLocaleString()} ₽</span>
                                    </button>
                                    {/* Кнопка удаления */}
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSavedPlate(item)}
                                      className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 flex items-center justify-center text-xs transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-trash"></i>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 5. ПОДМОДАЛКА: ВЫБОР АВТОМОБИЛЯ ДЛЯ УСТАНОВКИ НОМЕРА */}
                  {mreoPlateInstallTarget && (
                    <div className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
                      <div className="w-full max-w-md bg-slate-900 border border-sky-500/40 rounded-3xl p-5 shadow-2xl space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <div className="flex items-center gap-2">
                            <i className="fa-solid fa-car text-sky-400 text-sm"></i>
                            <h4 className="text-sm font-black text-white">Установка знака {mreoPlateInstallTarget.plate}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMreoPlateInstallTarget(null)}
                            className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="text-xs text-slate-300">
                          Выберите автомобиль в вашем гараже для перевеса. Наценка к оценке составит <strong>+{mreoPlateInstallTarget.value.toLocaleString()} ₽</strong>.
                        </p>
                        <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                          {garage.length === 0 ? (
                            <div className="p-4 rounded-xl bg-slate-950 text-center text-xs text-slate-400">
                              В гараже нет автомобилей.
                            </div>
                          ) : (
                            garage.map(car => (
                              <button
                                key={car.id}
                                type="button"
                                onClick={() => handleInstallPlateOnCar(mreoPlateInstallTarget, car)}
                                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 flex items-center justify-between text-left transition active:scale-95"
                              >
                                <div>
                                  <div className="text-xs font-black text-slate-100">{car.fullName || (car.make + ' ' + car.model)}</div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">Текущий ГРЗ: {car.plateNumber || 'стандарт'}</div>
                                </div>
                                <span className="text-xs font-bold text-sky-400">Выбрать</span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 6. ПОДМОДАЛКА: ВЫБОР РЕГИОНА РФ (БАЗА МУЛЬТИКОДОВ, 0 ₽) */}
                  {isRegionModalOpen && (
                    <div className="fixed inset-0 z-[115] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
                      <div className="w-full max-w-lg bg-[#0d1326] border border-sky-500/50 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[85vh] text-slate-100 relative">
                        {/* Шапка модалки выбора региона */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center text-sm font-bold">
                              <i className="fa-solid fa-map-location-dot"></i>
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-white uppercase tracking-wider">Выбор региона РФ</h4>
                              <p className="text-[10px] text-emerald-400 font-semibold">Смена кода бесплатная (0 ₽) • Все субъекты</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              sfx?.playTap?.();
                              setIsRegionModalOpen(false);
                            }}
                            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs active:scale-95 transition"
                          >
                            ✕
                          </button>
                        </div>

                        {/* Поле поиска */}
                        <div className="mt-3 relative shrink-0">
                          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
                          <input
                            type="text"
                            value={regionSearchQuery}
                            onChange={(e) => setRegionSearchQuery(e.target.value)}
                            placeholder="Поиск региона или кода (Москва, 777, 154, Кубань)..."
                            className="w-full pl-8 pr-8 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400 transition"
                          />
                          {regionSearchQuery && (
                            <button
                              type="button"
                              onClick={() => setRegionSearchQuery('')}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                            >
                              ✕
                            </button>
                          )}
                        </div>

                        {/* Быстрые популярные регионы */}
                        <div className="flex items-center gap-1.5 overflow-x-auto py-2 shrink-0 no-scrollbar text-[11px]">
                          <span className="text-[10px] text-slate-500 uppercase font-bold shrink-0">Топ:</span>
                          {[
                            { label: 'Москва (777)', code: '777' },
                            { label: 'СПб (178)', code: '178' },
                            { label: 'НСО (154)', code: '154' },
                            { label: 'Кубань (123)', code: '123' },
                            { label: 'Татарстан (116)', code: '116' },
                            { label: 'Екб (196)', code: '196' },
                            { label: 'Приморье (125)', code: '125' },
                            { label: 'Мособл (50)', code: '50' }
                          ].map(pop => (
                            <button
                              key={pop.code}
                              type="button"
                              onClick={() => {
                                sfx?.playTap?.();
                                setMreoPlateState(prev => ({ ...prev, region: pop.code }));
                                setIsRegionModalOpen(false);
                              }}
                              className={'px-2 py-0.5 rounded-lg font-mono text-[11px] whitespace-nowrap transition ' + (
                                mreoPlateState.region === pop.code
                                  ? 'bg-sky-500 text-slate-950 font-black'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              )}
                            >
                              {pop.label}
                            </button>
                          ))}
                        </div>

                        {/* Список регионов из базы */}
                        <div className="flex-1 overflow-y-auto space-y-2 mt-1 pr-1 custom-scrollbar">
                          {(() => {
                            const q = regionSearchQuery.trim().toLowerCase();
                            const filtered = RUSSIAN_REGIONS_DATABASE.filter(r => {
                              if (!q) return true;
                              return r.name.toLowerCase().includes(q) || r.codes.some(c => c.includes(q));
                            });

                            if (filtered.length === 0) {
                              return (
                                <div className="p-6 text-center text-slate-400 text-xs">
                                  Регион по запросу «{regionSearchQuery}» не найден. Вы можете ввести произвольный код ниже.
                                </div>
                              );
                            }

                            return filtered.map(item => (
                              <div
                                key={item.name}
                                className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <i className={'fa-solid ' + (item.icon || 'fa-location-dot') + ' text-slate-400 text-xs shrink-0'}></i>
                                  <span className="text-xs font-bold text-slate-200 truncate">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-1 flex-wrap shrink-0 justify-end">
                                  {item.codes.map(c => (
                                    <button
                                      key={c}
                                      type="button"
                                      onClick={() => {
                                        sfx?.playTap?.();
                                        setMreoPlateState(prev => ({ ...prev, region: c }));
                                        setIsRegionModalOpen(false);
                                      }}
                                      className={'px-2 py-0.5 rounded-md font-mono text-xs font-black transition active:scale-95 ' + (
                                        mreoPlateState.region === c
                                          ? 'bg-sky-500 text-slate-950 shadow-sm shadow-sky-500/20'
                                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                                      )}
                                    >
                                      {c}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ));
                          })()}
                        </div>

                        {/* Ввод своего произвольного кода внизу */}
                        <div className="pt-2 mt-2 border-t border-slate-800 flex items-center justify-between text-xs shrink-0">
                          <span className="text-slate-400 text-[11px]">Или введите код вручную:</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              maxLength={3}
                              placeholder="Код"
                              value={mreoPlateState.region}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\\D/g, '').slice(0, 3);
                                if (val) setMreoPlateState(prev => ({ ...prev, region: val }));
                              }}
                              className="w-14 h-7 rounded-lg bg-slate-950 border border-slate-700 text-center font-mono font-bold text-xs text-sky-300 focus:outline-none focus:border-sky-400"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                sfx?.playTap?.();
                                setIsRegionModalOpen(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-sky-500 text-slate-950 font-black text-xs"
                            >
                              OK
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}`;

content = content.replace(targetSlice, newModalComplete);

fs.writeFileSync(indexPath, content, 'utf8');
console.log('✅ Successfully applied MREO fixes to index.html');
