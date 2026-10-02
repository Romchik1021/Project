import {
  City,
  ObdError,
  Achievement,
  PlayerRank,
  EquipmentCatalog,
  EquipmentPrices,
  Skill,
  EndgameGoal,
  SellerArchetype
} from '../types/game';

export const CITIES_DB: City[] = [
  { id: 'nsk', name: 'Новосибирск', dist: 0, minLvl: 1 },
  { id: 'omsk', name: 'Омск', dist: 650, minLvl: 1 },
  { id: 'krs', name: 'Красноярск', dist: 800, minLvl: 1 },
  { id: 'ekb', name: 'Екатеринбург', dist: 1600, minLvl: 2 },
  { id: 'sam', name: 'Самара', dist: 2300, minLvl: 3 },
  { id: 'kzn', name: 'Казань', dist: 2500, minLvl: 3 },
  { id: 'nn', name: 'Нижний Новгород', dist: 2900, minLvl: 4 },
  { id: 'msk', name: 'Москва', dist: 3350, minLvl: 4 },
  { id: 'podolsk', name: 'Подольск', dist: 3380, minLvl: 4 },
  { id: 'tver', name: 'Тверь', dist: 3500, minLvl: 4 },
  { id: 'spb', name: 'Санкт-Петербург', dist: 3900, minLvl: 5 },
  { id: 'krd', name: 'Краснодар', dist: 4100, minLvl: 5 },
  { id: 'blg', name: 'Благовещенск', dist: 4900, minLvl: 5 },
  { id: 'khb', name: 'Хабаровск', dist: 5100, minLvl: 6 },
  { id: 'vld', name: 'Владивосток', dist: 5800, minLvl: 6 },
];

export const EQUIP_PRICES: EquipmentPrices = {
  gaugeTier: { 1: 45000, 2: 120000 },
  obdTier: { 1: 25000, 2: 150000, 3: 450000 },
  garageTier: { 1: 250000, 2: 600000, 3: 1500000 }
};

export const ACHIEVEMENTS_DB: Achievement[] = [
  { id: 'first_deal', title: 'Первая ласточка', desc: 'Продать свой первый перепроданный автомобиль', reward: 25000, xp: 50, icon: 'fa-car' },
  { id: 'shark_bargain', title: 'Акула перекупа', desc: 'Сбить цену в торге более чем на 15%', reward: 30000, xp: 60, icon: 'fa-handshake' },
  { id: 'detective', title: 'Шерлок у капота', desc: 'Обнаружить 2 и более дефекта в одном автомобиле', reward: 20000, xp: 50, icon: 'fa-magnifying-glass' },
  { id: 'millionaire', title: 'Первый миллион', desc: 'Накопить на балансе 1 000 000 ₽', reward: 250000, xp: 200, icon: 'fa-money-bill-trend-up' },
  { id: 'garage_king', title: 'Магнат автопарка', desc: 'Расширить гараж до 4 и более мест', reward: 100000, xp: 120, icon: 'fa-warehouse' },
  { id: 'clean_rep', title: 'Кристальная репутация', desc: 'Достичь максимального рейтинга доверия 5.0 звёзд', reward: 50000, xp: 100, icon: 'fa-star' },
  { id: 'repair_master', title: 'Золотые руки', desc: 'Качественно отремонтировать Check Engine в сервисе', reward: 35000, xp: 70, icon: 'fa-wrench' },
  { id: 'media_star', title: 'Блогер миллионник', desc: 'Набрать 1 000 подписчиков в AvtoBlog', reward: 75000, xp: 150, icon: 'fa-camera-retro' },
  { id: 'profit_max', title: 'Гений спекуляций', desc: 'Продать автомобиль с наваром от +25%', reward: 80000, xp: 160, icon: 'fa-sack-dollar' },
  { id: 'elm_surprise', title: 'Китайский сюрприз', desc: 'Столкнуться со сбоем или возвратом ошибки сканера ELM 327', reward: 20000, xp: 40, icon: 'fa-microchip' },
  { id: 'ultrasound_pro', title: 'Рентген на колёсах', desc: 'Вскрыть скрытую пену в порогах дефектоскопом «Коршун»', reward: 45000, xp: 80, icon: 'fa-crosshairs' },
  { id: 'ecu_hacker', title: 'Хакер ЭБУ', desc: 'Успешно закодировать скрытые опции через Launch PROS', reward: 50000, xp: 90, icon: 'fa-wand-magic-sparkles' },
  { id: 'workshop_max', title: 'Полный фарш цеха', desc: 'Собрать топовый комплект оснащения мастерской', reward: 500000, xp: 400, icon: 'fa-gears' },
  { id: 'anti_reseller', title: 'Выкуси, перекуп!', desc: 'Разоблачить «Опытного перекупа» со скрученным пробегом', reward: 70000, xp: 120, icon: 'fa-user-secret' },
  { id: 'bank_trap', title: 'Банковский капкан', desc: 'Выявить залог/лизинг в отчете РСА до покупки', reward: 45000, xp: 80, icon: 'fa-building-columns' },
  { id: 'door_slam', title: 'Дверью хлопнул', desc: 'Получить свой первый ЧС от продавца за наглый торг', reward: 15000, xp: 30, icon: 'fa-ban' },
  { id: 'stripped_car', title: 'Голый кузов', desc: 'Снять с одного автомобиля сразу все 3 типа ништяков на продажу', reward: 60000, xp: 100, icon: 'fa-scissors' },
  { id: 'white_history', title: 'Белая история', desc: 'Отремонтировать 3 автомобиля оригинальными запчастями с чеками', reward: 150000, xp: 180, icon: 'fa-file-circle-check' },
  { id: 'phoenix_car', title: 'Восставший из пепла', desc: 'Восстановить авто с чеком и продать с наваром от +35%', reward: 200000, xp: 250, icon: 'fa-fire' },
  { id: 'accountant', title: 'Педантичный бухгалтер', desc: 'Воспользоваться выпиской истории операций в П-Банке', reward: 10000, xp: 30, icon: 'fa-calendar-days' },
  { id: 'fed_network', title: 'Федеральная сеть', desc: 'Приобрести автомобили минимум в 4 разных городах РФ', reward: 300000, xp: 300, icon: 'fa-map-location-dot' },
  { id: 'guild_master', title: 'Подборщик высшей гильдии', desc: 'Выполнить 5 клиентских заказов на автоподбор под ключ', reward: 200000, xp: 300, icon: 'fa-award' },
  { id: 'all_cars_in_garage', title: 'Абсолютный коллекционер', desc: 'Собрать и удерживать в личном гараже все 105 уникальных автомобилей игры без повторов', reward: 50000000, xp: 5000, icon: 'fa-cubes-stacked' },
  { id: 'baptism_by_fire', title: 'Боевое крещение', desc: 'Пройти стартовую цепочку квестов «Курс молодого перекупа»', reward: 5000, xp: 50, icon: 'fa-graduation-cap' },
  { id: 'blue_tape_master', title: 'Мастер синей изоленты', desc: 'Заглушить Check Engine и успешно продать авто', reward: 40000, xp: 80, icon: 'fa-tape' },
  { id: 'not_beaten_not_painted', title: 'Не бит, не крашен', desc: 'Продать авто со слоем шпатлёвки толще 800 мкм', reward: 45000, xp: 90, icon: 'fa-paint-roller' },
  { id: 'gibdd_tears', title: 'Слёзы в ГИБДД', desc: 'Выявить вварную номерную планку со спиленным/перебитым VIN', reward: 50000, xp: 100, icon: 'fa-triangle-exclamation' },
  { id: 'grandpa_capsule', title: 'Капсула времени', desc: 'Купить у дедушки авто старше 25 лет с пробегом до 30 000 км', reward: 120000, xp: 180, icon: 'fa-hourglass-half' },
  { id: 'cold_start_king', title: 'Сибирский пуск', desc: 'Запустить и протестировать старый дизельный внедорожник в Новосибирске зимой', reward: 60000, xp: 110, icon: 'fa-snowflake' }
];

export const PLAYER_RANKS: PlayerRank[] = [
  { minLvl: 1, title: 'Новичок', icon: 'fa-seedling', color: 'text-slate-400' },
  { minLvl: 3, title: 'Перекуп', icon: 'fa-car-side', color: 'text-sky-400' },
  { minLvl: 5, title: 'Барыга', icon: 'fa-hand-holding-dollar', color: 'text-amber-400' },
  { minLvl: 7, title: 'АвтоБарыга', icon: 'fa-crown', color: 'text-orange-400' },
  { minLvl: 10, title: 'Магнат', icon: 'fa-gem', color: 'text-purple-400' },
  { minLvl: 13, title: 'АвтоИмператор', icon: 'fa-chess-king', color: 'text-rose-400' },
  { minLvl: 16, title: 'Легенда Рынка', icon: 'fa-fire-flame-curved', color: 'text-yellow-300' },
];

export const EQUIPMENT_LABELS: EquipmentCatalog = {
  gaugeTier: {
    0: { name: 'Нет (Органолептика)', icon: 'fa-eye' },
    1: { name: 'Цифровой толщиномер ЛКП', icon: 'fa-ruler-combined' },
    2: { name: 'УЗ-дефектоскоп «Коршун»', icon: 'fa-crosshairs' },
  },
  obdTier: {
    0: { name: 'Нет сканера', icon: 'fa-ban' },
    1: { name: 'ELM 327 (Китай)', icon: 'fa-microchip' },
    2: { name: 'Launch / VAS (Дилер)', icon: 'fa-laptop-code' },
    3: { name: 'LAUNCH X431 PROS', icon: 'fa-wand-magic-sparkles' },
  },
  garageTier: {
    0: { name: 'Пустой гараж', icon: 'fa-warehouse' },
    1: { name: 'Подъёмник и стапель', icon: 'fa-car-burst' },
    2: { name: 'Инструмент PRO + компрессор', icon: 'fa-wrench' },
    3: { name: 'Моторный кран + сварка', icon: 'fa-gears' },
  },
};

export const SKILLS_DB: Skill[] = [
  { key: 'eye', title: 'Глаз-алмаз', desc: '+25% к шансу выявить скрытую шпаклёвку органолептически', maxLevel: 5 },
  { key: 'psychologist', title: 'Психолог', desc: '+1 ход терпения за каждые 2 ранга (до +3 ходов на 5-м ранге)', maxLevel: 5 },
  { key: 'mechanic', title: 'Механик', desc: '-5% за ранг на обслуживание и запчасти (до -25% на 5-м ранге)', maxLevel: 5 },
  { key: 'bargain', title: 'Красноречие', desc: '+5% за ранг к скидке за каждый аргумент в торге (до +25% на 5-м ранге)', maxLevel: 5 },
  { key: 'logistics', title: 'Логист', desc: 'Скидка на билеты между городами (-10% за ур., до -50%)', maxLevel: 5 },
  { key: 'media', title: 'Медиа-гуру', desc: '+25% к приросту подписчиков в блоге', maxLevel: 5 },
  { key: 'it_diagnostic', title: 'IT-Диагност', desc: '+15% точности сканера ELM 327 и +15% навара с кодирования PROS', maxLevel: 5 },
  { key: 'lawyer', title: 'Юрист / Безопасник', desc: 'Скидка -20% на платные базы (ГИБДД, РСА, Антифрод)', maxLevel: 5 },
  { key: 'dismantle', title: 'Король Разборок', desc: '+20% к выручке от продажи снятых ништяков', maxLevel: 5 },
  { key: 'garage_boss', title: 'Шеф Гаража', desc: 'Скидка -15% на запчасти и +15% навара за сервис', maxLevel: 5 },
  { key: 'auctioneer', title: 'Аукционист', desc: 'Скидка на победную ставку в гаражах (-5% за ранг, до -25%) и шанс +4% за ранг выбить редкий джекпот/капсулу', maxLevel: 5 },
];

export const ENDGAME_GOALS_DB: EndgameGoal[] = [
  {
    id: 'monopoly',
    title: 'Монополия дилерской сети',
    badge: '500 млн ₽',
    description: 'Постройте сеть перекупа федерального масштаба.',
    icon: 'fa-building',
    accent: 'text-emerald-400',
    reward: 2500000,
    rewardXP: 500,
    targetCapital: 500000000,
    targetCities: 8,
    targetSubs: 3000,
    targetLevel: 16
  },
  {
    id: 'museum',
    title: 'Автомузей шедевров',
    badge: '6 раритетов',
    description: 'Соберите редкую коллекцию и сохраните её в гараже.',
    icon: 'fa-landmark',
    accent: 'text-sky-400',
    reward: 1800000,
    rewardXP: 400,
    requiredCars: [
      { key: 'cheburek', name: 'RUNE Cheburek 2101', make: 'RUNE', model: 'Cheburek 2101' },
      { key: 'ae86', name: 'Karin AE86 Brueno', make: 'Karin', model: 'AE86 Brueno' },
      { key: 'e34', name: 'Ubermacht 5-line E34', make: 'Ubermacht', model: '5-line E34' },
      { key: 'w140', name: 'Benefactor S-series W140', make: 'Benefactor', model: 'S-series W140' },
      { key: 'superia', name: 'Karin Superia A80', make: 'Karin', model: 'Superia A80' },
      { key: 'p40', name: 'Grotti P40', make: 'Grotti', model: 'P40' }
    ]
  },
  {
    id: 'prestige',
    title: 'Престиж-экспорт',
    badge: 'Новая игра+',
    description: 'Закройте международный контракт и выйдите на новый рынок.',
    icon: 'fa-plane-departure',
    accent: 'text-purple-400',
    reward: 2200000,
    rewardXP: 450,
    targetCapital: 100000000,
    targetLevel: 12,
    targetContracts: 10
  },
  {
    id: 'gov_order',
    title: 'Правительственный кортеж',
    badge: 'Заказ ГОН',
    description: 'Добейтесь доверия государства и соберите идеальный цех.',
    icon: 'fa-shield-halved',
    accent: 'text-rose-400',
    reward: 3000000,
    rewardXP: 600,
    targetLevel: 14,
    targetRep: 5,
    targetGarageTier: 3,
    targetObdTier: 3,
    targetGaugeTier: 2
  }
];

export const RANDOM_NAMES: string[] = [
  'Саня Подборщик', 'Жора-Маляр', 'Серый Перекуп', 'Лёха Турбо',
  'Макс Коленвал', 'Толя Толщиномер', 'Рома Без-Шпакли', 'Димон Торпеда',
  'Артур Перегон', 'Илья Катализатор', 'Карен Автохаус', 'Вова Бла-Бла',
  'Женя Дрифт', 'Артём Автоэксперт', 'Михаил Рестайл', 'Влад Автодилер',
  'Колян Подвеска', 'Игорь Масложор', 'Тихон Скрутчик', 'Степан Чек-Энджин'
];

export const OBD_ERRORS_DB: ObdError[] = [
  { code: 'P0300', name: 'Пропуски зажигания (Свечи/Катушки)', cost: 8500, reason: 'Троит мотор на холостых', iceOnly: true },
  { code: 'P0420', name: 'Катализатор разрушен (Низкая эффективность)', cost: 45000, reason: 'Забитый выхлоп и вонь', iceOnly: true },
  { code: 'P0016', name: 'Рассинхронизация фаз ГРМ (Растянута цепь)', cost: 75000, reason: 'Цокот цепи на холодную', iceOnly: true },
  { code: 'P0700', name: 'Ошибка гидроблока АКПП (Пинки передач)', cost: 120000, reason: 'Пинки при переключении передач', autoOnly: true },
  { code: 'P0299', name: 'Недодув турбокомпрессора (Люфт картриджа)', cost: 85000, reason: 'Пропала тяга на разгоне', turboOnly: true, iceOnly: true },
  { code: 'P0171', name: 'Бедная смесь (Подсос воздуха / ДМРВ)', cost: 12000, reason: 'Плавающие обороты холостого хода', iceOnly: true },
  { code: 'P0500', name: 'Отказ датчика скорости / Блока ABS', cost: 22000, reason: 'Горит лампа ABS и скольжения' },
  { code: 'P0115', name: 'Датчик температуры ОЖ (Перегрев)', cost: 6500, reason: 'Вентилятор молотит на максимуме' },
  { code: 'P0A80', name: 'Деградация ячеек тяговой батареи 800V', cost: 160000, reason: 'Быстрая разрядка и потеря ёмкости', evOnly: true },
  { code: 'P0A1F', name: 'Сбой силового инвертора электромотора', cost: 130000, reason: 'Ограничение крутящего момента', evOnly: true },
  { code: 'P0C73', name: 'Отказ помпы контура охлаждения батареи', cost: 55000, reason: 'Перегрев тяговой силовой установки', evOnly: true }
];

export const CLASSIC_CARB_DEFECTS = [
  { id: 'carb_jets', name: 'Засор жиклёров карбюратора', cost: 4200, desc: 'Провалы при разгоне и плавающие холостые обороты' },
  { id: 'distributor', name: 'Прогар контактов прерывателя (трамблёр)', cost: 3100, desc: 'Двигатель троит и плохо заводится на холодную' },
  { id: 'fuel_pump', name: 'Перегрев штока механического бензонасоса', cost: 2500, desc: 'Глохнет в жару в пробках, пока насос не остынет' },
  { id: 'valves_slack', name: 'Сбиты тепловые зазоры клапанов', cost: 4800, desc: 'Громкий металлический цокот клапанов под клапанной крышкой' }
];

export const SELLER_ARCHETYPES: SellerArchetype[] = [
  {
    type: 'Дедушка-гаражник',
    name: 'Иван Сергеевич',
    maxPatience: 4,
    stubbornness: 65,
    minFloorPct: 0.92,
    allowedCategories: ['budget'],
    maxPrice: 250000,
    desc: '«Продаю ласточку. Стояла в сухом кирпичном гараже, зимой соли не видела. Пробег родной, отдаю с советской книжкой по ремонту и запаской.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Студент / Молодой пацан',
    name: 'Тёма Суетолог',
    maxPatience: 5,
    stubbornness: 40,
    minFloorPct: 0.85,
    allowedCategories: ['budget', 'comfort', 'sport'],
    maxPrice: 650000,
    desc: '«Бодрый аппарат на каждый день! Музыка играет нормально, глушак прямоток, отдаю срочно, нужны деньги на сессию. Торг чисто на бензин.»',
    tricks: { twistedOdo: true, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Таксист-арендатор',
    name: 'Равшан',
    maxPatience: 4,
    stubbornness: 50,
    minFloorPct: 0.86,
    allowedCategories: ['budget', 'comfort'],
    maxPrice: 800000,
    desc: '«Машина в рабочем состоянии, газ/бензин, все расходники менялись вовремя каждые 8 тысяч. Сел и зарабатывай. Шашка в подарок.»',
    tricks: { twistedOdo: true, erasedErrors: true, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Девушка-аккуратная',
    name: 'Елена',
    maxPatience: 5,
    stubbornness: 52,
    minFloorPct: 0.89,
    allowedCategories: ['budget', 'comfort', 'suv'],
    maxPrice: 1500000,
    desc: '«Любимая машинка, ездила дом-работа-фитнес. В салоне не курили, масло поменяно недавно. Есть пара царапин на бампере от бордюра.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Семейный практик / Дачник',
    name: 'Сергей Николаевич',
    maxPatience: 4,
    stubbornness: 58,
    minFloorPct: 0.90,
    allowedCategories: ['comfort', 'business', 'suv'],
    maxPrice: 1800000,
    desc: '«Семейный автомобиль, возил рассаду и детей на дачу. Стоит фаркоп, багажник вместительный, резина свежая. Продаю в связи с ремонтом.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Успешный предприниматель',
    name: 'Константин Эдуардович',
    maxPatience: 3,
    stubbornness: 68,
    minFloorPct: 0.91,
    allowedCategories: ['business', 'suv', 'luxury'],
    minPrice: 900000,
    desc: '«Автомобиль куплен новым у официального дилера, один владелец. Сервисная книжка со всеми отметками, только оригинальное ТО.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Мажор / Сын чиновника',
    name: 'Влад Папин',
    maxPatience: 5,
    stubbornness: 35,
    minFloorPct: 0.83,
    allowedCategories: ['sport', 'luxury'],
    minPrice: 1800000,
    desc: '«Машина выходного дня, дарит нереальные эмоции. Цвет космос, выхлоп отстреливает. Продаю в связи с заказом новой модели из Дубая.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Дрифтер / Тюнер',
    name: 'Гоша Корч',
    maxPatience: 4,
    stubbornness: 55,
    minFloorPct: 0.87,
    allowedCategories: ['comfort', 'sport'],
    maxPrice: 2200000,
    desc: '«Спек-лист: койловеры, заварка, выворот, выхлоп 76мм. Едет боком по сухому на ура. Торг чисто реальному ценителю у капота.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Вахтовик с севера',
    name: 'Михалыч',
    maxPatience: 4,
    stubbornness: 62,
    minFloorPct: 0.89,
    allowedCategories: ['suv'],
    minPrice: 800000,
    desc: '«Надёжный танк для охоты и тайги. Проедет везде. Все узлы прошприцованы, раздатка и мосты работают как швейцарские часы.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
  },
  {
    type: 'Опытный перекуп',
    name: 'Марат',
    maxPatience: 3,
    stubbornness: 88,
    minFloorPct: 0.92,
    allowedCategories: ['budget', 'comfort', 'business', 'suv', 'sport', 'luxury'],
    desc: '«Не бита, не крашена, дедушка за хлебом по воскресеньям ездил. Состояние близко к идеалу. Свои цены не предлагать, рынок знаю.»',
    tricks: { twistedOdo: true, erasedErrors: true, hiddenFoam: true, maskedSRS: true }
  },
  {
    type: 'Срочник (Ипотека / Долги)',
    name: 'Артем',
    maxPatience: 4,
    stubbornness: 30,
    minFloorPct: 0.82,
    allowedCategories: ['budget', 'comfort', 'business', 'suv', 'sport', 'luxury'],
    desc: '«Срочная продажа из-за закрытия ипотеки/долгов. Отдам за наличку прямо сегодня со скидкой, документы на руках без залогов.»',
    tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false, hasPledge: true }
  }
];

export const BODY_ZONE_LABELS: Record<string, string> = {
  hood: 'Капот',
  roof: 'Крыша',
  trunk: 'Багажник',
  fender_fl: 'Переднее левое крыло',
  fender_fr: 'Переднее правое крыло',
  fender_rl: 'Заднее левое крыло',
  fender_rr: 'Заднее правое крыло',
  door_fl: 'Передняя левая дверь',
  door_fr: 'Передняя правая дверь',
  door_rl: 'Задняя левая дверь',
  door_rr: 'Задняя правая дверь',
  pillar_l: 'Левая стойка кузова',
  pillar_r: 'Правая стойка кузова'
};

export const DEFECT_TITLES: Record<string, string> = {
  burnt_valve: 'ДВС: Прогар выпускного клапана / трещина тарелки',
  carbon_deposit: 'ДВС: Критический нагар клапанов / маслосъемные колпачки',
  smoke: 'Двигатель: Эмульсия / Сизый дым',
  legal: 'Юр. чистота: Запрет регдействий ФССП',
  pledge: 'Финансы: Залог в банке / Лизинг',
  rsa_claim: 'Страховая: Расчёт выплат по ДТП в базе РСА',
  antifraud_vin: 'Криминал: Вварена планка VIN / Двойник',
  vin_mismatch: 'Криминал: Врезка стакана / VIN не сходится',
  engine_swap: 'Агрегаты: Несовпадение / Свап номера ДВС',
  fake_seller: 'Документы: Продавец — не собственник',
  duplicate_title: 'Документы: ПТС имеет статус дубликата',
  twisted_odo: 'ЭБУ: Скручен реальный пробег',
  hidden_foam: 'Кузов: Монтажная пена в порогах',
  erased_errors: 'ЭБУ: Ошибки затерты перед продажей',
  masked_srs: 'Безопасность: Стреляные подушки SRS (Обманка)',
  cylinder_scoring: 'ЦПГ: Продольные задиры в цилиндрах',
  engine_audio: 'Двигатель: Посторонний стук / шумы'
};

export const CLIENT_POOLS: string[] = [
  'Иван (Торговый представитель)', 'Олег (Семьянин)', 'Алексей (Студент)',
  'Карен (Предприниматель)', 'Виталий (Дачник)', 'Мария (Начинающий водитель)',
  'Дмитрий (Таксист-частник)', 'Сергей (Строитель-прораб)', 'Анастасия (Фитнес-тренер)',
  'Артур (Молодой мажор)', 'Константин (ИТ-директор)', 'Павел (Любитель японцев)',
  'Евгений (Дрифтер)', 'Григорий (Пенсионер)', 'Михаил (Шеф-повар)',
  'Роман (Инвестор)', 'Владислав (Риелтор)', 'Игорь (Адвокат)',
  'Елена (Дизайнер)', 'Денис (Начальник автопарка)', 'Руслан (Турбо-энтузиаст)',
  'Юрий (Охотник-рыболов)', 'Тимур (Ресторатор)', 'Виктор (Мастер цеха)'
];

export const FREELANCE_CLIENT_NAMES: string[] = [
  'Аркадий В.', 'Елена Смирнова', 'Дмитрий К.', 'Сергей Павлович',
  'Алина Морозова', 'Тимур Ахметов', 'Ольга Васильевна', 'Иван Григорьев',
  'Константин Белов', 'Наталья Юрьевна', 'Виктор Сергеевич'
];

export const FREELANCE_CAR_MODELS: string[] = [
  'Toyota Camry (XV50) 2.5 AT', 'Kia Rio IV 1.6 AT', 'Hyundai Solaris II 1.6 MT',
  'Volkswagen Polo Sedan 1.6 AT', 'Skoda Octavia A7 1.4 TSI DSG', 'BMW 320i (F30) 2.0 AT',
  'Lada Vesta SW Cross 1.6 MT', 'Nissan Qashqai II 2.0 CVT', 'Renault Duster 2.0 4WD',
  'Mazda 6 (GJ) 2.5 AT', 'Ford Focus III 1.6 Powershift', 'Audi A4 (B8) 2.0 TFSI'
];

export interface EasterEggItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  bonusPrice?: number;
}

export const EASTER_EGGS_POOL: EasterEggItem[] = [
  {
    id: 'sector_gaza',
    title: 'Кассета «Сектор Газа» в бардачке',
    desc: 'Раритет! Дает пассивный бонус +500 ₽ к продаже меломанам.',
    icon: 'fa-compact-disc',
    bonusPrice: 500
  },
  {
    id: 'antifreeze',
    title: 'Баклажка «Сибирь -30°» в багажнике',
    desc: 'Фирменная синяя незамерзайка без запаха. Приятный бонус в дорогу.',
    icon: 'fa-bottle-water',
    bonusPrice: 300
  },
  {
    id: 'service_book',
    title: 'Сервисная книжка из 90-х',
    desc: 'Записи о ТО с печатями! +10% к доверию покупателей.',
    icon: 'fa-book',
    bonusPrice: 1500
  },
  {
    id: 'cool_plate',
    title: 'Блатной госномер: зеркалка О707ОО',
    desc: 'Козырный госномер! Можно оставить себе или выгодно продать.',
    icon: 'fa-id-card',
    bonusPrice: 15000
  }
];

