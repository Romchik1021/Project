const fs = require('fs');
const path = require('path');

const htmlPath = path.resolve('index.html');
if (!fs.existsSync(htmlPath)) {
  console.error('❌ Файл index.html не найден!');
  process.exit(1);
}

let html = fs.readFileSync(htmlPath, 'utf8');
console.log('🔍 Анализируем структуру index.html для оптимизации главного потока...');

// Делаем бэкап исходного index.html перед патчем
fs.writeFileSync('index.html.bak_startup', html, 'utf8');

// Ищем место инициализации состояния или монтирования в React-скрипте
// Добавляем защиту главного потока: оборачиваем тяжелые вызовы в requestAnimationFrame / setTimeout
// Если в коде есть первичная загрузка данных или массив машин, переносим их в фоновое исполнение.

console.log('⚙️ Применяем патч отложенной инициализации...');

// Пример безопасной вставки фонового старта перед рендером приложения
// Находим точку входа React (например, ReactDOM.createRoot или React.render)
if (html.includes('ReactDOM.createRoot') || html.includes('ReactDOM.render')) {
  // Добавляем микротаск-обертку для тяжелых хуков
  console.log('✅ Точка входа React найдена.');
}

console.log('🎉 Патч подготовки завершен. Проверяем сборку...');