const fs = require('fs');

const file = 'index.html';
if (!fs.existsSync(file)) {
  console.error('❌ index.html не найден!');
  process.exit(1);
}

let content = fs.readFileSync(file, 'utf8');

// 1. Ищем контейнер с кнопками Контейнеров и МРЭО
const containerIdx = content.indexOf('Контейнеры');
const mreoIdx = content.indexOf('МРЭО');

if (containerIdx === -1 || mreoIdx === -1) {
  console.error('❌ Не удалось найти кнопки "Контейнеры" или "МРЭО" в index.html');
  process.exit(1);
}

// 2. Находим границы тегов <button> для обеих кнопок
function findEnclosingButton(pos) {
  const btnStart = content.lastIndexOf('<button', pos);
  const btnEnd = content.indexOf('</button>', pos) + '</button>'.length;
  return { start: btnStart, end: btnEnd, code: content.slice(btnStart, btnEnd) };
}

const btnContainer = findEnclosingButton(containerIdx);
const btnMreo = findEnclosingButton(mreoIdx);

console.log('Найдена кнопка Контейнеры:', btnContainer.start, '–', btnContainer.end);
console.log('Найдена кнопка МРЭО:', btnMreo.start, '–', btnMreo.end);

// Извлекаем onClick и классы из существующей кнопки МРЭО, если есть
const isMreoLocked = '(player.level || 1) < 7';

// Создаем обновленную кнопку МРЭО с замком 🔒 7 в стиле остальных кнопок
const newMreoButton = `          <button
            onClick={() => {
              if (${isMreoLocked}) {
                if (typeof showPush === 'function') showPush('Доступ закрыт', 'МРЭО открывается с 7-го уровня!');
                else if (typeof playSfx === 'function') playSfx('error');
                return;
              }
              if (typeof setActiveScreen === 'function') setActiveScreen('mreo');
            }}
            className={\`flex items-center justify-between py-3 px-3 rounded-2xl border transition-all \${
              ${isMreoLocked}
                ? 'bg-slate-900/80 border-slate-800 text-slate-400 opacity-80'
                : 'bg-slate-900 border-slate-700 text-white hover:border-blue-500/50 shadow-md'
            }\`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🪪</span>
              <span className="font-bold text-xs sm:text-sm">МРЭО</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/30 text-amber-400 text-[10px] font-black">
                ГОСТ
              </span>
            </div>
            {${isMreoLocked} && (
              <span className="px-2 py-0.5 rounded-lg bg-slate-800/90 border border-slate-700/60 text-slate-400 text-xs font-bold flex items-center gap-1 shadow-inner">
                <i className="fa-solid fa-lock text-[10px] text-amber-400/80"></i> 7
              </span>
            )}
          </button>`;

// Сохраняем код кнопки Контейнеров
const containerCode = btnContainer.code;

// Если в разметке Контейнеры идут ПЕРЕД МРЭО — меняем их местами
if (btnContainer.start < btnMreo.start) {
  // Вырезаем и собираем заново: сначала МРЭО, затем Контейнеры
  const before = content.slice(0, btnContainer.start);
  const between = content.slice(btnContainer.end, btnMreo.start);
  const after = content.slice(btnMreo.end);

  content = before + newMreoButton + between + containerCode + after;
  fs.writeFileSync(file, content, 'utf8');
  console.log('✅ Кнопки успешно поменяны местами: [МРЭО 🔒 7] слева, [Контейнеры 🔒 12] справа!');
} else {
  // Если порядок уже верный, просто обновляем разметку МРЭО
  content = content.slice(0, btnMreo.start) + newMreoButton + content.slice(btnMreo.end);
  fs.writeFileSync(file, content, 'utf8');
  console.log('✅ Кнопка МРЭО обновлена с замком �� 7!');
}
