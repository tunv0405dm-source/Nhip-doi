import { useState } from 'react';
import { BookOpen, Briefcase, Building2, Check, Coffee, GraduationCap, ShieldCheck, TrendingUp, Users, Wallet } from 'lucide-react';
import {
  ASSETS,
  COMPANY_TIERS,
  COURSES,
  JOBS,
  PROJECT_TEAMS,
  SIDE_JOBS,
  SKILL_LABELS,
} from '../data/catalogs';
import type { CompanyStrategy, GameState, SkillKey } from '../types/game';
import {
  calcMonthlySummary,
  formatMoney,
  getCompanyTier,
  meetsSkillReq,
} from '../utils/engine';
import { HERO_OUTFIT_SPRITES } from '../utils/presentation';
import { ChromaSprite } from './ChromaSprite';
import { GameModalShell } from './GameModalShell';

interface CareerDrawerProps {
  state: GameState;
  onClose: () => void;
  onOpenFinance: () => void;
  onOpenNegotiate: () => void;
  onApplyJob: (jobId: string) => void;
  onSetSideJob: (sideJobId: string) => void;
  onJoinTeam: (teamId: string) => void;
  onLeaveTeam: () => void;
  onTakeCourse: (courseId: string) => void;
  onFoundCompany: (name: string) => void;
  onSetCompanyStrategy: (strategy: CompanyStrategy) => void;
  onToggleDelegateCompany: () => void;
  onUpgradeCompany: () => void;
  onSellCompany: () => void;
}

type CareerTab = 'work' | 'study' | 'company';

export function CareerDrawer({
  state,
  onClose,
  onOpenFinance,
  onOpenNegotiate,
  onApplyJob,
  onSetSideJob,
  onJoinTeam,
  onLeaveTeam,
  onTakeCourse,
  onFoundCompany,
  onSetCompanyStrategy,
  onToggleDelegateCompany,
  onUpgradeCompany,
  onSellCompany,
}: CareerDrawerProps) {
  const [tab, setTab] = useState<CareerTab>('work');
  const [companyName, setCompanyName] = useState('Nhịp Đời Holdings');
  const [confirmSellCompany, setConfirmSellCompany] = useState(false);
  const sum = calcMonthlySummary(state);
  const currentTier = getCompanyTier(state);
  const nextTier = state.company
    ? COMPANY_TIERS.find((t) => t.level === state.company!.level + 1) || null
    : COMPANY_TIERS[0];

  const skillOrder: SkillKey[] = ['edu', 'eng', 'mkt', 'fin', 'mgmt'];

  return (
    <GameModalShell
      title="Sự nghiệp & Trưởng thành"
      subtitle="Nâng cấp bản thân, xây dựng nghề nghiệp và hướng tới doanh nghiệp 1.000 nhân sự"
      onClose={onClose}
      headerAction={
        <button
          type="button"
          onClick={onOpenFinance}
          className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tài chính</span>
        </button>
      }
    >
      {/* Live Character-in-Office Visual Showcase */}
      <div className="relative h-32 rounded-2xl overflow-hidden border border-white/12">
        <img src={ASSETS.bgOffice} alt="Không gian làm việc" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e1118]/92 via-[#0e1118]/60 to-[#0e1118]/20" />
        <div className="absolute inset-y-0 right-4 flex items-end pointer-events-none">
          <ChromaSprite
            src={HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull}
            alt={state.name}
            className="h-30 w-auto object-contain"
            style={{ filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.65))' }}
          />
        </div>
        <div className="relative z-10 h-full px-4 flex flex-col justify-center max-w-[68%] space-y-0.5">
          <div className="text-[11px] font-medium text-amber-200/90">
            {state.company ? `Chủ tịch · ${state.company.name}` : 'Hành trình sự nghiệp'}
          </div>
          <div className="font-display text-lg font-semibold text-white leading-tight truncate">
            {state.name}
          </div>
          <div className="text-xs text-stone-200 font-medium tabular-nums pt-0.5">
            {state.energy}/{state.maxEnergy} Năng lượng · {formatMoney(state.cash)}
          </div>
        </div>
      </div>

      {/* 5 Skills Strip */}
      <div className="grid grid-cols-5 gap-2">
        {skillOrder.map((k) => (
          <div key={k} className="rounded-xl bg-white/[0.04] border border-white/8 p-2.5 text-center">
            <div className="text-[10.5px] text-stone-400">{SKILL_LABELS[k]}</div>
            <div className="text-sm font-bold text-white tabular-nums mt-0.5">{state.skills[k]}</div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden mt-1.5">
              <div className="h-full bg-amber-300 rounded-full" style={{ width: `${state.skills[k]}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Sub Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/[0.05] border border-white/10">
        {(
          [
            { id: 'work', label: 'Việc & Dự án', icon: <Briefcase className="w-3.5 h-3.5" /> },
            { id: 'study', label: 'Học & Rèn', icon: <GraduationCap className="w-3.5 h-3.5" /> },
            { id: 'company', label: 'Công ty riêng', icon: <Building2 className="w-3.5 h-3.5" /> },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`game-btn py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#f5efe2] text-stone-950 shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* WORK & PROJECTS */}
      {tab === 'work' && (
        <div className="space-y-5">
          {/* Interactive 3-Round Negotiation Card */}
          {(state.jobId !== 'none' || Boolean(state.company)) && (() => {
            const monthsSince = state.totalMonths - (state.lastNegotiationMonth ?? -12);
            const cooldownLeft = Math.max(0, 6 - monthsSince);
            const canNegotiate = cooldownLeft === 0 && state.energy >= 12;
            const isBoss = Boolean(state.company);
            return (
              <div className="rounded-2xl bg-gradient-to-r from-amber-300/[0.11] via-amber-200/[0.06] to-white/[0.03] border border-amber-200/30 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white inline-flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-amber-200 shrink-0" />
                      <span>{isBoss ? 'Đàm phán Hợp đồng Chiến lược' : 'Đàm phán Tăng lương & Thưởng'}</span>
                    </span>
                    {!isBoss && (state.salaryBonusPct || 0) > 0 && (
                      <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                        (+{state.salaryBonusPct}% lương)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-300 leading-snug">
                    {cooldownLeft > 0
                      ? `Hồi chiêu sau ${cooldownLeft} tháng nữa · Dùng kỹ năng thực chiến để chốt thưởng nóng.`
                      : 'Mini-game 3 hiệp đối thoại — thắng lớn thưởng nóng & tăng lương vĩnh viễn (-12 Lực).'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canNegotiate}
                  onClick={onOpenNegotiate}
                  className="game-btn px-4 py-2 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                >
                  {cooldownLeft > 0 ? `Còn ${cooldownLeft}t` : state.energy < 12 ? 'Thiếu lực' : 'Đàm phán'}
                </button>
              </div>
            );
          })()}

          {/* Main Jobs */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Công việc chính
            </h3>
            <div className="space-y-2">
              {/* Quit Work / Early Retirement Freedom Mode Card */}
              <div
                className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                  state.jobId === 'none'
                    ? 'bg-emerald-500/12 border-emerald-400/50'
                    : 'bg-sky-400/[0.06] border-sky-300/25'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Tạm nghỉ việc chính · Chế độ Tự do</span>
                  </div>
                  <div className="text-xs text-stone-300 mt-0.5">
                    0 giờ làm việc · Không tiêu hao Lực, Sức khỏe &amp; Niềm vui — lý tưởng khi bạn
                    muốn hồi phục hoặc đã giàu có hưởng thụ.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={state.jobId === 'none'}
                  onClick={() => onApplyJob('none')}
                  className={`game-btn px-4 py-2 rounded-full text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                    state.jobId === 'none'
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                      : 'bg-[#f5efe2] hover:bg-white text-stone-950'
                  }`}
                >
                  {state.jobId === 'none' ? (
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Đang nghỉ
                    </span>
                  ) : (
                    'Nghỉ việc hồi lực'
                  )}
                </button>
              </div>

              {JOBS.filter((j) => j.id !== 'none').map((job) => {
                const isCurr = state.jobId === job.id;
                const ok = meetsSkillReq(state.skills, job.req);
                const reqSummary = (Object.entries(job.req) as [SkillKey, number][])
                  .map(([k, v]) => `${SKILL_LABELS[k]} ≥ ${v}`)
                  .join(' · ');

                return (
                  <div
                    key={job.id}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                      isCurr
                        ? 'bg-emerald-500/12 border-emerald-400/45'
                        : 'bg-white/[0.03] border-white/8'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white">{job.title}</div>
                      <div className="text-xs text-stone-300 mt-0.5 tabular-nums">
                        Thu nhập cơ bản {formatMoney(job.salary)}/th · Tiêu hao {job.energy} Lực
                        {job.rep > 0 ? ` · +${job.rep} Danh tiếng` : ''}
                      </div>
                      {reqSummary && (
                        <div className={`text-[11px] mt-1 ${ok ? 'text-stone-400' : 'text-rose-300'}`}>
                          Yêu cầu: {reqSummary}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isCurr || !ok}
                      onClick={() => onApplyJob(job.id)}
                      className={`game-btn px-4 py-2 rounded-full text-xs font-bold shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                        isCurr
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/25'
                          : ok
                            ? 'bg-[#f5efe2] hover:bg-white text-stone-950'
                            : 'bg-white/[0.06] text-stone-500'
                      }`}
                    >
                      {isCurr ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Đang làm
                        </span>
                      ) : (
                        'Ứng tuyển'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Side Jobs */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Làm thêm buổi tối (Tăng tích lũy lúc trẻ, chú ý sức khỏe)
            </h3>
            <div className="space-y-2">
              {SIDE_JOBS.map((sj) => {
                const isCurr = state.sideJobId === sj.id;
                const ok = meetsSkillReq(state.skills, sj.req);
                const reqSummary = (Object.entries(sj.req) as [SkillKey, number][])
                  .map(([k, v]) => `${SKILL_LABELS[k]} ≥ ${v}`)
                  .join(' · ');

                return (
                  <button
                    key={sj.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => onSetSideJob(sj.id)}
                    className={`w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isCurr
                        ? 'bg-sky-400/14 border-sky-400/50'
                        : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/8'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white">{sj.title}</div>
                      <div className="text-xs text-stone-400 mt-0.5">
                        {sj.income > 0
                          ? `+${formatMoney(sj.income)}/th · -${sj.energy} Lực`
                          : 'Dành trọn buổi tối cho gia đình và hồi phục sức khỏe'}
                        {reqSummary ? ` · Cần ${reqSummary}` : ''}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-sky-300 shrink-0">
                      {isCurr ? 'Đang chọn' : 'Chọn'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Project Teams */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-violet-300" />
              <span>Nhóm dự án riêng (Bước đệm trước khi mở công ty)</span>
            </h3>
            <div className="space-y-2">
              {PROJECT_TEAMS.map((team) => {
                const isCurr = state.projectTeamId === team.id;
                const ok = meetsSkillReq(state.skills, team.req);
                const reqSummary = (Object.entries(team.req) as [SkillKey, number][])
                  .map(([k, v]) => `${SKILL_LABELS[k]} ≥ ${v}`)
                  .join(' · ');
                return (
                  <div
                    key={team.id}
                    className={`rounded-2xl border p-4 space-y-2.5 ${
                      isCurr
                        ? 'bg-violet-500/12 border-violet-400/50'
                        : 'bg-white/[0.03] border-white/8'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{team.name}</div>
                        <div className="text-xs text-stone-300 mt-0.5">{team.desc}</div>
                      </div>
                      <span className="text-xs font-bold text-emerald-300 shrink-0 tabular-nums">
                        +{formatMoney(team.monthlyNet)}/th
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/6">
                      <span className={`text-[11px] ${ok ? 'text-stone-400' : 'text-rose-300'}`}>
                        {reqSummary} · Tốn {team.energy} Lực · +Quản trị định kỳ
                      </span>
                      {isCurr ? (
                        <button
                          type="button"
                          onClick={onLeaveTeam}
                          className="game-btn px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/16 text-stone-200 text-xs font-semibold cursor-pointer"
                        >
                          Giải tán nhóm
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!ok || state.cash < team.setupCost}
                          onClick={() => onJoinTeam(team.id)}
                          className="game-btn px-4 py-1.5 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                        >
                          Lập nhóm ({formatMoney(team.setupCost)})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* STUDY & TRAINING */}
      {tab === 'study' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 px-3.5 py-2.5 text-xs text-stone-300 leading-relaxed flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="truncate">
                {state.routine.studyHours > 0
                  ? `Đang tự học ${state.routine.studyHours}g/ngày (${SKILL_LABELS[state.routine.studyFocus]}) miễn phí mỗi tháng.`
                  : 'Học khóa ngắn hạn để bứt tốc kỹ năng mở khóa việc lương cao.'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-amber-200 shrink-0 tabular-nums">
              {formatMoney(state.cash)}
            </span>
          </div>

          {COURSES.map((course) => {
            const currentVal =
              course.skill === 'health' ? state.health : state.skills[course.skill];
            const isMaxed = currentVal >= 100;
            const lackCash = state.cash < course.cost;
            const lackEnergy = state.energy < course.energy;
            const canTake = !isMaxed && !lackCash && !lackEnergy;
            const targetLabel =
              course.skill === 'health'
                ? `+${course.gain} Sức khỏe · +5 Niềm vui`
                : `+${course.gain} ${SKILL_LABELS[course.skill]}`;
            const buttonLabel = isMaxed
              ? 'Đã tối đa'
              : lackCash
                ? 'Thiếu tiền'
                : lackEnergy
                  ? 'Thiếu lực'
                  : 'Học ngay';

            return (
              <div
                key={course.id}
                className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">{course.name}</span>
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isMaxed ? 'text-emerald-300' : 'text-stone-400'
                      }`}
                    >
                      ({currentVal}/100)
                    </span>
                  </div>
                  <div className="text-xs text-stone-300 mt-0.5">{course.desc}</div>
                  <div className="text-[11.5px] text-amber-200/90 mt-1.5 tabular-nums">
                    {targetLabel} · Chi phí {formatMoney(course.cost)} · -{course.energy} Lực
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canTake}
                  onClick={() => onTakeCourse(course.id)}
                  className={`game-btn px-4 py-2 rounded-full text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                    isMaxed
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                      : 'bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950'
                  }`}
                >
                  {buttonLabel}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* COMPANY */}
      {tab === 'company' && (
        <div className="space-y-4">
          {!state.company ? (
            <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-5 space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Khởi nghiệp doanh nghiệp
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                  Thành lập công ty của riêng bạn
                </h3>
                <p className="text-xs text-stone-300 mt-1.5 leading-relaxed">
                  Bắt đầu từ đội ngũ 5 nhân sự và mở rộng dần tới Tập đoàn 1.000 nhân sự. Đòi hỏi nền
                  tảng Quản trị vững và dòng vốn sẵn sàng cho giai đoạn đầu.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-400" htmlFor="company-name">
                  Tên công ty
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={companyName}
                  maxLength={28}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/12 text-sm font-semibold text-white focus:outline-none focus:border-amber-400/70"
                />
              </div>

              <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5 text-xs space-y-1 text-stone-300">
                <div>Vốn thành lập: {formatMoney(COMPANY_TIERS[0].upgradeCost)}</div>
                <div className={state.skills.mgmt >= COMPANY_TIERS[0].reqMgmt ? 'text-emerald-300' : 'text-rose-300'}>
                  Yêu cầu kỹ năng Quản trị ≥ {COMPANY_TIERS[0].reqMgmt} (hiện có {state.skills.mgmt})
                </div>
                <div>Quy mô khởi điểm: {COMPANY_TIERS[0].staff} nhân sự</div>
              </div>

              <button
                type="button"
                disabled={
                  state.cash < COMPANY_TIERS[0].upgradeCost ||
                  state.skills.mgmt < COMPANY_TIERS[0].reqMgmt
                }
                onClick={() => onFoundCompany(companyName)}
                className="game-btn w-full py-3 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 font-bold text-sm cursor-pointer disabled:cursor-not-allowed"
              >
                Chính thức khởi nghiệp ({formatMoney(COMPANY_TIERS[0].upgradeCost)})
              </button>
            </div>
          ) : currentTier ? (
            <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Doanh nghiệp của bạn
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                    {state.company.name}
                  </h3>
                  <div className="text-xs text-stone-300 mt-0.5">{currentTier.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-stone-400">Định giá doanh nghiệp</div>
                  <div className="text-lg font-extrabold text-sky-300 font-mono-num">
                    {formatMoney(currentTier.valuation)}
                  </div>
                </div>
              </div>

              {/* Staff Progress to 1,000 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-400">Quy mô đội ngũ</span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    {currentTier.staff.toLocaleString('vi-VN')} / 1.000 nhân sự
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, (currentTier.staff / 1000) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5 flex items-center justify-between text-xs">
                <span className="text-stone-400">
                  Lợi nhuận ròng ước tính/tháng
                  {state.company.delegated ? ' (đã trừ 22% thưởng CEO)' : ''}
                </span>
                <span
                  className={`font-bold font-mono-num ${
                    sum.companyProfit >= 0 ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {sum.companyProfit >= 0 ? '+' : ''}
                  {formatMoney(sum.companyProfit)}
                </span>
              </div>

              {/* Delegate to Hired CEO Toggle so rich owners can retire & recover energy */}
              <div
                className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                  state.company.delegated
                    ? 'bg-emerald-500/12 border-emerald-400/45'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>
                      {state.company.delegated
                        ? 'Đang thuê CEO điều hành (Hưởng cổ tức)'
                        : 'Thuê CEO điều hành thay bạn'}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300 mt-0.5 leading-snug">
                    {state.company.delegated
                      ? '0 giờ làm việc · 0 tốn năng lượng · Hưởng 78% lợi nhuận thụ động mỗi tháng.'
                      : 'Chuyển sang 0 giờ làm việc & hồi đầy năng lượng mỗi tháng (chia 22% lãi cho CEO).'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleDelegateCompany}
                  className={`game-btn px-3.5 py-2 rounded-full text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                    state.company.delegated
                      ? 'bg-white/12 hover:bg-white/20 text-white border border-white/15'
                      : 'bg-[#f5efe2] hover:bg-white text-stone-950'
                  }`}
                >
                  {state.company.delegated ? 'Tự điều hành lại' : 'Thuê CEO'}
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-300">Chiến lược điều hành</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'safe', label: 'An toàn', hint: 'Ít rủi ro suy thoái' },
                      { id: 'balanced', label: 'Cân bằng', hint: 'Ổn định bền bỉ' },
                      { id: 'growth', label: 'Tăng tốc', hint: 'Lãi cao khi bùng nổ' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSetCompanyStrategy(st.id)}
                      className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        state.company!.strategy === st.id
                          ? 'bg-emerald-400 text-stone-950 border-emerald-300'
                          : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-stone-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{st.label}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{st.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              {nextTier ? (
                <button
                  type="button"
                  disabled={state.cash < nextTier.upgradeCost || state.skills.mgmt < nextTier.reqMgmt}
                  onClick={onUpgradeCompany}
                  className="game-btn w-full py-3 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 font-bold text-xs md:text-sm cursor-pointer disabled:cursor-not-allowed"
                >
                  Mở rộng lên {nextTier.name} ({formatMoney(nextTier.upgradeCost)} · Quản trị ≥{' '}
                  {nextTier.reqMgmt})
                </button>
              ) : (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-3.5 text-center text-xs font-bold text-emerald-200">
                  Đã chạm đỉnh Tập đoàn 1.000 nhân sự — biểu tượng doanh nhân thành đạt!
                </div>
              )}

              {/* Sell / M&A Exit Company — founders are never locked in */}
              {(() => {
                const exitProceedsMap: Record<number, number> = {
                  1: 145,
                  2: 730,
                  3: 3100,
                  4: 14000,
                };
                const exitVal = exitProceedsMap[state.company!.level] || 145;
                return !confirmSellCompany ? (
                  <div className="flex justify-end pt-1 border-t border-white/8">
                    <button
                      type="button"
                      onClick={() => setConfirmSellCompany(true)}
                      className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer tabular-nums"
                    >
                      Bán / Thoái vốn công ty (+{formatMoney(exitVal)})
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-rose-950/38 border border-rose-400/40 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-rose-200">
                      Xác nhận thoái vốn bán {state.company!.name}?
                    </div>
                    <p className="text-[11px] text-stone-300 leading-relaxed">
                      Chốt thương vụ M&amp;A thu ngay{' '}
                      <strong className="text-emerald-300 tabular-nums">
                        {formatMoney(exitVal)}
                      </strong>{' '}
                      tiền mặt, dừng điều hành và giải phóng toàn bộ giờ làm việc. Bạn có thể khởi
                      nghiệp lại bất cứ lúc nào.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmSellCompany(false)}
                        className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-stone-200 text-xs font-semibold cursor-pointer"
                      >
                        Giữ công ty
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmSellCompany(false);
                          onSellCompany();
                        }}
                        className="game-btn py-2 rounded-full bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Xác nhận bán
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : null}
        </div>
      )}
    </GameModalShell>
  );
}
