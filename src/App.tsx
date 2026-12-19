import { useCallback, useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import {
  BIZ_INVESTMENTS,
  CARS,
  COMPANY_TIERS,
  COURSES,
  FOOD_TIERS,
  HOUSES,
  JOBS,
  LEISURE_TIERS,
  OUTFITS,
  PARTNER_CANDIDATES,
  PARTNER_OUTFITS,
  PETS,
  PROJECT_TEAMS,
  SIDE_JOBS,
  SKILL_LABELS,
} from './data/catalogs';
import { evaluateMilestones } from './data/milestones';
import { ActivitySceneModal, type VisualActivityId } from './components/ActivitySceneModal';
import { CareerDrawer } from './components/CareerDrawer';
import { DailyRoutineModal } from './components/DailyRoutineModal';
import { FinanceDrawer } from './components/FinanceDrawer';
import { JournalDrawer, SettingsDrawer } from './components/JournalAndSettings';
import { EndGameModal } from './components/LifeEventAndEndModals';
import { LifeStage } from './components/LifeStage';
import { LifestyleDrawer } from './components/LifestyleDrawer';
import { MessagesDrawer } from './components/MessagesDrawer';
import { MilestonesModal } from './components/MilestonesModal';
import { NegotiationModal } from './components/NegotiationModal';
import { PhoneOverlay } from './components/PhoneOverlay';
import { RelationshipDrawer } from './components/RelationshipDrawer';
import { StageAmbientCanvas } from './components/StageAmbientCanvas';
import { StartScreen } from './components/StartScreen';
import {
  MONTHLY_PLAY_LIMIT,
  WeekendModal,
  type LeisureOutcomePayload,
} from './components/WeekendModal';
import type {
  ActiveDrawer,
  BizId,
  CompanyStrategy,
  DailyRoutine,
  FloatingFx,
  GameState,
  IncomingMessageChoice,
  LifeEventChoice,
  LifestyleFocus,
  MarketAssetKey,
  MilestoneDef,
  OriginId,
  PhoneInboxItem,
  RelationshipFocus,
  SceneMode,
  StageInteraction,
  WeekendOption,
} from './types/game';
import {
  generateIncomingMessage,
  incomingMessageToInboxItem,
  lifeEventToInboxItem,
} from './utils/activities';
import {
  isMusicEnabled,
  isSoundEnabled,
  playSound,
  setMusicDucked,
  setMusicEnabled,
  setSoundEnabled,
  startBackgroundMusic,
  stopBackgroundMusic,
} from './utils/audio';
import {
  advanceMonthState,
  appendLog,
  clamp,
  clearSave,
  createInitialState,
  formatMoney,
  getPartnerProfile,
  loadSavedGame,
  normalizeRoutine,
  saveGame,
} from './utils/engine';
import { pickPartnerInteraction, pickPetInteraction } from './utils/presentation';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
}

const AUTO_INTERVAL_MS = 4800;

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<GameState | null>(() => loadSavedGame());
  const [state, setState] = useState<GameState | null>(null);
  const [speech, setSpeech] = useState('Một ngày mới bình yên — sống trọn vẹn từng khoảnh khắc.');
  const [speechNonce, setSpeechNonce] = useState(0);
  const [sceneMode, setSceneMode] = useState<SceneMode>('auto');
  const [drawer, setDrawer] = useState<ActiveDrawer>(null);
  const [openedFromPhone, setOpenedFromPhone] = useState(false);
  const [relFocus, setRelFocus] = useState<RelationshipFocus>('partner');
  const [lifestyleFocus, setLifestyleFocus] = useState<LifestyleFocus>('outfit');
  const [interaction, setInteraction] = useState<StageInteraction | null>(null);
  const [activeActivity, setActiveActivity] = useState<VisualActivityId | null>(null);
  const [inbox, setInbox] = useState<PhoneInboxItem[]>([]);
  const [selectedInboxId, setSelectedInboxId] = useState<string | null>(null);
  const [milestoneBanner, setMilestoneBanner] = useState<MilestoneDef | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [monthTickKey, setMonthTickKey] = useState(1);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [musicOn, setMusicOn] = useState(() => isMusicEnabled());
  const [fxQueue, setFxQueue] = useState<FloatingFx[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const stateRef = useRef<GameState | null>(state);
  stateRef.current = state;

  const fxIdRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);
  const interactionTimerRef = useRef<number | null>(null);
  const milestoneTimerRef = useRef<number | null>(null);

  // Clean up timers & ambient music cleanly on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (interactionTimerRef.current) window.clearTimeout(interactionTimerRef.current);
      if (milestoneTimerRef.current) window.clearTimeout(milestoneTimerRef.current);
      stopBackgroundMusic();
    };
  }, []);

  const triggerInteraction = useCallback(
    (kind: StageInteraction['kind'], heroLine: string, otherLine: string) => {
      setInteraction({ id: Date.now() + Math.random(), kind, heroLine, otherLine });
      if (interactionTimerRef.current) window.clearTimeout(interactionTimerRef.current);
      interactionTimerRef.current = window.setTimeout(() => setInteraction(null), 3600);
    },
    [],
  );

  const pushFx = useCallback((text: string, color = '#e5c07b') => {
    const id = fxIdRef.current++;
    setFxQueue((prev) => [...prev.slice(-10), { id, text, color }]);
  }, []);

  const announceMilestones = useCallback(
    (unlocked: MilestoneDef[]) => {
      if (unlocked.length === 0) return;
      const latest = unlocked[unlocked.length - 1];
      setMilestoneBanner(latest);
      if (milestoneTimerRef.current) window.clearTimeout(milestoneTimerRef.current);
      milestoneTimerRef.current = window.setTimeout(() => setMilestoneBanner(null), 4800);
      pushFx(`Cột mốc: ${latest.title}`, '#fbbf24');
      playSound('levelup');
    },
    [pushFx],
  );

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'emerald') => {
    setToast({ id: Date.now(), text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2300);
  }, []);

  const say = useCallback((text: string) => {
    setSpeech(text);
    setSpeechNonce((n) => n + 1);
  }, []);

  const commitState = useCallback(
    (updater: (draft: GameState) => void) => {
      const current = stateRef.current;
      if (!current) return;
      const next: GameState = structuredClone(current);
      updater(next);
      const newlyUnlocked = evaluateMilestones(next);
      stateRef.current = next;
      saveGame(next);
      setState(next);
      if (newlyUnlocked.length > 0) {
        announceMilestones(newlyUnlocked);
      }
    },
    [announceMilestones],
  );

  // Keyboard shortcut: press F to pull out the Smartphone
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!state || activeActivity || state.gameOver) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        playSound('tap');
        setOpenedFromPhone(false);
        setDrawer((curr) => (curr === 'phone' ? null : 'phone'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state, activeActivity]);

  // Track whether the user is actively in the game window (pauses immediately on tab switch, minimize, or clicking outside)
  const [isWindowActive, setIsWindowActive] = useState<boolean>(
    () => typeof document !== 'undefined' && !document.hidden && document.hasFocus(),
  );
  const lastActivityRef = useRef<number>(Date.now());

  useEffect(() => {
    const syncActive = () => {
      const active = !document.hidden && document.hasFocus();
      setIsWindowActive(active);
      if (active) lastActivityRef.current = Date.now();
    };
    const onBlur = () => setIsWindowActive(false);
    const onFocus = () => {
      setIsWindowActive(!document.hidden);
      lastActivityRef.current = Date.now();
    };
    const onUserInput = () => {
      lastActivityRef.current = Date.now();
      if (!document.hidden) setIsWindowActive(true);
    };

    document.addEventListener('visibilitychange', syncActive);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pointerdown', onUserInput, { passive: true });
    window.addEventListener('keydown', onUserInput, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', syncActive);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pointerdown', onUserInput);
      window.removeEventListener('keydown', onUserInput);
    };
  }, []);

  // Keep time flowing continuously while actively browsing/adjusting on the Phone & its apps;
  // pause automatically for blocking interactive scenes, negotiations, game over, or whenever away from game.
  const autoPausedByModal = Boolean(
    drawer === 'negotiate' || activeActivity || state?.gameOver,
  );
  const autoPaused = autoPausedByModal || !isWindowActive;

  // Softly duck Lo-Fi music volume while reading modals for a refined Apple feel
  const hasOverlayOpen = Boolean(drawer || activeActivity || state?.gameOver);
  useEffect(() => {
    setMusicDucked(hasOverlayOpen);
  }, [hasOverlayOpen]);

  const handleAdvanceMonth = useCallback(() => {
    const current = stateRef.current;
    if (!current || current.gameOver) return;
    setMonthTickKey((k) => k + 1);
    const result = advanceMonthState(current);
    const newlyUnlocked = evaluateMilestones(result.nextState);
    stateRef.current = result.nextState;
    saveGame(result.nextState);
    setState(result.nextState);
    say(result.speech);
    pushFx(result.fxText, result.fxColor);
    playSound(result.sound);

    if (newlyUnlocked.length > 0) {
      announceMilestones(newlyUnlocked);
    }

    if (result.nextState.gameOver) {
      setAutoPlay(false);
      setDrawer(null);
      setActiveActivity(null);
      setInbox([]);
      setSelectedInboxId(null);
    } else {
      const nextSt = result.nextState;
      if (result.event) {
        const item = lifeEventToInboxItem(result.event, nextSt);
        setInbox((prev) => {
          const filtered = prev.filter((x) => x.event?.id !== result.event?.id);
          return [item, ...filtered].slice(0, 6);
        });
      } else {
        const msg = generateIncomingMessage(nextSt);
        if (msg) {
          const item = incomingMessageToInboxItem(msg, nextSt);
          setInbox((prev) => {
            const filtered = prev.filter((x) => x.sender !== item.sender);
            return [item, ...filtered].slice(0, 6);
          });
        }
      }
      // Autonomous living banter on main stage so characters interact naturally over time
      if (nextSt.partner.status !== 'single' && nextSt.totalMonths % 2 === 0) {
        const line = pickPartnerInteraction(nextSt.partner.id);
        triggerInteraction('partner', line.hero, line.other);
      } else if (nextSt.pet && nextSt.totalMonths % 2 === 1) {
        const line = pickPetInteraction(nextSt.pet.id);
        triggerInteraction('pet', line.hero, line.other);
      }
    }
  }, [announceMilestones, pushFx, say, triggerInteraction]);

  const hasGame = Boolean(state);
  useEffect(() => {
    if (!autoPlay || !hasGame || autoPaused) return;
    setMonthTickKey((k) => k + 1);
    const IDLE_PAUSE_MS = 90_000;
    const id = window.setInterval(() => {
      if (document.hidden || !document.hasFocus()) {
        setIsWindowActive(false);
        return;
      }
      if (Date.now() - lastActivityRef.current >= IDLE_PAUSE_MS) {
        setAutoPlay(false);
        showToast('Đã tự tạm dừng thời gian khi bạn rời máy', 'sky');
        return;
      }
      handleAdvanceMonth();
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, hasGame, autoPaused, handleAdvanceMonth, showToast]);

  const handleStartNew = (name: string, origin: OriginId) => {
    const initial = createInitialState(name, origin);
    stateRef.current = initial;
    saveGame(initial);
    setSavedSnapshot(initial);
    setState(initial);
    setDrawer(null);
    setActiveActivity(null);
    setOpenedFromPhone(false);
    setInbox([]);
    setSelectedInboxId(null);
    setMilestoneBanner(null);
    setAutoPlay(true);
    setMonthTickKey((k) => k + 1);
    setSceneMode('auto');
    say(`Tuổi ${initial.age} — nhịp thời gian bắt đầu trôi êm đềm.`);
    startBackgroundMusic();
    playSound('levelup');
  };

  const handleContinue = () => {
    const loaded = loadSavedGame();
    if (!loaded) return;
    stateRef.current = loaded;
    setState(loaded);
    setDrawer(null);
    setActiveActivity(null);
    setOpenedFromPhone(false);
    setInbox([]);
    setSelectedInboxId(null);
    setMilestoneBanner(null);
    setAutoPlay(true);
    setMonthTickKey((k) => k + 1);
    say(`Mừng trở lại, ${loaded.name}. Mọi người vẫn đang ở bên bạn.`);
    startBackgroundMusic();
    playSound('tap');
  };

  const handleResetLife = () => {
    stateRef.current = null;
    setAutoPlay(false);
    setDrawer(null);
    setActiveActivity(null);
    setOpenedFromPhone(false);
    setInbox([]);
    setSelectedInboxId(null);
    setMilestoneBanner(null);
    clearSave();
    setSavedSnapshot(null);
    setState(null);
    playSound('tap');
  };

  const handleOpenDrawer = (
    nextDrawer: ActiveDrawer,
    focus?: RelationshipFocus,
    nextLifestyleFocus?: LifestyleFocus,
  ) => {
    playSound('tap');
    if (focus) setRelFocus(focus);
    if (nextLifestyleFocus) setLifestyleFocus(nextLifestyleFocus);
    setOpenedFromPhone(false);
    setDrawer(nextDrawer);
  };

  const handleLaunchPhoneApp = (app: ActiveDrawer) => {
    playSound('tap');
    setOpenedFromPhone(true);
    if (app === 'relationships') setRelFocus('partner');
    if (app === 'lifestyle') setLifestyleFocus('outfit');
    if (app === 'messages') setSelectedInboxId(null);
    setDrawer(app);
  };

  const handleOpenPhoneMessage = (itemId: string) => {
    playSound('tap');
    setOpenedFromPhone(true);
    setSelectedInboxId(itemId);
    setDrawer('messages');
  };

  const handleCloseModal = () => {
    playSound('tap');
    if (openedFromPhone) {
      setOpenedFromPhone(false);
      setDrawer('phone');
    } else {
      setDrawer(null);
    }
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSound('tap');
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicEnabled(next);
    setMusicOn(next);
    showToast(next ? 'Đã bật nhạc nền Lo-Fi thư giãn' : 'Đã tắt nhạc nền', 'sky');
    playSound('tap');
  };

  const handleTapHero = () => {
    if (!state) return;
    if (state.partner.status !== 'single' && Math.random() < 0.55) {
      handleInteractPartnerStage();
      return;
    }
    if (state.pet && Math.random() < 0.5) {
      handleInteractPetStage();
      return;
    }
    playSound('tap');
    const lines = [
      'Một cuộc đời đáng sống là biết cân bằng giữa gia đình, sức khỏe và tự do tài chính.',
      `Tuổi ${state.age} — giữ nhịp ngày thật đều, mọi điều tốt đẹp sẽ tự nảy nở.`,
      'Mọi con số thu chi cứ để gọn trong điện thoại, ngoài đời mình cứ sống thật trọn vẹn.',
      'Tối nay về sớm hơn chút, ăn bữa cơm ấm cùng những người mình thương.',
    ];
    say(lines[Math.floor(Math.random() * lines.length)]);
    pushFx('Sống trọn từng ngày', '#f3d48c');
  };

  const handleInteractPartnerStage = () => {
    if (!state || state.partner.status === 'single') return;
    const pProf = getPartnerProfile(state);
    if (!pProf) return;
    const line = pickPartnerInteraction(pProf.id);
    commitState((draft) => {
      draft.partner.bond = clamp(draft.partner.bond + 2, 0, 100);
      draft.happy = clamp(draft.happy + 2, 0, 100);
    });
    triggerInteraction('partner', line.hero, line.other);
    say(`${pProf.name}: “${line.other}”`);
    pushFx(`Ngọt ngào · ${pProf.name}`, '#fb7185');
    playSound('tap');
  };

  const handleInteractPetStage = () => {
    if (!state || !state.pet) return;
    const pet = state.pet;
    const line = pickPetInteraction(pet.id);
    commitState((draft) => {
      if (!draft.pet) return;
      draft.pet.bond = clamp(draft.pet.bond + 3, 0, 100);
      draft.happy = clamp(draft.happy + 2, 0, 100);
      draft.health = clamp(draft.health + 1, 0, 100);
    });
    triggerInteraction('pet', line.hero, line.other);
    say(`${pet.name} dụi vào tay bạn cực kỳ quấn quýt!`);
    pushFx(`Vuốt ve ${pet.name.split(' ')[0]}`, '#34d399');
    playSound('tap');
  };

  const handleUpdateRoutine = (nextRoutine: DailyRoutine) => {
    commitState((draft) => {
      draft.routine = nextRoutine;
    });
    playSound('tap');
  };

  // Relationship structural actions (interactive activities launch ActivitySceneModal)
  const handleSetParentSupport = (amount: number) => {
    commitState((draft) => {
      draft.parents.support = amount;
    });
    showToast(
      amount === 0
        ? 'Tạm dừng khoản gửi biếu bố mẹ hàng tháng'
        : `Đã đặt mức phụng dưỡng bố mẹ ${formatMoney(amount)}/tháng`,
      'amber',
    );
    playSound('tap');
  };

  const handleCourtPartner = (candidateId: string) => {
    if (!state) return;
    const cand = PARTNER_CANDIDATES.find((c) => c.id === candidateId);
    if (!cand || !cand.checkReq(state) || state.energy < 12) return;
    const repGainMap: Record<string, number> = {
      baongoc: 15,
      hotgirl: 12,
      ngochan: 10,
      khanhvy: 9,
      career: 8,
      emy: 7,
      gentle: 3,
    };
    const repGain = repGainMap[cand.id] ?? 5;
    commitState((draft) => {
      draft.energy -= 12;
      draft.partner = { status: 'dating', id: cand.id, name: cand.name, bond: 60 };
      if (cand.defaultOutfitId) {
        if (!Array.isArray(draft.ownedPartnerOutfits)) {
          draft.ownedPartnerOutfits = ['red_silk'];
        }
        if (!draft.ownedPartnerOutfits.includes(cand.defaultOutfitId)) {
          draft.ownedPartnerOutfits.push(cand.defaultOutfitId);
        }
        draft.partnerOutfitId = cand.defaultOutfitId;
      }
      draft.rep = clamp(draft.rep + repGain, 0, 100);
      draft.happy = clamp(draft.happy + 8, 0, 100);
      appendLog(
        draft,
        'Tình cảm',
        `Bắt đầu hẹn hò cùng ${cand.name} (${cand.archetype}) — khí chất & uy tín tăng rõ (+${repGain} Uy tín).`,
        'emerald',
      );
    });
    say(
      cand.id === 'emy'
        ? 'Thật may mắn khi gặp được Emy — đồng điệu cả tâm hồn lẫn tầm nhìn.'
        : cand.id === 'baongoc'
          ? `Sánh bước bên tiểu thư ${cand.name} — cả ánh nhìn lẫn uy tín đều thăng hoa tột đỉnh!`
          : cand.id === 'hotgirl' || cand.id === 'ngochan' || cand.id === 'khanhvy'
            ? `Đi cạnh ${cand.name}, ai cũng phải ngoái nhìn — cảm xúc lẫn uy tín đều thăng hoa.`
            : `Bắt đầu những buổi hẹn đầu tiên thật đẹp cùng ${cand.name}.`,
    );
    pushFx(`Hẹn hò ${cand.name} · +${repGain} Uy tín`, '#f472b6');
    playSound('levelup');
  };

  const handleMarryPartner = () => {
    if (!state) return;
    const pProf = getPartnerProfile(state);
    if (!pProf || state.partner.bond < 80 || state.cash < 80) return;
    const repGain = pProf.id === 'gentle' ? 6 : 10;
    commitState((draft) => {
      draft.cash -= 80;
      draft.partner.status = 'married';
      draft.partner.bond = 100;
      draft.happy = clamp(draft.happy + 18, 0, 100);
      draft.rep = clamp(draft.rep + repGain, 0, 100);
      appendLog(draft, 'Hôn nhân', `Chính thức về chung một nhà với ${pProf.name}!`, 'emerald');
    });
    say(`Từ hôm nay về chung một mái nhà cùng ${pProf.name}.`);
    pushFx(`Về chung một nhà · +${repGain} Uy tín`, '#f3d48c');
    playSound('levelup');
  };

  const handleBreakupPartner = () => {
    if (!state) return;
    const pProf = getPartnerProfile(state);
    if (!pProf) return;
    commitState((draft) => {
      appendLog(draft, 'Tình cảm', `Chủ động dừng lại văn minh với ${pProf.name}.`, 'amber');
      draft.partner = { status: 'single', id: '', name: '', bond: 0 };
      draft.happy = clamp(draft.happy - 8, 0, 100);
    });
    say('Không hợp đường dài thì dừng lại văn minh để cả hai đều nhẹ lòng.');
    playSound('tap');
  };

  const handleDivorcePartner = () => {
    if (!state || state.partner.status !== 'married') return;
    const pProf = getPartnerProfile(state);
    const partnerName = pProf?.name || state.partner.name || 'người cũ';
    const settlement = state.cash > 0 ? Math.round(state.cash * 0.25) : 0;
    commitState((draft) => {
      if (settlement > 0) draft.cash -= settlement;
      draft.partner = { status: 'single', id: '', name: '', bond: 0 };
      draft.happy = clamp(draft.happy - 12, 0, 100);
      appendLog(
        draft,
        'Hôn nhân',
        `Hoàn tất thủ tục ly hôn văn minh với ${partnerName}${settlement > 0 ? ` (chia sẻ ${formatMoney(settlement)})` : ''}.`,
        'rose',
      );
    });
    say(`Khép lại cuộc hôn nhân với ${partnerName} trong êm đẹp — bắt đầu chặng đường độc thân mới.`);
    showToast(`Đã hoàn tất thủ tục ly hôn với ${partnerName}`, 'amber');
    pushFx('Trở về độc thân', '#fb7185');
    playSound('tap');
  };

  const handleAdoptPet = (petId: string) => {
    if (!state) return;
    const pet = PETS.find((p) => p.id === petId);
    if (!pet || state.cash < pet.buyPrice) return;
    commitState((draft) => {
      draft.cash -= pet.buyPrice;
      draft.pet = { ...pet, bond: 78 };
      appendLog(draft, 'Thú cưng', `Đón ${pet.name} về làm thành viên mới trong nhà.`, 'emerald');
    });
    say(`Có ${pet.name} chạy quanh nhà, mỗi tối về thấy ấm lòng hẳn.`);
    pushFx(`Đón ${pet.name}`, '#34d399');
    playSound('levelup');
  };

  const handleReleasePet = () => {
    if (!state?.pet) return;
    const petName = state.pet.name;
    commitState((draft) => {
      draft.pet = null;
      draft.happy = clamp(draft.happy - 4, 0, 100);
      appendLog(
        draft,
        'Thú cưng',
        `Gửi ${petName} cho người quen yêu thương chăm sóc hộ để cân đối cuộc sống.`,
        'amber',
      );
    });
    say(`Đã gửi ${petName} cho người quen chăm sóc chu đáo — khi nào rảnh có thể đón bé mới.`);
    showToast(`Đã ngưng nuôi ${petName}`, 'amber');
    pushFx(`Tạm biệt ${petName.split(' ')[0]}`, '#fbbf24');
    playSound('tap');
  };

  // Career actions
  const handleApplyJob = (jobId: string) => {
    if (!state) return;
    const job = JOBS.find((j) => j.id === jobId);
    if (!job) return;
    const currIdx = JOBS.findIndex((j) => j.id === state.jobId);
    const nextIdx = JOBS.findIndex((j) => j.id === job.id);
    const promoRep =
      nextIdx > currIdx
        ? job.id === 'coo'
          ? 16
          : job.id === 'pm'
            ? 10
            : job.id === 'lead'
              ? 6
              : job.id === 'ops'
                ? 3
                : job.id === 'intern'
                  ? 1
                  : 0
        : 0;
    commitState((draft) => {
      draft.jobId = job.id;
      normalizeRoutine(draft);
      if (promoRep > 0) draft.rep = clamp(draft.rep + promoRep, 0, 100);
      appendLog(
        draft,
        'Sự nghiệp',
        job.id === 'none'
          ? 'Tạm nghỉ việc chính để nghỉ ngơi, hồi phục năng lượng và tận hưởng tự do.'
          : `Chính thức đảm nhận vị trí ${job.title}${promoRep > 0 ? ` (+${promoRep} Uy tín)` : ''}.`,
        job.id === 'none' ? 'sky' : 'emerald',
      );
    });
    if (job.id === 'none') {
      say('Tạm gác công việc chính sang một bên — tận hưởng tự do và hồi đầy năng lượng!');
      showToast('Đã chuyển sang chế độ Tự do · 0g làm việc', 'sky');
      pushFx('Nghỉ việc · Hồi năng lượng', '#38bdf8');
      playSound('tap');
    } else {
      say(`Một bước tiến mới trong công việc: ${job.title}.`);
      pushFx(promoRep > 0 ? `${job.title} · +${promoRep} Uy tín` : job.title, '#34d399');
      playSound('levelup');
    }
  };

  const handleSetSideJob = (sideJobId: string) => {
    const sj = SIDE_JOBS.find((s) => s.id === sideJobId);
    if (!sj) return;
    commitState((draft) => {
      draft.sideJobId = sj.id;
    });
    say(
      sj.id === 'none'
        ? 'Tạm gác việc làm thêm để dành buổi tối cho gia đình.'
        : `Nhận thêm ${sj.title} để tăng tốc tích lũy.`,
    );
    playSound('tap');
  };

  const handleJoinTeam = (teamId: string) => {
    if (!state) return;
    const team = PROJECT_TEAMS.find((t) => t.id === teamId);
    if (!team || state.cash < team.setupCost) return;
    commitState((draft) => {
      draft.cash -= team.setupCost;
      draft.projectTeamId = team.id;
      appendLog(draft, 'Nhóm dự án', `Thành lập ${team.name}, bước đầu dẫn dắt đội ngũ.`, 'emerald');
    });
    say(`Bắt đầu dẫn dắt ${team.name} — nền móng cho hành trình doanh nghiệp.`);
    pushFx('Lập nhóm dự án!', '#a78bfa');
    playSound('levelup');
  };

  const handleLeaveTeam = () => {
    commitState((draft) => {
      draft.projectTeamId = null;
    });
    say('Giải tán nhóm dự án để dồn toàn lực cho mục tiêu mới.');
    playSound('tap');
  };

  const handleTakeCourse = (courseId: string) => {
    if (!state) return;
    const course = COURSES.find((c) => c.id === courseId);
    if (!course) return;
    const beforeVal = course.skill === 'health' ? state.health : state.skills[course.skill];
    if (beforeVal >= 100 || state.cash < course.cost || state.energy < course.energy) return;
    const afterVal = clamp(beforeVal + course.gain, 0, 100);
    const actualGain = afterVal - beforeVal;
    const label = course.skill === 'health' ? 'Sức khỏe' : SKILL_LABELS[course.skill];

    commitState((draft) => {
      draft.cash -= course.cost;
      draft.energy -= course.energy;
      if (course.skill === 'health') {
        draft.health = clamp(draft.health + course.gain, 0, 100);
        draft.happy = clamp(draft.happy + 5, 0, 100);
      } else {
        draft.skills[course.skill] = clamp(draft.skills[course.skill] + course.gain, 0, 100);
      }
      appendLog(
        draft,
        'Học tập',
        `Hoàn thành ${course.name}: +${actualGain} ${label} (${afterVal}/100).`,
        'sky',
      );
    });
    say(
      course.skill === 'health'
        ? 'Tập luyện đều đặn giúp thân khỏe tâm an.'
        : `Nâng ${label} lên ${afterVal}/100 — đầu tư cho tri thức luôn sinh lời bền vững.`,
    );
    showToast(`+${actualGain} ${label} (${afterVal}/100)`, course.skill === 'health' ? 'emerald' : 'sky');
    pushFx(`+${actualGain} ${label}`, course.skill === 'health' ? '#34d399' : '#38bdf8');
    playSound(afterVal >= 100 ? 'levelup' : 'coin');
  };

  const handleFoundCompany = (rawName: string) => {
    if (!state) return;
    const t1 = COMPANY_TIERS[0];
    if (state.cash < t1.upgradeCost || state.skills.mgmt < t1.reqMgmt) return;
    const cName = rawName.trim() || 'Nhịp Đời Holdings';
    commitState((draft) => {
      draft.cash -= t1.upgradeCost;
      draft.company = { name: cName, level: 1, strategy: 'balanced' };
      normalizeRoutine(draft);
      draft.rep = clamp(draft.rep + 10, 0, 100);
      appendLog(draft, 'Khởi nghiệp', `Chính thức thành lập công ty ${cName} (+10 Uy tín)!`, 'emerald');
    });
    say(`${cName} chính thức đi vào hoạt động — mở ra chương mới.`);
    pushFx(`Khởi nghiệp ${cName} · +10 Uy tín`, '#34d399');
    playSound('levelup');
  };

  const handleSetCompanyStrategy = (strategy: CompanyStrategy) => {
    commitState((draft) => {
      if (draft.company) draft.company.strategy = strategy;
    });
    playSound('tap');
  };

  const handleToggleDelegateCompany = () => {
    if (!state?.company) return;
    const nextDelegated = !state.company.delegated;
    const cName = state.company.name;
    commitState((draft) => {
      if (!draft.company) return;
      draft.company.delegated = nextDelegated;
      normalizeRoutine(draft);
      appendLog(
        draft,
        'Công ty',
        nextDelegated
          ? `Thuê CEO chuyên nghiệp điều hành ${cName}, chuyển sang hưởng cổ tức thụ động và hồi năng lượng.`
          : `Quay lại trực tiếp điều hành ${cName} để tối đa 100% lợi nhuận.`,
        nextDelegated ? 'emerald' : 'sky',
      );
    });
    say(
      nextDelegated
        ? `Đã giao ${cName} cho CEO điều hành — giờ anh thảnh thơi hưởng cổ tức và giữ sức khỏe!`
        : `Trực tiếp cầm lái lại ${cName} để dẫn dắt tăng trưởng.`,
    );
    showToast(
      nextDelegated ? 'Đã thuê CEO · 0g làm việc & 0 hao lực' : 'Đã quay lại trực tiếp điều hành',
      nextDelegated ? 'emerald' : 'sky',
    );
    pushFx(nextDelegated ? 'Thuê CEO · Hưởng cổ tức' : 'Trực tiếp điều hành', '#34d399');
    playSound(nextDelegated ? 'levelup' : 'tap');
  };

  const handleUpgradeCompany = () => {
    if (!state || !state.company) return;
    const next = COMPANY_TIERS.find((t) => t.level === state.company!.level + 1);
    if (!next || state.cash < next.upgradeCost || state.skills.mgmt < next.reqMgmt) return;
    const cName = state.company.name;
    commitState((draft) => {
      if (!draft.company) return;
      draft.cash -= next.upgradeCost;
      draft.company.level = next.level;
      draft.rep = clamp(draft.rep + 14, 0, 100);
      appendLog(draft, 'Công ty', `${cName} mở rộng quy mô lên ${next.name} (+14 Uy tín)!`, 'emerald');
    });
    say(`${cName} vừa cán mốc ${next.staff.toLocaleString('vi-VN')} nhân sự.`);
    pushFx(`${next.staff.toLocaleString('vi-VN')} nhân sự · +14 Uy tín`, '#38bdf8');
    playSound('levelup');
  };

  const handleSellCompany = () => {
    if (!state?.company) return;
    const cName = state.company.name;
    const lvl = state.company.level;
    const exitProceedsByLevel: Record<number, number> = {
      1: 145,
      2: 730,
      3: 3100,
      4: 14000,
    };
    const proceeds = exitProceedsByLevel[lvl] || 145;
    commitState((draft) => {
      draft.cash += proceeds;
      draft.company = null;
      normalizeRoutine(draft);
      appendLog(
        draft,
        'Thoái vốn',
        `Bán & thoái vốn hoàn toàn công ty ${cName}, thu về ${formatMoney(proceeds)} tiền mặt.`,
        'emerald',
      );
    });
    say(`Chốt thương vụ thoái vốn ${cName} thu về ${formatMoney(proceeds)} — nhẹ gánh và dư dả vốn mới!`);
    showToast(`Đã bán ${cName} (+${formatMoney(proceeds)})`, 'emerald');
    pushFx(`Thoái vốn +${formatMoney(proceeds)}`, '#34d399');
    playSound('levelup');
  };

  // Lifestyle actions
  const handleSelectOutfit = (outfitId: string) => {
    if (!state) return;
    const o = OUTFITS.find((x) => x.id === outfitId);
    if (!o) return;
    const ownedList = state.ownedOutfits || ['casual'];
    const alreadyOwned = o.buyPrice === 0 || ownedList.includes(o.id);
    if (!alreadyOwned && state.cash < o.buyPrice) return;
    commitState((draft) => {
      if (!Array.isArray(draft.ownedOutfits)) draft.ownedOutfits = ['casual'];
      if (o.buyPrice > 0 && !draft.ownedOutfits.includes(o.id)) {
        draft.cash -= o.buyPrice;
        draft.ownedOutfits.push(o.id);
        draft.rep = clamp(draft.rep + o.repBonus, 0, 100);
        draft.happy = clamp(draft.happy + o.happyBonus * 2, 0, 100);
        appendLog(draft, 'Phong cách', `Sắm bộ ${o.name} (+${o.repBonus} Uy tín)!`, 'emerald');
      }
      draft.outfitId = o.id;
    });
    if (!alreadyOwned) {
      say(`Khoác lên ${o.name}, tự tin và thần thái lên hẳn!`);
      showToast(`Đã sắm & mặc ${o.name} (+${o.repBonus} Uy tín)`, 'emerald');
      pushFx(`${o.name} · +${o.repBonus} Uy tín`, '#f3d48c');
      playSound('levelup');
    } else {
      say(`Đổi sang phong cách ${o.name} cho hợp hôm nay.`);
      showToast(`Đang mặc: ${o.name}`, 'sky');
      playSound('tap');
    }
  };

  const handleSelectPartnerOutfit = (outfitId: string) => {
    if (!state || state.partner.status === 'single') return;
    const o = PARTNER_OUTFITS.find((x) => x.id === outfitId);
    if (!o) return;
    const pProf = getPartnerProfile(state);
    const partnerName = pProf?.name || state.partner.name || 'Người thương';
    const ownedList = state.ownedPartnerOutfits || ['red_silk'];
    const alreadyOwned = o.buyPrice === 0 || ownedList.includes(o.id);
    if (!alreadyOwned && state.cash < o.buyPrice) return;
    commitState((draft) => {
      if (!Array.isArray(draft.ownedPartnerOutfits)) draft.ownedPartnerOutfits = ['red_silk'];
      if (o.buyPrice > 0 && !draft.ownedPartnerOutfits.includes(o.id)) {
        draft.cash -= o.buyPrice;
        draft.ownedPartnerOutfits.push(o.id);
        draft.rep = clamp(draft.rep + o.repBonus, 0, 100);
        draft.happy = clamp(draft.happy + o.happyBonus * 2, 0, 100);
        draft.partner.bond = clamp(draft.partner.bond + 6, 0, 100);
        appendLog(
          draft,
          'Phong cách',
          `Mua tặng ${partnerName} bộ ${o.name} (+${o.repBonus} Uy tín · +6 Gắn kết)!`,
          'emerald',
        );
      }
      draft.partnerOutfitId = o.id;
    });
    if (!alreadyOwned) {
      say(`${partnerName} diện ${o.name} lên đẹp đến mê hồn!`);
      showToast(`Đã mua tặng ${partnerName}: ${o.name}`, 'emerald');
      pushFx(`${partnerName} · ${o.name}`, '#f472b6');
      playSound('levelup');
    } else {
      say(`${partnerName} vừa thay sang ${o.name} cực kỳ cuốn hút!`);
      showToast(`${partnerName} đang mặc: ${o.name}`, 'sky');
      playSound('tap');
    }
  };

  const handleSelectHouse = (houseId: string) => {
    if (!state) return;
    const h = HOUSES.find((x) => x.id === houseId);
    if (!h) return;
    const alreadyOwned = !h.owned || state.ownedHouses.includes(h.id);
    if (!alreadyOwned && state.cash < h.buyPrice) return;
    commitState((draft) => {
      if (h.owned && !draft.ownedHouses.includes(h.id)) {
        draft.cash -= h.buyPrice;
        draft.ownedHouses.push(h.id);
        draft.rep = clamp(draft.rep + (h.id === 'own_villa' ? 18 : 10), 0, 100);
        appendLog(draft, 'Tổ ấm', `Sở hữu và dọn vào ${h.name}!`, 'emerald');
      }
      draft.houseId = h.id;
    });
    if (!alreadyOwned) {
      say(`Chính thức sở hữu ${h.name} — cảm giác an cư thật trọn vẹn.`);
      showToast(`Chuyển vào ${h.name}`, 'emerald');
      pushFx('Chuyển vào tổ ấm mới', '#34d399');
      playSound('levelup');
    } else {
      say(`Chuyển sang không gian sống mới: ${h.name}.`);
      showToast(`Đã đổi nhà: ${h.name}`, 'sky');
      playSound('tap');
    }
  };

  const handleSelectCar = (carId: string) => {
    if (!state) return;
    const c = CARS.find((x) => x.id === carId);
    if (!c) return;
    const alreadyOwned = c.buyPrice === 0 || state.ownedCars.includes(c.id);
    if (!alreadyOwned && state.cash < c.buyPrice) return;
    const carRepGain =
      c.id === 'porsche' ? 22 : c.id === 'sedan' ? 12 : c.id === 'sh' ? 6 : c.id === 'bike' ? 2 : 0;
    commitState((draft) => {
      if (c.buyPrice > 0 && !draft.ownedCars.includes(c.id)) {
        draft.cash -= c.buyPrice;
        draft.ownedCars.push(c.id);
        draft.rep = clamp(draft.rep + carRepGain, 0, 100);
        appendLog(
          draft,
          'Xe cộ',
          `Rước ${c.name} về gara (+${carRepGain} Uy tín)!`,
          'emerald',
        );
      }
      draft.carId = c.id;
    });
    if (!alreadyOwned) {
      say(`Cầm lái ${c.name} thật êm ái — nhớ cân đối chi phí nuôi xe trong điện thoại nhé.`);
      showToast(`Rước ${c.name} (+${carRepGain} Uy tín)`, 'emerald');
      pushFx(`Rước ${c.name} · +${carRepGain} Uy tín`, '#38bdf8');
      playSound('levelup');
    } else {
      showToast(`Đang đi: ${c.name}`, 'sky');
      playSound('tap');
    }
  };

  const handleSellOutfit = (outfitId: string) => {
    if (!state) return;
    const o = OUTFITS.find((x) => x.id === outfitId);
    if (!o || o.buyPrice <= 0 || !(state.ownedOutfits || []).includes(o.id)) return;
    const back = Math.round(o.buyPrice * 0.65 * 10) / 10;
    const repAdjust = Math.min(4, Math.floor(o.repBonus * 0.5));
    commitState((draft) => {
      draft.ownedOutfits = (draft.ownedOutfits || ['casual']).filter((id) => id !== o.id);
      if (draft.outfitId === o.id) draft.outfitId = 'casual';
      draft.cash += back;
      if (repAdjust > 0) draft.rep = clamp(draft.rep - repAdjust, 0, 100);
      appendLog(draft, 'Phong cách', `Pass lại bộ ${o.name} thu về ${formatMoney(back)}.`, 'amber');
    });
    say(`Đã pass lại ${o.name} gọn gàng, thu về ${formatMoney(back)}.`);
    showToast(`Đã bán ${o.name} (+${formatMoney(back)})`, 'amber');
    pushFx(`+${formatMoney(back)}`, '#fbbf24');
    playSound('coin');
  };

  const handleSellPartnerOutfit = (outfitId: string) => {
    if (!state) return;
    const o = PARTNER_OUTFITS.find((x) => x.id === outfitId);
    if (!o || o.buyPrice <= 0 || !(state.ownedPartnerOutfits || []).includes(o.id)) return;
    const back = Math.round(o.buyPrice * 0.65 * 10) / 10;
    const repAdjust = Math.min(4, Math.floor(o.repBonus * 0.5));
    commitState((draft) => {
      draft.ownedPartnerOutfits = (draft.ownedPartnerOutfits || ['red_silk']).filter(
        (id) => id !== o.id,
      );
      if (draft.partnerOutfitId === o.id) draft.partnerOutfitId = 'red_silk';
      draft.cash += back;
      if (repAdjust > 0) draft.rep = clamp(draft.rep - repAdjust, 0, 100);
      appendLog(draft, 'Phong cách', `Pass lại ${o.name} thu về ${formatMoney(back)}.`, 'amber');
    });
    say(`Đã pass lại ${o.name}, thu về ${formatMoney(back)}.`);
    showToast(`Đã bán ${o.name} (+${formatMoney(back)})`, 'amber');
    pushFx(`+${formatMoney(back)}`, '#fbbf24');
    playSound('coin');
  };

  const handleSellHouse = (houseId: string) => {
    if (!state) return;
    const h = HOUSES.find((x) => x.id === houseId);
    if (!h || !h.owned || !state.ownedHouses.includes(h.id)) return;
    const back = Math.round(h.buyPrice * 0.9);
    const repAdjust = h.id === 'own_villa' ? 10 : 5;
    commitState((draft) => {
      draft.ownedHouses = draft.ownedHouses.filter((id) => id !== h.id);
      if (draft.houseId === h.id) {
        const fallback = [...draft.ownedHouses].pop() || 'rent_room';
        draft.houseId = fallback;
      }
      draft.cash += back;
      draft.rep = clamp(draft.rep - repAdjust, 0, 100);
      appendLog(draft, 'Bất động sản', `Bán ${h.name}, thu về ${formatMoney(back)} tiền mặt.`, 'emerald');
    });
    say(`Chốt giao dịch bán ${h.name} thu về ${formatMoney(back)} tiền mặt!`);
    showToast(`Đã bán ${h.name} (+${formatMoney(back)})`, 'emerald');
    pushFx(`Bán nhà +${formatMoney(back)}`, '#34d399');
    playSound('coin');
  };

  const handleSellCar = (carId: string) => {
    if (!state) return;
    const c = CARS.find((x) => x.id === carId);
    if (!c || c.buyPrice <= 0 || !state.ownedCars.includes(c.id)) return;
    const back = Math.round(c.buyPrice * 0.8);
    const repAdjust = c.id === 'porsche' ? 12 : c.id === 'sedan' ? 6 : c.id === 'sh' ? 3 : 0;
    commitState((draft) => {
      draft.ownedCars = draft.ownedCars.filter((id) => id !== c.id);
      if (draft.carId === c.id) {
        const fallback = [...draft.ownedCars].pop() || 'bus';
        draft.carId = fallback;
      }
      draft.cash += back;
      if (repAdjust > 0) draft.rep = clamp(draft.rep - repAdjust, 0, 100);
      appendLog(draft, 'Xe cộ', `Bán ${c.name}, thu về ${formatMoney(back)} tiền mặt.`, 'amber');
    });
    say(`Đã bán ${c.name} thu về ${formatMoney(back)} — giảm ngay phí nuôi xe hàng tháng.`);
    showToast(`Đã bán ${c.name} (+${formatMoney(back)})`, 'amber');
    pushFx(`Bán xe +${formatMoney(back)}`, '#fbbf24');
    playSound('coin');
  };

  const handleSelectFood = (foodId: string) => {
    const f = FOOD_TIERS.find((x) => x.id === foodId);
    if (!f) return;
    commitState((draft) => {
      draft.foodId = f.id;
    });
    showToast(`Đã đổi chế độ ăn: ${f.name}`, 'sky');
    playSound('tap');
  };

  const handleSelectLeisure = (leisureId: string) => {
    const l = LEISURE_TIERS.find((x) => x.id === leisureId);
    if (!l) return;
    commitState((draft) => {
      draft.leisureId = l.id;
    });
    showToast(`Đã đổi nhịp thư giãn: ${l.name}`, 'sky');
    playSound('tap');
  };

  // Finance Vault Actions
  const handleBuyBiz = (bizId: BizId) => {
    if (!state) return;
    const item = BIZ_INVESTMENTS.find((b) => b.id === bizId);
    if (!item || state.cash < item.cost) return;
    commitState((draft) => {
      draft.cash -= item.cost;
      draft.bizOwned[bizId] = (draft.bizOwned[bizId] || 0) + 1;
      appendLog(draft, 'Đầu tư', `Góp vốn mở ${item.name} tạo thêm dòng tiền thụ động.`, 'emerald');
    });
    showToast(`Đã đầu tư ${item.name} (+${formatMoney(item.monthlyNet)}/th)`, 'emerald');
    playSound('levelup');
  };

  const handleSellBiz = (bizId: BizId) => {
    if (!state || (state.bizOwned[bizId] || 0) <= 0) return;
    const item = BIZ_INVESTMENTS.find((b) => b.id === bizId);
    if (!item) return;
    const back = Math.round(item.cost * 0.85);
    commitState((draft) => {
      draft.bizOwned[bizId] -= 1;
      draft.cash += back;
    });
    showToast(`Sang nhượng thu về ${formatMoney(back)}`, 'amber');
    playSound('coin');
  };

  const handleSavingsAction = (act: 'in20' | 'in100' | 'outall') => {
    if (!state) return;
    if (act === 'in20' && state.cash >= 20) {
      commitState((draft) => {
        draft.cash -= 20;
        draft.savings += 20;
      });
      showToast('Đã gửi 20 tr vào sổ tiết kiệm 6%/năm', 'emerald');
      playSound('coin');
    } else if (act === 'in100' && state.cash >= 100) {
      commitState((draft) => {
        draft.cash -= 100;
        draft.savings += 100;
      });
      showToast('Đã gửi 100 tr vào sổ tiết kiệm 6%/năm', 'emerald');
      playSound('coin');
    } else if (act === 'outall' && state.savings > 0) {
      const amt = state.savings;
      commitState((draft) => {
        draft.cash += draft.savings;
        draft.savings = 0;
      });
      showToast(`Đã rút ${formatMoney(amt)} về tiền mặt`, 'amber');
      playSound('coin');
    }
  };

  const handleBuyAsset = (key: MarketAssetKey, qty: number) => {
    if (!state) return;
    const asset = state.market[key];
    const cost = asset.price * qty;
    if (state.cash < cost) return;
    commitState((draft) => {
      const a = draft.market[key];
      a.avgCost = (a.units * a.avgCost + cost) / (a.units + qty);
      a.units += qty;
      draft.cash -= cost;
    });
    showToast(`Đã mua ${qty} ${asset.name}`, 'emerald');
    playSound('coin');
  };

  const handleSellAsset = (key: MarketAssetKey, qty: number) => {
    if (!state) return;
    const asset = state.market[key];
    if (asset.units < qty) return;
    const proceeds = asset.price * qty;
    commitState((draft) => {
      const a = draft.market[key];
      a.units -= qty;
      if (a.units === 0) a.avgCost = 0;
      draft.cash += proceeds;
    });
    showToast(`Bán ${qty} đv thu về ${formatMoney(proceeds)}`, 'amber');
    playSound('coin');
  };

  const handleSellAllAsset = (key: MarketAssetKey) => {
    if (!state) return;
    const asset = state.market[key];
    if (asset.units <= 0) return;
    const val = asset.units * asset.price;
    commitState((draft) => {
      const a = draft.market[key];
      a.units = 0;
      a.avgCost = 0;
      draft.cash += val;
    });
    showToast(`Chốt toàn bộ thu về ${formatMoney(val)}`, 'emerald');
    playSound('coin');
  };

  const handleLoanAction = (act: 'borrow100' | 'repay100' | 'repayall') => {
    if (!state) return;
    if (act === 'borrow100') {
      commitState((draft) => {
        draft.debt += 100;
        draft.cash += 100;
      });
      showToast('Đã vay ngân hàng 100 tr (lãi 10.5%/năm)', 'amber');
      playSound('tap');
    } else if (act === 'repay100') {
      const pay = Math.min(100, state.debt);
      if (pay <= 0 || state.cash < pay) return;
      commitState((draft) => {
        draft.cash -= pay;
        draft.debt -= pay;
      });
      showToast(`Đã trả ${formatMoney(pay)} nợ gốc`, 'emerald');
      playSound('coin');
    } else if (act === 'repayall' && state.debt > 0 && state.cash >= state.debt) {
      commitState((draft) => {
        draft.cash -= draft.debt;
        draft.debt = 0;
      });
      showToast('Đã tất toán sạch nợ ngân hàng!', 'emerald');
      playSound('levelup');
    }
  };

  const handleInboxEventChoice = (itemId: string, choice: LifeEventChoice) => {
    if (!state) return;
    let outcome: ReturnType<LifeEventChoice['apply']> | null = null;
    commitState((draft) => {
      outcome = choice.apply(draft);
    });
    setInbox((prev) => prev.filter((item) => item.id !== itemId));
    setSelectedInboxId(null);
    if (outcome) {
      const res = outcome as ReturnType<LifeEventChoice['apply']>;
      say(res.speech);
      if (res.fxText) pushFx(res.fxText, res.fxColor || '#34d399');
      if (res.sound) playSound(res.sound);
    }
  };

  const handleInboxMessageChoice = (itemId: string, choice: IncomingMessageChoice) => {
    if (!state) return;
    let outcome: ReturnType<IncomingMessageChoice['apply']> | null = null;
    commitState((draft) => {
      outcome = choice.apply(draft);
    });
    setInbox((prev) => prev.filter((item) => item.id !== itemId));
    setSelectedInboxId(null);
    if (outcome) {
      const res = outcome as ReturnType<IncomingMessageChoice['apply']>;
      say(res.speech);
      if (res.fxText) pushFx(res.fxText, res.fxColor || '#f3d48c');
      if (res.sound) playSound(res.sound);
      if (res.openDrawer) {
        setOpenedFromPhone(false);
        if (res.openDrawer === 'relationships') setRelFocus('partner');
        setDrawer(res.openDrawer);
      }
    }
  };

  const handleDismissInboxItem = (itemId: string) => {
    playSound('tap');
    setInbox((prev) => prev.filter((item) => item.id !== itemId));
    setSelectedInboxId((curr) => (curr === itemId ? null : curr));
  };

  const handleClearInbox = () => {
    playSound('tap');
    setInbox([]);
    setSelectedInboxId(null);
  };

  const handleRunWeekendOption = (
    opt: WeekendOption,
  ): { headline: string; story: string } | null => {
    if (!state) return null;
    const used = state.weekendActionsMonth === state.totalMonths ? state.weekendActionsUsed : 0;
    if (used >= MONTHLY_PLAY_LIMIT || state.cash < opt.cost || state.energy < opt.energy) return null;
    let res: ReturnType<WeekendOption['apply']> | null = null;
    commitState((draft) => {
      const currUsed =
        draft.weekendActionsMonth === draft.totalMonths ? draft.weekendActionsUsed : 0;
      draft.weekendActionsMonth = draft.totalMonths;
      draft.weekendActionsUsed = currUsed + 1;
      res = opt.apply(draft);
    });
    if (!res) return null;
    const out = res as ReturnType<WeekendOption['apply']>;
    say(out.story);
    if (out.fxText) pushFx(out.fxText, out.fxColor || '#34d399');
    if (out.sound) playSound(out.sound);
    return { headline: out.headline, story: out.story };
  };

  const handleOpenVisualActivity = (activityId: VisualActivityId) => {
    playSound('tap');
    setActiveActivity(activityId);
  };

  const handleCompleteVisualActivity = (
    payload: LeisureOutcomePayload,
    countsTowardMonthlyPlay: boolean,
  ) => {
    const current = stateRef.current;
    if (!current) return;
    if (countsTowardMonthlyPlay) {
      const used =
        current.weekendActionsMonth === current.totalMonths ? current.weekendActionsUsed : 0;
      if (used >= MONTHLY_PLAY_LIMIT) return;
    }
    if (current.cash < payload.cost || current.energy < payload.energyCost) {
      showToast('Chưa đủ tiền hoặc năng lượng cho hoạt động này', 'amber');
      return;
    }
    commitState((draft) => {
      if (countsTowardMonthlyPlay) {
        const currUsed =
          draft.weekendActionsMonth === draft.totalMonths ? draft.weekendActionsUsed : 0;
        draft.weekendActionsMonth = draft.totalMonths;
        draft.weekendActionsUsed = currUsed + 1;
      }
      draft.cash -= payload.cost;
      if (payload.cashDelta) draft.cash += payload.cashDelta;
      draft.energy = clamp(
        draft.energy - payload.energyCost + (payload.energyGain || 0),
        0,
        draft.maxEnergy,
      );
      if (payload.happyDelta) draft.happy = clamp(draft.happy + payload.happyDelta, 0, 100);
      if (payload.healthDelta) draft.health = clamp(draft.health + payload.healthDelta, 0, 100);
      if (payload.repDelta) draft.rep = clamp(draft.rep + payload.repDelta, 0, 100);
      if (payload.friendBondDelta) {
        draft.friends.bond = clamp(draft.friends.bond + payload.friendBondDelta, 0, 100);
      }
      if (payload.networkDelta) draft.friends.network += payload.networkDelta;
      if (payload.partnerBondDelta && draft.partner.status !== 'single') {
        draft.partner.bond = clamp(draft.partner.bond + payload.partnerBondDelta, 0, 100);
      }
      if (payload.parentBondDelta && draft.parents.alive) {
        draft.parents.bond = clamp(draft.parents.bond + payload.parentBondDelta, 0, 100);
      }
      if (payload.parentHealthDelta && draft.parents.alive) {
        draft.parents.health = clamp(draft.parents.health + payload.parentHealthDelta, 0, 100);
      }
      if (payload.petBondDelta && draft.pet) {
        draft.pet.bond = clamp(draft.pet.bond + payload.petBondDelta, 0, 100);
      }
      if (payload.skillDeltas) {
        for (const [k, v] of Object.entries(payload.skillDeltas)) {
          const key = k as keyof GameState['skills'];
          if (typeof v === 'number') {
            draft.skills[key] = clamp(draft.skills[key] + v, 0, 100);
          }
        }
      }
      appendLog(draft, payload.logCategory, payload.logText, payload.logTone);
    });
    say(payload.story);
    pushFx(payload.fxText, payload.fxColor);
    playSound(payload.sound);
  };

  const handleCompleteNegotiation = (outcome: {
    won: boolean;
    cashBonus: number;
    raisePct: number;
    repGain: number;
    summary: string;
  }) => {
    if (!state) return;
    commitState((draft) => {
      draft.energy = clamp(draft.energy - 12, 0, draft.maxEnergy);
      draft.lastNegotiationMonth = draft.totalMonths;
      if (outcome.cashBonus > 0) draft.cash += outcome.cashBonus;
      if (outcome.raisePct > 0) {
        draft.salaryBonusPct = clamp((draft.salaryBonusPct || 0) + outcome.raisePct, 0, 60);
      }
      if (outcome.repGain > 0) {
        draft.rep = clamp(draft.rep + outcome.repGain, 0, 100);
      }
      if (outcome.won) {
        draft.happy = clamp(draft.happy + 8, 0, 100);
      }
      appendLog(
        draft,
        'Đàm phán',
        outcome.summary,
        outcome.won ? 'emerald' : 'amber',
      );
    });
    say(outcome.summary);
    if (outcome.won) {
      pushFx(
        outcome.raisePct > 0
          ? `+${formatMoney(outcome.cashBonus)} · +${outcome.raisePct}% lương`
          : `+${formatMoney(outcome.cashBonus)} · Chốt kèo!`,
        '#34d399',
      );
      playSound('levelup');
    } else {
      pushFx('Bài học đàm phán', '#fbbf24');
      playSound('warn');
    }
  };

  if (!state) {
    return (
      <StartScreen
        savedGame={savedSnapshot}
        onStartNew={handleStartNew}
        onContinue={handleContinue}
      />
    );
  }

  return (
    <div className="relative h-dvh w-screen overflow-hidden">
      <StageAmbientCanvas fxQueue={fxQueue} />

      <LifeStage
        state={state}
        speech={speech}
        speechNonce={speechNonce}
        sceneMode={sceneMode}
        soundOn={soundOn}
        musicOn={musicOn}
        autoPlay={autoPlay}
        autoPausedByModal={autoPaused}
        monthTickKey={monthTickKey}
        autoIntervalMs={AUTO_INTERVAL_MS}
        panelOpen={Boolean(drawer && drawer !== 'phone' && drawer !== 'negotiate')}
        unreadInboxCount={inbox.length}
        interaction={interaction}
        onChangeSceneMode={(mode) => {
          playSound('tap');
          setSceneMode(mode);
        }}
        onOpenDrawer={handleOpenDrawer}
        onTapHero={handleTapHero}
        onInteractPartner={handleInteractPartnerStage}
        onOpenIntimatePartner={() => handleOpenVisualActivity('rel_partner_intimate')}
        onInteractPet={handleInteractPetStage}
        onAdvanceMonth={handleAdvanceMonth}
        onToggleAutoPlay={() => {
          playSound('tap');
          setAutoPlay((prev) => !prev);
        }}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
      />

      {/* Smartphone Hub — Hidden Surface for Messages, Finance, Career, Lifestyle, Contacts, Diary & Settings */}
      {drawer === 'phone' && (
        <PhoneOverlay
          state={state}
          inbox={inbox}
          autoPlay={autoPlay}
          isFlowing={autoPlay && !autoPaused && !state.gameOver}
          monthTickKey={monthTickKey}
          autoIntervalMs={AUTO_INTERVAL_MS}
          onToggleAutoPlay={() => {
            playSound('tap');
            setAutoPlay((prev) => !prev);
          }}
          onClose={() => {
            playSound('tap');
            setDrawer(null);
          }}
          onLaunchApp={handleLaunchPhoneApp}
          onOpenMessage={handleOpenPhoneMessage}
        />
      )}

      {/* Smartphone Messages Inbox — All Life Situations & Texts Live Here Without Interrupting Main Screen */}
      {drawer === 'messages' && (
        <MessagesDrawer
          items={inbox}
          initialSelectedId={selectedInboxId}
          onClose={handleCloseModal}
          onChooseEvent={handleInboxEventChoice}
          onChooseMessage={handleInboxMessageChoice}
          onDismissItem={handleDismissInboxItem}
          onClearAll={handleClearInbox}
        />
      )}

      {/* 24-Hour Daily Auto-Routine Planner */}
      {drawer === 'routine' && (
        <DailyRoutineModal
          state={state}
          onClose={handleCloseModal}
          onUpdateRoutine={handleUpdateRoutine}
        />
      )}

      {/* Financial Vault App */}
      {drawer === 'finance' && (
        <FinanceDrawer
          state={state}
          onClose={handleCloseModal}
          onBuyBiz={handleBuyBiz}
          onSellBiz={handleSellBiz}
          onSavingsAction={handleSavingsAction}
          onBuyAsset={handleBuyAsset}
          onSellAsset={handleSellAsset}
          onSellAllAsset={handleSellAllAsset}
          onLoanAction={handleLoanAction}
        />
      )}

      {/* Relationships Dialog (opened directly from stage portraits or Phone Contacts) */}
      {drawer === 'relationships' && (
        <RelationshipDrawer
          state={state}
          initialFocus={relFocus}
          onClose={handleCloseModal}
          onOpenFinance={() => {
            playSound('tap');
            setDrawer('finance');
          }}
          onOpenWardrobe={() => {
            playSound('tap');
            setLifestyleFocus('outfit');
            setDrawer('lifestyle');
          }}
          onOpenActivity={handleOpenVisualActivity}
          onCourtPartner={handleCourtPartner}
          onMarryPartner={handleMarryPartner}
          onBreakupPartner={handleBreakupPartner}
          onDivorcePartner={handleDivorcePartner}
          onSetParentSupport={handleSetParentSupport}
          onAdoptPet={handleAdoptPet}
          onReleasePet={handleReleasePet}
        />
      )}

      {/* Career App */}
      {drawer === 'career' && (
        <CareerDrawer
          state={state}
          onClose={handleCloseModal}
          onOpenFinance={() => {
            playSound('tap');
            setDrawer('finance');
          }}
          onOpenNegotiate={() => {
            playSound('tap');
            setDrawer('negotiate');
          }}
          onApplyJob={handleApplyJob}
          onSetSideJob={handleSetSideJob}
          onJoinTeam={handleJoinTeam}
          onLeaveTeam={handleLeaveTeam}
          onTakeCourse={handleTakeCourse}
          onFoundCompany={handleFoundCompany}
          onSetCompanyStrategy={handleSetCompanyStrategy}
          onToggleDelegateCompany={handleToggleDelegateCompany}
          onUpgradeCompany={handleUpgradeCompany}
          onSellCompany={handleSellCompany}
        />
      )}

      {/* Interactive 3-Round Salary / Deal Negotiation Mini-Game */}
      {drawer === 'negotiate' && (
        <NegotiationModal
          state={state}
          onClose={() => {
            playSound('tap');
            setDrawer('career');
          }}
          onComplete={handleCompleteNegotiation}
        />
      )}

      {/* Leisure & Spontaneous Weekend Activities */}
      {drawer === 'weekend' && (
        <WeekendModal
          state={state}
          onClose={handleCloseModal}
          onRunOption={handleRunWeekendOption}
          onOpenActivity={handleOpenVisualActivity}
        />
      )}

      {/* 12 Iconic Life Milestones & Financial Freedom */}
      {drawer === 'milestones' && (
        <MilestonesModal state={state} onClose={handleCloseModal} />
      )}

      {/* Lifestyle App */}
      {drawer === 'lifestyle' && (
        <LifestyleDrawer
          state={state}
          initialFocus={lifestyleFocus}
          onClose={handleCloseModal}
          onOpenFinance={() => {
            playSound('tap');
            setDrawer('finance');
          }}
          onSelectOutfit={handleSelectOutfit}
          onSellOutfit={handleSellOutfit}
          onSelectPartnerOutfit={handleSelectPartnerOutfit}
          onSellPartnerOutfit={handleSellPartnerOutfit}
          onSelectHouse={handleSelectHouse}
          onSellHouse={handleSellHouse}
          onSelectCar={handleSelectCar}
          onSellCar={handleSellCar}
          onSelectFood={handleSelectFood}
          onSelectLeisure={handleSelectLeisure}
        />
      )}

      {/* Journal App */}
      {drawer === 'journal' && (
        <JournalDrawer state={state} onClose={handleCloseModal} />
      )}

      {/* Settings App */}
      {drawer === 'settings' && (
        <SettingsDrawer
          soundOn={soundOn}
          musicOn={musicOn}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onClose={handleCloseModal}
          onResetLife={handleResetLife}
        />
      )}

      {/* Full-Bleed Visual Interactive Activity Scene */}
      {activeActivity && (
        <ActivitySceneModal
          activityId={activeActivity}
          state={state}
          onClose={() => {
            playSound('tap');
            setActiveActivity(null);
          }}
          onComplete={handleCompleteVisualActivity}
        />
      )}

      {/* Age 70 / Health 0 End Summary */}
      {state.gameOver && <EndGameModal state={state} onRestart={handleResetLife} />}

      {/* Golden Milestone Achievement Banner */}
      {milestoneBanner && (
        <button
          type="button"
          onClick={() => {
            setMilestoneBanner(null);
            handleOpenDrawer('milestones');
          }}
          className="anim-toast fixed top-5 left-1/2 -translate-x-1/2 z-[62] max-w-[92vw] px-4 py-2.5 rounded-full bg-[#15130d]/95 border border-amber-300/50 shadow-[0_18px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-amber-300/20 text-amber-200 flex items-center justify-center shrink-0">
            <Trophy className="w-3.5 h-3.5" />
          </span>
          <div className="text-left min-w-0">
            <div className="text-[11px] font-bold text-amber-200 leading-tight truncate">
              Đạt cột mốc · {milestoneBanner.title}
            </div>
            <div className="text-[10.5px] text-stone-300 leading-tight truncate">
              {milestoneBanner.rewardText}
            </div>
          </div>
        </button>
      )}

      {/* Minimal Toast */}
      {toast && !milestoneBanner && (
        <div
          key={toast.id}
          className={`anim-toast fixed top-5 left-1/2 -translate-x-1/2 z-[60] max-w-[90vw] px-4 py-2 rounded-full border text-xs font-medium shadow-2xl backdrop-blur-xl ${
            toast.tone === 'rose'
              ? 'bg-rose-950/90 border-rose-400/35 text-rose-100'
              : toast.tone === 'amber'
                ? 'bg-amber-950/90 border-amber-300/35 text-amber-100'
                : toast.tone === 'sky'
                  ? 'bg-sky-950/90 border-sky-300/35 text-sky-100'
                  : 'bg-emerald-950/90 border-emerald-400/35 text-emerald-100'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
