const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// Ensure we know line ending
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

console.log('Original content length:', content.length);
console.log('Line ending:', isCRLF ? 'CRLF' : 'LF');

// 1. Add states: showExtraIncomeModal, incomeTab
const stateTarget = `const [upgradeActiveTab, setUpgradeActiveTab] = useState('equipment'); // 'equipment' | 'skills'`;
if (!content.includes(stateTarget)) {
  throw new Error('Could not find stateTarget');
}
const stateReplacement = `const [upgradeActiveTab, setUpgradeActiveTab] = useState('equipment'); // 'equipment' | 'skills'
      const [showExtraIncomeModal, setShowExtraIncomeModal] = useState(false);
      const [incomeTab, setIncomeTab] = useState('freelance'); // 'freelance' | 'barn' | 'containers'`;

content = content.replace(stateTarget, stateReplacement);
console.log('✓ 1. State variables added');

// 2. Add route handling in navigateToApp
const navTarget = `const navigateToApp = (app) => {
        setGarageModalCarId(null); // Clear garage modal on nav
        sfx.playTap();`;
const navTargetNormalized = navTarget.replace(/\r?\n/g, eol);

if (!content.includes(navTargetNormalized)) {
  throw new Error('Could not find navTarget');
}
const navReplacement = `const navigateToApp = (app) => {
        setGarageModalCarId(null); // Clear garage modal on nav
        sfx.playTap();
        if (app === 'freelance_orders') {
          setIncomeTab('freelance');
          setShowExtraIncomeModal(true);
          return;
        }`.replace(/\r?\n/g, eol);

content = content.replace(navTargetNormalized, navReplacement);
console.log('✓ 2. navigateToApp updated for freelance_orders');

// 3. Update Quick Actions Grid on Dashboard
// Find from <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5"> down to end of Widget 3
const qaStartMarker = '<div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">';
const qaStartIndex = content.indexOf(qaStartMarker);
if (qaStartIndex === -1) {
  throw new Error('Could not find qaStartMarker');
}

// Find the end of Widget 3 (hub-freelance-card closing div)
const qaEndMarker = 'hub-freelance-card';
const qaEndCardIndex = content.indexOf(qaEndMarker, qaStartIndex);
if (qaEndCardIndex === -1) {
  throw new Error('Could not find qaEndCardIndex');
}
// Find the closing </div> of Widget 3 and the closing </div> of the grid
const qaGridEndIndex = content.indexOf('</div>' + eol + '                    </div>', qaEndCardIndex);
if (qaGridEndIndex === -1) {
  throw new Error('Could not find qaGridEndIndex');
}
const qaFullOldBlock = content.slice(qaStartIndex, qaGridEndIndex + ('</div>' + eol + '                    </div>').length);

const qaNewBlock = `<div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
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

                      {/* 2. КАРТОЧКА-ХАБ «ДОП. ДОХОД» */}
                      {(() => {
                        const availableFreelanceOrders = freelanceOrders.filter(o => o.status === 'pending');
                        const todayBarnCount = garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0;
                        const canOpenBarnToday = (player.level || 1) >= 5 && todayBarnCount < 2;
                        const isContainerCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
                        const isContainerShipArrived = (player.level || 1) >= 12 && containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !isContainerCooldownActive;
                        const totalAvailable = (availableFreelanceOrders.length) + (canOpenBarnToday ? 1 : 0) + (isContainerShipArrived ? 1 : 0);

                        return (
                          <div
                            onClick={() => {
                              sfx.playTap();
                              setShowExtraIncomeModal(true);
                            }}
                            className="bg-gradient-to-r from-amber-950/40 via-slate-900/90 to-emerald-950/40 backdrop-blur-md p-3 rounded-2xl border border-amber-500/40 hover:border-amber-400 shadow-lg flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.98] transition group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-base shadow-sm group-hover:scale-105 transition-transform shrink-0">
                                <i className="fa-solid fa-wallet text-amber-400"></i>
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                  <span className="truncate">Доп. доход</span>
                                  {totalAvailable > 0 && (
                                    <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0 animate-pulse">
                                      +{totalAvailable}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  Заявки клиентов, гаражи ГСК и контейнеры
                                </div>
                              </div>
                            </div>
                            <div className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xs group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors shrink-0">
                              <i className="fa-solid fa-arrow-right"></i>
                            </div>
                          </div>
                        );
                      })()}
                    </div>`.replace(/\r?\n/g, eol);

content = content.replace(qaFullOldBlock, qaNewBlock);
console.log('✓ 3. Quick Actions grid updated to Доп. доход card');

// 4. Update Footer Buttons
const footerMarker = '{/* НИЖНИЕ БОЛЬШИЕ КНОПКИ ДЕЙСТВИЙ (ПОЛНАЯ ШИРИНА) */}';
const footerStartIndex = content.indexOf(footerMarker);
if (footerStartIndex === -1) {
  throw new Error('Could not find footerMarker');
}
const footerEndMarker = 'hub-btn-profile';
const footerProfileIndex = content.indexOf(footerEndMarker, footerStartIndex);
if (footerProfileIndex === -1) {
  throw new Error('Could not find footerProfileIndex');
}
// Find the closing </div> of the footer button grid
const footerEndIndex = content.indexOf('</div>', footerProfileIndex);
if (footerEndIndex === -1) {
  throw new Error('Could not find footerEndIndex');
}
const footerFullOldBlock = content.slice(footerStartIndex, footerEndIndex + '</div>'.length);

const footerNewBlock = `{/* НИЖНЯЯ БОЛЬШАЯ КНОПКА ДЕЙСТВИЯ (ПОЛНАЯ ШИРИНА) */}
                    <div className="w-full pt-1 shrink-0">
                      <button onClick={() => navigateToApp('profile')} className="w-full py-3 bg-gradient-to-r from-slate-900/90 to-slate-800/90 backdrop-blur-md hover:from-slate-800 hover:to-slate-700 border border-amber-500/30 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-amber-300 hover:text-white shadow-md active:scale-95 transition-all hub-btn-profile">
                        <i className="fa-solid fa-user text-amber-400 text-sm"></i>
                        <span>Личный кабинет</span>
                      </button>
                    </div>`.replace(/\r?\n/g, eol);

content = content.replace(footerFullOldBlock, footerNewBlock);
console.log('✓ 4. Footer Заявки button removed, Личный кабинет expanded to full width');

// 5. Remove Market screen Barn Banner
const marketBarnMarker = '{/* Баннер события «Кот в мешке: Аукцион брошенных гаражей» */}';
const marketBarnStartIndex = content.indexOf(marketBarnMarker);
if (marketBarnStartIndex === -1) {
  throw new Error('Could not find marketBarnMarker');
}
// It ends with })()}
const marketBarnEndMarker = '})()}';
const marketBarnEndIndex = content.indexOf(marketBarnEndMarker, marketBarnStartIndex);
if (marketBarnEndIndex === -1) {
  throw new Error('Could not find marketBarnEndMarker');
}
// Include the trailing newline/whitespace
let marketBarnSliceEnd = marketBarnEndIndex + marketBarnEndMarker.length;
while (content[marketBarnSliceEnd] === '\r' || content[marketBarnSliceEnd] === '\n') {
  marketBarnSliceEnd++;
}

const marketBarnOldBlock = content.slice(marketBarnStartIndex, marketBarnSliceEnd);
content = content.replace(marketBarnOldBlock, '');
console.log('✓ 5. Market screen «Кот в мешке» banner removed');

// 6. Extract freelance inspection modal from activeApp === 'freelance_orders'
const freelanceInspectModalMarker = '{/* МОДАЛЬНОЕ ОКНО ПРОВЕДЕНИЯ ВЫЕЗДНОГО ОСМОТРА */}';
const fimStartIndex = content.indexOf(freelanceInspectModalMarker);
if (fimStartIndex === -1) {
  throw new Error('Could not find freelanceInspectModalMarker');
}

// Find where freelance inspection modal ends: it's inside activeApp === 'freelance_orders' before </div>\n            )}
const freelanceAppCloseMarker = '</div>' + eol + '            )}' + eol + eol + '            {/* НАСТРОЙКИ (SETTINGS) */}';
const facmIndex = content.indexOf(freelanceAppCloseMarker, fimStartIndex);
if (facmIndex === -1) {
  throw new Error('Could not find freelanceAppCloseMarker');
}

// Extract the inspection modal block
const inspectionModalBlock = content.slice(fimStartIndex, facmIndex);

// Remove the inspection modal from inside activeApp === 'freelance_orders'
content = content.slice(0, fimStartIndex) + content.slice(facmIndex);
console.log('✓ 6. Freelance inspection modal extracted from activeApp === freelance_orders');

// 7. Update z-indices
// pushToast
content = content.replace(
  'absolute top-12 left-4 right-4 z-50 bg-slate-900/95 border border-amber-500/50',
  'absolute top-12 left-4 right-4 z-[200] bg-slate-900/95 border border-amber-500/50'
);
// paintGame
content = content.replace(
  '<div className="fixed inset-0 z-[70] bg-slate-950 overlay-solid p-4 flex items-center justify-center">',
  '<div className="fixed inset-0 z-[150] bg-slate-950 overlay-solid p-4 flex items-center justify-center">'
);
// container travelPromptModal
content = content.replace(
  '{containerAuction.travelPromptModal && (\n              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">'.replace(/\n/g, eol),
  '{containerAuction.travelPromptModal && (\n              <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">'.replace(/\n/g, eol)
);
// containerAuction.isOpen
content = content.replace(
  '{containerAuction.isOpen && (\n              <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">'.replace(/\n/g, eol),
  '{containerAuction.isOpen && (\n              <div className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">'.replace(/\n/g, eol)
);
// garageAuctionModal
content = content.replace(
  '{garageAuctionModal && garageAuctionBox && (\n              <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">'.replace(/\n/g, eol),
  '{garageAuctionModal && garageAuctionBox && (\n              <div className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">'.replace(/\n/g, eol)
);
console.log('✓ 7. Z-indices updated for overlays');

// 8. Construct the new ExtraIncomeHub component and global inspection modal
// In inspectionModalBlock, update z-50 to z-[130]
const updatedInspectionModal = inspectionModalBlock.replace(
  'className="fixed inset-0 z-50 bg-slate-950 overlay-solid flex items-end sm:items-center justify-center p-0 sm:p-4"',
  'className="fixed inset-0 z-[130] bg-slate-950/95 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"'
);

const extraIncomeHubBlock = `{/* МОДАЛЬНЫЙ ЭКРАН / ЦЕНТРАЛИЗОВАННЫЙ ХАБ «ДОП. ДОХОД» */}
            {showExtraIncomeModal && (
              <div className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
                <div className="w-full max-w-4xl bg-[#090e1c] border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden relative text-slate-100">

                  {/* ШАПКА ХАБА */}
                  <div className="p-3 sm:p-4 bg-slate-950/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                    {/* Слева: Назад / Закрыть */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { sfx.playTap(); setShowExtraIncomeModal(false); }}
                        className="py-1.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition active:scale-95 border border-slate-700/60 shadow-sm"
                      >
                        <i className="fa-solid fa-arrow-left"></i>
                        <span>Назад</span>
                      </button>
                      <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-amber-400 pl-1">
                        <i className="fa-solid fa-wallet"></i>
                        <span className="text-white uppercase tracking-wider text-[11px] font-black">Доп. доход</span>
                      </div>
                    </div>

                    {/* По центру: 3 таба переключения */}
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
                    </div>

                    {/* Справа: Баланс игрока */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-black shadow-inner shrink-0">
                      <i className="fa-solid fa-wallet text-[11px]"></i>
                      <span>{player.cash.toLocaleString()} ₽</span>
                    </div>
                  </div>

                  {/* ТЕЛО ВКЛАДОК */}
                  <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 custom-scrollbar">

                    {/* ВКЛАДКА 1: 📋 ЗАЯВКИ (ФРИЛАНС) */}
                    {incomeTab === 'freelance' && (
                      <div className="space-y-4">
                        {/* Промо-баннер фриланса */}
                        <div className="bg-gradient-to-br from-teal-950/90 via-slate-900/90 to-slate-950 p-4 rounded-3xl border border-teal-500/40 shadow-xl space-y-2.5">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 text-lg shadow-inner">
                                <i className="fa-solid fa-user-doctor"></i>
                              </div>
                              <div>
                                <h2 className="text-sm font-black text-white">Выездная диагностика и подбор</h2>
                                <div className="text-[10px] text-teal-300 font-bold flex items-center gap-1">
                                  <span>📍 Город: {player.currentCity}</span>
                                  <span>• Заработок с 0 ₽</span>
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono bg-teal-500/20 text-teal-300 border border-teal-500/40 px-2 py-0.5 rounded-lg font-bold">
                              {freelanceOrders.filter(o => o.status === 'pending').length} активных
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            Частные покупатели просят опытного подборщика проверить чужой автомобиль перед сделкой. Осматривайте кузов, подключайте сканер или пробивайте базы без вложений и зарабатывайте разовый гонорар 2 000 – 5 000 ₽!
                          </p>
                        </div>

                        {/* Список заказов */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Доступные заказы в г. {player.currentCity}</span>
                            <span className="text-[10px] text-slate-500">Обновление раз в сутки</span>
                          </div>

                          {freelanceOrders.length === 0 && (
                            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                              <i className="fa-solid fa-calendar-check text-slate-600 text-3xl"></i>
                              <div className="text-xs font-bold text-slate-400">На сегодня все заявки в городе выполнены</div>
                              <div className="text-[10px] text-slate-500">Нажмите «След. день» на главном экране или посетите другой город.</div>
                            </div>
                          )}

                          {freelanceOrders.map(order => {
                            const isDone = order.status === 'completed';
                            return (
                              <div
                                key={order.id}
                                className={\`p-3.5 rounded-2xl border transition space-y-2.5 \${isDone
                                  ? 'bg-slate-950/60 border-slate-800 opacity-60'
                                  : 'bg-slate-900/90 border-slate-700/70 hover:border-teal-500/60 shadow-lg'
                                  }\`}
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-black text-white truncate">{order.car}</span>
                                      <span className={\`text-[9px] px-2 py-0.5 rounded-full border font-bold \${order.badgeColor}\`}>
                                        <i className={\`fa-solid \${order.icon} mr-1\`}></i>
                                        {order.title}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                      Клиент: <span className="text-slate-200 font-bold">{order.client}</span> ({order.phone})
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-xs font-black text-emerald-400 font-mono">+{order.price.toLocaleString()} ₽</span>
                                    <div className="text-[9px] text-slate-500 font-mono">разовая выплата</div>
                                  </div>
                                </div>

                                <div className="text-[11px] text-slate-300 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 italic">
                                  «{order.desc}»
                                </div>

                                <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                                  <span className="flex items-center gap-1">
                                    <i className="fa-solid fa-wrench text-teal-400"></i>
                                    <span>{order.toolReq}</span>
                                  </span>
                                  {isDone ? (
                                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                                      <i className="fa-solid fa-check-circle"></i>
                                      <span>Отчёт сдан • Оплачено</span>
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => startFreelanceInspection(order)}
                                      className="btn-freelance-inspect px-3.5 py-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow active:scale-95 transition"
                                    >
                                      <span>Выехать на осмотр</span>
                                      <i className="fa-solid fa-arrow-right text-[10px]"></i>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ВКЛАДКА 2: 🏠 ГАРАЖИ (ГСК / «КОТ В МЕШКЕ») */}
                    {incomeTab === 'barn' && (() => {
                      const isGarageLocked = (player.level || 1) < 5;
                      const todayBarnCount = garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0;
                      const isBarnLimitReached = todayBarnCount >= 2;
                      const freeGarageSlots = Math.max(0, (player.garageSlots || 1) - (garage || []).filter(Boolean).length);

                      return (
                        <div className="space-y-4">
                          {/* Баннер ГСК */}
                          <div className="bg-gradient-to-br from-purple-950/90 via-slate-900/90 to-amber-950/70 p-4 rounded-3xl border border-amber-500/40 shadow-xl space-y-3">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl shadow-inner">
                                  <i className="fa-solid fa-warehouse"></i>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-black text-white">Торги ГСК «Кот в мешке»</h2>
                                    {isGarageLocked ? (
                                      <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1">
                                        <i className="fa-solid fa-lock text-[8px]"></i> 5 ур.
                                      </span>
                                    ) : (
                                      <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono font-bold">
                                        Лимит: {todayBarnCount}/2
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-300 mt-0.5">
                                    Аукцион заброшенных гаражей • Поиск капсул времени и раритетов
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] font-mono text-slate-400 block">Мест в гараже</span>
                                <span className={\`text-xs font-bold font-mono \${freeGarageSlots > 0 ? 'text-emerald-400' : 'text-amber-400'}\`}>
                                  {freeGarageSlots} / {player.garageSlots || 1}
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              Кооператив распродаёт имущество заброшенных боксов. Делайте ставки против местных перекупов вслепую: внутри может оказаться «Волга» с пробегом 500 км, редкие запчасти или старый хлам!
                            </p>
                          </div>

                          {/* Правила и особенности */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-sm shrink-0">
                                <i className="fa-solid fa-gavel"></i>
                              </div>
                              <div className="text-xs">
                                <div className="font-bold text-white">Торги с перекупами</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                                  Торгуйтесь за бокс, повышая ставку или выкупайте сразу по блиц-цене председателя.
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center text-sm shrink-0">
                                <i className="fa-solid fa-hand-holding-dollar"></i>
                              </div>
                              <div className="text-xs">
                                <div className="font-bold text-white">Скупка у ворот</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                                  Найденную машину можно моментально сдать скупщикам прямо у гаражей за 80% от рынка.
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-sm shrink-0">
                                <i className="fa-solid fa-clock-rotate-left"></i>
                              </div>
                              <div className="text-xs">
                                <div className="font-bold text-white">Суточный лимит: 2 бокса</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                                  На второй бокс в этот же день действует наценка +60% (x1.6 к стартовой ставке).
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-sm shrink-0">
                                <i className="fa-solid fa-shield-halved"></i>
                              </div>
                              <div className="text-xs">
                                <div className="font-bold text-white">Требования к перекупу</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                                  Доступ открывается с 5-го уровня при наличии достаточного опыта и капитала.
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Кнопка запуска торгов */}
                          <div className="pt-2">
                            {isGarageLocked ? (
                              <button
                                onClick={() => {
                                  sfx.playBuzzer?.();
                                  showPush('Уровень заблокирован 🔒', 'Гаражные аукционы открываются с 5-го уровня!');
                                }}
                                className="w-full py-3.5 bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-400 font-bold rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed transition"
                              >
                                <i className="fa-solid fa-lock text-amber-400 text-sm"></i>
                                <span>Доступно с 5 уровня (Текущий: {player.level || 1} ур.)</span>
                              </button>
                            ) : isBarnLimitReached ? (
                              <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl text-center space-y-1">
                                <div className="text-xs font-bold text-amber-400 flex items-center justify-center gap-2">
                                  <i className="fa-solid fa-ban"></i>
                                  <span>Дневной лимит исчерпан (2/2 бокса)</span>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  Председатель закрыл торги на сегодня. Нажмите «След. день» на главном экране.
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  sfx.playTap();
                                  openGarageAuction();
                                }}
                                className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                              >
                                <i className="fa-solid fa-gavel text-sm"></i>
                                <span>Начать торги в ГСК (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* ВКЛАДКА 3: 🚢 КОНТЕЙНЕРЫ (ТАМОЖЕННЫЙ ТЕРМИНАЛ) */}
                    {incomeTab === 'containers' && (() => {
                      const isContainerLocked = (player.level || 1) < 12;
                      const isCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
                      const cooldownDaysLeft = isCooldownActive ? ((player.containerCooldownUntilDay || 0) - player.day) : 0;
                      const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
                      const daysSinceLast = player.day - (player.lastContainerAuctionDay || 0);
                      const isExpired = containerAuction.expireDay && (
                        player.day > containerAuction.expireDay ||
                        (player.day === containerAuction.expireDay && player.hour >= containerAuction.expireHour)
                      );
                      const canStartNewVoyage = !containerAuction.eventActive || daysSinceLast >= 7 || isExpired;
                      const isEventReady = !isContainerLocked && containerAuction.eventActive && !isLimitReached && !isCooldownActive;
                      const daysLeft = isCooldownActive ? cooldownDaysLeft : Math.max(1, 7 - daysSinceLast);
                      const inCooldown = isCooldownActive || ((player.lastContainerAuctionDay || 0) > 0 && daysSinceLast < 7);
                      const targetPortCity = containerAuction.portCity || 'Владивосток';
                      const isPlayerInPort = player.currentCity === targetPortCity;

                      return (
                        <div className="space-y-4">
                          {/* Баннер Терминала */}
                          <div className="bg-gradient-to-br from-cyan-950/90 via-slate-900/90 to-blue-950/80 p-4 rounded-3xl border border-cyan-500/40 shadow-xl space-y-3">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 text-xl shadow-inner">
                                  <i className="fa-solid fa-ship"></i>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-black text-white">Таможенный терминал</h2>
                                    {isContainerLocked ? (
                                      <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1">
                                        <i className="fa-solid fa-lock text-[8px]"></i> 12 ур.
                                      </span>
                                    ) : isEventReady ? (
                                      <span className="text-[9px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full font-black uppercase tracking-wider animate-bounce">
                                        РЕЙС В ПОРТУ!
                                      </span>
                                    ) : isLimitReached ? (
                                      <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono font-bold">
                                        Лимит 2/2
                                      </span>
                                    ) : inCooldown ? (
                                      <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono font-bold">
                                        Рейс через {daysLeft} дн.
                                      </span>
                                    ) : (
                                      <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded-full font-mono font-bold">
                                        СВХ
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-cyan-300/90 mt-0.5">
                                    {containerAuction.portTitle || 'Морской порт'} • г. {targetPortCity}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] font-mono text-slate-400 block">Открыто боксов</span>
                                <span className="text-xs font-bold font-mono text-cyan-400">
                                  {containerAuction.playerOpenedCount || 0} / 2
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              Крупногабаритный таможенный аукцион конфиската и невостребованных грузов из Японии, ОАЭ, Китая и США. Партии из 10 контейнеров, суперкары, распилы и редкий тюнинг!
                            </p>
                          </div>

                          {/* Информационные плашки */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1.5">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                                <i className="fa-solid fa-anchor text-cyan-400"></i>
                                <span>Текущий статус судна</span>
                              </div>
                              <div className="text-[11px] text-slate-300">
                                {isContainerLocked
                                  ? '🔒 Доступ заблокирован (требуется 12 уровень)'
                                  : isCooldownActive
                                    ? \`⏳ Ожидание рейса (\${cooldownDaysLeft} дн.). Таможня закрыта во всех портах.\`
                                    : isEventReady
                                      ? \`🟢 Контейнеровоз в порту г. \${targetPortCity}! Стоянка: 48 часов.\`
                                      : isLimitReached
                                        ? '🟡 Лимит рейса исчерпан (2/2). Судно ожидает отправления.'
                                        : inCooldown
                                          ? \`⏳ Судно в пути. Ожидание прибытия (\${daysLeft} дн.)\`
                                          : \`🚢 Готов к приёму рейса в порту г. \${targetPortCity}\`}
                              </div>
                            </div>

                            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1.5">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                                <i className="fa-solid fa-map-location-dot text-amber-400"></i>
                                <span>Локация и перелёт</span>
                              </div>
                              <div className="text-[11px] text-slate-300">
                                Ваше местоположение: <strong className="text-white">г. {player.currentCity}</strong>.
                                {isPlayerInPort ? (
                                  <span className="text-emerald-400 ml-1">✓ Вы находитесь в портовом городе.</span>
                                ) : (
                                  <span className="text-amber-400 ml-1">Порт находится в г. {targetPortCity}. Требуется билет.</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Кнопка действия */}
                          <div className="pt-2">
                            {isContainerLocked ? (
                              <button
                                onClick={() => {
                                  sfx.playBuzzer?.();
                                  showPush('Уровень заблокирован 🔒', 'Морской таможенный аукцион открывается с 12-го уровня игрока (требуется статус крупного автодилера)!');
                                }}
                                className="w-full py-3.5 bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-400 font-bold rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed transition"
                              >
                                <i className="fa-solid fa-lock text-cyan-400 text-sm"></i>
                                <span>Доступно с 12 уровня (Текущий: {player.level || 1} ур.)</span>
                              </button>
                            ) : isCooldownActive ? (
                              <button
                                onClick={() => {
                                  sfx.playBuzzer?.();
                                  showPush('🚢 Ожидание рейса', \`Ожидание рейса (\${cooldownDaysLeft} дн.). Таможня закрыта во всех портах.\`);
                                }}
                                className="w-full py-3.5 bg-slate-900 border border-slate-800 text-slate-400 font-bold rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed"
                              >
                                <i className="fa-solid fa-clock text-amber-400"></i>
                                <span>Ожидание рейса ({cooldownDaysLeft} дн.)</span>
                              </button>
                            ) : isLimitReached && !canStartNewVoyage ? (
                              <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl text-center space-y-1">
                                <div className="text-xs font-bold text-amber-400 flex items-center justify-center gap-2">
                                  <i className="fa-solid fa-ban"></i>
                                  <span>Лимит рейса исчерпан (2/2 бокса)</span>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  Вы уже открыли 2 контейнера за этот рейс. Ожидайте следующий рейс.
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  sfx.playTap();
                                  openContainerAuctionTerminal();
                                }}
                                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-2xl shadow-xl shadow-cyan-500/20 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                              >
                                <i className="fa-solid fa-ship text-sm"></i>
                                <span>
                                  {!isPlayerInPort
                                    ? \`Купить билет в порт г. \${targetPortCity}\`
                                    : isEventReady
                                      ? \`Войти на терминал (Битва за контейнеры)\`
                                      : \`Принять контейнеровоз в порт г. \${targetPortCity}\`}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            `.replace(/\r?\n/g, eol);

// Insert extraIncomeHubBlock and updatedInspectionModal right before container travel prompt modal
const travelPromptMarker = '{/* МОДАЛЬНОЕ ОКНО: ПРЕДЛОЖЕНИЕ ПОЕЗДКИ В ПОРТОВЫЙ ГОРОД */}';
const tpmIndex = content.indexOf(travelPromptMarker);
if (tpmIndex === -1) {
  throw new Error('Could not find travelPromptMarker');
}

content = content.slice(0, tpmIndex) + extraIncomeHubBlock + updatedInspectionModal + eol + eol + '            ' + content.slice(tpmIndex);
console.log('✓ 8. ExtraIncomeHub and global FreelanceInspectionModal inserted');

// Write out to index.html without BOM
fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ index.html written successfully. Final length:', content.length);
