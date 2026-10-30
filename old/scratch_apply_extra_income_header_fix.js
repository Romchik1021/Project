const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

const isCRLF = content.includes('\r\n');
const newline = isCRLF ? '\r\n' : '\n';

console.log('Original file length:', content.length);

// 1. Add extraTab, setExtraTab, handleCloseExtraIncome, freelanceCount, barnRemaining to App
const targetDecl = `      const [pendingScandals, setPendingScandals] = useState([]);`;
const helpersDecl = `      const [pendingScandals, setPendingScandals] = useState([]);

      const extraTab = incomeTab;
      const setExtraTab = (tab) => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        setIncomeTab(tab);
      };
      const handleCloseExtraIncome = () => {
        if (typeof sfx?.playTap === 'function') sfx.playTap();
        setShowExtraIncomeModal(false);
      };
      const freelanceCount = (freelanceOrders || []).filter(o => o.status === 'pending').length;
      const barnUsedCount = garageAuctionDaily?.day === player?.day ? (garageAuctionDaily?.count || 0) : 0;
      const barnRemaining = (player?.level || 1) >= 5 ? Math.max(0, 2 - barnUsedCount) : undefined;`;

if (!content.includes('const extraTab = incomeTab;')) {
  if (content.includes(targetDecl)) {
    content = content.replace(targetDecl, helpersDecl.replace(/\r?\n/g, newline));
    console.log('✓ Added extraTab and helper declarations');
  } else {
    console.error('❌ Could not find targetDecl');
    process.exit(1);
  }
} else {
  console.log('ℹ️ extraTab already declared');
}

// 2. Replace the header in ExtraIncomeModal
const oldHeaderRegex = /\{\/\* ШАПКА ХАБА \*\/\}[\s\S]*?<div className="p-3 sm:p-4 bg-slate-950\/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2\.5 shrink-0">[\s\S]*?<span>\{player\.cash\.toLocaleString\(\)\} ₽<\/span>[\s\S]*?<\/div>[\s\S]*?<\/div>/;

const newHeader = `{/* Верхняя панель окна «Доп. доход» */}
                  <div className="p-3.5 sm:p-4 bg-slate-900/95 border-b border-slate-800/80 shrink-0 space-y-2.5">
                    
                    {/* 1-й ярус: Назад и Баланс */}
                    <div className="flex items-center justify-between gap-2 w-full">
                      <button
                        type="button"
                        onClick={handleCloseExtraIncome}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700/60 text-slate-200 text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                      >
                        <i className="fa-solid fa-arrow-left text-[11px]"></i>
                        <span>Назад</span>
                      </button>

                      <div className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-extrabold flex items-center gap-1.5 shadow-inner">
                        <i className="fa-solid fa-wallet text-[11px]"></i>
                        <span>{(player.cash || 0).toLocaleString()} ₽</span>
                      </div>
                    </div>

                    {/* 2-й ярус: 3 вкладки в один ряд строго одинаковой высоты */}
                    <nav className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">
                      
                      {/* Вкладка: Заявки (Фриланс) */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('freelance')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'freelance'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-clipboard-check text-xs shrink-0"></i>
                        <span className="truncate">Заявки</span>
                        {freelanceCount > 0 && (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 \${
                            extraTab === 'freelance' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }\`}>
                            +{freelanceCount}
                          </span>
                        )}
                      </button>

                      {/* Вкладка: Гаражи */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('barn')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'barn'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs shrink-0"></i>
                        <span className="truncate">Гаражи</span>
                        {barnRemaining !== undefined && (
                          <span className={\`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black leading-none shrink-0 \${
                            extraTab === 'barn' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }\`}>
                            {barnRemaining} ост.
                          </span>
                        )}
                      </button>

                      {/* Вкладка: Контейнеры */}
                      <button
                        type="button"
                        onClick={() => setExtraTab('containers')}
                        className={\`h-10 sm:h-11 px-1.5 sm:px-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 border shadow-sm \${
                          extraTab === 'containers'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-amber-500/20'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700/60 text-slate-300'
                        }\`}
                      >
                        <i className="fa-solid fa-ship text-xs shrink-0"></i>
                        <span className="truncate">Контейнеры</span>
                      </button>

                    </nav>
                  </div>`;

if (oldHeaderRegex.test(content)) {
  content = content.replace(oldHeaderRegex, newHeader.replace(/\r?\n/g, newline));
  console.log('✓ Successfully replaced ExtraIncomeModal header with 2-tier layout');
} else {
  console.error('❌ Could not match oldHeaderRegex');
  process.exit(1);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('New file length:', content.length);
