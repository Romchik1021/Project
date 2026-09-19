import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';
import { tryAcquireActionLock } from '../utils/actionLock';
import { generateCarLot, generateInitialMarket } from '../utils/engine';
import { Car, CarTier } from '../types/game';

export interface MarketFilter {
  category: 'all' | CarTier | string;
  city: 'all' | string;
  search: string;
  sortBy: 'current_city' | 'price_asc' | 'price_desc' | 'year_desc' | 'speed_desc' | 'views';
}

export interface MarketState {
  marketCars: Car[];
  filter: MarketFilter;
  visibleCount: number;
  targetedCarId: string | null;

  // Экшены
  setFilter: (partial: Partial<MarketFilter>) => void;
  resetFilter: () => void;
  setVisibleCount: (count: number) => void;
  showMore: (step?: number) => void;
  payCarDeposit: (carId: string) => { success: boolean; error?: string; depositAmount: number; car?: Car };
  rotateMarket: (currentCity: string) => void;
  removeCar: (carId: string) => void;
  updateCar: (carId: string, updater: Partial<Car> | ((car: Car) => Car)) => void;
  blockSeller: (carId: string) => void;
  setTargetedCarId: (carId: string | null) => void;
  initMarketIfNeeded: () => void;
  resetMarket: () => void;
}

const DEFAULT_FILTER: MarketFilter = {
  category: 'all',
  city: 'all',
  search: '',
  sortBy: 'current_city'
};

export const useMarketStore = create<MarketState>()(
  persist(
    (set, get) => ({
      marketCars: [],
      filter: DEFAULT_FILTER,
      visibleCount: 15,
      targetedCarId: null,

      initMarketIfNeeded: () => {
        if (get().marketCars.length === 0) {
          set({ marketCars: generateInitialMarket(180) });
        }
      },

      setFilter: (partial) => {
        set(state => ({
          filter: { ...state.filter, ...partial },
          visibleCount: 15 // сброс пагинации при смене фильтра
        }));
      },

      resetFilter: () => {
        set({ filter: DEFAULT_FILTER, visibleCount: 15 });
      },

      setVisibleCount: (count) => {
        set({ visibleCount: count });
      },

      showMore: (step = 15) => {
        set(state => ({ visibleCount: state.visibleCount + step }));
      },

      payCarDeposit: (carId: string) => {
        if (!tryAcquireActionLock(350, 'pay_deposit')) {
          return { success: false, error: 'Действие уже выполняется', depositAmount: 0 };
        }

        const state = get();
        const targetCar = state.marketCars.find(c => c.id === carId);

        if (!targetCar) {
          return { success: false, error: 'Автомобиль не найден на рынке', depositAmount: 0 };
        }

        if ((targetCar as any).isDepositPaid) {
          return { success: false, error: 'Задаток за этот автомобиль уже внесён', depositAmount: 0 };
        }

        const depositAmount = 5000;

        set({
          marketCars: state.marketCars.map(c => {
            if (c.id === carId) {
              return {
                ...c,
                isDepositPaid: true,
                agreedPrice: Math.max(0, (c.agreedPrice || c.askingPrice) - depositAmount)
              } as Car;
            }
            return c;
          }),
          targetedCarId: carId
        });

        return { success: true, depositAmount, car: targetCar };
      },

      rotateMarket: (currentCity: string) => {
        const state = get();
        let remaining = state.marketCars.filter(c => !c.isBlocked && Math.random() > 0.20);

        const localBudgetCars = remaining.filter(c => c.city === currentCity && c.tier === 'budget');
        const needBudget = Math.max(0, 3 - localBudgetCars.length);

        for (let i = 0; i < needBudget; i++) {
          remaining.push(generateCarLot(remaining.length + 1, currentCity, 'budget'));
        }

        while (remaining.length < 180) {
          remaining.push(generateCarLot(remaining.length + 1));
        }

        set({ marketCars: remaining, visibleCount: 15 });
      },

      removeCar: (carId: string) => {
        set(state => ({
          marketCars: state.marketCars.filter(c => c.id !== carId),
          targetedCarId: state.targetedCarId === carId ? null : state.targetedCarId
        }));
      },

      updateCar: (carId: string, updater) => {
        set(state => ({
          marketCars: state.marketCars.map(c => {
            if (c.id === carId) {
              if (typeof updater === 'function') {
                return updater(c);
              }
              return { ...c, ...updater };
            }
            return c;
          })
        }));
      },

      blockSeller: (carId: string) => {
        set(state => ({
          marketCars: state.marketCars.map(c => c.id === carId ? { ...c, isBlocked: true } : c)
        }));
      },

      setTargetedCarId: (carId: string | null) => {
        set({ targetedCarId: carId });
      },

      resetMarket: () => {
        set({ marketCars: generateInitialMarket(180), visibleCount: 15, targetedCarId: null });
      }
    }),
    {
      name: 'baryga_market_store',
      storage: createJSONStorage(() => mmkvStorage),
      onRehydrateStorage: () => (state) => {
        if (state && (!state.marketCars || state.marketCars.length === 0)) {
          state.marketCars = generateInitialMarket(180);
        }
      }
    }
  )
);
