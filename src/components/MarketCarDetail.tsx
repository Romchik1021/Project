import React, { memo, useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView
} from 'react-native';
import { Car, CarTier } from '../types/game';
import { CarVector } from './CarVector';
import { CITIES_DB, EASTER_EGGS_POOL } from '../constants/database';
import { useMarketStore } from '../store/useMarketStore';
import { soundService } from '../services/sound';

export interface MarketCarDetailProps {
  car: Car;
  currentCity: string;
  onInspect: (car: Car) => void;
  onBargain?: (car: Car) => void;
  onDeposit?: (car: Car) => void;
  onTravel?: (car: Car) => void;
}

const TIER_META: Record<
  string,
  { label: string; bg: string; text: string; border: string }
> = {
  budget: {
    label: 'Бюджет',
    bg: 'bg-slate-800/80',
    text: 'text-slate-300',
    border: 'border-slate-700'
  },
  comfort: {
    label: 'Комфорт',
    bg: 'bg-sky-950/80',
    text: 'text-sky-400',
    border: 'border-sky-500/50'
  },
  business: {
    label: 'Бизнес',
    bg: 'bg-indigo-950/80',
    text: 'text-indigo-400',
    border: 'border-indigo-500/50'
  },
  suv: {
    label: 'Внедорожник',
    bg: 'bg-emerald-950/80',
    text: 'text-emerald-400',
    border: 'border-emerald-500/50'
  },
  sport: {
    label: 'Спорт / JDM',
    bg: 'bg-amber-950/80',
    text: 'text-amber-400',
    border: 'border-amber-500/50'
  },
  luxury: {
    label: 'Люкс',
    bg: 'bg-purple-950/80',
    text: 'text-purple-400',
    border: 'border-purple-500/50'
  }
};

export const MarketCarDetail = memo(function MarketCarDetail({
  car,
  currentCity,
  onInspect,
  onBargain,
  onDeposit,
  onTravel
}: MarketCarDetailProps) {
  const [isAiAnalyzed, setIsAiAnalyzed] = useState(false);

  const handleInspectTrunk = () => {
    if (!car.isOwned) {
      console.warn('Inspection blocked: car is not owned yet');
      return;
    }
    soundService.playTap?.();
    const isFound = Math.random() < 0.15;
    let foundEgg = null;
    if (isFound) {
      soundService.playSuccess?.();
      foundEgg = EASTER_EGGS_POOL[Math.floor(Math.random() * EASTER_EGGS_POOL.length)];
    }
    useMarketStore.getState().updateCar(car.id, {
      trunkInspected: true,
      easterEgg: foundEgg
    });
  };

  // 1. Финансовые и географические расчеты
  const isLocal = car.city === currentCity;
  const askingPrice = car.agreedPrice || car.askingPrice;
  const govPrice = car.govPrice || car.marketValue || Math.round(askingPrice * 1.25);
  const estProfit = Math.max(0, govPrice - askingPrice);
  const profitPct = Math.round((estProfit / Math.max(1, askingPrice)) * 100);

  const playerCityObj = useMemo(
    () => CITIES_DB.find(c => c.name === currentCity),
    [currentCity]
  );
  const carCityObj = useMemo(
    () => CITIES_DB.find(c => c.name === car.city),
    [car.city]
  );
  const dist = Math.abs((carCityObj?.dist || 0) - (playerCityObj?.dist || 0));

  const tierInfo = TIER_META[car.tier] || {
    label: 'Классика',
    bg: 'bg-slate-800/80',
    text: 'text-slate-300',
    border: 'border-slate-700'
  };

  // 2. Ништяки и доп. оборудование
  const wheelsVal = car.mods?.wheels?.value || (car.mods?.hasWheels ? 35000 : 0);
  const wheelsName =
    car.mods?.wheels?.name ||
    (car.mods?.hasWheels ? 'R18 Кованые Vossen CV3' : 'R13/R14 Заводские штампы');

  const audioVal = car.mods?.audio?.value || (car.mods?.hasSub ? 28000 : 0);
  const audioName =
    car.mods?.audio?.name ||
    (car.mods?.hasSub ? 'Pride Quattro + Сабвуфер' : 'Штатные динамики');

  const plateVal =
    car.mods?.coolPlateObj?.value || (car.mods?.hasCoolPlate ? 45000 : 0);
  const plateName =
    car.mods?.coolPlateObj?.plate || car.mods?.plateNumber || 'А832УК154';

  const totalModsVal =
    (car.mods?.hasWheels ? wheelsVal : 0) +
    (car.mods?.hasSub ? audioVal : 0) +
    (car.mods?.hasCoolPlate ? plateVal : 0);

  const hasCoolMods = !!(
    car.mods?.hasWheels ||
    car.mods?.hasSub ||
    car.mods?.hasCoolPlate ||
    totalModsVal > 0
  );
  const isDepositPaid = Boolean((car as any).isDepositPaid);

  // 3. Чек-лист и статусы проверок
  const legalTier = car.legalCheckedTier || 0;
  const hasPledge = Boolean(
    car.hidden?.hasPledge ||
    car.hidden?.hasLegalBan ||
    car.hidden?.vinCut
  );
  const isPtsDuplicate =
    Boolean(car.owners && car.owners > 3) ||
    Boolean(car.hidden?.isDuplicateTitle);
  const isPtsChecked = legalTier >= 1;
  const probedZonesCount = Object.keys(car.probedParts || {}).length;
  const isInspected = Boolean(
    car.isInspected ||
    car.inspectedAtHood ||
    probedZonesCount > 0 ||
    car.engineChecked ||
    car.obdChecked ||
    car.endoscopeChecked ||
    car.trunkInspected ||
    (car.knownDefects && car.knownDefects.length > 0)
  );

  // 4. ИИ-Аналитика стратегии торга
  const aiAdvice = useMemo(() => {
    const sType = (car.seller?.type || '').toLowerCase();
    const name = car.seller?.name || 'Продавец';
    const stubborn = car.seller?.stubbornness || 50;

    if (sType.includes('дедушк') || sType.includes('пенсион')) {
      return {
        title: 'Тактика: «Уважение и бережливость»',
        desc: `Дедушка ${name} лично ухаживал за машиной. Не сбивайте цену агрессивно в лоб — хвалите состояние кузова и гаражное хранение, а торг обоснуйте возрастом РТИ и недавними регламентами.`,
        targetPrice: Math.round(askingPrice * 0.9)
      };
    } else if (sType.includes('срочн') || sType.includes('ипотек')) {
      return {
        title: 'Тактика: «Живая наличка у капота»',
        desc: `${name} торопится и нуждается в деньгах сегодня. Покажите пачку наличных и готовность моментального оформления — можно смело сбивать до 15-20% от цены объявления!`,
        targetPrice: Math.round(askingPrice * 0.83)
      };
    } else if (sType.includes('перекуп') || sType.includes('салон')) {
      return {
        title: 'Тактика: «Схватка профессионалов»',
        desc: `Опытный перекуп знает рынок наизусть. Слова не сработают — давите исключительно показаниями толщиномера (шпакля/врезка) и ошибками сканера ЭБУ.`,
        targetPrice: Math.round(askingPrice * 0.93)
      };
    } else if (sType.includes('девушк')) {
      return {
        title: 'Тактика: «Галантный диалог»',
        desc: `Обратите внимание на мелкие притирки на бамперах и необходимость скорого ТО. Вежливо и без грубости попросите скидку на косметический детейлинг.`,
        targetPrice: Math.round(askingPrice * 0.88)
      };
    }
    return {
      title: 'Тактика: «Рациональный перекуп»',
      desc: `${name} открыт к диалогу при адекватных аргументах. Просканируйте кузов и предложите быстрый расчет с выгодой для обеих сторон.`,
      targetPrice: Math.round(askingPrice * 0.87)
    };
  }, [car, askingPrice]);

  return (
    <ScrollView
      className="flex-1 bg-slate-950/40 p-4"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="space-y-4 max-w-4xl mx-auto w-full">
        {/* ========================================================================= */}
        {/* [БЛОК А — ШАПКА И ФОТОВИТРИНА] */}
        {/* ========================================================================= */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl">
          {/* Верхняя строка: Класс, Название, Год и Город */}
          <View className="flex-row items-center justify-between mb-2 flex-wrap gap-2">
            <View className="flex-row items-center gap-2 flex-1 min-w-[200px]">
              <View
                className={`px-2.5 py-0.5 rounded-full border ${tierInfo.bg} ${tierInfo.border}`}
              >
                <Text
                  className={`text-[10px] font-black uppercase tracking-wider ${tierInfo.text}`}
                >
                  {tierInfo.label}
                </Text>
              </View>
              <Text
                className="text-lg font-black text-white truncate"
                numberOfLines={1}
              >
                {car.fullName}
              </Text>
              <Text className="text-sm font-bold text-slate-400 font-mono">
                {car.year} г.
              </Text>
            </View>

            {/* Гео-статус */}
            <View
              className={`px-3 py-1 rounded-xl border flex-row items-center gap-1.5 ${
                isLocal
                  ? 'bg-emerald-950/80 border-emerald-500/50'
                  : 'bg-slate-950 border-slate-800'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  isLocal ? 'text-emerald-300' : 'text-slate-300'
                }`}
                numberOfLines={1}
              >
                {isLocal
                  ? `📍 г. ${car.city} • В вашем городе`
                  : `📍 г. ${car.city} • ${dist.toLocaleString('ru-RU')} км`}
              </Text>
            </View>
          </View>

          {/* Строка базовых ТТХ */}
          <View className="flex-row items-center gap-2 mb-3 flex-wrap">
            <Text className="text-xs text-slate-400 font-medium">
              Пробег:{' '}
              <Text className="text-slate-200 font-bold font-mono">
                {car.mileage.toLocaleString('ru-RU')} км
              </Text>
            </Text>
            <Text className="text-slate-600 text-xs">•</Text>
            <Text className="text-xs text-slate-400 font-medium">
              Привод:{' '}
              <Text className="text-slate-200 font-bold">
                {car.drive || 'RWD'}
              </Text>
            </Text>
            <Text className="text-slate-600 text-xs">•</Text>
            <Text className="text-xs text-amber-400 font-medium">
              ⚡ Макс: {car.speed || 180} км/ч
            </Text>
          </View>

          {/* Область рендера машины с подложкой и бейджами */}
          <View className="h-44 md:h-52 w-full bg-slate-950/90 rounded-2xl items-center justify-center p-3 border border-slate-800 relative overflow-hidden shadow-inner">
            <CarVector
              car={car}
              svg={car.svg}
              color={car.color}
              height={140}
              showControls={true}
              className="w-full h-full drop-shadow-2xl"
            />

            {/* Набор плавающих бейджей */}
            <View className="absolute top-3 left-3 flex-row gap-2 flex-wrap">
              {car.specialTag && (
                <View className="bg-amber-500 px-2.5 py-0.5 rounded-full shadow">
                  <Text className="text-slate-950 text-[10px] font-black uppercase">
                    {car.specialTag}
                  </Text>
                </View>
              )}
              {isInspected && hasCoolMods && (
                <View className="bg-amber-500/20 border border-amber-500/50 px-2 py-0.5 rounded-full shadow">
                  <Text className="text-amber-300 text-[10px] font-bold">
                    ⭐ Редкие ништяки
                  </Text>
                </View>
              )}
            </View>

            {isDepositPaid && (
              <View className="absolute top-3 right-3 bg-emerald-500 px-2.5 py-0.5 rounded-full shadow flex-row items-center gap-1">
                <Text className="text-slate-950 text-[10px] font-black uppercase">
                  🛡️ Забронировано задатком
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ========================================================================= */}
        {/* [БЛОК Б — ФИНАНСОВО-ЦЕНОВОЙ АНАЛИЗ (3 ПЛАШКИ В РЯД)] */}
        {/* ========================================================================= */}
        <View className="grid grid-cols-3 gap-3">
          {/* Цена продавца */}
          <View className="bg-slate-900 p-3.5 rounded-2xl border border-slate-800 shadow-md">
            <Text className="text-[10px] text-slate-400 uppercase font-black tracking-wider">
              Цена продавца
            </Text>
            <Text
              className="text-base md:text-lg font-black text-amber-400 font-mono mt-1"
              numberOfLines={1}
            >
              {askingPrice.toLocaleString('ru-RU')} ₽
            </Text>
            <Text className="text-[10px] text-slate-500 mt-0.5" numberOfLines={1}>
              {car.agreedPrice ? 'Цена зафиксирована' : 'Торг у капота'}
            </Text>
          </View>

          {/* Гос. оценка / Рынок */}
          <View className="bg-slate-900 p-3.5 rounded-2xl border border-slate-800 shadow-md">
            <Text className="text-[10px] text-slate-400 uppercase font-black tracking-wider">
              Гос. оценка / Рынок
            </Text>
            <Text
              className="text-base md:text-lg font-black text-slate-200 font-mono mt-1"
              numberOfLines={1}
            >
              {govPrice.toLocaleString('ru-RU')} ₽
            </Text>
            <Text className="text-[10px] text-slate-500 mt-0.5" numberOfLines={1}>
              Средняя по РФ
            </Text>
          </View>

          {/* Потенциал навара */}
          <View
            className={`p-3.5 rounded-2xl border shadow-md ${
              estProfit > 40000
                ? 'bg-emerald-950/40 border-emerald-500/40'
                : 'bg-amber-950/30 border-amber-500/40'
            }`}
          >
            <Text
              className={`text-[10px] uppercase font-black tracking-wider ${
                estProfit > 40000 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              Потенциал навара
            </Text>
            <Text
              className={`text-base md:text-lg font-black font-mono mt-1 ${
                estProfit > 40000 ? 'text-emerald-400' : 'text-amber-400'
              }`}
              numberOfLines={1}
            >
              +{estProfit.toLocaleString('ru-RU')} ₽
            </Text>
            <Text
              className={`text-[10px] mt-0.5 font-bold ${
                estProfit > 40000 ? 'text-emerald-500' : 'text-amber-500'
              }`}
              numberOfLines={1}
            >
              +{profitPct}% чистой маржи
            </Text>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* АДАПТИВНАЯ СЕТКА: 2 КОЛОНКИ НА ПЛАНШЕТАХ/ПК ДЛЯ СРЕДНИХ БЛОКОВ */}
        {/* ========================================================================= */}
        <View className="flex-col md:flex-row gap-4">
          {/* ЛЕВАЯ КОЛОНКА */}
          <View className="flex-1 space-y-4">
            {/* [БЛОК В — УСТАНОВЛЕННЫЕ НИШТЯКИ И ДОПЫ] */}
            <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md">
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-xs font-black text-white uppercase tracking-wider flex-row items-center">
                  🔧 Установленные ништяки
                </Text>
                {isInspected && (
                  <View className="bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-md">
                    <Text className="text-amber-300 text-[9px] font-black">
                      Скрутка в гараже
                    </Text>
                  </View>
                )}
              </View>

              {isInspected ? (
                <>
                  <View className="space-y-2">
                    {/* Диски */}
                    <View className="flex-row justify-between items-center p-2 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <View className="flex-1 mr-2">
                        <Text className="text-[10px] text-slate-500 font-bold uppercase">
                          Колесные диски
                        </Text>
                        <Text
                          className="text-xs font-bold text-slate-200"
                          numberOfLines={1}
                        >
                          {wheelsName}
                        </Text>
                      </View>
                      <Text
                        className={`text-xs font-mono font-black ${
                          car.mods?.hasWheels ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {car.mods?.hasWheels
                          ? `+${wheelsVal.toLocaleString('ru-RU')} ₽`
                          : 'Штатные'}
                      </Text>
                    </View>

                    {/* Музыка */}
                    <View className="flex-row justify-between items-center p-2 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <View className="flex-1 mr-2">
                        <Text className="text-[10px] text-slate-500 font-bold uppercase">
                          Акустика и звук
                        </Text>
                        <Text
                          className="text-xs font-bold text-slate-200"
                          numberOfLines={1}
                        >
                          {audioName}
                        </Text>
                      </View>
                      <Text
                        className={`text-xs font-mono font-black ${
                          car.mods?.hasSub ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {car.mods?.hasSub
                          ? `+${audioVal.toLocaleString('ru-RU')} ₽`
                          : 'Штатная'}
                      </Text>
                    </View>

                    {/* Госномер */}
                    <View className="flex-row justify-between items-center p-2 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <View className="flex-1 mr-2">
                        <Text className="text-[10px] text-slate-500 font-bold uppercase">
                          Гос. регзнак
                        </Text>
                        <Text
                          className="text-xs font-black font-mono text-amber-300"
                          numberOfLines={1}
                        >
                          {plateName}
                        </Text>
                      </View>
                      <Text
                        className={`text-xs font-mono font-black ${
                          car.mods?.hasCoolPlate ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {car.mods?.hasCoolPlate
                          ? `+${plateVal.toLocaleString('ru-RU')} ₽`
                          : 'Обычный'}
                      </Text>
                    </View>
                  </View>

                  {/* Плашка общей выручки со скрутки */}
                  <View className="mt-3 p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex-row justify-between items-center">
                    <Text className="text-[11px] text-emerald-300 font-bold">
                      Выручка со снятия ништяков:
                    </Text>
                    <Text className="text-xs font-black text-emerald-400 font-mono">
                      +{totalModsVal.toLocaleString('ru-RU')} ₽
                    </Text>
                  </View>
                </>
              ) : (
                <View className="p-4 rounded-xl bg-slate-950/80 border border-dashed border-slate-800 items-center justify-center py-6">
                  <Text className="text-2xl mb-2">🔒</Text>
                  <Text className="text-xs font-bold text-slate-300 text-center mb-1">
                    Оборудование и допы не осмотрены
                  </Text>
                  <Text className="text-[11px] text-slate-500 text-center mb-3">
                    Проведите осмотр автомобиля, чтобы оценить установленные ништяки, диски и звук.
                  </Text>
                  <TouchableOpacity
                    onPress={() => onInspect(car)}
                    className="px-3.5 py-1.5 bg-amber-500 rounded-xl active:scale-95"
                  >
                    <Text className="text-slate-950 font-bold text-xs">
                      Перейти к осмотру
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* [БЛОК Д — КОММЕНТАРИЙ ПРОДАВЦА] */}
            <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md">
              <Text className="text-[10px] text-slate-500 font-black uppercase tracking-wider mb-2">
                💬 Комментарий продавца
              </Text>
              <View className="bg-slate-950/90 p-3 rounded-xl border border-slate-800/80">
                <Text className="text-xs text-slate-300 italic leading-relaxed">
                  «
                  {car.description ||
                    'Машина на полном ходу, юридически чистая. Сел и поехал, масло не ест, подвеска плотная. Торг реальному покупателю строго у капота!'}
                  »
                </Text>
              </View>
            </View>
          </View>

          {/* ПРАВАЯ КОЛОНКА */}
          <View className="flex-1 space-y-4">
            {/* [БЛОК Г — ПЕРВИЧНЫЙ ЧЕК-ЛИСТ И СТАТУС ПРОВЕРОК] */}
            <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md">
              <Text className="text-xs font-black text-white uppercase tracking-wider mb-3">
                📋 Досье проверок лота
              </Text>

              <View className="space-y-2">
                {/* Юридическая чистота */}
                <View className="flex-row justify-between items-center p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm">⚖️</Text>
                    <Text className="text-xs text-slate-300 font-bold">
                      Юр. чистота
                    </Text>
                  </View>
                  <View
                    className={`px-2 py-0.5 rounded-md border ${
                      hasPledge
                        ? 'bg-rose-950/80 border-rose-500/50'
                        : legalTier >= 2
                        ? 'bg-emerald-950/80 border-emerald-500/50'
                        : legalTier === 1
                        ? 'bg-sky-950/80 border-sky-500/50'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-black ${
                        hasPledge
                          ? 'text-rose-400'
                          : legalTier >= 2
                          ? 'text-emerald-300'
                          : legalTier === 1
                          ? 'text-sky-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {hasPledge
                        ? '⚠️ Залог / Запрет'
                        : legalTier >= 2
                        ? '✓ Залоги чистые'
                        : legalTier === 1
                        ? '✓ ГИБДД проверено'
                        : 'Не проверено'}
                    </Text>
                  </View>
                </View>

                {/* Состояние ПТС */}
                <View className="flex-row justify-between items-center p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm">📄</Text>
                    <Text className="text-xs text-slate-300 font-bold">
                      Паспорт ТС (ПТС)
                    </Text>
                  </View>
                  <View
                    className={`px-2 py-0.5 rounded-md border ${
                      !isPtsChecked
                        ? 'bg-slate-900 border-slate-700'
                        : isPtsDuplicate
                        ? 'bg-amber-950/80 border-amber-500/50'
                        : 'bg-emerald-950/80 border-emerald-500/50'
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-black ${
                        !isPtsChecked
                          ? 'text-slate-400'
                          : isPtsDuplicate
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {!isPtsChecked
                        ? 'Не проверено'
                        : isPtsDuplicate
                        ? 'Дубликат (-10%)'
                        : 'Оригинал ПТС'}
                    </Text>
                  </View>
                </View>

                {/* Диагностика ЭБУ */}
                <View className="flex-row justify-between items-center p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm">💻</Text>
                    <Text className="text-xs text-slate-300 font-bold">
                      {car.hasEcu === false ? 'Питание / Зажигание' : 'Сканирование ЭБУ'}
                    </Text>
                  </View>
                  <View
                    className={`px-2 py-0.5 rounded-md border ${
                      car.hasEcu === false
                        ? car.obdChecked
                          ? car.mechanicalDefect
                            ? 'bg-amber-950/80 border-amber-500/50'
                            : 'bg-emerald-950/80 border-emerald-500/50'
                          : 'bg-slate-900 border-slate-700'
                        : car.obdChecked
                          ? car.obdErrors?.length
                            ? 'bg-rose-950/80 border-rose-500/50'
                            : 'bg-emerald-950/80 border-emerald-500/50'
                          : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-black ${
                        car.hasEcu === false
                          ? car.obdChecked
                            ? car.mechanicalDefect
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                            : 'text-slate-400'
                          : car.obdChecked
                            ? car.obdErrors?.length
                              ? 'text-rose-400'
                              : 'text-emerald-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {car.hasEcu === false
                        ? car.obdChecked
                          ? car.mechanicalDefect
                            ? `⚠️ ${car.mechanicalDefect.name}`
                            : '✓ Отрегулировано'
                          : 'Классика (без ЭБУ)'
                        : car.obdChecked
                          ? car.obdErrors?.length
                            ? `⚠️ Ошибок: ${car.obdErrors.length}`
                            : '✓ Ошибок нет'
                          : 'Не сканировался'}
                    </Text>
                  </View>
                </View>

                {/* Замер ЛКП */}
                <View className="flex-row justify-between items-center p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm">🎯</Text>
                    <Text className="text-xs text-slate-300 font-bold">
                      Толщиномер ЛКП
                    </Text>
                  </View>
                  <Text
                    className={`text-[11px] font-black font-mono ${
                      probedZonesCount >= 10
                        ? 'text-emerald-400'
                        : probedZonesCount > 0
                        ? 'text-sky-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {probedZonesCount > 0
                      ? `${probedZonesCount} / 13 зон проверено`
                      : '0 / 13 зон'}
                  </Text>
                </View>

                {/* Интерактивный багажник и салон (Пасхалки и артефакты) */}
                <View className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <View className="flex-row justify-between items-center mb-1.5">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-sm">🧰</Text>
                      <Text className="text-xs text-slate-300 font-bold">
                        Багажник и бардачок
                      </Text>
                    </View>
                    <Text className={`text-[10px] font-bold ${
                      car.easterEgg
                        ? 'text-amber-400'
                        : car.trunkInspected
                        ? 'text-slate-400'
                        : car.isOwned
                        ? 'text-sky-400'
                        : 'text-slate-500'
                    }`}>
                      {car.easterEgg
                        ? 'Находка обнаружена! 🎁'
                        : car.trunkInspected
                        ? 'Осмотрен (пусто)'
                        : car.isOwned
                        ? 'Не осматривался'
                        : 'Доступ закрыт 🔒'}
                    </Text>
                  </View>

                  {!car.isOwned ? (
                    <View className="p-2.5 bg-slate-900/90 rounded-lg flex-row items-center gap-2 border border-slate-800">
                      <Text className="text-sm">🔒</Text>
                      <Text className="text-[11px] text-slate-400 font-medium flex-1">
                        Доступ к багажнику и скрытым нишам открывается после покупки
                      </Text>
                    </View>
                  ) : car.easterEgg ? (
                    <View className="p-2 bg-amber-950/40 border border-amber-500/40 rounded-lg flex-row items-center justify-between">
                      <View className="flex-1 mr-2">
                        <Text className="text-amber-300 font-bold text-xs">{car.easterEgg.title}</Text>
                        <Text className="text-slate-400 text-[10px] mt-0.5">{car.easterEgg.desc}</Text>
                      </View>
                      {car.easterEgg.bonusPrice ? (
                        <View className="px-2 py-0.5 bg-emerald-950 border border-emerald-500/40 rounded">
                          <Text className="text-emerald-400 font-mono font-bold text-[10px]">
                            +{car.easterEgg.bonusPrice.toLocaleString('ru-RU')} ₽
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : !car.trunkInspected ? (
                    <TouchableOpacity
                      onPress={handleInspectTrunk}
                      activeOpacity={0.8}
                      className="py-2 bg-slate-800 hover:bg-slate-700 rounded-lg items-center active:scale-95 border border-slate-700"
                    >
                      <Text className="text-sky-300 font-bold text-[11px]">
                        🔍 Заглянуть в багажник и бардачок
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Text className="text-[10px] text-slate-500 italic">
                      В багажнике только штатная докатка и знак аварийной остановки.
                    </Text>
                  )}
                </View>
              </View>
            </View>

            {/* [БЛОК Е — ДОСЬЕ ПРОДАВЦА И ИИ-АНАЛИТИКА] */}
            <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md">
              <Text className="text-xs font-black text-white uppercase tracking-wider mb-3">
                👤 Профиль продавца
              </Text>

              <View className="flex-row justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-800 mb-3">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 items-center justify-center">
                    <Text className="text-lg">🧑‍💼</Text>
                  </View>
                  <View>
                    <Text className="text-xs font-black text-white">
                      {car.seller?.name || 'Владелец'}
                    </Text>
                    <Text className="text-[10px] text-slate-400 mt-0.5">
                      {car.seller?.type || 'Собственник'} • Терпение:{' '}
                      <Text className="text-amber-400 font-black">
                        {'★'.repeat(car.seller?.maxPatience || car.patience || 5)}
                      </Text>
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text className="text-[9px] text-slate-500 uppercase font-bold">
                    Склонность к торгу
                  </Text>
                  <Text
                    className={`text-[11px] font-black mt-0.5 ${
                      car.seller?.stubbornness > 60
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {car.seller?.stubbornness > 60 ? 'Упёртый' : 'Уступчивый'}
                  </Text>
                </View>
              </View>

              {/* Виджет ИИ-Автоэксперта */}
              <View className="p-3 rounded-xl bg-slate-950 border border-sky-500/30">
                <View className="flex-row justify-between items-center mb-2">
                  <View className="flex-row items-center gap-1.5">
                    <Text className="text-xs text-sky-400 font-black">
                      ✨ ИИ-Автоэксперт
                    </Text>
                  </View>
                  {!isAiAnalyzed ? (
                    <TouchableOpacity
                      onPress={() => setIsAiAnalyzed(true)}
                      activeOpacity={0.8}
                      className="px-2.5 py-1 rounded-lg bg-sky-600 active:bg-sky-500 shadow"
                    >
                      <Text className="text-[10px] font-black text-white">
                        Запустить анализ ИИ
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View className="bg-sky-950/80 px-2 py-0.5 rounded-md border border-sky-500/40">
                      <Text className="text-[9px] font-bold text-sky-300">
                        Анализ готов
                      </Text>
                    </View>
                  )}
                </View>

                {isAiAnalyzed ? (
                  <View className="space-y-1.5 pt-1 border-t border-slate-800/80">
                    <Text className="text-xs font-bold text-sky-300">
                      {aiAdvice.title}
                    </Text>
                    <Text className="text-[11px] text-slate-300 leading-relaxed">
                      {aiAdvice.desc}
                    </Text>
                    <View className="flex-row justify-between items-center pt-1 mt-1 border-t border-slate-800/60">
                      <Text className="text-[10px] text-slate-400 font-bold">
                        Рекомендуемый таргет торга:
                      </Text>
                      <Text className="text-xs font-black text-amber-400 font-mono">
                        {aiAdvice.targetPrice.toLocaleString('ru-RU')} ₽
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text className="text-[10px] text-slate-400 italic">
                    Нажмите «Запустить анализ ИИ», чтобы получить экспертную тактику торга и психологический разбор продавца.
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* [БЛОК Ж — ПАНЕЛЬ БЫСТРЫХ ДЕЙСТВИЙ (ACTION BAR)] */}
        {/* ========================================================================= */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-3.5 shadow-2xl flex-row gap-3">
          {/* Кнопка 1: Осмотр у капота */}
          <TouchableOpacity
            onPress={() => onInspect(car)}
            activeOpacity={0.8}
            className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 rounded-2xl flex-row items-center justify-center gap-2 shadow"
          >
            <Text className="text-sm font-black text-white">🔍 Осмотр у капота</Text>
          </TouchableOpacity>

          {/* Кнопка 2 / 3 в зависимости от города */}
          {isLocal ? (
            <TouchableOpacity
              onPress={() => onBargain?.(car)}
              activeOpacity={0.8}
              className="flex-1 py-3.5 bg-gradient-to-r from-amber-500 to-emerald-500 active:scale-95 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg"
            >
              <Text className="text-sm font-black text-slate-950">
                💬 Начать торг в чате
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-1 flex-row gap-2">
              {!isDepositPaid && (
                <TouchableOpacity
                  onPress={() => onDeposit?.(car)}
                  activeOpacity={0.8}
                  className="px-3.5 py-3.5 bg-emerald-600/20 border border-emerald-500/50 rounded-2xl flex-row items-center justify-center gap-1.5"
                >
                  <Text className="text-xs font-black text-emerald-400">
                    🛡️ Задаток 5 000 ₽
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={() => onTravel?.(car)}
                activeOpacity={0.8}
                className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 rounded-2xl flex-row items-center justify-center gap-1.5 shadow"
              >
                <Text
                  className="text-xs font-black text-white truncate"
                  numberOfLines={1}
                >
                  ✈️ В г. {car.city} (Билеты)
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
});
