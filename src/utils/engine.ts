import {
  Car,
  CarTier,
  Contract,
  EndgameGoal,
  EndgameGoalProgress,
  FreelanceOrder,
  MarkupAnalysis,
  PlayerRank,
  ModItem
} from '../types/game';
import {
  CITIES_DB,
  OBD_ERRORS_DB,
  CLASSIC_CARB_DEFECTS,
  PLAYER_RANKS,
  SELLER_ARCHETYPES,
  BODY_ZONE_LABELS,
  DEFECT_TITLES,
  CLIENT_POOLS,
  FREELANCE_CLIENT_NAMES,
  FREELANCE_CAR_MODELS
} from '../constants/database';
import { CAR_TEMPLATES, MOD_POOLS, getCarSpecs } from '../constants/cars';

export function getRequiredXP(lvl: number): number {
  return Math.round(200 * Math.pow(lvl, 1.5));
}

export function formatCompactNumber(value: number | string): string {
  return new Intl.NumberFormat('ru-RU', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(Number(value) || 0);
}

export function getDistance(c1: string, c2: string): number {
  if (c1 === c2) return 0;
  const city1 = CITIES_DB.find(c => c.name === c1) || CITIES_DB[0];
  const city2 = CITIES_DB.find(c => c.name === c2) || CITIES_DB[0];
  return Math.abs(city1.dist - city2.dist);
}

export function getMaxTravelDistByLevel(lvl: number): number {
  if (lvl <= 1) return 850;
  if (lvl === 2) return 1700;
  if (lvl === 3) return 2600;
  if (lvl === 4) return 3500;
  if (lvl === 5) return 4200;
  return 99999;
}

export function getRankByLevel(lvl: number): PlayerRank {
  let rank = PLAYER_RANKS[0];
  for (const r of PLAYER_RANKS) {
    if (lvl >= r.minLvl) rank = r;
  }
  return rank;
}

export function getCareerCapital(
  player: { cash?: number },
  garage: Array<{ currentValue?: number }>
): number {
  return (player.cash || 0) + garage.reduce((total, car) => total + (car.currentValue || 0), 0);
}

export function getEndgameGoalProgress(
  goal: EndgameGoal,
  player: any,
  garage: any[]
): EndgameGoalProgress {
  if (goal.id === 'monopoly') {
    const capital = getCareerCapital(player, garage);
    const values = [
      { label: 'Капитал', current: capital, target: goal.targetCapital || 500000000, format: 'money' },
      { label: 'Города', current: (player.boughtCities || []).length, target: goal.targetCities || 8, format: 'number' },
      { label: 'Подписчики', current: player.subscribers || 0, target: goal.targetSubs || 3000, format: 'number' },
      { label: 'Уровень', current: player.level || 1, target: goal.targetLevel || 16, format: 'number' }
    ];
    return {
      values,
      percent: Math.min(100, Math.round(Math.min(...values.map(v => (v.current / v.target) * 100))))
    };
  }

  if (goal.id === 'museum') {
    const owned = new Set(garage.map(car => `${car.make} ${car.model}`));
    const reqCars = goal.requiredCars || [];
    const collected = reqCars.filter(car => owned.has(`${car.make} ${car.model}`)).length;
    return {
      values: [{ label: 'Редкие автомобили', current: collected, target: reqCars.length, format: 'number' }],
      percent: reqCars.length > 0 ? Math.round((collected / reqCars.length) * 100) : 0
    };
  }

  if (goal.id === 'prestige') {
    const capital = getCareerCapital(player, garage);
    const values = [
      { label: 'Капитал', current: capital, target: goal.targetCapital || 100000000, format: 'money' },
      { label: 'Уровень', current: player.level || 1, target: goal.targetLevel || 12, format: 'number' },
      { label: 'Контракты', current: player.contractsCompleted || 0, target: goal.targetContracts || 10, format: 'number' }
    ];
    return {
      values,
      percent: Math.min(100, Math.round(Math.min(...values.map(v => (v.current / v.target) * 100))))
    };
  }

  const values = [
    { label: 'Уровень', current: player.level || 1, target: goal.targetLevel || 14, format: 'number' },
    { label: 'Репутация', current: player.rep || 0, target: goal.targetRep || 5, format: 'decimal' },
    { label: 'Цех', current: player.equipment?.garageTier || 0, target: goal.targetGarageTier || 3, format: 'number' },
    { label: 'Сканер', current: player.equipment?.obdTier || 0, target: goal.targetObdTier || 3, format: 'number' },
    { label: 'Дефектоскоп', current: player.equipment?.gaugeTier || 0, target: goal.targetGaugeTier || 2, format: 'number' }
  ];
  return {
    values,
    percent: Math.min(100, Math.round(Math.min(...values.map(v => (v.current / v.target) * 100))))
  };
}

export function formatGoalValue(value: number, format: string): string {
  if (format === 'money') return `${formatCompactNumber(value)} ₽`;
  if (format === 'decimal') return Number(value).toFixed(1);
  return Math.floor(value).toLocaleString('ru-RU');
}

export function formatDefectName(defectKey: string, car?: any): string {
  // 1. Проверка дефектов кузовных деталей по толщиномеру
  if (BODY_ZONE_LABELS[defectKey] && car?.paint?.[defectKey] !== undefined) {
    const val = car.paint[defectKey];
    const name = BODY_ZONE_LABELS[defectKey];
    if (val > 1000) return `${name}: Распил / Врезка (>1000 мкм)`;
    if (val > 400) return `${name}: Слой шпатлёвки (${val} мкм)`;
    if (val > 180) return `${name}: Вторичный окрас (${val} мкм)`;
    return `${name}: Заводской окрас (${val} мкм)`;
  }

  // 2. Ошибки ЭБУ со специфичным кодом
  if (defectKey === 'obd') {
    return car?.obdErrors?.length > 0
      ? `ЭБУ [${car.obdErrors[0].code}]: ${car.obdErrors[0].name}`
      : 'ЭБУ: Ошибка двигателя Check Engine';
  }

  // 3. Технические, криминалистические и юридические дефекты
  if (DEFECT_TITLES[defectKey]) {
    return DEFECT_TITLES[defectKey];
  }

  // 4. Запасной вариант для зон кузова без замера
  return BODY_ZONE_LABELS[defectKey] || defectKey;
}

export function getDefectUserPrompt(defectKey: string, car?: any): string {
  const name = formatDefectName(defectKey, car);

  if (defectKey === 'vin_mismatch' || defectKey === 'antifraud_vin') {
    return `⚠️ Экспертиза выявила [${name}]! Машина криминальная, скидывайте за огромный риск!`;
  }
  if (defectKey === 'engine_swap') {
    return `⚠️ Под капотом [${name}]! Мотор не родной, в ГИБДД не зарегистрируют. Скидывайте!`;
  }
  if (defectKey === 'fake_seller') {
    return `⚠️ По документам [${name}]! Вы не вписаны в ПТС. Скидывайте за перекупскую схему!`;
  }
  if (defectKey === 'duplicate_title') {
    return `⚠️ Обратите внимание: [${name}]! С дубликатом цена на вторичке ниже, уступайте.`;
  }
  if (defectKey === 'legal' || defectKey === 'pledge') {
    return `⚠️ В отчёте реестров: [${name}]! Скидывайте на закрытие ограничений и юристов.`;
  }
  if (defectKey === 'rsa_claim') {
    return `⚠️ Страховая база РСА зафиксировала [${name}]! Машина попадала в аварии, требую скидку на последствия ДТП!`;
  }
  if (defectKey === 'cylinder_scoring') {
    return `⚠️ Эндоскопия показала [${name}]! Мотор задирает, светит гильзовка. Скидывайте на капиталку!`;
  }
  if (defectKey === 'engine_audio') {
    return `⚠️ Стетоскопом зафиксирован [${name}]! В агрегате явный стук, скидывайте на переборку.`;
  }
  if (defectKey === 'twisted_odo') {
    return `⚠️ Сканер вскрыл блоки: [${name}]! Пробег смотан, требую соразмерную скидку!`;
  }
  if (defectKey === 'erased_errors') {
    return `⚠️ В теневой памяти ЭБУ зафиксировано: [${name}]! Скидывайте на поиск скрытых неисправностей.`;
  }
  if (defectKey === 'masked_srs') {
    return `⚠️ Безопасность вскрыта: [${name}]! Скидывайте на установку оригинальных подушек Airbag.`;
  }
  if (defectKey === 'hidden_foam') {
    return `⚠️ Дефектоскоп выявил: [${name}]! Пороги сгнили в труху и залиты пеной, скидывайте на переварку!`;
  }
  if (defectKey === 'smoke' || defectKey === 'obd') {
    return `⚠️ По технической части проблема: [${name}]! Скидывайте на ремонт в автосервисе.`;
  }

  if (car?.paint?.[defectKey] > 400) {
    return `⚠️ На детали [${BODY_ZONE_LABELS[defectKey] || defectKey}] толстый слой шпатлёвки! Скидывайте на малярку.`;
  }
  if (car?.paint?.[defectKey] > 180) {
    return `⚠️ Деталь [${BODY_ZONE_LABELS[defectKey] || defectKey}] вторично перекрашена. Скидывайте на косметику!`;
  }

  return `⚠️ Обнаружен дефект: [${name}]! Требую скидку.`;
}

export function getDefectBadgeLabel(defectKey: string, car?: any): string {
  if (BODY_ZONE_LABELS[defectKey]) {
    const name = BODY_ZONE_LABELS[defectKey];
    const val = car?.paint?.[defectKey];
    if (val !== undefined) {
      const type = val > 1000 ? 'Врезка' : (val > 400 ? 'Шпакля' : (val > 180 ? 'Окрас' : ''));
      return `${name}: ${type} (${val} мкм)`;
    }
    return name;
  }
  const shortLabels: Record<string, string> = {
    legal: 'Запрет регдействий ФССП',
    pledge: 'Залог в банке / Лизинг',
    rsa_claim: 'ДТП в базе РСА',
    duplicate_title: 'Дубликат ПТС',
    fake_seller: 'Не собственник (Перекуп)',
    vin_mismatch: 'Врезка стакана / VIN',
    antifraud_vin: 'Вварена планка VIN',
    engine_swap: 'Несовпадение / Свап ДВС',
    twisted_odo: 'Скручен реальный пробег',
    hidden_foam: 'Монтажная пена в порогах',
    erased_errors: 'Сброшенные ошибки ЭБУ',
    masked_srs: 'Обманка подушек SRS',
    cylinder_scoring: 'Задиры в цилиндрах',
    engine_audio: 'Стук в двигателе',
    smoke: 'Эмульсия / Дым масла',
    obd: car?.obdErrors?.length > 0 ? `Ошибка [${car.obdErrors[0].code}]` : 'Ошибка Check Engine'
  };
  return shortLabels[defectKey] || formatDefectName(defectKey, car);
}

export function getAllKnownDefects(car: any): string[] {
  if (!car) return [];
  const set = new Set<string>(car.knownDefects || []);

  // 1. Из замеров кузова толщиномером (probedParts)
  if (car.probedParts) {
    Object.entries(car.probedParts).forEach(([zoneKey, displayVal]) => {
      const valStr = String(displayVal || '');
      const num = parseInt(valStr.replace(/\D/g, ''), 10) || 0;
      if (valStr.includes('Врезка') || valStr.includes('Распил') || valStr.includes('Шпакля') || valStr.includes('Окрас') || num > 180) {
        set.add(zoneKey);
      }
    });
  }

  // 2. Из проверок баз (если тир проверен)
  const isTier1Checked = Boolean((car.legalCheckedTiers && car.legalCheckedTiers.includes(1)) || (car.legalCheckedTier || 0) >= 1);
  if (isTier1Checked) {
    if (car.hidden?.hasLegalBan) set.add('legal');
    if (car.hidden?.isDuplicateTitle) set.add('duplicate_title');
  }

  const isTier2Checked = Boolean((car.legalCheckedTiers && car.legalCheckedTiers.includes(2)) || (car.legalCheckedTier || 0) >= 2);
  if (isTier2Checked) {
    if (car.hidden?.hasPledge) set.add('pledge');
    if (car.hidden?.hasFakeSeller || car.hidden?.ownerMatches === false) set.add('fake_seller');
    const hasBodyDamage = Object.values(car.hidden?.bodyCondition || {}).some(v => v === 'repainted' || v === 'putty') || Object.keys(car.probedParts || {}).length > 0;
    if (hasBodyDamage) set.add('rsa_claim');
  }

  const isTier3Checked = Boolean((car.legalCheckedTiers && car.legalCheckedTiers.includes(3)) || (car.legalCheckedTier || 0) >= 3);
  if (isTier3Checked) {
    if (car.hidden?.towerVinAltered || car.hidden?.hasAntifraudVin || car.hidden?.hasVinMismatch) set.add('vin_mismatch');
    if (car.hidden?.engineNumberAltered || car.hidden?.hasEngineMismatch) set.add('engine_swap');
    if (car.hidden?.hasTwistedOdo) set.add('twisted_odo');
  }

  // 3. Из диагностики ЭБУ
  if (car.obdChecked) {
    if (car.obdErrors && car.obdErrors.length > 0) set.add('obd');
    if (car.hidden?.hasTwistedOdo) set.add('twisted_odo');
    if (car.hidden?.hasErasedErrors) set.add('erased_errors');
    if (car.hidden?.hasMaskedSRS) set.add('masked_srs');
  }

  // 4. Из проверки стетоскопом и масляным щупом
  if (car.engineChecked && car.hidden?.engineFault && car.hidden.engineFault !== 'normal') {
    set.add('engine_audio');
  }
  if (car.dipstickChecked && car.hidden?.engineSmoke) {
    set.add('smoke');
  }

  // 5. Из эндоскопии
  if (car.endoscopeChecked && car.hidden?.cylinderScoring?.some(Boolean)) {
    set.add('cylinder_scoring');
  }

  return Array.from(set);
}

export function getZoneBadgeClass(val: any): string {
  if (!val) return 'bg-slate-800 border-slate-700 text-slate-300';
  if (typeof val === 'string') {
    if (val.includes('Врезка') || val.includes('Распил')) return 'bg-purple-950 border-purple-500 text-purple-200 shadow-[0_0_8px_rgba(168,85,247,0.4)]';
    if (val.includes('Шпакля')) return 'bg-rose-950 border-rose-500 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.4)]';
    if (val.includes('Окрас')) return 'bg-amber-950 border-amber-500 text-amber-300';
    if (val.includes('Fe')) return 'bg-emerald-950 border-emerald-500 text-emerald-300';

    const num = parseInt(val.replace(/\D/g, ''), 10);
    if (!isNaN(num)) {
      if (num > 1000) return 'bg-purple-950 border-purple-500 text-purple-200';
      if (num > 400) return 'bg-rose-950 border-rose-500 text-rose-300';
      if (num > 180) return 'bg-amber-950 border-amber-500 text-amber-300';
      return 'bg-emerald-950 border-emerald-500 text-emerald-300';
    }
  }
  return 'bg-slate-800 border-slate-700 text-slate-300';
}

export function getZoneSvgColors(val: any, isActive = false): { fill: string; stroke: string; strokeWidth: number } {
  const value = String(val || '');
  const numericValue = parseInt(value.replace(/\D/g, ''), 10);
  let fill = '#0f2622';
  let stroke = '#22c55e';

  if (value.includes('Врезка') || value.includes('Распил') || numericValue > 1000) {
    fill = '#581c87';
    stroke = '#c084fc';
  } else if (value.includes('Шпакля') || numericValue > 400) {
    fill = '#881337';
    stroke = '#f43f5e';
  } else if (value.includes('Окрас') || numericValue > 180) {
    fill = '#78350f';
    stroke = '#f59e0b';
  } else if (value.includes('Fe') || numericValue > 0) {
    fill = '#064e3b';
  }

  return { fill, stroke: isActive ? '#38bdf8' : stroke, strokeWidth: isActive ? 2.5 : 1.8 };
}

export function getMaxMarkupForTier(tier: string, playerLevel = 1, pricingModel?: number): number {
  if (pricingModel === undefined || pricingModel < 2) {
    const legacyByTier: Record<string, number> = {
      budget: 25,
      comfort: 25,
      business: 20,
      premium: 20,
      sport: 22,
      luxury: 20
    };
    const base = legacyByTier[tier] || 20;
    const levelBonus = Math.min(5, Math.floor(playerLevel * 0.5));
    return base + levelBonus;
  }

  const baseMarkupByTier: Record<string, number> = {
    budget: 5,
    comfort: 4,
    business: 3,
    premium: 3,
    sport: 4,
    luxury: 3
  };
  const base = baseMarkupByTier[tier] || 4;
  const levelBonus = Math.min(5, Math.round((playerLevel || 1) * 0.25 * 100) / 100);
  return Math.round((base + levelBonus) * 100) / 100;
}

export function calculateSellerFloors(
  baseAsking: number,
  archetype: any,
  car: any = null
): { initialFloor: number; absoluteFloor: number } {
  const luck = 0.98 + Math.random() * 0.04; // 0.98 - 1.02
  const tier = car?.tier || car?.category || 'budget';
  const minFloorByTier: Record<string, number> = {
    budget: 0.75,
    comfort: 0.88,
    business: 0.90,
    premium: 0.91,
    sport: 0.92,
    luxury: 0.93
  };
  const minFloorTier = minFloorByTier[tier] || 0.88;
  const archDiscount = archetype?.minFloorPct ? (0.88 - archetype.minFloorPct) : 0;
  const minFloorPct = Math.max(0.60, minFloorTier - archDiscount);

  const initialFloor = Math.round((baseAsking * minFloorPct * luck) / 500) * 500;

  let absoluteFloor = initialFloor;
  if (car) {
    const knownEst = getCarMarketEstimate(car, { onlyKnownDefects: true });
    const fullEst = getCarMarketEstimate(car, { onlyKnownDefects: false });
    const defectLoss = Math.max(0, knownEst.estimate - fullEst.estimate);
    const maxDiscountByTier: Record<string, number> = {
      budget: 0.20,
      comfort: 0.05,
      business: 0.04,
      premium: 0.04,
      sport: 0.04,
      luxury: 0.03
    };
    const maxDiscountPct = maxDiscountByTier[tier] || 0.05;
    const defectDiscount = Math.min(defectLoss, Math.round(baseAsking * maxDiscountPct));
    absoluteFloor = Math.max(Math.round(baseAsking * 0.55), initialFloor - defectDiscount);
  }

  return {
    initialFloor: Math.min(baseAsking, initialFloor),
    absoluteFloor: Math.min(initialFloor, absoluteFloor)
  };
}

export function getCarMarketEstimate(car: any, options: { onlyKnownDefects?: boolean } = {}): {
  estimate: number;
  baseMarket: number;
  conditionFactor: number;
  breakdown: string[];
} {
  const { onlyKnownDefects = false } = (options || {});
  if (!car) {
    return { estimate: 100000, baseMarket: 100000, conditionFactor: 1, breakdown: [] };
  }

  const baseMarket = Number(car.marketValue || car.govPrice || car.currentValue) || 100000;
  const breakdown: string[] = [];
  let totalPenaltyRub = 0;

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const bodyParts = car.bodyParts || {};
  let dentCount = 0;
  let repaintCount = 0;
  let scratchCount = 0;

  const DENT_REPAIR_BASE = 9500;
  const PAINT_REPAIR_BASE = 8000;
  const SCRATCH_POLISH_BASE = 1500;
  const MECH_REPAIR_BASE = 45000;
  const OBD_CLEAR_BASE = 7500;
  const DEFECT_PENALTY_MULT = 1.6;

  Object.values(bodyParts).forEach((part: any) => {
    if (!part) return;
    const paint = Number(part.paint || part.thickness || 0);
    const status = String(part.status || '').toLowerCase();

    if (paint > 400 || status === 'dent' || status === 'bondo') {
      dentCount++;
    } else if ((paint >= 180 && paint <= 400) || status === 'painted') {
      repaintCount++;
    } else if (status === 'scratch') {
      scratchCount++;
    }
  });

  if (dentCount > 0) {
    const rawCost = dentCount * DENT_REPAIR_BASE * DEFECT_PENALTY_MULT;
    const minRub = dentCount * (0.003 * baseMarket);
    const maxRub = dentCount * (0.03 * baseMarket);
    const penaltyRub = clamp(rawCost, minRub, maxRub);
    totalPenaltyRub += penaltyRub;
    breakdown.push(`Вмятины/шпаклёвка (${dentCount} дет.): -${Math.round(penaltyRub).toLocaleString('ru-RU')} ₽`);
  }
  if (repaintCount > 0) {
    const rawCost = repaintCount * PAINT_REPAIR_BASE * DEFECT_PENALTY_MULT;
    const minRub = repaintCount * (0.002 * baseMarket);
    const maxRub = repaintCount * (0.015 * baseMarket);
    const penaltyRub = clamp(rawCost, minRub, maxRub);
    totalPenaltyRub += penaltyRub;
    breakdown.push(`Вторичный окрас (${repaintCount} дет.): -${Math.round(penaltyRub).toLocaleString('ru-RU')} ₽`);
  }
  if (scratchCount > 0) {
    const rawCost = scratchCount * SCRATCH_POLISH_BASE * DEFECT_PENALTY_MULT;
    const minRub = scratchCount * (0.0005 * baseMarket);
    const maxRub = scratchCount * (0.005 * baseMarket);
    const penaltyRub = clamp(rawCost, minRub, maxRub);
    totalPenaltyRub += penaltyRub;
    breakdown.push(`Царапины (${scratchCount} дет.): -${Math.round(penaltyRub).toLocaleString('ru-RU')} ₽`);
  }

  if (!onlyKnownDefects) {
    const hasMechDefect = Boolean(
      car.hasCylinderScuffs ||
      car.hasEmulsion ||
      car.hasValveDefect ||
      car.mechanicalDefect ||
      (Array.isArray(car.knownDefects) && (
        car.knownDefects.includes('mechanical_defect') ||
        car.knownDefects.includes('cylinders') ||
        car.knownDefects.includes('cylinder_scuffs') ||
        car.knownDefects.includes('gbc_emulsion') ||
        car.knownDefects.includes('valve_defect') ||
        car.knownDefects.includes('fuel_injection') ||
        car.knownDefects.includes('carb_jets')
      ))
    );

    if (hasMechDefect) {
      const rawCost = MECH_REPAIR_BASE * DEFECT_PENALTY_MULT;
      const minRub = 0.01 * baseMarket;
      const maxRub = 0.08 * baseMarket;
      const penaltyRub = clamp(rawCost, minRub, maxRub);
      totalPenaltyRub += penaltyRub;
      breakdown.push(`Механический дефект ДВС: -${Math.round(penaltyRub).toLocaleString('ru-RU')} ₽`);
    }

    const obdCount = Array.isArray(car.obdErrors) ? car.obdErrors.length : 0;
    if (obdCount > 0) {
      const rawCost = obdCount * OBD_CLEAR_BASE * DEFECT_PENALTY_MULT;
      const minRub = obdCount * (0.002 * baseMarket);
      const maxRub = obdCount * (0.02 * baseMarket);
      const penaltyRub = clamp(rawCost, minRub, maxRub);
      totalPenaltyRub += penaltyRub;
      breakdown.push(`Ошибки ЭБУ (${obdCount} шт.): -${Math.round(penaltyRub).toLocaleString('ru-RU')} ₽`);
    }
  }

  const maxTotalPenaltyRub = baseMarket * (1 - 0.70);
  const effectivePenaltyRub = Math.min(totalPenaltyRub, maxTotalPenaltyRub);
  const conditionFactor = Math.max(0.70, (baseMarket - effectivePenaltyRub) / baseMarket);

  let conditionedBase = baseMarket - effectivePenaltyRub;
  if (car.isDetailed) {
    conditionedBase *= 1.06;
    breakdown.push('Детейлинг-полировка: +6.0%');
  }
  if (car.isCodedExtra) {
    conditionedBase *= 1.08;
    breakdown.push('Кодирование ЭБУ: +8.0%');
  }

  const plateBonus = (car.mods?.hasCoolPlate && car.mods?.coolPlateObj?.value)
    ? Number(car.mods.coolPlateObj.value)
    : 0;

  if (plateBonus > 0) {
    breakdown.push(`Блатные номера: +${plateBonus.toLocaleString()} ₽`);
  }

  const estimate = Math.round(conditionedBase + plateBonus);

  return {
    estimate,
    baseMarket,
    conditionFactor,
    breakdown
  };
}

export function getMarkupAnalysis(
  car: any,
  sellingPrice: number,
  baseCost: number,
  playerLevel = 1
): MarkupAnalysis {
  const estInfo = getCarMarketEstimate(car);
  const effectiveMarket = estInfo.estimate;
  const effectiveCost = Math.max(1000, Number(baseCost) || Number(car?.buyPrice) || Number(car?.agreedPrice) || Number(car?.askingPrice) || 50000);
  const maxAllowedPct = getMaxMarkupForTier(car?.tier || 'budget', playerLevel, car?.pricingModel);
  const minSellFloor = Math.round((effectiveMarket * 0.70) / 1000) * 1000;
  const maxAllowedRub = Math.round((effectiveMarket * (1 + maxAllowedPct / 100)) / 1000) * 1000;

  if (!sellingPrice || sellingPrice <= 0) {
    return { pct: 0, status: 'empty', label: 'Укажите цену', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }

  const costRoiPct = Math.round(((sellingPrice - effectiveCost) / effectiveCost) * 100);
  const marketDiffPct = Math.round(((sellingPrice - effectiveMarket) / effectiveMarket) * 100);

  if (sellingPrice < minSellFloor) {
    return { pct: costRoiPct, status: 'below_floor', label: 'Слишком дешево (подозрение в утиле)', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice > maxAllowedRub) {
    return { pct: costRoiPct, status: 'overpriced', label: `⚠️ Завышена (>+${maxAllowedPct}% к рынку) — лот зависнет`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice < effectiveCost) {
    return { pct: costRoiPct, status: 'loss', label: `В минус (${costRoiPct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice <= effectiveMarket * 0.95) {
    return { pct: costRoiPct, status: 'fast', label: `Срочная продажа (${marketDiffPct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice <= effectiveMarket * 1.05) {
    return { pct: costRoiPct, status: 'market', label: `Рыночная цена (${marketDiffPct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  return { pct: costRoiPct, status: 'great', label: `Высокая наценка (+${marketDiffPct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
}

export function getSearchKeyword(make: string, model: string): string {
  const cleanModel = (model || '').replace(/«.*?»/g, '').trim();
  const words = cleanModel.split(/\s+/);
  if (words[0] === 'Grand' && words[1] === 'Cruiser') return `${make} Grand Cruiser`;
  if (words[0] === 'E-series') return `${make} E-series`;
  if (words[0] === 'S-series') return `${make} S-series`;
  if (words[0] === '5-line') return `${make} 5-line`;
  if (words[0] === '3-line') return `${make} 3-line`;
  return `${make} ${words[0]}`;
}

export function generateContractData(id: string | number, slotIndex = 0): Contract {
  let pool = CAR_TEMPLATES;
  if (slotIndex === 0) {
    pool = CAR_TEMPLATES.filter(t => t.category === 'budget' || t.category === 'comfort');
  } else if (slotIndex === 1) {
    pool = CAR_TEMPLATES.filter(t => t.category === 'comfort' || t.category === 'business' || t.category === 'sport');
  } else {
    pool = CAR_TEMPLATES;
  }

  const randClient = CLIENT_POOLS[Math.floor(Math.random() * CLIENT_POOLS.length)];
  const matchedTmpl = pool[Math.floor(Math.random() * pool.length)] || CAR_TEMPLATES[Math.floor(Math.random() * CAR_TEMPLATES.length)];

  const targetFullName = `${matchedTmpl.make} ${matchedTmpl.model}`;
  const targetSearch = getSearchKeyword(matchedTmpl.make, matchedTmpl.model);

  const budget = Math.round((matchedTmpl.maxPrice * (1.08 + Math.random() * 0.12)) / 5000) * 5000;
  const reward = Math.round((budget * 0.08) / 1000) * 1000;
  const clientStyle = ['urgent', 'careful', 'bargain', 'luxury'][Math.floor(Math.random() * 4)];

  return {
    id,
    client: randClient,
    target: targetFullName,
    targetMake: matchedTmpl.make,
    targetModel: matchedTmpl.model,
    targetSearch,
    budget,
    reward,
    clientStyle,
    done: false
  };
}

export function generateCarLot(
  index = 1,
  forceCity: string | null = null,
  forceCategory: CarTier | string | null = null
): Car {
  let pool = CAR_TEMPLATES;
  if (forceCategory) {
    const matched = CAR_TEMPLATES.filter(t => t.category === forceCategory);
    if (matched.length > 0) pool = matched;
  }
  const tmpl = pool[Math.floor(Math.random() * pool.length)];
  const specs = getCarSpecs(tmpl);

  // Match seller strictly by allowed categories and price limits
  const eligibleSellers = SELLER_ARCHETYPES.filter(s => {
    if (s.allowedCategories && !s.allowedCategories.includes(tmpl.category)) return false;
    if (s.minPrice && tmpl.basePrice < s.minPrice) return false;
    if (s.maxPrice && tmpl.basePrice > s.maxPrice) return false;
    return true;
  });
  const arch = eligibleSellers.length > 0
    ? eligibleSellers[Math.floor(Math.random() * eligibleSellers.length)]
    : SELLER_ARCHETYPES[0];

  const year = tmpl.years[Math.floor(Math.random() * tmpl.years.length)];
  const city = forceCity || CITIES_DB[Math.floor(Math.random() * CITIES_DB.length)].name;
  let govPrice = tmpl.govPrice || tmpl.maxPrice;
  const displayedMileage = Math.floor(45000 + Math.random() * 195000);

  const paint = {
    hood: Math.random() < 0.15 ? 580 : (Math.random() < 0.20 ? 220 : 115),
    roof: Math.random() < 0.05 ? 420 : 105,
    trunk: Math.random() < 0.12 ? 510 : (Math.random() < 0.18 ? 240 : 110),
    fender_fl: Math.random() < 0.18 ? 620 : (Math.random() < 0.25 ? 210 : 115),
    fender_fr: Math.random() < 0.18 ? 480 : (Math.random() < 0.25 ? 230 : 120),
    fender_rl: Math.random() < 0.20 ? 750 : (Math.random() < 0.30 ? 260 : 110),
    fender_rr: Math.random() < 0.20 ? 540 : (Math.random() < 0.30 ? 245 : 115),
    door_fl: Math.random() < 0.15 ? 440 : (Math.random() < 0.22 ? 215 : 125),
    door_fr: Math.random() < 0.15 ? 610 : (Math.random() < 0.22 ? 225 : 110),
    door_rl: Math.random() < 0.15 ? 490 : (Math.random() < 0.22 ? 240 : 115),
    door_rr: Math.random() < 0.15 ? 520 : (Math.random() < 0.22 ? 235 : 120),
    pillar_l: Math.random() < 0.03 ? 1200 : 100,
    pillar_r: Math.random() < 0.03 ? 1150 : 105,
  };

  const isClassicCarb = !specs.hasEcu;
  const isEV = specs.engineType === 'electric';

  const isBudgetCar = tmpl.category === 'budget';

  const hidden = {
    hasLegalBan: Math.random() < 0.15,
    hasPledge: !!arch.tricks?.hasPledge || Math.random() < 0.18,
    hasAntifraudVin: arch.type === 'Опытный перекуп' && Math.random() < 0.25,
    hasVinMismatch: Math.random() < 0.08,
    hasEngineMismatch: isEV ? false : Math.random() < 0.10,
    hasFakeSeller: Math.random() < 0.14,
    isDuplicateTitle: Math.random() < 0.18,
    towerVinAltered: Math.random() < 0.07,
    engineNumberAltered: isEV ? false : Math.random() < 0.08,
    ownerMatches: Math.random() >= 0.14,
    engineSmoke: (isEV || isClassicCarb) ? false : (isBudgetCar ? Math.random() < 0.04 : Math.random() < 0.22),
    engineFault: (isEV || isClassicCarb) ? 'normal' : (Math.random() < 0.22 ? ['lifters', 'chain', 'bearing', 'rod_knock'][Math.floor(Math.random() * 4)] : 'normal'),
    cylinderScoring: isEV ? [false, false, false, false] : (isBudgetCar ? [Math.random() < 0.03, false, false, false] : Array.from({ length: 4 }, () => Math.random() < 0.16)),
    valveDefects: isEV ? [null, null, null, null] : (isBudgetCar ? Array.from({ length: 4 }, () => (Math.random() < 0.05 ? 'burnt_valve' : null)) : Array.from({ length: 4 }, () => (Math.random() < 0.20 ? (Math.random() < 0.5 ? 'burnt_valve' : 'carbon_deposit') : null))),
    pistonCarbon: isEV ? [0, 0, 0, 0] : Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 4)),
    hasFoamSill: !!arch.tricks?.hiddenFoam,
    hasTwistedOdo: isClassicCarb ? false : !!arch.tricks?.twistedOdo,
    hasErasedErrors: isClassicCarb ? false : !!arch.tricks?.erasedErrors,
    hasMaskedSRS: isClassicCarb ? false : !!arch.tricks?.maskedSRS,
    realMileageDelta: (arch.tricks?.twistedOdo && !isClassicCarb) ? Math.floor(40000 + Math.random() * 80000) : 0,
    obdModuleDelta: (isClassicCarb || isEV) ? 0 : (arch.tricks?.twistedOdo ? Math.floor(40000 + Math.random() * 80000) : (Math.random() < 0.08 ? Math.floor(5000 + Math.random() * 25000) : 0))
  };

  // Realistic breakdown matching per car specs
  let obdErrors: any[] = [];
  let mechanicalDefect: any = null;

  if (isClassicCarb) {
    // Classic carburetor (e.g. Cheburek 2101): NO ECU, NO OBD errors
    obdErrors = [];
    if (Math.random() < 0.38) {
      mechanicalDefect = CLASSIC_CARB_DEFECTS[Math.floor(Math.random() * CLASSIC_CARB_DEFECTS.length)];
    }
  } else if (isEV) {
    // Electric car: EV-specific errors only
    if (Math.random() < 0.35) {
      const evErrors = OBD_ERRORS_DB.filter(e => e.evOnly || (!e.iceOnly && !e.turboOnly && !e.autoOnly));
      obdErrors = [evErrors[Math.floor(Math.random() * evErrors.length)]];
    }
  } else {
    // Modern ICE: filter by turbo and automatic transmission
    if (Math.random() < 0.38) {
      const eligibleErrors = OBD_ERRORS_DB.filter(e => {
        if (e.evOnly) return false;
        if (e.turboOnly && specs.engineType !== 'turbo') return false;
        if (e.autoOnly && specs.transmissionType !== 'automatic') return false;
        return true;
      });
      obdErrors = [eligibleErrors[Math.floor(Math.random() * eligibleErrors.length)]];
    }
  }

  const maxSpread = 1.10;
  const spreadUpper = Math.min(maxSpread, (tmpl.maxPrice || tmpl.basePrice) / (tmpl.basePrice || 1));
  const spread = 1.00 + Math.random() * Math.max(0, spreadUpper - 1.00);
  const marketValue = Math.round((tmpl.basePrice * spread) / 5000) * 5000;
  govPrice = tmpl.govPrice || marketValue;

  const isBudget = tmpl.category === 'budget';
  const poolType = (isBudget || tmpl.category === 'comfort') ? MOD_POOLS.budget : MOD_POOLS.suv;

  // Для бюджетного класса убираем дорогие ништяки: 85% машин строго в заводском стоке
  let audio: ModItem, radio: ModItem, wheels: ModItem;
  if (isBudget) {
    const isStock = Math.random() < 0.85;
    audio = isStock ? poolType.audio[0] : poolType.audio[Math.floor(Math.random() * poolType.audio.length)];
    radio = isStock ? poolType.radio[0] : poolType.radio[Math.floor(Math.random() * poolType.radio.length)];
    wheels = isStock ? poolType.wheels[0] : poolType.wheels[Math.floor(Math.random() * poolType.wheels.length)];
  } else {
    audio = poolType.audio[Math.floor(Math.random() * poolType.audio.length)];
    radio = poolType.radio[Math.floor(Math.random() * poolType.radio.length)];
    wheels = poolType.wheels[Math.floor(Math.random() * poolType.wheels.length)];
  }

  const isPlateTierEligible = (tmpl.category === 'luxury' || tmpl.category === 'suv' || tmpl.category === 'sport') && tmpl.basePrice >= 1200000;
  const plateChance = tmpl.category === 'luxury' ? 0.12 : 0.05;
  const hasCoolPlate = isPlateTierEligible && Math.random() < plateChance;
  let coolPlateObj: ModItem | null = null;
  if (hasCoolPlate) {
    const eligiblePlates = MOD_POOLS.suv.plates.filter(p => p.plate && (p.minPrice || 0) <= tmpl.basePrice);
    if (eligiblePlates.length > 0) {
      const totalWeight = eligiblePlates.reduce((acc, p) => acc + (p.weight || 1), 0);
      let rnd = Math.random() * totalWeight;
      for (const p of eligiblePlates) {
        rnd -= (p.weight || 1);
        if (rnd <= 0) {
          coolPlateObj = p;
          break;
        }
      }
      if (!coolPlateObj) coolPlateObj = eligiblePlates[0];
    }
  }

  const plateExtra = coolPlateObj ? Math.round(coolPlateObj.value * 0.75) : 0;

  const partialCar = {
    ...tmpl,
    tier: tmpl.category,
    marketValue,
    govPrice,
    paint,
    bodyParts: {},
    mods: { hasCoolPlate: false }
  };
  const sellerView = getCarMarketEstimate(partialCar, { onlyKnownDefects: true });

  let archKey = 'regular';
  if (arch.type === 'Срочник (Ипотека / Долги)') {
    archKey = 'urgent';
  } else if (arch.type === 'Опытный перекуп') {
    archKey = 'flipper';
  }

  const markupRanges: Record<string, [number, number]> = {
    urgent: [0.88, 0.93],
    regular: [0.93, 0.98],
    flipper: [0.98, 1.03]
  };
  const markupRange = markupRanges[archKey] || [0.93, 0.98];
  const markupFactor = markupRange[0] + Math.random() * (markupRange[1] - markupRange[0]);
  let baseAsking = Math.round((sellerView.estimate * markupFactor) / 5000) * 5000;
  baseAsking += plateExtra;

  const fullCarProto = {
    ...partialCar,
    hasCylinderScuffs: Boolean(hidden.cylinderScoring?.some(Boolean)),
    hasEmulsion: Boolean(hidden.engineSmoke),
    hasValveDefect: Boolean(hidden.valveDefects?.some(Boolean) || hidden.engineFault === 'lifters'),
    mechanicalDefect,
    obdErrors,
    hidden,
    askingPrice: baseAsking
  };

  const sellerFlexibility = 0.94 + Math.random() * 0.12;
  const floors = calculateSellerFloors(baseAsking, arch, fullCarProto);
  const initialSellerFloor = floors.initialFloor;
  const absoluteFloor = floors.absoluteFloor;
  const plateNumber = (coolPlateObj && coolPlateObj.plate) ? coolPlateObj.plate : `А${Math.floor(100 + Math.random() * 899)}УК154`;

  return {
    id: 'car_' + Math.random().toString(36).substring(2, 9),
    pricingModel: 2,
    adNumber: index || Math.floor(10 + Math.random() * 900),
    viewsCount: Math.floor(150 + Math.random() * 2400),
    make: tmpl.make,
    model: tmpl.model,
    fullName: `${tmpl.make} ${tmpl.model}`,
    engineType: specs.engineType,
    transmissionType: specs.transmissionType,
    hasEcu: specs.hasEcu,
    hasCanBus: specs.hasCanBus,
    isClassicCarb,
    mechanicalDefect,
    hasCheckEngine: obdErrors.length > 0,
    description: arch.desc,
    year,
    tier: tmpl.category,
    drive: tmpl.drive,
    speed: tmpl.speed,
    mileage: displayedMileage,
    realMileage: displayedMileage + hidden.realMileageDelta,
    askingPrice: baseAsking,
    agreedPrice: baseAsking,
    marketValue: marketValue,
    govPrice: govPrice,
    city,
    color: tmpl.color,
    body: tmpl.body,
    svg: tmpl.svg,
    seller: arch,
    sellerFlexibility,
    negotiationLuck: Math.random(),
    patience: arch.maxPatience,
    isBlocked: false,
    usedDefectArgs: [],
    minFloorPrice: initialSellerFloor,
    currentFloor: initialSellerFloor,
    absoluteFloor: absoluteFloor,
    paint,
    hidden,
    obdErrors,
    obdModules: [
      { id: 'ecu', name: 'ЭБУ двигателя (ECU)', value: displayedMileage + hidden.obdModuleDelta - 3000 },
      { id: 'tcu', name: 'Блок АКПП / вариатора (TCU)', value: displayedMileage + hidden.obdModuleDelta },
      { id: 'srs', name: 'Блок подушек (SRS)', value: displayedMileage + hidden.obdModuleDelta + 2500 },
      { id: 'abs', name: 'ABS / ESP', value: displayedMileage + hidden.obdModuleDelta + 5000 }
    ],
    probedParts: {},
    knownDefects: [],
    legalCheckedTier: 0,
    engineChecked: false,
    endoscopeChecked: false,
    obdChecked: false,
    inspectedAtHood: false,
    appointment: null,
    hasProCertificate: false,
    isCodedExtra: false,
    isOriginalServiced: false,
    chatMessages: [
      { sender: 'seller', text: `Здравствуйте! Продаю ${tmpl.make} ${tmpl.model}. Цена ${baseAsking.toLocaleString()} ₽. Звоните, смотрите!` }
    ],
    mods: {
      audio,
      radio,
      wheels,
      hasCoolPlate: !isBudget && !!(coolPlateObj && coolPlateObj.plate),
      coolPlateObj: isBudget ? null : coolPlateObj,
      plateNumber,
      hasSub: !isBudget && audio.value > 10000,
      hasWheels: !isBudget && wheels.value > 15000,
      checkTaped: false
    }
  };
}

export function generateInitialMarket(count = 180): Car[] {
  const cars: Car[] = [];
  for (let i = 1; i <= count; i++) {
    cars.push(generateCarLot(i));
  }
  return cars;
}

export function generateFreelanceOrders(city?: string): FreelanceOrder[] {
  const currentCity = city || 'Новосибирск';
  const templates = [
    {
      type: 'paint' as const,
      title: 'Замер ЛКП толщиномером',
      desc: 'Хозяин клянётся, что кузов в родной краске. Проверьте толщиномером крылья, двери и капот на вторичный окрас и шпатлёвку.',
      toolReq: 'Толщиномер или дефектоскопия',
      price: 2400 + Math.floor(Math.random() * 9) * 100,
      icon: 'fa-ruler-combined',
      badgeColor: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
      zones: [
        { name: 'Капот', val: 120, status: 'ok' as const, label: '120 мкм (Заводской окрас)' },
        { name: 'Крыша', val: 105, status: 'ok' as const, label: '105 мкм (Заводской окрас)' },
        { name: 'Водительская дверь', val: 320, status: 'warn' as const, label: '320 мкм (Вторичный окрас)' },
        { name: 'Заднее левое крыло', val: 890, status: 'bad' as const, label: '890 мкм (Слой шпатлёвки!)' }
      ]
    },
    {
      type: 'scanner' as const,
      title: 'Компьютерная диагностика ЭБУ',
      desc: 'На приборке периодически моргает Check Engine. Считайте ошибки ДВС сканером и сверьте реальный пробег по блокам.',
      toolReq: 'OBD-II сканер (ELM или Launch)',
      price: 3400 + Math.floor(Math.random() * 11) * 100,
      icon: 'fa-microchip',
      badgeColor: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
      ecuData: [
        { unit: 'Двигатель (ECM)', code: 'P0420', desc: 'Низкая эффективность катализатора', status: 'warn' as const },
        { unit: 'Тормозная система (ABS)', code: 'C0035', desc: 'Датчик скорости левого колеса', status: 'warn' as const },
        { unit: 'Подушки безопасности (SRS)', code: 'B0001', desc: 'Цепи пиропатронов исправны', status: 'ok' as const },
        { unit: 'Сверка пробега', code: 'ECU 148 200 км', desc: 'Пробег в блоке ЭБУ совпадает с щитком', status: 'ok' as const }
      ]
    },
    {
      type: 'legal' as const,
      title: 'Проверка баз и залогов',
      desc: 'Цена на 25% ниже рынка. Срочно пробейте VIN по базам ГИБДД, ФССП и реестру залогов нотариата перед задатком!',
      toolReq: 'Базы данных / Смартфон',
      price: 2100 + Math.floor(Math.random() * 7) * 100,
      icon: 'fa-file-shield',
      badgeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
      legalData: [
        { title: 'Реестр залогов Нотариата', val: 'В залоге у банка не состоит ✓', status: 'ok' as const },
        { title: 'Ограничения рег. действий (ФССП)', val: 'Исполнительных производств нет ✓', status: 'ok' as const },
        { title: 'История регистраций', val: '2 владельца (физ. лица)', status: 'ok' as const },
        { title: 'История ДТП', val: '1 мелкое ДТП по заднему бамперу', status: 'warn' as const }
      ]
    },
    {
      type: 'complex' as const,
      title: 'Комплексный осмотр под ключ',
      desc: 'Я из другого города, не успеваю сам. Нужен полный выездной осмотр: проверить кузов, прочитать ошибки и пробить документы.',
      toolReq: 'Толщиномер + Сканер + Базы',
      price: 4600 + Math.floor(Math.random() * 6) * 100,
      icon: 'fa-clipboard-check',
      badgeColor: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
      zones: [
        { name: 'Капот', val: 115, status: 'ok' as const, label: '115 мкм (Заводской окрас)' },
        { name: 'Крыша', val: 110, status: 'ok' as const, label: '110 мкм (Заводской окрас)' },
        { name: 'Переднее правое крыло', val: 410, status: 'warn' as const, label: '410 мкм (Вторичный окрас)' },
        { name: 'Крышка багажника', val: 125, status: 'ok' as const, label: '125 мкм (Заводской окрас)' }
      ],
      ecuData: [
        { unit: 'Двигатель (ECM)', code: 'Ошибок нет', desc: 'Блок управления чист', status: 'ok' as const },
        { unit: 'Коробка передач (TCM)', code: 'Ошибок нет', desc: 'Давление муфт в норме', status: 'ok' as const },
        { unit: 'Сверка пробега', code: 'ECU 112 000 км', desc: 'Подтверждён в блоках', status: 'ok' as const }
      ],
      legalData: [
        { title: 'Реестр залогов', val: 'Без обременений ✓', status: 'ok' as const },
        { title: 'Штрафы и запреты', val: 'Ограничений нет ✓', status: 'ok' as const }
      ]
    }
  ];

  const shuffled = [...templates].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 2 + (Math.random() < 0.5 ? 1 : 0)).map((task, idx) => {
    const client = FREELANCE_CLIENT_NAMES[Math.floor(Math.random() * FREELANCE_CLIENT_NAMES.length)];
    const car = FREELANCE_CAR_MODELS[Math.floor(Math.random() * FREELANCE_CAR_MODELS.length)];
    return {
      id: `freelance_${Date.now()}_${idx}`,
      client,
      phone: `+7 (9${Math.floor(10 + Math.random() * 89)}) ${Math.floor(100 + Math.random() * 899)}-**-**`,
      car,
      city: currentCity,
      ...task,
      status: 'pending'
    };
  });
}

export function generateTimeCapsuleCar(cityName: string): Car {
  const retroModels = [
    { make: 'ВАЗ', model: '2106', year: 1988, ask: 120000, val: 290000, color: 'Коррида (Красный)', engine: '1.5 МТ (72 л.с.)' },
    { make: 'ГАЗ', model: '24 «Волга»', year: 1985, ask: 180000, val: 420000, color: 'Белая ночь', engine: '2.4 МТ (90 л.с.)' },
    { make: 'ВАЗ', model: '2101 «Копейка»', year: 1979, ask: 95000, val: 260000, color: 'Палевый', engine: '1.2 МТ (64 л.с.)' },
    { make: 'Audi', model: '80 (B3)', year: 1989, ask: 190000, val: 380000, color: 'Тёмно-синий металлик', engine: '1.8 МТ (90 л.с.)' }
  ];
  const choice = retroModels[Math.floor(Math.random() * retroModels.length)];
  const carId = `capsule_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  return {
    id: carId,
    make: choice.make,
    model: choice.model,
    fullName: `${choice.make} ${choice.model} (Дедова капсула времени)`,
    year: choice.year,
    mileage: 12000 + Math.floor(Math.random() * 6000),
    tier: 'budget',
    color: choice.color,
    engine: choice.engine,
    askingPrice: choice.ask,
    agreedPrice: choice.ask,
    marketValue: choice.val,
    govPrice: choice.val,
    city: cityName,
    owners: 1,
    condition: 98,
    fuel: 'Бензин',
    transmission: 'Механика',
    bodyType: 'Седан',
    drive: 'Задний',
    seller: {
      name: 'Виталий (попутчик)',
      type: 'Дедушка-гаражник',
      maxPatience: 5,
      patience: 5,
      stubbornness: 30,
      minFloorPct: 0.88,
      tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
    },
    patience: 5,
    description: 'Дедушкина ласточка! Всю жизнь простояла в сухом гараже на колодках. Заводской окрас, родной хром, запах советского дерматина в салоне. Ни грамма шпаклёвки!',
    specialTag: 'Капсула времени',
    paint: {
      hood: 110, roof: 105, trunk: 110,
      fender_fl: 112, fender_fr: 115, fender_rl: 110, fender_rr: 112,
      door_fl: 115, door_fr: 114, door_rl: 112, door_rr: 115,
      pillar_l: 105, pillar_r: 105
    },
    hidden: {
      hasLegalBan: false, hasPledge: false, hasAntifraudVin: false,
      hasVinMismatch: false, hasEngineMismatch: false, isCut: false
    },
    probedParts: {},
    knownDefects: [],
    obdErrors: [],
    mods: { hasSub: false, hasWheels: false, hasCoolPlate: false }
  };
}

export function generateContainerAuctionCar(cityName: string): Car {
  // Исключаем класс 1 (бюджет/автохлам) из дропа контейнеров
  const eligibleTiers = ['comfort', 'business', 'suv', 'sport', 'luxury'];
  const eligibleTemplates = CAR_TEMPLATES.filter(t => eligibleTiers.includes(t.category));

  if (eligibleTemplates.length === 0) {
    // Fallback to comfort if no eligible templates
    const fallbackTemplates = CAR_TEMPLATES.filter(t => t.category === 'comfort');
    const tmpl = fallbackTemplates[Math.floor(Math.random() * fallbackTemplates.length)];
    return generateCarLot(1, cityName, tmpl.category);
  }

  const tmpl = eligibleTemplates[Math.floor(Math.random() * eligibleTemplates.length)];
  const specs = getCarSpecs(tmpl);

  const year = tmpl.years[Math.floor(Math.random() * tmpl.years.length)];
  const govPrice = tmpl.govPrice || tmpl.maxPrice;

  // Контейнерные авто обычно в лучшем состоянии
  const paint = {
    hood: Math.random() < 0.05 ? 180 : 110,
    roof: Math.random() < 0.03 ? 150 : 105,
    trunk: Math.random() < 0.05 ? 170 : 110,
    fender_fl: Math.random() < 0.08 ? 200 : 115,
    fender_fr: Math.random() < 0.08 ? 190 : 120,
    fender_rl: Math.random() < 0.10 ? 220 : 110,
    fender_rr: Math.random() < 0.10 ? 210 : 115,
    door_fl: Math.random() < 0.06 ? 180 : 125,
    door_fr: Math.random() < 0.06 ? 175 : 110,
    door_rl: Math.random() < 0.06 ? 185 : 115,
    door_rr: Math.random() < 0.06 ? 180 : 120,
    pillar_l: Math.random() < 0.01 ? 300 : 100,
    pillar_r: Math.random() < 0.01 ? 290 : 105,
  };

  const isClassicCarb = !specs.hasEcu;
  const isEV = specs.engineType === 'electric';

  // Контейнерные авто имеют меньше скрытых проблем
  const hidden = {
    hasLegalBan: Math.random() < 0.05,
    hasPledge: Math.random() < 0.08,
    hasAntifraudVin: Math.random() < 0.03,
    hasVinMismatch: Math.random() < 0.04,
    hasEngineMismatch: isEV ? false : Math.random() < 0.05,
    hasFakeSeller: false,
    isDuplicateTitle: Math.random() < 0.08,
    towerVinAltered: Math.random() < 0.02,
    engineNumberAltered: isEV ? false : Math.random() < 0.03,
    ownerMatches: Math.random() >= 0.05,
    engineSmoke: (isEV || isClassicCarb) ? false : Math.random() < 0.10,
    engineFault: (isEV || isClassicCarb) ? 'normal' : (Math.random() < 0.10 ? ['lifters', 'chain', 'bearing', 'rod_knock'][Math.floor(Math.random() * 4)] : 'normal'),
    cylinderScoring: isEV ? [false, false, false, false] : Array.from({ length: 4 }, () => Math.random() < 0.08),
    valveDefects: isEV ? [null, null, null, null] : Array.from({ length: 4 }, () => (Math.random() < 0.10 ? (Math.random() < 0.5 ? 'burnt_valve' : 'carbon_deposit') : null)),
    pistonCarbon: isEV ? [0, 0, 0, 0] : Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 2)),
    hasFoamSill: Math.random() < 0.05,
    hasTwistedOdo: isClassicCarb ? false : Math.random() < 0.08,
    hasErasedErrors: isClassicCarb ? false : Math.random() < 0.06,
    hasMaskedSRS: isClassicCarb ? false : Math.random() < 0.04,
    realMileageDelta: 0,
    obdModuleDelta: 0
  };

  let obdErrors: any[] = [];
  let mechanicalDefect: any = null;

  if (isClassicCarb) {
    obdErrors = [];
    if (Math.random() < 0.15) {
      mechanicalDefect = CLASSIC_CARB_DEFECTS[Math.floor(Math.random() * CLASSIC_CARB_DEFECTS.length)];
    }
  } else if (isEV) {
    if (Math.random() < 0.15) {
      const evErrors = OBD_ERRORS_DB.filter(e => e.evOnly || (!e.iceOnly && !e.turboOnly && !e.autoOnly));
      obdErrors = [evErrors[Math.floor(Math.random() * evErrors.length)]];
    }
  } else {
    if (Math.random() < 0.15) {
      const eligibleErrors = OBD_ERRORS_DB.filter(e => {
        if (e.evOnly) return false;
        if (e.turboOnly && specs.engineType !== 'turbo') return false;
        if (e.autoOnly && specs.transmissionType !== 'automatic') return false;
        return true;
      });
      obdErrors = [eligibleErrors[Math.floor(Math.random() * eligibleErrors.length)]];
    }
  }

  const displayedMileage = Math.floor(15000 + Math.random() * 80000);
  const baseAsking = Math.round((tmpl.basePrice * 0.75) / 5000) * 5000;

  const poolType = tmpl.category === 'comfort' ? MOD_POOLS.budget : MOD_POOLS.suv;

  let audio: ModItem, radio: ModItem, wheels: ModItem;
  audio = poolType.audio[Math.floor(Math.random() * poolType.audio.length)];
  radio = poolType.radio[Math.floor(Math.random() * poolType.radio.length)];
  wheels = poolType.wheels[Math.floor(Math.random() * poolType.wheels.length)];

  const isPlateTierEligible = (tmpl.category === 'luxury' || tmpl.category === 'suv' || tmpl.category === 'sport') && tmpl.basePrice >= 1200000;
  const hasCoolPlate = isPlateTierEligible && Math.random() < 0.08;
  let coolPlateObj: ModItem | null = null;
  if (hasCoolPlate) {
    const eligiblePlates = MOD_POOLS.suv.plates.filter(p => p.plate && (p.minPrice || 0) <= tmpl.basePrice);
    if (eligiblePlates.length > 0) {
      const totalWeight = eligiblePlates.reduce((acc, p) => acc + (p.weight || 1), 0);
      let rnd = Math.random() * totalWeight;
      for (const p of eligiblePlates) {
        rnd -= (p.weight || 1);
        if (rnd <= 0) {
          coolPlateObj = p;
          break;
        }
      }
      if (!coolPlateObj) coolPlateObj = eligiblePlates[0];
    }
  }

  const plateExtra = coolPlateObj ? Math.round(coolPlateObj.value * 0.75) : 0;
  const finalAsking = baseAsking + plateExtra;

  const plateNumber = (coolPlateObj && coolPlateObj.plate) ? coolPlateObj.plate : `А${Math.floor(100 + Math.random() * 899)}УК154`;

  return {
    id: 'container_' + Math.random().toString(36).substring(2, 9),
    adNumber: Math.floor(1000 + Math.random() * 9000),
    viewsCount: 0,
    make: tmpl.make,
    model: tmpl.model,
    fullName: `${tmpl.make} ${tmpl.model} (Контейнерный аукцион)`,
    engineType: specs.engineType,
    transmissionType: specs.transmissionType,
    hasEcu: specs.hasEcu,
    hasCanBus: specs.hasCanBus,
    isClassicCarb,
    mechanicalDefect,
    hasCheckEngine: obdErrors.length > 0,
    description: 'Автомобиль из морского контейнера. Возможно, находился в долгосрочном хранении или транзите. Состояние неизвестно, требуется детальная диагностика.',
    year,
    tier: tmpl.category,
    drive: tmpl.drive,
    speed: tmpl.speed,
    mileage: displayedMileage,
    realMileage: displayedMileage,
    askingPrice: finalAsking,
    agreedPrice: finalAsking,
    marketValue: govPrice,
    govPrice: govPrice,
    city: cityName,
    owners: Math.floor(1 + Math.random() * 2),
    condition: 85 + Math.floor(Math.random() * 12),
    fuel: isEV ? 'Электричество' : 'Бензин',
    transmission: specs.transmissionType === 'automatic' ? 'Автомат' : (specs.transmissionType === 'manual' ? 'Механика' : 'Робот'),
    bodyType: tmpl.body,
    color: tmpl.color,
    paint,
    hidden,
    probedParts: {},
    knownDefects: [],
    obdErrors,
    mods: {
      hasSub: audio.value > 0,
      hasWheels: wheels.value > 0,
      hasCoolPlate: hasCoolPlate,
      audio,
      wheels,
      coolPlateObj,
      plateNumber
    },
    seller: {
      name: 'Контейнерный терминал',
      type: 'Логистическая компания',
      maxPatience: 3,
      patience: 3,
      stubbornness: 70,
      minFloorPct: 0.90,
      tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
    },
    patience: 3,
    specialTag: 'Контейнерный аукцион'
  };
}

export function generateAviationLuxuryCar(cityName: string): Car {
  const vipModels = [
    { make: 'Porsche', model: '911 Carrera S', year: 2018, ask: 6800000, val: 9200000, color: 'Miami Blue', engine: '3.0 PDK (420 л.с.)' },
    { make: 'BMW', model: 'M5 Competition', year: 2019, ask: 5400000, val: 7800000, color: 'Marina Bay Blue', engine: '4.4 AT (625 л.с.)' },
    { make: 'Mercedes-Benz', model: 'AMG GT', year: 2018, ask: 6200000, val: 8600000, color: 'Selenite Grey Magno', engine: '4.0 AMG SPEEDSHIFT (476 л.с.)' }
  ];
  const choice = vipModels[Math.floor(Math.random() * vipModels.length)];
  const carId = `vip_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  return {
    id: carId,
    make: choice.make,
    model: choice.model,
    fullName: `${choice.make} ${choice.model} (Бортовой VIP-аукцион)`,
    year: choice.year,
    mileage: 38000 + Math.floor(Math.random() * 20000),
    tier: 'luxury',
    color: choice.color,
    engine: choice.engine,
    askingPrice: choice.ask,
    agreedPrice: choice.ask,
    marketValue: choice.val,
    govPrice: choice.val,
    city: cityName,
    owners: 1,
    condition: 96,
    fuel: 'Бензин',
    transmission: 'Робот',
    bodyType: 'Купе',
    drive: 'Полный',
    seller: {
      name: 'SkyPriority Auction',
      type: 'Простак',
      maxPatience: 6,
      patience: 6,
      stubbornness: 40,
      minFloorPct: 0.90,
      tricks: { twistedOdo: false, erasedErrors: false, hiddenFoam: false, maskedSRS: false }
    },
    patience: 6,
    description: 'Лот закрытого авиационного аукциона бизнес-авиации. Полностью дилерская история, керамика, 1 владелец, идеальное техническое состояние. Срочная ликвидация лизингового парка.',
    specialTag: 'VIP-Аукцион',
    paint: {
      hood: 125, roof: 115, trunk: 120,
      fender_fl: 120, fender_fr: 122, fender_rl: 125, fender_rr: 122,
      door_fl: 124, door_fr: 120, door_rl: 122, door_rr: 125,
      pillar_l: 110, pillar_r: 110
    },
    hidden: {
      hasLegalBan: false, hasPledge: false, hasAntifraudVin: false,
      hasVinMismatch: false, hasEngineMismatch: false, isCut: false
    },
    probedParts: {},
    knownDefects: [],
    obdErrors: [],
    mods: { hasSub: true, hasWheels: true, hasCoolPlate: true, plateNumber: 'Х777АА777' }
  };
}
