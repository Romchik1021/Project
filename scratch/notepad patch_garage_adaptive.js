const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Добавляем стейт мобильного режима рядом с selectedGarageCarId
if (!code.includes('mobileGarageDetailOpen')) {
  const stateMarker = 'const [selectedGarageCarId, setSelectedGarageCarId] = useState(null);';
  if (code.includes(stateMarker)) {
    code = code.replace(
      stateMarker,
      `const [selectedGarageCarId, setSelectedGarageCarId] = useState(null);\n      const [mobileGarageDetailOpen, setMobileGarageDetailOpen] = useState(false);`
    );
    console.log('✅ 1. Стейт mobileGarageDetailOpen добавлен');
  } else {
    console.error('❌ Не найден маркер selectedGarageCarId');
  }
}

// 2. Повышаем брейкпоинт сплит-экрана с md: (768px) до lg: (1024px)
// Теперь две колонки рядом будут включаться только на реальных планшетах, раскладушках и ПК
const splitRegex = /flex-1 flex flex-col md:flex-row overflow-hidden fold-split-screen/;
if (splitRegex.test(code)) {
  code = code.replace(splitRegex, 'flex-1 flex flex-col lg:flex-row overflow-hidden fold-split-screen');
  console.log('✅ 2. Контейнер гаража переведён на lg: брейкпоинт');
}

// 3. Левая колонка (список авто): на мобилках скрывается, если открыт верстак
const leftColRegex = /<div className="w-full md:w-\[440px\][^"]*flex flex-col border-r border-slate-800 shrink-0 h-full overflow-hidden">/;
if (leftColRegex.test(code)) {
  code = code.replace(
    leftColRegex,
    '<div className={`w-full lg:w-[440px] xl:w-[500px] flex-col border-r border-slate-800 shrink-0 h-full overflow-hidden ${mobileGarageDetailOpen ? "hidden lg:flex" : "flex"}`}>\n                        {/* Список карточек в гараже */}'
  );
  console.log('✅ 3. Левая колонка адаптирована под Master-Detail');
}

// 4. Клик по карточке авто: активируем открытие верстака на мобилке
const cardClickRegex = /(sfx\.playTap\(\);\s*setSelectedGarageCarId\(car\.id\);)/;
if (cardClickRegex.test(code)) {
  code = code.replace(cardClickRegex, '$1 setMobileGarageDetailOpen(true);');
  console.log('✅ 4. Клик по авто теперь открывает верстак на весь экран');
}

// 5. Правая колонка: адаптивная видимость + кнопка «Назад к автопарку» на смартфонах
const rightColRegex = /<div className="hidden md:flex flex-1 flex-col bg-slate-950\/40 overflow-y-auto p-4 custom-scrollbar">/;
if (rightColRegex.test(code)) {
  const newRightCol = `<div className={\`flex-1 flex-col bg-slate-950/40 overflow-y-auto p-3 sm:p-4 custom-scrollbar w-full \${mobileGarageDetailOpen ? 'flex' : 'hidden lg:flex'}\`}>
                        {/* Кнопка возврата к списку авто на мобилках */}
                        <div className="lg:hidden mb-2.5">
                          <button
                            type="button"
                            onClick={() => setMobileGarageDetailOpen(false)}
                            className="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-800 text-sky-400 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md"
                          >
                            <i className="fa-solid fa-arrow-left"></i>
                            <span>Назад к автопарку</span>
                          </button>
                        </div>`;
  code = code.replace(rightColRegex, newRightCol);
  console.log('✅ 5. Правая колонка адаптирована и добавлена кнопка возврата');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('💾 Изменения записаны в index.html');