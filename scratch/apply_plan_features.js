const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update CITIES_DB with lat/lon and getDistance with Haversine fallback and helper functions
const oldCitiesBlock = `    const CITIES_DB = [
      { id: 'nsk', name: 'Новосибирск', dist: 3226, minLvl: 4 },
      { id: 'omsk', name: 'Омск', dist: 2577, minLvl: 3 },
      { id: 'krs', name: 'Красноярск', dist: 4001, minLvl: 4 },
      { id: 'ekb', name: 'Екатеринбург', dist: 1664, minLvl: 2 },
      { id: 'sam', name: 'Самара', dist: 1095, minLvl: 2 },
      { id: 'kzn', name: 'Казань', dist: 830, minLvl: 1 },
      { id: 'nn', name: 'Нижний Новгород', dist: 431, minLvl: 1 },
      { id: 'msk', name: 'Москва', dist: 0, minLvl: 1 },
      { id: 'podolsk', name: 'Подольск', dist: 42, minLvl: 1 },
      { id: 'tver', name: 'Тверь', dist: 182, minLvl: 1 },
      { id: 'spb', name: 'Санкт-Петербург', dist: 706, minLvl: 1 },
      { id: 'krd', name: 'Краснодар', dist: 1348, minLvl: 2 },
      { id: 'nvr', name: 'Новороссийск', dist: 1493, minLvl: 2 },
      { id: 'blg', name: 'Благовещенск', dist: 7560, minLvl: 6 },
      { id: 'khb', name: 'Хабаровск', dist: 8244, minLvl: 6 },
      { id: 'vld', name: 'Владивосток', dist: 8715, minLvl: 6 },
    ];`;

const newCitiesBlock = `    const CITIES_DB = [
      { id: 'nsk', name: 'Новосибирск', dist: 3226, minLvl: 4, lat: 55.0084, lon: 82.9357 },
      { id: 'omsk', name: 'Омск', dist: 2577, minLvl: 3, lat: 54.9885, lon: 73.3242 },
      { id: 'krs', name: 'Красноярск', dist: 4001, minLvl: 4, lat: 56.0153, lon: 92.8932 },
      { id: 'ekb', name: 'Екатеринбург', dist: 1664, minLvl: 2, lat: 56.8389, lon: 60.6057 },
      { id: 'sam', name: 'Самара', dist: 1095, minLvl: 2, lat: 53.1959, lon: 50.1002 },
      { id: 'kzn', name: 'Казань', dist: 830, minLvl: 1, lat: 55.8304, lon: 49.0661 },
      { id: 'nn', name: 'Нижний Новгород', dist: 431, minLvl: 1, lat: 56.2965, lon: 43.9361 },
      { id: 'msk', name: 'Москва', dist: 0, minLvl: 1, lat: 55.7558, lon: 37.6173 },
      { id: 'podolsk', name: 'Подольск', dist: 42, minLvl: 1, lat: 55.4312, lon: 37.5458 },
      { id: 'tver', name: 'Тверь', dist: 182, minLvl: 1, lat: 56.8587, lon: 35.9176 },
      { id: 'spb', name: 'Санкт-Петербург', dist: 706, minLvl: 1, lat: 59.9343, lon: 30.3351 },
      { id: 'krd', name: 'Краснодар', dist: 1348, minLvl: 2, lat: 45.0355, lon: 38.9754 },
      { id: 'nvr', name: 'Новороссийск', dist: 1493, minLvl: 2, lat: 44.7154, lon: 37.7619 },
      { id: 'blg', name: 'Благовещенск', dist: 7560, minLvl: 6, lat: 50.2796, lon: 127.5405 },
      { id: 'khb', name: 'Хабаровск', dist: 8244, minLvl: 6, lat: 48.4827, lon: 135.0838 },
      { id: 'vld', name: 'Владивосток', dist: 8715, minLvl: 6, lat: 43.1155, lon: 131.8855 },
    ];`;

html = html.replace(oldCitiesBlock, newCitiesBlock);

const oldGetDistanceBlock = `    function getDistance(c1, c2) {
      if (!c1 || !c2 || c1 === c2) return 0;
      if (CITY_DISTANCES[c1]?.[c2] !== undefined) return CITY_DISTANCES[c1][c2];
      if (CITY_DISTANCES[c2]?.[c1] !== undefined) return CITY_DISTANCES[c2][c1];
      const city1 = CITIES_DB.find(c => c.name === c1) || CITIES_DB[0];
      const city2 = CITIES_DB.find(c => c.name === c2) || CITIES_DB[0];
      return Math.abs((city1.dist || 0) - (city2.dist || 0));
    }`;

const newGetDistanceBlock = `    function getDistance(c1, c2) {
      if (!c1 || !c2 || c1 === c2) return 0;
      if (CITY_DISTANCES[c1]?.[c2] !== undefined) return CITY_DISTANCES[c1][c2];
      if (CITY_DISTANCES[c2]?.[c1] !== undefined) return CITY_DISTANCES[c2][c1];

      // 4. Геодезический расчёт (Haversine + дорожный коэффициент 1.25) как надёжный fallback:
      const city1 = CITIES_DB.find(c => c.name === c1 || c.id === c1);
      const city2 = CITIES_DB.find(c => c.name === c2 || c.id === c2);
      if (city1?.lat && city1?.lon && city2?.lat && city2?.lon) {
        const R = 6371;
        const dLat = (city2.lat - city1.lat) * (Math.PI / 180);
        const dLon = (city2.lon - city1.lon) * (Math.PI / 180);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(city1.lat * (Math.PI / 180)) * Math.cos(city2.lat * (Math.PI / 180)) * (Math.sin(dLon / 2) ** 2);
        const airDist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(airDist * 1.25);
      }

      return Math.abs((city1?.dist || 0) - (city2?.dist || 0)) || 500;
    }

    // 1. Расчёт стоимости доставки автомобиля автовозом
    function getCarTransportCost(dist) {
      return Math.round(5000 + (dist || 0) * 11.5);
    }

    // 2. Реалистичное время в пути для антуража билетов
    function getFlightRealTime(dist) {
      if (dist < 200) return null;
      const hours = Math.round((dist / 750 + 0.8) * 10) / 10;
      return \`~\${hours} ч в небе\`;
    }

    function getTrainRealTime(dist) {
      if (dist <= 60) return '~45 мин в пути';
      if (dist <= 150) return '~1.5 ч в пути';
      const hours = Math.round(dist / 75 + 0.5);
      if (hours >= 24) return \`~\${(hours / 24).toFixed(1)} сут в пути\`;
      return \`~\${hours} ч в пути\`;
    }

    function getPoputkaRealTime(dist) {
      const hours = Math.round(dist / 80 + 0.5);
      if (hours >= 24) return \`~\${(hours / 24).toFixed(1)} сут в пути\`;
      return \`~\${Math.max(1, hours)} ч в пути\`;
    }`;

html = html.replace(oldGetDistanceBlock, newGetDistanceBlock);

// 2. Update sortedCitiesForTravel in App component
const oldSortedBlock = `      const sortedCitiesForTravel = useMemo(() => {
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

const newSortedBlock = `      const sortedCitiesForTravel = useMemo(() => {
        return CITIES_DB.filter(c => c.name !== player.currentCity).map(city => {
          const dist = getDistance(player.currentCity, city.name);
          const isLocked = dist > getMaxTravelDistByLevel(player.level);
          const logDiscount = Math.max(0.40, 1 - ((player.perks.logistics || 0) * 0.10));
          const hasFlight = dist >= 200;
          const planeCost = hasFlight ? Math.max(1500, Math.round((5000 + dist * 4.8) * logDiscount)) : 0;
          const trainCost = Math.max(700, Math.round((2200 + dist * 2.2) * logDiscount));
          const poputkaCost = Math.max(350, Math.round((1400 + dist * 1.5) * logDiscount));

          // Стоимость автовоза
          const carTransportCost = getCarTransportCost(dist);

          // Реалистичное время в пути
          const planeRealTime = getFlightRealTime(dist);
          const trainRealTime = getTrainRealTime(dist);
          const poputkaRealTime = getPoputkaRealTime(dist);

          // Адаптивное название на коротких дистанциях
          const isShortGround = dist <= 150;
          const groundTitle = isShortGround ? 'Ласточка' : 'Поезд';

          return {
            ...city,
            dist,
            isLocked,
            hasFlight,
            planeCost,
            trainCost,
            poputkaCost,
            carTransportCost,
            planeRealTime,
            trainRealTime,
            poputkaRealTime,
            isShortGround,
            groundTitle
          };
        }).sort((a, b) => a.dist - b.dist);
      }, [player.currentCity, player.level, player.perks.logistics]);`;

html = html.replace(oldSortedBlock, newSortedBlock);

// 3. Update executeDirectTravel modeName
const oldExecDirectTarget = `        const modeName = normalizedMode === 'poputka' ? 'Попутка' : (normalizedMode === 'train' ? 'Поезд' : 'Самолёт');`;
const newExecDirectTarget = `        const isShortGround = dist <= 150;
        const groundTitle = isShortGround ? 'Ласточка' : 'Поезд';
        const modeName = normalizedMode === 'poputka' ? 'Попутка' : (normalizedMode === 'train' ? groundTitle : 'Самолёт');`;

html = html.replace(oldExecDirectTarget, newExecDirectTarget);

// 4. Update train transit screen title
html = html.replace(
  `<i className="fa-solid fa-train"></i> Поезд № 026С «Сибиряк»`,
  `<i className="fa-solid fa-train"></i> {travelState.modeName === 'Ласточка' ? 'Скоростной электропоезд «Ласточка»' : 'Поезд № 026С «Сибиряк»'}`
);

// 5. Add orderCarCarrier function after buyCarFinal
const buyCarFinalEnd = `        if (updatedCities.length >= 4) {
          checkAchievements('fed_network');
        }
      };`;

const orderCarCarrierFunc = `        if (updatedCities.length >= 4) {
          checkAchievements('fed_network');
        }
      };

      // 1. Заказ автовоза для удаленной доставки купленного автомобиля в гараж игрока
      const orderCarCarrier = (car) => {
        if (!tryAcquireActionLock(400)) return;
        if (!car || car.isBlocked) return;
        const dist = getDistance(player.currentCity, car.city);
        const carrierCost = getCarTransportCost(dist);
        const carPrice = car.agreedPrice || car.askingPrice;
        const totalCost = carPrice + carrierCost;

        if (garageRef.current.length >= playerRef.current.garageCapacity) {
          showPush('Гараж полон!', \`Лимит: \${playerRef.current.garageCapacity} авто. Расширьте гараж.\`);
          return;
        }

        if (playerRef.current.cash < totalCost) {
          showPush('Недостаточно денег!', \`Нужно \${formatNumber(totalCost)} ₽ (авто: \${formatNumber(carPrice)} ₽ + автовоз: \${formatNumber(carrierCost)} ₽).\`);
          return;
        }

        const confirmText = \`Оформить покупку «\${car.fullName}» с доставкой автовозом из г. \${car.city} в г. \${player.currentCity}?\\n\\n\` +
          \`• Стоимость авто: \${formatNumber(carPrice)} ₽\\n\` +
          \`• Доставка автовозом (\${formatNumber(dist)} км): \${formatNumber(carrierCost)} ₽\\n\` +
          \`• ИТОГО К ОПЛАТЕ: \${formatNumber(totalCost)} ₽\\n\\n\` +
          \`Автомобиль будет куплен удалённо и доставлен прямо в ваш гараж в г. \${player.currentCity}.\`;

        if (!window.confirm(confirmText)) return;

        sfx.playCash?.();
        const defaultCustomPrice = Math.round(carPrice * (1 + getMaxMarkupForTier(car.tier, player.level) / 100));

        const bought = {
          ...car,
          isOwned: true,
          buyPrice: carPrice,
          carrierSpent: carrierCost,
          currentValue: car.marketValue,
          customSellingPrice: defaultCustomPrice,
          currentCity: player.currentCity,
          city: player.currentCity,
          isListed: false,
          listedAt: null,
          repairSpent: 0
        };

        const updatedCities = Array.from(new Set([...(player.boughtCities || []), car.city]));

        setPlayer(p => ({
          ...p,
          cash: p.cash - totalCost,
          boughtCities: updatedCities
        }));

        addBankRecord('expense', \`Покупка с автовозом: \${bought.fullName} (г. \${car.city} → г. \${player.currentCity})\`, totalCost, 'car_buy');
        addXP(25);
        setGarage(prev => [...prev, bought]);
        setMarketCars(prev => prev.filter(c => c.id !== car.id));
        setTargetedCarId(null);
        setActiveCarId(null);
        showPush('Автовоз прибыл!', \`«\${bought.fullName}» успешно доставлена в ваш гараж в г. \${player.currentCity}.\`);
        setActiveApp('garage');
        setNavHistory(['home', 'garage']);

        if (finalPrice <= 75000) {
          completeStarterQuestStep(1);
        }

        if (updatedCities.length >= 4) {
          checkAchievements('fed_network');
        }
      };`;

// Note: finalPrice in starter quest: use carPrice
const correctedCarrierFunc = orderCarCarrierFunc.replace('if (finalPrice <= 75000)', 'if (carPrice <= 75000)');

html = html.replace(buyCarFinalEnd, correctedCarrierFunc);

// 6. Update Transport ticket UI with carrier cost and realistic durations
const oldTicketHeader = `                          <div className="flex justify-between items-center">
                            <span className="font-black text-white text-xs">г. {c.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{formatNumber(c.dist)} км от вас</span>
                          </div>`;

const newTicketHeader = `                          <div className="flex justify-between items-center">
                            <span className="font-black text-white text-xs">г. {c.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{formatNumber(c.dist)} км от вас</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <i className="fa-solid fa-truck-moving text-amber-400/80"></i>
                            <span>Автовоз для перегона: ~{formatNumber(c.carTransportCost)} ₽</span>
                          </div>`;

html = html.replace(oldTicketHeader, newTicketHeader);

const oldButtonsGrid = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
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

const newButtonsGrid = `                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <button
                                disabled={!c.hasFlight}
                                onClick={() => executeDirectTravel(c.name, 'plane', targetedCarId)}
                                className={\`p-2 rounded-xl transition travel-btn-plane flex flex-col justify-between items-center \${!c.hasFlight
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
                                <div className="text-[9px] font-medium text-indigo-300/70 mt-0.5">
                                  {!c.hasFlight ? 'до 200 км' : c.planeRealTime}
                                </div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'train', targetedCarId)}
                                className="p-2 bg-sky-950/70 border border-sky-500/40 hover:bg-sky-900 rounded-xl active:scale-95 transition travel-btn-train flex flex-col justify-between items-center"
                              >
                                <div className="text-[10px] text-sky-300 font-bold">🚆 {c.groundTitle} (35с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.trainCost.toLocaleString()} ₽</div>
                                <div className="text-[9px] font-medium text-sky-300/70 mt-0.5">{c.trainRealTime}</div>
                              </button>

                              <button
                                onClick={() => executeDirectTravel(c.name, 'poputka', targetedCarId)}
                                className="p-2 bg-emerald-950/70 border border-emerald-500/40 hover:bg-emerald-900 rounded-xl active:scale-95 transition travel-btn-poputka flex flex-col justify-between items-center"
                              >
                                <div className="text-[10px] text-emerald-300 font-bold">🚗 Попутка (60с)</div>
                                <div className="text-[11px] font-mono font-bold text-white mt-0.5">{c.poputkaCost.toLocaleString()} ₽</div>
                                <div className="text-[9px] font-medium text-emerald-300/70 mt-0.5">{c.poputkaRealTime}</div>
                              </button>
                            </div>`;

html = html.replace(oldButtonsGrid, newButtonsGrid);

// 7. Update remote car market modal buttons: add Auto-carrier button
const oldRemoteMarketButtons = `                              <div className="flex-1 flex flex-col sm:flex-row gap-2">
                                {!selectedCar.isDepositPaid && (
                                  <button
                                    onClick={() => payCarDeposit(selectedCar.id)}
                                    className="py-3.5 px-3 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-400 hover:text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                  >
                                    <i className="fa-solid fa-shield-halved shrink-0"></i>
                                    <span>Задаток 5 000 ₽ (Бронь)</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setTargetedCarId(selectedCar.id);
                                    navigateToApp('transport');
                                    showPush('Другой город', \`Авто в г. \${selectedCar.city}. Выберите билет.\`);
                                  }}
                                  className="flex-1 py-3.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-ticket shrink-0"></i>
                                  <span>Билет в г. \${selectedCar.city}</span>
                                </button>
                              </div>`;

const newRemoteMarketButtons = `                              <div className="flex-1 flex flex-col sm:flex-row gap-2">
                                {!selectedCar.isDepositPaid && (
                                  <button
                                    onClick={() => payCarDeposit(selectedCar.id)}
                                    className="py-3 px-2.5 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-400 hover:text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                  >
                                    <i className="fa-solid fa-shield-halved shrink-0"></i>
                                    <span>Задаток 5 000 ₽</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => orderCarCarrier(selectedCar)}
                                  className="py-3 px-2.5 bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 font-black rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-truck-moving shrink-0 text-amber-400"></i>
                                  <span>Автовоз (~{formatNumber(getCarTransportCost(getDistance(player.currentCity, selectedCar.city)))} ₽)</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setTargetedCarId(selectedCar.id);
                                    navigateToApp('transport');
                                    showPush('Другой город', \`Авто в г. \${selectedCar.city}. Выберите билет.\`);
                                  }}
                                  className="flex-1 py-3 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs active:scale-95 transition flex items-center justify-center gap-1.5 shadow text-center leading-snug whitespace-normal"
                                >
                                  <i className="fa-solid fa-ticket shrink-0"></i>
                                  <span>Билет в г. \${selectedCar.city}</span>
                                </button>
                              </div>`;

html = html.replace(oldRemoteMarketButtons, newRemoteMarketButtons);

// 8. Update remote Inspect modal buttons: add Auto-carrier button
const oldInspectRemoteButtons = `                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <button
                              onClick={travelToActiveCar}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-ticket"></i>
                              <span>Выбрать билет в г. {activeCar.city}</span>
                            </button>
                            {activeCar.isDepositPaid ? (
                              <div className="px-3 py-2 bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0">
                                <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                                <span>🛡️ Задаток 5 000 ₽ внесён</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => payCarDeposit(activeCar.id)}
                                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0"
                              >
                                <i className="fa-solid fa-shield-halved"></i>
                                <span>Внести задаток 5 000 ₽</span>
                              </button>
                            )}
                          </div>`;

const newInspectRemoteButtons = `                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <button
                              onClick={travelToActiveCar}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                            >
                              <i className="fa-solid fa-ticket"></i>
                              <span>Билет в г. {activeCar.city}</span>
                            </button>
                            <button
                              onClick={() => orderCarCarrier(activeCar)}
                              className="py-2 px-3 bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0"
                            >
                              <i className="fa-solid fa-truck-moving"></i>
                              <span>Автовоз (~{formatNumber(getCarTransportCost(getDistance(player.currentCity, activeCar.city)))} ₽)</span>
                            </button>
                            {activeCar.isDepositPaid ? (
                              <div className="px-3 py-2 bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0">
                                <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                                <span>🛡️ Задаток</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => payCarDeposit(activeCar.id)}
                                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0"
                              >
                                <i className="fa-solid fa-shield-halved"></i>
                                <span>Задаток 5 000 ₽</span>
                              </button>
                            )}
                          </div>`;

html = html.replace(oldInspectRemoteButtons, newInspectRemoteButtons);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully applied all plan features!');
