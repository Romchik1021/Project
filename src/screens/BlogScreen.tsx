import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { useBankStore, BankState } from '../store/useBankStore';
import { soundService } from '../services/sound';
import { Car } from '../types/game';

export interface BlogScreenProps {
  onBack: () => void;
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

export const BlogScreen: React.FC<BlogScreenProps> = ({ onBack, onPushToast }) => {
  const {
    subscribers,
    day,
    hour,
    minute,
    lastVideoDay,
    perks,
    addCash,
    addXP,
    addSubscribers,
    updateRep,
    setLastVideoDay,
    checkAchievements,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      subscribers: state.subscribers,
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      lastVideoDay: state.lastVideoDay,
      perks: state.perks,
      addCash: state.addCash,
      addXP: state.addXP,
      addSubscribers: state.addSubscribers,
      updateRep: state.updateRep,
      setLastVideoDay: state.setLastVideoDay,
      checkAchievements: state.checkAchievements,
    }))
  );

  const garage = useGarageStore((state: GarageState) => state.garage);
  const addRecord = useBankStore((state: BankState) => state.addRecord);

  const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const isPublishedToday = lastVideoDay === day;

  // Определение медийного статуса канала
  const channelRank = useMemo(() => {
    if (subscribers >= 5000) {
      return { title: 'Миллионник', icon: '👑', color: 'text-rose-400', border: 'border-rose-500/40', bg: 'bg-rose-950/70' };
    }
    if (subscribers >= 500) {
      return { title: 'Местный авторитет', icon: '🔥', color: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-950/70' };
    }
    return { title: 'Начинающий блогер', icon: '🎬', color: 'text-sky-400', border: 'border-sky-500/40', bg: 'bg-sky-950/70' };
  }, [subscribers]);

  // Поиск подходящего автохлама для формата №2
  const junkCar = useMemo(() => {
    return garage.find((c: Car) => {
      const price = c.agreedPrice || c.askingPrice;
      const hasDefects =
        (c.knownDefects && c.knownDefects.length > 0) ||
        (c.obdErrors && c.obdErrors.length > 0) ||
        Boolean(c.hasCheckEngine) ||
        Boolean(c.mods?.checkTaped) ||
        Boolean(c.mods?.elmCleared);
      return price <= 220000 || hasDefects;
    });
  }, [garage]);

  // Поиск подходящего суперкара/люкса для формата №3
  const luxuryCar = useMemo(() => {
    return garage.find((c: Car) => {
      const price = c.agreedPrice || c.askingPrice;
      const isLuxClass = c.tier === 'sport' || c.tier === 'luxury' || c.tier === 'premium';
      return isLuxClass || price >= 1800000;
    });
  }, [garage]);

  // Бонус перка «Медиа-гуру» (+25% за уровень)
  const mediaPerkLvl = perks?.media || 0;
  const perkMultiplier = 1 + mediaPerkLvl * 0.25;

  // Обработчик выпуска видеоролика
  const handlePublishVideo = useCallback(
    (format: 'daily' | 'junk' | 'luxury') => {
      if (isPublishedToday) {
        soundService.playBuzzer?.();
        Alert.alert('Лимит исчерпан', 'Вы уже опубликовали ролик сегодня! Доступно на следующий игровой день.');
        return;
      }

      let subsGain = 0;
      let income = 0;
      let xpGain = 0;
      let videoTitle = '';

      if (format === 'daily') {
        subsGain = Math.round((30 + Math.random() * 50) * perkMultiplier);
        income = Math.round(subscribers * 4.5 + Math.random() * 600);
        xpGain = 30;
        videoTitle = 'Влог «Будни перекупа: за сколько забрал?»';
      } else if (format === 'junk') {
        if (!junkCar) {
          soundService.playBuzzer?.();
          Alert.alert('Требование', 'В гараже нет подходящего автохлама (цена до 220к или дефекты).');
          return;
        }
        subsGain = Math.round((80 + Math.random() * 90) * perkMultiplier);
        const bonusCash = Math.round(1000 + Math.random() * 1500);
        income = Math.round(subscribers * 5.5 + bonusCash);
        xpGain = 45;
        updateRep(0.15);
        videoTitle = `Оживление мертвеца «${junkCar.fullName}»`;
      } else if (format === 'luxury') {
        if (!luxuryCar) {
          soundService.playBuzzer?.();
          Alert.alert('Требование', 'В гараже нет суперкара или авто класса Sport/Luxury/Premium (от 1.8 млн ₽).');
          return;
        }
        subsGain = Math.round((140 + Math.random() * 150) * perkMultiplier);
        const bonusCash = Math.round(3000 + Math.random() * 2500);
        income = Math.round(subscribers * 9.0 + bonusCash);
        xpGain = 60;
        videoTitle = `Честный тест-драйв «${luxuryCar.fullName}»`;
      }

      addSubscribers(subsGain);
      addCash(income);
      addXP(xpGain);
      setLastVideoDay(day);

      addRecord(
        'income',
        `AvtoBlog: ${videoTitle} (+${subsGain} сабов)`,
        income,
        'blog',
        day,
        timeStr
      );

      soundService.playCash();
      soundService.playSuccess?.();

      onPushToast?.(
        `📹 Видео залетело! +${subsGain} сабов, +${income.toLocaleString()} ₽ с рекламы!`,
        '🚀',
        'rose'
      );

      // Проверка ачивки на 1000 подписчиков
      const unlocked = checkAchievements('media_star');
      if (unlocked && unlocked.length > 0) {
        onPushToast?.(
          `🏆 Достижение «${unlocked[0].title}»! +${unlocked[0].reward.toLocaleString()} ₽`,
          '🏆',
          'amber'
        );
      }
    },
    [
      isPublishedToday,
      subscribers,
      perkMultiplier,
      junkCar,
      luxuryCar,
      day,
      timeStr,
      addSubscribers,
      addCash,
      addXP,
      updateRep,
      setLastVideoDay,
      addRecord,
      checkAchievements,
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
            <Text className="text-white font-black text-lg">📹 AvtoBlog</Text>
            <Text className="text-slate-400 text-[10px]">
              Медиа-канал перекупа на YouTube
            </Text>
          </View>
        </View>

        {/* Статус канала */}
        <View className={`px-3 py-1 rounded-full border flex-row items-center ${channelRank.bg} ${channelRank.border}`}>
          <Text className="text-xs mr-1">{channelRank.icon}</Text>
          <Text className={`font-black text-[10px] uppercase ${channelRank.color}`}>
            {channelRank.title}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Информационная карточка канала */}
        <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row items-center space-x-3">
              <View className="w-12 h-12 rounded-2xl bg-rose-600/20 border border-rose-500/50 items-center justify-center shadow">
                <Text className="text-2xl">🔴</Text>
              </View>
              <View className="ml-2">
                <Text className="text-white font-black text-base">
                  AvtoBlog Live
                </Text>
                <Text className="text-slate-400 text-xs">
                  {subscribers.toLocaleString()} активных подписчиков
                </Text>
              </View>
            </View>

            <View className="bg-rose-950/80 border border-rose-500/40 px-2.5 py-1 rounded-xl">
              <Text className="text-rose-300 font-mono font-black text-xs">
                {subscribers >= 1000 ? `${(subscribers / 1000).toFixed(1)}k` : subscribers} 👤
              </Text>
            </View>
          </View>

          {/* Перк Медиа-гуру */}
          <View className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 mr-2">
              <Text className="text-base mr-2">🎙️</Text>
              <View>
                <Text className="text-white font-bold text-xs">
                  Навык «Медиа-гуру»: {mediaPerkLvl} ур.
                </Text>
                <Text className="text-slate-400 text-[10px]">
                  Бонус к притоку подписчиков: +{mediaPerkLvl * 25}%
                </Text>
              </View>
            </View>
            <View className="bg-sky-950 border border-sky-500/30 px-2 py-0.5 rounded-lg">
              <Text className="text-sky-300 font-bold text-[10px]">
                x{perkMultiplier.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Баннер дневного ограничения */}
        {isPublishedToday ? (
          <View className="bg-amber-950/70 border border-amber-500/40 rounded-2xl p-3.5 mb-4 flex-row items-center">
            <Text className="text-2xl mr-3">🔒</Text>
            <View className="flex-1">
              <Text className="text-amber-300 font-black text-xs">
                СЕГОДНЯ РОЛИК УЖЕ СНЯТ
              </Text>
              <Text className="text-slate-300 text-[11px] mt-0.5 leading-snug">
                Алгоритмы обрабатывают видео. Следующий ролик доступен на новый игровой день.
              </Text>
            </View>
          </View>
        ) : (
          <View className="bg-emerald-950/50 border border-emerald-500/30 rounded-2xl p-3 mb-4 flex-row items-center">
            <Text className="text-lg mr-2">🎬</Text>
            <Text className="text-emerald-300 font-bold text-xs flex-1">
              Камера заряжена! Выберите формат контента для съемки.
            </Text>
          </View>
        )}

        {/* Заголовок форматов */}
        <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2 px-1">
          Форматы контента
        </Text>

        {/* 1. Формат «Будни перекупа» */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-3 shadow-md">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-10 h-10 rounded-xl bg-sky-950/80 border border-sky-500/30 items-center justify-center mr-3">
                <Text className="text-xl">📹</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-black text-sm">
                  Будни перекупа
                </Text>
                <Text className="text-slate-400 text-[10px]">
                  Лайф-влог с авторынка и капотный торг
                </Text>
              </View>
            </View>
            <View className="bg-emerald-950 border border-emerald-500/40 px-2 py-0.5 rounded-lg">
              <Text className="text-emerald-300 font-bold text-[9px]">
                Доступен всегда
              </Text>
            </View>
          </View>

          <View className="bg-slate-950/80 rounded-xl p-2.5 mb-3 space-y-1">
            <Text className="text-slate-300 text-xs">
              👥 Прирост: <Text className="text-emerald-400 font-bold">+{Math.round(30 * perkMultiplier)}..{Math.round(80 * perkMultiplier)} сабов</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              💵 Монетизация: <Text className="text-amber-300 font-bold">~{Math.round(subscribers * 4.5).toLocaleString()} ₽</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              ⭐ Опыт: <Text className="text-sky-300 font-bold">+30 XP</Text>
            </Text>
          </View>

          <TouchableOpacity
            disabled={isPublishedToday}
            onPress={() => handlePublishVideo('daily')}
            className={`py-2.5 rounded-xl items-center shadow ${
              isPublishedToday
                ? 'bg-slate-800 opacity-50'
                : 'bg-sky-600 active:bg-sky-500 active:scale-[0.98]'
            }`}
          >
            <Text className="text-white font-black text-xs">
              {isPublishedToday ? '🔒 Снято сегодня' : '🎥 Снять влог «Будни перекупа»'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 2. Формат «Оживление автохлама» */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-3 shadow-md">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-500/30 items-center justify-center mr-3">
                <Text className="text-xl">🛠️</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-black text-sm">
                  Оживление автохлама
                </Text>
                <Text className="text-slate-400 text-[10px]">
                  Шоу по восстановлению корыта на ход ноги
                </Text>
              </View>
            </View>
            <View className={`px-2 py-0.5 rounded-lg border ${
              junkCar ? 'bg-emerald-950 border-emerald-500/40' : 'bg-rose-950 border-rose-500/40'
            }`}>
              <Text className={`font-bold text-[9px] ${junkCar ? 'text-emerald-300' : 'text-rose-300'}`}>
                {junkCar ? `Есть «${junkCar.make}»` : 'Нет автохлама'}
              </Text>
            </View>
          </View>

          <Text className="text-slate-400 text-[10px] mb-2">
            Требование: авто в гараже дешевле 220 000 ₽ или авто с дефектами двигателя/кузова.
          </Text>

          <View className="bg-slate-950/80 rounded-xl p-2.5 mb-3 space-y-1">
            <Text className="text-slate-300 text-xs">
              👥 Прирост: <Text className="text-emerald-400 font-bold">+{Math.round(80 * perkMultiplier)}..{Math.round(170 * perkMultiplier)} сабов</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              💵 Монетизация: <Text className="text-amber-300 font-bold">~{(Math.round(subscribers * 5.5) + 1750).toLocaleString()} ₽</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              ⭐ Награда: <Text className="text-sky-300 font-bold">+45 XP • +0.15 к репутации</Text>
            </Text>
          </View>

          <TouchableOpacity
            disabled={isPublishedToday || !junkCar}
            onPress={() => handlePublishVideo('junk')}
            className={`py-2.5 rounded-xl items-center shadow ${
              isPublishedToday || !junkCar
                ? 'bg-slate-800 opacity-50'
                : 'bg-amber-600 active:bg-amber-500 active:scale-[0.98]'
            }`}
          >
            <Text className="text-slate-950 font-black text-xs">
              {isPublishedToday
                ? '🔒 Снято сегодня'
                : junkCar
                ? `🔧 Запустить проект «Оживление ${junkCar.fullName}»`
                : '❌ Нужен автохлам в гараже'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 3. Формат «Обзор суперкара / люкса» */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-3 shadow-md">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-500/30 items-center justify-center mr-3">
                <Text className="text-xl">💎</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-black text-sm">
                  Обзор суперкара / люкса
                </Text>
                <Text className="text-slate-400 text-[10px]">
                  Взрывной хайп, просмотры и дорогая реклама
                </Text>
              </View>
            </View>
            <View className={`px-2 py-0.5 rounded-lg border ${
              luxuryCar ? 'bg-emerald-950 border-emerald-500/40' : 'bg-rose-950 border-rose-500/40'
            }`}>
              <Text className={`font-bold text-[9px] ${luxuryCar ? 'text-emerald-300' : 'text-rose-300'}`}>
                {luxuryCar ? `Есть «${luxuryCar.make}»` : 'Нет люкса'}
              </Text>
            </View>
          </View>

          <Text className="text-slate-400 text-[10px] mb-2">
            Требование: авто класса Sport/Luxury/Premium или стоимостью от 1 800 000 ₽.
          </Text>

          <View className="bg-slate-950/80 rounded-xl p-2.5 mb-3 space-y-1">
            <Text className="text-slate-300 text-xs">
              👥 Прирост: <Text className="text-rose-400 font-bold">+{Math.round(140 * perkMultiplier)}..{Math.round(290 * perkMultiplier)} сабов</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              💵 Монетизация: <Text className="text-amber-300 font-bold">~{(Math.round(subscribers * 9) + 4250).toLocaleString()} ₽</Text>
            </Text>
            <Text className="text-slate-300 text-xs">
              ⭐ Опыт: <Text className="text-sky-300 font-bold">+60 XP</Text>
            </Text>
          </View>

          <TouchableOpacity
            disabled={isPublishedToday || !luxuryCar}
            onPress={() => handlePublishVideo('luxury')}
            className={`py-2.5 rounded-xl items-center shadow ${
              isPublishedToday || !luxuryCar
                ? 'bg-slate-800 opacity-50'
                : 'bg-rose-600 active:bg-rose-500 active:scale-[0.98]'
            }`}
          >
            <Text className="text-white font-black text-xs">
              {isPublishedToday
                ? '🔒 Снято сегодня'
                : luxuryCar
                ? `💎 Снять хайп-обзор «${luxuryCar.fullName}»`
                : '❌ Нужен люкс в гараже'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};
