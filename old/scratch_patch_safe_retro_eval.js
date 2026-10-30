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

// 1. Update handleInstallPlateOnCar to use retro-active liveEval
const oldInstallTarget = `      const handleInstallPlateOnCar = (item, targetCar) => {
        if (!item || !targetCar) return;

        setGarage(prev => (prev || []).map(c => {
          if (c.id === targetCar.id) {
            const newMods = { ...(c.mods || {}) };
            newMods.hasCoolPlate = (item.value > 0);
            newMods.coolPlateObj = item.value > 0 ? {
              plate: item.plate,
              value: item.value,
              desc: item.desc
            } : null;
            newMods.plateNumber = item.plate;
            return {
              ...c,
              plateNumber: item.plate,
              mods: newMods
            };
          }
          return c;
        }));

        setPlayer(p => ({
          ...p,
          savedPlates: (p.savedPlates || []).filter(sp => sp.id !== item.id)
        }));

        setMreoPlateInstallTarget(null);
        if (typeof sfx?.playSuccess === 'function') sfx.playSuccess();
        else if (typeof sfx?.playCash === 'function') sfx.playCash();

        const carTitle = targetCar.fullName || (targetCar.make + ' ' + targetCar.model);
        showPush('Перевес выполнен!', \`ГРЗ \${item.plate} установлен на \${carTitle}! Наценка: +\${item.value.toLocaleString()} ₽\`);
      };`;

const newInstallCode = `      const handleInstallPlateOnCar = (item, targetCar) => {
        if (!item || !targetCar) return;

        let effectiveValue = item.value || 0;
        let effectiveDesc = item.desc || 'Госномер';
        if (typeof evaluateLicensePlate === 'function' && item.plate) {
          const l = item.letters || [item.plate[0], item.plate[4], item.plate[5]];
          const d = item.digits || item.plate.slice(1, 4);
          const r = item.region || item.plate.slice(6);
          const liveEval = evaluateLicensePlate(l, d, r);
          if (liveEval && liveEval.value > effectiveValue) {
            effectiveValue = liveEval.value;
            effectiveDesc = liveEval.desc;
          }
        }

        setGarage(prev => (prev || []).map(c => {
          if (c.id === targetCar.id) {
            const newMods = { ...(c.mods || {}) };
            newMods.hasCoolPlate = (effectiveValue > 0);
            newMods.coolPlateObj = effectiveValue > 0 ? {
              plate: item.plate,
              value: effectiveValue,
              desc: effectiveDesc
            } : null;
            newMods.plateNumber = item.plate;
            return {
              ...c,
              plateNumber: item.plate,
              mods: newMods
            };
          }
          return c;
        }));

        setPlayer(p => ({
          ...p,
          savedPlates: (p.savedPlates || []).filter(sp => sp.id !== item.id)
        }));

        setMreoPlateInstallTarget(null);
        if (typeof sfx?.playSuccess === 'function') sfx.playSuccess();
        else if (typeof sfx?.playCash === 'function') sfx.playCash();

        const carTitle = targetCar.fullName || (targetCar.make + ' ' + targetCar.model);
        showPush('Перевес выполнен!', \`ГРЗ \${item.plate} установлен на \${carTitle}! Наценка: +\${effectiveValue.toLocaleString()} ₽\`);
      };`;

content = replaceExactlyOnce(content, oldInstallTarget, newInstallCode, 'handleInstallPlateOnCar live update');

// 2. Update handleSellSavedPlate to use retro-active liveEval
const oldSellTarget = `      const handleSellSavedPlate = (item) => {
        if (!item) return;
        const sellPrice = item.value > 0 ? Math.round(item.value * 0.60) : 500;

        setPlayer(p => ({
          ...p,
          cash: p.cash + sellPrice,
          totalProfit: (p.totalProfit || 0) + sellPrice,
          savedPlates: (p.savedPlates || []).filter(sp => sp.id !== item.id)
        }));`;

const newSellCode = `      const handleSellSavedPlate = (item) => {
        if (!item) return;
        let effectiveValue = item.value || 0;
        if (typeof evaluateLicensePlate === 'function' && item.plate) {
          const l = item.letters || [item.plate[0], item.plate[4], item.plate[5]];
          const d = item.digits || item.plate.slice(1, 4);
          const r = item.region || item.plate.slice(6);
          const liveEval = evaluateLicensePlate(l, d, r);
          if (liveEval && liveEval.value > effectiveValue) {
            effectiveValue = liveEval.value;
          }
        }
        const sellPrice = effectiveValue > 0 ? Math.round(effectiveValue * 0.60) : 500;

        setPlayer(p => ({
          ...p,
          cash: p.cash + sellPrice,
          totalProfit: (p.totalProfit || 0) + sellPrice,
          savedPlates: (p.savedPlates || []).filter(sp => sp.id !== item.id)
        }));`;

content = replaceExactlyOnce(content, oldSellTarget, newSellCode, 'handleSellSavedPlate live update');

// 3. Update Safe list render in mreoSubTab === 'safe'
const oldSafeRender = `                            {savedPlates.map(item => {
                              const sellValue = item.value > 0 ? Math.round(item.value * 0.60) : 500;
                              return (
                                <div key={item.id} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div className="russian-plate text-xs sm:text-sm px-2.5 py-1 border border-slate-950 bg-white shrink-0 select-none">
                                      <span className="font-mono font-black text-slate-950">
                                        {item.plate.slice(0, 6)}
                                      </span>
                                      <div className="plate-region pl-1.5 ml-1.5 border-l border-slate-950 flex flex-col items-center">
                                        <span className="font-mono font-black text-[10px] leading-tight text-slate-950">{item.plate.slice(6)}</span>
                                        <span className="text-[6px] font-bold text-slate-700 leading-none">RUS</span>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-xs font-bold text-slate-100">{item.desc}</div>
                                      <div className="text-[11px] text-emerald-400 font-mono font-semibold">
                                        +{item.value.toLocaleString()} ₽ к стоимости авто
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                    {/* Кнопка перевеса на авто */}
                                    <button
                                      type="button"
                                      onClick={() => handleOpenPlateInstall(item)}
                                      className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-car"></i>
                                      <span>На авто</span>
                                    </button>
                                    {/* Кнопка продажи на бирже */}
                                    <button
                                      type="button"
                                      onClick={() => handleSellSavedPlate(item)}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-ruble-sign"></i>
                                      <span>{sellValue.toLocaleString()} ₽</span>
                                    </button>`;

const newSafeRender = `                            {savedPlates.map(item => {
                              let effectiveValue = item.value || 0;
                              let effectiveDesc = item.desc || 'Госномер';
                              if (typeof evaluateLicensePlate === 'function' && item.plate) {
                                const l = item.letters || [item.plate[0], item.plate[4], item.plate[5]];
                                const d = item.digits || item.plate.slice(1, 4);
                                const r = item.region || item.plate.slice(6);
                                const liveEval = evaluateLicensePlate(l, d, r);
                                if (liveEval && liveEval.value > effectiveValue) {
                                  effectiveValue = liveEval.value;
                                  effectiveDesc = liveEval.desc;
                                }
                              }
                              const sellValue = effectiveValue > 0 ? Math.round(effectiveValue * 0.60) : 500;
                              const effectiveItem = { ...item, value: effectiveValue, desc: effectiveDesc };
                              return (
                                <div key={item.id} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div className="russian-plate text-xs sm:text-sm px-2.5 py-1 border border-slate-950 bg-white shrink-0 select-none">
                                      <span className="font-mono font-black text-slate-950">
                                        {item.plate.slice(0, 6)}
                                      </span>
                                      <div className="plate-region pl-1.5 ml-1.5 border-l border-slate-950 flex flex-col items-center">
                                        <span className="font-mono font-black text-[10px] leading-tight text-slate-950">{item.plate.slice(6)}</span>
                                        <span className="text-[6px] font-bold text-slate-700 leading-none">RUS</span>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-xs font-bold text-slate-100">{effectiveDesc}</div>
                                      <div className="text-[11px] text-emerald-400 font-mono font-semibold">
                                        +{effectiveValue.toLocaleString()} ₽ к стоимости авто
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                    {/* Кнопка перевеса на авто */}
                                    <button
                                      type="button"
                                      onClick={() => handleOpenPlateInstall(effectiveItem)}
                                      className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-car"></i>
                                      <span>На авто</span>
                                    </button>
                                    {/* Кнопка продажи на бирже */}
                                    <button
                                      type="button"
                                      onClick={() => handleSellSavedPlate(effectiveItem)}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-xs flex items-center gap-1 transition active:scale-95"
                                    >
                                      <i className="fa-solid fa-ruble-sign"></i>
                                      <span>{sellValue.toLocaleString()} ₽</span>
                                    </button>`;

content = replaceExactlyOnce(content, oldSafeRender, newSafeRender, 'Safe items dynamic retro-evaluation');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully added live retro-active re-evaluation to Safe plates!');
