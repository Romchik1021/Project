const fs = require('fs');
const parser = require('@babel/parser');

let content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

// 1. RegistrationModal
content = content.replace(
  `Специфика региона ({selectedCluster.name}):`,
  `Специфика региона ({selectedCluster?.name || 'Регион'}):`
);
content = content.replace(
  `<span>ВЫЙТИ НА АВТОРЫНОК ({selectedCity.name})</span>`,
  `<span>ВЫЙТИ НА АВТОРЫНОК ({selectedCity?.name || 'Город'})</span>`
);

// 2. Incoming call
content = content.replace(
  `<h3 className="text-lg font-black text-white">{incomingCall.buyer.name}</h3>`,
  `<h3 className="text-lg font-black text-white">{incomingCall.buyer?.name || 'Покупатель'}</h3>`
);
content = content.replace(
  `<div className="text-sm font-black text-white truncate">{incomingCall.buyer.name}</div>`,
  `<div className="text-sm font-black text-white truncate">{incomingCall.buyer?.name || 'Покупатель'}</div>`
);
content = content.replace(
  `{'★'.repeat(incomingCall.buyer.patience || 1)}`,
  `{'★'.repeat(incomingCall.buyer?.patience || 1)}`
);

// 3. selectedCar mechanicalDefect
content = content.replace(
  `selectedCar.mechanicalDefect ? \`⚠️ \${selectedCar.mechanicalDefect.name}\` : 'Отрегулировано'`,
  `selectedCar.mechanicalDefect ? \`⚠️ \${selectedCar.mechanicalDefect?.name || 'Дефект'}\` : 'Отрегулировано'`
);

// 4. Equipment label fallback safety
content = content.replace(
  `{(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0]).name}`,
  `{(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0])?.name || 'Толщиномер'}`
);
content = content.replace(
  `{(EQUIPMENT_LABELS.obdTier[player.equipment?.obdTier || 0] || EQUIPMENT_LABELS.obdTier[0]).name}`,
  `{(EQUIPMENT_LABELS.obdTier[player.equipment?.obdTier || 0] || EQUIPMENT_LABELS.obdTier[0])?.name || 'Автосканер'}`
);
content = content.replace(
  `{(EQUIPMENT_LABELS.garageTier[player.equipment?.garageTier || 0] || EQUIPMENT_LABELS.garageTier[0]).name}`,
  `{(EQUIPMENT_LABELS.garageTier[player.equipment?.garageTier || 0] || EQUIPMENT_LABELS.garageTier[0])?.name || 'Гараж'}`
);
content = content.replace(
  `Прибор: {(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0]).name}`,
  `Прибор: {(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0])?.name || 'Толщиномер'}`
);

// 5. Container auction owner.name in cards
content = content.replace(
  `{owner ? (isPlayerOwner ? 'ВЫ' : (owner.name ? owner.name.split(' ')[0] : 'Бот')) : 'Не выбран'}`,
  `{owner ? (isPlayerOwner ? 'ВЫ' : (owner?.name ? owner.name.split(' ')[0] : 'Бот')) : 'Не выбран'}`
);
content = content.replace(
  `<span className="text-lg">{cont.assignedTo ? cont.assignedTo.avatar : '📦'}</span>`,
  `<span className="text-lg">{cont.assignedTo ? (cont.assignedTo.avatar || '📦') : '📦'}</span>`
);

// Validate
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
parser.parse(scriptMatch[1], {
  sourceType: 'module',
  plugins: ['jsx']
});

fs.writeFileSync('index.html', content.replace(/\n/g, '\r\n'), 'utf8');
console.log('SUCCESS: Secondary guards added and AST parsed cleanly!');
