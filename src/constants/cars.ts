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
  suv: {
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

export function getCarSpecs(car: Partial<CarTemplate> | null | undefined) {
  if (!car) return { engineType: 'atmospheric' as const, hasEcu: true, hasCanBus: true, transmissionType: 'automatic' as const };
  const model = (car.model || '').toLowerCase();
  const make = (car.make || '').toLowerCase();
  const name = `${make} ${model}`.toLowerCase();
  const years = car.years || [2010];
  const yearMin = Math.min(...years);

  // 1. Classic carburetor (No ECU, No OBD-II, No Check Engine)
  const isCarb = (
    name.includes('cheburek') ||
    name.includes('beatles 1965') ||
    name.includes('stud boss 1970') ||
    name.includes('wolf mk1') ||
    name.includes('vantura g-1500')
  );

  // 2. Electric vehicle (No ICE, no cylinder scoring/exhaust/oil)
  const isEV = name.includes('cu7 max') || name.includes('teycan');

  // 3. Turbocharger
  const isTurbo = (
    model.includes('turbo') ||
    model.includes('tt') ||
    model.includes('tsi') ||
    name.includes('wolf r 8') ||
    name.includes('waris gr') ||
    name.includes('olivia a7') ||
    name.includes('lance revolution') ||
    name.includes('slivia') ||
    name.includes('imperia mrx sti') ||
    name.includes('superia a80') ||
    name.includes('300xz') ||
    name.includes('gs-r m32') ||
    name.includes('gs-r m34') ||
    name.includes('zelby') ||
    name.includes('w4 f82') ||
    name.includes('330i j20') ||
    name.includes('w5 h10') ||
    name.includes('v6 awand') ||
    name.includes('y5 e70 3.0d') ||
    name.includes('mainland gt w12') ||
    name.includes('shiron') ||
    name.includes('asg p-one') ||
    name.includes('sp90 strata') ||
    name.includes('speedt') ||
    name.includes('rewuelto')
  );

  // 4. Transmission
  const isManualOnly = (
    isCarb ||
    name.includes('classic 07') ||
    name.includes('14-line') ||
    name.includes('prior 16v') ||
    name.includes('taiga legend') ||
    name.includes('carry') ||
    name.includes('ae86') ||
    name.includes('entegra type r') ||
    name.includes('myata 1990') ||
    name.includes('lance revolution 6')
  );

  const engineType = isEV ? ('electric' as const) : (isCarb ? ('carburetor' as const) : (isTurbo ? ('turbo' as const) : ('atmospheric' as const)));
  const hasEcu = !isCarb;
  const hasCanBus = hasEcu && !isCarb && yearMin >= 2004 && car.category !== 'budget';
  const transmissionType = isEV ? ('direct' as const) : (isManualOnly ? ('manual' as const) : ('automatic' as const));

  return { engineType, hasEcu, hasCanBus, transmissionType };
}

export const VEHICLE_DATABASE = [
  // КЛАСС 1: БЮДЖЕТ / АВТОХЛАМ / РЕТРО (1975–2015)
  { id: 'cheburek_1982', name: 'Rune Cheburek 2106', year: 1982, class: 'budget', basePrice: 85000, marketRange: [60000, 110000] },
  { id: 'classic_1998', name: 'Rune 2107 Classic', year: 1998, class: 'budget', basePrice: 110000, marketRange: [80000, 140000] },
  { id: 'club_mk1_1984', name: 'BF Club MK1', year: 1984, class: 'budget', basePrice: 130000, marketRange: [90000, 165000] },
  { id: 'sputnik_1993', name: 'Rune Sputnik 2109', year: 1993, class: 'budget', basePrice: 120000, marketRange: [85000, 150000] },
  { id: 'oka_1996', name: 'Rune Oka 1111', year: 1996, class: 'budget', basePrice: 65000, marketRange: [45000, 85000] },
  { id: 'volga_1979', name: 'Rune Volga 24', year: 1979, class: 'budget', basePrice: 190000, marketRange: [130000, 260000] },
  { id: 'desyatka_2001', name: 'Rune Desyatka 2110', year: 2001, class: 'budget', basePrice: 160000, marketRange: [110000, 210000] },
  { id: 'priora_2009', name: 'Rune Priora Prime', year: 2009, class: 'budget', basePrice: 280000, marketRange: [210000, 350000] },
  { id: 'granta_2014', name: 'Rune Granta Drive', year: 2014, class: 'budget', basePrice: 390000, marketRange: [300000, 480000] },
  { id: 'solaris_2015', name: 'Bollokan Solaris 1.6', year: 2015, class: 'budget', basePrice: 580000, marketRange: [470000, 710000] },
  { id: 'polo_2016', name: 'BF Polo City Line', year: 2016, class: 'budget', basePrice: 620000, marketRange: [510000, 750000] },
  { id: 'logan_2011', name: 'Cheval Logan Steppe', year: 2011, class: 'budget', basePrice: 340000, marketRange: [270000, 430000] },
  { id: 'lancer_2007', name: 'Maibatsu Lancer IX 1.6', year: 2007, class: 'budget', basePrice: 420000, marketRange: [330000, 520000] },
  { id: 'focus_2011', name: 'Vapid Focus Trend', year: 2011, class: 'budget', basePrice: 490000, marketRange: [390000, 600000] },
  { id: 'cheburek_2101_1985', name: 'RUNE Cheburek 2101', year: 1985, class: 'budget', basePrice: 38000, marketRange: [28000, 52000] },
  { id: 'maxiz_2005', name: 'Weeny Maxiz 2005', year: 2005, class: 'budget', basePrice: 52000, marketRange: [38000, 68000] },
  { id: 'kalina_2010', name: 'Rune Kalina 2010', year: 2010, class: 'budget', basePrice: 290000, marketRange: [220000, 370000] },
  { id: 'rio_2012', name: 'Kia Rio 2012', year: 2012, class: 'budget', basePrice: 350000, marketRange: [270000, 440000] },
  { id: 'cerato_2014', name: 'Kia Cerato 2014', year: 2014, class: 'budget', basePrice: 430000, marketRange: [340000, 540000] },
  { id: 'accent_2013', name: 'Hyundai Accent 2013', year: 2013, class: 'budget', basePrice: 380000, marketRange: [290000, 490000] },
  { id: 'solaris_2012', name: 'Bollokan Solaris 2012', year: 2012, class: 'budget', basePrice: 450000, marketRange: [350000, 580000] },
  { id: 'vivaro_2018', name: 'Vapid Vivaro 2018', year: 2018, class: 'budget', basePrice: 750000, marketRange: [600000, 920000] },

  // КЛАСС 2: КОМФОРТ (2005–2022)
  { id: 'camry_v40_2008', name: 'Karin Camry V40 2.4', year: 2008, class: 'comfort', basePrice: 950000, marketRange: [800000, 1150000] },
  { id: 'camry_v50_2014', name: 'Karin Camry V50 2.5', year: 2014, class: 'comfort', basePrice: 1450000, marketRange: [1250000, 1700000] },
  { id: 'octavia_2016', name: 'Vulcar Octavia 1.8T', year: 2016, class: 'comfort', basePrice: 1200000, marketRange: [1000000, 1420000] },
  { id: 'mondeo_2015', name: 'Vapid Mondeo Titan 2.0', year: 2015, class: 'comfort', basePrice: 1100000, marketRange: [920000, 1300000] },
  { id: 'optima_2018', name: 'Bollokan Optima Prime 2.4', year: 2018, class: 'comfort', basePrice: 1550000, marketRange: [1350000, 1800000] },
  { id: 'sonata_2020', name: 'Bollokan Sonata Stream', year: 2020, class: 'comfort', basePrice: 1850000, marketRange: [1600000, 2150000] },
  { id: 'teana_2012', name: 'Annis Teana Lounge V6', year: 2012, class: 'comfort', basePrice: 1050000, marketRange: [880000, 1250000] },
  { id: 'corolla_2013', name: 'Karin Corolla Apex 1.6', year: 2013, class: 'comfort', basePrice: 890000, marketRange: [740000, 1050000] },
  { id: 'civic_2011', name: 'Dinka Civic Aero 1.8', year: 2011, class: 'comfort', basePrice: 820000, marketRange: [690000, 970000] },
  { id: 'golf7_2015', name: 'BF Golf MK7 Turbo', year: 2015, class: 'comfort', basePrice: 1280000, marketRange: [1100000, 1500000] },
  { id: 'passat_cc_2013', name: 'BF Passat CC Sport', year: 2013, class: 'comfort', basePrice: 1180000, marketRange: [980000, 1390000] },
  { id: 'mazda6_2016', name: 'Annis Mazda 6 Zoom', year: 2016, class: 'comfort', basePrice: 1380000, marketRange: [1180000, 1620000] },
  { id: 'focis_ii_2010', name: 'Vapid Focis II Restyle', year: 2010, class: 'comfort', basePrice: 280000, marketRange: [220000, 360000] },
  { id: 'tri_bk_2008', name: 'Annis Tri BK Restyle', year: 2008, class: 'comfort', basePrice: 295000, marketRange: [230000, 380000] },
  { id: 'bull_2014', name: 'Vapid Bull', year: 2014, class: 'comfort', basePrice: 340000, marketRange: [270000, 440000] },
  { id: 'myata_1990', name: 'Annis Myata 1990', year: 1990, class: 'comfort', basePrice: 360000, marketRange: [280000, 460000] },
  { id: 'c_elantra_2015', name: 'Hyundai C-Elantra 2015', year: 2015, class: 'comfort', basePrice: 480000, marketRange: [380000, 620000] },
  { id: 'i30_2016', name: 'Kari I30 2016', year: 2016, class: 'comfort', basePrice: 520000, marketRange: [420000, 660000] },
  { id: 'qashqai_2017', name: 'Nissan Qashqai 2017', year: 2017, class: 'comfort', basePrice: 580000, marketRange: [470000, 720000] },
  { id: 'sportage_2018', name: 'Kia Sportage 2018', year: 2018, class: 'comfort', basePrice: 650000, marketRange: [520000, 810000] },
  { id: 'jetta_2019', name: 'Vapid Jetta 2019', year: 2019, class: 'comfort', basePrice: 720000, marketRange: [580000, 890000] },
  { id: 'octavia_a7_2019', name: 'Vulcar Octavia A7 2019', year: 2019, class: 'comfort', basePrice: 1350000, marketRange: [1150000, 1620000] },
  { id: 'accord_2020', name: 'Karin Accord 2020', year: 2020, class: 'comfort', basePrice: 1600000, marketRange: [1350000, 1920000] },
  { id: 'malibu_2016', name: 'Cheval Malibu 2016', year: 2016, class: 'comfort', basePrice: 890000, marketRange: [720000, 1080000] },
  { id: 'cruze_2017', name: 'Vapid Cruze 2017', year: 2017, class: 'comfort', basePrice: 920000, marketRange: [750000, 1120000] },

  // КЛАСС 3: БИЗНЕС (1998–2023)
  { id: 'bmw_e39_2002', name: 'Übermacht W5 E39 530i', year: 2002, class: 'business', basePrice: 980000, marketRange: [750000, 1300000] },
  { id: 'bmw_e60_2008', name: 'Übermacht W5 E60 535i', year: 2008, class: 'business', basePrice: 1350000, marketRange: [1100000, 1680000] },
  { id: 'bmw_f10_2015', name: 'Übermacht W5 F10 Executive', year: 2015, class: 'business', basePrice: 2400000, marketRange: [2050000, 2850000] },
  { id: 'bmw_m5_2021', name: 'Übermacht W5 H90 Competition', year: 2021, class: 'business', basePrice: 7800000, marketRange: [6900000, 9200000] },
  { id: 'merc_w211_2006', name: 'Benefactor E-series W211 Elegance', year: 2006, class: 'business', basePrice: 1150000, marketRange: [900000, 1450000] },
  { id: 'merc_w212_2013', name: 'Benefactor E-series W212 Avantgarde', year: 2013, class: 'business', basePrice: 1950000, marketRange: [1650000, 2350000] },
  { id: 'merc_w221_2010', name: 'Benefactor S-series W221 Long', year: 2010, class: 'business', basePrice: 2200000, marketRange: [1750000, 2750000] },
  { id: 'merc_w222_2018', name: 'Benefactor S-series W222 Maybach', year: 2018, class: 'business', basePrice: 6500000, marketRange: [5600000, 7800000] },
  { id: 'audi_a6_2017', name: 'Obey A6 Quattro', year: 2017, class: 'business', basePrice: 2600000, marketRange: [2250000, 3100000] },
  { id: 'audi_a8_2016', name: 'Obey A8 Long', year: 2016, class: 'business', basePrice: 3200000, marketRange: [2700000, 3850000] },
  { id: 'crown_2004', name: 'Karin Crown Royal Saloon', year: 2004, class: 'business', basePrice: 1100000, marketRange: [900000, 1380000] },
  { id: 'lexus_gs_2014', name: 'Emperor GS 350', year: 2014, class: 'business', basePrice: 2100000, marketRange: [1800000, 2500000] },
  { id: 'audi_80_1996', name: 'Obey 80 B4 1996', year: 1996, class: 'business', basePrice: 210000, marketRange: [170000, 280000] },
  { id: 'bmw_e28_1987', name: 'Ubermacht W5 E28', year: 1987, class: 'business', basePrice: 260000, marketRange: [200000, 350000] },
  { id: 'bmw_e34_1993', name: 'Ubermacht 5-line E34', year: 1993, class: 'business', basePrice: 320000, marketRange: [250000, 420000] },
  { id: 'bmw_e39_1999', name: 'Ubermacht W5 E39', year: 1999, class: 'business', basePrice: 420000, marketRange: [330000, 550000] },
  { id: 'bmw_e38_1998', name: 'Ubermacht 7-line E38', year: 1998, class: 'business', basePrice: 540000, marketRange: [420000, 720000] },
  { id: 'bmw_e90_2008', name: 'Ubermacht 3-line E90', year: 2008, class: 'business', basePrice: 570000, marketRange: [450000, 750000] },
  { id: 'merc_w140_2000', name: 'Benefactor S-series W140', year: 2000, class: 'business', basePrice: 480000, marketRange: [380000, 620000] },
  { id: 'merc_w220_2004', name: 'Benefactor E-series W220', year: 2004, class: 'business', basePrice: 720000, marketRange: [580000, 920000] },
  { id: 'lexus_es_2012', name: 'Emperor ES 350', year: 2012, class: 'business', basePrice: 950000, marketRange: [780000, 1180000] },
  { id: 'volvo_s60_2016', name: 'Volvo S60 2016', year: 2016, class: 'business', basePrice: 1350000, marketRange: [1100000, 1680000] },
  { id: 'volvo_s90_2018', name: 'Volvo S90 2018', year: 2018, class: 'business', basePrice: 2100000, marketRange: [1750000, 2600000] },
  { id: 'infiniti_q50_2019', name: 'Infiniti Q50 2019', year: 2019, class: 'business', basePrice: 1650000, marketRange: [1350000, 2050000] },
  { id: 'cadillac_cts_2017', name: 'Cadillac CTS 2017', year: 2017, class: 'business', basePrice: 1420000, marketRange: [1150000, 1780000] },
  { id: 'lincoln_mkc_2018', name: 'Lincoln MKC 2018', year: 2018, class: 'business', basePrice: 1550000, marketRange: [1250000, 1920000] },
  { id: 'tesla_model_s_2020', name: 'Tesla Model S 2020', year: 2020, class: 'business', basePrice: 4800000, marketRange: [4000000, 6200000] },

  // КЛАСС 4: ВНЕДОРОЖНИКИ И КРОССОВЕРЫ (1985–2024)
  { id: 'taiga_2019', name: 'Rune Taiga 4x4 Urban', year: 2019, class: 'suv', basePrice: 620000, marketRange: [500000, 760000] },
  { id: 'hunter_2008', name: 'Rune Hunter Trooper', year: 2008, class: 'suv', basePrice: 480000, marketRange: [380000, 600000] },
  { id: 'duster_2016', name: 'Cheval Duster Cross 4WD', year: 2016, class: 'suv', basePrice: 890000, marketRange: [740000, 1060000] },
  { id: 'rav4_2018', name: 'Karin RAV4 Cross 2.5', year: 2018, class: 'suv', basePrice: 2300000, marketRange: [1950000, 2700000] },
  { id: 'prado_2017', name: 'Karin Prado 150 Horizon', year: 2017, class: 'suv', basePrice: 3800000, marketRange: [3200000, 4500000] },
  { id: 'lc100_2004', name: 'Karin Grand Cruiser 100 V8', year: 2004, class: 'suv', basePrice: 1950000, marketRange: [1550000, 2400000] },
  { id: 'lc200_2016', name: 'Karin Grand Cruiser 200 V8', year: 2016, class: 'suv', basePrice: 4900000, marketRange: [4200000, 5800000] },
  { id: 'lc300_2022', name: 'Karin Grand Cruiser 300 GR', year: 2022, class: 'suv', basePrice: 9600000, marketRange: [8500000, 11200000] },
  { id: 'g500_2015', name: 'Benefactor G-series 500 V8', year: 2015, class: 'suv', basePrice: 6200000, marketRange: [5200000, 7400000] },
  { id: 'g63_2021', name: 'Benefactor G-series 63 Biturbo', year: 2021, class: 'suv', basePrice: 14500000, marketRange: [12800000, 17200000] },
  { id: 'patrol_2017', name: 'Annis Patrol Desert V8', year: 2017, class: 'suv', basePrice: 3400000, marketRange: [2850000, 4100000] },
  { id: 'cybertruck_2024', name: 'Coil Cybertruck Offroad', year: 2024, class: 'suv', basePrice: 11200000, marketRange: [9800000, 13500000] },

  // КЛАСС 5: СПОРТ И JDM (1992–2023)
  { id: 'mark2_1999', name: 'Karin Mark II Tourer V', year: 1999, class: 'sport', basePrice: 1650000, marketRange: [1300000, 2200000] },
  { id: 'chaser_1998', name: 'Karin Chaser Tourer 100', year: 1998, class: 'sport', basePrice: 1750000, marketRange: [1400000, 2350000] },
  { id: 'cresta_1997', name: 'Karin Cresta 100 Exceed', year: 1997, class: 'sport', basePrice: 1250000, marketRange: [950000, 1600000] },
  { id: 'r32_1993', name: 'Annis Skyline R32 GTR', year: 1993, class: 'sport', basePrice: 3800000, marketRange: [3100000, 4900000] },
  { id: 'r34_2000', name: 'Annis Skyline R34 GT-T', year: 2000, class: 'sport', basePrice: 4600000, marketRange: [3800000, 5900000] },
  { id: 's15_2001', name: 'Annis Silvia S15 Spec-R', year: 2001, class: 'sport', basePrice: 2800000, marketRange: [2250000, 3550000] },
  { id: 'supra_a80_1997', name: 'Karin Supra A80 TwinTurbo', year: 1997, class: 'sport', basePrice: 6200000, marketRange: [5100000, 7800000] },
  { id: 'rx7_2001', name: 'Annis RX-7 Rotary Spirit', year: 2001, class: 'sport', basePrice: 3400000, marketRange: [2750000, 4300000] },
  { id: 'wrx_sti_2007', name: 'Karin WRX STI Rally', year: 2007, class: 'sport', basePrice: 1900000, marketRange: [1550000, 2400000] },
  { id: 'evo9_2006', name: 'Maibatsu Evolution IX MR', year: 2006, class: 'sport', basePrice: 2700000, marketRange: [2200000, 3450000] },
  { id: '350z_2005', name: 'Annis 350Z Fairlady', year: 2005, class: 'sport', basePrice: 1450000, marketRange: [1150000, 1850000] },
  { id: 'gt86_2017', name: 'Karin GT86 Boxer Cup', year: 2017, class: 'sport', basePrice: 2100000, marketRange: [1750000, 2600000] },

  // КЛАСС 6: ЛЮКС И ГИПЕРКАРЫ (СУПЕР-ДЖЕКПОТЫ, 2016–2024)
  { id: 'chiron_2021', name: 'Truffade Shiron W16 Grand', year: 2021, class: 'luxury', basePrice: 42000000, marketRange: [38000000, 49000000] },
  { id: 'cullinan_2022', name: 'Enus Callinon Diamond V12', year: 2022, class: 'luxury', basePrice: 31000000, marketRange: [27500000, 36000000] },
  { id: 'phantom_2020', name: 'Enus Phantasm Sovereign', year: 2020, class: 'luxury', basePrice: 26000000, marketRange: [23000000, 31000000] },
  { id: 'aventador_2018', name: 'Pegassi Aventador V12', year: 2018, class: 'luxury', basePrice: 22500000, marketRange: [19500000, 26500000] },
  { id: 'revuelto_2024', name: 'Pegassi Rewuelto Hybrid', year: 2024, class: 'luxury', basePrice: 36000000, marketRange: [32000000, 43000000] },
  { id: 'urus_2023', name: 'Pegassi Urus Performante', year: 2023, class: 'luxury', basePrice: 19800000, marketRange: [17500000, 23500000] },
  { id: 'sf90_2023', name: 'Grotti SF90 Stradale', year: 2023, class: 'luxury', basePrice: 29000000, marketRange: [25500000, 34000000] },
  { id: 'f8_2021', name: 'Grotti F8 Tributo', year: 2021, class: 'luxury', basePrice: 18500000, marketRange: [16000000, 22000000] },
  { id: 'porsche_911_2023', name: 'Pfister 911 Turbo S', year: 2023, class: 'luxury', basePrice: 16500000, marketRange: [14200000, 19500000] },
  { id: 'taycan_2022', name: 'Pfister Taycan Lightning EV', year: 2022, class: 'luxury', basePrice: 11500000, marketRange: [9800000, 13800000] }
];

export const CAR_TEMPLATES: CarTemplate[] = [
  // КЛАСС 1: БЮДЖЕТ / АВТОХЛАМ / РЕТРО (1975–2015)
  {make: 'Rune',model: 'Cheburek 2106',category: 'budget',drive: 'RWD',years: [1980,1982,1983],basePrice: 85000,maxPrice: 110000,speed: 150,color: '#94a3b8',body: 'Седан',svg: 'classic'},
  {make: 'Rune',model: '2107 Classic',category: 'budget',drive: 'RWD',years: [1996,1998,1999],basePrice: 110000,maxPrice: 140000,speed: 150,color: '#94a3b8',body: 'Седан',svg: 'classic'},
  {make: 'BF',model: 'Club MK1',category: 'budget',drive: 'FWD',years: [1982,1984,1985],basePrice: 130000,maxPrice: 165000,speed: 160,color: '#94a3b8',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Rune',model: 'Sputnik 2109',category: 'budget',drive: 'FWD',years: [1991,1993,1994],basePrice: 120000,maxPrice: 150000,speed: 160,color: '#94a3b8',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Rune',model: 'Oka 1111',category: 'budget',drive: 'FWD',years: [1994,1996,1997],basePrice: 65000,maxPrice: 85000,speed: 160,color: '#94a3b8',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Rune',model: 'Volga 24',category: 'budget',drive: 'RWD',years: [1977,1979,1980],basePrice: 190000,maxPrice: 260000,speed: 150,color: '#94a3b8',body: 'Седан',svg: 'classic'},
  {make: 'Rune',model: 'Desyatka 2110',category: 'budget',drive: 'FWD',years: [1999,2001,2002],basePrice: 160000,maxPrice: 210000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'Rune',model: 'Priora Prime',category: 'budget',drive: 'FWD',years: [2007,2009,2010],basePrice: 280000,maxPrice: 350000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'Rune',model: 'Granta Drive',category: 'budget',drive: 'FWD',years: [2012,2014,2015],basePrice: 390000,maxPrice: 480000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'Bollokan',model: 'Solaris 1.6',category: 'budget',drive: 'FWD',years: [2013,2015,2016],basePrice: 580000,maxPrice: 710000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'BF',model: 'Polo City Line',category: 'budget',drive: 'FWD',years: [2014,2016,2017],basePrice: 620000,maxPrice: 750000,speed: 160,color: '#94a3b8',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Cheval',model: 'Logan Steppe',category: 'budget',drive: 'FWD',years: [2009,2011,2012],basePrice: 340000,maxPrice: 430000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'Maibatsu',model: 'Lancer IX 1.6',category: 'budget',drive: 'FWD',years: [2005,2007,2008],basePrice: 420000,maxPrice: 520000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},
  {make: 'Vapid',model: 'Focus Trend',category: 'budget',drive: 'FWD',years: [2009,2011,2012],basePrice: 490000,maxPrice: 600000,speed: 175,color: '#94a3b8',body: 'Седан',svg: 'sedan'},

  // КЛАСС 2: КОМФОРТ (2005–2022)
  {make: 'Karin',model: 'Camry V40 2.4',category: 'comfort',drive: 'FWD',years: [2006,2008,2009],basePrice: 950000,maxPrice: 1150000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Karin',model: 'Camry V50 2.5',category: 'comfort',drive: 'FWD',years: [2012,2014,2015],basePrice: 1450000,maxPrice: 1700000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Vulcar',model: 'Octavia 1.8T',category: 'comfort',drive: 'FWD',years: [2014,2016,2017],basePrice: 1200000,maxPrice: 1420000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Vapid',model: 'Mondeo Titan 2.0',category: 'comfort',drive: 'FWD',years: [2013,2015,2016],basePrice: 1100000,maxPrice: 1300000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Bollokan',model: 'Optima Prime 2.4',category: 'comfort',drive: 'FWD',years: [2016,2018,2019],basePrice: 1550000,maxPrice: 1800000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Bollokan',model: 'Sonata Stream',category: 'comfort',drive: 'FWD',years: [2018,2020,2021],basePrice: 1850000,maxPrice: 2150000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Annis',model: 'Teana Lounge V6',category: 'comfort',drive: 'FWD',years: [2010,2012,2013],basePrice: 1050000,maxPrice: 1250000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Karin',model: 'Corolla Apex 1.6',category: 'comfort',drive: 'FWD',years: [2011,2013,2014],basePrice: 890000,maxPrice: 1050000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Dinka',model: 'Civic Aero 1.8',category: 'comfort',drive: 'FWD',years: [2009,2011,2012],basePrice: 820000,maxPrice: 970000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'BF',model: 'Golf MK7 Turbo',category: 'comfort',drive: 'FWD',years: [2013,2015,2016],basePrice: 1280000,maxPrice: 1500000,speed: 210,color: '#2563eb',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'BF',model: 'Passat CC Sport',category: 'comfort',drive: 'FWD',years: [2011,2013,2014],basePrice: 1180000,maxPrice: 1390000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},
  {make: 'Annis',model: 'Mazda 6 Zoom',category: 'comfort',drive: 'FWD',years: [2014,2016,2017],basePrice: 1380000,maxPrice: 1620000,speed: 205,color: '#2563eb',body: 'Седан',svg: 'sedan'},

  // КЛАСС 3: БИЗНЕС (1998–2023)
  {make: 'Übermacht',model: 'W5 E39 530i',category: 'business',drive: 'RWD',years: [2000,2002,2003],basePrice: 980000,maxPrice: 1300000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Übermacht',model: 'W5 E60 535i',category: 'business',drive: 'RWD',years: [2006,2008,2009],basePrice: 1350000,maxPrice: 1680000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Übermacht',model: 'W5 F10 Executive',category: 'business',drive: 'RWD',years: [2013,2015,2016],basePrice: 2400000,maxPrice: 2850000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Übermacht',model: 'W5 H90 Competition',category: 'business',drive: 'RWD',years: [2019,2021,2022],basePrice: 7800000,maxPrice: 9200000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Benefactor',model: 'E-series W211 Elegance',category: 'business',drive: 'RWD',years: [2004,2006,2007],basePrice: 1150000,maxPrice: 1450000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Benefactor',model: 'E-series W212 Avantgarde',category: 'business',drive: 'RWD',years: [2011,2013,2014],basePrice: 1950000,maxPrice: 2350000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Benefactor',model: 'S-series W221 Long',category: 'business',drive: 'AWD',years: [2008,2010,2011],basePrice: 2200000,maxPrice: 2750000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Benefactor',model: 'S-series W222 Maybach',category: 'business',drive: 'RWD',years: [2016,2018,2019],basePrice: 6500000,maxPrice: 7800000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Obey',model: 'A6 Quattro',category: 'business',drive: 'AWD',years: [2015,2017,2018],basePrice: 2600000,maxPrice: 3100000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Obey',model: 'A8 Long',category: 'business',drive: 'AWD',years: [2014,2016,2017],basePrice: 3200000,maxPrice: 3850000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Karin',model: 'Crown Royal Saloon',category: 'business',drive: 'RWD',years: [2002,2004,2005],basePrice: 1100000,maxPrice: 1380000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},
  {make: 'Emperor',model: 'GS 350',category: 'business',drive: 'RWD',years: [2012,2014,2015],basePrice: 2100000,maxPrice: 2500000,speed: 250,color: '#0f172a',body: 'Седан',svg: 'sedan'},

  // КЛАСС 4: ВНЕДОРОЖНИКИ И КРОССОВЕРЫ (1985–2024)
  {make: 'Rune',model: 'Taiga 4x4 Urban',category: 'suv',drive: 'AWD',years: [2017,2019,2020],basePrice: 620000,maxPrice: 760000,speed: 210,color: '#15803d',body: 'Внедорожник',svg: 'suv'},
  {make: 'Rune',model: 'Hunter Trooper',category: 'suv',drive: 'AWD',years: [2006,2008,2009],basePrice: 480000,maxPrice: 600000,speed: 210,color: '#15803d',body: 'Внедорожник',svg: 'suv'},
  {make: 'Cheval',model: 'Duster Cross 4WD',category: 'suv',drive: 'AWD',years: [2014,2016,2017],basePrice: 890000,maxPrice: 1060000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Karin',model: 'RAV4 Cross 2.5',category: 'suv',drive: 'AWD',years: [2016,2018,2019],basePrice: 2300000,maxPrice: 2700000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Karin',model: 'Prado 150 Horizon',category: 'suv',drive: 'AWD',years: [2015,2017,2018],basePrice: 3800000,maxPrice: 4500000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Karin',model: 'Grand Cruiser 100 V8',category: 'suv',drive: 'AWD',years: [2002,2004,2005],basePrice: 1950000,maxPrice: 2400000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Karin',model: 'Grand Cruiser 200 V8',category: 'suv',drive: 'AWD',years: [2014,2016,2017],basePrice: 4900000,maxPrice: 5800000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Karin',model: 'Grand Cruiser 300 GR',category: 'suv',drive: 'AWD',years: [2020,2022,2023],basePrice: 9600000,maxPrice: 11200000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Benefactor',model: 'G-series 500 V8',category: 'suv',drive: 'AWD',years: [2013,2015,2016],basePrice: 6200000,maxPrice: 7400000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Benefactor',model: 'G-series 63 Biturbo',category: 'suv',drive: 'AWD',years: [2019,2021,2022],basePrice: 14500000,maxPrice: 17200000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Annis',model: 'Patrol Desert V8',category: 'suv',drive: 'AWD',years: [2015,2017,2018],basePrice: 3400000,maxPrice: 4100000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'Coil',model: 'Cybertruck Offroad',category: 'suv',drive: 'AWD',years: [2022,2024,2025],basePrice: 11200000,maxPrice: 13500000,speed: 210,color: '#15803d',body: 'Кроссовер',svg: 'suv'},
  {make: 'RUNE',model: 'Cheburek 2101',category: 'budget',drive: 'RWD',years: [1982,1985,1988],basePrice: 38000,maxPrice: 75000,speed: 142,color: '#eab308',body: 'Седан',svg: 'classic'},
  {make: 'Weeny',model: 'Maxiz 2005',category: 'budget',drive: 'FWD',years: [2004,2005,2007],basePrice: 52000,maxPrice: 95000,speed: 145,color: '#38bdf8',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Vapid',model: 'Focis II Restyle',category: 'comfort',drive: 'FWD',years: [2008,2010,2011],basePrice: 280000,maxPrice: 440000,speed: 202,color: '#2563eb',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Annis',model: 'Tri BK Restyle',category: 'comfort',drive: 'FWD',years: [2006,2008,2009],basePrice: 295000,maxPrice: 460000,speed: 204,color: '#dc2626',body: 'Хэтчбек',svg: 'hatch'},
  {make: 'Vapid',model: 'Bull',category: 'comfort',drive: 'FWD',years: [2012,2014,2016],basePrice: 340000,maxPrice: 520000,speed: 248,color: '#334155',body: 'Седан',svg: 'sedan'},
  {make: 'Annis',model: 'Myata 1990',category: 'comfort',drive: 'RWD',years: [1990,1992,1995],basePrice: 360000,maxPrice: 570000,speed: 198,color: '#dc2626',body: 'Родстер',svg: 'sport'},
  {make: 'Obey',model: '80 B4 1996',category: 'business',drive: 'FWD',years: [1993,1995,1996],basePrice: 210000,maxPrice: 360000,speed: 222,color: '#64748b',body: 'Седан',svg: 'classic'},
  {make: 'Ubermacht',model: 'W5 E28',category: 'business',drive: 'RWD',years: [1985,1987,1988],basePrice: 260000,maxPrice: 430000,speed: 230,color: '#334155',body: 'Седан',svg: 'classic'},
  {make: 'Ubermacht',model: '5-line E34',category: 'business',drive: 'RWD',years: [1991,1993,1995],basePrice: 320000,maxPrice: 520000,speed: 235,color: '#020617',body: 'Седан',svg: 'classic'},
  {make: 'Ubermacht',model: 'W5 E39',category: 'business',drive: 'RWD',years: [1999,2001,2003],basePrice: 420000,maxPrice: 660000,speed: 250,color: '#090d16',body: 'Седан',svg: 'sport'},
  {make: 'Ubermacht',model: '7-line E38',category: 'business',drive: 'RWD',years: [1996,1998,2000],basePrice: 540000,maxPrice: 840000,speed: 250,color: '#090d16',body: 'Седан',svg: 'sedan'},
  {make: 'Ubermacht',model: '3-line E90',category: 'business',drive: 'RWD',years: [2006,2008,2011],basePrice: 570000,maxPrice: 880000,speed: 250,color: '#1d4ed8',body: 'Седан',svg: 'sedan'},
  {make: 'RUNE',model: 'Taiga Legend',category: 'suv',drive: 'AWD',years: [2015,2018,2021],basePrice: 310000,maxPrice: 510000,speed: 140,color: '#15803d',body: 'Внедорожник',svg: 'suv'},
  {make: 'BF',model: 'Bigfoot 2014',category: 'suv',drive: 'AWD',years: [2012,2014,2016],basePrice: 510000,maxPrice: 780000,speed: 200,color: '#64748b',body: 'Кроссовер',svg: 'suv'},
  {make: 'Pfister',model: 'Rayenne 955 Turbo',category: 'suv',drive: 'AWD',years: [2004,2006,2008],basePrice: 550000,maxPrice: 920000,speed: 268,color: '#1e293b',body: 'Внедорожник',svg: 'suv'},
  {make: 'Ubermacht',model: 'Y5 E53',category: 'suv',drive: 'AWD',years: [2003,2005,2006],basePrice: 610000,maxPrice: 940000,speed: 222,color: '#090d16',body: 'Внедорожник',svg: 'suv'},
  {make: 'BF',model: 'Twareg',category: 'suv',drive: 'AWD',years: [2008,2011,2013],basePrice: 960000,maxPrice: 1450000,speed: 220,color: '#0f172a',body: 'Внедорожник',svg: 'suv'},
  {make: 'Benefactor',model: 'Ml63 2010',category: 'suv',drive: 'AWD',years: [2008,2010,2011],basePrice: 1020000,maxPrice: 1620000,speed: 250,color: '#475569',body: 'Внедорожник',svg: 'suv'},
  {make: 'Annis',model: '350x',category: 'sport',drive: 'RWD',years: [2003,2005,2007],basePrice: 790000,maxPrice: 1280000,speed: 250,color: '#f59e0b',body: 'Купе',svg: 'sport'},
  {make: 'Annis',model: 'Slivia S13',category: 'sport',drive: 'RWD',years: [1991,1993,1994],basePrice: 840000,maxPrice: 1320000,speed: 244,color: '#16a34a',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'Marco 2 JZX100',category: 'sport',drive: 'RWD',years: [1998,2000,2001],basePrice: 890000,maxPrice: 1480000,speed: 252,color: '#ffffff',body: 'Седан',svg: 'sport'},
  {make: 'Ubermacht',model: 'W3 E46',category: 'sport',drive: 'RWD',years: [2001,2003,2005],basePrice: 940000,maxPrice: 1460000,speed: 275,color: '#eab308',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'Imperia MRX STI 1',category: 'sport',drive: 'AWD',years: [2004,2006,2008],basePrice: 980000,maxPrice: 1620000,speed: 250,color: '#1d4ed8',body: 'Седан',svg: 'sport'},
  {make: 'Annis',model: '300XZ 1994',category: 'sport',drive: 'RWD',years: [1992,1994,1996],basePrice: 1080000,maxPrice: 1720000,speed: 250,color: '#090d16',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'ZBR St 2020',category: 'sport',drive: 'RWD',years: [2018,2020,2021],basePrice: 1120000,maxPrice: 1720000,speed: 228,color: '#2563eb',body: 'Купе',svg: 'sport'},
  {make: 'Coil',model: 'CU7 Max 2024',category: 'luxury',drive: 'AWD',years: [2024,2025,2026],basePrice: 8900000,maxPrice: 13200000,speed: 350,color: '#06b6d4',body: 'Электрокар',svg: 'sport'},
  {make: 'Benefactor',model: 'M-Bach S560',category: 'luxury',drive: 'RWD',years: [2018,2020,2022],basePrice: 9400000,maxPrice: 14200000,speed: 250,color: '#090d16',body: 'Люкс Седан',svg: 'sedan'},
  {make: 'Enus',model: 'Mainland GT W12',category: 'luxury',drive: 'AWD',years: [2016,2018,2021],basePrice: 10400000,maxPrice: 15800000,speed: 333,color: '#065f46',body: 'Гран-Туризмо',svg: 'sport'},
  {make: 'Pfister',model: 'Teycan',category: 'luxury',drive: 'AWD',years: [2021,2022,2023],basePrice: 10800000,maxPrice: 16200000,speed: 260,color: '#38bdf8',body: 'Седан',svg: 'sport'},
  {make: 'Pfister',model: '811 Turbo S 2021',category: 'luxury',drive: 'AWD',years: [2020,2021,2023],basePrice: 12400000,maxPrice: 18200000,speed: 330,color: '#f59e0b',body: 'Спорткупе',svg: 'sport'},
  {make: 'Pegassi',model: 'Hurricane',category: 'luxury',drive: 'AWD',years: [2017,2019,2021],basePrice: 13800000,maxPrice: 20200000,speed: 325,color: '#16a34a',body: 'Суперкар',svg: 'sport'},
  {make: 'Enus',model: 'Shade Extended',category: 'luxury',drive: 'AWD',years: [2017,2019,2021],basePrice: 14800000,maxPrice: 21800000,speed: 250,color: '#1e293b',body: 'Люкс Седан',svg: 'classic'},
  {make: 'Grotti',model: '854 Italy',category: 'luxury',drive: 'RWD',years: [2014,2016,2018],basePrice: 14900000,maxPrice: 21900000,speed: 325,color: '#dc2626',body: 'Суперкар',svg: 'sport'},

  // КЛАСС 5: СПОРТ И JDM (1992–2023)
  {make: 'Karin',model: 'Mark II Tourer V',category: 'sport',drive: 'RWD',years: [1997,1999,2000],basePrice: 1650000,maxPrice: 2200000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Karin',model: 'Chaser Tourer 100',category: 'sport',drive: 'RWD',years: [1996,1998,1999],basePrice: 1750000,maxPrice: 2350000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Karin',model: 'Cresta 100 Exceed',category: 'sport',drive: 'RWD',years: [1995,1997,1998],basePrice: 1250000,maxPrice: 1600000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},
  {make: 'Annis',model: 'Skyline R32 GTR',category: 'sport',drive: 'AWD',years: [1991,1993,1994],basePrice: 3800000,maxPrice: 4900000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Annis',model: 'Skyline R34 GT-T',category: 'sport',drive: 'AWD',years: [1998,2000,2001],basePrice: 4600000,maxPrice: 5900000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Annis',model: 'Silvia S15 Spec-R',category: 'sport',drive: 'RWD',years: [1999,2001,2002],basePrice: 2800000,maxPrice: 3550000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'Supra A80 TwinTurbo',category: 'sport',drive: 'RWD',years: [1995,1997,1998],basePrice: 6200000,maxPrice: 7800000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},
  {make: 'Annis',model: 'RX-7 Rotary Spirit',category: 'sport',drive: 'RWD',years: [1999,2001,2002],basePrice: 3400000,maxPrice: 4300000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'WRX STI Rally',category: 'sport',drive: 'AWD',years: [2005,2007,2008],basePrice: 1900000,maxPrice: 2400000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Maibatsu',model: 'Evolution IX MR',category: 'sport',drive: 'AWD',years: [2004,2006,2007],basePrice: 2700000,maxPrice: 3450000,speed: 260,color: '#dc2626',body: 'Седан',svg: 'sport'},
  {make: 'Annis',model: '350Z Fairlady',category: 'sport',drive: 'RWD',years: [2003,2005,2006],basePrice: 1450000,maxPrice: 1850000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},
  {make: 'Karin',model: 'GT86 Boxer Cup',category: 'sport',drive: 'RWD',years: [2015,2017,2018],basePrice: 2100000,maxPrice: 2600000,speed: 260,color: '#dc2626',body: 'Купе',svg: 'sport'},

  // КЛАСС 6: ЛЮКС И ГИПЕРКАРЫ (СУПЕР-ДЖЕКПОТЫ, 2016–2024)
  {make: 'Truffade',model: 'Shiron W16 Grand',category: 'luxury',drive: 'AWD',years: [2019,2021,2022],basePrice: 42000000,maxPrice: 49000000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Enus',model: 'Callinon Diamond V12',category: 'luxury',drive: 'AWD',years: [2020,2022,2023],basePrice: 31000000,maxPrice: 36000000,speed: 340,color: '#a855f7',body: 'Кроссовер',svg: 'suv'},
  {make: 'Enus',model: 'Phantasm Sovereign',category: 'luxury',drive: 'AWD',years: [2018,2020,2021],basePrice: 26000000,maxPrice: 31000000,speed: 340,color: '#a855f7',body: 'Седан',svg: 'sport'},
  {make: 'Pegassi',model: 'Aventador V12',category: 'luxury',drive: 'AWD',years: [2016,2018,2019],basePrice: 22500000,maxPrice: 26500000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Pegassi',model: 'Rewuelto Hybrid',category: 'luxury',drive: 'AWD',years: [2022,2024,2025],basePrice: 36000000,maxPrice: 43000000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Pegassi',model: 'Urus Performante',category: 'luxury',drive: 'AWD',years: [2021,2023,2024],basePrice: 19800000,maxPrice: 23500000,speed: 340,color: '#a855f7',body: 'Кроссовер',svg: 'suv'},
  {make: 'Grotti',model: 'SF90 Stradale',category: 'luxury',drive: 'AWD',years: [2021,2023,2024],basePrice: 29000000,maxPrice: 34000000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Grotti',model: 'F8 Tributo',category: 'luxury',drive: 'AWD',years: [2019,2021,2022],basePrice: 18500000,maxPrice: 22000000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Pfister',model: '911 Turbo S',category: 'luxury',drive: 'AWD',years: [2021,2023,2024],basePrice: 16500000,maxPrice: 19500000,speed: 340,color: '#a855f7',body: 'Гиперкар',svg: 'sport'},
  {make: 'Pfister',model: 'Taycan Lightning EV',category: 'luxury',drive: 'AWD',years: [2020,2022,2023],basePrice: 11500000,maxPrice: 13800000,speed: 340,color: '#a855f7',body: 'Седан',svg: 'sport'}
];
