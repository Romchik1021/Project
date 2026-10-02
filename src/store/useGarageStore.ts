import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';
import { tryAcquireActionLock } from '../utils/actionLock';
import { Car } from '../types/game';
export {
  MAX_GARAGE_CAPACITY,
  GARAGE_EXPAND_BASE_COST,
  GARAGE_EXPAND_GROWTH_RATE,
  calculateGarageExpandCost,
} from './usePlayerStore';

export interface GarageState {
  garage: Car[];
  filter: 'all' | string;
  sortBy: 'date_added' | 'price_asc' | 'price_desc' | 'power';

  // Экшены
  addCarToGarage: (car: Car) => boolean;
  removeCarFromGarage: (carId: string) => void;
  updateGarageCar: (carId: string, updater: Partial<Car> | ((car: Car) => Car)) => void;
  toggleListed: (carId: string) => boolean;
  setCustomSellingPrice: (carId: string, price: number) => void;
  setFilter: (filter: string) => void;
  setSortBy: (sortBy: 'date_added' | 'price_asc' | 'price_desc' | 'power') => void;

  partOutItem: (
    carId: string,
    itemKey: 'sub' | 'wheels' | 'plate',
    income: number,
    dismantlePerk?: number
  ) => { success: boolean; earned: number; allStripped?: boolean };

  repairCheckEngine: (
    carId: string,
    isOriginal: boolean,
    garageTier: number,
    mechanicPerk?: number,
    garageBossPerk?: number
  ) => { success: boolean; cost: number; error?: string; errCode?: string };

  tapeCheckEngine: (carId: string) => { success: boolean; cost: number };
  clearWithELM: (carId: string) => { success: boolean; cost: number };

  applyProCoding: (
    carId: string,
    obdTier: number,
    itDiagnosticPerk?: number
  ) => { success: boolean; bonus: number; error?: string };

  scrapGarageCar: (carId: string) => { success: boolean; scrapPrice: number; car?: Car };

  resolveReservedDeposits: (currentDay: number) => Array<{ car: Car; finalPayment: number }>;

  resetGarage: () => void;
}

export const useGarageStore = create<GarageState>()(
  persist(
    (set, get) => ({
      garage: [],
      filter: 'all',
      sortBy: 'date_added',

      addCarToGarage: (car: Car) => {
        set(state => ({
          garage: [
            {
              ...car,
              dateAdded: Date.now(),
              isListed: false,
              customSellingPrice: car.currentValue || car.marketValue || car.askingPrice
            } as any,
            ...state.garage
          ]
        }));
        return true;
      },

      removeCarFromGarage: (carId: string) => {
        set(state => ({
          garage: state.garage.filter(c => c.id !== carId)
        }));
      },

      updateGarageCar: (carId: string, updater) => {
        set(state => ({
          garage: state.garage.map(c => {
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

      toggleListed: (carId: string) => {
        if (!tryAcquireActionLock(200, 'toggle_listed')) return false;
        let newState = false;
        set(state => ({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              newState = !(c as any).isListed;
              return { ...c, isListed: newState } as any;
            }
            return c;
          })
        }));
        return newState;
      },

      setCustomSellingPrice: (carId: string, price: number) => {
        set(state => ({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              return { ...c, customSellingPrice: Math.max(0, price) } as any;
            }
            return c;
          })
        }));
      },

      setFilter: (filter: string) => {
        set({ filter });
      },

      setSortBy: (sortBy) => {
        set({ sortBy });
      },

      partOutItem: (carId, itemKey, income, dismantlePerk = 0) => {
        if (!tryAcquireActionLock(350, 'part_out')) {
          return { success: false, earned: 0 };
        }

        const state = get();
        const car = state.garage.find(c => c.id === carId);
        if (!car) return { success: false, earned: 0 };

        if (itemKey === 'sub' && !car.mods?.hasSub) return { success: false, earned: 0 };
        if (itemKey === 'wheels' && !car.mods?.hasWheels) return { success: false, earned: 0 };
        if (itemKey === 'plate' && !car.mods?.hasCoolPlate) return { success: false, earned: 0 };

        const bonusDismantle = 1 + dismantlePerk * 0.08;
        const finalIncome = Math.round(income * bonusDismantle);
        let allStripped = false;

        set({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              const newMods = { ...c.mods };
              let newCustomPrice = (c as any).customSellingPrice || c.currentValue || c.askingPrice;
              let newValue = c.currentValue || c.marketValue || c.askingPrice;

              if (itemKey === 'sub') {
                newMods.hasSub = false;
                newMods.audio = { name: 'Штатные динамики', value: 0, desc: 'Завод' };
                const deduction = Math.round(income * 0.65);
                newCustomPrice = Math.max(1000, newCustomPrice - deduction);
                newValue = Math.max(1000, newValue - deduction);
              }

              if (itemKey === 'wheels') {
                newMods.hasWheels = false;
                newMods.wheels = { name: 'R14 Заводские штампы', value: 0, desc: 'Штампы' };
                const deduction = Math.round(income * 0.65);
                newCustomPrice = Math.max(1000, newCustomPrice - deduction);
                newValue = Math.max(1000, newValue - deduction);
              }

              if (itemKey === 'plate') {
                newMods.hasCoolPlate = false;
                newMods.coolPlateObj = null;
                newMods.plateNumber = `А${Math.floor(100 + Math.random() * 899)}УК154`;
                const deduction = Math.round(income * 0.80);
                newCustomPrice = Math.max(1000, newCustomPrice - deduction);
                newValue = Math.max(1000, newValue - deduction);
              }

              const strippedList = [...((c as any).strippedMods || [])];
              if (!strippedList.includes(itemKey)) strippedList.push(itemKey);

              if (!newMods.hasSub && !newMods.hasWheels && !newMods.hasCoolPlate) {
                allStripped = true;
              }

              return {
                ...c,
                mods: newMods,
                currentValue: newValue,
                customSellingPrice: newCustomPrice,
                strippedMods: strippedList
              } as any;
            }
            return c;
          })
        });

        return { success: true, earned: finalIncome, allStripped };
      },

      repairCheckEngine: (carId, isOriginal, garageTier, mechanicPerk = 0, garageBossPerk = 0) => {
        if (!tryAcquireActionLock(350, 'repair_check')) {
          return { success: false, cost: 0, error: 'Действие уже выполняется' };
        }

        const state = get();
        const car = state.garage.find(c => c.id === carId);
        if (!car || !car.obdErrors || car.obdErrors.length === 0) {
          return { success: false, cost: 0, error: 'Ошибок ЭБУ не обнаружено' };
        }

        const err = car.obdErrors[0];
        let discount = 1 - mechanicPerk * 0.1 - garageBossPerk * 0.06;
        if (garageTier === 1) discount *= 0.75;
        if (garageTier >= 2) discount *= 0.50;

        const tierMultipliers: Record<string, number> = {
          budget: 0.8,
          comfort: 1.3,
          business: 2.2,
          suv: 3.5,
          sport: 5.0,
          luxury: 6.0
        };
        const multiplier = tierMultipliers[car.tier] || 1.0;

        let cost = Math.round(err.cost * multiplier * Math.max(0.2, discount));
        if (isOriginal) cost = Math.round(cost * 1.35);

        set({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              const origBonus = isOriginal ? 0.35 + garageBossPerk * 0.04 : 0.20;
              const nextVal = (c.currentValue || c.askingPrice) + Math.round(err.cost * multiplier * (1 + origBonus));
              return {
                ...c,
                obdErrors: [],
                currentValue: nextVal,
                isOriginalServiced: isOriginal,
                repairSpent: ((c as any).repairSpent || 0) + cost,
                customSellingPrice: Math.max((c as any).customSellingPrice || 0, nextVal),
                knownDefects: (c.knownDefects || []).filter(d => d !== 'obd')
              } as any;
            }
            return c;
          })
        });

        return { success: true, cost, errCode: err.code };
      },

      tapeCheckEngine: (carId: string) => {
        if (!tryAcquireActionLock(200, 'tape_check')) return { success: false, cost: 0 };
        const cost = 300;
        set(state => ({
          garage: state.garage.map(c => c.id === carId ? { ...c, mods: { ...c.mods, checkTaped: true } } : c)
        }));
        return { success: true, cost };
      },

      clearWithELM: (carId: string) => {
        if (!tryAcquireActionLock(200, 'elm_clear')) return { success: false, cost: 0 };
        const cost = 500;
        set(state => ({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              return {
                ...c,
                mods: { ...(c.mods || {}), checkTaped: false, elmCleared: true },
                obdErrors: [],
                knownDefects: (c.knownDefects || []).filter(d => d !== 'obd')
              } as any;
            }
            return c;
          })
        }));
        return { success: true, cost };
      },

      applyProCoding: (carId: string, obdTier: number, itDiagnosticPerk = 0) => {
        if (!tryAcquireActionLock(350, 'pro_coding')) {
          return { success: false, bonus: 0, error: 'Действие уже выполняется' };
        }

        if (obdTier < 3) {
          return { success: false, bonus: 0, error: 'Требуется сканер Launch PROS (Тир 3)' };
        }

        const state = get();
        const car = state.garage.find(c => c.id === carId);
        if (!car || (car as any).isCodedExtra) {
          return { success: false, bonus: 0, error: 'ЭБУ этого автомобиля уже закодирован' };
        }

        const bonusPct = 0.08 + itDiagnosticPerk * 0.014;
        const currentVal = car.currentValue || car.askingPrice;
        const bonus = Math.round(currentVal * bonusPct);

        set({
          garage: state.garage.map(c => {
            if (c.id === carId) {
              const updatedVal = (c.currentValue || c.askingPrice) + bonus;
              return {
                ...c,
                isCodedExtra: true,
                hasProCertificate: true,
                currentValue: updatedVal,
                customSellingPrice: ((c as any).customSellingPrice || updatedVal) + bonus
              } as any;
            }
            return c;
          })
        });

        return { success: true, bonus };
      },

      scrapGarageCar: (carId: string) => {
        if (!tryAcquireActionLock(350, 'scrap_car')) {
          return { success: false, scrapPrice: 0 };
        }

        const state = get();
        const car = state.garage.find(c => c.id === carId);
        if (!car) return { success: false, scrapPrice: 0 };

        const currentVal = car.currentValue || car.marketValue || car.askingPrice;
        const scrapPrice = Math.max(8000, Math.round(currentVal * 0.30));

        set({
          garage: state.garage.filter(c => c.id !== carId)
        });

        return { success: true, scrapPrice, car };
      },

      resolveReservedDeposits: (currentDay: number) => {
        const state = get();
        const closedDeposits: Array<{ car: Car; finalPayment: number }> = [];
        const remainingGarage: Car[] = [];

        state.garage.forEach(car => {
          const c = car as any;
          if (c.reservedDeposit && c.reservedDay && c.reservedDay < currentDay) {
            const finalPayment = Math.max(0, (c.reservedOffer || c.currentValue || c.askingPrice) - c.reservedDeposit);
            closedDeposits.push({ car, finalPayment });
          } else {
            remainingGarage.push(car);
          }
        });

        if (closedDeposits.length > 0) {
          set({ garage: remainingGarage });
        }

        return closedDeposits;
      },

      resetGarage: () => {
        set({ garage: [], filter: 'all', sortBy: 'date_added' });
      }
    }),
    {
      name: 'baryga_garage_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
