const fs = require('fs');

const path = 'index.html';
let content = fs.readFileSync(path, 'utf8');

fs.writeFileSync('index.html.bak', content, 'utf8');

// 1. Убираем обрезку текста многоточием на карточках торга
content = content.replace(
  /<div className="text-xs font-bold text-slate-100 truncate">/g,
  '<div className="text-xs font-bold text-slate-100 leading-snug">'
);
content = content.replace(
  /<div className="text-xs font-bold text-sky-200 truncate">/g,
  '<div className="text-xs font-bold text-sky-200 leading-snug">'
);
content = content.replace(
  /<div className="text-xs font-bold text-amber-200 truncate">/g,
  '<div className="text-xs font-bold text-amber-200 leading-snug">'
);

// 2. Сжимаем громоздкий блок задатка в одну элегантную строку
const oldDepositMarker = 'Предложение задатка 10 000 ₽';
const depositIdx = content.indexOf(oldDepositMarker);

if (depositIdx !== -1) {
  const blockStart = content.lastIndexOf('<div', depositIdx);
  const btnCloseIdx = content.indexOf('</button>', depositIdx);
  const blockEnd = content.indexOf('</div>', btnCloseIdx) + 6;

  // Извлекаем функцию клика по задатку
  const clickMatch = content.slice(blockStart, blockEnd).match(/onClick=\{([^}]+)\}/);
  const clickHandler = clickMatch ? clickMatch[1] : 'handleTakeDeposit';

  const compactDeposit = `<button 
    onClick={${clickHandler}}
    className="w-full p-2 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/50 rounded-2xl flex items-center justify-between gap-2 transition active:scale-[0.98] shadow-sm select-none"
  >
    <div className="flex items-center gap-2 text-left min-w-0">
      <div className="w-7 h-7 rounded-lg bg-emerald-900/80 text-emerald-300 flex items-center justify-center text-xs shrink-0">
        🔒
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-emerald-200 truncate">Взять задаток на П-Банк</div>
        <div className="text-[10px] text-emerald-400/80 truncate">Снять с продажи и придержать до завтра</div>
      </div>
    </div>
    <span className="font-mono font-black text-xs text-emerald-300 bg-emerald-900/90 px-2 py-1 rounded-xl border border-emerald-400/30 whitespace-nowrap shrink-0">
      +10 000 ₽
    </span>
  </button>`;

  content = content.slice(0, blockStart) + compactDeposit + content.slice(blockEnd);
  console.log('✓ Блок задатка компактно сжат в 1 строку (срезано ~50px высоты)');
}

fs.writeFileSync(path, content, 'utf8');
console.log('✅ Экран переговоров оптимизирован!');
