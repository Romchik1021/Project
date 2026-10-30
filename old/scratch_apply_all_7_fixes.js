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

let modifiedCount = 0;

function safeReplace(targets, replacement, label) {
  if (!Array.isArray(targets)) targets = [targets];
  const normReplacement = toFileEol(replacement);

  if (content.includes(normReplacement)) {
    console.log(`✓ Already applied: ${label}`);
    modifiedCount++;
    return;
  }

  for (const t of targets) {
    const normTarget = toFileEol(t);
    if (content.includes(normTarget)) {
      content = content.replace(normTarget, normReplacement);
      console.log(`✓ Applied: ${label}`);
      modifiedCount++;
      return;
    }
  }

  console.error(`ERROR: Target not found for: ${label}`);
  process.exit(1);
}

console.log('--- Applying 7 targeted fixes to index.html ---');

// ==========================================
// 1. EQUIP_PRICES & PUSH TOAST
// ==========================================
safeReplace(
  `    const EQUIP_PRICES = {
      gaugeTier: { 1: 45000, 2: 120000 },
      obdTier: { 1: 25000, 2: 150000, 3: 450000 },
      garageTier: { 1: 250000, 2: 600000, 3: 1500000 }
    };`,
  `    const EQUIP_PRICES = {
      gaugeTier: { 1: 25000, 2: 70000 },
      obdTier: { 1: 18000, 2: 85000, 3: 250000 },
      garageTier: { 1: 110000, 2: 180000, 3: 400000 }
    };`,
  '1.1 EQUIP_PRICES synchronization'
);

safeReplace(
  `              className="absolute top-12 left-4 right-4 z-[200] bg-slate-900/95 border border-amber-500/50 shadow-2xl p-3 rounded-2xl flex items-center gap-3 animate-bounce cursor-pointer active:scale-95 transition"`,
  `              className="absolute top-16 sm:top-20 left-4 right-4 z-[200] bg-slate-900/95 border border-amber-500/50 shadow-2xl p-3 rounded-2xl flex items-center gap-3 animate-bounce cursor-pointer active:scale-95 transition"`,
  '1.2 pushToast position top-16 sm:top-20'
);

// ==========================================
// 2. ГСК CLEANUP
// ==========================================
safeReplace(
  [
    `                                    <h2 className="text-sm font-black text-white">Торги ГСК «Кот в мешке»</h2>`,
    `                                    <h2 className="text-sm font-black text-white">Торги «Кот в мешке»</h2>`
  ],
  `                                    <h2 className="text-sm font-black text-white">Гаражные торги «Кот в мешке»</h2>`,
  '2.1 Title: Торги ГСК / Торги -> Гаражные торги «Кот в мешке»'
);

safeReplace(
  [
    `                                <span>Начать торги в ГСК (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>`,
    `                                <span>Начать торги (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>`
  ],
  `                                <span>Начать гаражные торги (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>`,
  '2.2 Button: Начать торги -> Начать гаражные торги'
);

safeReplace(
  [
    `<p className="text-[10px] text-amber-400 font-medium">Аукцион брошенных гаражей ГСК</p>`,
    `<p className="text-[10px] text-amber-400 font-medium">Аукцион брошенных гаражей</p>`
  ],
  `<p className="text-[10px] text-amber-400 font-medium">Аукцион брошенных гаражей</p>`,
  '2.3 Subtitle: Аукцион брошенных гаражей'
);

safeReplace(
  [
    `<p className="text-xs text-slate-400 mt-1">Искры летят во все стороны! Скрипят тяжелые ворота ГСК...</p>`,
    `<p className="text-xs text-slate-400 mt-1">Искры летят во все стороны! Скрипят тяжелые ворота гаражей...</p>`
  ],
  `<p className="text-xs text-slate-400 mt-1">Искры летят во все стороны! Скрипят тяжелые ворота бокса...</p>`,
  '2.4 Animation text: ворота ГСК / гаражей -> ворота бокса'
);

// ==========================================
// 3. EXTRA INCOME TABS STABILIZATION
// ==========================================
const oldTabsCandidates = [
  `                    {/* По центру: 3 таба переключения */}
                    <div className="flex items-center bg-slate-900/90 p-1 rounded-2xl border border-slate-800/90 gap-1 overflow-x-auto custom-scrollbar">
                      {/* 1. Заявки (Фриланс) */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('freelance'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'freelance'
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-900/40'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs"></i>
                        <span>Заявки (Фриланс)</span>
                        {freelanceOrders.filter(o => o.status === 'pending').length > 0 && (
                          <span className={\`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black \${incomeTab === 'freelance' ? 'bg-slate-950/60 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                            }\`}>
                            +{freelanceOrders.filter(o => o.status === 'pending').length}
                          </span>
                        )}
                      </button>

                      {/* 2. Гаражи */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'barn'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-900/40 font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs"></i>
                        <span>Гаражи</span>
                        {(player.level || 1) < 5 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5">
                            <i className="fa-solid fa-lock text-[7px]"></i> 5
                          </span>
                        ) : (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0) >= 2 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full font-mono font-bold">2/2</span>
                        ) : (
                          <span className={\`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black \${incomeTab === 'barn' ? 'bg-slate-950/60 text-amber-950' : 'bg-amber-500/20 text-amber-300'
                            }\`}>
                            {2 - (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0)} ост.
                          </span>
                        )}
                      </button>

                      {/* 3. Контейнеры */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('containers'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'containers'
                          ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-900/40'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-ship text-xs"></i>
                        <span>Контейнеры</span>
                        {(player.level || 1) < 12 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5">
                            <i className="fa-solid fa-lock text-[7px]"></i> 12
                          </span>
                        ) : (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !(player.day < (player.containerCooldownUntilDay || 0))) ? (
                          <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black animate-pulse">РЕЙС</span>
                        ) : null}
                      </button>
                    </div>`,
  `                    {/* По центру: 3 таба переключения */}
                    <div className="flex items-center bg-slate-900/90 p-1 rounded-2xl border border-slate-800/90 gap-1 overflow-x-auto custom-scrollbar">
                      {/* 1. Заявки (Фриланс) */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('freelance'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'freelance'
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-900/40'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs"></i>
                        <span>Заявки (Фриланс)</span>
                        {freelanceOrders.filter(o => o.status === 'pending').length > 0 && (
                          <span className={\`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black \${incomeTab === 'freelance' ? 'bg-slate-950/60 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                            }\`}>
                            +{freelanceOrders.filter(o => o.status === 'pending').length}
                          </span>
                        )}
                      </button>

                      {/* 2. Гаражи (ГСК) */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'barn'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-900/40 font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs"></i>
                        <span>Гаражи (ГСК)</span>
                        {(player.level || 1) < 5 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5">
                            <i className="fa-solid fa-lock text-[7px]"></i> 5
                          </span>
                        ) : (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0) >= 2 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full font-mono font-bold">2/2</span>
                        ) : (
                          <span className={\`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black \${incomeTab === 'barn' ? 'bg-slate-950/60 text-amber-950' : 'bg-amber-500/20 text-amber-300'
                            }\`}>
                            {2 - (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0)} ост.
                          </span>
                        )}
                      </button>

                      {/* 3. Контейнеры */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('containers'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'containers'
                          ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-900/40'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-ship text-xs"></i>
                        <span>Контейнеры</span>
                        {(player.level || 1) < 12 ? (
                          <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5">
                            <i className="fa-solid fa-lock text-[7px]"></i> 12
                          </span>
                        ) : (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !(player.day < (player.containerCooldownUntilDay || 0))) ? (
                          <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black animate-pulse">РЕЙС</span>
                        ) : null}
                      </button>
                    </div>`
];

const newTabsBlock = `                    {/* По центру: 3 таба переключения */}
                    <div className="grid grid-cols-3 gap-2 w-full shrink-0">
                      {/* 1. Заявки (Фриланс) */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setIncomeTab('freelance'); }}
                        className={\`h-11 sm:h-12 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'freelance'
                          ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                          : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                          }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs"></i>
                        <span className="truncate">Заявки</span>
                        {freelanceOrders.filter(o => o.status === 'pending').length > 0 && (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'freelance' ? 'bg-slate-950/80 text-amber-300' : 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'
                            }\`}>
                            +{freelanceOrders.filter(o => o.status === 'pending').length}
                          </span>
                        )}
                      </button>

                      {/* 2. Гаражи */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                        className={\`h-11 sm:h-12 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'barn'
                          ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                          : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                          }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs"></i>
                        <span className="truncate">Гаражи</span>
                        {(player.level || 1) < 5 ? (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'
                            }\`}>
                            <i className="fa-solid fa-lock text-[7px]"></i> 5
                          </span>
                        ) : (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0) >= 2 ? (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'
                            }\`}>2/2</span>
                        ) : (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-amber-300' : 'bg-amber-500/25 text-amber-300 border border-amber-500/30'
                            }\`}>
                            {2 - (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0)} ост.
                          </span>
                        )}
                      </button>

                      {/* 3. Контейнеры */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setIncomeTab('containers'); }}
                        className={\`h-11 sm:h-12 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'containers'
                          ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                          : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                          }\`}
                      >
                        <i className="fa-solid fa-ship text-xs"></i>
                        <span className="truncate">Контейнеры</span>
                        {(player.level || 1) < 12 ? (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'containers' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'
                            }\`}>
                            <i className="fa-solid fa-lock text-[7px]"></i> 12
                          </span>
                        ) : (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !(player.day < (player.containerCooldownUntilDay || 0))) ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 bg-red-600 text-white animate-pulse">РЕЙС</span>
                        ) : null}
                      </button>
                    </div>`;

safeReplace(oldTabsCandidates, newTabsBlock, '3. Extra Income Tabs: grid-cols-3, h-11 sm:h-12, border-2');

// ==========================================
// 4. ADAPTIVE BOTTOM DOCK & BADGES
// ==========================================
const oldDockBlock = `                    {/* СЕТКА ИКОНОК ПРИЛОЖЕНИЙ ТЕЛЕФОНА (8 ОСНОВНЫХ ПРИЛОЖЕНИЙ) */}
                    <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 py-2 w-full mb-3 md:mb-8">
                      <button onClick={() => navigateToApp('market')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 text-xl shadow-lg group-hover:bg-amber-500/30 group-hover:border-amber-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">АвтоРынок</span>
                      </button>

                      <button onClick={() => navigateToApp('garage')} className="flex flex-col items-center gap-1.5 active:scale-95 transition relative group">
                        {garage.length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg ring-2 ring-slate-900">
                            {garage.length}
                          </span>
                        )}
                        <div className="w-14 h-14 bg-sky-500/20 backdrop-blur-sm border border-sky-500/40 rounded-2xl flex items-center justify-center text-sky-400 text-xl shadow-lg group-hover:bg-sky-500/30 group-hover:border-sky-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-warehouse"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Гараж</span>
                      </button>

                      <button onClick={() => setActiveScreen('upgrades')} className="flex flex-col items-center gap-1.5 active:scale-95 transition relative group">
                        {player.skillPoints > 0 && (
                          <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-lg ring-2 ring-slate-900">
                            +{player.skillPoints}
                          </span>
                        )}
                        <div className="w-14 h-14 bg-purple-950/40 backdrop-blur-sm border border-purple-500/40 rounded-2xl flex items-center justify-center text-purple-400 text-xl shadow-lg group-hover:bg-purple-900/50 group-hover:border-purple-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-bolt-lightning"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Прокачка</span>
                      </button>

                      <button onClick={() => navigateToApp('bank')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 text-xl shadow-lg group-hover:bg-emerald-500/30 group-hover:border-emerald-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-landmark"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">П-Банк</span>
                      </button>

                      <button onClick={() => navigateToApp('blog')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-pink-500/20 backdrop-blur-sm border border-pink-500/40 rounded-2xl flex items-center justify-center text-pink-400 text-xl shadow-lg group-hover:bg-pink-500/30 group-hover:border-pink-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-camera-retro"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">AvtoBlog</span>
                      </button>

                      <button onClick={() => navigateToApp('transport')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 text-xl shadow-lg group-hover:bg-indigo-500/30 group-hover:border-indigo-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-plane"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Билеты</span>
                      </button>

                      <button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1.5 active:scale-95 transition group">
                        <div className="w-14 h-14 bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 rounded-2xl flex items-center justify-center text-yellow-400 text-xl shadow-lg group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Ачивки</span>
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
                            {/* Контейнер иконки — точные размеры и скругления 1:1 с остальными 7 кнопками */}
                            <div className="relative w-14 h-14 bg-emerald-950/30 backdrop-blur-sm border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 text-xl shadow-lg shadow-emerald-950/40 group-hover:bg-emerald-900/40 group-hover:border-emerald-400/60 group-hover:text-emerald-300 transition-all hub-tile-icon">
                              <i className="fa-solid fa-sack-dollar"></i>

                              {/* Аккуратный микро-бейдж строго на углу иконки */}
                              {totalAvailable > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-emerald-400 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center shadow border-2 border-slate-950 pointer-events-none z-10">
                                  +{totalAvailable}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">
                              Доп. доход
                            </span>
                          </button>
                        );
                      })()}
                    </div>`;

const newDockBlock = `                    {/* СЕТКА ИКОНОК ПРИЛОЖЕНИЙ ТЕЛЕФОНА (8 ОСНОВНЫХ ПРИЛОЖЕНИЙ) */}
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

safeReplace(oldDockBlock, newDockBlock, '4. Adaptive bottom dock & badges on icon divs');

// ==========================================
// 5. POPUTKA DYNAMIC TIME & HIGHWAY
// ==========================================
// 5.1 Define getTravelHighwayName
safeReplace(
  `    function getDistance(c1, c2) {`,
  `    function getTravelHighwayName(origin, target) {
      const o = (origin || '').toLowerCase();
      const t = (target || '').toLowerCase();
      const pair = [o, t].sort().join('-');

      if (pair.includes('москва') && pair.includes('подольск')) return 'Трасса М-2 «Крым» (37 км)';
      if (pair.includes('москва') && pair.includes('санкт-петербург')) return 'Скоростная трасса М-11 «Нева»';
      if (pair.includes('москва') && (pair.includes('воронеж') || pair.includes('ростов') || pair.includes('краснодар'))) return 'Трасса М-4 «Дон»';
      if (pair.includes('москва') && (pair.includes('казань') || pair.includes('нижний новгород'))) return 'Трасса М-12 «Восток» / М-7';
      if (pair.includes('москва') && (pair.includes('самара') || pair.includes('уфа') || pair.includes('челябинск'))) return 'Трасса М-5 «Урал»';
      if (pair.includes('новосибирск') && (pair.includes('красноярск') || pair.includes('иркутск') || pair.includes('кемерово'))) return 'Трасса Р-255 «Сибирь»';
      if (pair.includes('новосибирск') && pair.includes('омск')) return 'Трасса Р-254 «Иртыш»';
      if (pair.includes('новосибирск') && pair.includes('барнаул')) return 'Чуйский тракт Р-256';
      if (pair.includes('екатеринбург') && (pair.includes('тюмень') || pair.includes('пермь'))) return 'Трасса Р-351 / Р-242';
      if (pair.includes('хабаровск') && pair.includes('владивосток')) return 'Трасса А-370 «Уссури»';
      if (pair.includes('казань') && (pair.includes('самара') || pair.includes('ульяновск'))) return 'Трасса Р-239 «Волга»';

      return \`Федеральная трасса «\${origin || 'Москва'} — \${target || 'Пункт назначения'}»\`;
    }

    function getDistance(c1, c2) {`,
  '5.1 getTravelHighwayName function declaration'
);

// 5.2 Dynamic travel time calculation for poputka
safeReplace(
  `        } else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          waitSec = 60;
          gameMinutes = 840;
        }`,
  `        } else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          waitSec = 60;
          const travelDist = getDistance(player.currentCity || 'Москва', cityObj.name);
          gameMinutes = travelDist <= 50 ? 45 : (travelDist <= 90 ? 90 : Math.round((travelDist / 75) * 60));
        }`,
  '5.2 Dynamic travel time calculation for poputka'
);

// 5.3 Dynamic highway name in travel UI
safeReplace(
  `<div className="text-xs font-bold text-white">Трасса Р-255 «Сибирь»</div>`,
  `<div className="text-xs font-bold text-white">{getTravelHighwayName(travelState.originCity, travelState.targetCity)}</div>`,
  '5.3 Dynamic highway name in travelState'
);

// 5.4 Dynamic duration text in warning banner
safeReplace(
  `⚠️ Высокий риск (38%): пока вы трясетесь 14 часов на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы застраховать лот.`,
  `⚠️ Высокий риск (38%): пока вы в пути ({travelState.pendingTimeMinutes <= 60 ? \`\${travelState.pendingTimeMinutes} мин.\` : \`\${(travelState.pendingTimeMinutes / 60).toFixed(1)} ч.\`}) на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы застраховать лот.`,
  '5.4 Dynamic trip duration in poputka warning banner'
);

// ==========================================
// 6. HTML2CANVAS & VIRAL DEAL EXPORT
// ==========================================
// 6.1 Insert html2canvas into head
safeReplace(
  `  <script src="vendor/tailwind.js"></script>`,
  `  <script src="vendor/tailwind.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>`,
  '6.1 html2canvas script tag in head'
);

// 6.2 Set id="shareDealCard" on deal card container
safeReplace(
  `                  {/* 9:16 Карточка «Улов перекупа» */}
                  <div className="w-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-2xl shadow-amber-500/20 relative overflow-hidden text-center min-h-[390px]">`,
  `                  {/* 9:16 Карточка «Улов перекупа» */}
                  <div id="shareDealCard" className="w-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-2xl shadow-amber-500/20 relative overflow-hidden text-center min-h-[390px]">`,
  '6.2 id="shareDealCard" on deal card'
);

// 6.3 Update share buttons with handleExportDealCard
const oldShareButtons = `                    {/* Скопировать текст и Системный шеринг */}
                    <div className="flex gap-1.5 pt-1">
                      <button
                        onClick={() => {
                          const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Куплен: \${dealShareModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealShareModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                          if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(shareText).catch(() => { });
                          }
                          showPush('Скопировано!', 'Текст сделки скопирован в буфер обмена.');
                        }}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                      >
                        <i className="fa-solid fa-copy text-amber-400"></i>
                        <span>Скопировать текст</span>
                      </button>
                      {typeof navigator !== 'undefined' && navigator.share && (
                        <button
                          onClick={() => {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            navigator.share({ title: 'Улов перекупа', text: shareText, url: window.location.href }).catch(() => { });
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 active:scale-95 transition"
                          title="Системное меню «Поделиться»"
                        >
                          <i className="fa-solid fa-arrow-up-from-bracket"></i>
                        </button>
                      )}
                    </div>`;

const newShareButtons = `                    {/* Экспорт графической карточки сделки и Системный шеринг */}
                    <div className="flex flex-col gap-1.5 pt-1 w-full">
                      <button
                        onClick={async () => {
                          const cardElem = document.getElementById('shareDealCard');
                          if (!cardElem) return;
                          try {
                            showPush('Генерация PNG...', 'Формируем карточку сделки...');
                            if (typeof html2canvas === 'undefined') {
                              throw new Error('html2canvas не загружен');
                            }
                            const canvas = await html2canvas(cardElem, {
                              scale: 2,
                              backgroundColor: '#090f1d',
                              useCORS: true,
                              logging: false
                            });
                            canvas.toBlob(async (blob) => {
                              if (!blob) return;
                              const file = new File([blob], 'baryga_deal.png', { type: 'image/png' });

                              // Скачивание на устройство
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = 'baryga_deal.png';
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              setTimeout(() => URL.revokeObjectURL(url), 1000);

                              // Системный шеринг с файлом или фоллбек
                              if (navigator.canShare && navigator.canShare({ files: [file] })) {
                                try {
                                  await navigator.share({
                                    files: [file],
                                    title: 'Сделка в Автоимперии',
                                    text: 'Зацени мой навар!'
                                  });
                                } catch (_) { }
                              } else if (navigator.share) {
                                try {
                                  await navigator.share({
                                    title: 'Сделка в Автоимперии',
                                    text: \`💰 Зацени мой навар в «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`,
                                    url: window.location.href
                                  });
                                } catch (_) { }
                              }
                              showPush('Карточка сохранена!', 'Изображение сделки скачано на устройство.');
                            }, 'image/png');
                          } catch (err) {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Куплен: \${dealShareModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealShareModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            if (navigator.clipboard && navigator.clipboard.writeText) {
                              navigator.clipboard.writeText(shareText).catch(() => { });
                            }
                            showPush('Текст скопирован', 'Не удалось отрендерить PNG, текст скопирован в буфер.');
                          }
                        }}
                        className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition"
                      >
                        <i className="fa-solid fa-camera text-slate-950"></i>
                        <span>Сохранить карточку (PNG) & Поделиться</span>
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Куплен: \${dealShareModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealShareModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            if (navigator.clipboard && navigator.clipboard.writeText) {
                              navigator.clipboard.writeText(shareText).catch(() => { });
                            }
                            showPush('Скопировано!', 'Текст сделки скопирован в буфер обмена.');
                          }}
                          className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                        >
                          <i className="fa-solid fa-copy text-amber-400"></i>
                          <span>Скопировать текст</span>
                        </button>
                        {typeof navigator !== 'undefined' && navigator.share && (
                          <button
                            onClick={() => {
                              const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                              navigator.share({ title: 'Улов перекупа', text: shareText, url: window.location.href }).catch(() => { });
                            }}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 active:scale-95 transition"
                            title="Системное меню «Поделиться текстом»"
                          >
                            <i className="fa-solid fa-arrow-up-from-bracket"></i>
                          </button>
                        )}
                      </div>
                    </div>`;

safeReplace(oldShareButtons, newShareButtons, '6.3 handleExportDealCard PNG export & sharing');

// ==========================================
// 7. Z-INDEX MODALS LAYERING
// ==========================================
// 7.1 ExtraIncomeModal -> z-[85]
safeReplace(
  `            {/* МОДАЛЬНЫЙ ЭКРАН / ЦЕНТРАЛИЗОВАННЫЙ ХАБ «ДОП. ДОХОД» */}
            {showExtraIncomeModal && (
              <div className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">`,
  `            {/* МОДАЛЬНЫЙ ЭКРАН / ЦЕНТРАЛИЗОВАННЫЙ ХАБ «ДОП. ДОХОД» */}
            {showExtraIncomeModal && (
              <div className="fixed inset-0 z-[85] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">`,
  '7.1 ExtraIncomeModal z-[85]'
);

// 7.2 Freelance inspection modal -> z-[105]
safeReplace(
  [
    `                {activeFreelanceOrder && (
                  <div className="fixed inset-0 z-[130] bg-slate-950/95 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">`,
    `            {activeFreelanceOrder && (
              <div className="fixed inset-0 z-[130] bg-slate-950/95 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">`
  ],
  `                {activeFreelanceOrder && (
                  <div className="fixed inset-0 z-[105] bg-slate-950/95 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">`,
  '7.2 Freelance inspection modal z-[105]'
);

// 7.3 Travel prompt modal -> z-[105]
safeReplace(
  `            {/* МОДАЛЬНОЕ ОКНО: ПРЕДЛОЖЕНИЕ ПОЕЗДКИ В ПОРТОВЫЙ ГОРОД */}
            {containerAuction.travelPromptModal && (
              <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">`,
  `            {/* МОДАЛЬНОЕ ОКНО: ПРЕДЛОЖЕНИЕ ПОЕЗДКИ В ПОРТОВЫЙ ГОРОД */}
            {containerAuction.travelPromptModal && (
              <div className="fixed inset-0 z-[105] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">`,
  '7.3 Container travel prompt modal z-[105]'
);

// 7.4 Container auction main modal -> z-[105]
safeReplace(
  `            {/* ГЛАВНОЕ МОДАЛЬНОЕ ОКНО: МОРСКОЙ ТАМОЖЕННЫЙ АУКЦИОН («БИТВА ЗА КОНТЕЙНЕРЫ») */}
            {containerAuction.isOpen && (
              <div className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">`,
  `            {/* ГЛАВНОЕ МОДАЛЬНОЕ ОКНО: МОРСКОЙ ТАМОЖЕННЫЙ АУКЦИОН («БИТВА ЗА КОНТЕЙНЕРЫ») */}
            {containerAuction.isOpen && (
              <div className="fixed inset-0 z-[105] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">`,
  '7.4 Container auction modal z-[105]'
);

// 7.5 Barn auction modal -> z-[105]
safeReplace(
  `            {/* МОДАЛЬНОЕ ОКНО: СОБЫТИЕ «КОТ В МЕШКЕ: АУКЦИОН БРОШЕННЫХ ГАРАЖЕЙ» */}
            {garageAuctionModal && garageAuctionBox && (
              <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">`,
  `            {/* МОДАЛЬНОЕ ОКНО: СОБЫТИЕ «КОТ В МЕШКЕ: АУКЦИОН БРОШЕННЫХ ГАРАЖЕЙ» */}
            {garageAuctionModal && garageAuctionBox && (
              <div className="fixed inset-0 z-[105] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">`,
  '7.5 Garage auction modal z-[105]'
);

// 7.6 Container inspection modal -> z-[105]
safeReplace(
  `            {/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}
            {containerAuction.isOpen && containerAuction.activeModalContainerIndex !== null && (() => {
              const cont = containerAuction.containers[containerAuction.activeModalContainerIndex];
              if (!cont) return null;
              const delta = cont.car.marketValue - containerAuction.ticketPrice;
              const isProfit = delta >= 0;
              const sign = isProfit ? '+' : '';
              const isPlayerCar = Boolean(cont?.assignedTo?.isPlayer);

              return (
                <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto">`,
  `            {/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}
            {containerAuction.isOpen && containerAuction.activeModalContainerIndex !== null && (() => {
              const cont = containerAuction.containers[containerAuction.activeModalContainerIndex];
              if (!cont) return null;
              const delta = cont.car.marketValue - containerAuction.ticketPrice;
              const isProfit = delta >= 0;
              const sign = isProfit ? '+' : '';
              const isPlayerCar = Boolean(cont?.assignedTo?.isPlayer);

              return (
                <div className="fixed inset-0 z-[105] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto">`,
  '7.6 Container inspect submodal z-[105]'
);

// Ensure no BOM is written
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log(`\n🎉 Все ${modifiedCount} правок успешно применены к index.html!`);
