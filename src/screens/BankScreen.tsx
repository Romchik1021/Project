import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useBankStore, BankRecord } from '../store/useBankStore';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { soundService } from '../services/sound';

export interface BankScreenProps {
  onBack: () => void;
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

type BankFilterTab =
  | 'all'
  | 'income'
  | 'expense'
  | 'car_buy'
  | 'car_sale'
  | 'repair'
  | 'tickets';

interface TabItem {
  id: BankFilterTab;
  label: string;
  icon: string;
}

const TABS: TabItem[] = [
  { id: 'all', label: 'Все', icon: '📑' },
  { id: 'income', label: 'Доходы', icon: '📈' },
  { id: 'expense', label: 'Расходы', icon: '📉' },
  { id: 'car_buy', label: 'Покупки авто', icon: '🚗' },
  { id: 'car_sale', label: 'Продажи авто', icon: '💰' },
  { id: 'repair', label: 'Сервис СТО', icon: '🔧' },
  { id: 'tickets', label: 'Билеты/Рейсы', icon: '✈️' },
];

const CATEGORY_ICONS: Record<string, string> = {
  car_buy: '🚗',
  car_sale: '💰',
  repair: '🔧',
  part_out: '🔩',
  freelance: '🔍',
  tools: '🛠️',
  garage: '🏠',
  tickets: '✈️',
  blog: '📹',
  contract: '📋',
  db_check: '🔎',
  achieve: '🏆',
  other: '💳',
};

const CATEGORY_NAMES: Record<string, string> = {
  car_buy: 'Покупка авто',
  car_sale: 'Продажа авто',
  repair: 'Ремонт / ТО',
  tickets: 'Транспорт',
  penalty: 'Штраф / Расход',
  bonus: 'Бонус / Премия',
  scandal_loss: 'Скандал',
  scandal_rep: 'Репутация',
  freelance_reward: 'Диагностика',
  contract_reward: 'Контракт',
  blog_income: 'Доход с блога',
  db_check: 'Проверка авто',
  achieve: 'Достижение',
  other: 'Операция',
};

export const BankScreen: React.FC<BankScreenProps> = ({ onBack, onPushToast }) => {
  const [activeTab, setActiveTab] = useState<BankFilterTab>('all');

  const { cash, totalProfit, checkAchievements } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      totalProfit: state.totalProfit,
      checkAchievements: state.checkAchievements,
    }))
  );

  const { bankHistory } = useBankStore();

  // Проверка ачивки "accountant" (Педантичный бухгалтер) при открытии выписки
  useEffect(() => {
    const unlocked = checkAchievements('accountant');
    if (unlocked && unlocked.length > 0) {
      soundService.playSuccess();
      onPushToast?.(
        `🏆 Достижение: «${unlocked[0].title}»! +${unlocked[0].reward.toLocaleString()} ₽`,
        '🏆',
        'amber'
      );
    }
  }, [checkAchievements, onPushToast]);

  // Фильтрация записей выписки
  const filteredRecords = useMemo(() => {
    if (activeTab === 'all') return bankHistory;
    if (activeTab === 'income' || activeTab === 'expense') {
      return bankHistory.filter((r: BankRecord) => r.type === activeTab);
    }
    return bankHistory.filter((r: BankRecord) => r.category === activeTab);
  }, [bankHistory, activeTab]);

  const handleTabPress = useCallback((tabId: BankFilterTab) => {
    soundService.playTap();
    setActiveTab(tabId);
  }, []);

  const renderItem = ({ item }: { item: BankRecord }) => {
    const isIncome = item.type === 'income';
    const icon = CATEGORY_ICONS[item.category] || (isIncome ? '💰' : '💳');
    const categoryName = CATEGORY_NAMES[item.category] || 'Операция';

    return (
      <View className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 mb-2.5 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center flex-1 mr-3">
          <View className="w-10 h-10 rounded-xl bg-slate-800 items-center justify-center mr-3 border border-slate-700/60">
            <Text className="text-lg">{icon}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-white font-bold text-xs leading-snug" numberOfLines={1}>
              {item.title}
            </Text>
            <View className="flex-row items-center space-x-2 mt-1">
              <Text className="text-[10px] text-slate-400 font-mono">
                День {item.day} • {item.time}
              </Text>
              <Text className="text-[10px] text-slate-500 font-medium">
                • {categoryName}
              </Text>
            </View>
          </View>
        </View>

        <View className="items-end">
          <Text
            className={`font-mono font-black text-sm ${
              isIncome ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isIncome ? '+' : '-'}{item.amount.toLocaleString()} ₽
          </Text>
          <Text className="text-[9px] uppercase font-bold tracking-wider text-slate-500 mt-0.5">
            {isIncome ? 'Зачислено' : 'Списано'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-slate-950 p-4">
      {/* Верхняя шапка */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center space-x-3">
          <TouchableOpacity
            onPress={onBack}
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 items-center justify-center active:scale-95"
          >
            <Text className="text-sky-400 font-bold text-sm">←</Text>
          </TouchableOpacity>
          <View className="ml-2">
            <Text className="text-white font-black text-lg">🏦 П-Банк</Text>
            <Text className="text-slate-400 text-[10px]">
              Личный счет и финансовая аналитика
            </Text>
          </View>
        </View>
        <View className="bg-indigo-950 border border-indigo-500/40 px-3 py-1 rounded-full">
          <Text className="text-indigo-300 font-mono font-bold text-[10px]">
            VIP КЛИЕНТ
          </Text>
        </View>
      </View>

      {/* Карточки баланса и профита */}
      <View className="flex-row space-x-2 mb-4">
        {/* Баланс счета */}
        <View className="flex-1 bg-gradient-to-br from-emerald-950/90 to-slate-900 border border-emerald-500/30 rounded-2xl p-3.5 shadow-md">
          <Text className="text-emerald-400/80 text-[10px] font-bold uppercase tracking-wider mb-1">
            💵 Доступный остаток
          </Text>
          <Text className="text-white font-mono font-black text-xl">
            {cash.toLocaleString()} ₽
          </Text>
          <Text className="text-slate-400 text-[10px] mt-1">
            Расчетный счет перекупа
          </Text>
        </View>

        {/* Чистый профит карьеры */}
        <View className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-md ml-2">
          <Text className="text-amber-400/80 text-[10px] font-bold uppercase tracking-wider mb-1">
            📈 Доход за карьеру
          </Text>
          <Text className="text-amber-300 font-mono font-black text-xl">
            +{totalProfit.toLocaleString()} ₽
          </Text>
          <Text className="text-slate-400 text-[10px] mt-1">
            Чистый плюс со сделок
          </Text>
        </View>
      </View>

      {/* Фильтрационные табы */}
      <View className="mb-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row space-x-1.5"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => handleTabPress(tab.id)}
                className={`px-3 py-1.5 rounded-xl border mr-1.5 flex-row items-center ${
                  isActive
                    ? 'bg-sky-600 border-sky-400 shadow'
                    : 'bg-slate-900 border-slate-800 active:bg-slate-800'
                }`}
              >
                <Text className="mr-1 text-xs">{tab.icon}</Text>
                <Text
                  className={`text-xs font-bold ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Список транзакций */}
      <View className="flex-1">
        <View className="flex-row justify-between items-center mb-2 px-1">
          <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            История операций ({filteredRecords.length})
          </Text>
          <Text className="text-slate-500 text-[10px]">
            Лимит: 80 последних
          </Text>
        </View>

        {filteredRecords.length === 0 ? (
          <View className="flex-1 items-center justify-center p-8 bg-slate-900/50 rounded-2xl border border-slate-800/80 mt-2">
            <Text className="text-4xl mb-3">📭</Text>
            <Text className="text-white font-bold text-sm mb-1 text-center">
              Операций не найдено
            </Text>
            <Text className="text-slate-400 text-xs text-center">
              По выбранному фильтру «{TABS.find(t => t.id === activeTab)?.label}» транзакции отсутствуют.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredRecords}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </View>
  );
};
