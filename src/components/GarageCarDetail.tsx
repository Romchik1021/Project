import React, { memo, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert
} from 'react-native';
import { Car } from '../types/game';
import { CarVector } from './CarVector';
import { getMarkupAnalysis } from '../utils/engine';

export interface GarageCarDetailProps {
  car: Car;
  playerLevel: number;
  playerEquipment?: {
    gaugeTier?: number;
    obdTier?: number;
  };
  onToggleListed: (carId: string) => void;
  onQuickMarkup: (car: Car, type: 'cost' | 'plus20' | 'market' | 'max') => void;
  onPriceChange: (carId: string, price: string) => void;
  onPartOut: (car: Car, itemType: 'sub' | 'wheels' | 'plate', value: number) => void;
  onRepairCheckEngine: (car: Car, type: 'original' | 'duplicate' | 'tape' | 'elm') => void;
  onProCoding: (car: Car) => void;
  onScrapCar: (car: Car) => void;
  onInspect?: (car: Car) => void;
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

export const GarageCarDetail = memo(function GarageCarDetail({
  car,
  playerLevel,
  playerEquipment,
  onToggleListed,
  onQuickMarkup,
  onPriceChange,
  onPartOut,
  onRepairCheckEngine,
  onProCoding,
  onScrapCar,
  onInspect
}: GarageCarDetailProps) {
  const [priceInput, setPriceInput] = useState<string>(
    car.customSellingPrice !== undefined
      ? String(car.customSellingPrice)
      : ''
  );

  useEffect(() => {
    setPriceInput(
      car.customSellingPrice !== undefined
        ? String(car.customSellingPrice)
        : ''
    );
  }, [car.id, car.customSellingPrice]);

  // Финансовый аудит
  const baseCost =
    (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) +
    (car.repairSpent || 0);
  const sellingPrice =
    car.customSellingPrice !== undefined
      ? Number(car.customSellingPrice)
      : car.currentValue || car.askingPrice;
  const analysis = getMarkupAnalysis(car, sellingPrice, baseCost, playerLevel);
  const estProfit = Math.max(0, sellingPrice - baseCost);
  const profitMarginPct = baseCost > 0 ? Math.round((estProfit / baseCost) * 100) : 0;

  const tierInfo = TIER_META[car.tier] || {
    label: 'Классика',
    bg: 'bg-slate-800/80',
    text: 'text-slate-300',
    border: 'border-slate-700'
  };

  // Ништяки
  const wheelsVal = car.mods?.wheels?.value || (car.mods?.hasWheels ? 35000 : 3000);
  const wheelsName =
    car.mods?.wheels?.name ||
    (car.mods?.hasWheels ? 'R18 Кованые Vossen CV3' : 'R13/R14 Заводские штампы');

  const audioVal = car.mods?.audio?.value || (car.mods?.hasSub ? 28000 : 1500);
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

  // Сервис и дефекты
  const hasErrors = Boolean(car.obdErrors && car.obdErrors.length > 0);
  const probedCount = Object.keys(car.probedParts || {}).length;
  const isDublikat = Boolean(car.hidden?.isDuplicateTitle);
  const scrapValue = Math.max(8000, Math.round((car.currentValue || 50000) * 0.3));

  const handlePriceSubmit = () => {
    onPriceChange(car.id, priceInput);
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-950/40 p-4"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="space-y-4 max-w-4xl mx-auto w-full">
        {/* [БЛОК А — Шапка и фотовитрина верстака] */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4 relative overflow-hidden">
          <View className="flex-row justify-between items-start flex-wrap gap-2">
            <View className="flex-1 pr-2">
              <View className="flex-row items-center gap-2 flex-wrap">
                <Text className="text-xl font-black text-white" numberOfLines={1}>
                  {car.fullName}
                </Text>
                <View className="bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                  <Text className="text-xs text-slate-300 font-mono">
                    {car.year} г.
                  </Text>
                </View>
                <View
                  className={`px-2.5 py-0.5 rounded-md border ${tierInfo.bg} ${tierInfo.border}`}
                >
                  <Text className={`text-[11px] font-black uppercase ${tierInfo.text}`}>
                    {tierInfo.label}
                  </Text>
                </View>
                <View className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md">
                  <Text className="text-xs font-mono font-bold text-amber-400">
                    {plateName}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2 mt-1.5 flex-wrap">
                <Text className="text-xs text-slate-400">
                  Пробег:{' '}
                  <Text className="text-slate-200 font-mono font-bold">
                    {car.mileage?.toLocaleString()} км
                  </Text>
                </Text>
                <Text className="text-slate-600">•</Text>
                <Text className="text-xs text-slate-400">
                  Привод:{' '}
                  <Text className="text-slate-200 font-bold">{car.drive}</Text>
                </Text>
                <Text className="text-slate-600">•</Text>
                <Text className="text-xs text-slate-400">
                  Макс:{' '}
                  <Text className="text-slate-200 font-bold">{car.speed} км/ч</Text>
                </Text>
                <Text className="text-slate-600">•</Text>
                <Text className="text-xs text-slate-400">
                  Город:{' '}
                  <Text className="text-slate-200 font-bold">{car.city || 'НСК'}</Text>
                </Text>
              </View>
            </View>

            {/* Кнопка статуса продажи */}
            <TouchableOpacity
              onPress={() => onToggleListed(car.id)}
              activeOpacity={0.8}
              className={`px-4 py-2 rounded-xl active:scale-95 shadow ${
                car.isListed
                  ? 'bg-emerald-500 border border-emerald-400'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            >
              <Text
                className={`text-xs font-black ${
                  car.isListed ? 'text-slate-950' : 'text-slate-200'
                }`}
              >
                {car.isListed ? '✓ В продаже (Снять)' : 'Выставить на продажу'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Крупный рендер автомобиля с бейджами */}
          <View className="h-48 w-full bg-slate-950/90 rounded-2xl items-center justify-center p-2 relative overflow-hidden border border-slate-800/80 shadow-inner">
            <CarVector
              car={car}
              svg={(car as any).bodySvg || car.svg || 'sedan'}
              color={(car as any).colorHex || car.color || '#3b82f6'}
              width="100%"
              height="100%"
              showControls={true}
            />

            {/* Левые бейджи */}
            <View className="absolute top-3 left-3 flex-col gap-1.5 z-10">
              {car.isListed && (
                <View className="bg-emerald-500 px-2.5 py-1 rounded-full shadow">
                  <Text className="text-[10px] font-black uppercase text-slate-950">
                    🏷️ В продаже
                  </Text>
                </View>
              )}
              {car.isOriginalServiced && (
                <View className="bg-amber-400 px-2.5 py-1 rounded-full shadow">
                  <Text className="text-[10px] font-black uppercase text-slate-950">
                    ⭐ Обслужен оригиналом
                  </Text>
                </View>
              )}
              {car.isCodedExtra && (
                <View className="bg-indigo-600 px-2.5 py-1 rounded-full shadow">
                  <Text className="text-[10px] font-black uppercase text-white">
                    ⚡ Launch PROS
                  </Text>
                </View>
              )}
            </View>

            {/* Правые бейджи */}
            <View className="absolute top-3 right-3 flex-col gap-1.5 items-end z-10">
              {car.reservedDeposit ? (
                <View className="bg-sky-500 px-2.5 py-1 rounded-full shadow">
                  <Text className="text-[10px] font-black uppercase text-white">
                    🔒 Бронь: {car.reservedBuyer} ({car.reservedDeposit.toLocaleString()} ₽)
                  </Text>
                </View>
              ) : null}

              {totalModsVal > 25000 && (
                <View className="bg-amber-500 px-2.5 py-1 rounded-full shadow">
                  <Text className="text-[10px] font-black uppercase text-slate-950">
                    💎 Дорогие ништяки
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Найденный артефакт / пасхалка */}
          {car.easterEgg && (
            <View className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-3 flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-xl mr-2.5">🎁</Text>
                <View className="flex-1">
                  <Text className="text-amber-300 font-bold text-xs">{car.easterEgg.title}</Text>
                  <Text className="text-slate-400 text-[10px] mt-0.5">{car.easterEgg.desc}</Text>
                </View>
              </View>
              {car.easterEgg.bonusPrice ? (
                <View className="px-2 py-1 bg-emerald-950 border border-emerald-500/40 rounded-lg">
                  <Text className="text-emerald-300 font-mono font-bold text-[10px]">
                    +{car.easterEgg.bonusPrice.toLocaleString()} ₽
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* [БЛОК Б — Финансовый аудит и ценообразование продажи (3 плашки в ряд)] */}
          <View className="flex-row gap-3">
            <View className="flex-1 bg-slate-950 p-3.5 rounded-2xl border border-slate-800 items-center">
              <Text className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Полная себестоимость
              </Text>
              <Text className="text-base lg:text-lg font-black text-slate-200 font-mono mt-0.5">
                {baseCost.toLocaleString()} ₽
              </Text>
              <Text className="text-[10px] text-slate-500 mt-0.5" numberOfLines={1}>
                Покупка: {(car.buyPrice || car.currentValue || 0).toLocaleString()} ₽
              </Text>
            </View>

            <View className="flex-1 bg-slate-950 p-3.5 rounded-2xl border border-slate-800 items-center">
              <Text className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Рыночная оценка
              </Text>
              <Text className="text-base lg:text-lg font-black text-amber-400 font-mono mt-0.5">
                {(car.marketValue || car.govPrice || car.currentValue || 0).toLocaleString()} ₽
              </Text>
              <Text className="text-[10px] text-slate-500 mt-0.5" numberOfLines={1}>
                Рыночный коридор
              </Text>
            </View>

            <View className="flex-1 bg-slate-950 p-3.5 rounded-2xl border border-emerald-500/40 items-center">
              <Text className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
                Ожидаемый навар
              </Text>
              <Text
                className={`text-base lg:text-lg font-black font-mono mt-0.5 ${
                  estProfit > 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                +{estProfit.toLocaleString()} ₽
              </Text>
              <Text className="text-[10px] text-emerald-500/80 mt-0.5 font-bold" numberOfLines={1}>
                +{profitMarginPct}% ROI
              </Text>
            </View>
          </View>

          {/* Панель быстрой наценки и ввод цены продажи */}
          <View className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5">
            <View className="flex-row justify-between items-center flex-wrap gap-2">
              <View className="flex-row items-center gap-2">
                <Text className="text-xs font-bold text-white">Цена продажи:</Text>
                <View
                  className={`px-2 py-0.5 rounded-md border ${
                    analysis.status === 'great'
                      ? 'bg-emerald-950/80 border-emerald-500/50'
                      : analysis.status === 'overpriced'
                      ? 'bg-rose-950/80 border-rose-500/50'
                      : 'bg-amber-950/80 border-amber-500/50'
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      analysis.status === 'great'
                        ? 'text-emerald-300'
                        : analysis.status === 'overpriced'
                        ? 'text-rose-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {analysis.label}
                  </Text>
                </View>
              </View>

              <View className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full mt-2">
                <TouchableOpacity
                  onPress={() => onQuickMarkup(car, 'cost')}
                  className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-800 rounded-lg justify-center items-center"
                >
                  <Text className="text-slate-300 text-xs font-semibold leading-none text-center">Себест.</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onQuickMarkup(car, 'plus20')}
                  className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-800 rounded-lg justify-center items-center"
                >
                  <Text className="text-amber-300 text-xs font-semibold leading-none text-center">+20% покупки</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onQuickMarkup(car, 'market')}
                  className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-800 rounded-lg justify-center items-center"
                >
                  <Text className="text-sky-300 text-xs font-semibold leading-none text-center">Рынок</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onQuickMarkup(car, 'max')}
                  className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-800 rounded-lg justify-center items-center"
                >
                  <Text className="text-emerald-400 text-xs font-semibold leading-none text-center">Макс. цена</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <TextInput
                value={priceInput}
                onChangeText={setPriceInput}
                keyboardType="numeric"
                placeholder="Введите цену продажи ₽"
                placeholderTextColor="#64748b"
                className="flex-1 bg-slate-900 border border-slate-700/80 px-3.5 py-2.5 rounded-xl font-mono font-bold text-white text-sm"
              />
              <TouchableOpacity
                onPress={handlePriceSubmit}
                activeOpacity={0.8}
                className="flex-shrink-0 whitespace-nowrap px-4 py-2.5 rounded-xl bg-amber-500 items-center justify-center shadow-lg active:scale-95"
              >
                <Text className="text-slate-950 font-bold text-sm">✓ Сохранить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* АДАПТИВНАЯ СЕТКА: БЛОК В и БЛОК Г */}
        <View className="flex-col md:flex-row gap-4">
          {/* [БЛОК В — Зона демонтажа ништяков и тюнинга] */}
          <View className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3.5">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center gap-2">
                <View className="w-7 h-7 rounded-lg bg-amber-500/20 items-center justify-center">
                  <Text className="text-amber-400 text-xs font-black">⚙️</Text>
                </View>
                <Text className="text-sm font-black text-white">Верстак: снятие ништяков</Text>
              </View>
              <Text className="text-[10px] text-slate-400">Демонтаж в гараже</Text>
            </View>

            <View className="space-y-2">
              {/* Колеса */}
              <View className="flex-row justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-800">
                <View className="flex-1 pr-2">
                  <Text className="text-xs font-medium text-gray-200">Колёса / Диски:</Text>
                  <Text
                    className={`text-xs font-medium ${
                      car.mods?.hasWheels ? 'text-emerald-400' : 'text-gray-200'
                    }`}
                    numberOfLines={1}
                  >
                    {wheelsName}
                  </Text>
                </View>
                {car.mods?.hasWheels ? (
                  <TouchableOpacity
                    onPress={() => onPartOut(car, 'wheels', wheelsVal)}
                    className="min-h-[34px] px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-lg active:scale-95 items-center justify-center"
                  >
                    <Text className="text-amber-300 font-bold text-xs">
                      Снять (+{wheelsVal.toLocaleString()} ₽)
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text className="text-[11px] text-gray-400">Штампы (завод)</Text>
                )}
              </View>

              {/* Музыка */}
              <View className="flex-row justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-800">
                <View className="flex-1 pr-2">
                  <Text className="text-xs font-medium text-gray-200">Аудиосистема:</Text>
                  <Text
                    className={`text-xs font-medium ${
                      car.mods?.hasSub ? 'text-emerald-400' : 'text-gray-200'
                    }`}
                    numberOfLines={1}
                  >
                    {audioName}
                  </Text>
                </View>
                {car.mods?.hasSub ? (
                  <TouchableOpacity
                    onPress={() => onPartOut(car, 'sub', audioVal)}
                    className="min-h-[34px] px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-lg active:scale-95 items-center justify-center"
                  >
                    <Text className="text-amber-300 font-bold text-xs">
                      Снять (+{audioVal.toLocaleString()} ₽)
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text className="text-[11px] text-gray-400">Штатные динамики</Text>
                )}
              </View>

              {/* Номер */}
              <View className="flex-row justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-800">
                <View className="flex-1 pr-2">
                  <Text className="text-xs font-medium text-gray-200">Госномер ТС:</Text>
                  <Text
                    className={`text-xs font-mono font-medium ${
                      car.mods?.hasCoolPlate ? 'text-amber-400' : 'text-gray-200'
                    }`}
                    numberOfLines={1}
                  >
                    {plateName}
                  </Text>
                </View>
                {car.mods?.hasCoolPlate ? (
                  <TouchableOpacity
                    onPress={() => onPartOut(car, 'plate', plateVal || 35000)}
                    className="min-h-[34px] px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-lg active:scale-95 items-center justify-center"
                  >
                    <Text className="text-amber-300 font-bold text-xs">
                      Продать (+{(plateVal || 35000).toLocaleString()} ₽)
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text className="text-[11px] text-gray-400">Обычный номер</Text>
                )}
              </View>
            </View>

            <View className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex-row justify-between items-center">
              <Text className="text-[11px] font-bold text-amber-300">
                Ориентир выручки со снятия:
              </Text>
              <Text className="text-sm font-black font-mono text-amber-400">
                +{totalModsVal.toLocaleString()} ₽
              </Text>
            </View>
          </View>

          {/* [БЛОК Г — Зона СТО и сервисного обслуживания] */}
          <View className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3.5">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center gap-2">
                <View className="w-7 h-7 rounded-lg bg-indigo-500/20 items-center justify-center">
                  <Text className="text-indigo-400 text-xs font-black">🔧</Text>
                </View>
                <Text className="text-sm font-black text-white">Сервисный пост (СТО)</Text>
              </View>
              <Text className="text-[10px] text-slate-400">Ремонт и кодирование</Text>
            </View>

            {/* Check Engine */}
            {car.hasEcu === false || car.isClassicCarb ? (
              car.mechanicalDefect ? (
                <View className="bg-amber-950/40 border border-amber-500/40 p-3 rounded-2xl space-y-2.5">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-amber-300 font-bold text-xs">
                      ⚙️ Дефект: {car.mechanicalDefect.name}
                    </Text>
                    <Text className="text-[10px] text-amber-400/80">
                      {car.mechanicalDefect.desc}
                    </Text>
                  </View>
                  <View className="flex-row flex-wrap gap-2">
                    <TouchableOpacity
                      onPress={() => onRepairCheckEngine(car, 'duplicate')}
                      className="flex-1 min-w-[120px] p-2 bg-slate-900 border border-slate-700 rounded-xl items-center"
                    >
                      <Text className="text-amber-300 font-bold text-[11px]">Настройка (~{Math.round(car.mechanicalDefect.cost * 0.7)} ₽)</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onRepairCheckEngine(car, 'original')}
                      className="flex-1 min-w-[120px] p-2 bg-emerald-950 border border-emerald-500/50 rounded-xl items-center"
                    >
                      <Text className="text-emerald-300 font-bold text-[11px]">Ремкомплект ({car.mechanicalDefect.cost} ₽)</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex-row items-center gap-2">
                  <Text className="text-emerald-400 text-sm">⚙️</Text>
                  <Text className="text-xs text-emerald-300 font-bold">
                    Карбюраторная классика (без ЭБУ). Питание и зажигание отрегулированы.
                  </Text>
                </View>
              )
            ) : hasErrors ? (
              <View className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-2xl space-y-2.5">
                <View className="flex-row items-center justify-between">
                  <Text className="text-rose-300 font-bold text-xs">
                    ⚠️ Горит Check Engine: [{car.obdErrors![0].code}]
                  </Text>
                  <Text className="text-[10px] text-rose-400/80">
                    {car.obdErrors![0].name}
                  </Text>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  <TouchableOpacity
                    onPress={() => onRepairCheckEngine(car, 'duplicate')}
                    className="flex-1 min-w-[120px] p-2 bg-slate-900 border border-slate-700 rounded-xl items-center"
                  >
                    <Text className="text-white font-bold text-[11px]">Дубликат</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onRepairCheckEngine(car, 'original')}
                    className="flex-1 min-w-[120px] p-2 bg-emerald-950 border border-emerald-500/50 rounded-xl items-center"
                  >
                    <Text className="text-emerald-300 font-bold text-[11px]">Оригинал (+реп)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onRepairCheckEngine(car, 'tape')}
                    className="flex-1 min-w-[120px] p-2 bg-slate-900 border border-slate-700 rounded-xl items-center"
                  >
                    <Text className="text-amber-300 font-bold text-[11px]">Изолента (300 ₽)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onRepairCheckEngine(car, 'elm')}
                    className="flex-1 min-w-[120px] p-2 bg-slate-900 border border-slate-700 rounded-xl items-center"
                  >
                    <Text className="text-sky-300 font-bold text-[11px]">Сброс ELM (500 ₽)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex-row items-center gap-2">
                <Text className="text-emerald-400 text-sm">✅</Text>
                <Text className="text-xs text-emerald-300 font-bold">
                  Ошибок ЭБУ нет. Двигатель и блоки в порядке.
                </Text>
              </View>
            )}

            {/* Launch PROS */}
            <View className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-bold text-white">
                  Кодирование блоков Launch PROS
                </Text>
                <Text className="text-[10px] text-slate-400">
                  {car.isCodedExtra ? '+8..15% к цене' : (car.hasEcu === false ? 'Нет CAN-шины' : 'Скрытые опции')}
                </Text>
              </View>

              {car.hasEcu === false || car.isClassicCarb ? (
                <View className="py-2.5 px-3 rounded-xl bg-slate-900/60 border border-slate-800 items-center justify-center">
                  <Text className="text-xs font-bold text-slate-500">
                    🔒 Недоступно: на классике нет шины CAN
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => onProCoding(car)}
                  disabled={car.isCodedExtra || (playerEquipment?.obdTier || 0) < 3}
                  activeOpacity={0.8}
                  className={`py-2.5 px-3 rounded-xl items-center justify-center ${
                    car.isCodedExtra
                      ? 'bg-emerald-950/60 border border-emerald-500/40'
                      : (playerEquipment?.obdTier || 0) >= 3
                      ? 'bg-indigo-600 shadow-lg shadow-indigo-600/20 active:scale-95'
                      : 'bg-slate-900 border border-slate-800 opacity-60'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      car.isCodedExtra
                        ? 'text-emerald-400'
                        : (playerEquipment?.obdTier || 0) >= 3
                        ? 'text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {car.isCodedExtra
                      ? '✓ Закодировано (Сертификат прикреплен)'
                      : (playerEquipment?.obdTier || 0) >= 3
                      ? '⚡ Кодировать ЭБУ (+8..15% к цене)'
                      : '🔒 Требуется Launch PROS (Тир 3)'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Замер ЛКП и ПТС */}
            <View className="flex-row gap-2">
              <View className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex-row justify-between items-center">
                <Text className="text-slate-400 text-[10px]">Замер ЛКП:</Text>
                <Text
                  className={`font-bold text-xs ${
                    probedCount > 0 ? 'text-sky-400' : 'text-slate-500'
                  }`}
                >
                  {probedCount > 0 ? `${probedCount} / 13 зон` : '0 / 13 зон'}
                </Text>
              </View>
              <View className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex-row justify-between items-center">
                <Text className="text-slate-400 text-[10px]">ПТС:</Text>
                <Text
                  className={`font-bold text-xs ${
                    isDublikat ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {isDublikat ? 'Дубликат' : 'Оригинал'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* [БЛОК Д — Панель действий с автомобилем] */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex-row gap-3">
          {onInspect && (
            <TouchableOpacity
              onPress={() => onInspect(car)}
              activeOpacity={0.8}
              className="flex-1 py-3.5 bg-slate-800 rounded-2xl items-center justify-center border border-slate-700 active:scale-95 shadow"
            >
              <Text className="text-xs font-bold text-white">
                🔍 Осмотр у капота / СТО
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => onScrapCar(car)}
            activeOpacity={0.8}
            className="py-3.5 px-5 bg-slate-950 border border-slate-700/80 rounded-2xl items-center justify-center active:scale-95"
          >
            <Text className="text-xs font-bold text-amber-400">
              ♻️ Сдать в утиль / разборку (~{scrapValue.toLocaleString()} ₽)
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
});
