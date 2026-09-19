import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';

export type ScandalProblem = 'legal_ban' | 'vin_cut' | 'check_taped' | 'elm_cleared';

export interface PendingScandal {
  id: string | number;
  carName: string;
  buyerName: string;
  buyerType: string;
  problem: ScandalProblem;
  dueDay: number;
}

export interface ResolvedScandalResult {
  scandal: PendingScandal;
  fine: number;
  repDrop: number;
  message: string;
}

export interface ScandalState {
  scandals: PendingScandal[];

  // Экшены
  addScandal: (scandal: PendingScandal) => void;
  resolveScandals: (currentDay: number) => ResolvedScandalResult[];
  clearScandals: () => void;
}

export const useScandalStore = create<ScandalState>()(
  persist(
    (set, get) => ({
      scandals: [],

      addScandal: (scandal: PendingScandal) => {
        set(state => ({
          scandals: [...state.scandals, scandal],
        }));
      },

      resolveScandals: (currentDay: number) => {
        const state = get();
        const resolved: ResolvedScandalResult[] = [];
        const remaining: PendingScandal[] = [];

        state.scandals.forEach(scandal => {
          if (scandal.dueDay <= currentDay) {
            let fine = 15000;
            let repDrop = 0.6;
            let message = '';

            if (scandal.problem === 'legal_ban') {
              fine = 35000;
              repDrop = 1.0;
              message = `⚠️ СКАНДАЛ В ГИБДД! ${scandal.buyerName} получил отказ в регистрации «${scandal.carName}»: наложен арест ФССП! Списан штраф приставов -${fine.toLocaleString()} ₽, репутация: -${repDrop.toFixed(1)}!`;
            } else if (scandal.problem === 'vin_cut') {
              fine = 65000;
              repDrop = 1.8;
              message = `🚨 УГОЛОВНЫЙ РОЗЫСК! Экспертиза ГИБДД аннулировала учёт «${scandal.carName}»: вварена криминальная планка! ${scandal.buyerName} написал заявление в полицию. Убыток -${fine.toLocaleString()} ₽, репутация: -${repDrop.toFixed(1)}!`;
            } else {
              fine = 15000;
              repDrop = 0.6;
              message = `⚠️ ПРЕТЕНЗИЯ ОТ ПОКУПАТЕЛЯ! У «${scandal.carName}» сгорел мотор. ${scandal.buyerName} нашёл обманку приборки (чек/ELM) и грозит судом. Выплачена компенсация -${fine.toLocaleString()} ₽, репутация: -${repDrop.toFixed(1)}.`;
            }

            resolved.push({
              scandal,
              fine,
              repDrop,
              message,
            });
          } else {
            remaining.push(scandal);
          }
        });

        set({ scandals: remaining });
        return resolved;
      },

      clearScandals: () => {
        set({ scandals: [] });
      },
    }),
    {
      name: 'baryga_scandals_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
