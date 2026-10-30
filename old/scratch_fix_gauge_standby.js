const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

function replaceExactlyOnce(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) {
    throw new Error(`Target not found for: ${label}`);
  }
  const nextIdx = str.indexOf(target, idx + target.length);
  if (nextIdx !== -1) {
    throw new Error(`Target found multiple times for: ${label}`);
  }
  return str.replace(target, replacement);
}

// 1. Remove the appended patch_gauge script at the end of index.html
const rogueScriptStart = '\n<script>\n// === АВТОМАТИЧЕСКИЙ ПАТЧ ТОЛЩИНОМЕРА (RD-700PRO) ===';
const rogueScriptEnd = '</script>\n</body>';
const sIdx = content.indexOf(rogueScriptStart);
if (sIdx !== -1) {
  const eIdx = content.indexOf(rogueScriptEnd, sIdx);
  if (eIdx !== -1) {
    const fullRogue = content.slice(sIdx, eIdx + '</script>'.length);
    content = content.replace(fullRogue, '');
    console.log('Removed rogue script at the bottom of index.html');
  }
}

// 2. Update finishPaintProbe in index.html to set isMeasured: true instead of immediate null
// Freelance return in finishPaintProbe:
const oldFreelanceClose = `            // Замер зафиксирован без спама в уведомления

            setPaintGame(null);
            return;`;

const newFreelanceClose = `            // Замер зафиксирован
            setPaintGame(g => g ? {
              ...g,
              measuredVal,
              isMeasured: true,
              isPutty,
              isRepaint,
              isFactory
            } : null);

            setTimeout(() => {
              setPaintGame(null);
            }, 1100);
            return;`;

content = replaceExactlyOnce(content, oldFreelanceClose, newFreelanceClose, 'Freelance probe completion');

// Regular probe completion in finishPaintProbe:
const oldRegularTarget = `          } catch (e) { }

          setPaintGame(null);
        } catch (err) {`;

const newRegularTarget = `          } catch (e) { }

          setPaintGame(g => g ? {
            ...g,
            measuredVal,
            isMeasured: true,
            isPutty,
            isRepaint,
            isFactory,
            displayVal
          } : null);

          setTimeout(() => {
            setPaintGame(null);
          }, 1100);
        } catch (err) {`;

content = replaceExactlyOnce(content, oldRegularTarget, newRegularTarget, 'Regular probe completion');

// 3. Update lcdBgClass in gauge render to NOT spoil before measurement
const oldLcdBgClass = `                const lcdBgClass = paintGame?.missMsg
                  ? 'putty-alert'
                  : isKorshun
                    ? 'korshun-screen'
                    : isPutty
                      ? 'putty-alert'
                      : isRepaint
                        ? 'second-paint'
                        : '';`;

const newLcdBgClass = `                const lcdBgClass = paintGame?.missMsg
                  ? 'putty-alert'
                  : paintGame?.isMeasured
                    ? (paintGame.isPutty ? 'putty-alert' : (paintGame.isRepaint ? 'second-paint' : (isKorshun ? 'korshun-screen' : '')))
                    : (isKorshun ? 'korshun-screen' : '');`;

content = replaceExactlyOnce(content, oldLcdBgClass, newLcdBgClass, 'lcdBgClass without spoiling before measurement');

// 4. Update the LCD display inside gauge render to show --- мкм and ОЖИДАНИЕ ПРИЖАТИЯ before probe
const oldLcdDisplay = `                      {/* Крупные цифры замера */}
                      <div className="py-1 text-center">
                        {paintGame?.missMsg ? (
                          <div className="space-y-1">
                            <div className="text-3xl font-mono font-black tracking-widest text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)] animate-pulse">
                              Err: TILT
                            </div>
                            <div className="text-[10px] font-mono font-bold text-rose-300 leading-tight">
                              ПЕРЕКОС ЩУПА / ПОВТОРИТЕ ЗАМЕР
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-baseline justify-center gap-1.5 text-4xl sm:text-5xl font-mono font-black tracking-wider text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]">
                              <span>{expectedVal}</span>
                              <span className="text-base font-bold text-slate-300">мкм</span>
                            </div>
                            <div className="pt-0.5">
                              {isFactory && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 shadow-sm inline-block">
                                  ● Заводской слой ✓
                                </span>
                              )}
                              {isRepaint && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-amber-950/80 text-amber-300 border border-amber-500/50 shadow-sm inline-block">
                                  ● Второй слой лака ⚠️
                                </span>
                              )}
                              {isPutty && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-rose-950/80 text-rose-300 border border-rose-500/50 shadow-sm inline-block animate-pulse">
                                  ● Шпатлёвка / Ремонт ❌
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>`;

const newLcdDisplay = `                      {/* Крупные цифры замера */}
                      <div className="py-1 text-center">
                        {paintGame?.missMsg ? (
                          <div className="space-y-1">
                            <div className="text-3xl font-mono font-black tracking-widest text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)] animate-pulse">
                              Err: TILT
                            </div>
                            <div className="text-[10px] font-mono font-bold text-rose-300 leading-tight">
                              ПЕРЕКОС ЩУПА / ПОВТОРИТЕ ЗАМЕР
                            </div>
                          </div>
                        ) : paintGame?.isMeasured ? (
                          <div className="space-y-1">
                            <div className="flex items-baseline justify-center gap-1.5 text-4xl sm:text-5xl font-mono font-black tracking-wider text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]">
                              <span>{paintGame.measuredVal || expectedVal}</span>
                              <span className="text-base font-bold text-slate-300">мкм</span>
                            </div>
                            <div className="pt-0.5">
                              {paintGame.isFactory && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 shadow-sm inline-block">
                                  ● Заводской слой ✓
                                </span>
                              )}
                              {paintGame.isRepaint && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-amber-950/80 text-amber-300 border border-amber-500/50 shadow-sm inline-block">
                                  ● Второй слой лака ⚠️
                                </span>
                              )}
                              {paintGame.isPutty && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black tracking-wider uppercase bg-rose-950/80 text-rose-300 border border-rose-500/50 shadow-sm inline-block animate-pulse">
                                  ● Шпатлёвка / Ремонт ❌
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1 py-1">
                            <div className="flex items-baseline justify-center gap-1.5 text-4xl sm:text-5xl font-mono font-black tracking-wider text-slate-500">
                              <span className="animate-pulse tracking-widest">---</span>
                              <span className="text-base font-bold text-slate-600">мкм</span>
                            </div>
                            <div className="pt-0.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-black/60 text-sky-400 border border-sky-500/40 inline-flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping"></span>
                                ПРИЖМИТЕ ДАТЧИК К ДЕТАЛИ
                              </span>
                            </div>
                          </div>
                        )}
                      </div>`;

content = replaceExactlyOnce(content, oldLcdDisplay, newLcdDisplay, 'LCD display with --- standby state');

// 5. Update gauge measure button to show measured state feedback
const oldMeasureBtn = `                    {/* КНОПКА ЗАМЕРА В СТИЛЕ КНОПКИ ETARI */}
                    <button
                      onClick={finishPaintProbe}
                      className={\`w-full py-3.5 \${btnClass} font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition select-none cursor-pointer\`}
                    >
                      <i className="fa-solid fa-hand-pointer text-sm"></i>
                      <span>Снять показание датчиком</span>
                    </button>`;

const newMeasureBtn = `                    {/* КНОПКА ЗАМЕРА В СТИЛЕ КНОПКИ ETARI */}
                    <button
                      onClick={paintGame?.isMeasured ? undefined : finishPaintProbe}
                      disabled={Boolean(paintGame?.isMeasured)}
                      className={\`w-full py-3.5 \${btnClass} font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition select-none \${paintGame?.isMeasured ? 'opacity-90 bg-emerald-600 text-white cursor-default' : 'cursor-pointer'}\`}
                    >
                      <i className={paintGame?.isMeasured ? 'fa-solid fa-check text-sm' : 'fa-solid fa-hand-pointer text-sm'}></i>
                      <span>{paintGame?.isMeasured ? \`Зафиксировано: \${paintGame.measuredVal || expectedVal} мкм\` : 'Снять показание датчиком'}</span>
                    </button>`;

content = replaceExactlyOnce(content, oldMeasureBtn, newMeasureBtn, 'Gauge measure button state');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully fixed gauge display standby state!');
