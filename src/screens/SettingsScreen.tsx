import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useSettingsStore } from '../store/useSettingsStore';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useGarageStore } from '../store/useGarageStore';
import { useMarketStore } from '../store/useMarketStore';
import { useBankStore } from '../store/useBankStore';
import { useScandalStore } from '../store/useScandalStore';
import { useContractStore } from '../store/useContractStore';
import { storage } from '../services/storage';
import { soundService } from '../services/sound';

export interface SettingsScreenProps {
  onBack: () => void;
  onPushToast?: (text: string, icon?: string, color?: 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo') => void;
}

const THEMES = [
  { id: 'slate', label: 'Классика', icon: '🌑', color: 'bg-slate-900 border-slate-700' },
  { id: 'neon', label: 'Киберпанк', icon: '⚡', color: 'bg-indigo-950 border-indigo-500' },
  { id: 'gold', label: 'Золото', icon: '👑', color: 'bg-amber-950 border-amber-500' },
  { id: 'light', label: 'Светлая', icon: '☀️', color: 'bg-slate-200 border-slate-400' },
];

const VOLUMES = [0.2, 0.4, 0.6, 0.8, 1.0];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onPushToast }) => {
  const {
    theme,
    soundEnabled,
    soundVolume,
    hapticsEnabled,
    showHints,
    developerMode,
    setTheme,
    setSoundEnabled,
    setSoundVolume,
    setHapticsEnabled,
    setShowHints,
    setDeveloperMode,
    resetSettings,
  } = useSettingsStore();

  const {
    addCash,
    addXP,
    setLevel,
    maxAllPerks,
    setTopEquipment,
    resetPlayer,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      addCash: state.addCash,
      addXP: state.addXP,
      setLevel: state.setLevel,
      maxAllPerks: state.maxAllPerks,
      setTopEquipment: state.setTopEquipment,
      resetPlayer: state.resetPlayer,
    }))
  );

  const DEV_PIN_HASH = '8f9cf389';
  const hashPin = (str: string) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16);
  };

  const [pinModalVisible, setPinModalVisible] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [privacyModalVisible, setPrivacyModalVisible] = useState<boolean>(false);
  const [versionTaps, setVersionTaps] = useState<number>(0);
  const [lastTapTime, setLastTapTime] = useState<number>(0);

  const handleVersionTap = useCallback(() => {
    const now = Date.now();
    const isQuick = now - lastTapTime < 1200;
    const newCount = isQuick ? versionTaps + 1 : 1;
    setLastTapTime(now);
    setVersionTaps(newCount);

    if (newCount >= 7) {
      setVersionTaps(0);
      soundService.playSuccess?.();
      setPinModalVisible(true);
      setPinError('');
      setPinInput('');
      onPushToast?.('Секретный код разработчика...', '🛠️', 'amber');
    }
  }, [versionTaps, lastTapTime, onPushToast]);

  const handleVerifyPin = useCallback(() => {
    if (hashPin(pinInput.trim()) === DEV_PIN_HASH) {
      soundService.playSuccess?.();
      setDeveloperMode(true);
      setPinModalVisible(false);
      setPinInput('');
      setPinError('');
      onPushToast?.('🛠️ Режим разработчика разблокирован!', '🔓', 'emerald');
    } else {
      soundService.playBuzzer?.();
      setPinError('Неверный код доступа');
    }
  }, [pinInput, setDeveloperMode, onPushToast]);

  const handleResetProgress = useCallback(() => {
    soundService.playBuzzer?.();
    Alert.alert(
      '⚠️ Сброс прогресса',
      'Вы действительно хотите сбросить весь прогресс игры? Все купленные автомобили, баланс, перки и история будут стёрты безвозвратно!',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Да, сбросить всё',
          style: 'destructive',
          onPress: () => {
            resetPlayer();
            useGarageStore.getState().resetGarage();
            useMarketStore.getState().resetMarket();
            useBankStore.getState().clearHistory();
            useScandalStore.getState().clearScandals();
            useContractStore.getState().resetContracts();
            resetSettings();

            try {
              storage.clearAll();
            } catch {
              // fallback
            }

            soundService.playSuccess?.();
            onPushToast?.('Игровой прогресс успешно сброшен!', '🔄', 'amber');
            onBack();
          },
        },
      ]
    );
  }, [resetPlayer, resetSettings, onBack, onPushToast]);

  return (
    // Убираем p-4 с корня, чтобы скролл занимал весь экран без застреваний
    <View className="flex-1 bg-slate-950" style={{ flex: 1 }}>
      {/* Шапка с отступами px-4 pt-4 */}
      <View className="flex-row items-center justify-between px-4 pt-4 pb-3 border-b border-slate-900">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={onBack}
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 items-center justify-center active:scale-95"
          >
            <Text className="text-sky-400 font-bold text-sm">←</Text>
          </TouchableOpacity>
          <View className="ml-3">
            <Text className="text-white font-black text-lg">⚙️ Настройки</Text>
            <Text className="text-slate-400 text-[10px]">
              Параметры интерфейса, звука и управление данными
            </Text>
          </View>
        </View>

        {developerMode && (
          <View className="bg-amber-950 border border-amber-500/40 px-2.5 py-0.5 rounded-full">
            <Text className="text-amber-400 font-black text-[9px] uppercase">
              DEV MODE
            </Text>
          </View>
        )}
      </View>

      {/* Обязательно: className="flex-1" и style={{ flex: 1 }} */}
      <ScrollView
        className="flex-1"
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 60 }}
        showsVerticalScrollIndicator={true}
        bounces={true}
        alwaysBounceVertical={true}
        keyboardShouldPersistTaps="handled"
      >
        {/* Раздел 1: Оформление */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 shadow-md">
          <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-3">
            🎨 Тема интерфейса
          </Text>

          <View className="flex-row flex-wrap justify-between">
            {THEMES.map((t) => {
              const isActive = theme === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    soundService.playTap();
                    setTheme(t.id);
                  }}
                  className={`w-[48%] p-3 rounded-xl border mb-2 flex-row items-center ${isActive
                      ? 'bg-sky-950 border-sky-400 shadow-md'
                      : 'bg-slate-950 border-slate-800 active:bg-slate-800'
                    }`}
                >
                  <Text className="text-xl mr-2">{t.icon}</Text>
                  <View className="flex-1">
                    <Text className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {t.label}
                    </Text>
                    <Text className="text-[10px] text-slate-500">
                      {isActive ? '✓ Активна' : 'Выбрать'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Раздел 2: Аудио и отклик */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 shadow-md">
          <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-3">
            🔊 Аудио и тактильность
          </Text>

          <View className="flex-row items-center justify-between py-1">
            <View className="flex-1 mr-2">
              <Text className="text-white font-bold text-xs">Звуковые эффекты</Text>
              <Text className="text-slate-400 text-[10px]">
                Щелчки интерфейса, шуршание купюр, звонки
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setSoundEnabled(!soundEnabled);
                soundService.playTap();
              }}
              className={`w-12 h-7 rounded-full p-1 ${soundEnabled ? 'bg-sky-500 items-end' : 'bg-slate-800 items-start'
                }`}
            >
              <View className="w-5 h-5 rounded-full bg-white shadow" />
            </TouchableOpacity>
          </View>

          {soundEnabled && (
            <View className="pt-3 border-t border-slate-800/80 mt-2">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-slate-300 text-xs font-medium">
                  Громкость звуков
                </Text>
                <Text className="text-sky-400 font-mono font-bold text-xs">
                  {Math.round(soundVolume * 100)}%
                </Text>
              </View>
              <View className="flex-row justify-between">
                {VOLUMES.map((vol) => {
                  const isActive = Math.abs(soundVolume - vol) < 0.05;
                  return (
                    <TouchableOpacity
                      key={vol}
                      onPress={() => {
                        setSoundVolume(vol);
                        soundService.playTap();
                      }}
                      className={`flex-1 py-1.5 rounded-lg border items-center mx-0.5 ${isActive
                          ? 'bg-sky-600 border-sky-400'
                          : 'bg-slate-950 border-slate-800'
                        }`}
                    >
                      <Text
                        className={`text-[10px] font-bold ${isActive ? 'text-white' : 'text-slate-400'
                          }`}
                      >
                        {Math.round(vol * 100)}%
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <View className="flex-row items-center justify-between py-1 border-t border-slate-800/80 pt-3 mt-2">
            <View className="flex-1 mr-2">
              <Text className="text-white font-bold text-xs">Виброотклик (Haptics)</Text>
              <Text className="text-slate-400 text-[10px]">
                Тактильная отдача при успешных действиях
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setHapticsEnabled(!hapticsEnabled);
                soundService.playTap();
              }}
              className={`w-12 h-7 rounded-full p-1 ${hapticsEnabled ? 'bg-sky-500 items-end' : 'bg-slate-800 items-start'
                }`}
            >
              <View className="w-5 h-5 rounded-full bg-white shadow" />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center justify-between py-1 border-t border-slate-800/80 pt-3 mt-2">
            <View className="flex-1 mr-2">
              <Text className="text-white font-bold text-xs">Всплывающие подсказки</Text>
              <Text className="text-slate-400 text-[10px]">
                Обучающие тосты Михалыча и советы по торгу
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setShowHints(!showHints);
                soundService.playTap();
              }}
              className={`w-12 h-7 rounded-full p-1 ${showHints ? 'bg-sky-500 items-end' : 'bg-slate-800 items-start'
                }`}
            >
              <View className="w-5 h-5 rounded-full bg-white shadow" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Раздел 3: Правовая информация (152-ФЗ РФ) */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 shadow-md">
          <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            📄 Правовая информация
          </Text>
          <TouchableOpacity
            onPress={() => {
              soundService.playTap?.();
              setPrivacyModalVisible(true);
            }}
            className="flex-row items-center justify-between p-3.5 bg-slate-950/80 border border-slate-800/80 rounded-xl active:bg-slate-800"
          >
            <View className="flex-row items-center flex-1 mr-2">
              <Text className="text-xl mr-3">🛡️</Text>
              <View className="flex-1">
                <Text className="text-slate-200 font-bold text-xs">Политика конфиденциальности</Text>
                <Text className="text-slate-500 text-[10px] mt-0.5">
                  152-ФЗ РФ • Полная автономность и локальное хранение данных
                </Text>
              </View>
            </View>
            <Text className="text-slate-400 font-bold text-xs">→</Text>
          </TouchableOpacity>
        </View>

        {/* Секретный раздел: Меню разработчика (активируется только после 7 тапов по версии) */}
        {developerMode && (
          <View className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 mb-4 shadow-md">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-amber-400 text-[11px] font-bold uppercase tracking-wider">
                🛠️ Инженерное меню разработчика
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setDeveloperMode(false);
                  onPushToast?.('Режим разработчика отключён', '🔒', 'sky');
                }}
              >
                <Text className="text-slate-500 text-[10px] underline">Отключить</Text>
              </TouchableOpacity>
            </View>

            <View className="pt-1">
              <Text className="text-emerald-400 text-xs font-bold mb-2">
                ✓ Режим разработчика активен
              </Text>

              <View className="flex-row mb-2">
                <TouchableOpacity
                  onPress={() => {
                    addCash(1000000);
                    soundService.playCash();
                    onPushToast?.('+1 000 000 ₽ начислено!', '💰', 'emerald');
                  }}
                  className="flex-1 py-2 bg-emerald-950 border border-emerald-500/40 rounded-xl items-center mr-2 active:bg-emerald-900"
                >
                  <Text className="text-emerald-300 font-bold text-xs">+1 000 000 ₽</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    addCash(50000000);
                    soundService.playCash();
                    onPushToast?.('+50 000 000 ₽ начислено!', '💎', 'emerald');
                  }}
                  className="flex-1 py-2 bg-emerald-950 border border-emerald-500/40 rounded-xl items-center active:bg-emerald-900"
                >
                  <Text className="text-emerald-300 font-bold text-xs">+50 000 000 ₽</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => {
                  addXP(5000);
                  soundService.playSuccess?.();
                  onPushToast?.('+5 000 XP начислено!', '⭐', 'sky');
                }}
                className="py-2 bg-sky-950 border border-sky-500/40 rounded-xl items-center active:bg-sky-900 mb-2"
              >
                <Text className="text-sky-300 font-bold text-xs">⭐ Выдать +5 000 XP</Text>
              </TouchableOpacity>

              <View className="pt-1 mb-2">
                <Text className="text-slate-400 text-[10px] mb-1.5 font-bold uppercase">
                  Установить уровень:
                </Text>
                <View className="flex-row justify-between">
                  {[10, 20, 50].map((lvl) => (
                    <TouchableOpacity
                      key={lvl}
                      onPress={() => {
                        setLevel(lvl);
                        soundService.playSuccess?.();
                        onPushToast?.(`Уровень установлен на ${lvl}!`, '🎖️', 'amber');
                      }}
                      className="flex-1 py-1.5 bg-slate-950 border border-slate-700 rounded-lg items-center mx-1 active:bg-slate-800"
                    >
                      <Text className="text-white font-bold text-xs">{lvl} ур.</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                onPress={() => {
                  maxAllPerks();
                  soundService.playSuccess?.();
                  onPushToast?.('Все 10 навыков прокачаны на максимум!', '⚡', 'amber');
                }}
                className="py-2.5 bg-amber-950 border border-amber-500/40 rounded-xl items-center active:bg-amber-900 mb-2"
              >
                <Text className="text-amber-300 font-black text-xs">
                  ⚡ Макс. прокачка всех 10 навыков
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setTopEquipment();
                  soundService.playSuccess?.();
                  onPushToast?.('Выданы Коршун 2, Launch PROS 3 и Кран 3!', '🛠️', 'indigo');
                }}
                className="py-2.5 bg-purple-950 border border-purple-500/40 rounded-xl items-center active:bg-purple-900"
              >
                <Text className="text-purple-300 font-black text-xs">
                  🛠️ Выдать топовый цех и приборы (Tier 3)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Раздел 4: Опасная зона */}
        <View className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-4 shadow-md mb-4">
          <Text className="text-rose-400 text-[11px] font-bold uppercase tracking-wider mb-1">
            ⚠️ Опасная зона
          </Text>
          <Text className="text-slate-400 text-xs mb-3">
            Полный сброс всех сохранений, гаража, баланса и возврат к началу игры.
          </Text>

          <TouchableOpacity
            onPress={handleResetProgress}
            className="py-3 bg-rose-600 rounded-xl items-center active:bg-rose-700 shadow"
          >
            <Text className="text-white font-black text-xs">
              🗑️ Сбросить весь игровой прогресс
            </Text>
          </TouchableOpacity>
        </View>

        {/* Версия приложения и пасхалка (7 быстрых тапов для активации разработчика) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleVersionTap}
          className="items-center py-6 mb-8"
        >
          <Text className="text-slate-600 text-xs font-semibold">
            Барыга: Автоимперия v1.0.2
          </Text>
          <Text className="text-slate-700 text-[10px] mt-0.5">
            Сборка 107 (Release PKCS12) • 2026
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Модальное окно PIN-кода */}
      <Modal
        visible={pinModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPinModalVisible(false)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-4">
          <View className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl items-center">
            <Text className="text-3xl mb-2">🔐</Text>
            <Text className="text-white font-black text-base mb-1">
              Режим разработчика
            </Text>
            <Text className="text-slate-400 text-xs text-center mb-4">
              Введите PIN-код для разблокировки инженерного меню
            </Text>

            <TextInput
              value={pinInput}
              onChangeText={setPinInput}
              placeholder="PIN-код"
              placeholderTextColor="#64748b"
              keyboardType="number-pad"
              maxLength={6}
              secureTextEntry
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-center font-mono text-lg font-bold mb-2"
            />

            {pinError ? (
              <Text className="text-rose-400 text-[11px] font-bold mb-3">
                {pinError}
              </Text>
            ) : null}

            <View className="flex-row w-full mt-2">
              <TouchableOpacity
                onPress={() => setPinModalVisible(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 items-center mr-2 active:bg-slate-700"
              >
                <Text className="text-slate-300 font-bold text-xs">Отмена</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleVerifyPin}
                className="flex-1 py-2.5 rounded-xl bg-sky-600 items-center active:bg-sky-500 shadow"
              >
                <Text className="text-white font-black text-xs">Войти</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Модальное окно Политики конфиденциальности (152-ФЗ) */}
      <Modal
        visible={privacyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPrivacyModalVisible(false)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-4">
          <View className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl max-h-[80%]">
            <View className="flex-row items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <View className="flex-row items-center">
                <Text className="text-xl mr-2">🛡️</Text>
                <Text className="text-white font-black text-base">Политика конфиденциальности</Text>
              </View>
              <TouchableOpacity
                onPress={() => setPrivacyModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-800 items-center justify-center active:bg-slate-700"
              >
                <Text className="text-slate-400 font-bold text-xs">✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView className="pr-1" showsVerticalScrollIndicator={false}>
              <Text className="text-slate-300 text-xs leading-relaxed mb-3">
                Настоящая Политика конфиденциальности определяет правила обращения с данными пользователей мобильной игры «Барыга: Автоимперия» в соответствии с законодательством РФ (включая Федеральный закон № 152-ФЗ «О персональных данных») и требованиями магазинов приложений RuStore и Google Play.
              </Text>

              <View className="bg-slate-950 p-3 rounded-xl border border-slate-800 mb-2.5">
                <Text className="text-emerald-400 font-bold text-xs mb-1">1. Полная автономность и офлайн-режим</Text>
                <Text className="text-slate-400 text-[11px] leading-relaxed">
                  Игра работает полностью локально на мобильном устройстве пользователя и не требует обязательного подключения к сети Интернет для игрового процесса.
                </Text>
              </View>

              <View className="bg-slate-950 p-3 rounded-xl border border-slate-800 mb-2.5">
                <Text className="text-emerald-400 font-bold text-xs mb-1">2. Отсутствие сбора персональных данных</Text>
                <Text className="text-slate-400 text-[11px] leading-relaxed">
                  Приложение НЕ собирает, НЕ обрабатывает, НЕ хранит и НЕ передает третьим лицам персональные данные пользователей (включая ФИО, номера телефонов, адреса электронной почты, геолокацию, контакты или мультимедиа).
                </Text>
              </View>

              <View className="bg-slate-950 p-3 rounded-xl border border-slate-800 mb-2.5">
                <Text className="text-emerald-400 font-bold text-xs mb-1">3. Локальное хранение игрового прогресса</Text>
                <Text className="text-slate-400 text-[11px] leading-relaxed">
                  Все игровые данные (виртуальный баланс, список автомобилей в гараже, история сделок, очки навыков и пользовательские настройки) сохраняются строго во внутреннем изолированном хранилище вашего устройства (Sandbox / Local Storage).
                </Text>
              </View>

              <View className="bg-slate-950 p-3 rounded-xl border border-slate-800 mb-2.5">
                <Text className="text-emerald-400 font-bold text-xs mb-1">4. Отсутствие трекеров и телеметрии</Text>
                <Text className="text-slate-400 text-[11px] leading-relaxed">
                  В приложении отсутствуют сторонние аналитические трекеры, рекламные сети и скрытые механизмы профилирования пользователей.
                </Text>
              </View>

              <View className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <Text className="text-emerald-400 font-bold text-xs mb-1">5. Контактная информация</Text>
                <Text className="text-slate-400 text-[11px] leading-relaxed">
                  По любым вопросам относительно функционирования игры обращайтесь: support@baryga-game.ru.
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={() => setPrivacyModalVisible(false)}
              className="w-full py-3 mt-4 bg-sky-600 rounded-xl items-center active:bg-sky-500 shadow"
            >
              <Text className="text-white font-black text-xs">Понятно, закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};