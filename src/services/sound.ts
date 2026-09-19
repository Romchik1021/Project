import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../store/useSettingsStore';

export const playSound = async (_soundName: string) => {
  // Заглушка: нативный expo-av удален для стабильности APK
  return;
};

export const playHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  try {
    const isHapticsEnabled = useSettingsStore.getState().vibrationEnabled;
    if (!isHapticsEnabled) return;

    if (type === 'heavy') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (type === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch (e) {
    // Игнорируем ошибки вибромотора на старых устройствах
  }
};

export const stopAllSounds = async () => { };

export const soundService = {
  playTap: () => playHaptic('light'),
  playCash: () => playHaptic('medium'),
  playSuccess: () => playHaptic('medium'),
  playBuzzer: () => playHaptic('heavy'),
  playGauge: (isPutty = false) => playHaptic(isPutty ? 'heavy' : 'medium'),
  playRevSound: (isRevving = false) => playHaptic(isRevving ? 'heavy' : 'medium'),
  playPhoneRing: () => playHaptic('medium'),
  stopPhoneRing: () => {},
  startAmbient: (_mode?: string) => {},
  stopAmbient: () => {},
  cleanup: async () => {},
};