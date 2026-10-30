const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Восстановление чистой копии из index.html.bak_mreo...');
if (fs.existsSync('index.html.bak_mreo')) {
  fs.copyFileSync('index.html.bak_mreo', 'index.html');
}

let html = fs.readFileSync('index.html', 'utf8');

// 1. Находим блок вкладки "Контейнеры"
const containerIdx = html.indexOf('Контейнеры');
if (containerIdx === -1) {
  console.error('❌ Не найден текст "Контейнеры" в index.html');
  process.exit(1);
}

// Смотрим окружение кнопок
const chunkAround = html.slice(Math.max(0, containerIdx - 800), containerIdx + 400);

// Ищем точное имя переменной активного таба (например: incomeTab === 'containers')
let stateVar = 'incomeTab';
const stateMatch = chunkAround.match(/([a-zA-Z0-9_$]+)\s*===\s*['"]containers['"]/);
if (stateMatch) {
  stateVar = stateMatch[1];
}

// Ищем функцию переключения таба
let setFn = 'setIncomeTab';
const setMatch = chunkAround.match(/onClick=\{[^}]*?([a-zA-Z0-9_$]+)\s*\(\s*['"]containers['"]\s*\)/);
if (setMatch) {
  setFn = setMatch[1];
}

console.log(`�� Переменная таба: ${stateVar}, функция: ${setFn}`);

// 2. Встраиваем кнопку МРЭО рядом с Контейнерами
const endBtnIdx = html.indexOf('</button>', containerIdx);
const afterBtn = endBtnIdx + '</button>'.length;

// Адаптируем сетку grid-cols-3 -> grid-cols-2 sm:grid-cols-4
const gridIdx = html.lastIndexOf('grid-cols-3', containerIdx);
if (gridIdx !== -1 && (containerIdx - gridIdx) < 600) {
  html = html.slice(0, gridIdx) + 'grid-cols-2 sm:grid-cols-4' + html.slice(gridIdx + 'grid-cols-3'.length);
}

const mreoButtonJSX = `
            {/* 4-Я ВКЛАДКА: МРЭО ГИБДД */}
            <button
              type="button"
              onClick={() => {
                sfx?.playTap?.();
                if ((player?.level ?? 1) < 7) {
                  sfx?.playBeep?.();
                  return;
                }
                ${setFn}('mreo');
              }}
              className={\`p-2.5 sm:p-3 rounded-2xl font-bold text-xs transition flex items-center justify-center gap-1.5 \${
                ${stateVar} === 'mreo'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                  : (player?.level ?? 1) < 7
                  ? 'bg-slate-900/40 text-slate-500 border border-slate-800/60'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }\`}
            >
              <span>🪪 МРЭО</span>
              {(player?.level ?? 1) < 7 && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">7 ур.</span>
              )}
            </button>`;

html = html.slice(0, afterBtn) + mreoButtonJSX + html.slice(afterBtn);

// 3. Добавляем отрисовку экрана МРЭО при клике на вкладку
const containerContentAnchor = `${stateVar} === 'containers'`;
const contentIdx = html.lastIndexOf(containerContentAnchor);

if (contentIdx !== -1 && !html.includes(`${stateVar} === 'mreo'`)) {
  const mreoViewJSX = `
        {/* КОНТЕНТ ВКЛАДКИ МРЭО */}
        {${stateVar} === 'mreo' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-3xl bg-slate-900/90 border border-amber-500/30 text-center space-y-2">
              <div class="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-400 text-2xl">
                🪪
              </div>
              <h3 className="text-sm font-black text-white">ТЕРМИНАЛ МРЭО ГИБДД</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Ловец блатных госномеров и перевесы на авто в гараже.
              </p>
            </div>
          </div>
        )}
  `;
  
  // Вставляем перед блоком containers
  html = html.slice(0, contentIdx) + mreoViewJSX + '\n        ' + html.slice(contentIdx);
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('2. index.html успешно обновлен.');

console.log('3. Валидация синтаксиса...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ Ошибок нет!');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВКЛАДКА МРЭО УСПЕШНО ДОБАВЛЕНА!');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}