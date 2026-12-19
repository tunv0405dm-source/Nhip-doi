import type { GameState, MilestoneDef } from '../types/game';
import { appendLog, calcMonthlySummary, calcNetWorth, clamp } from '../utils/engine';

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first_100m',
    title: '100 Triệu Đầu Tiên',
    subtitle: 'Chạm mốc tài sản ròng 100 triệu — nền móng tự chủ đầu đời',
    category: 'wealth',
    rewardText: '+4 Uy tín · +5 Niềm vui',
    check: (st) => calcNetWorth(st) >= 100,
    grant: (st) => {
      st.rep = clamp(st.rep + 4, 0, 100);
      st.happy = clamp(st.happy + 5, 0, 100);
    },
  },
  {
    id: 'first_ride',
    title: 'Tậu Xế Riêng',
    subtitle: 'Sở hữu phương tiện cá nhân đầu tiên thay vì đi xe buýt',
    category: 'life',
    rewardText: '+3 Uy tín · +6 Niềm vui',
    check: (st) => st.ownedCars.length > 0 && st.carId !== 'bus',
    grant: (st) => {
      st.rep = clamp(st.rep + 3, 0, 100);
      st.happy = clamp(st.happy + 6, 0, 100);
    },
  },
  {
    id: 'first_love',
    title: 'Chinh Phục Trái Tim',
    subtitle: 'Có người thương đồng hành ngọt ngào trên hành trình tuổi trẻ',
    category: 'life',
    rewardText: '+4 Uy tín · +6 Niềm vui',
    check: (st) => st.partner.status !== 'single',
    grant: (st) => {
      st.rep = clamp(st.rep + 4, 0, 100);
      st.happy = clamp(st.happy + 6, 0, 100);
    },
  },
  {
    id: 'pet_lover',
    title: 'Mái Ấm Có Thú Cưng',
    subtitle: 'Đón một chú mèo hoặc cún nhỏ về bầu bạn mỗi tối',
    category: 'life',
    rewardText: '+6 Niềm vui · +4 Sức khỏe',
    check: (st) => Boolean(st.pet),
    grant: (st) => {
      st.happy = clamp(st.happy + 6, 0, 100);
      st.health = clamp(st.health + 4, 0, 100);
    },
  },
  {
    id: 'first_billion',
    title: 'Câu Lạc Bộ 1 Tỷ',
    subtitle: 'Tài sản ròng chạm ngưỡng 1 tỷ đồng nhờ kỷ luật tích lũy',
    category: 'wealth',
    rewardText: '+8 Uy tín · +10 Niềm vui',
    check: (st) => calcNetWorth(st) >= 1000,
    grant: (st) => {
      st.rep = clamp(st.rep + 8, 0, 100);
      st.happy = clamp(st.happy + 10, 0, 100);
    },
  },
  {
    id: 'home_owner',
    title: 'An Cư Lạc Nghiệp',
    subtitle: 'Chính thức cầm sổ đỏ ngôi nhà thuộc sở hữu của riêng mình',
    category: 'life',
    rewardText: '+8 Uy tín · +10 Niềm vui',
    check: (st) => st.ownedHouses.length > 0,
    grant: (st) => {
      st.rep = clamp(st.rep + 8, 0, 100);
      st.happy = clamp(st.happy + 10, 0, 100);
    },
  },
  {
    id: 'founder',
    title: 'Khởi Nghiệp Làm Chủ',
    subtitle: 'Thành lập doanh nghiệp riêng và bắt đầu dẫn dắt đội ngũ',
    category: 'career',
    rewardText: '+10 Uy tín · +5 Quản trị',
    check: (st) => Boolean(st.company),
    grant: (st) => {
      st.rep = clamp(st.rep + 10, 0, 100);
      st.skills.mgmt = clamp(st.skills.mgmt + 5, 0, 100);
    },
  },
  {
    id: 'financial_freedom',
    title: 'Tự Do Tài Chính',
    subtitle: 'Dòng tiền thụ động hàng tháng đã vượt tổng chi phí sinh hoạt',
    category: 'wealth',
    rewardText: '+12 Uy tín · +15 Niềm vui',
    check: (st) => {
      const s = calcMonthlySummary(st);
      return s.passive > 0 && s.passive >= s.totalExpense;
    },
    grant: (st) => {
      st.rep = clamp(st.rep + 12, 0, 100);
      st.happy = clamp(st.happy + 15, 0, 100);
    },
  },
  {
    id: 'prestige_car',
    title: 'Khí Chất Xe Sang',
    subtitle: 'Lăn bánh trên vô lăng SUV hạng sang hoặc Porsche Panamera',
    category: 'life',
    rewardText: '+8 Uy tín · +8 Niềm vui',
    check: (st) => st.ownedCars.includes('sedan') || st.ownedCars.includes('porsche'),
    grant: (st) => {
      st.rep = clamp(st.rep + 8, 0, 100);
      st.happy = clamp(st.happy + 8, 0, 100);
    },
  },
  {
    id: 'married_life',
    title: 'Trăm Năm Hạnh Phúc',
    subtitle: 'Cùng người thương về chung một mái nhà ấm êm',
    category: 'life',
    rewardText: '+12 Niềm vui · +6 Uy tín',
    check: (st) => st.partner.status === 'married',
    grant: (st) => {
      st.happy = clamp(st.happy + 12, 0, 100);
      st.rep = clamp(st.rep + 6, 0, 100);
    },
  },
  {
    id: 'dream_villa',
    title: 'Biệt Thự Hồ Bơi',
    subtitle: 'Sở hữu biệt thự nhà vườn riêng tư đáng mơ ước',
    category: 'life',
    rewardText: '+12 Uy tín · +12 Niềm vui',
    check: (st) => st.ownedHouses.includes('own_villa'),
    grant: (st) => {
      st.rep = clamp(st.rep + 12, 0, 100);
      st.happy = clamp(st.happy + 12, 0, 100);
    },
  },
  {
    id: 'tycoon_10b',
    title: 'Đế Chế 10 Tỷ',
    subtitle: 'Khẳng định vị thế đỉnh cao với tài sản ròng vượt 10 tỷ đồng',
    category: 'wealth',
    rewardText: '+15 Uy tín',
    check: (st) => calcNetWorth(st) >= 10000,
    grant: (st) => {
      st.rep = clamp(st.rep + 15, 0, 100);
    },
  },
];

export function evaluateMilestones(draft: GameState): MilestoneDef[] {
  if (!Array.isArray(draft.unlockedMilestones)) {
    draft.unlockedMilestones = [];
  }
  const newlyUnlocked: MilestoneDef[] = [];
  for (const m of MILESTONES) {
    if (!draft.unlockedMilestones.includes(m.id) && m.check(draft)) {
      draft.unlockedMilestones.push(m.id);
      m.grant(draft);
      appendLog(draft, 'Cột mốc', `Chạm cột mốc đời người: ${m.title} (${m.rewardText})!`, 'amber');
      newlyUnlocked.push(m);
    }
  }
  return newlyUnlocked;
}
