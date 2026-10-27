const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'index.html');
const raw = fs.readFileSync(filePath, 'utf8');
const isCrlf = raw.includes('\r\n');
const lines = raw.split(/\r?\n/);

// 1. Add FIRST_NAMES, CALLSIGNS, STATUS_PREFIXES, SPECIALTY_SUFFIXES, generateRandomCallsign()
const targetRandomNamesIdx = lines.findIndex(l => l.includes('const RANDOM_NAMES = ['));
if (targetRandomNamesIdx === -1) {
  console.error('Target RANDOM_NAMES not found!');
  process.exit(1);
}

const generatorCode = [
  "    const FIRST_NAMES = [",
  "      'Саня', 'Лёха', 'Димон', 'Жора', 'Толян', 'Макс', 'Рома', 'Артур', 'Илья', 'Вова',",
  "      'Женя', 'Артём', 'Миша', 'Влад', 'Колян', 'Игорь', 'Тихон', 'Стёпа', 'Паша', 'Ваня',",
  "      'Гоша', 'Серёга', 'Андрюха', 'Витёк', 'Гриша', 'Боря', 'Валера', 'Гарик', 'Денис', 'Егор',",
  "      'Захар', 'Костя', 'Матвей', 'Никита', 'Олег', 'Петя', 'Руслан', 'Слава', 'Тимур', 'Федя',",
  "      'Юра', 'Ярик', 'Антон', 'Глеб', 'Даня', 'Кирилл', 'Марат', 'Семён', 'Тарас', 'Филипп'",
  "    ];",
  "",
  "    const CALLSIGNS = [",
  "      'Турбо', 'Кабан', 'Коленвал', 'Толщиномер', 'Масложор', 'Рестайл', 'Дрифт', 'Карбюратор',",
  "      'Торпеда', 'Катализатор', 'Подвеска', 'Чек-Энджин', 'Скрутчик', 'Перегон', 'Автохаус', 'Без-Шпакли',",
  "      'Автоподбор', 'Разборка', 'Форсунка', 'Поршень', 'Редуктор', 'Кардан', 'Сцепление', 'Спойлер',",
  "      'Глушитель', 'Бампер', 'Коллектор', 'Трамблёр', 'Радиатор', 'Термостат', 'Свеча', 'Стартер',",
  "      'Генератор', 'Подсос', 'Выворот', 'Заварка', 'Развал', 'Сход', 'Ступица', 'Колодка',",
  "      'Суппорт', 'Маховик', 'Клапан', 'Дроссель', 'Впуск', 'Выпуск', 'Прямоток', 'Турбина',",
  "      'Интеркулер', 'Блокировка', 'Раздатка', 'Мост', 'Рессора', 'Пружина', 'Амортик', 'Сайлентблок',",
  "      'Лонжерон', 'Стакан', 'Порог', 'Арка', 'Крыло', 'Капот', 'Багажник', 'Молдинг',",
  "      'Литьё', 'Ковка', 'Штамп', 'Резина', 'Шип', 'Липучка', 'Тонировка', 'Атермалка',",
  "      'Ксенон', 'Лед', 'Галоген', 'Автодилер', 'Барыга', 'Спекулянт', 'Аукцион', 'Перехват'",
  "    ];",
  "",
  "    const STATUS_PREFIXES = [",
  "      'Дядя', 'Шеф', 'Батя', 'Хитрый', 'Серый', 'Мастер', 'Док', 'Старый', 'Босс', 'Гуру',",
  "      'Эксперт', 'Профи', 'Честный', 'Фартовый', 'Быстрый', 'Чёткий', 'Лихой', 'Ловкий', 'Меткий', 'Дерзкий',",
  "      'Бравый', 'Старший', 'Главный', 'Козырный', 'Местный'",
  "    ];",
  "",
  "    const SPECIALTY_SUFFIXES = [",
  "      'Подбор', 'Маляр', 'Перегон', 'Автохаус', 'Разбор', 'Диагност', 'Кузовщик', 'Моторист',",
  "      'Рихтовщик', 'Электрик', 'Тонировщик', 'Шиномонтаж', 'Сход-Развал', 'Детейлер', 'Полировщик', 'Сварщик',",
  "      'Тюнинг', 'Карбюратор', 'Турбосервис', 'Автовыкуп', 'Трейд-ин', 'Автоломбард', 'Доставщик', 'Оценщик',",
  "      'Эксперт', 'Таможня', 'Авторынок', 'Аукцион', 'Дилер', 'Гараж'",
  "    ];",
  "",
  "    function generateRandomCallsign() {",
  "      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];",
  "      for (let attempt = 0; attempt < 30; attempt++) {",
  "        const formatType = Math.floor(Math.random() * 3);",
  "        let name = '';",
  "        if (formatType === 0) {",
  "          name = `${pick(FIRST_NAMES)} «${pick(CALLSIGNS)}»`;",
  "        } else if (formatType === 1) {",
  "          name = `${pick(STATUS_PREFIXES)} ${pick(FIRST_NAMES)}`;",
  "        } else {",
  "          name = `${pick(FIRST_NAMES)} ${pick(SPECIALTY_SUFFIXES)}`;",
  "        }",
  "        if (name && name.length <= 18) {",
  "          return name;",
  "        }",
  "      }",
  "      return `${pick(FIRST_NAMES)} «${pick(CALLSIGNS)}»`.slice(0, 18);",
  "    }",
  ""
];

// Insert generatorCode right before RANDOM_NAMES
lines.splice(targetRandomNamesIdx, 0, ...generatorCode);

// 2. Update defaultPlayer
const defaultPlayerLineIdx = lines.findIndex(l => l.includes('const defaultPlayer = {'));
if (defaultPlayerLineIdx === -1) {
  console.error('defaultPlayer not found!');
  process.exit(1);
}

// Find lines for name, firstName, nickname in defaultPlayer
const nameIdx = lines.findIndex((l, i) => i > defaultPlayerLineIdx && i < defaultPlayerLineIdx + 10 && l.includes("name: 'Саня «Кабан»'"));
if (nameIdx !== -1) {
  // Replace static name, firstName, nickname with dynamic initialization
  const dynamicInit = [
    "        const initialCallsign = typeof generateRandomCallsign === 'function' ? generateRandomCallsign() : 'Саня «Кабан»';",
    "        let initialFirstName = 'Саня';",
    "        let initialNickname = 'Кабан';",
    "        if (initialCallsign.includes('«') && initialCallsign.includes('»')) {",
    "          const parts = initialCallsign.split('«');",
    "          initialFirstName = parts[0].trim() || 'Саня';",
    "          initialNickname = parts[1].replace('»', '').trim() || 'Кабан';",
    "        } else {",
    "          const parts = initialCallsign.split(' ');",
    "          initialFirstName = parts[0] || 'Саня';",
    "          initialNickname = parts.slice(1).join(' ') || parts[0] || 'Кабан';",
    "        }",
    "        const defaultPlayer = {",
    "          name: initialCallsign,",
    "          firstName: initialFirstName,",
    "          nickname: initialNickname,"
  ];
  lines.splice(defaultPlayerLineIdx, nameIdx - defaultPlayerLineIdx + 3, ...dynamicInit);
}

// 3. Update handleRandomizePlayerNickname / handleRollRandomName
const rollIdx = lines.findIndex(l => l.includes('const handleRandomizePlayerNickname = () => {'));
if (rollIdx !== -1) {
  const rollEndIdx = lines.findIndex((l, i) => i > rollIdx && i < rollIdx + 20 && l.trim() === '};');
  if (rollEndIdx !== -1) {
    const updatedRoll = [
      "      const handleRollRandomName = () => {",
      "        if (sfx?.playDice) {",
      "          sfx.playDice();",
      "        } else if (sfx?.playTap) {",
      "          sfx.playTap();",
      "        }",
      "        const picked = typeof generateRandomCallsign === 'function' ? generateRandomCallsign() : 'Саня «Турбо»';",
      "        setPlayerNicknameInput(picked);",
      "      };",
      "      const handleRandomizePlayerNickname = handleRollRandomName;"
    ];
    lines.splice(rollIdx, rollEndIdx - rollIdx + 1, ...updatedRoll);
  }
}

// Update button onClick to handleRollRandomName if present
const btnIdx = lines.findIndex(l => l.includes('onClick={handleRandomizePlayerNickname}'));
if (btnIdx !== -1) {
  lines[btnIdx] = lines[btnIdx].replace('onClick={handleRandomizePlayerNickname}', 'onClick={handleRollRandomName}');
}

// 4. Update handleExecuteFullReset to generate a fresh random callsign
const resetIdx = lines.findIndex(l => l.includes('const handleExecuteFullReset = () => {'));
if (resetIdx !== -1) {
  const tryIdx = lines.findIndex((l, i) => i > resetIdx && i < resetIdx + 5 && l.includes('try {'));
  if (tryIdx !== -1) {
    const resetInjection = [
      "          const freshCallsign = typeof generateRandomCallsign === 'function' ? generateRandomCallsign() : 'Перекуп';",
      "          try {",
      "            localStorage.setItem('baryga_save_v1', JSON.stringify({ name: freshCallsign, updatedAt: Date.now() }));",
      "          } catch (_) {}"
    ];
    lines.splice(tryIdx + 1, 0, ...resetInjection);
  }
}

const sep = isCrlf ? '\r\n' : '\n';
fs.writeFileSync(filePath, lines.join(sep), 'utf8');
console.log('✓ Successfully applied massive nickname generator to index.html');
