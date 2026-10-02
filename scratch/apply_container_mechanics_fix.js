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
    process.exit(1);
  }
  console.log(`SUCCESS: Replaced ${name}`);
  return source.replace(normFind, normRepl);
}

// =========================================================================
// TASK 2: Баланс цен ультра-люкс конфискатов (CAR_TEMPLATES / CARS_DB)
// =========================================================================

// 2.1 Land Titan 300 GR
const oldLandTitan = `        { make: 'Land Titan', model: '300 GR', year: 2022, tier: 'premium', shape: 'suv', mult: 4.50, desc: 'V6 Twin-Turbo 415 л.с., новая платформа GA-F, спортивный пакет GR.', quote: 'Топ-внедорожник нового поколения!', color: '#ffffff' },`;

const newLandTitan = `        { key: 'titan_300', make: 'Land Titan', model: '300 GR', year: 2022, tier: 'premium', shape: 'suv', basePrice: 13500000, minPrice: 12000000, maxPrice: 16000000, mult: 4.50, desc: 'V6 Twin-Turbo 415 л.с., новая платформа GA-F, спортивный пакет GR.', quote: 'Топ-внедорожник нового поколения!', color: '#ffffff' },`;

normContent = replaceExact(normContent, oldLandTitan, newLandTitan, 'Task 2.1: Land Titan 300 GR template');

// 2.2 Cullinan Diamond V12, Taycan Lightning EV and other luxury models in CONTAINER_AUCTION_CARS_DB.luxury
const oldLuxuryGroup = `      // КЛАСС 6: ЛЮКС И ГИПЕРКАРЫ (СУПЕР-ДЖЕКПОТЫ, 2016–2024)
      luxury: [
        { make: 'Shiron', model: 'W16 Grand', year: 2021, tier: 'luxury', shape: 'coupe', mult: 6.50, desc: '8.0L W16 Quad-Turbo 1500 л.с., титановый выхлоп, скорость 420 км/ч.', quote: 'МЕГА-ДЖЕКПОТ! 1500 ЛОШАДЕЙ! ВЕСЬ ПОРТ В ШОКЕ!', color: '#1e3a8a' },
        { make: 'Cullinan', model: 'Diamond V12', year: 2022, tier: 'luxury', shape: 'suv', mult: 5.80, desc: 'V12 6.75L Twin-Turbo, потолок «Звездное небо», распашные двери.', quote: 'ТЯЖЕЛЫЙ ЛЮКС! Абсолютная роскошь с молотка!', color: '#090d16' },
        { make: 'Phantom', model: 'Sovereign', year: 2020, tier: 'luxury', shape: 'sedan', mult: 5.40, desc: 'Флагман мирового автопрома, пневмоподвеска Magic Carpet Ride.', quote: 'Императорский комфорт высшей пробы.', color: '#1e293b' },
        { make: 'Bull', model: 'Aventador V12', year: 2018, tier: 'luxury', shape: 'coupe', mult: 4.90, desc: 'Атмосферный V12 700 л.с., карбоновый монокок, ламбо-двери гильотины.', quote: 'ИТАЛЬЯНСКИЙ СУПЕРКАР! Рев мотора слышен за версту!', color: '#eab308' },
        { make: 'Bull', model: 'Revuelto Hybrid', year: 2024, tier: 'luxury', shape: 'coupe', mult: 6.20, desc: 'V12 + 3 электромотора = 1015 л.с., полный привод, карбоновый кузов.', quote: 'ГИБРИДНЫЙ ГИПЕРКАР НА 1000 СИЛ! СОРВАН СУПЕРКУШ!', color: '#ea580c' },
        { make: 'Bull', model: 'Urus Performante', year: 2023, tier: 'luxury', shape: 'suv', mult: 4.60, desc: 'V8 Twin-Turbo 666 л.с., облегченный капот из карбона, титан Akrapovic.', quote: 'СУПЕР-КРОССОВЕР! Ликвиднейший гипер-лот!', color: '#16a34a' },
        { make: 'Stallion', model: 'SF90 Stradale', year: 2023, tier: 'luxury', shape: 'coupe', mult: 5.90, desc: '1000 сил, разгон до сотни за 2.5 секунды, трековый пакет Assetto Fiorano.', quote: 'ФОРМУЛЬНЫЕ ТЕХНОЛОГИИ! Окуп в шесть раз!', color: '#dc2626' },
        { make: 'Stallion', model: 'F8 Tributo', year: 2021, tier: 'luxury', shape: 'coupe', mult: 4.80, desc: 'V8 3.9L Twin-Turbo 720 л.с., культовый цвет Rosso Corsa.', quote: 'Красный жеребец из Маранелло сорвал банк!', color: '#b91c1c' },
        { make: 'Speedster', model: '911 Turbo S', year: 2023, tier: 'luxury', shape: 'coupe', mult: 4.50, desc: '3.8L Twin-Turbo 650 л.с., Launch Control, идеальный зацеп.', quote: 'Оружие победы в любых драг-гонках!', color: '#cbd5e1' },
        { make: 'Taycan', model: 'Lightning EV', year: 2022, tier: 'luxury', shape: 'sports_sedan', mult: 3.80, desc: 'Электрический спорт-седан 761 л.с., двухступенчатый редуктор, 800V.', quote: 'Молниеносный электрический разгон!', color: '#06b6d4' }
      ]`;

const newLuxuryGroup = `      // КЛАСС 6: ЛЮКС И ГИПЕРКАРЫ (СУПЕР-ДЖЕКПОТЫ, 2016–2024)
      luxury: [
        { key: 'shiron', make: 'Shiron', model: 'W16 Grand', year: 2021, tier: 'luxury', shape: 'coupe', basePrice: 65000000, minPrice: 55000000, maxPrice: 75000000, mult: 6.50, desc: '8.0L W16 Quad-Turbo 1500 л.с., титановый выхлоп, скорость 420 км/ч.', quote: 'МЕГА-ДЖЕКПОТ! 1500 ЛОШАДЕЙ! ВЕСЬ ПОРТ В ШОКЕ!', color: '#1e3a8a' },
        { key: 'cullinan', make: 'Cullinan', model: 'Diamond V12', year: 2022, tier: 'luxury', shape: 'suv', basePrice: 48000000, minPrice: 42000000, maxPrice: 60000000, mult: 5.80, desc: 'V12 6.75L Twin-Turbo, потолок «Звездное небо», распашные двери.', quote: 'ТЯЖЕЛЫЙ ЛЮКС! Абсолютная роскошь с молотка!', color: '#090d16' },
        { key: 'phantom', make: 'Phantom', model: 'Sovereign', year: 2020, tier: 'luxury', shape: 'sedan', basePrice: 45000000, minPrice: 38000000, maxPrice: 52000000, mult: 5.40, desc: 'Флагман мирового автопрома, пневмоподвеска Magic Carpet Ride.', quote: 'Императорский комфорт высшей пробы.', color: '#1e293b' },
        { key: 'aventador', make: 'Bull', model: 'Aventador V12', year: 2018, tier: 'luxury', shape: 'coupe', basePrice: 35000000, minPrice: 30000000, maxPrice: 42000000, mult: 4.90, desc: 'Атмосферный V12 700 л.с., карбоновый монокок, ламбо-двери гильотины.', quote: 'ИТАЛЬЯНСКИЙ СУПЕРКАР! Рев мотора слышен за версту!', color: '#eab308' },
        { key: 'revuelto', make: 'Bull', model: 'Revuelto Hybrid', year: 2024, tier: 'luxury', shape: 'coupe', basePrice: 50000000, minPrice: 45000000, maxPrice: 60000000, mult: 6.20, desc: 'V12 + 3 электромотора = 1015 л.с., полный привод, карбоновый кузов.', quote: 'ГИБРИДНЫЙ ГИПЕРКАР НА 1000 СИЛ! СОРВАН СУПЕРКУШ!', color: '#ea580c' },
        { key: 'urus', make: 'Bull', model: 'Urus Performante', year: 2023, tier: 'luxury', shape: 'suv', basePrice: 32000000, minPrice: 28000000, maxPrice: 38000000, mult: 4.60, desc: 'V8 Twin-Turbo 666 л.с., облегченный капот из карбона, титан Akrapovic.', quote: 'СУПЕР-КРОССОВЕР! Ликвиднейший гипер-лот!', color: '#16a34a' },
        { key: 'sf90', make: 'Stallion', model: 'SF90 Stradale', year: 2023, tier: 'luxury', shape: 'coupe', basePrice: 45000000, minPrice: 40000000, maxPrice: 55000000, mult: 5.90, desc: '1000 сил, разгон до сотни за 2.5 секунды, трековый пакет Assetto Fiorano.', quote: 'ФОРМУЛЬНЫЕ ТЕХНОЛОГИИ! Окуп в шесть раз!', color: '#dc2626' },
        { key: 'f8', make: 'Stallion', model: 'F8 Tributo', year: 2021, tier: 'luxury', shape: 'coupe', basePrice: 32000000, minPrice: 28000000, maxPrice: 38000000, mult: 4.80, desc: 'V8 3.9L Twin-Turbo 720 л.с., культовый цвет Rosso Corsa.', quote: 'Красный жеребец из Маранелло сорвал банк!', color: '#b91c1c' },
        { key: 'speedster_911', make: 'Speedster', model: '911 Turbo S', year: 2023, tier: 'luxury', shape: 'coupe', basePrice: 28000000, minPrice: 24000000, maxPrice: 34000000, mult: 4.50, desc: '3.8L Twin-Turbo 650 л.с., Launch Control, идеальный зацеп.', quote: 'Оружие победы в любых драг-гонках!', color: '#cbd5e1' },
        { key: 'taycan', make: 'Taycan', model: 'Lightning EV', year: 2022, tier: 'luxury', shape: 'sports_sedan', basePrice: 21000000, minPrice: 18000000, maxPrice: 25000000, mult: 3.80, desc: 'Электрический спорт-седан 761 л.с., двухступенчатый редуктор, 800V.', quote: 'Молниеносный электрический разгон!', color: '#06b6d4' }
      ]`;

normContent = replaceExact(normContent, oldLuxuryGroup, newLuxuryGroup, 'Task 2.2: Luxury templates with basePrice');

// =========================================================================
// TASK 3: Устранение среза цен джекпотов в генераторе боксов (buildContainerCarInstance)
// =========================================================================

const oldBuildContainer = `    function buildContainerCarInstance(template, ticketPrice, outcomeType, overridePrice = null) {
      const carId = \`cont_\${Date.now()}_\${Math.floor(Math.random() * 10000)}\`;
      const price = overridePrice !== null ? overridePrice : Math.round(ticketPrice * template.mult);

      // Состояние от 30% до 100%
      let condition = 75;
      if (outcomeType === 'jackpot') {
        condition = 92 + Math.floor(Math.random() * 9); // 92..100%
      } else if (outcomeType === 'profit') {
        condition = 80 + Math.floor(Math.random() * 15); // 80..95%
      } else if (outcomeType === 'breakeven') {
        condition = 65 + Math.floor(Math.random() * 15); // 65..80%
      } else if (outcomeType === 'loss') {
        condition = 45 + Math.floor(Math.random() * 18); // 45..63%
      } else { // fail
        condition = 30 + Math.floor(Math.random() * 15); // 30..45%
      }

      // Лут в багажнике: 25% шанс
      let trunkLoot = null;
      if (Math.random() < 0.25) {
        const lootObj = CONTAINER_TRUNK_LOOT_DB[Math.floor(Math.random() * CONTAINER_TRUNK_LOOT_DB.length)];
        trunkLoot = { ...lootObj };
      }

      // Пробег в зависимости от года и состояния
      const age = Math.max(1, 2024 - (template.year || 2015));
      const mileage = Math.round(age * (7000 + Math.random() * 14000) * (1.4 - condition / 100));`;

const newBuildContainer = `    function buildContainerCarInstance(template, ticketPrice, outcomeType, overridePrice = null) {
      const carId = \`cont_\${Date.now()}_\${Math.floor(Math.random() * 10000)}\`;

      // Состояние от 30% до 100%
      let condition = 75;
      if (outcomeType === 'jackpot') {
        condition = 92 + Math.floor(Math.random() * 9); // 92..100%
      } else if (outcomeType === 'profit') {
        condition = 80 + Math.floor(Math.random() * 15); // 80..95%
      } else if (outcomeType === 'breakeven') {
        condition = 65 + Math.floor(Math.random() * 15); // 65..80%
      } else if (outcomeType === 'loss') {
        condition = 45 + Math.floor(Math.random() * 18); // 45..63%
      } else { // fail
        condition = 30 + Math.floor(Math.random() * 15); // 30..45%
      }

      // Лут в багажнике: 25% шанс
      let trunkLoot = null;
      if (Math.random() < 0.25) {
        const lootObj = CONTAINER_TRUNK_LOOT_DB[Math.floor(Math.random() * CONTAINER_TRUNK_LOOT_DB.length)];
        trunkLoot = { ...lootObj };
      }

      // Пробег в зависимости от года и состояния
      const age = Math.max(1, 2024 - (template.year || 2015));
      const mileage = Math.round(age * (7000 + Math.random() * 14000) * (1.4 - condition / 100));

      // Расчет цены: для джекпотов рыночная стоимость формируется напрямую из basePrice шаблона, не срезаясь потолком взноса
      let price;
      if (overridePrice !== null) {
        price = overridePrice;
      } else if (outcomeType === 'jackpot') {
        if (template.basePrice) {
          const conditionRatio = condition / 100;
          const randomSpread = 0.95 + Math.random() * 0.10; // +/-5% вариативность рынка
          let val = Math.round((template.basePrice * conditionRatio * randomSpread) / 10000) * 10000;
          if (template.minPrice && template.maxPrice) {
            val = Math.max(template.minPrice, Math.min(template.maxPrice, val));
          }
          price = val;
        } else {
          price = Math.round(ticketPrice * (template.mult || 5.0));
        }
      } else if (template.basePrice && (template.tier === 'luxury' || template.tier === 'premium')) {
        const conditionRatio = condition / 100;
        let val = Math.round((template.basePrice * conditionRatio) / 10000) * 10000;
        if (template.minPrice && template.maxPrice) {
          val = Math.max(template.minPrice, Math.min(template.maxPrice, val));
        }
        price = val;
      } else {
        price = Math.round(ticketPrice * template.mult);
      }`;

normContent = replaceExact(normContent, oldBuildContainer, newBuildContainer, 'Task 3: buildContainerCarInstance pricing');

// =========================================================================
// TASK 1: Глобальный 7-дневный кулдаун на контейнеры (устранение эксплойта перелётов)
// =========================================================================

// 1.1 defaultPlayer state: add containerCooldownUntilDay: 0
const oldDefaultPlayer = `          lastVideoDay: 0,
          svhStorage: [],
          lastContainerAuctionDay: 0,
        };`;

const newDefaultPlayer = `          lastVideoDay: 0,
          svhStorage: [],
          lastContainerAuctionDay: 0,
          containerCooldownUntilDay: 0,
        };`;

normContent = replaceExact(normContent, oldDefaultPlayer, newDefaultPlayer, 'Task 1.1: defaultPlayer state');

// 1.2 Save loading parse player state: add containerCooldownUntilDay
const oldPlayerParse = `                homeCity: p.homeCity === 'Подмосковье' ? 'Подольск' : (p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity),
                currentCity: p.currentCity === 'Подмосковье' ? 'Подольск' : (p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity),
                specialization: loadedSpec,`;

const newPlayerParse = `                homeCity: p.homeCity === 'Подмосковье' ? 'Подольск' : (p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity),
                currentCity: p.currentCity === 'Подмосковье' ? 'Подольск' : (p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity),
                specialization: loadedSpec,
                containerCooldownUntilDay: p.containerCooldownUntilDay || 0,`;

normContent = replaceExact(normContent, oldPlayerParse, newPlayerParse, 'Task 1.2: player save parse');

// 1.3 Boot save migration check: upgrade existing saves and check global cooldown
const oldBootCheck = `        if (parsedSave?.containerAuction) {
          const ca = parsedSave.containerAuction;
          const daysSinceAuction = (parsedSave.player?.day || 1) - (parsedSave.player?.lastContainerAuctionDay || 0);
          const isOld = (ca.playerOpenedCount >= 2 && parsedSave.player?.day > (parsedSave.player?.lastContainerAuctionDay || 0)) ||
                        (ca.expireDay && parsedSave.player?.day > ca.expireDay) ||
                        (daysSinceAuction >= 7);
          if (isOld) {
            ca.eventActive = false;
            ca.isOpen = false;
            ca.playerOpenedCount = 0;
            ca.containers = [];
            ca.queue = [];
            ca.phase = 'lottery';
            changed = true;
          }
          if (ca.isOpen) {
            ca.isOpen = false;
            changed = true;
          }
        }`;

const newBootCheck = `        if (parsedSave?.player) {
          if (!parsedSave.player.containerCooldownUntilDay && parsedSave.player.lastContainerAuctionDay) {
            const pDay = parsedSave.player.day || 1;
            const daysSince = pDay - parsedSave.player.lastContainerAuctionDay;
            if (daysSince >= 0 && daysSince < 7) {
              parsedSave.player.containerCooldownUntilDay = parsedSave.player.lastContainerAuctionDay + 7;
              changed = true;
            } else {
              parsedSave.player.containerCooldownUntilDay = 0;
            }
          }
        }
        if (parsedSave?.containerAuction) {
          const ca = parsedSave.containerAuction;
          const pDay = parsedSave.player?.day || 1;
          const coolUntil = parsedSave.player?.containerCooldownUntilDay || 0;
          const isCoolActive = pDay < coolUntil;
          const daysSinceAuction = pDay - (parsedSave.player?.lastContainerAuctionDay || 0);
          const isOld = (ca.playerOpenedCount >= 2 && pDay > (parsedSave.player?.lastContainerAuctionDay || 0)) ||
                        (ca.expireDay && pDay > ca.expireDay) ||
                        (daysSinceAuction >= 7) ||
                        isCoolActive;
          if (isOld) {
            ca.eventActive = false;
            ca.isOpen = false;
            ca.playerOpenedCount = 0;
            ca.containers = [];
            ca.queue = [];
            ca.phase = 'lottery';
            changed = true;
          }
          if (ca.isOpen) {
            ca.isOpen = false;
            changed = true;
          }
        }`;

normContent = replaceExact(normContent, oldBootCheck, newBootCheck, 'Task 1.3: bootSaveMigration');

// 1.4 useState containerAuction check
const oldUseStateCA = `              const daysSinceAuction = (parsed.player?.day || 1) - (parsed.player?.lastContainerAuctionDay || 0);
              const isOld = (ca.playerOpenedCount >= 2 && parsed.player?.day > (parsed.player?.lastContainerAuctionDay || 0)) ||
                            (ca.expireDay && parsed.player?.day > ca.expireDay) ||
                            (daysSinceAuction >= 7);
              if (isOld) {
                ca.eventActive = false;
                ca.isOpen = false;
                ca.playerOpenedCount = 0;
                ca.containers = [];
                ca.queue = [];
                ca.phase = 'lottery';
              }`;

const newUseStateCA = `              const pDay = parsed.player?.day || 1;
              const coolUntil = parsed.player?.containerCooldownUntilDay || 0;
              const isCoolActive = pDay < coolUntil;
              const daysSinceAuction = pDay - (parsed.player?.lastContainerAuctionDay || 0);
              const isOld = (ca.playerOpenedCount >= 2 && pDay > (parsed.player?.lastContainerAuctionDay || 0)) ||
                            (ca.expireDay && pDay > ca.expireDay) ||
                            (daysSinceAuction >= 7) ||
                            isCoolActive;
              if (isOld) {
                ca.eventActive = false;
                ca.isOpen = false;
                ca.playerOpenedCount = 0;
                ca.containers = [];
                ca.queue = [];
                ca.phase = 'lottery';
              }`;

normContent = replaceExact(normContent, oldUseStateCA, newUseStateCA, 'Task 1.4: useState containerAuction');

// 1.5 openContainerAuctionTerminal: global cooldown check blocking all ports
const oldOpenTerminal = `      function openContainerAuctionTerminal() {
        if (player.level < 5) {
          sfx.playBuzzer?.();
          showPush('Уровень заблокирован 🔒', 'Морской таможенный аукцион открывается строго с 5-го уровня игрока!');
          return;
        }

        const daysSinceLast = player.day - (player.lastContainerAuctionDay || 0);
        const isExpired = containerAuction.expireDay && (
          player.day > containerAuction.expireDay || 
          (player.day === containerAuction.expireDay && player.hour >= containerAuction.expireHour)
        );
        const canStartNewVoyage = !containerAuction.eventActive || daysSinceLast >= 7 || isExpired;

        // Если игрок исчерпал лимит 2/2, но рейс еще не завершился по времени/кулдауну
        if (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) >= 2) {
          if (!canStartNewVoyage) {
            sfx.playBuzzer?.();
            const lastDay = player.lastContainerAuctionDay || containerAuction.expireDay || player.day;
            const daysLeft = Math.max(1, 7 - (player.day - lastDay));
            showPush('🚫 Лимит исчерпан (2/2)', \`Вы уже открыли максимум 2 контейнера за этот рейс. Контейнеровоз разгружен и готовится к отплытию. Следующий рейс ожидается через \${daysLeft} дн.\`);
            return;
          }
        }

        let targetPortCity = containerAuction.portCity || 'Владивосток';
        let targetManifest = containerAuction.manifest || CONTAINER_SHIPMENTS_TEMPLATES[0];

        // Запуск нового рейса
        if (canStartNewVoyage) {
          if (daysSinceLast < 7 && (player.lastContainerAuctionDay || 0) > 0 && !isExpired && !containerAuction.eventActive) {
            const daysLeft = 7 - daysSinceLast;
            sfx.playBuzzer?.();
            showPush('🚢 Рейс в пути', \`Рейс через \${daysLeft} дн. Контейнеровоз ещё в пути.\`);
            return;
          }

          targetManifest = CONTAINER_SHIPMENTS_TEMPLATES[Math.floor(Math.random() * CONTAINER_SHIPMENTS_TEMPLATES.length)];
          targetPortCity = targetManifest.portCity;
          const deadlineDay = player.day + 2;
          const deadlineHour = player.hour || 12;

          setContainerAuction(prev => ({
            ...prev,
            eventActive: true,
            portCity: targetManifest.portCity,
            portTitle: targetManifest.portTitle,
            expireDay: deadlineDay,
            expireHour: deadlineHour,
            manifest: targetManifest,
            ticketPrice: targetManifest.ticketPrice,
            totalPoolTarget: targetManifest.ticketPrice * 10,
            playerOpenedCount: 0,
            containers: [],
            queue: [],
            phase: 'lottery'
          }));
          setPlayer(p => ({ ...p, lastContainerAuctionDay: player.day }));
          showPush('🚢 РЕЙС ПРИБЫЛ!', \`В \${targetManifest.portTitle} (\${targetManifest.portCity}) прибыл контейнеровоз! У вас есть 48 часов, чтобы успеть.\`);
        }

        // Проверка: находится ли игрок в городе порта
        if (player.currentCity !== targetPortCity) {
          setContainerAuction(prev => ({ ...prev, portCity: targetPortCity, travelPromptModal: true }));
          return;
        }

        // Если игрок в порту — открываем терминал (при новом рейсе сбрасываем счетчик открытий)
        initContainerAuctionRound(targetManifest, canStartNewVoyage);
        sfx.playTap?.();
      }`;

const newOpenTerminal = `      function openContainerAuctionTerminal() {
        if (player.level < 5) {
          sfx.playBuzzer?.();
          showPush('Уровень заблокирован 🔒', 'Морской таможенный аукцион открывается строго с 5-го уровня игрока!');
          return;
        }

        const isCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
        const cooldownDaysLeft = isCooldownActive ? ((player.containerCooldownUntilDay || 0) - player.day) : 0;

        // Единый глобальный кулдаун (устранение эксплойта перелётов между портами)
        if (isCooldownActive) {
          sfx.playBuzzer?.();
          showPush('🚢 Ожидание рейса', \`Ожидание рейса (\${cooldownDaysLeft} дн.). Таможня закрыта во всех портах.\`);
          return;
        }

        const daysSinceLast = player.day - (player.lastContainerAuctionDay || 0);
        const isExpired = containerAuction.expireDay && (
          player.day > containerAuction.expireDay || 
          (player.day === containerAuction.expireDay && player.hour >= containerAuction.expireHour)
        );
        const canStartNewVoyage = !containerAuction.eventActive || daysSinceLast >= 7 || isExpired;

        // Если игрок исчерпал лимит 2/2, но рейс еще не завершился по времени/кулдауну
        if (containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) >= 2) {
          if (!canStartNewVoyage) {
            sfx.playBuzzer?.();
            const lastDay = player.lastContainerAuctionDay || containerAuction.expireDay || player.day;
            const daysLeft = Math.max(1, 7 - (player.day - lastDay));
            showPush('🚫 Лимит исчерпан (2/2)', \`Вы уже открыли максимум 2 контейнера за этот рейс. Ожидание рейса (\${daysLeft} дн.).\`);
            return;
          }
        }

        let targetPortCity = containerAuction.portCity || 'Владивосток';
        let targetManifest = containerAuction.manifest || CONTAINER_SHIPMENTS_TEMPLATES[0];

        // Запуск нового рейса
        if (canStartNewVoyage) {
          if (daysSinceLast < 7 && (player.lastContainerAuctionDay || 0) > 0 && !isExpired && !containerAuction.eventActive) {
            const daysLeft = 7 - daysSinceLast;
            sfx.playBuzzer?.();
            showPush('🚢 Ожидание рейса', \`Ожидание рейса (\${daysLeft} дн.). Контейнеровоз ещё в пути.\`);
            return;
          }

          targetManifest = CONTAINER_SHIPMENTS_TEMPLATES[Math.floor(Math.random() * CONTAINER_SHIPMENTS_TEMPLATES.length)];
          targetPortCity = targetManifest.portCity;
          const deadlineDay = player.day + 2;
          const deadlineHour = player.hour || 12;

          setContainerAuction(prev => ({
            ...prev,
            eventActive: true,
            portCity: targetManifest.portCity,
            portTitle: targetManifest.portTitle,
            expireDay: deadlineDay,
            expireHour: deadlineHour,
            manifest: targetManifest,
            ticketPrice: targetManifest.ticketPrice,
            totalPoolTarget: targetManifest.ticketPrice * 10,
            playerOpenedCount: 0,
            containers: [],
            queue: [],
            phase: 'lottery'
          }));
          setPlayer(p => ({ ...p, lastContainerAuctionDay: player.day }));
          showPush('🚢 РЕЙС ПРИБЫЛ!', \`В \${targetManifest.portTitle} (\${targetManifest.portCity}) прибыл контейнеровоз! У вас есть 48 часов, чтобы успеть.\`);
        }

        // Проверка: находится ли игрок в городе порта
        if (player.currentCity !== targetPortCity) {
          setContainerAuction(prev => ({ ...prev, portCity: targetPortCity, travelPromptModal: true }));
          return;
        }

        // Если игрок в порту — открываем терминал (при новом рейсе сбрасываем счетчик открытий)
        initContainerAuctionRound(targetManifest, canStartNewVoyage);
        sfx.playTap?.();
      }`;

normContent = replaceExact(normContent, oldOpenTerminal, newOpenTerminal, 'Task 1.5: openContainerAuctionTerminal');

// 1.6 Setting containerCooldownUntilDay when limit is reached (2/2) in openSelectedContainer
const oldBoxOpenLimit = `          // Проверка гаража: если места есть, машина встает сразу в гараж
          if (garage.length < player.garageCapacity) {
            setGarage(g => [...g, wonCar]);
            setSelectedGarageCarId(wonCar.id);
            showPush('🎉 Авто в гараже!', \`\${wonCar.fullName} успешно припаркован в ваш гараж!\`, true);
            return {
              ...prev,
              selectedContainerIndex: index,
              activeModalContainerIndex: index,
              isDoorsOpen: true,
              wonCar: wonCar,
              playerOpenedCount: (prev.playerOpenedCount || 0) + 1
            };
          } else {
            // Гараж переполнен! Блокируем модалку до выбора 1 из 3 вариантов
            return {
              ...prev,
              selectedContainerIndex: index,
              activeModalContainerIndex: index,
              isDoorsOpen: true,
              wonCar: wonCar,
              phase: 'overflow_lock',
              playerOpenedCount: (prev.playerOpenedCount || 0) + 1
            };
          }`;

const newBoxOpenLimit = `          const nextOpenedCount = (prev.playerOpenedCount || 0) + 1;
          if (nextOpenedCount >= 2) {
            setPlayer(p => ({
              ...p,
              containerCooldownUntilDay: (p.day || 1) + 7,
              lastContainerAuctionDay: (p.day || 1)
            }));
          }

          // Проверка гаража: если места есть, машина встает сразу в гараж
          if (garage.length < player.garageCapacity) {
            setGarage(g => [...g, wonCar]);
            setSelectedGarageCarId(wonCar.id);
            showPush('🎉 Авто в гараже!', \`\${wonCar.fullName} успешно припаркован в ваш гараж!\`, true);
            return {
              ...prev,
              selectedContainerIndex: index,
              activeModalContainerIndex: index,
              isDoorsOpen: true,
              wonCar: wonCar,
              playerOpenedCount: nextOpenedCount
            };
          } else {
            // Гараж переполнен! Блокируем модалку до выбора 1 из 3 вариантов
            return {
              ...prev,
              selectedContainerIndex: index,
              activeModalContainerIndex: index,
              isDoorsOpen: true,
              wonCar: wonCar,
              phase: 'overflow_lock',
              playerOpenedCount: nextOpenedCount
            };
          }`;

normContent = replaceExact(normContent, oldBoxOpenLimit, newBoxOpenLimit, 'Task 1.6: openSelectedContainer cooldown');

// 1.7 Setting containerCooldownUntilDay when completing round (advanceNextContainerQueueStep and modal button)
const oldQueueStepAdvance = `      function advanceNextContainerQueueStep() {
        setContainerAuction(prev => {
          const nextStep = prev.currentQueueStep + 1;
          if (nextStep >= 10) {
            return {
              ...prev,
              activeModalContainerIndex: null,
              isDoorsOpen: false,
              currentQueueStep: nextStep,
              phase: 'completed'
            };
          }`;

const newQueueStepAdvance = `      function advanceNextContainerQueueStep() {
        setContainerAuction(prev => {
          const nextStep = prev.currentQueueStep + 1;
          if (nextStep >= 10) {
            setPlayer(p => ({
              ...p,
              containerCooldownUntilDay: (p.day || 1) + 7,
              lastContainerAuctionDay: (p.day || 1)
            }));
            return {
              ...prev,
              activeModalContainerIndex: null,
              isDoorsOpen: false,
              currentQueueStep: nextStep,
              phase: 'completed'
            };
          }`;

normContent = replaceExact(normContent, oldQueueStepAdvance, newQueueStepAdvance, 'Task 1.7: queueStepAdvance cooldown');

const oldCompletedButton = `                            <button
                              onClick={() => setContainerAuction(prev => ({ ...prev, isOpen: false }))}
                              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition shadow-lg"
                            >
                              Завершить аукцион
                            </button>`;

const newCompletedButton = `                            <button
                              onClick={() => {
                                setContainerAuction(prev => ({ ...prev, isOpen: false }));
                                setPlayer(p => ({
                                  ...p,
                                  containerCooldownUntilDay: (p.day || 1) + 7,
                                  lastContainerAuctionDay: (p.day || 1)
                                }));
                              }}
                              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition shadow-lg"
                            >
                              Завершить аукцион
                            </button>`;

normContent = replaceExact(normContent, oldCompletedButton, newCompletedButton, 'Task 1.8: completed button cooldown');

// 1.9 nextDay / dailyTick logic: block voyage generation when state.currentDay < player.containerCooldownUntilDay
const oldNextDayContainerLogic = `        // 2.8. Проверка срока стоянки контейнеровоза в порту (48 часов) и отплытия после лимита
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
        } else if (!containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) > 0) {
          setContainerAuction(prev => ({ ...prev, playerOpenedCount: 0 }));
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

const newNextDayContainerLogic = `        // 2.8. Проверка срока стоянки контейнеровоза в порту (48 часов) и отплытия после лимита
        let activeNow = containerAuction.eventActive;
        const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
        const isExpired = containerAuction.eventActive && (
          nextD > containerAuction.expireDay || 
          (nextD === containerAuction.expireDay && player.hour >= containerAuction.expireHour)
        );

        if (containerAuction.eventActive && (isExpired || isLimitReached)) {
          activeNow = false;
          if (isLimitReached) {
            setPlayer(p => ({
              ...p,
              containerCooldownUntilDay: Math.max(p.containerCooldownUntilDay || 0, nextD + 7),
              lastContainerAuctionDay: nextD
            }));
          }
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
        } else if (!containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) > 0) {
          setContainerAuction(prev => ({ ...prev, playerOpenedCount: 0 }));
        }

        // 2.9. Спавн контейнерного аукциона: блокируется во ВСЕХ портах, пока действует глобальный кулдаун
        const isGlobalCooldownActive = nextD < (player.containerCooldownUntilDay || 0);
        if (player.level >= 5 && !activeNow && !isGlobalCooldownActive) {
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

normContent = replaceExact(normContent, oldNextDayContainerLogic, newNextDayContainerLogic, 'Task 1.9: nextDay container logic');

// 1.10 Hub Widget: show «Ожидание рейса (${player.containerCooldownUntilDay - state.currentDay} дн.)»
const oldHubWidget = `                      {/* 2. ВИДЖЕТ МОРСКИХ КОНТЕЙНЕРОВ (РАСПОЛОЖЕН МЕЖДУ НИМИ) */}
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

const newHubWidget = `                      {/* 2. ВИДЖЕТ МОРСКИХ КОНТЕЙНЕРОВ (РАСПОЛОЖЕН МЕЖДУ НИМИ) */}
                      {(() => {
                        const isCooldownActive = player.day < (player.containerCooldownUntilDay || 0);
                        const cooldownDaysLeft = isCooldownActive ? ((player.containerCooldownUntilDay || 0) - player.day) : 0;
                        const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
                        const isEventReady = containerAuction.eventActive && !isLimitReached && !isCooldownActive;
                        const daysSinceLast = player.day - (player.lastContainerAuctionDay || 0);
                        const daysLeft = isCooldownActive ? cooldownDaysLeft : Math.max(1, 7 - daysSinceLast);
                        const inCooldown = isCooldownActive || ((player.lastContainerAuctionDay || 0) > 0 && daysSinceLast < 7);

                        return (
                          <div
                            onClick={() => {
                              sfx.playTap();
                              if (isCooldownActive) {
                                showPush('🚢 Ожидание рейса', \`Ожидание рейса (\${cooldownDaysLeft} дн.). Таможня закрыта во всех портах.\`);
                                return;
                              }
                              openContainerAuctionTerminal();
                            }}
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
                                  ) : isCooldownActive ? (
                                    <span className="text-[9px] bg-slate-800 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full font-mono font-bold shrink-0">
                                      {cooldownDaysLeft} дн.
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
                                  {isCooldownActive
                                    ? \`Ожидание рейса (\${cooldownDaysLeft} дн.)\`
                                    : isEventReady
                                      ? \`г. \${containerAuction.portCity} • 10 боксов\`
                                      : isLimitReached
                                        ? 'Лимит 2/2 открыт • Ожидание отплытия'
                                        : inCooldown
                                          ? \`Ожидание рейса (\${daysLeft} дн.)\`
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

normContent = replaceExact(normContent, oldHubWidget, newHubWidget, 'Task 1.10: hub container widget');

// 1.11 Port Banner in market view: hide if in cooldown
const oldPortBanner = `                      {/* Баннер морского контейнерного аукциона */}
                      {containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && (`;

const newPortBanner = `                      {/* Баннер морского контейнерного аукциона */}
                      {containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && !(player.day < (player.containerCooldownUntilDay || 0)) && (`;

normContent = replaceExact(normContent, oldPortBanner, newPortBanner, 'Task 1.11: port banner cooldown guard');

// =========================================================================
// TASK 4: Динамический расчёт задатка покупателя
// =========================================================================

// 4.1 In triggerBuyerCallForCar: dynamic deposit calculation
const oldCallDeposit = `        const offersDeposit = Math.random() < 0.35 && !car.reservedDeposit;
        sfx.playPhoneRing();
        setIncomingCall({
          car,
          buyer: selected,
          currentOffer: buyerOffer,
          isAnswered: false,
          isEnded: false,
          offersDeposit: offersDeposit,
          depositAmount: 10000,
          logs: [
            selected.greeting,
            ...(offersDeposit ? ['💬 «Кстати, тачка очень нравится! Готов перевести 10 000 ₽ задатка прямо сейчас на П-Банк, если придержишь до завтра!»'] : [])
          ]
        });`;

const newCallDeposit = `        const currentCarPrice = asking || car.customSellingPrice || car.askingPrice || car.currentValue || 100000;
        const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);
        const offersDeposit = Math.random() < 0.35 && !car.reservedDeposit;
        sfx.playPhoneRing();
        setIncomingCall({
          car,
          buyer: selected,
          currentOffer: buyerOffer,
          isAnswered: false,
          isEnded: false,
          offersDeposit: offersDeposit,
          depositAmount: depositAmount,
          logs: [
            selected.greeting,
            ...(offersDeposit ? [\`💬 «Кстати, тачка очень нравится! Готов перевести \${depositAmount.toLocaleString()} ₽ задатка прямо сейчас на П-Банк, если придержишь до завтра!»\`] : [])
          ]
        });`;

normContent = replaceExact(normContent, oldCallDeposit, newCallDeposit, 'Task 4.1: triggerBuyerCallForCar depositAmount');

// 4.2 In acceptBuyerDeposit: credit calculated depositAmount to player balance
const oldAcceptDeposit = `      const acceptBuyerDeposit = () => {
        if (!tryAcquireActionLock(400)) return;
        if (!incomingCall || incomingCall.isEnded) return;
        const { car, buyer, currentOffer, depositAmount = 10000 } = incomingCall;
        if (!garageRef.current.some(c => c.id === car.id)) {
          setIncomingCall(null);
          return;
        }

        sfx.playCash();
        setPlayer(p => ({
          ...p,
          cash: p.cash + depositAmount,
          rep: Math.min(5.0, p.rep + 0.05)
        }));
        addBankRecord('income', \`Задаток за бронь «\${car.fullName}» от \${buyer.name}\`, depositAmount, 'car_sale');`;

const newAcceptDeposit = `      const acceptBuyerDeposit = () => {
        if (!tryAcquireActionLock(400)) return;
        if (!incomingCall || incomingCall.isEnded) return;
        const currentCarPrice = incomingCall.car ? (Number(incomingCall.car.customSellingPrice || incomingCall.car.askingPrice || incomingCall.car.currentValue) || 100000) : 100000;
        const fallbackDeposit = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);
        const depositAmount = incomingCall.depositAmount || fallbackDeposit;
        const { car, buyer, currentOffer } = incomingCall;
        if (!garageRef.current.some(c => c.id === car.id)) {
          setIncomingCall(null);
          return;
        }

        sfx.playCash();
        setPlayer(p => ({
          ...p,
          cash: p.cash + depositAmount,
          rep: Math.min(5.0, p.rep + 0.05)
        }));
        addBankRecord('income', \`Задаток за бронь «\${car.fullName}» от \${buyer.name}\`, depositAmount, 'car_sale');`;

normContent = replaceExact(normContent, oldAcceptDeposit, newAcceptDeposit, 'Task 4.2: acceptBuyerDeposit');

// 4.3 In Call Modal: dynamic deposit card text and button
const oldModalDeposit = `                  {/* Блок предложения задатка */}
                  {incomingCall.offersDeposit && !incomingCall.isEnded && (
                    <div className="bg-emerald-950/80 border border-emerald-500/50 p-2.5 rounded-xl space-y-1.5 animate-pulse">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                          <i className="fa-solid fa-hand-holding-dollar"></i>
                          <span>Предложение задатка 10 000 ₽</span>
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">Бронь до завтра</span>
                      </div>
                      <div className="text-[10px] text-slate-300 leading-tight">
                        Покупатель готов перевести 10 000 ₽ на П-Банк прямо сейчас, если вы снимете авто с продажи до следующего дня.
                      </div>
                      <button
                        onClick={acceptBuyerDeposit}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                      >
                        <i className="fa-solid fa-lock"></i>
                        <span>Взять задаток 10 000 ₽ и забронировать</span>
                      </button>
                    </div>
                  )}`;

const newModalDeposit = `                  {/* Блок предложения задатка */}
                  {incomingCall.offersDeposit && !incomingCall.isEnded && (() => {
                    const currentCarPrice = Number(incomingCall.car?.customSellingPrice || incomingCall.car?.askingPrice || incomingCall.car?.currentValue) || 100000;
                    const depositAmount = incomingCall.depositAmount || Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);
                    return (
                      <div className="bg-emerald-950/80 border border-emerald-500/50 p-2.5 rounded-xl space-y-1.5 animate-pulse">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                            <i className="fa-solid fa-hand-holding-dollar"></i>
                            <span>Предложение задатка {depositAmount.toLocaleString()} ₽</span>
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">Бронь до завтра</span>
                        </div>
                        <div className="text-[10px] text-slate-300 leading-tight">
                          Покупатель готов перевести {depositAmount.toLocaleString()} ₽ на П-Банк прямо сейчас, если вы снимете авто с продажи до следующего дня.
                        </div>
                        <button
                          onClick={acceptBuyerDeposit}
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                        >
                          <i className="fa-solid fa-lock"></i>
                          <span>Взять задаток {depositAmount.toLocaleString()} ₽ и забронировать</span>
                        </button>
                      </div>
                    );
                  })()}`;

normContent = replaceExact(normContent, oldModalDeposit, newModalDeposit, 'Task 4.3: modal deposit UI');

// Restore CRLF for Windows consistency
const finalContent = normContent.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('ALL FIXES APPLIED SUCCESSFULLY! New index.html length:', finalContent.length);
