import type { CropRegion } from '../components/ChromaSprite';
import { ASSETS } from '../data/catalogs';
import type {
  ActiveDrawer,
  GameState,
  LifestyleFocus,
  PartnerCandidateDef,
  RelationshipFocus,
  SceneMode,
} from '../types/game';
import {
  getCar,
  getCompanyTier,
  getCycle,
  getFood,
  getHeroMood,
  getHouse,
  getJob,
  getLeisure,
  getLifeChapter,
  getOutfit,
  getPartnerOutfit,
  getPartnerProfile,
  getProjectTeam,
  getQualitativeFinancePulse,
  getRoutineBudget,
  getSideJob,
} from './engine';

export const HERO_OUTFIT_SPRITES: Record<string, string> = {
  casual: ASSETS.spriteHeroFull,
  street: ASSETS.spriteHeroStreet,
  smart: ASSETS.spriteHeroCharisma,
  ceo: ASSETS.spriteHeroCeo,
};

export const PARTNER_OUTFIT_SPRITES: Record<string, string> = {
  red_silk: ASSETS.spritePartnerRed,
  satin_robe: ASSETS.spritePartnerSatin,
  resort_glam: ASSETS.spritePartnerResort,
  velvet_lace: ASSETS.spritePartnerVelvet,
  ceo_chic: ASSETS.spritePartnerChic,
};

export function getPetVisual(petId: string): { src: string; cropRegion: CropRegion } {
  switch (petId) {
    case 'cat':
      return { src: ASSETS.spritePetsTrio, cropRegion: { x: 0.02, y: 0.14, w: 0.31, h: 0.72 } };
    case 'dog':
      return { src: ASSETS.spritePetsTrio, cropRegion: { x: 0.34, y: 0.14, w: 0.31, h: 0.72 } };
    case 'golden':
      return { src: ASSETS.spritePetsTrio, cropRegion: { x: 0.67, y: 0.12, w: 0.31, h: 0.76 } };
    case 'shiba':
      return { src: ASSETS.spritePetsQuad, cropRegion: { x: 0.02, y: 0.2, w: 0.24, h: 0.62 } };
    case 'ragdoll':
      return { src: ASSETS.spritePetsQuad, cropRegion: { x: 0.28, y: 0.28, w: 0.21, h: 0.56 } };
    case 'poodle':
      return { src: ASSETS.spritePetsQuad, cropRegion: { x: 0.52, y: 0.3, w: 0.19, h: 0.52 } };
    case 'samoyed':
      return { src: ASSETS.spritePetsQuad, cropRegion: { x: 0.72, y: 0.16, w: 0.26, h: 0.66 } };
    default:
      return { src: ASSETS.spritePetsTrio, cropRegion: { x: 0.34, y: 0.14, w: 0.31, h: 0.72 } };
  }
}

export type StatGuideKey = 'health' | 'happy' | 'energy' | 'rep';

export interface StatGuideData {
  key: StatGuideKey;
  title: string;
  valueLabel: string;
  statusLabel: string;
  plusItems: string[];
  minusItems: string[];
  liveNote: string;
  actionLabel: string;
  actionDrawer: ActiveDrawer;
  actionRelFocus?: RelationshipFocus;
  actionLifestyleFocus?: LifestyleFocus;
}

export function buildStatGuide(state: GameState, key: StatGuideKey): StatGuideData {
  const budget = getRoutineBudget(state);
  const r = state.routine;
  const side = getSideJob(state);
  const house = getHouse(state);
  const car = getCar(state);
  const partnerProf = getPartnerProfile(state);

  if (key === 'health') {
    const val = Math.round(state.health);
    const statusLabel = val >= 80 ? 'Khỏe mạnh' : val >= 55 ? 'Ổn định' : 'Cần nghỉ ngơi';
    const liveParts: string[] = [];
    if (r.gymHours > 0) liveParts.push(`+${r.gymHours}g Gym`);
    if (state.parents.alive && state.parents.support > 0) liveParts.push('Phụng dưỡng Bố Mẹ');
    if (state.pet) liveParts.push(`Chăm ${state.pet.name.split(' ').slice(0, 2).join(' ')}`);
    if (budget.workHours > 0) liveParts.push(`-${budget.workHours}g Làm việc`);
    return {
      key,
      title: 'Sức khỏe',
      valueLabel: `${val}/100`,
      statusLabel,
      plusItems: [
        'Tập Gym & Thể thao trong Lịch ngày 24h',
        'Ăn uống đủ chất & ở nhà khang trang',
        'Chi tiêu chăm sóc Bố Mẹ, Người thương & Thú cưng',
        'Học khóa Tập luyện thể lực (mục Sự nghiệp)',
      ],
      minusItems: [
        'Làm việc chính mỗi ngày & cày thêm buổi tối',
        'Nhận việc làm thêm, quản lý nhóm hoặc công ty',
        'Tuổi tác tăng dần (từ 38 tuổi trở lên)',
      ],
      liveNote:
        liveParts.length > 0
          ? `Hiện tại: ${liveParts.join(' · ')}`
          : 'Hiện tại: Nhịp sống đang rất nhẹ nhàng',
      actionLabel: 'Chỉnh Lịch ngày 24h',
      actionDrawer: 'routine',
    };
  }

  if (key === 'happy') {
    const val = Math.round(state.happy);
    const statusLabel = val >= 80 ? 'Rất hạnh phúc' : val >= 55 ? 'Cân bằng' : 'Hơi căng thẳng';
    const liveParts: string[] = [];
    if (partnerProf && state.partner.status !== 'single') liveParts.push(`Bên ${partnerProf.name}`);
    if (state.pet) liveParts.push('Có thú cưng');
    if (r.socialHours > 0) liveParts.push(`${r.socialHours}g Cà phê`);
    if (budget.workHours > 0) liveParts.push(`-${budget.workHours}g Làm việc`);
    return {
      key,
      title: 'Niềm vui',
      valueLabel: `${val}/100`,
      statusLabel,
      plusItems: [
        'Ôm & hẹn hò cùng Người thương, vuốt ve Thú cưng',
        'Phụng dưỡng Bố Mẹ & cà phê cùng bạn bè',
        'Tập Gym, nâng cấp Giải trí, sắm Nhà / Xe / Đồ mới',
      ],
      minusItems: [
        'Áp lực làm việc chính, làm thêm & cày buổi tối',
        'Để người thân thiếu quan tâm hoặc căng thẳng nợ nần',
      ],
      liveNote:
        liveParts.length > 0
          ? `Hiện tại: ${liveParts.join(' · ')}`
          : 'Mẹo: Chạm vào thú cưng hoặc người thương để thêm niềm vui',
      actionLabel: 'Chăm sóc người thân',
      actionDrawer: 'relationships',
      actionRelFocus: 'partner',
    };
  }

  if (key === 'energy') {
    const val = Math.round(state.energy);
    const max = Math.round(state.maxEnergy);
    const pct = Math.round((val / Math.max(1, max)) * 100);
    const statusLabel = pct >= 75 ? 'Sung sức' : pct >= 45 ? 'Đủ dùng' : 'Sắp cạn lực';
    return {
      key,
      title: 'Năng lượng',
      valueLabel: `${val}/${max}`,
      statusLabel,
      plusItems: [
        'Tập Gym, giờ thư thả trong Lịch ngày 24h',
        'Phụng dưỡng Bố Mẹ, sống ấm êm cùng Người thương & Thú cưng',
        'Nâng cấp mức Giải trí (mở rộng giới hạn Năng lượng tối đa)',
      ],
      minusItems: [
        `Làm việc chính (${budget.workHours}g/ngày)${side.id !== 'none' ? ' & việc làm thêm' : ''}`,
        'Cày thêm buổi tối, lập nhóm dự án hoặc điều hành công ty',
        'Dùng lực trực tiếp khi đi học, hẹn hò hoặc kết nối',
      ],
      liveNote: `Đang có ${budget.restHours}g thư thả/ngày · ${r.gymHours}g Gym`,
      actionLabel: 'Cân đối Lịch ngày 24h',
      actionDrawer: 'routine',
    };
  }

  const val = Math.round(state.rep);
  const statusLabel = val >= 75 ? 'Tầm ảnh hưởng lớn' : val >= 40 ? 'Đáng tin cậy' : 'Đang xây dựng';
  const liveParts: string[] = [house.id !== 'rent_room' ? house.name.split(' ')[0] : 'Phòng trọ'];
  if (['sh', 'sedan', 'porsche'].includes(car.id)) liveParts.push(car.name.split('(')[0].trim());
  if (state.company) liveParts.push(`CEO ${state.company.name}`);
  if (partnerProf && state.partner.status !== 'single') liveParts.push(`Cùng ${partnerProf.name}`);
  return {
    key,
    title: 'Uy tín & Danh tiếng',
    valueLabel: `${val}/100`,
    statusLabel,
    plusItems: [
      'Thăng chức cao hơn, mở & mở rộng Công ty riêng',
      'Mua xe đẳng cấp (SH, SUV, Porsche), Nhà đẹp & Trang phục sang',
      'Đồng hành cùng bạn gái cuốn hút & cà phê mở rộng đối tác',
    ],
    minusItems: [
      'Nợ vay quá cao hoặc để kiệt sức phải nhập viện',
      'Đứng yên ở mức khởi đầu quá lâu không nâng cấp phong cách',
    ],
    liveNote: `Dấu ấn hiện có: ${liveParts.join(' · ')}`,
    actionLabel: 'Nâng cấp Xe · Nhà · Đồ',
    actionDrawer: 'lifestyle',
    actionLifestyleFocus: 'car',
  };
}

export interface SeasonInfo {
  name: string;
  vibe: string;
  scrimClass: string;
}

export function getSeasonInfo(month: number): SeasonInfo {
  if (month >= 2 && month <= 4) {
    return {
      name: 'Mùa Xuân',
      vibe: 'Nắng ấm dịu nhẹ',
      scrimClass: 'from-[#0d1016]/58 via-[#141310]/16 to-[#090b10]/88',
    };
  }
  if (month >= 5 && month <= 7) {
    return {
      name: 'Mùa Hạ',
      vibe: 'Rực rỡ & Năng động',
      scrimClass: 'from-[#111014]/54 via-[#18140d]/14 to-[#090b10]/88',
    };
  }
  if (month >= 8 && month <= 10) {
    return {
      name: 'Mùa Thu',
      vibe: 'Gió nhẹ & Lãng mạn',
      scrimClass: 'from-[#120f12]/58 via-[#1a1310]/18 to-[#090b10]/88',
    };
  }
  return {
    name: 'Mùa Đông',
    vibe: 'Se lạnh & Ấm áp',
    scrimClass: 'from-[#0a0e16]/64 via-[#0d121d]/22 to-[#080a0f]/90',
  };
}

const PARTNER_BANTER: Record<string, { hero: string; other: string }[]> = {
  hotgirl: [
    { hero: 'Váy tối nay của em cháy quá đấy — lại đây anh ôm eo nào.', other: 'Anh ôm chặt thêm chút nữa đi... hơi thở anh làm tim em loạn nhịp rồi~' },
    { hero: 'Hôn sâu lên môi em một cái thay lời chào nhé?', other: 'Chỉ một cái thôi á? Đêm nay anh phải bù cho em gấp đôi đó~' },
    { hero: 'Ra ban công uống chút vang hay vào phòng khép rèm luôn?', other: 'Khép rèm đi anh, em chọn sẵn váy ren đen chờ anh từ nãy rồi~' },
    { hero: 'Đi tiệc với em ai cũng ngoái nhìn luôn.', other: 'Nhưng đêm nay em chỉ muốn thuộc về riêng mình anh thôi.' },
  ],
  career: [
    { hero: 'Nữ tổng tài tối nay cho phép anh ôm eo chiều chuộng nhé?', other: 'Tắt điện thoại đi anh, sau cánh cửa này em chỉ nghe mỗi lời anh thôi.' },
    { hero: 'Nụ hôn này thưởng cho ngày làm việc căng thẳng của em.', other: 'Hôn sâu thêm chút nữa đi anh... cả người em mềm nhũn trong tay anh rồi.' },
    { hero: 'Ngoài kia anh là doanh nhân, về nhà anh chỉ là của em.', other: 'Rót thêm ly vang rồi kéo em lại gần sát bên anh đi nào.' },
    { hero: 'Bể bơi đêm hay ánh nến trong phòng?', other: 'Cả hai đi anh — tối nay mình không ngủ sớm đâu nhé~' },
  ],
  emy: [
    { hero: 'Ôm eo em thế này cảm giác cả thế giới nhỏ lại vừa vòng tay.', other: 'Anh khéo làm tim em rung động quá... hôn lên cổ em thêm chút nữa đi~' },
    { hero: 'Vừa xinh vừa sắc sảo, anh lời nhất đời rồi.', other: 'Khéo nịnh thế, tối nay em thưởng riêng cho anh một đêm khó quên nhé~' },
    { hero: 'Ánh mắt em nhìn anh dưới ánh nến làm tim đập nhanh ghê.', other: 'Đừng chỉ nhìn nữa, lại gần ôm chặt lấy em đi anh!' },
    { hero: 'Có em đồng hành mọi kế hoạch đều sáng rõ.', other: 'Gác sổ sách lại đi anh, đêm nay chỉ có hai đứa mình thôi.' },
  ],
  khanhvy: [
    { hero: 'Tiếp viên VIP về nhà rồi — lại đây anh ôm eo nạp năng lượng nào.', other: 'Bay nửa vòng trái đất cũng chỉ mong được rúc vào ngực anh thế này thôi~' },
    { hero: 'Nụ hôn này bù cho những ngày anh nhớ em nhé Khánh Vy.', other: 'Hôn sâu thêm chút nữa đi anh... môi anh ngọt hơn cả champagne trên du thuyền đó~' },
    { hero: 'Tối nay mình ra ban công uống vang hay khép rèm luôn?', other: 'Khép rèm đi anh, em diện sẵn váy resort chờ anh chiều chuộng cả đêm rồi~' },
  ],
  ngochan: [
    { hero: 'Giọng hát em làm cả phòng trà say, còn tối nay anh muốn em say trong tay anh.', other: 'Anh nói nhỏ bên tai thế làm cả người em nóng ran rồi này... ôm chặt em đi~' },
    { hero: 'Hôn dọc bờ vai em thế này có làm ca sĩ mất tập trung không?', other: 'Ưm... em bỏ mic từ lâu rồi, đêm nay sân khấu chỉ có riêng anh thôi~' },
    { hero: 'Ánh mắt em nhìn anh dưới ánh nến nguy hiểm thật đấy Ngọc Hân.', other: 'Nguy hiểm thì anh có dám bước lại gần hôn em thêm cái nữa không nào?' },
  ],
  baongoc: [
    { hero: 'Tiểu thư tài phiệt tối nay cho phép anh ôm sát thế này à?', other: 'Với người khác em lạnh lùng, nhưng trong vòng tay anh em mềm nhũn hết rồi~' },
    { hero: 'Váy lụa ngọc trai của em đẹp quá — anh hôn lên cổ em một cái nhé?', other: 'Đừng chỉ hôn một cái anh... tắt đèn bể bơi rồi mình vào phòng đi~' },
    { hero: 'Ở bên Bảo Ngọc đúng là đỉnh cao của mọi giấc mơ.', other: 'Đêm nay còn dài lắm anh yêu, để em cho anh thấy thế nào là trọn vẹn~' },
  ],
  gentle: [
    { hero: 'Anh ôm eo từ phía sau thế này em có ngại không?', other: 'Hơi đỏ mặt chút xíu... nhưng vòng tay anh ấm quá, ôm em chặt hơn nữa nhé~' },
    { hero: 'Để anh hôn nhẹ lên môi em nhé Thảo Nhi.', other: 'Ưm... tim em đập thình thịch rồi này, anh hư quá đi!' },
    { hero: 'Về nhà thấy em là mọi mệt mỏi tan biến.', other: 'Em thắp nến thơm rồi, tối nay ở trọn trong phòng bên em nha anh.' },
    { hero: 'Tay em mềm và ấm thật đấy Thảo Nhi.', other: 'Chỉ cần được anh ôm sát thế này, đêm nào cũng thật ngọt ngào.' },
  ],
};

const PET_BANTER: Record<string, { hero: string; other: string }[]> = {
  cat: [
    { hero: 'Lại đây nào bé mèo, nằm lên đùi anh ngủ đi.', other: 'Meo~ rừ rừ... dụi đầu vào tay chủ!' },
    { hero: 'Hôm nay ở nhà có ngoan không đấy?', other: 'Meo meo! Cho bé thêm pate cá hồi đi~' },
  ],
  ragdoll: [
    { hero: 'Công chúa mắt xanh Ragdoll hôm nay mượt lông quá!', other: 'Mew~ thả lỏng cả người nằm gọn trong tay chủ!' },
    { hero: 'Vuốt cằm bé một cái nào tiểu thư Ragdoll.', other: 'Rừ rừ~ kêu êm ái đầy mãn nguyện!' },
  ],
  poodle: [
    { hero: 'Poodle nhỏ xíu lại đây anh bế nào!', other: 'Gâu ẳng! Nhảy tưng tưng đòi đi cà phê phố!' },
    { hero: 'Bắt tay ngoan nào bé Poodle nâu đỏ!', other: 'Gâu! Giơ chân nhỏ xíu chạm tay chủ cực nhanh!' },
  ],
  dog: [
    { hero: 'Corgi ngoan, ra công viên chạy vài vòng nhé!', other: 'Gâu gâu! Vẫy đuôi tít mù mừng chủ về!' },
    { hero: 'Bắt tay cái nào bạn nhỏ!', other: 'Gâu! Nhảy phốc lên liếm má anh!' },
  ],
  shiba: [
    { hero: 'Shiba mặt cười hôm nay trông hào hứng thế!', other: 'Gâu! Cười tít mắt xoay tròn đón chủ!' },
    { hero: 'Lên đồ đi dạo hồ cùng anh không Shiba?', other: 'Gâu gâu! Chạy thẳng ra cửa lấy dây dắt!' },
  ],
  golden: [
    { hero: 'Golden giỏi quá, lúc nào cũng đợi anh ngoài cửa.', other: 'Gâu âu~ Dụi mũi ấm áp vào lòng bàn tay chủ!' },
    { hero: 'Đi dạo hóng gió tối cùng anh không?', other: 'Gâu gâu! Chạy vòng quanh cực kỳ phấn khích!' },
  ],
  samoyed: [
    { hero: 'Đám mây trắng Samoyed lại đây anh ôm nào!', other: 'Gâu âu! Xù lông trắng muốt rúc vào người chủ!' },
    { hero: 'Đi dạo với Samoyed ai cũng xin chụp ảnh ké luôn.', other: 'Gâu gâu! Cười rạng rỡ vẫy đuôi bông xù!' },
  ],
};

export function pickPartnerInteraction(partnerId: string): { hero: string; other: string } {
  const list = PARTNER_BANTER[partnerId] || PARTNER_BANTER.gentle;
  return list[Math.floor(Math.random() * list.length)];
}

export function pickPetInteraction(petId: string): { hero: string; other: string } {
  const list = PET_BANTER[petId] || PET_BANTER.dog;
  return list[Math.floor(Math.random() * list.length)];
}

export interface StageViewModel {
  bgSrc: string;
  sceneCaption: string;
  season: SeasonInfo;
  chapter: string;
  moodLabel: string;
  heroAvatar: string;
  heroFullSprite: string;
  partnerFullSprite: string | null;
  partnerOutfitId: string;
  partnerOutfitName: string;
  coupleFullSprite: string | null;
  outfitName: string;
  outfitId: string;
  houseName: string;
  houseShortName: string;
  houseThumb: string;
  hasVehicle: boolean;
  carName: string;
  carShortName: string;
  carTierLabel: string;
  carVibe: string;
  carIsPrestige: boolean;
  carThumb: string;
  foodShort: string;
  leisureShort: string;
  careerTitle: string;
  careerSub: string;
  energyPct: number;
  needsFinanceAttention: boolean;
  financeLabel: string;
  activeHabits: string[];
  parents: {
    alive: boolean;
    needsCare: boolean;
    statusLine: string;
    detailLine: string;
  };
  partner: {
    profile: PartnerCandidateDef | null;
    status: GameState['partner']['status'];
    statusLine: string;
    vibeLine: string;
    quote: string;
  };
  pet: {
    owned: boolean;
    id: string;
    name: string;
    shortName: string;
    vibeLine: string;
    ambientBubble: string;
    spriteSrc: string;
    cropRegion: CropRegion;
  };
  friends: {
    vibeLine: string;
    detailLine: string;
  };
  latestMoment: string;
}

export function buildStageViewModel(state: GameState, sceneMode: SceneMode): StageViewModel {
  const house = getHouse(state);
  const car = getCar(state);
  const outfit = getOutfit(state);
  const partnerOutfit = getPartnerOutfit(state);
  const food = getFood(state);
  const leisure = getLeisure(state);
  const job = getJob(state);
  const team = getProjectTeam(state);
  const companyTier = getCompanyTier(state);
  const partnerProf = getPartnerProfile(state);
  const cycle = getCycle(state);
  const mood = getHeroMood(state);
  const season = getSeasonInfo(state.month);
  const financePulse = getQualitativeFinancePulse(state);
  const budget = getRoutineBudget(state);
  const r = state.routine;

  // Default 'auto' and 'home' always showcase the player's current House (with their Vehicle integrated in the scene)
  let bgSrc: string = ASSETS[house.bg];
  let sceneCaption = house.name;
  if (sceneMode === 'office') {
    bgSrc = ASSETS.bgOffice;
    sceneCaption = state.company ? state.company.name : team ? team.name : job.title;
  } else if (sceneMode === 'road') {
    bgSrc = ASSETS[car.img];
    sceneCaption = car.name;
  }

  const coupleSpriteMap: Record<string, string> = {
    gentle: ASSETS.spriteCoupleGentle,
    hotgirl: ASSETS.spriteCoupleHotgirl,
    career: ASSETS.spriteCoupleCareer,
    emy: ASSETS.spriteCoupleEmy,
  };
  const coupleFullSprite =
    state.partner.status !== 'single' && partnerProf
      ? coupleSpriteMap[partnerProf.id] || ASSETS.spriteCoupleGentle
      : null;
  const partnerFullSprite =
    state.partner.status !== 'single' && partnerProf
      ? PARTNER_OUTFIT_SPRITES[partnerOutfit.id] || ASSETS.spritePartnerRed
      : null;

  const petVisual = getPetVisual(state.pet?.id || 'dog');

  const activeHabits = [
    budget.workHours > 0 ? `${budget.workHours}g Làm việc` : null,
    r.gymHours > 0 ? `${r.gymHours}g Gym` : null,
    r.studyHours > 0 ? `${r.studyHours}g Tự học` : null,
    r.socialHours > 0 ? `${r.socialHours}g Cà phê` : null,
    r.familyHours > 0 ? `${r.familyHours}g Gia đình` : null,
    r.hustleHours > 0 ? `${r.hustleHours}g Làm thêm` : null,
  ].filter((x): x is string => Boolean(x));

  const parentsStatus = !state.parents.alive
    ? 'Mãi trong ký ức'
    : state.parents.health < 55
      ? 'Cần chăm sóc'
      : state.parents.bond >= 80
        ? 'Rất ấm áp'
        : 'Bình an';

  const parentsDetail = !state.parents.alive
    ? 'Yêu thương còn mãi'
    : state.parents.support > 0
      ? 'Đang phụng dưỡng đều'
      : 'Mong con về thăm';

  const partnerStatusLine =
    state.partner.status === 'married'
      ? 'Bạn đời · Vợ chồng'
      : state.partner.status === 'dating'
        ? 'Người yêu'
        : 'Đang độc thân';

  const partnerVibeLine =
    state.partner.status === 'single'
      ? 'Chạm để gặp gỡ'
      : state.partner.bond >= 85
        ? 'Nồng nhiệt · Say đắm'
        : state.partner.bond >= 60
          ? 'Ngọt ngào · Gắn bó'
          : 'Cần thêm buổi hẹn';

  const petVibe = !state.pet
    ? 'Đón thú cưng'
    : state.pet.bond >= 75
      ? 'Quấn chủ · Rất vui'
      : 'Mong được vuốt ve';

  const petAmbient = !state.pet
    ? 'Đón bé về nhà nhé!'
    : state.pet.id === 'cat' || state.pet.id === 'ragdoll'
      ? 'Meo~ dụi đầu vào anh!'
      : 'Gâu! Chơi với bé đi chủ!';

  const friendsVibe =
    state.friends.bond >= 75 ? 'Thân thiết' : state.friends.bond >= 45 ? 'Gắn kết' : 'Ít gặp gần đây';

  const careerTitle = state.company
    ? `${state.company.delegated ? 'Chủ tịch' : 'CEO'} ${state.company.name}`
    : job.title;
  const careerSub =
    state.company && companyTier
      ? state.company.delegated
        ? `CEO điều hành · Thụ động`
        : `${companyTier.staff.toLocaleString('vi-VN')} nhân sự`
      : team
        ? team.name
        : state.jobId === 'none'
          ? '0g làm việc · Hồi năng lượng'
          : cycle.label;

  const carShortMap: Record<string, string> = {
    bus: 'Xe buýt · Xe đạp',
    bike: 'Xe máy phổ thông',
    sh: 'Honda SH',
    sedan: 'SUV / Sedan sang',
    porsche: 'Porsche Panamera',
  };
  const carTierMap: Record<string, string> = {
    bus: 'Chạm để đổi xe mới',
    bike: 'Xe đi làm hàng ngày',
    sh: 'Phong cách · +Uy tín',
    sedan: 'Hạng sang · +Uy tín',
    porsche: 'Siêu xe · +Uy tín',
  };
  const houseShortMap: Record<string, string> = {
    rent_room: 'Phòng trọ ấm cúng',
    rent_apt: 'Studio ban công',
    own_apt: 'Chung cư 2PN',
    own_townhouse: 'Nhà phố rộng',
    own_villa: 'Biệt thự hồ bơi',
  };

  return {
    bgSrc,
    sceneCaption,
    season,
    chapter: getLifeChapter(state),
    moodLabel: mood.label,
    heroAvatar: ASSETS[outfit.avatarKey],
    heroFullSprite: HERO_OUTFIT_SPRITES[outfit.id] || ASSETS.spriteHeroFull,
    partnerFullSprite,
    partnerOutfitId: partnerOutfit.id,
    partnerOutfitName: partnerOutfit.name,
    coupleFullSprite,
    outfitName: outfit.name,
    outfitId: outfit.id,
    houseName: house.name,
    houseShortName: houseShortMap[house.id] || house.name,
    houseThumb: ASSETS[house.bg],
    hasVehicle: state.carId !== 'bus',
    carName: car.name,
    carShortName: carShortMap[car.id] || car.name,
    carTierLabel: carTierMap[car.id] || car.vibe,
    carVibe: car.vibe,
    carIsPrestige: ['sh', 'sedan', 'porsche'].includes(car.id),
    carThumb: ASSETS[car.img],
    foodShort: food.name.split('/')[0].trim(),
    leisureShort: leisure.name.split(',')[0].trim(),
    careerTitle,
    careerSub,
    energyPct: Math.min(100, Math.round((state.energy / Math.max(1, state.maxEnergy)) * 100)),
    needsFinanceAttention: financePulse.tone === 'rose' || financePulse.tone === 'amber',
    financeLabel: financePulse.label,
    activeHabits,
    parents: {
      alive: state.parents.alive,
      needsCare: state.parents.alive && state.parents.health < 55,
      statusLine: parentsStatus,
      detailLine: parentsDetail,
    },
    partner: {
      profile: partnerProf,
      status: state.partner.status,
      statusLine: partnerStatusLine,
      vibeLine: partnerVibeLine,
      quote: partnerProf?.quote || 'Một ánh nhìn cuốn hút có thể làm thay đổi cả nhịp sống của bạn.',
    },
    pet: {
      owned: Boolean(state.pet),
      id: state.pet?.id || '',
      name: state.pet ? state.pet.name : 'Chó / Mèo',
      shortName: state.pet ? state.pet.name.split(' ').slice(0, 2).join(' ') : 'Chó / Mèo',
      vibeLine: petVibe,
      ambientBubble: petAmbient,
      spriteSrc: petVisual.src,
      cropRegion: petVisual.cropRegion,
    },
    friends: {
      vibeLine: friendsVibe,
      detailLine: state.friends.network >= 25 ? 'Mạng lưới rộng mở' : 'Hội bạn thân thiết',
    },
    latestMoment: state.logs[0]?.text || 'Mọi khoảnh khắc hôm nay đều đáng trân quý.',
  };
}
