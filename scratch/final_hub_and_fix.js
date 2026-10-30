const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');
let lines = content.split(/\r?\n/);
let modified = false;

// ============================================================================
// 1. УСТРАНЯЕМ activeCar В КВЕСТЕ ВАСИЛИЯ (СТРОКА ~9044)
// ============================================================================
lines.forEach((line, idx) => {
  if (line.includes('activeCar') && line.includes('sellerPrice')) {
    const indent = (line.match(/^\s*/) || ['                      '])[0];
    lines[idx] = `${indent}<div className="text-xs font-black text-amber-400 font-mono">{sellerPrice.toLocaleString()} ₽</div>`;
    modified = true;
    console.log(`✅ [Строка ${idx + 1}] Исправлено: activeCar заменен на sellerPrice`);
  }
});

content = lines.join('\n');

// ============================================================================
// 2. МЕНЯЕМ МЕСТАМИ КНОПКИ ХАБА (МРЭО 🔒 7 СЛЕВА, КОНТЕЙНЕРЫ 🔒 12 СПРАВА)
// ============================================================================
const mreoTextIdx = content.indexOf('с 7-го ур.');

if (mreoTextIdx !== -1) {
  // Находим кнопку МРЭО
  const mreoBtnStart = content.lastIndexOf('<button', mreoTextIdx);
  const mreoBtnEnd = content.indexOf('</button>', mreoTextIdx) + '</button>'.length;
  const mreoBtnCode = content.slice(mreoBtnStart, mreoBtnEnd);

  // Находим кнопку Контейнеры перед ней
  const containerTextIdx = content.lastIndexOf('Контейнеры', mreoBtnStart);
  if (containerTextIdx !== -1) {
    const containerBtnStart = content.lastIndexOf('<button', containerTextIdx);
    const containerBtnEnd = content.indexOf('</button>', containerTextIdx) + '</button>'.length;
    const containerBtnCode = content.slice(containerBtnStart, containerBtnEnd);

    // Новая разметка кнопки МРЭО с замком 🔒 7 в общем стиле
    const isMreoLocked = '(player.level || 1) < 7';
    const upgradedMreo = `<button
            onClick={() => {
              if (${isMreoLocked}) {
                if (typeof showPush === 'function') showPush('Доступ закрыт', 'МРЭО открывается с 7-го уровня!');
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

    // Меняем местами кнопки: МРЭО ставим на место Контейнеров, Контейнеры — на место МРЭО
    const before = content.slice(0, containerBtnStart);
    const between = content.slice(containerBtnEnd, mreoBtnStart);
    const after = content.slice(mreoBtnEnd);

    content = before + upgradedMreo + between + containerBtnCode + after;
    modified = true;
    console.log('✅ Кнопки хаба поменяны местами: [МРЭО 🔒 7] слева, [Контейнеры 🔒 12] справа!');
  } else {
    console.warn('⚠️ Кнопка Контейнеры не найдена перед МРЭО');
  }
} else {
  console.log('ℹ️ Маркер "с 7-го ур." не найден (возможно, кнопка уже обновлена).');
}

if (modified) {
  fs.writeFileSync(file, content, 'utf8');
}
