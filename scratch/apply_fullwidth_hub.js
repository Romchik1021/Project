const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(targetFile, 'utf8');

// Strip BOM if present
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const startMarker = "            {/* ГЛАВНЫЙ ЭКРАН (ХАБ: ВЕРТИКАЛЬНАЯ СТРУКТУРА С ДИНАМИЧЕСКИМ РАСШИРЕНИЕМ) */}";
const endMarker = "            {/* ЛИЧНЫЙ КАБИНЕТ */}";

const startIdx = content.indexOf(startMarker.replace(/\r?\n/g, eol));
if (startIdx === -1) {
  console.error('startMarker not found');
  process.exit(1);
}

const endIdx = content.indexOf(endMarker.replace(/\r?\n/g, eol), startIdx);
if (endIdx === -1) {
  console.error('endMarker not found');
  process.exit(1);
}

const newBlock = `            {/* ГЛАВНЫЙ ЭКРАН (ХАБ: ПОЛНОСТЬЮ ДИНАМИЧЕСКИЙ ВО ВСЮ ШИРИНУ) */}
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
                  <header className="w-full max-w-[96%] xl:max-w-[94%] mx-auto space-y-2.5 sm:space-y-3 md:space-y-4 shrink-0 z-10 transition-all duration-300">
                    
                    {/* Карточка профиля и баланса */}
                    <div className="w-full p-3.5 sm:p-5 md:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-2.5 sm:space-y-4 backdrop-blur-sm">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400 font-black text-[10px] sm:text-xs uppercase">
                              УРОВЕНЬ {player.level || 1}
                            </span>
                            <span className="text-[10px] sm:text-xs font-mono text-slate-400 truncate">
                              XP: {player.xp || 0}/{getRequiredXP(player.level || 1)}
                            </span>
                          </div>
                          <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-white mt-1 tracking-tight truncate">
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
                          className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white transition active:scale-95 shrink-0"
                        >
                          <div className="text-right">
                            <div className="text-[9px] sm:text-[11px] text-slate-400">Вы сейчас в:</div>
                            <div className="text-xs sm:text-sm md:text-base font-bold text-sky-400 flex items-center justify-end gap-1">
                              <i className="fa-solid fa-location-dot text-[10px] sm:text-xs text-rose-500"></i>
                              <span>{player.currentCity || 'Москва'}</span>
                            </div>
                          </div>
                          <i className="fa-solid fa-chevron-up text-[10px] sm:text-xs text-slate-400"></i>
                        </button>
                      </div>

                      {/* Баланс и прибыль (растягиваются пополам на всю ширину карточки) */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-4 md:gap-6 pt-1 border-t border-slate-800/60">
                        <div className="p-2.5 sm:p-3.5 md:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] sm:text-xs text-slate-400">Баланс :</div>
                          <div className="text-sm sm:text-lg md:text-xl font-mono font-black text-emerald-400 tracking-tight truncate">
                            {(player.cash || 0).toLocaleString()} ₽
                          </div>
                        </div>
                        <div className="p-2.5 sm:p-3.5 md:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
                          <div className="text-[10px] sm:text-xs text-slate-400">Прибыль :</div>
                          <div className="text-sm sm:text-lg md:text-xl font-mono font-black text-sky-400 tracking-tight truncate">
                            +{(player.totalProfit || 0).toLocaleString()} ₽
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Карточка дня во всю ширину */}
                    <div className="w-full flex items-center justify-between p-2.5 sm:p-3.5 md:p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg backdrop-blur-sm">
                      <div className="flex items-center gap-2.5 sm:gap-3.5">
                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-sky-400 text-sm sm:text-lg">
                          <i className="fa-solid fa-moon"></i>
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm md:text-base font-bold text-white">
                            День {player.day || 1} <span className="text-amber-400 text-[11px] sm:text-xs md:text-sm">({getSeasonName(player.day || 1)})</span>
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-400">Обновит авторынок и события</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextDay}
                        className="px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs sm:text-sm md:text-base transition shadow-md shadow-indigo-600/25 flex items-center gap-2"
                      >
                        <span>След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px] sm:text-xs"></i>
                      </button>
                    </div>
                  </header>

                  {/* ЦЕНТРАЛЬНЫЙ БЛОК: Шоурум / Фоновый контур автомобиля */}
                  <div className="flex-1 w-full flex items-center justify-center pointer-events-none z-0 my-auto py-2">
                    <div className="w-full max-w-xl md:max-w-3xl lg:max-w-4xl aspect-[16/9] flex items-center justify-center opacity-35 sm:opacity-45 md:opacity-55">
                      <svg viewBox="0 0 400 200" className="w-full h-full object-contain" fill="none">
                        <circle cx="200" cy="100" r="75" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
                        <circle cx="200" cy="100" r="45" stroke="#1e293b" strokeWidth="1" />
                        <circle cx="200" cy="100" r="3" fill="#0284c7" />
                        <path d="M 50 130 Q 150 90 200 85 Q 260 85 350 120" stroke="#0284c7" strokeWidth="2" opacity="0.6" />
                        <path d="M 40 160 Q 200 150 360 170" stroke="#78350f" strokeWidth="1.5" opacity="0.4" />
                      </svg>
                    </div>
                  </div>

                  {/* НИЖНИЙ БЛОК: Сетка приложений 4x2 и Личный кабинет во всю ширину экрана */}
                  <footer className="w-full max-w-[96%] xl:max-w-[94%] mx-auto space-y-3 sm:space-y-4 md:space-y-5 shrink-0 z-10 transition-all duration-300">
                    
                    {/* Сетка 4x2 во всю ширину экрана */}
                    <nav className="grid grid-cols-4 gap-y-3.5 sm:gap-y-5 md:gap-y-6 gap-x-2 sm:gap-x-6 md:gap-x-10 lg:gap-x-16 w-full justify-items-center items-center">

                      {/* 1. АвтоРынок */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('market')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-amber-400 group-hover:bg-amber-500/25">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          АвтоРынок
                        </span>
                      </button>

                      {/* 2. Гараж */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('garage')}
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-sky-400 group-hover:bg-sky-500/25">
                          <i className="fa-solid fa-warehouse"></i>
                          {garageBadgeCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-500 border-2 border-slate-950 text-white text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg animate-pulse">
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
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-purple-400 group-hover:bg-purple-500/30">
                          <i className="fa-solid fa-bolt"></i>
                          {availableSkillPoints > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 border-2 border-slate-950 text-slate-950 text-[10px] sm:text-xs font-mono font-black flex items-center justify-center shadow-lg">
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
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-emerald-400 group-hover:bg-emerald-500/25">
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
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-pink-500/15 border border-pink-500/30 text-pink-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-pink-400 group-hover:bg-pink-500/25">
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
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-indigo-400 group-hover:bg-indigo-500/25">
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
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-yellow-400 group-hover:bg-yellow-500/25">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Ачивки
                        </span>
                      </button>

                      {/* 8. Доп. доход */}
                      <button
                        type="button"
                        onClick={() => setShowExtraIncomeModal(true)}
                        className="flex flex-col items-center justify-center text-center gap-1.5 w-full group transition active:scale-95"
                      >
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-2xl sm:rounded-3xl bg-teal-500/15 border border-teal-500/30 text-teal-400 flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-md transition group-hover:border-teal-400 group-hover:bg-teal-500/25">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {freelanceCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-emerald-500 border-2 border-slate-950 text-slate-950 text-[10px] font-mono font-black flex items-center justify-center shadow-lg">
                              +{freelanceCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-300 group-hover:text-white tracking-tight truncate max-w-full">
                          Доп. доход
                        </span>
                      </button>

                    </nav>

                    {/* Кнопка «Личный кабинет» во всю ширину */}
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(true)}
                      className="w-full py-2.5 sm:py-3.5 md:py-4 rounded-2xl sm:rounded-3xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 text-amber-400 hover:text-amber-300 flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base font-bold transition active:scale-98 shadow-lg backdrop-blur-sm"
                    >
                      <i className="fa-solid fa-user text-xs sm:text-sm md:text-base"></i>
                      <span>Личный кабинет</span>
                    </button>
                  </footer>
                </div>
              );
            })()}
`;

content = content.substring(0, startIdx) + newBlock.replace(/\r?\n/g, eol) + content.substring(endIdx);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('✓ Successfully applied fullwidth dynamic hub layout!');
