const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

console.log('Original content length:', content.length);

const targetBlock = `<button
                            type="button"
                            onClick={() => { sfx.playTap(); setShowExtraIncomeModal(true); }}
                            className="flex flex-col items-center gap-1.5 active:scale-95 transition relative group"
                          >
                            {totalAvailable > 0 && (
                              <span className="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-pulse shadow-lg ring-2 ring-slate-900 z-10">
                                +{totalAvailable}
                              </span>
                            )}
                            <div className="w-14 h-14 bg-amber-950/40 backdrop-blur-sm border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 text-xl shadow-lg group-hover:bg-amber-900/50 group-hover:border-amber-500/60 transition-all hub-tile-icon">
                              <i className="fa-solid fa-wallet text-xl sm:text-2xl"></i>
                            </div>
                            <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors hub-tile-label">Доп. доход</span>
                          </button>`.replace(/\r?\n/g, eol);

const replacementBlock = `<button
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

if (!content.includes(targetBlock)) {
  throw new Error('Could not find targetBlock in index.html');
}

content = content.replace(targetBlock, replacementBlock);
console.log('✓ Successfully replaced Extra Income button with nested relative icon container');

fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ index.html successfully saved. New length:', content.length);
