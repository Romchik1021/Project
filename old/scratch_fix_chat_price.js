const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_chat_price_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// Точный фрагмент из строки 7341
const targetPattern = /\{\((?:car\vert{}activeCar)\?\.agreedPrice\s*\Vert{}\Vert{}\s*(?:car\vert{}activeCar)\?\.currentFloor\s*\Vert{}\Vert{}\s*sellerPrice\)\.toLocaleString\(\)\}/;

if (!targetPattern.test(content)) {
  console.log('⚠ Фрагмент не найден или уже исправлен на sellerPrice.');
} else {
  // 1. Создаем бэкап
  fs.writeFileSync(backupFile, content, 'utf8');

  // 2. Возвращаем штатную переменную sellerPrice
  content = content.replace(targetPattern, '{sellerPrice.toLocaleString()}');
  fs.writeFileSync(targetFile, content, 'utf8');

  console.log('✅ Строка 7341 исправлена: возвращен {sellerPrice.toLocaleString()}');
  console.log(`📁 Бэкап сохранен: ${backupFile}\n`);
}

// 3. Запуск полной синхронизации
console.log('🔄 Запуск валидации и синхронизации (npm run sync)...');
try {
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('\n🎉 ВСЕ ОШИБКИ УСТРАНЕНЫ! Ассеты синхронизированы.');
  console.log('📦 Можно собирать APK:');
  console.log('   cd android');
  console.log('   .\\gradlew assembleRelease\n');
} catch (err) {
  console.error('Ошибка синхронизации:', err.message);
}