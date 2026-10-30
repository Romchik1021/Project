const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

const freelancePos = content.indexOf("setIncomeTab('freelance')");
if (freelancePos === -1) {
  console.error('❌ Не найдена кнопка setIncomeTab freelance');
  process.exit(1);
}

// 1. Находим открывающий тег <div родительского блока кнопок
const divStart = content.lastIndexOf('<div', freelancePos);

// 2. Находим закрывающий тег </div> после последней кнопки (Контейнеры)
const containersPos = content.indexOf("setIncomeTab('containers')", freelancePos);
const btnEnd = content.indexOf('</button>', containersPos) + '</button>'.length;
const divEnd = content.indexOf('</div>', btnEnd) + '</div>'.length;

console.log('Заменяем контейнер кнопок (позиции:', divStart, '–', divEnd, ')');

// 3. Формируем гарантированную сетку 2x2 через CSS Grid
const rigidGrid2x2 = `<div 
                       className="grid grid-cols-2 gap-2 w-full mb-3"
                       style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem', width: '100%' }}
                     >
                       {/* 1. Заявки (СВЕРХУ СЛЕВА) */}
                       <button
                         type="button"
                         onClick={() => { sfx.playTap(); setIncomeTab('freelance'); }}
                         className={\`w-full h-11 sm:h-12 px-2 rounded-xl text-xs sm:text-sm transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'freelance'
                           ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                           : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                           }\`}
                       >
                         <i className="fa-solid fa-clipboard-check text-xs"></i>
                         <span>Заявки</span>
                         {freelanceOrders.filter(o => o.status === 'pending').length > 0 && (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'freelance' ? 'bg-slate-950/80 text-amber-300' : 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'}\`}>
                             +{freelanceOrders.filter(o => o.status === 'pending').length}
                           </span>
                         )}
                       </button>

                       {/* 2. Гаражи (СВЕРХУ СПРАВА) */}
                       <button
                         type="button"
                         onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                         className={\`w-full h-11 sm:h-12 px-2 rounded-xl text-xs sm:text-sm transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'barn'
                           ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                           : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                           }\`}
                       >
                         <i className="fa-solid fa-warehouse text-xs"></i>
                         <span>Гаражи</span>
                         {(player.level || 1) < 5 ? (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'}\`}>
                             <i className="fa-solid fa-lock text-[7px]"></i> 5
                           </span>
                         ) : (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0) >= 2 ? (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'}\`}>2/2</span>
                         ) : (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 \${incomeTab === 'barn' ? 'bg-slate-950/80 text-amber-300' : 'bg-amber-500/25 text-amber-300 border border-amber-500/30'}\`}>
                             {2 - (garageAuctionDaily.day === player.day ? (garageAuctionDaily.count || 0) : 0)} ост.
                           </span>
                         )}
                       </button>

                       {/* 3. МРЭО (СНИЗУ СЛЕВА) */}
                       <button
                         type="button"
                         onClick={() => {
                           if ((player.level || 1) < 7) {
                             if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                             if (typeof showPush === 'function') showPush('Доступ закрыт', 'МРЭО открывается с 7-го уровня!');
                             return;
                           }
                           sfx.playTap();
                           setIncomeTab('mreo');
                         }}
                         className={\`w-full h-11 sm:h-12 px-2 rounded-xl text-xs sm:text-sm transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'mreo'
                           ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                           : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                           }\`}
                       >
                         <i className="fa-solid fa-id-card text-xs"></i>
                         <span>МРЭО</span>
                         <span className="px-1 py-0.5 rounded bg-amber-950/80 border border-amber-600/30 text-amber-400 text-[8px] font-black leading-none">ГОСТ</span>
                         {(player.level || 1) < 7 && (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'mreo' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'}\`}>
                             <i className="fa-solid fa-lock text-[7px]"></i> 7
                           </span>
                         )}
                       </button>

                       {/* 4. Контейнеры (СНИЗУ СПРАВА) */}
                       <button
                         type="button"
                         onClick={() => { sfx.playTap(); setIncomeTab('containers'); }}
                         className={\`w-full h-11 sm:h-12 px-2 rounded-xl text-xs sm:text-sm transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'containers'
                           ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                           : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                           }\`}
                       >
                         <i className="fa-solid fa-ship text-xs"></i>
                         <span>Контейнеры</span>
                         {(player.level || 1) < 12 ? (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'containers' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'}\`}>
                             <i className="fa-solid fa-lock text-[7px]"></i> 12
                           </span>
                         ) : (containerAuction && containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !(player.day < (player.containerCooldownUntilDay || 0))) ? (
                           <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 bg-red-600 text-white animate-pulse">РЕЙС</span>
                         ) : null}
                       </button>
                     </div>`;

content = content.slice(0, divStart) + rigidGrid2x2 + content.slice(divEnd);

fs.writeFileSync(file, content, 'utf8');
console.log('🎉 Сетка 2x2 успешно зафиксирована!');
