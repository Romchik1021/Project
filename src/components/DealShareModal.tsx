import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal, Share } from 'react-native';
import { Car } from '../types/game';
import { CarVector } from './CarVector';
import { soundService } from '../services/sound';

export interface DealShareModalProps {
  visible: boolean;
  car: Car | null;
  buyPrice: number;
  sellPrice: number;
  profit: number;
  onClose: () => void;
}

export const getDealStatus = (profit: number, marginPct: number, car?: Car | null) => {
  if (profit >= 100000 || marginPct >= 35) {
    return { title: 'Волк с авторынка', emoji: '🐺', color: 'text-amber-400', badge: 'bg-amber-500/20 border-amber-400/40' };
  }
  if (profit >= 30000 || marginPct >= 20) {
    return { title: 'Мастер перепродажи', emoji: '⚡', color: 'text-emerald-400', badge: 'bg-emerald-500/20 border-emerald-400/40' };
  }
  if (car?.tapeApplied || profit >= 10000) {
    return { title: 'Мастер синей изоленты', emoji: '🛠️', color: 'text-sky-400', badge: 'bg-sky-500/20 border-sky-400/40' };
  }
  if (profit > 0) {
    return { title: 'Честный перекуп', emoji: '🤝', color: 'text-slate-300', badge: 'bg-slate-800 border-slate-700' };
  }
  return { title: 'Гуманитарная помощь', emoji: '🕊️', color: 'text-rose-400', badge: 'bg-rose-500/20 border-rose-400/40' };
};

export const DealShareModal: React.FC<DealShareModalProps> = memo(({
  visible,
  car,
  buyPrice,
  sellPrice,
  profit,
  onClose
}) => {
  if (!car) return null;

  const marginPct = buyPrice > 0 ? Math.round(((sellPrice - buyPrice) / buyPrice) * 100) : 0;
  const status = getDealStatus(profit, marginPct, car);

  const handleShare = useCallback(async () => {
    soundService.playSuccess?.();
    const plate = car.plateNumber || 'А777АА 154';
    const text = `📸 УЛОВ ПЕРЕКУПА: ${car.fullName} [${plate}]
💰 Закупка: ${buyPrice.toLocaleString('ru-RU')} ₽
💵 Продажа: ${sellPrice.toLocaleString('ru-RU')} ₽
📈 ЧИСТЫЙ НАВАР: +${profit.toLocaleString('ru-RU')} ₽ (${marginPct >= 0 ? '+' : ''}${marginPct}%)
🏆 Статус: ${status.emoji} ${status.title}

🎮 «Барыга: Автоимперия» — симулятор автобизнеса в РФ!`;

    try {
      await Share.share({
        message: text,
        title: 'Улов перекупа — Барыга: Автоимперия'
      });
    } catch {
      // Игнорируем отмену пользователем
    }
  }, [car, buyPrice, sellPrice, profit, marginPct, status]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/85 items-center justify-center p-4">
        {/* Карточка 9:16 в стиле Stories */}
        <View className="w-full max-w-sm bg-gradient-to-b bg-slate-900 border-2 border-emerald-500/40 rounded-3xl p-5 shadow-2xl items-center relative overflow-hidden">
          {/* Декоративный неоновый бэкграунд-эффект */}
          <View className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <View className="absolute -bottom-24 -right-24 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Хэдер карточки */}
          <View className="items-center mb-3">
            <View className="px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full flex-row items-center mb-1">
              <Text className="text-xs mr-1">📸</Text>
              <Text className="text-emerald-300 font-black text-[11px] uppercase tracking-wider">
                Улов перекупа
              </Text>
            </View>
            <Text className="text-white font-black text-base text-center leading-tight">
              {car.fullName}
            </Text>
            <View className="mt-1 px-2.5 py-0.5 bg-slate-950 border border-slate-700 rounded-md">
              <Text className="text-slate-300 font-mono font-bold text-[10px] tracking-widest">
                {car.plateNumber || 'А 777 АА | 154'}
              </Text>
            </View>
          </View>

          {/* Векторный рендер автомобиля */}
          <View className="w-full h-28 bg-slate-950/80 rounded-2xl border border-slate-800/80 items-center justify-center p-2 mb-3 shadow-inner">
            <CarVector
              svg={car.svg || 'sedan'}
              color={car.color || '#94a3b8'}
              width={200}
              height={90}
            />
          </View>

          {/* Ироничный статус сделки */}
          <View className={`px-3 py-1.5 rounded-xl border mb-3 flex-row items-center ${status.badge}`}>
            <Text className="text-sm mr-1.5">{status.emoji}</Text>
            <Text className={`font-bold text-xs ${status.color}`}>
              {status.title}
            </Text>
          </View>

          {/* Таблица цен сделки */}
          <View className="w-full bg-slate-950/80 rounded-2xl border border-slate-800 p-3.5 mb-3">
            <View className="flex-row justify-between items-center mb-1.5 pb-1.5 border-b border-slate-800/60">
              <Text className="text-slate-400 text-xs">Закупка у владельца:</Text>
              <Text className="text-slate-300 font-mono font-bold text-xs">
                {buyPrice.toLocaleString('ru-RU')} ₽
              </Text>
            </View>
            <View className="flex-row justify-between items-center mb-2 pb-1.5 border-b border-slate-800/60">
              <Text className="text-slate-400 text-xs">Цена продажи клиенту:</Text>
              <Text className="text-white font-mono font-black text-xs">
                {sellPrice.toLocaleString('ru-RU')} ₽
              </Text>
            </View>
            <View className="items-center pt-1">
              <Text className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">
                Чистый навар со сделки:
              </Text>
              <Text className="text-emerald-400 font-black font-mono text-2xl tracking-tight">
                +{profit.toLocaleString('ru-RU')} ₽
              </Text>
              <Text className="text-emerald-300 font-bold text-xs">
                Маржинальность: +{marginPct}%
              </Text>
            </View>
          </View>

          {/* Ненавязчивый водяной знак с логотипом игры */}
          <View className="items-center mb-4">
            <Text className="text-slate-500 font-bold text-[10px] tracking-wider uppercase">
              🎮 Барыга: Автоимперия • Симулятор перекупа
            </Text>
          </View>

          {/* Кнопки действий */}
          <View className="w-full space-y-2">
            <TouchableOpacity
              onPress={handleShare}
              className="w-full py-3 bg-gradient-to-r bg-emerald-600 rounded-xl items-center flex-row justify-center shadow-lg active:bg-emerald-500"
            >
              <Text className="text-base mr-2">📸</Text>
              <Text className="text-white font-black text-xs uppercase tracking-wide">
                Похвастаться наваром
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="w-full py-2.5 bg-slate-800 rounded-xl items-center active:bg-slate-700"
            >
              <Text className="text-slate-300 font-bold text-xs">
                В гараж
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});
