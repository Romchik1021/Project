const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// Determine newline style
const isCRLF = content.includes('\r\n');
const nl = isCRLF ? '\r\n' : '\n';

// 1. UPDATE buildContainerCarInstance
const priceBlockRegex = /let price;\s*if\s*\(overridePrice !== null\)\s*\{[\s\S]*?price = Math\.round\(ticketPrice \* template\.mult\);\s*\}/;
const newPriceBlock = `let price;
      if (overridePrice !== null) {
        price = Math.min(4500000, overridePrice);
      } else if (outcomeType === 'jackpot') {
        price = Math.min(4500000, Math.round(ticketPrice * Math.min(2.80, template.mult || 2.5)));
      } else {
        price = Math.min(4500000, Math.round(ticketPrice * (template.mult || 1.0)));
      }`;

if (priceBlockRegex.test(content)) {
  content = content.replace(priceBlockRegex, newPriceBlock);
  console.log('✓ Updated price calculation in buildContainerCarInstance (max 4.5M)');
} else {
  console.warn('priceBlockRegex did not match');
}

// Ensure finalVal in buildContainerCarInstance never exceeds 4.5M
const finalValRegex = /const finalVal = price \+ \(trunkLoot \? trunkLoot\.value : 0\);/;
if (finalValRegex.test(content)) {
  content = content.replace(finalValRegex, 'const finalVal = Math.min(4500000, price + (trunkLoot ? trunkLoot.value : 0));');
  console.log('✓ Clamped finalVal to 4.5M in buildContainerCarInstance');
}

// 2. UPDATE GARAGE AUCTION CARS (jackpotCars)
const jackpotRegex = /const jackpotCars = \[\s*\{\s*make:\s*'Ubermacht',\s*model:\s*'W3 E30 1990'[\s\S]*?desc: 'Настоящий американский маслкар с V8![\s\S]*?\}\s*\];/;
const newJackpotCars = `const jackpotCars = [
              { make: 'Ubermacht', model: 'W3 E30 1990', year: 1990, price: 1850000, desc: 'Коллекционная классика баварского инжиниринга. Идеальный салон и легендарный кузов!' },
              { make: 'Benefactor', model: 'S-series W140', year: 1996, price: 1950000, desc: 'Знаменитый пятилитровый «Кабан» на коже и двойных стёклах! 18 лет стоял в чехле под консервацией!' },
              { make: 'Karin', model: 'Superia A80', year: 1997, price: 2150000, desc: 'Легендарная твин-турбо ракета из Японии! Заводской спойлер, тарга, сухой гараж спас кузов от коррозии!' },
              { make: 'Vzlet', model: 'Classic 07', year: 1984, price: 280000, desc: 'Экспортный люкс в заводской упаковке СССР! Пробег всего 850 км, нетронутый хром и красный велюр!' },
              { make: 'Vulcar', model: 'Ingot 240GL', year: 1988, price: 750000, desc: 'Неубиваемый шведский универсал из гаража иностранного консульства! Родное ЛКП и велюровый салон.' },
              { make: 'Bravado', model: 'Gauntlet Classic 1970', year: 1970, price: 1450000, desc: 'Настоящий американский маслкар с V8! Завезен моряком в 80-х и укрыт брезентом на 35 лет!' }
            ];`;

if (jackpotRegex.test(content)) {
  content = content.replace(jackpotRegex, newJackpotCars);
  console.log('✓ Updated garage auction jackpotCars');
} else {
  console.warn('jackpotRegex did not match');
}

// 3. UPDATE BUYER ARCHETYPES (Nikita & Arkadiy budgets)
const nikitaRegex = /\{\s*name:\s*'Никита \(Золотая молодёжь \/ Мажор\)',\s*type:\s*'major',[\s\S]*?motive: 'Ищет броский суперкар для тусовок и понтов',[\s\S]*?greeting: `«Салют![\s\S]*?`\s*\}/;
const newNikita = `{
            name: 'Никита (Золотая молодёжь / Мажор)',
            type: 'major',
            minBudget: 2500000,
            maxBudget: 70000000,
            allowedCategories: ['sport', 'luxury', 'premium'],
            offer: Math.round(safeAskingBase * 0.97),
            patience: 4,
            motive: 'Ищет броский суперкар для тусовок и понтов с бюджетом до 70 млн ₽',
            preference: 'Звук выхлопа, эксклюзивные колеса, дерзкий вид',
            risk: 'Уйдёт, если машина покажется блеклой',
            greeting: \`«Салют! Аппарат просто пушка, выглядит люто. Если выхлоп звучит как надо и состояние огонь — переведу деньги хоть сейчас.»\`
          }`;

if (nikitaRegex.test(content)) {
  content = content.replace(nikitaRegex, newNikita);
  console.log('✓ Updated Nikita buyer archetype (maxBudget 70 000 000 ₽)');
} else {
  console.warn('nikitaRegex did not match');
}

const arkadiyRegex = /\{\s*name:\s*'Аркадий Борисович \(Солидный инвестор\)',\s*type:\s*'vip',[\s\S]*?minBudget:\s*4000000,[\s\S]*?allowedCategories:\s*\[[^\]]+\][\s\S]*?greeting:\s*`«Добрый день\.[\s\S]*?`\s*\}/;
const newArkadiy = `{
            name: 'Аркадий Борисович (Солидный инвестор)',
            type: 'vip',
            minBudget: 4000000,
            maxBudget: 75000000,
            allowedCategories: ['business', 'premium', 'luxury'],
            offer: Math.round(safeAskingBase * 0.99),
            patience: 3,
            motive: 'Обновляет личный представительский автопарк с бюджетом до 75 млн ₽',
            preference: 'Максимальный комфорт, идеальный статус, только оригинальное ТО',
            risk: 'Категорически не приемлет перекупские уловки и обман',
            greeting: \`«Добрый день. Интересует ваш представительский \${car.fullName}. Если юридически безупречен и обслужен по высшему разряду — мой водитель подъедет на оформление.»\`
          }`;

if (arkadiyRegex.test(content)) {
  content = content.replace(arkadiyRegex, newArkadiy);
  console.log('✓ Updated Arkadiy buyer archetype (maxBudget 75 000 000 ₽)');
} else {
  console.warn('arkadiyRegex did not match');
}

// 4. UPDATE DEPOSIT AMOUNT CALCULATION (Exactly 5% of deal price)
content = content.replace(
  /const depositAmount = Math\.max\(10000, Math\.round\(\(currentCarPrice \* 0\.05\) \/ 10000\) \* 10000\);/g,
  'const depositAmount = Math.max(10000, Math.round((currentCarPrice * 0.05) / 1000) * 1000);'
);
content = content.replace(
  /const fallbackDeposit = Math\.max\(10000, Math\.round\(\(currentCarPrice \* 0\.05\) \/ 10000\) \* 10000\);/g,
  'const fallbackDeposit = Math.max(10000, Math.round((currentCarPrice * 0.05) / 1000) * 1000);'
);
console.log('✓ Updated deposit calculations to exact 5% rounded to 1,000 ₽');

// 5. ADD DYNAMIC PRICE SLIDER IN GARAGE WORKSTATION
const garagePriceInputRegex = /(<div className="flex items-center gap-2">\s*<input\s*type="number"\s*value=\{targetCar\.customSellingPrice !== undefined \? targetCar\.customSellingPrice : ''\})/g;

const sliderBlock = `{/* Динамический интерактивный слайдер цены продажи (от 70% до максимальной наценки тира) */}
                        <div className="space-y-1 py-1">
                          <input
                            type="range"
                            min={analysis.minSellFloor}
                            max={analysis.maxAllowedRub}
                            step={analysis.maxAllowedRub > 20000000 ? 500000 : (analysis.maxAllowedRub > 2000000 ? 50000 : 5000)}
                            value={Math.min(analysis.maxAllowedRub, Math.max(analysis.minSellFloor, Number(sellingPrice) || analysis.minSellFloor))}
                            onChange={(e) => updateGarageCustomPrice(targetCar.id, Number(e.target.value))}
                            className="w-full accent-amber-400 h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>{analysis.minSellFloor.toLocaleString()} ₽ (70% Мин)</span>
                            <span className="text-amber-400 font-bold">{Math.round((targetCar.currentValue || targetCar.marketValue || 0)).toLocaleString()} ₽ (Рынок)</span>
                            <span>{analysis.maxAllowedRub.toLocaleString()} ₽ (Макс)</span>
                          </div>
                        </div>
                        $1`;

if (garagePriceInputRegex.test(content)) {
  content = content.replace(garagePriceInputRegex, sliderBlock);
  console.log('✓ Added dynamic price slider to Garage Workstation');
} else {
  console.warn('garagePriceInputRegex did not match');
}

// 6. SAVE UPDATED index.html
fs.writeFileSync(indexPath, content, 'utf8');
console.log('✓ Successfully saved updated index.html, new length:', content.length);
