const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(targetFile, 'utf8');

// Strip BOM if present
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

console.log('Original content length:', content.length);
let changesCount = 0;

function safeReplace(target, replacement, description) {
  const isCRLF = content.includes('\r\n');
  const targetFormatted = target.replace(/\r?\n/g, isCRLF ? '\r\n' : '\n');
  const replacementFormatted = replacement.replace(/\r?\n/g, isCRLF ? '\r\n' : '\n');

  if (!content.includes(targetFormatted)) {
    console.error('Target not found for: ' + description);
    process.exit(1);
  }
  const count = content.split(targetFormatted).length - 1;
  if (count > 1) {
    console.warn(`Warning: Target occurs ${count} times for: ${description}. Replacing first occurrence.`);
  }
  content = content.replace(targetFormatted, replacementFormatted);
  changesCount++;
  console.log(`✓ [${changesCount}] Applied: ${description}`);
}

// =========================================================================
// 1. CALL CRASH FIX: answerIncomingCall + handleAnswerIncomingCall
// =========================================================================

// Replace answerIncomingCall declaration around line 10611
const oldAnswerIncomingCall = `      const answerIncomingCall = useCallback(() => {
        sfx.playTap();
        sfx.stopRingtone?.();
        if (incomingCallTimerRef.current) {
          clearTimeout(incomingCallTimerRef.current);
          incomingCallTimerRef.current = null;
        }
        setIncomingCall(prev => prev ? ({ ...prev, isAnswered: true }) : null);
      }, []);`;

const newAnswerIncomingCall = `      const handleAnswerIncomingCall = useCallback(() => {
        if (!incomingCall) return;
        if (sfx?.stopRingtone) sfx.stopRingtone();
        if (sfx?.playTap) sfx.playTap();
        if (incomingCallTimerRef.current) {
          clearTimeout(incomingCallTimerRef.current);
          incomingCallTimerRef.current = null;
        }
        setIncomingCall(prev => prev ? ({ ...prev, isAnswered: true }) : null);
      }, [incomingCall]);
      const answerIncomingCall = handleAnswerIncomingCall;`;

safeReplace(oldAnswerIncomingCall, newAnswerIncomingCall, 'Declare handleAnswerIncomingCall and alias answerIncomingCall');

// Replace button onClick in IncomingCallModal around line 16733
const oldAnswerButton = `                    <button
                      onClick={answerIncomingCall}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50"
                    >
                      <i className="fa-solid fa-phone-volume"></i>
                      <span>Ответить</span>
                    </button>`;

const newAnswerButton = `                    <button
                      onClick={() => {
                        if (typeof answerIncomingCall === 'function') answerIncomingCall();
                        else if (typeof handleAnswerIncomingCall === 'function') handleAnswerIncomingCall();
                      }}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50"
                    >
                      <i className="fa-solid fa-phone-volume"></i>
                      <span>Ответить</span>
                    </button>`;

safeReplace(oldAnswerButton, newAnswerButton, 'Safe invocation on answer incoming call button');


// =========================================================================
// 2. EXPLOIT FIX: 50M Farm exploit on "Сдать авто перекупам"
// =========================================================================

// Declare isInstantSelling state and handleInstantSellToWholesale around line 10390
const oldSellAuctionCarInstant = `      function sellAuctionCarInstant(car) {
        if (isActionLocked || !car || car.isSold) return;
        setIsActionLocked(true);
        car.isSold = true;

        const trunkBonus = car.trunkLoot ? car.trunkLoot.value : 0;
        const instantCash = Math.round(car.marketValue * 0.75) + trunkBonus;
        setPlayer(p => ({ ...p, cash: p.cash + instantCash }));
        addBankRecord('income', \`Экспресс-сдача с аукциона: \${car.fullName}\${trunkBonus > 0 ? ' (+ лут из багажника)' : ''}\`, instantCash, 'car_sale');
        sfx.playCash();
        showPush('Продано на месте!', \`Перекупы у ворот гаражей выкупили авто за \${instantCash.toLocaleString()} ₽ наличными!\`);

        // Закрытие окна и очистка состояния находки
        setGarageAuctionModal(false);
        setGarageAuctionResult(null);
        setTimeout(() => setIsActionLocked(false), 500);
      }`;

const newSellAuctionCarInstant = `      const [isInstantSelling, setIsInstantSelling] = useState(false);
      const isInstantSellingRef = useRef(false);

      const handleInstantSellToWholesale = (car) => {
        if (isInstantSelling || isInstantSellingRef.current || !car || car.isSold) return;
        setIsInstantSelling(true);
        isInstantSellingRef.current = true;
        car.isSold = true;

        const payout = Math.round((car.currentValue || car.marketValue || car.govPrice || 50000) * 0.8);

        // 1. Начисляем баланс строго 1 раз
        setPlayer(prev => ({
          ...prev,
          cash: (prev.cash || 0) + payout
        }));

        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`Сдача перекупам у ворот: \${car.fullName || car.name || 'Автомобиль'}\`, payout, 'car_sale');
        }

        // 2. Закрываем модалку и сбрасываем награду бокса
        if (typeof showToast === 'function') {
          showToast('Сделка у ворот', \`Автомобиль сдан перекупам за \${payout.toLocaleString()} ₽\`, 'success');
        } else {
          showPush('Сделка у ворот', \`Автомобиль сдан перекупам за \${payout.toLocaleString()} ₽\`);
        }
        if (sfx?.playCash) sfx.playCash();

        // 3. Закрываем окно результата аукциона
        setTimeout(() => {
          if (typeof setShowBarnResultModal === 'function') setShowBarnResultModal(false);
          setGarageAuctionModal(false);
          setGarageAuctionResult(null);
          setIsInstantSelling(false);
          isInstantSellingRef.current = false;
        }, 150);
      };
      const sellAuctionCarInstant = handleInstantSellToWholesale;
      const setShowBarnResultModal = (val) => {
        setGarageAuctionModal(val);
        if (!val) setGarageAuctionResult(null);
      };`;

safeReplace(oldSellAuctionCarInstant, newSellAuctionCarInstant, 'Anti-spam protection and 80% payout in handleInstantSellToWholesale');

// Replace auction result modal sell button around line 24451
const oldAuctionResultButton = `                                <button
                                  onClick={() => sellAuctionCarInstant(garageAuctionResult.car)}
                                  disabled={isActionLocked}
                                  className={\`w-full py-2.5 rounded-xl font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5 \${isActionLocked
                                    ? 'opacity-50 pointer-events-none cursor-not-allowed bg-slate-800 text-slate-500'
                                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 active:scale-95'
                                    }\`}
                                >
                                  <i className="fa-solid fa-handshake"></i> {isActionLocked ? 'Продажа...' : \`Сдать перекупам за \${Math.round(garageAuctionResult.val * 0.75 + (garageAuctionResult.car?.trunkLoot ? garageAuctionResult.car.trunkLoot.value : 0)).toLocaleString()} ₽\`}
                                </button>`;

const newAuctionResultButton = `                                <button
                                  onClick={() => {
                                    if (typeof handleInstantSellToWholesale === 'function') handleInstantSellToWholesale(garageAuctionResult.car);
                                    else if (typeof sellAuctionCarInstant === 'function') sellAuctionCarInstant(garageAuctionResult.car);
                                  }}
                                  disabled={isInstantSelling || isActionLocked}
                                  className={\`w-full py-2.5 rounded-xl font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5 \${(isInstantSelling || isActionLocked)
                                    ? 'opacity-50 pointer-events-none cursor-not-allowed bg-slate-800 text-slate-500'
                                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 active:scale-95'
                                    }\`}
                                >
                                  <i className="fa-solid fa-handshake"></i> {isInstantSelling ? 'Продажа...' : \`Сдать авто перекупам за \${Math.round((garageAuctionResult.car?.currentValue || garageAuctionResult.car?.marketValue || garageAuctionResult.car?.govPrice || garageAuctionResult.val || 50000) * 0.8).toLocaleString()} ₽\`}
                                </button>`;

safeReplace(oldAuctionResultButton, newAuctionResultButton, 'Disable and update button in garage auction result modal');


// =========================================================================
// 3. CONTAINER CAR FIX: seller object stub and safe optional chaining
// =========================================================================

// In generateContainerCar around line 8361, add default seller
const oldContainerCarGen = `        specialTag: 'Контейнерный конфискат',
        isContainerCar: true,
        mods: {`;

const newContainerCarGen = `        specialTag: 'Контейнерный конфискат',
        isContainerCar: true,
        seller: {
          name: 'Таможенный терминал',
          type: 'СВХ / Конфискат',
          maxPatience: 5,
          patience: 5,
          stubbornness: 0,
          minFloorPct: 1,
          tricks: {}
        },
        mods: {`;

safeReplace(oldContainerCarGen, newContainerCarGen, 'Add default seller stub to container car generator');

// In garage useState initializer around line 10441
const oldGarageLoader = `                return {
                  ...car,
                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: customPrice,
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };`;

const newGarageLoader = `                const defaultSeller = {
                  name: car.isContainerCar ? 'Таможенный терминал' : (car.specialTag?.includes('Гараж') ? 'Аукцион «Кот в мешке»' : 'Частный продавец'),
                  type: car.isContainerCar ? 'СВХ / Конфискат' : 'Частник',
                  maxPatience: 5,
                  patience: 5,
                  stubbornness: 0,
                  minFloorPct: 1,
                  tricks: {}
                };
                return {
                  ...car,
                  seller: (car.seller && car.seller.name) ? car.seller : defaultSeller,
                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: customPrice,
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };`;

safeReplace(oldGarageLoader, newGarageLoader, 'Assign default seller to garage cars on localStorage load');

// Safe seller name lookup in market card around line 17826-17827
const oldSelectedCarSeller = `                      const sellerArch = selectedCar.seller?.type || selectedCar.seller?.archetype || 'Собственник';
                      const sellerName = selectedCar.seller?.name || 'Владелец';
                      const patienceCount = selectedCar.patience || selectedCar.seller?.maxPatience || 3;
                      const isHardBargain = (selectedCar.seller?.stubbornness || 50) > 60;`;

const newSelectedCarSeller = `                      const sellerArch = selectedCar?.seller?.type || selectedCar?.seller?.archetype || (selectedCar?.isContainerCar ? 'СВХ / Конфискат' : 'Собственник');
                      const sellerName = selectedCar?.seller?.name || (selectedCar?.isContainerCar ? 'Таможенный конфискат' : 'Частный продавец');
                      const patienceCount = selectedCar?.patience || selectedCar?.seller?.maxPatience || 3;
                      const isHardBargain = (selectedCar?.seller?.stubbornness || 50) > 60;`;

safeReplace(oldSelectedCarSeller, newSelectedCarSeller, 'Safe optional chaining for selectedCar seller in market');

// Safe seller name lookup around line 12454
const oldSellerName12454 = `const sellerName = activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Собственник');`;
const newSellerName12454 = `const sellerName = activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный конфискат' : 'Частный продавец');`;
safeReplace(oldSellerName12454, newSellerName12454, 'Safe sellerName fallback in line 12454');

// Safe seller name lookup in line 14962
const oldBlacklistToast = `showPush('🚫 ЧЁРНЫЙ СПИСОК!', \`Продавец \${activeCar?.seller?.name || 'Продавец'} заблокировал диалог!\`);`;
const newBlacklistToast = `showPush('🚫 ЧЁРНЫЙ СПИСОК!', \`Продавец \${activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный конфискат' : 'Частный продавец')} заблокировал диалог!\`);`;
safeReplace(oldBlacklistToast, newBlacklistToast, 'Safe seller name in blacklist toast');

// Safe seller in grandpa check in line 15043
const oldGrandpaCheck = `const isGrandpaSeller = (activeCar.seller?.type === 'Дедушка') || (activeCar.seller?.name || '').toLowerCase().includes('дедушк') || (activeCar.sellerArchetype === 'Дедушка');`;
const newGrandpaCheck = `const isGrandpaSeller = (activeCar?.seller?.type === 'Дедушка') || (activeCar?.seller?.name || '').toLowerCase().includes('дедушк') || (activeCar?.sellerArchetype === 'Дедушка');`;
safeReplace(oldGrandpaCheck, newGrandpaCheck, 'Safe optional chaining in grandpa seller check');

// Safe seller name in inspect view line 18313
const oldInspectSeller = `<div className="text-xs font-bold text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Владелец')}</div>`;
const newInspectSeller = `<div className="text-xs font-bold text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный конфискат' : 'Частный продавец')}</div>`;
safeReplace(oldInspectSeller, newInspectSeller, 'Safe seller name in inspect header');

// Safe seller name in chat lines 19426 and 19460
const oldChatSellerHeader = `<div className="font-black text-xs text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Владелец')}</div>`;
const newChatSellerHeader = `<div className="font-black text-xs text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный конфискат' : 'Частный продавец')}</div>`;
safeReplace(oldChatSellerHeader, newChatSellerHeader, 'Safe seller name in chat header');

const oldChatTyping = `<span>{activeCar?.seller?.name || 'Продавец'} печатает ответ...</span>`;
const newChatTyping = `<span>{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный конфискат' : 'Продавец')} печатает ответ...</span>`;
safeReplace(oldChatTyping, newChatTyping, 'Safe seller name in chat typing indicator');


// =========================================================================
// 4. RESTORE TRUNK & GLOVEBOX SEARCH: handleInspectTrunkAndGlovebox
// =========================================================================

// Declare showToast helper and handleInspectTrunkAndGlovebox in App around line 13315
const oldInspectTrunkAndCabin = `      const inspectTrunkAndCabin = () => {
        if (!activeCar || activeCar.trunkInspected) return;
        const isCarOwnedByPlayer = Boolean(activeCar.isOwned || garage.some(g => g.id === activeCar.id));
        if (!isCarOwnedByPlayer) {
          showPush('🔒 Доступ закрыт', 'Осмотр багажника доступен только после покупки автомобиля.');
          return;
        }
        const found = Math.random() < 0.15;
        let egg = null;
        if (found) {
          egg = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
        }
        setMarketCars(prev => prev.map(c => c.id === activeCar.id ? { ...c, trunkInspected: true, easterEgg: egg } : c));
        setActiveCar(prev => ({ ...prev, trunkInspected: true, easterEgg: egg }));
        if (egg) {
          sfx.playCash?.();
          showPush('🎁 Находка в авто!', \`Вы нашли артефакт: \${egg.title}!\`);
        } else {
          sfx.playTap?.();
          showPush('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного.');
        }
      };`;

const newInspectTrunkAndCabin = `      const showToast = useCallback((title, msg, type = 'info') => {
        showPush(title, msg, type === 'warning' || type === 'error');
      }, [showPush]);

      const handleInspectTrunkAndGlovebox = (car) => {
        if (!car) return;

        // Проверка: машина находится в гараже игрока
        const isOwned = Boolean(car.isOwned || (garage && garage.some(g => g.id === car.id)));
        if (!isOwned) {
          showToast('Доступ закрыт', 'Заглянуть в салон можно только после покупки авто!', 'warning');
          return;
        }

        if (car.interiorSearched || car.trunkInspected) {
          showToast('Пусто', 'Вы уже проверили багажник и бардачок этой машины.', 'info');
          return;
        }

        // Логика обнаружения пасхалки/предмета
        const drop = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];

        // Обновляем автомобиль в гараже
        setGarage(prev => prev.map(c => {
          if (c.id === car.id) {
            return {
              ...c,
              interiorSearched: true,
              trunkInspected: true,
              discoveredEasterEgg: drop,
              easterEgg: drop
            };
          }
          return c;
        }));

        if (activeCar && activeCar.id === car.id) {
          setActiveCar(prev => prev ? ({
            ...prev,
            interiorSearched: true,
            trunkInspected: true,
            discoveredEasterEgg: drop,
            easterEgg: drop
          }) : null);
        }

        if (drop.type === 'cash' || drop.cash) {
          const sum = drop.cash || drop.bonusPrice || 5000;
          setPlayer(p => ({ ...p, cash: (p.cash || 0) + sum }));
          showToast('Находка!', \`В бардачке найдено: \${drop.title} (+\${sum.toLocaleString()} ₽)!\`, 'success');
        } else {
          showToast('Находка!', \`Найдено: \${drop.title} (\${drop.desc})!\`, 'success');
        }
        if (sfx?.playSuccess) sfx.playSuccess();
        else if (sfx?.playCash) sfx.playCash();
      };
      const inspectTrunkAndCabin = () => handleInspectTrunkAndGlovebox(activeCar || selectedCar);`;

safeReplace(oldInspectTrunkAndCabin, newInspectTrunkAndCabin, 'Define showToast and handleInspectTrunkAndGlovebox');

// Update button in inspect screen around line 18384
const oldInspectScreenButton = `                          <button
                            onClick={inspectTrunkAndCabin}
                            disabled={!canInspectPhysicalCar}
                            className={\`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${canInspectPhysicalCar
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }\`}
                          >
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <span>Заглянуть в багажник и бардачок</span>
                          </button>`;

const newInspectScreenButton = `                          <button
                            onClick={() => handleInspectTrunkAndGlovebox(activeCar || selectedCar)}
                            disabled={!canInspectPhysicalCar}
                            className={\`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${canInspectPhysicalCar
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }\`}
                          >
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <span>Заглянуть в багажник и бардачок</span>
                          </button>`;

safeReplace(oldInspectScreenButton, newInspectScreenButton, 'Wire handleInspectTrunkAndGlovebox to inspection screen button');

// Add "Обыскать бардачок и багажник" button in Garage Workstation Panel D around line 20309
const oldGarageWorkstationActions = `                    {/* [БЛОК Д — Панель действий с автомобилем] */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => {
                          setActiveCarId(targetCar.id);
                          if (onClose) onClose();
                          navigateToApp('inspect');
                        }}
                        className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-2 shadow"
                      >
                        <i className="fa-solid fa-magnifying-glass text-amber-400"></i>
                        <span>Осмотр у капота / СТО</span>
                      </button>

                      <button
                        onClick={() => {
                          if (onClose) onClose();
                          scrapGarageCar(targetCar.id);
                        }}
                        className="py-3.5 px-5 bg-slate-950 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-500/60 text-slate-400 hover:text-rose-300 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition active:scale-95"
                      >
                        <i className="fa-solid fa-recycle text-amber-400"></i>
                        <span>Сдать в утиль / разборку (~{scrapValue.toLocaleString()} ₽)</span>
                      </button>
                    </div>`;

const newGarageWorkstationActions = `                    {/* [БЛОК Д — Панель действий с автомобилем] */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => {
                          setActiveCarId(targetCar.id);
                          if (onClose) onClose();
                          navigateToApp('inspect');
                        }}
                        className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-2 shadow"
                      >
                        <i className="fa-solid fa-magnifying-glass text-amber-400"></i>
                        <span>Осмотр у капота / СТО</span>
                      </button>

                      <button
                        onClick={() => handleInspectTrunkAndGlovebox(targetCar || activeCar || selectedCar)}
                        className={\`flex-1 py-3.5 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow \${(targetCar.interiorSearched || targetCar.trunkInspected)
                          ? 'bg-slate-950/70 border border-slate-800 text-slate-400 cursor-default'
                          : 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                          }\`}
                      >
                        <i className={\`fa-solid \${(targetCar.interiorSearched || targetCar.trunkInspected) ? 'fa-check text-emerald-400' : 'fa-box-open text-amber-400'}\`}></i>
                        <span>{(targetCar.interiorSearched || targetCar.trunkInspected) ? 'Бардачок и багажник обысканы' : 'Обыскать бардачок и багажник'}</span>
                      </button>

                      <button
                        onClick={() => {
                          if (onClose) onClose();
                          scrapGarageCar(targetCar.id);
                        }}
                        className="py-3.5 px-5 bg-slate-950 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-500/60 text-slate-400 hover:text-rose-300 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition active:scale-95"
                      >
                        <i className="fa-solid fa-recycle text-amber-400"></i>
                        <span>Сдать в утиль / разборку (~{scrapValue.toLocaleString()} ₽)</span>
                      </button>
                    </div>`;

safeReplace(oldGarageWorkstationActions, newGarageWorkstationActions, 'Add trunk and glovebox button to garage workstation');

// Also add "Бардачок" quick action button in garage car card in grid around line 20711
const oldCardActions = `                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        sfx.playTap();
                                        showPush('Цена сохранена', \`\${car.fullName}: \${Number(asking).toLocaleString()} ₽\`);
                                      }}
                                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-[10px] flex items-center gap-1 active:scale-95 transition shrink-0"
                                    >
                                      <i className="fa-solid fa-check"></i>
                                      <span>Сохранить</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); scrapGarageCar(car.id); }}
                                      className="px-2.5 py-1.5 bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/60 text-slate-400 hover:text-rose-300 rounded-xl text-[10px] active:scale-95 transition shrink-0"
                                      title="Сдать в утиль"
                                    >
                                      <i className="fa-solid fa-recycle"></i>
                                      <span>Утиль</span>
                                    </button>`;

const newCardActions = `                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        sfx.playTap();
                                        showPush('Цена сохранена', \`\${car.fullName}: \${Number(asking).toLocaleString()} ₽\`);
                                      }}
                                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-[10px] flex items-center gap-1 active:scale-95 transition shrink-0"
                                    >
                                      <i className="fa-solid fa-check"></i>
                                      <span>Сохранить</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleInspectTrunkAndGlovebox(car);
                                      }}
                                      className={\`px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 active:scale-95 transition shrink-0 \${(car.interiorSearched || car.trunkInspected)
                                        ? 'bg-slate-950 text-slate-500 border border-slate-800'
                                        : 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300'
                                        }\`}
                                      title={car.interiorSearched || car.trunkInspected ? 'Багажник и бардачок уже осмотрены' : 'Обыскать бардачок и багажник'}
                                    >
                                      <i className={\`fa-solid \${(car.interiorSearched || car.trunkInspected) ? 'fa-check text-emerald-400' : 'fa-box-open text-amber-400'}\`}></i>
                                      <span>{(car.interiorSearched || car.trunkInspected) ? 'Обыскано' : 'Бардачок'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); scrapGarageCar(car.id); }}
                                      className="px-2.5 py-1.5 bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/60 text-slate-400 hover:text-rose-300 rounded-xl text-[10px] active:scale-95 transition shrink-0"
                                      title="Сдать в утиль"
                                    >
                                      <i className="fa-solid fa-recycle"></i>
                                      <span>Утиль</span>
                                    </button>`;

safeReplace(oldCardActions, newCardActions, 'Add quick search button to garage car cards');

// Write out file without BOM
fs.writeFileSync(targetFile, content, 'utf8');
console.log(`Successfully applied all ${changesCount} fixes! New file length: ${content.length}`);
