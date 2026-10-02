import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState, calculateGarageExpandCost, MAX_GARAGE_CAPACITY } from '../store/usePlayerStore';
import { useBankStore } from '../store/useBankStore';
import { EQUIP_PRICES } from '../constants/database';
import { soundService } from '../services/sound';
import { tryAcquireActionLock } from '../utils/actionLock';

export interface EquipmentScreenProps {
  onBack: () => void;
}

interface EquipmentItemConfig {
  category: 'gaugeTier' | 'obdTier' | 'garageTier';
  tier: number;
  name: string;
  desc: string;
  minLevel: number;
  icon: string;
  features: string[];
}

export const EquipmentScreen: React.FC<EquipmentScreenProps> = ({ onBack }) => {
  const {
    cash,
    level,
    equipment,
    day,
    hour,
    minute,
    garageCapacity,
    hasClaimedFreeGarageExpansion,
    paidGarageExpansionsCount,
    buyEquipment,
    expandGarage,
    claimFreeGarageSlot,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      level: state.level,
      equipment: state.equipment,
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      garageCapacity: state.garageCapacity,
      hasClaimedFreeGarageExpansion: state.hasClaimedFreeGarageExpansion,
      paidGarageExpansionsCount: state.paidGarageExpansionsCount,
      buyEquipment: state.buyEquipment,
      expandGarage: state.expandGarage,
      claimFreeGarageSlot: state.claimFreeGarageSlot,
    }))
  );

  const addRecord = useBankStore((state) => state.addRecord);

  // Стоимость следующего платного слота гаража (+6% за купленный слот, округление до сотен)
  const nextGarageSlotCost = useMemo(() => {
    return calculateGarageExpandCost(paidGarageExpansionsCount || 0);
  }, [paidGarageExpansionsCount]);

  // Конфигурация толщиномеров
  const gaugeConfigs: EquipmentItemConfig[] = [
    {
      category: 'gaugeTier',
      tier: 1,
      name: 'Цифровой толщиномер ЛКП',
      desc: 'Базовый прибор для замера шпакли и вторичных окрасов',
      minLevel: 1,
      icon: '📏',
      features: ['Замер зон ЛКП 0–1500 мкм', 'Открытие заказов на замер ЛКП', 'Точность ±15 мкм'],
    },
    {
      category: 'gaugeTier',
      tier: 2,
      name: 'УЗ-дефектоскоп «Коршун PRO»',
      desc: 'Профессиональный ультразвуковой толщиномер повышенной точности',
      minLevel: 3,
      icon: '🦅',
      features: ['Расширение зоны замера в 1.5 раза', 'Вскрытие строительной пены в порогах', 'Максимальный комфорт миниигры'],
    },
  ];

  // Конфигурация сканеров
  const obdConfigs: EquipmentItemConfig[] = [
    {
      category: 'obdTier',
      tier: 1,
      name: 'ELM 327 Bluetooth (Китай)',
      desc: 'Копеечный адаптер для базового сброса и чтения кодов ЭБУ',
      minLevel: 1,
      icon: '📟',
      features: ['Чтение основных кодов ошибок', 'Возможен риск фантомных сбоев', 'Временный сброс за 500 ₽'],
    },
    {
      category: 'obdTier',
      tier: 2,
      name: 'Launch VAS Дилер',
      desc: 'Надежный полупрофессиональный диагностический комбайн',
      minLevel: 2,
      icon: '💻',
      features: ['100% стабильное чтение всех блоков', 'Без ложных ошибок и помех', 'Открытие комплексных осмотров'],
    },
    {
      category: 'obdTier',
      tier: 3,
      name: 'LAUNCH X431 PROS',
      desc: 'Топовый флагман гильдии подборщиков и автоэлектриков',
      minLevel: 4,
      icon: '⚡',
      features: ['Чтение теневой памяти ЭБУ', 'Обнаружение скруток пробега и подушек SRS', 'Кодирование скрытых опций (+8..15% цены)'],
    },
  ];

  // Конфигурация мастерской
  const garageConfigs: EquipmentItemConfig[] = [
    {
      category: 'garageTier',
      tier: 1,
      name: 'Подъёмник и стапель',
      desc: 'Первая ступень собственной ремонтной зоны в гараже',
      minLevel: 2,
      icon: '🏗️',
      features: ['-25% к стоимости любого ремонта Check Engine', 'Ускоренное обслуживание авто'],
    },
    {
      category: 'garageTier',
      tier: 2,
      name: 'Инструмент PRO + компрессор',
      desc: 'Пневмолиния, специнструмент и профессиональные съемники',
      minLevel: 4,
      icon: '🔧',
      features: ['-50% к стоимости ремонта', 'Повышенный бонус к росту рыночной цены после ремонта'],
    },
    {
      category: 'garageTier',
      tier: 3,
      name: 'Моторный кран + пост сварки',
      desc: 'Полноценный цех капитального ремонта двигателей и геометрии',
      minLevel: 6,
      icon: '⚙️',
      features: ['Максимальная скидка на агрегатный ремонт', 'Достижение «Полный фарш цеха»'],
    },
  ];

  // Покупка прибора с учетом Trade-In и времени
  const handleBuyEquipment = (item: EquipmentItemConfig) => {
    if (!tryAcquireActionLock(350, 'buy_equip_press')) return;

    const currentTier = equipment[item.category] || 0;
    if (currentTier >= item.tier) {
      Alert.alert('Уже приобретено', 'Этот или более старший прибор уже в вашем арсенале.');
      return;
    }

    if (level < item.minLevel) {
      Alert.alert('Недостаточный уровень!', `Прибор доступен начиная с ${item.minLevel}-го уровня карьеры.`);
      return;
    }

    const basePrice = EQUIP_PRICES[item.category]?.[item.tier] || 0;
    let tradeInCredit = 0;

    // Расчет зачета старого прибора (50% от номинала)
    if (currentTier > 0) {
      const oldPrice = EQUIP_PRICES[item.category]?.[currentTier] || 0;
      tradeInCredit = Math.round(oldPrice * 0.50);
    }

    const finalCost = Math.max(0, basePrice - tradeInCredit);

    if (cash < finalCost) {
      Alert.alert('Недостаточно денег!', `Нужно ${finalCost.toLocaleString()} ₽ с учетом Trade-In.`);
      return;
    }

    const promptText = tradeInCredit > 0
      ? `Купить «${item.name}» за ${finalCost.toLocaleString()} ₽?\n(Trade-In старого прибора: -${tradeInCredit.toLocaleString()} ₽)`
      : `Купить «${item.name}» за ${finalCost.toLocaleString()} ₽?`;

    Alert.alert('Подтверждение покупки 🛒', promptText, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Купить',
        style: 'default',
        onPress: () => {
          const success = buyEquipment(item.category, item.tier, tradeInCredit);
          if (success) {
            soundService.playCash();
            const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            addRecord('expense', `Покупка: ${item.name}`, finalCost, 'equipment', day, time);
            Alert.alert(
              'Прибор доставлен! 📦',
              `«${item.name}» успешно добавлен в инвентарь! Потрачено 35 минут времени.`
            );
          }
        },
      },
    ]);
  };

  // Получение бесплатного слота
  const handleClaimFreeSlot = () => {
    if (!tryAcquireActionLock(350, 'claim_free_slot')) return;
    if (hasClaimedFreeGarageExpansion) return;

    claimFreeGarageSlot();
    soundService.playCash();
    Alert.alert('Поздравляем! 🎉', 'Бесплатное расширение гаража на +1 машиноместо активировано!');
  };

  // Покупка платного слота гаража
  const handleBuyGarageSlot = () => {
    if (!tryAcquireActionLock(350, 'buy_garage_slot')) return;

    if (garageCapacity >= 105) {
      Alert.alert('Максимальный лимит! 🏆', 'В вашем гараже уже 105 мест — достигнут абсолютный предел гильдии!');
      return;
    }

    if (cash < nextGarageSlotCost) {
      Alert.alert('Недостаточно средств', `Для покупки следующего места в гараже нужно ${nextGarageSlotCost.toLocaleString()} ₽.`);
      return;
    }

    Alert.alert(
      'Расширение гаража 🏗️',
      `Приобрести дополнительное машиноместо (будет ${garageCapacity + 1} мест) за ${nextGarageSlotCost.toLocaleString()} ₽?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Купить место',
          style: 'default',
          onPress: () => {
            const success = expandGarage(nextGarageSlotCost);
            if (success) {
              soundService.playCash();
              const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
              addRecord('expense', 'Расширение гаража (+1 место)', nextGarageSlotCost, 'garage', day, time);
              Alert.alert('Гараж расширен! 🏠', `Теперь в вашем распоряжении ${garageCapacity + 1} машиномест!`);
            }
          },
        },
      ]
    );
  };

  const renderItemCard = (item: EquipmentItemConfig) => {
    const currentTier = equipment[item.category] || 0;
    const isOwned = currentTier >= item.tier;
    const isLocked = level < item.minLevel;
    const basePrice = EQUIP_PRICES[item.category]?.[item.tier] || 0;

    let tradeInCredit = 0;
    if (currentTier > 0 && currentTier < item.tier) {
      const oldPrice = EQUIP_PRICES[item.category]?.[currentTier] || 0;
      tradeInCredit = Math.round(oldPrice * 0.50);
    }
    const finalPrice = Math.max(0, basePrice - tradeInCredit);

    return (
      <View
        key={`${item.category}_${item.tier}`}
        className={`bg-slate-900 border rounded-3xl p-4 shadow-xl space-y-3 ${
          isOwned
            ? 'border-emerald-500/50'
            : isLocked
            ? 'border-slate-800 opacity-60'
            : 'border-slate-800'
        }`}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center space-x-3">
            <View className="w-12 h-12 rounded-2xl bg-slate-950 items-center justify-center border border-slate-800">
              <Text className="text-2xl">{item.icon}</Text>
            </View>
            <View>
              <Text className="text-white font-black text-sm">{item.name}</Text>
              <Text className="text-slate-400 text-[11px]">
                Тир {item.tier} • Мин. ур. {item.minLevel}
              </Text>
            </View>
          </View>

          {isOwned ? (
            <View className="px-2.5 py-1 bg-emerald-950 border border-emerald-500/80 rounded-xl">
              <Text className="text-emerald-400 font-black text-xs">В НАЛИЧИИ ✓</Text>
            </View>
          ) : (
            <View className="items-end">
              <Text className="text-amber-400 font-mono font-black text-sm">
                {finalPrice.toLocaleString()} ₽
              </Text>
              {tradeInCredit > 0 && (
                <Text className="text-[10px] text-emerald-400 font-medium">
                  Trade-In -{tradeInCredit.toLocaleString()} ₽
                </Text>
              )}
            </View>
          )}
        </View>

        <Text className="text-slate-300 text-xs leading-relaxed">{item.desc}</Text>

        {/* Список фишек прибора */}
        <View className="bg-slate-950/70 p-2.5 rounded-2xl border border-slate-800/80 space-y-1">
          {item.features.map((feat, idx) => (
            <View key={idx} className="flex-row items-center space-x-1.5">
              <Text className="text-emerald-400 text-[10px]">✔</Text>
              <Text className="text-slate-400 text-[11px] font-medium">{feat}</Text>
            </View>
          ))}
        </View>

        {/* Кнопка покупки */}
        {!isOwned && (
          <TouchableOpacity
            disabled={isLocked}
            onPress={() => handleBuyEquipment(item)}
            className={`w-full py-2.5 rounded-2xl items-center justify-center active:scale-95 ${
              isLocked
                ? 'bg-slate-800'
                : 'bg-emerald-600 shadow'
            }`}
          >
            <Text className="text-white font-black text-xs">
              {isLocked
                ? `🔒 Доступно с ${item.minLevel} уровня`
                : `Купить за ${finalPrice.toLocaleString()} ₽`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-slate-950">
      {/* Шапка */}
      <View className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-3.5 shadow-lg flex-row items-center justify-between">
        <TouchableOpacity
          onPress={onBack}
          className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center active:scale-95"
        >
          <Text className="text-white text-base font-bold">←</Text>
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-white font-black text-lg">🛠️ Оборудование</Text>
          <Text className="text-xs text-slate-400">Приборы, мастерская и гараж</Text>
        </View>

        <View className="px-3 py-1 bg-emerald-950/80 border border-emerald-500/40 rounded-full">
          <Text className="text-emerald-300 font-bold font-mono text-xs">
            {cash.toLocaleString()} ₽
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 p-4 space-y-6" contentContainerStyle={{ paddingBottom: 50 }}>
        {/* Раздел 4: Расширение гаража */}
        <View className="space-y-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              🏠 Расширение автопарка (Лимит: 105)
            </Text>
            <Text className="text-emerald-400 font-mono font-bold text-xs">
              Мест: {garageCapacity} / 105
            </Text>
          </View>

          <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-xl">
            <View className="flex-row items-center space-x-3">
              <View className="w-12 h-12 rounded-2xl bg-slate-950 items-center justify-center border border-slate-800">
                <Text className="text-2xl">🏛️</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-black text-sm">Дополнительные машиноместа</Text>
                <Text className="text-slate-400 text-[11px]">
                  Позволяет хранить больше лотов для торговли и передержки
                </Text>
              </View>
            </View>

            {!hasClaimedFreeGarageExpansion ? (
              <TouchableOpacity
                onPress={handleClaimFreeSlot}
                className="w-full py-3 bg-indigo-600 rounded-2xl items-center justify-center active:scale-95 shadow"
              >
                <Text className="text-white font-black text-xs">
                  🎁 Забрать бесплатное +1 машиноместо
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                disabled={garageCapacity >= 105}
                onPress={handleBuyGarageSlot}
                className={`w-full py-3 rounded-2xl items-center justify-center active:scale-95 ${
                  garageCapacity >= 105 ? 'bg-slate-800' : 'bg-emerald-600 shadow'
                }`}
              >
                <Text className="text-white font-black text-xs">
                  {garageCapacity >= 105
                    ? '🏆 Достигнут максимум (105 мест)'
                    : `Купить +1 место (${nextGarageSlotCost.toLocaleString()} ₽)`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Раздел 1: Толщиномеры */}
        <View className="space-y-3">
          <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            1. Толщиномеры и дефектоскопы ЛКП
          </Text>
          {gaugeConfigs.map(renderItemCard)}
        </View>

        {/* Раздел 2: Автосканеры OBD */}
        <View className="space-y-3">
          <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            2. Диагностические сканеры ЭБУ
          </Text>
          {obdConfigs.map(renderItemCard)}
        </View>

        {/* Раздел 3: Цех мастерской */}
        <View className="space-y-3">
          <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            3. Цех мастерской и специнструмент
          </Text>
          {garageConfigs.map(renderItemCard)}
        </View>
      </ScrollView>
    </View>
  );
};
