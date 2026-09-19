import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useContractStore } from '../store/useContractStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useBankStore, BankState } from '../store/useBankStore';
import { useMarketStore } from '../store/useMarketStore';
import { soundService } from '../services/sound';
import { Contract, Car } from '../types/game';

export interface ContractsScreenProps {
  onBack: () => void;
  onNavigate: (screen: string) => void;
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

const STYLE_INFO: Record<
  string,
  { label: string; icon: string; desc: string; badgeColor: string; textColor: string }
> = {
  urgent: {
    label: 'Срочный подбор',
    icon: '⚡',
    desc: 'Машина нужна прямо сейчас. Клиент не торгуется, но время ограничено.',
    badgeColor: 'bg-rose-950/80 border-rose-600/80',
    textColor: 'text-rose-400',
  },
  family: {
    label: 'Семейный автомобиль',
    icon: '👨‍👩‍👧',
    desc: 'Важна безопасность, чистая история и просторный кузов без сюрпризов.',
    badgeColor: 'bg-sky-950/80 border-sky-600/80',
    textColor: 'text-sky-400',
  },
  first_car: {
    label: 'Первая машина',
    icon: '🔰',
    desc: 'Клиент боится скрытых долгов и поломок. Нужен честный авто в бюджет.',
    badgeColor: 'bg-emerald-950/80 border-emerald-600/80',
    textColor: 'text-emerald-400',
  },
  workhorse: {
    label: 'Рабочая лошадка',
    icon: '🔨',
    desc: 'Главное — чтобы ехала каждый день. Косметика не важна, мотор должен жить.',
    badgeColor: 'bg-amber-950/80 border-amber-600/80',
    textColor: 'text-amber-400',
  },
  patsan: {
    label: 'Пацанский снаряд',
    icon: '🔥',
    desc: 'Диски, музыка, вид и характер. Машина должна привлекать взгляды на улице.',
    badgeColor: 'bg-purple-950/80 border-purple-600/80',
    textColor: 'text-purple-400',
  },
  comfort: {
    label: 'Комфорт и надёжность',
    icon: '🛋️',
    desc: 'Тихий салон, проверенная связка агрегатов и минимум вложений после покупки.',
    badgeColor: 'bg-indigo-950/80 border-indigo-600/80',
    textColor: 'text-indigo-400',
  },
};

export const ContractsScreen: React.FC<ContractsScreenProps> = ({
  onBack,
  onNavigate,
  onPushToast,
}) => {
  const { contracts, initContractsIfNeeded, refreshContracts, completeContract } = useContractStore();

  const { garage, removeCarFromGarage } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      removeCarFromGarage: state.removeCarFromGarage,
    }))
  );

  const {
    day,
    hour,
    minute,
    contractsCompleted,
    addCash,
    addXP,
    incrementContractsCompleted,
    checkAchievements,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      contractsCompleted: state.contractsCompleted,
      addCash: state.addCash,
      addXP: state.addXP,
      incrementContractsCompleted: state.incrementContractsCompleted,
      checkAchievements: state.checkAchievements,
    }))
  );

  const addRecord = useBankStore((state: BankState) => state.addRecord);

  // Модальное окно выбора машины из гаража под контракт
  const [targetContract, setTargetContract] = useState<Contract | null>(null);

  useEffect(() => {
    initContractsIfNeeded();
  }, [initContractsIfNeeded]);

  const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  // Переход на рынок с фильтрацией под искомую модель
  const handleSearchOnMarket = useCallback(
    (contract: Contract) => {
      soundService.playTap();
      useMarketStore.getState().setFilter('all');
      onNavigate('market');
      onPushToast?.(`Ищите в поиске рынка: «${contract.targetSearch || contract.targetMake}»`, '🔍', 'sky');
    },
    [onNavigate, onPushToast]
  );

  // Обновление списка контрактов
  const handleRefreshDatabase = useCallback(() => {
    soundService.playTap();
    refreshContracts();
    onPushToast?.('Клиентская база заказов обновлена!', '🔄', 'sky');
  }, [refreshContracts, onPushToast]);

  // Проверка совпадения автомобиля с условиями контракта
  const checkCarCompatibility = useCallback((car: Car, contract: Contract) => {
    const makeMatch =
      car.make.toLowerCase().includes(contract.targetMake.toLowerCase()) ||
      contract.targetMake.toLowerCase().includes(car.make.toLowerCase()) ||
      car.fullName.toLowerCase().includes(contract.targetMake.toLowerCase());

    const modelMatch =
      car.model.toLowerCase().includes(contract.targetModel.toLowerCase()) ||
      contract.targetModel.toLowerCase().includes(car.model.toLowerCase()) ||
      car.fullName.toLowerCase().includes(contract.targetModel.toLowerCase());

    const isMatch = makeMatch && modelMatch;
    const carPrice = car.customSellingPrice || car.currentValue || car.askingPrice;
    const isBudgetOk = carPrice <= contract.budget;

    return { isMatch, isBudgetOk, carPrice };
  }, []);

  // Передача автомобиля клиенту
  const handleDeliverCar = useCallback(
    (car: Car, contract: Contract) => {
      const { isMatch, isBudgetOk, carPrice } = checkCarCompatibility(car, contract);

      if (!isMatch) {
        soundService.playBuzzer?.();
        Alert.alert(
          'Не та модель!',
          `Клиент заказывал «${contract.target}», а вы предлагаете «${car.fullName}».`
        );
        return;
      }

      if (!isBudgetOk) {
        soundService.playBuzzer?.();
        Alert.alert(
          'Превышен бюджет!',
          `Стоимость авто (${carPrice.toLocaleString()} ₽) превышает бюджет клиента (${contract.budget.toLocaleString()} ₽).`
        );
        return;
      }

      // Дополнительная проверка строгих клиентов на криминал / дефекты
      if (contract.clientStyle === 'careful' || contract.clientStyle === 'premium') {
        const isCriminal = car.hidden?.hasLegalBan || car.hidden?.hasVinMismatch || car.hidden?.towerVinAltered;
        if (isCriminal) {
          soundService.playBuzzer?.();
          Alert.alert(
            'Отказ клиента!',
            `Клиент «${contract.client}» проверил базы: у автомобиля обнаружены юридические ограничения или вварка VIN! Сделка отклонена.`
          );
          return;
        }
      }

      const payout = Math.min(carPrice, contract.budget) + contract.reward;

      Alert.alert(
        'Подтверждение сдачи авто',
        `Клиент «${contract.client}» готов выкупить «${car.fullName}»:\n\n` +
          `• Стоимость авто: ${carPrice.toLocaleString()} ₽\n` +
          `• Премия за подбор: +${contract.reward.toLocaleString()} ₽\n\n` +
          `Итого к выплате: ${payout.toLocaleString()} ₽\n\nСдать автомобиль?`,
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Сдать заказ',
            style: 'default',
            onPress: () => {
              addCash(payout);
              addXP(60);
              removeCarFromGarage(car.id);
              completeContract(contract.id);
              incrementContractsCompleted();

              addRecord(
                'income',
                `Автоподбор «${contract.target}» для ${contract.client}`,
                payout,
                'contract',
                day,
                timeStr
              );

              soundService.playCash();
              soundService.playSuccess?.();

              setTargetContract(null);
              onPushToast?.(
                `🎉 Заказ закрыт! Получено +${payout.toLocaleString()} ₽ (+${contract.reward.toLocaleString()} ₽ гонорар)`,
                '🤝',
                'emerald'
              );

              // Проверка достижения гильдии подборщиков (5 заказов)
              const unlocked = checkAchievements('guild_master');
              if (unlocked && unlocked.length > 0) {
                onPushToast?.(
                  `🏆 Достижение: «${unlocked[0].title}»! +${unlocked[0].reward.toLocaleString()} ₽`,
                  '🏆',
                  'amber'
                );
              }
            },
          },
        ]
      );
    },
    [
      checkCarCompatibility,
      addCash,
      addXP,
      removeCarFromGarage,
      completeContract,
      incrementContractsCompleted,
      addRecord,
      checkAchievements,
      day,
      timeStr,
      onPushToast,
    ]
  );

  return (
    <View className="flex-1 bg-slate-950 p-4">
      {/* Шапка */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center space-x-3">
          <TouchableOpacity
            onPress={onBack}
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 items-center justify-center active:scale-95"
          >
            <Text className="text-sky-400 font-bold text-sm">←</Text>
          </TouchableOpacity>
          <View className="ml-2">
            <Text className="text-white font-black text-lg">📋 Автоподбор</Text>
            <Text className="text-slate-400 text-[10px]">
              Биржа индивидуальных заказов под ключ
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleRefreshDatabase}
          className="bg-purple-950 border border-purple-500/40 px-3 py-1.5 rounded-xl flex-row items-center active:scale-95"
        >
          <Text className="text-purple-300 font-black text-[10px] uppercase mr-1">
            🔄 Обновить
          </Text>
        </TouchableOpacity>
      </View>

      {/* Верхний счетчик закрытых заказов */}
      <View className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 mb-4 flex-row items-center justify-between shadow-md">
        <View className="flex-row items-center space-x-3">
          <View className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 items-center justify-center">
            <Text className="text-xl">🏆</Text>
          </View>
          <View className="ml-2">
            <Text className="text-white font-black text-xs">
              Успешно сдано контрактов
            </Text>
            <Text className="text-slate-400 text-[10px]">
              {contractsCompleted >= 5
                ? '⭐ Мастер гильдии автоподбора'
                : `До ачивки «Гильдмастер»: ещё ${Math.max(0, 5 - contractsCompleted)} зак.`}
            </Text>
          </View>
        </View>

        <View className="bg-purple-950/80 border border-purple-500/40 px-3 py-1 rounded-xl">
          <Text className="text-purple-300 font-mono font-black text-sm">
            {contractsCompleted} ✓
          </Text>
        </View>
      </View>

      {/* Список активных контрактов */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2 px-1">
          Активные заявки клиентов ({contracts.length})
        </Text>

        {contracts.length === 0 ? (
          <View className="items-center justify-center p-8 bg-slate-900/50 rounded-2xl border border-slate-800">
            <Text className="text-4xl mb-2">📭</Text>
            <Text className="text-white font-bold text-sm">Нет доступных контрактов</Text>
            <TouchableOpacity
              onPress={handleRefreshDatabase}
              className="mt-3 px-4 py-2 bg-purple-600 rounded-xl"
            >
              <Text className="text-white font-bold text-xs">Загрузить заявки</Text>
            </TouchableOpacity>
          </View>
        ) : (
          contracts.map((contract) => {
            const style = STYLE_INFO[contract.clientStyle] || STYLE_INFO.urgent;
            const isDone = contract.done;

            return (
              <View
                key={contract.id}
                className={`bg-slate-900 border rounded-2xl p-4 mb-3 shadow-md ${
                  isDone ? 'border-emerald-500/30 opacity-75' : 'border-slate-800'
                }`}
              >
                {/* Верхняя плашка клиента */}
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-8 h-8 rounded-lg bg-slate-800 items-center justify-center mr-2.5 border border-slate-700/60">
                      <Text className="text-base">{style.icon}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-bold text-xs" numberOfLines={1}>
                        {contract.client}
                      </Text>
                      <Text className={`text-[10px] font-bold ${style.textColor}`}>
                        {style.label}
                      </Text>
                    </View>
                  </View>

                  {isDone ? (
                    <View className="bg-emerald-950 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">
                      <Text className="text-emerald-400 font-bold text-[10px]">
                        ✓ СДАН
                      </Text>
                    </View>
                  ) : (
                    <View className="bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                      <Text className="text-amber-400 font-mono font-bold text-[10px]">
                        +60 XP
                      </Text>
                    </View>
                  )}
                </View>

                {/* Целевой автомобиль и бюджет */}
                <View className="bg-slate-950/70 rounded-xl p-3 mb-3 space-y-1.5">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-slate-400 text-xs">Ищет:</Text>
                    <Text className="text-sky-300 font-black text-sm">
                      {contract.target}
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center">
                    <Text className="text-slate-400 text-xs">Бюджет авто:</Text>
                    <Text className="text-emerald-400 font-mono font-bold text-xs">
                      до {contract.budget.toLocaleString()} ₽
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center">
                    <Text className="text-slate-400 text-xs">Гонорар за подбор:</Text>
                    <Text className="text-amber-300 font-mono font-black text-xs">
                      +{contract.reward.toLocaleString()} ₽
                    </Text>
                  </View>

                  <Text className="text-slate-400 text-[10px] italic pt-1 border-t border-slate-800/80">
                    «{style.desc}»
                  </Text>
                </View>

                {/* Кнопки действий */}
                {!isDone && (
                  <View className="flex-row space-x-2">
                    <TouchableOpacity
                      onPress={() => handleSearchOnMarket(contract)}
                      className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 items-center mr-2 active:bg-slate-700"
                    >
                      <Text className="text-sky-400 font-bold text-xs">
                        🔍 Найти на рынке
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setTargetContract(contract)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 items-center active:bg-emerald-500 shadow"
                    >
                      <Text className="text-slate-950 font-black text-xs">
                        🤝 Сдать из гаража
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* ── Модальное окно выбора авто из гаража ─────────────────────────────── */}
      <Modal
        visible={targetContract !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setTargetContract(null)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-4">
          <View className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl max-h-[80%]">
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <Text className="text-white font-black text-base">
                  Сдать авто клиенту
                </Text>
                <Text className="text-slate-400 text-[10px]">
                  Заказ: {targetContract?.target} (до {targetContract?.budget.toLocaleString()} ₽)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setTargetContract(null)}
                className="w-8 h-8 rounded-full bg-slate-800 items-center justify-center"
              >
                <Text className="text-slate-400 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            {garage.length === 0 ? (
              <View className="p-6 items-center">
                <Text className="text-3xl mb-2">🏚️</Text>
                <Text className="text-white font-bold text-xs text-center">
                  В гараже пусто! Купите подходящий автомобиль на рынке.
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} className="space-y-2">
                {garage.map((car) => {
                  if (!targetContract) return null;
                  const { isMatch, isBudgetOk, carPrice } = checkCarCompatibility(car, targetContract);
                  const isValid = isMatch && isBudgetOk;

                  return (
                    <TouchableOpacity
                      key={car.id}
                      disabled={!isValid}
                      onPress={() => handleDeliverCar(car, targetContract)}
                      className={`p-3 rounded-2xl border mb-2 ${
                        isValid
                          ? 'bg-slate-950 border-emerald-500/50 active:bg-slate-800'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-50'
                      }`}
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1 mr-2">
                          <Text className="text-white font-bold text-xs">
                            {car.fullName}
                          </Text>
                          <Text className="text-slate-400 text-[10px]">
                            {car.year} г. • {car.mileage.toLocaleString()} км
                          </Text>
                        </View>
                        <Text className="text-emerald-400 font-mono font-black text-xs">
                          {carPrice.toLocaleString()} ₽
                        </Text>
                      </View>

                      <View className="mt-2 flex-row items-center justify-between">
                        {!isMatch ? (
                          <Text className="text-rose-400 text-[10px] font-bold">
                            ❌ Не совпадает марка/модель
                          </Text>
                        ) : !isBudgetOk ? (
                          <Text className="text-rose-400 text-[10px] font-bold">
                            ❌ Превышает бюджет
                          </Text>
                        ) : (
                          <Text className="text-emerald-400 text-[10px] font-bold">
                            ✓ Идеально подходит под заказ
                          </Text>
                        )}

                        {isValid && (
                          <Text className="text-sky-400 font-bold text-[10px]">
                            Выбрать →
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TouchableOpacity
              onPress={() => setTargetContract(null)}
              className="mt-3 py-2.5 rounded-xl bg-slate-800 items-center active:bg-slate-700"
            >
              <Text className="text-slate-300 font-bold text-xs">Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};
