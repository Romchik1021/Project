const fs = require('fs');
const cur = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

const checks = [
  { name: 'GOST plate viewBox 520 112', pattern: 'viewBox="0 0 520 112"' },
  { name: 'Plate safe', pattern: 'plateSafe' },
  { name: 'Safe size 6', pattern: '/6)' },
  { name: 'Tariff buyout 85%', pattern: '0.85' },
  { name: 'Anti-abuse lock 12000 ₽', pattern: '12000' },
  { name: 'Window 1 tickets', pattern: 'ticketsLeft' },
  { name: 'TOP_BODY_SHAPES defined', pattern: 'const TOP_BODY_SHAPES = {' },
  { name: 'getCarBodyKey defined', pattern: 'function getCarBodyKey(car)' },
  { name: 'getBodyZones defined', pattern: 'function getBodyZones(car)' },
  { name: 'getBodyZoneLabel defined', pattern: 'function getBodyZoneLabel(car, id)' },
  { name: 'flightTerminalOpen state', pattern: 'const [flightTerminalOpen, setFlightTerminalOpen] = useState(false);' },
  { name: 'No 530px anywhere', pattern: '530px', expected: false },
  { name: 'No satellite card on Dashboard', pattern: 'ЦЕНТРАЛЬНАЯ ЗОНА: Прозрачное пространство, сквозь которое виден фоновый чертёж */\n                    <div className="flex-1 w-full pointer-events-none min-h-0"></div>' },
  { name: 'No satellite card in CarVectorVisual', pattern: '<div className="w-6 h-2 bg-slate-900 rounded-sm transform -rotate-3 blur-[0.5px]"></div>\n              </div>' }
];

let allPassed = true;
checks.forEach(c => {
  const has = cur.includes(c.pattern);
  const expected = c.expected !== undefined ? c.expected : true;
  const passed = has === expected;
  if (!passed) allPassed = false;
  console.log(`${passed ? '✓' : '✗'} ${c.name}: ${has} (expected ${expected})`);
});

console.log(allPassed ? '\nALL CHECKS PASSED!' : '\nSOME CHECKS FAILED!');
