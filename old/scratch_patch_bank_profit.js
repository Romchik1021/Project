const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const hasCrlf = content.includes('\r\n');
const eol = hasCrlf ? '\r\n' : '\n';

function toSystemEol(str) {
  return str.replace(/\r?\n/g, eol);
}

// 1. In formatPrice make K -> k
content = content.replace(
  "return `${(num / 1000).toFixed(0)}K ₽`;",
  "return `${(num / 1000).toFixed(0)}k ₽`;"
);

// 2. Bank total profit use formatPrice
content = content.replace(
  '<strong className="text-sky-400 font-mono bank-profit">+{player.totalProfit.toLocaleString()} ₽</strong>',
  '<strong className="text-sky-400 font-mono bank-profit" title={`+${player.totalProfit.toLocaleString(\'ru-RU\')} ₽`}>+{formatPrice(player.totalProfit)}</strong>'
);

// 3. Bank transaction history use formatPrice
const oldTx = toSystemEol(`                              <div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`}>
                                {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ₽
                              </div>`);
const newTx = toSystemEol(`                              <div className={\`font-mono font-black text-xs \${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}\`} title={\`\${tx.type === 'income' ? '+' : '-'}\${tx.amount.toLocaleString('ru-RU')} ₽\`}>
                                {tx.type === 'income' ? '+' : '-'}{formatPrice(tx.amount)}
                              </div>`);
if (content.includes(oldTx)) {
  content = content.replace(oldTx, newTx);
  console.log('✅ Bank history formatPrice applied');
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('✅ Bank profit and history updated with formatPrice');
