import { CarTemplate, ModPools } from '../types/game';

export const MOD_POOLS: ModPools = {
  budget: {
    audio: [
      { name: 'Штатные динамики', value: 0, desc: 'Завод' },
      { name: 'Простые коаксиалы 13см', value: 1700, desc: 'Играют чисто' },
      { name: 'Овалы в полку Pioneer', value: 3700, desc: 'Хороший бас' }
    ],
    radio: [
      { name: 'Штатная заглушка / радио', value: 0, desc: 'Завод' },
      { name: '1DIN Soundmax c USB', value: 1200, desc: 'Флешка и радио' },
      { name: '1DIN Bluetooth Aura', value: 2500, desc: 'BT & Подсветка' }
    ],
    wheels: [
      { name: 'R13/R14 Заводские штампы', value: 0, desc: 'Штампы' },
      { name: 'R14 Б/У Литые диски', value: 4200, desc: 'Ровное литье' },
      { name: 'R15 Статусы (Торусы)', value: 7500, desc: 'Классика для Лады' }
    ],
    plates: [{ plate: null, value: 0, desc: 'Обычный номер' }]
  },
  premium: {
    audio: [
      { name: 'Штатная аудиосистема', value: 0, desc: 'Завод' },
      { name: 'Pioneer 4-канальная акустика', value: 22000, desc: 'Чистый звук' },
      { name: 'Edge Pro Audio + Усилитель', value: 55000, desc: 'Эстрада' },
      { name: 'Pride Quattro + Сабвуфер 1200W', value: 95000, desc: 'Глубокий бас' }
    ],
    radio: [
      { name: 'Штатное ГУ', value: 0, desc: 'Завод' },
      { name: '2DIN Pioneer c Bluetooth', value: 18000, desc: 'Bluetooth & USB' },
      { name: 'Android 10" c CarPlay & DSP', value: 42000, desc: 'Сенсорный экран' }
    ],
    wheels: [
      { name: 'R16 Оригинальное литьё', value: 45000, desc: 'Родные литые диски' },
      { name: 'R17 Литые диски BBS Gold', value: 110000, desc: 'Легендарный стиль' },
      { name: 'R18 Кованые Vossen CV3', value: 185000, desc: 'Эффектный вид' }
    ],
    plates: [
      { plate: 'О050ОО154', value: 25000, desc: 'Зеркалка О-ОО', weight: 45, minPrice: 1200000 },
      { plate: 'В100ВВ54', value: 35000, desc: 'Сотка В-ВВ', weight: 35, minPrice: 1200000 },
      { plate: 'М555ММ54', value: 65000, desc: 'Три пятерки', weight: 20, minPrice: 1500000 },
      { plate: 'Х999ХХ54', value: 85000, desc: 'Три девятки', weight: 14, minPrice: 2000000 },
      { plate: 'О777ОО154', value: 110000, desc: 'Три семерки', weight: 10, minPrice: 2500000 },
      { plate: 'В777ОР77', value: 180000, desc: 'Серия ВОР', weight: 4, minPrice: 3500000 },
      { plate: 'Е777КХ77', value: 260000, desc: 'Серия ЕКХ', weight: 2, minPrice: 5000000 },
      { plate: 'А001МР97', value: 380000, desc: 'Правительственный АМР', weight: 1, minPrice: 8000000 }
    ]
  }
};

export const CAR_TEMPLATES: CarTemplate[] = [
  // 1. БЮДЖЕТНЫЙ КЛАСС (16 авто)
  { make: 'RUNE', model: 'Cheburek 2101', category: 'budget', drive: 'RWD', years: [1982, 1985, 1988], basePrice: 38000, maxPrice: 75000, speed: 142, color: '#eab308', body: 'Седан', svg: 'classic' },
  { make: 'Weeny', model: 'Maxiz 2005', category: 'budget', drive: 'FWD', years: [2004, 2005, 2007], basePrice: 52000, maxPrice: 95000, speed: 145, color: '#38bdf8', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Vzlet', model: 'Classic 07', category: 'budget', drive: 'RWD', years: [2004, 2006, 2008], basePrice: 58000, maxPrice: 110000, speed: 152, color: '#dc2626', body: 'Седан', svg: 'classic' },
  { make: 'Shitzu', model: 'Carry', category: 'budget', drive: 'RWD', years: [2002, 2005, 2008], basePrice: 65000, maxPrice: 120000, speed: 128, color: '#f8fafc', body: 'Минивэн', svg: 'hatch' },
  { make: 'Weeny', model: 'Nexis 1.5', category: 'budget', drive: 'FWD', years: [2006, 2008, 2011], basePrice: 72000, maxPrice: 130000, speed: 172, color: '#334155', body: 'Седан', svg: 'sedan' },
  { make: 'BF', model: 'Wolf MK1', category: 'budget', drive: 'FWD', years: [1983, 1986, 1989], basePrice: 80000, maxPrice: 140000, speed: 175, color: '#e11d48', body: 'Хэтчбек', svg: 'classic' },
  { make: 'Vzlet', model: '14-Line', category: 'budget', drive: 'FWD', years: [2007, 2009, 2011], basePrice: 85000, maxPrice: 148000, speed: 165, color: '#475569', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Declasse', model: 'Lanis 1.5', category: 'budget', drive: 'FWD', years: [2006, 2008, 2010], basePrice: 92000, maxPrice: 155000, speed: 174, color: '#0284c7', body: 'Седан', svg: 'sedan' },
  { make: 'BF', model: 'Beatles 1965', category: 'budget', drive: 'RWD', years: [1965, 1968, 1972], basePrice: 110000, maxPrice: 195000, speed: 125, color: '#0ea5e9', body: 'Хэтчбек', svg: 'classic' },
  { make: 'Mammoth', model: 'Vantura G-1500', category: 'budget', drive: 'RWD', years: [1983, 1985, 1989], basePrice: 135000, maxPrice: 220000, speed: 162, color: '#1e293b', body: 'Фургон', svg: 'suv' },
  { make: 'RUNE', model: 'Prior 16V', category: 'budget', drive: 'FWD', years: [2009, 2011, 2013], basePrice: 155000, maxPrice: 245000, speed: 185, color: '#1e293b', body: 'Седан', svg: 'sedan' },
  { make: 'BF', model: 'Logun I Restyle', category: 'budget', drive: 'FWD', years: [2010, 2012, 2014], basePrice: 165000, maxPrice: 260000, speed: 175, color: '#64748b', body: 'Седан', svg: 'sedan' },
  { make: 'Bollokan', model: 'Speed', category: 'budget', drive: 'FWD', years: [2009, 2011, 2013], basePrice: 185000, maxPrice: 285000, speed: 195, color: '#475569', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Karin', model: 'AE86 Brueno', category: 'budget', drive: 'RWD', years: [1985, 1986, 1987], basePrice: 195000, maxPrice: 315000, speed: 188, color: '#ffffff', body: 'Купе', svg: 'sport' },
  { make: 'Declasse', model: 'Grant 1.6', category: 'budget', drive: 'FWD', years: [2014, 2016, 2018], basePrice: 215000, maxPrice: 335000, speed: 182, color: '#94a3b8', body: 'Седан', svg: 'sedan' },
  { make: 'Vapid', model: 'Siesta 2020', category: 'budget', drive: 'FWD', years: [2018, 2020, 2021], basePrice: 220000, maxPrice: 340000, speed: 198, color: '#f59e0b', body: 'Хэтчбек', svg: 'hatch' },

  // 2. КОМФОРТ-КЛАСС (16 авто)
  { make: 'Vapid', model: 'Focis II Restyle', category: 'comfort', drive: 'FWD', years: [2008, 2010, 2011], basePrice: 280000, maxPrice: 440000, speed: 202, color: '#2563eb', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Annis', model: 'Tri BK Restyle', category: 'comfort', drive: 'FWD', years: [2006, 2008, 2009], basePrice: 295000, maxPrice: 460000, speed: 204, color: '#dc2626', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Vapid', model: 'Bull', category: 'comfort', drive: 'FWD', years: [2012, 2014, 2016], basePrice: 340000, maxPrice: 520000, speed: 248, color: '#334155', body: 'Седан', svg: 'sedan' },
  { make: 'Annis', model: 'Myata 1990', category: 'comfort', drive: 'RWD', years: [1990, 1992, 1995], basePrice: 360000, maxPrice: 570000, speed: 198, color: '#dc2626', body: 'Родстер', svg: 'sport' },
  { make: 'Dinka', model: 'BSX', category: 'comfort', drive: 'FWD', years: [2002, 2004, 2006], basePrice: 375000, maxPrice: 580000, speed: 232, color: '#1e293b', body: 'Купе', svg: 'sport' },
  { make: 'Bollokan', model: 'Rito III 1.6', category: 'comfort', drive: 'FWD', years: [2013, 2015, 2016], basePrice: 395000, maxPrice: 610000, speed: 192, color: '#b91c1c', body: 'Седан', svg: 'sedan' },
  { make: 'Maibatsu', model: 'Ellipse GSX 1999', category: 'comfort', drive: 'AWD', years: [1997, 1999, 2000], basePrice: 410000, maxPrice: 630000, speed: 240, color: '#16a34a', body: 'Купе', svg: 'sport' },
  { make: 'Bollokan', model: 'Solar 1.6', category: 'comfort', drive: 'FWD', years: [2013, 2015, 2017], basePrice: 420000, maxPrice: 640000, speed: 192, color: '#475569', body: 'Седан', svg: 'sedan' },
  { make: 'Karin', model: 'Altura 2001', category: 'comfort', drive: 'RWD', years: [1999, 2001, 2003], basePrice: 430000, maxPrice: 660000, speed: 226, color: '#94a3b8', body: 'Седан', svg: 'sport' },
  { make: 'BF', model: 'Pulo Sedan', category: 'comfort', drive: 'FWD', years: [2015, 2017, 2019], basePrice: 440000, maxPrice: 680000, speed: 188, color: '#e2e8f0', body: 'Седан', svg: 'sedan' },
  { make: 'Dinka', model: 'Entegra Type R', category: 'comfort', drive: 'FWD', years: [1997, 1998, 2000], basePrice: 460000, maxPrice: 700000, speed: 235, color: '#ffffff', body: 'Купе', svg: 'sport' },
  { make: 'Dinka', model: 'Civil 2019', category: 'comfort', drive: 'FWD', years: [2018, 2019, 2020], basePrice: 570000, maxPrice: 850000, speed: 212, color: '#e2e8f0', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'BF', model: 'Olivia A7 2017', category: 'comfort', drive: 'FWD', years: [2015, 2017, 2018], basePrice: 610000, maxPrice: 910000, speed: 218, color: '#f8fafc', body: 'Лифтбек', svg: 'sedan' },
  { make: 'Bollokan', model: 'Elancier M-Line', category: 'comfort', drive: 'FWD', years: [2021, 2022, 2023], basePrice: 680000, maxPrice: 980000, speed: 228, color: '#0f172a', body: 'Седан', svg: 'sedan' },
  { make: 'BF', model: 'Wolf R 8 2020', category: 'comfort', drive: 'AWD', years: [2020, 2021, 2022], basePrice: 740000, maxPrice: 1080000, speed: 250, color: '#1d4ed8', body: 'Хэтчбек', svg: 'hatch' },
  { make: 'Karin', model: 'Waris GR 2021', category: 'comfort', drive: 'AWD', years: [2020, 2021, 2022], basePrice: 840000, maxPrice: 1220000, speed: 230, color: '#f8fafc', body: 'Хэтчбек', svg: 'hatch' },

  // 3. БИЗНЕС-КЛАСС (18 авто)
  { make: 'Obey', model: '80 B4 1996', category: 'business', drive: 'FWD', years: [1993, 1995, 1996], basePrice: 210000, maxPrice: 360000, speed: 222, color: '#64748b', body: 'Седан', svg: 'classic' },
  { make: 'Ubermacht', model: 'W5 E28', category: 'business', drive: 'RWD', years: [1985, 1987, 1988], basePrice: 260000, maxPrice: 430000, speed: 230, color: '#334155', body: 'Седан', svg: 'classic' },
  { make: 'Ubermacht', model: '5-line E34', category: 'business', drive: 'RWD', years: [1991, 1993, 1995], basePrice: 320000, maxPrice: 520000, speed: 235, color: '#020617', body: 'Седан', svg: 'classic' },
  { make: 'Ubermacht', model: 'W5 E39', category: 'business', drive: 'RWD', years: [1999, 2001, 2003], basePrice: 420000, maxPrice: 660000, speed: 250, color: '#090d16', body: 'Седан', svg: 'sport' },
  { make: 'Ubermacht', model: '7-line E38', category: 'business', drive: 'RWD', years: [1996, 1998, 2000], basePrice: 540000, maxPrice: 840000, speed: 250, color: '#090d16', body: 'Седан', svg: 'sedan' },
  { make: 'Ubermacht', model: '3-line E90', category: 'business', drive: 'RWD', years: [2006, 2008, 2011], basePrice: 570000, maxPrice: 880000, speed: 250, color: '#1d4ed8', body: 'Седан', svg: 'sedan' },
  { make: 'Karin', model: 'Camria V40', category: 'business', drive: 'FWD', years: [2007, 2009, 2011], basePrice: 690000, maxPrice: 1040000, speed: 208, color: '#1e293b', body: 'Седан', svg: 'sedan' },
  { make: 'Benefactor', model: 'S-series W140', category: 'business', drive: 'RWD', years: [1994, 1996, 1998], basePrice: 740000, maxPrice: 1180000, speed: 250, color: '#020617', body: 'Седан', svg: 'classic' },
  { make: 'Benefactor', model: 'E-series 55 W210', category: 'business', drive: 'RWD', years: [1998, 2000, 2002], basePrice: 830000, maxPrice: 1320000, speed: 265, color: '#0f172a', body: 'Седан', svg: 'sedan' },
  { make: 'Karin', model: 'Camria V55', category: 'business', drive: 'FWD', years: [2012, 2014, 2016], basePrice: 940000, maxPrice: 1480000, speed: 212, color: '#090d16', body: 'Седан', svg: 'sedan' },
  { make: 'Benefactor', model: 'E-series W212', category: 'business', drive: 'RWD', years: [2011, 2013, 2015], basePrice: 990000, maxPrice: 1580000, speed: 245, color: '#0f172a', body: 'Седан', svg: 'sedan' },
  { make: 'Emperor', model: 'GC', category: 'business', drive: 'RWD', years: [2012, 2014, 2016], basePrice: 1050000, maxPrice: 1680000, speed: 238, color: '#e2e8f0', body: 'Седан', svg: 'sedan' },
  { make: 'Benefactor', model: '500E M124 1990', category: 'business', drive: 'RWD', years: [1990, 1992, 1994], basePrice: 1100000, maxPrice: 1720000, speed: 255, color: '#1e293b', body: 'Седан', svg: 'classic' },
  { make: 'Benefactor', model: 'S-series W221', category: 'business', drive: 'AWD', years: [2007, 2009, 2012], basePrice: 1220000, maxPrice: 1880000, speed: 250, color: '#090d16', body: 'Седан', svg: 'sedan' },
  { make: 'Ubermacht', model: 'W5 H10 2016', category: 'business', drive: 'RWD', years: [2013, 2015, 2016], basePrice: 1550000, maxPrice: 2350000, speed: 295, color: '#090d16', body: 'Седан', svg: 'sport' },
  { make: 'Karin', model: 'Camria V70 2.5', category: 'business', drive: 'FWD', years: [2018, 2020, 2021], basePrice: 1650000, maxPrice: 2350000, speed: 225, color: '#f8fafc', body: 'Седан', svg: 'sedan' },
  { make: 'Ubermacht', model: '330I J20 2021', category: 'business', drive: 'RWD', years: [2020, 2021, 2022], basePrice: 1820000, maxPrice: 2580000, speed: 250, color: '#3b82f6', body: 'Седан', svg: 'sport' },
  { make: 'Obey', model: 'V6 Awand 2026', category: 'business', drive: 'AWD', years: [2022, 2024, 2025], basePrice: 1920000, maxPrice: 2750000, speed: 250, color: '#475569', body: 'Универсал', svg: 'sedan' },

  // 4. ВНЕДОРОЖНИКИ И ПИКАПЫ (18 авто)
  { make: 'RUNE', model: 'Taiga Legend', category: 'premium', drive: 'AWD', years: [2015, 2018, 2021], basePrice: 310000, maxPrice: 510000, speed: 140, color: '#15803d', body: 'Внедорожник', svg: 'suv' },
  { make: 'BF', model: 'Bigfoot 2014', category: 'premium', drive: 'AWD', years: [2012, 2014, 2016], basePrice: 510000, maxPrice: 780000, speed: 200, color: '#64748b', body: 'Кроссовер', svg: 'suv' },
  { make: 'Pfister', model: 'Rayenne 955 Turbo', category: 'premium', drive: 'AWD', years: [2004, 2006, 2008], basePrice: 550000, maxPrice: 920000, speed: 268, color: '#1e293b', body: 'Внедорожник', svg: 'suv' },
  { make: 'Ubermacht', model: 'Y5 E53', category: 'premium', drive: 'AWD', years: [2003, 2005, 2006], basePrice: 610000, maxPrice: 940000, speed: 222, color: '#090d16', body: 'Внедорожник', svg: 'suv' },
  { make: 'BF', model: 'Twareg', category: 'premium', drive: 'AWD', years: [2008, 2011, 2013], basePrice: 960000, maxPrice: 1450000, speed: 220, color: '#0f172a', body: 'Внедорожник', svg: 'suv' },
  { make: 'Benefactor', model: 'Ml63 2010', category: 'premium', drive: 'AWD', years: [2008, 2010, 2011], basePrice: 1020000, maxPrice: 1620000, speed: 250, color: '#475569', body: 'Внедорожник', svg: 'suv' },
  { make: 'Karin', model: 'RV-Four IV', category: 'premium', drive: 'AWD', years: [2013, 2015, 2017], basePrice: 1050000, maxPrice: 1640000, speed: 188, color: '#64748b', body: 'Кроссовер', svg: 'suv' },
  { make: 'Ubermacht', model: 'Y5 E70 3.0d', category: 'premium', drive: 'AWD', years: [2009, 2011, 2013], basePrice: 1080000, maxPrice: 1720000, speed: 215, color: '#020617', body: 'Внедорожник', svg: 'suv' },
  { make: 'Karin', model: 'Grand Cruiser 100', category: 'premium', drive: 'AWD', years: [2002, 2005, 2007], basePrice: 1180000, maxPrice: 1820000, speed: 180, color: '#334155', body: 'Внедорожник', svg: 'suv' },
  { make: 'Vapid', model: 'Bronzo Predator', category: 'premium', drive: 'AWD', years: [2021, 2022, 2023], basePrice: 2150000, maxPrice: 3150000, speed: 175, color: '#0d9488', body: 'Внедорожник', svg: 'suv' },
  { make: 'Karin', model: 'Grand Cruiser 200', category: 'premium', drive: 'AWD', years: [2011, 2014, 2016], basePrice: 2200000, maxPrice: 3350000, speed: 205, color: '#0f172a', body: 'Внедорожник', svg: 'suv' },
  { make: 'Albany', model: 'Excalibur', category: 'premium', drive: 'AWD', years: [2016, 2018, 2020], basePrice: 2350000, maxPrice: 3350000, speed: 182, color: '#090d16', body: 'Внедорожник', svg: 'suv' },
  { make: 'Pfister', model: 'Mascan 2024', category: 'premium', drive: 'AWD', years: [2022, 2023, 2024], basePrice: 2750000, maxPrice: 3950000, speed: 258, color: '#0284c7', body: 'Кроссовер', svg: 'suv' },
  { make: 'Karin', model: 'Thunder 2021', category: 'premium', drive: 'AWD', years: [2020, 2021, 2022], basePrice: 2850000, maxPrice: 4100000, speed: 185, color: '#78716c', body: 'Пикап', svg: 'suv' },
  { make: 'Bravado', model: 'RUM TPX', category: 'premium', drive: 'AWD', years: [2021, 2022, 2023], basePrice: 3450000, maxPrice: 4850000, speed: 195, color: '#7c2d12', body: 'Пикап', svg: 'suv' },
  { make: 'Karin', model: 'Grand Cruiser 300', category: 'premium', drive: 'AWD', years: [2021, 2022, 2023], basePrice: 3750000, maxPrice: 5150000, speed: 210, color: '#ffffff', body: 'Внедорожник', svg: 'suv' },
  { make: 'Benefactor', model: 'G-series 63 W463', category: 'premium', drive: 'AWD', years: [2019, 2020, 2022], basePrice: 4050000, maxPrice: 5850000, speed: 235, color: '#020617', body: 'Внедорожник', svg: 'suv' },
  { make: 'Ubermacht', model: 'Y7W G07', category: 'premium', drive: 'AWD', years: [2019, 2021, 2023], basePrice: 4250000, maxPrice: 6150000, speed: 250, color: '#1e293b', body: 'Внедорожник', svg: 'suv' },

  // 5. СПОРТ, JDM И МАСЛКАРЫ (19 авто)
  { make: 'Annis', model: '350x', category: 'sport', drive: 'RWD', years: [2003, 2005, 2007], basePrice: 790000, maxPrice: 1280000, speed: 250, color: '#f59e0b', body: 'Купе', svg: 'sport' },
  { make: 'Annis', model: 'Slivia S13', category: 'sport', drive: 'RWD', years: [1991, 1993, 1994], basePrice: 840000, maxPrice: 1320000, speed: 244, color: '#16a34a', body: 'Купе', svg: 'sport' },
  { make: 'Karin', model: 'Marco 2 JZX100', category: 'sport', drive: 'RWD', years: [1998, 2000, 2001], basePrice: 890000, maxPrice: 1480000, speed: 252, color: '#ffffff', body: 'Седан', svg: 'sport' },
  { make: 'Ubermacht', model: 'W3 E46', category: 'sport', drive: 'RWD', years: [2001, 2003, 2005], basePrice: 940000, maxPrice: 1460000, speed: 275, color: '#eab308', body: 'Купе', svg: 'sport' },
  { make: 'Karin', model: 'Imperia MRX STI 1', category: 'sport', drive: 'AWD', years: [2004, 2006, 2008], basePrice: 980000, maxPrice: 1620000, speed: 250, color: '#1d4ed8', body: 'Седан', svg: 'sport' },
  { make: 'Annis', model: '300XZ 1994', category: 'sport', drive: 'RWD', years: [1992, 1994, 1996], basePrice: 1080000, maxPrice: 1720000, speed: 250, color: '#090d16', body: 'Купе', svg: 'sport' },
  { make: 'Karin', model: 'ZBR St 2020', category: 'sport', drive: 'RWD', years: [2018, 2020, 2021], basePrice: 1120000, maxPrice: 1720000, speed: 228, color: '#2563eb', body: 'Купе', svg: 'sport' },
  { make: 'Maibatsu', model: 'Lance Revolution 10', category: 'sport', drive: 'AWD', years: [2008, 2011, 2014], basePrice: 1140000, maxPrice: 1720000, speed: 248, color: '#dc2626', body: 'Седан', svg: 'sport' },
  { make: 'Vapid', model: 'Stud Boss 1970', category: 'sport', drive: 'RWD', years: [1970, 1971, 1972], basePrice: 1220000, maxPrice: 1920000, speed: 215, color: '#f59e0b', body: 'Купе', svg: 'classic' },
  { make: 'Maibatsu', model: 'Lance Revolution 6', category: 'sport', drive: 'AWD', years: [1999, 2000, 2001], basePrice: 1320000, maxPrice: 2020000, speed: 245, color: '#ffffff', body: 'Седан', svg: 'sport' },
  { make: 'Ubermacht', model: 'W3 E30 1990', category: 'sport', drive: 'RWD', years: [1988, 1990, 1991], basePrice: 1380000, maxPrice: 2180000, speed: 240, color: '#dc2626', body: 'Купе', svg: 'sport' },
  { make: 'Annis', model: 'Slivia S15', category: 'sport', drive: 'RWD', years: [1999, 2001, 2002], basePrice: 1390000, maxPrice: 2080000, speed: 245, color: '#3b82f6', body: 'Купе', svg: 'sport' },
  { make: 'Declasse', model: 'Gamaro', category: 'sport', drive: 'RWD', years: [2016, 2018, 2020], basePrice: 1480000, maxPrice: 2220000, speed: 265, color: '#e11d48', body: 'Купе', svg: 'sport' },
  { make: 'Annis', model: 'PX7', category: 'sport', drive: 'RWD', years: [1993, 1996, 1999], basePrice: 1490000, maxPrice: 2280000, speed: 252, color: '#dc2626', body: 'Купе', svg: 'sport' },
  { make: 'Annis', model: 'GS-R M32', category: 'sport', drive: 'AWD', years: [1990, 1992, 1994], basePrice: 1580000, maxPrice: 2380000, speed: 248, color: '#475569', body: 'Купе', svg: 'sport' },
  { make: 'Vapid', model: 'Stud Zelby GS500', category: 'sport', drive: 'RWD', years: [2011, 2012, 2014], basePrice: 1590000, maxPrice: 2380000, speed: 295, color: '#090d16', body: 'Купе', svg: 'sport' },
  { make: 'Karin', model: 'Superia A80', category: 'sport', drive: 'RWD', years: [1994, 1997, 1998], basePrice: 1780000, maxPrice: 2680000, speed: 260, color: '#ea580c', body: 'Купе', svg: 'sport' },
  { make: 'Ubermacht', model: 'W4 F82', category: 'sport', drive: 'RWD', years: [2014, 2016, 2018], basePrice: 1880000, maxPrice: 2820000, speed: 280, color: '#0284c7', body: 'Купе', svg: 'sport' },
  { make: 'Annis', model: 'GS-R M34', category: 'sport', drive: 'AWD', years: [1999, 2000, 2002], basePrice: 2180000, maxPrice: 3250000, speed: 265, color: '#1d4ed8', body: 'Купе', svg: 'sport' },

  // 6. ЛЮКС, ЭКЗОТИКА И ГИПЕРКАРЫ (18 авто)
  { make: 'Coil', model: 'CU7 Max 2024', category: 'luxury', drive: 'AWD', years: [2024, 2025, 2026], basePrice: 8900000, maxPrice: 13200000, speed: 350, color: '#06b6d4', body: 'Электрокар', svg: 'sport' },
  { make: 'Benefactor', model: 'M-Bach S560', category: 'luxury', drive: 'RWD', years: [2018, 2020, 2022], basePrice: 9400000, maxPrice: 14200000, speed: 250, color: '#090d16', body: 'Люкс Седан', svg: 'sedan' },
  { make: 'Enus', model: 'Mainland GT W12', category: 'luxury', drive: 'AWD', years: [2016, 2018, 2021], basePrice: 10400000, maxPrice: 15800000, speed: 333, color: '#065f46', body: 'Гран-Туризмо', svg: 'sport' },
  { make: 'Pfister', model: 'Teycan', category: 'luxury', drive: 'AWD', years: [2021, 2022, 2023], basePrice: 10800000, maxPrice: 16200000, speed: 260, color: '#38bdf8', body: 'Седан', svg: 'sport' },
  { make: 'Pfister', model: '811 Turbo S 2021', category: 'luxury', drive: 'AWD', years: [2020, 2021, 2023], basePrice: 12400000, maxPrice: 18200000, speed: 330, color: '#f59e0b', body: 'Спорткупе', svg: 'sport' },
  { make: 'Pegassi', model: 'Hurricane', category: 'luxury', drive: 'AWD', years: [2017, 2019, 2021], basePrice: 13800000, maxPrice: 20200000, speed: 325, color: '#16a34a', body: 'Суперкар', svg: 'sport' },
  { make: 'Enus', model: 'Shade Extended', category: 'luxury', drive: 'AWD', years: [2017, 2019, 2021], basePrice: 14800000, maxPrice: 21800000, speed: 250, color: '#1e293b', body: 'Люкс Седан', svg: 'classic' },
  { make: 'Grotti', model: '854 Italy', category: 'luxury', drive: 'RWD', years: [2014, 2016, 2018], basePrice: 14900000, maxPrice: 21900000, speed: 325, color: '#dc2626', body: 'Суперкар', svg: 'sport' },
  { make: 'Enus', model: 'Phantasm 2018', category: 'luxury', drive: 'RWD', years: [2018, 2020, 2022], basePrice: 15800000, maxPrice: 22800000, speed: 250, color: '#090d16', body: 'Люкс Седан', svg: 'classic' },
  { make: 'Pegassi', model: 'Ursus 4.0 TT', category: 'luxury', drive: 'AWD', years: [2019, 2021, 2023], basePrice: 15900000, maxPrice: 23800000, speed: 306, color: '#eab308', body: 'Супер-Кроссовер', svg: 'suv' },
  { make: 'Pfister', model: '811 GT3RS 2023', category: 'luxury', drive: 'RWD', years: [2022, 2023, 2024], basePrice: 16800000, maxPrice: 24200000, speed: 305, color: '#e2e8f0', body: 'Трек-кар', svg: 'sport' },
  { make: 'Pegassi', model: 'Avendore SJW', category: 'luxury', drive: 'AWD', years: [2019, 2020, 2022], basePrice: 18200000, maxPrice: 25800000, speed: 352, color: '#a855f7', body: 'Гиперкар', svg: 'sport' },
  { make: 'Grotti', model: 'P40', category: 'luxury', drive: 'RWD', years: [1989, 1991, 1992], basePrice: 21800000, maxPrice: 31500000, speed: 324, color: '#dc2626', body: 'Суперкар', svg: 'sport' },
  { make: 'Truffade', model: 'Shiron', category: 'luxury', drive: 'AWD', years: [2018, 2020, 2022], basePrice: 24800000, maxPrice: 35500000, speed: 420, color: '#1e293b', body: 'Гиперкар', svg: 'sport' },
  { make: 'Benefactor', model: 'ASG P-One', category: 'luxury', drive: 'AWD', years: [2022, 2023, 2024], basePrice: 27500000, maxPrice: 41000000, speed: 352, color: '#94a3b8', body: 'Гиперкар', svg: 'sport' },
  { make: 'Grotti', model: 'SP90 Strata', category: 'luxury', drive: 'AWD', years: [2022, 2023, 2024], basePrice: 29500000, maxPrice: 44000000, speed: 340, color: '#dc2626', body: 'Гиперкар', svg: 'sport' },
  { make: 'Progen', model: 'SpeedT', category: 'luxury', drive: 'RWD', years: [2021, 2022, 2023], basePrice: 30500000, maxPrice: 46000000, speed: 403, color: '#0f172a', body: 'Гиперкар', svg: 'sport' },
  { make: 'Pegassi', model: 'Rewuelto', category: 'luxury', drive: 'AWD', years: [2024, 2025, 2026], basePrice: 31500000, maxPrice: 47500000, speed: 350, color: '#f97316', body: 'Гиперкар', svg: 'sport' }
];
