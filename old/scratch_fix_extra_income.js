const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// 1. Home button: «Доп. доход»
content = content.replace(
  /<button\s+type="button"\s+onClick=\{\(\)\s*=>\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\)\}\s+className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">/g,
  '<button type="button" onClick={() => { sfx?.playTap?.(); setShowExtraIncomeModal(true); }} className="flex flex-col items-center justify-center text-center gap-1 w-full group transition active:scale-95">'
);

// 2. navigateToApp freelance orders
content = content.replace(
  /setIncomeTab\('freelance'\);\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);\s*return;/g,
  "setIncomeTab('freelance'); setShowExtraIncomeModal(true); return;"
);

// 3. navigateToApp extra income
content = content.replace(
  /if\s*\(\s*app\s*===\s*'extraIncome'\s*\|\|\s*app\s*===\s*'extra_income'\s*\)\s*\{\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);\s*return;\s*\}/g,
  "if (app === 'extraIncome' || app === 'extra_income') { setShowExtraIncomeModal(true); return; }"
);

// 4. Containers and auctions callbacks
content = content.replace(
  /setIncomeTab\('containers'\);\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);/g,
  "setIncomeTab('containers'); setShowExtraIncomeModal(true);"
);

fs.writeFileSync('index.html', content, 'utf8');
console.log('✅ «Доп. доход» button and navigation restored successfully!');
