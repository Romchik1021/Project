const fs = require('fs');
const path = require('path');

// 1. Update src/constants/database.ts
const dbPath = path.resolve('src/constants/database.ts');
let dbContent = fs.readFileSync(dbPath, 'utf8');
const oldMoDb = "{ id: 'mo', name: 'Подмосковье', dist: 3380, minLvl: 4 },";
const newMoDb = "{ id: 'podolsk', name: 'Подольск', dist: 3380, minLvl: 4 },";

if (dbContent.includes(oldMoDb)) {
  dbContent = dbContent.replace(oldMoDb, newMoDb);
  fs.writeFileSync(dbPath, dbContent, 'utf8');
  console.log('✓ Successfully updated src/constants/database.ts');
} else {
  console.log('src/constants/database.ts already has Подольск');
}

// 2. Update index.html
const indexPath = path.resolve('index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

const regexReplacements = [
  // A. getDistance
  {
    name: 'getDistance',
    regex: /(function getDistance\(c1, c2\) \{\r?\n)(\s+if \(!c1 \|\| !c2 \|\| c1 === c2\) return 0;)/,
    replace: '$1      if (c1 === \'Подмосковье\') c1 = \'Подольск\';\r\n      if (c2 === \'Подмосковье\') c2 = \'Подольск\';\r\n$2'
  },
  // B. CITY_PLATE_REGIONS
  {
    name: 'CITY_PLATE_REGIONS',
    regex: /('Подольск': '50',)/,
    replace: '$1\r\n      \'Подмосковье\': \'50\','
  },
  // C. REGIONAL_CLUSTERS
  {
    name: 'REGIONAL_CLUSTERS',
    regex: /desc: 'Гаражная классика и строительные универсалы Подмосковья'/,
    replace: "desc: 'Гаражная классика и строительные универсалы Подольска'"
  },
  // D. Startup sanitization block
  {
    name: 'Startup sanitization',
    regex: /\/\/\s*Автоматическая санитизация поврежденных null-значений при старте[\s\S]*?localStorage\.setItem\(SAVE_KEY, JSON\.stringify\(parsedSave\)\);\r?\n\s*\}\r?\n\s*\}\r?\n\s*\} catch \(_\) \{ \}/,
    replace: `// Автоматическая санитизация сохранений и миграция устаревших названий городов при старте
    try {
      if (typeof localStorage !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k) {
            const val = localStorage.getItem(k);
            if (val && typeof val === 'string' && val.includes('Подмосковье')) {
              localStorage.setItem(k, val.replace(/Подмосковье/g, 'Подольск'));
            }
          }
        }
      }
      const rawSave = localStorage.getItem(SAVE_KEY);
      if (rawSave) {
        const parsedSave = JSON.parse(rawSave);
        let changed = false;
        if (parsedSave?.player) {
          if (parsedSave.player.currentCity === 'Подмосковье') { parsedSave.player.currentCity = 'Подольск'; changed = true; }
          if (parsedSave.player.homeCity === 'Подмосковье') { parsedSave.player.homeCity = 'Подольск'; changed = true; }
          if (parsedSave.player.city === 'Подмосковье') { parsedSave.player.city = 'Подольск'; changed = true; }
          if (Array.isArray(parsedSave.player.boughtCities) && parsedSave.player.boughtCities.includes('Подмосковье')) {
            parsedSave.player.boughtCities = parsedSave.player.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c);
            changed = true;
          }
          ['cash', 'totalProfit', 'rep', 'level', 'xp'].forEach(prop => {
            if (parsedSave.player[prop] === null) {
              parsedSave.player[prop] = prop === 'cash' ? 90000 : (prop === 'rep' ? 5.0 : 0);
              changed = true;
            }
          });
        }
        if (Array.isArray(parsedSave?.marketCars)) {
          parsedSave.marketCars.forEach(c => {
            if (c) {
              if (c.city === 'Подмосковье') { c.city = 'Подольск'; changed = true; }
              if (c.currentCity === 'Подмосковье') { c.currentCity = 'Подольск'; changed = true; }
            }
          });
          changed = true;
        }
        if (Array.isArray(parsedSave?.garage)) {
          parsedSave.garage = parsedSave.garage.map(c => {
            if (!c) return null;
            if (c.city === 'Подмосковье') { c.city = 'Подольск'; changed = true; }
            if (c.currentCity === 'Подмосковье') { c.currentCity = 'Подольск'; changed = true; }
            const val = Number(c.currentValue || c.askingPrice || c.govPrice) || 50000;
            return {
              ...c,
              city: c.city === 'Подмосковье' ? 'Подольск' : (c.city || 'Москва'),
              currentCity: c.currentCity === 'Подмосковье' ? 'Подольск' : (c.currentCity || c.city || 'Москва'),
              currentValue: val,
              customSellingPrice: Number(c.customSellingPrice) || Math.round(val * 1.15),
              askingPrice: Number(c.askingPrice) || val
            };
          }).filter(Boolean);
          changed = true;
        }
        if (Array.isArray(parsedSave?.freelanceOrders)) {
          parsedSave.freelanceOrders.forEach(o => {
            if (o && o.city === 'Подмосковье') { o.city = 'Подольск'; changed = true; }
          });
          changed = true;
        }
        if (parsedSave?.travelState) {
          if (parsedSave.travelState.originCity === 'Подмосковье') { parsedSave.travelState.originCity = 'Подольск'; changed = true; }
          if (parsedSave.travelState.targetCity === 'Подмосковье') { parsedSave.travelState.targetCity = 'Подольск'; changed = true; }
          changed = true;
        }
        if (parsedSave?.marketFilter && parsedSave.marketFilter.city === 'Подмосковье') {
          parsedSave.marketFilter.city = 'Подольск';
          changed = true;
        }
        if (changed) {
          localStorage.setItem(SAVE_KEY, JSON.stringify(parsedSave));
        }
      }
    } catch (_) { }`
  },
  // E. Initial Player useState
  {
    name: 'Initial Player useState',
    regex: /(city: p\.city \|\| p\.homeCity \|\| p\.currentCity \|\| defaultPlayer\.city,\r?\n\s+homeCity: p\.homeCity \|\| p\.city \|\| p\.currentCity \|\| defaultPlayer\.homeCity,\r?\n\s+currentCity: p\.currentCity \|\| p\.city \|\| p\.homeCity \|\| defaultPlayer\.currentCity,[\s\S]*?boughtCities: Array\.isArray\(p\.boughtCities\) && p\.boughtCities\.length > 0 \? p\.boughtCities : \[p\.currentCity \|\| p\.homeCity \|\| 'Москва'\],)/,
    replace: `city: p.city === 'Подмосковье' ? 'Подольск' : (p.city || p.homeCity || p.currentCity || defaultPlayer.city),
                homeCity: p.homeCity === 'Подмосковье' ? 'Подольск' : (p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity),
                currentCity: p.currentCity === 'Подмосковье' ? 'Подольск' : (p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity),
                specialization: loadedSpec,
                patienceBonus: p.patienceBonus !== undefined ? p.patienceBonus : (loadedSpec === 'bargainer' ? 1 : 0),
                repairDiscount: p.repairDiscount !== undefined ? p.repairDiscount : (loadedSpec === 'mechanic' ? 0.20 : 0),
                garageSlots: p.garageSlots || p.garageCapacity || 2,
                garageCapacity: p.garageCapacity || p.garageSlots || 2,
                perks: { ...defaultPlayer.perks, ...(p.perks || {}) },
                equipment: { ...defaultPlayer.equipment, ...(p.equipment || {}) },
                starterQuests: { ...defaultPlayer.starterQuests, ...(p.starterQuests || {}) },
                boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : [(p.currentCity === 'Подмосковье' ? 'Подольск' : p.currentCity) || (p.homeCity === 'Подмосковье' ? 'Подольск' : p.homeCity) || 'Москва'],`
  },
  // F. Initial Garage useState
  {
    name: 'Initial Garage useState',
    regex: /(if \(Array\.isArray\(parsed\?\.garage\)\) \{\r?\n\s+return parsed\.garage\.map\(car => \{\r?\n\s+if \(!car\) return null;\r?\n\s+const safeVal = Number\(car\.currentValue \|\| car\.askingPrice \|\| car\.govPrice \|\| car\.marketValue\) \|\| 50000;\r?\n\s+return \{\r?\n\s+\.\.\.car,)(\r?\n\s+currentValue: safeVal,)/,
    replace: '$1\r\n                  city: car.city === \'Подмосковье\' ? \'Подольск\' : (car.city || \'Москва\'),\r\n                  currentCity: car.currentCity === \'Подмосковье\' ? \'Подольск\' : (car.currentCity || car.city || \'Москва\'),$2'
  },
  // G. Loading Player in useEffect
  {
    name: 'Loading Player in useEffect',
    regex: /(setPlayer\(prev => \(\{\r?\n\s+\.\.\.prev,\r?\n\s+\.\.\.p\.player,)(\r?\n\s+hasCompletedIntro: isRegistered,)/,
    replace: `$1\r\n                city: p.player.city === 'Подмосковье' ? 'Подольск' : (p.player.city || prev.city),\r\n                homeCity: p.player.homeCity === 'Подмосковье' ? 'Подольск' : (p.player.homeCity || prev.homeCity),\r\n                currentCity: p.player.currentCity === 'Подмосковье' ? 'Подольск' : (p.player.currentCity || prev.currentCity),\r\n                boughtCities: Array.isArray(p.player.boughtCities) ? p.player.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : prev.boughtCities,$2`
  },
  // H. Loading Garage in useEffect
  {
    name: 'Loading Garage in useEffect',
    regex: /(const migratedCar = \{\r?\n\s+\.\.\.car,)(\r?\n\s+make: currentMake,)/,
    replace: `$1\r\n                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),\r\n                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),$2`
  },
  // I. Loading Market in useEffect
  {
    name: 'Loading Market in useEffect',
    regex: /(if \(p\.marketCars && p\.marketCars\.length >= 60\) \{\r?\n\s+const migratedMarket = p\.marketCars\.map\(car => \{\r?\n\s+const tmpl = CAR_TEMPLATES\.find\(t => t\.make === car\.make && t\.model === car\.model\);\r?\n\s+return \{\r?\n\s+\.\.\.car,)(\r?\n\s+speed: car\.speed \|\|)/,
    replace: `$1\r\n                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),\r\n                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),$2`
  },
  // J. canInspectPhysicalCar
  {
    name: 'canInspectPhysicalCar',
    regex: /const isGarageCar = Boolean\(garage && garage\.some\(g => g\.id === activeCar\?\.id\)\);\r?\n\s+const canInspectPhysicalCar = Boolean\(!travelState\?\.inTransit && activeCar && \(isGarageCar \|\| activeCar\.city === player\.currentCity \|\| activeCar\.currentCity === player\.currentCity\)\);/,
    replace: `const isGarageCar = Boolean(garage && garage.some(g => g.id === activeCar?.id));
      const activeCarSafeCity = activeCar?.city === 'Подмосковье' ? 'Подольск' : (activeCar?.city || 'Москва');
      const activeCarSafeCurrentCity = activeCar?.currentCity === 'Подмосковье' ? 'Подольск' : (activeCar?.currentCity || activeCarSafeCity);
      const canInspectPhysicalCar = Boolean(!travelState?.inTransit && activeCar && (isGarageCar || activeCarSafeCity === player.currentCity || activeCarSafeCurrentCity === player.currentCity));`
  },
  // J2. travelToActiveCar
  {
    name: 'travelToActiveCar',
    regex: /showPush\('Сначала поездка', `Автомобиль находится в г\. \$\{activeCar\.city\}\. Выберите билет, чтобы осмотреть его на месте\.`\);/,
    replace: "showPush('Сначала поездка', `Автомобиль находится в г. ${activeCarSafeCity}. Выберите билет, чтобы осмотреть его на месте.`);"
  },
  // K. filteredCars
  {
    name: 'filteredCars',
    regex: /return marketCars\.filter\(car => \{\r?\n\s+if \(marketFilter\.category !== 'all' && car\.tier !== marketFilter\.category\) return false;\r?\n\s+if \(marketFilter\.city !== 'all' && car\.city !== marketFilter\.city\) return false;[\s\S]*?if \(marketFilter\.sortBy === 'city_asc'\) return a\.city\.localeCompare\(b\.city\);/,
    replace: `return marketCars.filter(car => {
          const carCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
          if (marketFilter.category !== 'all' && car.tier !== marketFilter.category) return false;
          if (marketFilter.city !== 'all' && carCity !== marketFilter.city) return false;
          if (marketFilter.search && !car.fullName.toLowerCase().includes(marketFilter.search.toLowerCase())) return false;
          return true;
        }).sort((a, b) => {
          if (targetedCarId) {
            if (a.id === targetedCarId) return -1;
            if (b.id === targetedCarId) return 1;
          }

          const aCity = a.city === 'Подмосковье' ? 'Подольск' : (a.city || 'Москва');
          const bCity = b.city === 'Подмосковье' ? 'Подольск' : (b.city || 'Москва');

          if (marketFilter.sortBy === 'current_city') {
            const aIsLocal = aCity === player.currentCity ? 0 : 1;
            const bIsLocal = bCity === player.currentCity ? 0 : 1;
            if (aIsLocal !== bIsLocal) return aIsLocal - bIsLocal;
            const aDist = getDistance(player.currentCity, aCity);
            const bDist = getDistance(player.currentCity, bCity);
            if (aDist !== bDist) return aDist - bDist;
            return a.askingPrice - b.askingPrice;
          }
          if (marketFilter.sortBy === 'price_asc') return a.askingPrice - b.askingPrice;
          if (marketFilter.sortBy === 'price_desc') return b.askingPrice - a.askingPrice;
          if (marketFilter.sortBy === 'city_asc') return aCity.localeCompare(bCity);`
  },
  // L. Market car cards map
  {
    name: 'Market car cards map',
    regex: /filteredCars\.slice\(0, visibleMarketCount\)\.map\(car => \{\r?\n\s+const isLocalCity = car\.city === player\.currentCity;/,
    replace: `filteredCars.slice(0, visibleMarketCount).map(car => {
                          const carCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
                          const isLocalCity = carCity === player.currentCity;`
  },
  // L2. Market badge
  {
    name: 'Market badge',
    regex: /(📍 \{car)\.city(\})/,
    replace: '$1City$2'
  },
  // M. Market ticket button
  {
    name: 'Market ticket button',
    regex: /showPush\('Другой город', `Авто в г\. \$\{car\.city\}\. Выберите билет\.`\);\r?\n\s*\}\}\r?\n\s*className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition"\r?\n\s*>\r?\n\s*<i className="fa-solid fa-ticket"><\/i> В г\. \{car\.city\}/,
    replace: `showPush('Другой город', \`Авто в г. \${carCity}. Выберите билет.\`);
                                        }}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition"
                                      >
                                        <i className="fa-solid fa-ticket"></i> В г. {carCity}`
  },
  // N. selectedCar detail geoLabel
  {
    name: 'selectedCar detail geoLabel',
    regex: /const cityDist = getDistance\(player\.currentCity, selectedCar\.city\);\r?\n\s+const geoLabel = isSelectedCarLocal\r?\n\s+\? `📍 г\. \$\{selectedCar\.city\} • В вашем городе`\r?\n\s+: `📍 г\. \$\{selectedCar\.city\} • \$\{cityDist\.toLocaleString\(\)\} км от вас`;/,
    replace: `const selCarCity = selectedCar.city === 'Подмосковье' ? 'Подольск' : (selectedCar.city || 'Москва');
                      const cityDist = getDistance(player.currentCity, selCarCity);
                      const geoLabel = isSelectedCarLocal
                        ? \`📍 г. \${selCarCity} • В вашем городе\`
                        : \`📍 г. \${selCarCity} • \${cityDist.toLocaleString()} км от вас\`;`
  },
  // O. selectedCar ticket button
  {
    name: 'selectedCar ticket button',
    regex: /showPush\('Другой город', `Авто в г\. \$\{selectedCar\.city\}\. Выберите билет\.`\);\r?\n\s*\}\}\r?\n\s*className="flex-1 py-3\.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1\.5 shadow text-center leading-snug whitespace-normal"\r?\n\s*>\r?\n\s*<i className="fa-solid fa-ticket shrink-0"><\/i>\r?\n\s*<span>Билет в г\. \{selectedCar\.city\}<\/span>/,
    replace: `showPush('Другой город', \`Авто в г. \${selCarCity}. Выберите билет.\`);
                                  }}
                                  className="flex-1 py-3.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-ticket shrink-0"></i>
                                  <span>Билет в г. {selCarCity}</span>`
  },
  // P. activeCar banner in inspect
  {
    name: 'activeCar banner in inspect',
    regex: /<span>Удалённый просмотр: авто находится в г\. \{activeCar\.city\}<\/span>([\s\S]*?<span>Выбрать билет в г\. )\{activeCar\.city\}(<\/span>)/,
    replace: '<span>Удалённый просмотр: авто находится в г. {activeCarSafeCity}</span>$1{activeCarSafeCity}$2'
  }
];

let applied = 0;
for (const r of regexReplacements) {
  if (r.regex.test(indexHtml)) {
    indexHtml = indexHtml.replace(r.regex, r.replace);
    applied++;
    console.log(`✓ Applied: ${r.name}`);
  } else {
    console.error(`✗ FAILED regex for: ${r.name}`);
  }
}

if (applied === regexReplacements.length) {
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
  console.log(`\n🎉 Successfully applied all ${applied} regex replacements to index.html!`);
} else {
  console.error(`\n❌ Error: Only ${applied} of ${regexReplacements.length} matched. Aborting.`);
  process.exit(1);
}
