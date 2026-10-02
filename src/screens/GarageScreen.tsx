import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { Car } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import {
  usePlayerStore,
  PlayerState,
  calculateGarageExpandCost,
  MAX_GARAGE_CAPACITY,
} from '../store/usePlayerStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { useBankStore } from '../store/useBankStore';
import { CarVector } from '../components/CarVector';
import { GarageCarDetail } from '../components/GarageCarDetail';
import { StarterQuestWidget } from '../components/StarterQuestWidget';
import { soundService } from '../services/sound';
import { getMarkupAnalysis } from '../utils/engine';
import { tryAcquireActionLock } from '../utils/actionLock';

export interface GarageScreenProps {
  onBack: () => void;
  onNavigate?: (screen: string) => void;
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

export const GarageScreen: React.FC<GarageScreenProps> = ({ onBack, onNavigate, onPushToast }) => {
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;

  const [filterType, setFilterType] = useState<'all' | 'listed' | 'in_garage'>('all');
  const [sortBy, setSortBy] = useState<'date_added' | 'price_desc' | 'brand'>('date_added');
  const [editingPriceCarId, setEditingPriceCarId] = useState<string | null>(null);
  const [customPriceInput, setCustomPriceInput] = useState<string>('');
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [modalCarId, setModalCarId] = useState<string | null>(null);

  // Встроенный неблокирующий тост-контроллер (устраняет Alert.alert)
  const [internalToast, setInternalToast] = useState<{ id: number; text: string; icon?: string; color?: string } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  } | null>(null);

  const showNotice = useCallback(
    (text: string, icon: string = 'ℹ️', color: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo' = 'sky') => {
      if (onPushToast) {
        onPushToast(text, icon, color);
      } else {
        setInternalToast({ id: Date.now(), text, icon, color });
      }
    },
    [onPushToast]
  );

  React.useEffect(() => {
    if (internalToast) {
      const timer = setTimeout(() => {
        setInternalToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [internalToast]);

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
    hasClaimedFreeGarageExpansion,
    paidGarageExpansionsCount,
    originalRepairsCount,
    addCash,
    spendCash,
    updateRep,
    addXP,
    checkAchievements,
    expandGarage,
    claimFreeGarageSlot,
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
      hasClaimedFreeGarageExpansion: state.hasClaimedFreeGarageExpansion,
      paidGarageExpansionsCount: state.paidGarageExpansionsCount,
      originalRepairsCount: state.originalRepairsCount,
      addCash: state.addCash,
      spendCash: state.spendCash,
      updateRep: state.updateRep,
      addXP: state.addXP,
      checkAchievements: state.checkAchievements,
      expandGarage: state.expandGarage,
      claimFreeGarageSlot: state.claimFreeGarageSlot,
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

  // Форматирование сумм с пробелами для аккуратного отображения
  const ruNumberFormatter = useMemo(() => new Intl.NumberFormat('ru-RU'), []);

  // Стоимость следующего платного слота (+6% за купленный слот, округление до сотен)
  const nextExpandCost = useMemo(() => {
    return calculateGarageExpandCost(paidGarageExpansionsCount || 0);
  }, [paidGarageExpansionsCount]);

  // Покупка / бесплатная активация слота гаража (строго до 105 мест)
  const handleExpandGarage = useCallback(() => {
    if (!tryAcquireActionLock(350, 'expand_garage_action')) return;

    if (garageCapacity >= MAX_GARAGE_CAPACITY) {
      showNotice('Достигнута максимальная вместимость гаража (105 мест)!', '⚠️', 'rose');
      return;
    }

    if (!hasClaimedFreeGarageExpansion) {
      const ok = claimFreeGarageSlot();
      if (ok) {
        soundService.playCash();
        const msg = `Вместимость увеличена до ${garageCapacity + 1} мест.`;
        showNotice(`Гараж расширен! ${msg}`, '🏠', 'emerald');
      }
      return;
    }

    const cost = nextExpandCost;
    if (cash < cost) {
      soundService.playBuzzer();
      const formattedCost = ruNumberFormatter.format(cost);
      const msg = `Нужно ${formattedCost} ₽ на покупку места в гараже.`;
      showNotice(`Недостаточно денег! ${msg}`, '❌', 'rose');
      return;
    }

    const ok = expandGarage(cost);
    if (ok) {
      soundService.playCash();
      const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      addRecord('expense', 'Расширение гаража (+1 место)', cost, 'garage', day, time);
      const msg = `Вместимость увеличена до ${garageCapacity + 1} мест!`;
      showNotice(`Гараж расширен! ${msg}`, '🏠', 'emerald');
    }
  }, [
    garageCapacity,
    hasClaimedFreeGarageExpansion,
    nextExpandCost,
    cash,
    hour,
    minute,
    day,
    expandGarage,
    claimFreeGarageSlot,
    addRecord,
    onPushToast,
    ruNumberFormatter,
  ]);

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
        showNotice(
          `Автомобиль забронирован! Внесен задаток ${car.reservedDeposit.toLocaleString()} ₽ (${car.reservedBuyer || 'Покупатель'}).`,
          '🛡️',
          'amber'
        );
        return;
      }

      toggleListed(carId);
      const nextState = !car.isListed;
      showNotice(
        nextState ? 'Выставлено на продажу! Покупатели начнут звонить.' : 'Снято с продажи. Звонки приостановлены.',
        nextState ? '📢' : '🔒',
        nextState ? 'sky' : 'amber'
      );
    },
    [garage, toggleListed]
  );

  // Снятие ништяков
  const handlePartOut = useCallback(
    (car: Car, itemKey: 'sub' | 'wheels' | 'plate') => {
      if (!tryAcquireActionLock(300, 'part_out_action')) return;
      if (car.tier === 'budget') {
        showNotice('С автомобилей бюджетного класса ништяки не распиливаются!', '🛡️', 'amber');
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

      setConfirmDialog({
        title: 'Распил ништяков ✂️',
        message: `Снять ${itemName} и продать на разборку? Это принесёт живые деньги, но снизит привлекательность авто для покупателей.`,
        confirmText: 'Снять и продать',
        isDestructive: true,
        onConfirm: () => {
          const res = partOutItem(car.id, itemKey, baseIncome, perks.dismantle || 0);
          if (res.success) {
            soundService.playCash();
            addCash(res.earned);
            addXP(15);
            const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            addRecord('income', `Распил допов [${itemKey}]: ${car.fullName}`, res.earned, 'part_out', day, time);
            checkAchievements();
            showNotice(`Ништяк снят и продан! Получено +${res.earned.toLocaleString()} ₽.`, '✂️', 'emerald');
          }
        },
      });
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
          showNotice('Нужно 300 ₽ на моток изоленты.', '❌', 'rose');
          return;
        }
        spendCash(300);
        tapeCheckEngine(car.id);
        usePlayerStore.getState().completeStarterQuestStep(2);
        soundService.playTap();
        addRecord('expense', `Изолента на приборку: ${car.fullName}`, 300, 'repair', day, time);
        showNotice('«Серый путь» 🤫 Чек заклеен черной изолентой за 300 ₽. Простодушные покупатели не заметят!', '🤫', 'amber');
        return;
      }

      if (method === 'elm') {
        if (cash < 500) {
          showNotice('Нужно 500 ₽ на сброс ошибок через адаптер.', '❌', 'rose');
          return;
        }
        spendCash(500);
        clearWithELM(car.id);
        usePlayerStore.getState().completeStarterQuestStep(2);
        soundService.playTap();
        addRecord('expense', `Сброс ошибок ЭБУ: ${car.fullName}`, 500, 'repair', day, time);
        showNotice('Сброс ЭБУ ⚡ Ошибки в памяти ЭБУ временно затерты за 500 ₽.', '⚡', 'amber');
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
        showNotice(res.error || 'Не удалось выполнить ремонт.', '⚠️', 'rose');
        return;
      }

      if (cash < res.cost) {
        showNotice(`Требуется ${res.cost.toLocaleString()} ₽ на ремонт.`, '❌', 'rose');
        return;
      }

      spendCash(res.cost);
      usePlayerStore.getState().completeStarterQuestStep(2);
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

      showNotice(
        isOriginal
          ? `Двигатель исправен! 🔧 Установлен оригинал (-${res.cost.toLocaleString()} ₽). Статус «Обслужен оригиналом»!`
          : `Двигатель исправен! 🔧 Установлен качественный аналог (-${res.cost.toLocaleString()} ₽).`,
        '🔧',
        'emerald'
      );
    },
    [cash, spendCash, tapeCheckEngine, clearWithELM, repairCheckEngine, equipment, perks, soundService, addXP, updateRep, addRecord, day, hour, minute, checkAchievements, originalRepairsCount]
  );

  // Кодирование Launch PROS
  const handleProCoding = useCallback(
    (car: Car) => {
      if (!tryAcquireActionLock(350, 'pro_coding_action')) return;
      if ((equipment.obdTier || 0) < 3) {
        showNotice('Для адаптации опций требуется сканер Launch PROS (Тир 3).', '🔌', 'amber');
        return;
      }

      const res = applyProCoding(car.id, equipment.obdTier || 0, perks.it_diagnostic || 0);
      if (!res.success) {
        showNotice(res.error || 'Кодирование невозможно.', '⚠️', 'rose');
        return;
      }

      soundService.playCash();
      addXP(40);
      checkAchievements('ecu_hacker');
      showNotice(`PROS Адаптация: стоимость выросла на +${res.bonus.toLocaleString()} ₽!`, '💻', 'emerald');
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
        showNotice('Введите корректную сумму в рублях.', '⚠️', 'rose');
        return;
      }

      const baseCost = (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) + (car.repairSpent || 0);
      const analysis = getMarkupAnalysis(car, parsed, baseCost, level);

      if (parsed < analysis.minSellFloor) {
        showNotice(`Цена не может быть ниже 40% гос. оценки (${analysis.minSellFloor.toLocaleString()} ₽).`, '⚠️', 'amber');
        return;
      }

      const finalPrice = Math.min(parsed, analysis.maxAllowedRub);
      updateGarageCar(car.id, { customSellingPrice: finalPrice });
      setEditingPriceCarId(null);
      soundService.playTap();
      if (parsed > analysis.maxAllowedRub) {
        showNotice(`Цена скорректирована до лимита уровня: ${analysis.maxAllowedRub.toLocaleString()} ₽.`, 'ℹ️', 'amber');
      } else {
        showNotice(`Цена обновлена: ${finalPrice.toLocaleString()} ₽`, '💰', 'emerald');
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
        setConfirmDialog({
          title: '⚠️ АВТОМОБИЛЬ ПОД БРОНЬЮ!',
          message: `За «${car.fullName}» уже внесен задаток ${car.reservedDeposit.toLocaleString()} ₽ (${car.reservedBuyer || 'Покупатель'})!\n\nСрыв брони снизит репутацию (-0.8). Всё равно утилизировать за ${scrapPrice.toLocaleString()} ₽?`,
          confirmText: 'Сорвать бронь и сдать',
          isDestructive: true,
          onConfirm: () => {
            const res = scrapGarageCar(car.id);
            if (res.success) {
              soundService.playCash();
              addCash(res.scrapPrice);
              updateRep(-0.8);
              const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
              addRecord('income', `Сдача на авторазборку (срыв брони): ${car.fullName}`, res.scrapPrice, 'car_sale', day, time);
              showNotice(`Автомобиль сдан в металлолом за ${res.scrapPrice.toLocaleString()} ₽. Место освобождено.`, '🚜', 'rose');
            }
          },
        });
        return;
      }

      setConfirmDialog({
        title: 'Сдать на металлолом 🚜',
        message: `Сдать «${car.fullName}» на авторазборку за 30% стоимости (${scrapPrice.toLocaleString()} ₽)?\n\nМашина будет списана, 1 место в гараже освободится.`,
        confirmText: 'Сдать в металлолом',
        isDestructive: true,
        onConfirm: () => {
          const res = scrapGarageCar(car.id);
          if (res.success) {
            soundService.playCash();
            addCash(res.scrapPrice);
            const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            addRecord('income', `Сдача на авторазборку: ${car.fullName}`, res.scrapPrice, 'car_sale', day, time);
            showNotice(`Выручено ${res.scrapPrice.toLocaleString()} ₽ наличными. Место в гараже свободно.`, '🚜', 'emerald');
          }
        },
      });
    },
    [scrapGarageCar, addCash, updateRep, addRecord, day, hour, minute, showNotice]
  );

  // Устранение Check Engine с адаптером типов
  const handleRepairCheckEngine = useCallback(
    (car: Car, type: 'original' | 'duplicate' | 'tape' | 'elm') => {
      if (type === 'duplicate') {
        handleFixCheck(car, 'analog');
      } else {
        handleFixCheck(car, type);
      }
    },
    [handleFixCheck]
  );

  // Изменение цены из верстака
  const handlePriceChange = useCallback(
    (carId: string, priceStr: string) => {
      const car = garage.find((c) => c.id === carId);
      if (!car) return;
      const parsed = parseInt(priceStr.replace(/\s+/g, ''), 10);
      if (isNaN(parsed) || parsed <= 0) return;
      const baseCost = (car.buyPrice || Math.round((car.currentValue || 50000) * 0.85)) + (car.repairSpent || 0);
      const analysis = getMarkupAnalysis(car, parsed, baseCost, level);
      const finalPrice = Math.min(parsed, analysis.maxAllowedRub);
      updateGarageCar(car.id, { customSellingPrice: finalPrice });
      soundService.playTap();
    },
    [garage, level, updateGarageCar]
  );

  // Выбранный автомобиль для детального верстака
  const activeCar = useMemo(() => {
    if (selectedCarId) {
      const found = garage.find((c) => c.id === selectedCarId);
      if (found) return found;
    }
    return displayedCars[0] || garage[0] || null;
  }, [selectedCarId, garage, displayedCars]);

  // Выбранный автомобиль для модального окна досье на узких экранах
  const modalCar = useMemo(() => {
    return modalCarId ? garage.find((c) => c.id === modalCarId) || null : null;
  }, [modalCarId, garage]);

  // Представление списка гаража (левая колонка на десктопе, полный экран на мобильных)
  const garageListView = (
    <View className="flex-1 bg-slate-950 flex-col">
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

        {/* Панель покупки слота гаража (баланс +6%, лимит 105 мест) */}
        <View className="mb-2.5 bg-slate-950/70 border border-slate-800/80 rounded-2xl p-2.5 flex-row items-center justify-between shadow-sm">
          <View className="flex-1 mr-2">
            <Text className="text-[11px] font-bold text-slate-200">
              Слоты гаража ({garageCapacity}/105)
            </Text>
            <Text className="text-[10px] text-slate-400">
              {garageCapacity >= MAX_GARAGE_CAPACITY
                ? 'Достигнута максимальная вместимость'
                : !hasClaimedFreeGarageExpansion
                ? 'Бесплатное бонусное расширение'
                : 'Шаг удорожания слота: +6%'}
            </Text>
          </View>
          <TouchableOpacity
            disabled={garageCapacity >= MAX_GARAGE_CAPACITY}
            onPress={handleExpandGarage}
            className={`px-3 py-2 rounded-xl flex-row items-center space-x-1.5 active:scale-95 ${
              garageCapacity >= MAX_GARAGE_CAPACITY
                ? 'bg-slate-800 border border-slate-700/50'
                : 'bg-emerald-600 shadow'
            }`}
          >
            <Text
              className={`font-black text-xs ${
                garageCapacity >= MAX_GARAGE_CAPACITY ? 'text-slate-500' : 'text-white'
              }`}
            >
              {garageCapacity >= MAX_GARAGE_CAPACITY
                ? 'Гараж полон (105/105)'
                : !hasClaimedFreeGarageExpansion
                ? '+1 место (Бесплатно)'
                : `+1 место (${ruNumberFormatter.format(nextExpandCost)} ₽)`}
            </Text>
          </TouchableOpacity>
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
      <ScrollView className="flex-1 p-3 space-y-3" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Виджет стартовых заданий «Курс молодого перекупа» */}
        <StarterQuestWidget onPushToast={onPushToast} />

        {/* Индикатор направления: перед авто (фары) слева, зад (стопы) справа */}
        <View className="px-3 py-1.5 bg-slate-950/90 rounded-xl border border-slate-800/80 flex-row items-center justify-between shadow-sm mb-1">
          <Text className="text-[10px] font-black text-sky-400">
            ← ПЕРЕД АВТО (ФАРЫ)
          </Text>
          <Text className="text-[8px] font-mono text-amber-400 font-bold uppercase tracking-wider">
            Автопарк гаража
          </Text>
          <Text className="text-[10px] font-black text-rose-400">
            ЗАД АВТО (СТОП-ОГНИ) →
          </Text>
        </View>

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
            const isSelected = activeCar?.id === car.id;

            // Компактная карточка выбора для широких экранов
            if (isWideScreen) {
              return (
                <TouchableOpacity
                  key={car.id}
                  onPress={() => {
                    setSelectedCarId(car.id);
                    soundService.playTap();
                  }}
                  activeOpacity={0.85}
                  className={`p-3 rounded-2xl border transition ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-400 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <View className="flex-row items-center space-x-3">
                    <View className="w-20 h-14 bg-slate-950/80 rounded-xl p-1 items-center justify-center border border-slate-800">
                      <CarVector
                        car={car}
                        svg={car.bodySvg || 'sedan'}
                        color={car.colorHex || '#3b82f6'}
                        width="100%"
                        height="100%"
                        showDirectionHint={false}
                      />
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-white font-black text-xs" numberOfLines={1}>
                          {car.fullName}
                        </Text>
                        {isSelected && (
                          <View className="w-2 h-2 rounded-full bg-amber-400" />
                        )}
                      </View>
                      <Text className="text-slate-400 text-[10px]">
                        {car.year} г. • {car.mileage?.toLocaleString()} км • {car.city || 'НСК'}
                      </Text>
                      <View className="flex-row items-center justify-between mt-1">
                        <Text className="text-emerald-400 font-mono font-bold text-xs">
                          {sellingPrice.toLocaleString()} ₽
                        </Text>
                        <Text className="text-slate-400 text-[10px]">
                          Себест: <Text className="text-slate-200 font-mono">{baseCost.toLocaleString()} ₽</Text>
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Бейджи статусов для карточки в каталоге */}
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {car.isListed ? (
                      <View className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-500/60 rounded flex-row items-center space-x-1">
                        <View className="w-1 h-1 rounded-full bg-emerald-400" />
                        <Text className="text-[9px] font-bold text-emerald-300">На продаже</Text>
                      </View>
                    ) : (
                      <View className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded">
                        <Text className="text-[9px] font-bold text-slate-400">В цеху</Text>
                      </View>
                    )}

                    {car.reservedDeposit && (
                      <View className="px-1.5 py-0.5 bg-sky-950 border border-sky-500/60 rounded">
                        <Text className="text-[9px] font-bold text-sky-300">🔒 Бронь</Text>
                      </View>
                    )}

                    {car.isOriginalServiced && (
                      <View className="px-1.5 py-0.5 bg-amber-950 border border-amber-500/60 rounded">
                        <Text className="text-[9px] font-bold text-amber-300">⭐ Оригинал</Text>
                      </View>
                    )}

                    {car.hasProCertificate && (
                      <View className="px-1.5 py-0.5 bg-purple-950 border border-purple-500/60 rounded">
                        <Text className="text-[9px] font-bold text-purple-300">💎 PROS</Text>
                      </View>
                    )}

                    {hasCheckErrors && (
                      <View className="px-1.5 py-0.5 bg-rose-950 border border-rose-500/60 rounded">
                        <Text className="text-[9px] font-bold text-rose-300">⚠️ Check</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            }

            // Мобильный вариант со встроенными элементами управления
            return (
              <View
                key={car.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3"
              >
                {/* Шапка карточки и CarVector */}
                <View className="flex-row items-center space-x-3">
                  <View className="w-24 h-16 bg-slate-950/80 rounded-2xl p-1 items-center justify-center border border-slate-800">
                    <CarVector
                      car={car}
                      svg={car.bodySvg || 'sedan'}
                      color={car.colorHex || '#3b82f6'}
                      width="100%"
                      height="100%"
                      showDirectionHint={false}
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
                  <View className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full pt-1">
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'cost')}
                      className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-900 border border-slate-800 rounded-lg items-center justify-center"
                    >
                      <Text className="text-slate-300 text-xs font-semibold leading-none text-center">Себест.</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'plus20')}
                      className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-900 border border-slate-800 rounded-lg items-center justify-center"
                    >
                      <Text className="text-emerald-400 text-xs font-semibold leading-none text-center">+20% покупки</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'market')}
                      className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-900 border border-slate-800 rounded-lg items-center justify-center"
                    >
                      <Text className="text-sky-400 text-xs font-semibold leading-none text-center">Рынок</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleQuickMarkup(car, 'max')}
                      className="min-h-[38px] py-2 px-2.5 active:scale-95 transition-transform bg-slate-900 border border-slate-800 rounded-lg items-center justify-center"
                    >
                      <Text className="text-amber-400 text-xs font-semibold leading-none text-center">Макс. цена</Text>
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

                {/* 6. Кнопка "Об авто / Полный отчёт и верстак" (открывает досье 3 скрина в узком режиме) */}
                <TouchableOpacity
                  onPress={() => {
                    setSelectedCarId(car.id);
                    setModalCarId(car.id);
                    soundService.playTap();
                  }}
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500/15 via-indigo-600/20 to-sky-500/15 border border-amber-500/40 rounded-2xl items-center justify-center flex-row space-x-2 active:scale-95 shadow-sm"
                >
                  <Text className="text-amber-400 font-bold text-xs">📋</Text>
                  <Text className="text-amber-300 font-black text-xs">Об авто / Полный отчёт и верстак</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );

  // Режим планшетов и широких экранов (Master-Detail)
  if (isWideScreen) {
    return (
      <View className="flex-1 flex-row bg-slate-950">
        {/* Левая колонка: каталог личного гаража */}
        <View className="w-[390px] xl:w-[420px] border-r border-slate-800/80 bg-slate-950 flex-col">
          {garageListView}
        </View>

        {/* Правая колонка: детальный верстак и досье автомобиля */}
        {activeCar ? (
          <GarageCarDetail
            car={activeCar}
            playerLevel={level}
            playerEquipment={equipment}
            onToggleListed={handleToggleListing}
            onQuickMarkup={handleQuickMarkup}
            onPriceChange={handlePriceChange}
            onPartOut={(car, itemType) => handlePartOut(car, itemType)}
            onRepairCheckEngine={handleRepairCheckEngine}
            onProCoding={handleProCoding}
            onScrapCar={handleScrapCar}
            onInspect={onNavigate ? () => onNavigate('inspect') : undefined}
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-slate-950/40 p-8">
            <Text className="text-4xl mb-3">🚗</Text>
            <Text className="text-white font-bold text-base mb-1">
              Гараж пуст
            </Text>
            <Text className="text-slate-400 text-xs text-center">
              Купите автомобили на авторынке, чтобы они появились в вашем личном гараже
            </Text>
          </View>
        )}
      </View>
    );
  }

  // Мобильный режим: обычный список гаража + модальное окно детального досье
  return (
    <View className="flex-1 bg-slate-950">
      {garageListView}

      {modalCar && (
        <Modal
          visible={Boolean(modalCar)}
          animationType="slide"
          onRequestClose={() => setModalCarId(null)}
        >
          <View className="flex-1 bg-slate-950">
            <View className="p-3 bg-slate-900 border-b border-slate-800 flex-row justify-between items-center pt-12">
              <TouchableOpacity
                onPress={() => setModalCarId(null)}
                className="px-3 py-1.5 bg-slate-800 rounded-xl"
              >
                <Text className="text-white font-bold text-xs">← Назад в гараж</Text>
              </TouchableOpacity>
              <Text className="text-white font-black text-xs truncate px-2">{modalCar.fullName}</Text>
              <TouchableOpacity
                onPress={() => setModalCarId(null)}
                className="w-8 h-8 rounded-full bg-slate-800 items-center justify-center"
              >
                <Text className="text-white text-xs font-bold">✕</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-1">
              <GarageCarDetail
                car={modalCar}
                playerLevel={level}
                playerEquipment={equipment}
                onToggleListed={handleToggleListing}
                onQuickMarkup={handleQuickMarkup}
                onPriceChange={handlePriceChange}
                onPartOut={(car, itemType) => handlePartOut(car, itemType)}
                onRepairCheckEngine={handleRepairCheckEngine}
                onProCoding={handleProCoding}
                onScrapCar={(car) => {
                  setModalCarId(null);
                  handleScrapCar(car);
                }}
                onInspect={onNavigate ? () => {
                  setModalCarId(null);
                  onNavigate('inspect');
                } : undefined}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Встроенный тост-контроллер (non-blocking notification) */}
      {internalToast && (
        <View className="absolute top-12 left-4 right-4 z-50 flex-row items-center bg-slate-900/95 border border-slate-700 px-4 py-3 rounded-2xl shadow-2xl">
          <Text className="text-xl mr-3">{internalToast.icon || 'ℹ️'}</Text>
          <Text className="text-xs text-slate-100 font-medium flex-1">{internalToast.text}</Text>
          <TouchableOpacity onPress={() => setInternalToast(null)} className="p-1">
            <Text className="text-slate-400 font-bold text-xs">✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Встроенный диалог подтверждения вместо нативного Alert.alert */}
      {confirmDialog && (
        <Modal transparent animationType="fade" visible={Boolean(confirmDialog)}>
          <View className="flex-1 bg-black/75 justify-center items-center p-5">
            <View className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl">
              <Text className="text-base font-bold text-white mb-2 text-center">{confirmDialog.title}</Text>
              <Text className="text-xs text-slate-300 leading-relaxed mb-5 text-center">{confirmDialog.message}</Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setConfirmDialog(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-800 border border-slate-700 items-center"
                >
                  <Text className="text-xs font-bold text-slate-300">{confirmDialog.cancelText || 'Отмена'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    const action = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    action();
                  }}
                  className={`flex-1 py-3 rounded-xl items-center ${
                    confirmDialog.isDestructive ? 'bg-rose-600' : 'bg-amber-500'
                  }`}
                >
                  <Text className="text-xs font-bold text-white">{confirmDialog.confirmText}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};
