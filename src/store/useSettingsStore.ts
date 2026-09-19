import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';

export interface SettingsState {
  theme: 'slate' | 'dark' | 'light' | string;
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  showHints: boolean;
  compactNumbers: boolean;
  developerMode: boolean;
  toastDuration: number;

  // Экшены
  setTheme: (theme: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setShowHints: (show: boolean) => void;
  setCompactNumbers: (compact: boolean) => void;
  setDeveloperMode: (dev: boolean) => void;
  setToastDuration: (duration: number) => void;
  updateSettings: (partial: Partial<SettingsState>) => void;
  resetSettings: () => void;
}

export const DEFAULT_SETTINGS = {
  theme: 'slate',
  soundEnabled: true,
  soundVolume: 0.8,
  hapticsEnabled: true,
  showHints: true,
  compactNumbers: false,
  developerMode: false,
  toastDuration: 4000
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (theme) => set({ theme }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setSoundVolume: (soundVolume) => set({ soundVolume: Math.max(0, Math.min(1, soundVolume)) }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setShowHints: (showHints) => set({ showHints }),
      setCompactNumbers: (compactNumbers) => set({ compactNumbers }),
      setDeveloperMode: (developerMode) => set({ developerMode }),
      setToastDuration: (toastDuration) => set({ toastDuration }),

      updateSettings: (partial) => set(state => ({ ...state, ...partial })),

      resetSettings: () => set({ ...DEFAULT_SETTINGS })
    }),
    {
      name: 'baryga_settings_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
