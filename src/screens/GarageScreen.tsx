import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Car } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { useBankStore } from '../store/useBankStore';
import { CarVector } from '../components/CarVector';
import { soundService } from '../services/sound';
import { getMarkupAnalysis } from '../utils/engine';
import { tryAcquireActionLock } from '../utils/actionLock';

export interface GarageScreenProps {
  onBack: () => void;
  onNavigate?: (screen: string) => void;
}

export const GarageScreen: React.FC<GarageScreenProps> = ({ onBack }) => {
  const [filterType, setFilterType] = useState<'all' | 'listed' | 'in_garage'>('all');
  const [sortBy, setSortBy] = useState<'date_added' | 'price_desc' | 'brand'>('date_added');
  const [editingPriceCarId, setEditingPriceCarId] = useState<string | null>(null);
  const [customPriceInput, setCustomPriceInput] = useState<string>('');

  const {
    cash,
    level,
    rep,
    equipment,
    perks,
    day,
    hour,
    minute,
    garageCapacity,
    originalRepairsCount,
    addCash,
    spendCash,
    updateRep,
    addXP,
    checkAchievements,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      level: state.level,
      rep: state.rep,
      equipment: state.equipment,
      perks: state.perks,
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      garageCapacity: state.garageCapacity,
      originalRepairsCount: state.originalRepairsCount,
      addCash: state.addCash,
      spendCash: state.spendCash,
      updateRep: state.updateRep,
      addXP: state.addXP,
      checkAchievements: state.checkAchievements,
    }))
  );

  const {
    garage,
    toggleListed,
    updateGarageCar,
    partOutItem,
    repairCheckEngine,
    tapeCheckEngine,
    clearWithELM,
    applyProCoding,
    scrapGarageCar,
  } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      toggleListed: state.toggleListed,
      updateGarageCar: state.updateGarageCar,
      partOutItem: state.partOutItem,
      repairCheckEngine: state.repairCheckEngine,
      tapeCheckEngine: state.tapeCheckEngine,
      clearWithELM: state.clearWithELM,
      applyProCoding: state.applyProCoding,
      scrapGarageCar: state.scrapGarageCar,
    }))
  );

  const addRecord = useBankStore((state) => state.addRecord);

  // Фильтрация и сортировка
  const displayedCars = useMemo(() => {
    let list = [...garage];

    if (filterType === 'listed') {
      list = list.filter((c) => Boolean(c.isListed));
    } else if (filterType === 'in_garage') {
      list = list.filter((c) => !c.isListed);
    }

    list.sort((a, b) => {
      if (sortBy === 'price_desc') {
        const pA = a.customSellingPrice || a.currentValue || a.askingPrice;
        const pB = b.customSellingPrice || b.currentValue || b.askingPrice;
        return pB - pA;
      }
      if (sortBy === 'brand') {
        return (a.brand || '').localeCompare(b.brand || '');
      }
      return ((b as any).dateAdded || 0) - ((a as any).dateAdded || 0);
    });

    return list;
  }, [garage, filterType, sortBy]);

  // Выставление / снятие с продажи
  const handleToggleListing = useCallback(
    (carId: string) => {
      soundService.playTap();
      const car = garage.find((c) => c.id === carId);
      if (!car) return;

      if (car.reservedDeposit) {
        Alert.alert(
          'Автомобиль забронирован!',
          `За этот автомобиль уже внесен задаток ${car.reservedDeposit.toLocaleString()} ₽ (${car.reservedBuyer || 'Покупатель'}). Дождитесь завершения сделки!`
        );
        return;
      }

      toggleListed(carId);
      const nextState = !car.isListed;
      Alert.alert(
        nextState ? 'Выставлено на продажу! 📢' : 'Снято с продажи 🔒',
        nextState
          ? 'Покупатели начнут звонить по этому авто в ближайшее время!'
          : 'Звонки по объявлению приостановлены.'
      );
    },
    [garage, toggleListed]
  );

  // Снятие ништяков
  const handlePartOut = useCallback(
    (car: Car, itemKey: 'sub' | 'wheels' | 'plate') => {
      if (!tryAcquireActionLock(300, 'part_out_action')) return;
      if (car.tier === 'budget') {
        Alert.alert('Защита!', 'С автомобилей бюджетного класса ништяки не распиливаются!');
        return;
      }

      let baseIncome = 0;
      let itemName = '';
      if (itemKey === 'sub') {
        baseIncome = (car.mods?.audio?.value || 12000);
        itemName = 'Сабвуфер и аудиосистему';
      } else if (itemKey === 'wheels') {
        baseIncome = (car.mods?.wheels?.value || 16000);
        itemName = 'Литые диски R17/R18';
      } else {
        baseIncome = 25000;
        itemName = 'Красивый гос. номер';
      }

      Alert.alert(
        'Распил ништяков ✂️',
        `Снять ${itemName} и продать на разборку? Это принесёт живые деньги, но снизит привлекательность авто для пацанов и подборщиков.`,
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Снять и продать',
            style: 'destructive',
            onPress: () => {
              const res = partOutItem(car.id, itemKey, baseIncome, perks.dismantle || 0);
              if (res.success) {
                soundService.playCash();
                addCash(res.earned);
                addXP(15);
                const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
                addRecord('income', `Распил допов [${itemKey}]: ${car.fullName}`, res.earned, 'part_out', day, time);
                checkAchievements();
                Alert.alert('Успешно!', `Ништяк снят и продан! Получено +${res.earned.toLocaleString()} ₽ наличными.`);
              }
            },
          },
        ]
      );
    },
    [partOutItem, perks, addCash, addXP, addRecord, day, hour, minute, checkAchievements]
  );

  // Устранение Check Engine
  const handleFixCheck = useCallback(
    (car: Car, method: 'tape' | 'elm' | 'analog' | 'original') => {
      if (!tryAcquireActionLock(350, 'fix_check_action')) return;
      const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      if (method === 'tape') {
        if (cash < 300) {
          Alert.alert('Недостаточно денег', 'Нужно 300 ₽ на моток изоленты.');
          return;
        }
        spendCash(300);
        tapeCheckEngine(car.id);
        soundService.playTap();
        addRecord('expense', `Изолента на приборку: ${car.fullName}`, 300, 'repair', day, time);
        Alert.alert('«Серый путь» 🤫', 'Индикатор Check Engine заклеен черной изолентой за 300 ₽. Простодушные покупатели не заметят, но подборщик и перекуп вскроют обманку!');
        return;
      }

      if (method === 'elm') {
        if (cash < 500) {
          Alert.alert('Недостаточно денег', 'Нужно 500 ₽ на сброс ошибок через адаптер.');
          return;
        }
        spendCash(500);
        clearWithELM(car.id);
        soundService.playTap();
        addRecord('expense', `Сброс ошибок ЭБУ: ${car.fullName}`, 500, 'repair', day, time);
        Alert.alert('Сброс ЭБУ ⚡', 'Ошибки в памяти ЭБУ временно затерты за 500 ₽. Чек пока погас, но при углубленной диагностике вас разоблачат!');
        return;
      }

      const isOriginal = method === 'original';
      const res = repairCheckEngine(
        car.id,
        isOriginal,
        equipment.garageTier || 0,
        perks.mechanic || 0,
        perks.garage_boss || 0
      );

      if (!res.success) {
        Alert.alert('Ошибка', res.error || 'Не удалось выполнить ремонт.');
        return;
      }

      if (cash < res.cost) {
        Alert.alert('Недостаточно денег', `Требуется ${res.cost.toLocaleString()} ₽ на ремонт.`);
        return;
      }

      spendCash(res.cost);
      soundService.playCash();
      addXP(30);

      if (isOriginal) {
        updateRep(0.1);
        usePlayerStore.setState((s) => ({
          originalRepairsCount: (s.originalRepairsCount || 0) + 1,
        }));
      }

      addRecord(
        'expense',
        `Ремонт [${res.errCode}] ${isOriginal ? '(Оригинал с гарантией)' : '(Аналог)'}: ${car.fullName}`,
        res.cost,
        'repair',
        day,
        time
      );

      checkAchievements('repair');
      if (isOriginal && (originalRepairsCount + 1) >= 3) {
        checkAchievements('white_history');
      }

      Alert.alert(
        'Двигатель исправен! 🔧',
        isOriginal
          ? `Установлены оригинальные запчасти с чеками (-${res.cost.toLocaleString()} ₽). Получен золотой статус «Обслужен оригиналом» и +0.1 к репутации!`
          : `Установлен качественный аналог (-${res.cost.toLocaleString()} ₽). Ошибки устранены, рыночная стоимость авто выросла!`
      );
    },
    [cash, spendCash, tapeCheckEngine, clearWithELM, repairCheckEngine, equipment, perks, soundService, addXP, updateRep, addRecord, day, hour, minute, checkAchievements, originalRepairsCount]
  );

  // Кодирование Launch PROS
  const handleProCoding = useCallback(
    (car: Car) => {
      if (!tryAcquireActionLock(350, 'pro_coding_action')) return;
      if ((equipment.obdTier || 0) < 3) {
        Alert.alert('Нет прибора! 🔌', 'Для адаптации и кодирования скрытых опций требуется автосканер Launch PROS (Тир 3). Приобретите его во вкладке «Оборудование»!');
        return;
      }

      const res = applyProCoding(car.id, equipment.obdTier || 0, perks.it_diagnostic || 0);
      if (!res.success) {
        Alert.alert('Внимание', res.error || 'Кодирование невозможно.');
        return;
      }

      soundService.playCash();
      addXP(40);
      checkAchievements('ecu_hacker');
      Alert.alert(
        'PROS Адаптация завершена! 💻✨',
        `Активированы скрытые заводские опции! Стоимость автомобиля выросла на +${res.bonus.toLocaleString()} ₽, выдан официальный сертификат экспертной диагностики!`
      );
    },
    [equipment, perks, applyProCoding, addXP, checkAchievements]
  );

  // Быстрая наценка
  const handleQuickMarkup = useCallback(
    (car: Car, type: 'cost' | 'plus20' | 'market' | 'max') => {
      soundService.playTap();
      const baseCost = (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) + (car.repairSpent || 0);
      const marketVal = car.currentValue || car.marketValue || Math.round(baseCost * 1.15);
      const analysis = getMarkupAnalysis(car, baseCost, baseCost, level);
      const maxRub = analysis.maxAllowedRub;

      let targetPrice = baseCost;
      if (type === 'cost') {
        targetPrice = baseCost;
      } else if (type === 'plus20') {
        targetPrice = Math.min(maxRub, Math.round((baseCost * 1.20) / 1000) * 1000);
      } else if (type === 'market') {
        const rawMarket = Math.round(marketVal / 1000) * 1000;
        if (rawMarket < maxRub && rawMarket > baseCost) {
          targetPrice = rawMarket;
        } else {
          targetPrice = Math.round((maxRub * 0.86) / 1000) * 1000;
        }
        if (targetPrice >= maxRub) {
          targetPrice = Math.max(baseCost, Math.round((maxRub * 0.88) / 1000) * 1000);
        }
      } else if (type === 'max') {
        targetPrice = maxRub;
      }

      updateGarageCar(car.id, { customSellingPrice: targetPrice });
    },
    [level, updateGarageCar]
  );

  // Сохранение кастомной цены
  const handleSaveCustomPrice = useCallback(
    (car: Car) => {
      const parsed = parseInt(customPriceInput.replace(/\s+/g, ''), 10);
      if (isNaN(parsed) || parsed <= 0) {
        Alert.alert('Ошибка цены', 'Введите корректную сумму в рублях.');
        return;
      }

      const baseCost = (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) + (car.repairSpent || 0);
      const analysis = getMarkupAnalysis(car, parsed, baseCost, level);

      if (parsed < analysis.minSellFloor) {
        Alert.alert('Слишком низкая цена!', `Цена не может быть ниже 40% гос. оценки (${analysis.minSellFloor.toLocaleString()} ₽).`);
        return;
      }

      const finalPrice = Math.min(parsed, analysis.maxAllowedRub);
      updateGarageCar(car.id, { customSellingPrice: finalPrice });
      setEditingPriceCarId(null);
      soundService.playTap();
      if (parsed > analysis.maxAllowedRub) {
        Alert.alert('Ограничение маржи', `Цена скорректирована до максимального лимита для вашего уровня: ${analysis.maxAllowedRub.toLocaleString()} ₽.`);
      }
    },
    [customPriceInput, level, updateGarageCar]
  );

  // Утилизация в металлолом
  const handleScrapCar = useCallback(
    (car: Car) => {
      if (!tryAcquireActionLock(350, 'scrap_action')) return;
      const currentVal = car.currentValue || car.marketValue || car.askingPrice;
      const scrapPrice = Math.max(8000, Math.round(currentVal * 0.30));

      if (car.reservedDeposit) {
        Alert.alert(
          '⚠️ АВТОМОБИЛЬ ПОД БРОНЬЮ!',
          `За «${car.fullName}» уже внесен задаток ${car.reservedDeposit.toLocaleString()} ₽ (${car.reservedBuyer || 'Покупатель'})!\n\nЕсли сдать авто на разборку, вы сорвете сделку и потеряете репутацию (-0.8).\n\nВсё равно утилизировать за ${scrapPrice.toLocaleString()} ₽?`,
          [
            { text: 'Отмена', style: 'cancel' },
            {
              text: 'Утилизировать и сорвать бронь',
              style: 'destructive',
              onPress: () => {
                const res = scrapGarageCar(car.id);
                if (res.success) {
                  soundService.playCash();
                  addCash(res.scrapPrice);
                  updateRep(-0.8);
                  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
                  addRecord('income', `Сдача на авторазборку (срыв брони): ${car.fullName}`, res.scrapPrice, 'car_sale', day, time);
                  Alert.alert('Утилизировано!', `Автомобиль сдан в металлолом за ${res.scrapPrice.toLocaleString()} ₽. Репутация понижена (-0.8). Место освобождено.`);
                }
              },
            },
          ]
        );
        return;
      }

      Alert.alert(
        'Сдать на металлолом 🚜',
        `Сдать «${car.fullName}» на авторазборку за 30% стоимости (${scrapPrice.toLocaleString()} ₽)?\n\nМашина будет списана, 1 место в гараже освободится.`,
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Сдать в металлолом',
            style: 'destructive',
            onPress: () => {
              const res = scrapGarageCar(car.id);
              if (res.success) {
                soundService.playCash();
                addCash(res.scrapPrice);
                const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
                addRecord('income', `Сдача на авторазборку: ${car.fullName}`, res.scrapPrice, 'car_sale', day, time);
                Alert.alert('Утилизировано!', `Выручено ${res.scrapPrice.toLocaleString()} ₽ наличными. Место в гараже свободно.`);
              }
            },
          },
        ]
      );
    },
    [scrapGarageCar, addCash, updateRep, addRecord, day, hour, minute]
  );

  return (
    <View className="flex-1 bg-slate-950">
      {/* Шапка гаража */}
      <View className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-3.5 shadow-lg">
        <View className="flex-row items-center justify-between mb-3">
          <TouchableOpacity
            onPress={onBack}
            className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center active:scale-95"
          >
            <Text className="text-white text-base font-bold">←</Text>
          </TouchableOpacity>

          <View className="items-center">
            <Text className="text-white font-black text-lg">🏠 Личный Гараж</Text>
            <Text className="text-xs text-slate-400">
              Вместимость:{' '}
              <Text className="text-emerald-400 font-bold font-mono">
                {garage.length} / {garageCapacity}
              </Text>{' '}
              авто
            </Text>
          </View>

          <View className="px-3 py-1 bg-emerald-950/80 border border-emerald-500/40 rounded-full">
            <Text className="text-emerald-300 font-bold font-mono text-xs">
              {cash.toLocaleString()} ₽
            </Text>
          </View>
        </View>

        {/* Фильтры */}
        <View className="flex-row space-x-1.5 mb-2">
          <TouchableOpacity
            onPress={() => setFilterType('all')}
            className={`flex-1 py-1.5 rounded-xl items-center ${
              filterType === 'all' ? 'bg-indigo-600' : 'bg-slate-800'
            }`}
          >
            <Text className="text-[11px] font-bold text-white">Все ({garage.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('listed')}
            className={`flex-1 py-1.5 rounded-xl items-center ${
              filterType === 'listed' ? 'bg-emerald-600' : 'bg-slate-800'
            }`}
          >
            <Text className="text-[11px] font-bold text-white">
              На продаже ({garage.filter((c) => Boolean(c.isListed)).length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('in_garage')}
            className={`flex-1 py-1.5 rounded-xl items-center ${
              filterType === 'in_garage' ? 'bg-slate-700' : 'bg-slate-800'
            }`}
          >
            <Text className="text-[11px] font-bold text-white">
              В цеху ({garage.filter((c) => !c.isListed).length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Сортировка */}
        <View className="flex-row justify-end items-center space-x-2">
          <Text className="text-[10px] text-slate-400 font-medium">Сортировка:</Text>
          <TouchableOpacity
            onPress={() => setSortBy('date_added')}
            className={`px-2 py-0.5 rounded-lg ${sortBy === 'date_added' ? 'bg-slate-700' : 'bg-slate-900'}`}
          >
            <Text className="text-[10px] text-slate-300">Дата</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy('price_desc')}
            className={`px-2 py-0.5 rounded-lg ${sortBy === 'price_desc' ? 'bg-slate-700' : 'bg-slate-900'}`}
          >
            <Text className="text-[10px] text-slate-300">Цена ↓</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy('brand')}
            className={`px-2 py-0.5 rounded-lg ${sortBy === 'brand' ? 'bg-slate-700' : 'bg-slate-900'}`}
          >
            <Text className="text-[10px] text-slate-300">Марка</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Список автомобилей */}
      <ScrollView className="flex-1 p-4 space-y-4" contentContainerStyle={{ paddingBottom: 40 }}>
        {displayedCars.length === 0 ? (
          <View className="py-20 items-center justify-center space-y-3">
            <Text className="text-4xl">🚗💨</Text>
            <Text className="text-white font-bold text-base">Гараж пуст</Text>
            <Text className="text-slate-400 text-xs text-center px-8">
              У вас пока нет купленных автомобилей в этом разделе. Отправляйтесь на «Авторынок» за новыми лотами!
            </Text>
          </View>
        ) : (
          displayedCars.map((car) => {
            const baseCost = (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) + (car.repairSpent || 0);
            const sellingPrice = car.customSellingPrice || car.currentValue || car.askingPrice;
            const analysis = getMarkupAnalysis(car, sellingPrice, baseCost, level);
            const hasCheckErrors = Boolean(car.obdErrors && car.obdErrors.length > 0);
            const hasMods = Boolean(car.mods?.hasSub || car.mods?.hasWheels || car.mods?.hasCoolPlate);

            return (
              <View
                key={car.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3"
              >
                {/* Шапка карточки и CarVector */}
                <View className="flex-row items-center space-x-3">
                  <View className="w-24 h-16 bg-slate-950/80 rounded-2xl p-1 items-center justify-center border border-slate-800">
                    <CarVector
                      svg={car.bodySvg || 'sedan'}
                      color={car.colorHex || '#3b82f6'}
                      width="100%"
                      height="100%"
                    />
                  </View>

                  <View className="flex-1">
                    <Text className="text-white font-black text-sm">{car.fullName}</Text>
                    <Text className="text-slate-400 text-[11px]">
                      {car.year} г. • {car.mileage?.toLocaleString()} км • {car.city || 'НСК'}
                    </Text>
                    <View className="flex-row items-center space-x-2 mt-1">
                      <Text className="text-slate-400 text-[10px]">
                        Себестоимость:{' '}
                        <Text className="text-slate-200 font-bold font-mono">
                          {baseCost.toLocaleString()} ₽
                        </Text>
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Бейджи статусов */}
                <View className="flex-row flex-wrap gap-1.5">
                  {car.isListed && (
                    <View className="px-2 py-0.5 bg-emerald-950 border border-emerald-500/80 rounded-lg flex-row items-center space-x-1">
                      <View className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <Text className="text-[10px] font-bold text-emerald-300">На продаже</Text>
                    </View>
                  )}

                  {car.reservedDeposit && (
                    <View className="px-2 py-0.5 bg-sky-950 border border-sky-500/80 rounded-lg">
                      <Text className="text-[10px] font-bold text-sky-300">
                        🔒 Бронь: {car.reservedBuyer || 'Клиент'} ({car.reservedDeposit.toLocaleString()} ₽)
                      </Text>
                    </View>
                  )}

                  {car.isOriginalServiced && (
                    <View className="px-2 py-0.5 bg-amber-950 border border-amber-500/80 rounded-lg">
                      <Text className="text-[10px] font-bold text-amber-300">⭐ Обслужен оригиналом</Text>
                    </View>
                  )}

                  {car.hasProCertificate && (
                    <View className="px-2 py-0.5 bg-purple-950 border border-purple-500/80 rounded-lg">
                      <Text className="text-[10px] font-bold text-purple-300">💎 PROS Сертификат</Text>
                    </View>
                  )}

                  {car.mods?.checkTaped && (
                    <View className="px-2 py-0.5 bg-yellow-950 border border-yellow-500/80 rounded-lg">
                      <Text className="text-[10px] font-bold text-yellow-300">⚠️ Чек заклеен</Text>
                    </View>
                  )}

                  {car.mods?.elmCleared && (
                    <View className="px-2 py-0.5 bg-orange-950 border border-orange-500/80 rounded-lg">
                      <Text className="text-[10px] font-bold text-orange-300">⚠️ ELM сброс</Text>
                    </View>
                  )}
                </View>

                {/* 1. Блок ценообразования лота */}
                <View className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-slate-400 text-xs font-medium">Цена продажи:</Text>
                    {editingPriceCarId === car.id ? (
                      <View className="flex-row items-center space-x-1.5">
                        <TextInput
                          value={customPriceInput}
                          onChangeText={setCustomPriceInput}
                          keyboardType="numeric"
                          placeholder="Цена ₽"
                          placeholderTextColor="#64748b"
                          className="bg-slate-900 border border-emerald-500/60 rounded-lg px-2.5 py-1 text-white font-mono text-xs w-28 text-right"
                        />
                        <TouchableOpacity
                          onPress={() => handleSaveCustomPrice(car)}
                          className="bg-emerald-600 px-2.5 py-1 rounded-lg"
                        >
                          <Text className="text-white font-bold text-xs">OK</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          setEditingPriceCarId(car.id);
                          setCustomPriceInput(String(sellingPrice));
                        }}
                        className="flex-row items-center space-x-1.5"
                      >
                        <Text className="text-emerald-400 font-mono font-black text-sm">
                          {sellingPrice.toLocaleString()} ₽
                        </Text>
                        <Text className="text-slate-500 text-xs">✏️</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View className="flex-row justify-between items-center">
                    <Text className="text-[10px] text-slate-400">
                      Навар: <Text className="text-slate-200 font-bold">{analysis.pct}%</Text>
                    </Text>
                    <Text className={`text-[10px] font-bold ${analysis.status === 'overpriced' ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {analysis.label}
                    </Text>
                  </View>

                  {/* Быстрые кнопки наценки */}
                  <View className="flex-row justify-between gap-1 pt-1">
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'cost')}
                      className="flex-1 py-1 bg-slate-900 border border-slate-800 rounded-lg items-center active:scale-95"
                    >
                      <Text className="text-[10px] text-slate-300 font-medium">В ноль</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'plus20')}
                      className="flex-1 py-1 bg-slate-900 border border-slate-800 rounded-lg items-center active:scale-95"
                    >
                      <Text className="text-[10px] text-emerald-400 font-medium">+20%</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'market')}
                      className="flex-1 py-1 bg-slate-900 border border-slate-800 rounded-lg items-center active:scale-95"
                    >
                      <Text className="text-[10px] text-sky-400 font-medium">Рынок</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'max')}
                      className="flex-1 py-1 bg-slate-900 border border-slate-800 rounded-lg items-center active:scale-95"
                    >
                      <Text className="text-[10px] text-amber-400 font-medium">Макс маржа</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* 2. Предпродажная подготовка: Check Engine */}
                {hasCheckErrors && (
                  <View className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-2xl space-y-2">
                    <View className="flex-row items-center space-x-1.5">
                      <Text className="text-rose-400 font-bold text-xs">⚠️ Горит Check Engine!</Text>
                      <Text className="text-slate-400 text-[10px] font-mono">
                        [{car.obdErrors?.[0]?.code || 'P0171'}]
                      </Text>
                    </View>

                    <View className="flex-row flex-wrap gap-1.5">
                      <TouchableOpacity
                        onPress={() => handleFixCheck(car, 'tape')}
                        className="flex-1 min-w-[45%] py-1.5 bg-slate-800 border border-yellow-500/50 rounded-xl items-center"
                      >
                        <Text className="text-[10px] font-bold text-yellow-300">🤐 Изолента (300 ₽)</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleFixCheck(car, 'elm')}
                        className="flex-1 min-w-[45%] py-1.5 bg-slate-800 border border-orange-500/50 rounded-xl items-center"
                      >
                        <Text className="text-[10px] font-bold text-orange-300">⚡ Сброс ELM (500 ₽)</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleFixCheck(car, 'analog')}
                        className="flex-1 min-w-[45%] py-1.5 bg-slate-800 border border-slate-700 rounded-xl items-center"
                      >
                        <Text className="text-[10px] font-bold text-slate-200">🔧 Аналог (гарантия)</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleFixCheck(car, 'original')}
                        className="flex-1 min-w-[45%] py-1.5 bg-amber-950 border border-amber-500/60 rounded-xl items-center"
                      >
                        <Text className="text-[10px] font-bold text-amber-300">⭐ Оригинал (+0.1 реп)</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* 3. Распил ништяков */}
                {hasMods && car.tier !== 'budget' && (
                  <View className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800 space-y-1.5">
                    <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      Распил допов (Король разборок):
                    </Text>
                    <View className="flex-row space-x-1.5">
                      {car.mods?.hasSub && (
                        <TouchableOpacity
                          onPress={() => handlePartOut(car, 'sub')}
                          className="flex-1 py-1.5 bg-slate-800 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-[10px] text-sky-300 font-bold">✂️ Сабвуфер</Text>
                        </TouchableOpacity>
                      )}
                      {car.mods?.hasWheels && (
                        <TouchableOpacity
                          onPress={() => handlePartOut(car, 'wheels')}
                          className="flex-1 py-1.5 bg-slate-800 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-[10px] text-sky-300 font-bold">✂️ Диски R17</Text>
                        </TouchableOpacity>
                      )}
                      {car.mods?.hasCoolPlate && (
                        <TouchableOpacity
                          onPress={() => handlePartOut(car, 'plate')}
                          className="flex-1 py-1.5 bg-slate-800 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-[10px] text-amber-300 font-bold">✂️ Гос. номер</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                )}

                {/* 4. Адаптация Launch PROS */}
                {!car.hasProCertificate && (
                  <TouchableOpacity
                    onPress={() => handleProCoding(car)}
                    className="w-full py-2 bg-purple-950/70 border border-purple-500/50 rounded-2xl items-center justify-center active:scale-95"
                  >
                    <Text className="text-purple-300 font-bold text-xs">
                      💻 Launch PROS: Адаптация и скрытые опции (+8..15%)
                    </Text>
                  </TouchableOpacity>
                )}

                {/* 5. Управление лотом: Продажа и Металлолом */}
                <View className="flex-row space-x-2 pt-1 border-t border-slate-800">
                  <TouchableOpacity
                    onPress={() => handleToggleListing(car.id)}
                    className={`flex-1 py-2.5 rounded-2xl items-center justify-center active:scale-95 ${
                      car.isListed ? 'bg-amber-600' : 'bg-emerald-600'
                    }`}
                  >
                    <Text className="text-white font-black text-xs">
                      {car.isListed ? 'Снять с продажи 🔒' : 'Выставить на продажу 📢'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleScrapCar(car)}
                    className="w-24 py-2.5 bg-rose-950/80 border border-rose-500/50 rounded-2xl items-center justify-center active:scale-95"
                  >
                    <Text className="text-rose-300 font-bold text-xs">Разборка 🚜</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};
