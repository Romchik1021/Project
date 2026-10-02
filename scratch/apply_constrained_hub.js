const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// Normalize CRLF vs LF for safe search
const isCRLF = content.includes('\r\n');

const startMarker = "{/* ГЛАВНЫЙ ЭКРАН (ХАБ: ПОЛНОСТЬЮ ДИНАМИЧЕСКИЙ ВО ВСЮ ШИРИНУ) */}";
const endMarker = "{/* ЛИЧНЫЙ КАБИНЕТ */}";

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error("Markers not found! Start:", startIndex, "End:", endIndex);
  process.exit(1);
}

const newHubCode = `{/* ГЛАВНЫЙ ЭКРАН (ХАБ: ПОЛНОСТЬЮ ДИНАМИЧЕСКИЙ ВО ВСЮ ШИРИНУ) */}
            {activeApp === 'home' && (() => {
              const garageBadgeCount = garage?.length || 0;
              const availableSkillPoints = player?.skillPoints || 0;
              const availableFreelanceOrders = freelanceOrders ? freelanceOrders.filter(o => o.status === 'pending') : [];
              const todayBarnCount = garageAuctionDaily?.day === player.day ? (garageAuctionDaily.count || 0) : 0;
              const canOpenBarnToday = (player.level || 1) >= 5 && todayBarnCount < 2;
              const isContainerCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
              const isContainerShipArrived = (player.level || 1) >= 12 && containerAuction?.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !isContainerCooldownActive;
              const freelanceCount = (availableFreelanceOrders?.length || 0) + (canOpenBarnToday ? 1 : 0) + (isContainerShipArrived ? 1 : 0);

              const setActiveTab = (tab) => {
                sfx?.playTap?.();
                if (tab === 'travel') {
                  navigateToApp('transport');
                } else if (tab === 'upgrades') {
                  setActiveScreen('upgrades');
                } else {
                  navigateToApp(tab);
                }
              };

              const handleNextDay = () => {
                sfx?.playTap?.();
                nextDay();
              };

              const setShowUpgradeModal = (val) => {
                if (val) {
                  sfx?.playTap?.();
                  setActiveScreen('upgrades');
                }
              };

              const setShowProfileModal = (val) => {
                if (val) {
                  sfx?.playTap?.();
                  navigateToApp('profile');
                }
              };

              const getSeasonName = (day) => {
                return player?.season || 'Лето ☀️';
              };

              return (
                <div className="relative w-full h-full flex flex-col justify-between overflow-hidden p-2 sm:p-4 md:p-6 lg:p-8 select-none hub-screen">
                  {/* ОБОИ РАБОЧЕГО СТОЛА ТЕЛЕФОНА */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#070d1c] via-[#091329] to-[#040814] hub-wallpaper-bg"></div>

                    <div
                      className="absolute inset-0 opacity-40 hub-wallpaper-grid"
                      style={{
                        backgroundImage: 'radial-gradient(rgba(56, 189, 248, 0.18) 1.2px, transparent 1.2px)',
                        backgroundSize: '18px 18px'
                      }}
                    ></div>

                    <div className="hub-showroom-spotlight"></div>

                    <div className="absolute top-1/4 -right-16 w-80 h-80 bg-sky-500/18 rounded-full blur-3xl animate-ambient-glow hub-ambient-glow"></div>
                    <div className="absolute top-1/2 -left-20 w-80 h-80 bg-indigo-600/16 rounded-full blur-3xl animate-ambient-glow-rev hub-ambient-glow"></div>
                    <div className="absolute bottom-10 right-0 w-72 h-72 bg-amber-500/14 rounded-full blur-3xl animate-ambient-glow hub-ambient-glow"></div>
                  </div>

                  {/* ВЕРХНИЙ БЛОК: Во всю ширину экрана */}
                  <header className="w-full max-w-[96%] xl:max-w-[94%] mx-auto space-y-2 sm:space-y-2.5 md:space-y-3 shrink-0 z-10 transition-all duration-300">
                    
                    {/* Карточка профиля и баланса */}
                    <div className="w-full p-3 sm:p-4 md:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-2 sm:space-y-3 backdrop-blur-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400 font-black text-[10px] sm:text-xs uppercase">
                              УРОВЕНЬ {player.level || 1}
                            </span>
                            <span className="text-[10px] sm:text-xs font-mono text-slate-400 truncate">
                              XP: {player.xp || 0}/{getRequiredXP(player.level || 1)}
                            </span>
                          </div>
                          <h1 className="text-base sm:text-xl md:text-2xl font-black text-white mt-0.5 tracking-tight truncate">
                            {player.name || 'Рома «Подборщик»'}
                          </h1>
                          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-amber-400 mt-0.5">
                            <i className="fa-solid fa-star text-[10px] sm:text-xs"></i>
                            <span className="font-bold">{(player.rep || 5.0).toFixed(1)}</span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-300 text-[11px] sm:text-xs">
                              День {player.day || 1} ({getSeasonName(player.day || 1)})
                            </span>
                          </div>
                        </div>

                        {/* Локация */}
                        <button
                          type="button"
                          onClick={() => setActiveTab('travel')}
                          className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/60 text-slate-300 hover:text-white transition active:scale-95 shrink-0"
                        >
                          <div className="text-right">
                            <div className="text-[9px] sm:text-[10px] text-slate-400">Вы сейчас в:</div>
                            <div className="text-xs sm:text-sm font-bold text-sky-400 flex items-center justify-end gap-1">
                              <i className="fa-solid fa-location-dot text-[10px] sm:text-xs text-rose-500"></i>
                              <span>{player.currentCity || 'Москва'}</span>
                            </div>
                          </div>
                          <i className="fa-solid fa-chevron-up text-[10px] text-slate-400"></i>
                        </button>
                      </div>

                      {/* Баланс и прибыль */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-5 pt-1 border-t border-slate-800/60">
                        <div className="p-2 sm:p-2.5 md:p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] sm:text-xs text-slate-400">Баланс :</div>
                          <div className="text-sm sm:text-base md:text-lg font-mono font-black text-emerald-400 tracking-tight truncate">
                            {(player.cash || 0).toLocaleString()} ₽
                          </div>
                        </div>
                        <div className="p-2 sm:p-2.5 md:p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] sm:text-xs text-slate-400">Прибыль :</div>
                          <div className="text-sm sm:text-base md:text-lg font-mono font-black text-sky-400 tracking-tight truncate">
                            +{(player.totalProfit || 0).toLocaleString()} ₽
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Карточка дня во всю ширину */}
                    <div className="w-full flex items-center justify-between p-2 sm:p-2.5 md:p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg backdrop-blur-sm">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-sky-400 text-xs sm:text-sm md:text-base">
                          <i className="fa-solid fa-moon"></i>
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-white">
                            День {player.day || 1} <span className="text-amber-400 text-[11px] sm:text-xs">({getSeasonName(player.day || 1)})</span>
                          </div>
                          <div className="text-[9px] sm:text-[11px] text-slate-400">Обновит авторынок и события</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextDay}
                        className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs sm:text-sm transition shadow-md shadow-indigo-600/25 flex items-center gap-1.5"
                      >
                        <span>След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>
                  </header>

                  {/* ЦЕНТРАЛЬНЫЙ БЛОК: Сжатая по высоте зона с силуэтом авто (никогда не выталкивает низ) */}
                  <div className="min-h-0 flex-1 max-h-[18vh] sm:max-h-[22vh] md:max-h-[26vh] w-full flex items-center justify-center pointer-events-none z-0 overflow-hidden my-auto py-1">
                    <div className="h-full w-full max-w-xl md:max-w-2xl flex items-center justify-center opacity-30 sm:opacity-40 md:opacity-50">
                      <svg viewBox="0 0 400 160" className="h-full w-auto max-h-full object-contain" fill="none">
                        <circle cx="200" cy="80" r="60" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
                        <circle cx="200" cy="80" r="35" stroke="#1e293b" strokeWidth="1" />
                        <circle cx="200" cy="80" r="3" fill="#0284c7" />
                        <path d="M 50 110 Q 150 70 200 65 Q 260 65 350 100" stroke="#0284c7" strokeWidth="2" opacity="0.6" />
                        <path d="M 40 135 Q 200 125 360 145" stroke="#78350f" strokeWidth="1.5" opacity="0.4" />
                      </svg>
                    </div>
                  </div>

                  {/* НИЖНИЙ БЛОК: Во всю ширину экрана, гарантированно внутри вьюпорта */}
                  <footer className="w-full max-w-[96%] xl:max-w-[94%] mx-auto space-y-2 sm:space-y-2.5 md:space-y-3.5 shrink-0 z-10 pb-1.5 sm:pb-3 transition-all duration-300">
                    
                    {/* Сетка приложений 4x2 */}
                    <nav className="grid grid-cols-4 gap-y-2 sm:gap-y-3 md:gap-y-4 gap-x-2 sm:gap-x-6 md:gap-x-10 lg:gap-x-14 w-full justify-items-center items-center">

                      {/* 1. АвтоРынок */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('market')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-amber-400 group-hover:bg-amber-500/25">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          АвтоРынок
                        </span>
                      </button>

                      {/* 2. Гараж */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('garage')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-sky-400 group-hover:bg-sky-500/25">
                          <i className="fa-solid fa-warehouse"></i>
                          {garageBadgeCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-rose-500 border-2 border-slate-950 text-white text-[9px] sm:text-[10px] font-mono font-black flex items-center justify-center shadow-lg animate-pulse">
                              {garageBadgeCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Гараж
                        </span>
                      </button>

                      {/* 3. Прокачка */}
                      <button
                        type="button"
                        onClick={() => setShowUpgradeModal(true)}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-purple-400 group-hover:bg-purple-500/30">
                          <i className="fa-solid fa-bolt"></i>
                          {availableSkillPoints > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-amber-500 border-2 border-slate-950 text-slate-950 text-[9px] sm:text-[10px] font-mono font-black flex items-center justify-center shadow-lg">
                              +{availableSkillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Прокачка
                        </span>
                      </button>

                      {/* 4. П-Банк */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('bank')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-emerald-400 group-hover:bg-emerald-500/25">
                          <i className="fa-solid fa-building-columns"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          П-Банк
                        </span>
                      </button>

                      {/* 5. AvtoBlog */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('blog')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-pink-500/15 border border-pink-500/30 text-pink-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-pink-400 group-hover:bg-pink-500/25">
                          <i className="fa-solid fa-camera"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          AvtoBlog
                        </span>
                      </button>

                      {/* 6. Билеты */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('travel')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-indigo-400 group-hover:bg-indigo-500/25">
                          <i className="fa-solid fa-plane-departure"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Билеты
                        </span>
                      </button>

                      {/* 7. Ачивки */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('achievements')}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-yellow-400 group-hover:bg-yellow-500/25">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Ачивки
                        </span>
                      </button>

                      {/* 8. Доп. доход */}
                      <button
                        type="button"
                        onClick={() => setShowExtraIncomeModal(true)}
                        className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-2xl sm:rounded-3xl bg-teal-500/15 border border-teal-500/30 text-teal-400 flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-md transition group-hover:border-teal-400 group-hover:bg-teal-500/25">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {freelanceCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-emerald-500 border-2 border-slate-950 text-slate-950 text-[9px] sm:text-[10px] font-mono font-black flex items-center justify-center shadow-lg">
                              +{freelanceCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Доп. доход
                        </span>
                      </button>

                    </nav>

                    {/* Кнопка «Личный кабинет» во всю ширину */}
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(true)}
                      className="w-full py-2 sm:py-2.5 md:py-3.5 rounded-2xl sm:rounded-3xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-amber-400 hover:text-amber-300 flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base font-bold transition active:scale-98 shadow-lg backdrop-blur-sm"
                    >
                      <i className="fa-solid fa-user text-xs sm:text-sm"></i>
                      <span>Личный кабинет</span>
                    </button>
                  </footer>
                </div>
              );
            })()}
            `;

// Ensure CRLF if file is CRLF
let formattedNewCode = newHubCode;
if (isCRLF) {
  formattedNewCode = formattedNewCode.replace(/\r?\n/g, '\r\n');
}

const updatedContent = content.substring(0, startIndex) + formattedNewCode + content.substring(endIndex);

fs.writeFileSync(indexPath, updatedContent, 'utf8');
console.log('Successfully updated hub screen in index.html!');
