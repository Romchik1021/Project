const fs = require('fs');
const parser = require('@babel/parser');

function applyUpdate() {
  let content = fs.readFileSync('index.html', 'utf8');

  // Strip BOM if present
  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.slice(1);
    console.log('Stripped BOM from input.');
  }

  // 1. Insert BALANCE_CONFIG after getMaxTravelDistByLevel
  const balanceConfigCode = `
    const BALANCE_CONFIG = {
      ENERGY: {
        BASE_MAX: 100,
        COFFEE_RESTORE: 30,
        COFFEE_PRICE: 800,
        COFFEE_DAILY_LIMIT: 1,
        ADS_ENABLED: false, // Флаг монетизации (пока скрыто в UI)
        AD_ENERGY_RESTORE: 35,
        AD_ENERGY_DAILY_LIMIT: 1
      },

      ACTIONS: {
        INSPECT_CAR: { id: 'inspect', baseEnergy: 16, floorEnergy: 10, label: 'Осмотр авто' },
        MAKE_DEAL: { id: 'deal', baseEnergy: 12, floorEnergy: 6, label: 'Торг и оформление' },
        FREELANCE_ORDER: { id: 'freelance', baseEnergy: 24, floorEnergy: 16, label: 'Выездной подбор' },
        REPAIR_PART: { id: 'repair', baseEnergy: 20, floorEnergy: 12, label: 'Ремонт узла' },
        DETAILING: { id: 'detailing', baseEnergy: 10, floorEnergy: 5, label: 'Мойка и полировка' },
        AUCTION_BOX: { id: 'auction', baseEnergy: 30, floorEnergy: 20, label: 'Вскрытие бокса' }
      },

      MASTERY_THRESHOLDS: {
        INSPECTIONS: [
          { count: 10, energyDiscount: 2, perk: 'SPEED_UP' },
          { count: 30, energyDiscount: 4, perk: 'HIGHLIGHT_PAINT' },
          { count: 70, energyDiscount: 5, perk: 'HIGHLIGHT_PUTTY' },
          { count: 150, energyDiscount: 6, perk: 'INSTANT_DEFECT_25' } // Floor: 10⚡
        ],
        BARGAINS: [
          { count: 10, energyDiscount: 2, discountCapBonus: 0.02 },
          { count: 25, energyDiscount: 4, discountCapBonus: 0.04 },
          { count: 50, energyDiscount: 6, discountCapBonus: 0.06 } // Floor: 6⚡
        ],
        REPAIRS: [
          { count: 15, energyDiscount: 4, partsDiscount: 0.10 },
          { count: 40, energyDiscount: 8, partsDiscount: 0.20 } // Floor: 12⚡
        ]
      },

      OVERNIGHT_EXPENSES: {
        GARAGE_RENT: {
          yard: 150,
          single_box: 450,
          double_box: 1200,
          hangar: 3000
        },
        HOLDING_FEE_PER_CAR: 50,
        LOAN_DAILY_INTEREST_RATE: 0.008 // 0.8% в день
      },

      calculateTravel: (type, distanceKm) => {
        switch (type) {
          case 'plane':
            return { energy: 15, cost: Math.round(6000 + 4.5 * distanceKm) };
          case 'train':
            return { energy: Math.min(45, 25 + Math.floor(distanceKm / 500) * 3), cost: Math.round(1500 + 2.0 * distanceKm) };
          case 'hitchhike':
          case 'car':
          default:
            return { energy: Math.min(85, 45 + Math.floor(distanceKm / 400) * 5), cost: Math.round(500 + 0.9 * distanceKm) };
        }
      },

      getActionEnergyCost: (actionKey, masteryStats = {}) => {
        const action = BALANCE_CONFIG.ACTIONS[actionKey];
        if (!action) return 10;
        let discount = 0;

        if (actionKey === 'INSPECT_CAR') {
          const count = masteryStats.inspectionsCount || 0;
          const step = [...BALANCE_CONFIG.MASTERY_THRESHOLDS.INSPECTIONS].reverse().find(t => count >= t.count);
          if (step) discount = step.energyDiscount;
        } else if (actionKey === 'MAKE_DEAL') {
          const count = masteryStats.bargainsCount || 0;
          const step = [...BALANCE_CONFIG.MASTERY_THRESHOLDS.BARGAINS].reverse().find(t => count >= t.count);
          if (step) discount = step.energyDiscount;
        } else if (actionKey === 'REPAIR_PART') {
          const count = masteryStats.repairsCount || 0;
          const step = [...BALANCE_CONFIG.MASTERY_THRESHOLDS.REPAIRS].reverse().find(t => count >= t.count);
          if (step) discount = step.energyDiscount;
        }

        return Math.max(action.floorEnergy, action.baseEnergy - discount);
      },

      calculateOvernightDeductions: (player) => {
        const tierKeys = ['yard', 'single_box', 'double_box', 'hangar'];
        const tierKey = typeof player.garageTier === 'string' ? player.garageTier : (tierKeys[player.equipment?.garageTier || 0] || 'yard');
        const rent = BALANCE_CONFIG.OVERNIGHT_EXPENSES.GARAGE_RENT[player.garageTier] || BALANCE_CONFIG.OVERNIGHT_EXPENSES.GARAGE_RENT[tierKey] || 150;
        const carsCount = Array.isArray(player.garageCars) ? player.garageCars.length : (Array.isArray(player.garage) ? player.garage.length : 0);
        const holdingFee = carsCount * BALANCE_CONFIG.OVERNIGHT_EXPENSES.HOLDING_FEE_PER_CAR;
        const loanInterest = Math.round(((player.bankLoan || player.debt) || 0) * BALANCE_CONFIG.OVERNIGHT_EXPENSES.LOAN_DAILY_INTEREST_RATE);
        const blogIncome = Math.round((player.subscribers || 0) * 3); // 3 рубля за подписчика каждое утро

        const totalExpenses = rent + holdingFee + loanInterest;
        const netFlow = blogIncome - totalExpenses;

        return { rent, holdingFee, loanInterest, blogIncome, totalExpenses, netFlow };
      }
    };
`;

  const targetRegex = /(function getMaxTravelDistByLevel\(lvl\) \{[\s\S]*?return 99999;\r?\n\s*\})/;
  if (!targetRegex.test(content)) {
    throw new Error('Regex for getMaxTravelDistByLevel not found!');
  }
  content = content.replace(targetRegex, `$1\r\n${balanceConfigCode}`);
  console.log('✓ Step 1: BALANCE_CONFIG inserted.');

  // Validate AST after Step 1
  const sm1 = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
  parser.parse(sm1[1], { sourceType: 'module', plugins: ['jsx'] });
  console.log('✓ AST valid after Step 1.');

  fs.writeFileSync('index.html', content, 'utf8');
  console.log('Step 1 written to file.');
}

applyUpdate();
