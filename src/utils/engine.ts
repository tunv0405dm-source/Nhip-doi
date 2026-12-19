import {
  ASSETS,
  BIZ_INVESTMENTS,
  CARS,
  COMPANY_TIERS,
  CYCLES,
  FOOD_TIERS,
  HOUSES,
  JOBS,
  LEISURE_TIERS,
  OUTFITS,
  PARTNER_CANDIDATES,
  PARTNER_OUTFITS,
  PROJECT_TEAMS,
  SIDE_JOBS,
} from '../data/catalogs';
import type {
  CarDef,
  CompanyTierDef,
  CycleDef,
  DailyRoutine,
  FinancialInsight,
  FoodDef,
  GameState,
  HouseDef,
  JobDef,
  LeisureDef,
  LifeEvent,
  LogTone,
  MarketAssetKey,
  MonthlySummary,
  OriginId,
  OutfitDef,
  PartnerCandidateDef,
  PartnerOutfitDef,
  ProjectTeamDef,
  SideJobDef,
  Skills,
} from '../types/game';

export const SAVE_KEY = 'nhip_doi_life_finance_v3';

export const DEFAULT_ROUTINE: DailyRoutine = {
  gymHours: 1,
  studyHours: 2,
  studyFocus: 'fin',
  socialHours: 1,
  hustleHours: 0,
  familyHours: 1,
};

export function getDailyWorkHours(state: GameState): number {
  let base = 0;
  if (state.jobId === 'parttime') base = 4;
  else if (state.jobId !== 'none') base = 8;
  if (state.company && !state.company.delegated) {
    base = Math.min(10, Math.max(base, 8) + 1);
  }
  return base;
}

export function getRoutineBudget(state: GameState): {
  sleepHours: number;
  workHours: number;
  allocatedFree: number;
  maxFreeHours: number;
  restHours: number;
} {
  const sleepHours = 8;
  const workHours = getDailyWorkHours(state);
  const maxFreeHours = Math.max(2, 24 - sleepHours - workHours);
  const r = state.routine || DEFAULT_ROUTINE;
  const allocatedFree =
    r.gymHours + r.studyHours + r.socialHours + r.hustleHours + r.familyHours;
  const restHours = Math.max(0, maxFreeHours - allocatedFree);
  return { sleepHours, workHours, allocatedFree, maxFreeHours, restHours };
}

export function normalizeRoutine(state: GameState): void {
  if (!state.routine) {
    state.routine = { ...DEFAULT_ROUTINE };
  }
  const r = state.routine;
  const maxFreeHours = Math.max(2, 24 - 8 - getDailyWorkHours(state));
  let total = r.gymHours + r.studyHours + r.socialHours + r.hustleHours + r.familyHours;
  const trimOrder: Array<'hustleHours' | 'socialHours' | 'familyHours' | 'studyHours' | 'gymHours'> = [
    'hustleHours',
    'socialHours',
    'familyHours',
    'studyHours',
    'gymHours',
  ];
  while (total > maxFreeHours) {
    let trimmed = false;
    for (const key of trimOrder) {
      if (r[key] > 0 && total > maxFreeHours) {
        r[key] -= 1;
        total -= 1;
        trimmed = true;
      }
    }
    if (!trimmed) break;
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function formatMoney(val: number): string {
  const n = Number(val) || 0;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(abs >= 10000 ? 1 : 2)} tỷ`;
  if (abs >= 100) return `${sign}${Math.round(abs)} tr`;
  return `${sign}${abs.toFixed(1).replace(/\.0$/, '')} tr`;
}

export function createInitialState(name: string, origin: OriginId): GameState {
  const isGrad = origin === 'grad';
  const isFamily = origin === 'family';
  const startAge = isGrad ? 22 : isFamily ? 20 : 18;
  const startCash = isGrad ? 40 : isFamily ? 120 : 12;
  const cleanName = name.trim() || 'Tú';

  return {
    name: cleanName,
    origin,
    age: startAge,
    month: 1,
    totalMonths: 0,
    gameOver: false,
    endReason: '',

    cash: startCash,
    debt: 0,
    savings: 0,

    health: 92,
    happy: 82,
    energy: 100,
    maxEnergy: 100,
    rep: isGrad ? 12 : isFamily ? 10 : 5,

    skills: {
      edu: isGrad ? 45 : isFamily ? 25 : 15,
      eng: isGrad ? 35 : 15,
      mkt: isGrad ? 20 : 10,
      fin: isFamily ? 20 : 10,
      mgmt: 10,
    },

    jobId: isGrad ? 'ops' : isFamily ? 'intern' : 'parttime',
    sideJobId: 'none',
    projectTeamId: null,
    company: null,

    bizOwned: { drink_stall: 0, cafe: 0, restaurant: 0, equity: 0 },

    cycleIdx: 1,
    cycleMonthsLeft: 10,
    market: {
      gold: { price: 82, prev: 82, units: 0, avgCost: 0, name: 'Vàng SJC (lượng)', vol: 0.03 },
      stock: { price: 12.5, prev: 12.5, units: 0, avgCost: 0, name: 'Quỹ Cổ phiếu VN30', vol: 0.075 },
      crypto: { price: 25, prev: 25, units: 0, avgCost: 0, name: 'Crypto (BTC/ETH)', vol: 0.18 },
      re: { price: 1800, prev: 1800, units: 0, avgCost: 0, name: 'Căn hộ cho thuê', vol: 0.025, rentYield: 8.5 },
    },

    houseId: 'rent_room',
    ownedHouses: [],
    carId: isFamily ? 'bike' : 'bus',
    ownedCars: isFamily ? ['bike'] : [],
    outfitId: 'casual',
    ownedOutfits: ['casual'],
    partnerOutfitId: 'red_silk',
    ownedPartnerOutfits: ['red_silk'],
    foodId: 'basic',
    leisureId: 'minimal',

    parents: {
      health: 86,
      bond: 82,
      support: isGrad ? 2 : 0,
      age: startAge + 27,
      alive: true,
    },
    partner: {
      status: 'single',
      id: '',
      name: '',
      bond: 0,
    },
    pet: null,
    friends: { bond: 68, network: 12 },
    routine: { ...DEFAULT_ROUTINE },

    unlockedMilestones: [],
    salaryBonusPct: 0,
    lastNegotiationMonth: -12,
    weekendActionsMonth: 0,
    weekendActionsUsed: 0,
    lastEventId: '',

    history: [{ age: startAge, month: 1, netWorth: startCash, cash: startCash }],
    logs: [
      {
        id: 'init-0',
        age: startAge,
        month: 1,
        tag: 'Khởi đầu',
        text: `Tuổi ${startAge}, bắt đầu hành trình tự lập và viết nên câu chuyện của riêng mình.`,
        tone: 'emerald',
      },
    ],
  };
}

export function getJob(state: GameState): JobDef {
  return JOBS.find((j) => j.id === state.jobId) || JOBS[0];
}

export function getSideJob(state: GameState): SideJobDef {
  return SIDE_JOBS.find((j) => j.id === state.sideJobId) || SIDE_JOBS[0];
}

export function getProjectTeam(state: GameState): ProjectTeamDef | null {
  return PROJECT_TEAMS.find((t) => t.id === state.projectTeamId) || null;
}

export function getPartnerProfile(state: GameState): PartnerCandidateDef | null {
  return PARTNER_CANDIDATES.find((p) => p.id === state.partner.id) || null;
}

export function getHouse(state: GameState): HouseDef {
  return HOUSES.find((h) => h.id === state.houseId) || HOUSES[0];
}

export function getCar(state: GameState): CarDef {
  return CARS.find((c) => c.id === state.carId) || CARS[0];
}

export function getOutfit(state: GameState): OutfitDef {
  return OUTFITS.find((o) => o.id === state.outfitId) || OUTFITS[0];
}

export function getPartnerOutfit(state: GameState): PartnerOutfitDef {
  return PARTNER_OUTFITS.find((o) => o.id === state.partnerOutfitId) || PARTNER_OUTFITS[0];
}

export function getFood(state: GameState): FoodDef {
  return FOOD_TIERS.find((f) => f.id === state.foodId) || FOOD_TIERS[0];
}

export function getLeisure(state: GameState): LeisureDef {
  return LEISURE_TIERS.find((l) => l.id === state.leisureId) || LEISURE_TIERS[0];
}

export function getCycle(state: GameState): CycleDef {
  return CYCLES[state.cycleIdx] || CYCLES[1];
}

export function getCompanyTier(state: GameState): CompanyTierDef | null {
  if (!state.company) return null;
  return COMPANY_TIERS.find((t) => t.level === state.company?.level) || COMPANY_TIERS[0];
}

export function meetsSkillReq(skills: Skills, req: Partial<Skills>): boolean {
  return (Object.entries(req) as [keyof Skills, number][]).every(([k, v]) => skills[k] >= v);
}

export function calcBizAssetsValue(state: GameState): number {
  const cycle = getCycle(state);
  return BIZ_INVESTMENTS.reduce((sum, b) => {
    const cnt = (state.bizOwned && state.bizOwned[b.id]) || 0;
    const mult = b.id === 'equity' ? cycle.bizMult : 0.9;
    return sum + cnt * b.cost * mult;
  }, 0);
}

export function calcPortfolioValue(state: GameState): number {
  const m = state.market;
  return (
    m.gold.units * m.gold.price +
    m.stock.units * m.stock.price +
    m.crypto.units * m.crypto.price +
    m.re.units * m.re.price +
    calcBizAssetsValue(state)
  );
}

export function calcRealAssetsValue(state: GameState): number {
  let total = 0;
  state.ownedHouses.forEach((id) => {
    const h = HOUSES.find((x) => x.id === id);
    if (h) total += h.buyPrice;
  });
  state.ownedCars.forEach((id) => {
    const c = CARS.find((x) => x.id === id);
    if (c) total += c.buyPrice * 0.8;
  });
  if (state.company) {
    const tier = getCompanyTier(state);
    total += tier ? tier.valuation : 0;
  }
  return total;
}

export function calcNetWorth(state: GameState): number {
  return state.cash + state.savings + calcPortfolioValue(state) + calcRealAssetsValue(state) - state.debt;
}

export function calcMonthlySummary(state: GameState): MonthlySummary {
  const job = getJob(state);
  const side = getSideJob(state);
  const team = getProjectTeam(state);
  const cycle = getCycle(state);
  const pProf = getPartnerProfile(state);
  const partnerBizBuff = state.partner.status !== 'single' && pProf ? 1 + pProf.bizBuff : 1;

  const r = state.routine || DEFAULT_ROUTINE;
  const bonusMult = 1 + (state.salaryBonusPct || 0) / 100;
  const salary = job.salary * (1 + (state.skills.edu + state.skills.eng) * 0.002) * bonusMult;
  const baseSide = side.income * (1 + state.skills.mkt * 0.003);
  const routineHustleIncome =
    r.hustleHours > 0
      ? (side.id === 'none'
          ? r.hustleHours * 2.4 * (1 + state.skills.mkt * 0.004)
          : r.hustleHours * 1.6 * (1 + state.skills.mkt * 0.003))
      : 0;
  const sideIncome = baseSide + routineHustleIncome;
  const teamIncome = team
    ? team.monthlyNet * cycle.bizMult * (1 + state.skills.mgmt * 0.004) * partnerBizBuff
    : 0;

  let companyProfit = 0;
  if (state.company) {
    const tier = getCompanyTier(state);
    if (tier) {
      const stratMult =
        state.company.strategy === 'growth' ? 1.15 : state.company.strategy === 'safe' ? 0.92 : 1.02;
      const skillBoost = 1 + (state.skills.mgmt * 0.004 + state.skills.mkt * 0.003);
      const rev = tier.baseRev * cycle.bizMult * stratMult * skillBoost * partnerBizBuff;
      const cost = tier.fixedCost * (state.company.strategy === 'growth' ? 1.12 : 1);
      const rawProfit = rev - cost;
      // Delegating to a hired CEO costs 22% of positive profit in executive share, but frees 100% of your time & energy
      companyProfit = state.company.delegated && rawProfit > 0 ? rawProfit * 0.78 : rawProfit;
    }
  }

  const bizIncome = BIZ_INVESTMENTS.reduce((sum, b) => {
    const cnt = (state.bizOwned && state.bizOwned[b.id]) || 0;
    const cMult = b.id === 'drink_stall' ? 1 : cycle.bizMult;
    return sum + cnt * b.monthlyNet * cMult * partnerBizBuff;
  }, 0);

  const savingsInterest = state.savings * (0.06 / 12);
  const stockDividend = state.market.stock.units * state.market.stock.price * (0.035 / 12);
  const rentIncome = state.market.re.units * (state.market.re.rentYield || 8.5);
  const delegatedCompanyPassive =
    state.company?.delegated && companyProfit > 0 ? companyProfit : 0;
  const passive = savingsInterest + stockDividend + rentIncome + bizIncome + delegatedCompanyPassive;
  const partnerIncome = state.partner.status === 'married' && pProf ? pProf.marryIncome : 0;

  const activeCompanyProfit = state.company?.delegated ? 0 : Math.max(0, companyProfit);
  const totalIncome = salary + sideIncome + teamIncome + activeCompanyProfit + passive + partnerIncome;

  const houseCost = getHouse(state).monthlyCost;
  const carCost = getCar(state).monthlyCost;
  const foodCost = getFood(state).monthlyCost;
  const leisureCost = getLeisure(state).monthlyCost;
  const parentCost = state.parents.alive ? state.parents.support : 0;
  const petCost = state.pet ? state.pet.monthlyCost : 0;
  const partnerCost = state.partner.status !== 'single' && pProf ? pProf.monthlyCost : 0;
  const routineCost = (r.gymHours > 0 ? 0.5 : 0) + r.socialHours * 0.6;
  const debtInterest = state.debt * (0.105 / 12);
  const companyLoss = companyProfit < 0 ? Math.abs(companyProfit) : 0;

  const totalExpense =
    houseCost +
    carCost +
    foodCost +
    leisureCost +
    parentCost +
    petCost +
    partnerCost +
    routineCost +
    debtInterest +
    companyLoss;

  return {
    salary,
    sideIncome,
    teamIncome,
    companyProfit,
    bizIncome,
    savingsInterest,
    stockDividend,
    rentIncome,
    passive,
    partnerIncome,
    totalIncome,
    houseCost,
    carCost,
    foodCost,
    leisureCost,
    parentCost,
    petCost,
    partnerCost,
    routineCost,
    debtInterest,
    companyLoss,
    totalExpense,
    net: totalIncome - totalExpense,
  };
}

export function appendLog(state: GameState, tag: string, text: string, tone: LogTone = 'slate'): void {
  state.logs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    age: state.age,
    month: state.month,
    tag,
    text,
    tone,
  });
  if (state.logs.length > 40) state.logs.pop();
}

export function getLifeChapter(state: GameState): string {
  if (state.company && state.company.level >= 4) return 'Chủ tịch Tập đoàn';
  if (state.company) return 'Chặng đường Khởi nghiệp';
  if (state.age >= 55) return 'An nhiên tuổi xế chiều';
  if (state.partner.status === 'married' && state.ownedHouses.length > 0) return 'An cư lạc nghiệp';
  if (state.partner.status === 'married') return 'Xây tổ ấm gia đình';
  if (state.age >= 30) return 'Độ tuổi trưởng thành';
  if (state.age >= 23) return 'Gầy dựng sự nghiệp';
  return 'Khởi đầu tự lập';
}

export function getHeroMood(state: GameState): { label: string; ringColor: string } {
  if (state.health < 35) return { label: 'Suy nhược', ringColor: 'ring-rose-400/80' };
  if (state.happy >= 75) return { label: 'Phấn khởi', ringColor: 'ring-emerald-400/80' };
  if (state.happy >= 45) return { label: 'Bình tâm', ringColor: 'ring-amber-300/75' };
  return { label: 'Trầm lắng', ringColor: 'ring-amber-500/80' };
}

/**
 * Qualitative status for the hidden-finance button on the main screen —
 * gives human intuition ("Dư dả", "Ổn định", "Cần để ý", "Căng thẳng") without exposing raw numbers.
 */
export function getQualitativeFinancePulse(state: GameState): {
  label: string;
  tone: 'emerald' | 'amber' | 'rose';
} {
  const sum = calcMonthlySummary(state);
  if (state.cash < 0 || state.debt > 0 && sum.net < 0) {
    return { label: 'Căng thẳng', tone: 'rose' };
  }
  if (sum.net < 0 || state.debt > 0 || state.cash + state.savings < sum.totalExpense * 2) {
    return { label: 'Cần để ý', tone: 'amber' };
  }
  if (sum.passive >= sum.totalExpense && sum.totalExpense > 0) {
    return { label: 'Tự do', tone: 'emerald' };
  }
  return { label: 'Ổn định', tone: 'emerald' };
}

export function getFinancialInsights(state: GameState): FinancialInsight[] {
  const sum = calcMonthlySummary(state);
  const insights: FinancialInsight[] = [];
  const liquid = Math.max(0, state.cash) + state.savings;
  const emergencyMonths = sum.totalExpense > 0 ? liquid / sum.totalExpense : 12;
  const freedomPct = sum.totalExpense > 0 ? (sum.passive / sum.totalExpense) * 100 : 0;
  const lifestyleCost = sum.houseCost + sum.carCost + sum.foodCost + sum.leisureCost + sum.partnerCost;
  const activeIncome = sum.salary + sum.sideIncome + sum.teamIncome + Math.max(0, sum.companyProfit) + sum.partnerIncome;

  if (state.debt > 0) {
    insights.push({
      id: 'debt',
      level: 'alert',
      title: `Đang gánh nợ ${formatMoney(state.debt)} (lãi 10.5%/năm)`,
      body: `Mỗi tháng bạn mất ${formatMoney(sum.debtInterest)} chỉ riêng tiền lãi — cao hơn lãi tiết kiệm 6%/năm. Ưu tiên tất toán nợ xấu trước khi nâng cấp lối sống.`,
      principle: 'Nguyên tắc: Trả nợ lãi cao trước khi hưởng thụ',
    });
  }

  if (emergencyMonths < 3) {
    insights.push({
      id: 'emergency',
      level: 'caution',
      title: `Quỹ dự phòng mới đủ ${emergencyMonths.toFixed(1)} tháng chi tiêu`,
      body: `Tiền mặt & sổ tiết kiệm nên đạt tối thiểu 3–6 tháng sinh hoạt (${formatMoney(sum.totalExpense * 3)} – ${formatMoney(sum.totalExpense * 6)}) để không bị sốc khi suy thoái hay ốm đau.`,
      principle: 'Nguyên tắc: Xây quỹ khẩn cấp 3–6 tháng',
    });
  } else {
    insights.push({
      id: 'emergency-ok',
      level: 'good',
      title: `Quỹ dự phòng vững vàng (${emergencyMonths.toFixed(1)} tháng chi tiêu)`,
      body: 'Bạn đã có lớp đệm an toàn trước rủi ro đột xuất. Phần tiền nhàn rỗi có thể phân bổ vào kinh doanh nhỏ hoặc đầu tư sinh lời.',
      principle: 'Nguyên tắc: Bảo vệ nền tảng trước khi tăng tốc',
    });
  }

  if (activeIncome > 0 && lifestyleCost / activeIncome > 0.65 && freedomPct < 80) {
    insights.push({
      id: 'lifestyle-inflation',
      level: 'caution',
      title: `Chi phí lối sống đang chiếm ${Math.round((lifestyleCost / activeIncome) * 100)}% thu nhập chủ động`,
      body: 'Nhà cửa, xe cộ, ăn chơi hoặc hẹn hò vượt khả năng dòng tiền dễ khiến bạn rơi vào bẫy "kiếm nhiều nhưng cuối tháng vẫn trống túi".',
      principle: 'Nguyên tắc: Kiểm soát lạm phát lối sống',
    });
  }

  if (freedomPct >= 100) {
    insights.push({
      id: 'freedom',
      level: 'good',
      title: `Đạt Tự do Tài chính (${Math.round(freedomPct)}% chi tiêu được dòng tiền thụ động gánh)`,
      body: `Thu nhập thụ động (${formatMoney(sum.passive)}/th) đã vượt tổng chi phí sống (${formatMoney(sum.totalExpense)}/th). Bạn có thể chọn nhịp sống trọn vẹn cho gia đình và đam mê.`,
      principle: 'Đích đến: Tài sản nuôi lối sống',
    });
  } else {
    const cycle = getCycle(state);
    insights.push({
      id: 'cycle-tip',
      level: cycle.id === 'recession' || cycle.id === 'inflation' ? 'caution' : 'good',
      title: `Đọc vị chu kỳ: ${cycle.label}`,
      body:
        cycle.id === 'recession'
          ? 'Suy thoái là lúc giữ tiền mặt, vàng và mua dần tài sản tốt giá chiết khấu thay vì vay nợ mở rộng nóng.'
          : cycle.id === 'inflation'
            ? 'Lạm phát khiến tiền mặt mất sức mua; vàng, bất động sản cho thuê và quán xá thiết yếu giúp giữ giá trị.'
            : 'Chu kỳ thuận lợi giúp việc làm thêm, nhóm dự án, quán xá và quỹ cổ phiếu VN30 tạo sức bật kép.',
      principle: 'Nguyên tắc: Phân bổ tài sản theo chu kỳ',
    });
  }

  return insights.slice(0, 3);
}

export function getEndGameTitle(state: GameState): string {
  const nw = calcNetWorth(state);
  if (nw >= 25000 && state.company && state.company.level === 4) return 'Nhà Sáng Lập Huyền Thoại';
  if (nw >= 10000) return 'Tự Do Tài Chính Viên Mãn';
  if (nw >= 3000) return 'Gia Chủ Vững Vàng';
  return 'Người Sống An Nhiên';
}

export interface AdvanceMonthResult {
  nextState: GameState;
  speech: string;
  fxText: string;
  fxColor: string;
  sound: 'tap' | 'coin' | 'warn' | 'levelup';
  event: LifeEvent | null;
}

export function generateLifeEvent(state: GameState): LifeEvent | null {
  if (state.totalMonths < 2 || Math.random() > 0.18) return null;
  const pool: LifeEvent[] = [];
  const pProf = getPartnerProfile(state);

  if (state.parents.alive && state.parents.health < 78) {
    pool.push({
      id: 'parents-checkup',
      banner: ASSETS.charParents,
      category: 'Gia đình · Bố Mẹ',
      title: 'Bố mẹ cần khám sức khỏe định kỳ',
      desc: 'Gần đây mẹ hay mỏi khớp và khó ngủ hơn trước. Bạn muốn sắp xếp đưa bố mẹ đi khám tổng quát ở viện tốt không?',
      lessonHint: 'Quỹ dự phòng sức khỏe gia đình luôn đáng quý hơn mọi khoản mua sắm hào nhoáng.',
      choices: [
        {
          label: 'Đưa đi viện tốt & mua thuốc bổ',
          sublabel: 'Chi 15 tr · Bố mẹ +14 Sức khỏe · +10 Gắn kết · +5 Hạnh phúc',
          tone: 'primary',
          apply: (st) => {
            st.cash -= 15;
            st.parents.health = clamp(st.parents.health + 14, 0, 100);
            st.parents.bond = clamp(st.parents.bond + 10, 0, 100);
            st.happy = clamp(st.happy + 5, 0, 100);
            appendLog(st, 'Gia đình', 'Đưa bố mẹ khám tổng quát ở viện tốt, sức khỏe cải thiện rõ rệt.', 'emerald');
            return {
              speech: 'Thấy bố mẹ khỏe hơn, bao nhiêu vất vả cũng đáng.',
              fxText: '+14 Sức khỏe Bố Mẹ',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Khám cơ bản tiết kiệm',
          sublabel: 'Chi 3 tr · Bố mẹ +5 Sức khỏe',
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 3;
            st.parents.health = clamp(st.parents.health + 5, 0, 100);
            appendLog(st, 'Gia đình', 'Đưa bố mẹ đi khám định kỳ cơ bản.', 'sky');
            return {
              speech: 'Cố gắng tích lũy thêm để sau này chăm bố mẹ chu đáo hơn.',
              fxText: '+5 Sức khỏe Bố Mẹ',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  if (state.partner.status !== 'single' && pProf) {
    if (pProf.id === 'hotgirl') {
      pool.push({
        id: 'linhchi-bag',
        banner: ASSETS.charHotgirl,
        category: 'Tình cảm · Linh Chi',
        title: 'Linh Chi thích một chiếc túi hàng hiệu mới ra',
        desc: 'Cô ấy gửi ảnh chiếc túi 25 triệu và bảo rất hợp khi đi tiệc cuối tuần cùng bạn.',
        lessonHint: 'Tình cảm và chi tiêu tiêu sản: biết điểm dừng giúp bảo vệ dòng tiền dài hạn.',
        choices: [
          {
            label: 'Chốt đơn tặng cô ấy luôn',
            sublabel: 'Chi 25 tr · +12 Gắn kết · +4 Danh tiếng',
            disabled: state.cash < 25,
            tone: 'primary',
            apply: (st) => {
              st.cash -= 25;
              st.partner.bond = clamp(st.partner.bond + 12, 0, 100);
              st.rep = clamp(st.rep + 4, 0, 100);
              appendLog(st, 'Tình cảm', 'Tặng túi hàng hiệu cho Linh Chi, cô ấy rất vui và đăng ảnh khắp nơi.', 'amber');
              return {
                speech: 'Linh Chi vui lắm, nhưng tháng này cần xem lại Sổ Tài Chính.',
                fxText: '+12 Gắn kết',
                fxColor: '#f472b6',
                sound: 'coin',
              };
            },
          },
          {
            label: 'Khéo léo từ chối, hẹn dịp phù hợp hơn',
            sublabel: 'Giữ tiền mặt · -8 Gắn kết',
            tone: 'neutral',
            apply: (st) => {
              st.partner.bond = clamp(st.partner.bond - 8, 0, 100);
              appendLog(st, 'Tình cảm', 'Từ chối mua túi hiệu, Linh Chi có chút giận nhẹ.', 'rose');
              return {
                speech: 'Mình cần giữ kỷ luật tài chính thay vì chi tiêu theo cảm xúc.',
                fxText: 'Giữ kỷ luật ví',
                fxColor: '#fbbf24',
                sound: 'tap',
              };
            },
          },
        ],
      });
    } else if (pProf.id === 'emy') {
      pool.push({
        id: 'emy-insight',
        banner: ASSETS.charEmy,
        category: 'Đồng hành · Emy',
        title: 'Emy phát hiện một góc tối ưu dòng tiền',
        desc: 'Emy cùng bạn ngồi rà lại cấu trúc tài sản cuối tuần và chỉ ra một cơ hội chốt lời ngắn hạn rất sắc.',
        lessonHint: 'Người đồng hành cùng tư duy tài chính giúp sức mạnh tích lũy nhân lên rõ rệt.',
        choices: [
          {
            label: 'Triển khai theo phân tích cùng Emy',
            sublabel: 'Lợi nhuận bổ sung +18 tr · +4 Tài chính · +8 Gắn kết',
            tone: 'primary',
            apply: (st) => {
              st.cash += 18;
              st.skills.fin = clamp(st.skills.fin + 4, 0, 100);
              st.partner.bond = clamp(st.partner.bond + 8, 0, 100);
              appendLog(st, 'Đồng hành', 'Cùng Emy tối ưu dòng tiền, học thêm kinh nghiệm tài chính quý giá.', 'emerald');
              return {
                speech: 'Có Emy bên cạnh, vừa yên tâm sống vừa sáng suốt hơn hẳn.',
                fxText: '+4 Tài chính · Đồng điệu',
                fxColor: '#34d399',
                sound: 'levelup',
              };
            },
          },
          {
            label: 'Cảm ơn Emy và mời một bữa tối ấm cúng',
            sublabel: 'Chi 2 tr · +10 Gắn kết · +8 Hạnh phúc',
            tone: 'neutral',
            apply: (st) => {
              st.cash -= 2;
              st.partner.bond = clamp(st.partner.bond + 10, 0, 100);
              st.happy = clamp(st.happy + 8, 0, 100);
              appendLog(st, 'Tình cảm', 'Dành buổi tối trò chuyện sâu và tận hưởng khoảnh khắc bình yên cùng Emy.', 'emerald');
              return {
                speech: 'Một bữa tối bình yên cùng Emy làm mọi mệt mỏi tan biến.',
                fxText: '+10 Gắn kết',
                fxColor: '#34d399',
                sound: 'tap',
              };
            },
          },
        ],
      });
    } else {
      pool.push({
        id: 'midnight-rooftop-date',
        banner: ASSETS[pProf.avatarKey],
        category: `Lãng mạn · ${pProf.name}`,
        title: `${pProf.name} rủ bạn trốn phố lên rooftop lúc nửa đêm`,
        desc: `Cô ấy diện bộ váy đẹp nhất, ghé sát tai bạn thì thầm: "Tối nay đừng nghĩ chuyện công việc nữa, đi uống chút rượu vang và ngắm thành phố đêm với em nhé?"`,
        lessonHint: 'Hạnh phúc đích thực nằm ở sự cân bằng: biết tận hưởng những đêm rực rỡ khi dòng tiền cho phép.',
        choices: [
          {
            label: 'Chiều lòng cô ấy — đặt bàn VIP & rượu vang',
            sublabel: 'Chi 10 tr · +16 Gắn kết · +10 Hạnh phúc · +2 Uy tín',
            disabled: state.cash < 10,
            tone: 'primary',
            apply: (st) => {
              st.cash -= 10;
              st.partner.bond = clamp(st.partner.bond + 16, 0, 100);
              st.happy = clamp(st.happy + 10, 0, 100);
              st.rep = clamp(st.rep + 2, 0, 100);
              appendLog(st, 'Tình cảm', `Một đêm rooftop rực rỡ và đầy cuốn hút cùng ${pProf.name}.`, 'emerald');
              return {
                speech: `Đêm nay cùng ${pProf.name} thật cháy và đáng nhớ.`,
                fxText: 'Đêm rooftop rực rỡ',
                fxColor: '#f472b6',
                sound: 'levelup',
              };
            },
          },
          {
            label: 'Đổi sang dạo phố đêm & ban công tại nhà',
            sublabel: 'Chi 1.5 tr · +8 Gắn kết · +5 Hạnh phúc',
            tone: 'neutral',
            apply: (st) => {
              st.cash -= 1.5;
              st.partner.bond = clamp(st.partner.bond + 8, 0, 100);
              st.happy = clamp(st.happy + 5, 0, 100);
              appendLog(st, 'Tình cảm', `Dạo phố đêm và trò chuyện sâu lắng cùng ${pProf.name}.`, 'sky');
              return {
                speech: `Chỉ cần hai người bên nhau, góc ban công nhỏ cũng đủ lãng mạn.`,
                fxText: 'Ấm áp hai người',
                fxColor: '#f3d48c',
                sound: 'tap',
              };
            },
          },
        ],
      });
    }
  }

  if (state.company || state.projectTeamId) {
    pool.push({
      id: 'b2b-contract',
      banner: ASSETS.bgOffice,
      category: 'Sự nghiệp · Kinh doanh',
      title: 'Khách hàng lớn muốn ký hợp đồng dài hạn',
      desc: 'Một đối tác doanh nghiệp muốn bắt tay hợp tác ngay, nhưng cần ứng 45 tr chuẩn bị hạ tầng triển khai.',
      lessonHint: 'Có sẵn thanh khoản (tiền mặt) giúp bạn chớp được cơ hội kinh doanh sinh lời cao.',
      choices: [
        {
          label: 'Chấp nhận đầu tư triển khai ngay',
          sublabel: 'Cần có 45 tr tiền mặt · Lời ròng +55 tr · +5 Danh tiếng · +4 Quản trị',
          disabled: state.cash < 45,
          tone: 'primary',
          apply: (st) => {
            st.cash += 55;
            st.rep = clamp(st.rep + 5, 0, 100);
            st.skills.mgmt = clamp(st.skills.mgmt + 4, 0, 100);
            appendLog(st, 'Kinh doanh', 'Ký thành công hợp đồng lớn, nâng tầm uy tín và mở rộng dòng tiền.', 'emerald');
            return {
              speech: 'Thương vụ lớn thành công! Chuẩn bị kỹ năng và vốn không bao giờ thừa.',
              fxText: '+5 Danh tiếng · Thắng hợp đồng',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Giữ dòng tiền an toàn, không vội mở rộng',
          sublabel: 'Không rủi ro thanh khoản',
          tone: 'neutral',
          apply: (st) => {
            appendLog(st, 'Kinh doanh', 'Chọn giữ dòng tiền an toàn trước biến động thị trường.', 'sky');
            return {
              speech: 'Đi chậm mà chắc, bảo toàn vốn luôn là ưu tiên hàng đầu.',
              fxText: 'An toàn vốn',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- FINANCIAL PSYCHOLOGY & REAL-LIFE TRAPS ---
  if (state.cash >= 25) {
    pool.push({
      id: 'ponzi-trap',
      banner: ASSETS.bgOffice,
      category: 'Cạm bẫy · Tài chính',
      title: 'Bạn cũ rủ góp vốn "Quỹ AI cam kết lãi 30%/tháng"',
      desc: 'Người quen cũ khoe ảnh siêu xe và mời bạn góp 30 tr vào dự án "đầu tư AI cam kết không bao giờ lỗ, mỗi tháng rút 9 triệu tiền tươi".',
      lessonHint: 'Bẫy lợi nhuận phi lý: mọi cam kết lãi 25–30%/tháng không rủi ro đều là mô hình Ponzi.',
      choices: [
        {
          label: 'Tỉnh táo từ chối & giữ chặt tiền',
          sublabel: 'An toàn vốn · +4 Tài chính · +2 Uy tín',
          tone: 'primary',
          apply: (st) => {
            st.skills.fin = clamp(st.skills.fin + 4, 0, 100);
            st.rep = clamp(st.rep + 2, 0, 100);
            appendLog(st, 'Tỉnh táo', 'Tránh được bẫy đa cấp lãi ảo 30%/tháng, bảo toàn vốn.', 'emerald');
            return {
              speech: 'Không có bữa trưa nào miễn phí — tránh xa lãi ảo là giữ được cả tương lai.',
              fxText: '+4 Tài chính · Né bẫy chuẩn',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Thử liều góp 30 tr kiếm lời nhanh',
          sublabel: 'Rủi ro cực cao: 78% mất sạch 30 tr',
          tone: 'warn',
          apply: (st) => {
            if (Math.random() < 0.78) {
              st.cash -= 30;
              st.happy = clamp(st.happy - 12, 0, 100);
              st.skills.fin = clamp(st.skills.fin + 5, 0, 100);
              appendLog(st, 'Bài học đắt giá', 'Sập bẫy dự án lãi ảo 30%/tháng, mất trắng 30 tr!', 'rose');
              return {
                speech: 'App sập chỉ sau 2 tuần... bài học nhớ đời về lòng tham!',
                fxText: '-30 tr · Sập bẫy Ponzi',
                fxColor: '#fb7185',
                sound: 'warn',
              };
            }
            st.cash += 15;
            st.skills.fin = clamp(st.skills.fin + 2, 0, 100);
            appendLog(st, 'May mắn', 'Rút vốn kịp thời trước khi sàn lãi ảo sập (+15 tr).', 'amber');
            return {
              speech: 'Hú vía rút kịp trước khi sàn sập — lần sau không bao giờ đụng vào nữa!',
              fxText: '+15 tr · Hú vía rút kịp',
              fxColor: '#fbbf24',
              sound: 'coin',
            };
          },
        },
      ],
    });
  }

  pool.push({
    id: 'fomo-flash-sale',
    banner: ASSETS.heroSmart,
    category: 'Tâm lý tiêu dùng · FOMO',
    title: 'Siêu phẩm điện thoại & đồng hồ mới mở bán trả góp 0%',
    desc: 'Đồng nghiệp ai cũng đang khoe bản Titan mới nhất giá 32 tr. Cửa hàng chào gói trả góp "mỗi tháng chỉ vài triệu".',
    lessonHint: 'Tiêu sản mất giá ngay khi bóc hộp — mua khi dư dả chứ đừng mua vì áp lực đám đông.',
    choices: [
      {
        label: 'Kiềm chế FOMO, đem 10 tr bỏ vào tiết kiệm/đầu tư',
        sublabel: '+3 Tài chính · +3 Sức khỏe tinh thần',
        tone: 'primary',
        apply: (st) => {
          st.skills.fin = clamp(st.skills.fin + 3, 0, 100);
          st.happy = clamp(st.happy + 3, 0, 100);
          appendLog(st, 'Kỷ luật', 'Kiềm chế mua sắm theo trào lưu FOMO, giữ vững kỷ luật tài chính.', 'emerald');
          return {
            speech: 'Cảm giác làm chủ ham muốn mua sắm còn sướng hơn bóc hộp máy mới.',
            fxText: '+3 Tài chính · Thắng FOMO',
            fxColor: '#34d399',
            sound: 'tap',
          };
        },
      },
      {
        label: 'Chốt luôn bằng thẻ trả góp cho bằng anh bằng em',
        sublabel: '+28 tr Nợ vay · +8 Niềm vui ngắn hạn · +2 Uy tín',
        tone: 'warn',
        apply: (st) => {
          st.debt += 28;
          st.happy = clamp(st.happy + 8, 0, 100);
          st.rep = clamp(st.rep + 2, 0, 100);
          appendLog(st, 'Tiêu sản', 'Mua đồ công nghệ mới bằng trả góp (+28 tr nợ).', 'amber');
          return {
            speech: 'Cầm máy mới cũng thích thật, nhưng tháng sau nhớ trả nợ đều nhé!',
            fxText: '+28 tr Nợ · Vui ngắn hạn',
            fxColor: '#fbbf24',
            sound: 'coin',
          };
        },
      },
    ],
  });

  if (state.cash >= 15) {
    pool.push({
      id: 'friend-borrow-money',
      banner: ASSETS.heroStreet,
      category: 'Bạn bè · Ứng xử tiền bạc',
      title: 'Bạn thân nhắn tin hỏi vay gấp 15 triệu',
      desc: 'Cậu bạn chí cốt bảo đang kẹt xoay vòng kinh doanh, hứa 2 tháng trả nhưng trước giờ cậu ấy hay quên hẹn.',
      lessonHint: 'Cho bạn thân vay tiền: chỉ cho vay số tiền bạn sẵn sàng mất mà không mất tình bạn.',
      choices: [
        {
          label: 'Hỗ trợ 5 tr trong khả năng, nói rõ ranh giới',
          sublabel: 'Chi 5 tr · +6 Thân thiết · +2 Tài chính',
          tone: 'primary',
          apply: (st) => {
            st.cash -= 5;
            st.friends.bond = clamp(st.friends.bond + 6, 0, 100);
            st.skills.fin = clamp(st.skills.fin + 2, 0, 100);
            appendLog(st, 'Bạn bè', 'Giúp bạn thân 5 tr trong giới hạn an toàn, giữ trọn tình nghĩa.', 'sky');
            return {
              speech: 'Giúp đúng sức mình để vừa giữ được bạn, vừa không hại túi tiền.',
              fxText: '+6 Bạn bè · Khéo léo',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
        {
          label: 'Chuyển đủ 15 tr tin tưởng bạn hết lòng',
          sublabel: '55% bạn trả kèm quà (+22 tr) · 45% kẹt luôn (-15 tr)',
          tone: 'neutral',
          apply: (st) => {
            if (Math.random() < 0.55) {
              st.cash += 7;
              st.friends.bond = clamp(st.friends.bond + 14, 0, 100);
              st.rep = clamp(st.rep + 4, 0, 100);
              appendLog(st, 'Bạn bè', 'Bạn thân xoay sở thành công, trả đủ nợ và biếu thêm quà +7 tr!', 'emerald');
              return {
                speech: 'Đúng là tri kỷ! Cậu ấy không chỉ trả đủ mà còn rủ hợp tác thêm.',
                fxText: '+7 tr · Tri kỷ giữ tín',
                fxColor: '#34d399',
                sound: 'levelup',
              };
            }
            st.cash -= 15;
            st.friends.bond = clamp(st.friends.bond - 10, 0, 100);
            st.happy = clamp(st.happy - 6, 0, 100);
            appendLog(st, 'Bạn bè', 'Bạn thân làm ăn thua lỗ không trả được 15 tr, tình cảm rạn nhẹ.', 'rose');
            return {
              speech: 'Vừa mất tiền vừa khó xử với nhau... bài học về ranh giới tài chính.',
              fxText: '-15 tr · Khó xử',
              fxColor: '#fb7185',
              sound: 'warn',
            };
          },
        },
      ],
    });
  }

  // --- FLASH MARKET OPPORTUNITY ---
  if (state.cash >= 35) {
    pool.push({
      id: 'market-flash-dip',
      banner: ASSETS.bgCar,
      category: 'Cơ hội · Thị trường',
      title: 'Cổ phiếu doanh nghiệp đầu ngành giảm sốc 18% trong phiên',
      desc: 'Tin đồn thất thiệt khiến đám đông hoảng loạn bán tháo, nhưng báo cáo tài chính doanh nghiệp vẫn cực kỳ lành mạnh.',
      lessonHint: 'Tham lam khi người khác sợ hãi — tiền mặt dự phòng giúp bạn gom tài sản tốt giá hời.',
      choices: [
        {
          label: 'Giải ngân bắt đáy 35 tr ngay',
          sublabel: 'Chi 35 tr · Nhận ngay 3 lô Cổ phiếu VN30 giá chiết khấu · +3 Tài chính',
          tone: 'primary',
          apply: (st) => {
            st.cash -= 35;
            const prevUnits = st.market.stock.units;
            const prevCost = prevUnits * st.market.stock.avgCost;
            st.market.stock.units += 3;
            st.market.stock.avgCost = Number(((prevCost + 35) / st.market.stock.units).toFixed(2));
            st.skills.fin = clamp(st.skills.fin + 3, 0, 100);
            appendLog(st, 'Bắt đáy', 'Gom thành công 3 lô VN30 giá hời trong phiên bán tháo hoảng loạn!', 'emerald');
            return {
              speech: 'Mua tài sản tốt khi thị trường hoảng loạn — đúng bài nhà đầu tư lão luyện!',
              fxText: '+3 lô VN30 giá hời',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Đứng ngoài quan sát giữ tiền mặt',
          sublabel: 'Không rủi ro · +1 Tài chính',
          tone: 'neutral',
          apply: (st) => {
            st.skills.fin = clamp(st.skills.fin + 1, 0, 100);
            return {
              speech: 'Giữ nguyên kế hoạch phân bổ vốn, không chạy theo sóng ngắn.',
              fxText: 'Giữ tiền mặt',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- VIRAL SIDE-HUSTLE SPRINT ---
  pool.push({
    id: 'viral-weekend-project',
    banner: ASSETS.bgStudio,
    category: 'Cơ hội · Thu nhập đột biến',
    title: 'Khách VIP cần hoàn thiện chiến dịch gấp trong 48 giờ',
    desc: 'Một đối tác tìm đúng bạn vì ấn tượng với năng lực gần đây, sẵn sàng trả thưởng nóng nếu bàn giao kịp cuối tuần.',
    lessonHint: 'Kỹ năng cao giúp giá trị mỗi giờ lao động của bạn tăng gấp nhiều lần.',
    choices: [
      {
        label: 'Cắn răng nhận dự án tốc độ cao',
        sublabel: `Thu nóng +${12 + Math.round(state.skills.mkt * 0.15)} tr · +4 Marketing · -16 Lực · -4 Khỏe`,
        disabled: state.energy < 16,
        tone: 'primary',
        apply: (st) => {
          const payout = 12 + Math.round(st.skills.mkt * 0.15);
          st.cash += payout;
          st.energy = clamp(st.energy - 16, 0, st.maxEnergy);
          st.health = clamp(st.health - 4, 0, 100);
          st.skills.mkt = clamp(st.skills.mkt + 4, 0, 100);
          st.rep = clamp(st.rep + 3, 0, 100);
          appendLog(st, 'Dự án gấp', `Bàn giao chiến dịch 48h xuất sắc, nhận thưởng nóng +${payout} tr!`, 'emerald');
          return {
            speech: `Hơi mệt chút nhưng tinh thần cực đã — bỏ túi ngay +${payout} tr!`,
            fxText: `+${payout} tr · Thưởng nóng`,
            fxColor: '#34d399',
            sound: 'levelup',
          };
        },
      },
      {
        label: 'Từ chối lịch sự để giữ sức khỏe & cuối tuần',
        sublabel: '+5 Sức khỏe · +5 Niềm vui',
        tone: 'neutral',
        apply: (st) => {
          st.health = clamp(st.health + 5, 0, 100);
          st.happy = clamp(st.happy + 5, 0, 100);
          return {
            speech: 'Biết từ chối đúng lúc để giữ sức bền cho đường dài.',
            fxText: '+5 Khỏe · +5 Vui',
            fxColor: '#38bdf8',
            sound: 'tap',
          };
        },
      },
    ],
  });

  // --- PET SURPRISE MOMENT ---
  if (state.pet) {
    const petName = state.pet.name;
    pool.push({
      id: 'pet-tiktok-fame',
      banner: ASSETS.charPet,
      category: `Thú cưng · ${petName}`,
      title: `Khoảnh khắc tinh nghịch của ${petName} gây sốt mạng xã hội!`,
      desc: `Một clip ngắn bạn quay ${petName} chạy ra đón chủ đạt hàng trăm nghìn lượt xem. Một thương hiệu thức ăn thú cưng muốn gửi quà & mời quay quảng cáo nhỏ.`,
      lessonHint: 'Niềm vui đời thường đôi khi mang lại những bất ngờ dễ thương cho cả tinh thần lẫn túi tiền.',
      choices: [
        {
          label: 'Nhận lời chụp bộ ảnh kỷ niệm cùng bé',
          sublabel: '+10 tr cát-xê · +10 Niềm vui · +8 Gắn kết thú cưng · +3 Uy tín',
          tone: 'primary',
          apply: (st) => {
            st.cash += 10;
            st.happy = clamp(st.happy + 10, 0, 100);
            st.rep = clamp(st.rep + 3, 0, 100);
            if (st.pet) st.pet.bond = clamp(st.pet.bond + 8, 0, 100);
            appendLog(st, 'Thú cưng', `${petName} làm người mẫu nhí cực duyên, mang về +10 tr và vô số lời khen!`, 'emerald');
            return {
              speech: `Nhóc ${petName} giỏi quá, vừa làm chủ vui vừa tự kiếm tiền mua pate luôn!`,
              fxText: '+10 tr · Ngôi sao nhí',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Giữ riêng tư, thưởng cho bé một bữa pate thượng hạng',
          sublabel: 'Chi 0.8 tr · +12 Gắn kết thú cưng · +6 Sức khỏe',
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 0.8;
            st.health = clamp(st.health + 6, 0, 100);
            if (st.pet) st.pet.bond = clamp(st.pet.bond + 12, 0, 100);
            return {
              speech: `Chỉ cần bé ${petName} vui khỏe quấn quýt mỗi tối là đủ rồi.`,
              fxText: '+12 Quấn chủ',
              fxColor: '#34d399',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- EMERGENCY FUND STRESS TEST ---
  if (state.totalMonths >= 5) {
    pool.push({
      id: 'unexpected-repair',
      banner: ASSETS.bgStarter,
      category: 'Biến cố bất ngờ · Quỹ dự phòng',
      title: 'Sự cố bất ngờ cần chi gấp trong tuần',
      desc: 'Đồ gia dụng hỏng đồng loạt cùng lịch khám răng đột xuất khiến tháng này phát sinh một khoản chi ngoài dự kiến 9 triệu.',
      lessonHint: 'Cuộc sống luôn có chi phí bất ngờ — quỹ dự phòng tiền mặt giúp bạn đi qua êm ru không cần vay nợ.',
      choices: [
        {
          label: 'Dùng tiền mặt dự phòng xử lý dứt điểm',
          sublabel: 'Chi 9 tr · +3 Sức khỏe · +2 Tài chính',
          disabled: state.cash < 9,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 9;
            st.health = clamp(st.health + 3, 0, 100);
            st.skills.fin = clamp(st.skills.fin + 2, 0, 100);
            appendLog(st, 'Dự phòng', 'Dùng quỹ dự phòng xử lý gọn khoản chi đột xuất 9 tr.', 'sky');
            return {
              speech: 'May mà luôn giữ tiền mặt dự phòng — xử lý êm ru không phải vay mượn ai.',
              fxText: 'Quỹ dự phòng phát huy!',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
        {
          label: 'Quẹt thẻ vay tạm 9 tr rồi tính sau',
          sublabel: '+9 tr Nợ vay · -3 Niềm vui',
          tone: 'warn',
          apply: (st) => {
            st.debt += 9;
            st.happy = clamp(st.happy - 3, 0, 100);
            appendLog(st, 'Vay nợ', 'Thiếu tiền mặt dự phòng nên phải vay tạm 9 tr xử lý việc gấp.', 'amber');
            return {
              speech: 'Phải sớm tích lũy quỹ khẩn cấp để lần sau không bị động nữa.',
              fxText: '+9 tr Nợ',
              fxColor: '#fbbf24',
              sound: 'warn',
            };
          },
        },
      ],
    });
  }

  // --- ROMANTIC GETAWAY / JEALOUSY TEST ---
  if (state.partner.status !== 'single' && pProf) {
    pool.push({
      id: 'partner-beach-trip',
      banner: ASSETS.bgVilla,
      category: `Lãng mạn · ${pProf.name}`,
      title: `${pProf.name} muốn cùng bạn đi nghỉ dưỡng biển 3 ngày`,
      desc: `${pProf.name} gửi ảnh resort sát biển tuyệt đẹp và bảo hai đứa đã làm việc chăm chỉ suốt thời gian qua, rất cần một kỳ nghỉ riêng tư.`,
      lessonHint: 'Tạo kỷ niệm đẹp cùng người thương khi tài chính vững là phần thưởng xứng đáng nhất.',
      choices: [
        {
          label: 'Đặt ngay phòng hướng biển cực chill',
          sublabel: 'Chi 16 tr · +18 Gắn kết · +14 Niềm vui · +8 Sức khỏe',
          disabled: state.cash < 16,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 16;
            st.partner.bond = clamp(st.partner.bond + 18, 0, 100);
            st.happy = clamp(st.happy + 14, 0, 100);
            st.health = clamp(st.health + 8, 0, 100);
            st.rep = clamp(st.rep + 3, 0, 100);
            appendLog(st, 'Nghỉ dưỡng', `Kỳ nghỉ biển 3 ngày ngọt ngào và đáng nhớ cùng ${pProf.name}.`, 'rose');
            return {
              speech: `Nắng vàng, biển xanh và nụ cười của ${pProf.name} — nạp lại 100% năng lượng sống!`,
              fxText: `+18 Gắn kết · ${pProf.name}`,
              fxColor: '#fb7185',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Chọn chuyến đi ngoại ô cuối tuần tiết kiệm hơn',
          sublabel: 'Chi 3.5 tr · +9 Gắn kết · +7 Niềm vui',
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 3.5;
            st.partner.bond = clamp(st.partner.bond + 9, 0, 100);
            st.happy = clamp(st.happy + 7, 0, 100);
            return {
              speech: `Chuyến đi ngoại ô nhẹ nhàng nhưng đầy ắp tiếng cười bên ${pProf.name}.`,
              fxText: '+9 Gắn kết',
              fxColor: '#f472b6',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- MORE RELATIONSHIP SITUATIONS ---
  if (state.partner.status !== 'single' && pProf) {
    pool.push({
      id: 'partner-jealousy-test',
      banner: ASSETS[pProf.avatarKey],
      category: `Tình cảm · ${pProf.name}`,
      title: `${pProf.name} hơi giận dỗi vì thấy đồng nghiệp nhắn tin tối muộn`,
      desc: `Cô ấy im lặng nhìn màn hình điện thoại bạn rồi quay mặt đi: "Anh bận công việc với người ta suốt, có còn nhớ em đang chờ không?"`,
      lessonHint: 'Trong tình yêu, sự lắng nghe và minh bạch giá trị hơn mọi lời biện minh.',
      choices: [
        {
          label: 'Ôm cô ấy ngay, giải thích rõ ràng & đặt điện thoại xuống',
          sublabel: 'Miễn phí · +12 Gắn kết · +6 Niềm vui',
          tone: 'primary',
          apply: (st) => {
            st.partner.bond = clamp(st.partner.bond + 12, 0, 100);
            st.happy = clamp(st.happy + 6, 0, 100);
            appendLog(st, 'Tình cảm', `Chủ động lắng nghe và ôm làm lành với ${pProf.name}, cả hai hiểu nhau hơn.`, 'rose');
            return {
              speech: `${pProf.name} dịu lại ngay trong vòng tay bạn — hiểu lầm hóa thành ngọt ngào.`,
              fxText: `+12 Gắn kết · Làm lành`,
              fxColor: '#fb7185',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Đặt ngay bó hoa & bữa tối chuộc lỗi',
          sublabel: 'Chi 3.5 tr · +14 Gắn kết · +4 Niềm vui',
          disabled: state.cash < 3.5,
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 3.5;
            st.partner.bond = clamp(st.partner.bond + 14, 0, 100);
            st.happy = clamp(st.happy + 4, 0, 100);
            return {
              speech: `Nhận bó hoa bất ngờ, ${pProf.name} bật cười bảo lần sau không được quên em nữa nhé!`,
              fxText: '+14 Gắn kết',
              fxColor: '#f472b6',
              sound: 'coin',
            };
          },
        },
      ],
    });

    pool.push({
      id: 'partner-meet-family',
      banner: ASSETS[pProf.avatarKey],
      category: `Gia đình · ${pProf.name}`,
      title: `${pProf.name} mời bạn qua nhà dùng cơm với gia đình cô ấy`,
      desc: `Đây là dịp quan trọng để ghi điểm với bố mẹ ${pProf.name}. Bạn muốn chuẩn bị buổi ra mắt này ra sao?`,
      lessonHint: 'Sự chu đáo vừa tầm và phong thái tự tin luôn tạo ấn tượng bền vững nhất.',
      choices: [
        {
          label: 'Chuẩn bị giỏ quà tinh tế & ăn mặc lịch lãm',
          sublabel: 'Chi 4 tr · +14 Gắn kết · +6 Uy tín · +6 Niềm vui',
          disabled: state.cash < 4,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 4;
            st.partner.bond = clamp(st.partner.bond + 14, 0, 100);
            st.rep = clamp(st.rep + 6, 0, 100);
            st.happy = clamp(st.happy + 6, 0, 100);
            appendLog(st, 'Ra mắt', `Ghi điểm tuyệt đối trong bữa cơm cùng gia đình ${pProf.name}.`, 'emerald');
            return {
              speech: `Bố mẹ ${pProf.name} khen bạn chững chạc, tinh tế — cô ấy tự hào ra mặt!`,
              fxText: '+14 Gắn kết · +6 Uy tín',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Mang ít hoa quả tươi, trò chuyện mộc mạc chân thành',
          sublabel: 'Chi 0.8 tr · +8 Gắn kết · +3 Uy tín',
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 0.8;
            st.partner.bond = clamp(st.partner.bond + 8, 0, 100);
            st.rep = clamp(st.rep + 3, 0, 100);
            return {
              speech: 'Sự chân thành giản dị cũng giúp bữa cơm diễn ra ấm áp, gần gũi.',
              fxText: '+8 Gắn kết',
              fxColor: '#f3d48c',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- FAMILY SITUATIONS ---
  if (state.parents.alive && state.totalMonths >= 4) {
    pool.push({
      id: 'parents-renovate-home',
      banner: ASSETS.charParents,
      category: 'Gia đình · Tổ ấm quê nhà',
      title: 'Bố mẹ muốn sơn sửa lại phòng khách & mái nhà cũ',
      desc: 'Căn nhà cũ đã thấm dột vài chỗ sau nhiều mùa mưa. Bố mẹ ngại làm phiền con nhưng bạn biết ông bà rất mong nhà cửa khang trang hơn.',
      lessonHint: 'Lo cho gia đình trong khả năng tài chính vững vàng là niềm tự hào lớn nhất của người trưởng thành.',
      choices: [
        {
          label: 'Gửi hẳn 30 tr sửa lại thật đẹp và sắm thêm nội thất',
          sublabel: 'Chi 30 tr · +16 Gắn kết · +10 Sức khỏe Bố Mẹ · +12 Niềm vui · +5 Uy tín',
          disabled: state.cash < 30,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 30;
            st.parents.bond = clamp(st.parents.bond + 16, 0, 100);
            st.parents.health = clamp(st.parents.health + 10, 0, 100);
            st.happy = clamp(st.happy + 12, 0, 100);
            st.rep = clamp(st.rep + 5, 0, 100);
            appendLog(st, 'Gia đình', 'Góp 30 tr sơn sửa khang trang lại ngôi nhà cũ cho bố mẹ.', 'emerald');
            return {
              speech: 'Nhìn bố mẹ rạng rỡ trong phòng khách mới, thấy mọi nỗ lực kiếm tiền thật có ý nghĩa!',
              fxText: '+16 Gắn kết · Hiếu thảo',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Góp 8 tr sửa chống thấm thiết yếu, giữ quỹ dự phòng',
          sublabel: 'Chi 8 tr · +8 Gắn kết · +4 Sức khỏe Bố Mẹ',
          disabled: state.cash < 8,
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 8;
            st.parents.bond = clamp(st.parents.bond + 8, 0, 100);
            st.parents.health = clamp(st.parents.health + 4, 0, 100);
            return {
              speech: 'Xử lý gọn chỗ dột và vẫn giữ được lớp đệm an toàn cho cả nhà.',
              fxText: '+8 Gắn kết',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- CAREER & WORKPLACE SITUATIONS ---
  if (state.jobId !== 'none') {
    pool.push({
      id: 'coworker-credit-drama',
      banner: ASSETS.bgOffice,
      category: 'Công sở · Bản lĩnh nghề nghiệp',
      title: 'Đồng nghiệp nhận vơ ý tưởng của bạn trước ban giám đốc',
      desc: 'Trong buổi họp tổng kết, đồng nghiệp trình bày phương án bạn thức đêm chuẩn bị mà không nhắc tên bạn. Sếp đang nhìn về phía bạn.',
      lessonHint: 'Giao tiếp bằng dữ liệu và bản lĩnh giúp bảo vệ giá trị bản thân và nâng tầm uy tín.',
      choices: [
        {
          label: 'Bình tĩnh bổ sung số liệu chi tiết & roadmap triển khai',
          sublabel: '+6 Uy tín · +4 Quản trị · +10 tr thưởng sáng kiến',
          tone: 'primary',
          apply: (st) => {
            st.rep = clamp(st.rep + 6, 0, 100);
            st.skills.mgmt = clamp(st.skills.mgmt + 4, 0, 100);
            st.cash += 10;
            st.happy = clamp(st.happy + 7, 0, 100);
            appendLog(st, 'Công sở', 'Lấy lại công bằng cực chuyên nghiệp bằng dữ liệu, được sếp thưởng nóng +10 tr!', 'emerald');
            return {
              speech: 'Không cần to tiếng — chính sự am hiểu sâu sắc khiến cả phòng họp biết ai mới là tác giả thực sự!',
              fxText: '+10 tr · +6 Uy tín',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Giữ im lặng cho qua để tránh căng thẳng',
          sublabel: '-5 Niềm vui · +2 Kiên nhẫn',
          tone: 'neutral',
          apply: (st) => {
            st.happy = clamp(st.happy - 5, 0, 100);
            st.skills.edu = clamp(st.skills.edu + 2, 0, 100);
            return {
              speech: 'Nhịn một lần nhưng tự nhủ sau này phải biết ghi nhận công sức mình rõ ràng hơn.',
              fxText: 'Bài học công sở',
              fxColor: '#fbbf24',
              sound: 'tap',
            };
          },
        },
      ],
    });

    pool.push({
      id: 'headhunter-sprint-offer',
      banner: ASSETS.bgOffice,
      category: 'Sự nghiệp · Cơ hội thăng tiến',
      title: 'Headhunter mời dự án cố vấn ngắn hạn với thù lao hấp dẫn',
      desc: 'Một tập đoàn lớn đang cần người có kinh nghiệm như bạn cố vấn tối ưu quy trình trong 2 tuần, trả thù lao cao kèm thư giới thiệu uy tín.',
      lessonHint: 'Xây dựng thương hiệu cá nhân tốt giúp cơ hội tự tìm đến thay vì bạn phải đi xin.',
      choices: [
        {
          label: 'Nhận lời cố vấn & dốc sức tạo dấu ấn',
          sublabel: '+18 tr thù lao · +5 Uy tín · +3 Quản trị · -15 Lực',
          disabled: state.energy < 15,
          tone: 'primary',
          apply: (st) => {
            st.cash += 18;
            st.rep = clamp(st.rep + 5, 0, 100);
            st.skills.mgmt = clamp(st.skills.mgmt + 3, 0, 100);
            st.energy = clamp(st.energy - 15, 0, st.maxEnergy);
            appendLog(st, 'Cố vấn', 'Hoàn thành xuất sắc hợp đồng cố vấn ngoài giờ, nhận +18 tr và mở rộng quan hệ.', 'emerald');
            return {
              speech: 'Một thương vụ cố vấn xuất sắc — vừa có thêm vốn đầu tư vừa nâng tầm tên tuổi!',
              fxText: '+18 tr · +5 Uy tín',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Giới thiệu cho đồng nghiệp thân & giữ sức khỏe',
          sublabel: '+8 Bạn bè · +4 Sức khỏe · +3 Đối tác',
          tone: 'neutral',
          apply: (st) => {
            st.friends.bond = clamp(st.friends.bond + 8, 0, 100);
            st.friends.network += 3;
            st.health = clamp(st.health + 4, 0, 100);
            return {
              speech: 'Cho đi cơ hội khi mình quá tải giúp mạng lưới đối tác ngày càng bền chặt.',
              fxText: '+3 Đối tác · +4 Khỏe',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- COMPANY LEADERSHIP SITUATION ---
  if (state.company) {
    pool.push({
      id: 'company-key-talent',
      banner: ASSETS.bgOffice,
      category: `Doanh nghiệp · ${state.company.name}`,
      title: 'Trưởng nhóm chủ chốt được đối thủ săn với lương cao hơn',
      desc: 'Người cộng sự đắc lực nhất của bạn nhận được lời mời hấp dẫn. Họ rất quý bạn nhưng đang đắn đo vì áp lực tài chính gia đình.',
      lessonHint: 'Doanh nghiệp bền vững lớn lên nhờ giữ được người tài bằng cơ chế chia sẻ thành quả công bằng.',
      choices: [
        {
          label: 'Thưởng giữ chân 20 tr & trao cơ hội đồng hành dài hạn',
          sublabel: 'Chi 20 tr · +8 Quản trị · +7 Uy tín · +6 Niềm vui',
          disabled: state.cash < 20,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 20;
            st.skills.mgmt = clamp(st.skills.mgmt + 8, 0, 100);
            st.rep = clamp(st.rep + 7, 0, 100);
            st.happy = clamp(st.happy + 6, 0, 100);
            appendLog(st, 'Doanh nghiệp', 'Giữ chân thành công nhân sự chủ chốt, tinh thần toàn đội ngũ tăng mạnh!', 'emerald');
            return {
              speech: 'Cộng sự xúc động quyết định ở lại chiến đấu cùng công ty — đáng từng đồng!',
              fxText: '+8 Quản trị · +7 Uy tín',
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Chúc họ may mắn & tự đào tạo lớp kế cận',
          sublabel: 'Tiết kiệm vốn · +4 Quản trị · -10 Lực',
          tone: 'neutral',
          apply: (st) => {
            st.skills.mgmt = clamp(st.skills.mgmt + 4, 0, 100);
            st.energy = clamp(st.energy - 10, 0, st.maxEnergy);
            return {
              speech: 'Chia tay văn minh và bắt tay xây hệ thống đào tạo để công ty không phụ thuộc một cá nhân.',
              fxText: '+4 Quản trị',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // --- PET HEALTH & CONTEST SITUATIONS ---
  if (state.pet) {
    const petName = state.pet.name;
    pool.push({
      id: 'pet-midnight-vet',
      banner: ASSETS.charPet,
      category: `Thú cưng · ${petName}`,
      title: `${petName} bỗng bỏ ăn và nằm thu lu một góc`,
      desc: `Tối nay về nhà thấy ${petName} không chạy ra vẫy đuôi như mọi khi mà hơi mệt. Bạn cần xử lý ngay để bé mau khỏe lại.`,
      lessonHint: 'Nuôi thú cưng cũng cần quỹ dự phòng y tế nhỏ — yêu thương đi đôi với trách nhiệm.',
      choices: [
        {
          label: 'Đưa tới phòng khám thú y uy tín kiểm tra ngay',
          sublabel: 'Chi 3.5 tr · +14 Quấn chủ · +6 Niềm vui',
          disabled: state.cash < 3.5,
          tone: 'primary',
          apply: (st) => {
            st.cash -= 3.5;
            if (st.pet) st.pet.bond = clamp(st.pet.bond + 14, 0, 100);
            st.happy = clamp(st.happy + 6, 0, 100);
            appendLog(st, 'Thú cưng', `Đưa ${petName} khám thú y kịp thời, bé đã khỏe khoắn chạy nhảy trở lại.`, 'emerald');
            return {
              speech: `May quá chỉ bị rối loạn tiêu hóa nhẹ — sáng hôm sau ${petName} lại nhảy tưng tưng rồi!`,
              fxText: `${petName} khỏe lại rồi!`,
              fxColor: '#34d399',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Mua thuốc & tự thức chăm bé ở nhà',
          sublabel: 'Chi 0.8 tr · +6 Quấn chủ · -10 Lực',
          tone: 'neutral',
          apply: (st) => {
            st.cash -= 0.8;
            if (st.pet) st.pet.bond = clamp(st.pet.bond + 6, 0, 100);
            st.energy = clamp(st.energy - 10, 0, st.maxEnergy);
            return {
              speech: `Thức nửa đêm đút nước ấm cho ${petName}, sáng ra thấy bé ăn lại mà mừng rơi nước mắt.`,
              fxText: '+6 Quấn chủ',
              fxColor: '#34d399',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // Filter out immediately repeated event so every month feels fresh
  const freshPool = pool.filter((ev) => ev.id !== state.lastEventId);
  const finalPool = freshPool.length > 0 ? freshPool : pool;
  if (!finalPool.length) return null;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

export function advanceMonthState(prev: GameState): AdvanceMonthResult {
  const next: GameState = structuredClone(prev);
  const summary = calcMonthlySummary(next);

  next.cash += summary.net;
  next.totalMonths += 1;
  next.month += 1;

  if (next.month > 12) {
    next.month = 1;
    next.age += 1;
    if (next.parents.alive) {
      next.parents.age += 1;
      next.parents.health = clamp(next.parents.health - (next.parents.age > 65 ? 4 : 2), 0, 100);
    }
  }

  // Economy cycle
  next.cycleMonthsLeft -= 1;
  if (next.cycleMonthsLeft <= 0) {
    next.cycleIdx = Math.floor(Math.random() * CYCLES.length);
    next.cycleMonthsLeft = 8 + Math.floor(Math.random() * 10);
    appendLog(next, 'Kinh tế', `Bối cảnh kinh tế chuyển sang giai đoạn: ${getCycle(next).label}.`, 'amber');
  }

  const cycle = getCycle(next);
  const drifts: Record<MarketAssetKey, number> = {
    gold: cycle.goldDrift,
    stock: cycle.stockDrift,
    crypto: cycle.cryptoDrift,
    re: cycle.reDrift,
  };
  (Object.keys(next.market) as MarketAssetKey[]).forEach((k) => {
    const a = next.market[k];
    a.prev = a.price;
    a.price = Math.max(
      a.price * 0.4,
      Number((a.price * (1 + drifts[k] + (Math.random() * 2 - 1) * a.vol)).toFixed(2)),
    );
  });

  const job = getJob(next);
  const side = getSideJob(next);
  const team = getProjectTeam(next);
  const house = getHouse(next);
  const car = getCar(next);
  const outfit = getOutfit(next);
  const food = getFood(next);
  const leisure = getLeisure(next);
  const pProf = getPartnerProfile(next);

  if (team && next.totalMonths % 2 === 0) {
    next.skills.mgmt = clamp(Math.round(next.skills.mgmt + team.mgmtGain), 0, 100);
  }
  if (next.partner.status !== 'single' && pProf && pProf.skillBoost && next.totalMonths % 3 === 0) {
    next.skills.fin = clamp(next.skills.fin + 1, 0, 100);
    next.skills.mgmt = clamp(next.skills.mgmt + 1, 0, 100);
  }

  normalizeRoutine(next);
  const r = next.routine;
  const budget = getRoutineBudget(next);

  // Auto-routine daily study advances chosen focus skill every month (auto-rotates if maxed at 100)
  if (r.studyHours > 0) {
    const skillKeys: Array<keyof Skills> = ['edu', 'eng', 'mkt', 'fin', 'mgmt'];
    let targetSkill: keyof Skills = r.studyFocus;
    if (next.skills[targetSkill] >= 100) {
      const nextBest = skillKeys
        .filter((k) => next.skills[k] < 100)
        .sort((a, b) => next.skills[a] - next.skills[b])[0];
      if (nextBest) {
        targetSkill = nextBest;
        next.routine.studyFocus = nextBest;
      }
    }
    if (next.skills[targetSkill] < 100) {
      next.skills[targetSkill] = clamp(
        Math.round(next.skills[targetSkill] + r.studyHours * 2.2),
        0,
        100,
      );
    }
  }

  // Health, Happiness, Energy & Reputation (work drains all three; spending on parents, partner, pet & gym auto-restores them)
  const ageHealthDrain = next.age >= 50 ? 2.5 : next.age >= 38 ? 1 : 0;

  // Automatic recovery from spending on & caring for Parents, Partner, Pet, and Sports/Gym
  const parentCareTier =
    next.parents.alive && next.parents.support > 0
      ? next.parents.support >= 10
        ? 3
        : next.parents.support >= 5
          ? 2
          : 1
      : 0;
  const parentHealthRec = parentCareTier * 0.8;
  const parentHappyRec = parentCareTier * 1.8;
  const parentEnergyRec = parentCareTier * 2.5;

  const hasPartner = next.partner.status !== 'single' && Boolean(pProf);
  const partnerWarm = hasPartner && next.partner.bond > 45;
  const partnerHealthRec =
    partnerWarm && pProf ? Math.max(1.2, pProf.healthBonus * 0.55) : 0;
  const partnerHappyRec =
    hasPartner && pProf ? (partnerWarm ? pProf.happyBonus * 0.65 + 1.5 : -2) : 0;
  const partnerEnergyRec = partnerWarm
    ? 5 + (next.partner.status === 'married' ? 3 : 0)
    : 0;

  const petHealthRec = next.pet ? next.pet.health * 0.65 : 0;
  const petHappyRec = next.pet ? next.pet.happy * 0.65 : 0;
  const petEnergyRec = next.pet ? Math.round(next.pet.health * 1.5 + 2) : 0;

  const gymHealthRec = r.gymHours * 3.2;
  const gymHappyRec = r.gymHours * 1.8;
  const gymEnergyRec = r.gymHours * 5;

  // Daily work drains Health, Happiness, and Energy (quitting job or delegating company zeroes out work drain!)
  const activeCompany = Boolean(next.company && !next.company.delegated);
  const partnerOutfit = getPartnerOutfit(next);
  const workHealthDrain =
    budget.workHours * 0.42 +
    (side.id !== 'none' ? 1.8 : 0) +
    (team ? 1.2 : 0) +
    (activeCompany ? 2.0 : 0) +
    r.hustleHours * 1.1;

  const workHappyDrain =
    budget.workHours * 0.52 +
    (side.id !== 'none' ? 2.2 : 0) +
    (team ? 1.2 : 0) +
    (activeCompany ? 1.8 : 0) +
    r.hustleHours * 1.4;

  const healthDelta =
    food.health +
    house.health * 0.45 +
    parentHealthRec +
    partnerHealthRec +
    petHealthRec +
    gymHealthRec +
    budget.restHours * 0.85 -
    workHealthDrain -
    ageHealthDrain;
  next.health = clamp(Math.round(next.health + healthDelta), 0, 100);

  let happyDelta =
    food.happy +
    leisure.happy +
    house.happy * 0.35 +
    car.happy * 0.3 +
    outfit.happyBonus * 0.5 +
    (hasPartner ? partnerOutfit.happyBonus * 0.45 : 0) +
    parentHappyRec +
    partnerHappyRec +
    petHappyRec +
    gymHappyRec +
    r.socialHours * 2.0 +
    r.familyHours * 1.8 +
    budget.restHours * 0.65 -
    workHappyDrain;
  if (next.cash < 0) happyDelta -= 8;
  next.happy = clamp(Math.round(next.happy + happyDelta), 0, 100);

  // Reputation climbs steadily with nice cars, senior roles, company scale, outfits, and glamorous partners
  const repGain =
    job.rep +
    house.rep +
    car.rep +
    outfit.repBonus * 0.08 +
    (hasPartner ? partnerOutfit.repBonus * 0.07 : 0) +
    r.socialHours * 0.35 +
    (next.company ? next.company.level * 1.4 : 0) +
    (next.pet ? next.pet.rep : 0) +
    (hasPartner && pProf ? pProf.repBonus : 0) +
    (next.bizOwned.cafe + next.bizOwned.restaurant) * 0.4;
  const repStep = repGain >= 0.5 ? Math.max(1, Math.round(repGain * 0.75)) : 0;
  next.rep = clamp(next.rep + repStep, 0, 100);

  // Monthly energy (drained by active work, restored strongly when resting/retired or delegated!)
  const teamEnergy = team ? team.energy : 0;
  const companyEnergy = activeCompany ? 20 : 0;
  const baseEnergy =
    100 +
    leisure.energyBonus +
    budget.restHours * 3 +
    gymEnergyRec +
    parentEnergyRec +
    partnerEnergyRec +
    petEnergyRec -
    (next.health < 45 ? 16 : 0);
  next.maxEnergy = clamp(Math.round(baseEnergy), 60, 125);
  next.energy = clamp(
    Math.round(
      next.maxEnergy - job.energy - side.energy - teamEnergy - companyEnergy - r.hustleHours * 4,
    ),
    15,
    next.maxEnergy,
  );

  // Relationships drift (nurtured automatically by support, familyHours & socialHours)
  if (next.parents.alive) {
    const supportEffect =
      next.age < 23
        ? next.parents.support >= 2
          ? 2
          : 0
        : next.parents.support >= 5
          ? 2.5
          : next.parents.support >= 2
            ? 1
            : -1;
    const gentleBonus = next.partner.status === 'married' && pProf && pProf.id === 'gentle' ? 1.5 : 0;
    const familyCare = r.familyHours * 2.8 + r.socialHours * 0.6;
    if (r.familyHours >= 1 || next.parents.support >= 5) {
      next.parents.health = clamp(
        Math.round(next.parents.health + (next.parents.support >= 5 ? 1.2 : 0.8)),
        0,
        100,
      );
    }
    next.parents.bond = clamp(
      Math.round(next.parents.bond + supportEffect + gentleBonus + familyCare - 0.8),
      0,
      100,
    );
    if (next.parents.health <= 0 || next.parents.age >= 92) {
      next.parents.alive = false;
      next.happy = clamp(next.happy - 25, 0, 100);
      appendLog(next, 'Gia đình', 'Bố mẹ đã ra đi thanh thản sau một đời vất vả vì con cái.', 'rose');
    }
  }

  if (next.partner.status !== 'single' && pProf) {
    const partnerCare = r.familyHours * 2.5 + r.socialHours * 1.2;
    next.partner.bond = clamp(Math.round(next.partner.bond + partnerCare - 2), 0, 100);
    if (next.partner.bond <= 10 && next.partner.status === 'dating') {
      appendLog(next, 'Tình cảm', `${pProf.name} rời đi vì cảm thấy hai người không còn đồng điệu.`, 'rose');
      next.partner = { status: 'single', id: '', name: '', bond: 0 };
      next.happy = clamp(next.happy - 14, 0, 100);
    }
  }

  if (next.pet) {
    next.pet.bond = clamp(Math.round(next.pet.bond + r.familyHours * 3.5 - 2), 0, 100);
  }
  next.friends.bond = clamp(Math.round(next.friends.bond + r.socialHours * 2.8 - 1), 0, 100);

  // Qualitative feedback on main life screen (keeps raw financial numbers tucked inside Sổ Tài Chính)
  let speech = `Sang tháng ${next.month} năm ${next.age} tuổi, mọi thứ đang vào nhịp.`;
  let fxText = `Tháng ${next.month} · Ổn định`;
  let fxColor = '#34d399';
  let sound: 'tap' | 'coin' | 'warn' | 'levelup' = summary.net >= 0 ? 'coin' : 'tap';

  if (next.health <= 18 && next.health > 0) {
    next.cash -= 18;
    next.health = 45;
    appendLog(next, 'Sức khỏe', 'Kiệt sức phải nhập viện điều trị. Nhớ cân bằng giữa công việc và nghỉ ngơi!', 'rose');
    speech = 'Kiệt sức phải vào viện rồi... kiếm tiền mấy cũng không đổi được sức khỏe.';
    fxText = 'Kiệt sức · Nhập viện';
    fxColor = '#fb7185';
    sound = 'warn';
  } else if (summary.net >= 40) {
    speech = `Tháng này sống rất dư dả, công việc và tích lũy đều đang bứt tốc!`;
    fxText = `Tháng ${next.month} · Dư dả`;
    fxColor = '#34d399';
  } else if (summary.net >= 0) {
    speech = `Khép lại tháng cũ êm ấm, còn dư chút tích lũy cho tương lai.`;
    fxText = `Tháng ${next.month} · Tích lũy tốt`;
    fxColor = '#34d399';
  } else {
    speech = `Tháng này chi tiêu đang vượt thu nhập — mở Sổ Tài Chính xem lại ngay nhé!`;
    fxText = `Tháng ${next.month} · Hụt dòng tiền`;
    fxColor = '#fb7185';
    sound = 'warn';
  }

  if (next.cash < -30) {
    const borrow = Math.ceil(Math.abs(next.cash) + 20);
    next.debt += borrow;
    next.cash += borrow;
    appendLog(next, 'Tài chính', `Hụt tiền mặt nghiêm trọng, phát sinh khoản vay khẩn cấp (${formatMoney(borrow)}).`, 'amber');
    speech = 'Tiền mặt cạn kiệt phải vay nóng ngân hàng — cần mở Sổ Tài Chính xử lý ngay!';
  }

  const nw = calcNetWorth(next);
  next.history.push({ age: next.age, month: next.month, netWorth: nw, cash: next.cash });
  if (next.history.length > 60) next.history.shift();

  let event: LifeEvent | null = null;
  if (next.age >= 70 || next.health <= 0) {
    next.gameOver = true;
    next.endReason =
      next.age >= 70
        ? 'Bạn đã bước sang tuổi 70 — khép lại một hành trình trọn vẹn với đủ đầy trải nghiệm.'
        : 'Sức khỏe suy kiệt hoàn toàn. Bài học lớn nhất của tài chính cá nhân là thân khỏe tâm an.';
  } else {
    event = generateLifeEvent(next);
    if (event) {
      next.lastEventId = event.id;
    }
  }

  return { nextState: next, speech, fxText, fxColor, sound, event };
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (parsed && typeof parsed.age === 'number' && parsed.bizOwned && parsed.skills) {
      // Normalize legacy logs from original HTML save format if present
      const normalizedLogs = (parsed.logs || []).map((entry, idx) => ({
        id: (entry as { id?: string }).id || `legacy-${idx}`,
        age: typeof entry.age === 'number' ? entry.age : parsed.age || 18,
        month: typeof entry.month === 'number' ? entry.month : parsed.month || 1,
        tag: entry.tag || 'Nhật ký',
        text: entry.text || '',
        tone: entry.tone || 'slate',
      }));
      return {
        ...(parsed as GameState),
        outfitId: parsed.outfitId || 'casual',
        ownedOutfits:
          Array.isArray(parsed.ownedOutfits) && parsed.ownedOutfits.length > 0
            ? parsed.ownedOutfits
            : ['casual'],
        partnerOutfitId: parsed.partnerOutfitId || 'red_silk',
        ownedPartnerOutfits:
          Array.isArray(parsed.ownedPartnerOutfits) && parsed.ownedPartnerOutfits.length > 0
            ? parsed.ownedPartnerOutfits
            : ['red_silk'],
        unlockedMilestones: Array.isArray(parsed.unlockedMilestones) ? parsed.unlockedMilestones : [],
        salaryBonusPct: typeof parsed.salaryBonusPct === 'number' ? parsed.salaryBonusPct : 0,
        lastNegotiationMonth:
          typeof parsed.lastNegotiationMonth === 'number' ? parsed.lastNegotiationMonth : -12,
        weekendActionsMonth:
          typeof parsed.weekendActionsMonth === 'number' ? parsed.weekendActionsMonth : 0,
        weekendActionsUsed:
          typeof parsed.weekendActionsUsed === 'number' ? parsed.weekendActionsUsed : 0,
        lastEventId: typeof parsed.lastEventId === 'string' ? parsed.lastEventId : '',
        routine: { ...DEFAULT_ROUTINE, ...(parsed.routine || {}) },
        logs: normalizedLogs,
      };
    }
  } catch {
    // Ignore corrupt save
  }
  return null;
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
