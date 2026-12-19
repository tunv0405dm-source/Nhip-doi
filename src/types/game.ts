export type OriginId = 'hustler' | 'grad' | 'family';

export type SkillKey = 'edu' | 'eng' | 'mkt' | 'fin' | 'mgmt';

export type MarketAssetKey = 'gold' | 'stock' | 'crypto' | 're';

export type BizId = 'drink_stall' | 'cafe' | 'restaurant' | 'equity';

export type CompanyStrategy = 'safe' | 'balanced' | 'growth';

export type LogTone = 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';

export type SceneMode = 'auto' | 'home' | 'office' | 'road';

export type ActiveDrawer =
  | null
  | 'phone'
  | 'routine'
  | 'finance'
  | 'relationships'
  | 'career'
  | 'lifestyle'
  | 'journal'
  | 'settings'
  | 'milestones'
  | 'weekend'
  | 'negotiate'
  | 'messages';

export type RelationshipFocus = 'partner' | 'parents' | 'pet' | 'friends';

export type LifestyleFocus = 'outfit' | 'house' | 'car' | 'daily';

export interface StageInteraction {
  id: number;
  kind: 'partner' | 'pet' | 'outfit';
  heroLine: string;
  otherLine: string;
}

export interface DailyRoutine {
  gymHours: number;
  studyHours: number;
  studyFocus: SkillKey;
  socialHours: number;
  hustleHours: number;
  familyHours: number;
}

export interface Skills {
  edu: number;
  eng: number;
  mkt: number;
  fin: number;
  mgmt: number;
}

export interface CompanyState {
  name: string;
  level: number;
  strategy: CompanyStrategy;
  delegated?: boolean;
}

export interface MarketAssetState {
  price: number;
  prev: number;
  units: number;
  avgCost: number;
  name: string;
  vol: number;
  rentYield?: number;
}

export interface ParentsState {
  health: number;
  bond: number;
  support: number;
  age: number;
  alive: boolean;
}

export interface PartnerState {
  status: 'single' | 'dating' | 'married';
  id: string;
  name: string;
  bond: number;
}

export interface PetState {
  id: string;
  name: string;
  buyPrice: number;
  monthlyCost: number;
  happy: number;
  health: number;
  rep: number;
  icon: string;
  desc: string;
  bond: number;
}

export interface FriendsState {
  bond: number;
  network: number;
}

export interface HistoryPoint {
  age: number;
  month: number;
  netWorth: number;
  cash: number;
}

export interface LifeLogEntry {
  id: string;
  age: number;
  month: number;
  tag: string;
  text: string;
  tone: LogTone;
}

export interface GameState {
  name: string;
  origin: OriginId;
  age: number;
  month: number;
  totalMonths: number;
  gameOver: boolean;
  endReason: string;

  cash: number;
  debt: number;
  savings: number;

  health: number;
  happy: number;
  energy: number;
  maxEnergy: number;
  rep: number;

  skills: Skills;

  jobId: string;
  sideJobId: string;
  projectTeamId: string | null;
  company: CompanyState | null;

  bizOwned: Record<BizId, number>;

  cycleIdx: number;
  cycleMonthsLeft: number;
  market: Record<MarketAssetKey, MarketAssetState>;

  houseId: string;
  ownedHouses: string[];
  carId: string;
  ownedCars: string[];
  outfitId: string;
  ownedOutfits: string[];
  partnerOutfitId: string;
  ownedPartnerOutfits: string[];
  foodId: string;
  leisureId: string;

  parents: ParentsState;
  partner: PartnerState;
  pet: PetState | null;
  friends: FriendsState;
  routine: DailyRoutine;

  unlockedMilestones: string[];
  salaryBonusPct: number;
  lastNegotiationMonth: number;
  weekendActionsMonth: number;
  weekendActionsUsed: number;
  lastEventId: string;

  history: HistoryPoint[];
  logs: LifeLogEntry[];
}

export interface OriginDef {
  id: OriginId;
  title: string;
  ageLabel: string;
  subtitle: string;
  lifeStory: string;
  startHint: string;
}

export interface JobDef {
  id: string;
  title: string;
  salary: number;
  energy: number;
  rep: number;
  req: Partial<Skills>;
}

export interface SideJobDef {
  id: string;
  title: string;
  income: number;
  energy: number;
  req: Partial<Skills>;
}

export interface ProjectTeamDef {
  id: string;
  name: string;
  setupCost: number;
  monthlyNet: number;
  energy: number;
  mgmtGain: number;
  req: Partial<Skills>;
  desc: string;
}

export interface CourseDef {
  id: string;
  name: string;
  skill: SkillKey | 'health';
  gain: number;
  cost: number;
  energy: number;
  desc: string;
}

export interface CompanyTierDef {
  level: number;
  name: string;
  staff: number;
  upgradeCost: number;
  baseRev: number;
  fixedCost: number;
  valuation: number;
  reqMgmt: number;
}

export interface BizInvestmentDef {
  id: BizId;
  name: string;
  cost: number;
  monthlyNet: number;
  desc: string;
}

export interface HouseDef {
  id: string;
  name: string;
  buyPrice: number;
  monthlyCost: number;
  happy: number;
  health: number;
  rep: number;
  owned: boolean;
  bg: 'bgStarter' | 'bgStudio' | 'bgLuxury' | 'bgVilla';
  vibe: string;
}

export interface CarDef {
  id: string;
  name: string;
  buyPrice: number;
  monthlyCost: number;
  happy: number;
  rep: number;
  img: 'carMoto' | 'carSedan' | 'bgCar';
  vibe: string;
}

export interface OutfitDef {
  id: string;
  name: string;
  buyPrice: number;
  happyBonus: number;
  repBonus: number;
  avatarKey: 'charHero' | 'heroStreet' | 'heroSmart' | 'heroCeo';
  vibe: string;
}

export interface PartnerOutfitDef {
  id: string;
  name: string;
  buyPrice: number;
  happyBonus: number;
  repBonus: number;
  spriteKey:
    | 'spritePartnerRed'
    | 'spritePartnerSatin'
    | 'spritePartnerResort'
    | 'spritePartnerChic'
    | 'spritePartnerVelvet';
  vibe: string;
}

export interface FoodDef {
  id: string;
  name: string;
  monthlyCost: number;
  health: number;
  happy: number;
}

export interface LeisureDef {
  id: string;
  name: string;
  monthlyCost: number;
  happy: number;
  energyBonus: number;
}

export interface PetDef {
  id: string;
  name: string;
  buyPrice: number;
  monthlyCost: number;
  happy: number;
  health: number;
  rep: number;
  icon: string;
  desc: string;
}

export interface PartnerCandidateDef {
  id: string;
  name: string;
  archetype: string;
  beauty: number;
  avatarKey:
    | 'charGentle'
    | 'charHotgirl'
    | 'charCareer'
    | 'charEmy'
    | 'charKhanhVy'
    | 'charNgocHan'
    | 'charBaoNgoc';
  defaultOutfitId?: string;
  monthlyCost: number;
  marryIncome: number;
  happyBonus: number;
  healthBonus: number;
  repBonus: number;
  bizBuff: number;
  skillBoost: boolean;
  reqText: string;
  checkReq: (st: GameState) => boolean;
  perkText: string;
  quote: string;
  storyBio: string;
}

export interface CycleDef {
  id: 'boom' | 'stable' | 'inflation' | 'recession';
  label: string;
  shortNote: string;
  color: string;
  stockDrift: number;
  goldDrift: number;
  reDrift: number;
  cryptoDrift: number;
  bizMult: number;
}

export interface MonthlySummary {
  salary: number;
  sideIncome: number;
  teamIncome: number;
  companyProfit: number;
  bizIncome: number;
  savingsInterest: number;
  stockDividend: number;
  rentIncome: number;
  passive: number;
  partnerIncome: number;
  totalIncome: number;
  houseCost: number;
  carCost: number;
  foodCost: number;
  leisureCost: number;
  parentCost: number;
  petCost: number;
  partnerCost: number;
  routineCost: number;
  debtInterest: number;
  companyLoss: number;
  totalExpense: number;
  net: number;
}

export interface LifeEventChoice {
  label: string;
  sublabel?: string;
  disabled?: boolean;
  tone?: 'primary' | 'neutral' | 'warn';
  apply: (state: GameState) => {
    speech: string;
    fxText?: string;
    fxColor?: string;
    sound?: 'tap' | 'coin' | 'warn' | 'levelup';
  };
}

export interface LifeEvent {
  id: string;
  banner: string;
  category: string;
  title: string;
  desc: string;
  lessonHint: string;
  choices: LifeEventChoice[];
}

export interface FinancialInsight {
  id: string;
  level: 'good' | 'caution' | 'alert';
  title: string;
  body: string;
  principle: string;
}

export interface FloatingFx {
  id: number;
  text: string;
  color: string;
}

export interface IncomingMessageChoice {
  label: string;
  sublabel: string;
  tone?: 'primary' | 'neutral';
  disabled?: boolean;
  apply: (state: GameState) => {
    speech: string;
    fxText: string;
    fxColor: string;
    sound: 'tap' | 'coin' | 'warn' | 'levelup';
    openDrawer?: ActiveDrawer;
  };
}

export interface IncomingMessage {
  id: string;
  sender: string;
  tag: string;
  avatar: string;
  preview: string;
  body: string;
  accent: 'rose' | 'amber' | 'sky' | 'emerald';
  choices: IncomingMessageChoice[];
}

export interface PhoneInboxItem {
  id: string;
  kind: 'event' | 'message';
  sender: string;
  tag: string;
  title: string;
  preview: string;
  body: string;
  avatar: string;
  banner?: string;
  lessonHint?: string;
  accent: 'rose' | 'amber' | 'sky' | 'emerald';
  receivedLabel: string;
  event?: LifeEvent;
  message?: IncomingMessage;
}

export interface WeekendOption {
  id: string;
  title: string;
  tag: string;
  desc: string;
  cost: number;
  energy: number;
  rewardHint: string;
  accent: 'amber' | 'rose' | 'emerald' | 'sky';
  apply: (state: GameState) => {
    headline: string;
    story: string;
    fxText: string;
    fxColor: string;
    sound: 'tap' | 'coin' | 'warn' | 'levelup';
  };
}

export interface MilestoneDef {
  id: string;
  title: string;
  subtitle: string;
  category: 'wealth' | 'life' | 'career';
  rewardText: string;
  check: (state: GameState) => boolean;
  grant: (state: GameState) => void;
}
