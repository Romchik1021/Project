const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

// Ensure no BOM at start
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

function toFileEol(str) {
  return str.replace(/\r?\n/g, eol);
}

const oldDockBlock = `                    {/* СЕТКА ИКОНОК ПРИЛОЖЕНИЙ ТЕЛЕФОНА (8 ОСНОВНЫХ ПРИЛОЖЕНИЙ) */}
                    <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-2.5 sm:gap-4 py-2 w-full max-w-3xl lg:max-w-4xl xl:max-w-5xl mx-auto mb-3 md:mb-8">
                      <button onClick={() => navigateToApp('market')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-amber-500/30 group-hover:border-amber-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">АвтоРынок</span>
                      </button>

                      <button onClick={() => navigateToApp('garage')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-sky-500/20 backdrop-blur-sm border border-sky-500/40 flex items-center justify-center text-sky-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-sky-500/30 group-hover:border-sky-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-warehouse"></i>
                          {garage.length > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1 rounded-full border-2 border-slate-950 bg-rose-500 text-white text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg pointer-events-none z-10">
                              {garage.length}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Гараж</span>
                      </button>

                      <button onClick={() => setActiveScreen('upgrades')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-purple-950/40 backdrop-blur-sm border border-purple-500/40 flex items-center justify-center text-purple-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-purple-900/50 group-hover:border-purple-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-bolt-lightning"></i>
                          {player.skillPoints > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1 rounded-full border-2 border-slate-950 bg-amber-500 text-slate-950 text-[10px] sm:text-xs font-mono font-black flex items-center justify-center animate-bounce shadow-lg pointer-events-none z-10">
                              +{player.skillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Прокачка</span>
                      </button>

                      <button onClick={() => navigateToApp('bank')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-emerald-500/30 group-hover:border-emerald-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-landmark"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">П-Банк</span>
                      </button>

                      <button onClick={() => navigateToApp('blog')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-pink-500/20 backdrop-blur-sm border border-pink-500/40 flex items-center justify-center text-pink-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-pink-500/30 group-hover:border-pink-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-camera-retro"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">AvtoBlog</span>
                      </button>

                      <button onClick={() => navigateToApp('transport')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/40 flex items-center justify-center text-indigo-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-indigo-500/30 group-hover:border-indigo-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-plane"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Билеты</span>
                      </button>

                      <button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 flex items-center justify-center text-yellow-400 text-xl sm:text-2xl md:text-3xl shadow-md group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Ачивки</span>
                      </button>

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
                            className="flex flex-col items-center gap-1.5 active:scale-95 transition group select-none"
                          >
                            <div className="relative w-13 h-13 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl sm:rounded-3xl bg-emerald-950/30 backdrop-blur-sm border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl sm:text-2xl md:text-3xl shadow-md shadow-emerald-950/40 group-hover:bg-emerald-900/40 group-hover:border-emerald-400/60 group-hover:text-emerald-300 transition-all duration-200 hub-tile-icon">
                              <i className="fa-solid fa-sack-dollar"></i>

                              {totalAvailable > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 min-w-5 sm:min-w-6 h-5 sm:h-6 px-1 rounded-full border-2 border-slate-950 bg-emerald-400 text-slate-950 text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg pointer-events-none z-10">
                                  +{totalAvailable}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">
                              Доп. доход
                            </span>
                          </button>
                        );
                      })()}
                    </div>`;

const newDockBlock = `                    {/* СЕТКА ИКОНОК ПРИЛОЖЕНИЙ ТЕЛЕФОНА (8 ОСНОВНЫХ ПРИЛОЖЕНИЙ) */}
                    <div className="grid grid-cols-4 md:grid-cols-8 gap-2 sm:gap-2.5 py-1.5 w-full max-w-sm sm:max-w-md md:max-w-2xl mx-auto mb-2 md:mb-4">
                      <button onClick={() => navigateToApp('market')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 flex items-center justify-center text-amber-400 text-lg sm:text-xl shadow-md group-hover:bg-amber-500/30 group-hover:border-amber-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">АвтоРынок</span>
                      </button>

                      <button onClick={() => navigateToApp('garage')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-sky-500/20 backdrop-blur-sm border border-sky-500/40 flex items-center justify-center text-sky-400 text-lg sm:text-xl shadow-md group-hover:bg-sky-500/30 group-hover:border-sky-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-warehouse"></i>
                          {garage.length > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full border border-slate-950 bg-rose-500 text-white text-[9px] font-mono font-black flex items-center justify-center shadow-md pointer-events-none z-10">
                              {garage.length}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">Гараж</span>
                      </button>

                      <button onClick={() => setActiveScreen('upgrades')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-purple-950/40 backdrop-blur-sm border border-purple-500/40 flex items-center justify-center text-purple-400 text-lg sm:text-xl shadow-md group-hover:bg-purple-900/50 group-hover:border-purple-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-bolt-lightning"></i>
                          {player.skillPoints > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full border border-slate-950 bg-amber-500 text-slate-950 text-[9px] font-mono font-black flex items-center justify-center animate-bounce shadow-md pointer-events-none z-10">
                              +{player.skillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">Прокачка</span>
                      </button>

                      <button onClick={() => navigateToApp('bank')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-md group-hover:bg-emerald-500/30 group-hover:border-emerald-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-landmark"></i>
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">П-Банк</span>
                      </button>

                      <button onClick={() => navigateToApp('blog')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-pink-500/20 backdrop-blur-sm border border-pink-500/40 flex items-center justify-center text-pink-400 text-lg sm:text-xl shadow-md group-hover:bg-pink-500/30 group-hover:border-pink-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-camera-retro"></i>
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">AvtoBlog</span>
                      </button>

                      <button onClick={() => navigateToApp('transport')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/40 flex items-center justify-center text-indigo-400 text-lg sm:text-xl shadow-md group-hover:bg-indigo-500/30 group-hover:border-indigo-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-plane"></i>
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">Билеты</span>
                      </button>

                      <button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1 active:scale-95 transition group">
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 flex items-center justify-center text-yellow-400 text-lg sm:text-xl shadow-md group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all duration-200 hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">Ачивки</span>
                      </button>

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
                            className="flex flex-col items-center gap-1 active:scale-95 transition group select-none"
                          >
                            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-950/30 backdrop-blur-sm border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-md shadow-emerald-950/40 group-hover:bg-emerald-900/40 group-hover:border-emerald-400/60 group-hover:text-emerald-300 transition-all duration-200 hub-tile-icon">
                              <i className="fa-solid fa-sack-dollar"></i>

                              {totalAvailable > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full border border-slate-950 bg-emerald-400 text-slate-950 text-[9px] font-mono font-black flex items-center justify-center shadow-md pointer-events-none z-10">
                                  +{totalAvailable}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate max-w-[64px] sm:max-w-[72px] text-center">
                              Доп. доход
                            </span>
                          </button>
                        );
                      })()}
                    </div>`;

const normOld = toFileEol(oldDockBlock);
const normNew = toFileEol(newDockBlock);

if (content.includes(normOld)) {
  content = content.replace(normOld, normNew);
  console.log('✓ Successfully replaced dock block with compact 2-row on mobile and elegant desktop layout!');
} else {
  console.error('ERROR: oldDockBlock not found in content!');
  process.exit(1);
}

if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('✓ index.html written successfully.');
