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
const isCrlf = indexHtml.includes('\r\n');
const eol = isCrlf ? '\r\n' : '\n';

// Normalize CRLF in replacements helper
function norm(str) {
  return str.replace(/\r?\n/g, eol);
}

// Replacement chunks
const replacements = [
  // A. getDistance
  {
    name: 'getDistance',
    target: norm(`    function getDistance(c1, c2) {
      if (!c1 || !c2 || c1 === c2) return 0;`),
    replacement: norm(`    function getDistance(c1, c2) {
      if (c1 === 'Подмосковье') c1 = 'Подольск';
      if (c2 === 'Подмосковье') c2 = 'Подольск';
      if (!c1 || !c2 || c1 === c2) return 0;`)
  },
  // B. CITY_PLATE_REGIONS
  {
    name: 'CITY_PLATE_REGIONS',
    target: norm(`'Подольск': '50',`),
    replacement: norm(`'Подольск': '50',
      'Подмосковье': '50',`)
  },
  // C. REGIONAL_CLUSTERS
  {
    name: 'REGIONAL_CLUSTERS',
    target: norm(`desc: 'Гаражная классика и строительные универсалы Подмосковья'`),
    replacement: norm(`desc: 'Гаражная классика и строительные универсалы Подольска'`)
  },
  // D. Startup sanitization block
  {
    name: 'Startup sanitization',
    target: norm(`    // Автоматическая санитизация поврежденных null-значений при старте
    try {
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
        if (Array.isArray(parsedSave?.garage)) {
          parsedSave.garage = parsedSave.garage.map(c => {
            if (!c) return null;
            const val = Number(c.currentValue || c.askingPrice || c.govPrice) || 50000;
            return {
              ...c,
              currentValue: val,
              customSellingPrice: Number(c.customSellingPrice) || Math.round(val * 1.15),
              askingPrice: Number(c.askingPrice) || val
            };
          }).filter(Boolean);
          changed = true;
        }
        if (changed) {
          localStorage.setItem(SAVE_KEY, JSON.stringify(parsedSave));
        }
      }
    } catch (_) { }`),
    replacement: norm(`    // Автоматическая санитизация сохранений и миграция устаревших названий городов при старте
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
    } catch (_) { }`)
  },
  // E. Initial Player useState
  {
    name: 'Initial Player useState',
    target: norm(`city: p.city || p.homeCity || p.currentCity || defaultPlayer.city,
                homeCity: p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity,
                currentCity: p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity,
                specialization: loadedSpec,
                patienceBonus: p.patienceBonus !== undefined ? p.patienceBonus : (loadedSpec === 'bargainer' ? 1 : 0),
                repairDiscount: p.repairDiscount !== undefined ? p.repairDiscount : (loadedSpec === 'mechanic' ? 0.20 : 0),
                garageSlots: p.garageSlots || p.garageCapacity || 2,
                garageCapacity: p.garageCapacity || p.garageSlots || 2,
                perks: { ...defaultPlayer.perks, ...(p.perks || {}) },
                equipment: { ...defaultPlayer.equipment, ...(p.equipment || {}) },
                starterQuests: { ...defaultPlayer.starterQuests, ...(p.starterQuests || {}) },
                boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities : [p.currentCity || p.homeCity || 'Москва'],`),
    replacement: norm(`city: p.city === 'Подмосковье' ? 'Подольск' : (p.city || p.homeCity || p.currentCity || defaultPlayer.city),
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
                boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : [(p.currentCity === 'Подмосковье' ? 'Подольск' : p.currentCity) || (p.homeCity === 'Подмосковье' ? 'Подольск' : p.homeCity) || 'Москва'],`)
  },
  // F. Initial Garage useState
  {
    name: 'Initial Garage useState',
    target: norm(`if (Array.isArray(parsed?.garage)) {
              return parsed.garage.map(car => {
                if (!car) return null;
                const safeVal = Number(car.currentValue || car.askingPrice || car.govPrice || car.marketValue) || 50000;
                return {
                  ...car,
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: Number(car.customSellingPrice) || Math.round(safeVal * 1.15),
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };
              }).filter(Boolean);
            }`),
    replacement: norm(`if (Array.isArray(parsed?.garage)) {
              return parsed.garage.map(car => {
                if (!car) return null;
                const safeVal = Number(car.currentValue || car.askingPrice || car.govPrice || car.marketValue) || 50000;
                return {
                  ...car,
                  city: car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва'),
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || car.city || 'Москва'),
                  currentValue: safeVal,
                  askingPrice: Number(car.askingPrice) || safeVal,
                  customSellingPrice: Number(car.customSellingPrice) || Math.round(safeVal * 1.15),
                  buyPrice: Number(car.buyPrice) || safeVal,
                  repairSpent: Number(car.repairSpent) || 0
                };
              }).filter(Boolean);
            }`)
  },
  // G. Loading Player in useEffect
  {
    name: 'Loading Player in useEffect',
    target: norm(`setPlayer(prev => ({
                ...prev,
                ...p.player,
                hasCompletedIntro: isRegistered,
                garageCapacity: Math.min(105, p.player.garageCapacity || 2),
                svhStorage: Array.isArray(p.player.svhStorage) ? p.player.svhStorage : (prev.svhStorage || []),
                unlockedAchievements: sanitizedAchievements,`),
    replacement: norm(`setPlayer(prev => ({
                ...prev,
                ...p.player,
                city: p.player.city === 'Подмосковье' ? 'Подольск' : (p.player.city || prev.city),
                homeCity: p.player.homeCity === 'Подмосковье' ? 'Подольск' : (p.player.homeCity || prev.homeCity),
                currentCity: p.player.currentCity === 'Подмосковье' ? 'Подольск' : (p.player.currentCity || prev.currentCity),
                boughtCities: Array.isArray(p.player.boughtCities) ? p.player.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : prev.boughtCities,
                hasCompletedIntro: isRegistered,
                garageCapacity: Math.min(105, p.player.garageCapacity || 2),
                svhStorage: Array.isArray(p.player.svhStorage) ? p.player.svhStorage : (prev.svhStorage || []),
                unlockedAchievements: sanitizedAchievements,`)
  },
  // H. Loading Garage in useEffect
  {
    name: 'Loading Garage in useEffect',
    target: norm(`const migratedCar = {
                  ...car,
                  make: currentMake,
                  model: currentModel,`),
    replacement: norm(`const safeCarCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
                const safeCarCurrentCity = car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || safeCarCity);
                const migratedCar = {
                  ...car,
                  city: safeCarCity,
                  currentCity: safeCarCurrentCity,
                  make: currentMake,
                  model: currentModel,`)
  },
  // I. Loading Market in useEffect
  {
    name: 'Loading Market in useEffect',
    target: norm(`if (p.freelanceOrders && Array.isArray(p.freelanceOrders) && p.freelanceOrders.length > 0) {
              setFreelanceOrders(p.freelanceOrders);
            }
            if (p.pendingScandals && Array.isArray(p.pendingScandals)) {
              setPendingScandals(p.pendingScandals);
            }

            if (p.marketCars && p.marketCars.length >= 60) {
              const migratedMarket = p.marketCars.map(car => {
                const tmpl = CAR_TEMPLATES.find(t => t.make === car.make && t.model === car.model);
                return {
                  ...car,
                  speed: car.speed || (tmpl ? tmpl.speed : 200),
                  govPrice: car.govPrice || (tmpl ? (tmpl.govPrice || tmpl.maxPrice) : car.currentValue) || car.marketValue || 500000
                };
              });
              setMarketCars(migratedMarket);
            }`),
    replacement: norm(`if (p.freelanceOrders && Array.isArray(p.freelanceOrders) && p.freelanceOrders.length > 0) {
              setFreelanceOrders(p.freelanceOrders.map(o => o && o.city === 'Подмосковье' ? { ...o, city: 'Подольск' } : o));
            }
            if (p.pendingScandals && Array.isArray(p.pendingScandals)) {
              setPendingScandals(p.pendingScandals);
            }

            if (p.marketCars && p.marketCars.length >= 60) {
              const migratedMarket = p.marketCars.map(car => {
                const tmpl = CAR_TEMPLATES.find(t => t.make === car.make && t.model === car.model);
                const safeCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
                return {
                  ...car,
                  city: safeCity,
                  currentCity: car.currentCity === 'Подмосковье' ? 'Подольск' : (car.currentCity || safeCity),
                  speed: car.speed || (tmpl ? tmpl.speed : 200),
                  govPrice: car.govPrice || (tmpl ? (tmpl.govPrice || tmpl.maxPrice) : car.currentValue) || car.marketValue || 500000
                };
              });
              setMarketCars(migratedMarket);
            }`)
  },
  // J. canInspectPhysicalCar
  {
    name: 'canInspectPhysicalCar',
    target: norm(`const isGarageCar = Boolean(garage && garage.some(g => g.id === activeCar?.id));
      const canInspectPhysicalCar = Boolean(!travelState?.inTransit && activeCar && (isGarageCar || activeCar.city === player.currentCity || activeCar.currentCity === player.currentCity));`),
    replacement: norm(`const isGarageCar = Boolean(garage && garage.some(g => g.id === activeCar?.id));
      const activeCarSafeCity = activeCar?.city === 'Подмосковье' ? 'Подольск' : (activeCar?.city || 'Москва');
      const activeCarSafeCurrentCity = activeCar?.currentCity === 'Подмосковье' ? 'Подольск' : (activeCar?.currentCity || activeCarSafeCity);
      const canInspectPhysicalCar = Boolean(!travelState?.inTransit && activeCar && (isGarageCar || activeCarSafeCity === player.currentCity || activeCarSafeCurrentCity === player.currentCity));`)
  },
  // J2. travelToActiveCar
  {
    name: 'travelToActiveCar',
    target: norm(`showPush('Сначала поездка', \`Автомобиль находится в г. \${activeCar.city}. Выберите билет, чтобы осмотреть его на месте.\`);`),
    replacement: norm(`showPush('Сначала поездка', \`Автомобиль находится в г. \${activeCarSafeCity}. Выберите билет, чтобы осмотреть его на месте.\`);`)
  },
  // K. filteredCars
  {
    name: 'filteredCars',
    target: norm(`return marketCars.filter(car => {
          if (marketFilter.category !== 'all' && car.tier !== marketFilter.category) return false;
          if (marketFilter.city !== 'all' && car.city !== marketFilter.city) return false;
          if (marketFilter.search && !car.fullName.toLowerCase().includes(marketFilter.search.toLowerCase())) return false;
          return true;
        }).sort((a, b) => {
          if (targetedCarId) {
            if (a.id === targetedCarId) return -1;
            if (b.id === targetedCarId) return 1;
          }

          if (marketFilter.sortBy === 'current_city') {
            const aIsLocal = a.city === player.currentCity ? 0 : 1;
            const bIsLocal = b.city === player.currentCity ? 0 : 1;
            if (aIsLocal !== bIsLocal) return aIsLocal - bIsLocal;
            const aDist = getDistance(player.currentCity, a.city);
            const bDist = getDistance(player.currentCity, b.city);
            if (aDist !== bDist) return aDist - bDist;
            return a.askingPrice - b.askingPrice;
          }
          if (marketFilter.sortBy === 'price_asc') return a.askingPrice - b.askingPrice;
          if (marketFilter.sortBy === 'price_desc') return b.askingPrice - a.askingPrice;
          if (marketFilter.sortBy === 'city_asc') return a.city.localeCompare(b.city);`),
    replacement: norm(`return marketCars.filter(car => {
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
          if (marketFilter.sortBy === 'city_asc') return aCity.localeCompare(bCity);`)
  },
  // L. Market car cards map
  {
    name: 'Market car cards map',
    target: norm(`filteredCars.slice(0, visibleMarketCount).map(car => {
                          const isLocalCity = car.city === player.currentCity;
                          const isTargeted = targetedCarId === car.id;
                          const isSelected = selectedCar && selectedCar.id === car.id;
                          const askingPrice = car.agreedPrice || car.askingPrice;
                          const isInspected = isCarInspected(car);
                          const hasCoolMods = car.mods?.hasWheels || car.mods?.hasSub || car.mods?.hasCoolPlate;

                          return (
                            <div
                              key={car.id}
                              onClick={() => setActiveCarId(car.id)}
                              className={\`bg-slate-900 border rounded-2xl p-3.5 space-y-2.5 transition shadow-lg relative cursor-pointer hover:shadow-xl hover:border-slate-700/50 \${isSelected ? 'ring-2 ring-amber-400 border-amber-400 bg-slate-900/95' : isTargeted ? 'border-amber-400/80 ring-1 ring-amber-400/30' : 'border-slate-800/90'} market-car-card\`}
                            >
                              {isTargeted && (
                                <span className="absolute -top-2.5 right-3 bg-amber-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                                  Выбранный лот
                                </span>
                              )}
                              {car.isDepositPaid && (
                                <span className="absolute -top-2.5 left-3 bg-emerald-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                                  <i className="fa-solid fa-shield-halved"></i> Забронировано
                                </span>
                              )}

                              <div className="flex justify-between items-start">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-black text-white truncate">{car.fullName}</span>
                                    <span className="text-[10px] text-slate-400 font-mono shrink-0">({car.year})</span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                                    <span>{car.mileage.toLocaleString()} км</span>
                                    <span className="text-slate-600">•</span>
                                    <span>{car.drive}</span>
                                    <span className="text-slate-600">•</span>
                                    <span className="flex items-center gap-0.5"><i className="fa-solid fa-gauge-high text-amber-400/80 text-[9px]"></i> {car.speed} км/ч</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <span className={\`text-[10px] font-bold px-2 py-0.5 rounded-full border \${isLocalCity ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'}\`}>
                                    📍 {car.city}
                                  </span>
                                </div>
                              </div>`),
    replacement: norm(`filteredCars.slice(0, visibleMarketCount).map(car => {
                          const carCity = car.city === 'Подмосковье' ? 'Подольск' : (car.city || 'Москва');
                          const isLocalCity = carCity === player.currentCity;
                          const isTargeted = targetedCarId === car.id;
                          const isSelected = selectedCar && selectedCar.id === car.id;
                          const askingPrice = car.agreedPrice || car.askingPrice;
                          const isInspected = isCarInspected(car);
                          const hasCoolMods = car.mods?.hasWheels || car.mods?.hasSub || car.mods?.hasCoolPlate;

                          return (
                            <div
                              key={car.id}
                              onClick={() => setActiveCarId(car.id)}
                              className={\`bg-slate-900 border rounded-2xl p-3.5 space-y-2.5 transition shadow-lg relative cursor-pointer hover:shadow-xl hover:border-slate-700/50 \${isSelected ? 'ring-2 ring-amber-400 border-amber-400 bg-slate-900/95' : isTargeted ? 'border-amber-400/80 ring-1 ring-amber-400/30' : 'border-slate-800/90'} market-car-card\`}
                            >
                              {isTargeted && (
                                <span className="absolute -top-2.5 right-3 bg-amber-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                                  Выбранный лот
                                </span>
                              )}
                              {car.isDepositPaid && (
                                <span className="absolute -top-2.5 left-3 bg-emerald-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                                  <i className="fa-solid fa-shield-halved"></i> Забронировано
                                </span>
                              )}

                              <div className="flex justify-between items-start">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-black text-white truncate">{car.fullName}</span>
                                    <span className="text-[10px] text-slate-400 font-mono shrink-0">({car.year})</span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                                    <span>{car.mileage.toLocaleString()} км</span>
                                    <span className="text-slate-600">•</span>
                                    <span>{car.drive}</span>
                                    <span className="text-slate-600">•</span>
                                    <span className="flex items-center gap-0.5"><i className="fa-solid fa-gauge-high text-amber-400/80 text-[9px]"></i> {car.speed} км/ч</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <span className={\`text-[10px] font-bold px-2 py-0.5 rounded-full border \${isLocalCity ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'}\`}>
                                    📍 {carCity}
                                  </span>
                                </div>
                              </div>`)
  },
  // M. Market ticket button
  {
    name: 'Market ticket button',
    target: norm(`showPush('Другой город', \`Авто в г. \${car.city}. Выберите билет.\`);
                                        }}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition"
                                      >
                                        <i className="fa-solid fa-ticket"></i> В г. {car.city}
                                      </button>`),
    replacement: norm(`showPush('Другой город', \`Авто в г. \${carCity}. Выберите билет.\`);
                                        }}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs active:scale-95 transition"
                                      >
                                        <i className="fa-solid fa-ticket"></i> В г. {carCity}
                                      </button>`)
  },
  // N. selectedCar detail geoLabel
  {
    name: 'selectedCar detail geoLabel',
    target: norm(`const cityDist = getDistance(player.currentCity, selectedCar.city);
                      const geoLabel = isSelectedCarLocal
                        ? \`📍 г. \${selectedCar.city} • В вашем городе\`
                        : \`📍 г. \${selectedCar.city} • \${cityDist.toLocaleString()} км от вас\`;`),
    replacement: norm(`const selCarCity = selectedCar.city === 'Подмосковье' ? 'Подольск' : (selectedCar.city || 'Москва');
                      const cityDist = getDistance(player.currentCity, selCarCity);
                      const geoLabel = isSelectedCarLocal
                        ? \`📍 г. \${selCarCity} • В вашем городе\`
                        : \`📍 г. \${selCarCity} • \${cityDist.toLocaleString()} км от вас\`;`)
  },
  // O. selectedCar ticket button
  {
    name: 'selectedCar ticket button',
    target: norm(`showPush('Другой город', \`Авто в г. \${selectedCar.city}. Выберите билет.\`);
                                  }}
                                  className="flex-1 py-3.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-ticket shrink-0"></i>
                                  <span>Билет в г. {selectedCar.city}</span>`),
    replacement: norm(`showPush('Другой город', \`Авто в г. \${selCarCity}. Выберите билет.\`);
                                  }}
                                  className="flex-1 py-3.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-ticket shrink-0"></i>
                                  <span>Билет в г. {selCarCity}</span>`)
  },
  // P. activeCar banner in inspect
  {
    name: 'activeCar banner in inspect',
    target: norm(`<span>Удалённый просмотр: авто находится в г. {activeCar.city}</span>
                          </div>
                          <div className="text-slate-300">Сейчас доступны только юридические проверки. Для замера кузова и диагностики двигателя сначала купите билет и посетите город.</div>
                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <button
                              onClick={travelToActiveCar}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-ticket"></i>
                              <span>Выбрать билет в г. {activeCar.city}</span>`),
    replacement: norm(`<span>Удалённый просмотр: авто находится в г. {activeCarSafeCity}</span>
                          </div>
                          <div className="text-slate-300">Сейчас доступны только юридические проверки. Для замера кузова и диагностики двигателя сначала купите билет и посетите город.</div>
                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <button
                              onClick={travelToActiveCar}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-ticket"></i>
                              <span>Выбрать билет в г. {activeCarSafeCity}</span>`)
  }
];

let successCount = 0;
for (const r of replacements) {
  if (indexHtml.includes(r.target)) {
    indexHtml = indexHtml.replace(r.target, r.replacement);
    successCount++;
    console.log(`✓ Applied: ${r.name}`);
  } else {
    console.error(`✗ FAILED to find target for: ${r.name}`);
  }
}

if (successCount === replacements.length) {
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
  console.log(`\n🎉 Successfully applied all ${successCount} replacements to index.html!`);
} else {
  console.error(`\n❌ Error: Only ${successCount} of ${replacements.length} replacements matched. Aborting save.`);
  process.exit(1);
}
