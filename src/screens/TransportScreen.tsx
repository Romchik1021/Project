import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { CITIES_DB } from '../constants/database';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useMarketStore, MarketState } from '../store/useMarketStore';
import { useFreelanceStore, FreelanceState } from '../store/useFreelanceStore';
import { soundService } from '../services/sound';
import {
  getDistance,
  getMaxTravelDistByLevel,
  generateTimeCapsuleCar,
  generateAviationLuxuryCar,
  generateFreelanceOrders,
} from '../utils/engine';
import { Car } from '../types/game';

export type TravelMode = 'plane' | 'train' | 'poputka';

export interface TravelState {
  inTransit: boolean;
  mode: TravelMode;
  originCity: string;
  targetCity: string;
  distance: number;
  travelCost: number;
  totalSeconds: number;
  remainingSeconds: number;
  targetedCarId: string | null;
  isDepositPaid: boolean;
  eventTriggered: boolean;
  pendingTimeMinutes: number;
  modeName: string;
}

export interface TravelEvent {
  title: string;
  text: string;
  icon: string;
  actionLabel?: string;
  onAction?: () => void;
  options?: Array<{ label: string; handler: () => void }>;
}

export interface TravelBuff {
  type: 'fresh_look' | 'hand_shaking';
  label: string;
  desc: string;
}

export interface TravelOutcome {
  status: 'safe' | 'intercepted' | 'discounted' | 'normal';
  title: string;
  text: string;
  buff?: TravelBuff;
}

export interface CityItem {
  id: string;
  name: string;
  minLvl: number;
  dist: number;
  isLocked: boolean;
  planeCost: number;
  trainCost: number;
  poputkaCost: number;
}

export interface TransportScreenProps {
  onArrivalComplete: (targetCity: string, buff?: TravelBuff) => void;
  onClose: () => void;
}

export const TransportScreen: React.FC<TransportScreenProps> = (props: TransportScreenProps) => {
  const { onArrivalComplete, onClose } = props;

  const {
    cash,
    currentCity,
    level,
    perks,
    hour,
    minute,
    day,
    spendCash,
    addCash,
    addTime,
    setCity,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      currentCity: state.currentCity,
      level: state.level,
      perks: state.perks,
      hour: state.hour,
      minute: state.minute,
      day: state.day,
      spendCash: state.spendCash,
      addCash: state.addCash,
      addTime: state.addTime,
      setCity: state.setCity,
    }))
  );

  const player = useMemo(
    () => ({ cash, currentCity, level, perks, hour, minute, day }),
    [cash, currentCity, level, perks, hour, minute, day]
  );

  const {
    marketCars,
    targetedCarId,
    setTargetedCarId,
    removeCar,
    updateCar,
    payCarDeposit,
  } = useMarketStore(
    useShallow((state: MarketState) => ({
      marketCars: state.marketCars,
      targetedCarId: state.targetedCarId,
      setTargetedCarId: state.setTargetedCarId,
      removeCar: state.removeCar,
      updateCar: state.updateCar,
      payCarDeposit: state.payCarDeposit,
    }))
  );

  const setOrders = useFreelanceStore((state: FreelanceState) => state.setOrders);

  const [travelState, setTravelState] = useState<TravelState | null>(null);
  const [activeEvent, setActiveEvent] = useState<TravelEvent | null>(null);
  const [arrivalOutcome, setArrivalOutcome] = useState<TravelOutcome | null>(null);

  // Гарантированная остановка фонового шума транспорта при размонтировании экрана
  useEffect(() => {
    return () => {
      soundService.stopAmbient();
    };
  }, []);

  // Сортировка городов по расстоянию
  const sortedCities = useMemo<CityItem[]>(() => {
    const maxAllowedDist = getMaxTravelDistByLevel(player.level);
    const logDiscount = 1 - ((player.perks.logistics || 0) * 0.1);

    return CITIES_DB
      .filter((c: { name: string }) => c.name !== player.currentCity)
      .map((city: { id: string; name: string; minLvl: number }) => {
        const dist = getDistance(player.currentCity, city.name);
        const isLocked = dist > maxAllowedDist;
        const planeCost = Math.round((5000 + dist * 4.8) * logDiscount);
        const trainCost = Math.round((2200 + dist * 2.2) * logDiscount);
        const poputkaCost = Math.round((1400 + dist * 1.5) * logDiscount);

        return {
          id: city.id,
          name: city.name,
          minLvl: city.minLvl,
          dist,
          isLocked,
          planeCost,
          trainCost,
          poputkaCost,
        };
      })
      .sort((a: CityItem, b: CityItem) => a.dist - b.dist);
  }, [player.currentCity, player.level, player.perks.logistics]);

  // Запуск рейса
  const handleStartTravel = (targetCityName: string, mode: TravelMode) => {
    if (travelState?.inTransit) {
      Alert.alert('Уже в пути!', `Вы уже направляетесь в г. ${travelState.targetCity}.`);
      return;
    }

    const cityObj = sortedCities.find((c: CityItem) => c.name === targetCityName);
    if (!cityObj || cityObj.isLocked) return;

    let cost = cityObj.poputkaCost;
    let waitSec = 60;
    let gameMinutes = 840;
    let modeName = 'Попутка';

    if (mode === 'plane') {
      cost = cityObj.planeCost;
      waitSec = 15;
      gameMinutes = 120;
      modeName = 'Самолёт';
    } else if (mode === 'train') {
      cost = cityObj.trainCost;
      waitSec = 35;
      gameMinutes = 540;
      modeName = 'Поезд';
    }

    if (player.cash < cost) {
      soundService.playBuzzer();
      Alert.alert('Недостаточно денег!', `На билет требуется ${cost.toLocaleString()} ₽.`);
      return;
    }

    const success = spendCash(cost);
    if (!success) return;

    soundService.playCash();
    soundService.startAmbient(mode);

    const isDepositPaid = Boolean(
      targetedCarId && marketCars.find((c: Car) => c.id === targetedCarId)?.isDepositPaid
    );

    setTravelState({
      inTransit: true,
      mode,
      originCity: player.currentCity,
      targetCity: targetCityName,
      distance: cityObj.dist,
      travelCost: cost,
      totalSeconds: waitSec,
      remainingSeconds: waitSec,
      targetedCarId,
      isDepositPaid,
      eventTriggered: false,
      pendingTimeMinutes: gameMinutes,
      modeName,
    });
  };

  // Удаленный задаток за целевое авто во время рейса
  const handleQuickDeposit = () => {
    if (!travelState?.targetedCarId || travelState.isDepositPaid) return;
    const targetCar = marketCars.find((c: Car) => c.id === travelState.targetedCarId);
    if (!targetCar) return;

    const depositCost = 5000;
    if (player.cash < depositCost) {
      soundService.playBuzzer();
      Alert.alert('Недостаточно денег', 'Для внесения задатка нужно 5 000 ₽ на П-Банке.');
      return;
    }

    const res = payCarDeposit(travelState.targetedCarId);
    if (res.success) {
      spendCash(depositCost);
      soundService.playCash();
      setTravelState((prev: TravelState | null) => (prev ? { ...prev, isDepositPaid: true } : prev));
      Alert.alert('🛡️ Задаток внесён!', `5 000 ₽ переведены продавцу ${targetCar.fullName}. Лот забронирован!`);
    }
  };

  // Триггер дорожных микро-событий на 50% пути
  const triggerRoadEvent = useCallback((state: TravelState) => {
    const { mode, targetCity } = state;

    if (mode === 'poputka') {
      const roll = Math.random();
      if (roll < 0.35) {
        soundService.playBuzzer();
        setActiveEvent({
          title: '🛠️ Поломка на трассе!',
          icon: '🛞',
          text: 'У старенькой попутки на трассе выбило ступичный подшипник. Водитель полез за домкратом. Потеряно +2.5 часа времени!',
          actionLabel: 'Помочь с ремонтом (+2.5 ч)',
          onAction: () => {
            soundService.playTap();
            setTravelState((prev: TravelState | null) =>
              prev ? { ...prev, pendingTimeMinutes: prev.pendingTimeMinutes + 150 } : prev
            );
            setActiveEvent(null);
          },
        });
      } else if (roll < 0.7) {
        soundService.playSuccess();
        setActiveEvent({
          title: '📦 Дедова капсула времени!',
          icon: '🎁',
          text: `Попутчик признался: «Еду в г. ${targetCity} продавать дедову ласточку 1988 года с пробегом 14 000 км из сухого гаража!» Открывается первоочередной осмотр!`,
          actionLabel: 'Открыть скрытый лот в городе',
          onAction: () => {
            soundService.playTap();
            const capsule = generateTimeCapsuleCar(targetCity);
            useMarketStore.setState((prev: MarketState) => ({
              marketCars: [capsule, ...prev.marketCars],
            }));
            setActiveEvent(null);
          },
        });
      } else {
        soundService.playBuzzer();
        setActiveEvent({
          title: '👮 Засада ДПС на трассе!',
          icon: '🚨',
          text: 'Сотрудники ДПС остановили попутку за превышение и тонировку. Скидываемся водителю (-1 500 ₽), чтобы ехать дальше.',
          actionLabel: 'Скинуться на штраф (-1 500 ₽)',
          onAction: () => {
            soundService.playTap();
            spendCash(1500);
            setActiveEvent(null);
          },
        });
      }
    } else if (mode === 'train') {
      const roll = Math.random();
      if (roll < 0.55) {
        soundService.playTap();
        setActiveEvent({
          title: '🃏 Карточный турнир в плацкарте!',
          icon: '🎲',
          text: 'Соседи по купе — вахтовики — зовут сыграть в «Буру». Ставка на кон: 5 000 ₽. Рискнёте?',
          options: [
            {
              label: 'Сыграть партию (Ставка 5 000 ₽)',
              handler: () => {
                if (player.cash < 5000) {
                  soundService.playBuzzer();
                  Alert.alert('Мало денег', 'Нужно минимум 5 000 ₽ на ставку!');
                  return;
                }
                const win = Math.random() < 0.65;
                if (win) {
                  const prize = 15000 + Math.floor(Math.random() * 10000);
                  addCash(prize);
                  soundService.playCash();
                  Alert.alert('Победа в карты!', `Вы сорвали куш +${prize.toLocaleString()} ₽!`);
                } else {
                  spendCash(5000);
                  soundService.playBuzzer();
                  Alert.alert('Проигрыш', 'Вахтовики оказались мастерами (-5 000 ₽).');
                }
                setActiveEvent(null);
              },
            },
            {
              label: 'Вежливо отказаться (Пить чай)',
              handler: () => {
                soundService.playTap();
                setActiveEvent(null);
              },
            },
          ],
        });
      } else {
        soundService.playSuccess();
        setActiveEvent({
          title: '☕ Беседа с дальнобойщиком!',
          icon: '🚛',
          text: 'В вагоне-ресторане бывалый дальнобойщик делится секретами: как по цвету выхлопа отличать маслосъемные колпачки от поршневых колец.',
          actionLabel: 'Получить ценный опыт (+15 XP)',
          onAction: () => {
            soundService.playSuccess();
            usePlayerStore.getState().addXP(15);
            setActiveEvent(null);
          },
        });
      }
    } else if (mode === 'plane') {
      const roll = Math.random();
      if (roll < 0.5) {
        soundService.playSuccess();
        setActiveEvent({
          title: '✈️ Бортовой журнал «Авиа-Люкс»!',
          icon: '📖',
          text: `В бортовом журнале анонс закрытого аукциона в г. ${targetCity}: спорткар по ликвидационной цене банка!`,
          actionLabel: 'Открыть VIP-аукцион',
          onAction: () => {
            soundService.playCash();
            const vipCar = generateAviationLuxuryCar(targetCity);
            useMarketStore.setState((prev: MarketState) => ({
              marketCars: [vipCar, ...prev.marketCars],
            }));
            setActiveEvent(null);
          },
        });
      } else {
        soundService.playSuccess();
        setActiveEvent({
          title: '👔 Имидж бизнес-класса!',
          icon: '💼',
          text: 'Скоростной перелет и свежий вид. Вы прибываете солидным покупателем с эффектом «Свежий вид» (+1 ход терпения продавца)!',
          actionLabel: 'Принять эффект «Свежий вид»',
          onAction: () => {
            soundService.playTap();
            setActiveEvent(null);
          },
        });
      }
    }
  }, [player.cash, spendCash, addCash]);

  // Финальный расчет прибытия
  const completeArrival = useCallback(
    (state: TravelState) => {
      const { targetCity, mode, isDepositPaid, targetedCarId: focusCarId, pendingTimeMinutes } = state;

      soundService.stopAmbient();
      soundService.playSuccess();

      addTime(pendingTimeMinutes);
      setCity(targetCity);
      setOrders(generateFreelanceOrders(targetCity));

      let buff: TravelBuff | undefined;
      if (mode === 'plane') {
        buff = {
          type: 'fresh_look',
          label: 'Свежий вид (Бизнес-класс)',
          desc: '+1 к терпению первого продавца и расширенная зеленая зона замеров ЛКП.',
        };
      } else if (mode === 'poputka') {
        buff = {
          type: 'hand_shaking',
          label: 'Тряска с дороги (Попутка)',
          desc: 'Слегка дрожат руки: погрешность толщиномера увеличена на ±15 мкм.',
        };
      }

      let outcome: TravelOutcome = {
        status: 'normal',
        title: `🛬 Прибытие в г. ${targetCity}!`,
        text: `Вы успешно добрались на ${state.modeName.toLowerCase()}. Рынок и выездные заказы обновлены!`,
        buff,
      };

      if (focusCarId) {
        const targetCar = marketCars.find((c: Car) => c.id === focusCarId);
        if (targetCar) {
          if (isDepositPaid) {
            outcome = {
              status: 'safe',
              title: '🛡️ Задаток 5 000 ₽ спас лот!',
              text: `Задаток через П-Банк надёжно закрепил ${targetCar.fullName} за вами. Местные перекупы не смогли перехватить авто!`,
              buff,
            };
          } else {
            let interceptRisk = 0.02; // Самолёт 2%
            if (mode === 'train') interceptRisk = 0.12; // Поезд 12%
            else if (mode === 'poputka') interceptRisk = 0.38; // Попутка 38%

            if (Math.random() < interceptRisk) {
              soundService.playBuzzer();
              outcome = {
                status: 'intercepted',
                title: '❌ Лот перехвачен перекупом!',
                text: `Пока вы добирались на ${mode === 'poputka' ? 'попутке' : 'поезде'}, местный шустрый перекуп забрал ${targetCar.fullName}! Объявление снято.`,
                buff,
              };
              removeCar(focusCarId);
              setTargetedCarId(null);
            } else if (Math.random() < 0.35) {
              const discountAmt = Math.round(targetCar.askingPrice * 0.07);
              const newPrice = Math.max(20000, targetCar.askingPrice - discountAmt);
              updateCar(focusCarId, {
                askingPrice: newPrice,
                agreedPrice: newPrice,
              });
              outcome = {
                status: 'discounted',
                title: '📉 Продавец снизил цену!',
                text: `Пока вы ехали, продавцу никто не позвонил, и он сбросил цену на ${discountAmt.toLocaleString()} ₽!`,
                buff,
              };
            }
          }
        }
      }

      setArrivalOutcome(outcome);
      setTravelState(null);
      onArrivalComplete?.(targetCity, buff);
    },
    [
      marketCars,
      addTime,
      setCity,
      setOrders,
      removeCar,
      updateCar,
      setTargetedCarId,
      onArrivalComplete,
    ]
  );

  // Секундный таймер
  useEffect(() => {
    if (!travelState || !travelState.inTransit) return;

    const timer = setInterval(() => {
      setTravelState((prev: TravelState | null) => {
        if (!prev || !prev.inTransit) return null;
        const nextSec = prev.remainingSeconds - 1;

        if (!prev.eventTriggered && nextSec <= Math.floor(prev.totalSeconds * 0.5)) {
          triggerRoadEvent(prev);
          return { ...prev, remainingSeconds: nextSec, eventTriggered: true };
        }

        if (nextSec <= 0) {
          clearInterval(timer);
          completeArrival(prev);
          return null;
        }

        return { ...prev, remainingSeconds: nextSec };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [travelState?.inTransit, triggerRoadEvent, completeArrival]);

  return (
    <View className="flex-1 bg-slate-950 p-4">
      {/* Шапка экрана */}
      <View className="flex-row justify-between items-center mb-4">
        <View>
          <Text className="text-xs text-slate-400">Текущая локация:</Text>
          <Text className="text-base font-black text-white">{player.currentCity}</Text>
        </View>
        {onClose && (
          <TouchableOpacity onPress={onClose} className="p-2">
            <Text className="text-sky-400 font-bold text-sm">Назад ✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Экран активной поездки в реальном времени */}
      {travelState?.inTransit ? (
        <View className="bg-slate-900 border border-sky-500/50 rounded-3xl p-5 space-y-4 shadow-2xl my-auto items-center">
          <Text className="text-4xl animate-bounce">
            {travelState.mode === 'plane' ? '✈️' : travelState.mode === 'train' ? '🚆' : '🚗'}
          </Text>

          <View className="items-center">
            <Text className="text-xs text-sky-400 font-bold uppercase tracking-wider">
              В пути ({travelState.modeName})
            </Text>
            <Text className="text-lg font-black text-white mt-1">
              {travelState.originCity} → {travelState.targetCity}
            </Text>
            <Text className="text-xs text-slate-400 mt-0.5">
              Дистанция: {travelState.distance} км
            </Text>
          </View>

          {/* Бегущий прогресс-бар */}
          <View className="w-full space-y-1.5">
            <View className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-700">
              <View
                className="h-full bg-sky-500 rounded-full"
                style={{
                  width: `${Math.round(
                    ((travelState.totalSeconds - travelState.remainingSeconds) /
                      travelState.totalSeconds) *
                      100
                  )}%`,
                }}
              />
            </View>
            <View className="flex-row justify-between text-[10px]">
              <Text className="text-slate-400">Осталось в пути:</Text>
              <Text className="text-sky-300 font-mono font-bold">
                {travelState.remainingSeconds} сек
              </Text>
            </View>
          </View>

          {/* Плашка задатка */}
          <View
            className={`w-full p-2.5 rounded-xl flex-row items-center space-x-2 border ${
              travelState.isDepositPaid
                ? 'bg-emerald-950/80 border-emerald-500/50'
                : 'bg-amber-950/80 border-amber-500/50'
            }`}
          >
            <Text className="text-base">{travelState.isDepositPaid ? '🛡️' : '⚠️'}</Text>
            <Text className="text-[10px] text-slate-200 flex-1 ml-1.5 leading-relaxed">
              {travelState.isDepositPaid
                ? 'Внесён задаток 5 000 ₽: лот надёжно закреплён за вами!'
                : 'Без задатка: местные перекупы могут перехватить авто до вашего приезда.'}
            </Text>
          </View>

          {/* Кнопка экстренного внесения задатка из поезда/самолета */}
          {travelState.targetedCarId && !travelState.isDepositPaid && (
            <TouchableOpacity
              onPress={handleQuickDeposit}
              className="w-full py-2.5 bg-emerald-600 rounded-xl items-center active:scale-95 shadow-lg"
            >
              <Text className="text-white font-black text-xs">
                ⚡ Внести задаток 5 000 ₽ через П-Банк
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        /* Список доступных городов */
        <ScrollView className="space-y-3" showsVerticalScrollIndicator={false}>
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Купить билет в город:
          </Text>

          {sortedCities.map((city: CityItem) => (
            <View
              key={city.id}
              className={`p-3.5 rounded-2xl border ${
                city.isLocked
                  ? 'bg-slate-900/40 border-slate-800/50 opacity-60'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <View className="flex-row justify-between items-start mb-2.5">
                <View>
                  <Text className="text-sm font-black text-white">{city.name}</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">
                    {city.dist} км от вас
                  </Text>
                </View>

                {city.isLocked && (
                  <View className="bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                    <Text className="text-[9px] font-bold text-rose-300">
                      Ур. {city.minLvl}+
                    </Text>
                  </View>
                )}
              </View>

              {!city.isLocked && (
                <View className="flex-row space-x-2">
                  <TouchableOpacity
                    onPress={() => handleStartTravel(city.name, 'plane')}
                    className="flex-1 py-2 px-1 bg-sky-950/80 border border-sky-600/40 rounded-xl items-center active:scale-95"
                  >
                    <Text className="text-xs">✈️ Самолёт</Text>
                    <Text className="text-[10px] font-bold text-sky-300 mt-0.5">
                      {city.planeCost.toLocaleString()} ₽
                    </Text>
                    <Text className="text-[8px] text-slate-400">15 сек • 2 ч</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleStartTravel(city.name, 'train')}
                    className="flex-1 py-2 px-1 bg-indigo-950/80 border border-indigo-600/40 rounded-xl items-center active:scale-95"
                  >
                    <Text className="text-xs">🚆 Поезд</Text>
                    <Text className="text-[10px] font-bold text-indigo-300 mt-0.5">
                      {city.trainCost.toLocaleString()} ₽
                    </Text>
                    <Text className="text-[8px] text-slate-400">35 сек • 9 ч</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleStartTravel(city.name, 'poputka')}
                    className="flex-1 py-2 px-1 bg-emerald-950/80 border border-emerald-600/40 rounded-xl items-center active:scale-95"
                  >
                    <Text className="text-xs">🚗 Попутка</Text>
                    <Text className="text-[10px] font-bold text-emerald-300 mt-0.5">
                      {city.poputkaCost.toLocaleString()} ₽
                    </Text>
                    <Text className="text-[8px] text-slate-400">60 сек • 14 ч</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Модалка дорожного события */}
      {activeEvent && (
        <Modal transparent animationType="fade" visible={Boolean(activeEvent)}>
          <View className="flex-1 bg-slate-950/85 items-center justify-center p-4">
            <View className="w-full max-w-sm bg-slate-900 border border-amber-500/50 rounded-3xl p-5 shadow-2xl space-y-3 items-center">
              <Text className="text-3xl mb-1">{activeEvent.icon}</Text>
              <Text className="text-sm font-black text-white text-center">
                {activeEvent.title}
              </Text>
              <Text className="text-xs text-slate-300 text-center leading-relaxed">
                {activeEvent.text}
              </Text>

              {activeEvent.actionLabel && (
                <TouchableOpacity
                  onPress={activeEvent.onAction}
                  className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95 mt-2"
                >
                  <Text className="text-slate-950 font-bold text-xs">
                    {activeEvent.actionLabel}
                  </Text>
                </TouchableOpacity>
              )}

              {activeEvent.options?.map((opt: { label: string; handler: () => void }, idx: number) => (
                <TouchableOpacity
                  key={idx}
                  onPress={opt.handler}
                  className="w-full py-2.5 bg-slate-800 rounded-xl items-center active:scale-95 mt-1 border border-slate-700"
                >
                  <Text className="text-white font-bold text-xs">{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      )}

      {/* TravelArrivalSummaryModal: финальный отчет о прибытии */}
      {arrivalOutcome && (
        <Modal transparent animationType="fade" visible={Boolean(arrivalOutcome)}>
          <View className="flex-1 bg-slate-950/85 items-center justify-center p-4">
            <View className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl space-y-3 items-center">
              <Text className="text-3xl">
                {arrivalOutcome.status === 'safe'
                  ? '🛡️'
                  : arrivalOutcome.status === 'intercepted'
                  ? '❌'
                  : '📉'}
              </Text>
              <Text className="text-sm font-black text-white text-center">
                {arrivalOutcome.title}
              </Text>
              <Text className="text-xs text-slate-300 text-center leading-relaxed">
                {arrivalOutcome.text}
              </Text>

              {arrivalOutcome.buff && (
                <View className="w-full p-2.5 bg-slate-950 border border-indigo-500/40 rounded-xl">
                  <Text className="text-indigo-400 font-bold text-[10px] uppercase">
                    Получен дорожный эффект:
                  </Text>
                  <Text className="text-white font-bold text-xs mt-0.5">
                    {arrivalOutcome.buff.label}
                  </Text>
                  <Text className="text-slate-400 text-[9px] mt-0.5">
                    {arrivalOutcome.buff.desc}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                onPress={() => setArrivalOutcome(null)}
                className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95 mt-2"
              >
                <Text className="text-slate-950 font-black text-xs">Принять</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};
