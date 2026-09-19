import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';

export type BankTransactionType = 'income' | 'expense';

export type BankCategory =
  | 'all'
  | 'car_buy'
  | 'car_sale'
  | 'repair'
  | 'part_out'
  | 'freelance'
  | 'tools'
  | 'garage'
  | 'tickets'
  | 'achieve'
  | 'endgame'
  | 'blog'
  | 'contract'
  | 'db_check'
  | 'other';

export interface BankRecord {
  id: string;
  day: number;
  time: string;
  type: BankTransactionType;
  title: string;
  amount: number;
  category: string;
}

export interface BankState {
  bankHistory: BankRecord[];
  filter: 'all' | 'income' | 'expense' | string;

  // Экшены
  addRecord: (
    type: BankTransactionType,
    title: string,
    amount: number,
    category?: string,
    day?: number,
    time?: string
  ) => void;
  setFilter: (filter: 'all' | 'income' | 'expense' | string) => void;
  getFilteredRecords: () => BankRecord[];
  clearHistory: () => void;
}

export const useBankStore = create<BankState>()(
  persist(
    (set, get) => ({
      bankHistory: [],
      filter: 'all',

      addRecord: (type, title, amount, category = 'other', day = 1, time = '12:00') => {
        const newRecord: BankRecord = {
          id: 'tx_' + Math.random().toString(36).substring(2, 9),
          day,
          time,
          type,
          title,
          amount,
          category
        };

        // Сохраняем максимум 80 последних транзакций для экономии памяти и производительности
        set(state => ({
          bankHistory: [newRecord, ...state.bankHistory].slice(0, 80)
        }));
      },

      setFilter: (filter) => {
        set({ filter });
      },

      getFilteredRecords: () => {
        const { bankHistory, filter } = get();
        if (filter === 'all') return bankHistory;
        if (filter === 'income' || filter === 'expense') {
          return bankHistory.filter(r => r.type === filter);
        }
        return bankHistory.filter(r => r.category === filter);
      },

      clearHistory: () => {
        set({ bankHistory: [] });
      }
    }),
    {
      name: 'baryga_bank_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
