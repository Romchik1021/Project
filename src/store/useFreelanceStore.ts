import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';
import { tryAcquireActionLock } from '../utils/actionLock';
import { generateFreelanceOrders } from '../utils/engine';
import { FreelanceOrder } from '../types/game';

export interface FreelanceState {
  freelanceOrders: FreelanceOrder[];
  activeFreelanceOrder: FreelanceOrder | null;
  freelanceZoneMeasurements: Record<string, number>;
  freelanceEcuDone: boolean;
  freelanceLegalDone: boolean;

  // Экшены
  initOrdersIfNeeded: (city?: string) => void;
  refreshOrders: (city?: string) => void;
  setOrders: (orders: FreelanceOrder[]) => void;
  setActiveOrder: (order: FreelanceOrder | null) => void;
  recordZoneMeasurement: (zoneKey: string, value: number) => void;
  setEcuScanDone: (done?: boolean) => void;
  setLegalCheckDone: (done?: boolean) => void;
  canCompleteActiveOrder: () => boolean;
  completeActiveOrder: () => { success: boolean; error?: string; order?: FreelanceOrder };
  resetMeasurements: () => void;
}

export const useFreelanceStore = create<FreelanceState>()(
  persist(
    (set, get) => ({
      freelanceOrders: [],
      activeFreelanceOrder: null,
      freelanceZoneMeasurements: {},
      freelanceEcuDone: false,
      freelanceLegalDone: false,

      initOrdersIfNeeded: (city = 'Новосибирск') => {
        if (get().freelanceOrders.length === 0) {
          set({ freelanceOrders: generateFreelanceOrders(city) });
        }
      },

      refreshOrders: (city = 'Новосибирск') => {
        set({
          freelanceOrders: generateFreelanceOrders(city),
          activeFreelanceOrder: null,
          freelanceZoneMeasurements: {},
          freelanceEcuDone: false,
          freelanceLegalDone: false
        });
      },

      setOrders: (orders: FreelanceOrder[]) => {
        set({
          freelanceOrders: orders,
          activeFreelanceOrder: null,
          freelanceZoneMeasurements: {},
          freelanceEcuDone: false,
          freelanceLegalDone: false
        });
      },

      setActiveOrder: (order) => {
        set({
          activeFreelanceOrder: order,
          freelanceZoneMeasurements: {},
          freelanceEcuDone: false,
          freelanceLegalDone: false
        });
      },

      recordZoneMeasurement: (zoneKey, value) => {
        set(state => ({
          freelanceZoneMeasurements: {
            ...state.freelanceZoneMeasurements,
            [zoneKey]: value
          }
        }));
      },

      setEcuScanDone: (done = true) => {
        set({ freelanceEcuDone: done });
      },

      setLegalCheckDone: (done = true) => {
        set({ freelanceLegalDone: done });
      },

      canCompleteActiveOrder: () => {
        const { activeFreelanceOrder, freelanceZoneMeasurements, freelanceEcuDone, freelanceLegalDone } = get();
        if (!activeFreelanceOrder) return false;

        const hasZones = activeFreelanceOrder.zones && activeFreelanceOrder.zones.length > 0;
        const hasEcu = activeFreelanceOrder.ecuData && activeFreelanceOrder.ecuData.length > 0;
        const hasLegal = activeFreelanceOrder.legalData && activeFreelanceOrder.legalData.length > 0;

        const zonesComplete = !hasZones || Object.keys(freelanceZoneMeasurements).length >= activeFreelanceOrder.zones!.length;
        const ecuComplete = !hasEcu || freelanceEcuDone;
        const legalComplete = !hasLegal || freelanceLegalDone;

        return zonesComplete && ecuComplete && legalComplete;
      },

      completeActiveOrder: () => {
        if (!tryAcquireActionLock(400, 'complete_freelance')) {
          return { success: false, error: 'Действие уже выполняется' };
        }

        const state = get();
        const order = state.activeFreelanceOrder;
        if (!order) return { success: false, error: 'Заказ не выбран' };

        if (!state.canCompleteActiveOrder()) {
          return { success: false, error: 'Выполните все пункты диагностического листа перед отправкой отчёта' };
        }

        set({
          freelanceOrders: state.freelanceOrders.map(o => o.id === order.id ? { ...o, status: 'completed' } : o),
          activeFreelanceOrder: null,
          freelanceZoneMeasurements: {},
          freelanceEcuDone: false,
          freelanceLegalDone: false
        });

        return { success: true, order };
      },

      resetMeasurements: () => {
        set({
          freelanceZoneMeasurements: {},
          freelanceEcuDone: false,
          freelanceLegalDone: false
        });
      }
    }),
    {
      name: 'baryga_freelance_store',
      storage: createJSONStorage(() => mmkvStorage),
      onRehydrateStorage: () => (state) => {
        if (state && (!state.freelanceOrders || state.freelanceOrders.length === 0)) {
          state.freelanceOrders = generateFreelanceOrders('Новосибирск');
        }
      }
    }
  )
);
