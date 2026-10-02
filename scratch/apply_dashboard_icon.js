const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

console.log('Original content length:', content.length);

// 1. Remove central banner «Доп. доход» and simplify Day block container
const oldQuickActionsGridMarker = '<div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">';
const qaStartIndex = content.indexOf(oldQuickActionsGridMarker);
if (qaStartIndex === -1) {
  throw new Error('Could not find oldQuickActionsGridMarker');
}

// Find the end of this grid (closing </div>\n                  </div> before {/* НИЖНЯЯ ЗОНА)
const dockMarker = '{/* НИЖНЯЯ ЗОНА: СЕТКА ИКОНОК + БОЛЬШИЕ КНОПКИ';
const dockIndex = content.indexOf(dockMarker, qaStartIndex);
if (dockIndex === -1) {
  throw new Error('Could not find dockMarker');
}

// Extract the section between qaStartIndex and dockIndex
const oldCentralSection = content.slice(qaStartIndex, dockIndex);

const newCentralSection = `{/* БЛОК ДНЯ И ПЕРЕХОДА НА СЛЕДУЮЩИЙ ДЕНЬ */}
                    <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-800/90 shadow-lg flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 text-sm shrink-0">
                          <i className="fa-solid fa-moon"></i>
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span className="whitespace-nowrap">День {player.day}</span>
                            <span className="text-[10px] text-amber-400 font-normal">({player.season})</span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">Обновит авторынок и ЧС</div>
                        </div>
                      </div>
                      <button
                        onClick={nextDay}
                        className="py-2 px-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-900/30 active:scale-95 transition shrink-0"
                      >
                        <span className="whitespace-nowrap">След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>
                  </div>

                  `.replace(/\r?\n/g, eol);

content = content.replace(oldCentralSection, newCentralSection);
console.log('✓ 1. Central Доп. доход banner removed, Day block cleanly positioned');

// 2. Add 8th app icon in grid after «Ачивки»
const achievementsMarker = `<button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 rounded-2xl flex items-center justify-center text-yellow-400 text-xl shadow-lg group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Ачивки</span>
                      </button>`.replace(/\r?\n/g, eol);

const achIndex = content.indexOf(achievementsMarker);
if (achIndex === -1) {
  throw new Error('Could not find achievementsMarker');
}

const extraIncomeAppButton = `${achievementsMarker}

                      {/* 8-й СЛОТ ПРИЛОЖЕНИЙ: ДОП. ДОХОД */}
                      {(() => {
                        const availableFreelanceOrders = freelanceOrders ? freelanceOrders.filter(o => o.status === 'pending') : [];
                        const todayBarnCount = garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0;
                        const canOpenBarnToday = (player.level || 1) >= 5 && todayBarnCount < 2;
                        const isContainerCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
                        const isContainerShipArrived = (player.level || 1) >= 12 && containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !isContainerCooldownActive;
                        const totalAvailable = (availableFreelanceOrders?.length || 0) + (canOpenBarnToday ? 1 : 0) + (isContainerShipArrived ? 1 : 0);

                        return (
                          <button
                            type="button"
                            onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                            className="flex flex-col items-center gap-1.5 active:scale-95 transition relative group"
                          >
                            {totalAvailable > 0 && (
                              <span className="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-pulse shadow-lg ring-2 ring-slate-900 z-10">
                                +{totalAvailable}
                              </span>
                            )}
                            <div className="w-14 h-14 bg-amber-950/40 backdrop-blur-sm border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 text-xl shadow-lg group-hover:bg-amber-900/50 group-hover:border-amber-500/60 transition-all hub-tile-icon">
                              <i className="fa-solid fa-wallet text-xl sm:text-2xl"></i>
                            </div>
                            <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Доп. доход</span>
                          </button>
                        );
                      })()}`.replace(/\r?\n/g, eol);

content = content.replace(achievementsMarker, extraIncomeAppButton);
console.log('✓ 2. Added 8th app icon «Доп. доход» to grid');

// 3. Support navigateToApp('extraIncome') and navigateToApp('extra_income')
const navTarget = `if (app === 'freelance_orders') {
          setIncomeTab('freelance');
          setShowExtraIncomeModal(true);
          return;
        }`.replace(/\r?\n/g, eol);

const navReplacement = `if (app === 'freelance_orders') {
          setIncomeTab('freelance');
          setShowExtraIncomeModal(true);
          return;
        }
        if (app === 'extraIncome' || app === 'extra_income') {
          setShowExtraIncomeModal(true);
          return;
        }`.replace(/\r?\n/g, eol);

if (content.includes(navTarget)) {
  content = content.replace(navTarget, navReplacement);
  console.log('✓ 3. navigateToApp updated for extraIncome');
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ index.html successfully saved. New length:', content.length);
