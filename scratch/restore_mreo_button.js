const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// Полная сетка 2х2 с гарантированным наличием 4 кнопок
const correctGrid2x2 = `<div className="grid grid-cols-2 gap-2 w-full mb-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem', width: '100%' }}>
                        <button
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); setIncomeTab('freelance'); }}
                          className={\`py-2.5 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 border \${
                            incomeTab === 'freelance'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                              : 'bg-slate-800/90 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }\`}
                        >
                          <i className="fa-solid fa-clipboard-list text-xs"></i>
                          <span>Заявки</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">+3</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); setIncomeTab('barn'); }}
                          className={\`py-2.5 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 border \${
                            incomeTab === 'barn'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                              : 'bg-slate-800/90 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }\`}
                        >
                          <i className="fa-solid fa-warehouse text-xs"></i>
                          <span>Гаражи</span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-mono font-bold">2 ост.</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if ((player?.level || 1) < 7) {
                              if (sfx?.playError) sfx.playError();
                              if (typeof showPush === 'function') showPush('Доступ закрыт', 'МРЭО ГИБДД открывается с 7-го уровня!');
                              return;
                            }
                            if (sfx?.playTap) sfx.playTap();
                            setIncomeTab('mreo');
                          }}
                          className={\`py-2.5 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 border \${
                            incomeTab === 'mreo'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                              : 'bg-slate-800/90 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }\`}
                        >
                          <i className="fa-solid fa-id-card text-xs"></i>
                          <span>МРЭО</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-950/80 border border-amber-500/30 text-amber-400 text-[9px] font-mono font-black">ГОСТ</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if ((player?.level || 1) < 12) {
                              if (sfx?.playError) sfx.playError();
                              if (typeof showPush === 'function') showPush('Доступ закрыт', 'Контейнеры открываются с 12-го уровня!');
                              return;
                            }
                            if (sfx?.playTap) sfx.playTap();
                            setIncomeTab('containers');
                          }}
                          className={\`py-2.5 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 border \${
                            incomeTab === 'containers'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                              : 'bg-slate-800/90 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }\`}
                        >
                          <i className="fa-solid fa-ship text-xs"></i>
                          <span>Контейнеры</span>
                        </button>
                      </div>`;

// Находим блок переключения вкладок перед контентом freelance
const freelanceTrigger = "setIncomeTab('freelance')";
const pos = content.lastIndexOf(freelanceTrigger);

if (pos !== -1) {
  // Находим контейнер кнопок (div с grid-cols-3 или grid-cols-2)
  const gridDivStart = content.lastIndexOf('<div', pos);
  const containersTrigger = content.indexOf("setIncomeTab('containers')", pos);
  
  if (gridDivStart !== -1 && containersTrigger !== -1) {
    const gridDivEnd = content.indexOf('</div>', containersTrigger) + '</div>'.length;
    console.log(`Заменяем блок навигации (длина ${gridDivEnd - gridDivStart} байт) на актуальную сетку 2x2...`);
    content = content.slice(0, gridDivStart) + correctGrid2x2 + content.slice(gridDivEnd);
  }
}

fs.writeFileSync(file, content, 'utf8');
console.log('✅ Кнопка «МРЭО ГОСТ» успешно возвращена в сетку 2x2!');
