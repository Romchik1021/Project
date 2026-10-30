const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');
const initialLength = content.length;
console.log('Размер исходного файла:', initialLength, 'байт');

// ============================================================================
// ПОЛНЫЙ МОДУЛЬ МРЭО ГИБДД (БЕЗ БАГОВ, С ТАРИФАМИ РЕГИОНОВ И БИРЖЕЙ СЕЙФА 85%)
// ============================================================================
const flawlessMreoComponent = `    // ==========================================================================
    // МОДУЛЬ МРЭО ГИБДД (ГОСТ Р 50577): ТЕРМИНАЛ ГРЗ + УСЛУГИ И ЗАПРЕТЫ
    // ==========================================================================
    const RF_REGIONS_DATABASE = [
      { code: '777', name: 'г. Москва', tier: 1, tag: 'moscow', allCodes: ['77', '97', '99', '177', '197', '199', '777', '797', '799', '977'] },
      { code: '178', name: 'г. Санкт-Петербург', tier: 2, tag: 'spb', allCodes: ['78', '98', '178', '198'] },
      { code: '750', name: 'Московская область', tier: 2, tag: 'moscow', allCodes: ['50', '90', '150', '190', '750', '790'] },
      { code: '154', name: 'Новосибирская область', tier: 2, tag: 'nsk', allCodes: ['54', '154', '754'] },
      { code: '123', name: 'Краснодарский край (Кубань)', tier: 2, tag: 'kuban', allCodes: ['23', '93', '123', '193'] },
      { code: '196', name: 'Свердловская область (ЕКБ)', tier: 2, tag: 'top', allCodes: ['66', '96', '196'] },
      { code: '116', name: 'Республика Татарстан', tier: 2, tag: 'top', allCodes: ['16', '116', '716'] },
      { code: '152', name: 'Нижегородская область', tier: 3, tag: 'top', allCodes: ['52', '152', '252'] },
      { code: '763', name: 'Самарская область', tier: 3, tag: 'top', allCodes: ['63', '163', '763'] },
      { code: '125', name: 'Приморский край (Владивосток)', tier: 3, tag: 'top', allCodes: ['25', '125'] },
      { code: '774', name: 'Челябинская область', tier: 3, tag: 'top', allCodes: ['74', '174', '774'] },
      { code: '761', name: 'Ростовская область', tier: 3, tag: 'kuban', allCodes: ['61', '161', '761'] },
      { code: '702', name: 'Республика Башкортостан', tier: 3, tag: 'top', allCodes: ['02', '102', '702'] },
      { code: '124', name: 'Красноярский край', tier: 3, tag: 'nsk', allCodes: ['24', '124'] },
      { code: '159', name: 'Пермский край', tier: 3, tag: 'top', allCodes: ['59', '159'] },
      { code: '134', name: 'Волгоградская область', tier: 3, tag: 'all', allCodes: ['34', '134'] },
      { code: '136', name: 'Воронежская область', tier: 3, tag: 'all', allCodes: ['36', '136'] },
      { code: '164', name: 'Саратовская область', tier: 3, tag: 'all', allCodes: ['64', '164'] },
      { code: '138', name: 'Иркутская область (Байкал)', tier: 3, tag: 'nsk', allCodes: ['38', '138'] },
      { code: '27',  name: 'Хабаровский край', tier: 3, tag: 'all', allCodes: ['27'] },
      { code: '55',  name: 'Омская область', tier: 3, tag: 'nsk', allCodes: ['55', '155'] },
      { code: '72',  name: 'Тюменская область', tier: 3, tag: 'all', allCodes: ['72', '172'] },
      { code: '126', name: 'Ставропольский край', tier: 3, tag: 'kuban', allCodes: ['26', '126'] },
      { code: '186', name: 'ХМАО — Югра', tier: 2, tag: 'all', allCodes: ['86', '186'] },
      { code: '89',  name: 'ЯНАО', tier: 2, tag: 'all', allCodes: ['89'] },
      { code: '142', name: 'Кемеровская область (Кузбасс)', tier: 3, tag: 'nsk', allCodes: ['42', '142'] },
      { code: '122', name: 'Алтайский край', tier: 3, tag: 'nsk', allCodes: ['22', '122'] },
      { code: '39',  name: 'Калининградская область', tier: 3, tag: 'all', allCodes: ['39', '91'] },
      { code: '82',  name: 'Республика Крым', tier: 3, tag: 'kuban', allCodes: ['82'] },
      { code: '92',  name: 'г. Севастополь', tier: 3, tag: 'kuban', allCodes: ['92'] },
      { code: '05',  name: 'Республика Дагестан', tier: 2, tag: 'all', allCodes: ['05'] },
      { code: '95',  name: 'Чеченская Республика', tier: 2, tag: 'all', allCodes: ['95'] }
    ];

    const GOST_ALLOWED_LETTERS = ['А', 'В', 'Е', 'К', 'М', 'Н', 'О', 'Р', 'С', 'Т', 'У', 'Х'];

    function getRegionTariff(regionCode) {
      const code = String(regionCode || '777').trim();
      const found = RF_REGIONS_DATABASE.find(r => r.allCodes.includes(code));
      const tier = found ? found.tier : 3;
      if (tier === 1) {
        return { tier: 1, label: 'Столичный тариф (Tier 1)', digitsCost: 5000, lettersCost: 8000, allCost: 10000, mult: 1.0 };
      }
      if (tier === 2) {
        return { tier: 2, label: 'Федеральный центр (Tier 2)', digitsCost: 4000, lettersCost: 6500, allCost: 8000, mult: 0.85 };
      }
      return { tier: 3, label: 'Региональный тариф (Tier 3)', digitsCost: 3000, lettersCost: 5000, allCost: 6000, mult: 0.70 };
    }

    function evaluateGostPlate(l1, digits, l2, l3, region) {
      const series = l1 + l2 + l3;
      const num = parseInt(digits, 10) || 100;
      const d1 = digits[0], d2 = digits[1], d3 = digits[2];
      const { mult } = getRegionTariff(region);

      const scaleMarkup = (base) => {
        if (mult === 1.0) return base;
        return Math.round((base * mult) / 100) * 100;
      };

      const buildResult = (tier, badge, title, baseMarkup, pctBonus) => {
        const markup = scaleMarkup(baseMarkup);
        const instantSellPrice = Math.round(markup * 0.75); // 75% при сдаче сразу
        const safeSellPrice = Math.round(markup * 0.85);    // 85% при продаже из сейфа
        return { tier, badge, title, markup, pctBonus, sellPrice: instantSellPrice, safeSellPrice };
      };

      // 1. ЛЕГЕНДАРНЫЕ СЕРИИ
      if (series === 'ЕКХ' && ['77', '97', '99', '177', '777'].includes(region)) {
        return buildResult('legendary', '👑 ЛЕГЕНДАРНАЯ СЕРИЯ', 'Спецсерия ЕКХ (ФСО РФ)', 260000, 0.50);
      }
      if (series === 'АМР' && ['77', '97', '777'].includes(region)) {
        return buildResult('legendary', '👑 ЛЕГЕНДАРНАЯ СЕРИЯ', 'Правительственная АМР', 310000, 0.55);
      }
      if (digits === '777' && region === '777') {
        return buildResult('legendary', '👑 ДЖЕКПОТ ГРЗ', 'Шесть топоров (777 / 777)', 380000, 0.60);
      }
      if (l1 === l2 && l2 === l3 && d1 === d2 && d2 === d3) {
        return buildResult('legendary', '👑 ЭКСКЛЮЗИВ ГОСТ', \`Золотой дубль (\${series} \${digits})\`, 240000, 0.50);
      }
      if (series === 'КРА' && region === '95') {
        return buildResult('legendary', '👑 СПЕЦСЕРИЯ ЧР', 'Элитная серия КРА 95', 250000, 0.50);
      }

      // 2. РЕДКИЕ СЕРИИ И ЦИФРЫ
      if (d1 === d2 && d2 === d3 && digits !== '000') {
        const isSevens = digits === '777';
        return buildResult('rare', '⭐ РЕДКИЙ НОМЕР', isSevens ? 'Три топора (777)' : \`Три одинаковые (\${digits})\`, isSevens ? 120000 : 80000, isSevens ? 0.40 : 0.30);
      }
      if (num >= 1 && num <= 9) {
        return buildResult('rare', '⭐ РЕДКИЙ НОМЕР', \`Первый десяток (\${digits})\`, 45000, 0.22);
      }
      if (['ВОР', 'ХАМ', 'ККК', 'ХХХ', 'ААА', 'ООО', 'ССС', 'МММ', 'ЕКХ', 'АМР'].includes(series)) {
        return buildResult('rare', '⭐ СПЕЦСЕРИЯ', \`Блатная серия (\${series})\`, 65000, 0.25);
      }

      // 3. КРАСИВЫЕ НОМЕРА
      if (l1 === l2 && l2 === l3) {
        return buildResult('cool', '✨ КРАСИВЫЙ НОМЕР', \`Три одинаковые буквы (\${series})\`, 35000, 0.15);
      }
      if (d2 === '0' && d3 === '0') {
        return buildResult('cool', '✨ КРАСИВЫЙ НОМЕР', \`Ровная сотня (\${digits})\`, 25000, 0.12);
      }
      if (digits === String(region).padStart(3, '0') || digits === String(region)) {
        return buildResult('cool', '✨ КРАСИВЫЙ НОМЕР', \`Код региона в номере (\${digits})\`, 22000, 0.10);
      }
      if (d1 === d3 && d1 !== d2) {
        return buildResult('cool', '✨ КРАСИВЫЙ НОМЕР', \`Зеркальный номер (\${digits})\`, 15000, 0.08);
      }

      // 4. РЯДОВОЙ ЗНАК (1000 / 1400 / 1800 как на видео)
      const steps = [1000, 1400, 1800];
      const baseMk = steps[(num + l1.charCodeAt(0) + l2.charCodeAt(0)) % steps.length];
      return buildResult('common', '⚪ РЯДОВОЙ ЗНАК', 'Рядовой госномер', baseMk, 0.02);
    }

    const MreoDepartmentHub = ({ player, setPlayer, garage, setGarage, settings, sfx, showPush, addBankRecord }) => {
      const [mreoSubTab, setMreoSubTab] = React.useState('terminal'); // 'terminal' | 'services'
      const [isTerminalModalOpen, setIsTerminalModalOpen] = React.useState(false);
      const [terminalMode, setTerminalMode] = React.useState('spinner'); // 'spinner' | 'safe'
      const [selectedRegion, setSelectedRegion] = React.useState('777');
      const [showRegionModal, setShowRegionModal] = React.useState(false);
      const [regionQuery, setRegionQuery] = React.useState('');
      const [regionQuickFilter, setRegionQuickFilter] = React.useState('all'); // 'all'|'moscow'|'spb'|'nsk'|'kuban'
      const [manualRegionInput, setManualRegionInput] = React.useState('777');
      const [assigningPlateItem, setAssigningPlateItem] = React.useState(null);

      // Защита от эксплойта: храним регион внутри самого выпавшего знака
      const [currentPlate, setCurrentPlate] = React.useState(() => ({
        l1: 'Н', digits: '192', l2: 'В', l3: 'А', region: '777', sold: false, saved: false
      }));

      const safeList = Array.isArray(player?.plateSafe) ? player.plateSafe : [];
      const isMreoLocked = (player?.level || 1) < 7;
      const currentDay = player?.day || 1;

      // Тарифы для выбранного региона
      const activeTariff = React.useMemo(() => getRegionTariff(selectedRegion), [selectedRegion]);

      // Оценка считается строго по региону, на котором БЫЛ ВЫБИТ знак (защита от подмены региона)
      const evalData = React.useMemo(
        () => evaluateGostPlate(currentPlate.l1, currentPlate.digits, currentPlate.l2, currentPlate.l3, currentPlate.region),
        [currentPlate]
      );

      // СУТОЧНЫЕ ТАЛОНЫ И ЗАКАЗЫ ДНЯ (ДЛЯ ВКЛАДКИ 2)
      const mreoDaily = (player?.mreoDaily && player.mreoDaily.day === currentDay)
        ? player.mreoDaily
        : { day: currentDay, ticketsUsed: 0, completedOrders: [], garageCarsCleared: 0 };

      const MAX_TICKETS = 2;
      const ticketsLeft = Math.max(0, MAX_TICKETS - (mreoDaily.ticketsUsed || 0));
      const completedOrders = mreoDaily.completedOrders || [];
      const garageCarsClearedToday = mreoDaily.garageCarsCleared || 0;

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
            reward: 48000
          },
          {
            id: \`ord_\${currentDay}_2\`,
            client: 'Стритрейсер Денис',
            car: 'Toyota Mark II (1JZ-GTE)',
            category: 'Свап мотора / НАМИ',
            story: 'Засунул турбо-мотор и прямой выхлоп. На официальной линии ТО разворачивают. Платит за печать инспектора в ПТС.',
            energy: 18,
            fee: 10000,
            reward: 95000
          },
          {
            id: \`ord_\${currentDay}_3\`,
            client: 'ИП Воронов В.С.',
            car: 'Ford Transit (2017)',
            category: 'Снятие ареста ФССП',
            story: 'Висит запрет приставов из-за штрафов бывшего водителя. Срочно нужен отзыв ограничения через начальника отдела.',
            energy: 22,
            fee: 18000,
            reward: 155000
          },
          {
            id: \`ord_\${currentDay}_4\`,
            client: 'Перекуп Артур',
            car: 'Hyundai Solaris (2018)',
            category: 'Срочное СТС',
            story: 'Купил Солярис под перепродажу. Покупатель ждёт с наличными, нужно выдать СТС без очереди за 15 минут.',
            energy: 14,
            fee: 5000,
            reward: 52000
          },
          {
            id: \`ord_\${currentDay}_5\`,
            client: 'Джипер Михалыч',
            car: 'УАЗ Патриот 4x4',
            category: 'Внесение ГБО / Обвеса',
            story: 'Поставил ГБО 4-го поколения, силовой бампер и лебёдку. Нужен полный комплект экспертизы НАМИ в ПТС.',
            energy: 16,
            fee: 8000,
            reward: 82000
          },
          {
            id: \`ord_\${currentDay}_6\`,
            client: 'Адвокат Макаров',
            car: 'Mercedes-Benz E-Class',
            category: 'Снятие ареста ФССП',
            story: 'Судебный арест по разделу имущества. Есть решение суда, нужно оперативно провести снятие по базе ГИБДД.',
            energy: 24,
            fee: 25000,
            reward: 180000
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

      const randomLetter = () => GOST_ALLOWED_LETTERS[Math.floor(Math.random() * GOST_ALLOWED_LETTERS.length)];
      const randomDigits = () => {
        const r = Math.random();
        if (r < 0.05) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}\${d}\${d}\`;
        }
        if (r < 0.12) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`00\${d}\`;
        }
        if (r < 0.24) {
          const d1 = Math.floor(1 + Math.random() * 9);
          const d2 = Math.floor(Math.random() * 10);
          return \`\${d1}\${d2}\${d1}\`;
        }
        if (r < 0.30) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}00\`;
        }
        const n = Math.floor(10 + Math.random() * 989);
        return String(n).padStart(3, '0');
      };

      // ПРОКРУТКА С ЗАЩИТОЙ ОТ БАГОВ (БЛОКИРОВКА ЗАЛИПАНИЯ ПРОДАННЫХ СПЕЦСЕРИЙ)
      const handleSpin = (mode) => {
        const cost = mode === 'digits'
          ? activeTariff.digitsCost
          : mode === 'letters'
          ? activeTariff.lettersCost
          : activeTariff.allCost;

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
          addBankRecord('expense', \`Терминал ГРЗ [\${selectedRegion}]: крутка (\${mode === 'digits' ? 'Цифры' : mode === 'letters' ? 'Буквы' : 'Всё сразу'})\`, cost, 'db_check');
        }

        setCurrentPlate(prev => {
          // ЗАЩИТА ОТ ЭКСПЛОЙТА: если предыдущий номер уже ПРОДАН или В СЕЙФЕ, либо сменился регион —
          // нельзя удерживать старую половину номера (например, ЕКХ), выдается новый знак!
          const isLockedOut = prev.sold || prev.saved || prev.region !== selectedRegion;
          const effectiveMode = isLockedOut ? 'all' : mode;

          let nextL1 = prev.l1, nextL2 = prev.l2, nextL3 = prev.l3, nextDigits = prev.digits;

          if (effectiveMode === 'digits' || effectiveMode === 'all') {
            nextDigits = randomDigits();
          }
          if (effectiveMode === 'letters' || effectiveMode === 'all') {
            const specialRoll = Math.random();
            if (specialRoll < 0.045) {
              const specials = ['ЕКХ', 'АМР', 'ВОР', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС'];
              const pick = specials[Math.floor(Math.random() * specials.length)];
              nextL1 = pick[0]; nextL2 = pick[1]; nextL3 = pick[2];
            } else {
              nextL1 = randomLetter(); nextL2 = randomLetter(); nextL3 = randomLetter();
            }
          }
          return {
            l1: nextL1,
            digits: nextDigits,
            l2: nextL2,
            l3: nextL3,
            region: selectedRegion,
            sold: false,
            saved: false
          };
        });
      };

      // Смена региона: если текущий знак еще не продан и рядовой, переключаем сразу на новый регион
      const handleSelectRegion = (regCode) => {
        const clean = String(regCode).trim();
        if (!clean) return;
        setSelectedRegion(clean);
        setManualRegionInput(clean);
        // Чтобы игрок не подменял регион на уже выбитом редком номере бесплатно:
        setCurrentPlate(prev => {
          const prevEval = evaluateGostPlate(prev.l1, prev.digits, prev.l2, prev.l3, prev.region);
          if (prevEval.tier === 'common' && !prev.sold && !prev.saved) {
            return { ...prev, region: clean };
          }
          return prev;
        });
      };

      const handleSaveToSafe = () => {
        if (currentPlate.sold || currentPlate.saved) return;
        if (safeList.length >= 6) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Сейф переполнен (6/6)', 'Освободите место: продайте номер из сейфа или повесьте на авто!');
          return;
        }
        const newEntry = {
          id: 'plate_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          l1: currentPlate.l1,
          digits: currentPlate.digits,
          l2: currentPlate.l2,
          l3: currentPlate.l3,
          region: currentPlate.region,
          fullText: \`\${currentPlate.l1}\${currentPlate.digits}\${currentPlate.l2}\${currentPlate.l3} \${currentPlate.region}\`,
          title: evalData.title,
          badge: evalData.badge,
          tier: evalData.tier,
          markup: evalData.markup,
          pctBonus: evalData.pctBonus,
          sellPrice: evalData.safeSellPrice // В сейфе выкуп 85% (как на видео: 12 750 ₽ вместо 11 250 ₽)!
        };
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, plateSafe: [...(p.plateSafe || []), newEntry] }));
        }
        setCurrentPlate(prev => ({ ...prev, saved: true }));
        if (sfx?.playTap) sfx.playTap();
        if (typeof showPush === 'function') {
          showPush('📥 В сейфе (' + (safeList.length + 1) + '/6)', \`Номер \${newEntry.fullText} сохранён! Цена на бирже сейфа: \${newEntry.sellPrice.toLocaleString()} ₽ (85%).\`);
        }
      };

      const handleSellCurrentPlate = () => {
        if (currentPlate.sold || currentPlate.saved) return;
        const reward = evalData.sellPrice; // 75% при мгновенной сдаче
        const fullLabel = \`\${currentPlate.l1}\${currentPlate.digits}\${currentPlate.l2}\${currentPlate.l3} \${currentPlate.region}\`;
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, cash: (p.cash || 0) + reward }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`МРЭО: Сдача госномера \${fullLabel}\`, reward, 'deal');
        }
        setCurrentPlate(prev => ({ ...prev, sold: true }));
        if (sfx?.playCash) sfx.playCash();
        else if (sfx?.playTap) sfx.playTap();
        if (typeof showPush === 'function') showPush('✓ Госномер сдан!', \`Выручка +\${reward.toLocaleString()} ₽ зачислена в П-Банк.\`);
      };

      const handleSellSafePlate = (plateItem) => {
        const payout = plateItem.sellPrice || Math.round((plateItem.markup || 15000) * 0.85);
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({
            ...p,
            cash: (p.cash || 0) + payout,
            plateSafe: (p.plateSafe || []).filter(item => item.id !== plateItem.id)
          }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('income', \`Биржа МРЭО: Продажа из сейфа \${plateItem.fullText}\`, payout, 'deal');
        }
        if (sfx?.playCash) sfx.playCash();
        if (typeof showPush === 'function') showPush('✓ Продано на бирже!', \`Получено +\${payout.toLocaleString()} ₽ (тариф сейфа 85%).\`);
      };

      // ПЕРЕВЕС НА АВТО В ГАРАЖЕ (ГИБРИДНЫЙ БОНУС: ФИКС ИЛИ ДО +60% К ЦЕНЕ АВТО)
      const handleMountPlateToCar = (car, plateItem) => {
        if (!car || !plateItem) return;
        const baseCarVal = car.marketValue || car.currentValue || car.boughtPrice || 200000;
        const pctCalculated = Math.round(baseCarVal * (plateItem.pctBonus || 0.08));
        const effectiveBonus = Math.max(plateItem.markup || 15000, Math.min(pctCalculated, (plateItem.markup || 15000) * 3));

        if (typeof setGarage === 'function') {
          setGarage(prev => (prev || []).map(c => {
            if (c.id !== car.id) return c;
            const oldBonus = c.plateBonus || 0;
            const cleanBase = Math.max(50000, (c.marketValue || c.currentValue || 200000) - oldBonus);
            const newTotal = cleanBase + effectiveBonus;
            return {
              ...c,
              plateNumber: plateItem.fullText,
              customPlate: plateItem.fullText,
              plateTitle: plateItem.title,
              plateBonus: effectiveBonus,
              marketValue: newTotal,
              currentValue: newTotal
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
          showPush('🚗 Перевес выполнен!', \`Знак \${plateItem.fullText} установлен на \${car.fullName || 'авто'}! Рыночная цена выросла на +\${effectiveBonus.toLocaleString()} ₽.\`);
        }
      };

      const handleExecuteClientOrder = (order) => {
        if (ticketsLeft <= 0) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Лимит талонов', 'На сегодня талоны в Окно №1 закончились (2/2)! Приходите завтра.');
          return;
        }
        if (completedOrders.includes(order.id)) return;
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
        if (typeof showPush === 'function') {
          showPush('✓ Заказ оформлен!', \`\${order.client} забрал СТС! Чистая прибыль: +\${netProfit.toLocaleString()} ₽\`);
        }
      };

      const handleLegalizeGarageCar = (car) => {
        if (garageCarsClearedToday >= 1) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Лимит базы ГИБДД', 'В день можно снять арест максимум с 1 авто!');
          return;
        }
        const fee = 50000;
        const energyCost = 15;
        if ((player?.energy || 0) < energyCost) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Не хватает энергии', 'Для снятия ареста требуется 15 ⚡ энергии!');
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
              mreoDaily: { ...prevDaily, garageCarsCleared: (prevDaily.garageCarsCleared || 0) + 1 }
            };
          });
        }
        if (typeof setGarage === 'function') {
          setGarage(prev => (prev || []).map(c => {
            if (c.id !== car.id) return c;
            const cleanHidden = { ...(c.hidden || {}), hasLegalBan: false, hasPledge: false, isDuplicateTitle: false };
            const boostedVal = Math.round((c.marketValue || c.currentValue || 200000) * 1.35);
            return { ...c, hidden: cleanHidden, isLegalBanned: false, marketValue: boostedVal, currentValue: boostedVal };
          }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('expense', \`МРЭО: Снятие запретов с \${car.fullName || 'авто'}\`, fee, 'tax');
        }
        if (sfx?.playCash) sfx.playCash();
        if (typeof showPush === 'function') {
          showPush('✓ Автомобиль легализован!', 'Все запреты сняты! Рыночная цена выросла на +35%!');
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
              Доступ к ведомственному терминалу ГРЗ, ловцу спецсерий и снятию запретов ФССП открывается с <strong className="text-amber-400">7-го уровня</strong>.
            </p>
          </div>
        );
      }

      return (
        <div className="space-y-3">
          {/* ПЕРЕКЛЮЧАТЕЛЬ 2 ВКЛАДОК ВНУТРИ МРЭО */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/90 border border-slate-800">
            <button
              type="button"
              onClick={() => { if (sfx?.playTap) sfx.playTap(); setMreoSubTab('terminal'); }}
              className={\`py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 \${
                mreoSubTab === 'terminal'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white bg-transparent'
              }\`}
            >
              <i className="fa-solid fa-id-card"></i>
              <span>Ловец номеров</span>
              <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono \${mreoSubTab === 'terminal' ? 'bg-slate-950/80 text-amber-300' : 'bg-slate-800 text-slate-400'}\`}>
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
              <i className="fa-solid fa-scale-balanced"></i>
              <span>Услуги и Запреты</span>
              <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black \${
                ticketsLeft > 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-500'
              }\`}>
                {ticketsLeft}/2 🎫
              </span>
            </button>
          </div>

          {/* ================================================================= */}
          {/* ВКЛАДКА 1: ЛЕНДИНГ МРЭО ИЗ ВИДЕО + КНОПКА ВХОДА В ТЕРМИНАЛ ГРЗ     */}
          {/* ================================================================= */}
          {mreoSubTab === 'terminal' && (
            <div className="p-4 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl space-y-4">
              {/* Заголовок и Сейф номеров */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white uppercase leading-tight">
                    Регистрационный отдел МРЭО ГИБДД
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-black">
                      ГОСТ Р 50577
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Теневой рынок спецзнаков • Ловец красивых серий РФ
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (sfx?.playTap) sfx.playTap();
                    setTerminalMode('safe');
                    setIsTerminalModalOpen(true);
                  }}
                  className="px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 hover:border-sky-500/40 text-center shrink-0 transition"
                >
                  <div className="text-[9px] font-bold text-slate-400 uppercase">Сейф номеров</div>
                  <div className="text-sm font-mono font-black text-sky-400">{safeList.length} / 6</div>
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Связи в терминале Госавтоинспекции. Опрашивайте ведомственную базу, выбивайте зеркалки, правительственные серии («АМР», «ЕКХ», «ВОР») и три семёрки, сохраняйте в сейф или устанавливайте на автомобили в гараже для резкого роста маржи!
              </p>

              {/* Синий инфо-бокс как на 00:01 видео */}
              <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/30 flex items-start gap-2.5">
                <i className="fa-solid fa-circle-info text-sky-400 text-sm mt-0.5 shrink-0"></i>
                <p className="text-xs text-sky-100/90 leading-relaxed">
                  Крутки оплачиваются строго из <strong className="text-white">чистой прибыли в П-Банке</strong> (не расходуют энергию дня). Установка редкого знака на авто в гараже привлекает платёжеспособных покупателей и даёт наценку до <strong className="text-emerald-400">+60%</strong>.
                </p>
              </div>

              {/* 4 карточки преимуществ из видео (00:02) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 text-xs shrink-0">
                    <i className="fa-solid fa-sliders"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">Ловец спецсерий и цифр</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Крутите отдельно цифры, буквы или весь номер целиком. Тариф зависит от региона (от 3 000 ₽).
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-xs shrink-0">
                    <i className="fa-solid fa-map-location-dot"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">Все 89 регионов РФ</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Бесплатный выбор любого субъекта РФ и кодов серий (от 77/777 до Сибири и ДВ).
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xs shrink-0">
                    <i className="fa-solid fa-chart-line"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">Перевесы и рост маржи</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Устанавливайте знаки на машины в гараже. Мажоры выкупают блатные лоты с наценкой до +60%.
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 text-xs shrink-0">
                    <i className="fa-solid fa-vault"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">Сейф и биржа выкупа (85%)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Храните до 6 редких номеров в коллекции: продажа из сейфа даёт 85% стоимости вместо 75%!
                    </div>
                  </div>
                </div>
              </div>

              {/* Крупная желтая кнопка входа в терминал как на видео (00:05) */}
              <button
                type="button"
                onClick={() => {
                  if (sfx?.playTap) sfx.playTap();
                  setTerminalMode('spinner');
                  setIsTerminalModalOpen(true);
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:from-amber-300 hover:to-amber-400 active:scale-98 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition"
              >
                <i className="fa-solid fa-id-card"></i>
                <span>Войти в терминал МРЭО ГИБДД</span>
              </button>
            </div>
          )}

          {/* ================================================================= */}
          {/* ВКЛАДКА 2: УСЛУГИ, ТАЛОНЫ ОКНА №1 И СНЯТИЕ ЗАПРЕТОВ ФССП          */}
          {/* ================================================================= */}
          {mreoSubTab === 'services' && (
            <div className="space-y-4">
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

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400">Талоны на сегодня:</div>
                      <div className="text-xs font-mono font-black text-amber-400">{ticketsLeft} из {MAX_TICKETS} 🎫</div>
                    </div>
                    <span className={\`w-2.5 h-2.5 rounded-full \${ticketsLeft > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}\`}></span>
                  </div>
                </div>
              </div>

              {/* Очистка авто из гаража */}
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
                        Покупайте на авторынке проблемные машины с запретами ФССП по низкой цене и легализуйте их здесь для наценки +35%!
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
                            <span>Запрет на рег. действия (ФССП / Залог)</span>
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

              {/* Клиентские заказы дня */}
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

          {/* ================================================================= */}
          {/* МОДАЛЬНОЕ ОКНО: ТЕРМИНАЛ ГРЗ И СПЕЦСЕРИЙ (ТОЧНО КАК НА ВИДЕО)     */}
          {/* ================================================================= */}
          {isTerminalModalOpen && (
            <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-4 space-y-3.5 shadow-2xl max-h-[92vh] overflow-y-auto custom-scrollbar">
                {/* Верхняя шапка модалки с балансом и кнопкой X */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 text-[9px] font-black uppercase">
                        МРЭО ГИБДД
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[9px] font-mono font-black">
                        ГОСТ Р 50577
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-white uppercase mt-1 leading-tight">
                      Терминал ГРЗ и спецсерий
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-black flex items-center gap-1.5">
                      <i className="fa-solid fa-wallet text-[10px]"></i>
                      <span>{(player?.cash || 0).toLocaleString()} ₽</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsTerminalModalOpen(false)}
                      className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Вкладки Ловец номеров / Сейф номеров (0/6) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('spinner'); }}
                    className={\`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 \${
                      terminalMode === 'spinner'
                        ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                        : 'bg-slate-800/90 text-slate-300 hover:bg-slate-800'
                    }\`}
                  >
                    <i className="fa-solid fa-car-side text-[11px]"></i>
                    <span>Ловец номеров</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('safe'); }}
                    className={\`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 \${
                      terminalMode === 'safe'
                        ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                        : 'bg-slate-800/90 text-slate-300 hover:bg-slate-800'
                    }\`}
                  >
                    <i className="fa-solid fa-vault text-[11px]"></i>
                    <span>Сейф номеров ({safeList.length}/6)</span>
                  </button>
                </div>

                {terminalMode === 'spinner' ? (
                  <>
                    {/* Регион выдачи ГРЗ РФ */}
                    <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-black text-slate-400 uppercase">Регион выдачи ГРЗ РФ</div>
                          <div className="text-[9px] text-sky-400 font-mono">{activeTariff.label}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); setShowRegionModal(true); }}
                          className="px-2.5 py-1 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-[10px] font-bold flex items-center gap-1"
                        >
                          <i className="fa-solid fa-globe text-[9px]"></i>
                          <span>Все 89 регионов РФ (0 ₽)</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {['777', '178', '154', '196', '116', '123', '125', '50', '77'].map(reg => (
                          <button
                            key={reg}
                            type="button"
                            onClick={() => { if (sfx?.playTap) sfx.playTap(); handleSelectRegion(reg); }}
                            className={\`px-2.5 py-1 rounded-lg font-mono text-xs font-black transition border \${
                              selectedRegion === reg
                                ? 'bg-sky-500 text-slate-950 border-sky-300 shadow'
                                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                            }\`}
                          >
                            {reg}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); setShowRegionModal(true); }}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-300 border border-sky-500/30 text-[11px] font-bold flex items-center gap-1"
                        >
                          <i className="fa-solid fa-list text-[9px]"></i>
                          <span>Выбрать регион...</span>
                        </button>
                      </div>
                    </div>

                    {/* ТЕКУЩИЙ РЕГИСТРАЦИОННЫЙ ЗНАК */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2.5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Текущий регистрационный знак
                      </div>

                      {/* Плашка ГОСТ */}
                      <div className="max-w-[270px] mx-auto bg-white text-slate-950 rounded-xl border-[3px] border-slate-900 shadow-lg flex items-stretch justify-between overflow-hidden select-none">
                        <div className="flex-1 py-2 px-3 flex items-baseline justify-center gap-1.5 font-mono font-black">
                          <span className="text-xl sm:text-2xl">{currentPlate.l1}</span>
                          <span className="text-2xl sm:text-3xl tracking-widest">{currentPlate.digits}</span>
                          <span className="text-xl sm:text-2xl">{currentPlate.l2}{currentPlate.l3}</span>
                        </div>
                        <div className="border-l-[3px] border-slate-900 px-2.5 py-1 flex flex-col items-center justify-center bg-slate-50 min-w-[60px]">
                          <span className="font-mono font-black text-base sm:text-lg leading-none text-slate-950">
                            {currentPlate.region}
                          </span>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="font-sans font-black text-[8px] text-slate-800">RUS</span>
                            <span className="w-3 h-2 rounded-[1px] border border-slate-400 overflow-hidden flex flex-col">
                              <span className="h-1/3 bg-white block"></span>
                              <span className="h-1/3 bg-blue-600 block"></span>
                              <span className="h-1/3 bg-red-600 block"></span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Статус редкости */}
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                        <span className={\`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border \${
                          evalData.tier === 'legendary'
                            ? 'bg-purple-950/90 border-purple-500/60 text-purple-300'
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

                    {/* КРУТКИ ВЕДОМСТВЕННОЙ БАЗЫ */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Крутки ведомственной базы (без расхода энергии дня)
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleSpin('digits')}
                          className="py-2.5 px-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-sky-500/30 active:scale-95 transition text-center"
                        >
                          <div className="text-xs font-black text-sky-300">Цифры</div>
                          <div className="text-[11px] font-mono font-bold text-slate-300 mt-0.5">{activeTariff.digitsCost.toLocaleString()} ₽</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSpin('letters')}
                          className="py-2.5 px-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-amber-500/30 active:scale-95 transition text-center"
                        >
                          <div className="text-xs font-black text-amber-300">Буквы</div>
                          <div className="text-[11px] font-mono font-bold text-slate-300 mt-0.5">{activeTariff.lettersCost.toLocaleString()} ₽</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSpin('all')}
                          className="py-2.5 px-2 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black shadow-lg shadow-amber-500/20 active:scale-95 transition text-center"
                        >
                          <div className="text-xs font-black">Всё сразу</div>
                          <div className="text-[11px] font-mono font-black mt-0.5">{activeTariff.allCost.toLocaleString()} ₽</div>
                        </button>
                      </div>
                    </div>

                    {/* В СЕЙФ / СДАТЬ */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={currentPlate.sold || currentPlate.saved}
                        onClick={handleSaveToSafe}
                        className={\`py-3 px-2 rounded-2xl font-black text-xs transition flex items-center justify-center gap-1.5 border \${
                          currentPlate.sold || currentPlate.saved
                            ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                            : 'bg-slate-800 hover:bg-slate-700 border-sky-500/40 text-sky-300 active:scale-95'
                        }\`}
                      >
                        <i className="fa-solid fa-vault"></i>
                        <span>{currentPlate.saved ? 'В сейфе ✓' : currentPlate.sold ? 'Номер уже продан' : \`В сейф (\${safeList.length}/6)\`}</span>
                      </button>

                      <button
                        type="button"
                        disabled={currentPlate.sold || currentPlate.saved}
                        onClick={handleSellCurrentPlate}
                        className={\`py-3 px-2 rounded-2xl font-black text-xs transition flex items-center justify-center gap-1.5 \${
                          currentPlate.sold || currentPlate.saved
                            ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 active:scale-95'
                        }\`}
                      >
                        <span>{currentPlate.sold ? '✓ Номер уже продан' : currentPlate.saved ? 'В сейфе' : \`Сдать (+\${evalData.sellPrice.toLocaleString()} ₽)\`}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  /* ВКЛАДКА СЕЙФ НОМЕРОВ ВНУТРИ МОДАЛКИ (ВЫКУП 85%) */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                      <span>Сохранённые госномера ({safeList.length}/6):</span>
                      <span>Вместимость: 6 знаков</span>
                    </div>

                    {safeList.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-3">
                        <div className="w-11 h-11 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-sky-400 text-lg">
                          <i className="fa-solid fa-vault"></i>
                        </div>
                        <div className="text-sm font-black text-white">Сейф номеров пуст</div>
                        <p className="text-xs text-slate-400">
                          Выбивайте красивые серии и редкие знаки в терминале, чтобы сохранить их в коллекцию или устанавливать на авто.
                        </p>
                        <button
                          type="button"
                          onClick={() => setTerminalMode('spinner')}
                          className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-black text-xs"
                        >
                          Перейти к круткам
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {safeList.map(item => (
                          <div key={item.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="bg-white text-slate-950 px-2.5 py-1 rounded-lg border-2 border-slate-900 font-mono font-black text-xs flex items-center gap-1.5 shrink-0">
                                <span>{item.l1}{item.digits}{item.l2}{item.l3}</span>
                                <span className="border-l border-slate-900 pl-1.5 text-[10px]">{item.region} RUS</span>
                              </div>
                              <div className="text-right min-w-0 flex-1">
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
                                className="py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-black flex items-center justify-center gap-1.5"
                              >
                                <i className="fa-solid fa-car"></i>
                                <span>На авто</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSellSafePlate(item)}
                                className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-black flex items-center justify-center gap-1"
                              >
                                <span>₽ {(item.sellPrice || Math.round((item.markup || 15000) * 0.85)).toLocaleString()} ₽</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* МОДАЛЬНОЕ ОКНО: ВЫБОР ИЗ 89 РЕГИОНОВ РФ С БЫСТРЫМИ ФИЛЬТРАМИ ИЗ ВИДЕО */}
          {showRegionModal && (
            <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl max-h-[88vh] flex flex-col">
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
                  <button
                    type="button"
                    onClick={() => setShowRegionModal(false)}
                    className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center text-xs"
                  >
                    ✕
                  </button>
                </div>

                <input
                  type="text"
                  value={regionQuery}
                  onChange={e => setRegionQuery(e.target.value)}
                  placeholder="Поиск региона или кода (Москва, 777, 154, Кубань)..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />

                {/* Быстрые теги ТОП из видео (00:44) */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  <span className="text-[10px] font-black text-slate-500 shrink-0">ТОП:</span>
                  {[
                    { id: 'all', label: 'Все' },
                    { id: 'moscow', label: 'Москва (777)' },
                    { id: 'spb', label: 'СПб (178)' },
                    { id: 'nsk', label: 'НСО (154)' },
                    { id: 'kuban', label: 'Кубань' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRegionQuickFilter(tab.id)}
                      className={\`px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0 transition \${
                        regionQuickFilter === tab.id
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }\`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {RF_REGIONS_DATABASE.filter(r => {
                    const matchesFilter = regionQuickFilter === 'all' || r.tag === regionQuickFilter;
                    const matchesQuery = !regionQuery.trim() ||
                      r.name.toLowerCase().includes(regionQuery.toLowerCase()) ||
                      r.allCodes.some(c => c.includes(regionQuery.trim()));
                    return matchesFilter && matchesQuery;
                  }).map(reg => (
                    <div key={reg.code} className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200 truncate">{reg.name}</div>
                        <div className="text-[9px] text-slate-500">
                          {reg.tier === 1 ? 'Столичный (от 5 000 ₽)' : reg.tier === 2 ? 'Мегаполис (от 4 000 ₽)' : 'Регион (от 3 000 ₽)'}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1 justify-end">
                        {reg.allCodes.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              handleSelectRegion(c);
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
                          handleSelectRegion(manualRegionInput);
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
            <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3">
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
                    {(garage || []).map(car => {
                      const baseVal = car.marketValue || car.currentValue || car.boughtPrice || 200000;
                      const pctBonus = Math.round(baseVal * (assigningPlateItem.pctBonus || 0.08));
                      const finalBonus = Math.max(assigningPlateItem.markup || 15000, Math.min(pctBonus, (assigningPlateItem.markup || 15000) * 3));
                      return (
                        <div key={car.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-white">{car.fullName || \`\${car.make || ''} \${car.model || ''}\`.trim()}</div>
                            <div className="text-[10px] text-slate-400">
                              Текущий знак: <span className="font-mono text-slate-300">{car.customPlate || car.plateNumber || 'Транзит'}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleMountPlateToCar(car, assigningPlateItem)}
                            className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs shrink-0"
                          >
                            Повесить (+{finalBonus.toLocaleString()} ₽)
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      );
    };`;

const compStart = content.indexOf('// ==========================================================================\n    // МОДУЛЬ МРЭО ГИБДД');
const altStart = content.indexOf('const RF_REGIONS_DATABASE =');
const startPos = compStart !== -1 ? compStart : altStart;

const appFuncPos = content.indexOf('function App(');
const appConstPos = content.indexOf('const App =');
const endPos = appFuncPos !== -1 ? appFuncPos : appConstPos;

if (startPos !== -1 && endPos !== -1 && startPos < endPos) {
  content = content.slice(0, startPos) + flawlessMreoComponent + '\n\n    ' + content.slice(endPos);
  console.log('✅ Модуль MreoDepartmentHub успешно обновлен (включены тарифы регионов, биржа сейфа 85% и защита от эксплойтов)!');
} else {
  console.error('❌ Не найден блок MreoDepartmentHub для обновления');
  process.exit(1);
}

fs.writeFileSync(file, content, 'utf8');
console.log('🎉 Готово! Размер файла:', content.length, 'байт');
