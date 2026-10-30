const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const target = path.resolve('index.html');
let html = fs.readFileSync(target, 'utf8');

// 1. Внедряем ЕДИНЫЙ бейдж баланса внутрь EnergyWidget перед шкалой энергии
const ewStart = html.indexOf('function EnergyWidget(');
if (ewStart !== -1) {
  const returnIdx = html.indexOf('return (', ewStart);
  const openDivIdx = html.indexOf('<div className={`flex items-center gap-2 select-none shrink-0', returnIdx);
  const divTagClose = html.indexOf('>', openDivIdx);

  if (!html.includes('id="energy-unified-cash-badge"')) {
    const cashBadgeJSX = `\n          {/* ЕДИНЫЙ БЕЙДЖ БАЛАНСА ВО ВСЕХ ОКНАХ */}
          <div 
            id="energy-unified-cash-badge"
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
            title={\`Баланс: \${((player?.cash ?? 0)).toLocaleString()} ?\`}
          >
            <span className="text-[10px] text-emerald-400 font-bold">?</span>
            <span>
              {(() => {
                const val = player?.cash ?? 0;
                if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\\.0$/, '') + 'M';
                if (val >= 100000) return Math.round(val / 1000) + 'k';
                return val.toLocaleString('ru-RU');
              })()}
            </span>
          </div>\n`;

    html = html.slice(0, divTagClose + 1) + cashBadgeJSX + html.slice(divTagClose + 1);
    console.log('? Бейдж баланса успешно интегрирован в EnergyWidget для всех 16 окон.');
  }
}

// 2. Удаляем лишние текстовые хвосты с суммой справа от EnergyWidget (Скрины Навыки и Билеты)
html = html.replace(/<span\s+className=['"][^'"]*['"]\s*>\{player\.cash\.toLocaleString\(\)\}\s*?<\/span>/g, '');
html = html.replace(/<span\s+className=['"][^'"]*['"]\s*>\{player\?\.cash\?\.toLocaleString\(\)\}\s*?<\/span>/g, '');
html = html.replace(/<div className="hidden sm:flex flex-col items-end">\s*<span[^>]*>Капитал<\/span>\s*<span[^>]*>\{player\.cash\.toLocaleString\(\)\} ?<\/span>\s*<\/div>/g, '');

// 3. Сокращаем «Ближе к вам (Свой город)» -> «Мой город» (Скрин Авторынок)
html = html.replace(/Ближе к вам \(Свой гор[^)]*\)/g, 'Мой город');
html = html.replace(/Ближе к вам \(Свой город\)/g, 'Мой город');

// 4. Добавляем крестик ? для закрытия совета на Авторынке (Скрин Авторынок)
if (!html.includes('id="btn-close-market-tip"')) {
  html = html.replace(
    /(<div[^>]*className=['"][^'"]*bg-amber-500\/10[^'"]*['"][^>]*>)/i,
    `$1<button id="btn-close-market-tip" type="button" onClick={(e) => { const box = e.currentTarget.parentElement; if (box) box.style.display = 'none'; }} className="absolute top-2 right-2 text-slate-400 hover:text-white p-1 text-xs">?</button>`
  );
}

fs.writeFileSync(target, html, 'utf8');
console.log('?? index.html обновлен.');

// Проверяем валидатором на отсутствие синтаксических ошибок
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
} catch (e) {
  console.error('? Ошибка проверки:', e.message);
}
