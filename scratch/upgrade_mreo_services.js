const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');
const initialLength = content.length;
console.log('Размер исходного файла:', initialLength, 'байт');

// ============================================================================
// ПОЛНЫЙ КОМПОНЕНТ MreoDepartmentHub С ЖИВОЙ СИСТЕМОЙ ТАЛОНОВ И КЛИЕНТОВ
// ============================================================================
const updatedMreoComponent = `    // ==========================================================================
    // МОДУЛЬ МРЭО ГИБДД (ГОСТ Р 50577): ТЕРМИНАЛ ГРЗ + УСЛУГИ И ЗАПРЕТЫ
    // ==========================================================================
    const RF_REGIONS_DATABASE = [
      { code: '777', name: 'г. Москва', allCodes: ['77', '97', '99', '177', '197', '199', '777', '797', '799', '977'] },
      { code: '178', name: 'г. Санкт-Петербург', allCodes: ['78', '98', '178', '198'] },
      { code: '750', name: 'Московская область', allCodes: ['50', '90', '150', '190', '750', '790'] },
      { code: '154', name: 'Новосибирская область', allCodes: ['54', '154', '754'] },
      { code: '196', name: 'Свердловская область (ЕКБ)', allCodes: ['66', '96', '196'] },
      { code: '116', name: 'Республика Татарстан', allCodes: ['16', '116', '716'] },
      { code: '123', name: 'Краснодарский край (Кубань)', allCodes: ['23', '93', '123', '193'] },
      { code: '125', name: 'Приморский край (Владивосток)', allCodes: ['25', '125'] },
      { code: '152', name: 'Нижегородская область', allCodes: ['52', '152', '252'] },
      { code: '763', name: 'Самарская область', allCodes: ['63', '163', '763'] },
      { code: '774', name: 'Челябинская область', allCodes: ['74', '174', '774'] },
      { code: '761', name: 'Ростовская область', allCodes: ['61', '161', '761'] },
      { code: '702', name: 'Республика Башкортостан', allCodes: ['02', '102', '702'] },
      { code: '124', name: 'Красноярский край', allCodes: ['24', '124'] },
      { code: '159', name: 'Пермский край', allCodes: ['59', '159'] },
      { code: '134', name: 'Волгоградская область', allCodes: ['34', '134'] },
      { code: '136', name: 'Воронежская область', allCodes: ['36', '136'] },
      { code: '164', name: 'Саратовская область', allCodes: ['64', '164'] },
      { code: '138', name: 'Иркутская область (Байкал)', allCodes: ['38', '138'] },
      { code: '27',  name: 'Хабаровский край', allCodes: ['27'] },
      { code: '55',  name: 'Омская область', allCodes: ['55', '155'] },
      { code: '72',  name: 'Тюменская область', allCodes: ['72', '172'] },
      { code: '126', name: 'Ставропольский край', allCodes: ['26', '126'] },
      { code: '186', name: 'ХМАО — Югра', allCodes: ['86', '186'] },
      { code: '89',  name: 'ЯНАО', allCodes: ['89'] },
      { code: '142', name: 'Кемеровская область (Кузбасс)', allCodes: ['42', '142'] },
      { code: '122', name: 'Алтайский край', allCodes: ['22', '122'] },
      { code: '39',  name: 'Калининградская область', allCodes: ['39', '91'] },
      { code: '82',  name: 'Республика Крым', allCodes: ['82'] },
      { code: '92',  name: 'г. Севастополь', allCodes: ['92'] },
      { code: '05',  name: 'Республика Дагестан', allCodes: ['05'] },
      { code: '95',  name: 'Чеченская Республика', allCodes: ['95'] }
    ];

    const GOST_ALLOWED_LETTERS = ['А', 'В', 'Е', 'К', 'М', 'Н', 'О', 'Р', 'С', 'Т', 'У', 'Х'];

    function evaluateGostPlate(l1, digits, l2, l3, region) {
      const series = l1 + l2 + l3;
      const num = parseInt(digits, 10);
      const d1 = digits[0], d2 = digits[1], d3 = digits[2];

      if (series === 'ЕКХ' && ['77', '97', '99', '177', '777'].includes(region)) {
        return { tier: 'legendary', badge: '👑 ЛЕГЕНДАРНАЯ СЕРИЯ', title: 'Спецсерия ЕКХ (ФСО РФ)', markup: 260000, sellPrice: 195000 };
      }
      if (series === 'АМР' && ['77', '97', '777'].includes(region)) {
        return { tier: 'legendary', badge: '👑 ЛЕГЕНДАРНАЯ СЕРИЯ', title: 'Правительственная АМР', markup: 300000, sellPrice: 225000 };
      }
      if (digits === '777' && region === '777') {
        return { tier: 'legendary', badge: '👑 ДЖЕКПОТ ГРЗ', title: 'Шесть топоров (777 / 777)', markup: 340000, sellPrice: 255000 };
      }
      if (l1 === l2 && l2 === l3 && d1 === d2 && d2 === d3) {
        return { tier: 'legendary', badge: '👑 ЭКСКЛЮЗИВ ГОСТ', title: \`Полный дубль (\${series} \${digits})\`, markup: 220000, sellPrice: 165000 };
      }

      if (d1 === d2 && d2 === d3 && digits !== '000') {
        const isSevens = digits === '777';
        const mk = isSevens ? 110000 : 75000;
        return { tier: 'rare', badge: '⭐ РЕДКИЙ НОМЕР', title: isSevens ? 'Три топора (777)' : \`Три одинаковые (\${digits})\`, markup: mk, sellPrice: Math.round(mk * 0.75) };
      }
      if (num >= 1 && num <= 9) {
        return { tier: 'rare', badge: '⭐ РЕДКИЙ НОМЕР', title: \`Первый десяток (\${digits})\`, markup: 45000, sellPrice: 33750 };
      }
      if (['ВОР', 'ХАМ', 'ККК', 'ХХХ', 'ААА', 'ООО', 'ССС', 'МММ'].includes(series)) {
        return { tier: 'rare', badge: '⭐ СПЕЦСЕРИЯ', title: \`Блатная серия (\${series})\`, markup: 60000, sellPrice: 45000 };
      }

      if (d2 === '0' && d3 === '0') {
        return { tier: 'cool', badge: '✨ КРАСИВЫЙ НОМЕР', title: \`Ровная сотня (\${digits})\`, markup: 24000, sellPrice: 18000 };
      }
      if (d1 === d3 && d1 !== d2) {
        return { tier: 'cool', badge: '✨ КРАСИВЫЙ НОМЕР', title: \`Зеркальный номер (\${digits})\`, markup: 15000, sellPrice: 11250 };
      }
      if (l1 === l2 && l2 === l3) {
        return { tier: 'cool', badge: '✨ КРАСИВЫЙ НОМЕР', title: \`Три буквы (\${series})\`, markup: 28000, sellPrice: 21000 };
      }
      if (digits === region) {
        return { tier: 'cool', badge: '✨ КРАСИВЫЙ НОМЕР', title: \`Код в номер (\${digits}/\${region})\`, markup: 20000, sellPrice: 15000 };
      }

      const baseMk = 1000 + ((num % 5) * 200);
      return { tier: 'common', badge: '⚪ РЯДОВОЙ ЗНАК', title: 'Рядовой госномер', markup: baseMk, sellPrice: Math.round(baseMk * 0.75) };
    }

    const MreoDepartmentHub = ({ player, setPlayer, garage, setGarage, settings, sfx, showPush, addBankRecord }) => {
      const [mreoSubTab, setMreoSubTab] = React.useState('terminal');
      const [terminalMode, setTerminalMode] = React.useState('spinner');
      const [showIntroCard, setShowIntroCard] = React.useState(false);
      const [selectedRegion, setSelectedRegion] = React.useState('777');
      const [showRegionModal, setShowRegionModal] = React.useState(false);
      const [regionQuery, setRegionQuery] = React.useState('');
      const [manualRegionInput, setManualRegionInput] = React.useState('777');
      const [assigningPlateItem, setAssigningPlateItem] = React.useState(null);

      const [currentPlate, setCurrentPlate] = React.useState(() => ({
        l1: 'Н', digits: '192', l2: 'В', l3: 'А', region: '777', sold: false, saved: false
      }));

      const safeList = Array.isArray(player?.plateSafe) ? player.plateSafe : [];
      const isMreoLocked = (player?.level || 1) < 7;
      const currentDay = player?.day || 1;

      // СУТОЧНЫЕ ТАЛОНЫ И ЗАКАЗЫ ДНЯ
      const mreoDaily = (player?.mreoDaily && player.mreoDaily.day === currentDay)
        ? player.mreoDaily
        : { day: currentDay, ticketsUsed: 0, completedOrders: [], garageCarsCleared: 0 };

      const MAX_TICKETS = 2;
      const ticketsLeft = Math.max(0, MAX_TICKETS - (mreoDaily.ticketsUsed || 0));
      const completedOrders = mreoDaily.completedOrders || [];
      const garageCarsClearedToday = mreoDaily.garageCarsCleared || 0;

      // ГЕНЕРАТОР 3 ЕЖЕДНЕВНЫХ КЛИЕНТОВ (РОТАЦИЯ ПО ДНЯМ)
      const dailyOrders = React.useMemo(() => {
        const pool = [
          {
            id: \`ord_\${currentDay}_1\`,
            client: 'Газелист Рахим',
            car: 'ГАЗель Next (2019)',
            category: 'Срочное СТС',
            story: 'Взял фургон для доставок. На посту грозят аннулировать учёт, а запись на Госуслугах на 2 недели вперёд.',
            energy: 12,
            fee: 4000,
            reward: 48000,
            icon: 'fa-truck'
          },
          {
            id: \`ord_\${currentDay}_2\`,
            client: 'Стритрейсер Денис',
            car: 'Toyota Mark II (1JZ-GTE)',
            category: 'Свап мотора / НАМИ',
            story: 'Засунул турбо-мотор и прямой выхлоп. На официальной линии ТО разворачивают. Платит щедро за печать инспектора в ПТС.',
            energy: 18,
            fee: 10000,
            reward: 95000,
            icon: 'fa-gauge-high'
          },
          {
            id: \`ord_\${currentDay}_3\`,
            client: 'ИП Воронов В.С.',
            car: 'Ford Transit (2017)',
            category: 'Снятие ареста ФССП',
            story: 'Висит запрет приставов из-за штрафов бывшего водителя. Срочно нужен отзыв ограничения через начальника отдела.',
            energy: 22,
            fee: 18000,
            reward: 155000,
            icon: 'fa-building-columns'
          },
          {
            id: \`ord_\${currentDay}_4\`,
            client: 'Перекуп Артур',
            car: 'Hyundai Solaris (2018)',
            category: 'Срочное СТС',
            story: 'Купил Солярис под перепродажу. Покупатель ждёт с наличными, нужно выдать СТС без очереди за 15 минут.',
            energy: 14,
            fee: 5000,
            reward: 52000,
            icon: 'fa-bolt'
          },
          {
            id: \`ord_\${currentDay}_5\`,
            client: 'Джипер Михалыч',
            car: 'УАЗ Патриот 4x4',
            category: 'Внесение ГБО / Обвеса',
            story: 'Поставил ГБО 4-го поколения, силовой бампер и лебёдку. Нужен полный комплект экспертизы НАМИ в ПТС.',
            energy: 16,
            fee: 8000,
            reward: 82000,
            icon: 'fa-truck-monster'
          },
          {
            id: \`ord_\${currentDay}_6\`,
            client: 'Адвокат Макаров',
            car: 'Mercedes-Benz E-Class',
            category: 'Снятие ареста ФССП',
            story: 'Судебный арест по разделу имущества. Есть встречное решение суда, нужно внести изменение в ведомственную базу ГИБДД.',
            energy: 24,
            fee: 25000,
            reward: 180000,
            icon: 'fa-gavel'
          }
        ];

        const o1 = pool[(currentDay * 2) % pool.length];
        const o2 = pool[(currentDay * 2 + 1) % pool.length];
        const o3 = pool[(currentDay * 2 + 3) % pool.length];
        const set = [o1];
        if (!set.some(x => x.id === o2.id)) set.push(o2); else set.push(pool[(currentDay * 3 + 4) % pool.length]);
        if (!set.some(x => x.id === o3.id)) set.push(o3); else set.push(pool[(currentDay * 3 + 5) % pool.length]);
        return set;
      }, [currentDay]);

      const evalData = React.useMemo(
        () => evaluateGostPlate(currentPlate.l1, currentPlate.digits, currentPlate.l2, currentPlate.l3, selectedRegion),
        [currentPlate, selectedRegion]
      );

      const randomLetter = () => GOST_ALLOWED_LETTERS[Math.floor(Math.random() * GOST_ALLOWED_LETTERS.length)];
      const randomDigits = () => {
        const r = Math.random();
        if (r < 0.08) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}\${d}\${d}\`;
        }
        if (r < 0.16) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`00\${d}\`;
        }
        if (r < 0.28) {
          const d1 = Math.floor(1 + Math.random() * 9);
          const d2 = Math.floor(Math.random() * 10);
          return \`\${d1}\${d2}\${d1}\`;
        }
        const n = Math.floor(1 + Math.random() * 999);
        return String(n).padStart(3, '0');
      };

      const handleSpin = (mode, cost) => {
        if ((player?.cash || 0) < cost) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Недостаточно средств', \`Для крутки нужно \${cost.toLocaleString()} ₽ в П-Банке!\`);
          return;
        }
        if (sfx?.playTap) sfx.playTap();
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, cash: Math.max(0, (p.cash || 0) - cost) }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('expense', \`Терминал МРЭО: крутка (\${mode === 'digits' ? 'Цифры' : mode === 'letters' ? 'Буквы' : 'Всё сразу'})\`, cost, 'db_check');
        }

        setCurrentPlate(prev => {
          let nextL1 = prev.l1, nextL2 = prev.l2, nextL3 = prev.l3, nextDigits = prev.digits;
          if (mode === 'digits' || mode === 'all') nextDigits = randomDigits();
          if (mode === 'letters' || mode === 'all') {
            const specialRoll = Math.random();
            if (specialRoll < 0.06) {
              const specials = ['ЕКХ', 'АМР', 'ВОР', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС'];
              const pick = specials[Math.floor(Math.random() * specials.length)];
              nextL1 = pick[0]; nextL2 = pick[1]; nextL3 = pick[2];
            } else {
              nextL1 = randomLetter(); nextL2 = randomLetter(); nextL3 = randomLetter();
            }
          }
          return { l1: nextL1, digits: nextDigits, l2: nextL2, l3: nextL3, region: selectedRegion, sold: false, saved: false };
        });
      };

      const handleSaveToSafe = () => {
        if (currentPlate.sold || currentPlate.saved) return;
        if (safeList.length >= 6) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Сейф переполнен (6/6)', 'Освободите место: продайте номер или повесьте на автомобиль!');
          return;
        }
        const newEntry = {
          id: 'plate_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          l1: currentPlate.l1,
          digits: currentPlate.digits,
          l2: currentPlate.l2,
          l3: currentPlate.l3,
          region: selectedRegion,
          fullText: \`\${currentPlate.l1} \${currentPlate.digits} \${currentPlate.l2}\${currentPlate.l3} \${selectedRegion}\`,
          title: evalData.title,
          badge: evalData.badge,
          tier: evalData.tier,
          markup: evalData.markup,
          sellPrice: evalData.sellPrice
        };
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, plateSafe: [...(p.plateSafe || []), newEntry] }));
        }
        setCurrentPlate(prev => ({ ...prev, saved: true }));
        if (sfx?.playTap) sfx.playTap();
        if (typeof showPush === 'function') showPush('📥 Сохранено в сейф!', \`Знак \${newEntry.fullText} добавлен в коллекцию (\${safeList.length + 1}/6).\`);
      };

      const handleSellCurrentPlate = () => {
        if (currentPlate.sold || currentPlate.saved) return;
        const reward = evalData.sellPrice;
        const fullLabel = \`\${currentPlate.l1}\${currentPlate.digits}\${currentPlate.l2}\${currentPlate.l3} \${selectedRegion}\`;
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, cash: (p.cash || 0) + reward }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`МРЭО: Выкуп госномера \${fullLabel}\`, reward, 'deal');
        }
        setCurrentPlate(prev => ({ ...prev, sold: true }));
        if (sfx?.playCash) sfx.playCash();
        else if (sfx?.playTap) sfx.playTap();
        if (typeof showPush === 'function') showPush('✓ Госномер сдан!', \`Выручка +\${reward.toLocaleString()} ₽ зачислена на баланс.\`);
      };

      const handleSellSafePlate = (plateItem) => {
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({
            ...p,
            cash: (p.cash || 0) + (plateItem.sellPrice || 1000),
            plateSafe: (p.plateSafe || []).filter(item => item.id !== plateItem.id)
          }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`Сейф МРЭО: Продажа номера \${plateItem.fullText}\`, plateItem.sellPrice || 1000, 'deal');
        }
        if (sfx?.playCash) sfx.playCash();
        if (typeof showPush === 'function') showPush('✓ Номер продан из сейфа!', \`Получено +\${(plateItem.sellPrice || 1000).toLocaleString()} ₽.\`);
      };

      const handleMountPlateToCar = (car, plateItem) => {
        if (!car || !plateItem) return;
        const bonus = plateItem.markup || 15000;
        if (typeof setGarage === 'function') {
          setGarage(prev => (prev || []).map(c => {
            if (c.id !== car.id) return c;
            const prevBonus = c.plateBonus || 0;
            const netIncrease = Math.max(0, bonus - prevBonus);
            return {
              ...c,
              plateNumber: plateItem.fullText,
              customPlate: plateItem.fullText,
              plateTitle: plateItem.title,
              plateBonus: bonus,
              marketValue: (c.marketValue || c.currentValue || c.boughtPrice || 200000) + netIncrease,
              currentValue: (c.currentValue || c.marketValue || c.boughtPrice || 200000) + netIncrease
            };
          }));
        }
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({
            ...p,
            plateSafe: (p.plateSafe || []).filter(item => item.id !== plateItem.id)
          }));
        }
        setAssigningPlateItem(null);
        if (sfx?.playCash) sfx.playCash();
        if (typeof showPush === 'function') {
          showPush('🚗 Госномер установлен!', \`Знак \${plateItem.fullText} повешен на \${car.fullName || 'авто'}. Ценность авто +\${bonus.toLocaleString()} ₽!\`);
        }
      };

      // ВЫПОЛНЕНИЕ ЗАКАЗА КЛИЕНТА (С УЧЕТОМ ТАЛОНОВ И ЭНЕРГИИ)
      const handleExecuteClientOrder = (order) => {
        if (ticketsLeft <= 0) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Лимит талонов', 'На сегодня талоны в Окно №1 закончились (2/2)! Приходите завтра.');
          return;
        }
        if (completedOrders.includes(order.id)) {
          if (typeof showPush === 'function') showPush('Уже выполнено', 'Документы по этому клиенту уже оформлены!');
          return;
        }
        if ((player?.energy || 0) < order.energy) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Не хватает энергии', \`Требуется \${order.energy} ⚡ энергии!\`);
          return;
        }
        if ((player?.cash || 0) < order.fee) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Недостаточно средств', \`Для госпошлины требуется \${order.fee.toLocaleString()} ₽!\`);
          return;
        }

        const netProfit = order.reward - order.fee;
        if (typeof setPlayer === 'function') {
          setPlayer(p => {
            const prevDaily = (p.mreoDaily && p.mreoDaily.day === currentDay)
              ? p.mreoDaily
              : { day: currentDay, ticketsUsed: 0, completedOrders: [], garageCarsCleared: 0 };

            return {
              ...p,
              energy: Math.max(0, (p.energy || 0) - order.energy),
              cash: (p.cash || 0) + netProfit,
              mreoDaily: {
                ...prevDaily,
                ticketsUsed: (prevDaily.ticketsUsed || 0) + 1,
                completedOrders: [...(prevDaily.completedOrders || []), order.id]
              }
            };
          });
        }

        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`МРЭО: \${order.client} (\${order.car})\`, netProfit, 'deal');
        }
        if (sfx?.playCash) sfx.playCash();
        else if (sfx?.playTap) sfx.playTap();
        if (typeof showPush === 'function') {
          showPush('✓ Заказ оформлен!', \`\${order.client} забрал документы! Получено +\${order.reward.toLocaleString()} ₽ (чистыми +\${netProfit.toLocaleString()} ₽)\`);
        }
      };

      // ЛЕГАЛИЗАЦИЯ АВТОМОБИЛЯ ИЗ ГАРАЖА
      const handleLegalizeGarageCar = (car) => {
        if (garageCarsClearedToday >= 1) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Лимит базы ГИБДД', 'В день можно снять арест максимум с 1 авто! Инспектор не рискует проводить больше.');
          return;
        }
        const fee = 50000;
        const energyCost = 15;
        if ((player?.energy || 0) < energyCost) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Не хватает энергии', 'Для снятия ареста через базу требуется 15 ⚡ энергии!');
          return;
        }
        if ((player?.cash || 0) < fee) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Недостаточно средств', 'Госпошлина за снятие запрета ФССП — 50 000 ₽!');
          return;
        }

        if (typeof setPlayer === 'function') {
          setPlayer(p => {
            const prevDaily = (p.mreoDaily && p.mreoDaily.day === currentDay)
              ? p.mreoDaily
              : { day: currentDay, ticketsUsed: 0, completedOrders: [], garageCarsCleared: 0 };

            return {
              ...p,
              energy: Math.max(0, (p.energy || 0) - energyCost),
              cash: (p.cash || 0) - fee,
              mreoDaily: {
                ...prevDaily,
                garageCarsCleared: (prevDaily.garageCarsCleared || 0) + 1
              }
            };
          });
        }

        if (typeof setGarage === 'function') {
          setGarage(prev => (prev || []).map(c => {
            if (c.id !== car.id) return c;
            const cleanHidden = { ...(c.hidden || {}), hasLegalBan: false, hasPledge: false, isDuplicateTitle: false };
            const boostedVal = Math.round((c.marketValue || c.currentValue || 200000) * 1.35);
            return {
              ...c,
              hidden: cleanHidden,
              isLegalBanned: false,
              marketValue: boostedVal,
              currentValue: boostedVal
            };
          }));
        }

        if (typeof addBankRecord === 'function') {
          addBankRecord('expense', \`МРЭО: Снятие запретов с \${car.fullName || 'авто'}\`, fee, 'tax');
        }
        if (sfx?.playCash) sfx.playCash();
        if (typeof showPush === 'function') {
          showPush('✓ Автомобиль легализован!', 'Все запреты и ограничения сняты! Рыночная цена авто выросла на +35%!');
        }
      };

      const bannedCars = (garage || []).filter(c => Boolean(
        c?.hidden?.hasLegalBan || c?.isLegalBanned || c?.hidden?.hasPledge || c?.hidden?.isDuplicateTitle
      ));

      if (isMreoLocked) {
        return (
          <div className="p-5 rounded-3xl bg-slate-900/95 border border-slate-800 text-center space-y-3 shadow-xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl text-amber-400">
              <i className="fa-solid fa-lock"></i>
            </div>
            <h3 className="text-base font-black text-white">Регистрационный отдел МРЭО закрыт</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Доступ к ведомственному терминалу ГРЗ, ловцу спецсерий и легализации автомобилей открывается с <strong className="text-amber-400">7-го уровня</strong> репутации.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300">
              <span>Ваш уровень: {player?.level || 1} / 7</span>
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-3">
          {/* ВЕРХНИЙ ПЕРЕКЛЮЧАТЕЛЬ 2 ВКЛАДОК ВНУТРИ МРЭО */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/90 border border-slate-800">
            <button
              type="button"
              onClick={() => { if (sfx?.playTap) sfx.playTap(); setMreoSubTab('terminal'); }}
              className={\`py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 \${
                mreoSubTab === 'terminal'
                  ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                  : 'text-slate-400 hover:text-white bg-transparent'
              }\`}
            >
              <i className="fa-solid fa-dice"></i>
              <span>Ловец номеров (ГРЗ)</span>
              <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono \${mreoSubTab === 'terminal' ? 'bg-slate-950/80 text-sky-300' : 'bg-slate-800 text-slate-400'}\`}>
                {safeList.length}/6
              </span>
            </button>

            <button
              type="button"
              onClick={() => { if (sfx?.playTap) sfx.playTap(); setMreoSubTab('services'); }}
              className={\`py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 \${
                mreoSubTab === 'services'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white bg-transparent'
              }\`}
            >
              <i className="fa-solid fa-file-shield"></i>
              <span>Услуги и Запреты</span>
              <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black \${
                ticketsLeft > 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-500'
              }\`}>
                {ticketsLeft} тал.
              </span>
            </button>
          </div>

          {/* ================================================================= */}
          {/* ВКЛАДКА 1: ТЕРМИНАЛ ГРЗ И СПЕЦСЕРИЙ (ЛОВЕЦ НОМЕРОВ + СЕЙФ)        */}
          {/* ================================================================= */}
          {mreoSubTab === 'terminal' && (
            <div className="p-4 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-400 text-[10px] font-black uppercase">
                      МРЭО ГИБДД
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-black">
                      ГОСТ Р 50577
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowIntroCard(v => !v)}
                      className="text-[10px] text-slate-400 hover:text-sky-300 underline ml-1"
                    >
                      {showIntroCard ? 'Скрыть справку' : 'О терминале'}
                    </button>
                  </div>
                  <h2 className="text-sm sm:text-base font-black text-white mt-1 uppercase tracking-wide">
                    Терминал ГРЗ и спецсерий
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('spinner'); }}
                    className={\`px-3 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1.5 \${
                      terminalMode === 'spinner'
                        ? 'bg-sky-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }\`}
                  >
                    <i className="fa-solid fa-sliders text-[10px]"></i>
                    <span>Ловец номеров</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('safe'); }}
                    className={\`px-3 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1.5 \${
                      terminalMode === 'safe'
                        ? 'bg-sky-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }\`}
                  >
                    <i className="fa-solid fa-vault text-[10px]"></i>
                    <span>Сейф номеров ({safeList.length}/6)</span>
                  </button>
                </div>
              </div>

              {showIntroCard && (
                <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/30 text-xs text-slate-300 space-y-2">
                  <div className="font-bold text-sky-300 flex items-center gap-2">
                    <i className="fa-solid fa-circle-info"></i>
                    <span>Связи в терминале Госавтоинспекции</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Опрашивайте ведомственную базу, выбивайте зеркалки, правительственные серии («АМР», «ЕКХ», «ВОР») и три семёрки. Крутки оплачиваются из прибыли в П-Банке и <strong className="text-white">не расходуют энергию дня</strong>. Установка редкого знака на авто в гараже даёт наценку до +60%!
                  </p>
                </div>
              )}

              {terminalMode === 'spinner' ? (
                <>
                  <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                        Регион выдачи ГРЗ РФ
                      </span>
                      <button
                        type="button"
                        onClick={() => { if (sfx?.playTap) sfx.playTap(); setShowRegionModal(true); }}
                        className="px-2.5 py-1 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-[11px] font-bold transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-globe text-[10px]"></i>
                        <span>Все 89 регионов РФ (0 ₽)</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {['777', '178', '154', '196', '116', '123', '125', '50', '77', '95'].map(reg => (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); setSelectedRegion(reg); }}
                          className={\`px-2.5 py-1.5 rounded-xl font-mono text-xs font-black transition border \${
                            selectedRegion === reg
                              ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-md shadow-sky-500/20'
                              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                          }\`}
                        >
                          {reg}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => { if (sfx?.playTap) sfx.playTap(); setShowRegionModal(true); }}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-list-ul text-[10px] text-sky-400"></i>
                        <span>Выбрать регион...</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-5 rounded-3xl bg-gradient-to-b from-slate-950 to-slate-900 border border-slate-800 text-center space-y-3 shadow-inner">
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                      Текущий регистрационный знак
                    </div>

                    <div className="max-w-xs mx-auto my-2 bg-white text-slate-950 rounded-xl border-[3px] border-slate-900 shadow-[0_0_30px_rgba(255,255,255,0.08)] flex items-stretch justify-between overflow-hidden select-none">
                      <div className="flex-1 py-2.5 px-4 flex items-baseline justify-center gap-2 font-mono font-black tracking-wider">
                        <span className="text-2xl sm:text-3xl">{currentPlate.l1}</span>
                        <span className="text-3xl sm:text-4xl tracking-widest">{currentPlate.digits}</span>
                        <span className="text-2xl sm:text-3xl">{currentPlate.l2}{currentPlate.l3}</span>
                      </div>
                      <div className="border-l-[3px] border-slate-900 px-3 py-1.5 flex flex-col items-center justify-center bg-slate-50 min-w-[68px]">
                        <span className="font-mono font-black text-lg sm:text-xl leading-none text-slate-950">
                          {selectedRegion}
                        </span>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="font-sans font-black text-[9px] tracking-tighter text-slate-800">RUS</span>
                          <span className="w-3.5 h-2.5 rounded-[1px] border border-slate-400 overflow-hidden flex flex-col">
                            <span className="h-1/3 bg-white block"></span>
                            <span className="h-1/3 bg-blue-600 block"></span>
                            <span className="h-1/3 bg-red-600 block"></span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <span className={\`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border \${
                        evalData.tier === 'legendary'
                          ? 'bg-purple-950/90 border-purple-500/60 text-purple-300 shadow-lg shadow-purple-500/20'
                          : evalData.tier === 'rare'
                          ? 'bg-amber-950/90 border-amber-500/60 text-amber-300'
                          : evalData.tier === 'cool'
                          ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }\`}>
                        {evalData.badge}
                      </span>
                      <span className="text-xs font-bold text-white">{evalData.title}</span>
                    </div>

                    <div className="text-xs text-slate-400">
                      Рыночная наценка к авто: <strong className="text-emerald-400 font-mono">+{evalData.markup.toLocaleString()} ₽</strong>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-1">
                      Крутки ведомственной базы (без расхода энергии дня)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleSpin('digits', 5000)}
                        className="py-2.5 px-2 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black text-sky-300">Цифры</div>
                        <div className="text-[11px] font-mono font-bold text-slate-400 mt-0.5">5 000 ₽</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpin('letters', 8000)}
                        className="py-2.5 px-2 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black text-amber-300">Буквы</div>
                        <div className="text-[11px] font-mono font-bold text-slate-400 mt-0.5">8 000 ₽</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpin('all', 10000)}
                        className="py-2.5 px-2 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 border border-amber-300 shadow-lg shadow-amber-500/20 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black">Всё сразу</div>
                        <div className="text-[11px] font-mono font-black opacity-90 mt-0.5">10 000 ₽</div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={currentPlate.sold || currentPlate.saved}
                      onClick={handleSaveToSafe}
                      className={\`py-3 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 border \${
                        currentPlate.sold || currentPlate.saved
                          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                          : 'bg-slate-800 hover:bg-slate-700 border-sky-500/40 text-sky-300 active:scale-95'
                      }\`}
                    >
                      <i className="fa-solid fa-vault"></i>
                      <span>{currentPlate.saved ? 'В сейфе ✓' : \`В сейф (\${safeList.length}/6)\`}</span>
                    </button>

                    <button
                      type="button"
                      disabled={currentPlate.sold || currentPlate.saved}
                      onClick={handleSellCurrentPlate}
                      className={\`py-3 px-3 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 \${
                        currentPlate.sold || currentPlate.saved
                          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 active:scale-95'
                      }\`}
                    >
                      <i className="fa-solid fa-hand-holding-dollar"></i>
                      <span>{currentPlate.sold ? 'Номер уже продан' : \`Сдать (+\${evalData.sellPrice.toLocaleString()} ₽)\`}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span>Сохранённые госномера ({safeList.length}/6)</span>
                    <span>Вместимость: 6 знаков</span>
                  </div>

                  {safeList.length === 0 ? (
                    <div className="p-8 rounded-3xl bg-slate-950/80 border border-slate-800 text-center space-y-3">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-sky-400 text-xl">
                        <i className="fa-solid fa-vault"></i>
                      </div>
                      <div className="text-sm font-black text-white">Сейф номеров пуст</div>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        Выбивайте красивые серии и редкие знаки в терминале, чтобы сохранить их в коллекцию или устанавливать на авто.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTerminalMode('spinner')}
                        className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs transition"
                      >
                        Перейти к круткам
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {safeList.map(item => (
                        <div key={item.id} className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between gap-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="bg-white text-slate-950 px-2.5 py-1 rounded-lg border-2 border-slate-900 font-mono font-black text-xs flex items-center gap-2 shrink-0 shadow">
                              <span>{item.l1}{item.digits}{item.l2}{item.l3}</span>
                              <span className="border-l border-slate-900 pl-1.5 text-[10px]">{item.region} RUS</span>
                            </div>
                            <div className="min-w-0 flex-1 text-right">
                              <div className="text-xs font-bold text-white truncate">{item.title}</div>
                              <div className="text-[11px] font-mono font-bold text-emerald-400">
                                +{(item.markup || 0).toLocaleString()} ₽ к стоимости авто
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setAssigningPlateItem(item)}
                              className="py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-black transition flex items-center justify-center gap-1.5"
                            >
                              <i className="fa-solid fa-car"></i>
                              <span>На авто</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSellSafePlate(item)}
                              className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-black transition flex items-center justify-center gap-1.5"
                            >
                              <span>₽ {(item.sellPrice || 1000).toLocaleString()} ₽</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* ВКЛАДКА 2: РЕГИСТРАЦИЯ, КЛИЕНТСКИЕ ТАЛОНЫ И СНЯТИЕ ЗАПРЕТОВ       */}
          {/* ================================================================= */}
          {mreoSubTab === 'services' && (
            <div className="space-y-4">
              {/* ШАПКА ОКНА №1 СО СЧЕТЧИКОМ ТАЛОНОВ ДНЯ */}
              <div className="p-4 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-indigo-800/50 shadow-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/50 flex items-center justify-center text-indigo-400 text-xl shadow-inner">
                      <i className="fa-solid fa-id-card"></i>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-black text-indigo-300">МРЭО ГИБДД • Окно №1 (Спецучёт)</h2>
                        <span className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/30 text-amber-400 text-[9px] font-black">
                          ГОСТ РФ
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Прямые связи со старшим инспектором: регистрация без очередей и снятие запретов
                      </p>
                    </div>
                  </div>

                  {/* Индикатор талонов */}
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400">Талоны на сегодня:</div>
                      <div className="text-xs font-mono font-black text-amber-400">{ticketsLeft} из {MAX_TICKETS} 🎫</div>
                    </div>
                    <span className={\`w-2.5 h-2.5 rounded-full \${ticketsLeft > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}\`}></span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800/80 flex items-center justify-between gap-2">
                  <span>День {currentDay} • Заказы обновляются каждое утро автоматически.</span>
                  <span className="font-mono text-emerald-400 font-bold">Лимит: 2 клиента/день</span>
                </div>
              </div>

              {/* 1. БЛОК ГАРАЖА: ЛЕГАЛИЗАЦИЯ И СНЯТИЕ ЗАПРЕТОВ («ДЛЯ СЕБЯ») */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <i className="fa-solid fa-scale-balanced text-emerald-400"></i>
                    Очистка автомобилей из вашего гаража
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Лимит базы: {garageCarsClearedToday}/1 авто в день
                  </span>
                </div>

                {bannedCars.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-sm shrink-0">
                      <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-white">Все автомобили в гараже юридически чисты</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Покупайте на авторынке проблемные машины с запретами ФССП по низкой цене и легализуйте их здесь для максимальной наценки (+35%)!
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bannedCars.map(car => (
                      <div key={car.id} className="p-3.5 rounded-2xl bg-rose-950/25 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3 shadow-md">
                        <div>
                          <div className="font-black text-xs text-white">{car.fullName || \`\${car.make || ''} \${car.model || ''}\`.trim()}</div>
                          <div className="text-[11px] text-rose-400 mt-0.5 flex items-center gap-1.5">
                            <i className="fa-solid fa-triangle-exclamation"></i>
                            <span>Запрет на рег. действия (ФССП / Банковский залог)</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={garageCarsClearedToday >= 1}
                          onClick={() => handleLegalizeGarageCar(car)}
                          className={\`px-3.5 py-2 rounded-xl font-black text-xs transition flex items-center gap-1.5 shrink-0 \${
                            garageCarsClearedToday >= 1
                              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              : 'bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 shadow-md shadow-emerald-500/20'
                          }\`}
                        >
                          <i className="fa-solid fa-stamp"></i>
                          <span>{garageCarsClearedToday >= 1 ? 'Лимит 1/1 исчерпан' : 'Снять запрет (50 000 ₽ + 15 ⚡)'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. БЛОК КЛИЕНТОВ ДНЯ: ЗАРАБОТОК НА УСЛУГАХ («НА ЗАКАЗ») */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <i className="fa-solid fa-briefcase text-amber-400"></i>
                    Входящие клиенты дня (Окно №1)
                  </h3>
                  <span className="text-[10px] text-slate-500">
                    Осталось талонов: <strong className="text-amber-400 font-mono">{ticketsLeft}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {dailyOrders.map(order => {
                    const isDone = completedOrders.includes(order.id);
                    const netProfit = order.reward - order.fee;
                    return (
                      <div
                        key={order.id}
                        className={\`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 shadow-md transition \${
                          isDone
                            ? 'bg-slate-950/60 border-slate-800 opacity-60'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                        }\`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 font-mono text-[9px] font-black uppercase">
                                {order.category}
                              </span>
                              <div className="text-xs font-black text-white mt-1">{order.client}</div>
                              <div className="text-[10px] text-slate-400 font-bold">{order.car}</div>
                            </div>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-black shrink-0">
                              +{netProfit.toLocaleString()} ₽
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-400 leading-relaxed bg-slate-950/50 p-2 rounded-xl border border-slate-800/60">
                            {order.story}
                          </p>

                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                            <span>Госпошлина: {order.fee.toLocaleString()} ₽</span>
                            <span className="text-amber-400 font-bold">{order.energy} ⚡ энергии</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isDone || ticketsLeft <= 0}
                          onClick={() => handleExecuteClientOrder(order)}
                          className={\`w-full py-2.5 px-3 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 \${
                            isDone
                              ? 'bg-slate-800 border border-slate-700 text-emerald-400 cursor-default'
                              : ticketsLeft <= 0
                              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              : 'bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 shadow-md shadow-amber-500/20'
                          }\`}
                        >
                          {isDone ? (
                            <>
                              <i className="fa-solid fa-circle-check"></i>
                              <span>Выполнено (+{netProfit.toLocaleString()} ₽)</span>
                            </>
                          ) : ticketsLeft <= 0 ? (
                            <span>Нет талонов на сегодня</span>
                          ) : (
                            <>
                              <i className="fa-solid fa-stamp text-[10px]"></i>
                              <span>Оформить (талон 1/2)</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* МОДАЛЬНОЕ ОКНО: ВЫБОР ИЗ 89 РЕГИОНОВ РФ */}
          {showRegionModal && (
            <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl max-h-[85vh] flex flex-col">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowRegionModal(false)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                  >
                    ← Назад
                  </button>
                  <div className="text-center">
                    <div className="text-xs font-black text-white uppercase">Выбор региона РФ</div>
                    <div className="text-[10px] text-emerald-400">Смена кода бесплатная (0 ₽)</div>
                  </div>
                  <div className="w-12"></div>
                </div>

                <input
                  type="text"
                  value={regionQuery}
                  onChange={e => setRegionQuery(e.target.value)}
                  placeholder="Поиск региона или кода (Москва, 777, 154, Кубань)..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {RF_REGIONS_DATABASE.filter(r =>
                    r.name.toLowerCase().includes(regionQuery.toLowerCase()) ||
                    r.allCodes.some(c => c.includes(regionQuery.trim()))
                  ).map(reg => (
                    <div key={reg.code} className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200 truncate">{reg.name}</span>
                      <div className="flex flex-wrap items-center gap-1 justify-end">
                        {reg.allCodes.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelectedRegion(c);
                              setManualRegionInput(c);
                              setShowRegionModal(false);
                              if (sfx?.playTap) sfx.playTap();
                            }}
                            className={\`px-2 py-1 rounded-lg font-mono text-[11px] font-black transition \${
                              selectedRegion === c
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }\`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">Или введите код вручную:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={3}
                      value={manualRegionInput}
                      onChange={e => setManualRegionInput(e.target.value.replace(/\\D/g, ''))}
                      className="w-16 px-2 py-1.5 rounded-xl bg-slate-950 border border-slate-700 font-mono text-xs font-black text-center text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (manualRegionInput.length >= 2) {
                          setSelectedRegion(manualRegionInput);
                          setShowRegionModal(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-sky-500 text-slate-950 font-black text-xs"
                    >
                      ОК
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* МОДАЛЬНОЕ ОКНО: ПЕРЕВЕС НОМЕРА НА АВТО ИЗ ГАРАЖА */}
          {assigningPlateItem && (
            <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs font-black text-white uppercase">
                    Установка госномера {assigningPlateItem.fullText}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAssigningPlateItem(null)}
                    className="text-slate-400 hover:text-white text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                {(garage || []).length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    В вашем гараже пока нет автомобилей. Купите авто на рынке, чтобы повесить на него этот номер!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {(garage || []).map(car => (
                      <div key={car.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{car.fullName || \`\${car.make || ''} \${car.model || ''}\`.trim()}</div>
                          <div className="text-[10px] text-slate-400">
                            Текущий номер: <span className="font-mono text-slate-300">{car.customPlate || car.plateNumber || 'Транзит'}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMountPlateToCar(car, assigningPlateItem)}
                          className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs shrink-0"
                        >
                          Повесить (+{(assigningPlateItem.markup || 0).toLocaleString()} ₽)
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      );
    };
`;

// Заменяем блок определения компонента MreoDepartmentHub в index.html
const startMarker = '// ==========================================================================\n    // МОДУЛЬ МРЭО ГИБДД (ГОСТ Р 50577)';
const endMarker = 'const App =';
const altEndMarker = 'function App(';

let compStart = content.indexOf(startMarker);
if (compStart === -1) {
  compStart = content.indexOf('const RF_REGIONS_DATABASE =');
}

let appStart = content.indexOf(altEndMarker);
if (appStart === -1) {
  appStart = content.indexOf(endMarker);
}

if (compStart !== -1 && appStart !== -1 && compStart < appStart) {
  content = content.slice(0, compStart) + updatedMreoComponent.trim() + '\n\n    ' + content.slice(appStart);
  console.log('✅ Компонент MreoDepartmentHub обновлен до актуальной версии с системой талонов и клиентами дня!');
} else {
  console.error('❌ Не найдены маркеры компонента MreoDepartmentHub перед App');
  process.exit(1);
}

fs.writeFileSync(file, content, 'utf8');
const finalLength = content.length;
console.log('🎉 Готово! Итоговый размер index.html:', finalLength, 'байт (дельта:', finalLength - initialLength, 'байт)');
