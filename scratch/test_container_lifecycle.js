// Test container auction lifecycle and limit reset
const CONTAINER_SHIPMENTS_TEMPLATES = [
  {
    code: 'VLD-902',
    name: 'Дальневосточный конфискат',
    portCity: 'Владивосток',
    portTitle: 'Морской порт «Восточный»',
    ticketPrice: 800000
  }
];

let player = {
  day: 31,
  hour: 12,
  level: 5,
  currentCity: 'Владивосток',
  lastContainerAuctionDay: 30
};

let containerAuction = {
  eventActive: true,
  isOpen: false,
  portCity: 'Владивосток',
  portTitle: 'Морской порт «Восточный»',
  expireDay: 32,
  expireHour: 12,
  playerOpenedCount: 2, // User has opened 2/2 containers
  containers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  phase: 'lottery'
};

console.log('--- TEST 1: Top bar button state with playerOpenedCount = 2 ---');
const isLimitReached = (containerAuction.playerOpenedCount || 0) >= 2;
const isEventReady = containerAuction.eventActive && !isLimitReached;
console.log('isEventReady (should be false, no glowing "В порт"):', isEventReady);
console.log('Badge should say "ЛИМИТ 2/2":', isLimitReached);

console.log('\n--- TEST 2: Clicking "В порт" when limit is reached ---');
function openTerminal(ca, p) {
  if (ca.eventActive && (ca.playerOpenedCount || 0) >= 2) {
    const lastDay = p.lastContainerAuctionDay || ca.expireDay || p.day;
    const daysLeft = Math.max(1, 7 - (p.day - lastDay));
    return { blocked: true, message: `🚫 Лимит исчерпан (2/2). След. рейс через ${daysLeft} дн.` };
  }
  return { blocked: false };
}
console.log(openTerminal(containerAuction, player));

console.log('\n--- TEST 3: Advancing next day ("След. день") ---');
function advanceDay(ca, p) {
  const nextD = p.day + 1;
  let activeNow = ca.eventActive;
  const limitReached = (ca.playerOpenedCount || 0) >= 2;
  const isExpired = ca.eventActive && (
    nextD > ca.expireDay || 
    (nextD === ca.expireDay && p.hour >= ca.expireHour)
  );

  let newCa = { ...ca };
  let newP = { ...p, day: nextD };

  if (ca.eventActive && (isExpired || limitReached)) {
    activeNow = false;
    newCa = {
      ...newCa,
      eventActive: false,
      isOpen: false,
      playerOpenedCount: 0,
      containers: [],
      queue: [],
      phase: 'lottery'
    };
  }

  // Spawn check
  if (newP.level >= 5 && !activeNow) {
    const daysSinceLast = nextD - (newP.lastContainerAuctionDay || 0);
    if (daysSinceLast >= 7) {
      newCa = {
        ...newCa,
        eventActive: true,
        expireDay: nextD + 2,
        expireHour: 12,
        playerOpenedCount: 0,
        phase: 'lottery'
      };
      newP.lastContainerAuctionDay = nextD;
    }
  }

  return { ca: newCa, p: newP };
}

// Day 31 -> 32
let res = advanceDay(containerAuction, player);
console.log('After 1 day advance (Day 32):');
console.log('eventActive:', res.ca.eventActive);
console.log('playerOpenedCount (reset to 0):', res.ca.playerOpenedCount);

// Advance 6 more days to reach Day 38 (7 days after Day 31)
for (let d = 32; d < 38; d++) {
  res = advanceDay(res.ca, res.p);
}
console.log('\nAfter skipping to Day 38 (Cooldown elapsed):');
console.log('Day:', res.p.day);
console.log('eventActive (new ship arrived!):', res.ca.eventActive);
console.log('playerOpenedCount (fresh 0/2 for new ship):', res.ca.playerOpenedCount);
console.log('isEventReady (glowing active for new ship):', res.ca.eventActive && res.ca.playerOpenedCount < 2);
