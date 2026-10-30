const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// 1. Убираем несуществующий setActiveCar (исправляет ошибки TS2552)
content = content.replace(/if\s*\(typeof setActiveCar === 'function'\)\s*setActiveCar\(car\);\s*/g, '');
content = content.replace(/setActiveCar\(car\);\s*/g, '');

// 2. Универсально заменяем все оставшиеся заглушки ADS_OFF на открытие модалки
content = content.replace(/\/\*\s*ADS_OFF\s*\*\/\s*\(false\);?/g, 'setShowExtraIncomeModal(true);');

fs.writeFileSync(targetFile, content, 'utf8');
console.log('✅ Исправлено: удален setActiveCar, закрыт последний ADS_OFF.');