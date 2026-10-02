const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexHtmlPath, 'utf8');

console.log('Original content length:', content.length);

function toCRLF(str) {
  return str.replace(/\r?\n/g, '\r\n');
}

function replaceExact(oldStr, newStr, label) {
  const target = toCRLF(oldStr);
  const replacement = toCRLF(newStr);
  if (!content.includes(target)) {
    throw new Error(`Target not found for: ${label}`);
  }
  content = content.replace(target, replacement);
  console.log(`✓ Replaced: ${label}`);
}

// 1. Early save migration seller name (line 6154)
replaceExact(
  "name: c.isContainerCar ? 'Таможенный терминал' : (c.specialTag?.includes('Гараж') ? 'ГСК «Кот в мешке»' : 'Владелец'),",
  "name: c.isContainerCar ? 'Таможенный терминал' : (c.specialTag?.includes('Гараж') ? 'Аукцион «Кот в мешке»' : 'Владелец'),",
  'Early migration seller name'
);

// 2. Default seller in garage car generation (line 9188)
replaceExact(
  "            name: 'ГСК «Кот в мешке»',",
  "            name: 'Аукцион «Кот в мешке»',",
  'Default barn seller name'
);

// 3. gskNames array (lines 9267-9271)
const oldGskNames = `        const gskNames = [
          'ГСК «Северный»', 'ГСК «Автолюбитель-4»', 'ГСК «Лада»', 'ГСК «Сибиряк»',
          'ГСК «Восход-92»', 'ГСК «Взлёт»', 'ГСК «Стрела»', 'ГСК «Космос»',
          'ГСК «Металлист»', 'ГСК «Жигули»', 'ГСК «Радуга»', 'ГСК «Электрон»', 'ГСК «Шинник»'
        ];`;

const newGskNames = `        const gskNames = [
          'Кооператив «Северный»', 'Кооператив «Автолюбитель-4»', 'Кооператив «Лада»', 'Кооператив «Сибиряк»',
          'Кооператив «Восход-92»', 'Кооператив «Взлёт»', 'Кооператив «Стрела»', 'Кооператив «Космос»',
          'Кооператив «Металлист»', 'Кооператив «Жигули»', 'Кооператив «Радуга»', 'Кооператив «Электрон»', 'Кооператив «Шинник»'
        ];`;

replaceExact(oldGskNames, newGskNames, 'gskNames array');

// 4. Ded Pakhom rival name (line 9282)
replaceExact(
  "{ name: 'Дед Пахом (Председатель ГСК)', maxBudget: startPrice + 22000 + Math.floor(Math.random() * 20000), aggression: 0.50 }",
  "{ name: 'Дед Пахом (Председатель кооператива)', maxBudget: startPrice + 22000 + Math.floor(Math.random() * 20000), aggression: 0.50 }",
  'Ded Pakhom title'
);

// 5. Moto loot description (line 10255)
replaceExact(
  "desc: 'Под старым брезентом обнаружен легендарный советский спортбайк-одиночка с японским карбюратором Mikuni! Коллекционер мотоклассики выкупил его прямо у ворот ГСК.'",
  "desc: 'Под старым брезентом обнаружен легендарный советский спортбайк-одиночка с японским карбюратором Mikuni! Коллекционер мотоклассики выкупил его прямо у ворот гаражей.'",
  'Moto loot description'
);

// 6. Push notification on instant sale (line 10381)
replaceExact(
  "showPush('Продано на месте!', `Перекупы у ворот ГСК выкупили авто за ${instantCash.toLocaleString()} ₽ наличными!`);",
  "showPush('Продано на месте!', `Перекупы у ворот гаражей выкупили авто за ${instantCash.toLocaleString()} ₽ наличными!`);",
  'Instant sale push toast'
);

// 7. Garage car seller fallback (line 10954)
replaceExact(
  "name: car.isContainerCar ? 'Таможенный терминал' : (car.specialTag?.includes('Гараж') ? 'ГСК «Кот в мешке»' : 'Владелец'),",
  "name: car.isContainerCar ? 'Таможенный терминал' : (car.specialTag?.includes('Гараж') ? 'Аукцион «Кот в мешке»' : 'Владелец'),",
  'Garage car seller fallback'
);

// 8. Extra income tab button (lines 22616-22625)
const oldIncomeTabBtn = `                      {/* 2. Гаражи (ГСК) */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'barn'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-900/40 font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs"></i>
                        <span>Гаражи (ГСК)</span>`;

const newIncomeTabBtn = `                      {/* 2. Гаражи */}
                      <button
                        onClick={() => { sfx.playTap(); setIncomeTab('barn'); }}
                        className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 \${incomeTab === 'barn'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-900/40 font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }\`}
                      >
                        <i className="fa-solid fa-warehouse text-xs"></i>
                        <span>Гаражи</span>`;

replaceExact(oldIncomeTabBtn, newIncomeTabBtn, 'Income tab button');

// 9. Extra income barn tab comment and title (lines 22776-22794)
replaceExact(
  "{/* ВКЛАДКА 2: 🏠 ГАРАЖИ (ГСК / «КОТ В МЕШКЕ») */}",
  "{/* ВКЛАДКА 2: 🏠 ГАРАЖИ («КОТ В МЕШКЕ») */}",
  'Income barn tab comment'
);

replaceExact(
  "{/* Баннер ГСК */}",
  "{/* Баннер торгов гаражей */}",
  'Barn banner comment'
);

replaceExact(
  '<h2 className="text-sm font-black text-white">Торги ГСК «Кот в мешке»</h2>',
  '<h2 className="text-sm font-black text-white">Торги «Кот в мешке»</h2>',
  'Barn tab title'
);

// 10. Action button to start auction (line 22912)
replaceExact(
  "<span>Начать торги в ГСК (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>",
  "<span>Начать торги (Бокс #{todayBarnCount + 1}{todayBarnCount === 1 ? ' • Надбавка x1.6' : ''})</span>",
  'Action button start auction'
);

// 11. Modal header subtitle (line 24166)
replaceExact(
  '<p className="text-[10px] text-amber-400 font-medium">Аукцион брошенных гаражей ГСК</p>',
  '<p className="text-[10px] text-amber-400 font-medium">Аукцион брошенных гаражей</p>',
  'Modal header subtitle'
);

// 12. Cutting lock animation text (line 24338)
replaceExact(
  '<p className="text-xs text-slate-400 mt-1">Искры летят во все стороны! Скрипят тяжелые ворота ГСК...</p>',
  '<p className="text-xs text-slate-400 mt-1">Искры летят во все стороны! Скрипят тяжелые ворота гаражей...</p>',
  'Cutting lock text'
);

// Verify that no other instances of 'ГСК' or 'гск' remain
const remainingMatches = content.match(/гск/gi);
if (remainingMatches && remainingMatches.length > 0) {
  throw new Error(`Unexpected remaining occurrences of гск found: ${remainingMatches.length}`);
}
console.log('✓ All occurrences of ГСК successfully eliminated!');

fs.writeFileSync(indexHtmlPath, content, 'utf8');
console.log('✓ index.html successfully written (length:', content.length, ')');
