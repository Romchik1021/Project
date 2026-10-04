export type CarTier = 'budget' | 'comfort' | 'business' | 'suv' | 'sport' | 'luxury';

export type CarCategory = CarTier;

export type CarBodySvg = 'classic' | 'hatch' | 'sedan' | 'suv' | 'sport';

export interface CarTemplate {
  make: string;
  model: string;
  category: CarTier;
  drive: string;
  years: number[];
  basePrice: number;
  maxPrice: number;
  speed: number;
  color: string;
  body: string;
  svg: CarBodySvg | string;
  govPrice?: number;
  engineType?: 'carburetor' | 'atmospheric' | 'turbo' | 'electric';
  transmissionType?: 'manual' | 'automatic' | 'direct';
  hasEcu?: boolean;
  hasCanBus?: boolean;
}

export interface PaintThickness {
  hood: number;
  roof: number;
  trunk: number;
  fender_fl: number;
  fender_fr: number;
  fender_rl: number;
  fender_rr: number;
  door_fl: number;
  door_fr: number;
  door_rl: number;
  door_rr: number;
  pillar_l: number;
  pillar_r: number;
  [key: string]: number | undefined;
}

export interface ObdError {
  code: string;
  name: string;
  cost: number;
  reason: string;
  turboOnly?: boolean;
  autoOnly?: boolean;
  iceOnly?: boolean;
  evOnly?: boolean;
}

export interface MechanicalDefect {
  id: string;
  name: string;
  cost: number;
  desc: string;
}

export interface ObdModule {
  id: string;
  name: string;
  value: number;
}

export interface CarHiddenDefects {
  hasLegalBan?: boolean;
  hasPledge?: boolean;
  hasAntifraudVin?: boolean;
  hasVinMismatch?: boolean;
  hasEngineMismatch?: boolean;
  hasFakeSeller?: boolean;
  isDuplicateTitle?: boolean;
  towerVinAltered?: boolean;
  engineNumberAltered?: boolean;
  ownerMatches?: boolean;
  engineSmoke?: boolean;
  engineFault?: 'lifters' | 'chain' | 'bearing' | 'rod_knock' | 'normal' | string;
  cylinderScoring?: boolean[];
  pistonCarbon?: number[];
  hasFoamSill?: boolean;
  hasTwistedOdo?: boolean;
  hasErasedErrors?: boolean;
  hasMaskedSRS?: boolean;
  isCut?: boolean;
  vinCut?: boolean;
  realMileageDelta?: number;
  obdModuleDelta?: number;
}

export interface SellerTricks {
  twistedOdo?: boolean;
  erasedErrors?: boolean;
  hiddenFoam?: boolean;
  maskedSRS?: boolean;
  hasPledge?: boolean;
}

export interface SellerArchetype {
  type: string;
  name: string;
  maxPatience: number;
  stubbornness: number;
  minFloorPct: number;
  allowedCategories?: CarTier[];
  minPrice?: number;
  maxPrice?: number;
  desc?: string;
  tricks?: SellerTricks;
  patience?: number;
}

export interface BuyerArchetype {
  name: string;
  type: string;
  offer?: number;
  patience?: number;
  motive?: string;
  preference?: string;
  risk?: string;
  greeting?: string;
  minBudget?: number;
  maxBudget?: number;
  allowedCategories?: CarTier[];
  requiresRwdOrAwd?: boolean;
}

export interface ModItem {
  name?: string;
  plate?: string | null;
  value: number;
  desc: string;
  weight?: number;
  minPrice?: number;
}

export interface ModPoolGroup {
  audio: ModItem[];
  radio: ModItem[];
  wheels: ModItem[];
  plates: ModItem[];
}

export interface ModPools {
  budget: ModPoolGroup;
  suv: ModPoolGroup;
}

export interface CarMods {
  audio?: ModItem | any;
  radio?: ModItem | any;
  wheels?: ModItem | any;
  hasCoolPlate?: boolean;
  coolPlateObj?: ModItem | null;
  plateNumber?: string;
  hasSub?: boolean;
  hasWheels?: boolean;
  checkTaped?: boolean;
  elmCleared?: boolean;
}

export interface CarChatMessage {
  sender: 'seller' | 'player' | 'system' | 'user';
  text: string;
  time?: string;
}

export interface Car {
  id: string;
  adNumber?: number;
  viewsCount?: number;
  make: string;
  model: string;
  fullName: string;
  year: number;
  tier: CarTier | string;
  drive?: string;
  speed?: number;
  mileage: number;
  realMileage?: number;
  askingPrice: number;
  agreedPrice: number;
  marketValue: number;
  govPrice: number;
  city: string;
  color: string;
  body?: string;
  bodyType?: string;
  svg?: CarBodySvg | string;
  seller: SellerArchetype;
  sellerFlexibility?: number;
  negotiationLuck?: number;
  patience: number;
  isBlocked?: boolean;
  usedDefectArgs?: string[];
  minFloorPrice?: number;
  currentFloor?: number;
  absoluteFloor?: number;
  paint: PaintThickness;
  hidden: CarHiddenDefects;
  obdErrors: ObdError[];
  obdModules?: ObdModule[];
  probedParts?: Record<string, string | number>;
  knownDefects: string[];
  legalCheckedTier?: number;
  engineChecked?: boolean;
  endoscopeChecked?: boolean;
  obdChecked?: boolean;
  inspectedAtHood?: boolean;
  isInspected?: boolean;
  appointment?: any;
  engineType?: 'carburetor' | 'atmospheric' | 'turbo' | 'electric';
  transmissionType?: 'manual' | 'automatic' | 'direct';
  hasEcu?: boolean;
  hasCanBus?: boolean;
  isOwned?: boolean;
  isClassicCarb?: boolean;
  mechanicalDefect?: MechanicalDefect | null;
  hasProCertificate?: boolean;
  hasCheckEngine?: boolean;
  isCodedExtra?: boolean;
  isOriginalServiced?: boolean;
  chatMessages?: CarChatMessage[];
  mods: CarMods;
  currentValue?: number;
  customSellingPrice?: number;
  buyPrice?: number;
  repairSpent?: number;
  reservedDeposit?: number;
  reservedBuyer?: string;
  reservedBuyerType?: string;
  reservedOffer?: number;
  reservedDay?: number;
  listedAt?: number | null;
  pricingModel?: number;
  isDetailed?: boolean;
  strippedMods?: string[];
  isListed?: boolean;
  owners?: number;
  condition?: number;
  fuel?: string;
  transmission?: string;
  description?: string;
  specialTag?: string;
  engine?: string;
  plate?: string;
  plateNumber?: string;
  tapeApplied?: boolean;
  trunkInspected?: boolean;
  easterEgg?: {
    id: string;
    title: string;
    desc: string;
    icon: string;
    bonusPrice?: number;
  } | null;
}

export interface PlayerEquipment {
  gaugeTier: number;
  obdTier: number;
  garageTier: number;
}

export interface PlayerRank {
  minLvl: number;
  title: string;
  icon: string;
  color: string;
}

export interface EquipmentTierInfo {
  name: string;
  icon: string;
}

export interface EquipmentCatalog {
  gaugeTier: Record<number, EquipmentTierInfo>;
  obdTier: Record<number, EquipmentTierInfo>;
  garageTier: Record<number, EquipmentTierInfo>;
}

export interface EquipmentPrices {
  gaugeTier: Record<number, number>;
  obdTier: Record<number, number>;
  garageTier: Record<number, number>;
}

export interface Skill {
  key: string;
  title: string;
  desc: string;
  maxLevel?: number;
}

export interface City {
  id: string;
  name: string;
  dist: number;
  minLvl: number;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  reward: number;
  xp: number;
  icon: string;
}

export interface EndgameMuseumCar {
  key: string;
  name: string;
  make: string;
  model: string;
}

export interface EndgameGoal {
  id: string;
  title: string;
  badge: string;
  description: string;
  icon: string;
  accent: string;
  reward: number;
  rewardXP: number;
  targetCapital?: number;
  targetCities?: number;
  targetSubs?: number;
  targetLevel?: number;
  requiredCars?: EndgameMuseumCar[];
  targetContracts?: number;
  targetRep?: number;
  targetGarageTier?: number;
  targetObdTier?: number;
  targetGaugeTier?: number;
}

export interface EndgameProgressValue {
  label: string;
  current: number;
  target: number;
  format: 'money' | 'number' | 'decimal' | string;
}

export interface EndgameGoalProgress {
  values: EndgameProgressValue[];
  percent: number;
}

export interface Contract {
  id: string | number;
  client: string;
  target: string;
  targetMake: string;
  targetModel: string;
  targetSearch: string;
  budget: number;
  reward: number;
  clientStyle: 'urgent' | 'careful' | 'bargain' | 'luxury' | string;
  done: boolean;
}

export interface FreelanceZoneInspection {
  name: string;
  val: number;
  status: 'ok' | 'warn' | 'bad';
  label: string;
}

export interface FreelanceEcuItem {
  unit: string;
  code: string;
  desc: string;
  status: 'ok' | 'warn' | 'bad';
}

export interface FreelanceLegalItem {
  title: string;
  val: string;
  status: 'ok' | 'warn' | 'bad';
}

export interface FreelanceOrder {
  id: string;
  client: string;
  phone: string;
  car: string;
  city: string;
  type: 'paint' | 'scanner' | 'legal' | 'complex';
  title: string;
  desc: string;
  toolReq: string;
  price: number;
  icon: string;
  badgeColor: string;
  zones?: FreelanceZoneInspection[];
  ecuData?: FreelanceEcuItem[];
  legalData?: FreelanceLegalItem[];
  status: 'pending' | 'completed' | 'declined' | string;
}

export type MarkupStatus =
  | 'empty'
  | 'normal'
  | 'below_floor'
  | 'overpriced'
  | 'loss'
  | 'fast'
  | 'market'
  | 'great';

export interface MarkupAnalysis {
  pct: number;
  status: MarkupStatus;
  label: string;
  maxAllowed: number;
  maxAllowedRub: number;
  minSellFloor: number;
}

export interface Player {
  name?: string;
  cash: number;
  level: number;
  xp: number;
  rep: number;
  subscribers?: number;
  currentCity: string;
  boughtCities?: string[];
  equipment: PlayerEquipment;
  skills?: Record<string, number>;
  contractsCompleted?: number;
  freelanceCompleted?: number;
  totalProfit?: number;
  carsSold?: number;
  garageSlots?: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  volume: number;
  theme: 'dark' | 'light';
  notifications: boolean;
}
