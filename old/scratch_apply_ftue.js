const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

console.log('Original content length:', content.length);

// 1. Add generateTutorialCheburekLot and update generateInitialMarket
const oldMarketGen = `    function generateInitialMarket(count = 180) {
      const cars = [];
      for (let i = 1; i <= count; i++) {
        cars.push(generateCarLot(i));
      }
      return cars;
    }`;

const newMarketGen = `    function generateTutorialCheburekLot(forceCity = 'Москва') {
      const tmpl = (typeof CAR_TEMPLATES !== 'undefined' ? CAR_TEMPLATES.find(t => t.model === 'Cheburek 2101') : null) || {
        make: 'RUNE', model: 'Cheburek 2101', category: 'budget', drive: 'RWD',
        years: [1985], basePrice: 38000, maxPrice: 75000, speed: 142, color: '#eab308', body: 'Седан', svg: 'classic'
      };
      const specs = getCarSpecs(tmpl);
      const arch = (typeof SELLER_ARCHETYPES !== 'undefined' ? SELLER_ARCHETYPES.find(s => s.type === 'Дедушка-гаражник') : null) || {
        type: 'Дедушка-гаражник', name: 'Иван Сергеевич', maxPatience: 4, stubbornness: 40, minFloorPct: 0.80,
        allowedCategories: ['budget'], maxPrice: 250000,
        desc: '«Продаю ласточку. Стояла в сухом кирпичном гараже, зимой соли не видела. Пробег родной, отдаю с советской книжкой по ремонту и запаской.»',
        tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
      };
      const year = 1985;
      const baseAsking = 65000;
      const initialSellerFloor = 52000;
      const absoluteFloor = 52000;
      const displayedMileage = 68400;

      const paint = {
        hood: 115,
        roof: 105,
        trunk: 110,
        fender_fl: 115,
        fender_fr: 120,
        door_fl: 110,
        door_fr: 115,
        door_rl: 110,
        door_rr: 115,
        fender_rl: 110,
        fender_rr: 580
      };

      const hidden = {
        hasLegalBan: false,
        hasPledge: false,
        hasAntifraudVin: false,
        hasVinMismatch: false,
        hasEngineMismatch: false,
        hasFakeSeller: false,
        isDuplicateTitle: true,
        towerVinAltered: false,
        engineNumberAltered: false,
        ownerMatches: true,
        engineSmoke: false,
        engineFault: 'lifters',
        isSubmerged: false,
        twistedOdo: false,
        mileageWasRolled: false,
        realMileageDelta: 0,
        cylinderScoring: [false, false, false, false],
        oilStatus: 'normal'
      };

      const mechanicalDefect = {
        id: 'valve_lash',
        name: 'Цокот клапанов (требуется регулировка зазоров)',
        cost: 4500,
        desc: 'Звонкий металлический цокот вверху под клапанной крышкой'
      };

      return {
        id: 'car_tutorial_cheburek',
        pricingModel: 2,
        adNumber: 1,
        viewsCount: 340,
        make: tmpl.make,
        model: tmpl.model,
        fullName: \`\${tmpl.make} \${tmpl.model}\`,
        plateNumber: 'М 2101 МР 77',
        engineType: specs.engineType,
        transmissionType: specs.transmissionType,
        hasEcu: false,
        hasCanBus: false,
        isClassicCarb: true,
        mechanicalDefect,
        hasCheckEngine: false,
        description: '«Продаю ласточку. Стояла в сухом кирпичном гараже, зимой соли не видела. Пробег родной, отдаю с советской книжкой по ремонту и запаской.»',
        year,
        tier: 'budget',
        drive: tmpl.drive,
        speed: tmpl.speed,
        mileage: displayedMileage,
        realMileage: displayedMileage,
        askingPrice: baseAsking,
        agreedPrice: baseAsking,
        marketValue: 72000,
        govPrice: 38000,
        city: forceCity || 'Москва',
        color: '#eab308',
        body: 'Седан',
        svg: 'classic',
        seller: { ...arch, name: 'Иван Сергеевич (Дед)', maxPatience: 4, stubbornness: 40 },
        sellerFlexibility: 0.80,
        negotiationLuck: 0.8,
        patience: 4,
        isBlocked: false,
        usedDefectArgs: [],
        minFloorPrice: initialSellerFloor,
        currentFloor: initialSellerFloor,
        absoluteFloor: absoluteFloor,
        paint,
        hidden,
        obdErrors: [],
        obdModules: [],
        rsaHistory: null,
        probedParts: {},
        knownDefects: [],
        legalCheckedTier: 0,
        legalCheckedTiers: [],
        engineChecked: false,
        endoscopeChecked: false,
        obdChecked: false,
        inspectedAtHood: false,
        appointment: null,
        hasProCertificate: false,
        isCodedExtra: false,
        isOriginalServiced: false,
        customSellingPrice: 69000,
        chatMessages: [
          { sender: 'seller', text: \`Здравствуйте! Продаю \${tmpl.make} \${tmpl.model}. Цена \${baseAsking.toLocaleString()} ₽. Звоните, смотрите!\` }
        ],
        mods: {
          audio: null,
          radio: null,
          wheels: null,
          hasCoolPlate: false,
          coolPlateObj: null,
          plateNumber: 'М 2101 МР 77',
          hasSub: false,
          hasWheels: false,
          checkTaped: false
        }
      };
    }

    function generateInitialMarket(count = 180, forceCity = 'Москва') {
      const cars = [];
      try {
        const isFtueDone = localStorage.getItem('ftue_state_v2') && JSON.parse(localStorage.getItem('ftue_state_v2')).step === 'COMPLETED';
        const isLegacyDone = localStorage.getItem('reseller_tutorial_completed') === 'true';
        if (!isFtueDone && !isLegacyDone) {
          cars.push(generateTutorialCheburekLot(forceCity));
        }
      } catch (e) { }
      const startIdx = cars.length > 0 ? 2 : 1;
      for (let i = startIdx; i <= count; i++) {
        cars.push(generateCarLot(i));
      }
      return cars;
    }`;

if (!content.includes(oldMarketGen)) {
  console.error('Could not find oldMarketGen');
  process.exit(1);
}
content = content.replace(oldMarketGen, newMarketGen);
console.log('Replaced generateInitialMarket');

// 2. Replace TutorialModal with FTUE_CONFIG and FTUEOverlay
const tutStart = content.indexOf('function TutorialModal({ onComplete, onSkip, sfx }) {');
const tutEnd = content.indexOf('    // ── Изолированный статус-бар: секундный тик не перерисовывает App ──', tutStart);

if (tutStart === -1 || tutEnd === -1) {
  console.error('Could not find TutorialModal boundaries');
  process.exit(1);
}

const newFtueOverlay = `    const FTUE_CONFIG = {
      FTUE_01_INTRO: {
        step: 'FTUE_01_INTRO',
        text: "Здорово, студент! Рынок б/у тачек — не салон с шампанским. Либо ты варишь маржу, либо тебя обувают на первом же перекрёстке. Слушай меня — останешься с деньгами.",
        btnText: "Я в деле, Михалыч!",
        highlight: null
      },
      FTUE_02_ENERGY: {
        step: 'FTUE_02_ENERGY',
        text: "Видишь молнию (⚡)? Это твои силы на день. Осмотр, проверка доков, споры у капота и бокс жрут силы. Ноль на шкале — с ног свалишься. Запомнил? Погнали на рынок!",
        btnText: "На авторынок ➔",
        highlight: '[data-ftue-target="energy"]'
      },
      FTUE_03_MARKET_SELECT: {
        step: 'FTUE_03_MARKET_SELECT',
        text: "Вон дед выкатил 'Чебурек' за 65 штук. Поет: 'не бит, не крашен, дед за хлебом ездил'. Не верь на слово, жми 'Осмотр'! Спасет карман.",
        btnText: null,
        highlight: '[data-ftue-target="inspect-cheburek"], .market-btn-inspect'
      },
      FTUE_04_PAINT_GAUGE: {
        step: 'FTUE_04_PAINT_GAUGE',
        text: "Доставай толщиномер! Тыкай в заднее правое крыло. Лови бегунок строго в зеленой зоне!",
        btnText: null,
        highlight: '[data-ftue-target="part-fender_rr"]'
      },
      FTUE_05_DOCS_CHECK: {
        step: 'FTUE_05_DOCS_CHECK',
        text: "Никогда не бери тачку без сверки номеров и ПТС! Планка вварена или номер сгнил — деньги на ветер. Жми проверку документов!",
        btnText: null,
        highlight: '[data-ftue-target="docs-check"]'
      },
      FTUE_06_STETHOSCOPE: {
        step: 'FTUE_06_STETHOSCOPE',
        text: "Дед клянется, что мотор шепчет? Бери стетоскоп, прикладывай к клапанной крышке и слушай стуки!",
        btnText: null,
        highlight: '[data-ftue-target="stethoscope-gbc"]'
      },
      FTUE_07_BARGAIN_PATIENCE: {
        step: 'FTUE_07_BARGAIN_PATIENCE',
        text: "Гляди на звёзды терпения продавца (⭐⭐⭐⭐). Начнешь хамить без повода — дед выгонит. Жми по очереди: шпатлю и цокот клапанов!",
        btnText: null,
        highlight: '[data-ftue-target="bargain-defects"]'
      },
      FTUE_08_BARGAIN_DEAL: {
        step: 'FTUE_08_BARGAIN_DEAL',
        text: "Красава! Сбили тринадцать штук чистыми фактами до 52 000 ₽. Жми 'Оформить сделку'!",
        btnText: null,
        highlight: '[data-ftue-target="buy-deal"]'
      },
      FTUE_09_GARAGE_WASH: {
        step: 'FTUE_09_GARAGE_WASH',
        text: "Тачка в боксе, но грязная как черт. Покупатель на такую не клюнет. Жми 'Детейлинг-полировку' — наведем блеск!",
        btnText: null,
        highlight: '[data-ftue-target="garage-detailing"]'
      },
      FTUE_10_SELL_PROFIT: {
        step: 'FTUE_10_SELL_PROFIT',
        text: "Совсем другое дело! Ставь 69 000 ₽ и жми 'Выставить на продажу' — снимем первый куш!",
        btnText: null,
        highlight: '[data-ftue-target="garage-list"]'
      }
    };

    function FTUEOverlay({ ftueStep, onSkip, onAction }) {
      const conf = FTUE_CONFIG[ftueStep];

      React.useEffect(() => {
        document.querySelectorAll('.ftue-pulse-target').forEach(el => el.classList.remove('ftue-pulse-target'));

        if (conf?.highlight) {
          const el = document.querySelector(conf.highlight);
          if (el) {
            el.classList.add('ftue-pulse-target');
            try {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch (e) { }
          }
        }

        return () => {
          document.querySelectorAll('.ftue-pulse-target').forEach(el => el.classList.remove('ftue-pulse-target'));
        };
      }, [ftueStep, conf?.highlight]);

      if (!conf || ftueStep === 'COMPLETED') return null;

      return (
        <React.Fragment>
          <style>{\`
            #ftue-overlay {
              position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
              background: rgba(10, 15, 25, 0.45); z-index: 9990;
              pointer-events: none; transition: opacity 0.3s;
            }
            #ftue-dialog-card {
              position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
              width: 92%; max-width: 480px; background: #1a2233; border: 2px solid #f39c12;
              border-radius: 14px; padding: 14px 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.85);
              z-index: 9999; color: #fff; font-family: inherit;
            }
            .ftue-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
            .ftue-avatar { font-weight: 800; color: #f1c40f; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
            .ftue-skip { background: transparent; border: none; color: #8892b0; font-size: 11px; cursor: pointer; text-decoration: underline; }
            .ftue-skip:hover { color: #cbd5e1; }
            .ftue-text { font-size: 13px; line-height: 1.45; color: #ecf0f1; margin-bottom: 12px; }
            .ftue-btn {
              width: 100%; padding: 10px; background: #27ae60; border: none; border-radius: 10px;
              color: #fff; font-weight: 800; font-size: 13px; cursor: pointer; text-transform: uppercase;
              box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4); transition: transform 0.1s, background 0.2s;
            }
            .ftue-btn:hover { background: #2ecc71; }
            .ftue-btn:active { transform: scale(0.98); }
            .ftue-pulse-target {
              position: relative !important; z-index: 9995 !important;
              outline: 3px solid #f1c40f !important; outline-offset: 4px !important;
              animation: ftuePulse 1.2s infinite alternate !important;
            }
            @keyframes ftuePulse {
              from { box-shadow: 0 0 4px #f1c40f; }
              to { box-shadow: 0 0 20px #f39c12; }
            }
          \`}</style>
          <div id="ftue-overlay" />
          <div id="ftue-dialog-card" className="pointer-events-auto">
            <div className="ftue-header">
              <span className="ftue-avatar">🧔 Михалыч (Наставник)</span>
              <button type="button" className="ftue-skip" onClick={onSkip}>
                Пропустить
              </button>
            </div>
            <div className="ftue-text">{conf.text}</div>
            {conf.btnText && (
              <button
                type="button"
                className="ftue-btn"
                onClick={() => {
                  if (onAction) onAction(ftueStep);
                }}
              >
                {conf.btnText}
              </button>
            )}
          </div>
        </React.Fragment>
      );
    }

`;

content = content.slice(0, tutStart) + newFtueOverlay + content.slice(tutEnd);
console.log('Replaced TutorialModal with FTUEOverlay');

// 3. Update EnergyWidget to have data-ftue-target="energy"
const oldEnergyRoot = `<div className={\`flex items-center gap-2 select-none shrink-0 \${className}\`}>`;
const newEnergyRoot = `<div data-ftue-target="energy" className={\`flex items-center gap-2 select-none shrink-0 \${className}\`}>`;
if (content.includes(oldEnergyRoot)) {
  content = content.replace(oldEnergyRoot, newEnergyRoot);
  console.log('Added data-ftue-target to EnergyWidget');
}

// 4. Update App tutorialActive initialization to ftueStep
const oldTutActiveState = `      const [tutorialActive, setTutorialActive] = useState(() => {
        try {
          if (localStorage.getItem('reseller_tutorial_completed') === 'true') return false;
          const saved = localStorage.getItem(SAVE_KEY);
          if (saved) {
            const p = JSON.parse(saved);
            if (p?.player?.hasCompletedIntro) return false;
          }
          return true;
        } catch (e) {
          return true;
        }
      });`;

const newTutActiveState = `      const [ftueStep, setFtueStep] = useState(() => {
        try {
          const savedFtue = localStorage.getItem('ftue_state_v2');
          if (savedFtue) {
            const parsed = JSON.parse(savedFtue);
            if (parsed?.step) return parsed.step;
          }
          if (localStorage.getItem('reseller_tutorial_completed') === 'true') {
            return 'COMPLETED';
          }
          const saved = localStorage.getItem(SAVE_KEY);
          if (saved) {
            const p = JSON.parse(saved);
            if (p?.player?.tutorialRewardClaimed) return 'COMPLETED';
          }
          return 'FTUE_01_INTRO';
        } catch (e) {
          return 'FTUE_01_INTRO';
        }
      });
      const tutorialActive = ftueStep !== 'COMPLETED';

      const handleSetFtueStep = (nextStep) => {
        setFtueStep(nextStep);
        try {
          localStorage.setItem('ftue_state_v2', JSON.stringify({ step: nextStep }));
        } catch (e) { }
      };

      const handleCompleteFtue = (skipped = false) => {
        handleSetFtueStep('COMPLETED');
        try {
          localStorage.setItem('reseller_tutorial_completed', 'true');
        } catch (e) { }
        if (!skipped) {
          setPlayer(p => {
            const alreadyClaimed = Boolean(p.tutorialRewardClaimed);
            return {
              ...p,
              cash: p.cash + 15200,
              xp: (p.xp || 0) + 100,
              skillPoints: (p.skillPoints || 0) + (alreadyClaimed ? 0 : 1),
              freeDbChecks: (p.freeDbChecks || 0) + 1,
              tutorialRewardClaimed: true
            };
          });
          if (typeof sfx?.playCash === 'function') sfx.playCash();
          showPush('🏆 Обучение завершено!', "Михалыч: 'Гараж теперь твой, развивай бизнес!' (+15 200 ₽ кэша, +100 XP, +1 SP)");
        }
      };

      const handleSkipFtue = () => {
        if (confirm("Михалыч предупреждает: Пропустишь школу — сольешь банк на первом же утопленнике. Точно скипнуть?")) {
          handleCompleteFtue(true);
        }
      };

      const handleFtueAction = (currentStep) => {
        if (currentStep === 'FTUE_01_INTRO') {
          handleSetFtueStep('FTUE_02_ENERGY');
        } else if (currentStep === 'FTUE_02_ENERGY') {
          navigateToApp('market');
          handleSetFtueStep('FTUE_03_MARKET_SELECT');
        }
      };`;

if (!content.includes(oldTutActiveState)) {
  console.error('Could not find oldTutActiveState');
  process.exit(1);
}
content = content.replace(oldTutActiveState, newTutActiveState);
console.log('Replaced tutorialActive state');

// 5. Update JSX in App: replace TutorialModal with FTUEOverlay
const oldTutModalJsx = `          {/* ОБУЧЕНИЕ: ТУТОРИАЛ МИХАЛЫЧА */}
          {tutorialActive && (
            <TutorialModal
              sfx={sfx}
              onComplete={(rewards) => {
                setTutorialActive(false);
                setPlayer(p => {
                  const alreadyAwarded = Boolean(p.tutorialRewardClaimed);
                  return {
                    ...p,
                    freeDbChecks: (p.freeDbChecks || 0) + (rewards?.freeDbCoupon || 0),
                    skillPoints: (p.skillPoints || 0) + (alreadyAwarded ? 0 : 1),
                    tutorialRewardClaimed: true
                  };
                });
                showPush('🎁 Обучение Михалыча', 'Обучение завершено! +1 очко навыков и купон на проверку баз!');
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
              onSkip={() => {
                setTutorialActive(false);
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
            />
          )}

          {/* 3. МОДАЛЬНОЕ ОКНО РЕГИСТРАЦИИ (УДОСТОВЕРЕНИЕ АВТОПОДБОРЩИКА) */}
          {!tutorialActive && !player.hasCompletedIntro && (`;

const newTutModalJsx = `          {/* ОБУЧЕНИЕ: «ШКОЛА ПЕРЕКУПА МИХАЛЫЧА» (FTUE v2) */}
          {player.hasCompletedIntro && ftueStep !== 'COMPLETED' && (
            <FTUEOverlay
              ftueStep={ftueStep}
              onSkip={handleSkipFtue}
              onAction={handleFtueAction}
            />
          )}

          {/* 3. МОДАЛЬНОЕ ОКНО РЕГИСТРАЦИИ (УДОСТОВЕРЕНИЕ АВТОПОДБОРЩИКА) */}
          {!player.hasCompletedIntro && (`;

if (!content.includes(oldTutModalJsx)) {
  console.error('Could not find oldTutModalJsx');
  process.exit(1);
}
content = content.replace(oldTutModalJsx, newTutModalJsx);
console.log('Replaced TutorialModal JSX');

// 6. Hook handleInspectCar for Step 3 -> 4
const oldInspectCar = `      const handleInspectCar = (car) => {
        if (!car) return;`;
const newInspectCar = `      const handleInspectCar = (car) => {
        if (!car) return;
        if (ftueStep === 'FTUE_03_MARKET_SELECT') {
          handleSetFtueStep('FTUE_04_PAINT_GAUGE');
        }`;
content = content.replace(oldInspectCar, newInspectCar);
console.log('Hooked handleInspectCar');

// 7. Hook market car card inspect button for data-ftue-target
const oldMarketInspectBtn = `<button
                                    onClick={(e) => { e.stopPropagation(); handleInspectCar(car); }}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold active:scale-95 transition market-btn-inspect"
                                  >`;
const newMarketInspectBtn = `<button
                                    data-ftue-target={idx === 0 ? "inspect-cheburek" : undefined}
                                    onClick={(e) => { e.stopPropagation(); handleInspectCar(car); }}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold active:scale-95 transition market-btn-inspect"
                                  >`;
content = content.replace(oldMarketInspectBtn, newMarketInspectBtn);
console.log('Hooked market inspect button');

// 8. Hook fender_rr in blueprint
const oldZoneMap = `{T.zones.map(z => (
                                  <path key={z.id} d={z.d} onClick={() => openPaintProbe(z.id)} {...getZoneStyle(z.id)} className="cursor-pointer transition-all hover:opacity-90" />
                                ))}`;
const newZoneMap = `{T.zones.map(z => (
                                  <path key={z.id} data-ftue-target={z.id === 'fender_rr' ? "part-fender_rr" : undefined} d={z.d} onClick={() => openPaintProbe(z.id)} {...getZoneStyle(z.id)} className="cursor-pointer transition-all hover:opacity-90" />
                                ))}`;
content = content.replace(oldZoneMap, newZoneMap);
console.log('Hooked blueprint fender_rr');

// 9. Gauge modal hasGauge check: during FTUE, gauge is available
const oldHasGaugeDecl = `const gaugeTier = player?.equipment?.gaugeTier || 0;
          const hasGauge = gaugeTier >= 1;`;
const newHasGaugeDecl = `const gaugeTier = player?.equipment?.gaugeTier || 0;
          const hasGauge = gaugeTier >= 1 || ftueStep !== 'COMPLETED';`;
content = content.replace(oldHasGaugeDecl, newHasGaugeDecl);
console.log('Hooked gaugeTier/hasGauge');

// In gauge modal render:
const oldHasGaugeModal = `const hasGauge = (player.equipment?.gaugeTier || 0) >= 1;`;
const newHasGaugeModal = `const hasGauge = (player.equipment?.gaugeTier || 0) >= 1 || ftueStep !== 'COMPLETED';`;
content = content.replace(oldHasGaugeModal, newHasGaugeModal);
console.log('Hooked modal hasGauge');

// 10. Hook paint probe success for Step 4 -> 5
const oldPaintHitSuccess = `          // 4. Запись замера в карточку автомобиля
          const updatedProbed = {
            ...(activeCar.probedParts || {}),
            [zoneKey]: displayVal
          };`;
const newPaintHitSuccess = `          // 4. Запись замера в карточку автомобиля
          const updatedProbed = {
            ...(activeCar.probedParts || {}),
            [zoneKey]: displayVal
          };
          if (ftueStep === 'FTUE_04_PAINT_GAUGE' && zoneKey === 'fender_rr') {
            handleSetFtueStep('FTUE_05_DOCS_CHECK');
          }`;
content = content.replace(oldPaintHitSuccess, newPaintHitSuccess);
console.log('Hooked paint hit success');

// 11. Hook checkDBCar for Step 5 -> 6 and data-ftue-target
const oldCheckDb1Btn = `<button
                                onClick={() => checkDBCar(1)}`;
const newCheckDb1Btn = `<button
                                data-ftue-target="docs-check"
                                onClick={() => {
                                  checkDBCar(1);
                                  if (ftueStep === 'FTUE_05_DOCS_CHECK') {
                                    handleSetFtueStep('FTUE_06_STETHOSCOPE');
                                  }
                                }}`;
content = content.replace(oldCheckDb1Btn, newCheckDb1Btn);
console.log('Hooked checkDBCar(1) button');

// 12. Hook stethoscope gbc node for Step 6 -> 7 and data-ftue-target
const oldGbcNode = `<g onClick={() => inspectEngineNode('gbc')} className="cursor-pointer">`;
const newGbcNode = `<g data-ftue-target="stethoscope-gbc" onClick={() => {
                                inspectEngineNode('gbc');
                                if (ftueStep === 'FTUE_06_STETHOSCOPE') {
                                  handleSetFtueStep('FTUE_07_BARGAIN_PATIENCE');
                                }
                              }} className="cursor-pointer">`;
content = content.replace(oldGbcNode, newGbcNode);
console.log('Hooked gbc node');

// Enable stethoscope during FTUE
const oldCanUseSteth = `const canUseEngineStethoscope = !isElectricInspectionCar && canInspectPhysicalCar && player.level >= 2 && (player.equipment?.gaugeTier || 0) >= 1;`;
const newCanUseSteth = `const canUseEngineStethoscope = !isElectricInspectionCar && canInspectPhysicalCar && (ftueStep !== 'COMPLETED' || (player.level >= 2 && (player.equipment?.gaugeTier || 0) >= 1));`;
content = content.replace(oldCanUseSteth, newCanUseSteth);
console.log('Hooked canUseEngineStethoscope');

// In inspectEngineNode unlocking check:
const oldStethUnlockCheck = `if (!activeCar || !canUseEngineStethoscope) {`;
// canUseEngineStethoscope already handles this!

// 13. Hook chat defect chips panel for Step 7 -> 8
const oldDefectPanel = `return (
                      <div className="px-3 pt-2 pb-1.5 bg-slate-900/90 border-t border-slate-800 flex gap-1.5 overflow-x-auto custom-scrollbar shrink-0">`;
const newDefectPanel = `return (
                      <div data-ftue-target="bargain-defects" className="px-3 pt-2 pb-1.5 bg-slate-900/90 border-t border-slate-800 flex gap-1.5 overflow-x-auto custom-scrollbar shrink-0">`;
content = content.replace(oldDefectPanel, newDefectPanel);
console.log('Hooked defect chips panel');

// In sendChatMessage:
const oldSendChatMessage = `const sendChatMessage = (text, defectArgKey = null) => {
        if (!text || !activeCar || activeCar.isBlocked) return false;`;
const newSendChatMessage = `const sendChatMessage = (text, defectArgKey = null) => {
        if (!text || !activeCar || activeCar.isBlocked) return false;
        if (ftueStep === 'FTUE_07_BARGAIN_PATIENCE') {
          handleSetFtueStep('FTUE_08_BARGAIN_DEAL');
        }`;
content = content.replace(oldSendChatMessage, newSendChatMessage);
console.log('Hooked sendChatMessage');

// 14. Hook ChatInputBar buy deal button
const oldChatInputBuy = `className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl text-xs active:scale-95 transition shadow-md shadow-emerald-950/40 flex items-center justify-center gap-1.5 shrink-0"`;
const newChatInputBuy = `data-ftue-target="buy-deal"
      className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl text-xs active:scale-95 transition shadow-md shadow-emerald-950/40 flex items-center justify-center gap-1.5 shrink-0"`;
content = content.replace(oldChatInputBuy, newChatInputBuy);
console.log('Hooked ChatInputBar buy button');

// In buyCarFinal:
const oldBuyCarFinal = `const buyCarFinal = (skipConfirm = false) => {`;
const newBuyCarFinal = `const buyCarFinal = (skipConfirm = false) => {
        if (ftueStep === 'FTUE_08_BARGAIN_DEAL') {
          handleSetFtueStep('FTUE_09_GARAGE_WASH');
        }`;
content = content.replace(oldBuyCarFinal, newBuyCarFinal);
console.log('Hooked buyCarFinal');

// 15. Hook garage detailing button and handleDetailing for Step 9 -> 10
const oldDetailingBtn = `onClick={() => {
                              const check = canPerformCarAction(targetCar, playerRef.current || player, 'detailing', travelStateRef.current || travelState);
                              if (!check.allowed) { showPush('Недоступно', check.reason); return; }
                              handleDetailing(targetCar.id);
                            }}`;
const newDetailingBtn = `data-ftue-target="garage-detailing"
                            onClick={() => {
                              const check = canPerformCarAction(targetCar, playerRef.current || player, 'detailing', travelStateRef.current || travelState);
                              if (!check.allowed) { showPush('Недоступно', check.reason); return; }
                              handleDetailing(targetCar.id);
                              if (ftueStep === 'FTUE_09_GARAGE_WASH') {
                                handleSetFtueStep('FTUE_10_SELL_PROFIT');
                              }
                            }}`;
content = content.replace(oldDetailingBtn, newDetailingBtn);
console.log('Hooked detailing button');

// 16. Hook garage listing button and toggleListing for Step 10 -> Completed
const oldListingBtn = `onClick={() => toggleListing(targetCar.id)}
                            className={\`px-3.5 py-1.5 rounded-xl text-xs font-black active:scale-95 transition shadow-md flex items-center gap-1.5 \${targetCar.isListed ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40 animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'}\`}`;
const newListingBtn = `data-ftue-target="garage-list"
                            onClick={() => {
                              toggleListing(targetCar.id);
                              if (ftueStep === 'FTUE_10_SELL_PROFIT') {
                                handleCompleteFtue(false);
                              }
                            }}
                            className={\`px-3.5 py-1.5 rounded-xl text-xs font-black active:scale-95 transition shadow-md flex items-center gap-1.5 \${targetCar.isListed ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40 animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'}\`}`;
content = content.replace(oldListingBtn, newListingBtn);
console.log('Hooked listing button');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Successfully wrote updated index.html! New length:', content.length);
