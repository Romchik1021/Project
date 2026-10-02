const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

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
                <div className="relative w-full h-full flex flex-col justify-between overflow-hidden p-2 sm:p-4 select-none hub-screen">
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

                  {/* 1. ВЕРХНИЙ БЛОК (Компактный по высоте, растянут по ширине) */}
                  <header className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-2 shrink-0 z-10 select-none">
                    {/* Карточка профиля и баланса */}
                    <div className="w-full p-3.5 sm:p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-2.5 backdrop-blur-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400 font-black text-[10px] uppercase">
                              УРОВЕНЬ {player.level || 1}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              XP: {player.xp || 0}/{getRequiredXP(player.level || 1)}
                            </span>
                          </div>
                          <h1 className="text-lg sm:text-xl font-black text-white mt-0.5 tracking-tight truncate">
                            {player.name || 'Рома «Подборщик»'}
                          </h1>
                          <div className="flex items-center gap-1.5 text-xs text-amber-400 mt-0.5">
                            <i className="fa-solid fa-star text-[10px]"></i>
                            <span className="font-bold">{(player.rep || 5.0).toFixed(1)}</span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-300 text-[11px]">
                              День {player.day || 1} ({getSeasonName(player.day || 1)})
                            </span>
                          </div>
                        </div>

                        {/* Локация */}
                        <button
                          type="button"
                          onClick={() => setActiveTab('travel')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/60 text-slate-300 hover:text-white transition active:scale-95 shrink-0"
                        >
                          <div className="text-right">
                            <div className="text-[9px] text-slate-400">Вы сейчас в:</div>
                            <div className="text-xs font-bold text-sky-400 flex items-center justify-end gap-1">
                              <i className="fa-solid fa-location-dot text-[10px] text-rose-500"></i>
                              <span>{player.currentCity || 'Москва'}</span>
                            </div>
                          </div>
                          <i className="fa-solid fa-chevron-up text-[10px] text-slate-400"></i>
                        </button>
                      </div>

                      {/* Баланс и прибыль */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 border-t border-slate-800/60">
                        <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] text-slate-400">Баланс :</div>
                          <div className="text-sm sm:text-base font-mono font-black text-emerald-400 tracking-tight">
                            {(player.cash || 0).toLocaleString()} ₽
                          </div>
                        </div>
                        <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] text-slate-400">Прибыль :</div>
                          <div className="text-sm sm:text-base font-mono font-black text-sky-400 tracking-tight">
                            +{(player.totalProfit || 0).toLocaleString()} ₽
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Карточка дня во всю ширину */}
                    <div className="w-full flex items-center justify-between p-2 sm:p-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg backdrop-blur-sm">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-sky-400 text-xs">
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
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs transition shadow-md shadow-indigo-600/25 flex items-center gap-1.5"
                      >
                        <span>След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>
                  </header>

                  {/* 2. ЦЕНТРАЛЬНЫЙ БЛОК — ТОЧНЫЙ ОРИГИНАЛЬНЫЙ ЧЕРТЁЖ-ОБОИ */}
                  <div className="flex-1 w-full min-h-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden my-auto py-2">
                    <div className="w-full max-w-xl md:max-w-2xl aspect-[16/9] flex items-center justify-center">
                      <svg viewBox="0 0 500 280" className="w-full h-full object-contain" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Концентрические радарные круги */}
                        <circle cx="250" cy="130" r="105" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
                        <circle cx="250" cy="130" r="75" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
                        <circle cx="250" cy="130" r="45" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.5" />
                        <circle cx="250" cy="130" r="3.5" fill="#38bdf8" />

                        {/* Верхняя синяя контурная линия автомобиля */}
                        <path 
                          d="M 90 195 L 185 142 L 225 90 L 355 90 L 415 138 L 440 165" 
                          stroke="#0284c7" 
                          strokeWidth="2.4" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                          opacity="0.85" 
                        />

                        {/* Нижняя оранжевая плавная дуга дорожного полотна */}
                        <path 
                          d="M 60 270 Q 250 250 440 275" 
                          stroke="#78350f" 
                          strokeWidth="1.6" 
                          strokeLinecap="round" 
                          opacity="0.55" 
                        />
                      </svg>
                    </div>
                  </div>

                  {/* 3. НИЖНИЙ БЛОК (Компактные аккуратные кнопки 4x2, растянутые по ширине) */}
                  <footer className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-2.5 shrink-0 z-10 select-none pb-2">
                    {/* Сетка приложений 4x2: компактные плашки w-14 h-14, равномерно распределенные */}
                    <nav className="grid grid-cols-4 gap-y-3.5 gap-x-2 sm:gap-x-6 md:gap-x-10 lg:gap-x-14 w-full justify-items-center items-center">

                      {/* 1. АвтоРынок */}
                      <button type="button" onClick={() => setActiveTab('market')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-amber-400 group-hover:bg-amber-500/25">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          АвтоРынок
                        </span>
                      </button>

                      {/* 2. Гараж */}
                      <button type="button" onClick={() => setActiveTab('garage')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-sky-400 group-hover:bg-sky-500/25">
                          <i className="fa-solid fa-warehouse"></i>
                          {garageBadgeCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-500 border-2 border-slate-950 text-white text-[10px] font-mono font-black flex items-center justify-center shadow-lg animate-pulse">
                              {garageBadgeCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Гараж
                        </span>
                      </button>

                      {/* 3. Прокачка */}
                      <button type="button" onClick={() => setShowUpgradeModal(true)} className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-xl shadow-md transition group-hover:border-purple-400 group-hover:bg-purple-500/30">
                          <i className="fa-solid fa-bolt"></i>
                          {availableSkillPoints > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 border-2 border-slate-950 text-slate-950 text-[10px] font-mono font-black flex items-center justify-center shadow-lg">
                              +{availableSkillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Прокачка
                        </span>
                      </button>

                      {/* 4. П-Банк */}
                      <button type="button" onClick={() => setActiveTab('bank')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-emerald-400 group-hover:bg-emerald-500/25">
                          <i className="fa-solid fa-building-columns"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          П-Банк
                        </span>
                      </button>

                      {/* 5. AvtoBlog */}
                      <button type="button" onClick={() => setActiveTab('blog')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-pink-500/15 border border-pink-500/30 text-pink-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-pink-400 group-hover:bg-pink-500/25">
                          <i className="fa-solid fa-camera"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          AvtoBlog
                        </span>
                      </button>

                      {/* 6. Билеты */}
                      <button type="button" onClick={() => setActiveTab('travel')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-indigo-400 group-hover:bg-indigo-500/25">
                          <i className="fa-solid fa-plane-departure"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Билеты
                        </span>
                      </button>

                      {/* 7. Ачивки */}
                      <button type="button" onClick={() => setActiveTab('achievements')} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-yellow-400 group-hover:bg-yellow-500/25">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Ачивки
                        </span>
                      </button>

                      {/* 8. Доп. доход */}
                      <button type="button" onClick={() => setShowExtraIncomeModal(true)} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">
                        <div className="relative w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-400 flex items-center justify-center text-xl shadow-md transition group-hover:border-teal-400 group-hover:bg-teal-500/25">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {freelanceCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-emerald-500 border-2 border-slate-950 text-slate-950 text-[10px] font-mono font-black flex items-center justify-center shadow-lg">
                              +{freelanceCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Доп. доход
                        </span>
                      </button>

                    </nav>

                    {/* Кнопка «Личный кабинет» */}
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(true)}
                      className="w-full py-2.5 rounded-2xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-amber-400 hover:text-amber-300 flex items-center justify-center gap-2 text-xs font-bold transition active:scale-98 shadow-lg backdrop-blur-sm"
                    >
                      <i className="fa-solid fa-user text-amber-400 text-xs"></i>
                      <span>Личный кабинет</span>
                    </button>
                  </footer>
                </div>
              );
            })()}
            `;

let formattedNewCode = newHubCode;
if (isCRLF) {
  formattedNewCode = formattedNewCode.replace(/\r?\n/g, '\r\n');
}

const updatedContent = content.substring(0, startIndex) + formattedNewCode + content.substring(endIndex);

fs.writeFileSync(indexPath, updatedContent, 'utf8');
console.log('Successfully updated hub screen to original wallpaper & compact sizes!');
