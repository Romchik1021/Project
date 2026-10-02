import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { Car } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { soundService } from '../services/sound';
import { generateCarLot } from '../utils/engine';

export interface AbandonedGarageModalProps {
  visible: boolean;
  onClose: () => void;
  onCarReceived: (car: Car) => void;
}

export const AbandonedGarageModal: React.FC<AbandonedGarageModalProps> = (props) => {
  const { visible, onClose, onCarReceived } = props;

  const {
    cash,
    currentCity,
    level,
    day,
    spendCash,
    addCash,
    garageAuctionsToday,
    setGarageAuctionsToday,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      currentCity: state.currentCity,
      level: state.level,
      day: state.day,
      spendCash: state.spendCash,
      addCash: state.addCash,
      garageAuctionsToday: state.garageAuctionsToday,
      setGarageAuctionsToday: state.setGarageAuctionsToday,
    }))
  );

  const { garage, addCarToGarage } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      addCarToGarage: state.addCarToGarage,
    }))
  );

  const [garagePrice, setGaragePrice] = useState(0);
  const [openedToday, setOpenedToday] = useState(0);
  const [selectedGarage, setSelectedGarage] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Отслеживание количества открытых гаражей за день
  useEffect(() => {
    if (visible) {
      const basePrice = Math.round(30000 + level * 5000);
      setGaragePrice(basePrice);
      setOpenedToday(garageAuctionsToday); // Используем значение из store
      setSelectedGarage(null);
      setIsProcessing(false);
    }
  }, [visible, level, garageAuctionsToday]);

  // Генерация цены для второго гаража (наценка 1.6x)
  const getGaragePrice = (index: number) => {
    if (index === 0) return garagePrice;
    return Math.round(garagePrice * 1.6);
  };

  // Обработка выбора гаража
  const handleGarageSelect = useCallback(async (garageIndex: number) => {
    if (isProcessing || openedToday >= 2) return;
    
    const price = getGaragePrice(garageIndex);
    
    if (cash < price) {
      soundService.playBuzzer();
      Alert.alert('Недостаточно средств', `Для вскрытия нужно ${price.toLocaleString()} ₽`);
      return;
    }

    setIsProcessing(true);
    setSelectedGarage(garageIndex);

    const success = spendCash(price);
    if (!success) {
      setIsProcessing(false);
      return;
    }

    soundService.playCash();

    // Симуляция процесса вскрытия
    setTimeout(() => {
      // Генерация случайного автомобиля из всех классов
      const generatedCar = generateCarLot(1, currentCity);
      
      // Устанавливаем специальный тег
      const carWithSpecialTag = {
        ...generatedCar,
        fullName: `${generatedCar.fullName} (Заброшенный гараж)`,
        description: 'Найден в заброшенном гараже. Возможно, долгое время стоял без движения. Требуется полная диагностика.',
        specialTag: 'Заброшенный гараж',
        mileage: generatedCar.mileage + Math.floor(Math.random() * 50000),
        condition: Math.max(60, generatedCar.condition - 20),
      };

      addCarToGarage(carWithSpecialTag);
      onCarReceived(carWithSpecialTag);
      
      setOpenedToday(prev => prev + 1);
      setGarageAuctionsToday(openedToday + 1);
      setIsProcessing(false);
      setSelectedGarage(null);
      
      soundService.playSuccess();
      
      Alert.alert(
        '🚗 Автомобиль найден!',
        `В гараже обнаружен: ${carWithSpecialTag.fullName}\n\nОценка: ${carWithSpecialTag.askingPrice?.toLocaleString()} ₽`,
        [{ text: 'OK', onPress: () => {} }]
      );
    }, 1500);
  }, [isProcessing, openedToday, cash, currentCity, spendCash, addCarToGarage, onCarReceived, garagePrice]);

  // Закрытие модального окна
  const handleClose = () => {
    if (isProcessing) {
      Alert.alert('Подождите', 'Идет процесс вскрытия...');
      return;
    }
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={handleClose}>
      <View className="flex-1 bg-slate-950/90 items-center justify-center p-4">
        <View className="w-full max-w-2xl bg-slate-900 border border-rose-500/50 rounded-3xl p-6 shadow-2xl space-y-4">
          {/* Шапка */}
          <View className="flex-row justify-between items-center pb-4 border-b border-slate-800">
            <View>
              <Text className="text-xl font-black text-white">🏚️ Заброшенные гаражи</Text>
              <Text className="text-xs text-slate-400 mt-1">
                Район заброшенной промзоны • {currentCity}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center"
            >
              <Text className="text-white text-lg font-bold">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Информация */}
          <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-slate-300">Вскрыто сегодня:</Text>
              <Text className="text-rose-400 font-bold text-lg">
                {openedToday} / 2
              </Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-slate-300">Стоимость вскрытия:</Text>
              <Text className="text-amber-400 font-mono font-bold text-lg">
                {garagePrice.toLocaleString()} ₽
              </Text>
            </View>
            <Text className="text-[11px] text-slate-500 italic">
              Первый гараж: базовая цена. Второй гараж: наценка ×1.6. Лимит: 2 гаража в день.
            </Text>
          </View>

          {/* Сетка гаражей */}
          <View className="grid grid-cols-2 gap-4">
            {[0, 1].map((index) => {
              const price = getGaragePrice(index);
              const isSelected = selectedGarage === index;
              const isDisabled = openedToday >= 2 || isProcessing;
              const isSecondGarage = index === 1;

              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleGarageSelect(index)}
                  disabled={isDisabled}
                  activeOpacity={0.8}
                  className={`
                    aspect-[4/3] rounded-2xl border-2 items-center justify-center relative overflow-hidden
                    ${isSelected 
                      ? 'bg-rose-950/50 border-rose-500' 
                      : isDisabled 
                      ? 'bg-slate-900 border-slate-800 opacity-50' 
                      : 'bg-slate-800 border-slate-700 active:border-rose-500/50'
                    }
                  `}
                >
                  {isProcessing && isSelected ? (
                    <View className="items-center space-y-3">
                      <Text className="text-4xl animate-pulse">🔓</Text>
                      <Text className="text-rose-400 font-bold text-sm">
                        Вскрытие...
                      </Text>
                    </View>
                  ) : (
                    <View className="items-center space-y-2 p-3">
                      <Text className="text-4xl">🏚️</Text>
                      <Text className="text-xs font-bold text-slate-300">
                        Гараж #{index + 1}
                      </Text>
                      {isSecondGarage && (
                        <View className="bg-amber-900/30 px-2 py-1 rounded-lg">
                          <Text className="text-amber-400 text-[10px] font-bold">
                            ×1.6 наценка
                          </Text>
                        </View>
                      )}
                      <View className="bg-slate-950 px-3 py-1.5 rounded-lg">
                        <Text className="text-amber-400 font-mono font-bold text-xs">
                          {price.toLocaleString()} ₽
                        </Text>
                      </View>
                      {isDisabled && openedToday >= 2 && (
                        <Text className="text-[10px] text-rose-400">
                          Лимит исчерпан
                        </Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Предупреждение */}
          <View className="bg-amber-950/30 border border-amber-500/30 p-3 rounded-xl">
            <Text className="text-amber-300 text-[11px] text-center">
              ⚠️ В заброшенных гаражах могут попадаться автомобили любого класса — от ретро-находок до спорткаров. Состояние неизвестно.
            </Text>
          </View>

          {/* Кнопка закрытия */}
          <TouchableOpacity
            onPress={handleClose}
            className="w-full py-3 bg-slate-800 rounded-2xl items-center justify-center active:scale-95"
          >
            <Text className="text-slate-300 font-bold text-sm">
              Закрыть
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};