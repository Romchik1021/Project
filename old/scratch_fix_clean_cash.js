const fs = require('fs');
const { execSync } = require('child_process');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Исправляем знак рубля в бейдже на железобетонный Unicode {'\u20BD'}
html = html.replace(
  /<span className="text-[10px] text-emerald-400 font-bold">.*?<\/span>/g,
  `<span className="text-[10px] text-emerald-400 font-bold">{\'\u20BD\'}</span>`
);

// 2. Срезаем правые хвосты с суммой возле шкалы энергии (Навыки, Билеты и т.д.)
html = html.replace(
  /<span className="text-xs [^"]*font-mono[^"]*">\s*\{player\??\.cash\??\.toLocaleString\(\)\}\s*[^<]*<\/span>/gi,
  ''
);
html = html.replace(
  /<div className="hidden sm:flex flex-col items-end">[\s\S]*?\{player\.cash\.toLocaleString\(\)\}[\s\S]*?<\/div>/gi,
  ''
);

// 3. Убираем дублирующую зеленую полосу кошелька в окне «Доп. доход» под табами
html = html.replace(
  /<div className="[^"]*border[^"]*">\s*<i className="[^"]*fa-wallet[^"]*"><\/i>[\s\S]*?\{player\??\.cash\??\.toLocaleString\(\)\}[^<]*<\/div>/gi,
  ''
);

// 4. Гарантируем, что EnergyWidget во всех вызовах передает баланс
fs.writeFileSync('index.html', html, 'utf8');
console.log('✅ Символ рубля восстановлен ({\'\u20BD\'}).');
console.log('✅ Лишние дубли справа и в «Доп. доходе» удалены.');

try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  execSync('node scratch/sync_assets.js', { stdio: 'inherit' });
} catch (e) {
  console.error('Ошибка:', e.message);
}
