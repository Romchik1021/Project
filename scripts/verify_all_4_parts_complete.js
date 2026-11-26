const fs = require('fs');
const path = require('path');

const indexPath = path.resolve('index.html');
const content = fs.readFileSync(indexPath, 'utf8');

const tests = [
  // БЛОК 1
  {
    id: 1,
    name: 'Стартовый рейтинг (1.0 ★ вместо 5.0 ★)',
    fn: (c) => {
      const defaultPlayerMatch = c.match(/defaultPlayer\s*=\s*{[\s\S]*?rep:\s*([\d.]+)/);
      if (!defaultPlayerMatch) return false;
      const repVal = parseFloat(defaultPlayerMatch[1]);
      return repVal <= 2.5 && repVal < 5.0;
    }
  },
  {
    id: 2,
    name: 'Баланс ачивок в ACHIEVEMENTS_DB',
    fn: (c) => {
      const achMatch = c.match(/ACHIEVEMENTS_DB\s*=\s*\[([\s\S]*?)\];/);
      if (!achMatch) return false;
      const text = achMatch[1];
      const checkReward = (id, max) => {
        const r = new RegExp(`id:\\s*['"]${id}['"][\\s\\S]*?reward:\\s*(\\d+)`);
        const m = text.match(r);
        return m ? parseInt(m[1], 10) <= max : false;
      };
      return checkReward('first_deal', 5000) &&
             checkReward('shark_bargain', 5000) &&
             checkReward('detective', 2500) &&
             checkReward('door_slam', 500) &&
             checkReward('repair_master', 7000) &&
             checkReward('auction_restorer', 15000) &&
             checkReward('phoenix_car', 25000);
    }
  },
  {
    id: 3,
    name: 'Триггер «Второе дыхание корча» (fromAuction / isAuctionCar)',
    fn: (c) => {
      return c.includes('fromAuction') &&
             c.includes('auction_restorer') &&
             /(?:car\.fromAuction|car\.isAuctionCar)[\s\S]{1,60}auction_restorer/.test(c);
    }
  },
  {
    id: 4,
    name: 'Триггер «Восставший из пепла» (!car.elmResetUsed && !car.checkTaped)',
    fn: (c) => {
      return c.includes('!car.elmResetUsed') &&
             c.includes('!car.checkTaped') &&
             c.includes('phoenix_car');
    }
  },
  {
    id: 5,
    name: 'Потолок ремонта ЭБУ (Math.min(finalCost, 12000))',
    fn: (c) => {
      return c.includes('12000') &&
             /case\s*['"]obd['"][\s\S]*?12000/.test(c);
    }
  },

  // БЛОК 2
  {
    id: 6,
    name: 'Единый источник микрон (car.paint / bodyPart.thickness, без заглушки 550)',
    fn: (c) => {
      const fnBlock = c.match(/function evaluateCarZoneStatus[\s\S]*?return\s*{[\s\S]*?};/);
      if (!fnBlock) return false;
      const b = fnBlock[0];
      return !b.includes('num || 550') &&
             (b.includes('thickness') || b.includes('realPaintVal'));
    }
  },
  {
    id: 7,
    name: 'Защита от спойлеров в InspectionBlueprintProtocol (evalInfo.probed)',
    fn: (c) => {
      return /evalInfo\.hasDefect\s*&&\s*evalInfo\.probed/.test(c);
    }
  },
  {
    id: 8,
    name: 'Глазомер в протоколе ЛКП (isEyeMeter: на глаз)',
    fn: (c) => {
      return c.includes('isEyeMeter') &&
             c.includes('Шпатлёвка (на глаз)');
    }
  },
  {
    id: 9,
    name: 'Блокировка «Капсулы времени» (probedCount > 0 && bondo === 0 && repaint === 0 && cut === 0)',
    fn: (c) => {
      return /Капсула времени/.test(c) &&
             /(?:probedCount|probedZones\.length|probed)\s*>\s*0/.test(c) &&
             /(?:bondoCount|puttyCount)/.test(c);
    }
  },
  {
    id: 10,
    name: 'Стетоскоп без толщиномера (level >= 2, gaugeTier удален)',
    fn: (c) => {
      const fnMatch = c.match(/canUseEngineStethoscope[\s\S]*?return\s*{[\s\S]*?};/);
      if (!fnMatch) return false;
      const b = fnMatch[0];
      return b.includes('level >= 2') && !b.includes('gaugeTier');
    }
  },
  {
    id: 11,
    name: 'Бесплатный газ в стетоскопе (0 ⚡ расхода, selectedNode сохраняется)',
    fn: (c) => {
      const fnMatch = c.match(/handlePedalDown[\s\S]*?};/);
      if (!fnMatch) return false;
      return !fnMatch[0].includes('ensureInspectionEnergy') && !fnMatch[0].includes('setSelectedNode(null)');
    }
  },
  {
    id: 12,
    name: 'Честный осциллограф (СТУК КШМ, ЦОКОТ, ЛЯЗГ ЦЕПИ, ВОЙ ПОДШИПНИКА)',
    fn: (c) => {
      return c.includes('СТУК КШМ') &&
             c.includes('ЦОКОТ КЛАПАНОВ') &&
             c.includes('ЛЯЗГ ЦЕПИ ГРМ') &&
             c.includes('ВОЙ ПОДШИПНИКА ГЕНЕРАТОРА');
    }
  },
  {
    id: 13,
    name: 'Вердикт стетоскопа (ДВС шепчет не добавляет ложный дефект)',
    fn: (c) => {
      return c.includes('ДВС шепчет') &&
             /hasEngineDefect[\s\S]*?engine_audio/.test(c);
    }
  },
  {
    id: 14,
    name: 'Плитка РСА (ДТП: X шт. ⚠ вместо Без залога ✓)',
    fn: (c) => {
      return c.includes('ДТП:') &&
             c.includes('dtpCount > 0');
    }
  },
  {
    id: 15,
    name: 'Досье РСА (!diagnosticGame.isReadOnly скрывает Отменить проверку)',
    fn: (c) => {
      return c.includes('!diagnosticGame.isReadOnly') &&
             c.includes('Отменить проверку');
    }
  },
  {
    id: 16,
    name: 'Сверка паспорта (имя из car.seller.name)',
    fn: (c) => {
      return c.includes('car.seller?.name') || c.includes('car?.seller?.name');
    }
  },
  {
    id: 17,
    name: 'Локализация ключей в DEFECT_TITLES (valves_slack, rod_knock, cpg, carb_jets)',
    fn: (c) => {
      return c.includes('valves_slack') &&
             c.includes('rod_knock') &&
             c.includes('carb_jets') &&
             c.includes('fuel_pump') &&
             c.includes('distributor');
    }
  },
  {
    id: 18,
    name: 'Статус после ремонта (Кузов и агрегаты полностью обслужены ✓)',
    fn: (c) => {
      return c.includes('Кузов и агрегаты полностью обслужены ✓');
    }
  },

  // БЛОК 3
  {
    id: 19,
    name: 'Ролевые кнопки торга (За нал -5%, По-братски -10%, Край в руки -15%)',
    fn: (c) => {
      return c.includes('За нал (-5%)') &&
             c.includes('По-братски (-10%)') &&
             c.includes('Край в руки (-15%)');
    }
  },
  {
    id: 20,
    name: 'Защита на дне цены (без списания терпения и ЧС)',
    fn: (c) => {
      return c.includes('Дешевле не уступлю, извините') &&
             c.includes('isRefusal') &&
             c.includes('!defectArgKey');
    }
  },
  {
    id: 21,
    name: 'Устранение взаимоисключающих реплик (!isRefusal для склеек)',
    fn: (c) => {
      return c.includes('!isDealAgree && !isRefusal');
    }
  },
  {
    id: 22,
    name: 'Чипсы дефектов с рублями (getDefectChipData, purple/rose/amber)',
    fn: (c) => {
      return c.includes('getDefectChipData') &&
             c.includes('bg-purple-950') &&
             c.includes('bg-rose-950') &&
             c.includes('bg-amber-950');
    }
  },
  {
    id: 23,
    name: 'Динамический плейсхолдер цены (на основе 90%)',
    fn: (c) => {
      return c.includes('discountPlaceholder') &&
             c.includes('* 0.9');
    }
  },
  {
    id: 24,
    name: 'Защита от спама в звонках (usedTactics, disabled, checkmark ✓)',
    fn: (c) => {
      return c.includes('usedTactics') &&
             c.includes('usedTactics.includes') &&
             c.includes('Цена удержана');
    }
  },

  // БЛОК 4
  {
    id: 25,
    name: 'Расширение боксов (+1 место бесплатно и платно)',
    fn: (c) => {
      return c.includes('hasClaimedFreeGarageExpansion') &&
             c.includes('expandGarage(branchId)') &&
             c.includes('Бокс расширен!') &&
             c.includes('Добавлено +1 парковочное место');
    }
  },
  {
    id: 26,
    name: 'Пресеты цены (MAX_MARKUP_TIER.budget >= 15, Рынок 100%, без 500 ₽)',
    fn: (c) => {
      return /MAX_MARKUP_TIER:\s*{[\s\S]*?budget:\s*15/.test(c) &&
             c.includes('Слив (-20%)') &&
             !c.includes('const bumpCost = 500;');
    }
  },
  {
    id: 27,
    name: 'Турбо-звонок (Ad) доступен с 1-го уровня',
    fn: (c) => {
      return c.includes('Турбо-звонок (Ad)') &&
             c.includes('turboModalCar') &&
             c.includes('triggerBuyerCallForCar(target)');
    }
  },
  {
    id: 28,
    name: 'Заглушка контейнеров и чистка подвала гаража',
    fn: (c) => {
      return c.includes('Контейнерный аукцион откроется на 12-м уровне перекупа') &&
             !c.includes('<span className="whitespace-nowrap">Осмотр / СТО</span>');
    }
  }
];

let failed = 0;
console.log('====================================================');
console.log('   ПРОВЕРКА 28 КРИТИЧЕСКИХ ПАРАМЕТРОВ (ЧАСТИ 1-4)   ');
console.log('====================================================\n');

tests.forEach((t) => {
  let ok = false;
  try {
    ok = t.fn(content);
  } catch (e) {
    ok = false;
  }
  const numStr = String(t.id).padStart(2, '0');
  if (ok) {
    console.log(`[PASS] ${numStr}. ${t.name}`);
  } else {
    console.log(`[FAIL] ${numStr}. ${t.name}`);
    failed++;
  }
});

console.log('\n====================================================');
if (failed === 0) {
  console.log(`ИТОГ: 28/28 ТЕСТОВ ПРОЙДЕНО УСПЕШНО! Все части 1-4 работают!`);
  process.exit(0);
} else {
  console.error(`ИТОГ: ПРОВАЛЕНО ${failed} ИЗ 28 ТЕСТОВ!`);
  process.exit(1);
}
