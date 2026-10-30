const fs = require('fs');

const bak = fs.readFileSync('index.html.bak_core', 'utf8');

const sIdx = bak.indexOf('{showExtraIncomeModal && (');
const eIdx = bak.indexOf('</div>\n            )}', sIdx) + '</div>\n            )}'.length;

let modalCode = bak.substring(sIdx, eIdx);

// 1. Replace tab grid with grid-cols-2 sm:grid-cols-4 gap-2
const oldGrid = `<div className="grid grid-cols-3 gap-1 sm:gap-2 w-full shrink-0">`;
const newGrid = `<div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full shrink-0">`;

if (!modalCode.includes(oldGrid)) {
  console.error('Cannot find oldGrid');
  process.exit(1);
}

// 2. Tab 4 button code
const mreoButton = `
                      {/* 4. МРЭО ГИБДД */}
                      <button
                        type="button"
                        onClick={() => {
                          sfx?.playTap?.();
                          if ((player?.level ?? 1) < 7) {
                            sfx?.playBeep?.();
                            return;
                          }
                          setIncomeTab('mreo');
                        }}
                        className={\`h-11 sm:h-12 px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-bold rounded-xl transition active:scale-95 flex flex-col items-center justify-center box-border border-2 \${incomeTab === 'mreo'
                          ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                          : (player?.level ?? 1) < 7
                            ? 'border-transparent bg-slate-900/40 text-slate-500 border border-slate-800/60'
                            : 'border-transparent bg-slate-800/90 text-slate-300 hover:bg-slate-800'
                          }\`}
                      >
                        <div className="flex items-center gap-1 leading-none">
                          <span>🪪 МРЭО</span>
                          <span className="text-[8px] px-1 py-0.2 rounded font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">ГОСТ</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-medium leading-tight mt-0.5">
                          {(player?.level ?? 1) < 7 ? 'с 7-го ур.' : 'Ловец номеров'}
                        </span>
                      </button>`;

// Insert mreoButton right before the closing </div> of grid
const gridCloseStr = `</button>\n                    </div>`;
const newGridCloseStr = `</button>${mreoButton}\n                    </div>`;

modalCode = modalCode.replace(oldGrid, newGrid);
modalCode = modalCode.replace(gridCloseStr, newGridCloseStr);

// 3. Set h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn for freelance, barn, containers
const oldFreelanceDiv = `{incomeTab === 'freelance' && (\n                      <div className="space-y-4">`;
const newFreelanceDiv = `{incomeTab === 'freelance' && (\n                      <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn">`;

const oldBarnDiv = `return (\n                        <div className="space-y-4">`;
const newBarnDiv = `return (\n                        <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn">`;

const oldContainersDiv = `return (\n                        <div className="space-y-4">`;
const newContainersDiv = `return (\n                        <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn">`;

modalCode = modalCode.replace(oldFreelanceDiv, newFreelanceDiv);

// Note: barn and containers both have return (\n                        <div className="space-y-4">
// Let's replace specifically inside their blocks
const barnIdx = modalCode.indexOf("{incomeTab === 'barn' && (() => {");
const contIdx = modalCode.indexOf("{incomeTab === 'containers' && (() => {");

const barnPart = modalCode.slice(barnIdx, contIdx).replace(oldBarnDiv, newBarnDiv);
const contPart = modalCode.slice(contIdx).replace(oldContainersDiv, newContainersDiv);

modalCode = modalCode.slice(0, barnIdx) + barnPart + contPart;

// 4. Add mreoTab content right after containers tab
const mreoTabContent = `

                    {/* ================================================================= */}
                    {/* ВКЛАДКА 4: 🪪 МРЭО ГИБДД */}
                    {/* ================================================================= */}
                    {incomeTab === 'mreo' && (
                      <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn">
                        {/* 1. Главный баннер */}
                        <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-xl shrink-0 shadow-sm">
                                <i className="fa-solid fa-id-card"></i>
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="text-sm sm:text-base font-black text-slate-100 uppercase tracking-wide">
                                    Регистрационный отдел МРЭО ГИБДД
                                  </h3>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                                    ГОСТ Р 50577
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  Теневой рынок спецзнаков • Ловец красивых серий РФ
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-[10px] text-slate-500 block uppercase font-bold">Сейф номеров</span>
                              <span className="text-xs font-mono font-bold text-sky-400">0 / 6</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            Связи в терминале Госавтоинспекции. Опрашивайте ведомственную базу, выбивайте зеркалки, правительственные серии («АМР», «ЕКХ», «ВОР») и три семёрки, сохраняйте в сейф или устанавливайте на автомобили в гараже для резкого роста маржи!
                          </p>

                          {/* 2. Инфо-плашка с иконкой ? */}
                          <div className="p-3 rounded-2xl bg-sky-950/40 border border-sky-500/25 flex items-start gap-2.5 text-xs text-sky-200">
                            <i className="fa-solid fa-circle-question text-sky-400 text-sm mt-0.5 shrink-0"></i>
                            <div className="text-[11px] leading-relaxed text-sky-200/90">
                              Крутки оплачиваются строго из <strong>чистой прибыли в П-Банке</strong> (не расходует энергию дня). Установка редкого знака на авто в гараже привлекает платёжеспособных покупателей и даёт наценку <strong>до +60%</strong>.
                            </div>
                          </div>
                        </div>

                        {/* 3. Сетка 2x2 карточек особенностей */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0 text-sm">
                              <i className="fa-solid fa-dice"></i>
                            </div>
                            <div>
                              <div className="font-bold text-slate-200 text-xs">Ловец спецсерий и цифр</div>
                              <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                                Крутите отдельно цифры, буквы или весь номер целиком. Тариф зависит от региона.
                              </div>
                            </div>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 text-sm">
                              <i className="fa-solid fa-map-location-dot"></i>
                            </div>
                            <div>
                              <div className="font-bold text-slate-200 text-xs">Все 89 регионов РФ</div>
                              <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                                Бесплатный выбор любого субъекта РФ и кодов серий (от 77/777 до Сибири и ДВ).
                              </div>
                            </div>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 text-sm">
                              <i className="fa-solid fa-arrow-trend-up"></i>
                            </div>
                            <div>
                              <div className="font-bold text-slate-200 text-xs">Перевесы и рост маржи</div>
                              <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                                Устанавливайте знаки на машины в гараже. Мажоры выкупают блатные лоты без торга.
                              </div>
                            </div>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 text-sm">
                              <i className="fa-solid fa-vault"></i>
                            </div>
                            <div>
                              <div className="font-bold text-slate-200 text-xs">Сейф и биржа выкупа</div>
                              <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                                Храните до 6 редких номеров в коллекции или мгновенно сдавайте серии на биржу.
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 4. Главная кнопка действия */}
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof sfx !== 'undefined' && sfx?.playTap) sfx.playTap();
                          }}
                          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-[0.98]"
                        >
                          <i className="fa-solid fa-id-card"></i>
                          <span>ВОЙТИ В ТЕРМИНАЛ МРЭО ГИБДД</span>
                        </button>
                      </div>
                    )}`;

const endOfContainers = `                      );\n                    })()}`;
modalCode = modalCode.replace(endOfContainers, endOfContainers + mreoTabContent);

console.log('Modified modalCode length:', modalCode.length);

// Let's test placing it back into current index.html
let html = fs.readFileSync('index.html', 'utf8');
const curStart = html.indexOf('{showExtraIncomeModal && (');
const curEnd = html.indexOf('</div>\n            )}', curStart) + '</div>\n            )}'.length;

console.log('Current modal span:', curStart, 'to', curEnd);

html = html.substring(0, curStart) + modalCode + html.substring(curEnd);
fs.writeFileSync('index.html', html, 'utf8');
console.log('Updated index.html successfully!');
