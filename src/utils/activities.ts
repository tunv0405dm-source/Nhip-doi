import { ASSETS } from '../data/catalogs';
import type {
  GameState,
  IncomingMessage,
  LifeEvent,
  PhoneInboxItem,
  WeekendOption,
} from '../types/game';
import { appendLog, clamp, formatMoney, getCycle, getPartnerProfile } from './engine';

function resolveEventAccent(category: string): PhoneInboxItem['accent'] {
  const lower = category.toLowerCase();
  if (lower.includes('tình cảm') || lower.includes('lãng mạn') || lower.includes('đồng hành')) {
    return 'rose';
  }
  if (lower.includes('cơ hội') || lower.includes('sự nghiệp') || lower.includes('thị trường')) {
    return 'emerald';
  }
  if (lower.includes('bạn bè') || lower.includes('thú cưng')) {
    return 'sky';
  }
  return 'amber';
}

export function lifeEventToInboxItem(event: LifeEvent, state: GameState): PhoneInboxItem {
  const parts = event.category.split('·').map((s) => s.trim());
  const sender = parts[1] || parts[0] || 'Tin mới';
  const tag = parts[0] || event.category;
  return {
    id: `evt-${event.id}-${state.totalMonths}`,
    kind: 'event',
    sender,
    tag,
    title: event.title,
    preview: event.title,
    body: event.desc,
    avatar: event.banner,
    banner: event.banner,
    lessonHint: event.lessonHint,
    accent: resolveEventAccent(event.category),
    receivedLabel: `T${state.month} · ${state.age}t`,
    event,
  };
}

export function incomingMessageToInboxItem(
  msg: IncomingMessage,
  state: GameState,
): PhoneInboxItem {
  return {
    id: `${msg.id}-${state.totalMonths}`,
    kind: 'message',
    sender: msg.sender,
    tag: msg.tag,
    title: msg.sender,
    preview: msg.preview,
    body: msg.body,
    avatar: msg.avatar,
    accent: msg.accent,
    receivedLabel: `T${state.month} · ${state.age}t`,
    message: msg,
  };
}

/**
 * Generates an Apple iOS-style incoming message delivered silently into the Smartphone inbox
 * so the main character stage stays serene and uninterrupted.
 */
export function generateIncomingMessage(state: GameState): IncomingMessage | null {
  if (state.totalMonths < 2 || Math.random() > 0.2) return null;

  const pool: IncomingMessage[] = [];
  const pProf = getPartnerProfile(state);
  const cycle = getCycle(state);

  // 1. Live Girlfriend Flirt / Sweet Text
  if (state.partner.status !== 'single' && pProf) {
    const flirtBody =
      pProf.id === 'hotgirl'
        ? 'Em mới thử xong chiếc váy lụa mới, tối nay anh qua đón em đi nghe nhạc sống nha? Không cho từ chối đâu đấy~'
        : pProf.id === 'khanhvy'
          ? 'Em vừa đáp chuyến bay từ Tokyo về, nhớ vòng tay anh quá! Tối nay ghé qua khui champagne với em nhé~'
          : pProf.id === 'ngochan'
            ? 'Show tối nay kết thúc sớm, em đang ở phòng trà trong bộ váy ren đen chờ anh tới đón đi ăn khuya này~'
            : pProf.id === 'baongoc'
              ? 'Biệt thự tối nay yên tĩnh lắm, bể bơi mở đèn rồi — anh ghé qua bơi đêm và uống vang cùng em đi~'
              : pProf.id === 'career'
                ? 'Em vừa chốt xong hợp đồng lớn! Tối nay ghé qua nhà em khui chai vang ăn mừng riêng hai đứa nhé?'
                : pProf.id === 'emy'
                  ? 'Em mới đọc xong báo cáo thị trường hay lắm, nhưng trước hết tối nay cho em ôm anh một cái thật lâu đã.'
                  : 'Em vừa thắp nến thơm và nấu món anh thích rồi, tối nay về sớm ôm em một cái thật chặt nha!';

    pool.push({
      id: `msg-partner-${state.totalMonths}`,
      sender: pProf.name,
      tag: state.partner.status === 'married' ? 'Vợ yêu' : 'Người thương',
      avatar: ASSETS[pProf.avatarKey],
      preview: flirtBody,
      body: flirtBody,
      accent: 'rose',
      choices: [
        {
          label: 'Qua ngay với em (Tặng bó hoa)',
          sublabel: 'Chi 1.5 tr · +10 Gắn kết · +7 Niềm vui',
          tone: 'primary',
          disabled: state.cash < 1.5,
          apply: (st) => {
            st.cash -= 1.5;
            st.partner.bond = clamp(st.partner.bond + 10, 0, 100);
            st.happy = clamp(st.happy + 7, 0, 100);
            appendLog(st, 'Tin nhắn', `Ghé qua gặp ${pProf.name} ngay trong tối kèm bó hoa bất ngờ.`, 'rose');
            return {
              speech: `${pProf.name} ôm chầm lấy bạn ngay lúc mở cửa — buổi tối ngọt lịm.`,
              fxText: `+10 Gắn kết · ${pProf.name}`,
              fxColor: '#fb7185',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Nhắn lời ngọt ngào & gọi video',
          sublabel: 'Miễn phí · +4 Gắn kết · +3 Niềm vui',
          tone: 'neutral',
          apply: (st) => {
            st.partner.bond = clamp(st.partner.bond + 4, 0, 100);
            st.happy = clamp(st.happy + 3, 0, 100);
            return {
              speech: `Gọi video cười nói cả tiếng với ${pProf.name} trước khi ngủ.`,
              fxText: '+4 Gắn kết',
              fxColor: '#f472b6',
              sound: 'tap',
            };
          },
        },
      ],
    });
  } else {
    // Single: intriguing message from a glamorous match / acquaintance
    pool.push({
      id: `msg-crush-${state.totalMonths}`,
      sender: 'Bảo Ngọc · Tiệc VIP',
      tag: 'Tin nhắn mới',
      avatar: ASSETS.charBaoNgoc,
      preview: 'Hôm trước thấy anh nói chuyện rất có gu, cuối tuần rảnh đi uống vang không anh?',
      body: 'Hôm trước thấy anh chia sẻ rất có chiều sâu và phong thái cuốn hút, cuối tuần này anh có rảnh hẹn riêng không?',
      accent: 'rose',
      choices: [
        {
          label: 'Mở danh bạ Người thương ngay',
          sublabel: '+3 Uy tín · +3 Niềm vui · Xem 7 bóng hồng',
          tone: 'primary',
          apply: (st) => {
            st.rep = clamp(st.rep + 3, 0, 100);
            st.happy = clamp(st.happy + 3, 0, 100);
            return {
              speech: 'Sức hút cá nhân đang tăng lên rõ rệt — mở danh bạ xem ai đang chờ bạn nhé!',
              fxText: '+3 Uy tín · Hẹn hò',
              fxColor: '#fb7185',
              sound: 'tap',
              openDrawer: 'relationships',
            };
          },
        },
        {
          label: 'Cảm ơn lịch sự, tập trung sự nghiệp',
          sublabel: '+2 Học vấn · +2 Tài chính',
          tone: 'neutral',
          apply: (st) => {
            st.skills.edu = clamp(st.skills.edu + 2, 0, 100);
            st.skills.fin = clamp(st.skills.fin + 2, 0, 100);
            return {
              speech: 'Xây nền tảng vững vàng trước, hoa thơm bướm sẽ tự tìm đến.',
              fxText: '+2 Kỹ năng',
              fxColor: '#38bdf8',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // 2. Parents warm check-in
  if (state.parents.alive) {
    pool.push({
      id: `msg-parents-${state.totalMonths}`,
      sender: 'Mẹ',
      tag: 'Gia đình',
      avatar: ASSETS.charParents,
      preview: 'Con dạo này ăn uống có đủ bữa không? Cuối tuần rảnh về nhà ăn cơm mẹ nấu nhé.',
      body: 'Con dạo này làm việc có mệt không? Mẹ mới mua ít hoa quả ngon, cuối tuần rảnh về nhà ăn bữa cơm ấm cúng nhé.',
      accent: 'amber',
      choices: [
        {
          label: 'Về ăn cơm & biếu thêm 3 tr',
          sublabel: 'Chi 3 tr · +8 Gắn kết · +5 Sức khỏe Bố Mẹ · +5 Niềm vui',
          tone: 'primary',
          disabled: state.cash < 3,
          apply: (st) => {
            st.cash -= 3;
            st.parents.bond = clamp(st.parents.bond + 8, 0, 100);
            st.parents.health = clamp(st.parents.health + 5, 0, 100);
            st.happy = clamp(st.happy + 5, 0, 100);
            st.health = clamp(st.health + 3, 0, 100);
            appendLog(st, 'Gia đình', 'Về ăn cơm cùng bố mẹ và biếu thêm tiền mua đồ bổ.', 'emerald');
            return {
              speech: 'Bữa cơm nhà mẹ nấu lúc nào cũng làm mình thấy bình yên nhất.',
              fxText: '+8 Gắn kết Bố Mẹ',
              fxColor: '#f3d48c',
              sound: 'levelup',
            };
          },
        },
        {
          label: 'Gọi điện hỏi thăm thật lâu',
          sublabel: 'Miễn phí · +4 Gắn kết · +3 Niềm vui',
          tone: 'neutral',
          apply: (st) => {
            st.parents.bond = clamp(st.parents.bond + 4, 0, 100);
            st.happy = clamp(st.happy + 3, 0, 100);
            return {
              speech: 'Nghe giọng bố mẹ cười vui qua điện thoại, mọi áp lực nhẹ hẳn.',
              fxText: '+4 Gắn kết',
              fxColor: '#f3d48c',
              sound: 'tap',
            };
          },
        },
      ],
    });
  }

  // 3. Live Market Alert from Finance App
  const stockDeltaPct = Math.round(
    ((state.market.stock.price - state.market.stock.prev) / Math.max(1, state.market.stock.prev)) *
      100,
  );
  const cryptoDeltaPct = Math.round(
    ((state.market.crypto.price - state.market.crypto.prev) / Math.max(1, state.market.crypto.prev)) *
      100,
  );
  const marketAlertText =
    cryptoDeltaPct <= -8
      ? `Crypto vừa lao dốc ${cryptoDeltaPct}% xuống ${formatMoney(state.market.crypto.price)}! Thị trường đang cực kỳ hoảng loạn.`
      : stockDeltaPct <= -4
        ? `Quỹ VN30 vừa chiết khấu ${stockDeltaPct}% (${formatMoney(state.market.stock.price)}/lô) trong nhịp ${cycle.label}.`
        : `Chu kỳ ${cycle.label}: Vàng đang ở ${formatMoney(state.market.gold.price)}/lượng, VN30 ở ${formatMoney(state.market.stock.price)}.`;

  pool.push({
    id: `msg-market-${state.totalMonths}`,
    sender: 'Bản tin Thị trường',
    tag: 'Tài chính',
    avatar: ASSETS.bgOffice,
    preview: marketAlertText,
    body: `${marketAlertText} Bạn có muốn mở Sổ Tài Chính xem cơ hội phân bổ tài sản ngay không?`,
    accent: 'sky',
    choices: [
      {
        label: 'Mở Sổ Tài Chính xem ngay',
        sublabel: '+1 Tài chính · Kiểm tra danh mục đầu tư',
        tone: 'primary',
        apply: (st) => {
          st.skills.fin = clamp(st.skills.fin + 1, 0, 100);
          return {
            speech: 'Theo dõi sát nhịp thị trường giúp bạn đi trước đám đông một bước.',
            fxText: '+1 Tài chính',
            fxColor: '#38bdf8',
            sound: 'tap',
            openDrawer: 'finance',
          };
        },
      },
      {
        label: 'Đọc lướt & giữ kỷ luật dài hạn',
        sublabel: '+2 Bình tĩnh · Không FOMO',
        tone: 'neutral',
        apply: (st) => {
          st.happy = clamp(st.happy + 2, 0, 100);
          return {
            speech: 'Đầu tư thông minh là không để biến động ngắn hạn làm rối tâm trí.',
            fxText: 'Giữ kỷ luật',
            fxColor: '#34d399',
            sound: 'tap',
          };
        },
      },
    ],
  });

  // 4. Friend Tip / Mini Side-Hustle Opportunity
  pool.push({
    id: `msg-friend-gig-${state.totalMonths}`,
    sender: 'Hội Bạn Thân',
    tag: 'Cơ hội nhanh',
    avatar: ASSETS.heroStreet,
    preview: 'Ê có kèo tư vấn / chạy sự kiện cuối tuần trả nóng 8 triệu, ông nhận không?',
    body: 'Bạn thân vừa giới thiệu một kèo làm nhanh cuối tuần trả công 8 triệu tiền tươi, chỉ mất chút năng lượng.',
    accent: 'emerald',
    choices: [
      {
        label: 'Chốt kèo kiếm thêm ngay',
        sublabel: '+8 tr tiền mặt · +2 Marketing · -14 Năng lượng',
        tone: 'primary',
        disabled: state.energy < 14,
        apply: (st) => {
          st.cash += 8;
          st.energy = clamp(st.energy - 14, 0, st.maxEnergy);
          st.skills.mkt = clamp(st.skills.mkt + 2, 0, 100);
          st.friends.bond = clamp(st.friends.bond + 4, 0, 100);
          appendLog(st, 'Kèo nhanh', 'Nhận kèo cuối tuần qua bạn thân giới thiệu, thu về +8 tr.', 'emerald');
          return {
            speech: 'Mối quan hệ chất lượng luôn mang lại những cơ hội kiếm tiền bất ngờ!',
            fxText: '+8 tr · Kèo cuối tuần',
            fxColor: '#34d399',
            sound: 'coin',
          };
        },
      },
      {
        label: 'Nhường bạn & rủ đi cà phê nhẹ',
        sublabel: '+5 Gắn kết bạn bè · +4 Niềm vui',
        tone: 'neutral',
        apply: (st) => {
          st.friends.bond = clamp(st.friends.bond + 5, 0, 100);
          st.happy = clamp(st.happy + 4, 0, 100);
          return {
            speech: 'Nhường cơ hội cho anh em, đổi lại một buổi cà phê rôm rả cuối tuần.',
            fxText: '+5 Thân thiết',
            fxColor: '#38bdf8',
            sound: 'tap',
          };
        },
      },
    ],
  });

  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Generates 3 fresh interactive Weekend Activity cards tailored to the player's current life.
 */
export function buildWeekendDeck(state: GameState): WeekendOption[] {
  const pProf = getPartnerProfile(state);
  const all: WeekendOption[] = [];

  // 1. Romantic Surprise (if dating/married) or Rooftop Mixer (if single)
  if (state.partner.status !== 'single' && pProf) {
    all.push({
      id: 'wk-romance-drive',
      title: `Hẹn hò bí mật cùng ${pProf.name}`,
      tag: 'Lãng mạn',
      desc: `Lên kế hoạch một buổi tối bất ngờ đúng gu của ${pProf.name}, thắp lửa tình cảm cực mạnh.`,
      cost: 4,
      energy: 10,
      rewardHint: '+14 Gắn kết · +10 Niềm vui · +3 Uy tín',
      accent: 'rose',
      apply: (st) => {
        st.cash -= 4;
        st.energy = clamp(st.energy - 10, 0, st.maxEnergy);
        st.partner.bond = clamp(st.partner.bond + 14, 0, 100);
        st.happy = clamp(st.happy + 10, 0, 100);
        st.rep = clamp(st.rep + 3, 0, 100);
        appendLog(st, 'Cuối tuần', `Tổ chức buổi hẹn bí mật cực ngọt cùng ${pProf.name}.`, 'rose');
        return {
          headline: `Đêm hẹn hò khiến ${pProf.name} rung động!`,
          story: `${pProf.name} tựa vào vai bạn suốt buổi tối và bảo chưa từng thấy ai tinh tế như bạn.`,
          fxText: `+14 Gắn kết · ${pProf.name}`,
          fxColor: '#fb7185',
          sound: 'levelup',
        };
      },
    });
  } else {
    all.push({
      id: 'wk-rooftop-mixer',
      title: 'Tiệc Rooftop & Kết nối giới trẻ thành đạt',
      tag: 'Phong cách',
      desc: 'Lên đồ thật bảnh, gặp gỡ những người thú vị và mở rộng mạng lưới đối tác tiềm năng.',
      cost: 3,
      energy: 12,
      rewardHint: '+5 Uy tín · +6 Đối tác · +4 Niềm vui',
      accent: 'rose',
      apply: (st) => {
        st.cash -= 3;
        st.energy = clamp(st.energy - 12, 0, st.maxEnergy);
        st.rep = clamp(st.rep + 5, 0, 100);
        st.friends.network += 6;
        st.happy = clamp(st.happy + 4, 0, 100);
        appendLog(st, 'Cuối tuần', 'Tham dự tiệc Rooftop, ghi điểm mạnh về phong thái và đối tác.', 'amber');
        return {
          headline: 'Tỏa sáng ở buổi tiệc tối!',
          story: 'Nhiều người chủ động xin liên hệ — uy tín cá nhân và sức hút của bạn tăng rõ rệt.',
          fxText: '+5 Uy tín · +6 Đối tác',
          fxColor: '#f472b6',
          sound: 'levelup',
        };
      },
    });
  }

  // 2. High-thrill Antique / Sneaker / Watch Flip (Risk & Reward!)
  all.push({
    id: 'wk-auction-flip',
    title: 'Săn kèo đấu giá & lướt hàng sưu tầm',
    tag: 'Thử vận nhạy bén',
    desc: 'Bỏ 12 tr săn món đồ sưu tầm hiếm ở phiên đấu giá cuối tuần — kỹ năng Tài chính càng cao càng dễ thắng đậm!',
    cost: 12,
    energy: 12,
    rewardHint: 'Cơ hội lời +18 đến +35 tr · +3 Tài chính',
    accent: 'amber',
    apply: (st) => {
      st.energy = clamp(st.energy - 12, 0, st.maxEnergy);
      st.skills.fin = clamp(st.skills.fin + 3, 0, 100);
      const winChance = clamp(0.45 + st.skills.fin * 0.0045, 0.45, 0.88);
      if (Math.random() < winChance) {
        const profit = 18 + Math.floor(Math.random() * 18);
        st.cash += profit;
        st.happy = clamp(st.happy + 8, 0, 100);
        st.rep = clamp(st.rep + 3, 0, 100);
        appendLog(st, 'Săn kèo', `Chốt lời ngoạn mục phiên đấu giá cuối tuần (+${profit} tr)!`, 'emerald');
        return {
          headline: `Trúng đậm +${profit} triệu!`,
          story: 'Con mắt định giá sắc bén giúp bạn sang tay ngay trong ngày với biên lợi nhuận cực đẹp.',
          fxText: `+${profit} tr · Định giá chuẩn`,
          fxColor: '#34d399',
          sound: 'levelup',
        };
      }
      st.cash -= 6;
      appendLog(st, 'Săn kèo', 'Đấu giá hớ nhẹ cuối tuần (-6 tr), rút ra bài học thẩm định kỹ hơn.', 'amber');
      return {
        headline: 'Hụt kèo nhẹ (-6 triệu)',
        story: 'Món đồ bị đẩy giá cao hơn thực tế — bù lại bạn học thêm kinh nghiệm đọc tâm lý đám đông (+3 Tài chính).',
        fxText: '-6 tr · +3 Tài chính',
        fxColor: '#fbbf24',
        sound: 'warn',
      };
    },
  });

  // 3. Pet Park Viral Day (if owns pet) OR Wellness Run & Sauna
  if (state.pet) {
    const petName = state.pet.name;
    all.push({
      id: 'wk-pet-park',
      title: `Dẫn ${petName} đi dạo công viên & chụp ảnh`,
      tag: 'Thú cưng',
      desc: 'Buổi sáng nắng đẹp chơi đùa ngoài trời — biết đâu bé cưng lại lọt ống kính nhãn hàng!',
      cost: 0.5,
      energy: 8,
      rewardHint: '+12 Gắn kết thú cưng · +8 Sức khỏe · Cơ hội thưởng viral',
      accent: 'emerald',
      apply: (st) => {
        st.cash -= 0.5;
        st.energy = clamp(st.energy - 8, 0, st.maxEnergy);
        if (st.pet) st.pet.bond = clamp(st.pet.bond + 12, 0, 100);
        st.health = clamp(st.health + 8, 0, 100);
        st.happy = clamp(st.happy + 8, 0, 100);
        const viral = Math.random() < 0.38;
        if (viral) {
          st.cash += 7;
          st.rep = clamp(st.rep + 3, 0, 100);
          appendLog(st, 'Thú cưng', `${petName} gây sốt mạng xã hội ở công viên, được tặng thưởng +7 tr!`, 'emerald');
          return {
            headline: `${petName} bất ngờ lên xu hướng (+7 tr)!`,
            story: 'Clip siêu đáng yêu của bé thu hút hàng trăm nghìn lượt tim và một shop thú cưng mời hợp tác ngay!',
            fxText: '+7 tr · Thú cưng Viral!',
            fxColor: '#34d399',
            sound: 'levelup',
          };
        }
        return {
          headline: `Buổi sáng tràn đầy năng lượng cùng ${petName}`,
          story: 'Chạy bộ dưới nắng sớm giúp cả chủ lẫn bé cưng khỏe khoắn và vui vẻ hẳn lên.',
          fxText: '+8 Sức khỏe · +8 Niềm vui',
          fxColor: '#34d399',
          sound: 'tap',
        };
      },
    });
  } else {
    all.push({
      id: 'wk-wellness-retreat',
      title: 'Chạy bộ Hồ Tây & Xông hơi phục hồi',
      tag: 'Tái tạo năng lượng',
      desc: 'Tạm gác điện thoại một ngày để hồi phục toàn diện cả thể chất lẫn sự minh mẫn.',
      cost: 1.5,
      energy: 0,
      rewardHint: '+12 Sức khỏe · +10 Niềm vui · +18 Năng lượng',
      accent: 'emerald',
      apply: (st) => {
        st.cash -= 1.5;
        st.health = clamp(st.health + 12, 0, 100);
        st.happy = clamp(st.happy + 10, 0, 100);
        st.energy = clamp(st.energy + 18, 0, st.maxEnergy);
        return {
          headline: 'Cơ thể nhẹ bẫng, đầu óc sáng bừng!',
          story: 'Một buổi sáng vận động và thư giãn chất lượng mang lại hiệu suất gấp đôi cho cả tháng tới.',
          fxText: '+12 Khỏe · +18 Lực',
          fxColor: '#34d399',
          sound: 'levelup',
        };
      },
    });
  }

  // 4. Coffee with Veteran Mentor / Angel Investor
  all.push({
    id: 'wk-mentor-coffee',
    title: 'Cà phê riêng với Đàn anh / Chuyên gia Đầu tư',
    tag: 'Tư duy tinh hoa',
    desc: 'Mời một người đi trước thành công đi cà phê để nghe góc nhìn thực chiến về tài chính và quản trị.',
    cost: 2,
    energy: 10,
    rewardHint: '+5 Tài chính · +5 Quản trị · +4 Uy tín',
    accent: 'sky',
    apply: (st) => {
      st.cash -= 2;
      st.energy = clamp(st.energy - 10, 0, st.maxEnergy);
      st.skills.fin = clamp(st.skills.fin + 5, 0, 100);
      st.skills.mgmt = clamp(st.skills.mgmt + 5, 0, 100);
      st.rep = clamp(st.rep + 4, 0, 100);
      appendLog(st, 'Học hỏi', 'Trò chuyện sâu với đàn anh thành đạt, mở mang tư duy tài chính và quản trị.', 'sky');
      return {
        headline: 'Một buổi cà phê đáng giá cả năm tự mò mẫm!',
        story: 'Bạn nắm rõ thêm nguyên tắc giữ tiền, đọc chu kỳ và cách xây dựng đội ngũ bền vững.',
        fxText: '+5 Tài chính · +5 Quản trị',
        fxColor: '#38bdf8',
        sound: 'levelup',
      };
    },
  });

  // Return 3 diverse picks cleanly (always include the first romantic/social + auction + rotate wellness/mentor)
  const rotateLast = (state.totalMonths + state.weekendActionsUsed) % 2 === 0 ? all[2] : all[3];
  return [all[0], all[1], rotateLast];
}
