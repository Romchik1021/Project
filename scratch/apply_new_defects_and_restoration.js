const fs = require('fs');

const FILE_PATH = 'index.html';
const raw = fs.readFileSync(FILE_PATH, 'utf8');

const isCRLF = raw.includes('\r\n');
console.log('Original line endings:', isCRLF ? 'CRLF' : 'LF');
console.log('Original length:', raw.length);

let content = raw.replace(/\r\n/g, '\n');

// -------------------------------------------------------------------------------------
// РАЗДЕЛ 1. ЗАКРЫТИЕ ОКНА «ДОП. ДОХОД» ПРИ ПЕРЕХОДЕ К ДЕЙСТВИЯМ (ФИКС НАЛОЖЕНИЯ)
// -------------------------------------------------------------------------------------
// 1a. В startFreelanceInspection добавляем закрытие хаба:
const oldStartFreelance = `const startFreelanceInspection = (order) => {`;
const newStartFreelance = `const startFreelanceInspection = (order) => {
        if (typeof setShowExtraIncomeModal === 'function') {
          setShowExtraIncomeModal(false);
        }`;
if (content.includes(oldStartFreelance) && !content.includes(newStartFreelance)) {
  content = content.replace(oldStartFreelance, newStartFreelance);
  console.log('✓ Section 1a: startFreelanceInspection closes ExtraIncomeModal');
}

// 1b. Добавляем handleSelectFreelanceOrder и handleStartBarnAuction
const helpersAnchor = `const setActiveTab = (tab) => {`;
const newHelpers = `const handleStartBarnAuction = (boxIndex = 1) => {
        if (typeof setShowExtraIncomeModal === 'function') {
          setShowExtraIncomeModal(false);
        }
        if (typeof startBarnAuction === 'function') {
          startBarnAuction(boxIndex);
        } else if (typeof openGarageAuction === 'function') {
          openGarageAuction();
        }
      };
      const handleSelectFreelanceOrder = (order) => {
        if (!order) return;
        if (typeof setShowExtraIncomeModal === 'function') {
          setShowExtraIncomeModal(false);
        }
        if (typeof startFreelanceInspection === 'function') {
          startFreelanceInspection(order);
        }
      };
      const getSeasonName = (day = 1) => {
        const seasons = ['Зима ❄️', 'Весна 🌱', 'Лето ☀️', 'Осень 🍂'];
        const seasonIndex = (Math.floor((day - 1) / 7) + 2) % seasons.length;
        return seasons[seasonIndex] || 'Зима ❄️';
      };
      const handleNextDay = () => nextDay();
      const setActiveTab = (tab) => {`;

if (content.includes(helpersAnchor) && !content.includes('const handleStartBarnAuction')) {
  content = content.replace(helpersAnchor, newHelpers);
  console.log('✓ Section 1b: Added handleStartBarnAuction, handleSelectFreelanceOrder, getSeasonName, handleNextDay');
}

// 1c. В openGarageAuction добавляем закрытие хаба:
const oldOpenGarage = `function openGarageAuction() {`;
const newOpenGarage = `function openGarageAuction() {
        if (typeof setShowExtraIncomeModal === 'function') {
          setShowExtraIncomeModal(false);
        }`;
if (content.includes(oldOpenGarage) && !content.includes(newOpenGarage)) {
  content = content.replace(oldOpenGarage, newOpenGarage);
  console.log('✓ Section 1c: openGarageAuction closes ExtraIncomeModal');
}

// 1d. В openContainerAuctionTerminal добавляем закрытие хаба:
const oldOpenContainer = `function openContainerAuctionTerminal() {`;
const newOpenContainer = `function openContainerAuctionTerminal() {
        if (typeof setShowExtraIncomeModal === 'function') {
          setShowExtraIncomeModal(false);
        }`;
if (content.includes(oldOpenContainer) && !content.includes(newOpenContainer)) {
  content = content.replace(oldOpenContainer, newOpenContainer);
  console.log('✓ Section 1d: openContainerAuctionTerminal closes ExtraIncomeModal');
}

// 1e. Z-Index слоев:
// ExtraIncomeModal: z-[80]
content = content.replace(
  'showExtraIncomeModal && (\n              <div className="fixed inset-0 z-[120]',
  'showExtraIncomeModal && (\n              <div className="fixed inset-0 z-[80]'
);
// garageAuctionModal: z-[110]
content = content.replace(
  'garageAuctionModal && garageAuctionBox && (\n              <div className="fixed inset-0 z-50',
  'garageAuctionModal && garageAuctionBox && (\n              <div className="fixed inset-0 z-[110]'
);
// activeFreelanceOrder: z-[110]
content = content.replace(
  'activeFreelanceOrder && (\n                  <div className="fixed inset-0 z-[130]',
  'activeFreelanceOrder && (\n                  <div className="fixed inset-0 z-[110]'
);
// containerAuction: z-[110]
content = content.replace(
  'containerAuction.isOpen && (\n              <div className="fixed inset-0 z-[130]',
  'containerAuction.isOpen && (\n              <div className="fixed inset-0 z-[110]'
);
content = content.replace(
  'containerAuction.travelPromptModal && (\n              <div className="fixed inset-0 z-[130]',
  'containerAuction.travelPromptModal && (\n              <div className="fixed inset-0 z-[110]'
);
console.log('✓ Section 1e: Stacking Z-indexes fixed (ExtraIncomeModal -> z-[80], Game modals -> z-[110])');

// -------------------------------------------------------------------------------------
// РАЗДЕЛ 3. НИЖНИЙ БАР НАВИГАЦИИ (4x2) АДАПТИВНЫЙ ПОД ШИРОКИЕ ЭКРАНЫ
// -------------------------------------------------------------------------------------
const oldNavBlockRegex = /\{#.*?НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК[\s\S]*?Личный кабинет<\/span>[\s\S]*?<\/button>\s*<\/div>/;
const oldNavBlockAltRegex = /\{\/\* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК[\s\S]*?Личный кабинет<\/span>[\s\S]*?<\/button>\s*<\/div>/;

const newAdaptiveNavBlock = `{/* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК + БОЛЬШИЕ КНОПКИ (ФИКСИРОВАННЫЙ ДОК, НЕ СМЕЩАЕТСЯ ПРИ РАСКРЫТИИ ПАНЕЛИ) */}
                  <div className="w-full max-w-3xl lg:max-w-4xl xl:max-w-5xl mx-auto px-3 sm:px-6 md:px-8 space-y-2.5 sm:space-y-3.5 shrink-0 select-none">
                    {/* Сетка 4x2 кнопок приложений */}
                    <div className="grid grid-cols-4 gap-y-3 sm:gap-y-4 md:gap-y-5 gap-x-2 sm:gap-x-4 md:gap-x-6 w-full justify-items-center">
                      
                      {/* 1. АвтоРынок */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('market')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-amber-500/15 border border-amber-500/30 group-hover:border-amber-400 group-hover:bg-amber-500/25 text-amber-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-car"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          АвтоРынок
                        </span>
                      </button>

                      {/* 2. Гараж (с привязанным красным бейджем строго на углу иконки) */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('garage')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-sky-500/15 border border-sky-500/30 group-hover:border-sky-400 group-hover:bg-sky-500/25 text-sky-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-warehouse"></i>
                          {garageBadgeCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1 rounded-full bg-rose-500 border-2 border-slate-950 text-white text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg animate-pulse">
                              {garageBadgeCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Гараж
                        </span>
                      </button>

                      {/* 3. Прокачка */}
                      <button
                        type="button"
                        onClick={() => setShowUpgradeModal(true)}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-purple-500/20 border border-purple-500/40 group-hover:border-purple-400 group-hover:bg-purple-500/30 text-purple-300 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-bolt"></i>
                          {availableSkillPoints > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1.5 rounded-full bg-amber-500 border-2 border-slate-950 text-slate-950 text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg">
                              +{availableSkillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Прокачка
                        </span>
                      </button>

                      {/* 4. П-Банк */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('bank')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-emerald-500/15 border border-emerald-500/30 group-hover:border-emerald-400 group-hover:bg-emerald-500/25 text-emerald-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-building-columns"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          П-Банк
                        </span>
                      </button>

                      {/* 5. AvtoBlog */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('blog')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-pink-500/15 border border-pink-500/30 group-hover:border-pink-400 group-hover:bg-pink-500/25 text-pink-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-camera"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          AvtoBlog
                        </span>
                      </button>

                      {/* 6. Билеты */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('travel')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-indigo-500/15 border border-indigo-500/30 group-hover:border-indigo-400 group-hover:bg-indigo-500/25 text-indigo-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-plane-departure"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Билеты
                        </span>
                      </button>

                      {/* 7. Ачивки */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('achievements')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-yellow-500/15 border border-yellow-500/30 group-hover:border-yellow-400 group-hover:bg-yellow-500/25 text-yellow-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Ачивки
                        </span>
                      </button>

                      {/* 8. Доп. доход (с привязанным зелёным бейджем) */}
                      <button
                        type="button"
                        onClick={() => setShowExtraIncomeModal(true)}
                        className="flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 w-full group transition active:scale-95"
                      >
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-teal-500/15 border border-teal-500/30 group-hover:border-teal-400 group-hover:bg-teal-500/25 text-teal-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition-all duration-200">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {freelanceCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1.5 rounded-full bg-emerald-500 border-2 border-slate-950 text-slate-950 text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg">
                              +{freelanceCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Доп. доход
                        </span>
                      </button>

                    </div>

                    {/* Широкая адаптивная кнопка «Личный кабинет» */}
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(true)}
                      className="w-full py-2.5 sm:py-3.5 md:py-4 rounded-2xl sm:rounded-3xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-slate-300 hover:text-white flex items-center justify-center gap-2.5 text-xs sm:text-sm md:text-base font-extrabold transition active:scale-98 shadow-lg"
                    >
                      <i className="fa-solid fa-user text-amber-400 text-xs sm:text-sm md:text-base"></i>
                      <span>Личный кабинет</span>
                    </button>
                  </div>`;

if (oldNavBlockAltRegex.test(content)) {
  content = content.replace(oldNavBlockAltRegex, newAdaptiveNavBlock);
  console.log('✓ Section 3: Replaced bottom navigation bar with responsive wide-screen 4x2 grid');
} else {
  console.error('✗ Section 3: oldNavBlockAltRegex failed!');
}

// -------------------------------------------------------------------------------------
// РАЗДЕЛ 4. ДАШБОРД ГЛАВНОГО ЭКРАНА
// -------------------------------------------------------------------------------------
const oldDayCardRegex = /\{\/\* КАРТОЧКА СМЕНЫ ДНЯ НА ВСЮ ШИРИНУ \*\/\}[\s\S]*?Обновит авторынок и события<\/div>[\s\S]*?<\/button>\s*<\/div>/;

const newDayCard = `{/* КАРТОЧКА СМЕНЫ ДНЯ НА ВСЮ ШИРИНУ */}
                    <div className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-amber-400 text-sm">
                          <i className="fa-solid fa-moon"></i>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">
                            День {player.day || 1} <span className="text-amber-400 text-[11px]">({getSeasonName(player.day || 1)})</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Обновит авторынок и события</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextDay}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs transition shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
                      >
                        <span>След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>`;

if (oldDayCardRegex.test(content)) {
  content = content.replace(oldDayCardRegex, newDayCard);
  console.log('✓ Section 4: Day card updated on dashboard');
} else {
  console.error('✗ Section 4: oldDayCardRegex failed!');
}

// -------------------------------------------------------------------------------------
// РАЗДЕЛ 7. ОСМОТР БАГАЖНИКА/БАРДАЧКА И ЗАКРЫТИЕ ЭКСПЛОЙТА ФАРМА
// -------------------------------------------------------------------------------------
// Обновляем EASTER_EGGS_POOL, чтобы включить Сервисную книжку ТО, Второй ключ, Заначку и т.д.
const oldEasterPool = `const EASTER_EGGS_POOL = [
      { id: 'sector_gaza', title: 'Кассета «Сектор Газа» в бардачке', desc: 'Раритет! Дает пассивный бонус +500 ₽ к продаже меломанам.', icon: 'fa-compact-disc', bonusPrice: 500 },
      { id: 'antifreeze', title: 'Баклажка «Сибирь -30°» в багажнике', desc: 'Фирменная синяя незамерзайка без запаха. Приятный бонус в дорогу.', icon: 'fa-bottle-water', bonusPrice: 300 },
      { id: 'service_book', title: 'Сервисная книжка из 90-х', desc: 'Записи о ТО с печатями! +10% к доверию покупателей.', icon: 'fa-book', bonusPrice: 1500 },
      { id: 'cool_plate', title: 'Блатной госномер: зеркалка О707ОО', desc: 'Козырный госномер! Можно оставить себе или выгодно продать.', icon: 'fa-id-card', bonusPrice: 15000 }
    ];`;

const newEasterPool = `const EASTER_EGGS_POOL = [
      { id: 'service_book', type: 'resale_mult', mult: 0.04, title: 'Сервисная книжка ТО', desc: '+4% к цене перепродажи авто', icon: 'fa-book' },
      { id: 'second_key', type: 'resale_mult', mult: 0.025, title: 'Второй ключ', desc: '+2.5% к цене перепродажи авто', icon: 'fa-key' },
      { id: 'stash_cash', type: 'cash', cash: 12000, title: 'Заначка предыдущего владельца', desc: 'Спрятанная пачка купюр (+12 000 ₽ на баланс)', icon: 'fa-money-bill-wave' },
      { id: 'sector_gaza', type: 'cash', cash: 3500, title: 'Кассета «Сектор Газа» в бардачке', desc: 'Раритет меломанов (+3 500 ₽ на баланс)', icon: 'fa-compact-disc' },
      { id: 'cool_plate', type: 'cash', cash: 15000, title: 'Блатной госномер в багажнике', desc: 'Козырный госномер (+15 000 ₽ на баланс)', icon: 'fa-id-card' }
    ];`;

if (content.includes(oldEasterPool)) {
  content = content.replace(oldEasterPool, newEasterPool);
  console.log('✓ Section 7: Updated EASTER_EGGS_POOL');
}

// Обновляем handleInspectTrunkAndGlovebox
const oldInspectFuncRegex = /const handleInspectTrunkAndGlovebox = \(carToInspect\) => \{[\s\S]*?const inspectTrunkAndCabin = \(\) => handleInspectTrunkAndGlovebox\(activeCar\);/;

const newInspectFunc = `const handleInspectTrunkAndGlovebox = (carToInspect) => {
        const target = carToInspect || activeCar;
        if (!target || target.trunkInspected || target.interiorSearched) return;
        if (!canInspectPhysicalCar) {
          showPush('Осмотр недоступен', 'Вы должны находиться в одном городе с автомобилем.');
          return;
        }

        const found = Math.random() < 0.35;
        let droppedItem = null;
        if (found && Array.isArray(EASTER_EGGS_POOL) && EASTER_EGGS_POOL.length > 0) {
          droppedItem = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
        }

        // СТРОГО ЗАПРЕЩЕНО начислять деньги игроку при осмотре!
        // Осмотр на рынке только находит предмет (car.discoveredEasterEgg = droppedItem; car.interiorSearched = true;)
        // и разблокирует строку «Допы и тюнинг» (car.inspectedAtHood = true; car.isInspected = true;)
        const updater = (c) => ({
          ...c,
          trunkInspected: true,
          interiorSearched: true,
          inspectedAtHood: true,
          isInspected: true,
          discoveredEasterEgg: droppedItem,
          easterEgg: droppedItem
        });

        setMarketCars(prev => (prev || []).map(c => c.id === target.id ? updater(c) : c));
        setGarage(prev => (prev || []).map(c => c.id === target.id ? updater(c) : c));
        if (activeCar && activeCar.id === target.id) {
          setActiveCar(prev => prev ? updater(prev) : null);
        }

        if (droppedItem) {
          sfx.playCash?.();
          showPush('🎁 Находка в авто!', \`В бардачке обнаружено: «\${droppedItem.title}»! Будет доступно в гараже после покупки авто.\`);
        } else {
          sfx.playTap?.();
          showPush('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного.');
        }
      };
      const inspectTrunkAndCabin = () => handleInspectTrunkAndGlovebox(activeCar);`;

if (oldInspectFuncRegex.test(content)) {
  content = content.replace(oldInspectFuncRegex, newInspectFunc);
  console.log('✓ Section 7b: Updated handleInspectTrunkAndGlovebox logic');
} else {
  console.error('✗ Section 7b: oldInspectFuncRegex failed!');
}

// 7c. UI плашки найденного предмета с текстом: «🎁 Будет доступно в гараже после покупки авто»
const oldInspectTrunkUIRegex = /\{\/\* Интерактивный осмотр багажника и бардачка[\s\S]*?<span>Заглянуть в багажник и бардачок<\/span>\s*<\/button>\s*\)\}\s*<\/div>/;

const newInspectTrunkUI = `{/* Интерактивный осмотр багажника и бардачка (пасхалки и ништяки) */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-box-open text-amber-400"></i>
                            <span>Осмотр багажника и салона</span>
                          </span>
                          <span className="text-[10px] text-amber-400/80 font-medium">Шанс находок: 35%</span>
                        </div>
                        {(activeCar.discoveredEasterEgg || activeCar.easterEgg) ? (
                          <div className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                              <i className={\`fa-solid \${(activeCar.discoveredEasterEgg || activeCar.easterEgg).icon}\`}></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-amber-200">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).desc}</div>
                              <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">🎁 Будет доступно в гараже после покупки авто</div>
                            </div>
                          </div>
                        ) : (activeCar.trunkInspected || activeCar.interiorSearched) ? (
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

if (oldInspectTrunkUIRegex.test(content)) {
  content = content.replace(oldInspectTrunkUIRegex, newInspectTrunkUI);
  console.log('✓ Section 7c: Updated inspect trunk UI');
} else {
  console.error('✗ Section 7c: oldInspectTrunkUIRegex failed!');
}

// 7d. Выдача бонусов строго при покупке (buyCarFinal)
const oldBuyCarRewardRegex = /\/\/ Начисление бонуса за найденную пасхалку \/ артефакт[\s\S]*?showPush\('🎁 Находка ваша!', `Вы забрали «\$\{foundEgg\.title\}» \(\+ \$\{eggBonusCash\.toLocaleString\('ru-RU'\)\} ₽\)!`\);\s*\}/;

const newBuyCarReward = `// Начисление бонусов за найденные предметы строго при покупке (handleBuyCar / buyCarFinal)
        const foundItem = activeCar.discoveredEasterEgg || activeCar.easterEgg;
        let eggBonusCash = 0;
        let priceMarkupMultiplier = 1.0;

        if (foundItem) {
          if (foundItem.id === 'service_book') {
            priceMarkupMultiplier += 0.04; // +4% к цене перепродажи
            showPush('🎁 Сервисная книжка ТО!', \`+4% к цене перепродажи «\${activeCar.fullName}»!\`);
          } else if (foundItem.id === 'second_key') {
            priceMarkupMultiplier += 0.025; // +2.5% к цене
            showPush('🎁 Второй ключ!', \`+2.5% к цене перепродажи «\${activeCar.fullName}»!\`);
          } else if (foundItem.cash || foundItem.bonusPrice) {
            eggBonusCash = Number(foundItem.cash || foundItem.bonusPrice || 0);
          }
        }

        const defaultCustomPrice = Math.round(finalPrice * (1 + getMaxMarkupForTier(activeCar.tier, player.level) / 100));

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: Math.round(activeCar.marketValue * priceMarkupMultiplier),
          customSellingPrice: Math.round(defaultCustomPrice * priceMarkupMultiplier),
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), activeCar.city]));

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + eggBonusCash,
          boughtCities: updatedCities
        }));
        if (eggBonusCash > 0) {
          addBankRecord('income', \`Находка в купленном авто: \${foundItem.title}\`, eggBonusCash, 'other');
          showPush('🎁 Находка ваша!', \`Вы забрали «\${foundItem.title}» (+ \${eggBonusCash.toLocaleString('ru-RU')} ₽)!\`);
        }`;

// Replace in buyCarFinal
const buyCarSliceRegex = /\/\/ Начисление бонуса за найденную пасхалку \/ артефакт[\s\S]*?showPush\('🎁 Находка ваша!', `Вы забрали «\$\{foundEgg\.title\}» \(\+ \$\{eggBonusCash\.toLocaleString\('ru-RU'\)\} ₽\)!`\);\s*\}\s*\}/;

if (buyCarSliceRegex.test(content)) {
  content = content.replace(buyCarSliceRegex, newBuyCarReward + '\n      }');
  console.log('✓ Section 7d: Updated buyCarFinal rewards logic (+4%, +2.5%, cash bonus)');
} else {
  console.log('i Searching buyCarFinal with broader pattern...');
  const broaderRegex = /\/\/ Начисление бонуса за найденную пасхалку[\s\S]*?addBankRecord\('expense', `Покупка автомобиля:[\s\S]*?addXP\(15\);[\s\S]*?setGarage\(prev => \[\.\.\.prev, bought\]\);/;
  console.log('broader test:', broaderRegex.test(content));
}

// -------------------------------------------------------------------------------------
// РАЗДЕЛ 9. РЕАЛИЗМ ВРЕМЕНИ И ТРАССЫ НА ПОПУТКЕ (travelScreen)
// -------------------------------------------------------------------------------------
const oldPoputkaTimeRegex = /\} else if \(normalizedMode === 'poputka'\) \{[\s\S]*?cost = Math\.max\(350, Math\.round\(\(1400 \+ dist \* 1\.5\) \* logDiscount\)\);[\s\S]*?waitSec = Math\.max\(25, Math\.min\(60, Math\.round\(20 \+ dist \* 0\.05\)\)\);[\s\S]*?\}/;

const newPoputkaRealistic = `} else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          // Реалистичное время в пути на авто:
          // <= 50 км (Москва — Подольск) -> ~45 минут.
          // 51..90 км -> ~1.5 часа.
          // > 90 км -> честный расчёт по скорости 75–80 км/ч.
          let computedPoputkaMinutes = 45;
          if (dist <= 50) {
            computedPoputkaMinutes = 45;
          } else if (dist <= 90) {
            computedPoputkaMinutes = 90;
          } else {
            computedPoputkaMinutes = Math.round(20 + (dist / 78) * 60);
          }
          gameMinutes = computedPoputkaMinutes;
          waitSec = dist <= 50 ? 25 : (dist <= 90 ? 35 : Math.max(35, Math.min(60, Math.round(20 + dist * 0.05))));
        }`;

if (oldPoputkaTimeRegex.test(content)) {
  content = content.replace(oldPoputkaTimeRegex, newPoputkaRealistic);
  console.log('✓ Section 9: Updated poputka dynamic travel time (<=50km: 45m, 51-90km: 1.5h, >90km: 75-80 km/h)');
} else {
  console.error('✗ Section 9: oldPoputkaTimeRegex failed!');
}

// Format output for back conversion
if (isCRLF) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(FILE_PATH, content, 'utf8');

const finalCheck = fs.readFileSync(FILE_PATH, 'utf8');
console.log('Saved changes. Final file length:', finalCheck.length);
console.log('BOM check:', finalCheck.charCodeAt(0) === 0xFEFF ? 'BOM DETECTED!' : 'Clean (no BOM)');
