const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

// Detect line endings
const isCRLF = content.includes('\r\n');
const newline = isCRLF ? '\r\n' : '\n';

console.log('Original content length:', content.length);

// 1. Add playSuccess method to SoundEngine if not present
if (!content.includes('playSuccess()')) {
  const targetPlayCash = `      playCash() {`;
  if (content.includes(targetPlayCash)) {
    content = content.replace(targetPlayCash, `      playSuccess() {
        this.playCash();
      }

      playCash() {`);
    console.log('✓ Added playSuccess to SoundEngine');
  } else {
    console.log('⚠️ Could not find playCash in SoundEngine');
  }
}

// 2. Define selectedCar and setSelectedCar around line 11957
const targetActiveCarDecl = `      const activeCar = useMemo(() => {
        return marketCars.find(c => c.id === activeCarId) || garage.find(c => c.id === activeCarId) || null;
      }, [activeCarId, marketCars, garage]);`;

const normalizedTargetActiveCarDecl = targetActiveCarDecl.replace(/\r?\n/g, newline);

const replacementActiveCarDecl = `      const activeCar = useMemo(() => {
        return marketCars.find(c => c.id === activeCarId) || garage.find(c => c.id === activeCarId) || null;
      }, [activeCarId, marketCars, garage]);

      const selectedCar = activeCar;

      const setSelectedCar = (updated) => {
        if (!updated) return;
        const carObj = typeof updated === 'function' ? updated(activeCar) : updated;
        setMarketCars(prev => (prev || []).map(c => c.id === carObj.id ? { ...c, ...carObj } : c));
        setGarage(prev => (prev || []).map(c => c.id === carObj.id ? { ...c, ...carObj } : c));
      };`;

const normalizedReplacementActiveCarDecl = replacementActiveCarDecl.replace(/\r?\n/g, newline);

if (content.includes(normalizedTargetActiveCarDecl)) {
  content = content.replace(normalizedTargetActiveCarDecl, normalizedReplacementActiveCarDecl);
  console.log('✓ Added selectedCar and setSelectedCar');
} else {
  console.log('⚠️ Could not find targetActiveCarDecl');
}

// 3. Add showToast near showPush (after showPush definition)
const targetShowPushEnd = `      const dismissPushToast = () => {`;
if (content.includes(targetShowPushEnd) && !content.includes('const showToast =')) {
  content = content.replace(targetShowPushEnd, `      const showToast = (msg, type = 'info') => {
        const title = type === 'success' ? '🎁 Находка в салоне!' : 'Осмотр багажника';
        showPush(title, msg, true);
      };

      const dismissPushToast = () =>`);
  console.log('✓ Added showToast helper');
} else if (content.includes('const showToast =')) {
  console.log('ℹ️ showToast already present');
} else {
  console.log('⚠️ Could not find dismissPushToast');
}

// 4. Replace inspectTrunkAndCabin with handleInspectTrunkAndGlovebox
const oldInspectTrunkRegex = /const inspectTrunkAndCabin = \(\) => \{[\s\S]*?showPush\('Осмотр багажника', 'В багажнике и салоне чисто, ничего необычного\.'\);[\s\S]*?\};/;

const newInspectLogic = `const handleInspectTrunkAndGlovebox = (car) => {
        const targetCar = car || selectedCar || activeCar;
        if (!targetCar) return;

        // Защита от повторного осмотра одного и того же авто
        if (targetCar.interiorSearched) {
          if (typeof showToast === 'function') {
            showToast('Вы уже внимательно осмотрели салон и багажник этой машины', 'info');
          }
          return;
        }

        // Фиксируем факт осмотра
        targetCar.interiorSearched = true;
        targetCar.trunkInspected = true;

        // Шанс найти ценный предмет или заначку (например, 45%)
        const foundRoll = Math.random();

        if (foundRoll < 0.45 && Array.isArray(EASTER_EGGS_POOL) && EASTER_EGGS_POOL.length > 0) {
          // Выбираем случайную пасхалку / находку
          const droppedItem = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
          
          // Если у предмета есть бонус к цене или наличка
          if (droppedItem.bonusPrice) {
            player.cash += droppedItem.bonusPrice;
            setPlayer(p => ({ ...p, cash: (Number(p.cash) || 0) + droppedItem.bonusPrice }));
            addBankRecord('income', \`Находка в салоне: \${droppedItem.title}\`, droppedItem.bonusPrice, 'other');
          }
          
          // Привязываем находку к авто или инвентарю
          if (!targetCar.foundEasterEggs) targetCar.foundEasterEggs = [];
          targetCar.foundEasterEggs.push(droppedItem);
          targetCar.easterEgg = droppedItem;

          if (sfx?.playSuccess) sfx.playSuccess();
          else if (sfx?.playCash) sfx.playCash();

          // Показываем уведомление об успехе
          if (typeof showToast === 'function') {
            showToast(\`🎁 Находка в салоне: \${droppedItem.title}! (+\${(droppedItem.bonusPrice || 0).toLocaleString()} ₽)\`, 'success');
          }
        } else {
          // Ничего ценного не найдено
          if (sfx?.playTap) sfx.playTap();
          if (typeof showToast === 'function') {
            showToast('В багажнике только старая запаска и пустые бутылки. Ценного ничего нет.', 'info');
          }
        }

        // Принудительно триггерим обновление стейта автомобиля
        setSelectedCar({ ...targetCar });
      };

      const inspectTrunkAndCabin = () => handleInspectTrunkAndGlovebox(selectedCar || activeCar);`;

const normalizedNewInspectLogic = newInspectLogic.replace(/\r?\n/g, newline);

if (oldInspectTrunkRegex.test(content)) {
  content = content.replace(oldInspectTrunkRegex, normalizedNewInspectLogic);
  console.log('✓ Replaced inspectTrunkAndCabin with handleInspectTrunkAndGlovebox');
} else {
  console.log('⚠️ Could not match oldInspectTrunkRegex');
}

// 5. Replace JSX in "ОСМОТР БАГАЖНИКА И САЛОНА"
const oldJsxRegex = /\{\/\* Интерактивный осмотр багажника и бардачка \(пасхалки и ништяки\) \*\/\}[\s\S]*?<div className="bg-slate-900 border border-slate-800 p-3\.5 rounded-2xl space-y-2\.5">[\s\S]*?<span>Осмотр багажника и салона<\/span>[\s\S]*?<\/div>[\s\S]*?\{\/\* Проекция кузова и прибор ET-555 PRO \*\/\}/;

const newJsxContent = `{/* Интерактивный осмотр багажника и бардачка (пасхалки и ништяки) */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl space-y-2.5 relative z-10">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <i className="fa-solid fa-box-open text-amber-400"></i>
                            <span>Осмотр багажника и салона</span>
                          </span>
                          <span className="text-[10px] text-amber-400/80 font-medium">Шанс находок: 45%</span>
                        </div>

                        {/* Отображение найденных артефактов / ништяков */}
                        {Boolean((selectedCar?.foundEasterEggs && selectedCar.foundEasterEggs.length > 0) || selectedCar?.easterEgg) && (
                          <div className="space-y-2">
                            {(selectedCar?.foundEasterEggs && selectedCar.foundEasterEggs.length > 0
                              ? selectedCar.foundEasterEggs
                              : (selectedCar?.easterEgg ? [selectedCar.easterEgg] : [])
                            ).map((item, idx) => (
                              <div key={idx} className="p-3 bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 rounded-xl flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg shrink-0">
                                  <i className={\`fa-solid \${item.icon || 'fa-gift'}\`}></i>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-amber-200">{item.title}</div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                                  {Boolean(item.bonusPrice) && (
                                    <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">
                                      +{Number(item.bonusPrice).toLocaleString()} ₽ к стоимости при перепродаже
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleInspectTrunkAndGlovebox(selectedCar)}
                          disabled={selectedCar?.interiorSearched}
                          className={\`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-xs transition active:scale-95 shadow-md \${
                            selectedCar?.interiorSearched
                              ? 'bg-slate-800/60 border border-slate-700/40 text-slate-500 cursor-not-allowed'
                              : 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300'
                          }\`}
                        >
                          <i className={\`fa-solid \${selectedCar?.interiorSearched ? 'fa-check text-emerald-400' : 'fa-magnifying-glass'}\`}></i>
                          <span>
                            {selectedCar?.interiorSearched ? 'Салон и багажник осмотрены' : 'Заглянуть в багажник и бардачок'}
                          </span>
                        </button>
                      </div>

                      {/* Проекция кузова и прибор ET-555 PRO */}`;

const normalizedNewJsxContent = newJsxContent.replace(/\r?\n/g, newline);

if (oldJsxRegex.test(content)) {
  content = content.replace(oldJsxRegex, normalizedNewJsxContent);
  console.log('✓ Replaced trunk inspection JSX');
} else {
  console.log('⚠️ Could not match oldJsxRegex');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Finished writing index.html. New length:', content.length);
