const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\r\n');

function findRange(startNeedle, endNeedle) {
  let start = -1, end = -1;
  lines.forEach((l, idx) => {
    if (start === -1 && l.includes(startNeedle)) start = idx + 1;
    if (start !== -1 && end === -1 && l.includes(endNeedle)) end = idx + 1;
  });
  return { start, end };
}

console.log('Task 1.1 defaultPlayer & save:', findRange('containerCooldownUntilDay: 0', 'containerCooldownUntilDay: p.containerCooldownUntilDay || 0'));
console.log('Task 1.3 boot migration:', findRange('if (!parsedSave.player.containerCooldownUntilDay && parsedSave.player.lastContainerAuctionDay) {', 'const isCoolActive = pDay < coolUntil;'));
console.log('Task 1.5 openContainerAuctionTerminal:', findRange('const isCooldownActive = player.day < (player.containerCooldownUntilDay || 0);', 'Таможня закрыта во всех портах'));
console.log('Task 1.6 openSelectedContainer limit:', findRange('const nextOpenedCount = (prev.playerOpenedCount || 0) + 1;', 'playerOpenedCount: nextOpenedCount'));
console.log('Task 1.9 nextDay cooldown check:', findRange('isGlobalCooldownActive = nextD < (player.containerCooldownUntilDay || 0)', 'const manifest = CONTAINER_SHIPMENTS_TEMPLATES[Math.floor(Math.random() * CONTAINER_SHIPMENTS_TEMPLATES.length)];'));
console.log('Task 1.10 Hub widget:', findRange('Ожидание рейса (${cooldownDaysLeft} дн.)', 'Таможня закрыта во всех портах'));
console.log('Task 2 templates (Titan 300, Cullinan, Taycan):', findRange("key: 'titan_300'", "key: 'taycan'"));
console.log('Task 3 buildContainerCarInstance jackpot:', findRange("outcomeType === 'jackpot'", "price = val;"));
console.log('Task 4.1 triggerBuyerCall deposit:', findRange('const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);', 'depositAmount: depositAmount,'));
console.log('Task 4.2 acceptBuyerDeposit:', findRange('const fallbackDeposit = Math.max(10000, Math.round((currentCarPrice * 0.05) / 10000) * 10000);', 'reservedDeposit: depositAmount,'));
console.log('Task 4.3 modal deposit UI:', findRange('Предложение задатка {depositAmount.toLocaleString()} ₽', 'Взять задаток {depositAmount.toLocaleString()} ₽ и забронировать'));
