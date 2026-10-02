const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update SKILLS_DB descriptions for logistics and lawyer
html = html.replace(
  "{ key: 'logistics', title: 'Логист', desc: 'Скидка -20% на билеты между городами' },",
  "{ key: 'logistics', title: 'Логист', desc: 'Скидка на билеты между городами (-10% за ур., до -50%)' },"
);

html = html.replace(
  "{ key: 'lawyer', title: 'Юрист', desc: 'Скидка на базы данных и криминалистику' },",
  "{ key: 'lawyer', title: 'Юрист', desc: 'Скидка на базы данных и криминалистику (-10% за ур., до -50%)' },"
);

// 2. Update sortedCitiesForTravel
const old_sorted = `      const sortedCitiesForTravel = useMemo(() => {
        return CITIES_DB.filter(c => c.name !== player.currentCity).map(city => {
          const dist = getDistance(player.currentCity, city.name);
          const isLocked = dist > getMaxTravelDistByLevel(player.level);
          const logDiscount = 1 - (player.perks.logistics * 0.20);
          const planeCost = Math.round((5000 + dist * 4.8) * logDiscount);
          const trainCost = Math.round((2200 + dist * 2.2) * logDiscount);
          const poputkaCost = Math.round((1400 + dist * 1.5) * logDiscount);
          return { ...city, dist, isLocked, planeCost, trainCost, poputkaCost };
        }).sort((a, b) => a.dist - b.dist);
      }, [player.currentCity, player.level, player.perks.logistics]);`;

const new_sorted = `      const sortedCitiesForTravel = useMemo(() => {
        return CITIES_DB.filter(c => c.name !== player.currentCity).map(city => {
          const dist = getDistance(player.currentCity, city.name);
          const isLocked = dist > getMaxTravelDistByLevel(player.level);
          const logDiscount = Math.max(0.40, 1 - ((player.perks.logistics || 0) * 0.10));
          const hasFlight = dist >= 200;
          const planeCost = hasFlight ? Math.max(1500, Math.round((5000 + dist * 4.8) * logDiscount)) : 0;
          const trainCost = Math.max(700, Math.round((2200 + dist * 2.2) * logDiscount));
          const poputkaCost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          return { ...city, dist, isLocked, hasFlight, planeCost, trainCost, poputkaCost };
        }).sort((a, b) => a.dist - b.dist);
      }, [player.currentCity, player.level, player.perks.logistics]);`;

if (html.includes(old_sorted)) {
  html = html.replace(old_sorted, new_sorted);
} else {
  html = html.replace(old_sorted.replace(/\n/g, '\r\n'), new_sorted.replace(/\n/g, '\r\n'));
}

// 3. Update executeDirectTravel
const old_exec = `        let cost = 0;
        const logDiscount = 1 - (player.perks.logistics * 0.20);
        const normalizedMode = (mode === 'blabla') ? 'poputka' : mode;
        let waitSec = 15;
        let gameMinutes = 120;

        if (normalizedMode === 'plane') {
          cost = Math.round((5000 + dist * 4.8) * logDiscount);
          waitSec = 15;
          gameMinutes = 120;
        } else if (normalizedMode === 'train') {
          cost = Math.round((2200 + dist * 2.2) * logDiscount);
          waitSec = 35;
          gameMinutes = 540;
        } else if (normalizedMode === 'poputka') {
          cost = Math.round((1400 + dist * 1.5) * logDiscount);
          waitSec = 60;
          gameMinutes = 840;
        }`;

const new_exec = `        let cost = 0;
        const logDiscount = Math.max(0.40, 1 - ((player.perks.logistics || 0) * 0.10));
        const normalizedMode = (mode === 'blabla') ? 'poputka' : mode;
        let waitSec = 15;
        let gameMinutes = 120;

        if (normalizedMode === 'plane') {
          if (dist < 200) {
            showPush('Авиасообщение недоступно', 'В близлежащие города (до 200 км) самолёты не летают. Выберите поезд или попутку.');
            return;
          }
          cost = Math.max(1500, Math.round((5000 + dist * 4.8) * logDiscount));
          waitSec = 15;
          gameMinutes = 120;
        } else if (normalizedMode === 'train') {
          cost = Math.max(700, Math.round((2200 + dist * 2.2) * logDiscount));
          waitSec = 35;
          gameMinutes = 540;
        } else if (normalizedMode === 'poputka') {
          cost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));
          waitSec = 60;
          gameMinutes = 840;
        }`;

if (html.includes(old_exec)) {
  html = html.replace(old_exec, new_exec);
} else {
  html = html.replace(old_exec.replace(/\n/g, '\r\n'), new_exec.replace(/\n/g, '\r\n'));
}

// 4. Update checkDBCar discount
html = html.replace(
  'const discount = 1 - (player.perks.lawyer * 0.20);',
  'const discount = Math.max(0.40, 1 - ((player.perks.lawyer || 0) * 0.10));'
);
html = html.replace(
  'const discount = 1 - (player.perks.lawyer * 0.20);',
  'const discount = Math.max(0.40, 1 - ((player.perks.lawyer || 0) * 0.10));'
);
html = html.replace(
  'const discount = 1 - (player.perks.lawyer * 0.20);',
  'const discount = Math.max(0.40, 1 - ((player.perks.lawyer || 0) * 0.10));'
);

// 5. Update UI buttons in activeApp === 'transport'
const old_ui = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <button
                                onClick={() => executeDirectTravel(c.name, 'plane', targetedCarId)}
                                className="p-2 bg-indigo-950/70 border border-indigo-500/40 hover:bg-indigo-900 rounded-xl active:scale-95 transition travel-btn-plane"
                              >
                                <div className="text-[10px] text-indigo-300 font-bold">✈️ Самолёт (15с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.planeCost.toLocaleString()} ₽</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'train', targetedCarId)}
                                className="p-2 bg-sky-950/70 border border-sky-500/40 hover:bg-sky-900 rounded-xl active:scale-95 transition travel-btn-train"
                              >
                                <div className="text-[10px] text-sky-300 font-bold">🚆 Поезд (35с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.trainCost.toLocaleString()} ₽</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'poputka', targetedCarId)}
                                className="p-2 bg-emerald-950/70 border border-emerald-500/40 hover:bg-emerald-900 rounded-xl active:scale-95 transition travel-btn-poputka"
                              >
                                <div className="text-[10px] text-emerald-300 font-bold">🚗 Попутка (60с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.poputkaCost.toLocaleString()} ₽</div>
                              </button>
                            </div>`;

const new_ui = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <button
                                disabled={!c.hasFlight}
                                onClick={() => executeDirectTravel(c.name, 'plane', targetedCarId)}
                                className={\`p-2 rounded-xl transition travel-btn-plane \${!c.hasFlight
                                  ? 'bg-slate-950/40 border border-slate-800/60 opacity-40 cursor-not-allowed'
                                  : 'bg-indigo-950/70 border border-indigo-500/40 hover:bg-indigo-900 active:scale-95'
                                }\`}
                              >
                                <div className={\`text-[10px] font-bold \${!c.hasFlight ? 'text-slate-500' : 'text-indigo-300'}\`}>
                                  ✈️ {!c.hasFlight ? 'Нет рейса' : 'Самолёт (15с)'}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">
                                  {!c.hasFlight ? '—' : \`\${c.planeCost.toLocaleString()} ₽\`}
                                </div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'train', targetedCarId)}
                                className="p-2 bg-sky-950/70 border border-sky-500/40 hover:bg-sky-900 rounded-xl active:scale-95 transition travel-btn-train"
                              >
                                <div className="text-[10px] text-sky-300 font-bold">🚆 Поезд (35с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.trainCost.toLocaleString()} ₽</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'poputka', targetedCarId)}
                                className="p-2 bg-emerald-950/70 border border-emerald-500/40 hover:bg-emerald-900 rounded-xl active:scale-95 transition travel-btn-poputka"
                              >
                                <div className="text-[10px] text-emerald-300 font-bold">🚗 Попутка (60с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.poputkaCost.toLocaleString()} ₽</div>
                              </button>
                            </div>`;

if (html.includes(old_ui)) {
  html = html.replace(old_ui, new_ui);
} else {
  html = html.replace(old_ui.replace(/\n/g, '\r\n'), new_ui.replace(/\n/g, '\r\n'));
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully applied travel fixes!');
