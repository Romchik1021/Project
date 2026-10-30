const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Helper to replace matching both \r\n and \n
function flexibleReplace(src, searchTemplate, replacement) {
  // Replace CRLF in searchTemplate with \r?\n
  const regexStr = searchTemplate
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // escape regex
    .replace(/\r?\n/g, '\\r?\\n')           // allow both CRLF and LF
    .replace(/\s+/g, '\\s+');               // flexible whitespace
  const reg = new RegExp(regexStr, 'g');
  return src.replace(reg, replacement);
}

// 1. Проверяем бейдж EnergyWidget
const badgeIdx = html.indexOf('id="energy-unified-cash-badge"');
if (badgeIdx !== -1) {
  const badgeStart = html.lastIndexOf('<div', badgeIdx);
  const badgeSub = html.slice(badgeStart, badgeStart + 1200);
  const endDivIdx = badgeSub.indexOf('</div>');
  // Badge has two inner spans and one outer div. Find closing </div> for outer div:
  let depth = 0;
  let cursor = badgeStart;
  let outerDivEnd = -1;
  while (cursor < html.length) {
    if (html.startsWith('<div', cursor)) {
      depth++;
      cursor += 4;
    } else if (html.startsWith('</div>', cursor)) {
      depth--;
      cursor += 6;
      if (depth === 0) {
        outerDivEnd = cursor;
        break;
      }
    } else {
      cursor++;
    }
  }

  if (outerDivEnd !== -1) {
    const newBadge = `<div 
            id="energy-unified-cash-badge"
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
            title={\`Баланс: \${((player?.cash ?? 0)).toLocaleString()} \\u20BD\`}
          >
            <span className="text-[10px] text-emerald-400 font-bold">{"\\u20BD"}</span>
            <span>
              {(() => {
                const val = player?.cash ?? 0;
                if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\\.0$/, '') + 'M';
                if (val >= 100000) return Math.round(val / 1000) + 'k';
                return val.toLocaleString('ru-RU');
              })()}
            </span>
          </div>`;
    html = html.slice(0, badgeStart) + newBadge + html.slice(outerDivEnd);
    console.log('✅ 1. Бейдж EnergyWidget обновлен (Unicode {"\\u20BD"}).');
  }
}

// 2a. Окно «Навыки перекупа» (Upgrades) — удаляем лишнюю пустую обертку возле EnergyWidget
const skillsRegex = /<div className="flex items-center gap-2\.5 shrink-0">\s*<EnergyWidget player=\{player\}[^>]*\/>\s*<\/div>/;
if (skillsRegex.test(html)) {
  html = html.replace(
    skillsRegex,
    `<EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />`
  );
  console.log('✅ 2a. Хвост возле EnergyWidget в «Навыках» удален.');
} else {
  console.log('⚠ 2a. Pattern в Навыках не найден');
}

// 2b. Окно «Билеты & перегон» (Transport) — удаляем лишнюю пустую обертку возле EnergyWidget
const transportRegex = /<div className="flex items-center gap-2\.5 shrink-0">\s*<EnergyWidget player=\{player\}[^>]*\/>\s*<\/div>/;
if (transportRegex.test(html)) {
  html = html.replace(
    transportRegex,
    `<EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />`
  );
  console.log('✅ 2b. Хвост возле EnergyWidget в «Билеты & перегон» удален.');
} else {
  console.log('⚠ 2b. Pattern в Билетах не найден');
}

// 2c. Окно «Контейнеры» — удаляем пустой блок «Капитал»
const capitalRegex = /<div className="hidden sm:flex flex-col items-end">\s*<span className="text-\[9px\] uppercase font-bold text-slate-400">Капитал<\/span>\s*<\/div>/;
if (capitalRegex.test(html)) {
  html = html.replace(capitalRegex, '');
  console.log('✅ 2c. Пустой блок «Капитал» в контейнерах удален.');
} else {
  console.log('⚠ 2c. Блок «Капитал» не найден');
}

// 2d. Окно «Доп. доход» — удаляем дублирующую плашку баланса игрока под табами
const extraIncomeCashRegex = /<div className="flex items-center gap-2 px-3 py-1\.5 rounded-xl bg-slate-900\/90 border border-emerald-500\/30 text-emerald-400 font-mono text-xs font-black shadow-inner shrink-0">\s*<i className="fa-solid fa-wallet text-\[11px\]"><\/i>\s*<span>\{player\.cash\.toLocaleString\(\)\}\s*₽<\/span>\s*<\/div>/;
if (extraIncomeCashRegex.test(html)) {
  html = html.replace(extraIncomeCashRegex, '');
  console.log('✅ 2d. Дублирующая плашка кошелька в «Доп. доход» удалена.');
} else {
  console.log('⚠ 2d. Плашка кошелька в «Доп. доход» не найдена');
}

// 3. Окно «Мой гараж» — подключаем EnergyWidget вместо кастомного виджета без баланса
const garageRegex = /<div className="z-10 flex items-center gap-2">\s*<div\s+onClick=\{\(\)\s*=>\s*setEnergyStatementState\?\.[\s\S]*?player\.energy[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/;
if (garageRegex.test(html)) {
  html = html.replace(
    garageRegex,
    `<div className="z-10 flex items-center gap-2">\r\n                      <EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />\r\n                    </div>`
  );
  console.log('✅ 3. В окне «Мой гараж» установлен полноценный EnergyWidget с балансом.');
} else {
  console.log('⚠ 3. Кастомный виджет в Гараже не найден');
}

// 4. Исправление знака закрытия совета рынка (? -> иконка xmark)
html = html.replace(
  `className="absolute top-2 right-2 text-slate-400 hover:text-white p-1 text-xs">?</button>`,
  `className="absolute top-2 right-2 text-slate-400 hover:text-white p-1 text-xs"><i className="fa-solid fa-xmark"></i></button>`
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('✅ index.html успешно обновлен.');
