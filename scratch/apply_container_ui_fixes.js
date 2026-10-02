const fs = require('fs');
const parser = require('@babel/parser');

// 1. Read index.html and normalize line endings
const orig = fs.readFileSync('index.html', 'utf8');
const isCRLF = orig.includes('\r\n');
let code = orig.replace(/\r\n/g, '\n');

// 2. Define the old grid pattern and new grid replacement
const oldGridPattern = `<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                          {containerAuction.containers.map((cont, idx) => {
                            const isOpened = cont.isOpened;
                            const owner = cont.assignedTo;
                            const isPlayerOwner = Boolean(owner?.isPlayer);
                            const isPlayerTurnNow = containerAuction.phase === 'sequential_turns' && containerAuction.queue[containerAuction.currentQueueStep]?.participant?.isPlayer;
                            const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
                            const isBlockedByLimit = !isOpened && isLimitReached;

                            let borderClass = 'border border-slate-800 hover:border-slate-700 bg-slate-900/80';
                            if (isOpened) {
                              borderClass = isPlayerOwner
                                ? 'border-2 border-cyan-400 shadow-lg shadow-cyan-500/20 bg-slate-900'
                                : 'border border-slate-800/80 bg-slate-950/60 opacity-80';
                            } else if (isBlockedByLimit) {
                              borderClass = 'border border-slate-800/80 bg-slate-950/40 opacity-50 cursor-not-allowed';
                            } else if (isPlayerTurnNow) {
                              borderClass = 'border-2 border-amber-400 ring-2 ring-amber-400/30 bg-slate-900 hover:scale-105 transition-all shadow-xl';
                            }

                            return (
                              <div
                                key={idx}
                                onClick={() => {
                                  if (isOpened) {
                                    setContainerAuction(prev => ({ ...prev, activeModalContainerIndex: idx, isDoorsOpen: true }));
                                  } else if (isBlockedByLimit) {
                                    sfx.playBuzzer?.();
                                    showPush('🚫 Лимит 2/2', 'Вы уже открыли максимум 2 контейнера за этот рейс!');
                                  } else if (isPlayerTurnNow) {
                                    playerPickContainer(idx);
                                  } else {
                                    showPush('Опечатан', 'Дождитесь своей очереди для вскрытия!');
                                  }
                                }}
                                className={\`rounded-2xl \${borderClass} p-3 flex flex-col justify-between transition-all \${isBlockedByLimit ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} relative overflow-hidden\`}
                              >
                                <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                                  <span className="font-bold text-slate-400">БОКС #{cont.number}</span>
                                  {isOpened ? (
                                    <span className={\`px-1.5 py-0.2 rounded text-[8px] font-black uppercase \${cont.car.type === 'jackpot' ? 'bg-amber-400 text-slate-950' : (cont.car.marketValue >= containerAuction.ticketPrice ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white')}\`}>
                                      {cont.car.type === 'jackpot' ? 'ДЖЕКПОТ' : (cont.car.marketValue >= containerAuction.ticketPrice ? 'ОКУП' : 'СЛИВ')}
                                    </span>
                                  ) : isBlockedByLimit ? (
                                    <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                                      Лимит 2/2
                                    </span>
                                  ) : (
                                    <span className={\`px-1.5 py-0.2 rounded text-[8px] font-bold \${isPlayerTurnNow ? 'bg-amber-400 text-slate-950 font-black animate-pulse' : 'bg-slate-800 text-slate-400'}\`}>
                                      {isPlayerTurnNow ? 'ДОСТУПЕН' : 'ОПЕЧАТАН'}
                                    </span>
                                  )}
                                </div>

                                {/* Внешний вид контейнера с гофрированным фоном */}
                                <div className={\`w-full aspect-[16/10] rounded-xl \${cont.theme?.color || 'bg-slate-700'} corrugated-bg border border-slate-950 p-2 flex flex-col justify-between shadow-inner relative overflow-hidden\`}>
                                  <div className="flex items-center justify-between text-[8px] font-mono text-white/80">
                                    <span>{cont.serial}</span>
                                    <span>20 FT</span>
                                  </div>
                                  <div className="text-center">
                                    {isOpened ? (
                                      <div className="w-full h-11 flex items-center justify-center p-0.5 car-card-preview-stage rounded-lg border border-slate-800/80 bg-slate-950/60 overflow-hidden shadow-inner">
                                        <CarVector car={cont.car} svg={cont.car.svg} color={cont.car.color} className="w-full h-full drop-shadow-md" />
                                      </div>
                                    ) : (
                                      <div className="text-2xl filter drop-shadow">📦</div>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between text-[7px] font-mono text-white/70">
                                    <span>{cont.theme?.name || 'Контейнер'}</span>
                                    <span>{isOpened ? 'ВСКРЫТ' : 'ПЛОМБА'}</span>
                                  </div>
                                </div>

                                <div className="mt-2 text-xs">
                                  <div className="flex items-center gap-1 text-[11px] truncate">
                                    <span>{owner ? owner.avatar : '🔒'}</span>
                                    <span className={\`font-bold truncate \${isPlayerOwner ? 'text-amber-400' : 'text-slate-300'}\`}>
                                      {owner ? (isPlayerOwner ? 'ВЫ' : (owner?.name ? owner.name.split(' ')[0] : 'Бот')) : 'Не выбран'}
                                    </span>
                                  </div>

                                  {isOpened && (
                                    <div className="mt-1">
                                      <div className="text-[10px] font-bold text-white truncate">{cont.car.fullName}</div>
                                      <div className="flex items-center justify-between text-[9px] font-mono mt-0.5">
                                        <span className="text-slate-400">Оценка:</span>
                                        <span className="font-bold text-white">{cont.car.marketValue.toLocaleString()} ₽</span>
                                      </div>
                                    </div>
                                  )}

                                  {!isOpened && isPlayerTurnNow && !isBlockedByLimit && (
                                    <div className="mt-2 py-1 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] text-center shadow transition animate-bounce">
                                      🎯 ВЫБРАТЬ ЭТОТ БОКС
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}`;

const newGridReplacement = `<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
                          {containerAuction.containers.map((cont, idx) => {
                            const isOpened = cont.isOpened;
                            const owner = cont.assignedTo;
                            const isPlayerOwner = Boolean(owner?.isPlayer);
                            const isPlayerTurnNow = containerAuction.phase === 'sequential_turns' && containerAuction.queue[containerAuction.currentQueueStep]?.participant?.isPlayer;
                            const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
                            const isBlockedByLimit = !isOpened && isLimitReached;

                            let borderClass = 'border border-slate-800 hover:border-slate-700 bg-slate-900/80';
                            if (isOpened) {
                              borderClass = isPlayerOwner
                                ? 'border-2 border-cyan-400 shadow-lg shadow-cyan-500/20 bg-slate-900'
                                : 'border border-slate-800/80 bg-slate-950/60 opacity-80';
                            } else if (isBlockedByLimit) {
                              borderClass = 'border border-slate-800/80 bg-slate-950/40 opacity-50 cursor-not-allowed';
                            } else if (isPlayerTurnNow) {
                              borderClass = 'border-2 border-amber-400 ring-2 ring-amber-400/30 bg-slate-900 hover:scale-105 transition-all shadow-xl';
                            }

                            return (
                              <div
                                key={idx}
                                onClick={() => {
                                  if (isOpened) {
                                    setContainerAuction(prev => ({ ...prev, activeModalContainerIndex: idx, isDoorsOpen: true }));
                                  } else if (isBlockedByLimit) {
                                    sfx.playBuzzer?.();
                                    showPush('🚫 Лимит 2/2', 'Вы уже открыли максимум 2 контейнера за этот рейс!');
                                  } else if (isPlayerTurnNow) {
                                    playerPickContainer(idx);
                                  } else {
                                    showPush('Опечатан', 'Дождитесь своей очереди для вскрытия!');
                                  }
                                }}
                                className={\`rounded-xl sm:rounded-2xl \${borderClass} p-2 sm:p-3 flex flex-col justify-between transition-all \${isBlockedByLimit ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} relative overflow-hidden\`}
                              >
                                <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono mb-1 sm:mb-1.5">
                                  <span className="font-bold text-slate-400">БОКС #{cont.number}</span>
                                  {isOpened ? (
                                    <span className={\`px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-black uppercase \${cont.car.type === 'jackpot' ? 'bg-amber-400 text-slate-950' : (cont.car.marketValue >= containerAuction.ticketPrice ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white')}\`}>
                                      {cont.car.type === 'jackpot' ? 'ДЖЕКПОТ' : (cont.car.marketValue >= containerAuction.ticketPrice ? 'ОКУП' : 'СЛИВ')}
                                    </span>
                                  ) : isBlockedByLimit ? (
                                    <span className="px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                                      Лимит 2/2
                                    </span>
                                  ) : (
                                    <span className={\`px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-bold \${isPlayerTurnNow ? 'bg-amber-400 text-slate-950 font-black animate-pulse' : 'bg-slate-800 text-slate-400'}\`}>
                                      {isPlayerTurnNow ? 'ДОСТУПЕН' : 'ОПЕЧАТАН'}
                                    </span>
                                  )}
                                </div>

                                {/* Внешний вид контейнера с гофрированным фоном (адаптивный для 2 колонок на смартфонах) */}
                                <div className={\`w-full aspect-[16/10] rounded-lg sm:rounded-xl \${cont.theme?.color || 'bg-slate-700'} corrugated-bg border border-slate-950 p-1.5 sm:p-2 flex flex-col justify-between shadow-inner relative overflow-hidden\`}>
                                  <div className="flex items-center justify-between text-[7px] sm:text-[8px] font-mono text-white/80">
                                    <span className="truncate max-w-[65%]">{cont.serial}</span>
                                    <span>20 FT</span>
                                  </div>
                                  <div className="text-center py-0.5">
                                    {isOpened ? (
                                      <div className="w-full h-8 sm:h-11 flex items-center justify-center p-0.5 car-card-preview-stage rounded-md sm:rounded-lg border border-slate-800/80 bg-slate-950/60 overflow-hidden shadow-inner">
                                        <CarVector car={cont.car} svg={cont.car.svg} color={cont.car.color} className="w-full h-full drop-shadow-md" />
                                      </div>
                                    ) : (
                                      <div className="text-xl sm:text-2xl filter drop-shadow">📦</div>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between text-[6px] sm:text-[7px] font-mono text-white/70">
                                    <span className="truncate max-w-[65%]">{cont.theme?.name || 'Контейнер'}</span>
                                    <span>{isOpened ? 'ВСКРЫТ' : 'ПЛОМБА'}</span>
                                  </div>
                                </div>

                                <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs">
                                  <div className="flex items-center gap-1 text-[9px] sm:text-[11px] truncate">
                                    <span>{owner ? owner.avatar : '🔒'}</span>
                                    <span className={\`font-bold truncate \${isPlayerOwner ? 'text-amber-400' : 'text-slate-300'}\`}>
                                      {owner ? (isPlayerOwner ? 'ВЫ' : (owner?.name ? owner.name.split(' ')[0] : 'Бот')) : 'Не выбран'}
                                    </span>
                                  </div>

                                  {isOpened && (
                                    <div className="mt-1">
                                      <div className="text-[9px] sm:text-[10px] font-bold text-white truncate">{cont.car.fullName}</div>
                                      <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono mt-0.5">
                                        <span className="text-slate-400">Оценка:</span>
                                        <span className="font-bold text-white">{cont.car.marketValue.toLocaleString()} ₽</span>
                                      </div>
                                    </div>
                                  )}

                                  {!isOpened && isPlayerTurnNow && !isBlockedByLimit && (
                                    <div className="mt-1.5 sm:mt-2 py-1 px-1 sm:px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[8px] sm:text-[10px] text-center shadow transition animate-bounce leading-tight">
                                      🎯 ВЫБРАТЬ
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}`;

if (!code.includes(oldGridPattern)) {
  console.error('ERROR: oldGridPattern not found in code!');
  process.exit(1);
}
code = code.replace(oldGridPattern, newGridReplacement);
console.log('✓ Grid replaced successfully with 2-column mobile layout');

// 3. Extract the detail modal block and place it outside containerAuction.isOpen
const oldModalBlockStart = code.indexOf('{/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}');
const oldModalBlockEnd = code.indexOf('})()', oldModalBlockStart) + 4;

if (oldModalBlockStart === -1 || oldModalBlockEnd === -1) {
  console.error('ERROR: Could not find modal block start/end!');
  process.exit(1);
}

const modalBlockContent = code.slice(oldModalBlockStart, oldModalBlockEnd);

// Check what the modal block contains
console.log('Extracted modal block length:', modalBlockContent.length);

// Also look at the closing of containerAuction.isOpen
const containerAuctionClose = `                </div>
              </div>
            )}`;

const closeIdx = code.indexOf(containerAuctionClose, oldModalBlockEnd);
if (closeIdx === -1) {
  console.error('ERROR: Could not find containerAuctionClose!');
  process.exit(1);
}

// Remove old modal block from inside the scroll container
// Replace oldModalBlock with empty string
code = code.slice(0, oldModalBlockStart) + code.slice(oldModalBlockEnd);

// Find containerAuctionClose again after removal
const newCloseIdx = code.indexOf(containerAuctionClose);
if (newCloseIdx === -1) {
  console.error('ERROR: Could not find containerAuctionClose after modal extraction!');
  process.exit(1);
}

// Prepare the new root-level modal with z-[70] and independent viewport centering
const newModalJSX = `

            {/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК (ПОВЕРХ ВСЕХ ЭКРАНОВ БЕЗ НЕОБХОДИМОСТИ СКРОЛЛА) */}
            {containerAuction.isOpen && containerAuction.activeModalContainerIndex !== null && (() => {
              const cont = containerAuction.containers[containerAuction.activeModalContainerIndex];
              if (!cont) return null;
              const delta = cont.car.marketValue - containerAuction.ticketPrice;
              const isProfit = delta >= 0;
              const sign = isProfit ? '+' : '';
              const isPlayerCar = Boolean(cont?.assignedTo?.isPlayer);

              return (
                <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto">
                  <div className="w-full max-w-lg bg-[#0e1628] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative max-h-[94vh] my-auto">

                    {/* ШАПКА ДОСМОТРА */}
                    <div className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{cont.assignedTo ? (cont.assignedTo.avatar || '📦') : '📦'}</span>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase">КОНТЕЙНЕР #{cont.number} ({cont.serial})</div>
                          <div className="text-xs font-black text-white">{cont.assignedTo ? (cont.assignedTo.name || 'Не назначен') : 'Не назначен'}</div>
                        </div>
                      </div>
                      {containerAuction.phase !== 'overflow_lock' && (
                        <button
                          onClick={() => setContainerAuction(prev => ({ ...prev, activeModalContainerIndex: null }))}
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* 3D СТВОРКИ И АВТОМОБИЛЬ */}
                    <div className="p-3 sm:p-5 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-[#0b101e] to-slate-950 relative overflow-y-auto custom-scrollbar flex-1 min-h-0">

                      <div className="w-full max-w-sm h-32 sm:h-40 car-card-preview-stage rounded-2xl flex items-center justify-center p-2 z-10 border border-slate-700/60 shadow-xl overflow-hidden relative">
                        <CarVector car={cont.car} svg={cont.car.svg} color={cont.car.color} className="w-full h-full drop-shadow-2xl" />
                      </div>

                      {/* Бейджи */}
                      <div className="mt-2.5 flex items-center gap-1.5 flex-wrap justify-center z-10 text-[9px] sm:text-[10px]">
                        <span className={\`px-2.5 py-0.5 rounded-full font-black uppercase \${cont.car.type === 'jackpot' ? 'bg-amber-400 text-slate-950 animate-pulse' : (isProfit ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white')}\`}>
                          {cont.car.type === 'jackpot' ? '🔥 СУПЕР-ДЖЕКПОТ' : (isProfit ? \`ОКУП (\${sign}\${delta.toLocaleString()} ₽)\` : \`В МИНУС (\${delta.toLocaleString()} ₽)\`)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          Состояние: {cont.car.condition}%
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-black text-white mt-1.5 sm:mt-2 text-center z-10">{cont.car.fullName}</h3>
                      <p className="text-[10px] sm:text-[11px] text-slate-400 text-center max-w-sm mt-0.5 z-10">{cont.car.desc}</p>

                      {/* ЦЕННЫЙ ЛУТ В БАГАЖНИКЕ */}
                      {cont.car.trunkLoot && (
                        <div className="mt-2 p-2 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-2 text-xs text-amber-300 max-w-sm w-full shadow z-10">
                          <span className="text-base">🎁</span>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[10px] sm:text-[11px] truncate">В багажнике найден ценный предмет!</div>
                            <div className="text-[9px] sm:text-[10px] text-slate-300 truncate">{cont.car?.trunkLoot?.name || 'Предмет'} (+{(cont.car?.trunkLoot?.value || 0).toLocaleString()} ₽)</div>
                          </div>
                        </div>
                      )}

                      {/* Финансовая сводка */}
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full max-w-sm mt-2 sm:mt-3 bg-slate-900/90 border border-slate-800 p-2 sm:p-2.5 rounded-xl text-center z-10">
                        <div>
                          <div className="text-[8px] uppercase text-slate-400 font-bold">Взнос</div>
                          <div className="text-[11px] sm:text-xs font-mono font-bold text-slate-300">{(containerAuction.ticketPrice || 800000).toLocaleString()} ₽</div>
                        </div>
                        <div className="border-x border-slate-800">
                          <div className="text-[8px] uppercase text-slate-400 font-bold">Оценка авто</div>
                          <div className="text-[11px] sm:text-xs font-mono font-black text-amber-400">{cont.car.marketValue.toLocaleString()} ₽</div>
                        </div>
                        <div>
                          <div className="text-[8px] uppercase text-slate-400 font-bold">Итог</div>
                          <div className={\`text-[11px] sm:text-xs font-mono font-black \${isProfit ? 'text-emerald-400' : 'text-rose-400'}\`}>
                            {sign}{delta.toLocaleString()} ₽
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* БЛОКИРУЮЩИЙ РАЗДЕЛ: ГАРАЖ ПЕРЕПОЛНЕН (3 ОБЯЗАТЕЛЬНЫХ ВАРИАНТА) */}
                    {containerAuction.phase === 'overflow_lock' && isPlayerCar ? (
                      <div className="p-3 sm:p-4 bg-slate-900 border-t border-amber-500/50 space-y-2.5 shrink-0">
                        <div className="flex items-center gap-2 text-rose-400">
                          <i className="fa-solid fa-triangle-exclamation text-base animate-bounce"></i>
                          <div>
                            <div className="text-xs font-black uppercase text-white">Внимание: Ваш гараж переполнен!</div>
                            <div className="text-[10px] text-slate-400">
                              Занято {garage.length} из {player.garageCapacity} мест. Выберите обязательное действие для автомобиля:
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 pt-0.5">
                          {/* Вариант 1: Сдать перекупам в порту */}
                          <button
                            onClick={() => resolveGarageOverflowChoice('sell')}
                            className="p-2 sm:p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-left transition flex flex-col justify-between gap-1 group"
                          >
                            <div className="text-[9px] sm:text-[10px] font-bold text-amber-400 uppercase">Сдать перекупам</div>
                            <div className="text-[11px] sm:text-xs font-mono font-black text-emerald-400">
                              {Math.round(cont.car.marketValue * 0.75).toLocaleString()} ₽
                            </div>
                            <div className="text-[8px] sm:text-[9px] text-slate-400">Выкуп за 75% на месте сразу в кэш</div>
                          </button>

                          {/* Вариант 2: Купить место в гараже */}
                          <button
                            onClick={() => resolveGarageOverflowChoice('expand')}
                            disabled={player.hasClaimedFreeGarageExpansion && player.cash < nextExpandCost}
                            className={\`p-2 sm:p-2.5 rounded-xl border text-left transition flex flex-col justify-between gap-1 \${player.hasClaimedFreeGarageExpansion && player.cash < nextExpandCost ? 'bg-slate-950/50 border-slate-800 opacity-60 cursor-not-allowed' : 'bg-slate-950 hover:bg-slate-800 border-slate-700 hover:border-cyan-400'}\`}
                          >
                            <div className="text-[9px] sm:text-[10px] font-bold text-cyan-400 uppercase">Купить место дома</div>
                            <div className="text-[11px] sm:text-xs font-mono font-black text-white">
                              {!player.hasClaimedFreeGarageExpansion ? 'Бесплатно (+1)' : \`\${nextExpandCost.toLocaleString()} ₽\`}
                            </div>
                            <div className="text-[8px] sm:text-[9px] text-slate-400">Расширить гараж и припарковать</div>
                          </button>

                          {/* Вариант 3: Отправить на СВХ */}
                          <button
                            onClick={() => resolveGarageOverflowChoice('svh')}
                            className="p-2 sm:p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-indigo-400 text-left transition flex flex-col justify-between gap-1"
                          >
                            <div className="text-[9px] sm:text-[10px] font-bold text-indigo-400 uppercase">Склад СВХ в порту</div>
                            <div className="text-[11px] sm:text-xs font-mono font-black text-indigo-300">3 000 ₽ / день</div>
                            <div className="text-[8px] sm:text-[9px] text-slate-400">Хранить на портовом складе</div>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-2.5 sm:px-5 sm:py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
                        <span className="text-[10px] sm:text-[11px] text-slate-400 truncate max-w-[60%]">
                          {isPlayerCar ? '🎉 Автомобиль успешно направлен в ваш гараж!' : \`Выбор участника: \${cont.assignedTo?.name || ''}\`}
                        </span>
                        <button
                          onClick={advanceNextContainerQueueStep}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-md shrink-0"
                        >
                          Следующий по очереди →
                        </button>
                      </div>
                    )}

                  </div>
                </div>
              );
            })()`;

// Insert the new modal JSX right after containerAuctionClose
const insertionPoint = newCloseIdx + containerAuctionClose.length;
code = code.slice(0, insertionPoint) + newModalJSX + code.slice(insertionPoint);

console.log('✓ Modal moved to root level overlay');

// 4. Validate with Babel
const scriptMatch = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error('ERROR: Could not find <script type="text/babel"> in index.html!');
  process.exit(1);
}

try {
  const ast = parser.parse(scriptMatch[1], {
    sourceType: 'script',
    plugins: ['jsx']
  });
  console.log('✓ Babel AST parse successful! Statements count:', ast.program.body.length);
} catch (err) {
  console.error('Babel Parse Error:', err.message);
  console.error('Line:', err.loc ? err.loc.line : 'unknown');
  process.exit(1);
}

// 5. Write back with proper line endings
const finalOutput = isCRLF ? code.replace(/\n/g, '\r\n') : code;
fs.writeFileSync('index.html', finalOutput, 'utf8');
console.log('✓ Saved updated index.html successfully!');
