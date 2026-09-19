import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../store/useSettingsStore';

export type PaintStatus = 'factory' | 'paint' | 'putty' | 'cut';

export interface TravelBuff {
  type: 'fresh_look' | 'hand_shaking' | 'eye_boost' | string;
  label: string;
  desc?: string;
  inspectionsLeft?: number;
}

export interface PaintProbeResult {
  zoneKey: string;
  zoneName: string;
  measuredVal: number;
  isHit: boolean;
  status: PaintStatus;
  displayVal: string;
}

export interface PaintGaugeModalProps {
  visible: boolean;
  zoneKey: string;
  zoneName?: string;
  actualThickness: number;
  isKorshun?: boolean; // Прибор «Коршун» (gaugeTier >= 2)
  perkEyeLevel?: number; // Уровень перка «Глаз-алмаз» (+3% к ширине зоны за уровень)
  travelBuff?: TravelBuff | null;
  showHints?: boolean;
  onComplete: (result: PaintProbeResult) => void;
  onClose: () => void;
  onConsumeBuffInspection?: () => void;
  onUpdateTravelBuff?: (buff: TravelBuff | null) => void;
}

export const PaintGaugeModal: React.FC<PaintGaugeModalProps> = ({
  visible,
  zoneKey,
  zoneName = 'Кузовная деталь',
  actualThickness,
  isKorshun = false,
  perkEyeLevel = 0,
  travelBuff = null,
  showHints = true,
  onComplete,
  onClose,
  onConsumeBuffInspection,
  onUpdateTravelBuff,
}) => {
  // Расчет параметров мини-игры толщиномера
  const perkEyeBonus = (perkEyeLevel + (travelBuff?.type === 'eye_boost' ? 1 : 0)) * 3;
  let baseWidth = isKorshun ? 28 : 20;
  let step = isKorshun ? 1.4 : 2.0;

  if (travelBuff?.type === 'hand_shaking') {
    step = step * 1.35; // Дрожь в руках: бегунок быстрее на 35%
    baseWidth = Math.max(12, Math.round(baseWidth * 0.75)); // Зона на 25% уже
  } else if (travelBuff?.type === 'fresh_look') {
    step = step * 0.75; // Свежая голова: бегунок на 25% медленнее
    baseWidth = Math.min(55, Math.round(baseWidth * 1.45)); // Зона на 45% шире
  }

  const zoneWidth = Math.min(60, baseWidth + perkEyeBonus);

  // Случайная позиция центра целевой зоны (от 25% до 75%)
  const [targetPos, setTargetPos] = useState<number>(50);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Продолжительность одного прохода бегунка (0% -> 100%) в мс
  // В оригинале: 100 / step тиков по 16.6ms
  const oneWayDuration = Math.round((100 / Math.max(0.5, step)) * 16.67);

  // Reanimated SharedValue для движения бегунка на UI-потоке (60-120 FPS)
  const cursorPosition = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setIsFinished(false);
      // Задаем случайную целевую зону
      const randomTarget = Math.floor(25 + Math.random() * 50);
      setTargetPos(randomTarget);

      // Запуск бесконечного реверса бегунка на UI потоке без участия JS
      cursorPosition.value = 0;
      cursorPosition.value = withRepeat(
        withTiming(100, {
          duration: oneWayDuration,
          easing: Easing.linear,
        }),
        -1,
        true
      );
    } else {
      cancelAnimation(cursorPosition);
    }

    return () => {
      cancelAnimation(cursorPosition);
    };
  }, [visible, oneWayDuration]);

  // Анимированный стиль для бегунка
  const cursorAnimatedStyle = useAnimatedStyle(() => {
    return {
      left: `${cursorPosition.value}%`,
    };
  });

  const handleFinishProbe = useCallback(() => {
    if (isFinished) return;
    setIsFinished(true);

    // Считываем текущую позицию бегунка
    const capturedCursor = cursorPosition.value;
    cancelAnimation(cursorPosition);

    const halfZone = zoneWidth / 2;
    const isHit = Math.abs(capturedCursor - targetPos) <= halfZone;

    let measuredVal = actualThickness;
    if (!isHit) {
      // При промахе погрешность +/-25%
      const errorFactor = Math.random() < 0.5 ? 0.75 : 1.25;
      measuredVal = Math.round(actualThickness * errorFactor);
    }

    const isCut = measuredVal > 1000;
    const isPutty = measuredVal > 400;
    const isPainted = measuredVal > 180;

    let status: PaintStatus = 'factory';
    let displayVal = `${measuredVal} мкм (Fe)`;

    if (isCut) {
      status = 'cut';
      displayVal = `Врезка ${measuredVal} мкм`;
    } else if (isPutty) {
      status = 'putty';
      displayVal = `Шпакля ${measuredVal} мкм`;
    } else if (isPainted) {
      status = 'paint';
      displayVal = `Окрас ${measuredVal} мкм`;
    }

    // Виброотклик через expo-haptics
    try {
      if (isPutty || isCut) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else if (isHit) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      // Игнорируем ошибки вибромотора на эмуляторах
    }

    if (travelBuff) {
      const left = travelBuff.inspectionsLeft !== undefined ? travelBuff.inspectionsLeft : 1;
      const nextCount = left - 1;
      if (nextCount <= 0) {
        if (onUpdateTravelBuff) {
          onUpdateTravelBuff(null);
        } else {
          onConsumeBuffInspection?.();
        }
      } else {
        if (onUpdateTravelBuff) {
          onUpdateTravelBuff({ ...travelBuff, inspectionsLeft: nextCount });
        } else {
          onConsumeBuffInspection?.();
        }
      }
    }

    onComplete({
      zoneKey,
      zoneName,
      measuredVal,
      isHit,
      status,
      displayVal,
    });
  }, [
    isFinished,
    targetPos,
    zoneWidth,
    actualThickness,
    zoneKey,
    zoneName,
    travelBuff,
    onComplete,
    onUpdateTravelBuff,
    onConsumeBuffInspection,
  ]);

  const theme = useSettingsStore(state => state.theme);
  const isLight = theme === 'light';

  if (!visible) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-slate-950/80 items-center justify-center p-4">
        <View
          className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border ${
            isLight
              ? 'bg-white border-slate-200'
              : 'bg-slate-900 border-sky-500/50'
          }`}
        >
          {/* Иконка и заголовок */}
          <View className="items-center">
            <View
              className={`w-14 h-14 rounded-2xl items-center justify-center mb-2 border ${
                isLight
                  ? 'bg-sky-50 border-sky-200'
                  : 'bg-sky-500/15 border-sky-500/40'
              }`}
            >
              <Text className="text-2xl text-sky-400">📏</Text>
            </View>
            <Text
              className={`text-sm font-black text-center ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Калибровка толщиномера
            </Text>
            <Text
              className={`text-xs font-bold mt-0.5 text-center ${
                isLight ? 'text-sky-600' : 'text-sky-300'
              }`}
            >
              {zoneName}
            </Text>
            {showHints && (
              <Text
                className={`text-[11px] mt-1 text-center ${
                  isLight ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                Остановите бегунок в зелёной зоне для точного замера
              </Text>
            )}
          </View>

          {/* Плашка прибора */}
          <View
            className={`flex-row items-center justify-between px-3 py-1.5 rounded-xl border ${
              isLight
                ? 'bg-slate-50 border-slate-200'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <Text className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Прибор:
            </Text>
            <Text className="text-[10px] font-bold text-sky-500">
              {isKorshun ? 'Дефектоскоп «Коршун PRO»' : 'Цифровой толщиномер'}
            </Text>
          </View>

          {/* Плашка дорожного баффа/дебаффа */}
          {travelBuff && (
            <View
              className={`p-2.5 rounded-xl flex-row items-center space-x-2.5 ${
                travelBuff.type === 'fresh_look'
                  ? 'bg-emerald-950/80 border border-emerald-500/50'
                  : travelBuff.type === 'hand_shaking'
                  ? 'bg-rose-950/80 border border-rose-500/50'
                  : 'bg-amber-950/80 border border-amber-500/50'
              }`}
            >
              <Text className="text-lg">
                {travelBuff.type === 'fresh_look'
                  ? '✨'
                  : travelBuff.type === 'hand_shaking'
                  ? '🫨'
                  : '⚡'}
              </Text>
              <View className="flex-1 ml-2">
                <Text
                  className={`text-xs font-bold ${
                    travelBuff.type === 'fresh_look'
                      ? 'text-emerald-300'
                      : travelBuff.type === 'hand_shaking'
                      ? 'text-rose-300'
                      : 'text-amber-300'
                  }`}
                >
                  {travelBuff.label}
                </Text>
                <Text className="text-[9px] text-slate-300 opacity-80">
                  {travelBuff.desc ||
                    (travelBuff.type === 'fresh_look'
                      ? 'Зона расширена +45%, скорость занижена'
                      : 'Дрожь в руках: зона сужена -25%, скорость +35%')}
                </Text>
              </View>
            </View>
          )}

          {/* Шкала замера с бегунком на Reanimated */}
          <View className="space-y-2 mt-2">
            <View
              className={`relative h-10 rounded-xl overflow-hidden justify-center border ${
                isLight
                  ? 'bg-slate-100 border-slate-300'
                  : 'bg-slate-950 border-slate-700'
              }`}
            >
              {/* Зеленая зона успеха */}
              <View
                className={`absolute top-0 bottom-0 ${
                  isLight
                    ? 'bg-emerald-500/20 border-x-2 border-emerald-600'
                    : 'bg-emerald-500/25 border-x border-emerald-400/70'
                }`}
                style={{
                  width: `${zoneWidth}%`,
                  left: `${targetPos - zoneWidth / 2}%`,
                }}
              />

              {/* Бегунок замера на Reanimated */}
              <Animated.View
                className={`absolute top-1 bottom-1 w-2.5 rounded-full items-center justify-center ${
                  isLight
                    ? 'bg-slate-900 border border-white'
                    : 'bg-white'
                }`}
                style={[
                  cursorAnimatedStyle,
                  isLight
                    ? {
                        shadowColor: '#0f172a',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.45,
                        shadowRadius: 4,
                        elevation: 6,
                      }
                    : {
                        shadowColor: '#38bdf8',
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.95,
                        shadowRadius: 6,
                        elevation: 5,
                      },
                ]}
              >
                <View
                  className="w-0.5 h-3.5 rounded-full"
                  style={{ backgroundColor: isLight ? '#38bdf8' : '#0284c7' }}
                />
              </Animated.View>
            </View>

            {/* Подписи шкалы */}
            <View className="flex-row justify-between text-[9px] px-1">
              <Text className="text-[9px] text-slate-500">низкая точность</Text>
              <Text className={`text-[9px] font-bold ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`}>
                ТОЧНАЯ ЗОНА • {Math.round(zoneWidth)}%
              </Text>
              <Text className="text-[9px] text-slate-500">низкая точность</Text>
            </View>
          </View>

          {/* Кнопки действий */}
          <TouchableOpacity
            onPress={handleFinishProbe}
            activeOpacity={0.8}
            className="w-full py-3.5 bg-sky-500 rounded-2xl items-center justify-center shadow-lg active:scale-95 transition"
          >
            <Text className="text-slate-950 font-black text-sm">
              👆 Снять показание
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.7}
            className="w-full py-2 items-center justify-center"
          >
            <Text className="text-xs text-slate-400 font-medium">
              Отменить замер
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
