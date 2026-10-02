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
import { generateContainerAuctionCar } from '../utils/engine';

export interface ContainerAuctionModalProps {
  visible: boolean;
  onClose: () => void;
  onCarReceived: (car: Car) => void;
}

export interface ContainerState {
  id: string;
  isOpened: boolean;
  car: Car | null;
  isRevealing: boolean;
  countdown: number;
}

export const ContainerAuctionModal: React.FC<ContainerAuctionModalProps> = (props) => {
  const { visible, onClose, onCarReceived } = props;

  const {
    cash,
    currentCity,
    level,
    day,
    containerAuctionsThisEvent,
    lastContainerEventDay,
    setContainerAuctionsThisEvent,
    setLastContainerEventDay,
    spendCash,
    addCash,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      currentCity: state.currentCity,
      level: state.level,
      day: state.day,
      containerAuctionsThisEvent: state.containerAuctionsThisEvent,
      lastContainerEventDay: state.lastContainerEventDay,
      setContainerAuctionsThisEvent: state.setContainerAuctionsThisEvent,
      setLastContainerEventDay: state.setLastContainerEventDay,
      spendCash: state.spendCash,
      addCash: state.addCash,
    }))
  );

  const { garage, addCarToGarage } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      addCarToGarage: state.addCarToGarage,
    }))
  );

  const [containers, setContainers] = useState<ContainerState[]>([]);
  const [openedCount, setOpenedCount] = useState(0);
  const [entryFee, setEntryFee] = useState(0);
  const [isSelecting, setIsSelecting] = useState(false);

  // Инициализация контейнеров при открытии модального окна
  useEffect(() => {
    if (visible) {
      const fee = Math.round(50000 + level * 10000);
      setEntryFee(fee);
      
      // Проверяем, началось ли новое событие (7-21 дней с последнего)
      const daysSinceLastEvent = day - lastContainerEventDay;
      if (daysSinceLastEvent >= 7 || lastContainerEventDay === 0) {
        setContainerAuctionsThisEvent(0);
        setLastContainerEventDay(day);
      }
      
      setOpenedCount(containerAuctionsThisEvent);
      
      // Генерируем 6 контейнеров
      const newContainers: ContainerState[] = Array.from({ length: 6 }, (_, i) => ({
        id: `container_${i}`,
        isOpened: false,
        car: null,
        isRevealing: false,
        countdown: 10,
      }));
      
      setContainers(newContainers);
      setIsSelecting(false);
    }
  }, [visible, level, day, lastContainerEventDay, containerAuctionsThisEvent, setContainerAuctionsThisEvent, setLastContainerEventDay]);

  // Обработка выбора контейнера
  const handleContainerSelect = useCallback(async (containerId: string) => {
    if (isSelecting || openedCount >= 2) return;
    
    // Проверка баланса
    if (openedCount === 0 && cash < entryFee) {
      soundService.playBuzzer();
      Alert.alert('Недостаточно средств', `Для участия нужен взнос ${entryFee.toLocaleString()} ₽`);
      return;
    }

    // Оплата взноса при первом открытии
    if (openedCount === 0) {
      const success = spendCash(entryFee);
      if (!success) return;
      soundService.playCash();
    }

    setIsSelecting(true);
    
    // Блокируем остальные контейнеры
    setContainers(prev => prev.map(c => ({
      ...c,
      isRevealing: c.id === containerId
    })));

    // Запуск обратного отсчета
    let countdown = 10;
    const countdownInterval = setInterval(() => {
      countdown--;
      setContainers(prev => prev.map(c => 
        c.id === containerId ? { ...c, countdown } : c
      ));
      
      if (countdown <= 0) {
        clearInterval(countdownInterval);
        
        // Генерация автомобиля
        const generatedCar = generateContainerAuctionCar(currentCity);
        
        setContainers(prev => prev.map(c => 
          c.id === containerId 
            ? { 
                ...c, 
                isOpened: true, 
                isRevealing: false, 
                car: generatedCar,
                countdown: 0
              } 
            : c
        ));
        
        soundService.playSuccess();
        setOpenedCount(prev => prev + 1);
        setContainerAuctionsThisEvent(openedCount + 1);
        setIsSelecting(false);
        
        // Добавляем автомобиль в гараж
        addCarToGarage(generatedCar);
        onCarReceived(generatedCar);
      }
    }, 1000);
  }, [isSelecting, openedCount, cash, entryFee, currentCity, spendCash, addCarToGarage, onCarReceived]);

  // Закрытие модального окна
  const handleClose = () => {
    if (isSelecting) {
      Alert.alert('Подождите', 'Идет вскрытие контейнера...');
      return;
    }
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={handleClose}>
      <View className="flex-1 bg-slate-950/90 items-center justify-center p-4">
        <View className="w-full max-w-2xl bg-slate-900 border border-amber-500/50 rounded-3xl p-6 shadow-2xl space-y-4">
          {/* Шапка */}
          <View className="flex-row justify-between items-center pb-4 border-b border-slate-800">
            <View>
              <Text className="text-xl font-black text-white">📦 Контейнерный аукцион</Text>
              <Text className="text-xs text-slate-400 mt-1">
                Логистический терминал • {currentCity}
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
              <Text className="text-sm text-slate-300">Взнос за участие:</Text>
              <Text className="text-amber-400 font-mono font-bold text-lg">
                {entryFee.toLocaleString()} ₽
              </Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-slate-300">Доступно открытий:</Text>
              <Text className="text-emerald-400 font-bold text-lg">
                {openedCount} / 2
              </Text>
            </View>
            <Text className="text-[11px] text-slate-500 italic">
              Можно выбрать до 2 контейнеров. После выбора начнется 10-секундный отсчет вскрытия.
            </Text>
          </View>

          {/* Сетка контейнеров */}
          <View className="grid grid-cols-2 gap-3">
            {containers.map((container) => (
              <TouchableOpacity
                key={container.id}
                onPress={() => handleContainerSelect(container.id)}
                disabled={container.isOpened || isSelecting || openedCount >= 2}
                activeOpacity={0.8}
                className={`
                  aspect-square rounded-2xl border-2 items-center justify-center relative overflow-hidden
                  ${container.isOpened 
                    ? 'bg-emerald-950/50 border-emerald-500' 
                    : container.isRevealing 
                    ? 'bg-amber-950/50 border-amber-500' 
                    : isSelecting || openedCount >= 2
                    ? 'bg-slate-900 border-slate-800 opacity-50'
                    : 'bg-slate-800 border-slate-700 active:border-amber-500/50'
                  }
                `}
              >
                {container.isOpened && container.car ? (
                  <View className="items-center space-y-2 p-3">
                    <Text className="text-3xl">🚗</Text>
                    <Text className="text-xs font-bold text-emerald-300 text-center">
                      {container.car.fullName}
                    </Text>
                    <Text className="text-[10px] text-slate-400 text-center">
                      {container.car.year} • {container.car.tier}
                    </Text>
                    <View className="bg-emerald-900/50 px-2 py-1 rounded-lg">
                      <Text className="text-emerald-300 font-mono font-bold text-xs">
                        {container.car.askingPrice?.toLocaleString()} ₽
                      </Text>
                    </View>
                  </View>
                ) : container.isRevealing ? (
                  <View className="items-center space-y-3">
                    <Text className="text-4xl animate-pulse">🔧</Text>
                    <View className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <View 
                        className="h-full bg-amber-500 transition-all duration-1000"
                        style={{ width: `${(10 - container.countdown) * 10}%` }}
                      />
                    </View>
                    <Text className="text-amber-400 font-black text-2xl">
                      {container.countdown}
                    </Text>
                    <Text className="text-[10px] text-slate-400">
                      Вскрытие пломбы...
                    </Text>
                  </View>
                ) : (
                  <View className="items-center space-y-2">
                    <Text className="text-4xl">📦</Text>
                    <Text className="text-xs text-slate-400">
                      Контейнер #{parseInt(container.id.split('_')[1]) + 1}
                    </Text>
                    <Text className="text-[10px] text-slate-500">
                      Нажмите для выбора
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Кнопка закрытия */}
          {openedCount >= 2 && (
            <TouchableOpacity
              onPress={handleClose}
              className="w-full py-3 bg-emerald-600 rounded-2xl items-center justify-center active:scale-95"
            >
              <Text className="text-white font-bold text-sm">
                Завершить аукцион
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};