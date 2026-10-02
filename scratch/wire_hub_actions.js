const fs = require('fs');

const FILE_PATH = 'index.html';
const raw = fs.readFileSync(FILE_PATH, 'utf8');
const isCRLF = raw.includes('\r\n');
let content = raw.replace(/\r\n/g, '\n');

// 1. В кнопке гаражных торгов используем handleStartBarnAuction
const oldBarnBtn = `                                onClick={() => {
                                  sfx.playTap();
                                  openGarageAuction();
                                }}`;

const newBarnBtn = `                                onClick={() => {
                                  sfx.playTap();
                                  handleStartBarnAuction(todayBarnCount + 1);
                                }}`;

if (content.includes(oldBarnBtn)) {
  content = content.replace(oldBarnBtn, newBarnBtn);
  console.log('✓ Wired handleStartBarnAuction on barn auction button');
} else {
  console.log('✗ oldBarnBtn not matched!');
}

// 2. В кнопке выезда на осмотр используем handleSelectFreelanceOrder
const oldFreelanceBtn = `onClick={() => startFreelanceInspection(order)}`;
const newFreelanceBtn = `onClick={() => handleSelectFreelanceOrder(order)}`;

if (content.includes(oldFreelanceBtn)) {
  content = content.replace(oldFreelanceBtn, newFreelanceBtn);
  console.log('✓ Wired handleSelectFreelanceOrder on freelance order button');
} else {
  console.log('✗ oldFreelanceBtn not matched!');
}

// 3. Актуальный бейдж в промо-баннере фриланса: {freelanceCount} активных
content = content.replace(
  `{freelanceOrders.filter(o => o.status === 'pending').length} активных`,
  `{freelanceCount} активных`
);
console.log('✓ Updated freelanceCount in freelance promo banner');

if (isCRLF) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(FILE_PATH, content, 'utf8');
console.log('Saved changes. Final file length:', content.length);
