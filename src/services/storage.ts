import { StateStorage } from 'zustand/middleware';

const memoryMap = new Map<string, string>();

export interface AppStorage extends StateStorage {
  clearAll: () => void;
}

export const mmkvStorage: AppStorage = {
  getItem: (name: string) => memoryMap.get(name) ?? null,
  setItem: (name: string, value: string) => {
    memoryMap.set(name, value);
  },
  removeItem: (name: string) => {
    memoryMap.delete(name);
  },
  clearAll: () => {
    memoryMap.clear();
  },
};

export const storage = mmkvStorage;