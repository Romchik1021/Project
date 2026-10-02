const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

function normalize(str) {
  return str.replace(/\r\n/g, '\n');
}

let normContent = normalize(content);

function replaceExact(source, find, repl, name) {
  const normFind = normalize(find);
  const normRepl = normalize(repl);
  if (!source.includes(normFind)) {
    console.error(`FAIL: Could not find target for ${name}`);
    return source;
  }
  console.log(`SUCCESS: Replaced ${name}`);
  return source.replace(normFind, normRepl);
}

const oldTopBarWidget = `                      {/* 2. ВИДЖЕТ МОРСКИХ КОНТЕЙНЕРОВ (РАСПОЛОЖЕН МЕЖДУ НИМИ) */}
                      <div
                        onClick={() => { sfx.playTap(); openContainerAuctionTerminal(); }}
                        className={\`backdrop-blur-md p-3 rounded-2xl border shadow-lg flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.98] transition group \${containerAuction.eventActive
                          ? 'bg-gradient-to-r from-cyan-950/85 via-slate-900/90 to-blue-950/85 border-cyan-500/60 shadow-cyan-500/20 hover:border-cyan-400'
                          : 'bg-slate-900/80 border-slate-800/90 hover:border-cyan-500/40'
                          }\`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={\`w-9 h-9 rounded-xl border flex items-center justify-center text-sm shrink-0 transition-transform group-hover:scale-105 \${containerAuction.eventActive
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/30 animate-pulse'
                            : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'
                            }\`}>
                            <i className="fa-solid fa-ship"></i>
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span className="truncate">Контейнеры</span>
                              {player.level < 5 ? (
                                <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5 shrink-0">
                                  <i className="fa-solid fa-lock text-[7px]"></i> 5 ур.
                                </span>
                              ) : containerAuction.eventActive ? (
                                <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider animate-bounce shadow shrink-0">
                                  РЕЙС!
                                </span>
                              ) : ((player.lastContainerAuctionDay || 0) > 0 && (player.day - (player.lastContainerAuctionDay || 0) < 7)) ? (
                                <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                  {7 - (player.day - (player.lastContainerAuctionDay || 0))} дн.
                                </span>
                              ) : (
                                <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                  СВХ
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-cyan-300/80 truncate">
                              {containerAuction.eventActive
                                ? \`г. \${containerAuction.portCity} • 10 боксов\`
                                : ((player.lastContainerAuctionDay || 0) > 0 && (player.day - (player.lastContainerAuctionDay || 0) < 7))
                                  ? \`Рейс через \${7 - (player.day - (player.lastContainerAuctionDay || 0))} дн.\`
                                  : 'Морской порт: джекпоты и лут'}
                            </div>
                          </div>
                        </div>

                        {containerAuction.eventActive ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); sfx.playTap(); openContainerAuctionTerminal(); }}
                            className="py-1.5 px-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1 shadow-md shadow-cyan-900/30 active:scale-95 transition shrink-0 animate-pulse"
                          >
                            <span className="whitespace-nowrap">В порт</span>
                            <i className="fa-solid fa-arrow-right text-[10px]"></i>
                          </button>
                        ) : (
                          <div className="w-7 h-7 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center text-xs group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors shrink-0">
                            <i className="fa-solid fa-arrow-right"></i>
                          </div>
                        )}
                      </div>`;

const newTopBarWidget = `                      {/* 2. ВИДЖЕТ МОРСКИХ КОНТЕЙНЕРОВ (РАСПОЛОЖЕН МЕЖДУ НИМИ) */}
                      {(() => {
                        const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
                        const isEventReady = containerAuction.eventActive && !isLimitReached;
                        const daysSinceLast = player.day - (player.lastContainerAuctionDay || 0);
                        const daysLeft = Math.max(1, 7 - daysSinceLast);
                        const inCooldown = (player.lastContainerAuctionDay || 0) > 0 && daysSinceLast < 7;

                        return (
                          <div
                            onClick={() => { sfx.playTap(); openContainerAuctionTerminal(); }}
                            className={\`backdrop-blur-md p-3 rounded-2xl border shadow-lg flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.98] transition group \${isEventReady
                              ? 'bg-gradient-to-r from-cyan-950/85 via-slate-900/90 to-blue-950/85 border-cyan-500/60 shadow-cyan-500/20 hover:border-cyan-400'
                              : 'bg-slate-900/80 border-slate-800/90 hover:border-cyan-500/40'
                              }\`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={\`w-9 h-9 rounded-xl border flex items-center justify-center text-sm shrink-0 transition-transform group-hover:scale-105 \${isEventReady
                                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/30 animate-pulse'
                                : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'
                                }\`}>
                                <i className="fa-solid fa-ship"></i>
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                  <span className="truncate">Контейнеры</span>
                                  {player.level < 5 ? (
                                    <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded-full font-mono font-bold flex items-center gap-0.5 shrink-0">
                                      <i className="fa-solid fa-lock text-[7px]"></i> 5 ур.
                                    </span>
                                  ) : isEventReady ? (
                                    <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider animate-bounce shadow shrink-0">
                                      РЕЙС!
                                    </span>
                                  ) : isLimitReached ? (
                                    <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                      ЛИМИТ 2/2
                                    </span>
                                  ) : inCooldown ? (
                                    <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                      {daysLeft} дн.
                                    </span>
                                  ) : (
                                    <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                      СВХ
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-cyan-300/80 truncate">
                                  {isEventReady
                                    ? \`г. \${containerAuction.portCity} • 10 боксов\`
                                    : isLimitReached
                                      ? 'Лимит 2/2 открыт • Ожидание отплытия'
                                      : inCooldown
                                        ? \`Рейс через \${daysLeft} дн.\`
                                        : 'Морской порт: джекпоты и лут'}
                                </div>
                              </div>
                            </div>

                            {isEventReady ? (
                              <button
                                onClick={(e) => { e.stopPropagation(); sfx.playTap(); openContainerAuctionTerminal(); }}
                                className="py-1.5 px-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1 shadow-md shadow-cyan-900/30 active:scale-95 transition shrink-0 animate-pulse"
                              >
                                <span className="whitespace-nowrap">В порт</span>
                                <i className="fa-solid fa-arrow-right text-[10px]"></i>
                              </button>
                            ) : (
                              <div className="w-7 h-7 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center text-xs group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors shrink-0">
                                <i className="fa-solid fa-arrow-right"></i>
                              </div>
                            )}
                          </div>
                        );
                      })()}`;

normContent = replaceExact(normContent, oldTopBarWidget, newTopBarWidget, 'topBarWidgetExact');

// Restore CRLF
const finalContent = normContent.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('Successfully written index.html! Length:', finalContent.length);
