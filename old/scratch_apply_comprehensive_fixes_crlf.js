const fs = require('fs');

const FILE_PATH = 'index.html';
const raw = fs.readFileSync(FILE_PATH, 'utf8');

const isCRLF = raw.includes('\r\n');
console.log('Original line endings:', isCRLF ? 'CRLF' : 'LF');
console.log('Original length:', raw.length);

let content = raw.replace(/\r\n/g, '\n');

// -------------------------------------------------------------------------------------
// 1. freelanceCount useMemo & Helper functions (setActiveTab, garageBadgeCount, availableSkillPoints)
// -------------------------------------------------------------------------------------
const freelanceCountRegex = /const freelanceCount = (?:useMemo\([^)]+\)|(?:\(freelanceOrders \|\| \[\]\)\.filter\([^)]+\)\.length));/;
const targetFreelanceBlock = `const freelanceCount = useMemo(() => {
        if (!Array.isArray(freelanceOrders)) return 0;
        return freelanceOrders.filter(order => order.status === 'pending').length;
      }, [freelanceOrders]);
      const garageBadgeCount = garage?.length || 0;
      const availableSkillPoints = player?.skillPoints || 0;
      const setActiveTab = (tab) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (tab === 'travel') {
          navigateToApp('transport');
        } else if (tab === 'upgrades') {
          setShowUpgradeModal(true);
        } else if (tab === 'extra_income' || tab === 'extraIncome') {
          setShowExtraIncomeModal(true);
        } else {
          navigateToApp(tab);
        }
      };`;

if (freelanceCountRegex.test(content)) {
  content = content.replace(freelanceCountRegex, targetFreelanceBlock);
  console.log('✓ Section 1: Replaced freelanceCount & defined navigation helpers');
} else {
  console.error('✗ Section 1: freelanceCount regex failed!');
}

// -------------------------------------------------------------------------------------
// 1b. nextDay daily freelance update
// -------------------------------------------------------------------------------------
const nextDayTarget = `// 4. Обновление заявок на выездной осмотр (фриланс) в текущем городе
        setFreelanceOrders(generateFreelanceOrders(player.currentCity));
        setActiveFreelanceOrder(null);`;

const nextDayReplacement = `// 4. Обновление заявок на выездной осмотр (фриланс) в текущем городе
        if (typeof generateFreelanceOrders === 'function') {
          setFreelanceOrders(generateFreelanceOrders(player.currentCity || player.city || 'Москва'));
        }
        setActiveFreelanceOrder(null);`;

if (content.includes(nextDayTarget)) {
  content = content.replace(nextDayTarget, nextDayReplacement);
  console.log('✓ Section 1b: nextDay freelance refresh updated');
} else {
  console.log('i Section 1b: nextDay already updated or pattern slightly different, checking regex...');
  const nextDayRegex = /\/\/\s*4\.\s*Обновление заявок на выездной осмотр \(фриланс\)[\s\S]*?setActiveFreelanceOrder\(null\);/;
  if (nextDayRegex.test(content)) {
    content = content.replace(nextDayRegex, nextDayReplacement);
    console.log('✓ Section 1b: nextDay freelance refresh updated via regex');
  } else {
    console.error('✗ Section 1b: nextDay pattern not matched!');
  }
}

// -------------------------------------------------------------------------------------
// 1c. completeTravelArrival freelance update
// -------------------------------------------------------------------------------------
const travelTarget = `// 2. Refresh freelance in destination city
        setFreelanceOrders(generateFreelanceOrders(targetCity));
        setActiveFreelanceOrder(null);`;

const travelReplacement = `// 2. Refresh freelance in destination city
        const targetCityName = (typeof targetCity === 'object' && targetCity?.name) ? targetCity.name : targetCity;
        if (typeof generateFreelanceOrders === 'function') {
          setFreelanceOrders(generateFreelanceOrders(targetCityName || 'Москва'));
        }
        setActiveFreelanceOrder(null);`;

if (content.includes(travelTarget)) {
  content = content.replace(travelTarget, travelReplacement);
  console.log('✓ Section 1c: completeTravelArrival freelance refresh updated');
} else {
  const travelRegex = /\/\/\s*2\.\s*Refresh freelance in destination city[\s\S]*?setActiveFreelanceOrder\(null\);/;
  if (travelRegex.test(content)) {
    content = content.replace(travelRegex, travelReplacement);
    console.log('✓ Section 1c: completeTravelArrival freelance refresh updated via regex');
  } else {
    console.error('✗ Section 1c: travel pattern not matched!');
  }
}

// -------------------------------------------------------------------------------------
// 2. Lower Navigation Bar (4x2 grid) with relative icon containers & fixed badge corners
// -------------------------------------------------------------------------------------
const navBlockRegex = /\{#.*?НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК[\s\S]*?Личный кабинет<\/span>[\s\S]*?<\/button>\s*<\/div>\s*<\/div>/;
const navBlockAltRegex = /\{\/\* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК[\s\S]*?Личный кабинет<\/span>[\s\S]*?<\/button>\s*<\/div>\s*<\/div>/;

const newNavBlock = `{/* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК + БОЛЬШИЕ КНОПКИ (ФИКСИРОВАННЫЙ ДОК, НЕ СМЕЩАЕТСЯ ПРИ РАСКРЫТИИ ПАНЕЛИ) */}
                  <div className="mt-auto w-full max-w-md mx-auto px-2 space-y-2 shrink-0">
                    <div className="grid grid-cols-4 gap-y-3 gap-x-2 sm:gap-x-4 w-full">
                      
                      {/* 1. АвтоРынок */}
                      <button type="button" onClick={() => setActiveTab('market')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 group-hover:border-amber-400 text-amber-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-car"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">АвтоРынок</span>
                      </button>

                      {/* 2. Гараж (с привязанным красным бейджем строго на углу иконки) */}
                      <button type="button" onClick={() => setActiveTab('garage')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 group-hover:border-sky-400 text-sky-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-warehouse"></i>
                          {garageBadgeCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 border-2 border-slate-950 text-white text-[10px] font-mono font-black flex items-center justify-center shadow-md animate-pulse">
                              {garageBadgeCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">Гараж</span>
                      </button>

                      {/* 3. Прокачка */}
                      <button type="button" onClick={() => setShowUpgradeModal(true)} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-purple-500/20 border border-purple-500/40 group-hover:border-purple-400 text-purple-300 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-bolt"></i>
                          {availableSkillPoints > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 px-1.5 h-5 rounded-full bg-amber-500 border-2 border-slate-950 text-slate-950 text-[10px] font-mono font-black flex items-center justify-center shadow-md">
                              +{availableSkillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">Прокачка</span>
                      </button>

                      {/* 4. П-Банк */}
                      <button type="button" onClick={() => setActiveTab('bank')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 group-hover:border-emerald-400 text-emerald-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-building-columns"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">П-Банк</span>
                      </button>

                      {/* 5. AvtoBlog */}
                      <button type="button" onClick={() => setActiveTab('blog')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-pink-500/15 border border-pink-500/30 group-hover:border-pink-400 text-pink-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-camera"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">AvtoBlog</span>
                      </button>

                      {/* 6. Билеты */}
                      <button type="button" onClick={() => setActiveTab('travel')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 group-hover:border-indigo-400 text-indigo-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-plane-departure"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">Билеты</span>
                      </button>

                      {/* 7. Ачивки */}
                      <button type="button" onClick={() => setActiveTab('achievements')} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-yellow-500/15 border border-yellow-500/30 group-hover:border-yellow-400 text-yellow-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">Ачивки</span>
                      </button>

                      {/* 8. Доп. доход (с привязанным зелёным бейджем заявок) */}
                      <button type="button" onClick={() => setShowExtraIncomeModal(true)} className="flex flex-col items-center justify-center text-center gap-1.5 group transition active:scale-95">
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 group-hover:border-teal-400 text-teal-400 flex items-center justify-center text-lg sm:text-xl shadow-md transition">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {freelanceCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 px-1.5 h-5 rounded-full bg-emerald-500 border-2 border-slate-950 text-slate-950 text-[10px] font-mono font-black flex items-center justify-center shadow-md">
                              +{freelanceCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">Доп. доход</span>
                      </button>

                    </div>

                    {/* Нижняя кнопка-капсула «Личный кабинет» */}
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(true)}
                      className="w-full py-2.5 rounded-2xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-slate-300 hover:text-white flex items-center justify-center gap-2 text-xs font-bold transition active:scale-98 shadow-md"
                    >
                      <i className="fa-solid fa-user text-amber-400 text-xs"></i>
                      <span>Личный кабинет</span>
                    </button>
                  </div>`;

if (navBlockAltRegex.test(content)) {
  content = content.replace(navBlockAltRegex, newNavBlock);
  console.log('✓ Section 2: Replaced bottom navigation bar with 4x2 grid and fixed relative badge containers');
} else {
  console.error('✗ Section 2: navBlockAltRegex failed!');
}

// -------------------------------------------------------------------------------------
// 6. Trunk & Glovebox Inspection (Protection against farming)
// -------------------------------------------------------------------------------------
const inspectTrunkFuncRegex = /const inspectTrunkAndCabin = \(\) => \{[\s\S]*?showPush\('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного\.'\);\s*\}\s*\};/;

const newInspectTrunkFunc = `const handleInspectTrunkAndGlovebox = (carToInspect) => {
        const target = carToInspect || activeCar;
        if (!target || target.trunkInspected) return;
        if (!canInspectPhysicalCar) {
          showPush('Осмотр недоступен', 'Вы должны находиться в одном городе с автомобилем.');
          return;
        }

        const found = Math.random() < 0.25;
        let egg = null;
        if (found && Array.isArray(EASTER_EGGS_POOL) && EASTER_EGGS_POOL.length > 0) {
          egg = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
        }

        // Защита от фарма: деньги при осмотре НЕ начисляются!
        // Осмотр только фиксирует находку в car.discoveredEasterEgg и снимает замок с «Доп. и тюнинг»
        const updater = (c) => ({
          ...c,
          trunkInspected: true,
          isInspected: true,
          discoveredEasterEgg: egg,
          easterEgg: egg
        });

        setMarketCars(prev => (prev || []).map(c => c.id === target.id ? updater(c) : c));
        setGarage(prev => (prev || []).map(c => c.id === target.id ? updater(c) : c));
        if (activeCar && activeCar.id === target.id) {
          setActiveCar(prev => prev ? updater(prev) : null);
        }

        if (egg) {
          sfx.playCash?.();
          showPush('🎁 Находка в авто!', \`В бардачке обнаружено: «\${egg.title}»! Награда будет получена при покупке автомобиля.\`);
        } else {
          sfx.playTap?.();
          showPush('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного.');
        }
      };
      const inspectTrunkAndCabin = () => handleInspectTrunkAndGlovebox(activeCar);`;

if (inspectTrunkFuncRegex.test(content)) {
  content = content.replace(inspectTrunkFuncRegex, newInspectTrunkFunc);
  console.log('✓ Section 6: Updated handleInspectTrunkAndGlovebox logic (no farming)');
} else {
  console.error('✗ Section 6: inspectTrunkFuncRegex failed!');
}

// 6b. Inspection UI: allow trunk inspection on market car before purchase
const inspectTrunkUIRegex = /\{\/\* Интерактивный осмотр багажника и бардачка[\s\S]*?<span>Заглянуть в багажник и бардачок<\/span>\s*<\/button>\s*\)\}\s*<\/div>/;

const newInspectTrunkUI = `{/* Интерактивный осмотр багажника и бардачка (пасхалки и ништяки) */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-box-open text-amber-400"></i>
                            <span>Осмотр багажника и салона</span>
                          </span>
                          <span className="text-[10px] text-amber-400/80 font-medium">Шанс находок: 25%</span>
                        </div>
                        {(activeCar.discoveredEasterEgg || activeCar.easterEgg) ? (
                          <div className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                              <i className={\`fa-solid \${(activeCar.discoveredEasterEgg || activeCar.easterEgg).icon}\`}></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-amber-200">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).desc}</div>
                              {Boolean((activeCar.discoveredEasterEgg || activeCar.easterEgg).bonusPrice) && (
                                <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">+{(activeCar.discoveredEasterEgg || activeCar.easterEgg).bonusPrice.toLocaleString()} ₽ при покупке авто</div>
                              )}
                            </div>
                          </div>
                        ) : activeCar.trunkInspected ? (
                          <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                            <i className="fa-solid fa-check text-slate-500"></i>
                            <span>Багажник и салон осмотрены (ценных артефактов не найдено)</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleInspectTrunkAndGlovebox(activeCar)}
                            disabled={!canInspectPhysicalCar}
                            className={\`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${canInspectPhysicalCar
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }\`}
                          >
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <span>Заглянуть в багажник и бардачок</span>
                          </button>
                        )}
                      </div>`;

if (inspectTrunkUIRegex.test(content)) {
  content = content.replace(inspectTrunkUIRegex, newInspectTrunkUI);
  console.log('✓ Section 6b: Updated inspect trunk UI');
} else {
  console.error('✗ Section 6b: inspectTrunkUIRegex failed!');
}

// 6c. Award bonus cash in buyCarFinal
const buyCarPlayerUpdateRegex = /setPlayer\(p => \(\{\s*\.\.\.p,\s*cash: p\.cash - finalPrice,\s*boughtCities: updatedCities\s*\}\)\);/;
const newBuyCarPlayerUpdate = `// Начисление бонуса за найденную пасхалку / артефакт
        const foundEgg = activeCar.discoveredEasterEgg || activeCar.easterEgg;
        let eggBonusCash = 0;
        if (foundEgg && foundEgg.bonusPrice && foundEgg.bonusPrice > 0) {
          eggBonusCash = foundEgg.bonusPrice;
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + eggBonusCash,
          boughtCities: updatedCities
        }));
        if (eggBonusCash > 0) {
          addBankRecord('income', \`Находка в купленном авто: \${foundEgg.title}\`, eggBonusCash, 'other');
          showPush('🎁 Находка ваша!', \`Вы забрали «\${foundEgg.title}» (+ \${eggBonusCash.toLocaleString('ru-RU')} ₽)!\`);
        }`;

if (buyCarPlayerUpdateRegex.test(content)) {
  content = content.replace(buyCarPlayerUpdateRegex, newBuyCarPlayerUpdate);
  console.log('✓ Section 6c: Added easter egg cash bonus award on purchase in buyCarFinal');
} else {
  console.error('✗ Section 6c: buyCarPlayerUpdateRegex failed!');
}

// -------------------------------------------------------------------------------------
// 8. Poputka realistic travel time calculation & highway display
// -------------------------------------------------------------------------------------
const poputkaTimeRegex = /\} else if \(normalizedMode === 'poputka'\) \{[\s\S]*?cost = Math\.max\(350, Math\.round\(\(1400 \+ dist \* 1\.5\) \* logDiscount\)\);[\s\S]*?waitSec = \d+;[\s\S]*?gameMinutes = \d+;[\s\S]*?\}/;

const newPoputkaTime = `} else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          // Реалистичное время в пути на авто:
          // Москва — Подольск (~38-40 км): ~45 минут.
          // Дальние поездки: честный расчёт по скорости 75–80 км/ч + 15-20 мин на выезд из города:
          let computedPoputkaMinutes = Math.round(20 + (dist / 78) * 60);
          if (dist <= 45) {
            computedPoputkaMinutes = Math.max(35, Math.min(55, Math.round(dist * 1.1 + 5)));
          }
          gameMinutes = computedPoputkaMinutes;
          waitSec = Math.max(25, Math.min(60, Math.round(20 + dist * 0.05)));
        }`;

if (poputkaTimeRegex.test(content)) {
  content = content.replace(poputkaTimeRegex, newPoputkaTime);
  console.log('✓ Section 8: Updated poputka realistic travel time calculation');
} else {
  console.error('✗ Section 8: poputkaTimeRegex failed!');
}

// Dynamic highway in transit screen
content = content.replace(
  '<div className="text-xs font-bold text-white">Трасса Р-255 «Сибирь»</div>',
  '<div className="text-xs font-bold text-white">{getTravelHighwayName(travelState.originCity, travelState.targetCity)}</div>'
);

// Format output for back conversion
if (isCRLF) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(FILE_PATH, content, 'utf8');

const finalCheck = fs.readFileSync(FILE_PATH, 'utf8');
console.log('Saved changes. Final file length:', finalCheck.length);
console.log('BOM check:', finalCheck.charCodeAt(0) === 0xFEFF ? 'BOM DETECTED!' : 'Clean (no BOM)');
