const fs = require('fs');
const parser = require('@babel/parser');

let content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

// 1. Fix loadGameData containerAuction and car seller/hidden/obdErrors
const target1 = `        if (parsedSave?.containerAuction) {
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
        }`;

const replace1 = `        if (parsedSave?.containerAuction) {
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

if (!content.includes(target1)) {
  console.error("target1 NOT found!");
  process.exit(1);
}
content = content.replace(target1, replace1);

// 1b. Fix garage cars in loadGameData to ensure seller, hidden and obdErrors
const target1b = `            return {
              ...c,
              city: c.city === 'Подмосковье' ? 'Подольск' : (c.city || 'Москва'),
              currentCity: c.currentCity === 'Подмосковье' ? 'Подольск' : (c.currentCity || c.city || 'Москва'),
              currentValue: val,
              customSellingPrice: customPrice,
              askingPrice: Number(c.askingPrice) || val
            };`;

const replace1b = `            const ensuredSeller = c.seller || {
              name: c.isContainerCar ? 'Таможенный терминал' : (c.specialTag?.includes('Гараж') ? 'ГСК «Кот в мешке»' : 'Владелец'),
              type: c.isContainerCar ? 'Порт / СВХ' : 'Частный продавец',
              maxPatience: 5,
              patience: 5,
              stubbornness: 25,
              minFloorPct: 0.85,
              tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
            };
            const ensuredHidden = c.hidden || {
              hasLegalBan: false,
              hasPledge: false,
              hasAntifraudVin: false,
              hasVinMismatch: false,
              hasEngineMismatch: false,
              isCut: false,
              realMileageDelta: 0,
              obdModuleDelta: 0,
              hasFakeSeller: false,
              ownerMatches: true,
              isDuplicateTitle: false
            };
            const fixedObd = Array.isArray(c.obdErrors) ? c.obdErrors.map(err => {
              if (typeof err === 'string') {
                return OBD_ERRORS_DB.find(e => e.code === err) || { code: err, name: 'Ошибка ' + err, desc: 'Ошибка системы', cost: 7500 };
              }
              return err;
            }) : [];
            return {
              ...c,
              city: c.city === 'Подмосковье' ? 'Подольск' : (c.city || 'Москва'),
              currentCity: c.currentCity === 'Подмосковье' ? 'Подольск' : (c.currentCity || c.city || 'Москва'),
              currentValue: val,
              customSellingPrice: customPrice,
              askingPrice: Number(c.askingPrice) || val,
              seller: ensuredSeller,
              hidden: ensuredHidden,
              patience: c.patience || ensuredSeller.patience || 5,
              obdErrors: fixedObd
            };`;

if (!content.includes(target1b)) {
  console.error("target1b NOT found!");
  process.exit(1);
}
content = content.replace(target1b, replace1b);

// 2. formatDefectName obd handling safe
const target2 = `      // 2. Ошибки ЭБУ со специфичным кодом
      if (defectKey === 'obd') {
        return car?.obdErrors?.length > 0
          ? \`ЭБУ [\${car.obdErrors[0].code}]: \${car.obdErrors[0].name}\`
          : 'ЭБУ: Ошибка двигателя Check Engine';
      }`;

const replace2 = `      // 2. Ошибки ЭБУ со специфичным кодом
      if (defectKey === 'obd') {
        return car?.obdErrors?.length > 0
          ? \`ЭБУ [\${car.obdErrors[0]?.code || 'Check'}]: \${car.obdErrors[0]?.name || 'Ошибка Check Engine'}\`
          : 'ЭБУ: Ошибка двигателя Check Engine';
      }`;

if (!content.includes(target2)) {
  console.error("target2 NOT found!");
  process.exit(1);
}
content = content.replace(target2, replace2);

// 3. buildContainerCarInstance add seller, hidden, patience, proper obdErrors
const target3 = `        paint: paint,
        cylinderScoring: scoring,
        valveDefects: valveDefect,
        obdErrors: condition < 60 ? ['P0300', 'P0171'] : [],
        trunkLoot: trunkLoot,
        type: outcomeType,
        desc: template.desc,
        quote: template.quote,
        specialTag: 'Контейнерный конфискат',
        isContainerCar: true,`;

const replace3 = `        paint: paint,
        cylinderScoring: scoring,
        valveDefects: valveDefect,
        hasEcu: true,
        hasCanBus: true,
        isClassicCarb: false,
        mechanicalDefect: null,
        hasCheckEngine: condition < 60,
        seller: {
          name: 'Таможенный терминал',
          type: 'Порт / СВХ',
          maxPatience: 5,
          patience: 5,
          stubbornness: 25,
          minFloorPct: 0.85,
          desc: 'Конфискованный таможней контейнерный лот',
          tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
        },
        patience: 5,
        hidden: {
          hasLegalBan: false,
          hasPledge: false,
          hasAntifraudVin: false,
          hasVinMismatch: false,
          hasEngineMismatch: false,
          isCut: false,
          cylinderScoring: scoring === 'severe' ? [true, true, false, false] : (scoring === 'medium' ? [true, false, false, false] : [false, false, false, false]),
          valveDefects: valveDefect !== 'none' ? [valveDefect, null, null, null] : [null, null, null, null],
          pistonCarbon: condition < 60 ? [3, 4, 3, 4] : [1, 2, 1, 2],
          engineFault: condition < 60 ? 'lifters' : 'normal',
          realMileageDelta: 0,
          obdModuleDelta: 0,
          hasFakeSeller: false,
          ownerMatches: true,
          isDuplicateTitle: false,
          bodyCondition: { isRusty: condition < 50, hasCutSill: false }
        },
        obdErrors: condition < 60 ? OBD_ERRORS_DB.filter(e => e.code === 'P0300' || e.code === 'P0171') : [],
        obdModules: [
          { id: 'ecu', name: 'ЭБУ двигателя (ECU)', value: mileage },
          { id: 'tcu', name: 'Блок АКПП (TCU)', value: mileage },
          { id: 'srs', name: 'Блок подушек (SRS)', value: mileage },
          { id: 'abs', name: 'ABS / ESP', value: mileage }
        ],
        probedParts: {},
        knownDefects: [],
        legalCheckedTier: 0,
        legalCheckedTiers: [],
        engineChecked: false,
        endoscopeChecked: false,
        obdChecked: false,
        inspectedAtHood: false,
        trunkLoot: trunkLoot,
        type: outcomeType,
        desc: template.desc,
        quote: template.quote,
        specialTag: 'Контейнерный конфискат',
        isContainerCar: true,`;

if (!content.includes(target3)) {
  console.error("target3 NOT found!");
  process.exit(1);
}
content = content.replace(target3, replace3);

// 4. useState for containerAuction
const target4 = `              const isOld = (ca.playerOpenedCount >= 2 && parsed.player?.day > (parsed.player?.lastContainerAuctionDay || 0)) ||
                            (ca.expireDay && parsed.player?.day > ca.expireDay);
              if (isOld) {
                ca.eventActive = false;
                ca.isOpen = false;
                ca.playerOpenedCount = 0;
                ca.containers = [];
                ca.queue = [];
                ca.phase = 'lottery';
              }
              return ca;`;

const replace4 = `              const daysSinceAuction = (parsed.player?.day || 1) - (parsed.player?.lastContainerAuctionDay || 0);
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
              }
              // Безопасное состояние на старте: модалка никогда не должна зависать открытой
              ca.isOpen = false;
              ca.travelPromptModal = false;
              ca.activeModalContainerIndex = null;
              ca.isDoorsOpen = false;
              return ca;`;

if (!content.includes(target4)) {
  console.error("target4 NOT found!");
  process.exit(1);
}
content = content.replace(target4, replace4);

// 5. openContainerAuctionTerminal & initContainerAuctionRound
const target5 = `      function openContainerAuctionTerminal() {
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
      }

      function initContainerAuctionRound(newManifest = null) {
        const manifest = newManifest || containerAuction.manifest || CONTAINER_SHIPMENTS_TEMPLATES[0];
        const ticket = manifest.ticketPrice;
        const containers = generateContainerAuctionBatch(manifest, ticket);

        setContainerAuction(prev => ({
          ...prev,
          isOpen: true,
          manifest: manifest,
          portCity: manifest.portCity,
          portTitle: manifest.portTitle,
          ticketPrice: ticket,
          totalPoolTarget: ticket * 10,
          phase: 'lottery',
          queue: [],
          currentQueueStep: 0,
          playerQueueNumber: null,
          selectedContainerIndex: null,
          containers: containers,
          wonCar: null,
          activeModalContainerIndex: null,
          isDoorsOpen: false,
          travelPromptModal: false
        }));
      }`;

const replace5 = `      function openContainerAuctionTerminal() {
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
      }

      function initContainerAuctionRound(newManifest = null, resetOpenedCount = false) {
        const manifest = newManifest || containerAuction.manifest || CONTAINER_SHIPMENTS_TEMPLATES[0];
        const ticket = manifest.ticketPrice;
        const containers = generateContainerAuctionBatch(manifest, ticket);

        setContainerAuction(prev => ({
          ...prev,
          isOpen: true,
          eventActive: true,
          manifest: manifest,
          portCity: manifest.portCity,
          portTitle: manifest.portTitle,
          ticketPrice: ticket,
          totalPoolTarget: ticket * 10,
          phase: 'lottery',
          queue: [],
          currentQueueStep: 0,
          playerQueueNumber: null,
          selectedContainerIndex: null,
          containers: containers,
          wonCar: null,
          activeModalContainerIndex: null,
          isDoorsOpen: false,
          travelPromptModal: false,
          playerOpenedCount: resetOpenedCount ? 0 : (prev.playerOpenedCount || 0)
        }));
      }`;

if (!content.includes(target5)) {
  console.error("target5 NOT found!");
  process.exit(1);
}
content = content.replace(target5, replace5);

// 6. Fix garage migration in useState around line 10200
const target6 = `                    coolPlateObj: car.mods?.coolPlateObj || null,
                    plateNumber: car.mods?.plateNumber || (car.mods?.coolPlateObj?.plate || car.plateNumber || 'А832УК154'),
                    checkTaped: !!car.mods?.checkTaped
                  }
                };
                migratedCar.plateNumber = migratedCar.mods.plateNumber;`;

const replace6 = `                    coolPlateObj: car.mods?.coolPlateObj || null,
                    plateNumber: car.mods?.plateNumber || (car.mods?.coolPlateObj?.plate || car.plateNumber || 'А832УК154'),
                    checkTaped: !!car.mods?.checkTaped
                  },
                  seller: car.seller || {
                    name: car.isContainerCar ? 'Таможенный терминал' : (car.specialTag?.includes('Гараж') ? 'ГСК «Кот в мешке»' : 'Владелец'),
                    type: car.isContainerCar ? 'Порт / СВХ' : 'Частный продавец',
                    maxPatience: 5,
                    patience: 5,
                    stubbornness: 25,
                    minFloorPct: 0.85,
                    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
                  },
                  patience: car.patience || car.seller?.patience || 5,
                  hidden: car.hidden || {
                    hasLegalBan: false,
                    hasPledge: false,
                    hasAntifraudVin: false,
                    hasVinMismatch: false,
                    hasEngineMismatch: false,
                    isCut: false,
                    realMileageDelta: 0,
                    obdModuleDelta: 0,
                    hasFakeSeller: false,
                    ownerMatches: true,
                    isDuplicateTitle: false
                  },
                  obdErrors: Array.isArray(car.obdErrors) ? car.obdErrors.map(err => {
                    if (typeof err === 'string') {
                      return OBD_ERRORS_DB.find(e => e.code === err) || { code: err, name: 'Ошибка ' + err, desc: 'Ошибка системы', cost: 7500 };
                    }
                    return err;
                  }) : []
                };
                migratedCar.plateNumber = migratedCar.mods.plateNumber;`;

if (!content.includes(target6)) {
  console.error("target6 NOT found!");
  process.exit(1);
}
content = content.replace(target6, replace6);

// 7. nextDay container check cleanup
const target7 = `        if (containerAuction.eventActive && (isExpired || isLimitReached)) {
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
        }`;

const replace7 = `        if (containerAuction.eventActive && (isExpired || isLimitReached)) {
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
        }`;

if (!content.includes(target7)) {
  console.error("target7 NOT found!");
  process.exit(1);
}
content = content.replace(target7, replace7);

// 8. checkDBCar defensive accesses
const target8 = `        const sellerName = activeCar.seller.name;
        const isFakeSeller = Boolean(activeCar.hidden.hasFakeSeller || activeCar.hidden.ownerMatches === false);
        const docOwner = isFakeSeller ? 'Ковалёв С. В. (г. Омск)' : \`\${sellerName} (Собственник)\`;

        const isDuplicateTitle = Boolean(activeCar.hidden.isDuplicateTitle);
        const isFsspBanned = Boolean(activeCar.hidden.hasLegalBan);
        const isPledge = Boolean(activeCar.hidden.hasPledge);
        const hasTwistedOdo = Boolean(activeCar.hidden.hasTwistedOdo || (activeCar.realMileage - activeCar.mileage) > 15000);`;

const replace8 = `        const sellerName = activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Собственник');
        const isFakeSeller = Boolean(activeCar?.hidden?.hasFakeSeller || activeCar?.hidden?.ownerMatches === false);
        const docOwner = isFakeSeller ? 'Ковалёв С. В. (г. Омск)' : \`\${sellerName} (Собственник)\`;

        const isDuplicateTitle = Boolean(activeCar?.hidden?.isDuplicateTitle);
        const isFsspBanned = Boolean(activeCar?.hidden?.hasLegalBan);
        const isPledge = Boolean(activeCar?.hidden?.hasPledge);
        const hasTwistedOdo = Boolean(activeCar?.hidden?.hasTwistedOdo || ((activeCar?.realMileage || 0) - (activeCar?.mileage || 0)) > 15000);`;

if (!content.includes(target8)) {
  console.error("target8 NOT found!");
  process.exit(1);
}
content = content.replace(target8, replace8);

// 9. car.seller.type in tacticAdvice & chat patience & showPush
const target9 = `tacticAdvice: \`Дави на характер продавца (\${car.seller.type}). Торгуйся строго по обнаруженным косякам кузова и ЭБУ! Скорость \${car.speed} км/ч привлечёт ценителей.\`,`;
const replace9 = `tacticAdvice: \`Дави на характер продавца (\${car.seller?.type || 'Обычный'}). Торгуйся строго по обнаруженным косякам кузова и ЭБУ! Скорость \${car.speed} км/ч привлечёт ценителей.\`,`;
if (content.includes(target9)) content = content.replace(target9, replace9);

const target9b = `let newPatience = (activeCar.patience !== undefined ? activeCar.patience : activeCar.seller.maxPatience);`;
const replace9b = `let newPatience = (activeCar.patience !== undefined ? activeCar.patience : (activeCar.seller?.maxPatience || 5));`;
if (content.includes(target9b)) content = content.replace(target9b, replace9b);

const target9c = `showPush('🚫 ЧЁРНЫЙ СПИСОК!', \`Продавец \${activeCar.seller.name} заблокировал диалог!\`);`;
const replace9c = `showPush('🚫 ЧЁРНЫЙ СПИСОК!', \`Продавец \${activeCar?.seller?.name || 'Продавец'} заблокировал диалог!\`);`;
if (content.includes(target9c)) content = content.replace(target9c, replace9c);

// 10. Hub and inspect EQUIPMENT_LABELS
const target10 = `<div className="space-y-1 text-[10px]">
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Толщиномер:</span>
                            <span className="text-slate-200 font-bold">{EQUIPMENT_LABELS.gaugeTier[player.equipment.gaugeTier || 0].name}</span>
                          </div>
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Автосканер:</span>
                            <span className="text-slate-200 font-bold">{EQUIPMENT_LABELS.obdTier[player.equipment.obdTier || 0].name}</span>
                          </div>
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Цех / Гараж:</span>
                            <span className="text-slate-200 font-bold">{EQUIPMENT_LABELS.garageTier[player.equipment.garageTier || 0].name}</span>
                          </div>
                        </div>`;

const replace10 = `<div className="space-y-1 text-[10px]">
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Толщиномер:</span>
                            <span className="text-slate-200 font-bold">{(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0]).name}</span>
                          </div>
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Автосканер:</span>
                            <span className="text-slate-200 font-bold">{(EQUIPMENT_LABELS.obdTier[player.equipment?.obdTier || 0] || EQUIPMENT_LABELS.obdTier[0]).name}</span>
                          </div>
                          <div className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between">
                            <span className="text-slate-400">Цех / Гараж:</span>
                            <span className="text-slate-200 font-bold">{(EQUIPMENT_LABELS.garageTier[player.equipment?.garageTier || 0] || EQUIPMENT_LABELS.garageTier[0]).name}</span>
                          </div>
                        </div>`;

if (!content.includes(target10)) {
  console.error("target10 NOT found!");
  process.exit(1);
}
content = content.replace(target10, replace10);

const target10b = `Прибор: {EQUIPMENT_LABELS.gaugeTier[player.equipment.gaugeTier || 0].name}`;
const replace10b = `Прибор: {(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0]).name}`;
if (content.includes(target10b)) content = content.replace(target10b, replace10b);

// 11. Market / Inspect: activeCar.seller.name & activeCar.seller.type
const target11 = `                      {/* Карточка продавца */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-lg text-amber-400">
                            <i className="fa-solid fa-user-tie"></i>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">{activeCar.seller.name}</div>
                            <div className="text-[10px] text-slate-400">{activeCar.seller.type} • Терпение: <span className="text-amber-400">{'★'.repeat(activeCar.patience || 1)}</span></div>
                          </div>
                        </div>`;

const replace11 = `                      {/* Карточка продавца */}
                      <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-lg text-amber-400">
                            <i className="fa-solid fa-user-tie"></i>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Владелец')}</div>
                            <div className="text-[10px] text-slate-400">{activeCar?.seller?.type || 'Конфискат'} • Терпение: <span className="text-amber-400">{'★'.repeat(activeCar?.patience || activeCar?.seller?.patience || 1)}</span></div>
                          </div>
                        </div>`;

if (!content.includes(target11)) {
  console.error("target11 NOT found!");
  process.exit(1);
}
content = content.replace(target11, replace11);

// 12. Chat header & typing: activeCar.seller.name
const target12 = `                    <div className="text-center">
                      <div className="font-black text-xs text-white">{activeCar.seller.name}</div>
                      <div className="text-[9px] text-emerald-400 flex items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>{sellerPresence}</span>
                      </div>
                    </div>`;

const replace12 = `                    <div className="text-center">
                      <div className="font-black text-xs text-white">{activeCar?.seller?.name || (activeCar?.isContainerCar ? 'Таможенный терминал' : 'Владелец')}</div>
                      <div className="text-[9px] text-emerald-400 flex items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>{sellerPresence}</span>
                      </div>
                    </div>`;

if (!content.includes(target12)) {
  console.error("target12 NOT found!");
  process.exit(1);
}
content = content.replace(target12, replace12);

const target12b = `<span>{activeCar.seller.name} печатает ответ...</span>`;
const replace12b = `<span>{activeCar?.seller?.name || 'Продавец'} печатает ответ...</span>`;
if (content.includes(target12b)) content = content.replace(target12b, replace12b);

// 13. Garage workstation check engine and mechanicalDefect
const target13 = `                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-triangle-exclamation"></i>
                                <span>Горит Check Engine: [{targetCar.obdErrors[0].code}]</span>
                              </span>
                              <span className="text-[10px] text-rose-400/80">{targetCar.obdErrors[0].name}</span>
                            </div>`;

const replace13 = `                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                                <i className="fa-solid fa-triangle-exclamation"></i>
                                <span>Горит Check Engine: [{targetCar.obdErrors[0]?.code || 'Check'}]</span>
                              </span>
                              <span className="text-[10px] text-rose-400/80">{targetCar.obdErrors[0]?.name || 'Ошибка ЭБУ'}</span>
                            </div>`;

if (!content.includes(target13)) {
  console.error("target13 NOT found!");
  process.exit(1);
}
content = content.replace(target13, replace13);

const target13b = `<span>[{car.obdErrors[0].code}] {car.obdErrors[0].name}</span>`;
const replace13b = `<span>[{car.obdErrors[0]?.code || 'Check'}] {car.obdErrors[0]?.name || 'Ошибка ЭБУ'}</span>`;
if (content.includes(target13b)) content = content.replace(target13b, replace13b);

const target13c = `<span>Дефект: {targetCar.mechanicalDefect.name}</span>`;
const replace13c = `<span>Дефект: {targetCar.mechanicalDefect?.name || 'Неисправность питания'}</span>`;
if (content.includes(target13c)) content = content.replace(target13c, replace13c);

const target13d = `<span className="text-[10px] text-amber-400/80">{targetCar.mechanicalDefect.desc}</span>`;
const replace13d = `<span className="text-[10px] text-amber-400/80">{targetCar.mechanicalDefect?.desc || ''}</span>`;
if (content.includes(target13d)) content = content.replace(target13d, replace13d);

const target13e = `Ремкомплект / Мастер ({targetCar.mechanicalDefect.cost} ₽)`;
const replace13e = `Ремкомплект / Мастер ({targetCar.mechanicalDefect?.cost || 4500} ₽)`;
if (content.includes(target13e)) content = content.replace(target13e, replace13e);

// 14. SVH trunk loot name
const target14 = `<span className="text-amber-300 font-medium truncate">🎁 {c.trunkLoot.name} (+{c.trunkLoot.value.toLocaleString()} ₽)</span>`;
const replace14 = `<span className="text-amber-300 font-medium truncate">🎁 {c.trunkLoot?.name || 'Предмет'} (+{(c.trunkLoot?.value || 0).toLocaleString()} ₽)</span>`;
if (content.includes(target14)) content = content.replace(target14, replace14);

// 15. Container auction JSX defenses
const target15 = `{item?.participant?.avatar} {item?.participant?.name ? item.participant.name.split(' ')[0] : ''}`;
const replace15 = `{item?.participant?.avatar} {item?.participant?.name ? item.participant.name.split(' ')[0] : 'Участник'}`;
if (content.includes(target15)) content = content.replace(target15, replace15);

const target15b = `<div className={\`w-full aspect-[16/10] rounded-xl \${cont.theme.color} corrugated-bg border border-slate-950 p-2 flex flex-col justify-between shadow-inner relative overflow-hidden\`}>`;
const replace15b = `<div className={\`w-full aspect-[16/10] rounded-xl \${cont.theme?.color || 'bg-slate-700'} corrugated-bg border border-slate-950 p-2 flex flex-col justify-between shadow-inner relative overflow-hidden\`}>`;
if (content.includes(target15b)) content = content.replace(target15b, replace15b);

const target15c = `<span>{cont.theme.name}</span>`;
const replace15c = `<span>{cont.theme?.name || 'Контейнер'}</span>`;
if (content.includes(target15c)) content = content.replace(target15c, replace15c);

const target15d = `<div className="text-xs font-black text-white">{cont.assignedTo ? cont.assignedTo.name : 'Не назначен'}</div>`;
const replace15d = `<div className="text-xs font-black text-white">{cont.assignedTo ? (cont.assignedTo.name || 'Не назначен') : 'Не назначен'}</div>`;
if (content.includes(target15d)) content = content.replace(target15d, replace15d);

const target15e = `<div className="text-[10px] text-slate-300 truncate">{cont.car.trunkLoot.name} (+{cont.car.trunkLoot.value.toLocaleString()} ₽)</div>`;
const replace15e = `<div className="text-[10px] text-slate-300 truncate">{cont.car?.trunkLoot?.name || 'Предмет'} (+{(cont.car?.trunkLoot?.value || 0).toLocaleString()} ₽)</div>`;
if (content.includes(target15e)) content = content.replace(target15e, replace15e);

const target15f = `{isPlayerCar ? '🎉 Автомобиль успешно направлен в ваш гараж!' : \`Выбор участника: \${cont.assignedTo?.name || ''}\`}`;
// already safe

const target15g = `<div className="text-[9px] text-slate-300 truncate">{garageAuctionResult.car.trunkLoot.name} (+{garageAuctionResult.car.trunkLoot.value.toLocaleString()} ₽)</div>`;
const replace15g = `<div className="text-[9px] text-slate-300 truncate">{garageAuctionResult.car?.trunkLoot?.name || 'Предмет'} (+{(garageAuctionResult.car?.trunkLoot?.value || 0).toLocaleString()} ₽)</div>`;
if (content.includes(target15g)) content = content.replace(target15g, replace15g);

// 16. Market banner containerAuction condition
const target16 = `{containerAuction.eventActive && (
                        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-blue-950/60 border border-cyan-500/50 flex items-center justify-between gap-2 shadow-xl relative overflow-hidden group">`;
const replace16 = `{containerAuction.eventActive && (containerAuction.playerOpenedCount || 0) < 2 && (
                        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-blue-950/60 border border-cyan-500/50 flex items-center justify-between gap-2 shadow-xl relative overflow-hidden group">`;
if (content.includes(target16)) content = content.replace(target16, replace16);

// Verify Babel parse before saving
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error("No babel script found!");
  process.exit(1);
}
parser.parse(scriptMatch[1], {
  sourceType: 'module',
  plugins: ['jsx']
});

fs.writeFileSync('index.html', content.replace(/\n/g, '\r\n'), 'utf8');
console.log('SUCCESS: All replacements applied and syntax validated!');
