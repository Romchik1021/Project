import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useMarketStore, MarketState } from '../store/useMarketStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { useFreelanceStore, FreelanceState } from '../store/useFreelanceStore';
import { soundService } from '../services/sound';
import { getRankByLevel, getRequiredXP } from '../utils/engine';
import { Car } from '../types/game';
import { ContainerAuctionModal } from '../components/ContainerAuctionModal';
import { AbandonedGarageModal } from '../components/AbandonedGarageModal';

export interface HomeScreenProps {
  onNavigate: (screen: string) => void;
  inTransitCity?: string | null;
  onNextDay?: () => void;
}

interface AppIconItem {
  id: string;
  title: string;
  icon: string;
  badge?: string | number;
  badgeColor?: string;
  desc: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = (props: HomeScreenProps) => {
  const { onNavigate, inTransitCity } = props;

  const [isProfileExpanded, setIsProfileExpanded] = useState<boolean>(false);
  const [showContainerAuction, setShowContainerAuction] = useState<boolean>(false);
  const [showAbandonedGarage, setShowAbandonedGarage] = useState<boolean>(false);

  const {
    name,
    currentCity,
    cash,
    rep,
    level,
    xp,
    day,
    hour,
    minute,
    season,
    subscribers,
    garageCapacity,
    soldCount,
    totalProfit,
    contractsCompleted,
    nextDay,
    addCash,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      name: state.name,
      currentCity: state.currentCity,
      cash: state.cash,
      rep: state.rep,
      level: state.level,
      xp: state.xp,
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      season: state.season,
      subscribers: state.subscribers,
      garageCapacity: state.garageCapacity,
      soldCount: state.soldCount,
      totalProfit: state.totalProfit,
      contractsCompleted: state.contractsCompleted,
      nextDay: state.nextDay,
      addCash: state.addCash,
    }))
  );

  const { marketCars, rotateMarket } = useMarketStore(
    useShallow((state: MarketState) => ({
      marketCars: state.marketCars,
      rotateMarket: state.rotateMarket,
    }))
  );

  const { garage, resolveReservedDeposits } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      resolveReservedDeposits: state.resolveReservedDeposits,
    }))
  );

  const { freelanceOrders, activeFreelanceOrder } = useFreelanceStore(
    useShallow((state: FreelanceState) => ({
      freelanceOrders: state.freelanceOrders,
      activeFreelanceOrder: state.activeFreelanceOrder,
    }))
  );


  const rank = useMemo(() => getRankByLevel(level), [level]);
  const reqXP = useMemo(() => getRequiredXP(level), [level]);
  const xpPercent = Math.min(100, Math.round((xp / reqXP) * 100));

  // Переход на следующий игровой день
  const handleNextDay = () => {
    soundService.playTap();

    Alert.alert(
      'Завершить день?',
      `Перемотать время на день ${day + 1}? Все забронированные машины будут выкуплены покупателями, а рынок обновится.`,
      [
        {
          text: 'Отмена',
          style: 'cancel',
        },
        {
          text: 'Завершить день',
          style: 'default',
          onPress: () => {
            if (props.onNextDay) {
              props.onNextDay();
              return;
            }

            const { emergencyGrant, newDay } = nextDay(garage.length);

            // Обработка забронированных авто
            const resolved = resolveReservedDeposits(newDay);
            resolved.forEach((item: { car: Car; finalPayment: number }) => {
              addCash(item.finalPayment);
            });

            // Ротация рынка
            rotateMarket(currentCity);

            soundService.playCash();

            let msg = `Наступил ${newDay}-й день карьеры (${season}).`;
            if (resolved.length > 0) {
              msg += `\n🤝 Продано забронированных авто: ${resolved.length}.`;
            }
            if (emergencyGrant > 0) {
              msg += `\n🚨 Антикризисная помощь гильдии: +${emergencyGrant.toLocaleString()} ₽!`;
            }

            Alert.alert('Новый день настал!', msg);
          },
        },
      ]
    );
  };

  // Сетка приложений рабочего стола
  const appList: AppIconItem[] = [
    {
      id: 'market',
      title: 'Авторынок',
      icon: '🚗',
      badge: marketCars.length,
      badgeColor: 'bg-emerald-600',
      desc: 'Поиск и выкуп лотов',
    },
    {
      id: 'garage',
      title: 'Гараж',
      icon: '🏠',
      badge: `${garage.length}/${garageCapacity}`,
      badgeColor: garage.length >= garageCapacity ? 'bg-rose-600' : 'bg-sky-600',
      desc: 'Подготовка и продажа',
    },
    {
      id: 'freelance',
      title: 'Выездной осмотр',
      icon: '🔍',
      badge: freelanceOrders.filter((o: { status: string }) => o.status === 'pending').length || undefined,
      badgeColor: 'bg-amber-600',
      desc: activeFreelanceOrder ? `▶ ${activeFreelanceOrder.client}` : 'Заказы на диагностику',
    },
    {
      id: 'bank',
      title: 'П-Банк',
      icon: '🏦',
      badge: `${Math.round(cash / 1000)}k`,
      badgeColor: 'bg-indigo-600',
      desc: 'Счета и выписки',
    },
    {
      id: 'transport',
      title: 'Билеты РФ',
      icon: '✈️',
      badge: inTransitCity ? '✈ В пути' : currentCity.substring(0, 5),
      badgeColor: inTransitCity ? 'bg-sky-600' : 'bg-slate-700',
      desc: inTransitCity ? `→ ${inTransitCity}` : 'Поездки по РФ',
    },
    {
      id: 'equipment',
      title: 'Оснащение',
      icon: '🛠️',
      desc: 'Приборы и расширение',
    },
    {
      id: 'blog',
      title: 'AvtoBlog',
      icon: '📹',
      badge: subscribers >= 1000 ? `${(subscribers / 1000).toFixed(1)}k` : `${subscribers}`,
      badgeColor: subscribers >= 1000 ? 'bg-rose-500' : 'bg-rose-700',
      desc: 'Медийка и ролики',
    },
    {
      id: 'contracts',
      title: 'Автоподбор',
      icon: '📋',
      badge: contractsCompleted > 0 ? `${contractsCompleted} ✓` : undefined,
      badgeColor: 'bg-purple-700',
      desc: 'Клиентские контракты',
    },
    {
      id: 'settings',
      title: 'Настройки',
      icon: '⚙️',
      desc: 'Темы, звук, отклик',
    },
    {
      id: 'container_auction',
      title: 'Контейнерный аукцион',
      icon: '📦',
      desc: 'Редкое событие: контейнеры',
    },
    {
      id: 'abandoned_garage',
      title: 'Заброшенные гаражи',
      icon: '🏚️',
      desc: 'Редкое событие: гаражи',
    },
  ];

  return (
    <>
      <View className="flex-1 bg-slate-950 p-4">
        {/* Верхний виджет профиля */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl mb-3 space-y-3">
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center space-x-3">
              <View className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400 items-center justify-center shadow">
                <Text className="text-2xl">{rank.icon || '🧢'}</Text>
              </View>

              <View className="ml-2">
                <Text className="text-white font-black text-sm">
                  {name || 'Перекуп-салага'}
                </Text>
                <Text className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                  {rank.title} • {level} ур.
                </Text>
                <Text className="text-[10px] text-slate-400">
                  📍 {currentCity} • День {day} ({String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')})
                </Text>
              </View>
            </View>

            {/* Баланс наличных */}
            <View className="items-end">
              <Text className="text-[9px] text-slate-400 uppercase font-bold">Наличные:</Text>
              <Text className="text-emerald-400 font-mono font-black text-base">
                {cash.toLocaleString()} ₽
              </Text>
              <TouchableOpacity
                onPress={() => {
                  soundService.playTap();
                  setIsProfileExpanded(!isProfileExpanded);
                }}
                className="mt-0.5"
              >
                <Text className="text-[10px] text-sky-400 font-bold">
                  {isProfileExpanded ? 'Свернуть ▲' : 'Подробнее ▼'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Шкала XP */}
          <View className="space-y-1">
            <View className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <View
                className="h-full bg-amber-400 rounded-full"
                style={{ width: `${xpPercent}%` }}
              />
            </View>
            <View className="flex-row justify-between text-[9px] text-slate-400">
              <Text>Опыт: {xp} / {reqXP} XP</Text>
              <Text>{xpPercent}%</Text>
            </View>
          </View>

          {/* Раскрытая статистика перекупа */}
          {isProfileExpanded && (
            <View className="pt-2 border-t border-slate-800/80 flex-row justify-between text-center">
              <View className="flex-1 items-center">
                <Text className="text-[9px] text-slate-400">Репутация</Text>
                <Text className="text-xs font-bold text-sky-400 font-mono">⭐ {rep.toFixed(1)}</Text>
              </View>
              <View className="flex-1 items-center border-x border-slate-800">
                <Text className="text-[9px] text-slate-400">Продано авто</Text>
                <Text className="text-xs font-bold text-white font-mono">{soldCount || 0} шт.</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-[9px] text-slate-400">Чистый навар</Text>
                <Text className="text-xs font-bold text-emerald-400 font-mono">
                  +{Math.round((totalProfit || 0) / 1000)}k ₽
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Баннер активного рейса, если игрок в пути */}
        {inTransitCity && (
          <TouchableOpacity
            onPress={() => {
              soundService.playTap();
              onNavigate('transport');
            }}
            className="w-full bg-sky-950/80 border border-sky-500/60 p-3 rounded-2xl flex-row justify-between items-center mb-3 shadow"
          >
            <View className="flex-row items-center space-x-2.5">
              <Text className="text-2xl animate-pulse">✈️</Text>
              <View className="ml-1.5">
                <Text className="text-[10px] text-sky-300 font-bold uppercase">Активный рейс в пути</Text>
                <Text className="text-xs font-black text-white">Направление: {inTransitCity}</Text>
              </View>
            </View>
            <Text className="text-xs text-sky-400 font-bold">Открыть →</Text>
          </TouchableOpacity>
        )}

        {/* Сетка приложений рабочего стола */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {appList.map((app: AppIconItem) => (
              <TouchableOpacity
                key={app.id}
                onPress={() => {
                  soundService.playTap();
                  
                  // Обработка мини-игр
                  if (app.id === 'container_auction') {
                    setShowContainerAuction(true);
                  } else if (app.id === 'abandoned_garage') {
                    setShowAbandonedGarage(true);
                  } else {
                    onNavigate(app.id);
                  }
                }}
                className="w-[31%] bg-slate-900 border border-slate-800 rounded-2xl p-3 items-center space-y-1.5 shadow active:scale-95 relative"
              >
                {app.badge !== undefined && (
                  <View
                    className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full z-10 shadow ${app.badgeColor || 'bg-sky-600'
                      }`}
                  >
                    <Text className="text-[8px] font-black text-white font-mono">
                      {app.badge}
                    </Text>
                  </View>
                )}

                <Text className="text-3xl my-0.5">{app.icon}</Text>
                <Text className="text-xs font-bold text-white text-center leading-tight">
                  {app.title}
                </Text>
                <Text className="text-[8px] text-slate-400 text-center truncate">
                  {app.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Кнопка следующего дня */}
          <TouchableOpacity
            onPress={handleNextDay}
            className="w-full mt-5 py-3.5 bg-indigo-600 rounded-2xl flex-row items-center justify-center space-x-2 active:scale-95 shadow-lg"
          >
            <Text className="text-base">🌙</Text>
            <Text className="text-white font-black text-xs uppercase tracking-wider ml-1">
              Завершить день (День {day} → {day + 1})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Модальные окна мини-игр */}
      <ContainerAuctionModal
        visible={showContainerAuction}
        onClose={() => setShowContainerAuction(false)}
        onCarReceived={(car) => {
          console.log('Получен автомобиль из контейнера:', car.fullName);
        }}
      />

      <AbandonedGarageModal
        visible={showAbandonedGarage}
        onClose={() => setShowAbandonedGarage(false)}
        onCarReceived={(car) => {
          console.log('Получен автомобиль из заброшенного гаража:', car.fullName);
        }}
      />
    </>
  );
};
