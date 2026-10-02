import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../services/storage';
import { tryAcquireActionLock } from '../utils/actionLock';
import { ACHIEVEMENTS_DB, EQUIP_PRICES } from '../constants/database';
import { getRequiredXP } from '../utils/engine';
import { Achievement, PlayerEquipment } from '../types/game';

export const MAX_GARAGE_CAPACITY = 105;
export const GARAGE_EXPAND_BASE_COST = 50000;
export const GARAGE_EXPAND_GROWTH_RATE = 1.06;

/**
 * Расчёт стоимости следующего расширения гаража (+6% за каждый купленный слот, округление до сотен).
 */
export const calculateGarageExpandCost = (paidGarageExpansionsCount: number): number => {
  const count = Math.max(0, paidGarageExpansionsCount || 0);
  const rawCost = Math.round(GARAGE_EXPAND_BASE_COST * Math.pow(GARAGE_EXPAND_GROWTH_RATE, count));
  return Math.round(rawCost / 100) * 100;
};

export interface PlayerPerks {
  eye: number;
  psychologist: number;
  mechanic: number;
  bargain: number;
  logistics: number;
  media: number;
  it_diagnostic: number;
  lawyer: number;
  dismantle: number;
  garage_boss: number;
  [key: string]: number;
}

export interface PlayerState {
  name: string;
  hasCompletedIntro: boolean;
  homeCity: string;
  currentCity: string;
  cash: number;
  totalProfit: number;
  rep: number;
  subscribers: number;
  day: number;
  hour: number;
  minute: number;
  season: string;
  garageCapacity: number;
  hasClaimedFreeGarageExpansion: boolean;
  paidGarageExpansionsCount: number;
  soldCount: number;
  level: number;
  xp: number;
  skillPoints: number;
  repairsCount: number;
  originalRepairsCount: number;
  contractsCompleted: number;
  freelanceCompleted: number;
  boughtCities: string[];
  endgameGoal: string;
  completedEndgames: string[];
  museumCars: string[];
  govCars: string[];
  prestigeLevel: number;
  perks: PlayerPerks;
  equipment: PlayerEquipment;
  unlockedAchievements: string[];
  lastVideoDay: number;
  garageAuctionsToday: number;
  containerAuctionsThisEvent: number;
  lastContainerEventDay: number;
  starterQuests: {
    step1BoughtCar: boolean;
    step2Repaired: boolean;
    step3SoldMarkup: boolean;
    isCompleted: boolean;
    isClaimed: boolean;
  };

  // Экшены
  completeStarterQuestStep: (step: 1 | 2 | 3) => void;
  claimStarterQuestReward: () => boolean;
  addCash: (amount: number) => void;
  spendCash: (amount: number) => boolean;
  addXP: (amount: number) => { levelUps: number[] };
  addTime: (mins: number, label?: string) => void;
  upgradePerk: (perkKey: keyof PlayerPerks) => boolean;
  buyEquipment: (category: 'gaugeTier' | 'obdTier' | 'garageTier', tier: number, tradeInCredit?: number) => boolean;
  expandGarage: (cost?: number) => boolean;
  claimFreeGarageSlot: () => boolean;
  buyCity: (cityId: string, price: number) => boolean;
  setCity: (cityName: string) => void;
  selectEndgameGoal: (goalId: string) => boolean;
  checkAchievements: (type?: string, val?: number, uniqueCarsCount?: number) => Achievement[];
  nextDay: (garageCount: number) => { emergencyGrant: number; newDay: number };
  incrementSoldCount: () => void;
  incrementRepairsCount: (isOriginal?: boolean) => void;
  incrementContractsCompleted: () => void;
  incrementFreelanceCompleted: () => void;
  incrementFreelanceCount?: () => void;
  setSubscribers: (subs: number) => void;
  addSubscribers: (count: number) => void;
  updateRep: (delta: number) => void;
  setLastVideoDay: (day: number) => void;
  setLevel: (level: number) => void;
  maxAllPerks: () => void;
  setTopEquipment: () => void;
  setCompletedIntro: (name: string, startingCity?: string, bonusType?: string) => void;
  resetPlayer: () => void;
  setGarageAuctionsToday: (count: number) => void;
  setContainerAuctionsThisEvent: (count: number) => void;
  setLastContainerEventDay: (day: number) => void;
}

export const INITIAL_PLAYER_STATE = {
  name: '',
  hasCompletedIntro: false,
  homeCity: 'Новосибирск',
  currentCity: 'Новосибирск',
  cash: 75000,
  totalProfit: 0,
  rep: 5.0,
  subscribers: 50,
  day: 1,
  hour: 12,
  minute: 30,
  season: 'Лето ☀️',
  garageCapacity: 2,
  hasClaimedFreeGarageExpansion: false,
  paidGarageExpansionsCount: 0,
  soldCount: 0,
  level: 1,
  xp: 0,
  skillPoints: 0,
  repairsCount: 0,
  originalRepairsCount: 0,
  contractsCompleted: 0,
  freelanceCompleted: 0,
  boughtCities: [],
  endgameGoal: 'monopoly',
  completedEndgames: [],
  museumCars: [],
  govCars: [],
  prestigeLevel: 0,
  perks: {
    eye: 0,
    psychologist: 0,
    mechanic: 0,
    bargain: 0,
    logistics: 0,
    media: 0,
    it_diagnostic: 0,
    lawyer: 0,
    dismantle: 0,
    garage_boss: 0
  },
  equipment: {
    gaugeTier: 0,
    obdTier: 0,
    garageTier: 0
  },
  unlockedAchievements: [],
  lastVideoDay: 0,
  garageAuctionsToday: 0,
  containerAuctionsThisEvent: 0,
  lastContainerEventDay: 0,
  starterQuests: {
    step1BoughtCar: false,
    step2Repaired: false,
    step3SoldMarkup: false,
    isCompleted: false,
    isClaimed: false
  },
};

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      ...INITIAL_PLAYER_STATE,

      addCash: (amount: number) => {
        if (amount === 0) return;
        set(state => ({
          cash: state.cash + amount,
          totalProfit: amount > 0 ? state.totalProfit + amount : state.totalProfit
        }));
      },

      spendCash: (amount: number) => {
        if (!tryAcquireActionLock(150, 'player_spend')) return false;
        const currentCash = get().cash;
        if (currentCash < amount) return false;
        set(state => ({ cash: state.cash - amount }));
        return true;
      },

      addXP: (amount: number) => {
        const state = get();
        let nextXP = state.xp + amount;
        let nextLvl = state.level;
        let nextSP = state.skillPoints;
        const levelUps: number[] = [];
        let reqXP = getRequiredXP(nextLvl);

        while (nextXP >= reqXP) {
          nextXP -= reqXP;
          nextLvl += 1;
          nextSP += 3;
          levelUps.push(nextLvl);
          reqXP = getRequiredXP(nextLvl);
        }

        set({
          xp: nextXP,
          level: nextLvl,
          skillPoints: nextSP
        });

        return { levelUps };
      },

      addTime: (mins: number, _label?: string) => {
        set(state => {
          const totalMinutes = state.hour * 60 + state.minute + Math.max(0, mins);
          const newDay = state.day + Math.floor(totalMinutes / (24 * 60));
          const dayMinutes = totalMinutes % (24 * 60);
          const newH = Math.floor(dayMinutes / 60);
          const newM = dayMinutes % 60;
          return { day: newDay, hour: newH, minute: newM };
        });
      },

      upgradePerk: (perkKey: keyof PlayerPerks) => {
        if (!tryAcquireActionLock(200, 'upgrade_perk')) return false;
        const state = get();
        if (state.skillPoints < 1) return false;
        const currentVal = state.perks[perkKey] || 0;
        if (currentVal >= 5) return false;

        set({
          skillPoints: state.skillPoints - 1,
          perks: {
            ...state.perks,
            [perkKey]: currentVal + 1
          }
        });
        return true;
      },

      buyEquipment: (category, tier, tradeInCredit = 0) => {
        if (!tryAcquireActionLock(350, 'buy_equipment')) return false;
        const state = get();
        const baseCost = EQUIP_PRICES[category]?.[tier] || 0;
        const finalCost = Math.max(0, baseCost - tradeInCredit);

        if (state.cash < finalCost) return false;

        set({
          cash: state.cash - finalCost,
          equipment: {
            ...state.equipment,
            [category]: tier
          }
        });

        get().addTime(35, 'Покупка оборудования');
        get().addXP(50);

        // Проверка достижения полного оснащения цеха
        get().checkAchievements();
        return true;
      },

      expandGarage: (customCost?: number) => {
        if (!tryAcquireActionLock(350, 'expand_garage')) return false;
        const state = get();
        if (state.garageCapacity >= MAX_GARAGE_CAPACITY) return false;
        const cost = customCost !== undefined ? customCost : calculateGarageExpandCost(state.paidGarageExpansionsCount || 0);
        if (state.cash < cost) return false;

        set({
          cash: state.cash - cost,
          garageCapacity: Math.min(MAX_GARAGE_CAPACITY, state.garageCapacity + 1),
          paidGarageExpansionsCount: (state.paidGarageExpansionsCount || 0) + 1
        });

        get().checkAchievements('garage_king');
        return true;
      },

      claimFreeGarageSlot: () => {
        if (!tryAcquireActionLock(350, 'free_garage_slot')) return false;
        const state = get();
        if (state.garageCapacity >= MAX_GARAGE_CAPACITY) return false;
        if (state.hasClaimedFreeGarageExpansion) return false;

        set({
          garageCapacity: Math.min(MAX_GARAGE_CAPACITY, state.garageCapacity + 1),
          hasClaimedFreeGarageExpansion: true
        });

        get().checkAchievements('garage_king');
        return true;
      },

      buyCity: (cityId: string, price: number) => {
        if (!tryAcquireActionLock(350, 'buy_city')) return false;
        const state = get();
        if (state.cash < price) return false;
        if (state.boughtCities.includes(cityId)) return false;

        set({
          cash: state.cash - price,
          boughtCities: [...state.boughtCities, cityId]
        });

        get().checkAchievements('fed_network');
        return true;
      },

      setCity: (cityName: string) => {
        set({ currentCity: cityName });
      },

      selectEndgameGoal: (goalId: string) => {
        const state = get();
        if (state.level < 10) return false;
        if (state.completedEndgames.includes(goalId)) return false;
        set({ endgameGoal: goalId });
        return true;
      },

      checkAchievements: (type = '', val = 0, uniqueCarsCount = 0) => {
        const state = get();
        const currentUnlocked = new Set(state.unlockedAchievements || []);
        const newUnlocked: Achievement[] = [];
        let cashBonus = 0;
        let xpBonus = 0;

        ACHIEVEMENTS_DB.forEach(ach => {
          if (currentUnlocked.has(ach.id)) return;
          let unlocked = false;

          if (ach.id === 'first_deal' && (type === 'first_deal' || type === 'deal' || (state.soldCount || 0) >= 1)) unlocked = true;
          if (ach.id === 'millionaire' && state.cash >= 1000000) unlocked = true;
          if (ach.id === 'clean_rep' && (state.rep >= 5.0 && (state.soldCount || 0) >= 2)) unlocked = true;
          if (ach.id === 'detective' && (type === 'detective' || type === 'defects') && (val >= 2 || (val === 0 && type === 'detective'))) unlocked = true;
          if (ach.id === 'shark_bargain' && (type === 'shark_bargain' || type === 'bargain') && (val >= 15 || (val === 0 && type === 'shark_bargain'))) unlocked = true;
          if (ach.id === 'garage_king' && (type === 'garage_king' || state.garageCapacity >= 4)) unlocked = true;
          if (ach.id === 'repair_master' && (type === 'repair' || type === 'repair_master')) unlocked = true;
          if (ach.id === 'media_star' && state.subscribers >= 1000) unlocked = true;
          if (ach.id === 'profit_max' && (type === 'profit_max' || type === 'profit_margin') && (val >= 25 || (val === 0 && type === 'profit_max'))) unlocked = true;
          if (ach.id === 'elm_surprise' && (type === 'elm_surprise' || type === 'elm_issue')) unlocked = true;
          if (ach.id === 'ultrasound_pro' && (type === 'ultrasound_pro' || type === 'ultrasound_foam')) unlocked = true;
          if (ach.id === 'ecu_hacker' && (type === 'ecu_hacker' || type === 'pro_coding')) unlocked = true;
          if (ach.id === 'workshop_max' && (type === 'workshop_max' || (state.equipment?.gaugeTier >= 2 && state.equipment?.obdTier >= 3 && state.equipment?.garageTier >= 3))) unlocked = true;
          if (ach.id === 'anti_reseller' && (type === 'anti_reseller' || type === 'exposed_reseller')) unlocked = true;
          if (ach.id === 'bank_trap' && (type === 'bank_trap' || type === 'found_pledge')) unlocked = true;
          if (ach.id === 'door_slam' && (type === 'door_slam' || type === 'got_blocked')) unlocked = true;
          if (ach.id === 'stripped_car' && (type === 'stripped_car' || type === 'stripped_all')) unlocked = true;
          if (ach.id === 'white_history' && (type === 'white_history' || (state.originalRepairsCount || 0) >= 3)) unlocked = true;
          if (ach.id === 'phoenix_car' && (type === 'phoenix_car' || type === 'phoenix_deal')) unlocked = true;
          if (ach.id === 'accountant' && (type === 'accountant' || type === 'used_calendar')) unlocked = true;
          if (ach.id === 'fed_network' && (type === 'fed_network' || (state.boughtCities || []).length >= 4)) unlocked = true;
          if (ach.id === 'guild_master' && (type === 'guild_master' || (state.contractsCompleted || 0) >= 5)) unlocked = true;
          if (ach.id === 'all_cars_in_garage' && (type === 'all_cars_in_garage' || uniqueCarsCount >= 105)) unlocked = true;
          if (ach.id === 'baptism_by_fire' && (type === 'baptism_by_fire' || type === 'starter_quests' || state.starterQuests?.isCompleted)) unlocked = true;
          if (ach.id === 'blue_tape_master' && (type === 'blue_tape_master' || type === 'taped_sale')) unlocked = true;
          if (ach.id === 'not_beaten_not_painted' && (type === 'not_beaten_not_painted' || type === 'putty_sale')) unlocked = true;
          if (ach.id === 'gibdd_tears' && (type === 'gibdd_tears' || type === 'vin_cut_found')) unlocked = true;
          if (ach.id === 'grandpa_capsule' && (type === 'grandpa_capsule' || type === 'capsule_found')) unlocked = true;
          if (ach.id === 'cold_start_king' && (type === 'cold_start_king' || type === 'siberian_diesel_start')) unlocked = true;

          if (unlocked) {
            newUnlocked.push(ach);
            cashBonus += ach.reward;
            xpBonus += ach.xp;
          }
        });

        if (newUnlocked.length === 0) return [];

        let nextXP = state.xp + xpBonus;
        let nextLvl = state.level;
        let nextSP = state.skillPoints;
        let reqXP = getRequiredXP(nextLvl);

        while (nextXP >= reqXP) {
          nextXP -= reqXP;
          nextLvl += 1;
          nextSP += 3;
          reqXP = getRequiredXP(nextLvl);
        }

        set({
          cash: state.cash + cashBonus,
          xp: nextXP,
          level: nextLvl,
          skillPoints: nextSP,
          unlockedAchievements: [...state.unlockedAchievements, ...newUnlocked.map(a => a.id)]
        });

        return newUnlocked;
      },

      nextDay: (garageCount: number) => {
        const state = get();

        // Антикризисная подушка (защита от софт-лока):
        // Если на балансе меньше стоимости самого дешёвого авто (38 000 ₽) и в гараже пусто (0 машин)
        let emergencyGrant = 0;
        if (state.cash < 38000 && garageCount === 0) {
          emergencyGrant = 20000;
        }

        const nextD = state.day + 1;
        const seasons = ['Зима ❄️', 'Весна 🌱', 'Лето ☀️', 'Осень 🍂'];
        const seasonIndex = (Math.floor((nextD - 1) / 7) + 2) % seasons.length;
        const curSeason = seasons[seasonIndex];

        set({
          day: nextD,
          season: curSeason,
          cash: state.cash + emergencyGrant,
          garageAuctionsToday: 0
        });

        return { emergencyGrant, newDay: nextD };
      },

      incrementSoldCount: () => {
        set(state => ({ soldCount: (state.soldCount || 0) + 1 }));
        get().checkAchievements('deal');
      },

      incrementRepairsCount: (isOriginal = false) => {
        set(state => ({
          repairsCount: (state.repairsCount || 0) + 1,
          originalRepairsCount: isOriginal ? (state.originalRepairsCount || 0) + 1 : state.originalRepairsCount
        }));
        get().checkAchievements('repair');
        if (isOriginal && (get().originalRepairsCount || 0) >= 3) {
          get().checkAchievements('white_history');
        }
      },

      incrementContractsCompleted: () => {
        set(state => ({ contractsCompleted: (state.contractsCompleted || 0) + 1 }));
        get().checkAchievements('guild_master');
      },

      incrementFreelanceCompleted: () => {
        set(state => ({ freelanceCompleted: (state.freelanceCompleted || 0) + 1 }));
      },

      incrementFreelanceCount: () => {
        get().incrementFreelanceCompleted();
      },

      setSubscribers: (subs: number) => {
        set({ subscribers: Math.max(0, subs) });
        get().checkAchievements();
      },

      addSubscribers: (count: number) => {
        set(state => ({ subscribers: Math.max(0, state.subscribers + count) }));
        get().checkAchievements();
      },

      updateRep: (delta: number) => {
        set(state => ({ rep: Math.max(1.0, Math.min(5.0, Number((state.rep + delta).toFixed(2)))) }));
        get().checkAchievements();
      },

      setLastVideoDay: (day: number) => {
        set({ lastVideoDay: day });
      },

      setLevel: (level: number) => {
        set({ level: Math.max(1, level) });
        get().checkAchievements();
      },

      maxAllPerks: () => {
        set(state => ({
          perks: {
            ...state.perks,
            eye: 5,
            psychologist: 5,
            mechanic: 5,
            bargain: 5,
            logistics: 5,
            media: 5,
            it_diagnostic: 5,
            lawyer: 5,
            dismantle: 5,
            garage_boss: 5,
          }
        }));
      },

      setTopEquipment: () => {
        set({
          equipment: {
            gaugeTier: 3,
            obdTier: 3,
            garageTier: 3,
          }
        });
      },

      setCompletedIntro: (name: string, startingCity = 'Новосибирск', bonusType = 'capital') => {
        let bonusCash = 0;
        let bonusSubs = 0;
        const perksAdd: PlayerPerks = {
          eye: 0, psychologist: 0, mechanic: 0, bargain: 0, logistics: 0,
          media: 0, it_diagnostic: 0, lawyer: 0, dismantle: 0, garage_boss: 0
        };

        if (bonusType === 'capital') {
          bonusCash = 25000;
        } else if (bonusType === 'mechanic') {
          bonusCash = 10000;
          perksAdd.eye += 1;
          perksAdd.mechanic += 1;
        } else if (bonusType === 'trader') {
          bonusCash = 10000;
          perksAdd.bargain += 1;
          perksAdd.psychologist += 1;
        } else if (bonusType === 'blogger') {
          bonusCash = 10000;
          bonusSubs = 250;
          perksAdd.media += 1;
        } else if (bonusType === 'hardcore') {
          // Режим «Хардкор»: строго базовые 75 000 ₽, 0 бонусов, 0 перков
          bonusCash = 0;
          bonusSubs = 0;
        }

        set(state => ({
          name,
          homeCity: startingCity,
          currentCity: startingCity,
          cash: state.cash + bonusCash,
          subscribers: state.subscribers + bonusSubs,
          perks: {
            ...state.perks,
            eye: (state.perks.eye || 0) + perksAdd.eye,
            mechanic: (state.perks.mechanic || 0) + perksAdd.mechanic,
            bargain: (state.perks.bargain || 0) + perksAdd.bargain,
            psychologist: (state.perks.psychologist || 0) + perksAdd.psychologist,
            media: (state.perks.media || 0) + perksAdd.media,
          },
          hasCompletedIntro: true
        }));
      },

      completeStarterQuestStep: (step: 1 | 2 | 3) => {
        set(state => {
          const prev = state.starterQuests || {
            step1BoughtCar: false,
            step2Repaired: false,
            step3SoldMarkup: false,
            isCompleted: false,
            isClaimed: false
          };
          const next = { ...prev };
          if (step === 1) next.step1BoughtCar = true;
          if (step === 2) next.step2Repaired = true;
          if (step === 3) next.step3SoldMarkup = true;

          if (next.step1BoughtCar && next.step2Repaired && next.step3SoldMarkup) {
            next.isCompleted = true;
          }
          return { starterQuests: next };
        });
      },

      claimStarterQuestReward: () => {
        const state = get();
        const sq = state.starterQuests;
        if (!sq || !sq.isCompleted || sq.isClaimed) return false;

        set(s => ({
          cash: s.cash + 5000,
          totalProfit: s.totalProfit + 5000,
          starterQuests: { ...(s.starterQuests || sq), isClaimed: true }
        }));
        get().addXP(50);
        get().checkAchievements('baptism_by_fire');
        return true;
      },

      resetPlayer: () => {
        set({ ...INITIAL_PLAYER_STATE });
      },

      setGarageAuctionsToday: (count: number) => {
        set({ garageAuctionsToday: count });
      },

      setContainerAuctionsThisEvent: (count: number) => {
        set({ containerAuctionsThisEvent: count });
      },

      setLastContainerEventDay: (day: number) => {
        set({ lastContainerEventDay: day });
      }
    }),
    {
      name: 'baryga_player_store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
