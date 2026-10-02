import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { soundService } from '../services/sound';

export interface StarterQuestWidgetProps {
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

export const StarterQuestWidget: React.FC<StarterQuestWidgetProps> = memo(({ onPushToast }) => {
  const starterQuests = usePlayerStore(state => state.starterQuests);
  const claimStarterQuestReward = usePlayerStore(state => state.claimStarterQuestReward);

  if (!starterQuests || starterQuests.isClaimed) {
    return null; // Не загромождаем экран после завершения и получения награды
  }

  const { step1BoughtCar, step2Repaired, step3SoldMarkup, isCompleted } = starterQuests;
  const completedCount = [step1BoughtCar, step2Repaired, step3SoldMarkup].filter(Boolean).length;

  const handleClaim = () => {
    soundService.playSuccess?.();
    const success = claimStarterQuestReward();
    if (success) {
      onPushToast?.('Награда за квесты получена: +5 000 ₽ и ачивка «Боевое крещение»!', '🎁', 'emerald');
    }
  };

  return (
    <View className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-3.5 mb-3 shadow-lg">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1 mr-2">
          <Text className="text-lg mr-2">🎓</Text>
          <View>
            <Text className="text-amber-300 font-black text-xs uppercase tracking-wide">
              Курс молодого перекупа
            </Text>
            <Text className="text-slate-400 text-[10px]">
              Выполните стартовые шаги и получите бонус
            </Text>
          </View>
        </View>
        <View className="px-2 py-0.5 bg-amber-500/20 border border-amber-400/30 rounded-full">
          <Text className="text-amber-300 font-bold font-mono text-[10px]">
            {completedCount}/3
          </Text>
        </View>
      </View>

      {/* Прогресс-бар */}
      <View className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden mb-2.5 border border-slate-800">
        <View
          className="h-full bg-gradient-to-r bg-amber-400 rounded-full"
          style={{ width: `${(completedCount / 3) * 100}%` }}
        />
      </View>

      {/* Список заданий */}
      <View className="space-y-1.5">
        {/* Задание 1 */}
        <View className="flex-row items-center justify-between py-1 px-2 rounded-lg bg-slate-950/60 border border-slate-800/50">
          <View className="flex-row items-center flex-1 mr-2">
            <Text className={`text-xs mr-2 ${step1BoughtCar ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              {step1BoughtCar ? '✓' : '○'}
            </Text>
            <Text className={`text-[11px] ${step1BoughtCar ? 'text-slate-300 line-through' : 'text-white font-medium'}`}>
              1. «Первый улов» — купить авто до 75 000 ₽
            </Text>
          </View>
          {step1BoughtCar && (
            <Text className="text-emerald-400 text-[9px] font-bold">Готово</Text>
          )}
        </View>

        {/* Задание 2 */}
        <View className="flex-row items-center justify-between py-1 px-2 rounded-lg bg-slate-950/60 border border-slate-800/50">
          <View className="flex-row items-center flex-1 mr-2">
            <Text className={`text-xs mr-2 ${step2Repaired ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              {step2Repaired ? '✓' : '○'}
            </Text>
            <Text className={`text-[11px] ${step2Repaired ? 'text-slate-300 line-through' : 'text-white font-medium'}`}>
              2. «Гаражное шаманство» — устранить ошибку/дефект
            </Text>
          </View>
          {step2Repaired && (
            <Text className="text-emerald-400 text-[9px] font-bold">Готово</Text>
          )}
        </View>

        {/* Задание 3 */}
        <View className="flex-row items-center justify-between py-1 px-2 rounded-lg bg-slate-950/60 border border-slate-800/50">
          <View className="flex-row items-center flex-1 mr-2">
            <Text className={`text-xs mr-2 ${step3SoldMarkup ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              {step3SoldMarkup ? '✓' : '○'}
            </Text>
            <Text className={`text-[11px] ${step3SoldMarkup ? 'text-slate-300 line-through' : 'text-white font-medium'}`}>
              3. «Выход на рынок» — продать с наценкой от +15%
            </Text>
          </View>
          {step3SoldMarkup && (
            <Text className="text-emerald-400 text-[9px] font-bold">Готово</Text>
          )}
        </View>
      </View>

      {/* Награда */}
      {isCompleted ? (
        <TouchableOpacity
          onPress={handleClaim}
          className="mt-2.5 py-2.5 bg-gradient-to-r bg-emerald-600 rounded-xl items-center shadow active:bg-emerald-500"
        >
          <Text className="text-white font-black text-xs uppercase tracking-wider">
            🎁 Забрать награду: +5 000 ₽ и ачивку!
          </Text>
        </TouchableOpacity>
      ) : (
        <View className="mt-2 flex-row items-center justify-between px-1">
          <Text className="text-slate-400 text-[10px]">
            Награда за цепочку:
          </Text>
          <Text className="text-emerald-400 font-bold font-mono text-[10px]">
            +5 000 ₽ • Ачивка «Боевое крещение»
          </Text>
        </View>
      )}
    </View>
  );
});
