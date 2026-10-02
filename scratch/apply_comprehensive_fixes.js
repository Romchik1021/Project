const fs = require('fs');

const FILE_PATH = 'index.html';
let content = fs.readFileSync(FILE_PATH, 'utf8');

console.log('Initial file length:', content.length);
console.log('BOM detected:', content.charCodeAt(0) === 0xFEFF);

function normalize(s) {
  return s.replace(/\r\n/g, '\n');
}

// -------------------------------------------------------------
// 1. freelanceCount useMemo & Helper functions (setActiveTab, garageBadgeCount, availableSkillPoints)
// -------------------------------------------------------------
const oldFreelanceCount = `      const freelanceCount = (freelanceOrders || []).filter(o => o.status === 'pending').length;`;
const newFreelanceCount = `      const freelanceCount = useMemo(() => {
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

if (content.includes(oldFreelanceCount)) {
  content = content.replace(oldFreelanceCount, newFreelanceCount);
  console.log('✓ Replaced freelanceCount & added navigation helpers');
} else {
  console.error('✗ oldFreelanceCount not found!');
}

// -------------------------------------------------------------
// 2. nextDay daily freelance update
// -------------------------------------------------------------
const oldNextDayFreelance = `        // 4. Обновление заявок на выездной осмотр (фриланс) в текущем городе
        setFreelanceOrders(generateFreelanceOrders(player.currentCity));
        setActiveFreelanceOrder(null);`;

const newNextDayFreelance = `        // 4. Обновление заявок на выездной осмотр (фриланс) в текущем городе
        if (typeof generateFreelanceOrders === 'function') {
          setFreelanceOrders(generateFreelanceOrders(player.currentCity || player.city || 'Москва'));
        }
        setActiveFreelanceOrder(null);`;

if (content.includes(oldNextDayFreelance)) {
  content = content.replace(oldNextDayFreelance, newNextDayFreelance);
  console.log('✓ Updated nextDay freelance refresh');
} else {
  console.error('✗ oldNextDayFreelance not found!');
}

// -------------------------------------------------------------
// 3. completeTravelArrival freelance update
// -------------------------------------------------------------
const oldTravelFreelance = `        // 2. Refresh freelance in destination city
        setFreelanceOrders(generateFreelanceOrders(targetCity));
        setActiveFreelanceOrder(null);`;

const newTravelFreelance = `        // 2. Refresh freelance in destination city
        const targetCityName = (typeof targetCity === 'object' && targetCity?.name) ? targetCity.name : targetCity;
        if (typeof generateFreelanceOrders === 'function') {
          setFreelanceOrders(generateFreelanceOrders(targetCityName || 'Москва'));
        }
        setActiveFreelanceOrder(null);`;

if (content.includes(oldTravelFreelance)) {
  content = content.replace(oldTravelFreelance, newTravelFreelance);
  console.log('✓ Updated completeTravelArrival freelance refresh');
} else {
  console.error('✗ oldTravelFreelance not found!');
}

// -------------------------------------------------------------
// 4. Poputka realistic travel time calculation & highway display
// -------------------------------------------------------------
const oldPoputkaTime = `        } else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          waitSec = 60;
          gameMinutes = 840;
        }`;

const newPoputkaTime = `        } else if (normalizedMode === 'poputka') {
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

if (content.includes(oldPoputkaTime)) {
  content = content.replace(oldPoputkaTime, newPoputkaTime);
  console.log('✓ Updated poputka realistic travel time calculation');
} else {
  console.error('✗ oldPoputkaTime not found!');
}

// Dynamic highway in transit screen
const oldHighwayTag = `<div className="text-xs font-bold text-white">Трасса Р-255 «Сибирь»</div>`;
const newHighwayTag = `<div className="text-xs font-bold text-white">{getTravelHighwayName(travelState.originCity, travelState.targetCity)}</div>`;

if (content.includes(oldHighwayTag)) {
  content = content.replace(oldHighwayTag, newHighwayTag);
  console.log('✓ Updated transit highway name to dynamic getTravelHighwayName');
} else {
  console.error('✗ oldHighwayTag not found!');
}

// Replace hardcoded '14 часов на попутке'
content = content.replace(
  `\${mode === 'poputka' ? '14 часов на попутке' : 'на поезде'}`,
  `\${mode === 'poputka' ? (totalMinutes < 60 ? \`\${totalMinutes} мин. на попутке\` : \`\${Math.round(totalMinutes / 60)} ч. на попутке\`) : 'на поезде'}`
);
content = content.replace(
  `⚠️ Высокий риск (38%): пока вы трясетесь 14 часов на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы забронировать.`,
  `⚠️ Высокий риск (38%): пока вы в пути на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы забронировать.`
);
content = content.replace(
  `После 14 часов в убитой машине бегунок толщиномера на первом осмотре движется на 35% быстрее, а зона сужена.`,
  `После долгой дороги в убитой машине бегунок толщиномера на первом осмотре движется на 35% быстрее, а зона сужена.`
);
console.log('✓ Cleaned up "14 часов на попутке" strings');

// -------------------------------------------------------------
// 5. Trunk and Glovebox inspection (Protection against farming)
// -------------------------------------------------------------
const oldInspectTrunkFunc = `      const inspectTrunkAndCabin = () => {
        if (!activeCar || activeCar.trunkInspected) return;
        const isCarOwnedByPlayer = Boolean(activeCar.isOwned || garage.some(g => g.id === activeCar.id));
        if (!isCarOwnedByPlayer) {
          showPush('🔒 Доступ закрыт', 'Осмотр багажника доступен только после покупки автомобиля.');
          return;
        }
        const found = Math.random() < 0.15;
        let egg = null;
        if (found) {
          egg = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
        }
        setMarketCars(prev => prev.map(c => c.id === activeCar.id ? { ...c, trunkInspected: true, easterEgg: egg } : c));
        setActiveCar(prev => ({ ...prev, trunkInspected: true, easterEgg: egg }));
        if (egg) {
          sfx.playCash?.();
          showPush('🎁 Находка в авто!', \`Вы нашли артефакт: \${egg.title}!\`);
        } else {
          sfx.playTap?.();
          showPush('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного.');
        }
      };`;

const newInspectTrunkFunc = `      const handleInspectTrunkAndGlovebox = (carToInspect) => {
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

        // Обновляем состояние машины: НЕ начисляем денег при осмотре (защита от фарма)!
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

if (content.includes(oldInspectTrunkFunc)) {
  content = content.replace(oldInspectTrunkFunc, newInspectTrunkFunc);
  console.log('✓ Updated handleInspectTrunkAndGlovebox function');
} else {
  console.error('✗ oldInspectTrunkFunc not found!');
}

// Award easter egg on purchase in buyCarFinal
const buyMarker = `        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: activeCar.marketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };`;

const buyWithReward = `        // Начисление бонуса за найденную пасхалку / артефакт
        const foundEgg = activeCar.discoveredEasterEgg || activeCar.easterEgg;
        let eggBonusCash = 0;
        if (foundEgg && foundEgg.bonusPrice && foundEgg.bonusPrice > 0) {
          eggBonusCash = foundEgg.bonusPrice;
        }

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: activeCar.marketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };`;

if (content.includes(buyMarker)) {
  content = content.replace(buyMarker, buyWithReward);
  // Add cash reward in setPlayer
  content = content.replace(
    `        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice,
          boughtCities: updatedCities
        }));`,
    `        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + eggBonusCash,
          boughtCities: updatedCities
        }));
        if (eggBonusCash > 0) {
          addBankRecord('income', \`Находка в купленном авто: \${foundEgg.title}\`, eggBonusCash, 'other');
          showPush('🎁 Находка ваша!', \`Вы забрали «\${foundEgg.title}» (+ \${eggBonusCash.toLocaleString('ru-RU')} ₽)!\`);
        }`
  );
  console.log('✓ Added purchase reward for discovered easter eggs in buyCarFinal');
} else {
  console.error('✗ buyMarker not found!');
}

// Inspection UI update for trunk/glovebox
const oldInspectTrunkUI = `                      {/* Интерактивный осмотр багажника и бардачка (пасхалки и ништяки) */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-box-open text-amber-400"></i>
                            <span>Осмотр багажника и салона</span>
                          </span>
                          <span className="text-[10px] text-amber-400/80 font-medium">Шанс находок: 15%</span>
                        </div>
                        {!(activeCar.isOwned || garage.some(c => c.id === activeCar.id)) ? (
                          <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl flex items-center gap-2.5 text-slate-500">
                            <i className="fa-solid fa-lock text-slate-600 text-sm"></i>
                            <span className="text-xs font-medium">Осмотр багажника и салона доступен только после покупки автомобиля</span>
                          </div>
                        ) : activeCar.easterEgg ? (
                          <div className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                              <i className={\`fa-solid \${activeCar.easterEgg.icon}\`}></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-amber-200">{activeCar.easterEgg.title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{activeCar.easterEgg.desc}</div>
                              <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">+{activeCar.easterEgg.bonusPrice.toLocaleString()} ₽ к стоимости при перепродаже</div>
                            </div>
                          </div>
                        ) : activeCar.trunkInspected ? (
                          <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                            <i className="fa-solid fa-check text-slate-500"></i>
                            <span>Багажник и салон осмотрены (ценных артефактов не найдено)</span>
                          </div>
                        ) : (
                          <button
                            onClick={inspectTrunkAndCabin}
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

const newInspectTrunkUI = `                      {/* Интерактивный осмотр багажника и бардачка (пасхалки и ништяки) */}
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

if (content.includes(oldInspectTrunkUI)) {
  content = content.replace(oldInspectTrunkUI, newInspectTrunkUI);
  console.log('✓ Updated inspect trunk UI');
} else {
  console.error('✗ oldInspectTrunkUI not found!');
}

// -------------------------------------------------------------
// 6. Bottom Navigation Bar Replacement (4x2 grid with fixed relative corners)
// -------------------------------------------------------------
const oldNavBlockStart = `                  {/* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК + БОЛЬШИЕ КНОПКИ (ФИКСИРОВАННЫЙ ДОК, НЕ СМЕЩАЕТСЯ ПРИ РАСКРЫТИИ ПАНЕЛИ) */}
                  <div className="mt-auto w-full flex flex-col shrink-0">
                    {/* СЕТКА ИКОНОК ПРИЛОЖЕНИЙ ТЕЛЕФОНА (7 ОСНОВНЫХ ПРИЛОЖЕНИЙ) */}
                    <div className="grid grid-cols-4 gap-2 py-1.5 w-full">`;

const oldNavBlockEnd = `                    {/* НИЖНЯЯ ПЛАШКА-КНОПКА «ЛИЧНЫЙ КАБИНЕТ» */}
                    <div className="w-full shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowProfileModal(true)}
                        className="w-full py-2 rounded-2xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-slate-300 hover:text-white flex items-center justify-center gap-2 text-xs font-bold transition active:scale-98 shadow-md mt-1.5"
                      >
                        <i className="fa-solid fa-user text-amber-400"></i>
                        <span>Личный кабинет</span>
                      </button>
                    </div>
                  </div>`;

const newNavBlock = `                  {/* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК + БОЛЬШИЕ КНОПКИ (ФИКСИРОВАННЫЙ ДОК, НЕ СМЕЩАЕТСЯ ПРИ РАСКРЫТИИ ПАНЕЛИ) */}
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

const startIdx = content.indexOf(oldNavBlockStart);
const endIdx = content.indexOf(oldNavBlockEnd);

if (startIdx !== -1 && endIdx !== -1) {
  const fullOldBlock = content.slice(startIdx, endIdx + oldNavBlockEnd.length);
  content = content.replace(fullOldBlock, newNavBlock);
  console.log('✓ Replaced bottom navigation bar with reference 4x2 grid & fixed badge positioning');
} else {
  console.error('✗ Nav block markers not found! start:', startIdx, 'end:', endIdx);
}

fs.writeFileSync(FILE_PATH, content, 'utf8');
console.log('Saved changes. Final file length:', content.length);
