const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

console.log('Original content length:', content.length);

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

// 1. Boot save upgrade check (around line 5720)
const oldBootCheck = `        if (Array.isArray(parsedSave?.garage)) {
          parsedSave.garage = parsedSave.garage.map(c => {`;

const newBootCheck = `        if (parsedSave?.containerAuction) {
          const ca = parsedSave.containerAuction;
          const isOld = (ca.playerOpenedCount >= 2 && parsedSave.player?.day > (parsedSave.player?.lastContainerAuctionDay || 0)) ||
                        (ca.expireDay && parsedSave.player?.day > ca.expireDay);
          if (isOld) {
            ca.eventActive = false;
            ca.isOpen = false;
            ca.playerOpenedCount = 0;
            ca.containers = [];
            ca.queue = [];
            ca.phase = 'lottery';
            changed = true;
          }
        }
        if (Array.isArray(parsedSave?.garage)) {
          parsedSave.garage = parsedSave.garage.map(c => {`;

normContent = replaceExact(normContent, oldBootCheck, newBootCheck, 'bootSaveMigrationCheck');

// 2. useState for containerAuction (around line 8522)
const oldUseState = `            if (parsed?.containerAuction) {
              return {
                ...defaultState,
                ...parsed.containerAuction,
                manifest: parsed.containerAuction.manifest || defaultState.manifest,
                queue: Array.isArray(parsed.containerAuction.queue) ? parsed.containerAuction.queue : [],
                containers: Array.isArray(parsed.containerAuction.containers) ? parsed.containerAuction.containers : []
              };
            }`;

const newUseState = `            if (parsed?.containerAuction) {
              const ca = {
                ...defaultState,
                ...parsed.containerAuction,
                manifest: parsed.containerAuction.manifest || defaultState.manifest,
                queue: Array.isArray(parsed.containerAuction.queue) ? parsed.containerAuction.queue : [],
                containers: Array.isArray(parsed.containerAuction.containers) ? parsed.containerAuction.containers : []
              };
              const isOld = (ca.playerOpenedCount >= 2 && parsed.player?.day > (parsed.player?.lastContainerAuctionDay || 0)) ||
                            (ca.expireDay && parsed.player?.day > ca.expireDay);
              if (isOld) {
                ca.eventActive = false;
                ca.isOpen = false;
                ca.playerOpenedCount = 0;
                ca.containers = [];
                ca.queue = [];
                ca.phase = 'lottery';
              }
              return ca;
            }`;

normContent = replaceExact(normContent, oldUseState, newUseState, 'useStateContainerAuction');

// 3. openContainerAuctionTerminal (lines 9015-9055)
const oldOpenTerminal = `      function openContainerAuctionTerminal() {
        if (player.level < 5) {
          sfx.playBuzzer?.();
          showPush('Уровень заблокирован 🔒', 'Морской таможенный аукцион открывается строго с 5-го уровня игрока!');
          return;
        }

        // Если ивента еще нет, проверяем кулдаун (раз в 7 дней)
        if (!containerAuction.eventActive) {
          const lastDay = player.lastContainerAuctionDay || 0;
          const daysSince = player.day - lastDay;
          if (lastDay !== 0 && daysSince < 7) {
            const daysLeft = 7 - daysSince;
            sfx.playBuzzer?.();
            showPush('🚢 Рейс в пути', \`Рейс через \${daysLeft} дн. Контейнеровоз ещё в пути.\`);
            return;
          }

          // Выбираем рейс под текущий порт или Владивосток
          const manifest = CONTAINER_SHIPMENTS_TEMPLATES[0];
          const deadlineDay = player.day + 2;
          const deadlineHour = player.hour || 12;
          setContainerAuction(prev => ({
            ...prev,
            eventActive: true,
            portCity: manifest.portCity,
            portTitle: manifest.portTitle,
            expireDay: deadlineDay,
            expireHour: deadlineHour,
            manifest: manifest,
            ticketPrice: manifest.ticketPrice,
            totalPoolTarget: manifest.ticketPrice * 10,
            playerOpenedCount: 0
          }));
          setPlayer(p => ({ ...p, lastContainerAuctionDay: player.day }));
          showPush('🚢 РЕЙС ПРИБЫЛ!', \`В \${manifest.portTitle} (\${manifest.portCity}) прибыл контейнеровоз! У вас есть 48 часов, чтобы успеть.\`);
        }

        // Проверка: находится ли игрок в городе порта
        if (player.currentCity !== containerAuction.portCity) {
          setContainerAuction(prev => ({ ...prev, travelPromptModal: true }));
          return;
        }

        // Если игрок в порту — открываем терминал
        initContainerAuctionRound();
        setContainerAuction(prev => ({ ...prev, isOpen: true, travelPromptModal: false }));
        sfx.playTap?.();
      }`;

const newOpenTerminal = `      function openContainerAuctionTerminal() {
        if (player.level < 5) {
          sfx.playBuzzer?.();
          showPush('Уровень заблокирован 🔒', 'Морской таможенный аукцион открывается строго с 5-го уровня игрока!');
          return;
        }

        // Если игрок уже исчерпал лимит открытий за текущий рейс
        if (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) >= 2) {
          sfx.playBuzzer?.();
          const lastDay = player.lastContainerAuctionDay || containerAuction.expireDay || player.day;
          const daysLeft = Math.max(1, 7 - (player.day - lastDay));
          showPush('🚫 Лимит исчерпан (2/2)', \`Вы уже открыли максимум 2 контейнера за этот рейс. Контейнеровоз разгружен и готовится к отплытию. Следующий рейс ожидается через \${daysLeft} дн.\`);
          return;
        }

        // Если ивента еще нет, проверяем кулдаун (раз в 7 дней)
        if (!containerAuction.eventActive) {
          const lastDay = player.lastContainerAuctionDay || 0;
          const daysSince = player.day - lastDay;
          if (lastDay !== 0 && daysSince < 7) {
            const daysLeft = 7 - daysSince;
            sfx.playBuzzer?.();
            showPush('🚢 Рейс в пути', \`Рейс через \${daysLeft} дн. Контейнеровоз ещё в пути.\`);
            return;
          }

          // Выбираем рейс под текущий порт или Владивосток
          const manifest = CONTAINER_SHIPMENTS_TEMPLATES[0];
          const deadlineDay = player.day + 2;
          const deadlineHour = player.hour || 12;
          setContainerAuction(prev => ({
            ...prev,
            eventActive: true,
            portCity: manifest.portCity,
            portTitle: manifest.portTitle,
            expireDay: deadlineDay,
            expireHour: deadlineHour,
            manifest: manifest,
            ticketPrice: manifest.ticketPrice,
            totalPoolTarget: manifest.ticketPrice * 10,
            playerOpenedCount: 0,
            containers: [],
            queue: [],
            phase: 'lottery'
          }));
          setPlayer(p => ({ ...p, lastContainerAuctionDay: player.day }));
          showPush('🚢 РЕЙС ПРИБЫЛ!', \`В \${manifest.portTitle} (\${manifest.portCity}) прибыл контейнеровоз! У вас есть 48 часов, чтобы успеть.\`);
        }

        // Проверка: находится ли игрок в городе порта
        if (player.currentCity !== containerAuction.portCity) {
          setContainerAuction(prev => ({ ...prev, travelPromptModal: true }));
          return;
        }

        // Если игрок в порту — открываем терминал
        initContainerAuctionRound();
        setContainerAuction(prev => ({ ...prev, isOpen: true, travelPromptModal: false }));
        sfx.playTap?.();
      }`;

normContent = replaceExact(normContent, oldOpenTerminal, newOpenTerminal, 'openContainerAuctionTerminal');

// 4. nextDay check (lines 10894-10928)
const oldNextDayContainer = `        // 2.8. Проверка срока стоянки контейнеровоза в порту (48 часов)
        if (containerAuction.eventActive) {
          if (nextD > containerAuction.expireDay || (nextD === containerAuction.expireDay && player.hour >= containerAuction.expireHour)) {
            setContainerAuction(prev => ({ ...prev, eventActive: false, isOpen: false }));
            showPush('🚢 Рейс отплыл', \`Контейнеровоз в порту «\${containerAuction.portCity}» отплыл по расписанию.\`);
          }
        }

        // 2.9. Спавн контейнерного аукциона (с 5 ур., раз в 7–21 дней со случайным шансом)
        if (player.level >= 5 && !containerAuction.eventActive) {
          const daysSinceLast = nextD - (player.lastContainerAuctionDay || 0);
          if (daysSinceLast >= 7) {
            const shouldSpawn = daysSinceLast >= 21 || Math.random() < 0.35;
            if (shouldSpawn) {
              const manifest = CONTAINER_SHIPMENTS_TEMPLATES[Math.floor(Math.random() * CONTAINER_SHIPMENTS_TEMPLATES.length)];
              const deadlineDay = nextD + 2; // 48 часов
              const deadlineHour = player.hour || 12;

              setContainerAuction(prev => ({
                ...prev,
                eventActive: true,
                portCity: manifest.portCity,
                portTitle: manifest.portTitle,
                expireDay: deadlineDay,
                expireHour: deadlineHour,
                manifest: manifest,
                ticketPrice: manifest.ticketPrice,
                totalPoolTarget: manifest.ticketPrice * 10,
                phase: 'lottery'
              }));
              setPlayer(p => ({ ...p, lastContainerAuctionDay: nextD }));
              showPush('🚢 ТАМОЖЕННЫЙ КОНТЕЙНЕЙРОВОЗ!', \`В \${manifest.portTitle} (\${manifest.portCity}) прибыл рейс конфиската! У вас есть 48 часов на дорогу.\`, true);
            }
          }
        }`;

const newNextDayContainer = `        // 2.8. Проверка срока стоянки контейнеровоза в порту (48 часов) и отплытия после лимита
        let activeNow = containerAuction.eventActive;
        const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
        const isExpired = containerAuction.eventActive && (
          nextD > containerAuction.expireDay || 
          (nextD === containerAuction.expireDay && player.hour >= containerAuction.expireHour)
        );

        if (containerAuction.eventActive && (isExpired || isLimitReached)) {
          activeNow = false;
          setContainerAuction(prev => ({
            ...prev,
            eventActive: false,
            isOpen: false,
            playerOpenedCount: 0,
            containers: [],
            queue: [],
            phase: 'lottery',
            selectedContainerIndex: null,
            activeModalContainerIndex: null,
            wonCar: null
          }));
          if (isLimitReached) {
            showPush('🚢 Рейс завершён', \`Контейнеровоз в порту «\${containerAuction.portCity}» разгружен и отплыл. Порт готовится к следующему рейсу.\`);
          } else {
            showPush('🚢 Рейс отплыл', \`Контейнеровоз в порту «\${containerAuction.portCity}» отплыл по расписанию.\`);
          }
        }

        // 2.9. Спавн контейнерного аукциона (с 5 ур., каждые 7 дней гарантированно)
        if (player.level >= 5 && !activeNow) {
          const daysSinceLast = nextD - (player.lastContainerAuctionDay || 0);
          if (daysSinceLast >= 7) {
            const manifest = CONTAINER_SHIPMENTS_TEMPLATES[Math.floor(Math.random() * CONTAINER_SHIPMENTS_TEMPLATES.length)];
            const deadlineDay = nextD + 2; // 48 часов
            const deadlineHour = player.hour || 12;

            setContainerAuction(prev => ({
              ...prev,
              eventActive: true,
              portCity: manifest.portCity,
              portTitle: manifest.portTitle,
              expireDay: deadlineDay,
              expireHour: deadlineHour,
              manifest: manifest,
              ticketPrice: manifest.ticketPrice,
              totalPoolTarget: manifest.ticketPrice * 10,
              phase: 'lottery',
              playerOpenedCount: 0,
              containers: [],
              queue: [],
              selectedContainerIndex: null,
              activeModalContainerIndex: null,
              wonCar: null
            }));
            setPlayer(p => ({ ...p, lastContainerAuctionDay: nextD }));
            showPush('🚢 ТАМОЖЕННЫЙ КОНТЕЙНЕЙРОВОЗ!', \`В \${manifest.portTitle} (\${manifest.portCity}) прибыл рейс конфиската! У вас есть 48 часов на дорогу.\`, true);
          }
        }`;

normContent = replaceExact(normContent, oldNextDayContainer, newNextDayContainer, 'nextDayContainer');

// 5. Top bar button widget (lines 15850 to 15906)
const oldTopBarWidget = `                      {/* 2. ВИДЖЕТ ТАМОЖЕННОГО АУКЦИОНА КОНТЕЙНЕРОВ */}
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

const newTopBarWidget = `                      {/* 2. ВИДЖЕТ ТАМОЖЕННОГО АУКЦИОНА КОНТЕЙНЕРОВ */}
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

normContent = replaceExact(normContent, oldTopBarWidget, newTopBarWidget, 'topBarWidget');

// 6. Container auction modal lottery phase (lines 21499-21535)
const oldModalLottery = `                  {/* ЭТАП 1: ЖЕРЕБЬЕВКА */}
                  {containerAuction.phase === 'lottery' && (
                    <div className="bg-[#0b1224] border border-slate-800 rounded-3xl p-5 text-center space-y-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold">
                        <span>🎲</span> ЭТАП 1: ЖЕРЕБЬЕВКА ОЧЕРЕДНОСТИ ХОДОВ
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-black text-white">Тяните жетон очередности (1–10)!</h3>
                        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                          Все 10 участников вносят фиксированный взнос {(containerAuction.ticketPrice || 800000).toLocaleString()} ₽. Боксы выбираются строго по очереди.
                        </p>
                      </div>

                      {/* 10 жетонов */}
                      <div className="grid grid-cols-5 gap-2.5 max-w-md mx-auto py-2">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => drawContainerAuctionPlayerToken(i)}
                            className="aspect-square rounded-2xl border-2 border-dashed border-slate-700 hover:border-amber-400 bg-slate-900/90 hover:bg-amber-500/10 text-slate-300 hover:text-white flex flex-col items-center justify-center transition active:scale-95 group shadow"
                          >
                            <span className="text-lg group-hover:scale-110 transition-transform">🎟️</span>
                            <span className="text-[9px] font-mono font-bold mt-1 text-slate-400">#{i + 1}</span>
                          </button>
                        ))}
                      </div>

                      <div className="text-[11px] text-slate-400">
                        {player.perks?.auctioneer > 0 ? (
                          <span className="text-emerald-400 font-bold">
                            Навык «Аукционист» ур.{player.perks.auctioneer}: скидка -{player.perks.auctioneer * 5}% на взнос!
                          </span>
                        ) : (
                          'Кликните на любой закрытый жетон, чтобы оплатить взнос и вытянуть свой номер.'
                        )}
                      </div>
                    </div>
                  )}`;

const newModalLottery = `                  {/* ЭТАП 1: ЖЕРЕБЬЕВКА */}
                  {containerAuction.phase === 'lottery' && (
                    (containerAuction.playerOpenedCount || 0) >= 2 ? (
                      <div className="bg-[#0b1224] border border-amber-500/40 rounded-3xl p-6 text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center text-3xl mx-auto shadow-lg shadow-amber-500/10">
                          🚫
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-black text-white">Лимит рейса исчерпан (2/2)</h3>
                          <p className="text-xs text-slate-300 max-w-md mx-auto mt-1 leading-relaxed">
                            Вы уже открыли максимум 2 контейнера за этот рейс. Контейнеровоз разгружен и готовится к отплытию. Дождитесь следующего рейса!
                          </p>
                        </div>
                        <div className="pt-2 flex justify-center gap-3">
                          <button
                            onClick={() => setContainerAuction(prev => ({ ...prev, isOpen: false }))}
                            className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-lg transition active:scale-95"
                          >
                            Понятно, закрыть
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#0b1224] border border-slate-800 rounded-3xl p-5 text-center space-y-4">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold">
                          <span>🎲</span> ЭТАП 1: ЖЕРЕБЬЕВКА ОЧЕРЕДНОСТИ ХОДОВ
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-black text-white">Тяните жетон очередности (1–10)!</h3>
                          <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                            Все 10 участников вносят фиксированный взнос {(containerAuction.ticketPrice || 800000).toLocaleString()} ₽. Боксы выбираются строго по очереди.
                          </p>
                        </div>

                        {/* 10 жетонов */}
                        <div className="grid grid-cols-5 gap-2.5 max-w-md mx-auto py-2">
                          {Array.from({ length: 10 }).map((_, i) => (
                            <button
                              key={i}
                              onClick={() => drawContainerAuctionPlayerToken(i)}
                              className="aspect-square rounded-2xl border-2 border-dashed border-slate-700 hover:border-amber-400 bg-slate-900/90 hover:bg-amber-500/10 text-slate-300 hover:text-white flex flex-col items-center justify-center transition active:scale-95 group shadow"
                            >
                              <span className="text-lg group-hover:scale-110 transition-transform">🎟️</span>
                              <span className="text-[9px] font-mono font-bold mt-1 text-slate-400">#{i + 1}</span>
                            </button>
                          ))}
                        </div>

                        <div className="text-[11px] text-slate-400">
                          {player.perks?.auctioneer > 0 ? (
                            <span className="text-emerald-400 font-bold">
                              Навык «Аукционист» ур.{player.perks.auctioneer}: скидка -{player.perks.auctioneer * 5}% на взнос!
                            </span>
                          ) : (
                            'Кликните на любой закрытый жетон, чтобы оплатить взнос и вытянуть свой номер.'
                          )}
                        </div>
                      </div>
                    )
                  )}`;

normContent = replaceExact(normContent, oldModalLottery, newModalLottery, 'modalLottery');

// 7. Modal completed phase buttons (hide "Перейти к новой партии" when playerOpenedCount >= 2)
const oldCompletedButtons = `                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => initContainerAuctionRound()}
                              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition border border-slate-700"
                            >
                              Перейти к новой партии
                            </button>
                            <button
                              onClick={() => setContainerAuction(prev => ({ ...prev, isOpen: false }))}
                              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition shadow-lg"
                            >
                              Завершить аукцион
                            </button>
                          </div>`;

const newCompletedButtons = `                          <div className="flex items-center gap-2 shrink-0">
                            {(containerAuction.playerOpenedCount || 0) < 2 && (
                              <button
                                onClick={() => initContainerAuctionRound()}
                                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition border border-slate-700"
                              >
                                Перейти к новой партии
                              </button>
                            )}
                            <button
                              onClick={() => setContainerAuction(prev => ({ ...prev, isOpen: false }))}
                              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition shadow-lg"
                            >
                              Завершить аукцион
                            </button>
                          </div>`;

normContent = replaceExact(normContent, oldCompletedButtons, newCompletedButtons, 'completedButtons');

// Restore CRLF
const finalContent = normContent.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('Successfully wrote updated index.html! New length:', finalContent.length);
