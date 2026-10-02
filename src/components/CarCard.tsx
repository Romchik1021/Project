import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car } from '../types/game';
import { CarVector } from './CarVector';
import { formatDefectName } from '../utils/engine';

export interface CarCardProps {
  car: Car;
  currentCity: string;
  isTargeted?: boolean;
  isSelected?: boolean;
  onSelect?: (car: Car) => void;
  onInspect: (car: Car) => void;
  onBargain?: (car: Car) => void;
  onDeposit?: (car: Car) => void;
  onTravel?: (car: Car) => void;
}

export const CarCard = memo(function CarCard({
  car,
  currentCity,
  isTargeted = false,
  isSelected = false,
  onSelect,
  onInspect,
  onBargain,
  onDeposit,
  onTravel
}: CarCardProps) {
  const isLocalCity = car.city === currentCity;
  const askingPrice = car.agreedPrice || car.askingPrice;
  const hasCoolMods = !!(car.mods?.hasWheels || car.mods?.hasSub || car.mods?.hasCoolPlate);
  const isDepositPaid = Boolean((car as any).isDepositPaid);
  const isInspected = Boolean(
    car.isInspected ||
    car.inspectedAtHood ||
    (car.probedParts && Object.keys(car.probedParts).length > 0) ||
    car.engineChecked ||
    car.obdChecked ||
    car.endoscopeChecked ||
    car.trunkInspected ||
    (car.knownDefects && car.knownDefects.length > 0)
  );

  return (
    <TouchableOpacity
      activeOpacity={onSelect ? 0.85 : 1}
      onPress={() => onSelect?.(car)}
      className={`bg-slate-900 border rounded-2xl p-3.5 mb-3 relative shadow-md ${
        isSelected
          ? 'border-amber-400 bg-slate-900/95 ring-2 ring-amber-400/40 shadow-amber-400/20'
          : isTargeted
          ? 'border-amber-400 bg-slate-900/95 shadow-amber-400/20'
          : 'border-slate-800'
      }`}
    >
      {/* Бейдж выбранного целевого лота */}
      {isTargeted && (
        <View className="absolute -top-2.5 right-3 bg-amber-500 px-2 py-0.5 rounded-full z-10 shadow">
          <Text className="text-slate-950 text-[9px] font-black uppercase">
            Выбранный лот
          </Text>
        </View>
      )}

      {/* Бейдж брони залогом */}
      {isDepositPaid && (
        <View className="absolute -top-2.5 left-3 bg-emerald-500 px-2 py-0.5 rounded-full z-10 shadow flex-row items-center">
          <Text className="text-slate-950 text-[9px] font-black uppercase">
            🛡️ Забронировано
          </Text>
        </View>
      )}

      {/* Заголовок карточки: Название, Год, Характеристики и Город */}
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1 mr-2">
          <View className="flex-row items-center flex-wrap">
            <Text className="text-sm font-black text-white mr-1.5" numberOfLines={1}>
              {car.fullName}
            </Text>
            <Text className="text-[10px] text-slate-400 font-mono">
              ({car.year})
            </Text>
          </View>

          <View className="flex-row items-center mt-1 flex-wrap">
            <Text className="text-[10px] text-slate-400">
              {car.mileage.toLocaleString('ru-RU')} км
            </Text>
            <Text className="text-[10px] text-slate-600 mx-1.5">•</Text>
            <Text className="text-[10px] text-slate-400">
              {car.drive}
            </Text>
            <Text className="text-[10px] text-slate-600 mx-1.5">•</Text>
            <Text className="text-[10px] text-amber-400 font-medium">
              ⚡ {car.speed} км/ч
            </Text>
          </View>
        </View>

        {/* Бейдж города */}
        <View
          className={`px-2 py-0.5 rounded-full border ${
            isLocalCity
              ? 'bg-emerald-950/70 border-emerald-500/50'
              : 'bg-slate-950 border-slate-800'
          }`}
        >
          <Text
            className={`text-[10px] font-bold ${
              isLocalCity ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            📍 {car.city}
          </Text>
        </View>
      </View>

      {/* Векторный рендер автомобиля */}
      <View className="h-28 w-full bg-slate-950 rounded-xl items-center justify-center p-2 border border-slate-800/80 relative overflow-hidden mb-2">
        <CarVector
          car={car}
          svg={car.svg}
          color={car.color}
          height={100}
        />
        {isInspected && hasCoolMods && (
          <View className="absolute top-2 right-2 bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 rounded-full">
            <Text className="text-amber-300 text-[8px] font-bold">
              ⭐ Ништяки
            </Text>
          </View>
        )}
      </View>

      {/* Блок ништяков и тюнинга */}
      {isInspected ? (
        <View className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/90 mb-2">
          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-slate-400 text-[10px]">Диски:</Text>
            <Text
              className={`text-[10px] font-bold ${
                car.mods?.hasWheels ? 'text-emerald-400' : 'text-slate-300'
              }`}
              numberOfLines={1}
            >
              {car.mods?.wheels?.name || 'Штампы'}
            </Text>
          </View>

          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-slate-400 text-[10px]">Музыка:</Text>
            <Text
              className={`text-[10px] font-bold ${
                car.mods?.hasSub ? 'text-emerald-400' : 'text-slate-300'
              }`}
              numberOfLines={1}
            >
              {car.mods?.audio?.name || 'Штатные динамики'}
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-slate-400 text-[10px]">Госномер:</Text>
            <Text
              className={`text-[10px] font-mono ${
                car.mods?.hasCoolPlate ? 'text-amber-400 font-bold' : 'text-slate-400'
              }`}
            >
              {car.mods?.plateNumber || 'Обычный'}
            </Text>
          </View>
        </View>
      ) : (
        <View className="bg-slate-950/60 p-2.5 rounded-xl border border-dashed border-slate-800 mb-2 flex-row items-center justify-between">
          <Text className="text-slate-500 text-[10px] font-medium">🔒 Допы и тюнинг:</Text>
          <Text className="text-slate-500 text-[10px] italic">Осмотрите авто</Text>
        </View>
      )}

      {/* Бейджи известных дефектов при наличии */}
      {car.knownDefects && car.knownDefects.length > 0 && (
        <View className="flex-row flex-wrap gap-1 mb-2">
          {car.knownDefects.map((defectKey, idx) => (
            <View
              key={idx}
              className="bg-rose-950/70 border border-rose-500/40 px-1.5 py-0.5 rounded-md"
            >
              <Text className="text-rose-300 text-[9px] font-medium">
                ⚠️ {formatDefectName(defectKey, car)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Нижняя панель: Цена и кнопки действий */}
      <View className="flex-row justify-between items-center pt-2 border-t border-slate-800/80">
        <View className="flex-1 mr-2">
          <Text className="text-base font-black text-amber-400 font-mono">
            {askingPrice.toLocaleString('ru-RU')} ₽
          </Text>
          <Text className="text-[9px] text-slate-500">
            Гос. оценка: {car.govPrice.toLocaleString('ru-RU')} ₽
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          {/* Кнопка осмотра */}
          <TouchableOpacity
            onPress={() => onInspect(car)}
            activeOpacity={0.7}
            className="px-3 py-2 bg-slate-800 rounded-xl border border-slate-700/60"
          >
            <Text className="text-white text-xs font-bold">🔍 Осмотр</Text>
          </TouchableOpacity>

          {/* Кнопки в зависимости от локации авто */}
          {isLocalCity ? (
            <TouchableOpacity
              onPress={() => onBargain?.(car)}
              activeOpacity={0.7}
              className="px-3.5 py-2 bg-amber-500 rounded-xl shadow"
            >
              <Text className="text-slate-950 text-xs font-black">💬 Торг</Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1.5">
              {!isDepositPaid ? (
                <TouchableOpacity
                  onPress={() => onDeposit?.(car)}
                  activeOpacity={0.7}
                  className="px-2.5 py-2 bg-emerald-600/20 border border-emerald-500/40 rounded-xl flex-row items-center"
                >
                  <Text className="text-emerald-400 text-xs font-bold">
                    🛡️ 5 000 ₽
                  </Text>
                </TouchableOpacity>
              ) : (
                <View className="px-2 py-1 bg-emerald-950/80 border border-emerald-500/50 rounded-lg">
                  <Text className="text-emerald-300 text-[10px] font-bold">
                    🛡️ Бронь
                  </Text>
                </View>
              )}

              <TouchableOpacity
                onPress={() => onTravel?.(car)}
                activeOpacity={0.7}
                className="px-3 py-2 bg-indigo-600 rounded-xl"
              >
                <Text className="text-white text-xs font-bold">
                  Билет ✈️
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});
