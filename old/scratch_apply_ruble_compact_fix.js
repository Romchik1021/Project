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

if (!content.includes(oldCss)) {
  console.error('Could not find oldCss');
  process.exit(1);
}
content = content.replace(oldCss, newCss);

// 2. formatCompactNumber function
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

if (!content.includes(oldCompact)) {
  console.error('Could not find oldCompact');
  process.exit(1);
}
content = content.replace(oldCompact, newCompact);

// 3. EnergyWidget cash badge: put ruble sign after amount, use formatCompactNumber
const badgeMatch = content.match(/id="energy-unified-cash-badge"[\s\S]*?<\/div>/);
if (!badgeMatch) {
  console.error('Could not find energy-unified-cash-badge');
  process.exit(1);
}

const oldBadge = badgeMatch[0];
const newBadge = toSystemEol(`id="energy-unified-cash-badge"
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
            title={\`Баланс: \${((player?.cash ?? 0)).toLocaleString('ru-RU')} ₽\`}
          >
            <span>{formatCompactNumber(player?.cash ?? 0)}</span>
            <span className="text-[10px] text-emerald-400 font-bold font-sans">₽</span>
          </div>`);

content = content.replace(oldBadge, newBadge);

// 4. Default settings: compactNumbers: true
const oldSettings = toSystemEol(`        showHints: true,
        compactNumbers: false,`);
const newSettings = toSystemEol(`        showHints: true,
        compactNumbers: true,`);
if (!content.includes(oldSettings)) {
  console.error('Could not find oldSettings');
  process.exit(1);
}
content = content.replace(oldSettings, newSettings);

// 5. Line 17677 Transport modal balance
const oldTransport = toSystemEol(`<span className={player.cash >= fuelCost ? 'text-emerald-400' : 'text-rose-400 font-bold'}>
                          {player.cash.toLocaleString()} ₽
                        </span>`);
const newTransport = toSystemEol(`<span className={player.cash >= fuelCost ? 'text-emerald-400' : 'text-rose-400 font-bold'} title={\`\${player.cash.toLocaleString('ru-RU')} ₽\`}>
                          {settings.compactNumbers ? formatCompactNumber(player.cash) : player.cash.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                        </span>`);
if (!content.includes(oldTransport)) {
  console.error('Could not find oldTransport');
  process.exit(1);
}
content = content.replace(oldTransport, newTransport);

// 6. Line 21508 Home hub balance
const oldHomeBalance = toSystemEol(`<div className="text-sm sm:text-base font-black font-mono text-emerald-400 truncate">
                              {(player.cash || 0).toLocaleString()} ₽
                            </div>`);
const newHomeBalance = toSystemEol(`<div className="text-sm sm:text-base font-black font-mono text-emerald-400 truncate" title={\`\${(player.cash || 0).toLocaleString('ru-RU')} ₽\`}>
                              {settings.compactNumbers ? formatCompactNumber(player.cash || 0) : (player.cash || 0).toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                            </div>`);
if (!content.includes(oldHomeBalance)) {
  console.error('Could not find oldHomeBalance');
  process.exit(1);
}
content = content.replace(oldHomeBalance, newHomeBalance);

// 7. Line 21520 Home hub daily deal profit
const oldDailyProfit = toSystemEol(`<div className={\`text-sm sm:text-base font-black font-mono truncate \${(dailyStats?.dealProfit || 0) >= 0 ? 'text-sky-400' : 'text-rose-400'}\`}>
                              {(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}{(dailyStats?.dealProfit || 0).toLocaleString()} ₽
                            </div>`);
const newDailyProfit = toSystemEol(`<div className={\`text-sm sm:text-base font-black font-mono truncate \${(dailyStats?.dealProfit || 0) >= 0 ? 'text-sky-400' : 'text-rose-400'}\`} title={\`\${(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}\${(dailyStats?.dealProfit || 0).toLocaleString('ru-RU')} ₽\`}>
                              {(dailyStats?.dealProfit || 0) > 0 ? '+' : ''}{settings.compactNumbers ? formatCompactNumber(dailyStats?.dealProfit || 0) : (dailyStats?.dealProfit || 0).toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                            </div>`);
if (!content.includes(oldDailyProfit)) {
  console.error('Could not find oldDailyProfit');
  process.exit(1);
}
content = content.replace(oldDailyProfit, newDailyProfit);

// 8. Bank screen: balance and total profit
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
if (!content.includes(oldBankCard)) {
  console.error('Could not find oldBankCard');
  process.exit(1);
}
content = content.replace(oldBankCard, newBankCard);

// 9. Bank transactions
const oldBankTx = toSystemEol(`<div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`}>
                                {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ₽
                              </div>`);
const newBankTx = toSystemEol(`<div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`} title={\`\${tx.type === 'income' ? '+' : '-'}\${tx.amount.toLocaleString('ru-RU')} ₽\`}>
                                {tx.type === 'income' ? '+' : '-'}{settings.compactNumbers ? formatCompactNumber(tx.amount) : tx.amount.toLocaleString('ru-RU')} <span className="font-sans font-bold">₽</span>
                              </div>`);
if (!content.includes(oldBankTx)) {
  console.error('Could not find oldBankTx');
  process.exit(1);
}
content = content.replace(oldBankTx, newBankTx);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Successfully updated index.html with CRLF preservation');
