const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== PITY COUNTER & MREO ===');
cur.forEach((l, i) => {
  if (l.includes('pityCounter') || l.includes('Гарант:') || l.includes('triggerGuarantee') || l.includes('randomDigits(')) {
    console.log(`line ${i + 1}: ${l.trim()}`);
  }
});

console.log('=== GARAGE DEBT NOTIFICATION ===');
cur.forEach((l, i) => {
  if (l.includes('задолженность') || l.includes('минут!')) {
    console.log(`line ${i + 1}: ${l.trim()}`);
  }
});

console.log('=== PORT CONTAINER ===');
cur.forEach((l, i) => {
  if (l.includes('Казань') || l.includes('Санкт-Петербург') || l.includes('Контейнер') || l.includes('Таможенный')) {
    if (l.includes('порт') || l.includes('Поездка') || l.includes('Казань')) {
      console.log(`line ${i + 1}: ${l.trim()}`);
    }
  }
});

console.log('=== TRAVEL START / FLIGHT MODAL ===');
cur.forEach((l, i) => {
  if (l.includes('startTravel') || l.includes('handleTravel') || l.includes('buyTicket') || l.includes('flightModal') || l.includes('setFlightModal')) {
    console.log(`line ${i + 1}: ${l.trim().slice(0, 100)}`);
  }
});
