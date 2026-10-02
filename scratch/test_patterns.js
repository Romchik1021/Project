const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('Total file length:', content.length);
console.log('Total lines:', content.split(/\r?\n/).length);

const checks = [
  { name: 'upgradeActiveTab state', query: "const [upgradeActiveTab, setUpgradeActiveTab] = useState('equipment');" },
  { name: 'navigateToApp freelance', query: "if (app === 'home') {" },
  { name: 'Quick actions grid', query: '<div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">' },
  { name: 'Footer buttons grid', query: '{/* НИЖНИЕ БОЛЬШИЕ КНОПКИ ДЕЙСТВИЙ (ПОЛНАЯ ШИРИНА) */}' },
  { name: 'Market barn banner', query: '{/* Баннер события «Кот в мешке: Аукцион брошенных гаражей» */}' },
  { name: 'Freelance inspection modal', query: '{/* МОДАЛЬНОЕ ОКНО ПРОВЕДЕНИЯ ВЫЕЗДНОГО ОСМОТРА */}' },
  { name: 'Container travel prompt modal', query: '{/* МОДАЛЬНОЕ ОКНО: ПРЕДЛОЖЕНИЕ ПОЕЗДКИ В ПОРТОВЫЙ ГОРОД */}' }
];

checks.forEach(c => {
  const count = content.split(c.query).length - 1;
  console.log(`${c.name}: ${count === 1 ? 'OK (found 1)' : 'COUNT ' + count}`);
});
