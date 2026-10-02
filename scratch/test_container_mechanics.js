const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

console.log('--- TEST 1: Verifying Task 2 (Templates in DB) ---');
const hasCullinan = content.includes("key: 'cullinan', make: 'Cullinan', model: 'Diamond V12', year: 2022, tier: 'luxury', shape: 'suv', basePrice: 48000000, minPrice: 42000000, maxPrice: 60000000");
console.log('Cullinan Diamond V12 template:', hasCullinan ? '✓ PASS' : '✗ FAIL');

const hasTaycan = content.includes("key: 'taycan', make: 'Taycan', model: 'Lightning EV', year: 2022, tier: 'luxury', shape: 'sports_sedan', basePrice: 21000000, minPrice: 18000000, maxPrice: 25000000");
console.log('Taycan Lightning EV template:', hasTaycan ? '✓ PASS' : '✗ FAIL');

const hasTitan300 = content.includes("key: 'titan_300', make: 'Land Titan', model: '300 GR', year: 2022, tier: 'premium', shape: 'suv', basePrice: 13500000, minPrice: 12000000, maxPrice: 16000000");
console.log('Land Titan 300 GR template:', hasTitan300 ? '✓ PASS' : '✗ FAIL');

console.log('\n--- TEST 2: Verifying Task 3 (Jackpot pricing directly from basePrice) ---');
const hasJackpotUncapped = content.includes("} else if (outcomeType === 'jackpot') {\n        if (template.basePrice) {\n          const conditionRatio = condition / 100;\n          const randomSpread = 0.95 + Math.random() * 0.10; // +/-5% вариативность рынка\n          let val = Math.round((template.basePrice * conditionRatio * randomSpread) / 10000) * 10000;\n          if (template.minPrice && template.maxPrice) {\n            val = Math.max(template.minPrice, Math.min(template.maxPrice, val));\n          }\n          price = val;");
console.log('Jackpot price uncapped calculation:', hasJackpotUncapped ? '✓ PASS' : '✗ FAIL');

console.log('\n--- TEST 3: Verifying Task 1 (Global 7-day cooldown on containers) ---');
const hasCooldownField = content.includes("containerCooldownUntilDay: 0");
console.log('Player state contains containerCooldownUntilDay:', hasCooldownField ? '✓ PASS' : '✗ FAIL');

const hasCooldownSetOnLimit = content.includes("nextOpenedCount >= 2") && content.includes("containerCooldownUntilDay: (p.day || 1) + 7");
console.log('Cooldown set on 2/2 limit reached:', hasCooldownSetOnLimit ? '✓ PASS' : '✗ FAIL');

const hasCooldownOnComplete = content.includes("phase: 'completed'") && content.includes("containerCooldownUntilDay: (p.day || 1) + 7");
console.log('Cooldown set on round completed:', hasCooldownOnComplete ? '✓ PASS' : '✗ FAIL');

const hasTerminalCooldownGuard = content.includes("isCooldownActive = player.day < (player.containerCooldownUntilDay || 0)") && content.includes("showPush('🚢 Ожидание рейса', `Ожидание рейса (${cooldownDaysLeft} дн.). Таможня закрыта во всех портах.`)");
console.log('openContainerAuctionTerminal blocks all ports on cooldown:', hasTerminalCooldownGuard ? '✓ PASS' : '✗ FAIL');

const hasNextDayCooldownGuard = content.includes("isGlobalCooldownActive = nextD < (player.containerCooldownUntilDay || 0)") && content.includes("if (player.level >= 5 && !activeNow && !isGlobalCooldownActive) {");
console.log('nextDay blocks voyage generation on cooldown:', hasNextDayCooldownGuard ? '✓ PASS' : '✗ FAIL');

const hasHubWidgetCooldownText = content.includes("`Ожидание рейса (${cooldownDaysLeft} дн.)`");
console.log('Hub widget displays «Ожидание рейса (${daysLeft} дн.)»:', hasHubWidgetCooldownText ? '✓ PASS' : '✗ FAIL');

console.log('\n--- TEST 4: Verifying Task 4 (Dynamic deposit calculation & UI) ---');
const hasDepositFormula = content.includes("const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000)");
console.log('Deposit formula Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000):', hasDepositFormula ? '✓ PASS' : '✗ FAIL');

const hasDepositReplica = content.includes("Готов перевести ${depositAmount.toLocaleString()} ₽ задатка прямо сейчас на П-Банк");
console.log('Buyer replica uses depositAmount:', hasDepositReplica ? '✓ PASS' : '✗ FAIL');

const hasDepositCard = content.includes("Предложение задатка {depositAmount.toLocaleString()} ₽");
console.log('Deposit card uses depositAmount:', hasDepositCard ? '✓ PASS' : '✗ FAIL');

const hasDepositButton = content.includes("Взять задаток {depositAmount.toLocaleString()} ₽ и забронировать");
console.log('Deposit button uses depositAmount:', hasDepositButton ? '✓ PASS' : '✗ FAIL');

const hasDepositHandler = content.includes("cash: p.cash + depositAmount") && content.includes("reservedDeposit: depositAmount");
console.log('acceptBuyerDeposit credits exact depositAmount:', hasDepositHandler ? '✓ PASS' : '✗ FAIL');

const allChecks = [
  hasCullinan,
  hasTaycan,
  hasTitan300,
  hasJackpotUncapped,
  hasCooldownField,
  hasCooldownSetOnLimit,
  hasCooldownOnComplete,
  hasTerminalCooldownGuard,
  hasNextDayCooldownGuard,
  hasHubWidgetCooldownText,
  hasDepositFormula,
  hasDepositReplica,
  hasDepositCard,
  hasDepositButton,
  hasDepositHandler
];

const allPassed = allChecks.every(Boolean);
console.log('\n══════════════════════════════════════════════════════════════════════');
console.log('INTEGRATION TEST RESULT:', allPassed ? 'ALL TESTS PASSED (15/15) ✓' : 'SOME TESTS FAILED ✗');
console.log('══════════════════════════════════════════════════════════════════════');

if (!allPassed) process.exit(1);
