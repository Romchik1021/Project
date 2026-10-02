import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  useWindowDimensions
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useMarketStore } from '../store/useMarketStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useBankStore } from '../store/useBankStore';
import { CITIES_DB } from '../constants/database';
import { CarCard } from '../components/CarCard';
import { MarketCarDetail } from '../components/MarketCarDetail';
import { Car, CarTier } from '../types/game';

export interface MarketScreenProps {
  onInspectCar: (car: Car) => void;
  onBargainCar?: (car: Car) => void;
  onTravelToCar?: (car: Car) => void;
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'budget', label: 'Бюджет' },
  { id: 'comfort', label: 'Комфорт' },
  { id: 'business', label: 'Бизнес' },
  { id: 'suv', label: 'Внедорожник' },
  { id: 'sport', label: 'Спорт / JDM' },
  { id: 'luxury', label: 'Люкс / Экзотика' }
];

const SORT_OPTIONS: Array<{ id: any; label: string }> = [
  { id: 'current_city', label: '📍 В моем городе' },
  { id: 'price_asc', label: '💰 Сначала дешевле' },
  { id: 'price_desc', label: '💎 Сначала дороже' },
  { id: 'year_desc', label: '📅 Свежие года' },
  { id: 'speed_desc', label: '⚡ Скоростные' },
  { id: 'views', label: '🔥 Популярные' }
];

export const MarketScreen = memo(function MarketScreen({
  onInspectCar,
  onBargainCar,
  onTravelToCar
}: MarketScreenProps) {
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;

  const {
    marketCars,
    filter,
    setFilter,
    resetFilter,
    payCarDeposit,
    initMarketIfNeeded,
    targetedCarId
  } = useMarketStore();
  const { currentCity, cash, spendCash } = usePlayerStore();
  const { addRecord } = useBankStore();

  const [localSearch, setLocalSearch] = useState(filter.search);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(
    targetedCarId || null
  );

  // Инициализация стартового пула авто при первом входе
  useEffect(() => {
    initMarketIfNeeded();
  }, [initMarketIfNeeded]);

  // Дебаунс поисковой строки 250 мс для мгновенного отклика ввода
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilter({ search: localSearch });
    }, 250);

    return () => clearTimeout(handler);
  }, [localSearch, setFilter]);

  // Фильтрация и сортировка лотов
  const filteredCars = useMemo(() => {
    let list = [...marketCars];

    if (filter.category !== 'all') {
      list = list.filter(c => c.tier === filter.category);
    }

    if (filter.city !== 'all') {
      list = list.filter(c => c.city === filter.city);
    }

    if (filter.search) {
      const q = filter.search.toLowerCase().trim();
      list = list.filter(
        c =>
          c.fullName.toLowerCase().includes(q) ||
          c.make.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q)
      );
    }

    if (filter.sortBy === 'current_city') {
      list.sort((a, b) => {
        const aLocal = a.city === currentCity ? 1 : 0;
        const bLocal = b.city === currentCity ? 1 : 0;
        if (aLocal !== bLocal) return bLocal - aLocal;
        return (a.agreedPrice || a.askingPrice) - (b.agreedPrice || b.askingPrice);
      });
    } else if (filter.sortBy === 'price_asc') {
      list.sort((a, b) => (a.agreedPrice || a.askingPrice) - (b.agreedPrice || b.askingPrice));
    } else if (filter.sortBy === 'price_desc') {
      list.sort((a, b) => (b.agreedPrice || b.askingPrice) - (a.agreedPrice || a.askingPrice));
    } else if (filter.sortBy === 'year_desc') {
      list.sort((a, b) => b.year - a.year);
    } else if (filter.sortBy === 'speed_desc') {
      list.sort((a, b) => (b.speed || 0) - (a.speed || 0));
    } else if (filter.sortBy === 'views') {
      list.sort((a, b) => ((b as any).viewsCount || 0) - ((a as any).viewsCount || 0));
    }

    return list;
  }, [marketCars, filter, currentCity]);

  // Выбранный автомобиль для детального просмотра
  const selectedCar = useMemo(() => {
    if (selectedCarId) {
      const found = filteredCars.find(c => c.id === selectedCarId);
      if (found) return found;
    }
    return filteredCars[0] || null;
  }, [filteredCars, selectedCarId]);

  // Синхронизация таргетированного авто при смене в сторе
  useEffect(() => {
    if (targetedCarId) {
      setSelectedCarId(targetedCarId);
    }
  }, [targetedCarId]);

  // Обработка быстрого внесения задатка
  const handleDeposit = useCallback(
    (car: Car) => {
      if (cash < 5000) {
        Alert.alert(
          'Недостаточно средств',
          'Для внесения задатка требуется 5 000 ₽ на балансе.'
        );
        return;
      }

      const res = payCarDeposit(car.id);
      if (res.success) {
        spendCash(5000);
        addRecord(
          'expense',
          `Удалённый задаток за авто: ${car.fullName}`,
          5000,
          'car_buy'
        );
        Alert.alert(
          'Задаток 5 000 ₽ внесён!',
          `Бронь на ${car.fullName} закреплена в П-Банке. Авто гарантированно защищено от перехвата!`
        );
      } else if (res.error) {
        Alert.alert('Внимание', res.error);
      }
    },
    [cash, payCarDeposit, spendCash, addRecord]
  );

  const handleSelectCar = useCallback((car: Car) => {
    setSelectedCarId(car.id);
  }, []);

  const handleInspect = useCallback(
    (car: Car) => {
      if (car.city === currentCity) {
        useMarketStore.getState().updateCar(car.id, { isInspected: true, inspectedAtHood: true });
      }
      onInspectCar(car);
    },
    [currentCity, onInspectCar]
  );

  const renderCarItem = useCallback(
    ({ item }: { item: Car }) => {
      return (
        <CarCard
          car={item}
          currentCity={currentCity}
          isTargeted={targetedCarId === item.id}
          isSelected={isWideScreen && selectedCar?.id === item.id}
          onSelect={isWideScreen ? handleSelectCar : undefined}
          onInspect={handleInspect}
          onBargain={onBargainCar}
          onDeposit={handleDeposit}
          onTravel={onTravelToCar}
        />
      );
    },
    [
      currentCity,
      targetedCarId,
      isWideScreen,
      selectedCar?.id,
      handleSelectCar,
      handleInspect,
      onBargainCar,
      handleDeposit,
      onTravelToCar
    ]
  );

  // Компонент списка каталога с фильтрами
  const catalogList = (
    <View className="flex-1 bg-slate-950 flex-col">
      {/* 1. Поисковая строка с дебаунсом 250 мс */}
      <View className="p-3 bg-slate-900 border-b border-slate-800">
        <View className="flex-row items-center bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
          <Text className="text-slate-400 mr-2 text-sm">🔍</Text>
          <TextInput
            value={localSearch}
            onChangeText={setLocalSearch}
            placeholder="Поиск по марке или модели..."
            placeholderTextColor="#64748b"
            className="flex-1 text-white text-sm p-0"
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          {localSearch.length > 0 && (
            <TouchableOpacity onPress={() => setLocalSearch('')}>
              <Text className="text-slate-400 text-xs px-1">✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 2. Горизонтальные селекторы категорий */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-2.5 flex-row"
        >
          {CATEGORIES.map(cat => {
            const isActive = filter.category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setFilter({ category: cat.id as any })}
                className={`px-3 py-1.5 rounded-xl mr-1.5 border ${
                  isActive
                    ? 'bg-amber-500 border-amber-400'
                    : 'bg-slate-950 border-slate-800'
                }`}
                activeOpacity={0.7}
              >
                <Text
                  className={`text-xs font-bold ${
                    isActive ? 'text-slate-950 font-black' : 'text-slate-400'
                  }`}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 3. Горизонтальные селекторы городов и сортировки */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-2 flex-row"
        >
          {/* Фильтр: Мой город */}
          <TouchableOpacity
            onPress={() =>
              setFilter({
                city: filter.city === currentCity ? 'all' : currentCity
              })
            }
            className={`px-2.5 py-1 rounded-lg mr-1.5 border flex-row items-center ${
              filter.city === currentCity
                ? 'bg-emerald-950/80 border-emerald-500/60'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <Text
              className={`text-[10px] font-bold ${
                filter.city === currentCity ? 'text-emerald-300' : 'text-slate-400'
              }`}
            >
              📍 Мой город ({currentCity})
            </Text>
          </TouchableOpacity>

          {/* Все города */}
          <TouchableOpacity
            onPress={() => setFilter({ city: 'all' })}
            className={`px-2.5 py-1 rounded-lg mr-1.5 border ${
              filter.city === 'all'
                ? 'bg-slate-800 border-slate-600'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <Text
              className={`text-[10px] font-bold ${
                filter.city === 'all' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Все города РФ
            </Text>
          </TouchableOpacity>

          {/* Отдельные города из базы */}
          {CITIES_DB.map(city => {
            const isActive = filter.city === city.name;
            return (
              <TouchableOpacity
                key={city.id}
                onPress={() => setFilter({ city: city.name })}
                className={`px-2.5 py-1 rounded-lg mr-1.5 border ${
                  isActive
                    ? 'bg-slate-800 border-slate-600'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <Text
                  className={`text-[10px] ${
                    isActive ? 'text-white font-bold' : 'text-slate-400'
                  }`}
                >
                  {city.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Сортировка */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-2 flex-row"
        >
          {SORT_OPTIONS.map(opt => {
            const isActive = filter.sortBy === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setFilter({ sortBy: opt.id })}
                className={`px-2 py-0.5 rounded-md mr-1 border ${
                  isActive
                    ? 'bg-amber-500/20 border-amber-400/50'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <Text
                  className={`text-[9px] font-medium ${
                    isActive ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 4. Счетчик лотов */}
      <View className="px-4 py-2 flex-row justify-between items-center bg-slate-950 border-b border-slate-900">
        <Text className="text-xs text-slate-400">
          Найдено лотов:{' '}
          <Text className="text-white font-bold">{filteredCars.length}</Text>
        </Text>
        {(filter.category !== 'all' || filter.city !== 'all' || filter.search) && (
          <TouchableOpacity onPress={resetFilter}>
            <Text className="text-[11px] text-amber-400 font-bold underline">
              Сбросить фильтры
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Индикатор направления каталога: перед авто (фары) слева, зад (стопы) справа */}
      <View className="mx-3 mt-1.5 px-3 py-1.5 bg-slate-950/90 rounded-xl border border-slate-800/80 flex-row items-center justify-between shadow-sm">
        <Text className="text-[10px] font-black text-sky-400">
          ← ПЕРЕД АВТО (ФАРЫ)
        </Text>
        <Text className="text-[8px] font-mono text-amber-400 font-bold uppercase tracking-wider">
          Каталог (8 моделей)
        </Text>
        <Text className="text-[10px] font-black text-rose-400">
          ЗАД АВТО (СТОП-ОГНИ) →
        </Text>
      </View>

      {/* 5. Высокопроизводительный виртуализированный FlashList (120 FPS) */}
      <View className="flex-1 px-3 pt-2">
        {filteredCars.length === 0 ? (
          <View className="flex-1 items-center justify-center p-8">
            <Text className="text-3xl mb-2">🚗</Text>
            <Text className="text-white font-bold text-base mb-1">
              Ничего не найдено
            </Text>
            <Text className="text-slate-400 text-xs text-center mb-4">
              Попробуйте изменить параметры поиска или сбросить фильтры
            </Text>
            <TouchableOpacity
              onPress={resetFilter}
              className="px-4 py-2 bg-amber-500 rounded-xl"
            >
              <Text className="text-slate-950 font-bold text-xs">
                Показать все автомобили
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlashList
            data={filteredCars}
            renderItem={renderCarItem}
            estimatedItemSize={150}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </View>
  );

  // Режим планшетов и широких экранов (Master-Detail)
  if (isWideScreen) {
    return (
      <View className="flex-1 flex-row bg-slate-950">
        {/* Левая колонка: каталог авторынка */}
        <View className="w-[390px] xl:w-[420px] border-r border-slate-800/80 bg-slate-950 flex-col">
          {catalogList}
        </View>

        {/* Правая колонка: детальное интерактивное досье автомобиля */}
        {selectedCar ? (
          <MarketCarDetail
            car={selectedCar}
            currentCity={currentCity}
            onInspect={handleInspect}
            onBargain={onBargainCar}
            onDeposit={handleDeposit}
            onTravel={onTravelToCar}
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-slate-950/40 p-8">
            <Text className="text-4xl mb-3">🚗</Text>
            <Text className="text-white font-bold text-base mb-1">
              Выберите автомобиль
            </Text>
            <Text className="text-slate-400 text-xs text-center">
              Выберите лот из каталога слева для подробного финансового и
              технического анализа
            </Text>
          </View>
        )}
      </View>
    );
  }

  // Мобильный режим: одна колонка каталога
  return catalogList;
});
