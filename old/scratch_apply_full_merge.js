const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const hasCrlf = content.includes('\r\n');
const eol = hasCrlf ? '\r\n' : '\n';

function toSystemEol(str) {
  return str.replace(/\r?\n/g, eol);
}

// 1. CSS font-mono override
const oldCss = toSystemEol(`    .mono {
      font-family: 'JetBrains Mono', monospace;
    }`);

const newCss = toSystemEol(`    .font-mono,
    .mono,
    [class*="font-mono"] {
      font-family: 'JetBrains Mono', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif !important;
    }

    .ruble-sign {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif !important;
      font-weight: inherit;
    }`);

if (content.includes(oldCss)) {
  content = content.replace(oldCss, newCss);
  console.log('✅ CSS font-mono override applied');
} else {
  console.log('ℹ️ CSS font-mono already updated');
}

// 2. formatCompactNumber
const oldCompact = toSystemEol(`    function formatCompactNumber(value) {
      return new Intl.NumberFormat('ru-RU', {
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(Number(value) || 0);
    }`);

const newCompact = toSystemEol(`    function formatCompactNumber(value) {
      const num = Number(value) || 0;
      const abs = Math.abs(num);
      const sign = num < 0 ? '-' : '';
      if (abs >= 1000000000) {
        return sign + (abs / 1000000000).toFixed(1).replace(/\\.0$/, '') + 'B';
      }
      if (abs >= 1000000) {
        return sign + (abs / 1000000).toFixed(1).replace(/\\.0$/, '') + 'M';
      }
      if (abs >= 1000) {
        if (abs >= 100000) return sign + Math.round(abs / 1000) + 'k';
        return sign + (abs / 1000).toFixed(1).replace(/\\.0$/, '') + 'k';
      }
      return sign + abs.toLocaleString('ru-RU');
    }`);

if (content.includes(oldCompact)) {
  content = content.replace(oldCompact, newCompact);
  console.log('✅ formatCompactNumber applied');
} else {
  console.log('ℹ️ formatCompactNumber already updated');
}

// 3. EnergyWidget cash badge
const oldCashBlock = toSystemEol(`          {/* Деньги игрока (как в Билетах) */}
          {showCash && (
            <span className="text-xs text-slate-400 font-mono font-bold hidden sm:inline">{(player?.cash || 0).toLocaleString()} ₽</span>
          )}`);

const newCashBlock = toSystemEol(`          {/* Баланс денег игрока на всех окнах */}
          <div 
            id="energy-unified-cash-badge"
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
            title={\`Баланс: \${((player?.cash ?? 0)).toLocaleString('ru-RU')} ₽\`}
          >
            <span>{formatCompactNumber(player?.cash ?? 0)}</span>
            <span className="text-[10px] text-emerald-400 font-bold font-sans">₽</span>
          </div>`);

if (content.includes(oldCashBlock)) {
  content = content.replace(oldCashBlock, newCashBlock);
  console.log('✅ EnergyWidget unified cash badge applied');
} else {
  console.log('ℹ️ EnergyWidget cash badge already updated');
}

// 4. Garage main header EnergyWidget
const oldGarageBar = toSystemEol(`                    {/* Заметный виджет энергии */}
                    <div className="z-10 flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-mono font-bold hidden sm:inline">{player.cash.toLocaleString()} ₽</span>
                      <div
                        onClick={() => setEnergyStatementState?.({ isOpen: true, day: 'all' })}
                        className="flex flex-col items-end cursor-pointer group"
                        title="Нажмите для просмотра выписки по энергии"
                      >
                        <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300 font-mono">
                          <i className="fa-solid fa-bolt text-amber-400 text-[10px] animate-pulse"></i>
                          <span>{player.energy} / {player.maxEnergy || 100}</span>
                        </div>
                        <div className="w-16 sm:w-20 bg-slate-950 border border-slate-700/80 rounded-full h-2 p-0.5 overflow-hidden shadow-inner mt-0.5">
                          <div
                            className="bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                            style={{ width: \`\${Math.min(100, Math.max(0, (player.energy / (player.maxEnergy || 100)) * 100))}%\` }}
                          ></div>
                        </div>
                      </div>
                    </div>`);

const newGarageBar = toSystemEol(`                    {/* Заметный виджет энергии и баланса */}
                    <div className="z-10 flex items-center gap-2">
                      <EnergyWidget showCash={true} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState?.({ isOpen: true, day: 'all' })} />
                    </div>`);

if (content.includes(oldGarageBar)) {
  content = content.replace(oldGarageBar, newGarageBar);
  console.log('✅ Garage header unified EnergyWidget applied');
} else {
  console.log('ℹ️ Garage header EnergyWidget already updated');
}

// 5. Default settings: compactNumbers: true
const oldSettings = toSystemEol(`        showHints: true,
        compactNumbers: false,`);
const newSettings = toSystemEol(`        showHints: true,
        compactNumbers: true,`);
if (content.includes(oldSettings)) {
  content = content.replace(oldSettings, newSettings);
  console.log('✅ Default settings compactNumbers: true applied');
} else {
  console.log('ℹ️ Settings already updated');
}

// 6. Transport modal balance
const oldTransport = toSystemEol(`<span className={player.cash >= fuelCost ? 'text-emerald-400' : 'text-rose-400 font-bold'}>
                          {player.cash.toLocaleString()} ₽
                        </span>`);
const newTransport = toSystemEol(`<span className={player.cash >= fuelCost ? 'text-emerald-400' : 'text-rose-400 font-bold'} title={\`\${player.cash.toLocaleString('ru-RU')} ₽\`}>
                          {settings.compactNumbers ? formatCompactNumber(player.cash) : player.cash.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                        </span>`);
if (content.includes(oldTransport)) {
  content = content.replace(oldTransport, newTransport);
  console.log('✅ Transport modal balance applied');
}

// 7. Home hub balance
const oldHomeBalance = toSystemEol(`<div className="text-sm sm:text-base font-black font-mono text-emerald-400 truncate">
                              {(player.cash || 0).toLocaleString()} ₽
                            </div>`);
const newHomeBalance = toSystemEol(`<div className="text-sm sm:text-base font-black font-mono text-emerald-400 truncate" title={\`\${(player.cash || 0).toLocaleString('ru-RU')} ₽\`}>
                              {settings.compactNumbers ? formatCompactNumber(player.cash || 0) : (player.cash || 0).toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                            </div>`);
if (content.includes(oldHomeBalance)) {
  content = content.replace(oldHomeBalance, newHomeBalance);
  console.log('✅ Home hub balance applied');
}

// 8. Home hub daily deal profit
const oldDailyProfit = toSystemEol(`<div className={\`text-sm sm:text-base font-black font-mono truncate \${(dailyStats?.dealProfit || 0) >= 0 ? 'text-sky-400' : 'text-rose-400'}\`}>
                              {(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}{(dailyStats?.dealProfit || 0).toLocaleString()} ₽
                            </div>`);
const newDailyProfit = toSystemEol(`<div className={\`text-sm sm:text-base font-black font-mono truncate \${(dailyStats?.dealProfit || 0) >= 0 ? 'text-sky-400' : 'text-rose-400'}\`} title={\`\${(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}\${(dailyStats?.dealProfit || 0).toLocaleString('ru-RU')} ₽\`}>
                              {(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}{settings.compactNumbers ? formatCompactNumber(dailyStats?.dealProfit || 0) : (dailyStats?.dealProfit || 0).toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                            </div>`);
if (content.includes(oldDailyProfit)) {
  content = content.replace(oldDailyProfit, newDailyProfit);
  console.log('✅ Home hub daily profit applied');
}

// 9. Bank screen balance and total profit
const oldBankCard = toSystemEol(`<div className="text-2xl font-black text-white font-mono bank-balance">{player.cash.toLocaleString()} ₽</div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
                        <span>Чистая прибыль за всё время:</span>
                        <strong className="text-sky-400 font-mono bank-profit">+{player.totalProfit.toLocaleString()} ₽</strong>
                      </div>`);
const newBankCard = toSystemEol(`<div className="text-2xl font-black text-white font-mono bank-balance" title={\`\${player.cash.toLocaleString('ru-RU')} ₽\`}>
                        {settings.compactNumbers ? formatCompactNumber(player.cash) : player.cash.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
                        <span>Чистая прибыль за всё время:</span>
                        <strong className="text-sky-400 font-mono bank-profit" title={\`+\${player.totalProfit.toLocaleString('ru-RU')} ₽\`}>
                          +{settings.compactNumbers ? formatCompactNumber(player.totalProfit) : player.totalProfit.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                        </strong>
                      </div>`);
if (content.includes(oldBankCard)) {
  content = content.replace(oldBankCard, newBankCard);
  console.log('✅ Bank balance & profit applied');
}

// 10. Bank transactions
const oldBankTx = toSystemEol(`<div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`}>
                                {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ₽
                              </div>`);
const newBankTx = toSystemEol(`<div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`} title={\`\${tx.type === 'income' ? '+' : '-'}\${tx.amount.toLocaleString('ru-RU')} ₽\`}>
                                {tx.type === 'income' ? '+' : '-'}{settings.compactNumbers ? formatCompactNumber(tx.amount) : tx.amount.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                              </div>`);
if (content.includes(oldBankTx)) {
  content = content.replace(oldBankTx, newBankTx);
  console.log('✅ Bank transactions compact applied');
}

// 11. Footer version line
content = content.replace(
  /Барыга:\s*Автоимперия\s*<span className="font-mono text-slate-400 font-bold">v[^<]+<\/span>/g,
  'Барыга: Автоимперия <span className="font-mono text-slate-400 font-bold">v1.0.5 (Сборка 111)</span>'
);
console.log('✅ Version 1.0.5 (111) applied to footer');

fs.writeFileSync('index.html', content, 'utf8');
console.log('🎉 Full merge complete!');
