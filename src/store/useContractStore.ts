import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';
import { Contract } from '../types/game';
import { generateContractData } from '../utils/engine';

export interface ContractState {
  contracts: Contract[];

  // Экшены
  initContractsIfNeeded: () => void;
  refreshContracts: () => void;
  completeContract: (id: string | number) => void;
  resetContracts: () => void;
}

export const useContractStore = create<ContractState>()(
  persist(
    (set, get) => ({
      contracts: [],

      initContractsIfNeeded: () => {
        if (get().contracts.length === 0) {
          const now = Date.now();
          const initial: Contract[] = [
            generateContractData(`c_${now}_1`, 0),
            generateContractData(`c_${now}_2`, 1),
            generateContractData(`c_${now}_3`, 2),
          ];
          set({ contracts: initial });
        }
      },

      refreshContracts: () => {
        const now = Date.now();
        const fresh: Contract[] = [
          generateContractData(`c_${now}_1`, 0),
          generateContractData(`c_${now}_2`, 1),
          generateContractData(`c_${now}_3`, 2),
        ];
        set({ contracts: fresh });
      },

      completeContract: (id: string | number) => {
        set(state => ({
          contracts: state.contracts.map(c =>
            c.id === id ? { ...c, done: true } : c
          ),
        }));
      },

      resetContracts: () => {
        set({ contracts: [] });
      },
    }),
    {
      name: 'baryga_contracts_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
