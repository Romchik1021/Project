const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

console.log('Original file length:', content.length);
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
  console.log('Removed BOM from start.');
}

// ----------------------------------------------------
// РАЗДЕЛ 1. БИБЛИОТЕКИ И ШЕРИНГ КАРТОЧКИ СДЕЛКИ
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 1: html2canvas и шеринг карточки ---');

// 1.1 Добавление скрипта html2canvas в <head>
if (!content.includes('html2canvas.min.js')) {
  const targetScript = '<script src="vendor/react.production.min.js"></script>';
  const replacementScript = '<script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>\n  <script src="vendor/react.production.min.js"></script>';
  if (content.includes(targetScript)) {
    content = content.replace(targetScript, replacementScript);
    console.log('✓ html2canvas подключен в <head>');
  } else {
    console.error('Не найден targetScript для html2canvas');
  }
} else {
  console.log('✓ html2canvas уже присутствует');
}

// 1.2 Добавление функции handleShareDealCard в тело компонента React
// Ищем место рядом с DealResultModal или другими share-хендлерами
if (!content.includes('handleShareDealCard')) {
  // Добавим функцию перед dealShareModal разметкой или перед return основного компонента
  const targetLocation = 'const buyCarFinal = (skipConfirm = false) => {';
  const shareDealCardFunc = `      const handleShareDealCard = async (dealModal) => {
        if (!dealModal) return;
        sfx.playTap?.();
        const cardEl = document.getElementById('shareDealCard');
        const timestamp = Date.now();
        const fileName = \`baryga_deal_\${timestamp}.png\`;
        const shareTitle = 'Улов в «Барыга: Автоимперия»';
        const shareText = 'Зацени мой навар с перепродажи тачки!';

        if (!cardEl || typeof html2canvas === 'undefined') {
          if (navigator.share) {
            navigator.share({ title: shareTitle, text: \`\${shareText}\\n🚗 \${dealModal.carName} • Навар: +\${dealModal.profit.toLocaleString()} ₽\` }).catch(() => {});
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(\`\${shareTitle}\\n\${shareText}\\n🚗 \${dealModal.carName} • Навар: +\${dealModal.profit.toLocaleString()} ₽\`).then(() => {
              showPush('Скопировано!', 'Текст сделки скопирован в буфер обмена.');
            }).catch(() => {});
          }
          return;
        }

        try {
          const canvas = await html2canvas(cardEl, { scale: 2, backgroundColor: '#090f1d', logging: false });
          canvas.toBlob(async (blob) => {
            if (!blob) return;

            // 1. Автосохранение: скачивание файла через скрытый тег <a>
            const blobUrl = URL.createObjectURL(blob);
            const downloadAnchor = document.createElement('a');
            downloadAnchor.href = blobUrl;
            downloadAnchor.download = fileName;
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            document.body.removeChild(downloadAnchor);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);

            // 2. Отправка в диалог: нативный navigator.share с передачей файла
            let file = null;
            try {
              file = new File([blob], fileName, { type: 'image/png' });
            } catch (e) {
              file = null;
            }

            if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
              try {
                await navigator.share({
                  files: [file],
                  title: shareTitle,
                  text: shareText
                });
                return;
              } catch (err) {
                // Пользователь отменил или закрыл окно шеринга
              }
            } else if (navigator.share) {
              try {
                await navigator.share({
                  title: shareTitle,
                  text: \`\${shareText}\\n🚗 \${dealModal.carName}\\n💵 Куплен: \${dealModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealModal.profit.toLocaleString()} ₽ (+\${dealModal.marginPct}%)\\n🏆 Ранг: \${dealModal.rank.title}\`
                });
                return;
              } catch (err) { }
            }

            showPush('💾 Карточка сохранена', \`Изображение \${fileName} сохранено на устройство!\`);
          }, 'image/png');
        } catch (err) {
          console.error('Ошибка экспорта карточки сделки:', err);
          if (navigator.share) {
            navigator.share({ title: shareTitle, text: \`\${shareText}\\n🚗 \${dealModal.carName}\` }).catch(() => {});
          }
        }
      };

      `;
  content = content.replace(targetLocation, shareDealCardFunc + targetLocation);
  console.log('✓ Функция handleShareDealCard внедрена в компонент');
}

// 1.3 Установка id="shareDealCard" на контейнер карточки
content = content.replace(
  '<div className="w-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-2xl shadow-amber-500/20 relative overflow-hidden text-center min-h-[390px]">',
  '<div id="shareDealCard" className="w-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-2xl shadow-amber-500/20 relative overflow-hidden text-center min-h-[390px]">'
);
console.log('✓ id="shareDealCard" установлен на контейнер карточки сделки');

// 1.4 Привязка handleShareDealCard к кнопкам шеринга
// Обновляем кнопку системного шеринга на вызов handleShareDealCard(dealShareModal)
const oldSysShareBtn = `{typeof navigator !== 'undefined' && navigator.share && (
                        <button
                          onClick={() => {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            navigator.share({ title: 'Улов перекупа', text: shareText, url: window.location.href }).catch(() => { });
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 active:scale-95 transition"
                          title="Системное меню «Поделиться»"
                        >
                          <i className="fa-solid fa-arrow-up-from-bracket"></i>
                        </button>
                      )}`;

const newSysShareBtn = `<button
                        type="button"
                        onClick={() => handleShareDealCard(dealShareModal)}
                        className="px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition shadow-lg shadow-amber-500/20"
                        title="Скачать и отправить карточку"
                      >
                        <i className="fa-solid fa-arrow-up-from-bracket"></i>
                        <span>Экспорт</span>
                      </button>`;

if (content.includes(oldSysShareBtn)) {
  content = content.replace(oldSysShareBtn, newSysShareBtn);
  console.log('✓ Кнопка системного экспорта обновлена с вызовом handleShareDealCard');
}

// ----------------------------------------------------
// РАЗДЕЛ 2 & 3. ГЛАВНЫЙ ЭКРАН И ExtraIncomeModal
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 3: ExtraIncomeModal стили и структура ---');
// Убедимся, что nav в ExtraIncomeModal имеет w-full overflow-hidden
content = content.replace(
  '<nav className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">',
  '<nav className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full overflow-hidden">'
);
console.log('✓ ExtraIncomeModal nav дополнен overflow-hidden');

// ----------------------------------------------------
// РАЗДЕЛ 4. ОСМОТР АВТОМОБИЛЯ И ЗАКРЫТИЕ ЭКСПЛОЙТА ФАРМА
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 4: Осмотр багажника и анти-эксплойт ---');

// 4.1 Обновление пула находок EASTER_EGGS_POOL и генератора наград
const oldEasterEggsPool = `    const EASTER_EGGS_POOL = [
      { id: 'sector_gaza', title: 'Кассета «Сектор Газа» в бардачке', desc: 'Раритет! Дает пассивный бонус +500 ₽ к продаже меломанам.', icon: 'fa-compact-disc', bonusPrice: 500 },
      { id: 'antifreeze', title: 'Баклажка «Сибирь -30°» в багажнике', desc: 'Фирменная синяя незамерзайка без запаха. Приятный бонус в дорогу.', icon: 'fa-bottle-water', bonusPrice: 300 },
      { id: 'service_book', title: 'Сервисная книжка из 90-х', desc: 'Записи о ТО с печатями! +10% к доверию покупателей.', icon: 'fa-book', bonusPrice: 1500 },
      { id: 'cool_plate', title: 'Блатной госномер: зеркалка О707ОО', desc: 'Козырный госномер! Можно оставить себе или выгодно продать.', icon: 'fa-id-card', bonusPrice: 15000 }
    ];`;

const newEasterEggsPool = `    const EASTER_EGGS_POOL = [
      { id: 'service_book', type: 'market_boost', pctBoost: 4, multiplier: 1.04, title: 'Сервисная книжка с чеками ТО', desc: 'Полная история обслуживания с отметками сервиса! Повышает рыночную стоимость авто на +4%.', icon: 'fa-book-bookmark' },
      { id: 'duplicate_key', type: 'market_boost', pctBoost: 2.5, multiplier: 1.025, title: 'Оригинальный дубликат ключа', desc: 'Второй заводской ключ с чипом иммобилайзера. Повышает цену авто на +2.5%.', icon: 'fa-key' },
      { id: 'stash_cash', type: 'cash', title: 'Заначка в подлокотнике', desc: 'Спрятанная пачка купюр от прошлого владельца. Пополняет ваш карман при покупке!', icon: 'fa-money-bill-wave' },
      { id: 'sector_gaza', type: 'cash', title: 'Кассета «Сектор Газа» и заначка', desc: 'Культовый раритет и забытые деньги в бардачке. Пополняет баланс при покупке!', icon: 'fa-compact-disc' }
    ];

    function generateEasterEggForCar(car) {
      if (!car) return null;
      const tier = String(car.tier || 'budget').toLowerCase();
      let cashMin = 3500, cashMax = 7000;
      if (tier === 'luxury' || tier === 'люкс' || (car.marketValue && car.marketValue > 2500000)) {
        cashMin = 40000;
        cashMax = 65000;
      } else if (tier === 'business' || tier === 'бизнес' || tier === 'comfort' || tier === 'комфорт' || (car.marketValue && car.marketValue > 800000)) {
        cashMin = 12000;
        cashMax = 25000;
      }
      const cashAmount = Math.round((cashMin + Math.random() * (cashMax - cashMin)) / 100) * 100;

      const pool = [
        { id: 'service_book', type: 'market_boost', pctBoost: 4, multiplier: 1.04, bonusPrice: Math.round((car.marketValue || 100000) * 0.04), title: 'Сервисная книжка с чеками ТО', desc: 'Подтверждённая история ТО! +4% к рыночной стоимости.', icon: 'fa-book-bookmark' },
        { id: 'duplicate_key', type: 'market_boost', pctBoost: 2.5, multiplier: 1.025, bonusPrice: Math.round((car.marketValue || 100000) * 0.025), title: 'Оригинальный дубликат ключа', desc: 'Второй комплект ключей с чипом! +2.5% к рыночной стоимости.', icon: 'fa-key' },
        { id: 'stash_cash', type: 'cash', amount: cashAmount, bonusPrice: cashAmount, title: 'Заначка в подлокотнике', desc: \`Купюры от прошлого хозяина: +\${cashAmount.toLocaleString()} ₽ в карман!\`, icon: 'fa-money-bill-wave' },
        { id: 'sector_gaza', type: 'cash', amount: Math.round(cashAmount * 0.75), bonusPrice: Math.round(cashAmount * 0.75), title: 'Кассета «Сектор Газа» и заначка', desc: \`Раритет и наличные: +\${Math.round(cashAmount * 0.75).toLocaleString()} ₽ в карман!\`, icon: 'fa-compact-disc' }
      ];

      return pool[Math.floor(Math.random() * pool.length)];
    }`;

content = content.replace(oldEasterEggsPool, newEasterEggsPool);
console.log('✓ EASTER_EGGS_POOL и генератор наград обновлены');

// 4.2 Обновление inspectTrunkAndCabin -> handleInspectTrunkAndGlovebox
const oldInspectFunc = `      const inspectTrunkAndCabin = () => {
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

const newInspectFunc = `      const handleInspectTrunkAndGlovebox = () => {
        if (!activeCar || activeCar.trunkInspected || activeCar.interiorSearched) return;
        if (!canInspectPhysicalCar) {
          showPush('Внимание', 'Подойдите к автомобилю для осмотра кузова и салона.');
          return;
        }

        // Шанс найти ценный артефакт или заначку
        const found = Math.random() < 0.35;
        const droppedItem = found ? generateEasterEggForCar(activeCar) : null;

        // Фиксация находки в объекте машины БЕЗ немедленного начисления денег игроку (закрытие эксплойта)
        setMarketCars(prev => prev.map(c => {
          if (c.id === activeCar.id) {
            return {
              ...c,
              trunkInspected: true,
              interiorSearched: true,
              inspectedAtHood: true,
              discoveredEasterEgg: droppedItem,
              easterEgg: droppedItem
            };
          }
          return c;
        }));

        setActiveCar(prev => ({
          ...prev,
          trunkInspected: true,
          interiorSearched: true,
          inspectedAtHood: true,
          discoveredEasterEgg: droppedItem,
          easterEgg: droppedItem
        }));

        sfx.playTap?.();
        if (droppedItem) {
          showPush('🎁 Находка при осмотре!', \`Обнаружено: \${droppedItem.title}! Будет доступно в гараже после покупки авто.\`);
        } else {
          showPush('Осмотр завершён', 'Багажник и бардачок чисты, ценных артефактов не обнаружено.');
        }
      };

      const inspectTrunkAndCabin = handleInspectTrunkAndGlovebox;`;

content = content.replace(oldInspectFunc, newInspectFunc);
console.log('✓ handleInspectTrunkAndGlovebox внедрен (без начисления на рынке)');

// 4.3 Обновление карточки осмотра багажника и салона в UI
const oldInspectionUI = `                        {!(activeCar.isOwned || garage.some(c => c.id === activeCar.id)) ? (
                          <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl flex items-center gap-2.5 text-slate-500">
                            <i className="fa-solid fa-lock text-slate-600 text-sm"></i>
                            <span className="text-xs font-medium">Осмотр багажника и салона доступен только после покупки автомобиля</span>
                          </div>
                        ) : activeCar.easterEgg ? (
                          <div className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                              <i className={\`fa-solid \${activeCar.easterEgg.icon}\`}></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-amber-200">{activeCar.easterEgg.title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{activeCar.easterEgg.desc}</div>
                              <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">+{activeCar.easterEgg.bonusPrice.toLocaleString()} ₽ к стоимости при перепродаже</div>
                            </div>
                          </div>
                        ) : activeCar.trunkInspected ? (
                          <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                            <i className="fa-solid fa-check text-slate-500"></i>
                            <span>Багажник и салон осмотрены (ценных артефактов не найдено)</span>
                          </div>
                        ) : (
                          <button
                            onClick={inspectTrunkAndCabin}
                            disabled={!canInspectPhysicalCar}
                            className={\`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${canInspectPhysicalCar
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }\`}
                          >
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <span>Заглянуть в багажник и бардачок</span>
                          </button>
                        )}`;

const newInspectionUI = `                        {(activeCar.discoveredEasterEgg || activeCar.easterEgg) ? (
                          <div className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                              <i className={\`fa-solid \${(activeCar.discoveredEasterEgg || activeCar.easterEgg).icon}\`}></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-amber-200">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{(activeCar.discoveredEasterEgg || activeCar.easterEgg).desc}</div>
                              {!(activeCar.isOwned || garage.some(c => c.id === activeCar.id)) ? (
                                <div className="text-[10px] font-bold text-amber-400 mt-1 flex items-center gap-1">
                                  <span>🎁 Будет доступно в гараже после покупки авто</span>
                                </div>
                              ) : (
                                <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">
                                  {(activeCar.discoveredEasterEgg || activeCar.easterEgg).type === 'market_boost'
                                    ? \`+\${(activeCar.discoveredEasterEgg || activeCar.easterEgg).pctBoost}% к рыночной стоимости\`
                                    : \`+\${((activeCar.discoveredEasterEgg || activeCar.easterEgg).amount || (activeCar.discoveredEasterEgg || activeCar.easterEgg).bonusPrice || 0).toLocaleString()} ₽ на баланс\`}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (activeCar.trunkInspected || activeCar.interiorSearched) ? (
                          <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                            <i className="fa-solid fa-check text-slate-500"></i>
                            <span>Багажник и салон осмотрены (ценных артефактов не найдено)</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleInspectTrunkAndGlovebox}
                            disabled={!canInspectPhysicalCar}
                            className={\`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${canInspectPhysicalCar
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }\`}
                          >
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <span>Заглянуть в багажник и бардачок</span>
                          </button>
                        )}`;

content = content.replace(oldInspectionUI, newInspectionUI);
console.log('✓ UI осмотра багажника обновлен с надписью «🎁 Будет доступно в гараже после покупки авто»');

// 4.4 Выдача бонуса при покупке в buyCarFinal
const oldBuyCarBlock = `        sfx.playCash();
        const defaultCustomPrice = Math.round(finalPrice * (1 + getMaxMarkupForTier(activeCar.tier, player.level) / 100));

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          currentValue: activeCar.marketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), activeCar.city]));

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice,
          boughtCities: updatedCities
        }));`;

const newBuyCarBlock = `        sfx.playCash();
        
        // Обработка бонусов от найденных при осмотре артефактов (сервисная книжка, дубликат ключа, заначка)
        const discoveredEgg = activeCar.discoveredEasterEgg || activeCar.easterEgg || null;
        let finalMarketValue = activeCar.marketValue || finalPrice;
        let bonusCashFound = 0;

        if (discoveredEgg) {
          if (discoveredEgg.type === 'market_boost' || discoveredEgg.multiplier) {
            const mult = discoveredEgg.multiplier || (1 + (discoveredEgg.pctBoost || 4) / 100);
            finalMarketValue = Math.round(finalMarketValue * mult);
            showPush('🎁 Бонус к авто!', \`\${discoveredEgg.title}: рыночная стоимость авто увеличена на +\${discoveredEgg.pctBoost || 4}%!\`);
          } else if (discoveredEgg.type === 'cash' || discoveredEgg.amount || discoveredEgg.bonusPrice) {
            bonusCashFound = discoveredEgg.amount || discoveredEgg.bonusPrice || 0;
            addBankRecord('income', \`Находка в авто: \${discoveredEgg.title}\`, bonusCashFound, 'other');
            showPush('🎁 Заначка найдена!', \`\${discoveredEgg.title}: +\${bonusCashFound.toLocaleString()} ₽ начислено на баланс!\`);
          }
        }

        const defaultCustomPrice = Math.round(finalPrice * (1 + getMaxMarkupForTier(activeCar.tier, player.level) / 100));

        const bought = {
          ...activeCar,
          isOwned: true,
          buyPrice: finalPrice,
          marketValue: finalMarketValue,
          currentValue: finalMarketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: activeCar.city,
          isListed: false,
          listedAt: null,
          repairSpent: 0,
          easterEgg: discoveredEgg
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), activeCar.city]));

        setPlayer(p => ({
          ...p,
          cash: p.cash - finalPrice + bonusCashFound,
          boughtCities: updatedCities
        }));`;

content = content.replace(oldBuyCarBlock, newBuyCarBlock);
console.log('✓ buyCarFinal обновлен: корректное начисление бонусов при покупке');

// ----------------------------------------------------
// РАЗДЕЛ 5. РЕАЛИЗМ ВРЕМЕНИ И ТРАССЫ НА ПОПУТКЕ
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 5: Реализм времени и трассы на попутке ---');

// 5.1 Внедрение хелперов getTravelHighwayName и getPoputkaDurationText
if (!content.includes('function getTravelHighwayName')) {
  const targetDistLoc = 'function getDistance(c1, c2) {';
  const highwayHelpers = `    function getPoputkaDurationText(dist) {
      if (!dist || dist <= 50) return '~45 минут';
      if (dist <= 90) return '~1.5 часа';
      const hours = Math.max(2, Math.round(dist / 75));
      let ending = 'часов';
      const mod10 = hours % 10;
      const mod100 = hours % 100;
      if (mod10 === 1 && mod100 !== 11) ending = 'час';
      else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) ending = 'часа';
      return \`~\${hours} \${ending}\`;
    }

    function getTravelHighwayName(origin, target) {
      const o = origin || '';
      const t = target || '';
      const has = (c) => o === c || t === c;

      if (has('Москва') && (has('Подольск') || has('Подмосковье'))) {
        return 'Трасса М-2 «Крым» (Варшавское шоссе)';
      }
      if (has('Москва') && has('Санкт-Петербург')) {
        return 'Скоростная М-11 «Нева» / М-10';
      }
      if (has('Москва') && (has('Казань') || has('Нижний Новгород'))) {
        return 'Трасса М-12 «Восток» / М-7';
      }
      if (has('Москва') && (has('Краснодар') || has('Новороссийск') || has('Ростов-на-Дону'))) {
        return 'Федеральная трасса М-4 «Дон»';
      }
      const siberian = ['Новосибирск', 'Омск', 'Красноярск', 'Кемерово', 'Томск', 'Иркутск', 'Барнаул', 'Новокузнецк'];
      if (siberian.includes(o) || siberian.includes(t)) {
        return 'Трасса Р-255 «Сибирь» / Р-254 «Иртыш»';
      }
      if (has('Екатеринбург') || has('Челябинск') || has('Тюмень') || has('Уфа') || has('Самара')) {
        return 'Трасса М-5 «Урал» / Р-242';
      }
      return 'Федеральная трасса М-4 / Р-255';
    }

    `;
  content = content.replace(targetDistLoc, highwayHelpers + targetDistLoc);
  console.log('✓ getPoputkaDurationText и getTravelHighwayName добавлены');
}

// 5.2 Обновление экрана попутки в travelScreen
const oldPoputkaScreen = `{travelState.mode === 'poputka' && (
                      <div className="bg-gradient-to-b from-emerald-950 via-slate-950 to-slate-900 border border-emerald-500/40 rounded-3xl p-5 shadow-2xl space-y-4 travel-screen-poputka">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-car-side"></i> Попутка на трассе
                          </span>
                          <span className="text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40 animate-pulse">
                            Едем по трассе 🚗
                          </span>
                        </div>

                        {/* Приборная панель попутки */}
                        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl text-emerald-400">
                              <i className="fa-solid fa-road"></i>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-white">Трасса Р-255 «Сибирь»</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Водитель дядя Юра • Играет «Дорожное радио»</div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex justify-between">
                              <span className="text-slate-500">Спидометр:</span>
                              <span className="font-mono font-bold text-white">92 км/ч</span>
                            </div>
                            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex justify-between">
                              <span className="text-slate-500">Одометр авто:</span>
                              <span className="font-mono font-bold text-amber-400">348 200 км</span>
                            </div>
                          </div>
                        </div>

                        {/* Прогресс-бар */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-400">До въезда в город:</span>
                            <span className="font-mono font-black text-emerald-400">{travelState.remainingSeconds} сек.</span>
                          </div>
                          <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-1000"
                              style={{ width: \`\${Math.round(((travelState.totalSeconds - travelState.remainingSeconds) / travelState.totalSeconds) * 100)}%\` }}
                            ></div>
                          </div>
                        </div>

                        <div className="text-[10px] text-rose-300/90 leading-snug bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/30">
                          ⚠️ Высокий риск (38%): пока вы трясетесь 14 часов на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы застраховать лот.
                        </div>
                      </div>
                    )}`;

const newPoputkaScreen = `{travelState.mode === 'poputka' && (() => {
                      const travelDist = getDistance(travelState.originCity, travelState.targetCity);
                      const currentHighway = getTravelHighwayName(travelState.originCity, travelState.targetCity);
                      const durationText = getPoputkaDurationText(travelDist);

                      return (
                        <div className="bg-gradient-to-b from-emerald-950 via-slate-950 to-slate-900 border border-emerald-500/40 rounded-3xl p-5 shadow-2xl space-y-4 travel-screen-poputka">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                              <i className="fa-solid fa-car-side"></i> Попутка на трассе
                            </span>
                            <span className="text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40 animate-pulse">
                              Едем по трассе 🚗
                            </span>
                          </div>

                          {/* Приборная панель попутки */}
                          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl text-emerald-400">
                                <i className="fa-solid fa-road"></i>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-white">{currentHighway}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5">Водитель дядя Юра • Играет «Дорожное радио»</div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex justify-between">
                                <span className="text-slate-500">Спидометр:</span>
                                <span className="font-mono font-bold text-white">92 км/ч</span>
                              </div>
                              <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex justify-between">
                                <span className="text-slate-500">Дистанция:</span>
                                <span className="font-mono font-bold text-amber-400">{travelDist} км ({durationText})</span>
                              </div>
                            </div>
                          </div>

                          {/* Прогресс-бар */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-400">До въезда в город:</span>
                              <span className="font-mono font-black text-emerald-400">{travelState.remainingSeconds} сек.</span>
                            </div>
                            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                              <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-1000"
                                style={{ width: \`\${Math.round(((travelState.totalSeconds - travelState.remainingSeconds) / travelState.totalSeconds) * 100)}%\` }}
                              ></div>
                            </div>
                          </div>

                          <div className="text-[10px] text-rose-300/90 leading-snug bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/30">
                            ⚠️ Высокий риск (38%): пока вы трясетесь {durationText} на попутке, целевую машину может забрать местный перекуп! Внесите задаток 5 000 ₽ через П-Банк, чтобы застраховать лот.
                          </div>
                        </div>
                      );
                    })()}`;

content = content.replace(oldPoputkaScreen, newPoputkaScreen);
console.log('✓ travelScreen: динамическая трасса и расчет времени внедрены');

// ----------------------------------------------------
// РАЗДЕЛ 6. ЦЕНТР УВЕДОМЛЕНИЙ (NotificationDrawer)
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 6: NotificationDrawer компактная шапка ---');

const oldNotifHeader = `                {/* Шапка шторки */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <i className="fa-solid fa-bell text-sm"></i>
                    </div>
                    <div>
                      <div className="text-sm font-black text-white flex items-center gap-2">
                        <span>Центр уведомлений</span>
                        {unreadNotificationsCount > 0 ? (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[10px] font-bold">
                            {unreadNotificationsCount} новых
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]">
                            все прочитаны
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">История игровых событий и пушей</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {unreadNotificationsCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-[10px] font-bold transition"
                        title="Отметить все как прочитанные"
                      >
                        <i className="fa-solid fa-check-double mr-1"></i>Прочитать
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/60 hover:text-rose-400 text-slate-400 text-[10px] font-medium transition"
                        title="Очистить всю историю"
                      >
                        <i className="fa-solid fa-trash-can mr-1"></i>Очистить
                      </button>
                    )}
                    <button
                      onClick={() => setIsNotificationDrawerOpen(false)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs ml-1"
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                </div>`;

const newNotifHeader = `                {/* Шапка шторки */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                      <i className="fa-solid fa-bell text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white flex items-center gap-1.5 whitespace-nowrap">
                        <span>Уведомления</span>
                        {unreadNotificationsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            +{unreadNotificationsCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">Сделки, звонки и события рынка</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {unreadNotificationsCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-sky-400 flex items-center justify-center text-xs transition border border-slate-700/60"
                        title="Прочитать все"
                      >
                        <i className="fa-solid fa-check-double"></i>
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-400 active:scale-95 text-slate-400 flex items-center justify-center text-xs transition border border-slate-700/60"
                        title="Очистить историю"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    )}
                    <button
                      onClick={() => setIsNotificationDrawerOpen(false)}
                      className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 flex items-center justify-center text-xs transition border border-slate-700/60"
                      title="Закрыть"
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                </div>`;

content = content.replace(oldNotifHeader, newNotifHeader);
console.log('✓ NotificationDrawer шапка обновлена с иконками w-8 h-8 и подзаголовком');

// ----------------------------------------------------
// РАЗДЕЛ 7. ВЫЧИСТКА АББРЕВИАТУРЫ «ГСК» И АВТОРЫНОК
// ----------------------------------------------------
console.log('--- РАЗДЕЛ 7: Тотальная вычистка ГСК и оптимизация каталога ---');

// Замены текстовых упоминаний ГСК
content = content.replace(/ГСК «Кот в мешке»/g, 'Гаражные торги «Кот в мешке»');
content = content.replace(/Торги ГСК «Кот в мешке»/g, 'ТОРГИ «КОТ В МЕШКЕ»');
content = content.replace(/КОТ В МЕШКЕ ТОРГИ ГСК/g, 'ТОРГИ «КОТ В МЕШКЕ»');
content = content.replace(/Дед Пахом \(Председатель ГСК\)/g, 'Дед Пахом (Председатель кооператива)');
content = content.replace(/у ворот ГСК/g, 'у ворот гаражей');
content = content.replace(/тяжелые ворота ГСК/g, 'тяжелые ворота гаражей');
content = content.replace(/Аукцион брошенных гаражей ГСК/g, 'Аукцион брошенных гаражей');
content = content.replace(/Начать торги в ГСК/g, 'Начать гаражные торги');
content = content.replace(/ГСК «Северный»/g, 'Гаражи «Северный»');
content = content.replace(/ГСК «Автолюбитель-4»/g, 'Гаражи «Автолюбитель-4»');
content = content.replace(/ГСК «Лада»/g, 'Гаражи «Лада»');
content = content.replace(/ГСК «Сибиряк»/g, 'Гаражи «Сибиряк»');
content = content.replace(/ГСК «Восход-92»/g, 'Гаражи «Восход-92»');
content = content.replace(/ГСК «Взлёт»/g, 'Гаражи «Взлёт»');
content = content.replace(/ГСК «Стрела»/g, 'Гаражи «Стрела»');
content = content.replace(/ГСК «Космос»/g, 'Гаражи «Космос»');
content = content.replace(/ГСК «Металлист»/g, 'Гаражи «Металлист»');
content = content.replace(/ГСК «Жигули»/g, 'Гаражи «Жигули»');
content = content.replace(/ГСК «Радуга»/g, 'Гаражи «Радуга»');
content = content.replace(/ГСК «Электрон»/g, 'Гаражи «Электрон»');
content = content.replace(/ГСК «Шинник»/g, 'Гаражи «Шинник»');
content = content.replace(/Гаражи \(ГСК\)/g, 'Гаражи');
content = content.replace(/ВКЛАДКА 2: 🏠 ГАРАЖИ \(ГСК \/ «КОТ В МЕШКЕ»\)/g, 'ВКЛАДКА 2: 🏠 ГАРАЖИ («КОТ В МЕШКЕ»)');

console.log('✓ Упоминания ГСК очищены');

// 7.2 Оптимизация провала перед каталогом авторынка
const oldMarketCatalogHeader = `                      {/* Стрелочные подсказки над каталогом */}
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950/90 rounded-xl border border-slate-800 text-[10px] font-bold text-slate-300 shadow-inner">
                        <span className="flex items-center gap-1 text-sky-400 font-black">
                        </span>
                        <span className="text-[8px] font-mono text-amber-400/90 font-bold uppercase tracking-wider">
                          Каталог авто (8 моделей)
                        </span>
                        <span className="flex items-center gap-1 text-rose-400 font-black">
                        </span>
                      </div>`;

const newMarketCatalogHeader = `                      {/* Разделитель каталога авторынка */}
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950/90 rounded-xl border border-slate-800 text-[10px] font-bold text-slate-300 shadow-inner">
                        <span className="flex items-center gap-1 text-sky-400 font-black">
                          <i className="fa-solid fa-car text-[10px]"></i>
                          <span>Лот</span>
                        </span>
                        <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                          Каталог авто (8 моделей)
                        </span>
                        <span className="text-slate-400 font-mono text-[9px]">
                          {filteredCars.length} шт.
                        </span>
                      </div>`;

content = content.replace(oldMarketCatalogHeader, newMarketCatalogHeader);
console.log('✓ Разделитель каталога авторынка обновлен без пустот');

// Запись файла без BOM
fs.writeFileSync(filePath, content, { encoding: 'utf8' });
console.log('✓ Файл index.html успешно сохранен. Новая длина:', content.length);
