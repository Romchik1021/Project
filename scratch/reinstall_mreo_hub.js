const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// Полный компонент MreoDepartmentHub со всеми исправлениями
const fullMreoComponentCode = `
    // ==========================================================================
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
      if (tier === 1) return { tier: 1, label: 'Столичный тариф (Tier 1)', digitsCost: 5000, lettersCost: 8000, allCost: 10000, mult: 1.0 };
      if (tier === 2) return { tier: 2, label: 'Федеральный центр (Tier 2)', digitsCost: 4000, lettersCost: 6500, allCost: 8000, mult: 0.85 };
      return { tier: 3, label: 'Региональный тариф (Tier 3)', digitsCost: 3000, lettersCost: 5000, allCost: 6000, mult: 0.70 };
    }

    function evaluateGostPlate(l1, digits, l2, l3, region) {
      const series = l1 + l2 + l3;
      const num = parseInt(digits, 10) || 100;
      const d1 = digits[0], d2 = digits[1], d3 = digits[2];
      const { mult } = getRegionTariff(region);

      const scaleMarkup = (base) => mult === 1.0 ? base : Math.round((base * mult) / 100) * 100;

      const buildResult = (tier, badge, title, baseMarkup, pctBonus) => {
        const markup = scaleMarkup(baseMarkup);
        return {
          tier,
          badge,
          title,
          markup,
          pctBonus,
          sellPrice: Math.round(markup * 0.75),
          safeSellPrice: Math.round(markup * 0.85)
        };
      };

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

      if (d1 === d2 && d2 === d3 && digits !== '000') {
        const isSevens = digits === '777';
        return buildResult('rare', '⭐ РЕДКИЙ НОМЕР', isSevens ? 'Три топора (777)' : \`Три одинаковые (\${digits})\`, isSevens ? 120000 : 80000, isSevens ? 0.40 : 0.30);
      }
      if (num >= 1 && num <= 9) {
        return buildResult('rare', '⭐ РЕДКИЙ НОМЕР', \`Первый десяток (\${digits})\`, 45000, 0.22);
      }
      if (['ВОР', 'ХАМ', 'ККК', 'ХХХ', 'ААА', 'ООО', 'ССС', 'МММ'].includes(series)) {
        return buildResult('rare', '⭐ СПЕЦСЕРИЯ', \`Блатная серия (\${series})\`, 65000, 0.25);
      }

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

      const steps = [1000, 1400, 1800];
      const baseMk = steps[(num + l1.charCodeAt(0) + l2.charCodeAt(0)) % steps.length];
      return buildResult('common', '⚪ РЯДОВОЙ ЗНАК', 'Рядовой госномер', baseMk, 0.02);
    }

    const MreoDepartmentHub = ({ player, setPlayer, garage, setGarage, settings, sfx, showPush, addBankRecord, setIncomeTab }) => {
      const [mreoSubTab, setMreoSubTab] = React.useState('terminal');
      const [terminalMode, setTerminalMode] = React.useState('spinner');
      const [selectedRegion, setSelectedRegion] = React.useState('777');
      const [showRegionModal, setShowRegionModal] = React.useState(false);
      const [regionQuery, setRegionQuery] = React.useState('');
      const [regionQuickFilter, setRegionQuickFilter] = React.useState('all');
      const [manualRegionInput, setManualRegionInput] = React.useState('777');
      const [assigningPlateItem, setAssigningPlateItem] = React.useState(null);
      const [pityCounter, setPityCounter] = React.useState(0);

      const [currentPlate, setCurrentPlate] = React.useState(() => ({
        l1: 'Н', digits: '192', l2: 'В', l3: 'А', region: '777', sold: false, saved: false
      }));

      const safeList = Array.isArray(player?.plateSafe) ? player.plateSafe : [];
      const isMreoLocked = (player?.level || 1) < 7;
      const currentDay = player?.day || 1;

      const activeTariff = React.useMemo(() => getRegionTariff(selectedRegion), [selectedRegion]);

      const evalData = React.useMemo(
        () => evaluateGostPlate(currentPlate.l1, currentPlate.digits, currentPlate.l2, currentPlate.l3, currentPlate.region),
        [currentPlate]
      );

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

      const randomDigits = (forceGood = false) => {
        const r = Math.random();
        if (forceGood) {
          if (r < 0.25) return \`00\${Math.floor(1 + Math.random() * 9)}\`;
          if (r < 0.55) return \`\${Math.floor(1 + Math.random() * 9)}00\`;
          const d1 = Math.floor(1 + Math.random() * 9);
          const d2 = Math.floor(Math.random() * 10);
          return \`\${d1}\${d2}\${d1}\`;
        }
        if (r < 0.022) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}\${d}\${d}\`;
        }
        if (r < 0.052) return \`00\${Math.floor(1 + Math.random() * 9)}\`;
        if (r < 0.092) return \`\${Math.floor(1 + Math.random() * 9)}00\`;
        if (r < 0.187) {
          const d1 = Math.floor(1 + Math.random() * 9);
          let d2 = Math.floor(Math.random() * 10);
          if (d2 === d1) d2 = (d1 + 1) % 10;
          return \`\${d1}\${d2}\${d1}\`;
        }
        let n = Math.floor(10 + Math.random() * 989);
        let s = String(n).padStart(3, '0');
        if (s[0] === s[2] || (s[1] === '0' && s[2] === '0')) {
          n = ((n + 13) % 890) + 101;
          s = String(n).padStart(3, '0');
        }
        return s;
      };

      const isHoldingRareDigits = !currentPlate.sold && !currentPlate.saved && (
        (currentPlate.digits[0] === currentPlate.digits[1] && currentPlate.digits[1] === currentPlate.digits[2]) ||
        parseInt(currentPlate.digits, 10) <= 9
      );
      const isHoldingRareLetters = !currentPlate.sold && !currentPlate.saved && (
        ['ЕКХ', 'АМР', 'ВОР', 'ХАМ', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС', 'МММ'].includes(currentPlate.l1 + currentPlate.l2 + currentPlate.l3)
      );

      const effectiveDigitsCost = isHoldingRareLetters ? Math.round(activeTariff.digitsCost * 1.5) : activeTariff.digitsCost;
      const effectiveLettersCost = isHoldingRareDigits ? Math.round(activeTariff.lettersCost * 1.5) : activeTariff.lettersCost;

      const handleSpin = (mode) => {
        const cost = mode === 'digits'
          ? effectiveDigitsCost
          : mode === 'letters'
          ? effectiveLettersCost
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

        const triggerGuarantee = pityCounter >= 14;

        setCurrentPlate(prev => {
          const isLockedOut = prev.sold || prev.saved || prev.region !== selectedRegion;
          const effectiveMode = isLockedOut ? 'all' : mode;

          let nextL1 = prev.l1, nextL2 = prev.l2, nextL3 = prev.l3, nextDigits = prev.digits;

          if (effectiveMode === 'digits' || effectiveMode === 'all') {
            nextDigits = randomDigits(triggerGuarantee);
          }
          if (effectiveMode === 'letters' || effectiveMode === 'all') {
            const specialRoll = Math.random();
            if (specialRoll < 0.018 || (triggerGuarantee && effectiveMode === 'letters')) {
              const specials = ['ЕКХ', 'АМР', 'ВОР', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС'];
              const pick = specials[Math.floor(Math.random() * specials.length)];
              nextL1 = pick[0]; nextL2 = pick[1]; nextL3 = pick[2];
            } else {
              nextL1 = randomLetter(); nextL2 = randomLetter(); nextL3 = randomLetter();
              if (isHoldingRareDigits && nextL1 === nextL2 && nextL2 === nextL3 && Math.random() < 0.65) {
                nextL3 = GOST_ALLOWED_LETTERS[(GOST_ALLOWED_LETTERS.indexOf(nextL3) + 1) % GOST_ALLOWED_LETTERS.length];
              }
            }
          }

          const nextEval = evaluateGostPlate(nextL1, nextDigits, nextL2, nextL3, selectedRegion);
          if (nextEval.tier === 'common') {
            setPityCounter(c => c + 1);
          } else {
            setPityCounter(0);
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

      const handleSelectRegion = (regCode) => {
        const clean = String(regCode).trim();
        if (!clean) return;
        setSelectedRegion(clean);
        setManualRegionInput(clean);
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
          sellPrice: evalData.safeSellPrice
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
        const reward = evalData.sellPrice;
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
        <div className="space-y-2.5 flex-1 flex flex-col justify-between">
          {/* ПЕРЕКЛЮЧАТЕЛЬ 2 ВКЛАДОК ВНУТРИ МРЭО */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/90 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => { if (sfx?.playTap) sfx.playTap(); setMreoSubTab('terminal'); }}
              className={\`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 \${
                mreoSubTab === 'terminal'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white bg-transparent'
              }\`}
            >
              <i className="fa-solid fa-id-card"></i>
              <span>Прокрутка номеров</span>
              <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono \${mreoSubTab === 'terminal' ? 'bg-slate-950/80 text-amber-300' : 'bg-slate-800 text-slate-400'}\`}>
                {safeList.length}/6
              </span>
            </button>

            <button
              type="button"
              onClick={() => { if (sfx?.playTap) sfx.playTap(); setMreoSubTab('services'); }}
              className={\`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 \${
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

          {/* ВКЛАДКА 1: ПРОКРУТКА НОМЕРОВ */}
          {mreoSubTab === 'terminal' && (
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-xl space-y-2 flex-1 flex flex-col justify-between">
              {/* Шапка терминала */}
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 text-[9px] font-black uppercase">
                    МРЭО ГИБДД
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[9px] font-mono font-black">
                    ГОСТ Р 50577
                  </span>
                </div>

                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('spinner'); }}
                    className={\`py-1 px-2.5 rounded-lg text-xs font-black transition flex items-center gap-1 \${
                      terminalMode === 'spinner' ? 'bg-sky-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                    }\`}
                  >
                    <i className="fa-solid fa-car-side text-[10px]"></i>
                    <span>Ловец</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (sfx?.playTap) sfx.playTap(); setTerminalMode('safe'); }}
                    className={\`py-1 px-2.5 rounded-lg text-xs font-black transition flex items-center gap-1 \${
                      terminalMode === 'safe' ? 'bg-sky-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                    }\`}
                  >
                    <i className="fa-solid fa-vault text-[10px]"></i>
                    <span>Сейф ({safeList.length}/6)</span>
                  </button>
                </div>
              </div>

              {terminalMode === 'spinner' ? (
                <>
                  {/* Выбор региона */}
                  <div className="p-2 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase">Регион РФ</span>
                      <button
                        type="button"
                        onClick={() => { if (sfx?.playTap) sfx.playTap(); setShowRegionModal(true); }}
                        className="px-2 py-0.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-[10px] font-bold flex items-center gap-1"
                      >
                        <i className="fa-solid fa-globe text-[9px]"></i>
                        <span>Все 89 регионов (0 ₽)</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {['777', '178', '154', '196', '116', '123', '125', '50', '77'].map(reg => (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => { if (sfx?.playTap) sfx.playTap(); handleSelectRegion(reg); }}
                          className={\`px-2 py-1 rounded-lg font-mono text-[11px] font-black transition border \${
                            selectedRegion === reg
                              ? 'bg-sky-500 text-slate-950 border-sky-300 shadow'
                              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                          }\`}
                        >
                          {reg}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Плашка ГОСТ (Вектор SVG) */}
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                    <div className="w-full max-w-[340px] mx-auto py-0.5">
                      <svg viewBox="0 0 520 112" className="w-full h-auto select-none drop-shadow-md" xmlns="http://www.w3.org/2000/svg">
                        <rect x="1.5" y="1.5" width="517" height="109" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                        <rect x="4.5" y="4.5" width="511" height="103" rx="8" fill="#FFFFFF" stroke="#000000" strokeWidth="4.5" />
                        <line x1="390" y1="4.5" x2="390" y2="107.5" stroke="#000000" strokeWidth="4.5" />

                        <text x="55" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="60" fill="#000000" textAnchor="middle">
                          {currentPlate.l1}
                        </text>
                        <text x="126" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="82" fill="#000000" textAnchor="middle">
                          {currentPlate.digits[0] || '0'}
                        </text>
                        <text x="185" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="82" fill="#000000" textAnchor="middle">
                          {currentPlate.digits[1] || '0'}
                        </text>
                        <text x="244" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="82" fill="#000000" textAnchor="middle">
                          {currentPlate.digits[2] || '0'}
                        </text>
                        <text x="312" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="60" fill="#000000" textAnchor="middle">
                          {currentPlate.l2}
                        </text>
                        <text x="360" y="86" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize="60" fill="#000000" textAnchor="middle">
                          {currentPlate.l3}
                        </text>

                        <text x="454" y="66" fontFamily="'Arial Black', -apple-system, sans-serif" fontWeight="900" fontSize={String(currentPlate.region).length > 2 ? '54' : '64'} letterSpacing="-1" fill="#000000" textAnchor="middle">
                          {currentPlate.region}
                        </text>
                        <text x="422" y="96" fontFamily="Arial, -apple-system, sans-serif" fontWeight="900" fontSize="18" letterSpacing="0.5" fill="#000000" textAnchor="middle">
                          RUS
                        </text>
                        <g transform="translate(448, 80)">
                          <rect x="0" y="0" width="28" height="18" rx="1" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
                          <rect x="0.5" y="6" width="27" height="6" fill="#0039A6" />
                          <rect x="0.5" y="12" width="27" height="5.5" fill="#D52B1E" />
                        </g>
                      </svg>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-0.5">
                      <span className={\`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border \${
                        evalData.tier === 'legendary' ? 'bg-purple-950/90 border-purple-500/60 text-purple-300' :
                        evalData.tier === 'rare' ? 'bg-amber-950/90 border-amber-500/60 text-amber-300' :
                        evalData.tier === 'cool' ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300' :
                        'bg-slate-800 border-slate-700 text-slate-300'
                      }\`}>
                        {evalData.badge}
                      </span>
                      <span className="text-xs font-bold text-white">{evalData.title}</span>
                      <span className="text-xs font-mono font-bold text-emerald-400">+{evalData.markup.toLocaleString()} ₽</span>
                    </div>
                  </div>

                  {/* Кнопки круток */}
                  <div className="space-y-1.5 shrink-0">
                    <div className="text-[10px] font-black uppercase text-slate-400 flex items-center justify-between">
                      <span>Крутки базы</span>
                      <span className="text-amber-400 font-mono">Гарант: {Math.max(1, 15 - pityCounter)} кр.</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleSpin('digits')}
                        className="py-2 px-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-500/30 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black text-sky-300">Цифры</div>
                        <div className="text-[10px] font-mono text-slate-300">{effectiveDigitsCost.toLocaleString()} ₽{isHoldingRareLetters ? ' 🔒' : ''}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpin('letters')}
                        className="py-2 px-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-500/30 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black text-amber-300">Буквы</div>
                        <div className="text-[10px] font-mono text-slate-300">{effectiveLettersCost.toLocaleString()} ₽{isHoldingRareDigits ? ' 🔒' : ''}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpin('all')}
                        className="py-2 px-1.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 text-slate-950 font-black shadow-md shadow-amber-500/20 active:scale-95 transition text-center"
                      >
                        <div className="text-xs font-black">Всё сразу</div>
                        <div className="text-[10px] font-mono font-black">{activeTariff.allCost.toLocaleString()} ₽</div>
                      </button>
                    </div>
                  </div>

                  {/* В Сейф / Сдать */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={currentPlate.sold || currentPlate.saved}
                      onClick={handleSaveToSafe}
                      className={\`py-2.5 px-2 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 border \${
                        currentPlate.sold || currentPlate.saved
                          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                          : 'bg-slate-800 hover:bg-slate-700 border-sky-500/40 text-sky-300 active:scale-95'
                      }\`}
                    >
                      <i className="fa-solid fa-vault"></i>
                      <span>{currentPlate.saved ? 'В сейфе ✓' : currentPlate.sold ? 'Продан' : \`В сейф (\${safeList.length}/6)\`}</span>
                    </button>

                    <button
                      type="button"
                      disabled={currentPlate.sold || currentPlate.saved}
                      onClick={handleSellCurrentPlate}
                      className={\`py-2.5 px-2 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 \${
                        currentPlate.sold || currentPlate.saved
                          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 active:scale-95'
                      }\`}
                    >
                      <span>{currentPlate.sold ? '✓ Продан' : currentPlate.saved ? 'В сейфе' : \`Сдать (+\${evalData.sellPrice.toLocaleString()} ₽)\`}</span>
                    </button>
                  </div>
                </>
              ) : (
                /* СЕЙФ НОМЕРОВ */
                <div className="space-y-2 overflow-y-auto max-h-[360px] pr-1 custom-scrollbar">
                  {safeList.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">Сейф пуст. Сохраняйте редкие знаки в терминале!</div>
                  ) : (
                    safeList.map(item => (
                      <div key={item.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                        <div className="bg-white text-slate-950 px-2 py-0.5 rounded border border-slate-900 font-mono font-black text-xs">
                          {item.fullText}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAssigningPlateItem(item)}
                            className="px-2.5 py-1 rounded-lg bg-sky-500 text-slate-950 font-black text-xs"
                          >
                            На авто
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSellSafePlate(item)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono font-black text-xs border border-emerald-500/40"
                          >
                            ₽ {(item.sellPrice || 1000).toLocaleString()}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ВКЛАДКА 2: УСЛУГИ И ЗАПРЕТЫ */}
          {mreoSubTab === 'services' && (
            <div className="space-y-3 overflow-y-auto max-h-[440px] pr-1 custom-scrollbar">
              {/* Легализация авто гаража */}
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-slate-300 uppercase">
                  <span>Очистка авто гаража (ФССП)</span>
                  <span className="text-[10px] text-slate-500 font-mono">{garageCarsClearedToday}/1 в день</span>
                </div>
                {bannedCars.length === 0 ? (
                  <div className="p-2.5 rounded-xl bg-slate-950 text-xs text-slate-400">Все авто в гараже юридически чисты.</div>
                ) : (
                  bannedCars.map(car => (
                    <div key={car.id} className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-500/40 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{car.fullName}</span>
                      <button
                        type="button"
                        disabled={garageCarsClearedToday >= 1}
                        onClick={() => handleLegalizeGarageCar(car)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-xs shrink-0"
                      >
                        Снять запрет (50 000 ₽ + 15 ⚡)
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Клиенты дня */}
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-xs font-black text-slate-300 uppercase flex items-center justify-between">
                  <span>Входящие клиенты (Окно №1)</span>
                  <span className="text-amber-400 font-mono">{ticketsLeft}/2 талона</span>
                </div>
                <div className="space-y-2">
                  {dailyOrders.map(order => {
                    const isDone = completedOrders.includes(order.id);
                    const netProfit = order.reward - order.fee;
                    const notEnoughEnergy = (player?.energy || 0) < order.energy;
                    return (
                      <div key={order.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">{order.client} • {order.category}</div>
                          <div className="text-[10px] text-slate-400">Требуется: {order.energy} ⚡ • Прибыль: +{netProfit.toLocaleString()} ₽</div>
                        </div>
                        <button
                          type="button"
                          disabled={isDone || ticketsLeft <= 0}
                          onClick={() => handleExecuteClientOrder(order)}
                          className={\`px-3 py-1.5 rounded-lg font-black text-xs shrink-0 \${
                            isDone ? 'bg-slate-800 text-emerald-400' :
                            ticketsLeft <= 0 ? 'bg-slate-800 text-slate-500' :
                            notEnoughEnergy ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40' :
                            'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          }\`}
                        >
                          {isDone ? 'Выполнено' : notEnoughEnergy ? \`Мало ⚡ (\${order.energy})\` : 'Оформить'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Модалка выбора региона РФ */}
          {showRegionModal && (
            <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl max-h-[85vh] flex flex-col">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-xs font-black text-white uppercase">Выбор региона РФ (0 ₽)</span>
                  <button type="button" onClick={() => setShowRegionModal(false)} className="text-slate-400 hover:text-white text-sm font-bold">✕</button>
                </div>
                <input
                  type="text"
                  value={regionQuery}
                  onChange={e => setRegionQuery(e.target.value)}
                  placeholder="Поиск региона (Москва, 777, 154)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {RF_REGIONS_DATABASE.filter(r =>
                    r.name.toLowerCase().includes(regionQuery.toLowerCase()) ||
                    r.allCodes.some(c => c.includes(regionQuery.trim()))
                  ).map(reg => (
                    <div key={reg.code} className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200">{reg.name}</span>
                      <div className="flex flex-wrap gap-1">
                        {reg.allCodes.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => { handleSelectRegion(c); setShowRegionModal(false); }}
                            className={\`px-2 py-0.5 rounded font-mono text-[11px] font-black \${selectedRegion === c ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'}\`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Модалка перевеса на авто */}
          {assigningPlateItem && (
            <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-xs font-black text-white uppercase">Установка знака {assigningPlateItem.fullText}</span>
                  <button type="button" onClick={() => setAssigningPlateItem(null)} className="text-slate-400 hover:text-white text-sm font-bold">✕</button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                  {(garage || []).map(car => (
                    <div key={car.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{car.fullName}</span>
                      <button
                        type="button"
                        onClick={() => handleMountPlateToCar(car, assigningPlateItem)}
                        className="px-3 py-1 rounded-lg bg-sky-500 text-slate-950 font-black text-xs"
                      >
                        Повесить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    };
`;

// Вставляем компонент MreoDepartmentHub перед функцией/константой App
const appPos = content.search(/(function\s+App\(|const\s+App\s*=\s*)/);

if (appPos !== -1) {
  content = content.slice(0, appPos) + fullMreoComponentCode + '\n\n    ' + content.slice(appPos);
  fs.writeFileSync(file, content, 'utf8');
  console.log('🎉 Компонент MreoDepartmentHub успешно восстановлен перед App!');
} else {
  console.error('❌ Не найдена точка монтирования App');
  process.exit(1);
}
