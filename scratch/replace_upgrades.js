const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

const targetStart = '            {activeApp === \'tools\' && (';
const targetEnd = '            {/* П-БАНК (BANK) */}';

const startIdx = content.indexOf(targetStart);
const endIdx = content.indexOf(targetEnd);

if (startIdx === -1) {
  throw new Error('targetStart not found');
}
if (endIdx === -1) {
  throw new Error('targetEnd not found');
}

const replacement = `            {/* ЕДИНЫЙ ЭКРАН: ПРОКАЧКА (ОСНАЩЕНИЕ И НАВЫКИ С ТАБАМИ В ШАПКЕ) */}
            {(activeApp === 'upgrades' || activeApp === 'tools' || activeApp === 'perks') && (
              <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
                {/* ВЕРХНЯЯ СТАТУСНАЯ СТРОКА С ТАБАМИ */}
                <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0 gap-2">
                  <button onClick={navigateBack} className="font-bold text-xs text-slate-400 hover:text-white flex items-center gap-1.5 shrink-0 active:scale-95 transition">
                    <i className="fa-solid fa-arrow-left"></i> Меню
                  </button>

                  <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
                    <button
                      onClick={() => setUpgradeActiveTab('equipment')}
                      className={\`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 \${
                        upgradeActiveTab === 'equipment'
                          ? 'text-sky-200 border-b-2 border-sky-400 bg-sky-950/60 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200 border-b-2 border-transparent'
                      }\`}
                    >
                      <i className="fa-solid fa-toolbox text-[10px]"></i>
                      <span>Оснащение и цех</span>
                    </button>

                    <button
                      onClick={() => setUpgradeActiveTab('skills')}
                      className={\`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 relative \${
                        upgradeActiveTab === 'skills'
                          ? 'text-purple-300 border-b-2 border-purple-400 bg-purple-950/60 shadow-sm'
                          : 'text-purple-500/60 hover:text-purple-300 border-b-2 border-transparent'
                      }\`}
                    >
                      <i className="fa-solid fa-bolt-lightning text-[10px]"></i>
                      <span>Навыки Перекупа</span>
                      {player.skillPoints > 0 && (
                        <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-1 rounded-full animate-pulse">
                          +{player.skillPoints}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="text-xs text-emerald-400 font-mono font-bold shrink-0">
                    {player.cash.toLocaleString()} ₽
                  </div>
                </div>

                {/* ВКЛАДКА 1: ОСНАЩЕНИЕ И ЦЕХ */}
                {upgradeActiveTab === 'equipment' && (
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
                                60 000 ₽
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
                              <div className="text-xs font-bold text-white">ELM 327 v1.5 (Bluetooth)</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Базовое чтение ошибок Check Engine (Ур. 1)</div>
                            </div>
                            {player.equipment.obdTier >= 1 ? (
                              <span className="text-xs text-emerald-400 font-bold">Куплено ✓</span>
                            ) : (
                              <button onClick={() => buyEquipment('obdTier', 1, EQUIP_PRICES.obdTier[1], 1, 'ELM 327 v1.5')} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs active:scale-95 transition">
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
                {upgradeActiveTab === 'skills' && (
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {/* Плашка очков навыков */}
                    <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/40 p-3.5 rounded-2xl flex justify-between items-center shadow-lg">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-sm">
                          <i className="fa-solid fa-bolt-lightning"></i>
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
                              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 disabled:pointer-events-none text-white font-bold rounded-xl text-xs shrink-0 active:scale-95 transition shadow"
                            >
                              + Качать
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}\r\n\r\n`;

// Convert replacement newlines to CRLF
const crlfReplacement = replacement.replace(/\r?\n/g, '\r\n');
const newContent = content.slice(0, startIdx) + crlfReplacement + content.slice(endIdx);
fs.writeFileSync('index.html', newContent, 'utf8');
console.log('Successfully written upgrades screen to index.html');
