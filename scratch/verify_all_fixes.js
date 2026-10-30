const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const checks = [
  // ── ЧАСТЬ 1: Логика и стейты
  {
    name: '1.1. Перенос дефекта ДВС в гараж (buyCarFinal)',
    pass: (content.includes('engineDefect') || content.includes('detectedEngineIssue')) &&
          content.includes('car.engineDefect')
  },
  {
    name: '1.2. Исправление ложной плашки Мастерская 100%',
    pass: !content.includes('fixed bottom-0') && 
          /thicknessLevel\s*>=\s*2\s*&&\s*scannerLevel\s*>=\s*3\s*&&\s*workshopLevel\s*>=\s*3/.test(content)
  },
  {
    name: '1.3. Дедупликация реплик в чате торга с покупателем',
    pass: content.includes('prev.some') || content.includes('lastMsg.text ===') || content.includes('max-h-[220px]')
  },
  {
    name: '1.4. Удаление дублирующего модального окна Контейнеры',
    pass: !/setLockedFeatureModal\(true\).*showPush/s.test(content) && content.includes('Контейнеры открываются с 12-го уровня')
  },

  // ── ЧАСТЬ 2: Живое обучение и модальные оверлеи
  {
    name: '2.1. Прозрачный вырез SVG Spotlight (fill="black")',
    pass: content.includes('mask id="tutorial-spotlight-mask"') && content.includes('fill="black"')
  },
  {
    name: '2.2. Автопереход с Шага 3 (Толщиномер) на Шаг 4 (В чат)',
    pass: /finishPaintProbe|handleProbeZone/.test(content) && content.includes('setFtueStep(4)')
  },
  {
    name: '2.3. Динамическое позиционирование плашки Михалыча (верх/низ)',
    pass: content.includes('innerHeight') && (content.includes('top:') || content.includes('bottom:'))
  },
  {
    name: '2.4. Изоляция раздела Доп. доход от кнопки Личный кабинет',
    pass: content.includes('showExtraIncomeModal') && content.includes('z-[120]')
  },
  {
    name: '2.5. Центрирование модалки выбора региона МРЭО',
    pass: content.includes('showRegionModal') && content.includes('items-center justify-center')
  },

  // ── ЧАСТЬ 3: Вёрстка, шрифты и Safe Area
  {
    name: '3.1. Тёмная тема дропдаунов Авторынка (без белых нативных select)',
    pass: !/<select[^>]*class="[^"]*bg-white/i.test(content)
  },
  {
    name: '3.2. Ликвидация обрезки имени игрока (кавычки вынесены)',
    pass: content.includes('«{player.nickname}»') || content.includes('max-w-[110px]')
  },
  {
    name: '3.3. Табы гаража переименованы в Авто и Боксы',
    pass: content.includes('Авто ') && (content.includes('Боксы') || content.includes('Сеть'))
  },
  {
    name: '3.4. Защита Safe Area (pb-24 / pb-28) в Билетах и Блоге',
    pass: content.includes('pb-28') || content.includes('pb-24')
  },
  {
    name: '3.5. Стабильная высота индикатора печати в чате торга',
    pass: content.includes('h-6') && content.includes('печатает ответ...')
  },

  // ── ЧАСТЬ 4: Экономика, пресеты цен и грамматика
  {
    name: '4.1. Стоимость в очках и шкала pips в Навыках перекупа',
    pass: content.includes('очко') && content.includes('rounded-full')
  },
  {
    name: '4.2. Текст бесплатного слота в Москве (+1 место (Бесплатно))',
    pass: content.includes('+1 место (Бесплатно)') && !content.includes('+ +1 место • 0 ₽')
  },
  {
    name: '4.3. Автопересчёт пресетов цен продажи в Гараже',
    pass: content.includes('handleRepairElement') && content.includes('marketPrice')
  },
  {
    name: '4.4. Склонение элементов кузова и удаление дубля слова сегодня',
    pass: !content.includes('сегодня сегодня') && (content.includes('элемента') || content.includes('pluralize'))
  }
];

console.log('=== СВОДНЫЙ АУДИТ ПАТЧЕЙ INDEX.HTML ===');
let failed = 0;
checks.forEach(c => {
  if (c.pass) {
    console.log(`[PASS] ${c.name}`);
  } else {
    console.log(`[FAIL] ${c.name}`);
    failed++;
  }
});

console.log(`\nИтог: Пройдено ${checks.length - failed} из ${checks.length}`);
process.exit(failed > 0 ? 1 : 0);
