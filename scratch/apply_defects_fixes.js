const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

const norm = s => s.replace(/\r\n/g, '\n');
const isCrlf = content.includes('\r\n');

console.log('Original length:', content.length, 'isCRLF:', isCrlf);
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
  console.log('Stripped BOM');
}

// =========================================================================
// 1. ДАШБОРД И НАВИГАЦИЯ ГЛАВНОГО ЭКРАНА
// =========================================================================
console.log('--- 1. Дашборд и навигация главного экрана ---');

// 1.1 Дашборд: удалить плашку «Доп. доход» возле смены дня, сделать смену дня w-full
const oldDashboard = `<div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* 1. БЛОК ДНЯ И ПЕРЕХОДА НА СЛЕДУЮЩИЙ ДЕНЬ */}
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

                      {/* 2. ЕДИНАЯ ИЗУМРУДНАЯ КНОПКА-КАРТОЧКА «ДОП. ДОХОД» */}
                      <div 
                        onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                        className="flex-1 p-3 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/40 hover:border-emerald-400 cursor-pointer flex items-center justify-between transition active:scale-98 shadow-lg group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                            <i className="fa-solid fa-sack-dollar text-sm"></i>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-white tracking-wide">Доп. доход</span>
                              {(freelanceCount > 0 || hasPortReady) && (
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">Фриланс • Гаражи • Порт</p>
                          </div>
                        </div>
                        <i className="fa-solid fa-chevron-right text-xs text-slate-500 group-hover:text-emerald-400 transition pr-1"></i>
                      </div>
                    </div>`;

const newDashboard = `{/* КАРТОЧКА СМЕНЫ ДНЯ НА ВСЮ ШИРИНУ */}
                    <div className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 text-sm shrink-0">
                          <i className="fa-solid fa-moon"></i>
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span className="whitespace-nowrap">День {player.day}</span>
                            <span className="text-[10px] text-amber-400 font-normal">({player.season})</span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">Обновит авторынок и события</div>
                        </div>
                      </div>
                      <button
                        onClick={nextDay}
                        className="py-2 px-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-900/30 active:scale-95 transition shrink-0"
                      >
                        <span className="whitespace-nowrap">След. день</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>`;

if (norm(content).includes(norm(oldDashboard))) {
  content = norm(content).replace(norm(oldDashboard), norm(newDashboard));
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Дашборд смены дня растянут на всю ширину (w-full), плашка «Доп. доход» удалена');
} else {
  console.error('Не найден oldDashboard!');
}

// 1.2 Нижний навигационный бар: сетка 4x2 с фиолетовой кнопкой «Прокачка»
const oldBottomDock = `<div className="grid grid-cols-7 gap-1 sm:gap-2.5 py-1.5 w-full">
                      {/* 1. АвтоРынок */}
                      <button onClick={() => navigateToApp('market')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 text-lg sm:text-xl shadow-lg group-hover:bg-amber-500/30 group-hover:border-amber-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-car-side"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">АвтоРынок</span>
                      </button>

                      {/* 2. Гараж */}
                      <button onClick={() => navigateToApp('garage')} className="flex flex-col items-center gap-1 active:scale-95 transition relative group select-none">
                        {garage.length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg ring-2 ring-slate-900 z-10">
                            {garage.length}
                          </span>
                        )}
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-sky-500/20 backdrop-blur-sm border border-sky-500/40 rounded-2xl flex items-center justify-center text-sky-400 text-lg sm:text-xl shadow-lg group-hover:bg-sky-500/30 group-hover:border-sky-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-warehouse"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Гараж</span>
                      </button>

                      {/* 3. П-Банк */}
                      <button onClick={() => navigateToApp('bank')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-lg group-hover:bg-emerald-500/30 group-hover:border-emerald-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-landmark"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">П-Банк</span>
                      </button>

                      {/* 4. AvtoBlog */}
                      <button onClick={() => navigateToApp('blog')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-500/20 backdrop-blur-sm border border-pink-500/40 rounded-2xl flex items-center justify-center text-pink-400 text-lg sm:text-xl shadow-lg group-hover:bg-pink-500/30 group-hover:border-pink-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-camera-retro"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">AvtoBlog</span>
                      </button>

                      {/* 5. Билеты */}
                      <button onClick={() => navigateToApp('transport')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 text-lg sm:text-xl shadow-lg group-hover:bg-indigo-500/30 group-hover:border-indigo-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-plane"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Билеты</span>
                      </button>

                      {/* 6. Ачивки */}
                      <button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 rounded-2xl flex items-center justify-center text-yellow-400 text-lg sm:text-xl shadow-lg group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Ачивки</span>
                      </button>

                      {/* 7. Доп. доход */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                        className="flex flex-col items-center gap-1 active:scale-95 transition group select-none"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 bg-emerald-950/40 backdrop-blur-sm border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-lg shadow-emerald-950/40 group-hover:bg-emerald-900/40 group-hover:border-emerald-400/60 group-hover:text-emerald-300 transition-all hub-tile-icon">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {(freelanceCount > 0 || hasPortReady) && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-emerald-400 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center shadow border-2 border-slate-950 pointer-events-none z-10">
                              +{freelanceCount + (hasPortReady ? 1 : 0)}
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">
                          Доп. доход
                        </span>
                      </button>
                    </div>`;

const newBottomDock = `<div className="grid grid-cols-4 gap-2 py-1.5 w-full">
                      {/* РЯД 1 */}
                      {/* 1. АвтоРынок */}
                      <button onClick={() => navigateToApp('market')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 text-lg sm:text-xl shadow-lg group-hover:bg-amber-500/30 group-hover:border-amber-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-car"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">АвтоРынок</span>
                      </button>

                      {/* 2. Гараж */}
                      <button onClick={() => navigateToApp('garage')} className="flex flex-col items-center gap-1 active:scale-95 transition relative group select-none">
                        {garage.length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg ring-2 ring-slate-900 z-10">
                            {garage.length}
                          </span>
                        )}
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-sky-500/20 backdrop-blur-sm border border-sky-500/40 rounded-2xl flex items-center justify-center text-sky-400 text-lg sm:text-xl shadow-lg group-hover:bg-sky-500/30 group-hover:border-sky-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-warehouse"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Гараж</span>
                      </button>

                      {/* 3. Прокачка (фиолетовая плашка, иконка fa-bolt) */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setUpgradeTab('equipment'); navigateToApp('upgrades'); }}
                        className="flex flex-col items-center gap-1 active:scale-95 transition group select-none"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 bg-purple-600/25 backdrop-blur-sm border border-purple-500/50 rounded-2xl flex items-center justify-center text-purple-300 text-lg sm:text-xl shadow-lg shadow-purple-950/40 group-hover:bg-purple-600/40 group-hover:border-purple-400 group-hover:text-purple-200 transition-all hub-tile-icon">
                          <i className="fa-solid fa-bolt"></i>
                          {player.skillPoints > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center shadow border-2 border-slate-950 pointer-events-none z-10 animate-pulse">
                              +{player.skillPoints}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-purple-300 group-hover:text-white transition-colors hub-tile-label truncate">Прокачка</span>
                      </button>

                      {/* 4. П-Банк */}
                      <button onClick={() => navigateToApp('bank')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-lg group-hover:bg-emerald-500/30 group-hover:border-emerald-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-building-columns"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">П-Банк</span>
                      </button>

                      {/* РЯД 2 */}
                      {/* 5. AvtoBlog */}
                      <button onClick={() => navigateToApp('blog')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-500/20 backdrop-blur-sm border border-pink-500/40 rounded-2xl flex items-center justify-center text-pink-400 text-lg sm:text-xl shadow-lg group-hover:bg-pink-500/30 group-hover:border-pink-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-camera"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">AvtoBlog</span>
                      </button>

                      {/* 6. Билеты */}
                      <button onClick={() => navigateToApp('transport')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 text-lg sm:text-xl shadow-lg group-hover:bg-indigo-500/30 group-hover:border-indigo-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-plane-departure"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Билеты</span>
                      </button>

                      {/* 7. Ачивки */}
                      <button onClick={() => navigateToApp('achievements')} className="flex flex-col items-center gap-1 active:scale-95 transition group select-none">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-yellow-500/20 backdrop-blur-sm border border-yellow-500/40 rounded-2xl flex items-center justify-center text-yellow-400 text-lg sm:text-xl shadow-lg group-hover:bg-yellow-500/30 group-hover:border-yellow-500/60 transition-all hub-tile-icon">
                          <i className="fa-solid fa-trophy"></i>
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">Ачивки</span>
                      </button>

                      {/* 8. Доп. доход */}
                      <button
                        type="button"
                        onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                        className="flex flex-col items-center gap-1 active:scale-95 transition group select-none"
                      >
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 bg-emerald-950/40 backdrop-blur-sm border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 text-lg sm:text-xl shadow-lg shadow-emerald-950/40 group-hover:bg-emerald-900/40 group-hover:border-emerald-400/60 group-hover:text-emerald-300 transition-all hub-tile-icon">
                          <i className="fa-solid fa-sack-dollar"></i>
                          {(freelanceCount > 0 || hasPortReady) && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-emerald-400 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center shadow border-2 border-slate-950 pointer-events-none z-10">
                              +{freelanceCount + (hasPortReady ? 1 : 0)}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label truncate">
                          Доп. доход
                        </span>
                      </button>
                    </div>`;

if (norm(content).includes(norm(oldBottomDock))) {
  content = norm(content).replace(norm(oldBottomDock), norm(newBottomDock));
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Нижний бар навигации обновлен на сетку 4x2 с кнопкой «Прокачка»');
} else {
  console.error('Не найден oldBottomDock!');
}

// 1.3 State и переходы для окна «Прокачка» (UpgradeModal / activeApp === 'upgrades')
if (!content.includes('const [upgradeTab, setUpgradeTab]')) {
  const targetState = 'const [activeApp, setActiveApp] = useState(\'home\');';
  const stateAddition = `const [activeApp, setActiveApp] = useState('home');
      const [upgradeTab, setUpgradeTab] = useState('equipment'); // 'equipment' | 'skills'
      const setUpgradeActiveTab = setUpgradeTab;`;
  content = content.replace(targetState, stateAddition);
  console.log('✓ Добавлено состояние upgradeTab');
}

// Обновление setShowSkillsModal и setShowEquipmentModal
const oldSetShowSkills = `      const setShowSkillsModal = (val) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (typeof val === 'function' ? val(activeApp === 'perks') : Boolean(val)) {
          navigateToApp('perks');
        } else {
          navigateToApp('profile');
        }
      };
      const setShowEquipmentModal = (val) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (typeof val === 'function' ? val(activeApp === 'tools') : Boolean(val)) {
          navigateToApp('tools');
        } else {
          navigateToApp('profile');
        }
      };`;

const newSetShowSkills = `      const setShowSkillsModal = (val) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (Boolean(val)) {
          setUpgradeTab('skills');
          navigateToApp('upgrades');
        } else {
          navigateToApp('profile');
        }
      };
      const setShowEquipmentModal = (val) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (Boolean(val)) {
          setUpgradeTab('equipment');
          navigateToApp('upgrades');
        } else {
          navigateToApp('profile');
        }
      };
      const setShowUpgradeModal = (val, tab = 'equipment') => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        if (Boolean(val)) {
          setUpgradeTab(tab);
          navigateToApp('upgrades');
        } else {
          navigateToApp('home');
        }
      };`;

if (norm(content).includes(norm(oldSetShowSkills))) {
  content = norm(content).replace(norm(oldSetShowSkills), norm(newSetShowSkills));
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Обновлены функции setShowSkillsModal, setShowEquipmentModal, setShowUpgradeModal');
}

// 1.4 Внедрение единого экрана «Прокачка» (UpgradeModal)
// Заменим отдельный блок activeApp === 'tools' на объединенный экран с переключателем
const oldToolsAppStart = `            {activeApp === 'tools' && (`;
const oldToolsAppEnd = `            {/* П-БАНК (BANK) */}`;

const startToolsIdx = norm(content).indexOf(norm(oldToolsAppStart));
const endToolsIdx = norm(content).indexOf(norm(oldToolsAppEnd));

if (startToolsIdx !== -1 && endToolsIdx !== -1) {
  const unifiedUpgradesApp = `            {/* ЕДИНЫЙ ЭКРАН / ОКНО: ПРОКАЧКА (ОСНАЩЕНИЕ И НАВЫКИ С ТАБАМИ В ШАПКЕ) */}
            {(activeApp === 'upgrades' || activeApp === 'tools' || activeApp === 'perks') && (
              <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
                {/* ВЕРХНЯЯ СТАТУСНАЯ СТРОКА С ТАБАМИ */}
                <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0 gap-2">
                  <button onClick={navigateBack} className="font-bold text-xs text-slate-400 hover:text-white flex items-center gap-1.5 shrink-0 active:scale-95 transition">
                    <i className="fa-solid fa-arrow-left"></i> Меню
                  </button>

                  <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setUpgradeTab('equipment')}
                      className={\`px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 \${
                        upgradeTab === 'equipment'
                          ? 'text-sky-200 border-b-2 border-sky-400 bg-sky-950/60 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200 border-b-2 border-transparent'
                      }\`}
                    >
                      <i className="fa-solid fa-toolbox text-[10px]"></i>
                      <span>Оснащение и цех</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUpgradeTab('skills')}
                      className={\`px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 relative \${
                        upgradeTab === 'skills'
                          ? 'text-purple-300 border-b-2 border-purple-400 bg-purple-950/60 shadow-sm'
                          : 'text-purple-500/60 hover:text-purple-300 border-b-2 border-transparent'
                      }\`}
                    >
                      <i className="fa-solid fa-bolt text-[10px]"></i>
                      <span>Навыки перекупа</span>
                      {player.skillPoints > 0 && (
                        <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-1 rounded-full animate-pulse">
                          +{player.skillPoints}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="text-xs font-mono font-bold shrink-0">
                    {upgradeTab === 'equipment' ? (
                      <span className="text-emerald-400">{(player.cash || 0).toLocaleString()} ₽</span>
                    ) : (
                      <span className="text-amber-400">Очки: +{player.skillPoints}</span>
                    )}
                  </div>
                </div>

                {/* ВКЛАДКА 1: ОСНАЩЕНИЕ И ЦЕХ */}
                {upgradeTab === 'equipment' && (
                  <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Линейка 1: Толщиномеры */}
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-ruler-combined"></i>
                            <span>Толщиномеры ЛКП</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold">Уровень: {player.equipment.gaugeTier || 0} / 2</span>
                        </div>
                        <div className="space-y-2">
                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.gaugeTier >= 1 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">Цифровой толщиномер ЛКП</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Точный замер до микрона (110–620 мкм)</div>
                            </div>
                            {player.equipment.gaugeTier >= 1 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('gaugeTier', 1, EQUIP_PRICES.gaugeTier[1], 1, 'Цифровой толщиномер ЛКП')} className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                25 000 ₽
                              </button>
                            )}
                          </div>

                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.gaugeTier >= 2 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">УЗ-дефектоскоп «Коршун»</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Выявляет скрытую пену в порогах (Ур. 4)</div>
                            </div>
                            {player.equipment.gaugeTier >= 2 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('gaugeTier', 2, EQUIP_PRICES.gaugeTier[2], 4, 'УЗ-дефектоскоп «Коршун»')} className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                70 000 ₽
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Линейка 2: Автосканеры ЭБУ */}
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-microchip"></i>
                            <span>Автосканеры ЭБУ</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold">Уровень: {player.equipment.obdTier || 0} / 3</span>
                        </div>
                        <div className="space-y-2">
                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.obdTier >= 1 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">ELM 327 (Китай)</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Базовое чтение ошибок двигателя (70% шанс)</div>
                            </div>
                            {player.equipment.obdTier >= 1 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('obdTier', 1, EQUIP_PRICES.obdTier[1], 1, 'ELM 327')} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                18 000 ₽
                              </button>
                            )}
                          </div>

                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.obdTier >= 2 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">Launch / VAS (Дилер)</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">100% определение ошибок мотора и АКПП (Ур. 3)</div>
                            </div>
                            {player.equipment.obdTier >= 2 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('obdTier', 2, EQUIP_PRICES.obdTier[2], 3, 'Launch / VAS')} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                85 000 ₽
                              </button>
                            )}
                          </div>

                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.obdTier >= 3 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">LAUNCH X431 PROS</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Теневая память, скрутка одометра и кодирование опций (Ур. 6)</div>
                            </div>
                            {player.equipment.obdTier >= 3 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('obdTier', 3, EQUIP_PRICES.obdTier[3], 6, 'LAUNCH X431 PROS')} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                250 000 ₽
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Линейка 3: Цех и мастерская */}
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-warehouse"></i>
                            <span>Оборудование цеха</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold">Уровень: {player.equipment.garageTier || 0} / 3</span>
                        </div>
                        <div className="space-y-2">
                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.garageTier >= 1 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">Подъёмник и стапель</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Скидка -25% на ремонт агрегатов (Ур. 2)</div>
                            </div>
                            {player.equipment.garageTier >= 1 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('garageTier', 1, EQUIP_PRICES.garageTier[1], 2, 'Подъёмник и стапель')} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                110 000 ₽
                              </button>
                            )}
                          </div>

                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.garageTier >= 2 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">Инструмент PRO + компрессор</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Скидка -50% на ремонт в сервисе (Ур. 4)</div>
                            </div>
                            {player.equipment.garageTier >= 2 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('garageTier', 2, EQUIP_PRICES.garageTier[2], 4, 'Инструмент PRO')} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                180 000 ₽
                              </button>
                            )}
                          </div>

                          <div className={\`p-3 rounded-2xl border flex justify-between items-center \${player.equipment.garageTier >= 3 ? 'bg-slate-950 border-emerald-500/40 text-emerald-300' : 'bg-slate-950/60 border-slate-800'}\`}>
                            <div>
                              <div className="text-xs font-bold text-white">Моторный кран + сварка</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Капитальный ремонт мотора любой сложности (Ур. 6)</div>
                            </div>
                            {player.equipment.garageTier >= 3 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('garageTier', 3, EQUIP_PRICES.garageTier[3], 6, 'Моторный кран + сварка')} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
                                400 000 ₽
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ВКЛАДКА 2: НАВЫКИ ПЕРЕКУПА */}
                {upgradeTab === 'skills' && (
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {/* Плашка очков навыков */}
                    <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/40 p-3.5 rounded-2xl flex justify-between items-center shadow-lg">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-sm">
                          <i className="fa-solid fa-bolt"></i>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">Очки прокачки перекупа</div>
                          <div className="text-[10px] text-slate-400">Начисляются за каждый новый уровень авторитета</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/40 px-3 py-1 rounded-xl">
                        <span className="text-xs font-mono font-black text-amber-300">+{player.skillPoints}</span>
                        <span className="text-[10px] font-bold text-amber-400">очков</span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {SKILLS_DB.map(s => {
                        const cur = player.perks[s.key] || 0;
                        const maxRank = (s.key === 'bargain' || s.key === 'psychologist' || s.key === 'mechanic') ? 3 : 5;
                        return (
                          <div key={s.key} className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-md hover:border-purple-500/30 transition-all">
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-purple-400 flex items-center gap-2">
                                <span>{s.title}</span>
                                <span className="text-purple-300 font-mono font-normal text-[11px]">({cur} / {maxRank})</span>
                              </div>
                              <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{s.desc}</div>
                            </div>
                            <button
                              disabled={cur >= maxRank || player.skillPoints <= 0}
                              onClick={() => upgradePerk(s.key)}
                              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs shrink-0 active:scale-95 transition shadow-sm"
                            >
                              + Прокачать
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

`;

  const normContent = norm(content);
  const partBefore = normContent.slice(0, startToolsIdx);
  const partAfter = normContent.slice(endToolsIdx);
  content = partBefore + norm(unifiedUpgradesApp) + partAfter;
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Единый экран «Прокачка» (UpgradeModal) успешно встроен');
} else {
  console.error('Не найден блок toolsApp');
}

// Уберем старый дублирующий activeApp === 'perks' блок если остался
const oldPerksApp = `            {activeApp === 'perks' && (
              <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
                <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
                  <button onClick={navigateBack} className="font-bold text-xs text-slate-400 hover:text-white flex items-center gap-1.5">
                    <i className="fa-solid fa-arrow-left"></i> Меню
                  </button>
                  <span className="font-bold text-xs text-purple-400 uppercase tracking-wider">Навыки Перекупа</span>
                  <span className="text-xs text-amber-400 font-mono font-bold">Очки: +{player.skillPoints}</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
                  {SKILLS_DB.map(s => {
                    const cur = player.perks[s.key] || 0;
                    const maxRank = (s.key === 'bargain' || s.key === 'psychologist' || s.key === 'mechanic') ? 3 : 5;
                    return (
                      <div key={s.key} className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-md">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-purple-400">
                            {s.title} <span className="text-purple-300 font-mono font-normal">({cur} / {maxRank})</span>
                          </div>
                          <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{s.desc}</div>
                        </div>
                        <button
                          disabled={cur >= maxRank || player.skillPoints <= 0}
                          onClick={() => upgradePerk(s.key)}
                          className="px-3 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white font-bold rounded-xl text-xs shrink-0 active:scale-95 transition"
                        >
                          + Качать
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}`;

if (norm(content).includes(norm(oldPerksApp))) {
  content = norm(content).replace(norm(oldPerksApp), '');
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Старый отдельный блок activeApp === perks удален (заменен единым экраном прокачки)');
}

// =========================================================================
// 2. КАРТОЧКА АВТО НА РЫНКЕ — УСТРАНЕНИЕ НАЕЗДА КНОПКИ «ОСМОТР»
// =========================================================================
console.log('--- 2. Карточка авто на рынке (market-car-card) ---');

const oldMarketCardBottom = `<div className="flex justify-between items-center pt-2 border-t border-slate-800/80">
                                <div className="min-w-0">
                                  <div className="text-base font-black text-amber-400 font-mono">{askingPrice.toLocaleString()} ₽</div>
                                  <div className="text-[9px] text-slate-500">Гос. оценка: {car.govPrice.toLocaleString()} ₽</div>
                                </div>

                                <div className="flex gap-2 shrink-0">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveCarId(car.id);
                                      if (isLocalCity) {
                                        setMarketCars(prev => prev.map(c => c.id === car.id ? { ...c, isInspected: true, inspectedAtHood: true } : c));
                                      }
                                      navigateToApp('inspect');
                                    }}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold active:scale-95 transition market-btn-inspect"
                                  >
                                    <i className="fa-solid fa-magnifying-glass"></i> Осмотр
                                  </button>

                                  {isLocalCity ? (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveCarId(car.id);
                                        navigateToApp('chat');
                                      }}
                                      className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs active:scale-95 transition shadow-md"
                                    >
                                      <i className="fa-solid fa-comments"></i> Торг
                                    </button>
                                  ) : (
                                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                      {!car.isDepositPaid ? (
                                        <button
                                          onClick={() => payCarDeposit(car.id)}
                                          title="Внести задаток 5 000 ₽ через П-Банк (защита от перекупа)"
                                          className="px-2.5 py-2 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 hover:text-white text-emerald-400 rounded-xl text-xs font-bold active:scale-95 transition flex items-center gap-1"
                                        >
                                          <i className="fa-solid fa-shield-halved"></i>
                                          <span className="text-[10px]">Задаток</span>
                                        </button>
                                      ) : (
                                        <span className="px-2 py-1 bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 rounded-lg text-[10px] font-bold flex items-center gap-1">
                                          <i className="fa-solid fa-shield-halved text-emerald-400"></i> Бронь
                                        </span>
                                      )}
                                      <button
                                        onClick={() => {
                                          setTargetedCarId(car.id);
                                          navigateToApp('transport');
                                          showPush('Другой город', \`Авто в г. \${carCity}. Выберите билет.\`);
                                        }}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition"
                                      >
                                        <i className="fa-solid fa-ticket"></i> В г. {carCity}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>`;

const newMarketCardBottom = `{/* Блок цены и кнопок действий */}
                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 mt-2">
                                {/* Левая колонка: Цены (не сжимается и не перекрывается) */}
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm sm:text-base font-mono font-black text-amber-400 tracking-tight truncate">
                                    {(askingPrice || car.askingPrice || 0).toLocaleString()} ₽
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    Гос. оценка: {(car.govPrice || car.marketValue || 0).toLocaleString()} ₽
                                  </div>
                                </div>

                                {/* Правая колонка: Кнопки строго фиксированного размера */}
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveCarId(car.id);
                                      if (isLocalCity) {
                                        setMarketCars(prev => prev.map(c => c.id === car.id ? { ...c, isInspected: true, inspectedAtHood: true } : c));
                                      }
                                      navigateToApp('inspect');
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 text-xs font-bold text-slate-200 transition flex items-center gap-1 shadow-sm market-btn-inspect"
                                  >
                                    <i className="fa-solid fa-magnifying-glass text-[11px] text-amber-400"></i>
                                    <span>Осмотр</span>
                                  </button>

                                  {isLocalCity ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveCarId(car.id);
                                        navigateToApp('chat');
                                      }}
                                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 active:scale-95 text-slate-950 font-black text-xs transition flex items-center gap-1 shadow-md shadow-amber-500/20"
                                    >
                                      <i className="fa-solid fa-comments text-[11px]"></i>
                                      <span>Торг</span>
                                    </button>
                                  ) : (
                                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                      {!car.isDepositPaid ? (
                                        <button
                                          type="button"
                                          onClick={() => payCarDeposit(car.id)}
                                          title="Внести задаток 5 000 ₽ через П-Банк (защита от перекупа)"
                                          className="px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 hover:text-white text-emerald-400 rounded-xl text-xs font-bold active:scale-95 transition flex items-center gap-1"
                                        >
                                          <i className="fa-solid fa-shield-halved text-[11px]"></i>
                                          <span className="text-[10px]">Задаток</span>
                                        </button>
                                      ) : (
                                        <span className="px-2 py-1 bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 rounded-lg text-[10px] font-bold flex items-center gap-1">
                                          <i className="fa-solid fa-shield-halved text-emerald-400 text-[11px]"></i> Бронь
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setTargetedCarId(car.id);
                                          navigateToApp('transport');
                                          showPush('Другой город', \`Авто в г. \${carCity}. Выберите билет.\`);
                                        }}
                                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition flex items-center gap-1"
                                      >
                                        <i className="fa-solid fa-plane-departure text-[11px]"></i>
                                        <span>В г. {carCity}</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>`;

if (norm(content).includes(norm(oldMarketCardBottom))) {
  content = norm(content).replace(norm(oldMarketCardBottom), norm(newMarketCardBottom));
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Блок цен и кнопок в market-car-card обновлен: наезд кнопок устранен');
} else {
  console.error('Не найден oldMarketCardBottom!');
}

// =========================================================================
// 3. ВЫРАВНИВАНИЕ ВКЛАДОК В ОКНЕ «ДОП. ДОХОД» (ExtraIncomeModal)
// =========================================================================
console.log('--- 3. Выравнивание вкладок в ExtraIncomeModal ---');

const oldExtraNav = `<nav className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full overflow-hidden">
                      
                      {/* Вкладка: Заявки (Фриланс) */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('freelance')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'freelance'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs shrink-0"></i>
                        <span className="truncate">Заявки</span>
                        {freelanceCount > 0 && (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 \${
                            extraTab === 'freelance' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }\`}>
                            +{freelanceCount}
                          </span>
                        )}
                      </button>

                      {/* Вкладка: Гаражи */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('barn')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'barn'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs shrink-0"></i>
                        <span className="truncate">Гаражи</span>
                        {barnRemaining !== undefined && (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 \${
                            extraTab === 'barn' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }\`}>
                            {barnRemaining} ост.
                          </span>
                        )}
                      </button>

                      {/* Вкладка: Контейнеры */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('containers')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'containers'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-ship text-xs shrink-0"></i>
                        <span className="truncate">Контейнеры</span>
                        {(player.level || 1) < 12 ? (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 \${
                            extraTab === 'containers' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }\`}>
                            12 ур.
                          </span>
                        ) : hasPortReady ? (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 animate-pulse \${
                            extraTab === 'containers' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500 text-slate-950'
                          }\`}>
                            РЕЙС
                          </span>
                        ) : null}
                      </button>

                    </nav>`;

const newExtraNav = `<nav className="grid grid-cols-3 gap-2 w-full shrink-0">
                      {/* Вкладка 1: Заявки */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('freelance')}
                        className={\`h-11 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${
                          extraTab === 'freelance'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/20'
                            : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-transparent font-bold'
                        }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs shrink-0"></i>
                        <span className="truncate">Заявки</span>
                        {freelanceCount > 0 && (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 inline-flex items-center justify-center \${
                            extraTab === 'freelance' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }\`}>
                            +{freelanceCount}
                          </span>
                        )}
                      </button>

                      {/* Вкладка 2: Гаражи */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('barn')}
                        className={\`h-11 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${
                          extraTab === 'barn'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/20'
                            : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-transparent font-bold'
                        }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs shrink-0"></i>
                        <span className="truncate">Гаражи</span>
                        {barnRemaining !== undefined && (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 inline-flex items-center justify-center \${
                            extraTab === 'barn' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }\`}>
                            {barnRemaining} ост.
                          </span>
                        )}
                      </button>

                      {/* Вкладка 3: Контейнеры */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('containers')}
                        className={\`h-11 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${
                          extraTab === 'containers'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/20'
                            : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-transparent font-bold'
                        }\`}
                      >
                        <i className="fa-solid fa-ship text-xs shrink-0"></i>
                        <span className="truncate">Контейнеры</span>
                        {(player.level || 1) < 12 ? (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 inline-flex items-center justify-center \${
                            extraTab === 'containers' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }\`}>
                            12 ур.
                          </span>
                        ) : hasPortReady ? (
                          <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 animate-pulse inline-flex items-center justify-center \${
                            extraTab === 'containers' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500 text-slate-950'
                          }\`}>
                            РЕЙС
                          </span>
                        ) : null}
                      </button>
                    </nav>`;

if (norm(content).includes(norm(oldExtraNav))) {
  content = norm(content).replace(norm(oldExtraNav), norm(newExtraNav));
  if (isCrlf) content = content.replace(/\n/g, '\r\n');
  console.log('✓ Навигация вкладок ExtraIncomeModal заменена на эталонную структуру h-11 border-2 box-border');
} else {
  console.error('Не найден oldExtraNav!');
}

// 3.2 Исправление дублированного заголовка «Торги Гаражные торги «Кот в мешке»»
const oldDuplicateTitle = '<h2 className="text-sm font-black text-white">Торги Гаражные торги «Кот в мешке»</h2>';
const newCleanTitle = '<h2 className="text-sm font-black text-white">Гаражные торги «Кот в мешке»</h2>';

if (content.includes(oldDuplicateTitle)) {
  content = content.replace(oldDuplicateTitle, newCleanTitle);
  console.log('✓ Дублированный заголовок «Торги Гаражные торги» исправлен на «Гаражные торги «Кот в мешке»»');
} else {
  console.log('Дублированный заголовок не найден или уже исправлен');
}

// Запись файла без BOM
fs.writeFileSync(filePath, content, { encoding: 'utf8' });
console.log('✓ Файл index.html успешно обновлен. Новая длина:', content.length);
