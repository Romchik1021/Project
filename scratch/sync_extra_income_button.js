const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

console.log('Original content length:', content.length);

const targetBlock = `<button
                            type="button"
                            onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                            className="flex flex-col items-center gap-1.5 group select-none active:scale-95 transition"
                          >
                            {/* КОНТЕЙНЕР ИКОНКИ (ОБЯЗАТЕЛЬНО С relative) */}
                            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-950/40 backdrop-blur-sm border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg group-hover:border-amber-400/70 group-hover:bg-amber-900/50 transition-all hub-tile-icon">
                              <i className="fa-solid fa-wallet text-xl sm:text-2xl"></i>

                              {/* БЕЙДЖ СТРОГО НА УГЛУ ИКОНКИ */}
                              {totalAvailable > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-emerald-500 text-slate-950 text-[11px] font-black rounded-full flex items-center justify-center shadow-md border-2 border-slate-950 animate-pulse z-10">
                                  +{totalAvailable}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">
                              Доп. доход
                            </span>
                          </button>`.replace(/\r?\n/g, eol);

const replacementBlock = `<button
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
                          </button>`.replace(/\r?\n/g, eol);

if (!content.includes(targetBlock)) {
  throw new Error('Could not find targetBlock in index.html');
}

content = content.replace(targetBlock, replacementBlock);
console.log('✓ Successfully synchronized Extra Income button with neighboring icons (1:1 geometry, emerald palette, sack-dollar icon)');

fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ index.html successfully saved. New length:', content.length);
