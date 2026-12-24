/* ==========================================================================
   Couple Room Engine v5 — 2K Retina Room, Realistic Isometric TV/PC Screens,
   Shared PC BGM Studio, Real-Time TV Arcade (Gomoku / Volleyball / Quoridor),
   Activity Status Behaviors (Rest/Study/Workout/Eat), Bed Sitting & Partner Grab
   ========================================================================== */

(() => {
  'use strict';

  // Universal Canvas roundRect Fallback for Legacy Mobile WebViews (Zero runtime TypeError!)
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      const rVal = Array.isArray(radii) ? Number(radii[0] || 0) : Number(radii || 0);
      const r = Math.max(0, Math.min(rVal, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }
  const sharedUtf8Decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

  // --------------------------------------------------------------------------
  // 1. Constants, Metadata & Pixel-Verified Isometric Room Geometry (809x711 UV)
  // --------------------------------------------------------------------------
  const KMA_AUTH_KEY = '2WHPjj_CTyOhz44_wl8j4A';

  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  const ROOM_NATIVE_W = 809;
  const ROOM_NATIVE_H = 711;

  const OUTFIT_KEYS = ['daily', 'pajama', 'hoodie', 'date', 'school', 'resort', 'hanbok', 'wedding'];
  const SIX_POSE_OUTFITS = new Set(['school', 'resort', 'hanbok', 'wedding']);
  const OUTFIT_META = {
    daily:   { chip: '데일리룩',   title: '데일리 시그니처' },
    pajama:  { chip: '체크 파자마', title: '포근 체크 파자마' },
    hoodie:  { chip: '커플 후드',   title: '스트릿 커플 후드' },
    date:    { chip: '데이트 코트', title: '로맨틱 데이트 코트' },
    school:  { chip: '프레피 교복', title: '하이틴 프레피 교복' },
    resort:  { chip: '바캉스룩',   title: '트로피컬 바캉스룩' },
    hanbok:  { chip: '파스텔 한복', title: '로맨틱 파스텔 한복' },
    wedding: { chip: '웨딩·턱시도', title: '기념일 드레스 & 턱시도' }
  };

  const ACC_META = {
    none: '없음',
    ribbon: '리본 핀',
    cat: '고양이 귀',
    bunny: '토끼 머리띠',
    flower: '벚꽃 핀',
    crown: '미니 왕관',
    glasses: '동글 안경',
    sunglasses: '바캉스 선글라스',
    beret: '감성 베레모',
    halo: '천사 링'
  };

  const STATUS_META = {
    none:    { badge: '',          title: '자유 상태', spotU: null,  spotV: null },
    rest:    { badge: '☕ 휴식 중', title: '휴식 중',   spotU: 0.492, spotV: 0.642 },
    study:   { badge: '📚 공부 중', title: '공부 중',   spotU: 0.412, spotV: 0.562 },
    workout: { badge: '💪 운동 중', title: '운동 중',   spotU: 0.518, spotV: 0.616 },
    eat:     { badge: '🍽️ 식사 중', title: '식사 중',   spotU: 0.376, spotV: 0.636 }
  };

  const COMBINED_INTERACTIONS = new Set(['hug', 'kiss', 'pat', 'shower']);

  const EMOTE_META = {
    love:   { label: '· 🥰 설렘',   sfx: 'love' },
    kiss:   { label: '· 😘 뽀뽀',   sfx: 'kiss' },
    cry:    { label: '· 🥺 울먹',   sfx: 'bubble' },
    laugh:  { label: '· 🤣 빵터짐', sfx: 'bubble' },
    sleepy: { label: '· 💤 꾸벅',   sfx: 'switch' },
    pout:   { label: '· 😤 흥!',    sfx: 'bubble' }
  };

  function detectEmoteFromText(raw) {
    if (!raw) return '';
    const s = String(raw);
    if (/😘|😗|😙|😚|💋|쪽|뽀뽀/.test(s)) return 'kiss';
    if (/😤|😠|😡|😒|🙄|삐졌|삐짐|흥|칫|미워/.test(s)) return 'pout';
    if (/🥺|😢|😭|😥|🥲|😿|ㅠ|ㅜ|보고\s*싶|슬퍼|서운/.test(s)) return 'cry';
    if (/🤣|😂|😆|😄|😁|😝|ㅋㅋ|ㅎㅎ|하하|웃겨/.test(s)) return 'laugh';
    if (/💤|😴|🥱|😪|졸려|피곤|잘\s*자|자자/.test(s)) return 'sleepy';
    if (/❤️|🧡|💛|💚|💙|💜|🩷|💖|💗|💓|💕|💞|💘|🥰|😍|🫶|♥|♡|사랑|좋아해|설레/.test(s)) return 'love';
    return '';
  }

  const FLOOR_POLY = [
    { u: 0.5147, v: 0.4572 },
    { u: 0.5894, v: 0.5074 },
    { u: 0.5926, v: 0.5528 },
    { u: 0.7176, v: 0.6322 },
    { u: 0.7849, v: 0.6532 },
    { u: 0.8750, v: 0.6780 },
    { u: 0.8350, v: 0.7350 },
    { u: 0.7923, v: 0.7180 },
    { u: 0.6428, v: 0.6322 },
    { u: 0.4324, v: 0.7423 },
    { u: 0.3758, v: 0.7618 },
    { u: 0.3363, v: 0.6937 },
    { u: 0.2850, v: 0.6050 },
    { u: 0.3350, v: 0.5700 },
    { u: 0.4143, v: 0.5236 },
    { u: 0.4378, v: 0.5025 }
  ];

  const CHAIR_BACKREST_POLY = [
    { u: 0.362, v: 0.432 },
    { u: 0.406, v: 0.406 },
    { u: 0.406, v: 0.516 },
    { u: 0.354, v: 0.534 }
  ];

  // Pixel-verified exact inner screen bezel quads (0.00px bleed!)
  const TV_SCREEN_QUAD = [
    { u: 0.7045, v: 0.3785 }, // TL
    { u: 0.7985, v: 0.4370 }, // TR
    { u: 0.7985, v: 0.5045 }, // BR
    { u: 0.7045, v: 0.4460 }  // BL
  ];

  const MON_LEFT_QUAD = [
    { u: 0.2400, v: 0.3510 },
    { u: 0.2580, v: 0.3220 },
    { u: 0.2580, v: 0.3860 },
    { u: 0.2400, v: 0.4150 }
  ];

  const MON_CENTER_QUAD = [
    { u: 0.2615, v: 0.3195 },
    { u: 0.3295, v: 0.2880 },
    { u: 0.3295, v: 0.3500 },
    { u: 0.2615, v: 0.3820 }
  ];

  const MON_RIGHT_QUAD = [
    { u: 0.3330, v: 0.2880 },
    { u: 0.3660, v: 0.2835 },
    { u: 0.3660, v: 0.3390 },
    { u: 0.3330, v: 0.3470 }
  ];

  const MIDDLE_DOOR_WALK = { u: 0.560, v: 0.484 };

  const BED_SIT_SPOTS = {
    sit_bed_1: { id: 'sit_bed_1', walkU: 0.495, walkV: 0.708, seatU: 0.572, seatV: 0.734, pose: 'sit_bed_1', facing: -1 },
    sit_bed_2: { id: 'sit_bed_2', walkU: 0.562, walkV: 0.668, seatU: 0.648, seatV: 0.694, pose: 'sit_bed_2', facing: -1 }
  };

  const HOTSPOTS = [
    {
      id: 'pc_desk',
      label: '🎵 컴퓨터 · 함께 음악 듣기',
      hitU: 0.305, hitV: 0.342, hitR: 0.062
    },
    {
      id: 'gaming_chair',
      label: '책상 의자에 앉기',
      hitU: 0.356, hitV: 0.495, hitR: 0.055,
      walkU: 0.378, walkV: 0.552,
      seatU: 0.358, seatV: 0.562,
      pose: 'sit_chair', facing: -1
    },
    {
      id: 'bed_1',
      label: '침대 (걸터앉기 / 눕기)',
      hitU: 0.485, hitV: 0.728, hitR: 0.076,
      walkU: 0.455, walkV: 0.725,
      seatU: 0.526, seatV: 0.714,
      pose: 'sleep_1', facing: 1
    },
    {
      id: 'bed_2',
      label: '침대 (걸터앉기 / 눕기)',
      hitU: 0.595, hitV: 0.735, hitR: 0.088,
      walkU: 0.555, walkV: 0.688,
      seatU: 0.588, seatV: 0.754,
      pose: 'sleep_2', facing: 1
    },
    {
      id: 'middle_door',
      label: '중문 (외출 / 세면실)',
      hitU: 0.560, hitV: 0.385, hitR: 0.066,
      walkU: MIDDLE_DOOR_WALK.u, walkV: MIDDLE_DOOR_WALK.v,
      seatU: 0.562, seatV: 0.472
    },
    {
      id: 'fridge',
      label: '냉장고 포스트잇 메모',
      hitU: 0.472, hitV: 0.380, hitR: 0.048
    },
    {
      id: 'sketch_table',
      label: '🎨 원목 테이블 · 커플 도화지 낙서장 열기',
      hitU: 0.266, hitV: 0.588, hitR: 0.036
    },
    {
      id: 'floor_lamp',
      label: '🕯️ 스탠드 노란 무드등 켜기/끄기',
      hitU: 0.648, hitV: 0.415, hitR: 0.044
    },
    {
      id: 'tv_switch',
      label: '📺 TV · 미니게임 & 유튜브 같이보기',
      hitU: 0.752, hitV: 0.445, hitR: 0.062
    }
  ];

  // --------------------------------------------------------------------------
  // 2. State Management
  // --------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  const initialRoom = (urlParams.get('room') || localStorage.getItem('couple_room_code') || 'couple-home')
    .trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'couple-home';
  localStorage.setItem('couple_room_code', initialRoom);

  const explicitUrlRole = urlParams.get('role');
  const savedTabRole = sessionStorage.getItem('couple_tab_role_' + initialRoom);
  const savedLocalRole = localStorage.getItem('couple_my_role_' + initialRoom) || localStorage.getItem('couple_my_role');
  const hasExplicitRole = Boolean(explicitUrlRole || savedTabRole);

  const clientSessionId = sessionStorage.getItem('couple_client_sid') || ('s_' + Math.random().toString(36).slice(2, 10));
  sessionStorage.setItem('couple_client_sid', clientSessionId);

  function validOutfit(v) { return OUTFIT_META[v] ? v : 'daily'; }
  function validAcc(v) { return ACC_META[v] ? v : 'none'; }
  function validStatus(v) { return STATUS_META[v] ? v : 'none'; }

  let state = null;
  function roomKey(k) {
    return `couple_${k}_${state ? state.roomCode : initialRoom}`;
  }

  const bootstrapGirlName = urlParams.get('gn') || localStorage.getItem(`couple_name_girl_${initialRoom}`) || localStorage.getItem('couple_name_girl') || '예솔';
  const bootstrapBoyName = urlParams.get('bn') || localStorage.getItem(`couple_name_boy_${initialRoom}`) || localStorage.getItem('couple_name_boy') || '용관';
  const bootstrapAnniv = urlParams.get('ad') || localStorage.getItem(`couple_anniv_${initialRoom}`) || localStorage.getItem('couple_anniv_date') || getOffsetDateString(-100);
  const bootstrapOutfitGirl = validOutfit(urlParams.get('og') || localStorage.getItem(`couple_outfit_girl_${initialRoom}`) || 'daily');
  const bootstrapOutfitBoy = validOutfit(urlParams.get('ob') || localStorage.getItem(`couple_outfit_boy_${initialRoom}`) || 'daily');
  const bootstrapAccGirl = validAcc(localStorage.getItem(`couple_acc_girl_${initialRoom}`) || 'none');
  const bootstrapAccBoy = validAcc(localStorage.getItem(`couple_acc_boy_${initialRoom}`) || 'none');
  const initialMetaTs = Number(localStorage.getItem(`couple_meta_ts_${initialRoom}`) || (urlParams.get('gn') ? 1 : 0));

  function makeCharState(role, u, v, facing) {
    return {
      role,
      u, v,
      targetU: u, targetV: v,
      facing,
      pose: 'idle', // 'idle' | 'walk' | 'sit_chair' | 'sit_bed_1' | 'sit_bed_2' | 'sleep_1' | 'sleep_2' | 'bath' | 'out'
      activity: 'none', // 'none' | 'rest' | 'study' | 'workout' | 'eat'
      activitySince: 0,
      emote: '', // '' | 'love' | 'kiss' | 'cry' | 'laugh' | 'sleepy' | 'pout'
      emoteUntil: 0,
      grabbedBy: '', // '' | 'girl' | 'boy'
      grabTilt: 0,
      grabPrevU: u,
      inRoom: true,
      walkPhase: 0,
      pendingSpot: null,
      pendingCoupleAction: null,
      bubbleText: '',
      bubblePinned: false,
      bubbleExpiresAt: 0,
      bubbleId: '',
      typingUntil: 0,
      hopOffset: 0,
      hopVel: 0,
      iceVx: 0,
      iceVy: 0,
      _moveBlend: 0,
      _turnScaleX: 1,
      _lastFacing: facing,
      _landSquash: 0,
      animalForm: false, // boy -> Fennec Fox (사막여우), girl -> White Bunny (흰토끼)
      mountId: '',       // '' | 12 pure mounts ('robot', 'dragon', 'firedragon', 'sword', 'car', 'tiger', 'unicorn', 'scooter', 'moon', 'cloud', 'chick', 'capybara')
      shashasakOn: false,          // Independent ON/OFF: works while walking on foot AND while riding any mount!
      shashasakStyle: 'lightning', // 'lightning' | 'sakura' | 'aurora' | 'flame' | 'wind'
      heldProp: '',                // '' | 'marshmallow' | 'champagne' | 'cocktail' | 'cocoa' | 'matcha' | 'popcorn' | 'tanghulu' | 'crepe' | 'plushie' | 'lantern'
      heldPropUntil: 0,
      lastActiveAt: 0,
      sessionId: ''
    };
  }

  state = {
    roomCode: initialRoom,
    myRole: (explicitUrlRole || savedTabRole || savedLocalRole) === 'boy' ? 'boy' : 'girl',
    roleLockedByUser: hasExplicitRole,
    metaUpdatedAt: initialMetaTs,

    soundEnabled: localStorage.getItem('couple_sound') !== 'off',
    aiCompanion: localStorage.getItem('couple_ai_companion') !== 'off',
    lighting: localStorage.getItem('couple_lighting') || 'day',
    lampOn: true,
    warmMoodOn: localStorage.getItem('couple_warm_mood') === '1',
    warmMoodIntensity: Math.max(0.2, Math.min(1, Number(localStorage.getItem('couple_warm_int') || '0.82') || 0.82)),
    roomBrightness: Math.max(0, Math.min(100, Number(localStorage.getItem('couple_room_bright') ?? '100'))),
    tvOn: false,
    pcOn: true,
    loveScore: 45,

    names: { girl: bootstrapGirlName, boy: bootstrapBoyName },
    annivDate: bootstrapAnniv,

    wardrobeScope: 'couple',
    outfits: { girl: bootstrapOutfitGirl, boy: bootstrapOutfitBoy },
    accessories: { girl: bootstrapAccGirl, boy: bootstrapAccBoy },

    characters: {
      girl: makeCharState('girl', 0.475, 0.608, 1),
      boy: makeCharState('boy', 0.575, 0.585, -1)
    },

    grabSession: {
      active: false,
      clickToDrop: false,
      lastBroadcastAt: 0
    },

    activeInteraction: null,
    clickRipples: [],
    stepDusts: [],
    particles: [],
    floatingBadges: [],

    dateEvents: JSON.parse(localStorage.getItem(`couple_events_${initialRoom}`) || localStorage.getItem('couple_date_events') || 'null') || getDefaultDateEvents(),
    stickyNotes: JSON.parse(localStorage.getItem(`couple_notes_${initialRoom}`) || localStorage.getItem('couple_sticky_notes') || 'null') || [
      { id: 'n1', text: '냉장고에 좋아하는 간식 넣어뒀어! 챙겨 먹기 ♥', author: 'girl', color: '#FFF3BF', createdAt: '오늘' },
      { id: 'n2', text: '이번 주말 데이트 따뜻하게 입고 만나자', author: 'boy', color: '#D0EBFF', createdAt: '오늘' }
    ],
    timeline: JSON.parse(localStorage.getItem(`couple_tl_${initialRoom}`) || localStorage.getItem('couple_timeline') || '[]'),
    kakaoMessages: JSON.parse(localStorage.getItem(`couple_kakao_${initialRoom}`) || 'null') || [
      { id: 'kk_init', kind: 'sys', text: '우리만의 실시간 커플톡이 열렸어요 ♥ 이모지를 보내면 캐릭터 표정도 함께 바뀝니다!' }
    ],
    kakaoCollapsed: localStorage.getItem('couple_kakao_collapsed') !== null
      ? localStorage.getItem('couple_kakao_collapsed') === '1'
      : (window.innerWidth <= 1080),
    kakaoUnread: 0,

    calCursor: new Date(),
    calSelectedDate: formatDateStr(new Date()),
    selectedDateCat: '🍽️ 맛집',
    selectedStickyColor: '#FFF3BF',

    hoveredHotspot: null,
    hoveredPartner: false,
    hasMovedOnce: false,

    netConnected: false,
    initialSyncComplete: false
  };

  if (explicitUrlRole === 'girl' || explicitUrlRole === 'boy') {
    sessionStorage.setItem('couple_tab_role_' + state.roomCode, explicitUrlRole);
    localStorage.setItem(roomKey('my_role'), explicitUrlRole);
  }

  // --------------------------------------------------------------------------
  // 3. Utility Helpers & Subtle Web Audio Foley
  // --------------------------------------------------------------------------
  function formatDateStr(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getOffsetDateString(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return formatDateStr(d);
  }

  function getDefaultDateEvents() {
    const soon = new Date();
    soon.setDate(soon.getDate() + 5);
    return [
      {
        id: 'ev_default_1',
        date: formatDateStr(soon),
        time: '18:30',
        title: '분위기 좋은 저녁 데이트',
        place: '창가 자리 예약',
        category: '🍽️ 맛집'
      }
    ];
  }

  function isPureEmoji(str) {
    const trimmed = str.trim();
    if (!trimmed || trimmed.length > 8) return false;
    return /^[\p{Extended_Pictographic}\uFE0F\u200D\s♥♡]+$/u.test(trimmed);
  }

  function isBedSitPose(pose) {
    return pose === 'sit_bed_1' || pose === 'sit_bed_2';
  }

  function isAnySitPose(pose) {
    return pose === 'sit_chair' || isBedSitPose(pose);
  }

  function persistLocalMeta() {
    localStorage.setItem(roomKey('name_girl'), state.names.girl);
    localStorage.setItem(roomKey('name_boy'), state.names.boy);
    localStorage.setItem('couple_name_girl', state.names.girl);
    localStorage.setItem('couple_name_boy', state.names.boy);
    localStorage.setItem(roomKey('anniv'), state.annivDate);
    localStorage.setItem('couple_anniv_date', state.annivDate);
    localStorage.setItem(roomKey('outfit_girl'), state.outfits.girl);
    localStorage.setItem(roomKey('outfit_boy'), state.outfits.boy);
    localStorage.setItem(roomKey('acc_girl'), state.accessories.girl);
    localStorage.setItem(roomKey('acc_boy'), state.accessories.boy);
    localStorage.setItem(roomKey('events'), JSON.stringify(state.dateEvents));
    localStorage.setItem(roomKey('notes'), JSON.stringify(state.stickyNotes));
    localStorage.setItem(roomKey('tl'), JSON.stringify(state.timeline));
    localStorage.setItem(roomKey('kakao'), JSON.stringify(state.kakaoMessages.slice(-80)));
    localStorage.setItem(roomKey('meta_ts'), String(state.metaUpdatedAt));
  }

  let audioCtx = null;
  let sfxMasterFilter = null;
  function playSfx(kind) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (!sfxMasterFilter) {
        sfxMasterFilter = audioCtx.createBiquadFilter();
        sfxMasterFilter.type = 'lowpass';
        sfxMasterFilter.frequency.value = 4200;
        sfxMasterFilter.Q.value = 0.65;
        sfxMasterFilter.connect(audioCtx.destination);
      }
      const now = audioCtx.currentTime;
      const humanize = 1 + (Math.random() - 0.5) * 0.045;

      const tone = (freq, endFreq, dur, gainVal, type = 'sine', delay = 0, exactPitch = false) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const pMult = exactPitch ? 1 : humanize;
        const f0 = Math.max(40, freq * pMult);
        const f1 = Math.max(40, endFreq * pMult);
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now + delay);
        if (Math.abs(f1 - f0) > 0.5) {
          osc.frequency.exponentialRampToValueAtTime(f1, now + delay + dur);
        }
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(gainVal, now + delay + 0.010);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(sfxMasterFilter);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.025);
      };

      if (kind === 'move') {
        tone(510, 690, 0.062, 0.038, 'sine');
      } else if (kind === 'grab') {
        tone(410, 770, 0.115, 0.055, 'triangle', 0);
      } else if (kind === 'drop') {
        tone(620, 360, 0.095, 0.052, 'sine', 0);
      } else if (kind === 'jump') {
        tone(285, 595, 0.115, 0.052, 'sine', 0);
        tone(430, 740, 0.095, 0.032, 'triangle', 0.018);
      } else if (kind === 'bubble') {
        tone(585, 890, 0.088, 0.058, 'sine');
        tone(890, 1140, 0.082, 0.036, 'sine', 0.052);
      } else if (kind === 'love') {
        tone(523.25, 523.25, 0.17, 0.055, 'triangle', 0, true);
        tone(659.25, 659.25, 0.17, 0.055, 'triangle', 0.065, true);
        tone(783.99, 1046.5, 0.27, 0.065, 'sine', 0.13, true);
      } else if (kind === 'kiss') {
        tone(740, 1320, 0.12, 0.062, 'sine', 0);
        tone(980, 1480, 0.14, 0.048, 'triangle', 0.082);
      } else if (kind === 'dress') {
        tone(587.33, 659.25, 0.11, 0.05, 'triangle', 0, true);
        tone(783.99, 880.0, 0.11, 0.05, 'triangle', 0.06, true);
        tone(1174.66, 1318.5, 0.19, 0.056, 'sine', 0.12, true);
      } else if (kind === 'portal') {
        tone(440, 880, 0.22, 0.052, 'sine', 0, true);
        tone(659.25, 1318.5, 0.24, 0.045, 'triangle', 0.055, true);
        tone(987.77, 1567.98, 0.26, 0.042, 'sine', 0.11, true);
      } else if (kind === 'coin') {
        tone(987.77, 987.77, 0.075, 0.052, 'triangle', 0, true);
        tone(1318.51, 1318.51, 0.21, 0.058, 'sine', 0.072, true);
      } else if (kind === 'win') {
        tone(523.25, 523.25, 0.12, 0.055, 'triangle', 0, true);
        tone(659.25, 659.25, 0.12, 0.055, 'triangle', 0.085, true);
        tone(783.99, 783.99, 0.12, 0.058, 'triangle', 0.17, true);
        tone(1046.5, 1046.5, 0.34, 0.070, 'sine', 0.255, true);
      } else if (kind === 'hit') {
        tone(260, 95, 0.068, 0.065, 'triangle', 0);
        tone(920, 480, 0.035, 0.035, 'sine', 0);
      } else if (kind === 'door') {
        tone(340, 260, 0.12, 0.054, 'triangle', 0);
        tone(440, 520, 0.14, 0.046, 'sine', 0.11);
      } else if (kind === 'switch') {
        tone(700, 920, 0.052, 0.036, 'sine');
      }
    } catch (_) {}
  }
  window.CoupleRoomPlaySfx = playSfx;

  function showToast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'app-toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 220ms ease, transform 220ms ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 240);
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // 4. Modern Web Guidance Native <dialog> Helpers & Fallbacks
  // --------------------------------------------------------------------------
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      supportsDisplayTransition = false;
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map(a => a.finished)),
          new Promise(r => setTimeout(r, 320))
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  function initModernDialogs() {
    const dialogs = document.querySelectorAll('dialog.app-dialog');
    const hasClosedBy = 'closedBy' in HTMLDialogElement.prototype;

    dialogs.forEach(dialog => {
      dialog.addEventListener('cancel', e => {
        e.preventDefault();
        closeTopLayer(dialog);
      });

      if (dialog.id === 'arcade-dialog') {
        dialog.addEventListener('close', () => {
          window.CoupleArcade?.notifyClosed?.();
        });
      }

      if (!hasClosedBy && dialog.getAttribute('closedby') === 'any') {
        dialog.addEventListener('click', event => {
          if (event.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const inside = (
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width
          );
          if (!inside) closeTopLayer(dialog);
        });
      }
    });

    document.querySelectorAll('[data-close-dialog]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        closeTopLayer(dlg);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Isometric Geometry Math
  // --------------------------------------------------------------------------
  function isPointInPoly(u, v, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].u, yi = poly[i].v;
      const xj = poly[j].u, yj = poly[j].v;
      const intersect = ((yi > v) !== (yj > v)) &&
        (u < (xj - xi) * (v - yi) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function closestPointOnSegment(pu, pv, au, av, bu, bv) {
    const abx = bu - au, aby = bv - av;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-9) return { u: au, v: av };
    let t = ((pu - au) * abx + (pv - av) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return { u: au + t * abx, v: av + t * aby };
  }

  function clampToFloor(u, v) {
    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      return window.CoupleVenues.clampVenuePoint(u, v);
    }
    if (isPointInPoly(u, v, FLOOR_POLY)) return { u, v };
    let best = { u: 0.512, v: 0.596 };
    let bestDist = Infinity;
    for (let i = 0; i < FLOOR_POLY.length; i++) {
      const a = FLOOR_POLY[i];
      const b = FLOOR_POLY[(i + 1) % FLOOR_POLY.length];
      const c = closestPointOnSegment(u, v, a.u, a.v, b.u, b.v);
      const d = (c.u - u) ** 2 + (c.v - v) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  // --------------------------------------------------------------------------
  // 6. Canvas & Multi-Outfit Pose/Action/Interaction Sprite Registry
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('room-canvas');
  const ctx = canvas.getContext('2d');

  const spriteCache = new Map();

  function loadImg(src) {
    let img = spriteCache.get(src);
    if (!img) {
      img = new Image();
      img.src = src;
      spriteCache.set(src, img);
    }
    return img;
  }

  function isReady(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function resolveOutfitPoseKey(outfit, poseKey) {
    if (!SIX_POSE_OUTFITS.has(outfit)) return poseKey;
    if (poseKey === 'idle' || poseKey === 'walk1' || poseKey === 'walk2' ||
        poseKey === 'sit' || poseKey === 'bedsit' || poseKey === 'sleep') {
      return poseKey;
    }
    if (poseKey === 'workout1') return 'walk1';
    if (poseKey === 'workout2' || poseKey === 'lifted') return 'walk2';
    return 'idle';
  }

  function charSpriteUrl(role, outfit, poseKey) {
    const o = validOutfit(outfit);
    const resolvedPose = resolveOutfitPoseKey(o, poseKey);
    if (SIX_POSE_OUTFITS.has(o)) {
      return `assets/${role}_${o}_${resolvedPose}.png?v=13`;
    }
    const bust = (resolvedPose === 'study' || resolvedPose === 'bedsit') ? '?v=6' : '';
    if (o === 'daily') {
      if (resolvedPose === 'idle') return `assets/char_${role}.png`;
      if (resolvedPose === 'sit') return `assets/char_${role}_sit.png`;
      if (resolvedPose === 'sleep') return `assets/char_${role}_sleep.png`;
      return `assets/${role}_daily_${resolvedPose}.png${bust}`;
    }
    return `assets/${role}_${o}_${resolvedPose}.png${bust}`;
  }

  function coupleSpriteUrl(outfit, type) {
    const o = validOutfit(outfit);
    const bust = SIX_POSE_OUTFITS.has(o) ? '?v=13' : '';
    return `assets/couple_${o}_${type}.png${bust}`;
  }

  function getCharSprite(role, outfit, poseKey) {
    const primary = loadImg(charSpriteUrl(role, outfit, poseKey));
    if (isReady(primary)) return primary;

    const sameOutfitIdle = loadImg(charSpriteUrl(role, outfit, 'idle'));
    if (isReady(sameOutfitIdle)) return sameOutfitIdle;

    const dailySame = loadImg(charSpriteUrl(role, 'daily', poseKey));
    if (isReady(dailySame)) return dailySame;

    const dailyIdle = loadImg(charSpriteUrl(role, 'daily', 'idle'));
    return isReady(dailyIdle) ? dailyIdle : null;
  }

  function getCoupleSprite(outfit, type) {
    const primary = loadImg(coupleSpriteUrl(outfit, type));
    if (isReady(primary)) return primary;
    const fallback = loadImg(coupleSpriteUrl('daily', type));
    return isReady(fallback) ? fallback : null;
  }

  function preloadOutfitAssets(outfit) {
    const o = validOutfit(outfit);
    const poses = SIX_POSE_OUTFITS.has(o)
      ? ['idle', 'walk1', 'walk2', 'sit', 'bedsit', 'sleep']
      : [
          'idle', 'walk1', 'walk2', 'sit', 'bedsit', 'sleep',
          'rest', 'study', 'eat', 'workout1', 'workout2', 'lifted',
          'emote_love', 'emote_kiss', 'emote_cry', 'emote_laugh', 'emote_sleepy', 'emote_pout'
        ];
    ['girl', 'boy'].forEach(role => {
      poses.forEach(p => loadImg(charSpriteUrl(role, o, p)));
    });
    ['hug', 'kiss', 'pat', 'shower'].forEach(t => loadImg(coupleSpriteUrl(o, t)));
  }

  // MapleStory-Style 3-Layer Anatomical Mount Catalog (12 Pure Mounts — 100% Decoupled from Shashasak Effect!)
  const MOUNT_CATALOG = {
    sword:      { id: 'sword',      name: '천상 룬 어검 비행',   icon: '🗡️', desc: '푸른 룬 어검 위에 올라서서 창공을 가르는 어검 비행!',     img: 'assets/mount_sword.png',      speedMult: 2.05, widthH: 0.092, seatX:  0.04, seatY: 0.56, hoverPx: 16, floatAmp: 6.5, style: 'hover',  rideMode: 'surf' },
    firedragon: { id: 'firedragon', name: '홍련의 화염 드래곤',  icon: '🔥', desc: '거대한 불꽃 날개를 펄럭이며 비상하는 카리스마 레드 와이번', img: 'assets/mount_firedragon.png', speedMult: 1.98, widthH: 0.242, seatX:  0.01, seatY: 0.53, hoverPx: 12, floatAmp: 7.5, style: 'gallop', rideMode: 'straddle' },
    dragon:     { id: 'dragon',     name: '천공의 청룡 드래곤',  icon: '🐉', desc: '황금 안장에 올라타 창공을 가르는 신비로운 푸른 하늘용',     img: 'assets/mount_dragon.png',     speedMult: 1.96, widthH: 0.246, seatX: -0.02, seatY: 0.46, hoverPx: 13, floatAmp: 7.5, style: 'gallop', rideMode: 'straddle' },
    robot:      { id: 'robot',      name: '슈팅스타 메카 로봇',  icon: '🤖', desc: '오픈 조종석(콕핏) 안에 직접 탑승해 제트 부스터로 비행!',    img: 'assets/mount_robot.png',      speedMult: 1.96, widthH: 0.248, seatX: -0.02, seatY: 0.67, hoverPx:  9, floatAmp: 5.0, style: 'hover',  rideMode: 'cockpit', fgTopRatio: 0.35 },
    car:        { id: 'car',        name: '로즈핑크 오픈카',     icon: '🏎️', desc: '유리 윈드실드 뒤 운전석에 쏙 앉아 달리는 감성 스포츠카',    img: 'assets/mount_car.png?v=17',   speedMult: 1.94, widthH: 0.145, seatX:  0.14, seatY: 0.55, hoverPx:  0, floatAmp: 1.2, style: 'wheel',  rideMode: 'car_cockpit' },
    tiger:      { id: 'tiger',      name: '영험한 신수 백호',    icon: '🐯', desc: '황금 갑주 안장을 얹고 대지를 힘차게 질주하는 수호 백호',   img: 'assets/mount_tiger.png',      speedMult: 1.92, widthH: 0.172, seatX:  0.01, seatY: 0.70, hoverPx:  0, floatAmp: 5.0, style: 'gallop', rideMode: 'straddle' },
    unicorn:    { id: 'unicorn',    name: '파스텔 날개 유니콘',  icon: '🦄', desc: '무지개 갈기를 휘날리며 달리는 로맨틱 페가수스',             img: 'assets/mount_unicorn.png',    speedMult: 1.88, widthH: 0.214, seatX:  0.06, seatY: 0.56, hoverPx:  5, floatAmp: 5.5, style: 'gallop', rideMode: 'straddle' },
    scooter:    { id: 'scooter',    name: '민트 베스파 스쿠터',  icon: '🛵', desc: '핸들 뒤 발판에 다리를 쏙 넣고 달리는 레트로 스쿠터',        img: 'assets/mount_scooter.png',    speedMult: 1.82, widthH: 0.205, seatX:  0.15, seatY: 0.58, hoverPx:  0, floatAmp: 1.3, style: 'wheel',  rideMode: 'shield' },
    moon:       { id: 'moon',       name: '별빛 초승달 요람',    icon: '🌙', desc: '반짝이는 별이 매달린 황금 초승달 쿠션 안에 쏙 앉아요',      img: 'assets/mount_moon.png',       speedMult: 1.68, widthH: 0.210, seatX: -0.04, seatY: 0.37, hoverPx: 13, floatAmp: 6.5, style: 'hover',  rideMode: 'cockpit', fgTopRatio: 0.63 },
    cloud:      { id: 'cloud',      name: '솜사탕 무지개 구름',  icon: '☁️', desc: '폭신폭신 구름 쿠션 속에 파묻혀 하늘을 둥실 떠다녀요',       img: 'assets/mount_cloud.png',      speedMult: 1.65, widthH: 0.186, seatX:  0.02, seatY: 0.56, hoverPx: 11, floatAmp: 5.5, style: 'hover',  rideMode: 'cockpit', fgTopRatio: 0.56 },
    chick:      { id: 'chick',      name: '통통 아기 삐약이',    icon: '🐥', desc: '파란 리본 안장에 올라타 통통 튀며 산책하는 왕병아리',       img: 'assets/mount_chick.png',      speedMult: 1.55, widthH: 0.185, seatX:  0.15, seatY: 0.58, hoverPx:  0, floatAmp: 5.0, style: 'hop',    rideMode: 'straddle' },
    capybara:   { id: 'capybara',   name: '귤 카피바라 라이딩',  icon: '🍊', desc: '머리에 귤을 올린 세상 평온한 힐링 카피바라 안장 탑승',      img: 'assets/mount_capybara.png',   speedMult: 1.50, widthH: 0.198, seatX:  0.13, seatY: 0.69, hoverPx:  0, floatAmp: 3.0, style: 'trot',   rideMode: 'straddle' }
  };

  // Independent "샤샤삭" Flash-Step / Afterimage Effect Catalog (Works on Foot, Animal Form, Skates, AND Any Mount!)
  const SHASHASAK_CATALOG = {
    lightning: { id: 'lightning', name: '번개 순보', icon: '⚡', desc: '푸른 번개 아크와 6중 초고속 잔상', trailColor: '#38bdf8', accentColor: '#fde047', particle: '⚡' },
    sakura:    { id: 'sakura',    name: '벚꽃 검풍', icon: '🌸', desc: '분홍빛 검기와 흩날리는 벚꽃잎 잔상', trailColor: '#f472b6', accentColor: '#fbcfe8', particle: '🌸' },
    aurora:    { id: 'aurora',    name: '오로라 윙', icon: '🌌', desc: '홀로그램 별빛 날개와 오로라 분신 잔상', trailColor: '#c084fc', accentColor: '#38bdf8', particle: '✨', hasWings: true },
    flame:     { id: 'flame',     name: '홍련 화염', icon: '🔥', desc: '타오르는 불꽃 스파크와 붉은 열기 잔상', trailColor: '#fb7185', accentColor: '#fb923c', particle: '🔥' },
    wind:      { id: 'wind',      name: '질풍 그림자', icon: '💨', desc: '민트빛 소닉붐 바람결 칼날 잔상', trailColor: '#34d399', accentColor: '#e0f2fe', particle: '💨' }
  };
  const SHASHASAK_STYLE_ORDER = ['lightning', 'sakura', 'aurora', 'flame', 'wind'];
  function validShashasakStyle(st) {
    return SHASHASAK_CATALOG[st] ? st : 'lightning';
  }

  let lastChosenMountId = 'robot';
  const mountAfterimages = { girl: [], boy: [] };
  const lastAfterimageAt = { girl: 0, boy: 0 };
  const prevCharUV = { girl: { u: 0.46, v: 0.56 }, boy: { u: 0.54, v: 0.52 } };

  function getAnimalSprite(role, frame = 'idle') {
    const species = role === 'boy' ? 'fox' : 'bunny';
    const primary = loadImg(`assets/pet_${species}_${frame}.png`);
    if (isReady(primary)) return primary;
    const idle = loadImg(`assets/pet_${species}_idle.png`);
    return isReady(idle) ? idle : null;
  }

  function preloadAnimalAndMountAssets() {
    ['fox', 'bunny'].forEach(sp => {
      ['idle', 'walk1', 'walk2', 'sleep'].forEach(fr => loadImg(`assets/pet_${sp}_${fr}.png`));
    });
    Object.values(MOUNT_CATALOG).forEach(m => { if (m.img) loadImg(m.img); });
  }

  const roomImg = loadImg('assets/room_iso.png?v=6');
  preloadOutfitAssets('daily');
  preloadOutfitAssets(state.outfits.girl);
  preloadOutfitAssets(state.outfits.boy);
  preloadAnimalAndMountAssets();

  setTimeout(() => {
    OUTFIT_KEYS.forEach(preloadOutfitAssets);
  }, 450);

  const roomRect = { x: 0, y: 0, w: 809, h: 711, scale: 1 };

  function resizeCanvas() {
    // Cap DPR at 1.75 for crisp Retina rendering with 50% lower GPU pixel fill-rate!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const topReserve = vw <= 920 ? 64 : 68;
    const botReserve = vw <= 560 ? 132 : 146;
    const leftReserve = (!state.kakaoCollapsed && vw > 1120) ? 304 : 8;
    const rightReserve = (vw > 1120) ? 126 : 8;
    const availW = Math.max(280, vw - leftReserve - rightReserve);
    const availH = Math.max(240, vh - topReserve - botReserve);

    const fitScale = Math.min(availW / ROOM_NATIVE_W, availH / ROOM_NATIVE_H) * 1.03;
    roomRect.scale = fitScale;
    roomRect.w = Math.round(ROOM_NATIVE_W * fitScale);
    roomRect.h = Math.round(ROOM_NATIVE_H * fitScale);
    roomRect.x = Math.round(leftReserve + (availW - roomRect.w) * 0.5);
    roomRect.y = Math.round(topReserve + (availH - roomRect.h) * 0.5);
    window.CoupleDoodle?.onResize?.();
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function uvToScreen(u, v) {
    return {
      x: roomRect.x + u * roomRect.w,
      y: roomRect.y + v * roomRect.h
    };
  }

  function screenToUv(sx, sy) {
    return {
      u: (sx - roomRect.x) / roomRect.w,
      v: (sy - roomRect.y) / roomRect.h
    };
  }

  // --------------------------------------------------------------------------
  // 7. Particles, Step Dust, LoL Click Ripples & Visual FX
  // --------------------------------------------------------------------------
  function spawnClickRipple(u, v, color = '#10b981') {
    state.clickRipples.push({ u, v, color, bornAt: performance.now(), duration: 620 });
  }

  function spawnStepDust(u, v) {
    state.stepDusts.push({
      u: u + (Math.random() - 0.5) * 0.012,
      v: v + (Math.random() - 0.5) * 0.006,
      bornAt: performance.now(),
      duration: 380
    });
  }

  function spawnParticles(u, v, emojis, count = 8, spread = 0.05) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.8;
      const speed = 0.04 + Math.random() * 0.08;
      state.particles.push({
        u: u + (Math.random() - 0.5) * spread,
        v: v - 0.08 + (Math.random() - 0.5) * (spread * 0.5),
        vu: Math.cos(angle) * speed * 0.65,
        vv: Math.sin(angle) * speed - 0.04,
        emoji: emojis[i % emojis.length],
        size: 14 + Math.random() * 10,
        rot: (Math.random() - 0.5) * 0.75,
        vRot: (Math.random() - 0.5) * 2.8,
        seed: Math.random(),
        life: 0,
        maxLife: 1.0 + Math.random() * 0.65
      });
    }
  }

  function spawnFloatingBadge(u, v, text) {
    state.floatingBadges.push({ u, v: v - 0.17, text, bornAt: performance.now(), duration: 1500 });
  }

  // --------------------------------------------------------------------------
  // 8. Character Commands, Status Behaviors, Bed Sitting & Partner Grab-Carry
  // --------------------------------------------------------------------------
  function getMe() { return state.characters[state.myRole]; }
  function getPartnerRole() { return state.myRole === 'girl' ? 'boy' : 'girl'; }
  function getPartner() { return state.characters[getPartnerRole()]; }

  function isPartnerLiveOnline() {
    const p = getPartner();
    return Boolean(p.sessionId && p.sessionId !== clientSessionId && (Date.now() - p.lastActiveAt < 25000));
  }

  function dismissGuideOnce() {
    if (state.hasMovedOnce) return;
    state.hasMovedOnce = true;
    document.getElementById('control-guide-toast')?.classList.add('fade-out');
  }

  function hideContextMenus() {
    document.getElementById('partner-context-menu')?.classList.add('hidden');
    document.getElementById('door-context-menu')?.classList.add('hidden');
    document.getElementById('bed-context-menu')?.classList.add('hidden');
    document.getElementById('lighting-popover')?.classList.add('hidden');
    document.getElementById('rail-more-drawer')?.classList.add('hidden');
    document.getElementById('toggle-rail-more-btn')?.setAttribute('aria-expanded', 'false');
    closeRadialWheel(false);
  }

  function openMenuAt(menuId, sx, sy) {
    hideContextMenus();
    const menu = document.getElementById(menuId);
    if (!menu) return;
    const clampedX = Math.max(150, Math.min(window.innerWidth - 150, sx));
    const clampedY = Math.max(115, sy - 14);
    menu.style.left = `${clampedX}px`;
    menu.style.top = `${clampedY}px`;
    menu.classList.remove('hidden');
    playSfx('switch');
  }

  function cancelCombinedInteractionIfMine() {
    if (state.activeInteraction && COMBINED_INTERACTIONS.has(state.activeInteraction.type)) {
      state.activeInteraction = null;
    }
  }

  // Live Activity Status ('none' | 'rest' | 'study' | 'workout' | 'eat')
  function setMyActivityStatus(statusKey) {
    const next = validStatus(statusKey);
    const me = getMe();
    // Clicking already-active non-none chip toggles back to 'none'
    const resolved = (next !== 'none' && me.activity === next) ? 'none' : next;

    hideContextMenus();
    cancelCombinedInteractionIfMine();
    if (!me.inRoom) enterRoom();

    me.activity = resolved;
    me.activitySince = resolved === 'none' ? 0 : Date.now();

    if (resolved !== 'none') {
      const meta = STATUS_META[resolved];
      if (resolved === 'study') state.pcOn = true;

      const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
      if (inHome) {
        // Walk to natural room spot for this activity if currently sitting/sleeping or far
        const dest = clampToFloor(meta.spotU + (state.myRole === 'boy' ? 0.042 : 0), meta.spotV);
        if (me.pose.startsWith('sleep') || isAnySitPose(me.pose) || Math.hypot(dest.u - me.u, dest.v - me.v) > 0.04) {
          me.pose = 'walk';
          me.pendingSpot = null;
          me.pendingCoupleAction = null;
          me.targetU = dest.u;
          me.targetV = dest.v;
          me.facing = dest.u >= me.u ? 1 : -1;
        } else {
          me.pose = 'idle';
        }
      } else if (me.pose.startsWith('sleep') || isAnySitPose(me.pose)) {
        me.pose = 'idle';
      }

      playSfx('dress');
      spawnParticles(me.u, me.v, ['✨'], 6, 0.05);
      showToast(`내 상태를 [${meta.badge}]으로 설정했어요`);
      addTimelineEntry(state.myRole, `${state.names[state.myRole]}님이 [${meta.badge}] 상태를 시작했어요`);
    } else {
      playSfx('switch');
      showToast('자유 활동 상태로 전환했어요');
    }

    syncStatusChipsUI();
    updateDockActiveStates();
    publishMyCharacter(true);
    bumpAndPublishMeta();
  }

  function syncStatusChipsUI() {
    const cur = getMe().activity || 'none';
    document.querySelectorAll('[data-my-status]').forEach(btn => {
      const active = btn.dataset.myStatus === cur;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const trayLbl = document.getElementById('tray-current-status-label');
    if (trayLbl) {
      trayLbl.textContent = (cur !== 'none' && STATUS_META[cur]) ? STATUS_META[cur].badge : '😊 상태·표현';
    }
    document.getElementById('toggle-quick-tray-btn')?.classList.toggle('has-status', cur !== 'none');
  }

  // Pick Up & Move Partner Character (Drag or Menu Carry)
  function startGrabbingPartner(clickToDrop = false) {
    const partner = getPartner();
    if (!partner.inRoom) return;
    hideContextMenus();
    dismissGuideOnce();
    cancelCombinedInteractionIfMine();

    state.grabSession.active = true;
    state.grabSession.clickToDrop = clickToDrop;
    partner.grabbedBy = state.myRole;
    partner.pose = 'idle';
    partner.pendingSpot = null;
    partner.grabPrevU = partner.u;
    document.body.classList.add('is-grabbing-partner');

    playSfx('grab');
    spawnParticles(partner.u, partner.v, ['💦', '✨'], 5, 0.04);

    if (!partner.bubblePinned) {
      const lines = ['앗! 어디 데려가~!', '꺄아 내려줘 ㅎㅎ', '둥실둥실 어디 가?!'];
      partner.bubbleText = lines[Math.floor(Math.random() * lines.length)];
      partner.bubbleExpiresAt = Date.now() + 3600;
      partner.bubbleId = 'grab_' + Date.now();
      renderSpeechBubbleDOM(partner.role);
    }

    publishRealtimeEvent({
      kind: 'grab',
      id: 'gr_' + Date.now(),
      target: partner.role,
      by: state.myRole,
      phase: 'lift',
      u: Number(partner.u.toFixed(4)),
      v: Number(partner.v.toFixed(4))
    });
  }

  function moveGrabbedPartnerTo(rawU, rawV) {
    const partner = getPartner();
    if (!state.grabSession.active) return;

    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
    const clampedU = inHome ? Math.max(0.24, Math.min(0.86, rawU)) : Math.max(0.06, Math.min(0.94, rawU));
    const clampedV = inHome ? Math.max(0.45, Math.min(0.77, rawV)) : Math.max(0.28, Math.min(0.94, rawV));
    const velU = clampedU - partner.u;
    partner.grabTilt = Math.max(-0.38, Math.min(0.38, partner.grabTilt * 0.65 - velU * 8.5));
    partner.u = clampedU;
    partner.v = clampedV;
    partner.targetU = clampedU;
    partner.targetV = clampedV;

    const now = performance.now();
    if (now - state.grabSession.lastBroadcastAt > 55) {
      state.grabSession.lastBroadcastAt = now;
      publishRealtimeEvent({
        kind: 'grab',
        id: 'gm_' + Math.random().toString(36).slice(2, 7),
        target: partner.role,
        by: state.myRole,
        phase: 'move',
        u: Number(partner.u.toFixed(4)),
        v: Number(partner.v.toFixed(4)),
        tilt: Number(partner.grabTilt.toFixed(3))
      });
    }
  }

  function finishDroppingPartner(rawU, rawV) {
    if (!state.grabSession.active) return;
    const partner = getPartner();
    const me = getMe();

    state.grabSession.active = false;
    state.grabSession.clickToDrop = false;
    partner.grabbedBy = '';
    partner.grabTilt = 0;
    document.body.classList.remove('is-grabbing-partner');

    // Smart furniture landing detection (Home Room OR Date Venue Benches/Picnic/Tables)!
    let landPose = 'idle';
    let landPt = clampToFloor(rawU, rawV);
    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();

    if (!inHome) {
      const vSpot = window.CoupleVenues.findVenueHotspotAt(rawU, rawV);
      if (vSpot && Array.isArray(vSpot.seats) && vSpot.seats.length) {
        let seatIdx = 0;
        let seat = vSpot.seats[0];
        if (Math.hypot(me.u - seat.u, me.v - seat.v) < 0.02 && vSpot.seats[1]) {
          seatIdx = 1;
          seat = vSpot.seats[1];
        }
        landPose = seat.pose || 'sit_chair';
        landPt = { u: seat.u, v: seat.v };
        partner.facing = seat.facing ?? (seatIdx === 0 ? 1 : -1);
        showToast(`${state.names[partner.role]}님을 자리에 사뿐히 앉혔어요 ♥`);
      }
    } else {
      const chairSpot = HOTSPOTS.find(h => h.id === 'gaming_chair');
      if (Math.hypot(rawU - chairSpot.hitU, rawV - chairSpot.hitV) < 0.068 && me.pose !== 'sit_chair') {
        landPose = 'sit_chair';
        landPt = { u: chairSpot.seatU, v: chairSpot.seatV };
        showToast(`${state.names[partner.role]}님을 책상 의자에 쏙 앉혔어요!`);
      } else if (rawU >= 0.46 && rawU <= 0.69 && rawV >= 0.63 && rawV <= 0.78) {
        if (rawV < 0.705) {
          const bs = me.pose === 'sit_bed_1' ? BED_SIT_SPOTS.sit_bed_2 : BED_SIT_SPOTS.sit_bed_1;
          landPose = bs.pose;
          landPt = { u: bs.seatU, v: bs.seatV };
          showToast(`${state.names[partner.role]}님을 침대 끝에 나란히 앉혔어요 ♥`);
        } else {
          const b1 = HOTSPOTS.find(h => h.id === 'bed_1');
          const b2 = HOTSPOTS.find(h => h.id === 'bed_2');
          const chosen = me.pose === 'sleep_1' ? b2 : b1;
          landPose = chosen.pose;
          landPt = { u: chosen.seatU, v: chosen.seatV };
          showToast(`${state.names[partner.role]}님을 침대 베개에 포근하게 눕혔어요 ♥`);
        }
      }
    }

    partner.u = landPt.u;
    partner.v = landPt.v;
    partner.targetU = landPt.u;
    partner.targetV = landPt.v;
    partner.pose = landPose;
    if (landPose === 'idle') partner.hopVel = 0.0042;

    playSfx('drop');
    spawnClickRipple(landPt.u, landPt.v, '#ff4d6d');

    publishRealtimeEvent({
      kind: 'grab',
      id: 'gd_' + Date.now(),
      target: partner.role,
      by: state.myRole,
      phase: 'drop',
      u: Number(partner.u.toFixed(4)),
      v: Number(partner.v.toFixed(4)),
      pose: landPose
    });

    // Also update retained partner position if partner is offline so their new spot persists
    if (!isPartnerLiveOnline() && mqttClient && mqttClient.connected) {
      mqttClient.publish(`${topicBase()}/char/${partner.role}`, JSON.stringify(serializeChar(partner, partner.sessionId || 'carried')), {
        qos: 0,
        retain: true
      });
    }
  }

  function commandMoveToFloor(rawU, rawV) {
    const me = getMe();
    dismissGuideOnce();
    hideContextMenus();
    cancelCombinedInteractionIfMine();

    if (!me.inRoom) {
      enterRoom();
      return;
    }

    window.CoupleVenues?.disembarkRide?.(state.myRole);
    const dest = clampToFloor(rawU, rawV);
    me.pose = 'walk';
    me.iceVx = 0;
    me.iceVy = 0;
    me.pendingSpot = null;
    me.pendingCoupleAction = null;
    me.targetU = dest.u;
    me.targetV = dest.v;
    if (Math.abs(dest.u - me.u) > 0.004) {
      me.facing = dest.u >= me.u ? 1 : -1;
    }

    // Hand-in-Hand Couple Walk / Pair Ice Skating Mode!
    if (window.CoupleVenues?.isHandInHand?.()) {
      const partner = getPartner();
      if (partner.inRoom) {
        const sideOffset = state.myRole === 'girl' ? 0.052 : -0.052;
        const pDest = clampToFloor(dest.u + sideOffset, dest.v + 0.004);
        partner.pose = 'walk';
        partner.pendingSpot = null;
        partner.targetU = pDest.u;
        partner.targetV = pDest.v;
        partner.facing = me.facing;
        publishRealtimeEvent({
          kind: 'hand_move',
          id: 'hm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          role: partner.role,
          targetU: Number(pDest.u.toFixed(4)),
          targetV: Number(pDest.v.toFixed(4)),
          facing: me.facing
        });
      }
    }

    spawnClickRipple(dest.u, dest.v, window.CoupleVenues?.isHandInHand?.() ? '#ff4d6d' : '#10b981');
    playSfx('move');
    publishMyCharacter(true);
    updateDockActiveStates();
  }

  function commandGoToHotspot(spot, sx = 0, sy = 0) {
    const me = getMe();
    dismissGuideOnce();
    hideContextMenus();

    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      window.CoupleVenues.handleHotspotClick(spot);
      return;
    }

    if (spot.id === 'pc_desk') {
      state.pcOn = true;
      bumpAndPublishMeta();
      openMusicDialog();
      return;
    }
    if (spot.id === 'tv_switch') {
      if (!state.tvOn) {
        state.tvOn = true;
        bumpAndPublishMeta();
      }
      playSfx('switch');
      window.CoupleArcade?.open?.();
      return;
    }
    if (spot.id === 'sketch_table') {
      playSfx('switch');
      window.CoupleDoodle?.openSketchpad?.();
      return;
    }
    if (spot.id === 'fridge') {
      openFridgeDialog();
      return;
    }
    if (spot.id === 'floor_lamp') {
      state.warmMoodOn = !state.warmMoodOn;
      state.lampOn = state.warmMoodOn;
      persistLightingPrefs();
      syncLightingPopoverUI();
      playSfx('switch');
      showToast(state.warmMoodOn ? '🕯️ 실내 노란빛 무드등을 켰어요' : '실내 노란빛 무드등을 껐어요');
      broadcastLightingRealtime(true);
      return;
    }
    if (spot.id === 'middle_door') {
      if (!me.inRoom) enterRoom();
      else if (sx && sy) openMenuAt('door-context-menu', sx, sy);
      else window.CoupleVenues?.switchToVenue?.('plaza', false);
      return;
    }
    if ((spot.id === 'bed_1' || spot.id === 'bed_2') && sx && sy) {
      openMenuAt('bed-context-menu', sx, sy);
      return;
    }

    startWalkToFurnitureSpot(spot);
  }

  function startWalkToFurnitureSpot(spot) {
    const me = getMe();
    cancelCombinedInteractionIfMine();
    if (!me.inRoom) enterRoom();

    // Clear conflicting standing-only activity when sitting/sleeping on furniture
    if (spot.pose?.startsWith('sleep') && me.activity !== 'none') {
      me.activity = 'none';
      syncStatusChipsUI();
    }

    if (spot.id === 'gaming_chair') {
      const partner = getPartner();
      if (partner.pose === 'sit_chair' && !isPartnerLiveOnline()) {
        partner.pose = 'idle';
        partner.u = 0.435;
        partner.v = 0.565;
        partner.targetU = 0.435;
        partner.targetV = 0.565;
      } else if (partner.pose === 'sit_chair' && isPartnerLiveOnline()) {
        showToast(`${state.names[getPartnerRole()]}님이 의자에 앉아있어 옆으로 다가갈게요`);
        commandMoveToFloor(0.415, 0.562);
        return;
      }
    }

    me.pose = 'walk';
    me.pendingCoupleAction = null;
    me.pendingSpot = spot;
    me.targetU = spot.walkU;
    me.targetV = spot.walkV;
    if (Math.abs(spot.walkU - me.u) > 0.004) {
      me.facing = spot.walkU >= me.u ? 1 : -1;
    }
    spawnClickRipple(spot.seatU ?? spot.walkU, spot.seatV ?? spot.walkV, '#3182f6');
    playSfx('move');
    publishMyCharacter(true);
  }

  function toggleSitChair() {
    const me = getMe();
    hideContextMenus();
    if (!me.inRoom) enterRoom();

    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      if (isAnySitPose(me.pose)) {
        const standPt = clampToFloor(me.u, Math.min(0.92, me.v + 0.05));
        commandMoveToFloor(standPt.u, standPt.v);
        return;
      }
      const def = window.CoupleVenues.getDef();
      const seatSpots = (def.hotspots || []).filter(h => Array.isArray(h.seats));
      if (seatSpots.length) {
        seatSpots.sort((a, b) => Math.hypot(a.hitU - me.u, a.hitV - me.v) - Math.hypot(b.hitU - me.u, b.hitV - me.v));
        window.CoupleVenues.handleHotspotClick(seatSpots[0]);
      } else {
        showToast('현재 장소의 벤치나 의자를 클릭해 앉을 수 있어요!');
      }
      return;
    }

    if (me.pose === 'sit_chair') {
      const standPt = clampToFloor(0.425, 0.568);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }
    const chairSpot = HOTSPOTS.find(h => h.id === 'gaming_chair');
    startWalkToFurnitureSpot(chairSpot);
  }

  function toggleSitOnBed() {
    const me = getMe();
    const partner = getPartner();
    hideContextMenus();
    if (!me.inRoom) enterRoom();

    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      if (isBedSitPose(me.pose)) {
        const standPt = clampToFloor(me.u, Math.min(0.92, me.v + 0.05));
        commandMoveToFloor(standPt.u, standPt.v);
        return;
      }
      const bedSitSpots = (window.CoupleVenues.getDef().hotspots || []).filter(
        h => Array.isArray(h.seats) && h.seats.some(s => isBedSitPose(s.pose))
      );
      if (bedSitSpots.length) {
        bedSitSpots.sort((a, b) => Math.hypot(a.hitU - me.u, a.hitV - me.v) - Math.hypot(b.hitU - me.u, b.hitV - me.v));
        window.CoupleVenues.handleHotspotClick(bedSitSpots[0]);
        return;
      }
      toggleSitChair();
      return;
    }

    if (isBedSitPose(me.pose)) {
      const standPt = clampToFloor(0.485, 0.655);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }

    let chosen = state.myRole === 'girl' ? BED_SIT_SPOTS.sit_bed_1 : BED_SIT_SPOTS.sit_bed_2;
    if (partner.pose === chosen.pose) {
      chosen = chosen === BED_SIT_SPOTS.sit_bed_1 ? BED_SIT_SPOTS.sit_bed_2 : BED_SIT_SPOTS.sit_bed_1;
    }
    startWalkToFurnitureSpot(chosen);
  }

  function toggleLieOnBed() {
    const me = getMe();
    const partner = getPartner();
    hideContextMenus();
    if (!me.inRoom) enterRoom();

    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      if (me.pose === 'sleep_1' || me.pose === 'sleep_2') {
        const standPt = clampToFloor(me.u, Math.min(0.92, me.v + 0.055));
        commandMoveToFloor(standPt.u, standPt.v);
        return;
      }
      if (window.CoupleVenues.handleVenueSleepToggle?.()) {
        return;
      }
      toggleSitOnBed();
      return;
    }

    if (me.pose === 'sleep_1' || me.pose === 'sleep_2') {
      const standPt = clampToFloor(0.495, 0.648);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }

    const bed1 = HOTSPOTS.find(h => h.id === 'bed_1');
    const bed2 = HOTSPOTS.find(h => h.id === 'bed_2');
    let chosen = state.myRole === 'girl' ? bed1 : bed2;
    if (partner.pose === chosen.pose) {
      chosen = chosen === bed1 ? bed2 : bed1;
    }
    startWalkToFurnitureSpot(chosen);
  }

  function startWalkToExitDoor() {
    const me = getMe();
    hideContextMenus();
    cancelCombinedInteractionIfMine();
    me.pose = 'walk';
    me.pendingCoupleAction = null;
    me.pendingSpot = { id: 'exit_now' };
    me.targetU = MIDDLE_DOOR_WALK.u;
    me.targetV = MIDDLE_DOOR_WALK.v;
    me.facing = MIDDLE_DOOR_WALK.u >= me.u ? 1 : -1;
    spawnClickRipple(MIDDLE_DOOR_WALK.u, MIDDLE_DOOR_WALK.v, '#f59e0b');
    playSfx('move');
    publishMyCharacter(true);
  }

  function startWalkToWashroom() {
    const me = getMe();
    hideContextMenus();
    cancelCombinedInteractionIfMine();
    if (!me.inRoom) enterRoom();
    me.pose = 'walk';
    me.pendingCoupleAction = null;
    me.pendingSpot = { id: 'washroom', seatU: 0.562, seatV: 0.476, pose: 'bath', facing: -1 };
    me.targetU = MIDDLE_DOOR_WALK.u;
    me.targetV = MIDDLE_DOOR_WALK.v;
    me.facing = MIDDLE_DOOR_WALK.u >= me.u ? 1 : -1;
    spawnClickRipple(MIDDLE_DOOR_WALK.u, MIDDLE_DOOR_WALK.v, '#38bdf8');
    playSfx('move');
    publishMyCharacter(true);
  }

  function toggleDoorEnterExit() {
    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      window.CoupleVenues.switchToVenue('home', false);
      return;
    }
    if (!getMe().inRoom) enterRoom();
    else window.CoupleVenues ? window.CoupleVenues.openWorldMapDialog() : startWalkToExitDoor();
  }

  function enterRoom() {
    const me = getMe();
    me.inRoom = true;
    me.u = MIDDLE_DOOR_WALK.u;
    me.v = MIDDLE_DOOR_WALK.v;
    me.targetU = 0.518;
    me.targetV = 0.585;
    me.pose = 'walk';
    me.facing = -1;
    me.pendingSpot = null;
    playSfx('door');
    sendSpeechBubble('다녀왔어! ♥', false, true);
    addTimelineEntry(state.myRole, `${state.names[state.myRole]}님이 중문으로 방에 들어왔어요`);
    updateDockActiveStates();
    publishMyCharacter(true);
  }

  function completeExitRoom() {
    const me = getMe();
    me.inRoom = false;
    me.pose = 'out';
    me.pendingSpot = null;
    playSfx('door');
    showToast('중문으로 외출했어요 · 하단 [방 입장] 버튼으로 언제든 돌아올 수 있어요');
    addTimelineEntry(state.myRole, `${state.names[state.myRole]}님이 잠시 외출했어요`);
    updateDockActiveStates();
    publishMyCharacter(true);
  }

  // Wardrobe & Styling
  function updateOutfitChipUI() {
    const chip = document.getElementById('current-outfit-chip');
    if (!chip) return;
    chip.textContent = OUTFIT_META[validOutfit(state.outfits[state.myRole])].chip;
  }

  function syncWardrobeModalUI() {
    const isCouple = state.wardrobeScope === 'couple';
    document.getElementById('scope-couple-btn')?.classList.toggle('active', isCouple);
    document.getElementById('scope-mine-btn')?.classList.toggle('active', !isCouple);

    const activeOutfit = validOutfit(state.outfits[state.myRole]);
    document.querySelectorAll('#outfit-cards-grid .outfit-card').forEach(card => {
      const match = isCouple
        ? (state.outfits.girl === card.dataset.outfit && state.outfits.boy === card.dataset.outfit)
        : (activeOutfit === card.dataset.outfit);
      card.classList.toggle('active', match);
    });

    const activeAcc = validAcc(state.accessories[state.myRole]);
    document.querySelectorAll('#acc-chips-grid .acc-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.acc === activeAcc);
    });
  }

  function openWardrobeDialog() {
    hideContextMenus();
    OUTFIT_KEYS.forEach(preloadOutfitAssets);
    syncWardrobeModalUI();
    document.getElementById('wardrobe-dialog')?.showModal();
  }

  function selectOutfitTheme(outfitKey) {
    const outfit = validOutfit(outfitKey);
    preloadOutfitAssets(outfit);

    const isCouple = state.wardrobeScope === 'couple';
    if (isCouple) {
      state.outfits.girl = outfit;
      state.outfits.boy = outfit;
    } else {
      state.outfits[state.myRole] = outfit;
    }

    if (state.activeInteraction) state.activeInteraction.outfit = outfit;

    playSfx('dress');
    updateOutfitChipUI();
    syncWardrobeModalUI();

    const me = getMe();
    const partner = getPartner();
    if (me.inRoom) {
      if (!me.pose.startsWith('sleep')) me.hopVel = 0.0032;
      spawnParticles(me.u, me.v, ['✨', '💗'], 7, 0.06);
    }
    if (isCouple && partner.inRoom) {
      if (!partner.pose.startsWith('sleep')) partner.hopVel = 0.0032;
      spawnParticles(partner.u, partner.v, ['✨', '💕'], 7, 0.06);
    }

    const title = OUTFIT_META[outfit].title;
    const msg = isCouple
      ? `우리 둘 다 [${title}] 커플룩으로 갈아입었어요 ♥`
      : `${state.names[state.myRole]}님이 [${title}] 의상으로 갈아입었어요`;

    showToast(`✨ ${msg}`);
    addTimelineEntry(state.myRole, msg, true);
    publishRealtimeEvent({
      kind: 'wardrobe',
      id: `wd_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      actor: state.myRole,
      scope: state.wardrobeScope,
      outfit
    });
    publishMyCharacter(true);
    bumpAndPublishMeta();
  }

  function selectHeadAccessory(accKey) {
    const acc = validAcc(accKey);
    state.accessories[state.myRole] = acc;
    playSfx('switch');
    syncWardrobeModalUI();

    const me = getMe();
    if (me.inRoom) {
      if (!me.pose.startsWith('sleep')) me.hopVel = 0.0026;
      spawnParticles(me.u, me.v, ['✨'], 5, 0.04);
    }
    if (acc !== 'none') showToast(`✨ [${ACC_META[acc]}] 포인트를 착용했어요`);
    publishMyCharacter(true);
    bumpAndPublishMeta();
  }

  // Natural Couple Skinship / Dedicated 2-Person Interactions
  function getFloorMeetingPointForPartner(partner) {
    if (partner.pose.startsWith('sleep') || isBedSitPose(partner.pose)) {
      return { u: 0.486, v: 0.692 };
    }
    if (partner.pose === 'sit_chair') {
      return { u: 0.418, v: 0.564 };
    }
    return clampToFloor(partner.u, partner.v);
  }

  function requestCoupleInteraction(type) {
    const me = getMe();
    const partner = getPartner();
    hideContextMenus();
    dismissGuideOnce();

    if (!me.inRoom) enterRoom();

    if (!partner.inRoom) {
      playSfx('love');
      spawnParticles(me.u, me.v, ['💌', '💗'], 9);
      sendSpeechBubble('얼른 방으로 돌아와 보고 싶어 ♥', false, true);
      showToast('연인이 외출 중이라 그리움 메시지를 보냈어요');
      return;
    }

    if (me.pose.startsWith('sleep') || isAnySitPose(me.pose)) {
      const wakePt = getFloorMeetingPointForPartner(me);
      me.u = wakePt.u;
      me.v = wakePt.v;
      me.targetU = wakePt.u;
      me.targetV = wakePt.v;
      me.pose = 'idle';
    }

    const meetPt = getFloorMeetingPointForPartner(partner);
    const dist = Math.hypot(meetPt.u - me.u, meetPt.v - me.v);

    if (dist <= 0.095) {
      executeCoupleInteraction(type, state.myRole, true);
    } else {
      const approachOffset = me.u <= meetPt.u ? -0.046 : 0.046;
      const dest = clampToFloor(meetPt.u + approachOffset, meetPt.v + 0.006);
      me.pose = 'walk';
      me.pendingSpot = null;
      me.pendingCoupleAction = type;
      me.targetU = dest.u;
      me.targetV = dest.v;
      me.facing = meetPt.u >= me.u ? 1 : -1;
      spawnClickRipple(meetPt.u, meetPt.v, '#ff4d6d');
      playSfx('move');
      publishMyCharacter(true);
    }
  }

  function executeCoupleInteraction(type, actorRole, isLocalOrigin = false) {
    const actor = state.characters[actorRole];
    const targetRole = actorRole === 'girl' ? 'boy' : 'girl';
    const target = state.characters[targetRole];
    const now = Date.now();

    const actorFloor = (actor.pose.startsWith('sleep') || isAnySitPose(actor.pose))
      ? getFloorMeetingPointForPartner(actor)
      : { u: actor.u, v: actor.v };
    const targetFloor = (target.pose.startsWith('sleep') || isAnySitPose(target.pose))
      ? getFloorMeetingPointForPartner(target)
      : { u: target.u, v: target.v };

    const anchor = clampToFloor((actorFloor.u + targetFloor.u) * 0.5, (actorFloor.v + targetFloor.v) * 0.5);

    if (COMBINED_INTERACTIONS.has(type) && !isPartnerLiveOnline()) {
      if (target.pose.startsWith('sleep') || isAnySitPose(target.pose)) {
        target.pose = 'idle';
        target.u = clampToFloor(anchor.u + 0.032, anchor.v).u;
        target.v = anchor.v;
        target.targetU = target.u;
        target.targetV = target.v;
      }
    }

    const outfit = validOutfit(state.outfits[actorRole] || state.outfits.girl);
    preloadOutfitAssets(outfit);

    const interactionId = `${actorRole}_${type}_${now}_${Math.random().toString(36).slice(2, 5)}`;
    let duration = 3100;
    let loveDelta = 10;
    let logText = '';

    if (type === 'hug') {
      duration = 3400; loveDelta = 12;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v, '꼬옥 안아주기 ♥');
      spawnParticles(anchor.u, anchor.v, ['💗', '💕', '✨'], 12, 0.07);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님을 따뜻하게 안아줬어요 ♥`;
    } else if (type === 'kiss') {
      duration = 3100; loveDelta = 15;
      playSfx('kiss');
      spawnFloatingBadge(anchor.u, anchor.v, '달콤하게 쪽! ♥');
      spawnParticles(anchor.u, anchor.v, ['❤️', '💖', '💕', '✨'], 14, 0.08);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님에게 달콤하게 뽀뽀했어요 ♥`;
    } else if (type === 'pat') {
      duration = 3000; loveDelta = 10;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v, '다정하게 쓰담쓰담 ✨');
      spawnParticles(anchor.u, anchor.v, ['✨', '💛', '💗'], 11, 0.06);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님의 머리를 다정하게 쓰다듬어줬어요`;
    } else if (type === 'shower') {
      duration = 3400; loveDelta = 15;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v - 0.02, '우리 둘이 하트포즈 ♥');
      spawnParticles(anchor.u, anchor.v, ['❤️', '💖', '💗', '✨', '🌸'], 18, 0.12);
      logText = `${state.names[actorRole]}님과 ${state.names[targetRole]}님이 함께 큰 하트 포즈를 만들었어요 ♥`;
    } else if (type === 'poke') {
      duration = 1300; loveDelta = 5;
      if (!target.pose.startsWith('sleep')) target.hopVel = 0.0052;
      playSfx('bubble');
      spawnFloatingBadge(target.u, target.v - 0.02, '볼 콕! ♥');
      spawnParticles(target.u, target.v, ['✨', '💕'], 7, 0.05);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님에게 귀엽게 장난쳤어요`;
    }

    state.activeInteraction = {
      id: interactionId,
      type,
      actor: actorRole,
      outfit,
      u: anchor.u,
      v: anchor.v,
      startedAt: now,
      duration
    };

    if (actor.animalForm || target.animalForm || actor.mountId || target.mountId) {
      if (!actor.pose.startsWith('sleep')) actor.hopVel = 0.0046;
      if (!target.pose.startsWith('sleep')) target.hopVel = 0.0046;
      actor.facing = target.u >= actor.u ? 1 : -1;
      target.facing = -actor.facing;
    }

    updateDockActiveStates();

    if (isLocalOrigin) {
      state.loveScore = Math.min(100, state.loveScore + loveDelta);
      updateLoveMeterUI();
      addTimelineEntry(actorRole, logText, true);
      publishRealtimeEvent({
        kind: 'interaction',
        id: interactionId,
        type,
        actor: actorRole,
        outfit,
        u: Number(anchor.u.toFixed(4)),
        v: Number(anchor.v.toFixed(4)),
        loveScore: state.loveScore,
        at: now
      });
      bumpAndPublishMeta();
      maybeTriggerAICompanionReply(type);
    }
  }

  function maybeTriggerAICompanionReply(triggerKind, userMsg = '') {
    if (!state.aiCompanion || isPartnerLiveOnline()) return;
    const partnerRole = getPartnerRole();
    const partner = getPartner();
    if (!partner.inRoom) return;

    setTimeout(() => {
      if (isPartnerLiveOnline()) return;
      let reply = '';
      if (triggerKind === 'hug') {
        const pool = ['품이 너무 따뜻해 ♥', '헤헤 충전 완료!', '더 꼭 안아줘 ♥'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'kiss') {
        const pool = ['심장 터지겠어.. ♥', '나도 쪽! 사랑해 ♥', '헤헤 부끄럽잖아'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'pat') {
        const pool = ['기분 너무 좋아졌어 ✨', '다정해서 좋아 ♥', '헤헤 더 쓰다듬어줘'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'shower') {
        const pool = ['우리 진짜 잘 어울린다 ♥', '찰칵! 사진 찍어두자 ✨', '사랑해 많이많이 ♥'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'poke') {
        const pool = ['앗 간지러워!', '왜 찔러~ 이리 와 ♥', '깜짝이야 ㅎㅎ'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'chat') {
        if (userMsg.includes('눕자') || userMsg.includes('자자')) {
          reply = '좋아! 침대로 갈게 ♥';
          const bed1 = HOTSPOTS.find(h => h.id === 'bed_1');
          const bed2 = HOTSPOTS.find(h => h.id === 'bed_2');
          const spot = getMe().pose === 'sleep_1' ? bed2 : bed1;
          partner.pose = 'walk';
          partner.pendingSpot = spot;
          partner.targetU = spot.walkU;
          partner.targetV = spot.walkV;
        } else if (userMsg.includes('게임') || userMsg.includes('오목') || userMsg.includes('배구')) {
          reply = '좋아! TV 눌러서 같이 게임하자 🎮';
        } else if (userMsg.includes('노래') || userMsg.includes('음악')) {
          reply = '컴퓨터로 좋아하는 노래 같이 듣자 🎵';
        } else if (userMsg.includes('보고') || userMsg.includes('사랑')) {
          reply = '나도 너무 보고 싶고 사랑해 ♥';
        } else if (userMsg.includes('밥')) {
          reply = '맛있는 거 꼭 챙겨 먹자!';
        } else {
          const pool = ['응응! 듣고 있어 ♥', '맞아맞아 ㅎㅎ', '우리 오늘도 행복하자 ♥'];
          reply = pool[Math.floor(Math.random() * pool.length)];
        }
      }

      if (reply) {
        partner.bubbleText = reply;
        partner.bubblePinned = false;
        partner.bubbleExpiresAt = Date.now() + 7500;
        partner.bubbleId = 'ai_' + Date.now();
        const aiEmote = detectEmoteFromText(reply);
        if (aiEmote) {
          partner.emote = aiEmote;
          partner.emoteUntil = Date.now() + 5000;
        }
        playSfx('bubble');
        renderSpeechBubbleDOM(partnerRole);
        appendKakaoChatMessage({ id: partner.bubbleId, kind: 'user', role: partnerRole, text: reply });
      }
    }, 1450);
  }

  // --------------------------------------------------------------------------
  // 9. Overhead Speech Bubbles, Emote Facial Expressions & KakaoTalk Chat Drawer
  // --------------------------------------------------------------------------
  function getKakaoTimeLabel() {
    const now = new Date();
    const h = now.getHours();
    const ampm = h < 12 ? '오전' : '오후';
    const h12 = h % 12 || 12;
    return `${ampm} ${h12}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function appendKakaoChatMessage(entry) {
    if (!entry || !entry.text) return;
    if (entry.id && state.kakaoMessages.some(m => m.id === entry.id)) return;
    state.kakaoMessages.push({
      id: entry.id || ('km_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
      kind: entry.kind || 'user',
      role: entry.role || 'girl',
      text: entry.text,
      time: entry.time || getKakaoTimeLabel()
    });
    if (state.kakaoMessages.length > 80) {
      state.kakaoMessages = state.kakaoMessages.slice(-80);
    }
    localStorage.setItem(roomKey('kakao'), JSON.stringify(state.kakaoMessages));

    if (state.kakaoCollapsed && entry.kind === 'user' && entry.role !== state.myRole) {
      state.kakaoUnread += 1;
    }
    renderKakaoChatDrawer();
  }

  function setKakaoCollapsed(collapsed, savePref = true) {
    state.kakaoCollapsed = Boolean(collapsed);
    if (!state.kakaoCollapsed) state.kakaoUnread = 0;
    if (savePref) {
      localStorage.setItem('couple_kakao_collapsed', state.kakaoCollapsed ? '1' : '0');
    }
    document.body.classList.toggle('kakao-drawer-open', !state.kakaoCollapsed);
    document.getElementById('kakao-chat-drawer')?.classList.toggle('is-collapsed', state.kakaoCollapsed);
    document.getElementById('kakao-expand-fab')?.classList.toggle('hidden', !state.kakaoCollapsed);
    renderKakaoChatDrawer();
    resizeCanvas();
  }

  function renderKakaoChatDrawer() {
    const titleEl = document.getElementById('kakao-room-title');
    const subEl = document.getElementById('kakao-online-sub');
    const badgeEl = document.getElementById('kakao-unread-badge');
    const listEl = document.getElementById('kakao-chat-list');

    if (titleEl) titleEl.textContent = `${state.names.girl} ♥ ${state.names.boy}`;
    if (subEl) {
      subEl.textContent = isPartnerLiveOnline() ? '🟢 2명 함께 접속 중' : '실시간 커플톡 (말풍선 연동)';
    }
    if (badgeEl) {
      badgeEl.textContent = String(state.kakaoUnread);
      badgeEl.classList.toggle('hidden', state.kakaoUnread <= 0);
    }
    if (!listEl) return;

    listEl.textContent = '';
    const partnerOnline = isPartnerLiveOnline();

    state.kakaoMessages.forEach(msg => {
      if (msg.kind === 'sys') {
        const pill = document.createElement('div');
        pill.className = 'kakao-sys-pill';
        pill.textContent = msg.text;
        listEl.appendChild(pill);
        return;
      }

      const isMine = msg.role === state.myRole;
      const row = document.createElement('div');
      row.className = 'kakao-msg-row ' + (isMine ? 'is-mine' : 'is-partner');

      if (!isMine) {
        const av = document.createElement('img');
        av.className = 'kakao-avatar';
        av.src = msg.role === 'boy' ? 'assets/avatar_boy.png' : 'assets/avatar_girl.png';
        av.alt = '';
        row.appendChild(av);
      }

      const col = document.createElement('div');
      col.className = 'kakao-msg-col';

      if (!isMine) {
        const nm = document.createElement('span');
        nm.className = 'kakao-sender-name';
        nm.textContent = state.names[msg.role] || (msg.role === 'boy' ? '남자친구' : '여자친구');
        col.appendChild(nm);
      }

      const line = document.createElement('div');
      line.className = 'kakao-bubble-line';

      const bub = document.createElement('div');
      bub.className = 'kakao-bubble' + (isPureEmoji(msg.text) ? ' is-big-emoji' : '');
      bub.textContent = msg.text;

      const meta = document.createElement('div');
      meta.className = 'kakao-meta-col';
      if (isMine && !partnerOnline) {
        const unreadOne = document.createElement('span');
        unreadOne.className = 'kakao-read-num';
        unreadOne.textContent = '1';
        meta.appendChild(unreadOne);
      }
      if (msg.time) {
        const tm = document.createElement('span');
        tm.className = 'kakao-time';
        tm.textContent = msg.time;
        meta.appendChild(tm);
      }

      line.append(bub, meta);
      col.appendChild(line);
      row.appendChild(col);
      listEl.appendChild(row);
    });

    listEl.scrollTop = listEl.scrollHeight;
  }

  function applyCharacterEmote(ch, emoteKey, spawnFx = true) {
    if (!ch || !EMOTE_META[emoteKey]) return;
    ch.emote = emoteKey;
    ch.emoteUntil = Date.now() + 5200;
    if (!ch.pose.startsWith('sleep') && !isAnySitPose(ch.pose)) {
      ch.hopVel = 0.0038;
    }
    if (spawnFx && ch.inRoom) {
      const fxMap = {
        love: ['💗', '💕', '✨'],
        kiss: ['💋', '💖', '💕'],
        cry: ['💧', '🥺'],
        laugh: ['✨', '🎵'],
        sleepy: ['💤', '🌙'],
        pout: ['💢', '😤']
      };
      spawnParticles(ch.u, ch.v, fxMap[emoteKey] || ['✨'], 6, 0.05);
    }
  }

  function sendSpeechBubble(text, pinned = false, silentSystem = false) {
    const clean = text.trim();
    if (!clean) return;
    const me = getMe();

    const msgId = `${state.myRole}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const detectedEmote = detectEmoteFromText(clean);

    me.bubbleText = clean;
    me.bubblePinned = pinned;
    me.bubbleExpiresAt = pinned ? (Date.now() + 86400000 * 3) : (Date.now() + 8500);
    me.bubbleId = msgId;
    me.typingUntil = 0;
    if (!me.pose.startsWith('sleep')) me.hopVel = 0.0028;

    if (detectedEmote) {
      applyCharacterEmote(me, detectedEmote, !isPureEmoji(clean));
      playSfx(EMOTE_META[detectedEmote].sfx || 'bubble');
    } else {
      playSfx('bubble');
    }

    if (isPureEmoji(clean)) {
      spawnParticles(me.u, me.v, [clean], 7, 0.06);
      state.loveScore = Math.min(100, state.loveScore + 4);
      updateLoveMeterUI();
    }

    const msgTime = getKakaoTimeLabel();
    if (!silentSystem) {
      appendKakaoChatMessage({ id: msgId, kind: 'user', role: state.myRole, text: clean, time: msgTime });
    }

    renderSpeechBubbleDOM(state.myRole);
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'chat',
      id: msgId,
      role: state.myRole,
      text: clean,
      emote: detectedEmote,
      time: msgTime,
      pinned,
      expiresAt: me.bubbleExpiresAt
    });

    if (!silentSystem) {
      addTimelineEntry(state.myRole, clean);
      maybeTriggerAICompanionReply('chat', clean);
    }
  }

  const speechDomCache = { girl: null, boy: null };

  function renderSpeechBubbleDOM(role) {
    const ch = state.characters[role];
    let dom = speechDomCache[role];
    if (!dom) {
      const bubbleEl = document.getElementById(`bubble-${role}`);
      const textEl = document.getElementById(`bubble-text-${role}`);
      const pinEl = document.getElementById(`pin-tag-${role}`);
      if (!bubbleEl || !textEl || !pinEl) return;
      dom = { bubbleEl, textEl, pinEl, hidden: null, lastId: '', lastText: '', lastPinned: null };
      speechDomCache[role] = dom;
    }

    const now = Date.now();
    const shouldHide = !ch.inRoom || !ch.bubbleText || (!ch.bubblePinned && now > ch.bubbleExpiresAt);
    if (shouldHide) {
      if (dom.hidden !== true) {
        dom.bubbleEl.classList.add('hidden');
        dom.hidden = true;
      }
      return;
    }

    if (dom.lastId === ch.bubbleId && dom.lastText === ch.bubbleText && dom.lastPinned === Boolean(ch.bubblePinned) && dom.hidden === false) {
      return;
    }

    dom.lastText = ch.bubbleText;
    dom.lastPinned = Boolean(ch.bubblePinned);
    dom.textEl.textContent = ch.bubbleText;
    dom.pinEl.classList.toggle('hidden', !ch.bubblePinned);
    dom.bubbleEl.classList.toggle('emoji-only', !ch.bubblePinned && isPureEmoji(ch.bubbleText));

    if (dom.lastId !== ch.bubbleId) {
      dom.lastId = ch.bubbleId;
      dom.bubbleEl.dataset.lastId = ch.bubbleId;
      dom.bubbleEl.classList.remove('hidden');
      dom.hidden = false;
      dom.bubbleEl.style.animation = 'none';
      void dom.bubbleEl.offsetWidth;
      dom.bubbleEl.style.animation = '';
    } else if (dom.hidden !== false) {
      dom.bubbleEl.classList.remove('hidden');
      dom.hidden = false;
    }
  }

  function addTimelineEntry(role, text, skipPublish = false) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.timeline.unshift({
      id: 'tl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      role,
      authorName: state.names[role],
      text,
      time: timeStr
    });
    if (state.timeline.length > 50) state.timeline.length = 50;
    renderTimelineList();
    if (!skipPublish) bumpAndPublishMeta();
  }

  // --------------------------------------------------------------------------
  // 10. Pointer / Drag-Grab / LoL Floor & Furniture Input
  // --------------------------------------------------------------------------
  function findHotspotAt(u, v) {
    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      return window.CoupleVenues.findVenueHotspotAt(u, v);
    }
    let best = null;
    let bestDist = Infinity;
    for (const spot of HOTSPOTS) {
      const d = Math.hypot(u - spot.hitU, v - spot.hitV);
      if (d <= spot.hitR && d < bestDist) {
        bestDist = d;
        best = spot;
      }
    }
    return best;
  }

  function isPointOnRole(role, sx, sy) {
    const ch = state.characters[role];
    if (!ch || !ch.inRoom || window.CoupleVenues?.getCharacterRideOverrideUV?.(role)) return false;
    const pos = uvToScreen(ch.u, ch.v);
    const charH = roomRect.h * (ch.animalForm ? 0.125 : 0.215);
    const charW = charH * 0.48;
    if (ch.pose.startsWith('sleep')) {
      const slpW = roomRect.w * 0.225;
      return Math.hypot(sx - pos.x, sy - pos.y) < slpW * 0.42;
    }
    return (
      sx >= pos.x - charW * 0.68 &&
      sx <= pos.x + charW * 0.68 &&
      sy >= pos.y - charH * 1.04 &&
      sy <= pos.y + 12
    );
  }

  function isPointOnPartner(sx, sy) {
    return isPointOnRole(getPartnerRole(), sx, sy);
  }

  let partnerPress = null; // { startX, startY, pointerId }

  // 8-Slice Radial Emote & Action Wheel State
  const radialState = {
    open: false,
    centerX: 0,
    centerY: 0,
    activeIdx: -1,
    openedByKeyHold: false,
    openedAt: 0
  };
  const RADIAL_LABELS = [
    '🤗 연인 꼭 안아주기',
    '💋 달콤하게 뽀뽀하기',
    '🥰 행복 가득 표정',
    '😘 윙크 뽀뽀 표정',
    '🤣 빵터짐 웃음 표정',
    '🥺 보고싶어 울먹 표정',
    '🐰 아기 동물 미니변신',
    '📸 우리만의 인생네컷'
  ];

  function openRadialWheel(sx, sy, fromKeyHold = false) {
    const wheel = document.getElementById('game-radial-wheel');
    if (!wheel) return;
    document.getElementById('partner-context-menu')?.classList.add('hidden');
    document.getElementById('door-context-menu')?.classList.add('hidden');
    document.getElementById('bed-context-menu')?.classList.add('hidden');
    const pad = 152;
    const cx = Math.round(Math.max(pad, Math.min(window.innerWidth - pad, sx)));
    const cy = Math.round(Math.max(pad, Math.min(window.innerHeight - pad, sy)));
    radialState.open = true;
    radialState.centerX = cx;
    radialState.centerY = cy;
    radialState.activeIdx = -1;
    radialState.openedByKeyHold = fromKeyHold;
    radialState.openedAt = performance.now();
    wheel.style.left = `${cx}px`;
    wheel.style.top = `${cy}px`;
    wheel.classList.remove('hidden');
    updateRadialWheelHighlight(-1);
    playSfx('switch');
  }

  function openRadialWheelAtMe(fromKeyHold = false) {
    const me = getMe();
    const ridePos = window.CoupleVenues?.getCharacterRideOverrideUV?.(state.myRole);
    const anchor = ridePos || me;
    const pos = uvToScreen(anchor.u, anchor.v);
    openRadialWheel(pos.x, pos.y - roomRect.h * 0.09, fromKeyHold);
  }

  function updateRadialWheelHighlight(idx) {
    radialState.activeIdx = idx;
    const ttl = document.getElementById('radial-center-title');
    const sub = document.getElementById('radial-center-sub');
    if (ttl) ttl.textContent = idx >= 0 ? RADIAL_LABELS[idx] : '감정 · 액션 휠';
    if (sub) sub.textContent = idx >= 0 ? '클릭 또는 Q 키를 떼면 실행!' : '마우스 방향 또는 숫자 1~8';
    document.querySelectorAll('#game-radial-wheel .radial-slice').forEach(btn => {
      btn.classList.toggle('is-active', Number(btn.dataset.radialIdx) === idx);
    });
  }

  function executeRadialSliceAction(actSpec) {
    if (!actSpec) return;
    if (actSpec.startsWith('couple:')) {
      requestCoupleInteraction(actSpec.slice(7));
    } else if (actSpec.startsWith('emoji:')) {
      sendSpeechBubble(actSpec.slice(6), false);
    } else if (actSpec === 'sys:animal') {
      toggleAnimalTransformation(false);
    } else if (actSpec === 'sys:photo') {
      window.CoupleVenues?.openPhotoBoothDialog?.();
    }
  }

  function closeRadialWheel(executeActive = false) {
    if (!radialState.open) return;
    const idx = radialState.activeIdx;
    radialState.open = false;
    radialState.activeIdx = -1;
    radialState.openedByKeyHold = false;
    document.getElementById('game-radial-wheel')?.classList.add('hidden');
    if (executeActive && idx >= 0) {
      const sliceBtn = document.querySelector(`#game-radial-wheel .radial-slice[data-radial-idx="${idx}"]`);
      if (sliceBtn) executeRadialSliceAction(sliceBtn.dataset.radialAct);
    }
  }

  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);
    window.CoupleBattle?.setAimUV?.(u, v);

    if (state.grabSession.active) {
      finishDroppingPartner(u, v);
      return;
    }
    // In active Play-Battle mode, Right-Clicking anywhere aims & shoots immediately!
    if (window.CoupleBattle?.handleStagePointerDown?.(u, v, 2, isPointOnPartner(sx, sy))) {
      return;
    }
    if (isPointOnPartner(sx, sy)) {
      openMenuAt('partner-context-menu', sx, sy);
      return;
    }
    if (isPointOnRole(state.myRole, sx, sy)) {
      openRadialWheel(sx, sy, false);
      return;
    }
    const spot = findHotspotAt(u, v);
    if (spot && spot.pose) {
      startWalkToFurnitureSpot(spot);
      return;
    }
    if (window.CoupleVenues?.handleStageBackgroundClick?.(u, v)) {
      return;
    }
    commandMoveToFloor(u, v);
  });

  canvas.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);
    window.CoupleBattle?.setAimUV?.(u, v);

    // If in click-to-drop carry mode, drop partner here!
    if (state.grabSession.active && state.grabSession.clickToDrop) {
      finishDroppingPartner(u, v);
      return;
    }

    const onPartnerNow = isPointOnPartner(sx, sy);
    if (window.CoupleBattle?.handleStagePointerDown?.(u, v, e.button, onPartnerNow)) {
      return;
    }

    if (onPartnerNow) {
      partnerPress = { startX: sx, startY: sy, pointerId: e.pointerId };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      return;
    }

    const spot = findHotspotAt(u, v);
    if (spot) {
      commandGoToHotspot(spot, sx, sy);
      return;
    }

    if (window.CoupleVenues?.handleStageBackgroundClick?.(u, v)) {
      return;
    }

    commandMoveToFloor(u, v);
  });

  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);
    window.CoupleBattle?.setAimUV?.(u, v);

    // Check drag threshold to lift partner!
    if (partnerPress && !state.grabSession.active) {
      if (Math.hypot(sx - partnerPress.startX, sy - partnerPress.startY) >= 7) {
        startGrabbingPartner(false);
      }
    }

    if (state.grabSession.active) {
      canvas.dataset.cursor = 'grab';
      document.getElementById('furniture-hint')?.classList.add('hidden');
      moveGrabbedPartnerTo(u, v);
      return;
    }

    const hintEl = document.getElementById('furniture-hint');
    if (isPointOnPartner(sx, sy)) {
      state.hoveredPartner = true;
      state.hoveredHotspot = null;
      canvas.dataset.cursor = 'partner';
      if (hintEl) {
        const bActive = Boolean(window.CoupleBattle?.isActive?.());
        const bTheme = bActive ? window.CoupleBattle.getCurrentTheme() : null;
        hintEl.textContent = bActive
          ? `${bTheme.icon} 클릭하여 ${state.names[getPartnerRole()]}에게 공격 발사!!`
          : `💗 ${state.names[getPartnerRole()]} (클릭: 스킨십 · 드래그: 들어서 옮기기)`;
        hintEl.style.left = `${sx}px`;
        hintEl.style.top = `${sy}px`;
        hintEl.classList.remove('hidden');
      }
      return;
    }

    state.hoveredPartner = false;
    const spot = findHotspotAt(u, v);
    state.hoveredHotspot = spot;
    if (spot && hintEl) {
      canvas.dataset.cursor = spot.portalTo || spot.id === 'middle_door' ? 'portal' : 'interact';
      hintEl.textContent = spot.label;
      hintEl.style.left = `${sx}px`;
      hintEl.style.top = `${sy}px`;
      hintEl.classList.remove('hidden');
    } else if (hintEl) {
      const curVenue = window.CoupleVenues?.getCurrentVenue?.();
      const diving = window.CoupleVenues?.isRoleDivingInTank?.(state.myRole);
      let bgHint = window.CoupleVenues?.getBackgroundHoverHint?.(u, v, state.myRole) || '';
      if (!bgHint && curVenue === 'aquarium') {
        if (diving && v <= 0.58) bgHint = '🤿 클릭하여 수중 유영 · 고래상어/돌고래/가오리/거북이 클릭 시 탑승!';
        else if (diving && v > 0.63) bgHint = '🪜 클릭하여 수조 밖 관람석으로 나오기';
        else if (v >= 0.05 && v <= 0.58 && u >= 0.05 && u <= 0.93) bgHint = '🍤 클릭하여 물고기 먹이 주기 (하단 [잠수경 수조 입수!]로 직접 들어갈 수 있어요)';
      } else if (curVenue === 'zoo' && v <= 0.60) {
        if (u <= 0.37) bgHint = '🌿 클릭하여 기린·아기코끼리에게 먹이 주기';
        else if (u <= 0.66) bgHint = '🎋 클릭하여 판다 & 유자온천 카피바라에게 간식 주기';
        else bgHint = '🐟 클릭하여 펭귄·홍학 라군에 간식 던져주기';
      } else if (curVenue === 'pool' && window.CoupleVenues?.isPointInPoolWater?.(u, v)) {
        bgHint = '🏊 클릭하여 에메랄드빛 수영장 물속으로 들어가 수영하기!';
      } else if (curVenue === 'beach' && window.CoupleVenues?.isPointInPoolWater?.(u, v)) {
        bgHint = '🌊 클릭하여 시원한 노을 바닷물 파도에 발 담그기!';
      } else if (curVenue === 'park' && u >= 0.45 && v <= 0.28) {
        bgHint = '🍞 클릭하여 헤엄치는 백조 & 오리 가족에게 먹이 주기';
      } else if (curVenue === 'ranch' && v >= 0.56) {
        bgHint = '🐑 양을 직접 클릭하면 쪼르르 달려와 건초를 받아먹어요!';
      } else if (curVenue === 'bamboo' && u >= 0.36 && u <= 0.62 && v <= 0.60) {
        bgHint = '🐟 클릭하여 대나무숲 옥빛 시냇물 비단잉어에게 먹이 주기';
      } else if (curVenue === 'maldives' && u >= 0.64 && v >= 0.70) {
        bgHint = '🐠 클릭하여 수상 해먹 아래 산호초 열대어·바다거북 부르기';
      }

      canvas.dataset.cursor = bgHint ? 'interact' : 'move';
      if (bgHint) {
        hintEl.textContent = bgHint;
        hintEl.style.left = `${sx}px`;
        hintEl.style.top = `${sy}px`;
        hintEl.classList.remove('hidden');
      } else {
        hintEl.classList.add('hidden');
      }
    }
  });

  canvas.addEventListener('pointerup', e => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);
    window.CoupleBattle?.setAimUV?.(u, v);

    if (partnerPress) {
      try { canvas.releasePointerCapture(partnerPress.pointerId); } catch (_) {}
      const wasDragging = state.grabSession.active && !state.grabSession.clickToDrop;
      partnerPress = null;

      if (wasDragging) {
        finishDroppingPartner(u, v);
      } else if (!state.grabSession.active) {
        openMenuAt('partner-context-menu', sx, sy);
      }
    }
  });

  canvas.addEventListener('dblclick', e => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);
    window.CoupleBattle?.setAimUV?.(u, v);

    if (window.CoupleVenues?.isHome?.()) {
      const doorSpot = HOTSPOTS.find(h => h.id === 'middle_door');
      if (doorSpot && Math.hypot(u - doorSpot.hitU, v - doorSpot.hitV) <= doorSpot.hitR * 1.25) {
        hideContextMenus();
        window.CoupleVenues.switchToVenue('plaza', false);
        return;
      }
    } else if (window.CoupleVenues?.handleStageDoubleClick?.(u, v)) {
      return;
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredHotspot = null;
    state.hoveredPartner = false;
    document.getElementById('furniture-hint')?.classList.add('hidden');
  });

  // --------------------------------------------------------------------------
  // 11. 60fps Game Loop, WASD/Arrow Keyboard Controls & Isometric Projection
  // --------------------------------------------------------------------------
  const MOVE_KEY_MAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right'
  };
  const heldMoveKeys = new Set();
  const touchJoystick = { active: false, pointerId: null, vx: 0, vy: 0, originX: 0, originY: 0 };
  let wasKeyboardMoving = false;
  let handKeySyncTimer = 0;

  window.addEventListener('keydown', e => {
    const dir = MOVE_KEY_MAP[e.code];
    if (!dir || e.ctrlKey || e.metaKey || e.altKey) return;
    const active = document.activeElement;
    const tag = active?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || active?.isContentEditable || document.querySelector('dialog[open]')) {
      return;
    }
    e.preventDefault();
    heldMoveKeys.add(dir);
  });

  window.addEventListener('keyup', e => {
    const dir = MOVE_KEY_MAP[e.code];
    if (dir) heldMoveKeys.delete(dir);
  });

  window.addEventListener('blur', () => {
    heldMoveKeys.clear();
  });

  let lastFrameTime = performance.now();
  let bedHeartTimer = 0;
  let musicNoteTimer = 0;
  let statusFxTimer = 0;
  let walkStreamTimer = 0;

  function updatePhysics(dt, nowMs) {
    const dtSec = Math.min(0.05, dt / 1000);
    const isIceRink = window.CoupleVenues?.getCurrentVenue?.() === 'rink';
    window.CoupleVenues?.updateVenueSimulation?.(dtSec, nowMs, state.characters);
    window.CoupleBattle?.update?.(dtSec, nowMs);

    // Continuous WASD / Arrow-Key + Virtual Analog Touch Thumbstick Movement (+ Shift Turbo Booster & Hand-in-Hand Sync!)
    const me = getMe();
    const keyX = (heldMoveKeys.has('right') ? 1 : 0) - (heldMoveKeys.has('left') ? 1 : 0);
    const keyY = (heldMoveKeys.has('down') ? 1 : 0) - (heldMoveKeys.has('up') ? 1 : 0);
    const kx = keyX !== 0 || keyY !== 0 ? keyX : (touchJoystick.active ? touchJoystick.vx : 0);
    const ky = keyX !== 0 || keyY !== 0 ? keyY : (touchJoystick.active ? touchJoystick.vy : 0);

    if ((Math.hypot(kx, ky) > 0.08) && me.inRoom && !me.grabbedBy && !state.grabSession.active) {
      dismissGuideOnce();
      const kLen = Math.max(1, Math.hypot(kx, ky));
      const nx = kx / kLen;
      const ny = ky / kLen;

      // Underwater Snorkel Swimming & Sea Creature Steering in Aquarium Tank!
      if (window.CoupleVenues?.steerUnderwaterDiver?.(nx, ny, dtSec, dt)) {
        wasKeyboardMoving = true;
      } else {
        window.CoupleVenues?.disembarkRide?.(state.myRole);
        cancelCombinedInteractionIfMine();

        const mySpeed = window.CoupleVenues?.getMovementSpeedForRole?.(state.myRole) ?? (isIceRink ? 0.39 : 0.245);
        const nextPt = clampToFloor(me.u + nx * mySpeed * dtSec, me.v + ny * mySpeed * dtSec);

        const prevStepIdx = Math.floor(me.walkPhase / Math.PI);
        me._netVx = nx * mySpeed;
        me._netVy = ny * mySpeed;
        me.u = nextPt.u;
        me.v = nextPt.v;
        me.targetU = nextPt.u;
        me.targetV = nextPt.v;
        me.pendingSpot = null;
        me.pendingCoupleAction = null;
        me.pose = 'walk';
        me.walkPhase += dtSec * (isIceRink ? 19.5 : 16.5);
        const nextStepIdx = Math.floor(me.walkPhase / Math.PI);

        if (Math.abs(nx) > 0.01) me.facing = nx >= 0 ? 1 : -1;
        if (isIceRink) {
          me.iceVx = nx * mySpeed * 0.46;
          me.iceVy = ny * mySpeed * 0.46;
        }
        if (nextStepIdx !== prevStepIdx) spawnStepDust(me.u, me.v);

        if (window.CoupleVenues?.isHandInHand?.()) {
          const partner = getPartner();
          if (partner.inRoom && !partner.grabbedBy) {
            const sideOffset = state.myRole === 'girl' ? 0.052 : -0.052;
            const pDest = clampToFloor(me.u + sideOffset, me.v + 0.004);
            partner.targetU = pDest.u;
            partner.targetV = pDest.v;
            partner.pose = 'walk';
            partner.facing = me.facing;
            handKeySyncTimer += dt;
            if (handKeySyncTimer >= 160) {
              handKeySyncTimer = 0;
              publishRealtimeEvent({
                kind: 'hand_move',
                id: 'hm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
                role: partner.role,
                targetU: Number(pDest.u.toFixed(4)),
                targetV: Number(pDest.v.toFixed(4)),
                facing: me.facing
              });
            }
          }
        }

        wasKeyboardMoving = true;
        walkStreamTimer += dt;
        if (walkStreamTimer >= 110) {
          walkStreamTimer = 0;
          publishMyCharacter(false);
        }
      }
    } else if (wasKeyboardMoving) {
      wasKeyboardMoving = false;
      me._netVx = 0;
      me._netVy = 0;
      if (me.pose === 'walk' && Math.hypot(me.targetU - me.u, me.targetV - me.v) < 0.004) {
        me.pose = 'idle';
        me.walkPhase = 0;
        updateDockActiveStates();
        publishMyCharacter(true);
      }
    }

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      if (!ch.inRoom) return;

      // Smooth secondary motion envelopes: stride start/stop blend, 3D turn-around squash, and elastic jump-landing cushion!
      const isActivelyWalking = ch.pose === 'walk' && !ch.grabbedBy;
      ch._moveBlend = (ch._moveBlend || 0) + ((isActivelyWalking ? 1 : 0) - (ch._moveBlend || 0)) * Math.min(1, dtSec * 14);
      if (ch._lastFacing !== undefined && ch._lastFacing !== ch.facing) {
        ch._lastFacing = ch.facing;
        ch._turnScaleX = 0.62;
      }
      ch._turnScaleX = 1 + ((ch._turnScaleX ?? 1) - 1) * Math.pow(0.76, dt / 16.67);
      if (ch._landSquash > 0.002) {
        ch._landSquash *= Math.pow(0.80, dt / 16.67);
      } else {
        ch._landSquash = 0;
      }

      if (ch.grabbedBy) {
        ch.grabTilt *= Math.pow(0.88, dt / 16.67);
        return;
      }

      if (ch.hopOffset > 0 || ch.hopVel !== 0) {
        const wasAirborne = ch.hopOffset > 0.002;
        ch.hopOffset += ch.hopVel * (dt / 16.67);
        ch.hopVel -= 0.00038 * (dt / 16.67);
        if (ch.hopOffset <= 0) {
          ch.hopOffset = 0;
          ch.hopVel = 0;
          if (wasAirborne) {
            ch._landSquash = 1.0;
            spawnStepDust(ch.u, ch.v);
          }
        }
      }

      if (role === state.myRole && wasKeyboardMoving) {
        return;
      }

      if (ch.pose === 'walk') {
        const du = ch.targetU - ch.u;
        const dv = ch.targetV - ch.v;
        const dist = Math.hypot(du, dv);
        const speed = window.CoupleVenues?.getMovementSpeedForRole?.(role) ?? (isIceRink ? 0.39 : 0.245);

        if (dist <= speed * dtSec || dist < 0.003) {
          ch.u = ch.targetU;
          ch.v = ch.targetV;

          if (role !== state.myRole && !ch.pendingSpot && ch.remoteStreamUntil && Date.now() < ch.remoteStreamUntil) {
            // Remote partner is actively holding WASD/Joystick: keep smooth walk cycle between 110ms stream packets!
            ch.walkPhase += dtSec * (isIceRink ? 19.5 : 16.5);
          } else {
            ch.walkPhase = 0;

            if (ch.pendingSpot) {
              ch.iceVx = 0;
              ch.iceVy = 0;
              const sp = ch.pendingSpot;
              ch.pendingSpot = null;
              if (sp.id === 'exit_now') {
                if (role === state.myRole) completeExitRoom();
                return;
              }
              ch.u = sp.seatU ?? ch.u;
              ch.v = sp.seatV ?? ch.v;
              ch.targetU = ch.u;
              ch.targetV = ch.v;
              ch.pose = sp.pose || 'idle';
              if (sp.facing) ch.facing = sp.facing;
              playSfx('switch');

              if (role === state.myRole) {
                if (ch.pose === 'bath') {
                  spawnParticles(ch.u, ch.v, ['🫧', '✨'], 9, 0.05);
                  sendSpeechBubble('뽀득뽀득 씻고 올게!', false, true);
                }
                updateDockActiveStates();
                publishMyCharacter(true);
              }
            } else if (ch.pendingCoupleAction && role === state.myRole) {
              ch.iceVx = 0;
              ch.iceVy = 0;
              const act = ch.pendingCoupleAction;
              ch.pendingCoupleAction = null;
              ch.pose = 'idle';
              executeCoupleInteraction(act, state.myRole, true);
              publishMyCharacter(true);
            } else {
              ch.pose = 'idle';
              if (role === state.myRole) {
                updateDockActiveStates();
                publishMyCharacter(true);
              }
            }
          }
        } else {
          const prevStepIdx = Math.floor(ch.walkPhase / Math.PI);
          const dirU = du / dist;
          const dirV = dv / dist;
          ch.u += dirU * speed * dtSec;
          ch.v += dirV * speed * dtSec;
          ch.walkPhase += dtSec * (isIceRink ? 19.5 : 16.5);
          if (isIceRink) {
            ch.iceVx = dirU * speed * 0.42;
            ch.iceVy = dirV * speed * 0.42;
          }
          const nextStepIdx = Math.floor(ch.walkPhase / Math.PI);

          if (Math.abs(du) > 0.002) ch.facing = du >= 0 ? 1 : -1;
          if (nextStepIdx !== prevStepIdx) spawnStepDust(ch.u, ch.v);

          if (role === state.myRole) {
            walkStreamTimer += dt;
            if (walkStreamTimer >= 120) {
              walkStreamTimer = 0;
              publishMyCharacter(false);
            }
          }
        }
      } else if (isIceRink && ch.pose === 'idle' && !ch.pendingSpot) {
        // Realistic Ice-Skating Inertia Glide on Stop!
        const glideMag = Math.hypot(ch.iceVx || 0, ch.iceVy || 0);
        if (glideMag > 0.008) {
          const glided = clampToFloor(ch.u + ch.iceVx * dtSec, ch.v + ch.iceVy * dtSec);
          ch.u = glided.u;
          ch.v = glided.v;
          ch.targetU = glided.u;
          ch.targetV = glided.v;
          const friction = Math.pow(0.90, dt / 16.67);
          ch.iceVx *= friction;
          ch.iceVy *= friction;
        } else {
          ch.iceVx = 0;
          ch.iceVy = 0;
        }
      } else if (!isIceRink) {
        ch.iceVx = 0;
        ch.iceVy = 0;
      }
    });

    // Ambient Zzz / Bed hearts
    bedHeartTimer += dtSec;
    if (bedHeartTimer > 1.55) {
      bedHeartTimer = 0;
      const g = state.characters.girl;
      const b = state.characters.boy;
      const gSleep = g.inRoom && g.pose.startsWith('sleep');
      const bSleep = b.inRoom && b.pose.startsWith('sleep');
      if (gSleep && bSleep) spawnParticles(0.51, 0.72, ['💗', '💤'], 2, 0.04);
      else if (gSleep) spawnParticles(0.47, 0.71, ['💤'], 1, 0.01);
      else if (bSleep) spawnParticles(0.53, 0.75, ['💤'], 1, 0.01);
    }

    // Floating musical notes or rain/water droplets from PC speakers when music/ASMR is playing!
    if (window.CoupleMusic?.isPlaying?.()) {
      musicNoteTimer += dtSec;
      if (musicNoteTimer > 1.15) {
        musicNoteTimer = 0;
        const mSnap = window.CoupleMusic.getSnapshot();
        const fxPool = (!mSnap.playing && mSnap.asmrId !== 'none')
          ? [mSnap.asmr?.icon || '♪']
          : ['♪', '♫'];
        spawnParticles(0.325, 0.365, fxPool, 1, 0.04);
      }
    }

    // Subtle activity ambient FX (warm steam for rest, sparkle for study/workout)
    statusFxTimer += dtSec;
    if (statusFxTimer > 2.1) {
      statusFxTimer = 0;
      ['girl', 'boy'].forEach(role => {
        const ch = state.characters[role];
        if (!ch.inRoom || ch.pose !== 'idle' || ch.grabbedBy) return;
        if (ch.activity === 'workout') spawnParticles(ch.u, ch.v - 0.03, ['✨'], 1, 0.03);
        else if (ch.activity === 'eat') spawnParticles(ch.u, ch.v - 0.04, ['♪'], 1, 0.02);
      });
    }

    if (state.activeInteraction && Date.now() - state.activeInteraction.startedAt > state.activeInteraction.duration) {
      state.activeInteraction = null;
      updateDockActiveStates();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dtSec;
      p.u += p.vu * dtSec;
      p.v += p.vv * dtSec;
      p.rot = (p.rot || 0) + (p.vRot || 0) * dtSec;
      if (p.life >= p.maxLife) state.particles.splice(i, 1);
    }

    state.clickRipples = state.clickRipples.filter(r => nowMs - r.bornAt < r.duration);
    state.stepDusts = state.stepDusts.filter(d => nowMs - d.bornAt < d.duration);
    state.floatingBadges = state.floatingBadges.filter(b => nowMs - b.bornAt < b.duration);

    // Record lightweight "샤샤삭" high-speed afterimage trail ghosts whenever ch.shashasakOn is true (both on foot AND on mounts!)
    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      const trails = mountAfterimages[role];
      if (!ch.shashasakOn) {
        if (trails.length) trails.length = 0;
        prevCharUV[role].u = ch.u;
        prevCharUV[role].v = ch.v;
        return;
      }
      for (let i = trails.length - 1; i >= 0; i--) {
        if (nowMs - trails[i].bornAt > 300) trails.splice(i, 1);
      }
      const prev = prevCharUV[role];
      const moved = Math.hypot(ch.u - prev.u, ch.v - prev.v);
      if (ch.inRoom && moved > 0.0022 && moved < 0.22) {
        if (nowMs - lastAfterimageAt[role] >= 30) {
          lastAfterimageAt[role] = nowMs;
          trails.push({ u: prev.u, v: prev.v, facing: ch.facing, bornAt: nowMs });
          if (trails.length > 6) trails.shift();
        }
        prev.u = ch.u;
        prev.v = ch.v;
      } else if (moved >= 0.0022) {
        prev.u = ch.u;
        prev.v = ch.v;
      }
    });
  }

  function tracePolyPath(poly) {
    ctx.beginPath();
    poly.forEach((pt, idx) => {
      const s = uvToScreen(pt.u, pt.v);
      if (idx === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.closePath();
  }

  function drawClippedRoomOverlay(poly) {
    if (!isReady(roomImg)) return;
    ctx.save();
    tracePolyPath(poly);
    ctx.clip();
    ctx.drawImage(roomImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
    ctx.restore();
  }

  // Exact 2D Isometric Affine Screen Renderer (projects logical WxH canvas onto 3D screen bezel quad!)
  function drawInIsoQuad(quad, logicalW, logicalH, drawFn) {
    const tl = uvToScreen(quad[0].u, quad[0].v);
    const tr = uvToScreen(quad[1].u, quad[1].v);
    const bl = uvToScreen(quad[3].u, quad[3].v);

    ctx.save();
    tracePolyPath(quad);
    ctx.clip();
    ctx.transform(
      (tr.x - tl.x) / logicalW,
      (tr.y - tl.y) / logicalW,
      (bl.x - tl.x) / logicalH,
      (bl.y - tl.y) / logicalH,
      tl.x,
      tl.y
    );
    drawFn(logicalW, logicalH);

    // Realistic subtle diagonal glass reflection sheen
    const sheen = ctx.createLinearGradient(0, 0, logicalW, logicalH);
    sheen.addColorStop(0, 'rgba(255,255,255,0.13)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, logicalW, logicalH);
    ctx.restore();
  }

  function drawRealisticScreens(nowMs) {
    const musicSnap = window.CoupleMusic?.getSnapshot?.();
    const musicOn = Boolean(musicSnap?.playing || (musicSnap?.asmrId && musicSnap.asmrId !== 'none'));
    const someoneStudying = (state.characters.girl.inRoom && state.characters.girl.activity === 'study') ||
                            (state.characters.boy.inRoom && state.characters.boy.activity === 'study');
    const someoneAtChair = !isCombinedInteractionActive() && (
      (state.characters.girl.inRoom && state.characters.girl.pose === 'sit_chair') ||
      (state.characters.boy.inRoom && state.characters.boy.pose === 'sit_chair')
    );
    const pcVisible = state.pcOn || musicOn || someoneStudying || someoneAtChair;

    // 1. Triple PC Monitors (Left, Center Ultrawide, Right)
    if (pcVisible) {
      // Soft desk surface reflection glow on keyboard mat
      const deskPos = uvToScreen(0.308, 0.405);
      const dRad = roomRect.w * 0.085;
      const dg = ctx.createRadialGradient(deskPos.x, deskPos.y, 2, deskPos.x, deskPos.y, dRad);
      dg.addColorStop(0, musicOn ? 'rgba(168, 85, 247, 0.16)' : 'rgba(56, 189, 248, 0.14)');
      dg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(deskPos.x, deskPos.y, dRad, 0, Math.PI * 2);
      ctx.fill();

      // Left Angled Monitor: Playlist / Notes Sidebar
      drawInIsoQuad(MON_LEFT_QUAD, 60, 100, (w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = musicOn ? (musicSnap.track.colorA || '#6366f1') : '#1e293b';
        ctx.fillRect(5, 8, w - 10, 18);
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i === 1 && musicOn ? '#38bdf8' : 'rgba(255,255,255,0.22)';
          ctx.fillRect(6, 33 + i * 12, w - 14, 6);
        }
      });

      // Center Ultrawide Monitor: Live Audio Spectrum Visualizer or Study Workspace
      drawInIsoQuad(MON_CENTER_QUAD, 160, 92, (w, h) => {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        if (musicOn) {
          bg.addColorStop(0, musicSnap.track.colorA || '#312e81');
          bg.addColorStop(1, musicSnap.track.colorB || '#be185d');
        } else if (someoneStudying) {
          bg.addColorStop(0, '#0f172a');
          bg.addColorStop(1, '#1e3a5f');
        } else {
          bg.addColorStop(0, '#1e293b');
          bg.addColorStop(1, '#334155');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Top macOS/Window bar
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.fillRect(0, 0, w, 12);
        ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(7, 6, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(14, 6, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(21, 6, 2.2, 0, Math.PI * 2); ctx.fill();

        if (musicOn) {
          // Animated 12-bar Rhythmic Equalizer
          const barCount = 12;
          const bw = 7.5;
          const startX = 18;
          for (let i = 0; i < barCount; i++) {
            const wave = Math.sin(nowMs * 0.008 + i * 0.75) * 0.5 + 0.5;
            const wave2 = Math.cos(nowMs * 0.013 - i * 0.4) * 0.5 + 0.5;
            const bh = 8 + (wave * 0.65 + wave2 * 0.35) * 44;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.fillRect(startX + i * (bw + 3.2), h - 16 - bh, bw, bh);
          }
          // Progress bar
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(18, h - 9, w - 36, 3);
          const prog = ((nowMs * 0.02) % 100) / 100;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(18, h - 9, (w - 36) * prog, 3);
        } else if (someoneStudying) {
          // Clean Study Document & Focus Ring
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillRect(14, 20, 86, 60);
          ctx.fillStyle = '#94a3b8';
          for (let r = 0; r < 5; r++) ctx.fillRect(20, 27 + r * 9, 64 - (r % 2) * 18, 4);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(128, 50, 17, 0, Math.PI * 1.65);
          ctx.stroke();
        } else {
          // Cozy Idle Couple Wallpaper + Dock
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.48, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.fillRect(w * 0.28, h - 12, w * 0.44, 6);
        }
      });

      // Right Side Monitor: Chat / Widget Panel
      drawInIsoQuad(MON_RIGHT_QUAD, 76, 86, (w, h) => {
        ctx.fillStyle = '#162032';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255, 77, 109, 0.78)';
        ctx.fillRect(8, 14, 42, 12);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.fillRect(24, 32, 44, 12);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(8, 52, w - 16, 20);
      });
    }

    // 2. Wall-Mounted TV Screen (Exact Bezel Projection + Live YouTube Projection/Thumbnail OR Live Game Preview!)
    const ytActive = Boolean(window.CoupleYouTube?.isActive?.());
    const ytProjected = Boolean(window.CoupleYouTube?.isProjected?.());
    const ytSnap = window.CoupleYouTube?.getSnapshot?.();
    if (state.tvOn || ytActive) {
      // Subtle ambient wall bounce glow behind TV
      const tvCenter = uvToScreen(0.751, 0.442);
      const tRad = roomRect.w * 0.11;
      const tg = ctx.createRadialGradient(tvCenter.x, tvCenter.y, 4, tvCenter.x, tvCenter.y, tRad);
      tg.addColorStop(0, ytActive ? 'rgba(56, 189, 248, 0.24)' : 'rgba(56, 189, 248, 0.20)');
      tg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tvCenter.x, tvCenter.y, tRad, 0, Math.PI * 2);
      ctx.fill();

      const activeGame = window.CoupleArcade?.getActiveGame?.() || 'gomoku';

      drawInIsoQuad(TV_SCREEN_QUAD, 160, 100, (w, h) => {
        if (ytActive) {
          // Render Live YouTube Video Thumbnail (also serves as zero-flicker poster under #yt-world-screen-stage!)
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, w, h);

          const thumbImg = window.CoupleYouTube?.getThumbnailImage?.(ytSnap?.videoId);
          if (thumbImg) {
            const iw = thumbImg.naturalWidth, ih = thumbImg.naturalHeight;
            const sh = iw * (9 / 16);
            const sy = Math.max(0, (ih - sh) * 0.5);
            ctx.drawImage(thumbImg, 0, sy, iw, sh, 0, 0, w, h);
          } else {
            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);
          }

          if (!ytProjected) {
            const vig = ctx.createLinearGradient(0, h * 0.5, 0, h);
            vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
            vig.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, h * 0.5, w, h * 0.5);

            ctx.fillStyle = 'rgba(255,255,255,0.26)';
            ctx.fillRect(10, h - 7, w - 20, 2.6);
            const ytProg = ytSnap?.playing ? (((ytSnap.estimatedTime || 0) % 180) / 180) : 0.35;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(10, h - 7, (w - 20) * ytProg, 2.6);
          }
        } else if (activeGame === 'waterballoon') {
          // Live Mini Crazy Water-Balloon Arena Preview on Wall TV!
          ctx.fillStyle = '#86efac';
          ctx.fillRect(0, 0, w, h);
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 8; c++) {
              if ((r + c) % 2 === 0) {
                ctx.fillStyle = '#bbf7d0';
                ctx.fillRect(c * 20, r * 20, 20, 20);
              }
            }
          }
          // Gift blocks
          ctx.fillStyle = '#fb923c';
          [[2, 1], [5, 1], [3, 3], [6, 3]].forEach(([gx, gy]) => ctx.fillRect(gx * 20 + 2, gy * 20 + 2, 16, 16));
          // Pulsing water balloon & cross stream
          const pulse = 6.5 + Math.sin(nowMs * 0.012) * 1.4;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.fillRect(4 * 20 + 4, 20, 12, 60);
          ctx.fillRect(2 * 20, 2 * 20 + 4, 80, 12);
          ctx.fillStyle = '#0ea5e9';
          ctx.beginPath(); ctx.arc(4 * 20 + 10, 2 * 20 + 10, pulse, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(28, 50, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(132, 50, 6.5, 0, Math.PI * 2); ctx.fill();
        } else if (activeGame === 'volleyball') {
          // Live Mini Beach Volleyball Preview on Wall TV!
          const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
          sky.addColorStop(0, '#38bdf8');
          sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(0, h * 0.78, w, h * 0.22);
          // Net
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(w * 0.5 - 1.5, h * 0.46, 3, h * 0.34);
          // Animated bouncing mini players & volleyball
          const p1x = w * 0.26 + Math.sin(nowMs * 0.004) * 14;
          const p2x = w * 0.74 + Math.cos(nowMs * 0.004) * 14;
          ctx.fillStyle = '#ff4d6d';
          ctx.beginPath(); ctx.arc(p1x, h * 0.72, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3182f6';
          ctx.beginPath(); ctx.arc(p2x, h * 0.72, 9, 0, Math.PI * 2); ctx.fill();

          const bt = (Math.sin(nowMs * 0.0045) + 1) * 0.5;
          const bx = w * 0.24 + bt * (w * 0.52);
          const by = h * 0.62 - Math.sin(bt * Math.PI) * 38;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(bx, by, 6.5, 0, Math.PI * 2); ctx.fill();
        } else if (activeGame === 'gomoku') {
          // Live Mini Gomoku Board on Wall TV
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#deb887';
          ctx.fillRect(36, 8, 88, 84);
          ctx.strokeStyle = 'rgba(72,45,18,0.45)';
          ctx.lineWidth = 1;
          for (let i = 1; i <= 5; i++) {
            ctx.beginPath(); ctx.moveTo(36 + i * 14.5, 12); ctx.lineTo(36 + i * 14.5, 88); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(40, 8 + i * 14); ctx.lineTo(120, 8 + i * 14); ctx.stroke();
          }
          ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(80, 50, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(94, 50, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(80, 36, 5, 0, Math.PI * 2); ctx.fill();
        } else {
          // Quoridor Strategic Maze Preview on Wall TV
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#44403c';
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 5; c++) {
              ctx.fillRect(34 + c * 19, 12 + r * 19, 15, 15);
            }
          }
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(53, 28, 34, 3);
          ctx.fillRect(88, 31, 3, 34);
          ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(80, 20, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3182f6'; ctx.beginPath(); ctx.arc(80, 76, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      });
    }
  }

  // Vector Head Accessories
  function drawHeadAccessory(acc, poseMode, w, h) {
    if (!acc || acc === 'none') return;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ink = '#382a2c';
    const isSide = (poseMode === 'walk' || poseMode === 'sit');
    const faceShiftX = isSide ? -w * 0.045 : 0;

    if (acc === 'ribbon') {
      const rx = faceShiftX + w * 0.19;
      const ry = -h * 0.90;
      const s = Math.max(7, w * 0.13);
      ctx.translate(rx, ry);
      ctx.rotate(0.24);
      ctx.fillStyle = '#ff4d6d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.75, -s * 1.05, s * 0.15);
      ctx.quadraticCurveTo(-s * 0.95, s * 0.85, 0, 0);
      ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 1.15, -s * 0.75, s * 1.05, s * 0.15);
      ctx.quadraticCurveTo(s * 0.95, s * 0.85, 0, 0);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ff758f';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (acc === 'cat') {
      const earW = Math.max(8, w * 0.14);
      const earH = earW * 1.05;
      const yBase = -h * 0.915;
      const drawEar = (cx, tilt) => {
        ctx.save();
        ctx.translate(faceShiftX + cx, yBase);
        ctx.rotate(tilt);
        ctx.fillStyle = '#433330';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-earW * 0.55, earH * 0.25);
        ctx.lineTo(0, -earH * 0.78);
        ctx.lineTo(earW * 0.55, earH * 0.25);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#ff9ebb';
        ctx.beginPath();
        ctx.moveTo(-earW * 0.28, earH * 0.16);
        ctx.lineTo(0, -earH * 0.42);
        ctx.lineTo(earW * 0.28, earH * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawEar(-w * 0.21, -0.32);
      drawEar(w * 0.21, 0.32);
    } else if (acc === 'flower') {
      const fx = faceShiftX + w * 0.20;
      const fy = -h * 0.875;
      const r = Math.max(4.5, w * 0.068);
      ctx.translate(fx, fy);
      ctx.fillStyle = '#ff9ebb';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r * 0.82, Math.sin(ang) * r * 0.82, r * 0.62, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (acc === 'crown') {
      const cw = Math.max(13, w * 0.24);
      const chH = cw * 0.66;
      ctx.translate(faceShiftX, -h * 0.965);
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.48, 0);
      ctx.lineTo(-cw * 0.56, -chH * 0.85);
      ctx.lineTo(-cw * 0.20, -chH * 0.38);
      ctx.lineTo(0, -chH);
      ctx.lineTo(cw * 0.20, -chH * 0.38);
      ctx.lineTo(cw * 0.56, -chH * 0.85);
      ctx.lineTo(cw * 0.48, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.arc(0, -chH * 0.34, cw * 0.09, 0, Math.PI * 2); ctx.fill();
    } else if (acc === 'glasses') {
      const ey = -h * 0.678;
      const lensR = Math.max(5.5, w * 0.105);
      const gap = w * 0.145;
      const cx = isSide ? -w * 0.055 : 0;
      ctx.strokeStyle = '#2b2d42';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.75;
      ctx.beginPath(); ctx.arc(cx - gap, ey, lensR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + gap, ey, lensR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - gap + lensR, ey);
      ctx.quadraticCurveTo(cx, ey - 2.2, cx + gap - lensR, ey);
      ctx.stroke();
    } else if (acc === 'sunglasses') {
      const ey = -h * 0.678;
      const lw = Math.max(7.5, w * 0.145);
      const lh = lw * 0.72;
      const gap = w * 0.148;
      const cx = isSide ? -w * 0.055 : 0;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      [-gap, gap].forEach(ox => {
        ctx.beginPath();
        ctx.roundRect(cx + ox - lw * 0.5, ey - lh * 0.5, lw, lh, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.moveTo(cx + ox - lw * 0.25, ey - lh * 0.22);
        ctx.lineTo(cx + ox - lw * 0.05, ey + lh * 0.18);
        ctx.stroke();
        ctx.strokeStyle = '#fde68a';
      });
      ctx.beginPath();
      ctx.moveTo(cx - gap + lw * 0.5, ey - 1);
      ctx.lineTo(cx + gap - lw * 0.5, ey - 1);
      ctx.stroke();
    } else if (acc === 'bunny') {
      const drawBunnyEar = (ox, tilt) => {
        ctx.save();
        ctx.translate(faceShiftX + ox, -h * 0.945);
        ctx.rotate(tilt);
        const ew = Math.max(6.5, w * 0.115);
        const eh = ew * 2.15;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.ellipse(0, -eh * 0.42, ew * 0.5, eh * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f9a8d4';
        ctx.beginPath();
        ctx.ellipse(0, -eh * 0.40, ew * 0.25, eh * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawBunnyEar(-w * 0.15, -0.18);
      drawBunnyEar(w * 0.15, 0.18);
    } else if (acc === 'beret') {
      ctx.translate(faceShiftX + w * 0.02, -h * 0.94);
      ctx.rotate(0.14);
      const bw = Math.max(18, w * 0.44);
      const bh = bw * 0.42;
      ctx.fillStyle = '#fda4af';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, bw * 0.5, bh * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -bh * 0.48);
      ctx.lineTo(2, -bh * 0.72);
      ctx.stroke();
    } else if (acc === 'halo') {
      const floatY = Math.sin(performance.now() * 0.005) * 2.0;
      ctx.translate(faceShiftX, -h * 1.02 + floatY);
      const rw = Math.max(14, w * 0.28);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, rw, rw * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, -0.5, rw * 0.96, rw * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function isCombinedInteractionActive() {
    const inter = state.activeInteraction;
    if (!inter || !COMBINED_INTERACTIONS.has(inter.type)) return false;
    if (!state.characters.girl.inRoom || !state.characters.boy.inRoom) return false;
    if (state.characters.girl.grabbedBy || state.characters.boy.grabbedBy) return false;
    if (state.characters.girl.animalForm || state.characters.boy.animalForm) return false;
    if (state.characters.girl.mountId || state.characters.boy.mountId) return false;
    if (window.CoupleVenues?.getCharacterRideOverrideUV?.('girl') || window.CoupleVenues?.getCharacterRideOverrideUV?.('boy')) return false;
    return Boolean(getCoupleSprite(inter.outfit, inter.type));
  }

  function drawCombinedCoupleInteraction(inter, nowMs) {
    const sprite = getCoupleSprite(inter.outfit, inter.type);
    if (!sprite) return;

    const pos = uvToScreen(inter.u, inter.v);
    const elapsedMs = Math.max(0, Date.now() - inter.startedAt);
    const progress = Math.min(1, elapsedMs / inter.duration);

    let popScale = 1;
    if (elapsedMs < 240) {
      const t = elapsedMs / 240;
      popScale = 0.90 + Math.sin(t * Math.PI * 0.72) * 0.145;
    } else if (progress > 0.88) {
      const t = (progress - 0.88) / 0.12;
      popScale = 1 - t * 0.03;
    }

    const sway = Math.sin(nowMs * 0.0052) * 0.022;
    const breatheY = 1 + Math.sin(nowMs * 0.0065) * 0.012;
    const depthScale = 0.88 + inter.v * 0.22;
    const heightFactor = inter.type === 'shower' ? 0.246 : 0.224;
    const baseH = roomRect.h * heightFactor * depthScale;
    const baseW = baseH * (sprite.naturalWidth / sprite.naturalHeight);

    ctx.save();
    ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.36)' : 'rgba(25, 31, 40, 0.17)';
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y - 2, baseW * 0.38, baseW * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();

    const ringPulse = 1 + Math.sin(nowMs * 0.008) * 0.06;
    ctx.strokeStyle = 'rgba(255, 77, 109, 0.48)';
    ctx.fillStyle = 'rgba(255, 77, 109, 0.09)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y - 2, baseW * 0.45 * ringPulse, baseW * 0.165 * ringPulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.translate(pos.x, pos.y);
    ctx.rotate(sway);
    ctx.scale(popScale, popScale * breatheY);
    ctx.drawImage(sprite, -baseW * 0.5, -baseH, baseW, baseH);
    ctx.restore();
  }

  function drawIsometricWorkoutMat(x, y, w, role) {
    ctx.save();
    ctx.translate(x, y - 3);
    ctx.rotate(-0.46); // aligns with isometric wooden floor planks!
    const mw = w * 1.18;
    const mh = w * 0.46;
    ctx.fillStyle = role === 'girl' ? 'rgba(255, 143, 171, 0.55)' : 'rgba(96, 165, 250, 0.52)';
    ctx.strokeStyle = role === 'girl' ? 'rgba(214, 51, 92, 0.65)' : 'rgba(37, 99, 235, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-mw * 0.5, -mh * 0.5, mw, mh, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Draw Independent Shashasak (샤샤삭) Multi-Ghost Afterimages, Elemental Aura & Natural Hand-Held Venue Props!
  function drawShashasakTrailGhosts(ch, shDef, nowMs, ghostSprite, ghostH, liftPx = 0) {
    const trails = mountAfterimages[ch.role];
    if (!trails || !trails.length || !shDef) return;

    ctx.save();
    const col = shDef.trailColor || '#38bdf8';
    const accCol = shDef.accentColor || '#fde047';
    trails.forEach((tr, idx) => {
      const age = (nowMs - tr.bornAt) / 300;
      if (age >= 1) return;
      const alpha = (1 - age) * 0.36;
      const tp = uvToScreen(tr.u, tr.v);

      // Crisp anime horizontal/diagonal speed-slash streaks ("샤샤삭!")
      ctx.strokeStyle = idx % 2 === 0 ? col : accCol;
      ctx.globalAlpha = Math.min(0.85, alpha * 1.55);
      ctx.lineWidth = 2.4 - age * 1.3;
      ctx.beginPath();
      const dir = tr.facing === 1 ? -1 : 1;
      const sy = tp.y - liftPx - ghostH * (0.22 + (idx % 3) * 0.25);
      ctx.moveTo(tp.x, sy);
      ctx.lineTo(tp.x + dir * (24 + idx * 7), sy);
      ctx.stroke();

      if (shDef.id === 'sakura' && idx % 2 === 0) {
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.ellipse(tp.x + dir * 12, sy - 4, 3.8 * (1 - age * 0.4), 2.1 * (1 - age * 0.4), age * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Translucent ghost clone silhouette
      if (ghostSprite) {
        const gw = ghostH * (ghostSprite.naturalWidth / ghostSprite.naturalHeight);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(tp.x, tp.y - liftPx);
        const flipG = tr.facing === 1 ? -1 : 1;
        ctx.scale(flipG, 1);
        ctx.drawImage(ghostSprite, -gw * 0.5, -ghostH, gw, ghostH);
        ctx.restore();
      }
    });
    ctx.restore();
  }

  function drawShashasakLiveAura(ch, shDef, nowMs, bodyW, bodyH, isMoving) {
    if (!shDef) return;
    ctx.save();
    if (shDef.hasWings) {
      // Hologram Starlight Wings (오로라 윙) — works while walking on foot OR riding!
      const flap = 0.86 + Math.sin(nowMs * (isMoving ? 0.018 : 0.008)) * 0.18;
      ctx.fillStyle = 'rgba(192, 132, 252, 0.34)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
      ctx.lineWidth = 1.6;
      [-1, 1].forEach(s => {
        ctx.beginPath();
        ctx.moveTo(0, -bodyH * 0.54);
        ctx.quadraticCurveTo(s * bodyW * 0.82 * flap, -bodyH * 0.88, s * bodyW * 0.62 * flap, -bodyH * 0.40);
        ctx.quadraticCurveTo(s * bodyW * 0.32, -bodyH * 0.28, 0, -bodyH * 0.45);
        ctx.fill();
        ctx.stroke();
      });
    } else if (shDef.id === 'lightning') {
      // Crackling Cyan/Gold Lightning Arcs (번개 순보)
      ctx.strokeStyle = (Math.floor(nowMs / 65) % 2 === 0) ? '#38bdf8' : '#fde047';
      ctx.lineWidth = isMoving ? 1.9 : 1.3;
      ctx.globalAlpha = isMoving ? 0.92 : 0.62;
      ctx.beginPath();
      const lx = Math.sin(nowMs * 0.045) * bodyW * 0.30;
      ctx.moveTo(-bodyW * 0.32, -bodyH * 0.72);
      ctx.lineTo(lx, -bodyH * 0.48);
      ctx.lineTo(bodyW * 0.34, -bodyH * 0.24);
      ctx.stroke();
    } else if (shDef.id === 'sakura') {
      // Orbiting Sakura Petals (벚꽃 검풍)
      for (let i = 0; i < 3; i++) {
        const ang = nowMs * 0.0045 + i * ((Math.PI * 2) / 3);
        const px = Math.cos(ang) * bodyW * 0.46;
        const py = -bodyH * 0.45 + Math.sin(ang * 1.4) * bodyH * 0.22;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = i === 0 ? '#f472b6' : '#fbcfe8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.2, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (shDef.id === 'flame') {
      // Rising Crimson/Amber Sparks (홍련 화염)
      for (let i = 0; i < 3; i++) {
        const ph = ((nowMs * 0.0022 + i * 0.33) % 1);
        const fx = Math.sin(nowMs * 0.008 + i * 2.1) * bodyW * 0.34;
        const fy = -bodyH * (0.12 + ph * 0.62);
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fb923c';
        ctx.globalAlpha = (1 - ph) * 0.85;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6 * (1 - ph * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (shDef.id === 'wind') {
      // Sonic Mint Wind Ring around Feet (질풍 그림자)
      const pulse = 0.88 + Math.sin(nowMs * 0.012) * 0.14;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -bodyH * 0.10, bodyW * 0.48 * pulse, bodyW * 0.14 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHeldVenueProp(ch, bodyW, bodyH, nowMs, isSeated, localFlipX = 1) {
    if (!ch.heldProp || (ch.heldPropUntil && Date.now() > ch.heldPropUntil)) return;
    const prop = ch.heldProp;
    const bob = Math.sin(nowMs * 0.005 + (ch.role === 'boy' ? 1.1 : 0)) * 2.0;

    // Determine outward hand offset in current transformed space
    // When localFlipX is -1, local -X points RIGHT on screen; when localFlipX is +1 and sprite faces 3/4 left, -X points LEFT.
    // For front-facing idle standing (localFlipX === 1 && ch.pose !== 'walk' && !isSeated), point toward ch.facing!
    const dirLocal = (!isSeated && ch.pose !== 'walk' && localFlipX === 1)
      ? (ch.facing === 1 ? 1 : -1)
      : -1;
    const handX = dirLocal * bodyW * (isSeated ? 0.34 : 0.33);
    const handY = -bodyH * (isSeated ? 0.42 : 0.39) + bob;

    ctx.save();
    ctx.translate(handX, handY);

    if (prop === 'marshmallow') {
      // Long wooden roasting skewer stick extending toward the campfire + plump toasted marshmallow!
      const tipX = dirLocal * bodyW * 0.34;
      const tipY = -bodyH * 0.08 + Math.sin(nowMs * 0.008) * 1.5;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Warm firelight toast glow
      ctx.fillStyle = 'rgba(251, 146, 60, 0.28)';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Plump golden-toasted white marshmallow cylinder
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-5, -4, 10, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    if (prop === 'lantern') {
      // Glowing Golden Sky Wish Lantern held gently in both hands!
      const glowR = Math.max(16, bodyW * 0.34);
      const lg = ctx.createRadialGradient(0, -4, 2, 0, -4, glowR);
      lg.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, -4, glowR, 0, Math.PI * 2);
      ctx.fill();

      const lw = Math.max(12, bodyW * 0.23);
      const lh = lw * 1.28;
      ctx.fillStyle = '#fb923c';
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-lw * 0.5, -lh * 0.75, lw, lh, [lw * 0.42, lw * 0.42, 3, 3]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -lh * 0.12, lw * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Un-mirror horizontal scale before drawing crisp emoji/cup glyphs so icons are never backwards!
    if (localFlipX < 0) ctx.scale(-1, 1);

    if (prop === 'tanghulu') {
      // Glossy Red Candied Strawberry Tanghulu Skewer!
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -14);
      ctx.stroke();
      [-3, -8.5, -14].forEach(sy => {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, sy, 3.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(-1.1, sy - 1.1, 1.0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      return;
    }

    const s = Math.max(0.82, bodyH / 125);
    if (prop === 'champagne' || prop === 'cocktail') {
      // Cel-shaded Crystal Champagne Flute / Tropical Resort Cocktail Glass
      const isCocktail = prop === 'cocktail';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.3;
      // Stem & base
      ctx.beginPath();
      ctx.moveTo(0, 1 * s); ctx.lineTo(0, 7.5 * s);
      ctx.moveTo(-4 * s, 7.5 * s); ctx.lineTo(4 * s, 7.5 * s);
      ctx.stroke();
      // Glass bowl
      ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
      ctx.beginPath();
      if (isCocktail) {
        ctx.moveTo(-6.5 * s, -7.5 * s); ctx.lineTo(6.5 * s, -7.5 * s); ctx.lineTo(0, 1.5 * s);
      } else {
        ctx.roundRect(-3.6 * s, -9 * s, 7.2 * s, 10.5 * s, [1, 1, 4, 4]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden bubbly or sunset coral cocktail fill
      ctx.fillStyle = isCocktail ? '#fb7185' : '#fde047';
      ctx.beginPath();
      if (isCocktail) {
        ctx.moveTo(-4.8 * s, -5.2 * s); ctx.lineTo(4.8 * s, -5.2 * s); ctx.lineTo(0, 1 * s);
      } else {
        ctx.roundRect(-2.8 * s, -6.2 * s, 5.6 * s, 7.2 * s, [0, 0, 3, 3]);
      }
      ctx.closePath();
      ctx.fill();
      if (isCocktail) {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.arc(5.5 * s, -7.5 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (prop === 'cocoa' || prop === 'matcha') {
      const isMatcha = prop === 'matcha';
      ctx.fillStyle = isMatcha ? '#dcfce7' : '#fef3c7';
      ctx.strokeStyle = isMatcha ? '#166534' : '#78350f';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-5.2 * s, -5.5 * s, 10.4 * s, 10.5 * s, [2, 2, 5, 5]);
      ctx.fill();
      ctx.stroke();
      if (!isMatcha) {
        ctx.beginPath();
        ctx.arc(5.4 * s, -0.5 * s, 2.6 * s, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }
      ctx.fillStyle = isMatcha ? '#4ade80' : '#92400e';
      ctx.beginPath();
      ctx.ellipse(0, -4.5 * s, 4.2 * s, 1.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rising warm steam wisps
      for (let w = 0; w < 2; w++) {
        const ph = ((nowMs * 0.0014 + w * 0.5) % 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.68).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc((w === 0 ? -2.2 : 2.2) + Math.sin(ph * 5) * 1.8, -8 * s - ph * 9, 1.5 + ph * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prop === 'popcorn') {
      // Fluffy butter kernels + red/white striped cinema bucket
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.1;
      [[-3.2, -6.5], [0, -7.8], [3.2, -6.5], [-1.5, -5.2], [1.8, -5.2]].forEach(([kx, ky]) => {
        ctx.beginPath(); ctx.arc(kx * s, ky * s, 2.6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-5.8 * s, -4.8 * s); ctx.lineTo(5.8 * s, -4.8 * s);
      ctx.lineTo(4.4 * s, 6.2 * s); ctx.lineTo(-4.4 * s, 6.2 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3.6 * s, -4.4 * s, 2.2 * s, 10.2 * s);
      ctx.fillRect(1.4 * s, -4.4 * s, 2.2 * s, 10.2 * s);
    } else if (prop === 'crepe') {
      // Pastel Pink Cloud Cotton-Candy / Sweet Cone
      ctx.strokeStyle = '#b45309';
      ctx.fillStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3.2 * s, -2 * s); ctx.lineTo(3.2 * s, -2 * s); ctx.lineTo(0, 7.5 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(-3.2 * s, -4.8 * s, 3.8 * s, 0, Math.PI * 2);
      ctx.arc(3.2 * s, -4.8 * s, 3.8 * s, 0, Math.PI * 2);
      ctx.arc(0, -7.8 * s, 4.4 * s, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (prop === 'bouquet') {
      // Cel-shaded Romantic Hydrangea & Rose Bouquet wrapped in pastel ribbon!
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-4.8 * s, -2.5 * s);
      ctx.lineTo(4.8 * s, -2.5 * s);
      ctx.lineTo(1.4 * s, 8.2 * s);
      ctx.lineTo(-1.4 * s, 8.2 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Ribbon bow
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(0, 2.5 * s, 2.1 * s, 0, Math.PI * 2); ctx.fill();
      // Pastel blossoms & green leaves
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(-4.5 * s, -4.5 * s, 3.2 * s, 1.8 * s, -0.5, 0, Math.PI * 2);
      ctx.ellipse(4.5 * s, -4.5 * s, 3.2 * s, 1.8 * s, 0.5, 0, Math.PI * 2);
      ctx.fill();
      [['#f43f5e', -2.8, -5.8], ['#60a5fa', 2.8, -5.8], ['#fb7185', 0, -8.2], ['#fde047', 0, -4.8]].forEach(([col, bx, by]) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = '#4a2535';
        ctx.lineWidth = 1.05;
        ctx.beginPath(); ctx.arc(bx * s, by * s, 2.9 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (prop === 'gelato') {
      // Double-scoop Artisanal Santorini Pistachio & Strawberry Gelato Waffle Cone!
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-3.6 * s, -1.8 * s);
      ctx.lineTo(3.6 * s, -1.8 * s);
      ctx.lineTo(0, 8.0 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac';
      ctx.strokeStyle = '#166534';
      ctx.beginPath(); ctx.arc(-2.2 * s, -4.2 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.strokeStyle = '#be123c';
      ctx.beginPath(); ctx.arc(2.2 * s, -4.4 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.beginPath(); ctx.arc(0, -7.6 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (prop === 'plushie') {
      // Cute Caramel Chibi Teddy Bear Plushie with Rose Ribbon!
      const br = 6.2 * s;
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.3;
      // Ears
      ctx.beginPath();
      ctx.arc(-br * 0.75, -br * 1.15, br * 0.38, 0, Math.PI * 2);
      ctx.arc(br * 0.75, -br * 1.15, br * 0.38, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Body & head
      ctx.beginPath(); ctx.ellipse(0, br * 0.55, br * 0.78, br * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -br * 0.45, br * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Muzzle & eyes
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(0, -br * 0.30, br * 0.36, br * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-br * 0.32, -br * 0.55, 1.1, 0, Math.PI * 2);
      ctx.arc(br * 0.32, -br * 0.55, 1.1, 0, Math.PI * 2);
      ctx.arc(0, -br * 0.34, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // Cute rose bow tie
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(0, br * 0.18, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    } else if (prop === 'ramyun') {
      // Steaming Hangang Foil-Bowl Instant Ramyun + Chopsticks!
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6.2 * s, -2.5 * s);
      ctx.lineTo(6.2 * s, -2.5 * s);
      ctx.lineTo(4.4 * s, 4.8 * s);
      ctx.lineTo(-4.4 * s, 4.8 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.ellipse(0, -2.5 * s, 5.5 * s, 2.0 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.ellipse(0, -2.6 * s, 3.6 * s, 1.1 * s, 0, 0, Math.PI * 2); ctx.fill();
      // Chopsticks
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(1.2 * s, -2.8 * s); ctx.lineTo(6.8 * s, -8.5 * s);
      ctx.moveTo(2.6 * s, -2.4 * s); ctx.lineTo(7.4 * s, -7.2 * s);
      ctx.stroke();
      for (let w = 0; w < 2; w++) {
        const ph = ((nowMs * 0.0016 + w * 0.5) % 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc((w === 0 ? -2 : 1.8) + Math.sin(ph * 6) * 1.6, -5.8 * s - ph * 8, 1.5 + ph * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prop === 'wand') {
      // Glowing Starlight Magic Wand with Twinkling Golden Star Tip!
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2.5 * s, 4.5 * s);
      ctx.lineTo(5.8 * s, -7.8 * s);
      ctx.stroke();
      const pulse = 0.75 + Math.sin(nowMs * 0.012) * 0.25;
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.38 * pulse).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(5.8 * s, -7.8 * s, 6.8 * s * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(5.8 * s, -7.8 * s, 2.8 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (prop === 'tambourine') {
      // Shaking Golden Karaoke Tambourine with Silver Jingles!
      const shake = Math.sin(nowMs * 0.028) * 0.22;
      ctx.save();
      ctx.rotate(shake);
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.arc(0, -1.5 * s, 5.2 * s, 0.35, Math.PI * 2 - 0.35);
      ctx.stroke();
      for (let j = 0; j < 4; j++) {
        const a = 0.7 + j * 1.35;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 5.2 * s, -1.5 * s + Math.sin(a) * 5.2 * s, 1.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (prop === 'perfume') {
      // Crystal Ribbon-Bow Couple Perfume Flacon!
      ctx.fillStyle = 'rgba(244, 114, 182, 0.78)';
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-4.2 * s, -3.8 * s, 8.4 * s, 8.8 * s, 2.6 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.roundRect(-2.0 * s, -7.2 * s, 4.0 * s, 3.4 * s, 1.0 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-1.6 * s, -0.5 * s, 1.2 * s, 0, Math.PI * 2); ctx.fill();
    } else if (prop === 'handbell') {
      // Swinging Golden Christmas Carol Handbell with Crimson Velvet Bow!
      const ring = Math.sin(nowMs * 0.024) * 0.28;
      ctx.save();
      ctx.rotate(ring);
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.roundRect(-1.4 * s, -8.8 * s, 2.8 * s, 4.4 * s, 1.2 * s); ctx.fill();
      const bg = ctx.createLinearGradient(-5 * s, 0, 5 * s, 0);
      bg.addColorStop(0, '#f59e0b');
      bg.addColorStop(0.5, '#fef08a');
      bg.addColorStop(1, '#d97706');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2.8 * s, -4.6 * s);
      ctx.quadraticCurveTo(-4.8 * s, 1.5 * s, -6.0 * s, 3.5 * s);
      ctx.lineTo(6.0 * s, 3.5 * s);
      ctx.quadraticCurveTo(4.8 * s, 1.5 * s, 2.8 * s, -4.6 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0, -4.6 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.arc(0, 4.3 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (prop === 'xmasgift') {
      // Luxury Crimson & Gold Satin-Ribbon Christmas Eve Gift Box!
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(-5.6 * s, -3.5 * s, 11.2 * s, 9.2 * s, 1.8 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-1.4 * s, -3.5 * s, 2.8 * s, 9.2 * s);
      ctx.fillRect(-5.6 * s, 0.2 * s, 11.2 * s, 2.4 * s);
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-2.4 * s, -4.8 * s, 2.6 * s, 1.5 * s, -0.35, 0, Math.PI * 2);
      ctx.ellipse(2.4 * s, -4.8 * s, 2.6 * s, 1.5 * s, 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Draw Cute Glossy Resort Swim Tube & Shimmering Pool Water Ripples around Immersed Swimmer!
  function drawPoolSwimTubeAndRipples(x, waterSurfaceY, bodyW, tubeType, nowMs) {
    ctx.save();
    const rx = bodyW * 0.54;
    const ry = rx * 0.36;

    if (tubeType === 1) {
      // 🦩 Pastel Pink Flamingo Tube
      ctx.fillStyle = '#ff8fab';
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x, waterSurfaceY, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(x - rx * 0.3, waterSurfaceY - ry * 0.3, rx * 0.35, ry * 0.22, -0.2, 0, Math.PI * 2); ctx.fill();
      // Cute Flamingo neck & head at front
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = Math.max(4.5, bodyW * 0.10);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - rx * 0.72, waterSurfaceY - 2);
      ctx.quadraticCurveTo(x - rx * 0.98, waterSurfaceY - ry * 2.1, x - rx * 0.62, waterSurfaceY - ry * 2.3);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(x - rx * 0.52, waterSurfaceY - ry * 2.2, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (tubeType === 2) {
      // 🍩 Strawberry Iced Donut Tube
      ctx.fillStyle = '#fcd34d';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(x, waterSurfaceY + 2, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(x, waterSurfaceY, rx * 0.94, ry * 0.86, 0, 0, Math.PI * 2); ctx.fill();
    } else if (tubeType === 3) {
      // 🦆 Sunny Yellow Ducky Tube
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x, waterSurfaceY, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(x - rx * 0.72, waterSurfaceY - ry * 1.1, rx * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(x - rx * 0.96, waterSurfaceY - ry * 1.05, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Concentric sparkling pool water surface ripples
    const ripPulse = (nowMs * 0.0022) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.82 - ripPulse * 0.55).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, waterSurfaceY + 2, rx * (1.05 + ripPulse * 0.35), ry * (1.05 + ripPulse * 0.35), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCharacter(ch, nowMs) {
    if (!ch.inRoom) return;
    if (window.CoupleVenues?.getCharacterRideOverrideUV?.(ch.role)) return;
    const outfit = validOutfit(state.outfits[ch.role]);
    const acc = validAcc(state.accessories[ch.role]);
    const pos = uvToScreen(ch.u, ch.v);

    const venueDef = window.CoupleVenues?.getDef?.();
    const inHome = !venueDef || venueDef.id === 'home';
    const isIceRink = venueDef?.id === 'rink';
    const inPoolWater = Boolean(window.CoupleVenues?.isPointInPoolWater?.(ch.u, ch.v));
    const poolTube = inPoolWater ? (window.CoupleVenues?.getPoolTubeType?.(ch.role) || 0) : 0;
    const depthScale = inHome ? (0.88 + ch.v * 0.22) : (0.76 + ch.v * 0.34);

    // 0. Lifted / Carried in Mid-Air by Partner!
    if (ch.grabbedBy) {
      const liftImg = ch.animalForm ? getAnimalSprite(ch.role, 'walk2') : getCharSprite(ch.role, outfit, 'lifted');
      if (!liftImg) return;

      const baseH = roomRect.h * (ch.animalForm ? 0.115 : 0.215) * depthScale;
      const baseW = baseH * (liftImg.naturalWidth / liftImg.naturalHeight);
      const liftPx = roomRect.h * 0.048 + Math.sin(nowMs * 0.014) * 3.5;
      const wiggle = ch.grabTilt + Math.sin(nowMs * 0.018) * 0.045;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 4, baseW * 0.25, baseW * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(pos.x, pos.y - liftPx - baseH * 0.85);
      ctx.rotate(wiggle);
      ctx.drawImage(liftImg, -baseW * 0.5, -baseH * 0.15, baseW, baseH);
      ctx.restore();
      return;
    }

    const activeShDef = ch.shashasakOn ? SHASHASAK_CATALOG[validShashasakStyle(ch.shashasakStyle)] : null;

    // 0B. MapleStory-Style 3-Layer Anatomical Mount Riding (100% Decoupled from Shashasak ON/OFF!)
    const mountDef = (ch.mountId && !ch.pose.startsWith('sleep') && !isAnySitPose(ch.pose)) ? MOUNT_CATALOG[ch.mountId] : null;
    if (mountDef) {
      const spinMod = window.CoupleVenues?.getSpinJumpTransform?.(ch.role, nowMs);
      const jumpLift = ch.hopOffset * roomRect.h + (spinMod ? spinMod.liftPx : 0);
      const flipM = ch.facing === 1 ? -1 : 1; // +1 = facing LEFT, -1 = facing RIGHT

      const mImg = loadImg(mountDef.img);
      if (isReady(mImg)) {
        const mH = roomRect.h * mountDef.widthH * depthScale;
        const mW = mH * (mImg.naturalWidth / mImg.naturalHeight);
        const isMoving = ch.pose === 'walk';

        if (activeShDef) {
          drawShashasakTrailGhosts(ch, activeShDef, nowMs, mImg, mH, mountDef.hoverPx || 0);
        }

        let motionLift = mountDef.hoverPx;
        let motionTilt = 0;
        let riderLagBounce = 0;
        if (mountDef.style === 'hover') {
          const wv = Math.sin(nowMs * 0.0038 + (ch.role === 'boy' ? 1.3 : 0));
          motionLift += wv * mountDef.floatAmp;
          riderLagBounce = Math.sin(nowMs * 0.0038 - 0.35 + (ch.role === 'boy' ? 1.3 : 0)) * 1.8;
          if (isMoving) motionTilt = ch.facing * (mountDef.rideMode === 'surf' ? 0.07 : 0.045);
        } else if (mountDef.style === 'wheel') {
          motionLift += isMoving ? Math.sin(nowMs * 0.045) * 1.2 : 0;
          if (isMoving) motionTilt = ch.facing * 0.028;
        } else if (mountDef.style === 'hop') {
          motionLift += isMoving ? Math.abs(Math.sin(ch.walkPhase * 1.15)) * 10 : Math.sin(nowMs * 0.004) * 1.5;
          riderLagBounce = isMoving ? Math.abs(Math.sin(ch.walkPhase * 1.15 - 0.3)) * 2.5 : 0;
        } else if (mountDef.style === 'trot') {
          motionLift += isMoving ? Math.abs(Math.sin(ch.walkPhase * 1.1)) * 4.2 : 0;
          riderLagBounce = isMoving ? Math.sin(ch.walkPhase * 1.1 - 0.3) * 1.6 : 0;
        } else if (mountDef.style === 'gallop') {
          motionLift += (isMoving ? Math.abs(Math.sin(ch.walkPhase)) * 11 : Math.sin(nowMs * 0.0036) * 3.0);
          riderLagBounce = isMoving ? Math.sin(ch.walkPhase - 0.32) * 2.4 : 0;
          if (isMoving) motionTilt = ch.facing * Math.sin(ch.walkPhase) * 0.055;
        }

        const totalMountLift = motionLift + jumpLift;

        ctx.save();
        ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.34)' : 'rgba(25, 31, 40, 0.17)';
        const shScale = Math.max(0.64, 1 - totalMountLift / (mH * 1.1 + 30));
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 1, mW * 0.38 * shScale, mW * 0.12 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (ch.role === state.myRole) {
          ctx.strokeStyle = ch.role === 'girl' ? 'rgba(255, 77, 109, 0.46)' : 'rgba(49, 130, 246, 0.46)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y - 1, mW * 0.43, mW * 0.15, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.translate(pos.x, pos.y - totalMountLift);
        ctx.rotate(motionTilt);

        if (activeShDef) {
          drawShashasakLiveAura(ch, activeShDef, nowMs, mW * 0.85, mH, isMoving);
        }

        // Local Mount Coordinate Space (Natively Facing LEFT: -X is front, +X is rear!)
        ctx.save();
        ctx.scale((flipM) * (ch._turnScaleX || 1), 1 - (ch._landSquash || 0) * 0.05);

        // Live Studio Propulsion Thrusters / Wing Drafts Behind Moving Mounts!
        if (isMoving) {
          const flk = 0.78 + Math.sin(nowMs * 0.032) * 0.22;
          if (ch.mountId === 'robot' || ch.mountId === 'sword') {
            const jetLen = mW * (ch.mountId === 'robot' ? 0.26 : 0.32) * flk;
            const jx = mW * (ch.mountId === 'robot' ? 0.36 : 0.44);
            const jy = -mH * (ch.mountId === 'robot' ? 0.36 : 0.46);
            const jg = ctx.createLinearGradient(jx, jy, jx + jetLen, jy);
            jg.addColorStop(0, 'rgba(125, 211, 252, 0.88)');
            jg.addColorStop(0.5, 'rgba(56, 189, 248, 0.42)');
            jg.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = jg;
            ctx.beginPath();
            ctx.moveTo(jx, jy - mH * 0.07);
            ctx.lineTo(jx + jetLen, jy);
            ctx.lineTo(jx, jy + mH * 0.07);
            ctx.closePath();
            ctx.fill();
          } else if (ch.mountId === 'firedragon' || ch.mountId === 'dragon' || ch.mountId === 'unicorn') {
            const sparkCol = ch.mountId === 'firedragon' ? '251, 146, 60' : (ch.mountId === 'unicorn' ? '244, 114, 182' : '125, 211, 252');
            for (let s = 0; s < 3; s++) {
              const ph = ((nowMs * 0.0028 + s * 0.33) % 1);
              ctx.fillStyle = `rgba(${sparkCol}, ${((1 - ph) * 0.72).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(mW * (0.28 + ph * 0.26), -mH * (0.35 + (s - 1) * 0.10) - ph * 6, 3.0 * (1 - ph * 0.4), 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (ch.mountId === 'car' || ch.mountId === 'scooter') {
            for (let p = 0; p < 2; p++) {
              const ph = ((nowMs * 0.0034 + p * 0.5) % 1);
              ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.46).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(mW * (0.44 + ph * 0.18), -mH * 0.16 - ph * 5, 3.5 + ph * 3.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Layer 1: Base Mount Sprite
        ctx.drawImage(mImg, -mW * 0.5, -mH, mW, mH);

        // Layer 2: Anatomically Aligned 3/4 Rider (Faces the EXACT direction of the mount!)
        const seatLocalX = mountDef.seatX * mW;
        const seatLocalY = -mountDef.seatY * mH - riderLagBounce;
        const rMode = mountDef.rideMode || 'straddle';

        if (ch.animalForm) {
          const petPose = (rMode === 'surf' && isMoving) ? 'walk2' : 'idle';
          const petImg = getAnimalSprite(ch.role, petPose);
          if (petImg) {
            const rH = roomRect.h * 0.094 * depthScale;
            const rW = rH * (petImg.naturalWidth / petImg.naturalHeight);
            ctx.drawImage(petImg, seatLocalX - rW * 0.5, seatLocalY - rH * 0.88, rW, rH);
          }
        } else {
          // Use 'sit' (3/4 left-facing seated pose!) for seated mounts, or standing pose for 'surf' Spirit Sword!
          const riderPose = rMode === 'surf' ? (isMoving ? 'walk1' : 'idle') : 'sit';
          const rSprite = getCharSprite(ch.role, outfit, riderPose);
          if (rSprite) {
            const rScale = rMode === 'surf' ? 0.178 : (rMode === 'car_cockpit' ? 0.145 : 0.158);
            const rH = roomRect.h * rScale * depthScale;
            const rW = rH * (rSprite.naturalWidth / rSprite.naturalHeight);

            ctx.save();
            if (rMode === 'surf') {
              ctx.translate(seatLocalX, seatLocalY + rH * 0.04);
              ctx.rotate(isMoving ? -0.06 : 0);
              ctx.drawImage(rSprite, -rW * 0.5, -rH, rW, rH);
              drawHeadAccessory(acc, isMoving ? 'walk' : 'idle', rW, rH);
              drawHeldVenueProp(ch, rW, rH, nowMs, false, flipM);
            } else if (rMode === 'straddle') {
              ctx.translate(seatLocalX, seatLocalY + rH * 0.28);
              ctx.rotate(isMoving ? -0.045 : 0);
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(-rW, -rH * 1.25);
              ctx.lineTo(rW, -rH * 1.25);
              ctx.lineTo(rW, rH * 0.2);
              ctx.lineTo(-rW * 0.03, rH * 0.2);
              ctx.lineTo(-rW * 0.03, -rH * 0.31);
              ctx.lineTo(-rW, -rH * 0.31);
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(rSprite, -rW * 0.5, -rH, rW, rH);
              drawHeadAccessory(acc, 'sit', rW, rH);
              ctx.restore();
              drawHeldVenueProp(ch, rW, rH, nowMs, true, flipM);
            } else if (rMode === 'cockpit' || rMode === 'car_cockpit') {
              const anchorY = seatLocalY + rH * 0.26;
              ctx.save();
              ctx.beginPath();
              ctx.rect(seatLocalX - rW, anchorY - rH * 1.25, rW * 2, rH * 0.96);
              ctx.clip();
              ctx.translate(seatLocalX, anchorY);
              ctx.drawImage(rSprite, -rW * 0.5, -rH, rW, rH);
              drawHeadAccessory(acc, 'sit', rW, rH);
              ctx.restore();
            } else if (rMode === 'shield') {
              const anchorY = seatLocalY + rH * 0.27;
              ctx.save();
              ctx.beginPath();
              ctx.rect(seatLocalX - rW, anchorY - rH * 1.25, rW * 2, rH * 1.14);
              ctx.clip();
              ctx.translate(seatLocalX, anchorY);
              ctx.rotate(isMoving ? -0.035 : 0);
              ctx.drawImage(rSprite, -rW * 0.5, -rH, rW, rH);
              drawHeadAccessory(acc, 'sit', rW, rH);
              ctx.restore();
            }
            ctx.restore();
          }
        }

        // Layer 3: Foreground Cockpit Canopy / Car Door & Windshield / Scooter Handlebar Shield Occlusion!
        const nw = mImg.naturalWidth;
        const nh = mImg.naturalHeight;
        if (rMode === 'cockpit') {
          const topR = mountDef.fgTopRatio || 0.45;
          ctx.drawImage(
            mImg,
            0, Math.round(nh * topR), nw, Math.round(nh * (1 - topR)),
            -mW * 0.5, -mH * (1 - topR), mW, mH * (1 - topR)
          );
        } else if (rMode === 'car_cockpit') {
          // Overdraw front hood + clear glass windshield (left 54%) AND lower pink car door panel (bottom 52%)!
          ctx.drawImage(mImg, 0, 0, Math.round(nw * 0.54), nh, -mW * 0.5, -mH, mW * 0.54, mH);
          ctx.drawImage(mImg, 0, Math.round(nh * 0.48), nw, Math.round(nh * 0.52), -mW * 0.5, -mH * 0.52, mW, mH * 0.52);
        } else if (rMode === 'shield') {
          // Overdraw Vespa front handlebar & mint leg-shield (left 46%) over rider's knees/toes!
          ctx.drawImage(mImg, 0, 0, Math.round(nw * 0.46), nh, -mW * 0.5, -mH, mW * 0.46, mH);
        }

        ctx.restore();
        ctx.restore();
        return;
      }
    }

    // 0C. Cute Small Animal Form! (Boy -> Fennec Fox 사막여우, Girl -> Snow Bunny 흰토끼)
    if (ch.animalForm) {
      const isFox = ch.role === 'boy';
      let petFrame = 'idle';
      let speciesHopPx = 0;
      let speciesTilt = 0;

      if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
        petFrame = 'sleep';
      } else if (ch.pose === 'walk') {
        if (isFox) {
          const step = Math.floor(ch.walkPhase / (Math.PI * 0.82)) % 2;
          petFrame = step === 0 ? 'walk1' : 'walk2';
          speciesHopPx = inPoolWater ? 0 : Math.abs(Math.sin(ch.walkPhase * 1.15)) * (roomRect.h * 0.015);
          speciesTilt = ch.facing * 0.045;
        } else {
          const hopWave = Math.abs(Math.sin(ch.walkPhase * 0.88));
          petFrame = hopWave < 0.36 ? 'walk1' : 'walk2';
          speciesHopPx = inPoolWater ? 0 : hopWave * (roomRect.h * 0.032);
          speciesTilt = ch.facing * (hopWave - 0.35) * 0.10;
        }
      }

      const petImg = getAnimalSprite(ch.role, petFrame);
      if (!petImg) return;

      const petScale = (ch.pose.startsWith('sleep') ? 0.092 : (inHome ? 0.114 : 0.108));
      const petH = roomRect.h * petScale * depthScale;
      const petW = petH * (petImg.naturalWidth / petImg.naturalHeight);
      const spinMod = window.CoupleVenues?.getSpinJumpTransform?.(ch.role, nowMs);
      const poolSink = inPoolWater ? -petH * 0.28 + Math.sin(nowMs * 0.004) * 2.5 : 0;
      const totalLift = speciesHopPx + ch.hopOffset * roomRect.h + (spinMod ? spinMod.liftPx : 0) + poolSink;

      const flipPet = ch.facing === 1 ? -1 : 1;
      const breathe = 1 + Math.sin(nowMs * 0.0046 + (isFox ? 1.2 : 0)) * 0.020;
      const petLandSq = (ch._landSquash || 0) * 0.08;
      const petAirSt = Math.min(0.08, ch.hopOffset * 1.4);
      const petScaleY = breathe * (1 + petAirSt - petLandSq);
      const scaleX = (spinMod ? spinMod.scaleXMult : 1) * (2 - breathe) * (1 - petAirSt * 0.6 + petLandSq * 0.85) * (ch._turnScaleX || 1);

      if (activeShDef && !inPoolWater && !ch.pose.startsWith('sleep')) {
        drawShashasakTrailGhosts(ch, activeShDef, nowMs, petImg, petH, totalLift);
      }

      ctx.save();
      if (!inPoolWater) {
        ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.32)' : 'rgba(25, 31, 40, 0.16)';
        const shS = Math.max(0.62, 1 - totalLift / (petH * 0.85));
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 1, petW * 0.36 * shS, petW * 0.13 * shS, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.rect(pos.x - petW * 1.5, pos.y - petH * 1.8, petW * 3, petH * 1.72);
        ctx.clip();
      }

      if (ch.role === state.myRole && !inPoolWater) {
        ctx.strokeStyle = ch.role === 'girl' ? 'rgba(255, 77, 109, 0.48)' : 'rgba(49, 130, 246, 0.48)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 1, petW * 0.44, petW * 0.16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.translate(pos.x, pos.y - totalLift);
      if (activeShDef && !inPoolWater) {
        drawShashasakLiveAura(ch, activeShDef, nowMs, petW, petH, ch.pose === 'walk');
      }
      ctx.rotate(speciesTilt);
      const petSquish = window.CoupleBattle?.isSquished?.(ch.role) ? 0.72 : 1;
      ctx.scale(flipPet * scaleX * (petSquish < 1 ? 1.24 : 1), petScaleY * petSquish);
      ctx.drawImage(petImg, -petW * 0.5, -petH, petW, petH);
      window.CoupleBattle?.drawCharacterWeaponAndStatus?.(ctx, ch, petW * 0.9, petH, nowMs, flipPet);

      if (!ch.pose.startsWith('sleep') && !inPoolWater) {
        window.CoupleVenues?.drawEquippedIceSkates?.(
          ctx,
          petW * 0.82,
          petH,
          Boolean(window.CoupleVenues?.isRoleSpeedBoosted?.(ch.role)),
          nowMs,
          ch.role
        );
      }
      ctx.restore();

      if (inPoolWater) {
        drawPoolSwimTubeAndRipples(pos.x, pos.y - petH * 0.08, petW * 0.92, poolTube, nowMs);
      }
      return;
    }

    // 1. Dedicated Isometric / Wide-Venue Sleeping Sprite on Bed or Sunbed
    if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
      const sleepImg = getCharSprite(ch.role, outfit, 'sleep');
      if (!sleepImg) return;

      const breathe = 1 + Math.sin(nowMs * 0.0028 + (ch.role === 'boy' ? 1.2 : 0)) * 0.012;
      const slpW = inHome
        ? (roomRect.w * 0.225)
        : (roomRect.h * (venueDef?.charScale || 0.195) * 1.15 * depthScale);
      const slpH = slpW * (sleepImg.naturalHeight / sleepImg.naturalWidth);
      const bedTilt = inHome ? -0.46 : (venueDef?.sleepTilt ?? -0.08);
      const flipSleep = (!inHome && ch.facing === 1) ? -1 : 1;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.save();
      ctx.rotate(bedTilt);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
      ctx.beginPath();
      ctx.ellipse(0, slpH * 0.06, slpW * 0.44, slpH * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!inHome) ctx.rotate(bedTilt + 0.46);
      ctx.scale(flipSleep, breathe);
      ctx.drawImage(sleepImg, -slpW * 0.5, -slpH * 0.5, slpW, slpH);
      ctx.restore();
      return;
    }

    // 2A. Cozy Cross-Legged Sitting ON TOP of Bed Mattress / Picnic Mat / Beanbag / Tatami!
    if (isBedSitPose(ch.pose)) {
      const bedSitImg = getCharSprite(ch.role, outfit, 'bedsit');
      if (!bedSitImg) return;

      const venueSitScale = inHome ? 1 : (((venueDef?.charScale || 0.195) / 0.205) * depthScale);
      const sitH = roomRect.h * 0.178 * venueSitScale;
      const sitW = sitH * (bedSitImg.naturalWidth / bedSitImg.naturalHeight);
      const breathe = 1 + Math.sin(nowMs * 0.0032 + (ch.role === 'boy' ? 1.0 : 0)) * 0.008;
      // bedsit sprite natively faces 3/4 LEFT; flip to -1 when facing RIGHT (1) in date venues!
      const flipSit = (!inHome && ch.facing === 1) ? -1 : 1;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - 3, sitW * 0.42, sitW * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(pos.x, pos.y);
      ctx.scale(flipSit, breathe);
      ctx.drawImage(bedSitImg, -sitW * 0.5, -sitH, sitW, sitH);
      drawHeadAccessory(acc, 'idle', sitW, sitH);
      drawHeldVenueProp(ch, sitW, sitH, nowMs, true, flipSit);
      ctx.restore();
      return;
    }

    // 2B. Sitting Cleanly in Chair / Bench / Campfire / Cafe Table (Faces Partner Naturally!)
    if (ch.pose === 'sit_chair') {
      const sitImg = getCharSprite(ch.role, outfit, 'sit');
      if (!sitImg) return;

      const venueSitScale = inHome ? 1 : (((venueDef?.charScale || 0.195) / 0.205) * depthScale);
      const sitH = roomRect.h * 0.212 * venueSitScale;
      const sitW = sitH * (sitImg.naturalWidth / sitImg.naturalHeight);
      const breathe = 1 + Math.sin(nowMs * 0.0032 + (ch.role === 'boy' ? 1.0 : 0)) * 0.008;
      // sit sprite natively faces 3/4 LEFT; flip to -1 when ch.facing === 1 in date venues!
      const flipSit = (!inHome && ch.facing === 1) ? -1 : 1;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.scale(flipSit, breathe);
      ctx.drawImage(sitImg, -sitW * 0.5, -sitH, sitW, sitH);
      drawHeadAccessory(acc, 'sit', sitW, sitH);
      drawHeldVenueProp(ch, sitW, sitH, nowMs, true, flipSit);
      ctx.restore();
      return;
    }

    // 3. Standing / Walking / Emote Expression / Live Activity Status Pose
    let poseKey = 'idle';
    let activityLift = 0;
    const hasActiveEmote = Boolean(ch.emote && EMOTE_META[ch.emote] && Date.now() < ch.emoteUntil);

    if (ch.pose === 'walk') {
      const stepIdx = Math.floor(ch.walkPhase / Math.PI) % 2;
      poseKey = stepIdx === 0 ? 'walk1' : 'walk2';
    } else if (hasActiveEmote) {
      poseKey = `emote_${ch.emote}`;
      activityLift = Math.abs(Math.sin(nowMs * 0.008)) * 2.0;
    } else if (ch.activity && ch.activity !== 'none') {
      if (ch.activity === 'workout') {
        const repCycle = (nowMs * 0.0038) % (Math.PI * 2);
        const isUp = Math.sin(repCycle) > 0;
        poseKey = isUp ? 'workout2' : 'workout1';
        activityLift = isUp ? 3.5 : 0;
      } else if (ch.activity === 'eat') {
        poseKey = 'eat';
        activityLift = Math.abs(Math.sin(nowMs * 0.007)) * 2.2;
      } else if (ch.activity === 'study') {
        poseKey = 'study';
      } else if (ch.activity === 'rest') {
        poseKey = 'rest';
      }
    }

    const sprite = getCharSprite(ch.role, outfit, poseKey);
    if (!sprite) return;

    const charScaleFactor = inHome ? 0.215 : (venueDef.charScale || 0.195);
    // workout2 has dumbbells pressed above the head, so 1.11x height keeps head/torso size locked with workout1
    const hMult = poseKey === 'workout2' ? 1.11 : 1.0;
    const baseH = roomRect.h * charScaleFactor * depthScale * hMult;
    const baseW = baseH * (sprite.naturalWidth / sprite.naturalHeight);

    if (ch.pose !== 'walk' && ch.activity === 'workout') {
      drawIsometricWorkoutMat(pos.x, pos.y, roomRect.h * 0.115 * depthScale, ch.role);
    }

    let pokeOffsetX = 0;
    const inter = state.activeInteraction;
    if (inter && inter.type === 'poke' && inter.actor === ch.role) {
      const elapsed = (Date.now() - inter.startedAt) / inter.duration;
      const other = state.characters[ch.role === 'girl' ? 'boy' : 'girl'];
      const dirToOther = other.u >= ch.u ? 1 : -1;
      pokeOffsetX = dirToOther * roomRect.w * 0.022 * Math.sin(Math.min(1, elapsed * 2) * Math.PI);
    }

    const isBeachSurf = inPoolWater && venueDef?.id === 'beach';
    const spinMod = window.CoupleVenues?.getSpinJumpTransform?.(ch.role, nowMs);
    const hopPx = ch.hopOffset * roomRect.h + (spinMod ? spinMod.liftPx : 0);
    const moveEnv = ch._moveBlend ?? (ch.pose === 'walk' ? 1 : 0);
    const strideSin = Math.abs(Math.sin(ch.walkPhase)) * moveEnv;
    const walkBob = strideSin * (baseH * (isIceRink ? 0.011 : 0.033));
    const poolSink = inPoolWater
      ? (isBeachSurf
          ? (-baseH * 0.075 + Math.sin(nowMs * 0.0042 + (ch.role === 'boy' ? 1.1 : 0)) * 1.6)
          : (-baseH * 0.26 + Math.sin(nowMs * 0.0038 + (ch.role === 'boy' ? 1.1 : 0)) * 2.8))
      : 0;
    const totalLift = walkBob + hopPx + activityLift + poolSink;

    if (activeShDef && !inPoolWater) {
      drawShashasakTrailGhosts(ch, activeShDef, nowMs, sprite, baseH, totalLift);
    }

    ctx.save();
    if (!inPoolWater) {
      ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.34)' : 'rgba(25, 31, 40, 0.16)';
      ctx.beginPath();
      const shadowScale = Math.max(0.66, 1 - totalLift / (baseH * 0.55));
      ctx.ellipse(pos.x + pokeOffsetX, pos.y - 2, baseW * 0.34 * shadowScale, baseW * 0.13 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (ch.role === state.myRole) {
        ctx.strokeStyle = ch.role === 'girl' ? 'rgba(255, 77, 109, 0.46)' : 'rgba(49, 130, 246, 0.46)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pos.x + pokeOffsetX, pos.y - 2, baseW * 0.39, baseW * 0.155, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Clip legs below water surface (waist-deep in pool, ankle-deep in shallow beach surf!)
      const clipH = isBeachSurf ? (baseH * 1.77) : (baseH * 1.72);
      ctx.beginPath();
      ctx.rect(pos.x + pokeOffsetX - baseW * 1.5, pos.y - baseH * 1.8, baseW * 3, clipH);
      ctx.clip();
    }

    const idleWave = Math.sin(nowMs * 0.0034 + (ch.role === 'boy' ? 1.4 : 0));
    const airStretch = Math.min(0.068, ch.hopOffset * 1.25);
    const landCushion = (ch._landSquash || 0) * 0.065;
    const rawScaleY = ch.pose === 'walk' ? (1 + (strideSin - 0.5) * 0.020) : (1 + idleWave * 0.010);
    const scaleY = rawScaleY * (1 + airStretch - landCushion);
    const baseScaleMagX = (ch.pose === 'walk' ? (1 - (strideSin - 0.5) * 0.014) : (1 - idleWave * 0.006))
      * (1 - airStretch * 0.55 + landCushion * 0.78)
      * (ch._turnScaleX || 1);
    const scaleMagX = spinMod ? (baseScaleMagX * spinMod.scaleXMult) : baseScaleMagX;
    const flipX = ch.pose === 'walk' ? (ch.facing === -1 ? 1 : -1) : 1;
    const walkLean = moveEnv * (ch.facing * (activeShDef ? 0.082 : (isIceRink ? 0.055 : 0.026)));

    ctx.translate(pos.x + pokeOffsetX, pos.y - totalLift);
    if (activeShDef && !inPoolWater) {
      drawShashasakLiveAura(ch, activeShDef, nowMs, baseW, baseH, ch.pose === 'walk');
    }
    ctx.rotate(walkLean);
    const humanSquish = window.CoupleBattle?.isSquished?.(ch.role) ? 0.74 : 1;
    ctx.scale(flipX * scaleMagX * (humanSquish < 1 ? 1.22 : 1), scaleY * humanSquish);

    ctx.drawImage(sprite, -baseW * 0.5, -baseH, baseW, baseH);
    drawHeldVenueProp(ch, baseW, baseH, nowMs, false, flipX);
    window.CoupleBattle?.drawCharacterWeaponAndStatus?.(ctx, ch, baseW, baseH, nowMs, flipX);
    if (!inPoolWater) {
      window.CoupleVenues?.drawEquippedIceSkates?.(
        ctx,
        baseW,
        baseH,
        Boolean(window.CoupleVenues?.isRoleSpeedBoosted?.(ch.role)),
        nowMs,
        ch.role
      );
    }

    // Expressive Cel-Shaded Emote & Activity Prop Accent for 6-Pose New Outfits (zero OS emojis on canvas!)
    if (SIX_POSE_OUTFITS.has(outfit) && ch.pose !== 'walk') {
      const validBadges = new Set([
        'emote_love', 'emote_kiss', 'emote_cry', 'emote_laugh', 'emote_sleepy', 'emote_pout',
        'rest', 'study', 'eat', 'workout1', 'workout2'
      ]);
      if (validBadges.has(poseKey)) {
        if (poseKey === 'emote_love' || poseKey === 'emote_kiss') {
          ctx.fillStyle = 'rgba(255, 113, 154, 0.34)';
          ctx.beginPath();
          ctx.ellipse(-baseW * 0.16, -baseH * 0.60, baseW * 0.08, baseW * 0.045, 0, 0, Math.PI * 2);
          ctx.ellipse(baseW * 0.16, -baseH * 0.60, baseW * 0.08, baseW * 0.045, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const isHandProp = (poseKey === 'rest' || poseKey === 'study' || poseKey === 'eat');
        const px = isHandProp ? baseW * 0.30 : baseW * 0.34;
        const py = isHandProp ? -baseH * 0.32 : (-baseH * 0.86 + Math.sin(nowMs * 0.008) * 2.5);
        drawCelCharacterPropBadge(ctx, poseKey, px, py, Math.max(14, baseH * 0.145), nowMs);
      }
    }

    // Draw warm rising steam wisps above mug when resting!
    if (poseKey === 'rest') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 2; s++) {
        const phase = ((nowMs * 0.0018) + s * 0.5) % 1;
        const sx = (s === 0 ? -4 : 4) + Math.sin(phase * Math.PI * 2) * 2.5;
        const sy = -baseH * 0.44 - phase * 14;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.75;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (poseKey !== 'workout2') {
      drawHeadAccessory(acc, ch.pose === 'walk' ? 'walk' : poseKey, baseW, baseH);
    }
    ctx.restore();

    if (inPoolWater) {
      const surfaceY = isBeachSurf ? (pos.y - baseH * 0.03) : (pos.y - baseH * 0.08);
      drawPoolSwimTubeAndRipples(pos.x + pokeOffsetX, surfaceY, baseW * (isBeachSurf ? 0.74 : 0.90), isBeachSurf ? 0 : poolTube, nowMs);
    }
  }

  // Dirty-Cached Offscreen Alpha-Masked Isometric Room Lighting Buffers (0.0ms per frame when lighting is steady!)
  function createLightBuf() {
    const c = document.createElement('canvas');
    c.width = 486;
    c.height = 427;
    return c;
  }
  const roomDimBuf = createLightBuf();
  const roomWarmMultBuf = createLightBuf();
  const roomWarmScreenBuf = createLightBuf();
  let cachedDimKey = '';
  let cachedWarmKey = '';
  let cachedHasDimLayer = false;

  function drawRoomAmbientLighting(nowMs) {
    if (!isReady(roomImg)) return;
    const lw = 486;
    const lh = 427;
    const bright = Math.max(0, Math.min(100, Number(state.roomBrightness ?? 100)));
    const sliderDim = (100 - bright) / 100;
    const modeBaseDim = state.lighting === 'night' ? 0.24 : (state.lighting === 'sunset' ? 0.06 : 0);
    const totalDim = Math.min(0.84, sliderDim * 0.80 + modeBaseDim * (1 - sliderDim * 0.65));

    const ytActive = Boolean(window.CoupleYouTube?.isActive?.());
    const tvLit = Boolean(state.tvOn || ytActive);
    const pcLit = Boolean(state.pcOn || window.CoupleMusic?.isPlaying?.());
    const wIntBase = Math.max(0.2, Math.min(1, state.warmMoodIntensity || 0.82));
    const dimKey = `${state.lighting}|${Math.round(bright)}|${state.warmMoodOn ? 1 : 0}|${Math.round(wIntBase * 100)}|${tvLit ? 1 : 0}|${pcLit ? 1 : 0}`;

    // 1. Re-bake Interior Room Dimming & Cutouts ONLY when lighting parameters change!
    if (dimKey !== cachedDimKey) {
      cachedDimKey = dimKey;
      cachedHasDimLayer = (totalDim > 0.008 || state.lighting === 'sunset');
      if (cachedHasDimLayer) {
        const dCtx = roomDimBuf.getContext('2d');
        dCtx.save();
        dCtx.globalCompositeOperation = 'source-over';
        dCtx.clearRect(0, 0, lw, lh);

        if (state.lighting === 'sunset') {
          dCtx.fillStyle = 'rgba(255, 168, 102, 0.16)';
          dCtx.fillRect(0, 0, lw, lh);
        }

        if (totalDim > 0.008) {
          dCtx.fillStyle = `rgba(9, 14, 28, ${totalDim.toFixed(3)})`;
          dCtx.fillRect(0, 0, lw, lh);
          dCtx.globalCompositeOperation = 'destination-out';

          if (state.warmMoodOn) {
            const lx = 0.615 * lw, ly = 0.485 * lh, lr = 0.44 * lw;
            const lg = dCtx.createRadialGradient(lx, ly, 4, lx, ly, lr);
            lg.addColorStop(0, `rgba(0,0,0,${(0.76 * wIntBase).toFixed(3)})`);
            lg.addColorStop(0.55, `rgba(0,0,0,${(0.38 * wIntBase).toFixed(3)})`);
            lg.addColorStop(1, 'rgba(0,0,0,0)');
            dCtx.fillStyle = lg;
            dCtx.beginPath(); dCtx.arc(lx, ly, lr, 0, Math.PI * 2); dCtx.fill();

            const dx = 0.355 * lw, dy = 0.515 * lh, dr = 0.30 * lw;
            const dg = dCtx.createRadialGradient(dx, dy, 4, dx, dy, dr);
            dg.addColorStop(0, `rgba(0,0,0,${(0.42 * wIntBase).toFixed(3)})`);
            dg.addColorStop(1, 'rgba(0,0,0,0)');
            dCtx.fillStyle = dg;
            dCtx.beginPath(); dCtx.arc(dx, dy, dr, 0, Math.PI * 2); dCtx.fill();
          }

          if (tvLit) {
            const tx = 0.751 * lw, ty = 0.442 * lh, tr = 0.16 * lw;
            const tg = dCtx.createRadialGradient(tx, ty, 3, tx, ty, tr);
            tg.addColorStop(0, 'rgba(0,0,0,0.72)');
            tg.addColorStop(1, 'rgba(0,0,0,0)');
            dCtx.fillStyle = tg;
            dCtx.beginPath(); dCtx.arc(tx, ty, tr, 0, Math.PI * 2); dCtx.fill();
          }

          if (pcLit) {
            const px = 0.302 * lw, py = 0.348 * lh, pr = 0.15 * lw;
            const pg = dCtx.createRadialGradient(px, py, 3, px, py, pr);
            pg.addColorStop(0, 'rgba(0,0,0,0.70)');
            pg.addColorStop(1, 'rgba(0,0,0,0)');
            dCtx.fillStyle = pg;
            dCtx.beginPath(); dCtx.arc(px, py, pr, 0, Math.PI * 2); dCtx.fill();
          }
        }

        dCtx.globalCompositeOperation = 'destination-in';
        dCtx.drawImage(roomImg, 0, 0, lw, lh);
        dCtx.restore();
      }
    }

    if (cachedHasDimLayer) {
      ctx.drawImage(roomDimBuf, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
    }

    // 2. Warm 2700K Indoor Yellow Mood Light (Cached Multiply + Screen masks!)
    if (state.warmMoodOn) {
      const warmKey = `${Math.round(wIntBase * 100)}`;
      if (warmKey !== cachedWarmKey) {
        cachedWarmKey = warmKey;
        const mCtx = roomWarmMultBuf.getContext('2d');
        mCtx.save();
        mCtx.globalCompositeOperation = 'source-over';
        mCtx.clearRect(0, 0, lw, lh);
        mCtx.fillStyle = `rgba(255, 214, 132, ${(0.34 * wIntBase).toFixed(3)})`;
        mCtx.fillRect(0, 0, lw, lh);
        mCtx.globalCompositeOperation = 'destination-in';
        mCtx.drawImage(roomImg, 0, 0, lw, lh);
        mCtx.restore();

        const sCtx = roomWarmScreenBuf.getContext('2d');
        sCtx.save();
        sCtx.globalCompositeOperation = 'source-over';
        sCtx.clearRect(0, 0, lw, lh);
        sCtx.fillStyle = `rgba(255, 196, 76, ${(0.14 * wIntBase).toFixed(3)})`;
        sCtx.fillRect(0, 0, lw, lh);

        const lx = 0.636 * lw, ly = 0.430 * lh, lr = 0.46 * lw;
        const cone = sCtx.createRadialGradient(lx, ly - 0.04 * lh, 2, lx - 0.04 * lw, ly + 0.07 * lh, lr);
        cone.addColorStop(0, `rgba(255, 234, 148, ${(0.72 * wIntBase).toFixed(3)})`);
        cone.addColorStop(0.32, `rgba(255, 198, 82, ${(0.40 * wIntBase).toFixed(3)})`);
        cone.addColorStop(0.68, `rgba(255, 172, 52, ${(0.16 * wIntBase).toFixed(3)})`);
        cone.addColorStop(1, 'rgba(255, 160, 40, 0)');
        sCtx.fillStyle = cone;
        sCtx.beginPath(); sCtx.arc(lx - 0.04 * lw, ly + 0.07 * lh, lr, 0, Math.PI * 2); sCtx.fill();

        const bx = 0.415 * lw, by = 0.565 * lh, br = 0.34 * lw;
        const bounce = sCtx.createRadialGradient(bx, by, 4, bx, by, br);
        bounce.addColorStop(0, `rgba(255, 206, 98, ${(0.28 * wIntBase).toFixed(3)})`);
        bounce.addColorStop(1, 'rgba(255, 180, 64, 0)');
        sCtx.fillStyle = bounce;
        sCtx.beginPath(); sCtx.arc(bx, by, br, 0, Math.PI * 2); sCtx.fill();

        sCtx.globalCompositeOperation = 'destination-in';
        sCtx.drawImage(roomImg, 0, 0, lw, lh);
        sCtx.restore();
      }

      const shimmer = 1 + Math.sin((nowMs || 0) * 0.0026) * 0.025;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(roomWarmMultBuf, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, shimmer);
      ctx.drawImage(roomWarmScreenBuf, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();

      const bulbPos = uvToScreen(0.635, 0.382);
      const bRad = roomRect.w * 0.036;
      const bg = ctx.createRadialGradient(bulbPos.x, bulbPos.y, 1, bulbPos.x, bulbPos.y, bRad);
      bg.addColorStop(0, `rgba(255, 248, 205, ${(0.88 * wIntBase).toFixed(3)})`);
      bg.addColorStop(0.45, `rgba(255, 204, 88, ${(0.42 * wIntBase).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(255, 190, 60, 0)');
      ctx.save();
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bulbPos.x, bulbPos.y, bRad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle floating 2700K golden dust motes drifting inside the warm lamp cone
      for (let m = 0; m < 7; m++) {
        const ph = (((nowMs || 0) * 0.00024 + m * 0.143) % 1);
        const mu = 0.44 + ((m * 0.041) % 0.24) + Math.sin(ph * Math.PI * 2 + m) * 0.016;
        const mv = 0.62 - ph * 0.24;
        const mp = uvToScreen(mu, mv);
        const mAlpha = Math.sin(ph * Math.PI) * 0.52 * wIntBase;
        ctx.fillStyle = `rgba(255, 243, 176, ${mAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mp.x, mp.y, 1.4 + (m % 3) * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Subtle Living Home Room Appliance, Steam & Air-Mote Motion (60fps, zero allocations)
    const tMs = nowMs || 0;
    ctx.save();

    // (a) Air Purifier breathing clean-air emerald ring + rising negative-ion micro-motes
    const purLed = uvToScreen(0.608, 0.476);
    const ledPulse = 0.65 + Math.sin(tMs * 0.0032) * 0.35;
    ctx.fillStyle = `rgba(52, 211, 153, ${(0.58 * ledPulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(purLed.x, purLed.y, Math.max(1.8, roomRect.w * 0.0030), 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const ph = ((tMs * 0.00038 + i * 0.333) % 1);
      const mp = uvToScreen(0.608 + Math.sin(ph * 5 + i) * 0.007, 0.470 - ph * 0.048);
      ctx.fillStyle = `rgba(167, 243, 208, ${(Math.sin(ph * Math.PI) * 0.32).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 1.3 + ph * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // (b) Wall Air-Conditioner status LED & delicate cool-breeze ribbons from louver
    const acLed = uvToScreen(0.782, 0.358);
    const acPulse = 0.6 + Math.sin(tMs * 0.0026 + 1.2) * 0.4;
    ctx.fillStyle = `rgba(56, 189, 248, ${(0.52 * acPulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(acLed.x, acLed.y, Math.max(1.5, roomRect.w * 0.0024), 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = 'round';
    ctx.lineWidth = 1.25;
    for (let b = 0; b < 3; b++) {
      const ph = ((tMs * 0.00045 + b * 0.333) % 1);
      const a = Math.sin(ph * Math.PI) * 0.14;
      const p0 = uvToScreen(0.712 + b * 0.022 - ph * 0.018, 0.350 + b * 0.008 + ph * 0.026);
      const p1 = uvToScreen(0.692 + b * 0.022 - ph * 0.032, 0.366 + b * 0.008 + ph * 0.042);
      ctx.strokeStyle = `rgba(186, 230, 253, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo((p0.x + p1.x) * 0.5 - 4, (p0.y + p1.y) * 0.5 + 3, p1.x, p1.y);
      ctx.stroke();
    }

    // (c) Microwave subtle 1Hz digital clock colon blink & Desktop PC tower RGB cooling fan breath
    const mwBlink = Math.sin(tMs * 0.00628) > -0.15 ? 0.55 : 0.14;
    const mwPos = uvToScreen(0.474, 0.304);
    ctx.fillStyle = `rgba(74, 222, 128, ${mwBlink.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(mwPos.x, mwPos.y, Math.max(1.3, roomRect.w * 0.0020), 0, Math.PI * 2);
    ctx.fill();

    const rgbPos = uvToScreen(0.268, 0.525);
    const hueMix = (Math.sin(tMs * 0.0018) + 1) * 0.5;
    const rRad = roomRect.w * 0.022;
    const rg = ctx.createRadialGradient(rgbPos.x, rgbPos.y, 1, rgbPos.x, rgbPos.y, rRad);
    rg.addColorStop(0, hueMix > 0.5 ? 'rgba(244, 114, 182, 0.22)' : 'rgba(56, 189, 248, 0.22)');
    rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rgbPos.x, rgbPos.y, rRad, 0, Math.PI * 2);
    ctx.fill();

    // (d) Tiny warm ceramic tea mug & lazy rising steam wisps on wooden study desk
    const mugP = uvToScreen(0.312, 0.614);
    const mSc = Math.max(0.75, roomRect.w / 820);
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(mugP.x - 3.5 * mSc, mugP.y - 3.2 * mSc, 7.0 * mSc, 6.2 * mSc, 1.8 * mSc);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(mugP.x, mugP.y - 2.4 * mSc, 2.4 * mSc, 0.9 * mSc, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 2; s++) {
      const ph = ((tMs * 0.00072 + s * 0.5) % 1);
      ctx.fillStyle = `rgba(255, 255, 255, ${(Math.sin(ph * Math.PI) * 0.36).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mugP.x + Math.sin(ph * 5 + s * 2) * 2.2, mugP.y - 4.5 * mSc - ph * 11, 1.3 + ph * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // (e) Gentle sunlit room air dust motes drifting across the cozy bedroom even when mood lamp is off
    if (!state.warmMoodOn) {
      for (let d = 0; d < 8; d++) {
        const ph = ((tMs * 0.00018 + d * 0.125) % 1);
        const du = 0.28 + ((d * 0.063) % 0.44) + Math.sin(ph * Math.PI * 2 + d) * 0.015;
        const dv = 0.68 - ph * 0.26;
        const dp = uvToScreen(du, dv);
        const da = Math.sin(ph * Math.PI) * (state.lighting === 'night' ? 0.14 : 0.26);
        ctx.fillStyle = `rgba(255, 248, 220, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, 1.2 + (d % 2) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawHotspotHoverRing(nowMs) {
    if (!state.hoveredHotspot) return;
    const sp = state.hoveredHotspot;
    const p = uvToScreen(sp.hitU, sp.hitV);
    const isPortal = Boolean(sp.portalTo || sp.id === 'middle_door');
    const pulse = 1 + Math.sin(nowMs * 0.008) * 0.08;
    const rx = roomRect.w * (isPortal ? 0.040 : 0.035) * pulse;
    const ry = rx * 0.54;
    ctx.save();
    ctx.strokeStyle = isPortal ? 'rgba(250, 204, 21, 0.90)' : 'rgba(56, 189, 248, 0.88)';
    ctx.fillStyle = isPortal ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.15)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner rotating game reticle arc
    const spin = (nowMs * 0.003) % (Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx * 0.65, ry * 0.65, 0, spin, spin + Math.PI * 1.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawStepDustsAndRipples(nowMs) {
    // 1. Subtle Live Navigation Path Line & Active Destination Marker while Walking by Click!
    const me = getMe();
    if (me.inRoom && me.pose === 'walk' && !wasKeyboardMoving && !touchJoystick.active && !window.CoupleVenues?.getCharacterRideOverrideUV?.(state.myRole)) {
      const dist = Math.hypot(me.targetU - me.u, me.targetV - me.v);
      if (dist > 0.028) {
        const fromP = uvToScreen(me.u, me.v);
        const toP = uvToScreen(me.targetU, me.targetV);
        const pulse = (Math.sin(nowMs * 0.010) + 1) * 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.52)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = -(nowMs * 0.035) % 20;
        ctx.beginPath();
        ctx.moveTo(fromP.x, fromP.y - 2);
        ctx.lineTo(toP.x, toP.y - 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = `rgba(74, 222, 128, ${(0.45 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(toP.x, toP.y - 1, 9 + pulse * 3, 4.8 + pulse * 1.6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    state.stepDusts.forEach(d => {
      const t = Math.min(1, (nowMs - d.bornAt) / d.duration);
      const pos = uvToScreen(d.u, d.v);
      const r = 3 + t * 8;
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - t) * 0.38})`;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - t * 4, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 2. LoL / RTS Dual-Ring 3D Ground Click Beacon + Bouncing Chevron
    state.clickRipples.forEach(r => {
      const t = Math.min(1, (nowMs - r.bornAt) / r.duration);
      const pos = uvToScreen(r.u, r.v);
      const maxRx = roomRect.w * 0.040;
      const rx = 5 + maxRx * t;
      const ry = rx * 0.52;
      const innerRx = Math.max(3, maxRx * (1 - t * 0.82) * 0.65);
      const alpha = 1 - t;

      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.92;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, innerRx, innerRx * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.95;
      const arrowDist = (1 - t) * 15 + 4;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y - 2);
      ctx.lineTo(pos.x - 4.8, pos.y - arrowDist - 5.5);
      ctx.lineTo(pos.x, pos.y - arrowDist - 3.2);
      ctx.lineTo(pos.x + 4.8, pos.y - arrowDist - 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  // --------------------------------------------------------------------------
  // Studio Cel-Shaded Vector Game VFX & Character Emote Badge Renderer
  // (Replaces 100% of raw OS system emoji glyphs on the HTML5 Canvas!)
  // --------------------------------------------------------------------------
  function drawCelHeartShape(c, r, topCol, botCol, strokeCol = '#881337') {
    const g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    c.fillStyle = g;
    c.strokeStyle = strokeCol;
    c.lineWidth = Math.max(1.1, r * 0.14);
    c.beginPath();
    c.moveTo(0, r * 0.86);
    c.bezierCurveTo(-r * 1.18, r * 0.16, -r * 1.05, -r * 0.86, 0, -r * 0.30);
    c.bezierCurveTo(r * 1.05, -r * 0.86, r * 1.18, r * 0.16, 0, r * 0.86);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.72)';
    c.beginPath();
    c.ellipse(-r * 0.34, -r * 0.24, r * 0.18, r * 0.10, -0.55, 0, Math.PI * 2);
    c.fill();
  }

  function drawCelStarFlare(c, r, fillCol, coreCol = '#ffffff', points = 4) {
    c.fillStyle = fillCol;
    c.beginPath();
    const inner = points === 4 ? r * 0.28 : r * 0.44;
    for (let i = 0; i < points * 2; i++) {
      const ang = (i * Math.PI) / points - Math.PI * 0.5;
      const rad = i % 2 === 0 ? r : inner;
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      if (i === 0) c.moveTo(sx, sy);
      else c.lineTo(sx, sy);
    }
    c.closePath();
    c.fill();
    c.fillStyle = coreCol;
    c.beginPath();
    c.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    c.fill();
  }

  function drawCelCharacterPropBadge(c, poseKey, px, py, size, nowMs) {
    const r = size * 0.52;
    c.save();
    c.translate(px, py);
    if (poseKey === 'emote_love' || poseKey === 'emote_kiss') {
      c.rotate(Math.sin(nowMs * 0.006) * 0.12);
      drawCelHeartShape(c, r, poseKey === 'emote_kiss' ? '#fb7185' : '#ff8fab', '#e11d48');
    } else if (poseKey === 'emote_cry') {
      const g = c.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, '#bae6fd');
      g.addColorStop(1, '#0284c7');
      c.fillStyle = g;
      c.strokeStyle = '#0c4a6e';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(0, -r * 0.95);
      c.bezierCurveTo(r * 0.82, -r * 0.1, r * 0.76, r * 0.92, 0, r * 0.92);
      c.bezierCurveTo(-r * 0.76, r * 0.92, -r * 0.82, -r * 0.1, 0, -r * 0.95);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.beginPath(); c.arc(-r * 0.2, r * 0.18, r * 0.16, 0, Math.PI * 2); c.fill();
    } else if (poseKey === 'emote_laugh') {
      c.strokeStyle = '#7c2d12';
      c.fillStyle = '#fb923c';
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(-r * 0.35, r * 0.38, r * 0.32, r * 0.23, -0.3, 0, Math.PI * 2);
      c.ellipse(r * 0.38, r * 0.22, r * 0.32, r * 0.23, -0.3, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-r * 0.08, r * 0.32); c.lineTo(-r * 0.08, -r * 0.55);
      c.lineTo(r * 0.64, -r * 0.72); c.lineTo(r * 0.64, r * 0.16);
      c.stroke();
    } else if (poseKey === 'emote_sleepy') {
      c.font = `900 ${Math.round(size * 0.92)}px "Pretendard Variable", Pretendard, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 2.6;
      c.strokeStyle = '#1e1b4b';
      c.fillStyle = '#a5b4fc';
      c.strokeText('Z', 0, 0);
      c.fillText('Z', 0, 0);
    } else if (poseKey === 'emote_pout') {
      // Anime cel-shaded anger cross-vein emblem
      c.strokeStyle = '#e11d48';
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(a => {
        c.save();
        c.rotate(a + 0.2);
        c.beginPath();
        c.moveTo(r * 0.22, r * 0.72);
        c.quadraticCurveTo(r * 0.22, r * 0.22, r * 0.72, r * 0.22);
        c.stroke();
        c.restore();
      });
    } else if (poseKey === 'rest') {
      // Warm ceramic mug
      c.fillStyle = '#fef3c7';
      c.strokeStyle = '#78350f';
      c.lineWidth = 1.3;
      c.beginPath();
      c.roundRect(-r * 0.62, -r * 0.42, r * 1.1, r * 1.0, [2, 2, 5, 5]);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(r * 0.52, r * 0.06, r * 0.28, -Math.PI * 0.5, Math.PI * 0.5);
      c.stroke();
    } else if (poseKey === 'study') {
      // Open cel-shaded book
      c.fillStyle = '#eff6ff';
      c.strokeStyle = '#1e3a8a';
      c.lineWidth = 1.3;
      c.beginPath();
      c.roundRect(-r * 0.85, -r * 0.52, r * 0.82, r * 1.04, 2);
      c.roundRect(r * 0.03, -r * 0.52, r * 0.82, r * 1.04, 2);
      c.fill();
      c.stroke();
    } else if (poseKey === 'eat') {
      // Strawberry shortcake slice
      c.fillStyle = '#fef9c3';
      c.strokeStyle = '#9a3412';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-r * 0.75, r * 0.52);
      c.lineTo(r * 0.75, r * 0.52);
      c.lineTo(r * 0.55, -r * 0.35);
      c.lineTo(-r * 0.75, -r * 0.12);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#f43f5e';
      c.beginPath(); c.arc(0, -r * 0.42, r * 0.26, 0, Math.PI * 2); c.fill();
    } else if (poseKey === 'workout1' || poseKey === 'workout2') {
      // Cel-shaded dumbbell
      c.strokeStyle = '#334155';
      c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-r * 0.65, 0); c.lineTo(r * 0.65, 0); c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.roundRect(-r * 0.88, -r * 0.44, r * 0.34, r * 0.88, 2);
      c.roundRect(r * 0.54, -r * 0.44, r * 0.34, r * 0.88, 2);
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  function drawGameParticleToken(c, token, x, y, size, ratio, rot) {
    const popScale = ratio < 0.18 ? (0.45 + (ratio / 0.18) * 0.67) : (1.12 - ((ratio - 0.18) / 0.82) * 0.28);
    const r = Math.max(4.5, size * 0.44 * popScale);
    const tk = String(token || '✨').trim();

    c.save();
    c.translate(x, y);

    if (tk === '💗' || tk === '💕' || tk === '❤️' || tk === '💖' || tk === '💞' || tk === '💓' || tk === '♥' || tk === '💋') {
      c.rotate(rot * 0.45);
      const isCrimson = (tk === '❤️' || tk === '💋');
      const isGoldPink = (tk === '💖' || tk === '💞');
      drawCelHeartShape(
        c,
        r,
        isCrimson ? '#fb7185' : (isGoldPink ? '#fbcfe8' : '#ff9ebb'),
        isCrimson ? '#be123c' : (isGoldPink ? '#ec4899' : '#f43f5e')
      );
      if (tk === '💕' || tk === '💞') {
        c.translate(r * 0.78, -r * 0.52);
        drawCelHeartShape(c, r * 0.54, '#fbcfe8', '#fb7185');
      }
    } else if (tk === '💌') {
      c.rotate(rot * 0.35);
      c.fillStyle = '#fff1f2';
      c.strokeStyle = '#be123c';
      c.lineWidth = 1.3;
      c.beginPath();
      c.roundRect(-r * 0.95, -r * 0.66, r * 1.9, r * 1.32, 3);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-r * 0.9, -r * 0.62);
      c.lineTo(0, r * 0.12);
      c.lineTo(r * 0.9, -r * 0.62);
      c.stroke();
      drawCelHeartShape(c, r * 0.38, '#fb7185', '#e11d48');
    } else if (tk === '✨' || tk === '🌟' || tk === '⭐' || tk === '💫' || tk === '🌠' || tk === '💛') {
      c.rotate(rot * 0.6);
      const isFive = (tk === '⭐' || tk === '🌟');
      const col = (tk === '✨' || tk === '💫') ? '#fde047' : '#facc15';
      c.fillStyle = 'rgba(254, 240, 138, 0.32)';
      c.beginPath(); c.arc(0, 0, r * 1.25, 0, Math.PI * 2); c.fill();
      drawCelStarFlare(c, r * 1.05, col, '#ffffff', isFive ? 5 : 4);
    } else if (tk === '🫧' || tk === '💧' || tk === '💦' || tk === '🌊' || tk === '🌧️') {
      if (tk === '🫧') {
        const g = c.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
        g.addColorStop(0.55, 'rgba(125, 211, 252, 0.34)');
        g.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
        c.fillStyle = g;
        c.strokeStyle = 'rgba(224, 242, 254, 0.92)';
        c.lineWidth = 1.25;
        c.beginPath(); c.arc(0, 0, r * 0.88, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(-r * 0.32, -r * 0.32, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); c.fill();
      } else {
        c.rotate(rot * 0.35);
        const g = c.createLinearGradient(0, -r, 0, r);
        g.addColorStop(0, '#e0f2fe');
        g.addColorStop(1, '#0284c7');
        c.fillStyle = g;
        c.strokeStyle = '#0369a1';
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(0, -r * 0.95);
        c.bezierCurveTo(r * 0.76, -r * 0.1, r * 0.72, r * 0.88, 0, r * 0.88);
        c.bezierCurveTo(-r * 0.72, r * 0.88, -r * 0.76, -r * 0.1, 0, -r * 0.95);
        c.fill();
        c.stroke();
      }
    } else if (tk === '🌸' || tk === '🌹') {
      c.rotate(rot * 1.4);
      const isRose = tk === '🌹';
      const g = c.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, isRose ? '#fb7185' : '#fce7f3');
      g.addColorStop(1, isRose ? '#be123c' : '#f472b6');
      c.fillStyle = g;
      c.strokeStyle = isRose ? '#881337' : '#db2777';
      c.lineWidth = 1.05;
      c.beginPath();
      c.moveTo(0, r * 0.85);
      c.bezierCurveTo(-r * 0.85, r * 0.35, -r * 0.75, -r * 0.85, -r * 0.18, -r * 0.75);
      c.lineTo(0, -r * 0.48);
      c.lineTo(r * 0.18, -r * 0.75);
      c.bezierCurveTo(r * 0.75, -r * 0.85, r * 0.85, r * 0.35, 0, r * 0.85);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (tk === '❄️') {
      c.rotate(rot);
      c.strokeStyle = '#e0f2fe';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        c.save();
        c.rotate((k * Math.PI) / 3);
        c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke();
        c.beginPath(); c.moveTo(-r * 0.28, -r * 0.58); c.lineTo(0, -r * 0.36); c.lineTo(r * 0.28, -r * 0.58); c.stroke();
        c.beginPath(); c.moveTo(-r * 0.28, r * 0.58); c.lineTo(0, r * 0.36); c.lineTo(r * 0.28, r * 0.58); c.stroke();
        c.restore();
      }
    } else if (tk === '⚡') {
      c.rotate(rot * 0.4);
      c.fillStyle = '#fde047';
      c.strokeStyle = '#0284c7';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(r * 0.18, -r * 1.05);
      c.lineTo(-r * 0.62, r * 0.08);
      c.lineTo(-r * 0.05, r * 0.08);
      c.lineTo(-r * 0.26, r * 1.05);
      c.lineTo(r * 0.64, -r * 0.12);
      c.lineTo(r * 0.06, -r * 0.12);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (tk === '🔥') {
      c.rotate(rot * 0.3);
      const fg = c.createLinearGradient(0, r, 0, -r);
      fg.addColorStop(0, '#fef08a');
      fg.addColorStop(0.45, '#fb923c');
      fg.addColorStop(1, '#e11d48');
      c.fillStyle = fg;
      c.beginPath();
      c.moveTo(0, -r * 1.05);
      c.bezierCurveTo(r * 0.85, -r * 0.25, r * 0.78, r * 0.88, 0, r * 0.92);
      c.bezierCurveTo(-r * 0.78, r * 0.88, -r * 0.85, -r * 0.25, 0, -r * 1.05);
      c.fill();
    } else if (tk === '💨' || tk === '☁️') {
      c.fillStyle = 'rgba(241, 245, 249, 0.90)';
      c.strokeStyle = 'rgba(148, 163, 184, 0.65)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(-r * 0.36, r * 0.1, r * 0.46, 0, Math.PI * 2);
      c.arc(r * 0.08, -r * 0.12, r * 0.56, 0, Math.PI * 2);
      c.arc(r * 0.50, r * 0.12, r * 0.40, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (tk === '🌀') {
      c.rotate(rot * 2.2);
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 2.0;
      c.lineCap = 'round';
      c.beginPath();
      for (let t = 0; t <= 16; t++) {
        const a = (t / 16) * Math.PI * 3.1;
        const sr = (t / 16) * r;
        const sx = Math.cos(a) * sr;
        const sy = Math.sin(a) * sr;
        if (t === 0) c.moveTo(sx, sy);
        else c.lineTo(sx, sy);
      }
      c.stroke();
      drawCelStarFlare(c, r * 0.42, '#e0f2fe', '#ffffff', 4);
    } else if (tk === '♪' || tk === '♫' || tk === '🎵' || tk === '🎶') {
      c.rotate(rot * 0.35);
      const beamed = (tk === '♫' || tk === '🎶');
      c.fillStyle = '#38bdf8';
      c.strokeStyle = '#1e3a8a';
      c.lineWidth = 1.65;
      if (beamed) {
        c.beginPath();
        c.ellipse(-r * 0.38, r * 0.42, r * 0.30, r * 0.22, -0.3, 0, Math.PI * 2);
        c.ellipse(r * 0.36, r * 0.26, r * 0.30, r * 0.22, -0.3, 0, Math.PI * 2);
        c.fill(); c.stroke();
        c.beginPath();
        c.moveTo(-r * 0.12, r * 0.36); c.lineTo(-r * 0.12, -r * 0.54);
        c.lineTo(r * 0.60, -r * 0.70); c.lineTo(r * 0.60, r * 0.20);
        c.stroke();
      } else {
        c.beginPath();
        c.ellipse(-r * 0.12, r * 0.38, r * 0.34, r * 0.24, -0.32, 0, Math.PI * 2);
        c.fill(); c.stroke();
        c.beginPath();
        c.moveTo(r * 0.16, r * 0.32); c.lineTo(r * 0.16, -r * 0.64);
        c.quadraticCurveTo(r * 0.68, -r * 0.42, r * 0.52, -r * 0.06);
        c.stroke();
      }
    } else if (tk === '💤' || tk === '🌙') {
      if (tk === '🌙') {
        c.fillStyle = '#fde047';
        c.strokeStyle = '#a16207';
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(0, 0, r * 0.85, 0.45, Math.PI * 2 - 0.45);
        c.arc(r * 0.34, -r * 0.14, r * 0.68, Math.PI * 2 - 0.62, 0.62, true);
        c.closePath();
        c.fill(); c.stroke();
      } else {
        c.rotate(rot * 0.25);
        c.font = `900 ${Math.round(r * 1.85)}px "Pretendard Variable", Pretendard, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 2.6;
        c.strokeStyle = '#1e1b4b';
        c.fillStyle = '#c7d2fe';
        c.strokeText('Z', 0, 0);
        c.fillText('Z', 0, 0);
      }
    } else if (tk === '🪙') {
      const spinX = Math.max(0.28, Math.abs(Math.cos(rot * 2.2)));
      c.scale(spinX, 1);
      const cg = c.createLinearGradient(-r, -r, r, r);
      cg.addColorStop(0, '#fef08a');
      cg.addColorStop(1, '#eab308');
      c.fillStyle = cg;
      c.strokeStyle = '#a16207';
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(0, 0, r * 0.85, 0, Math.PI * 2); c.fill(); c.stroke();
      drawCelStarFlare(c, r * 0.46, '#fffbeb', '#eab308', 4);
    } else {
      // Universal cel-shaded pastel star-gem burst for any novelty celebration token (🎉, 🥂, 🍓, 🍭, etc.)
      c.rotate(rot * 0.8);
      const code = tk.codePointAt(0) || 0;
      const palette = [
        ['#fde047', '#f59e0b'],
        ['#ff9ebb', '#f43f5e'],
        ['#7dd3fc', '#0284c7'],
        ['#c4b5fd', '#7c3aed'],
        ['#6ee7b7', '#059669']
      ][code % 5];
      c.fillStyle = 'rgba(255, 255, 255, 0.28)';
      c.beginPath(); c.arc(0, 0, r * 1.12, 0, Math.PI * 2); c.fill();
      drawCelStarFlare(c, r * 1.02, palette[0], '#ffffff', (code % 2 === 0) ? 4 : 5);
      c.strokeStyle = palette[1];
      c.lineWidth = 1.0;
      c.stroke();
    }

    c.restore();
  }

  function drawParticlesAndBadges(nowMs) {
    ctx.save();
    state.particles.forEach(p => {
      const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const alpha = ratio < 0.18 ? ratio / 0.18 : (1 - (ratio - 0.18) / 0.82);
      const pos = uvToScreen(p.u, p.v);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      drawGameParticleToken(ctx, p.emoji, pos.x, pos.y, p.size, ratio, p.rot || 0);
    });
    ctx.restore();

    state.floatingBadges.forEach(b => {
      const t = Math.min(1, (nowMs - b.bornAt) / b.duration);
      const pos = uvToScreen(b.u, b.v - t * 0.055);
      const alpha = t < 0.74 ? 1 : (1 - (t - 0.74) / 0.26);
      const pop = t < 0.12 ? (0.82 + (t / 0.12) * 0.18) : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pos.x, pos.y);
      ctx.scale(pop, pop);
      ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
      const padX = 14;
      const textW = ctx.measureText(b.text).width;
      const boxW = textW + padX * 2;
      const boxH = 28;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5, -boxH * 0.5 + 2, boxW, boxH, 14);
      ctx.fill();

      const bgG = ctx.createLinearGradient(0, -boxH * 0.5, 0, boxH * 0.5);
      bgG.addColorStop(0, 'rgba(255, 92, 124, 0.96)');
      bgG.addColorStop(1, 'rgba(225, 29, 72, 0.96)');
      ctx.fillStyle = bgG;
      ctx.strokeStyle = 'rgba(255, 241, 242, 0.65)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, 0, 0.5);
      ctx.restore();
    });
  }

  const hudOverlayCache = { girl: null, boy: null };
  const POSE_BADGE_LABELS = {
    idle: '',
    walk: '',
    sit_chair: '· 의자 착석',
    sit_bed_1: '· 침대 착석',
    sit_bed_2: '· 침대 착석',
    sleep_1: '· 침대',
    sleep_2: '· 침대',
    bath: '· 세면실',
    out: '· 외출 중'
  };

  function syncCharacterDOMOverlays() {
    const now = Date.now();
    const combinedActive = isCombinedInteractionActive();
    const inter = state.activeInteraction;
    const curVenueId = window.CoupleVenues?.getCurrentVenue?.() || 'home';
    const rawAnchors = { girl: null, boy: null };

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      let dom = hudOverlayCache[role];
      if (!dom) {
        dom = {
          hudEl: document.getElementById(`char-hud-${role}`),
          typingEl: document.getElementById(`typing-${role}`),
          poseEl: document.getElementById(`pose-badge-${role}`),
          statusPillEl: document.getElementById(`status-pill-${role}`),
          presenceDot: document.getElementById(`presence-${role}`),
          x: -9999, y: -9999, foot: -9999, hidden: null,
          presence: '', statusTxt: null, statusHidden: null,
          poseTxt: null, typing: null
        };
        hudOverlayCache[role] = dom;
      }

      if (dom.presenceDot) {
        const nextPres = !ch.inRoom
          ? 'out'
          : ((role === state.myRole || (ch.sessionId && now - ch.lastActiveAt < 25000)) ? 'online' : 'away');
        if (dom.presence !== nextPres) {
          dom.presence = nextPres;
          dom.presenceDot.dataset.status = nextPres;
        }
      }

      if (!dom.hudEl) return;
      if (!ch.inRoom) {
        if (dom.hidden !== true) {
          dom.hudEl.classList.add('hidden');
          dom.hidden = true;
        }
        return;
      }
      if (dom.hidden !== false) {
        dom.hudEl.classList.remove('hidden');
        dom.hidden = false;
      }

      let headX = 0, headY = 0, footOffset = 0;
      const rideOverride = window.CoupleVenues?.getCharacterRideOverrideUV?.(role);

      if (rideOverride) {
        const rPos = uvToScreen(rideOverride.u, rideOverride.v);
        const rH = roomRect.h * (rideOverride.ride === 'ferris' || rideOverride.ride === 'balloon' ? 0.062 : (rideOverride.ride === 'pool_slide' ? 0.145 : 0.125));
        headX = rPos.x;
        headY = rPos.y - rH;
        footOffset = rH + 14;
      } else if (combinedActive && inter) {
        const cPos = uvToScreen(inter.u, inter.v);
        const depthScale = 0.88 + inter.v * 0.22;
        const heightFactor = inter.type === 'shower' ? 0.246 : 0.224;
        const cH = roomRect.h * heightFactor * depthScale;
        const boyOnLeft = (inter.outfit === 'daily' && inter.type !== 'shower');
        const sideSign = role === 'girl' ? (boyOnLeft ? 1 : -1) : (boyOnLeft ? -1 : 1);

        headX = cPos.x + sideSign * (cH * 0.26);
        headY = cPos.y - cH;
        footOffset = cH + 6;
      } else {
        const venueDef = window.CoupleVenues?.getDef?.();
        const inHome = !venueDef || venueDef.id === 'home';
        const depthScale = inHome ? (0.88 + ch.v * 0.22) : (0.76 + ch.v * 0.34);
        const mountDef = (ch.mountId && !ch.pose.startsWith('sleep') && !isAnySitPose(ch.pose)) ? MOUNT_CATALOG[ch.mountId] : null;
        let charScaleFactor = inHome ? 0.215 : (venueDef.charScale || 0.195);
        if (mountDef) {
          if (mountDef.rideMode === 'flash' || mountDef.rideMode === 'flash_wings') {
            charScaleFactor = ch.animalForm ? 0.114 : (inHome ? 0.205 : 0.192);
          } else if (mountDef.rideMode === 'surf') {
            charScaleFactor = mountDef.widthH * mountDef.seatY + (ch.animalForm ? 0.106 : 0.182);
          } else {
            charScaleFactor = mountDef.widthH * mountDef.seatY + (ch.animalForm ? 0.096 : 0.148);
          }
        } else if (ch.animalForm) {
          charScaleFactor = inHome ? 0.118 : 0.112;
        }
        const baseH = roomRect.h * charScaleFactor * depthScale + (mountDef ? mountDef.hoverPx : 0);
        const pos = uvToScreen(ch.u, ch.v);
        const liftOffset = ch.grabbedBy ? roomRect.h * 0.048 : 0;
        const inPool = !mountDef && Boolean(window.CoupleVenues?.isPointInPoolWater?.(ch.u, ch.v));
        const poolSinkPx = inPool ? (curVenueId === 'beach' ? baseH * 0.075 : baseH * 0.25) : 0;

        headX = pos.x;
        headY = pos.y - baseH + poolSinkPx - ch.hopOffset * roomRect.h - liftOffset;
        footOffset = Math.max(24, baseH - poolSinkPx * 0.65 + 4 + liftOffset);

        if (!ch.animalForm && (ch.pose === 'sleep_1' || ch.pose === 'sleep_2')) {
          const slpW = inHome
            ? (roomRect.w * 0.225)
            : (roomRect.h * (venueDef?.charScale || 0.195) * 1.15 * depthScale);
          const slpH = slpW * 0.70;
          headX = pos.x - (inHome ? slpW * 0.26 : 0);
          headY = pos.y - slpH * (inHome ? 0.18 : 0.48);
          footOffset = slpH * (inHome ? 0.56 : 0.86);
        } else if (!ch.animalForm && isAnySitPose(ch.pose)) {
          const venueSitScale = inHome ? 1 : (((venueDef?.charScale || 0.195) / 0.205) * depthScale);
          const sitH = roomRect.h * (isBedSitPose(ch.pose) ? 0.178 : 0.212) * venueSitScale;
          headY = pos.y - sitH;
          footOffset = Math.max(22, sitH + 2);
        }
      }

      const hasBubble = Boolean(ch.bubbleText && (ch.bubblePinned || now <= ch.bubbleExpiresAt));
      const hasStatus = Boolean(ch.grabbedBy || (!combinedActive && ch.activity && ch.activity !== 'none' && STATUS_META[ch.activity]));
      rawAnchors[role] = { dom, ch, rideOverride, headX, headY, footOffset, hasBubble, hasStatus };
    });

    // Smart Co-Op HUD De-Collision: prevent Girl & Boy name-tags / speech bubbles from stacking on the same pixel!
    if (rawAnchors.girl && rawAnchors.boy) {
      const g = rawAnchors.girl;
      const b = rawAnchors.boy;
      const dx = b.headX - g.headX;
      const dy = Math.abs(b.headY - g.headY);
      if (Math.abs(dx) < 84 && dy < 46) {
        const minSep = 84;
        const push = (minSep - Math.abs(dx)) * 0.5;
        const girlOnLeft = dx > 2 ? true : (dx < -2 ? false : true);
        g.headX += girlOnLeft ? -push : push;
        b.headX += girlOnLeft ? push : -push;

        // If both characters also have overhead bubbles or status pills active simultaneously, stagger the upper bubble cleanly
        if ((g.hasBubble || g.hasStatus) && (b.hasBubble || b.hasStatus)) {
          const lifted = state.myRole === 'girl' ? b : g;
          lifted.headY -= 40;
          lifted.footOffset += 40;
        }
      }
    }

    ['girl', 'boy'].forEach(role => {
      const anc = rawAnchors[role];
      if (!anc) return;
      const { dom, ch, rideOverride } = anc;
      const rx = Math.round(Math.max(115, Math.min(window.innerWidth - 115, anc.headX)));
      const ry = Math.round(Math.max(82, anc.headY));
      const rf = Math.round(anc.footOffset);

      if (dom.x !== rx || dom.y !== ry) {
        dom.x = rx;
        dom.y = ry;
        dom.hudEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      if (dom.foot !== rf) {
        dom.foot = rf;
        dom.hudEl.style.setProperty('--foot-offset', `${rf}px`);
      }

      // Diff-checked Overhead Live Activity Status Pill
      if (dom.statusPillEl) {
        let nextStatusTxt = '';
        if (ch.grabbedBy) {
          nextStatusTxt = '✋ 들려서 이동 중!';
        } else if (!combinedActive && ch.activity && ch.activity !== 'none' && STATUS_META[ch.activity]) {
          const mins = ch.activitySince ? Math.max(1, Math.floor((now - ch.activitySince) / 60000)) : 0;
          const timeTag = mins >= 1 ? ` · ${mins}분째` : '';
          nextStatusTxt = `${STATUS_META[ch.activity].badge}${timeTag}`;
        }
        const hideStatus = !nextStatusTxt;
        if (!hideStatus && dom.statusTxt !== nextStatusTxt) {
          dom.statusTxt = nextStatusTxt;
          dom.statusPillEl.textContent = nextStatusTxt;
        }
        if (dom.statusHidden !== hideStatus) {
          dom.statusHidden = hideStatus;
          dom.statusPillEl.classList.toggle('hidden', hideStatus);
        }
      }

      if (dom.poseEl) {
        const emoteTag = (!combinedActive && ch.emote && EMOTE_META[ch.emote] && now < ch.emoteUntil)
          ? EMOTE_META[ch.emote].label
          : '';
        const rideTag = rideOverride ? (rideOverride.label || '· 탑승 중') : '';
        const mountTag = (!rideTag && ch.mountId && MOUNT_CATALOG[ch.mountId])
          ? `· ${MOUNT_CATALOG[ch.mountId].icon} ${MOUNT_CATALOG[ch.mountId].shashasak ? '샤샤삭' : '라이딩'}`
          : '';
        const poolTag = (!rideTag && !mountTag && (curVenueId === 'pool' || curVenueId === 'beach') && window.CoupleVenues?.isPointInPoolWater?.(ch.u, ch.v))
          ? (curVenueId === 'beach' ? '· 🌊 파도 발담그기' : '· 🏊 수영 중')
          : '';
        const animalTag = (!rideTag && !mountTag && ch.animalForm)
          ? (role === 'boy' ? '· 🦊 사막여우' : '· 🐰 아기토끼')
          : '';
        const skateTag = (!rideTag && !mountTag && curVenueId === 'rink' && !POSE_BADGE_LABELS[ch.pose])
          ? (window.CoupleVenues.isRoleSpeedBoosted(role) ? '· ⚡ 부스터!' : '· ⛸️ 스케이트')
          : '';
        const lbl = combinedActive ? '' : (rideTag || emoteTag || mountTag || poolTag || POSE_BADGE_LABELS[ch.pose] || animalTag || skateTag || '');
        if (dom.poseTxt !== lbl) {
          dom.poseTxt = lbl;
          dom.poseEl.textContent = lbl;
          dom.poseEl.classList.toggle('hidden', !lbl);
        }
      }

      const isTyping = now < ch.typingUntil;
      if (dom.typingEl && dom.typing !== isTyping) {
        dom.typing = isTyping;
        dom.typingEl.classList.toggle('hidden', !isTyping);
      }

      renderSpeechBubbleDOM(role);
    });

    updateProximityPromptDOM();
    updatePartnerCompassDOM();
  }

  // Diegetic Proximity [E] Prompt & Universal Nearby Interact
  const HOME_PROXIMITY_LABELS = {
    middle_door: '⛲ 데이트 광장 나가기',
    gaming_chair: '🪑 게이밍 의자 앉기',
    bed_1: '🛏️ 침대 눕기 / 걸터앉기',
    bed_2: '🛏️ 침대 눕기 / 걸터앉기',
    pc_desk: '🎵 컴퓨터 뮤직 · ASMR',
    tv_switch: '🎮 TV 실시간 미니게임',
    sketch_table: '🎨 커플 도화지 열기',
    fridge: '📌 냉장고 포스트잇',
    floor_lamp: '🕯️ 노란 무드등 켜기/끄기'
  };
  const proxDomCache = { el: null, lblEl: null, hidden: true, x: -9999, y: -9999, text: '', spot: null, dlgCheckAt: 0, dlgOpen: false };

  function isAnyModalDialogOpenFast() {
    const now = performance.now();
    if (now - proxDomCache.dlgCheckAt > 120) {
      proxDomCache.dlgCheckAt = now;
      proxDomCache.dlgOpen = Boolean(document.querySelector('dialog[open]'));
    }
    return proxDomCache.dlgOpen;
  }

  function findCurrentProximitySpot() {
    const me = getMe();
    if (!me.inRoom || me.grabbedBy || state.grabSession.active || radialState.open) return null;
    if (window.CoupleVenues?.getCharacterRideOverrideUV?.(state.myRole)) return null;

    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
    if (inHome) {
      let best = null, bestD = Infinity;
      for (const sp of HOTSPOTS) {
        const d = Math.hypot(me.u - sp.hitU, me.v - sp.hitV);
        const reach = sp.id === 'middle_door' ? 0.145 : Math.max(0.115, sp.hitR * 1.32);
        if (d <= reach && d < bestD) {
          // Don't prompt to sit/sleep on the exact furniture we are already sitting/sleeping on
          if (sp.id === 'gaming_chair' && me.pose === 'sit_chair') continue;
          if ((sp.id === 'bed_1' || sp.id === 'bed_2') && me.pose.startsWith('sleep')) continue;
          bestD = d;
          best = sp;
        }
      }
      return best;
    }
    return window.CoupleVenues.findNearbyVenueInteractable?.(me.u, me.v, 0.115) || null;
  }

  function formatProximityLabel(spot, inHome) {
    if (!spot) return '';
    if (inHome) return HOME_PROXIMITY_LABELS[spot.id] || spot.label;
    if (spot.portalTo) return spot.badge ? `🌀 ${spot.badge}` : spot.label;
    const cleaned = String(spot.label || '상호작용').replace(/\s*\(클릭.*?\)\s*/g, '').trim();
    return cleaned.length > 18 ? cleaned.slice(0, 18) + '…' : cleaned;
  }

  function updateProximityPromptDOM() {
    if (!proxDomCache.el) {
      proxDomCache.el = document.getElementById('proximity-prompt');
      proxDomCache.lblEl = document.getElementById('proximity-prompt-label');
    }
    const el = proxDomCache.el;
    if (!el) return;

    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
    const spot = findCurrentProximitySpot();
    proxDomCache.spot = spot;

    if (!spot || isAnyModalDialogOpenFast()) {
      if (!proxDomCache.hidden) {
        el.classList.add('hidden');
        proxDomCache.hidden = true;
      }
      return;
    }

    const pos = uvToScreen(spot.hitU, spot.hitV);
    const px = Math.round(Math.max(88, Math.min(window.innerWidth - 88, pos.x)));
    const py = Math.round(Math.max(76, Math.min(window.innerHeight - 128, pos.y - 34)));
    const txt = formatProximityLabel(spot, inHome);

    if (proxDomCache.text !== txt && proxDomCache.lblEl) {
      proxDomCache.text = txt;
      proxDomCache.lblEl.textContent = txt;
      el.classList.toggle('is-portal', Boolean(spot.portalTo || spot.id === 'middle_door'));
    }
    if (proxDomCache.x !== px || proxDomCache.y !== py) {
      proxDomCache.x = px;
      proxDomCache.y = py;
      el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    }
    if (proxDomCache.hidden) {
      el.classList.remove('hidden');
      proxDomCache.hidden = false;
    }
  }

  function triggerNearestInteraction() {
    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
    const spot = findCurrentProximitySpot();
    if (!spot) {
      if (!inHome && window.CoupleVenues?.tryEnterNearbyPortal?.()) return true;
      showToast('주변에 상호작용할 포털이나 오브젝트 가까이 다가가 보세요!');
      return false;
    }
    if (inHome) {
      if (spot.id === 'middle_door') {
        hideContextMenus();
        window.CoupleVenues?.switchToVenue?.('plaza', false);
        return true;
      }
      if (spot.id === 'bed_1' || spot.id === 'bed_2') {
        toggleLieOnBed();
        return true;
      }
      commandGoToHotspot(spot, 0, 0);
      return true;
    }
    if (spot.portalTo) {
      getMe().hopVel = 0.0042;
      window.CoupleVenues.switchToVenue(spot.portalTo, false);
      return true;
    }
    return window.CoupleVenues.handleHotspotClick(spot);
  }

  // Co-Op Off-Screen Partner Compass Indicator
  const compassCache = { el: null, arrowEl: null, imgEl: null, txtEl: null, hidden: true, x: -9999, y: -9999, txt: '', role: '' };

  function updatePartnerCompassDOM() {
    if (!compassCache.el) {
      compassCache.el = document.getElementById('partner-compass-pill');
      compassCache.arrowEl = document.getElementById('partner-compass-arrow');
      compassCache.imgEl = document.getElementById('partner-compass-img');
      compassCache.txtEl = document.getElementById('partner-compass-text');
    }
    const el = compassCache.el;
    if (!el) return;

    const pRole = getPartnerRole();
    const partner = state.characters[pRole];
    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();
    if (inHome || !partner || !partner.inRoom || document.body.classList.contains('hud-immersive')) {
      if (!compassCache.hidden) {
        el.classList.add('hidden');
        compassCache.hidden = true;
      }
      return;
    }

    const pOverride = window.CoupleVenues?.getCharacterRideOverrideUV?.(pRole);
    const pAnchor = pOverride || partner;
    const pScreen = uvToScreen(pAnchor.u, pAnchor.v);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const marginX = 32;
    const topLim = 68;
    const botLim = vh - 122;

    const isOffscreen = (pScreen.x < marginX || pScreen.x > vw - marginX || pScreen.y < topLim || pScreen.y > botLim);
    if (!isOffscreen) {
      if (!compassCache.hidden) {
        el.classList.add('hidden');
        compassCache.hidden = true;
      }
      return;
    }

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const ang = Math.atan2(pScreen.y - cy, pScreen.x - cx);
    const cxClamped = Math.round(Math.max(76, Math.min(vw - 76, pScreen.x)));
    const cyClamped = Math.round(Math.max(84, Math.min(vh - 138, pScreen.y)));
    const me = getMe();
    const meters = Math.max(2, Math.round(Math.hypot(pAnchor.u - me.u, pAnchor.v - me.v) * 42));
    const label = `${state.names[pRole]} · ${meters}m`;

    if (compassCache.role !== pRole && compassCache.imgEl) {
      compassCache.role = pRole;
      compassCache.imgEl.src = pRole === 'girl' ? 'assets/avatar_girl.png' : 'assets/avatar_boy.png';
    }
    if (compassCache.txt !== label && compassCache.txtEl) {
      compassCache.txt = label;
      compassCache.txtEl.textContent = label;
    }
    const deg = Math.round((ang * 180) / Math.PI);
    if (compassCache.arrowEl && compassCache.deg !== deg) {
      compassCache.deg = deg;
      compassCache.arrowEl.style.transform = `rotate(${deg}deg)`;
    }
    if (compassCache.x !== cxClamped || compassCache.y !== cyClamped) {
      compassCache.x = cxClamped;
      compassCache.y = cyClamped;
      el.style.transform = `translate3d(${cxClamped}px, ${cyClamped}px, 0)`;
    }
    if (compassCache.hidden) {
      el.classList.remove('hidden');
      compassCache.hidden = false;
    }
  }

  function triggerUniversalJump() {
    const me = getMe();
    if (!me.inRoom || me.grabbedBy) return;
    if (window.CoupleVenues && !window.CoupleVenues.isHome()) {
      window.CoupleVenues.triggerCharacterJump?.();
      return;
    }
    if (me.pose.startsWith('sleep') || isAnySitPose(me.pose)) {
      me.pose = 'idle';
      me.targetU = me.u;
      me.targetV = me.v;
    }
    if (me.hopOffset > 0.012) return;
    me.hopVel = 0.0056;
    spawnStepDust(me.u, me.v);
    playSfx('jump');
    publishRealtimeEvent({
      kind: 'home_jump',
      id: 'jp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      role: state.myRole,
      vel: me.hopVel
    });
    updateDockActiveStates();
  }

  function renderFrame(nowMs) {
    if (document.hidden) {
      lastFrameTime = nowMs;
      requestAnimationFrame(renderFrame);
      return;
    }
    const dt = Math.min(50, Math.max(0, nowMs - lastFrameTime));
    lastFrameTime = nowMs;

    updatePhysics(dt, nowMs);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const inHome = !window.CoupleVenues || window.CoupleVenues.isHome();

    if (!inHome) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const immersive = document.body.classList.contains('hud-immersive');
      const topReserve = immersive ? 10 : (vw <= 920 ? 60 : 64);
      const botReserve = immersive ? 12 : (vw <= 560 ? 124 : 138);
      const leftReserve = (!immersive && !state.kakaoCollapsed && vw > 1120) ? 304 : 8;
      const rightReserve = (!immersive && vw > 1120) ? 58 : 8;
      window.CoupleVenues.computeVenueRect(vw, vh, leftReserve, rightReserve, topReserve, botReserve, getMe(), roomRect);
    }

    // Smoothly harmonize outer canvas backdrop when room brightness is dimmed
    const outerDim = ((100 - Math.max(0, Math.min(100, Number(state.roomBrightness ?? 100)))) / 100) * 0.56;
    if (outerDim > 0.01) {
      ctx.fillStyle = `rgba(8, 12, 24, ${outerDim.toFixed(3)})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    }

    if (inHome) {
      if (isReady(roomImg)) {
        // Zero-blur ambient ground contact shadow + crisp direct blit (eliminates 34px full-room Gaussian blur!)
        ctx.fillStyle = (state.lighting === 'night' || state.roomBrightness < 55) ? 'rgba(0, 0, 0, 0.34)' : 'rgba(15, 23, 42, 0.06)';
        ctx.beginPath();
        ctx.ellipse(roomRect.x + roomRect.w * 0.5, roomRect.y + roomRect.h * 0.79, roomRect.w * 0.44, roomRect.h * 0.21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(roomImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      }
      drawRealisticScreens(nowMs);
    } else {
      window.CoupleVenues.drawVenueWorldUnderCharacters(ctx, roomRect, nowMs, state.characters);
    }

    drawHotspotHoverRing(nowMs);
    drawStepDustsAndRipples(nowMs);
    window.CoupleBattle?.drawUnderCharacters?.(ctx, roomRect, nowMs);

    if (isCombinedInteractionActive()) {
      drawCombinedCoupleInteraction(state.activeInteraction, nowMs);
    } else {
      const ordered = [state.characters.girl, state.characters.boy].sort((a, b) => a.v - b.v);
      ordered.forEach(ch => drawCharacter(ch, nowMs));
    }

    if (inHome) {
      drawRoomAmbientLighting(nowMs);
      window.CoupleVenues?.drawHomePortalAndMinimap?.(ctx, roomRect, nowMs, state.characters, state.myRole, state.hoveredHotspot);
      window.CoupleYouTube?.syncProjectedScreenQuad?.(TV_SCREEN_QUAD.map(pt => uvToScreen(pt.u, pt.v)));
    } else {
      window.CoupleVenues.drawVenueWorldOverCharacters(ctx, roomRect, nowMs, state.characters, state.myRole);
      window.CoupleYouTube?.syncProjectedScreenQuad?.(window.CoupleVenues?.getProjectableScreenQuad?.(roomRect) || null);
    }
    window.CoupleBattle?.drawOverCharacters?.(ctx, roomRect, nowMs);
    drawParticlesAndBadges(nowMs);
    window.CoupleDoodle?.renderEphemeralFrame?.();
    syncCharacterDOMOverlays();

    requestAnimationFrame(renderFrame);
  }

  // --------------------------------------------------------------------------
  // 12. Real-Time Weather (KMA API Key + Open-Meteo Hybrid)
  // --------------------------------------------------------------------------
  function dfsXyConv(lat, lon) {
    const RE = 6371.00877, GRID = 5.0, SLAT1 = 30.0, SLAT2 = 60.0, OLON = 126.0, OLAT = 38.0, XO = 43, YO = 136;
    const DEGRAD = Math.PI / 180.0;
    const re = RE / GRID, slat1 = SLAT1 * DEGRAD, slat2 = SLAT2 * DEGRAD, olon = OLON * DEGRAD, olat = OLAT * DEGRAD;
    let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
    sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
    let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
    sf = Math.pow(sf, sn) * Math.cos(slat1) / sn;
    let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
    ro = re * sf / Math.pow(ro, sn);
    let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
    ra = re * sf / Math.pow(ra, sn);
    let theta = lon * DEGRAD - olon;
    if (theta > Math.PI) theta -= 2.0 * Math.PI;
    if (theta < -Math.PI) theta += 2.0 * Math.PI;
    theta *= sn;
    return {
      nx: Math.floor(ra * Math.sin(theta) + XO + 0.5),
      ny: Math.floor(ro - ra * Math.cos(theta) + YO + 0.5)
    };
  }

  function parseKmaSkyPty(sky, pty) {
    if (pty === '1' || pty === '4') return { emoji: '🌧️', desc: '비' };
    if (pty === '2') return { emoji: '🌨️', desc: '비/눈' };
    if (pty === '3') return { emoji: '❄️', desc: '눈' };
    if (sky === '1') return { emoji: '☀️', desc: '맑음' };
    if (sky === '3') return { emoji: '⛅', desc: '구름많음' };
    if (sky === '4') return { emoji: '☁️', desc: '흐림' };
    return { emoji: '☀️', desc: '맑음' };
  }

  function wmoToInfo(code) {
    if (code === 0) return { emoji: '☀️', desc: '맑음' };
    if (code === 1) return { emoji: '🌤️', desc: '대체로 맑음' };
    if (code === 2) return { emoji: '⛅', desc: '구름 조금' };
    if (code === 3) return { emoji: '☁️', desc: '흐림' };
    if (code <= 49) return { emoji: '🌫️', desc: '안개' };
    if (code <= 67) return { emoji: '🌧️', desc: '비' };
    if (code <= 77) return { emoji: '❄️', desc: '눈' };
    if (code <= 82) return { emoji: '🌦️', desc: '소나기' };
    return { emoji: '⛈️', desc: '뇌우' };
  }

  function buildDateWeatherTip(temp, desc) {
    if (desc.includes('비') || desc.includes('소나기')) return '우산 하나 같이 쓰고 아늑한 실내 카페·전시 데이트 어때요?';
    if (desc.includes('눈')) return '눈 내리는 날 · 손 꼭 잡고 따뜻한 국물 요리 데이트 추천';
    if (temp <= 5) return '공기가 꽤 쌀쌀해요 · 데이트 코트 입고 따뜻한 실내 코스 추천';
    if (temp <= 15) return '선선하고 쾌적해요 · 커플 후드나 코트 입고 산책하기 좋아요';
    if (temp <= 26) return '데이트하기 완벽한 날씨! 한강이나 공원 산책 어때요?';
    return '조금 더운 날이에요 · 시원한 쇼핑몰이나 영화관 데이트 추천';
  }

  async function fetchKmaDirectOrProxy(lat, lon) {
    const { nx, ny } = dfsXyConv(lat, lon);
    const now = new Date();
    const kst = new Date(now.getTime() + 9 * 3600 * 1000);
    const baseTimes = [2, 5, 8, 11, 14, 17, 20, 23];
    let checkHour = kst.getUTCHours();
    if (kst.getUTCMinutes() < 15) checkHour -= 1;
    let baseHour = baseTimes.filter(h => h <= checkHour).pop();
    let targetDate = kst;
    if (baseHour === undefined) {
      baseHour = 23;
      targetDate = new Date(kst.getTime() - 86400 * 1000);
    }
    const baseDate = targetDate.toISOString().slice(0, 10).replace(/-/g, '');
    const baseTime = String(baseHour).padStart(2, '0') + '00';
    const kmaUrl = `https://apihub.kma.go.kr/api/typ02/openApi/VilageFcstInfoService_2.0/getVilageFcst?pageNo=1&numOfRows=120&dataType=JSON&base_date=${baseDate}&base_time=${baseTime}&nx=${nx}&ny=${ny}&authKey=${KMA_AUTH_KEY}`;

    const tryFetch = async (url, timeoutMs) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    };

    let data = null;
    try { data = await tryFetch(kmaUrl, 3200); }
    catch (_) { data = await tryFetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(kmaUrl)}`, 4500); }

    const items = data?.response?.body?.items?.item;
    if (!Array.isArray(items) || !items.length) throw new Error('Empty KMA');

    const firstSlot = {};
    let firstKey = null;
    items.forEach(it => {
      const k = `${it.fcstDate}_${it.fcstTime}`;
      if (!firstKey) firstKey = k;
      if (k === firstKey) firstSlot[it.category] = it.fcstValue;
    });

    const parsed = parseKmaSkyPty(firstSlot.SKY || '1', firstSlot.PTY || '0');
    return {
      source: '기상청 KMA 단기예보 API',
      temp: Math.round(parseFloat(firstSlot.TMP ?? '12')),
      humidity: Math.round(parseFloat(firstSlot.REH ?? '50')),
      wind: parseFloat(firstSlot.WSD ?? '1.8').toFixed(1),
      emoji: parsed.emoji,
      desc: parsed.desc
    };
  }

  async function loadWeather(lat = 37.5665, lon = 126.9780) {
    let locName = '서울';
    try {
      const locRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=ko`);
      if (locRes.ok) {
        const locJson = await locRes.json();
        const a = locJson.address || {};
        locName = a.borough || a.district || a.city || a.town || '서울';
      }
    } catch (_) {}

    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=7`;

    const [kmaSettled, meteoSettled] = await Promise.allSettled([
      fetchKmaDirectOrProxy(lat, lon),
      fetch(meteoUrl).then(r => r.json())
    ]);

    const kma = kmaSettled.status === 'fulfilled' ? kmaSettled.value : null;
    const meteo = meteoSettled.status === 'fulfilled' ? meteoSettled.value : null;

    let temp = 12, feels = 11, humidity = 48, wind = '2.0', emoji = '☀️', desc = '맑음';
    let maxT = 15, minT = 6;
    let sourceText = `📍 ${locName} · 기상청 예보 연동`;

    if (meteo && meteo.current) {
      const w = wmoToInfo(meteo.current.weather_code);
      temp = Math.round(meteo.current.temperature_2m);
      feels = Math.round(meteo.current.apparent_temperature);
      humidity = Math.round(meteo.current.relative_humidity_2m);
      wind = (meteo.current.wind_speed_10m / 3.6).toFixed(1);
      emoji = w.emoji;
      desc = w.desc;
      if (meteo.daily) {
        maxT = Math.round(meteo.daily.temperature_2m_max[0]);
        minT = Math.round(meteo.daily.temperature_2m_min[0]);
      }
    }

    if (kma) {
      temp = kma.temp;
      humidity = kma.humidity;
      wind = kma.wind;
      emoji = kma.emoji;
      desc = kma.desc;
      sourceText = `📍 ${locName} · ${kma.source} 실시간 연동`;
    }

    const tip = buildDateWeatherTip(temp, desc);

    document.getElementById('hud-weather-emoji').textContent = emoji;
    document.getElementById('hud-weather-temp').textContent = `${temp}°`;
    document.getElementById('hud-weather-desc').textContent = `${locName} · ${desc}`;
    document.getElementById('hud-weather-tip').textContent = tip;

    document.getElementById('weather-source-label').textContent = sourceText;
    document.getElementById('modal-weather-emoji').textContent = emoji;
    document.getElementById('modal-weather-temp').textContent = `${temp}°`;
    document.getElementById('modal-weather-desc').textContent = desc;
    document.getElementById('modal-feels-like').textContent = `${feels}°`;
    document.getElementById('modal-min-max').textContent = `${maxT}° / ${minT}°`;
    document.getElementById('modal-humidity').textContent = `${humidity}%`;
    document.getElementById('modal-wind').textContent = `${wind} m/s`;
    document.getElementById('modal-date-tip').textContent = `💡 ${tip}`;

    const weeklyWrap = document.getElementById('modal-weekly-weather');
    if (weeklyWrap && meteo?.daily?.time) {
      weeklyWrap.textContent = '';
      const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
      const todayStr = formatDateStr(new Date());
      meteo.daily.time.forEach((dStr, idx) => {
        const w = wmoToInfo(meteo.daily.weather_code[idx]);
        const pop = meteo.daily.precipitation_probability_max?.[idx] || 0;
        const row = document.createElement('div');
        row.className = 'weekly-row';

        const daySpan = document.createElement('span');
        daySpan.textContent = dStr === todayStr ? '오늘' : `${dStr.slice(5).replace('-', '/')} (${dayNames[new Date(dStr).getDay()]})`;

        const iconSpan = document.createElement('span');
        iconSpan.textContent = `${w.emoji} ${w.desc}${pop >= 20 ? ` · ${pop}%` : ''}`;

        const tempSpan = document.createElement('strong');
        tempSpan.textContent = `${Math.round(meteo.daily.temperature_2m_max[idx])}° / ${Math.round(meteo.daily.temperature_2m_min[idx])}°`;

        row.append(daySpan, iconSpan, tempSpan);
        weeklyWrap.appendChild(row);
      });
    }
  }

  function initWeatherWithGeo() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => loadWeather(37.5665, 126.9780),
        { timeout: 4500 }
      );
    } else {
      loadWeather(37.5665, 126.9780);
    }
  }

  // --------------------------------------------------------------------------
  // 13. HUD, Music Studio Modal, Calendar & Sticky Notes UI
  // --------------------------------------------------------------------------
  function openMusicDialog() {
    hideContextMenus();
    renderMusicDialogUI();
    document.getElementById('music-dialog')?.showModal();
  }

  function renderMusicDialogUI() {
    const snap = window.CoupleMusic?.getSnapshot?.();
    if (!snap) return;

    const eqEl = document.getElementById('music-eq-bars');
    const titleEl = document.getElementById('music-now-title');
    const subEl = document.getElementById('music-now-sub');
    const playBtn = document.getElementById('music-toggle-play-btn');
    const muteBtn = document.getElementById('music-local-mute-btn');
    const volSlider = document.getElementById('music-vol-slider');
    const asmrVolSlider = document.getElementById('asmr-vol-slider');
    const sideLbl = document.getElementById('music-side-label');
    const sideDot = document.getElementById('music-playing-dot');
    const asmrWrap = document.getElementById('asmr-presets-grid');
    const listWrap = document.getElementById('music-tracks-list');

    const hasAsmr = Boolean(snap.asmrId && snap.asmrId !== 'none');
    const anyActive = Boolean(snap.playing || hasAsmr);

    if (eqEl) eqEl.classList.toggle('is-playing', anyActive && !snap.localMuted);
    if (titleEl) {
      if (snap.playing && hasAsmr) {
        titleEl.textContent = `${snap.track.title} + ${snap.asmr.icon} ${snap.asmr.title}`;
      } else if (!snap.playing && hasAsmr) {
        titleEl.textContent = `${snap.asmr.icon} ${snap.asmr.title} (ASMR 단독 재생 중)`;
      } else {
        titleEl.textContent = snap.track.title;
      }
    }
    if (subEl) {
      if (!anyActive) {
        subEl.textContent = '일시정지됨 · BGM이나 빗소리·물소리 ASMR을 골라 함께 들어보세요';
      } else if (snap.localMuted) {
        subEl.textContent = '방에 사운드가 흐르는 중 (내 기기만 음소거됨)';
      } else if (snap.playing && hasAsmr) {
        subEl.textContent = `지금 함께 믹싱 감상 중 · ${snap.asmr.subtitle}`;
      } else if (hasAsmr) {
        subEl.textContent = `지금 함께 ASMR 감상 중 · ${snap.asmr.subtitle}`;
      } else {
        subEl.textContent = `지금 함께 듣는 중 · ${snap.track.subtitle}`;
      }
    }
    if (playBtn) playBtn.textContent = snap.playing ? 'BGM 일시정지' : 'BGM 함께 재생';
    if (muteBtn) muteBtn.textContent = snap.localMuted ? '🔇 내 소리 꺼짐 (켜기)' : '🔊 내 배경음 켜짐';
    if (volSlider) volSlider.value = String(Math.round(snap.localVolume * 100));
    if (asmrVolSlider && typeof snap.asmrVolume === 'number') {
      asmrVolSlider.value = String(Math.round(snap.asmrVolume * 100));
    }

    if (sideLbl) {
      if (snap.playing) sideLbl.textContent = snap.track.title.slice(0, 7);
      else if (hasAsmr) sideLbl.textContent = `${snap.asmr.icon} ${snap.asmr.title.slice(0, 5)}`;
      else sideLbl.textContent = '음악·ASMR';
    }
    if (sideDot) sideDot.classList.toggle('hidden', !anyActive);

    // Sync Top-Left Quick Music & ASMR Controller Bar!
    const tlEq = document.getElementById('tl-music-eq');
    const tlSel = document.getElementById('tl-music-select');
    const tlPlay = document.getElementById('tl-music-play-btn');
    const tlMute = document.getElementById('tl-music-mute-btn');
    const tlVol = document.getElementById('tl-music-vol-slider');
    const tlVolVal = document.getElementById('tl-music-vol-val');
    const tlAsmr = document.getElementById('tl-asmr-quick-btn');

    if (tlEq) tlEq.classList.toggle('is-playing', anyActive && !snap.localMuted);
    if (tlSel && Array.isArray(snap.tracks)) {
      if (tlSel.options.length !== snap.tracks.length) {
        tlSel.textContent = '';
        snap.tracks.forEach(tr => {
          const opt = document.createElement('option');
          opt.value = tr.id;
          opt.textContent = `🎵 ${tr.title}`;
          tlSel.appendChild(opt);
        });
      }
      if (snap.trackId && snap.trackId !== 'custom') {
        tlSel.value = snap.trackId;
      }
    }
    if (tlPlay) {
      tlPlay.textContent = snap.playing ? '⏸' : '▶';
      tlPlay.classList.toggle('is-play', Boolean(snap.playing));
    }
    const volPct = snap.localMuted ? 0 : Math.round(snap.localVolume * 100);
    if (tlMute) tlMute.textContent = (snap.localMuted || volPct === 0) ? '🔇' : (volPct < 45 ? '🔉' : '🔊');
    if (tlVol) tlVol.value = String(Math.round(snap.localVolume * 100));
    if (tlVolVal) tlVolVal.textContent = snap.localMuted ? '꺼짐' : `${volPct}%`;
    if (tlAsmr) {
      tlAsmr.classList.toggle('active', hasAsmr);
      tlAsmr.textContent = hasAsmr ? `${snap.asmr.icon} ${snap.asmr.title.slice(0, 4)}` : '🎧 ASMR';
    }

    if (asmrWrap && Array.isArray(snap.asmrPresets)) {
      asmrWrap.textContent = '';
      snap.asmrPresets.forEach(pr => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isCur = snap.asmrId === pr.id;
        btn.className = 'asmr-chip-card' + (isCur ? ' active' : '');

        const top = document.createElement('div');
        top.className = 'asmr-chip-top';
        top.textContent = `${pr.icon} ${pr.title}`;

        const sub = document.createElement('div');
        sub.className = 'asmr-chip-sub';
        sub.textContent = pr.subtitle;

        btn.append(top, sub);
        btn.addEventListener('click', () => {
          state.pcOn = true;
          const next = window.CoupleMusic.selectAsmr(pr.id);
          publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
          bumpAndPublishMeta();
          if (next.asmrId === 'none') {
            showToast('자연 ASMR 환경음을 껐어요');
          } else {
            showToast(`${pr.icon} [${pr.title}] ASMR을 연인과 함께 듣습니다`);
          }
        });
        asmrWrap.appendChild(btn);
      });
    }

    if (listWrap) {
      listWrap.textContent = '';
      snap.tracks.forEach(tr => {
        const card = document.createElement('button');
        card.type = 'button';
        const isCurrent = snap.trackId === tr.id && snap.playing;
        card.className = 'music-track-card' + (isCurrent ? ' active' : '');

        const info = document.createElement('div');
        info.className = 'music-track-info';
        const st = document.createElement('strong');
        st.textContent = tr.title;
        const sp = document.createElement('span');
        sp.textContent = tr.subtitle;
        info.append(st, sp);

        const badge = document.createElement('span');
        badge.className = 'music-track-badge';
        badge.textContent = isCurrent ? '재생 중' : '선곡';

        card.append(info, badge);
        card.addEventListener('click', () => {
          state.pcOn = true;
          const next = window.CoupleMusic.selectTrack(tr.id);
          publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
          bumpAndPublishMeta();
          addTimelineEntry(state.myRole, `🎵 컴퓨터에서 [${tr.title}] 배경음악을 틀었어요`, true);
          showToast(`🎵 [${tr.title}] 음악을 연인과 함께 듣습니다`);
        });
        listWrap.appendChild(card);
      });
    }
  }

  function computeDdayCount() {
    if (!state.annivDate) return 1;
    const start = new Date(state.annivDate + 'T00:00:00');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor((today - start) / 86400000) + 1;
  }

  function updateSyncStatusBadge() {
    const el = document.getElementById('hud-sync-label');
    if (!el) return;
    if (isPartnerLiveOnline()) el.textContent = '지금 함께 접속 중 ♥';
    else if (state.netConnected) el.textContent = '실시간 방 연결됨';
    else el.textContent = '실시간 연결 중...';
  }

  function updateTopHudTexts() {
    document.getElementById('hud-couple-names').textContent = `${state.names.girl} ♥ ${state.names.boy}`;
    document.getElementById('name-label-girl').textContent = state.names.girl;
    document.getElementById('name-label-boy').textContent = state.names.boy;
    document.getElementById('card-name-girl').textContent = state.names.girl;
    document.getElementById('card-name-boy').textContent = state.names.boy;

    const dday = computeDdayCount();
    document.getElementById('hud-dday').textContent = dday >= 1 ? `♥ D+${dday}` : `♥ D${dday - 1}`;

    document.getElementById('hud-avatar-girl-wrap').classList.toggle('is-mine', state.myRole === 'girl');
    document.getElementById('hud-avatar-boy-wrap').classList.toggle('is-mine', state.myRole === 'boy');
    document.getElementById('composer-role-img').src = state.myRole === 'girl' ? 'assets/avatar_girl.png' : 'assets/avatar_boy.png';
    document.getElementById('composer-role-name').textContent = state.names[state.myRole];

    const now = new Date();
    const weekKo = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    document.getElementById('hud-cal-day-num').textContent = String(now.getDate());
    document.getElementById('hud-today-label').textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 ${weekKo[now.getDay()]}`;

    const todayStr = formatDateStr(now);
    const upcoming = [...state.dateEvents]
      .filter(ev => ev.date >= todayStr)
      .sort((a, b) => a.date.localeCompare(b.date))[0];

    const nextEl = document.getElementById('hud-next-date');
    if (upcoming) {
      const diff = Math.round((new Date(upcoming.date + 'T00:00:00') - new Date(todayStr + 'T00:00:00')) / 86400000);
      const dTag = diff === 0 ? '오늘!' : `D-${diff}`;
      nextEl.textContent = `${upcoming.category.split(' ')[0]} ${upcoming.title} (${dTag})`;
    } else {
      nextEl.textContent = '+ 다음 데이트 일정 등록하기';
    }

    updateOutfitChipUI();
    syncStatusChipsUI();
    updateSyncStatusBadge();
    renderKakaoChatDrawer();
  }

  function updateLoveMeterUI() {
    const pct = Math.max(0, Math.min(100, Math.round(state.loveScore)));
    document.getElementById('love-bar-fill').style.width = `${pct}%`;
    document.getElementById('love-count-text').textContent = `${pct}%`;
  }

  function updateDockActiveStates() {
    const me = getMe();
    const setPressedAndActive = (id, active) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('is-active', Boolean(active));
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    };
    setPressedAndActive('act-chair-btn', me.pose === 'sit_chair');
    setPressedAndActive('act-bed-sit-btn', isBedSitPose(me.pose));
    setPressedAndActive('act-bed-btn', me.pose === 'sleep_1' || me.pose === 'sleep_2');

    const animalBtn = document.getElementById('act-animal-btn');
    const animalLbl = document.getElementById('animal-btn-label');
    if (animalBtn && animalLbl) {
      setPressedAndActive('act-animal-btn', Boolean(me.animalForm));
      if (me.animalForm) {
        animalLbl.textContent = '사람으로';
      } else {
        animalLbl.textContent = state.myRole === 'boy' ? '여우변신' : '토끼변신';
      }
    }

    const mountBtn = document.getElementById('act-mount-btn');
    const mountLbl = document.getElementById('mount-btn-label');
    if (mountBtn && mountLbl) {
      const mDef = me.mountId ? MOUNT_CATALOG[me.mountId] : null;
      setPressedAndActive('act-mount-btn', Boolean(mDef));
      mountLbl.textContent = mDef ? `${mDef.icon}라이딩` : '라이딩';
    }

    const shBtn = document.getElementById('act-shashasak-btn');
    const shLbl = document.getElementById('shashasak-btn-label');
    if (shBtn && shLbl) {
      const shDef = SHASHASAK_CATALOG[validShashasakStyle(me.shashasakStyle)];
      setPressedAndActive('act-shashasak-btn', Boolean(me.shashasakOn));
      shLbl.textContent = me.shashasakOn ? `${shDef.icon}샤샤삭 ON` : '샤샤삭';
    }

    const doorBtn = document.getElementById('act-door-btn');
    const doorLbl = document.getElementById('door-btn-label');
    if (doorBtn && doorLbl) {
      const outOnDate = window.CoupleVenues && !window.CoupleVenues.isHome();
      if (outOnDate) {
        doorBtn.classList.add('is-active');
        doorLbl.textContent = '방 귀가';
      } else if (!me.inRoom) {
        doorBtn.classList.add('is-active');
        doorLbl.textContent = '방 입장';
      } else {
        doorBtn.classList.remove('is-active');
        doorLbl.textContent = '외출·광장';
      }
    }

    const activeType = state.activeInteraction?.type || '';
    document.getElementById('act-hug-btn')?.classList.toggle('is-active', activeType === 'hug');
    document.getElementById('act-kiss-btn')?.classList.toggle('is-active', activeType === 'kiss');
    document.getElementById('act-pat-btn')?.classList.toggle('is-active', activeType === 'pat');
    document.getElementById('act-heart-btn')?.classList.toggle('is-active', activeType === 'shower');
  }

  function renderCalendarModal() {
    const year = state.calCursor.getFullYear();
    const month = state.calCursor.getMonth();
    document.getElementById('cal-month-title').textContent = `${year}년 ${month + 1}월`;

    const firstDow = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const prevLast = new Date(year, month, 0).getDate();
    const todayStr = formatDateStr(new Date());

    const eventDateSet = new Set(state.dateEvents.map(e => e.date));
    const grid = document.getElementById('cal-days-grid');
    grid.textContent = '';

    const appendCell = (y, m, d, isOther) => {
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day-btn';
      if (isOther) btn.classList.add('other-month');
      if (ds === todayStr) btn.classList.add('is-today');
      if (ds === state.calSelectedDate) btn.classList.add('is-selected');

      const num = document.createElement('span');
      num.textContent = String(d);
      btn.appendChild(num);

      if (eventDateSet.has(ds)) {
        const dot = document.createElement('span');
        dot.className = 'cal-day-dot';
        btn.appendChild(dot);
      }

      btn.addEventListener('click', () => {
        state.calSelectedDate = ds;
        if (isOther) state.calCursor = new Date(y, m, 1);
        renderCalendarModal();
      });
      grid.appendChild(btn);
    };

    for (let i = firstDow - 1; i >= 0; i--) {
      const pm = month === 0 ? 11 : month - 1;
      const py = month === 0 ? year - 1 : year;
      appendCell(py, pm, prevLast - i, true);
    }
    for (let d = 1; d <= lastDate; d++) appendCell(year, month, d, false);

    const selObj = new Date(state.calSelectedDate + 'T00:00:00');
    const wk = ['일', '월', '화', '수', '목', '금', '토'][selObj.getDay()];
    document.getElementById('selected-date-label').textContent = `${selObj.getMonth() + 1}월 ${selObj.getDate()}일 (${wk})`;

    const dayEvents = state.dateEvents.filter(e => e.date === state.calSelectedDate);
    document.getElementById('selected-date-count').textContent = `${dayEvents.length}개 일정`;

    const listEl = document.getElementById('date-events-list');
    listEl.textContent = '';
    if (!dayEvents.length) {
      const empty = document.createElement('p');
      empty.className = 'helper-caption';
      empty.style.padding = '18px 4px';
      empty.textContent = '등록된 데이트 일정이 없어요. 아래에서 새 코스를 추가해보세요!';
      listEl.appendChild(empty);
    } else {
      dayEvents.forEach(ev => {
        const card = document.createElement('div');
        card.className = 'date-event-card';

        const info = document.createElement('div');
        info.className = 'date-event-info';
        const st = document.createElement('strong');
        st.textContent = `${ev.category.split(' ')[0]} ${ev.title}`;
        const sp = document.createElement('span');
        sp.textContent = [ev.time || '시간 미정', ev.place].filter(Boolean).join(' · ');
        info.append(st, sp);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'del-mini-btn';
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', () => {
          state.dateEvents = state.dateEvents.filter(x => x.id !== ev.id);
          renderCalendarModal();
          updateTopHudTexts();
          bumpAndPublishMeta();
        });

        card.append(info, delBtn);
        listEl.appendChild(card);
      });
    }

    const msWrap = document.getElementById('milestone-chips');
    msWrap.textContent = '';
    if (state.annivDate) {
      const base = new Date(state.annivDate + 'T00:00:00');
      [100, 200, 300, 365, 500, 730, 1000].forEach(days => {
        const target = new Date(base);
        if (days % 365 === 0) target.setFullYear(base.getFullYear() + days / 365);
        else target.setDate(base.getDate() + (days - 1));
        if (target >= new Date(Date.now() - 86400000 * 15)) {
          const chip = document.createElement('span');
          chip.className = 'milestone-chip';
          const label = days % 365 === 0 ? `${days / 365}주년` : `${days}일`;
          chip.textContent = `🎁 ${label} · ${formatDateStr(target).slice(2).replace(/-/g, '.')}`;
          msWrap.appendChild(chip);
        }
      });
    }
  }

  function renderStickyNotes() {
    const grid = document.getElementById('sticky-notes-grid');
    if (!grid) return;
    grid.textContent = '';

    const badge = document.getElementById('fridge-badge');
    if (badge) {
      badge.textContent = String(state.stickyNotes.length);
      badge.classList.toggle('hidden', state.stickyNotes.length === 0);
    }

    state.stickyNotes.forEach(note => {
      const card = document.createElement('div');
      card.className = 'sticky-note-card';
      card.style.background = note.color || '#FFF3BF';

      const p = document.createElement('p');
      p.textContent = note.text;

      const meta = document.createElement('div');
      meta.className = 'sticky-note-meta';
      const author = document.createElement('span');
      author.textContent = `From. ${state.names[note.author] || '연인'}`;

      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '떼기 ✕';
      del.style.fontSize = '11px';
      del.style.fontWeight = '700';
      del.addEventListener('click', () => {
        state.stickyNotes = state.stickyNotes.filter(n => n.id !== note.id);
        renderStickyNotes();
        bumpAndPublishMeta();
      });

      meta.append(author, del);
      card.append(p, meta);
      grid.appendChild(card);
    });
  }

  function renderTimelineList() {
    const feed = document.getElementById('timeline-feed');
    if (!feed) return;
    feed.textContent = '';
    if (!state.timeline.length) {
      const empty = document.createElement('p');
      empty.className = 'helper-caption';
      empty.textContent = '아직 기록이 없어요. 말풍선·스킨십·미니게임·음악을 함께 즐겨보세요!';
      feed.appendChild(empty);
      return;
    }

    state.timeline.forEach(item => {
      const row = document.createElement('div');
      row.className = 'timeline-item';

      const img = document.createElement('img');
      img.src = item.role === 'boy' ? 'assets/avatar_boy.png' : 'assets/avatar_girl.png';
      img.alt = '';

      const body = document.createElement('div');
      body.className = 'timeline-item-body';

      const head = document.createElement('div');
      head.className = 'timeline-item-head';
      const st = document.createElement('strong');
      st.textContent = item.authorName || state.names[item.role];
      const tm = document.createElement('span');
      tm.textContent = item.time || '';
      head.append(st, tm);

      const txt = document.createElement('div');
      txt.textContent = item.text;

      body.append(head, txt);
      row.append(img, body);
      feed.appendChild(row);
    });
  }

  // Animal Transformation (Boy -> Fennec Fox, Girl -> Snow Bunny) & MapleStory Mount Garage
  function toggleAnimalTransformation(applyCouple = false) {
    preloadAnimalAndMountAssets();
    const me = getMe();
    const nextForm = !me.animalForm;
    me.animalForm = nextForm;
    if (!me.pose.startsWith('sleep')) me.hopVel = 0.0048;
    playSfx(nextForm ? 'dress' : 'switch');
    spawnParticles(me.u, me.v, nextForm ? ['💨', '✨', state.myRole === 'boy' ? '🦊' : '🐰', '💗'] : ['💨', '✨'], 9, 0.06);

    const partner = getPartner();
    if (applyCouple && partner.inRoom) {
      partner.animalForm = nextForm;
      if (!partner.pose.startsWith('sleep')) partner.hopVel = 0.0048;
      spawnParticles(partner.u, partner.v, nextForm ? ['💨', '✨', partner.role === 'boy' ? '🦊' : '🐰', '💗'] : ['💨', '✨'], 9, 0.06);
    }

    const speciesKo = state.myRole === 'boy' ? '🦊 아기 사막여우' : '🐰 아기 흰토끼';
    showToast(nextForm
      ? (applyCouple ? '🦊🐰 커플 모두 귀여운 아기 사막여우 & 흰토끼로 변신했어요!' : `${speciesKo}(으)로 작고 귀엽게 변신했어요!`)
      : '✨ 원래 사람 캐릭터 모습으로 돌아왔어요');

    updateDockActiveStates();
    renderMountDialogUI();
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'morph_mount',
      id: 'mm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      actor: state.myRole,
      both: Boolean(applyCouple),
      animalForm: nextForm
    });
  }

  function applyMountSelection(mountId, applyCouple = false) {
    preloadAnimalAndMountAssets();
    const validId = MOUNT_CATALOG[mountId] ? mountId : '';
    const me = getMe();
    if (validId) {
      lastChosenMountId = validId;
      if (me.pose.startsWith('sleep') || isAnySitPose(me.pose)) me.pose = 'idle';
      me.hopVel = 0.0042;
    }
    me.mountId = validId;
    playSfx(validId ? 'love' : 'switch');
    const mDef = validId ? MOUNT_CATALOG[validId] : null;
    spawnParticles(me.u, me.v, mDef ? [mDef.icon, '✨', '💨'] : ['💨'], 8, 0.06);

    const partner = getPartner();
    if (applyCouple && partner.inRoom) {
      if (validId && (partner.pose.startsWith('sleep') || isAnySitPose(partner.pose))) partner.pose = 'idle';
      partner.mountId = validId;
      if (validId) partner.hopVel = 0.0042;
      spawnParticles(partner.u, partner.v, mDef ? [mDef.icon, '✨', '💨'] : ['💨'], 8, 0.06);
    }

    showToast(mDef
      ? `${mDef.icon} [${mDef.name}] 라이딩 탑승! (이동속도 ${mDef.speedMult.toFixed(2)}배 · R키로 빠른 승하차)`
      : '🚶 라이딩에서 내렸어요');

    updateDockActiveStates();
    renderMountDialogUI();
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'morph_mount',
      id: 'mm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      actor: state.myRole,
      both: Boolean(applyCouple),
      mountId: validId
    });
  }

  function setHeldPropForRole(role, propKey, durationMs = 55000, syncBoth = false) {
    const until = propKey ? (Date.now() + durationMs) : 0;
    const targets = syncBoth ? ['girl', 'boy'] : [role];
    targets.forEach(r => {
      const c = state.characters[r];
      if (!c) return;
      c.heldProp = propKey || '';
      c.heldPropUntil = until;
    });
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'morph_mount',
      id: 'hp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      actor: role,
      both: Boolean(syncBoth),
      heldProp: propKey || '',
      heldPropUntil: until
    });
  }

  function toggleShashasakEffect(forceVal, applyCouple = false) {
    const me = getMe();
    const nextOn = typeof forceVal === 'boolean' ? forceVal : !me.shashasakOn;
    me.shashasakOn = nextOn;
    me.shashasakStyle = validShashasakStyle(me.shashasakStyle);
    const shDef = SHASHASAK_CATALOG[me.shashasakStyle];
    if (!nextOn) mountAfterimages[state.myRole].length = 0;
    else if (!me.pose.startsWith('sleep') && !isAnySitPose(me.pose)) me.hopVel = 0.0038;

    playSfx(nextOn ? 'dress' : 'switch');
    spawnParticles(me.u, me.v, nextOn ? [shDef.icon, '✨', '💨'] : ['💨'], 7, 0.05);

    const partner = getPartner();
    if (applyCouple && partner.inRoom) {
      partner.shashasakOn = nextOn;
      partner.shashasakStyle = me.shashasakStyle;
      if (!nextOn) mountAfterimages[partner.role].length = 0;
      else if (!partner.pose.startsWith('sleep') && !isAnySitPose(partner.pose)) partner.hopVel = 0.0038;
      spawnParticles(partner.u, partner.v, nextOn ? [shDef.icon, '✨', '💨'] : ['💨'], 7, 0.05);
    }

    const modeHint = me.mountId ? '라이딩 부스터 잔상' : '도보 초고속 보법';
    showToast(nextOn
      ? `${shDef.icon} [${shDef.name}] 샤샤삭 효과 ON! (${modeHint} 적용 · F키 ON/OFF, 우클릭 스타일 전환)`
      : '💨 샤샤삭 잔상 효과를 껐어요 (라이딩·도보 상태는 그대로 유지됩니다)');

    updateDockActiveStates();
    renderMountDialogUI();
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'morph_mount',
      id: 'sh_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      actor: state.myRole,
      both: Boolean(applyCouple),
      shashasakOn: nextOn,
      shashasakStyle: me.shashasakStyle
    });
  }

  function applyShashasakStyle(styleId, applyCouple = false, autoTurnOn = true) {
    const me = getMe();
    const st = validShashasakStyle(styleId);
    me.shashasakStyle = st;
    if (autoTurnOn) me.shashasakOn = true;
    const shDef = SHASHASAK_CATALOG[st];
    playSfx('dress');
    spawnParticles(me.u, me.v, [shDef.icon, '✨'], 7, 0.05);

    const partner = getPartner();
    if (applyCouple && partner.inRoom) {
      partner.shashasakStyle = st;
      if (autoTurnOn) partner.shashasakOn = true;
    }

    showToast(`${shDef.icon} 샤샤삭 스타일 변경: [${shDef.name}] (${me.shashasakOn ? 'ON' : 'OFF'})`);
    updateDockActiveStates();
    renderMountDialogUI();
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'morph_mount',
      id: 'ss_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      actor: state.myRole,
      both: Boolean(applyCouple),
      shashasakOn: me.shashasakOn,
      shashasakStyle: st
    });
  }

  function renderMountDialogUI() {
    const me = getMe();
    const banner = document.getElementById('modal-animal-toggle-btn');
    const pill = document.getElementById('modal-animal-pill');
    if (banner) banner.classList.toggle('active', Boolean(me.animalForm));
    if (pill) pill.textContent = me.animalForm ? '변신 중 ON' : '변신하기';

    const shBox = document.getElementById('modal-shashasak-box');
    const shPill = document.getElementById('modal-shashasak-pill');
    const curStyle = validShashasakStyle(me.shashasakStyle);
    const shDef = SHASHASAK_CATALOG[curStyle];
    if (shBox) shBox.classList.toggle('is-on', Boolean(me.shashasakOn));
    if (shPill) shPill.textContent = me.shashasakOn ? `${shDef.icon} 샤샤삭 ON` : '샤샤삭 OFF (켜기)';

    const shChips = document.getElementById('shashasak-style-chips');
    if (shChips) {
      shChips.textContent = '';
      SHASHASAK_STYLE_ORDER.forEach(stKey => {
        const st = SHASHASAK_CATALOG[stKey];
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'shashasak-style-chip' + (curStyle === st.id ? ' active' : '');
        chip.textContent = `${st.icon} ${st.name}`;
        chip.title = st.desc;
        chip.addEventListener('click', () => {
          const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
          applyShashasakStyle(st.id, syncBoth, true);
        });
        shChips.appendChild(chip);
      });
    }

    const grid = document.getElementById('mounts-cards-grid');
    if (!grid) return;
    grid.textContent = '';

    Object.values(MOUNT_CATALOG).forEach(m => {
      const card = document.createElement('button');
      card.type = 'button';
      const isCur = me.mountId === m.id;
      card.className = 'mount-card' + (isCur ? ' active' : '');

      const badge = document.createElement('span');
      badge.className = 'mount-speed-badge';
      badge.textContent = `🚀 ${m.speedMult.toFixed(2)}x`;

      const imgWrap = document.createElement('div');
      imgWrap.className = 'mount-card-img-wrap';
      if (m.img) {
        const im = document.createElement('img');
        im.src = m.img;
        im.alt = m.name;
        imgWrap.appendChild(im);
      } else {
        const hero = document.createElement('span');
        hero.className = 'mount-card-emoji-hero';
        hero.textContent = m.icon;
        imgWrap.appendChild(hero);
      }

      const st = document.createElement('strong');
      st.textContent = `${m.icon} ${m.name}`;

      const desc = document.createElement('span');
      desc.className = 'mount-desc';
      desc.textContent = m.desc;

      card.append(badge, imgWrap, st, desc);
      card.addEventListener('click', () => {
        const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
        applyMountSelection(isCur ? '' : m.id, syncBoth);
      });
      grid.appendChild(card);
    });
  }

  function openMountDialog() {
    hideContextMenus();
    preloadAnimalAndMountAssets();
    renderMountDialogUI();
    document.getElementById('mount-dialog')?.showModal();
  }

  function openFridgeDialog() {
    renderStickyNotes();
    document.getElementById('fridge-dialog').showModal();
  }

  // --------------------------------------------------------------------------
  // 14. Realtime Multiplayer Engine (MQTT over WSS + BroadcastChannel)
  // --------------------------------------------------------------------------
  let mqttClient = null;
  let brokerIdx = 0;
  let bcChannel = null;
  let lastHandledEventId = '';
  let handshakeTimer = null;

  function topicBase(code = state.roomCode) {
    return `coupleroom/v5/${code}`;
  }

  function serializeChar(ch, overrideSessionId = clientSessionId) {
    const isLocalStreaming = Boolean(ch.role === state.myRole && (wasKeyboardMoving || touchJoystick.active));
    return {
      role: ch.role,
      u: Number(ch.u.toFixed(4)),
      v: Number(ch.v.toFixed(4)),
      targetU: Number(ch.targetU.toFixed(4)),
      targetV: Number(ch.targetV.toFixed(4)),
      moving: isLocalStreaming,
      vx: isLocalStreaming ? Number((ch._netVx || 0).toFixed(4)) : 0,
      vy: isLocalStreaming ? Number((ch._netVy || 0).toFixed(4)) : 0,
      facing: ch.facing,
      pose: ch.pose,
      activity: ch.activity || 'none',
      activitySince: ch.activitySince || 0,
      emote: (ch.emote && Date.now() < ch.emoteUntil) ? ch.emote : '',
      emoteUntil: ch.emoteUntil || 0,
      inRoom: ch.inRoom,
      animalForm: Boolean(ch.animalForm),
      mountId: ch.mountId || '',
      shashasakOn: Boolean(ch.shashasakOn),
      shashasakStyle: validShashasakStyle(ch.shashasakStyle),
      heldProp: (ch.heldProp && (!ch.heldPropUntil || Date.now() < ch.heldPropUntil)) ? ch.heldProp : '',
      heldPropUntil: ch.heldPropUntil || 0,
      outfit: state.outfits[ch.role],
      accessory: state.accessories[ch.role],
      bubbleText: ch.bubbleText || '',
      bubblePinned: Boolean(ch.bubblePinned),
      bubbleExpiresAt: ch.bubbleExpiresAt || 0,
      bubbleId: ch.bubbleId || '',
      typingUntil: ch.typingUntil || 0,
      lastActiveAt: Date.now(),
      sessionId: overrideSessionId
    };
  }

  function serializeMeta() {
    return {
      metaUpdatedAt: state.metaUpdatedAt,
      updatedBy: clientSessionId,
      names: state.names,
      annivDate: state.annivDate,
      outfits: state.outfits,
      accessories: state.accessories,
      lighting: state.lighting,
      lampOn: state.lampOn,
      warmMoodOn: state.warmMoodOn,
      warmMoodIntensity: state.warmMoodIntensity,
      roomBrightness: state.roomBrightness,
      tvOn: state.tvOn,
      pcOn: state.pcOn,
      music: window.CoupleMusic?.serialize?.() || null,
      youtube: window.CoupleYouTube?.serializeMeta?.() || null,
      aiHub: window.CoupleAIHub?.serializeMeta?.() || null,
      doodle: window.CoupleDoodle?.serializeMeta?.() || null,
      venues: window.CoupleVenues?.serializeMeta?.() || null,
      loveScore: state.loveScore,
      dateEvents: state.dateEvents,
      stickyNotes: state.stickyNotes,
      timeline: state.timeline.slice(0, 40),
      kakaoMessages: state.kakaoMessages.slice(-50)
    };
  }

  function publishMyCharacter(retain = true) {
    const me = getMe();
    if (me.grabbedBy) return; // Don't fight partner while currently being carried!
    me.lastActiveAt = Date.now();
    me.sessionId = clientSessionId;
    const payload = serializeChar(me);

    if (bcChannel) {
      try { bcChannel.postMessage({ type: 'char', role: state.myRole, payload }); } catch (_) {}
    }
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`${topicBase()}/char/${state.myRole}`, JSON.stringify(payload), {
        qos: 0,
        retain: Boolean(retain)
      });
    }
  }

  function bumpAndPublishMeta() {
    state.metaUpdatedAt = Date.now();
    persistLocalMeta();
    const payload = serializeMeta();

    if (bcChannel) {
      try { bcChannel.postMessage({ type: 'meta', payload }); } catch (_) {}
    }
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`${topicBase()}/meta`, JSON.stringify(payload), {
        qos: 1,
        retain: true
      });
    }
  }

  function publishRealtimeEvent(evPayload, highFreq = false) {
    evPayload.senderSession = clientSessionId;
    if (evPayload.id) lastHandledEventId = evPayload.id;

    if (bcChannel) {
      try { bcChannel.postMessage({ type: 'event', payload: evPayload }); } catch (_) {}
    }
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`${topicBase()}/event`, JSON.stringify(evPayload), {
        qos: highFreq ? 0 : 1,
        retain: false
      });
    }
  }

  function applyRemoteMeta(data) {
    if (!data || typeof data !== 'object') return;
    const incomingTs = Number(data.metaUpdatedAt || 0);
    if (incomingTs < state.metaUpdatedAt && data.updatedBy !== clientSessionId) return;

    state.metaUpdatedAt = Math.max(state.metaUpdatedAt, incomingTs);
    if (data.names) {
      if (data.names.girl) state.names.girl = data.names.girl;
      if (data.names.boy) state.names.boy = data.names.boy;
    }
    if (data.annivDate) state.annivDate = data.annivDate;
    if (data.outfits) {
      if (data.outfits.girl) { state.outfits.girl = validOutfit(data.outfits.girl); preloadOutfitAssets(state.outfits.girl); }
      if (data.outfits.boy) { state.outfits.boy = validOutfit(data.outfits.boy); preloadOutfitAssets(state.outfits.boy); }
    }
    if (data.accessories) {
      if (data.accessories.girl) state.accessories.girl = validAcc(data.accessories.girl);
      if (data.accessories.boy) state.accessories.boy = validAcc(data.accessories.boy);
    }
    if (typeof data.lampOn === 'boolean') state.lampOn = data.lampOn;
    if (typeof data.warmMoodOn === 'boolean') state.warmMoodOn = data.warmMoodOn;
    if (typeof data.warmMoodIntensity === 'number') state.warmMoodIntensity = Math.max(0.2, Math.min(1, data.warmMoodIntensity));
    if (typeof data.roomBrightness === 'number') state.roomBrightness = Math.max(0, Math.min(100, data.roomBrightness));
    if (typeof data.tvOn === 'boolean') state.tvOn = data.tvOn;
    if (typeof data.pcOn === 'boolean') state.pcOn = data.pcOn;
    if (data.music && data.updatedBy !== clientSessionId) {
      window.CoupleMusic?.setRoomMusic?.(data.music, true);
    }
    if (data.youtube && data.updatedBy !== clientSessionId) {
      window.CoupleYouTube?.applyRemoteMeta?.(data.youtube);
    }
    if (data.aiHub) {
      window.CoupleAIHub?.applyRemoteMeta?.(data.aiHub);
    }
    if (data.doodle && data.updatedBy !== clientSessionId) {
      window.CoupleDoodle?.applyRemoteMeta?.(data.doodle);
    }
    if (data.venues && data.updatedBy !== clientSessionId) {
      window.CoupleVenues?.applyRemoteMeta?.(data.venues);
    }
    if (typeof data.loveScore === 'number') {
      state.loveScore = data.loveScore;
      updateLoveMeterUI();
    }
    if (data.lighting && data.lighting !== state.lighting) applyLightingMode(data.lighting, false);
    persistLightingPrefs();
    syncLightingPopoverUI();
    if (Array.isArray(data.dateEvents)) state.dateEvents = data.dateEvents;
    if (Array.isArray(data.stickyNotes)) { state.stickyNotes = data.stickyNotes; renderStickyNotes(); }
    if (Array.isArray(data.timeline) && data.timeline.length) { state.timeline = data.timeline; renderTimelineList(); }
    if (Array.isArray(data.kakaoMessages) && data.kakaoMessages.length > state.kakaoMessages.length) {
      state.kakaoMessages = data.kakaoMessages.slice(-80);
      renderKakaoChatDrawer();
    }

    persistLocalMeta();
    updateTopHudTexts();

    if (document.getElementById('wardrobe-dialog')?.open) syncWardrobeModalUI();
    if (document.getElementById('music-dialog')?.open) renderMusicDialogUI();
    if (document.getElementById('calendar-dialog')?.open) renderCalendarModal();
  }

  function applyRemoteCharacter(role, remote) {
    if (!remote || (role !== 'girl' && role !== 'boy')) return;

    if (!state.initialSyncComplete && !state.roleLockedByUser && role === state.myRole) {
      const isLiveOther = remote.sessionId && remote.sessionId !== clientSessionId && (Date.now() - (remote.lastActiveAt || 0) < 25000);
      if (isLiveOther) {
        const opposite = role === 'girl' ? 'boy' : 'girl';
        state.myRole = opposite;
        state.roleLockedByUser = true;
        sessionStorage.setItem('couple_tab_role_' + state.roomCode, opposite);
        localStorage.setItem(roomKey('my_role'), opposite);
        updateTopHudTexts();
        updateDockActiveStates();
        showToast(`상대방이 접속 중이라 자동으로 [${state.names[opposite]}] 캐릭터로 입장했어요`);
      }
    }

    if (role === state.myRole) {
      if (remote.sessionId === clientSessionId) return;
      if (!state.initialSyncComplete) {
        const me = state.characters[role];
        if (typeof remote.u === 'number') { me.u = remote.u; me.targetU = remote.u; }
        if (typeof remote.v === 'number') { me.v = remote.v; me.targetV = remote.v; }
        if (remote.pose && remote.pose !== 'walk') me.pose = remote.pose;
        if (remote.activity) { me.activity = validStatus(remote.activity); me.activitySince = remote.activitySince || 0; }
        me.inRoom = remote.inRoom !== false;
        if (typeof remote.animalForm === 'boolean') me.animalForm = remote.animalForm;
        if (remote.mountId !== undefined) {
          if (remote.mountId === 'flash_lightning' || remote.mountId === 'flash_aurora') {
            me.mountId = '';
            me.shashasakOn = true;
            me.shashasakStyle = remote.mountId === 'flash_aurora' ? 'aurora' : 'lightning';
          } else {
            me.mountId = MOUNT_CATALOG[remote.mountId] ? remote.mountId : '';
          }
        }
        if (typeof remote.shashasakOn === 'boolean') me.shashasakOn = remote.shashasakOn;
        if (remote.shashasakStyle) me.shashasakStyle = validShashasakStyle(remote.shashasakStyle);
        if (remote.heldProp !== undefined) {
          me.heldProp = remote.heldProp || '';
          me.heldPropUntil = remote.heldPropUntil || 0;
        }
        if (remote.outfit) { state.outfits[role] = validOutfit(remote.outfit); preloadOutfitAssets(state.outfits[role]); }
        if (remote.accessory) state.accessories[role] = validAcc(remote.accessory);
        if (remote.bubblePinned && remote.bubbleText) {
          me.bubbleText = remote.bubbleText;
          me.bubblePinned = true;
          me.bubbleExpiresAt = remote.bubbleExpiresAt || (Date.now() + 86400000);
          me.bubbleId = remote.bubbleId || 'restored';
        }
        updateTopHudTexts();
        updateDockActiveStates();
      }
      return;
    }

    const p = state.characters[role];
    if (p.grabbedBy === state.myRole) return; // Ignore stale remote walk packets while I'm holding them

    const prevBubbleId = p.bubbleId;
    p.inRoom = remote.inRoom !== false;
    if (typeof remote.animalForm === 'boolean') p.animalForm = remote.animalForm;
    if (remote.mountId !== undefined) {
      if (remote.mountId === 'flash_lightning' || remote.mountId === 'flash_aurora') {
        p.mountId = '';
        p.shashasakOn = true;
        p.shashasakStyle = remote.mountId === 'flash_aurora' ? 'aurora' : 'lightning';
      } else {
        p.mountId = MOUNT_CATALOG[remote.mountId] ? remote.mountId : '';
      }
    }
    if (typeof remote.shashasakOn === 'boolean') p.shashasakOn = remote.shashasakOn;
    if (remote.shashasakStyle) p.shashasakStyle = validShashasakStyle(remote.shashasakStyle);
    if (remote.heldProp !== undefined) {
      p.heldProp = remote.heldProp || '';
      p.heldPropUntil = remote.heldPropUntil || 0;
    }
    if (remote.facing) p.facing = remote.facing;
    if (remote.outfit) { state.outfits[role] = validOutfit(remote.outfit); preloadOutfitAssets(state.outfits[role]); }
    if (remote.accessory) state.accessories[role] = validAcc(remote.accessory);
    if (remote.activity !== undefined) {
      p.activity = validStatus(remote.activity);
      p.activitySince = remote.activitySince || 0;
    }
    if (remote.emote && EMOTE_META[remote.emote] && (remote.emoteUntil || 0) > Date.now()) {
      p.emote = remote.emote;
      p.emoteUntil = remote.emoteUntil;
    }

    p.bubbleText = remote.bubbleText || '';
    p.bubblePinned = Boolean(remote.bubblePinned);
    p.bubbleExpiresAt = remote.bubbleExpiresAt || 0;
    p.bubbleId = remote.bubbleId || '';
    p.typingUntil = remote.typingUntil || 0;
    if (remote.sessionId !== 'carried') {
      p.lastActiveAt = remote.lastActiveAt || 0;
      p.sessionId = remote.sessionId || '';
    }

    if (p.bubbleId && p.bubbleId !== prevBubbleId && p.bubbleText && (p.bubblePinned || Date.now() < p.bubbleExpiresAt)) {
      playSfx('bubble');
    }

    const rU = typeof remote.u === 'number' ? remote.u : p.u;
    const rV = typeof remote.v === 'number' ? remote.v : p.v;
    const rTargetU = typeof remote.targetU === 'number' ? remote.targetU : rU;
    const rTargetV = typeof remote.targetV === 'number' ? remote.targetV : rV;
    const rPose = remote.pose === 'sit_gaming' ? 'sit_chair' : (remote.pose || 'idle');

    if (isAnySitPose(rPose) || rPose.startsWith('sleep_') || rPose === 'bath' || rPose === 'out') {
      p.remoteStreamUntil = 0;
      p.u = rU;
      p.v = rV;
      p.targetU = p.u;
      p.targetV = p.v;
      p.pose = rPose;
    } else if (remote.moving) {
      // Dead-reckoning + exponential LERP catch-up for 60fps butter-smooth remote WASD / Joystick movement!
      p.remoteStreamUntil = Date.now() + 260;
      const drift = Math.hypot(rU - p.u, rV - p.v);
      if (!state.initialSyncComplete || drift > 0.36) {
        p.u = rU;
        p.v = rV;
      } else if (drift > 0.055) {
        p.u += (rU - p.u) * 0.38;
        p.v += (rV - p.v) * 0.38;
      }
      const rVx = typeof remote.vx === 'number' ? remote.vx : 0;
      const rVy = typeof remote.vy === 'number' ? remote.vy : 0;
      const leadPt = clampToFloor(rU + rVx * 0.125, rV + rVy * 0.125);
      p.targetU = leadPt.u;
      p.targetV = leadPt.v;
      p.pose = 'walk';
    } else {
      p.remoteStreamUntil = 0;
      if (Math.hypot(rTargetU - p.u, rTargetV - p.v) > 0.006) {
        if (!state.initialSyncComplete || Math.hypot(rU - p.u, rV - p.v) > 0.42) {
          p.u = rU;
          p.v = rV;
        }
        p.targetU = rTargetU;
        p.targetV = rTargetV;
        p.pose = Math.hypot(rTargetU - p.u, rTargetV - p.v) > 0.006 ? 'walk' : 'idle';
      } else {
        p.pose = rPose;
      }
    }

    renderSpeechBubbleDOM(role);
    updateSyncStatusBadge();
  }

  function applyRemoteEvent(ev) {
    if (!ev || ev.senderSession === clientSessionId) return;
    if (ev.id && ev.id === lastHandledEventId) return;
    if (ev.id) lastHandledEventId = ev.id;

    if (ev.kind === 'arcade') {
      state.tvOn = true;
      window.CoupleArcade?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'ai_hub' && ev.pkt) {
      window.CoupleAIHub?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'music' && ev.music) {
      state.pcOn = true;
      window.CoupleMusic?.setRoomMusic?.(ev.music, true);
      return;
    }

    if (ev.kind === 'yt' && ev.pkt) {
      if (ev.pkt?.state?.active) state.tvOn = true;
      window.CoupleYouTube?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'doodle' && ev.pkt) {
      window.CoupleDoodle?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'venue' && ev.pkt) {
      window.CoupleVenues?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'battle' && ev.pkt) {
      window.CoupleBattle?.onPacket?.(ev.pkt);
      return;
    }

    if (ev.kind === 'morph_mount') {
      const targets = ev.both ? ['girl', 'boy'] : [ev.actor];
      targets.forEach(r => {
        const ch = state.characters[r];
        if (!ch) return;
        if (typeof ev.animalForm === 'boolean') {
          ch.animalForm = ev.animalForm;
          if (!ch.pose.startsWith('sleep')) ch.hopVel = 0.0044;
          spawnParticles(ch.u, ch.v, ['💨', '✨', r === 'boy' ? '🦊' : '🐰'], 7, 0.05);
        }
        if (ev.mountId !== undefined) {
          ch.mountId = MOUNT_CATALOG[ev.mountId] ? ev.mountId : '';
          if (ch.mountId && (ch.pose.startsWith('sleep') || isAnySitPose(ch.pose))) ch.pose = 'idle';
          if (ch.mountId) ch.hopVel = 0.004;
          const mDef = ch.mountId ? MOUNT_CATALOG[ch.mountId] : null;
          spawnParticles(ch.u, ch.v, mDef ? [mDef.icon, '✨', '💨'] : ['💨'], 7, 0.05);
        }
        if (typeof ev.shashasakOn === 'boolean') {
          ch.shashasakOn = ev.shashasakOn;
          if (!ch.shashasakOn) mountAfterimages[r].length = 0;
        }
        if (ev.shashasakStyle) {
          ch.shashasakStyle = validShashasakStyle(ev.shashasakStyle);
        }
        if (ev.heldProp !== undefined) {
          ch.heldProp = ev.heldProp || '';
          ch.heldPropUntil = ev.heldPropUntil || 0;
        }
      });
      playSfx('dress');
      updateDockActiveStates();
      if (document.getElementById('mount-dialog')?.open) renderMountDialogUI();
      return;
    }

    if (ev.kind === 'hand_move' && ev.role) {
      const ch = state.characters[ev.role];
      if (ch && ch.inRoom) {
        ch.pose = 'walk';
        ch.pendingSpot = null;
        ch.targetU = ev.targetU;
        ch.targetV = ev.targetV;
        if (ev.facing) ch.facing = ev.facing;
      }
      return;
    }

    if (ev.kind === 'lighting_sync') {
      if (ev.lighting) applyLightingMode(ev.lighting, false);
      if (typeof ev.warmMoodOn === 'boolean') state.warmMoodOn = ev.warmMoodOn;
      if (typeof ev.warmMoodIntensity === 'number') state.warmMoodIntensity = Math.max(0.2, Math.min(1, ev.warmMoodIntensity));
      if (typeof ev.roomBrightness === 'number') state.roomBrightness = Math.max(0, Math.min(100, ev.roomBrightness));
      persistLightingPrefs();
      syncLightingPopoverUI();
      return;
    }

    if (ev.kind === 'home_jump' && ev.role && ev.role !== state.myRole) {
      const jc = state.characters[ev.role];
      if (jc && jc.inRoom) {
        jc.hopVel = ev.vel || 0.0056;
        spawnStepDust(jc.u, jc.v);
        playSfx('bubble');
      }
      return;
    }

    if (ev.kind === 'grab' && ev.target) {
      const ch = state.characters[ev.target];
      if (!ch) return;
      if (ev.phase === 'lift') {
        ch.grabbedBy = ev.by || 'partner';
        ch.pose = 'idle';
        ch.u = ev.u; ch.v = ev.v; ch.targetU = ev.u; ch.targetV = ev.v;
        playSfx('grab');
        if (ev.target === state.myRole) {
          showToast(`✋ ${state.names[ev.by] || '연인'}님이 내 캐릭터를 번쩍 들었어요!`);
        }
      } else if (ev.phase === 'move') {
        ch.grabbedBy = ev.by || 'partner';
        ch.u = ev.u; ch.v = ev.v; ch.targetU = ev.u; ch.targetV = ev.v;
        ch.grabTilt = ev.tilt || 0;
      } else if (ev.phase === 'drop') {
        ch.grabbedBy = '';
        ch.grabTilt = 0;
        ch.u = ev.u; ch.v = ev.v; ch.targetU = ev.u; ch.targetV = ev.v;
        ch.pose = ev.pose || 'idle';
        if (ch.pose === 'idle') ch.hopVel = 0.004;
        playSfx('drop');
        if (ev.target === state.myRole) {
          updateDockActiveStates();
          publishMyCharacter(true);
        }
      }
      return;
    }

    if (ev.kind === 'interaction') {
      if (typeof ev.loveScore === 'number') {
        state.loveScore = ev.loveScore;
        updateLoveMeterUI();
      }
      if (ev.outfit && ev.actor) state.outfits[ev.actor] = validOutfit(ev.outfit);
      executeCoupleInteraction(ev.type, ev.actor, false);
      if (typeof ev.u === 'number' && typeof ev.v === 'number' && state.activeInteraction) {
        state.activeInteraction.u = ev.u;
        state.activeInteraction.v = ev.v;
      }
    } else if (ev.kind === 'wardrobe') {
      const outfit = validOutfit(ev.outfit);
      preloadOutfitAssets(outfit);
      if (ev.scope === 'couple') {
        state.outfits.girl = outfit;
        state.outfits.boy = outfit;
      } else if (ev.actor) {
        state.outfits[ev.actor] = outfit;
      }
      playSfx('dress');
      updateOutfitChipUI();
      const actorCh = state.characters[ev.actor || 'girl'];
      if (actorCh?.inRoom) spawnParticles(actorCh.u, actorCh.v, ['✨', '💗'], 7, 0.06);
      if (document.getElementById('wardrobe-dialog')?.open) syncWardrobeModalUI();
    } else if (ev.kind === 'chat' && ev.role && ev.role !== state.myRole) {
      const p = state.characters[ev.role];
      p.bubbleText = ev.text;
      p.bubblePinned = Boolean(ev.pinned);
      p.bubbleExpiresAt = ev.expiresAt || (Date.now() + 8500);
      p.bubbleId = ev.id;
      p.typingUntil = 0;
      if (!p.pose.startsWith('sleep')) p.hopVel = 0.0028;

      const em = ev.emote || detectEmoteFromText(ev.text);
      if (em) {
        applyCharacterEmote(p, em, !isPureEmoji(ev.text));
        playSfx(EMOTE_META[em]?.sfx || 'bubble');
      } else {
        playSfx('bubble');
      }
      if (isPureEmoji(ev.text)) spawnParticles(p.u, p.v, [ev.text], 7, 0.06);

      appendKakaoChatMessage({
        id: ev.id,
        kind: 'user',
        role: ev.role,
        text: ev.text,
        time: ev.time || getKakaoTimeLabel()
      });
      renderSpeechBubbleDOM(ev.role);
    }
  }

  function connectRealtimeRoom(code) {
    state.initialSyncComplete = false;
    clearTimeout(handshakeTimer);

    document.getElementById('display-room-code').textContent = code.toUpperCase();
    document.getElementById('custom-room-input').value = code;

    if (bcChannel) { try { bcChannel.close(); } catch (_) {} }
    if ('BroadcastChannel' in window) {
      bcChannel = new BroadcastChannel('coupleroom_v5_' + code);
      bcChannel.onmessage = e => {
        const msg = e.data;
        if (!msg) return;
        if (msg.type === 'meta') applyRemoteMeta(msg.payload);
        else if (msg.type === 'char') applyRemoteCharacter(msg.role, msg.payload);
        else if (msg.type === 'event') applyRemoteEvent(msg.payload);
        else if (msg.type === 'who_is_here') {
          publishMyCharacter(false);
          if (state.metaUpdatedAt > 0) bcChannel.postMessage({ type: 'meta', payload: serializeMeta() });
        }
      };
      bcChannel.postMessage({ type: 'who_is_here' });
    }

    if (mqttClient) {
      try { mqttClient.end(true); } catch (_) {}
      mqttClient = null;
    }
    if (typeof window.mqtt === 'undefined') return;

    const brokerUrl = MQTT_BROKERS[brokerIdx % MQTT_BROKERS.length];
    mqttClient = window.mqtt.connect(brokerUrl, {
      clientId: `cr5_${clientSessionId}_${Math.random().toString(36).slice(2, 6)}`,
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 2500,
      keepalive: 30
    });

    mqttClient.on('connect', () => {
      state.netConnected = true;
      updateSyncStatusBadge();
      const base = topicBase(code);
      mqttClient.subscribe([`${base}/meta`, `${base}/char/girl`, `${base}/char/boy`, `${base}/event`], { qos: 1 }, () => {
        clearTimeout(handshakeTimer);
        handshakeTimer = setTimeout(() => {
          state.initialSyncComplete = true;
          publishMyCharacter(true);
          if (state.metaUpdatedAt > 0) {
            mqttClient.publish(`${base}/meta`, JSON.stringify(serializeMeta()), { qos: 1, retain: true });
          }
          updateSyncStatusBadge();
        }, 650);
      });
    });

    mqttClient.on('message', (topic, buf) => {
      let data = null;
      try {
        const str = sharedUtf8Decoder ? sharedUtf8Decoder.decode(buf) : String(buf || '');
        if (!str) return;
        data = JSON.parse(str);
      } catch (_) { return; }

      if (topic.endsWith('/meta')) applyRemoteMeta(data);
      else if (topic.endsWith('/char/girl')) applyRemoteCharacter('girl', data);
      else if (topic.endsWith('/char/boy')) applyRemoteCharacter('boy', data);
      else if (topic.endsWith('/event')) applyRemoteEvent(data);
    });

    mqttClient.on('error', () => { state.netConnected = false; updateSyncStatusBadge(); brokerIdx++; });
    mqttClient.on('offline', () => { state.netConnected = false; updateSyncStatusBadge(); });
  }

  setInterval(() => {
    if (document.visibilityState === 'visible' && state.initialSyncComplete) {
      publishMyCharacter(true);
    }
    updateSyncStatusBadge();
  }, 9000);

  // --------------------------------------------------------------------------
  // 15. UI Event Bindings, Music & Arcade Initialization
  // --------------------------------------------------------------------------
  function persistLightingPrefs() {
    localStorage.setItem('couple_lighting', state.lighting);
    localStorage.setItem('couple_warm_mood', state.warmMoodOn ? '1' : '0');
    localStorage.setItem('couple_warm_int', String(state.warmMoodIntensity));
    localStorage.setItem('couple_room_bright', String(Math.round(state.roomBrightness)));
  }

  function syncLightingPopoverUI() {
    const iconEl = document.getElementById('lighting-icon');
    const lblEl = document.getElementById('lighting-label');
    const dotEl = document.getElementById('warm-mood-dot');
    const cardEl = document.getElementById('warm-mood-toggle-btn');
    const pillEl = document.getElementById('warm-mood-state-pill');
    const bSlider = document.getElementById('room-brightness-slider');
    const bVal = document.getElementById('room-brightness-val');
    const wSlider = document.getElementById('warm-intensity-slider');
    const wVal = document.getElementById('warm-intensity-val');

    const bPct = Math.round(state.roomBrightness);
    const wPct = Math.round((state.warmMoodIntensity || 0.82) * 100);

    if (iconEl) iconEl.textContent = state.warmMoodOn ? '🕯️' : (bPct <= 35 ? '🌙' : (state.lighting === 'sunset' ? '🌅' : '💡'));
    if (lblEl) lblEl.textContent = state.warmMoodOn ? `무드등 · ${bPct}%` : `조명 · ${bPct}%`;
    if (dotEl) dotEl.classList.toggle('hidden', !state.warmMoodOn);

    if (cardEl) {
      cardEl.classList.toggle('is-on', Boolean(state.warmMoodOn));
      cardEl.setAttribute('aria-pressed', state.warmMoodOn ? 'true' : 'false');
    }
    if (pillEl) pillEl.textContent = state.warmMoodOn ? 'ON' : 'OFF';
    if (bSlider) bSlider.value = String(bPct);
    if (bVal) bVal.textContent = `${bPct}%`;
    if (wSlider) wSlider.value = String(wPct);
    if (wVal) wVal.textContent = `${wPct}%`;
  }

  let lightingSyncDebounce = null;
  function broadcastLightingRealtime(commitMeta = false) {
    publishRealtimeEvent({
      kind: 'lighting_sync',
      id: commitMeta ? ('lt_' + Date.now()) : '',
      lighting: state.lighting,
      warmMoodOn: state.warmMoodOn,
      warmMoodIntensity: Number(state.warmMoodIntensity.toFixed(2)),
      roomBrightness: Math.round(state.roomBrightness)
    }, !commitMeta);

    if (commitMeta) {
      bumpAndPublishMeta();
    } else {
      clearTimeout(lightingSyncDebounce);
      lightingSyncDebounce = setTimeout(() => bumpAndPublishMeta(), 350);
    }
  }

  function applyLightingMode(mode, shouldSync = true) {
    state.lighting = mode;
    document.body.dataset.lighting = (mode === 'night' || state.roomBrightness <= 38) ? 'night' : mode;
    persistLightingPrefs();
    syncLightingPopoverUI();
    if (shouldSync) broadcastLightingRealtime(true);
  }

  function buildShareUrl() {
    const partnerSuggested = getPartnerRole();
    const url = new URL(window.location.href);
    url.searchParams.set('room', state.roomCode);
    url.searchParams.set('role', partnerSuggested);
    url.searchParams.set('gn', state.names.girl);
    url.searchParams.set('bn', state.names.boy);
    url.searchParams.set('ad', state.annivDate);
    url.searchParams.set('og', state.outfits.girl);
    url.searchParams.set('ob', state.outfits.boy);
    return url.toString();
  }

  async function copyInviteLink() {
    flushProfileInputsIfOpen();
    const link = buildShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      showToast(`초대 링크 복사 완료 · 연인(${state.names[getPartnerRole()]})에게 바로 보내보세요`);
    } catch (_) {
      prompt('아래 커플 방 초대 링크를 복사해 연인에게 보내주세요:', link);
    }
  }

  function setMyRole(role, explicit = true) {
    state.myRole = role === 'boy' ? 'boy' : 'girl';
    if (explicit) {
      state.roleLockedByUser = true;
      sessionStorage.setItem('couple_tab_role_' + state.roomCode, state.myRole);
      localStorage.setItem(roomKey('my_role'), state.myRole);
      localStorage.setItem('couple_my_role', state.myRole);
    }
    document.getElementById('pick-role-girl').classList.toggle('active', state.myRole === 'girl');
    document.getElementById('pick-role-boy').classList.toggle('active', state.myRole === 'boy');
    updateTopHudTexts();
    updateDockActiveStates();
    if (state.initialSyncComplete) publishMyCharacter(true);
  }

  let profileSaveDebounce = null;
  function flushProfileInputsIfOpen() {
    const dlg = document.getElementById('profile-dialog');
    if (!dlg || !dlg.open) return;
    const gVal = document.getElementById('input-name-girl').value.trim();
    const bVal = document.getElementById('input-name-boy').value.trim();
    const aVal = document.getElementById('input-anniv-date').value;
    let changed = false;

    if (gVal && gVal !== state.names.girl) { state.names.girl = gVal; changed = true; }
    if (bVal && bVal !== state.names.boy) { state.names.boy = bVal; changed = true; }
    if (aVal && aVal !== state.annivDate) { state.annivDate = aVal; changed = true; }

    state.aiCompanion = document.getElementById('ai-companion-toggle').checked;
    localStorage.setItem('couple_ai_companion', state.aiCompanion ? 'on' : 'off');

    if (changed) {
      updateTopHudTexts();
      bumpAndPublishMeta();
    }
  }

  function bindEvents() {
    // Music Studio Controls
    window.CoupleMusic?.onChange?.(() => renderMusicDialogUI());

    document.getElementById('open-music-side-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      openMusicDialog();
    });

    document.getElementById('music-toggle-play-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      const next = window.CoupleMusic.togglePlay();
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
    });

    document.getElementById('music-local-mute-btn')?.addEventListener('click', () => {
      const muted = window.CoupleMusic.toggleLocalMute();
      showToast(muted ? '🔇 내 기기에서 배경음을 껐어요' : '🔊 내 기기에서 배경음을 켰어요');
    });

    document.getElementById('music-vol-slider')?.addEventListener('input', e => {
      window.CoupleMusic.setLocalVolume(Number(e.target.value) / 100);
    });

    document.getElementById('asmr-vol-slider')?.addEventListener('input', e => {
      window.CoupleMusic.setAsmrVolume?.(Number(e.target.value) / 100);
    });

    document.getElementById('pc-power-toggle-btn')?.addEventListener('click', () => {
      state.pcOn = !state.pcOn;
      if (!state.pcOn && window.CoupleMusic?.isPlaying?.()) {
        const snap = window.CoupleMusic.getSnapshot();
        let next = snap;
        if (snap.playing) next = window.CoupleMusic.togglePlay();
        if (snap.asmrId && snap.asmrId !== 'none') next = window.CoupleMusic.selectAsmr('none');
        publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      }
      playSfx('switch');
      bumpAndPublishMeta();
      showToast(state.pcOn ? '트리플 모니터 화면을 켰어요' : '트리플 모니터 화면을 껐어요');
    });

    // YouTube Real-Time Watch Party Controls (2D Diagonal Free Window + 3D In-World Screen Projection!)
    window.CoupleYouTube?.init?.({
      getMyRole: () => state.myRole,
      getMyName: () => state.names[state.myRole],
      getCurrentVenue: () => window.CoupleVenues?.getCurrentVenue?.() || 'home',
      sendPacket: pkt => {
        publishRealtimeEvent({
          kind: 'yt',
          id: 'yt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          pkt
        });
      },
      syncMeta: () => bumpAndPublishMeta(),
      showToast,
      onStateChanged: ytState => {
        if (ytState?.active) state.tvOn = true;
        window.CoupleVenues?.refreshActionBar?.();
      }
    });

    document.getElementById('open-youtube-side-btn')?.addEventListener('click', () => {
      hideContextMenus();
      state.tvOn = true;
      playSfx('switch');
      const curV = window.CoupleVenues?.getCurrentVenue?.();
      const inScreenVenue = (curV === 'cinema' || curV === 'karaoke');
      window.CoupleYouTube?.toggle?.(inScreenVenue ? { autoProjectInCinema: true } : {});
      bumpAndPublishMeta();
    });

    document.getElementById('arcade-open-yt-btn')?.addEventListener('click', () => {
      closeTopLayer(document.getElementById('arcade-dialog'));
      state.tvOn = true;
      playSfx('switch');
      window.CoupleYouTube?.open?.();
      bumpAndPublishMeta();
    });

    // Top-Left Quick Music & ASMR Controller Bar Events
    document.getElementById('tl-music-play-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      const next = window.CoupleMusic.togglePlay();
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
    });
    document.getElementById('tl-music-prev-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      const next = window.CoupleMusic.prevTrack();
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
    });
    document.getElementById('tl-music-next-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      const next = window.CoupleMusic.nextTrack();
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
    });
    document.getElementById('tl-music-select')?.addEventListener('change', e => {
      state.pcOn = true;
      const next = window.CoupleMusic.selectTrack(e.target.value);
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
    });
    document.getElementById('tl-music-vol-slider')?.addEventListener('input', e => {
      window.CoupleMusic.setLocalVolume(Number(e.target.value) / 100);
    });
    document.getElementById('tl-music-mute-btn')?.addEventListener('click', () => {
      window.CoupleMusic.toggleLocalMute();
    });
    document.getElementById('tl-music-open-modal-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      openMusicDialog();
    });
    document.getElementById('tl-asmr-quick-btn')?.addEventListener('click', () => {
      state.pcOn = true;
      const snap = window.CoupleMusic.getSnapshot();
      const order = ['rain', 'stream', 'waves', 'fire', 'forest', 'study', 'none'];
      const curIdx = order.indexOf(snap.asmrId || 'none');
      const nextAsmr = order[(curIdx + 1) % order.length];
      const next = window.CoupleMusic.selectAsmr(nextAsmr);
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
      const nextSnap = window.CoupleMusic.getSnapshot();
      showToast(nextAsmr === 'none'
        ? '🎧 자연 ASMR 환경음을 껐어요'
        : `${nextSnap.asmr.icon} [${nextSnap.asmr.title}] ASMR을 함께 듣습니다`);
    });

    // Left Collapsible & Freely Resizable KakaoTalk Couple Chat Drawer Controls (3 Presets + Free Drag-Resize!)
    const kakaoDrawer = document.getElementById('kakao-chat-drawer');
    const savedKakaoCustomH = Number(localStorage.getItem('couple_kakao_custom_h') || 0);
    const savedKakaoPreset = localStorage.getItem('couple_kakao_preset')
      || (localStorage.getItem('couple_kakao_compact') === '1' ? 'compact' : 'normal');
    if (kakaoDrawer) {
      if (savedKakaoCustomH >= 240) {
        const maxH = Math.max(280, window.innerHeight - 118);
        kakaoDrawer.style.height = `${Math.min(maxH, savedKakaoCustomH)}px`;
      } else if (savedKakaoPreset === 'tall') {
        kakaoDrawer.classList.add('is-tall');
      } else if (savedKakaoPreset === 'compact') {
        kakaoDrawer.classList.add('is-compact');
      }
    }

    document.getElementById('kakao-size-btn')?.addEventListener('click', () => {
      const drawer = document.getElementById('kakao-chat-drawer');
      if (!drawer) return;
      drawer.style.height = '';
      localStorage.removeItem('couple_kakao_custom_h');
      let nextMode = 'tall';
      if (drawer.classList.contains('is-tall')) {
        nextMode = 'compact';
      } else if (drawer.classList.contains('is-compact')) {
        nextMode = 'normal';
      }
      drawer.classList.toggle('is-tall', nextMode === 'tall');
      drawer.classList.toggle('is-compact', nextMode === 'compact');
      localStorage.setItem('couple_kakao_preset', nextMode);
      localStorage.setItem('couple_kakao_compact', nextMode === 'compact' ? '1' : '0');
      const modeLabel = nextMode === 'tall' ? '길게 확장 (전체 높이)' : (nextMode === 'compact' ? '컴팩트 크기' : '기본 적당 크기');
      showToast(`💬 카톡창 크기: ${modeLabel} (하단 바를 드래그해 자유 조절도 가능해요!)`);
      playSfx('switch');
    });

    const kakaoResizeHandle = document.getElementById('kakao-resize-handle');
    if (kakaoResizeHandle && kakaoDrawer) {
      let dragResize = null;
      kakaoResizeHandle.addEventListener('pointerdown', e => {
        e.preventDefault();
        const rect = kakaoDrawer.getBoundingClientRect();
        dragResize = { pointerId: e.pointerId, startY: e.clientY, startH: rect.height };
        kakaoDrawer.classList.remove('is-tall', 'is-compact');
        kakaoDrawer.classList.add('is-dragging-resize');
        try { kakaoResizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
      });
      kakaoResizeHandle.addEventListener('pointermove', e => {
        if (!dragResize || e.pointerId !== dragResize.pointerId) return;
        const maxH = Math.max(280, window.innerHeight - 118);
        const nextH = Math.round(Math.max(245, Math.min(maxH, dragResize.startH + (e.clientY - dragResize.startY))));
        kakaoDrawer.style.height = `${nextH}px`;
      });
      const finishKakaoResize = e => {
        if (!dragResize || (e.pointerId !== undefined && e.pointerId !== dragResize.pointerId)) return;
        kakaoDrawer.classList.remove('is-dragging-resize');
        const finalH = Math.round(kakaoDrawer.getBoundingClientRect().height);
        if (finalH >= 245) {
          localStorage.setItem('couple_kakao_custom_h', String(finalH));
        }
        try { kakaoResizeHandle.releasePointerCapture(dragResize.pointerId); } catch (_) {}
        dragResize = null;
      };
      kakaoResizeHandle.addEventListener('pointerup', finishKakaoResize);
      kakaoResizeHandle.addEventListener('pointercancel', finishKakaoResize);
    }

    document.getElementById('kakao-collapse-btn')?.addEventListener('click', () => {
      playSfx('switch');
      setKakaoCollapsed(true, true);
    });
    document.getElementById('kakao-expand-fab')?.addEventListener('click', () => {
      playSfx('switch');
      setKakaoCollapsed(false, true);
    });
    document.querySelectorAll('[data-kakao-emoji]').forEach(btn => {
      btn.addEventListener('click', () => {
        sendSpeechBubble(btn.dataset.kakaoEmoji, false);
      });
    });
    document.getElementById('kakao-chat-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const kIn = document.getElementById('kakao-chat-input');
      const val = kIn?.value.trim() || '';
      if (!val) return;
      kIn.value = '';
      if (val.startsWith('/ai ') || val.startsWith('@제미나이 ')) {
        const q = val.replace(/^(\/ai\s+|@제미나이\s+)/, '').trim();
        if (q) {
          sendSpeechBubble(`✨ ${q}`, false, false);
          window.CoupleAIHub?.openGeminiChat?.(q);
          return;
        }
      }
      sendSpeechBubble(val, false);
    });

    document.getElementById('music-custom-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('music-custom-url');
      const url = inp.value.trim();
      if (!url) return;
      state.pcOn = true;
      const next = window.CoupleMusic.selectTrack('custom', url);
      publishRealtimeEvent({ kind: 'music', id: 'mu_' + Date.now(), actor: state.myRole, music: next });
      bumpAndPublishMeta();
      showToast('🎵 커스텀 오디오 스트림을 함께 재생합니다');
    });

    // Gemini AI Couple Chat & AI JP/EN Vocabulary Hub
    window.CoupleAIHub?.init?.({
      getMyRole: () => state.myRole,
      getHoveredHotspot: () => state.hoveredHotspot,
      getNames: () => state.names,
      getRoomCode: () => state.roomCode,
      isPartnerOnline: () => isPartnerLiveOnline(),
      getContextSummary: () => {
        const dday = computeDdayCount();
        const wTemp = document.getElementById('hud-weather-temp')?.textContent || '';
        const wDesc = document.getElementById('hud-weather-desc')?.textContent || '';
        const nextEv = document.getElementById('hud-next-date')?.textContent || '';
        return `커플 이름: ${state.names.girl} & ${state.names.boy}, 만난 지 D+${dday}일, 현재 날씨: ${wTemp} ${wDesc}, 예정 일정: ${nextEv}`;
      },
      sendPacket: pkt => {
        publishRealtimeEvent({
          kind: 'ai_hub',
          id: 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          pkt
        });
      },
      syncMeta: () => bumpAndPublishMeta(),
      playSfx,
      showToast,
      onGeminiRoomReply: (replyText) => {
        const preview = replyText.replace(/\s+/g, ' ').slice(0, 38);
        showToast(`✨ Gemini 답변 도착: "${preview}${replyText.length > 38 ? '...' : ''}"`);
      },
      onQuizMilestone: (streak) => {
        state.loveScore = Math.min(100, state.loveScore + 8);
        updateLoveMeterUI();
        addTimelineEntry(state.myRole, `📚 영·일 AI 단어장 퀴즈에서 ${streak}연속 정답을 달성했어요! 🔥`);
      }
    });

    document.getElementById('open-gemini-side-btn')?.addEventListener('click', () => {
      hideContextMenus();
      window.CoupleAIHub?.openGeminiChat?.();
    });
    document.getElementById('open-gemini-composer-btn')?.addEventListener('click', () => {
      hideContextMenus();
      window.CoupleAIHub?.openGeminiChat?.();
    });
    document.getElementById('open-vocab-side-btn')?.addEventListener('click', () => {
      hideContextMenus();
      window.CoupleAIHub?.openVocabBook?.();
    });

    // Live Multiplayer Game Invite Floating Banner
    let pendingInvitedGame = 'gomoku';
    const inviteBanner = document.getElementById('game-invite-banner');
    document.getElementById('game-invite-join-btn')?.addEventListener('click', () => {
      inviteBanner?.classList.add('hidden');
      state.tvOn = true;
      bumpAndPublishMeta();
      window.CoupleArcade?.open?.(pendingInvitedGame);
    });
    document.getElementById('game-invite-close-btn')?.addEventListener('click', () => {
      inviteBanner?.classList.add('hidden');
    });

    // TV Mini-Game Arcade Controls (Pure 2P Live Multiplayer — 7 Studio Games)
    const gameTitleKo = {
      gomoku: '오목',
      volleyball: '피카츄 커플 배구',
      waterballoon: '크레이지 물풍선 배틀',
      quoridor: '쿼리도',
      airhockey: '네온 에어하키',
      alkkagi: '커플 알까기',
      telepathy: '커플 텔레파시'
    };

    window.CoupleArcade?.init?.({
      getMyRole: () => state.myRole,
      getHoveredHotspot: () => state.hoveredHotspot,
      getNames: () => state.names,
      isPartnerOnline: () => isPartnerLiveOnline(),
      sendPacket: (pkt, highFreq = false) => {
        publishRealtimeEvent({
          kind: 'arcade',
          id: highFreq ? '' : ('ar_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5)),
          pkt
        }, highFreq);
      },
      getCharImg: (role, poseKey) => getCharSprite(role, state.outfits[role], poseKey),
      playSfx,
      showToast,
      shareResult: text => {
        if (!text) return;
        sendSpeechBubble(text, false);
        closeTopLayer(document.getElementById('arcade-dialog'));
        showToast('💬 커플톡과 말풍선에 미니게임 결과를 공유했어요 ♥');
      },
      onGameInvite: (gameKey, fromRole) => {
        pendingInvitedGame = gameKey || 'gomoku';
        const txtEl = document.getElementById('game-invite-text');
        if (txtEl) {
          txtEl.textContent = `🎮 ${state.names[fromRole] || '연인'}님이 TV [${gameTitleKo[pendingInvitedGame] || '미니게임'}] 실시간 대전에 초대했어요!`;
        }
        inviteBanner?.classList.remove('hidden');
        playSfx('love');
      },
      onWin: (gameName, winnerRole) => {
        state.loveScore = Math.min(100, state.loveScore + 10);
        updateLoveMeterUI();
        addTimelineEntry(winnerRole, `🎮 TV 실시간 멀티 [${gameName}]에서 ${state.names[winnerRole]}님이 승리했어요! 🏆`);
      }
    });

    document.getElementById('open-arcade-side-btn')?.addEventListener('click', () => {
      if (!state.tvOn) {
        state.tvOn = true;
        bumpAndPublishMeta();
      }
      playSfx('switch');
      window.CoupleArcade?.open?.();
    });

    document.getElementById('arcade-tv-off-btn')?.addEventListener('click', () => {
      state.tvOn = false;
      playSfx('switch');
      bumpAndPublishMeta();
      closeTopLayer(document.getElementById('arcade-dialog'));
      showToast('TV 전원을 껐어요');
    });

    // Live Activity Status Chips ('none' | 'rest' | 'study' | 'workout' | 'eat')
    document.querySelectorAll('[data-my-status]').forEach(btn => {
      btn.addEventListener('click', () => setMyActivityStatus(btn.dataset.myStatus));
    });

    // Partner Grab Menu & Bed Sit/Sleep Context Menu
    document.getElementById('partner-grab-menu-btn')?.addEventListener('click', () => {
      startGrabbingPartner(true);
      showToast('마우스를 움직여 원하는 곳(바닥·침대·의자)을 클릭하면 내려놓습니다!');
    });

    document.getElementById('bed-menu-sit-btn')?.addEventListener('click', toggleSitOnBed);
    document.getElementById('bed-menu-sleep-btn')?.addEventListener('click', toggleLieOnBed);

    // Wardrobe, Animal Transformation (Fox/Bunny) & MapleStory Mount Garage Triggers
    document.getElementById('act-wardrobe-btn')?.addEventListener('click', openWardrobeDialog);
    document.getElementById('open-wardrobe-side-btn')?.addEventListener('click', openWardrobeDialog);

    document.getElementById('act-animal-btn')?.addEventListener('click', () => {
      toggleAnimalTransformation(false);
    });
    document.getElementById('act-mount-btn')?.addEventListener('click', openMountDialog);
    document.getElementById('act-shashasak-btn')?.addEventListener('click', () => {
      toggleShashasakEffect(undefined, false);
    });
    document.getElementById('act-shashasak-btn')?.addEventListener('contextmenu', e => {
      e.preventDefault();
      const me = getMe();
      const curIdx = SHASHASAK_STYLE_ORDER.indexOf(validShashasakStyle(me.shashasakStyle));
      const nextStyle = SHASHASAK_STYLE_ORDER[(curIdx + 1) % SHASHASAK_STYLE_ORDER.length];
      applyShashasakStyle(nextStyle, false, true);
    });
    document.getElementById('modal-shashasak-toggle-btn')?.addEventListener('click', () => {
      const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
      toggleShashasakEffect(undefined, syncBoth);
    });
    document.getElementById('mount-shashasak-off-btn')?.addEventListener('click', () => {
      const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
      toggleShashasakEffect(false, syncBoth);
    });
    document.getElementById('modal-animal-toggle-btn')?.addEventListener('click', () => {
      const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
      toggleAnimalTransformation(syncBoth);
    });
    document.getElementById('mount-unmount-btn')?.addEventListener('click', () => {
      const syncBoth = Boolean(document.getElementById('mount-couple-sync-check')?.checked);
      applyMountSelection('', syncBoth);
    });

    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      const isTypingField = (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl?.isContentEditable);

      // Allow G / Tab to toggle-close the World Map dialog directly like a real game!
      const wmDlg = document.getElementById('worldmap-dialog');
      if (wmDlg?.open && (e.code === 'KeyG' || e.code === 'Tab')) {
        e.preventDefault();
        wmDlg.close();
        return;
      }

      if (isTypingField || document.querySelector('dialog[open]')) return;

      // If Radial Wheel is open, Digit1~Digit8 selects that wedge immediately!
      if (radialState.open && /^Digit[1-8]$/.test(e.code)) {
        e.preventDefault();
        const idx = Number(e.code.slice(5)) - 1;
        updateRadialWheelHighlight(idx);
        closeRadialWheel(true);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        triggerUniversalJump();
      } else if (e.code === 'KeyQ') {
        if (!e.repeat) {
          e.preventDefault();
          if (radialState.open && !radialState.openedByKeyHold) {
            closeRadialWheel(false);
          } else if (!radialState.open) {
            openRadialWheelAtMe(true);
          }
        }
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        triggerNearestInteraction();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        const me = getMe();
        applyMountSelection(me.mountId ? '' : (lastChosenMountId || 'robot'), false);
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleShashasakEffect(undefined, false);
      } else if (e.code === 'KeyV') {
        e.preventDefault();
        toggleAnimalTransformation(false);
      } else if (e.code === 'KeyG' || e.code === 'Tab') {
        e.preventDefault();
        window.CoupleVenues?.openWorldMapDialog?.();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        window.CoupleVenues?.cycleMinimapMode?.();
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        playSfx('switch');
        setKakaoCollapsed(!state.kakaoCollapsed, true);
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        document.getElementById('toggle-immersive-btn')?.click();
      } else if (e.code === 'F1' || (e.code === 'Slash' && e.shiftKey)) {
        e.preventDefault();
        document.getElementById('controls-help-dialog')?.showModal();
      } else if (e.code === 'Slash' && !e.shiftKey) {
        e.preventDefault();
        if (document.body.classList.contains('hud-immersive')) {
          document.getElementById('toggle-immersive-btn')?.click();
        }
        const ci = document.getElementById('chat-input');
        if (ci) {
          ci.value = '/ai ';
          ci.focus();
        }
      } else if (e.code === 'Digit1') {
        e.preventDefault();
        toggleSitChair();
      } else if (e.code === 'Digit2') {
        e.preventDefault();
        toggleSitOnBed();
      } else if (e.code === 'Digit3') {
        e.preventDefault();
        toggleLieOnBed();
      } else if (e.code === 'Digit4') {
        e.preventDefault();
        openWardrobeDialog();
      } else if (e.code === 'Digit5') {
        e.preventDefault();
        requestCoupleInteraction('hug');
      } else if (e.code === 'Digit6') {
        e.preventDefault();
        requestCoupleInteraction('kiss');
      } else if (e.code === 'Digit7') {
        e.preventDefault();
        requestCoupleInteraction('pat');
      } else if (e.code === 'Digit8') {
        e.preventDefault();
        requestCoupleInteraction('shower');
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'KeyQ' && radialState.open && radialState.openedByKeyHold) {
        // Hold-flick-release Q executes if a slice is aimed or held > 240ms; quick tap leaves wheel open for clicking!
        if (radialState.activeIdx >= 0) {
          closeRadialWheel(true);
        } else if (performance.now() - radialState.openedAt > 280) {
          closeRadialWheel(false);
        } else {
          radialState.openedByKeyHold = false;
        }
      }
    });

    document.querySelectorAll('[data-wscope]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.wardrobeScope = btn.dataset.wscope === 'mine' ? 'mine' : 'couple';
        playSfx('switch');
        syncWardrobeModalUI();
      });
    });

    document.querySelectorAll('#outfit-cards-grid .outfit-card').forEach(card => {
      card.addEventListener('click', () => selectOutfitTheme(card.dataset.outfit));
    });

    document.querySelectorAll('#acc-chips-grid .acc-chip').forEach(chip => {
      chip.addEventListener('click', () => selectHeadAccessory(chip.dataset.acc));
    });

    // Profile & Room Sharing
    document.getElementById('open-profile-btn').addEventListener('click', () => {
      document.getElementById('input-name-girl').value = state.names.girl;
      document.getElementById('input-name-boy').value = state.names.boy;
      document.getElementById('input-anniv-date').value = state.annivDate;
      document.getElementById('ai-companion-toggle').checked = state.aiCompanion;
      document.getElementById('pick-role-girl').classList.toggle('active', state.myRole === 'girl');
      document.getElementById('pick-role-boy').classList.toggle('active', state.myRole === 'boy');
      document.getElementById('profile-dialog').showModal();
    });

    ['input-name-girl', 'input-name-boy', 'input-anniv-date', 'ai-companion-toggle'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const handler = () => {
        clearTimeout(profileSaveDebounce);
        profileSaveDebounce = setTimeout(flushProfileInputsIfOpen, 220);
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    document.getElementById('profile-dialog').addEventListener('close', flushProfileInputsIfOpen);
    document.getElementById('quick-share-btn').addEventListener('click', copyInviteLink);
    document.getElementById('copy-invite-link-btn').addEventListener('click', copyInviteLink);

    document.getElementById('open-calendar-btn').addEventListener('click', () => {
      renderCalendarModal();
      document.getElementById('calendar-dialog').showModal();
    });

    document.getElementById('open-weather-btn').addEventListener('click', () => {
      document.getElementById('weather-dialog').showModal();
    });

    document.getElementById('refresh-weather-btn').addEventListener('click', () => {
      showToast('최신 기상청 날씨를 불러오고 있어요...');
      initWeatherWithGeo();
    });

    // Open-World Date Plaza & 6 Date Venues Engine
    window.CoupleVenues?.init?.({
      getMyRole: () => state.myRole,
      getHoveredHotspot: () => state.hoveredHotspot,
      getNames: () => state.names,
      getCharacters: () => state.characters,
      isPartnerOnline: () => isPartnerLiveOnline(),
      getDdayText: () => document.getElementById('hud-dday')?.textContent || '♥ D+100',
      getCharImg: (role, poseKey) => getCharSprite(role, state.outfits[role], poseKey),
      getAnimalImg: (role, frame) => getAnimalSprite(role, frame),
      getMountSpeedMult: mountId => MOUNT_CATALOG[mountId]?.speedMult || 1.0,
      getShashasakSpeedMult: role => {
        const c = state.characters[role];
        if (!c || !c.shashasakOn) return 1.0;
        return c.mountId ? 1.12 : 1.36;
      },
      setHeldProp: (role, propKey, durationMs = 55000, syncBoth = false) => setHeldPropForRole(role, propKey, durationMs, syncBoth),
      getCoupleImg: type => getCoupleSprite(state.outfits[state.myRole], type),
      walkToCustomSeat: spot => startWalkToFurnitureSpot(spot),
      walkToFloorPoint: (u, v) => commandMoveToFloor(u, v),
      teleportToPoint: (u, v) => {
        const me = getMe();
        if (!me.inRoom) enterRoom();
        cancelCombinedInteractionIfMine();
        window.CoupleVenues?.disembarkRide?.(state.myRole);
        const dest = clampToFloor(u, v);
        me.u = dest.u;
        me.v = dest.v;
        me.targetU = dest.u;
        me.targetV = dest.v;
        me.pendingSpot = null;
        me.pendingCoupleAction = null;
        me.pose = 'idle';
        me.hopVel = 0.0042;
        spawnClickRipple(dest.u, dest.v, '#38bdf8');
        spawnParticles(dest.u, dest.v, ['⚡', '✨', '💨'], 7, 0.05);
        playSfx('dress');
        if (window.CoupleVenues?.isHandInHand?.()) {
          const partner = getPartner();
          if (partner.inRoom && !partner.grabbedBy) {
            const pDest = clampToFloor(dest.u + (state.myRole === 'girl' ? 0.048 : -0.048), dest.v + 0.004);
            partner.u = pDest.u;
            partner.v = pDest.v;
            partner.targetU = pDest.u;
            partner.targetV = pDest.v;
            partner.pose = 'idle';
            publishRealtimeEvent({
              kind: 'hand_move',
              id: 'hm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
              role: partner.role,
              targetU: Number(pDest.u.toFixed(4)),
              targetV: Number(pDest.v.toFixed(4)),
              facing: me.facing
            });
          }
        }
        updateDockActiveStates();
        publishMyCharacter(true);
      },
      isKeyboardMoving: () => heldMoveKeys.size > 0 || touchJoystick.active,
      setActivity: act => setMyActivityStatus(act),
      sendSpeechBubble,
      spawnParticles,
      publishMyCharacter,
      bumpMeta: () => bumpAndPublishMeta(),
      boostLove: delta => {
        state.loveScore = Math.min(100, state.loveScore + delta);
        updateLoveMeterUI();
      },
      sendPacket: pkt => {
        publishRealtimeEvent({
          kind: 'venue',
          id: 'vn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          pkt
        });
      },
      syncMeta: () => bumpAndPublishMeta(),
      playSfx,
      showToast,
      onVenueChanged: (venueId) => {
        state.characters.girl.heldProp = '';
        state.characters.boy.heldProp = '';
        window.CoupleBattle?.onVenueChanged?.(venueId);
        resizeCanvas();
        updateDockActiveStates();
        publishMyCharacter(true);
        const def = window.CoupleVenues.getDef(venueId);
        addTimelineEntry(state.myRole, `${def.icon} [${def.name}](으)로 이동했어요`, true);
      }
    });

    // In-World Real-Time Couple Play-Battle Engine (Water-Gun / Snowball / Pillow Fight / Pop-Hammer / Bubble Gun!)
    window.CoupleBattle?.init?.({
      getMyRole: () => state.myRole,
      getNames: () => state.names,
      getCharacters: () => state.characters,
      isPartnerOnline: () => isPartnerLiveOnline(),
      getCurrentVenue: () => window.CoupleVenues?.getCurrentVenue?.() || 'home',
      getVenueDef: vid => window.CoupleVenues?.getDef?.(vid),
      getRideOverride: role => window.CoupleVenues?.getCharacterRideOverrideUV?.(role) || null,
      clampPoint: (u, v) => clampToFloor(u, v),
      wakeCharacterForBattle: role => {
        const c = state.characters[role];
        if (!c) return;
        if (!c.inRoom) c.inRoom = true;
        window.CoupleVenues?.disembarkRide?.(role);
        if (c.pose.startsWith('sleep') || isAnySitPose(c.pose)) {
          c.pose = 'idle';
          c.targetU = c.u;
          c.targetV = c.v;
        }
      },
      sendSpeechBubble,
      spawnParticles,
      boostLove: delta => {
        state.loveScore = Math.min(100, state.loveScore + delta);
        updateLoveMeterUI();
      },
      playSfx,
      showToast,
      hideMenus: hideContextMenus,
      onBattleStateChanged: () => {
        window.CoupleVenues?.refreshActionBar?.();
      },
      sendPacket: (pkt, highFreq = true) => {
        publishRealtimeEvent({
          kind: 'battle',
          id: highFreq ? '' : ('bt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5)),
          pkt
        }, highFreq);
      }
    });

    // Dual Doodle Systems: (1) Ephemeral Screen Pen & (2) Persistent Couple Sketchpad
    window.CoupleDoodle?.init?.({
      getMyRole: () => state.myRole,
      getHoveredHotspot: () => state.hoveredHotspot,
      getNames: () => state.names,
      getRoomCode: () => state.roomCode,
      uvToScreen,
      screenToUv,
      sendPacket: (pkt, highFreq = false) => {
        publishRealtimeEvent({
          kind: 'doodle',
          id: highFreq ? '' : ('dd_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5)),
          pkt
        }, highFreq);
      },
      syncMeta: () => bumpAndPublishMeta(),
      playSfx,
      showToast,
      onDoodleLeft: title => {
        state.loveScore = Math.min(100, state.loveScore + 8);
        updateLoveMeterUI();
        addTimelineEntry(state.myRole, `🎨 커플 도화지에 새 낙서를 남겼어요: "${title}"`);
      }
    });

    // Smart Indoor Yellow Mood Lamp & Room Brightness Popover Controls
    document.getElementById('toggle-lighting-btn').addEventListener('click', () => {
      const pop = document.getElementById('lighting-popover');
      if (!pop) return;
      const willOpen = pop.classList.contains('hidden');
      hideContextMenus();
      if (willOpen) {
        syncLightingPopoverUI();
        pop.classList.remove('hidden');
        playSfx('switch');
      }
    });

    document.getElementById('lighting-popover-close-btn')?.addEventListener('click', () => {
      document.getElementById('lighting-popover')?.classList.add('hidden');
    });

    document.getElementById('warm-mood-toggle-btn')?.addEventListener('click', () => {
      state.warmMoodOn = !state.warmMoodOn;
      state.lampOn = state.warmMoodOn;
      persistLightingPrefs();
      syncLightingPopoverUI();
      playSfx('switch');
      showToast(state.warmMoodOn ? '🕯️ 실내 노란빛 무드등을 켰어요' : '실내 노란빛 무드등을 껐어요');
      broadcastLightingRealtime(true);
    });

    let lastLightStreamAt = 0;
    document.getElementById('room-brightness-slider')?.addEventListener('input', e => {
      state.roomBrightness = Math.max(0, Math.min(100, Number(e.target.value)));
      document.body.dataset.lighting = (state.lighting === 'night' || state.roomBrightness <= 38) ? 'night' : state.lighting;
      persistLightingPrefs();
      syncLightingPopoverUI();
      const now = performance.now();
      if (now - lastLightStreamAt > 75) {
        lastLightStreamAt = now;
        broadcastLightingRealtime(false);
      }
    });
    document.getElementById('room-brightness-slider')?.addEventListener('change', () => {
      broadcastLightingRealtime(true);
    });

    document.getElementById('warm-intensity-slider')?.addEventListener('input', e => {
      state.warmMoodIntensity = Math.max(0.2, Math.min(1, Number(e.target.value) / 100));
      if (!state.warmMoodOn) {
        state.warmMoodOn = true;
        state.lampOn = true;
      }
      persistLightingPrefs();
      syncLightingPopoverUI();
      const now = performance.now();
      if (now - lastLightStreamAt > 75) {
        lastLightStreamAt = now;
        broadcastLightingRealtime(false);
      }
    });
    document.getElementById('warm-intensity-slider')?.addEventListener('change', () => {
      broadcastLightingRealtime(true);
    });

    document.querySelectorAll('[data-light-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = btn.dataset.lightPreset;
        if (pr === 'bright') {
          state.lighting = 'day';
          state.roomBrightness = 100;
          state.warmMoodOn = false;
        } else if (pr === 'cozy_yellow') {
          state.lighting = 'day';
          state.roomBrightness = 42;
          state.warmMoodOn = true;
          state.warmMoodIntensity = 0.88;
        } else if (pr === 'sunset_warm') {
          state.lighting = 'sunset';
          state.roomBrightness = 74;
          state.warmMoodOn = true;
          state.warmMoodIntensity = 0.72;
        } else if (pr === 'cinema_night') {
          state.lighting = 'night';
          state.roomBrightness = 16;
          state.warmMoodOn = true;
          state.warmMoodIntensity = 0.42;
        }
        state.lampOn = state.warmMoodOn;
        document.body.dataset.lighting = (state.lighting === 'night' || state.roomBrightness <= 38) ? 'night' : state.lighting;
        persistLightingPrefs();
        syncLightingPopoverUI();
        playSfx('switch');
        broadcastLightingRealtime(true);
      });
    });

    document.getElementById('open-fridge-btn').addEventListener('click', openFridgeDialog);

    document.getElementById('open-history-btn').addEventListener('click', () => {
      renderTimelineList();
      document.getElementById('history-dialog').showModal();
    });

    document.getElementById('toggle-sound-btn').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      localStorage.setItem('couple_sound', state.soundEnabled ? 'on' : 'off');
      document.getElementById('sound-icon').textContent = state.soundEnabled ? '🔊' : '🔇';
      if (state.soundEnabled) playSfx('switch');
      showToast(state.soundEnabled ? '효과음이 켜졌어요' : '효과음이 꺼졌어요');
    });

    document.getElementById('quick-role-btn').addEventListener('click', () => {
      const next = state.myRole === 'girl' ? 'boy' : 'girl';
      setMyRole(next, true);
      playSfx('switch');
      showToast(`이제 [${state.names[next]}] 캐릭터를 조작합니다`);
    });

    document.querySelectorAll('[data-select-role]').forEach(btn => {
      btn.addEventListener('click', () => setMyRole(btn.dataset.selectRole, true));
    });

    const switchRoom = newCode => {
      const cleaned = newCode.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
      if (!cleaned) return;
      state.roomCode = cleaned;
      localStorage.setItem('couple_room_code', cleaned);
      state.metaUpdatedAt = Number(localStorage.getItem(roomKey('meta_ts')) || 0);
      const url = new URL(window.location.href);
      url.searchParams.set('room', cleaned);
      window.history.replaceState({}, '', url.toString());
      state.kakaoMessages = JSON.parse(localStorage.getItem(roomKey('kakao')) || 'null') || [
        { id: 'kk_init_' + cleaned, kind: 'sys', text: `[${cleaned.toUpperCase()}] 커플톡에 연결되었어요 ♥` }
      ];
      renderKakaoChatDrawer();
      window.CoupleAIHub?.reloadForRoom?.();
      window.CoupleDoodle?.reloadForRoom?.();
      connectRealtimeRoom(cleaned);
      showToast(`[${cleaned.toUpperCase()}] 커플 방으로 연결되었어요`);
    };

    document.getElementById('apply-room-code-btn').addEventListener('click', () => {
      switchRoom(document.getElementById('custom-room-input').value);
    });

    document.getElementById('random-room-code-btn').addEventListener('click', () => {
      const code = 'love-' + Math.random().toString(36).slice(2, 7);
      switchRoom(code);
    });

    document.getElementById('save-profile-btn').addEventListener('click', () => {
      flushProfileInputsIfOpen();
      bumpAndPublishMeta();
      closeTopLayer(document.getElementById('profile-dialog'));
      showToast(`[${state.names.girl} ♥ ${state.names.boy}] 프로필이 실시간 저장되었어요`);
    });

    // Chat Composer
    const chatInput = document.getElementById('chat-input');
    const pinCheck = document.getElementById('pin-bubble-check');
    let lastTypingBroadcast = 0;

    chatInput.addEventListener('input', () => {
      const now = Date.now();
      getMe().typingUntil = chatInput.value.trim() ? now + 2600 : 0;
      if (now - lastTypingBroadcast > 900) {
        lastTypingBroadcast = now;
        publishMyCharacter(false);
      }
    });

    document.getElementById('chat-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) {
        chatInput.blur();
        return;
      }
      chatInput.value = '';
      getMe().typingUntil = 0;
      if (val.startsWith('/ai ') || val.startsWith('@제미나이 ')) {
        const q = val.replace(/^(\/ai\s+|@제미나이\s+)/, '').trim();
        if (q) {
          sendSpeechBubble(`✨ ${q}`, false, true);
          chatInput.blur();
          window.CoupleAIHub?.openGeminiChat?.(q);
          return;
        }
      }
      sendSpeechBubble(val, pinCheck.checked);
      // Authentic PC Game Chat Loop: return focus to the game world immediately so WASD / Space / 1-8 work right away!
      chatInput.blur();
    });

    chatInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        chatInput.blur();
      }
    });

    document.getElementById('kakao-chat-input')?.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.target.blur();
      }
    });

    document.querySelectorAll('.emoji-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.emoji, false));
    });
    document.querySelectorAll('.phrase-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.phrase, false));
    });

    // Dock Furniture, Bed Sit/Sleep, Jump, Middle Door & Couple Action Buttons
    document.getElementById('act-chair-btn').addEventListener('click', toggleSitChair);
    document.getElementById('act-bed-sit-btn')?.addEventListener('click', toggleSitOnBed);
    document.getElementById('act-bed-btn').addEventListener('click', toggleLieOnBed);
    document.getElementById('act-jump-btn')?.addEventListener('click', triggerUniversalJump);
    document.getElementById('act-door-btn').addEventListener('click', toggleDoorEnterExit);

    // v16 Game UX Controls: Compact BGM Pill, Quick Status Tray, Right Tool Bag, Immersive HUD, Radial Wheel, Proximity & Touch Pad
    document.getElementById('tl-music-expand-btn')?.addEventListener('click', e => {
      const bar = document.getElementById('topleft-music-bar');
      if (!bar) return;
      const expanded = bar.classList.toggle('is-expanded');
      bar.classList.toggle('is-compact-pill', !expanded);
      e.currentTarget.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      e.currentTarget.textContent = expanded ? '▴' : '▾';
      playSfx('switch');
    });

    document.getElementById('toggle-quick-tray-btn')?.addEventListener('click', e => {
      const tray = document.getElementById('quick-strip-tray');
      if (!tray) return;
      const willOpen = tray.classList.contains('is-collapsed');
      tray.classList.toggle('is-collapsed', !willOpen);
      e.currentTarget.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      e.currentTarget.classList.toggle('is-open', willOpen);
      playSfx('switch');
    });

    document.getElementById('toggle-rail-more-btn')?.addEventListener('click', e => {
      const drawer = document.getElementById('rail-more-drawer');
      if (!drawer) return;
      const willOpen = drawer.classList.contains('hidden');
      hideContextMenus();
      if (willOpen) {
        drawer.classList.remove('hidden');
        e.currentTarget.setAttribute('aria-expanded', 'true');
        playSfx('switch');
      }
    });
    document.getElementById('rail-drawer-close-btn')?.addEventListener('click', () => {
      document.getElementById('rail-more-drawer')?.classList.add('hidden');
      document.getElementById('toggle-rail-more-btn')?.setAttribute('aria-expanded', 'false');
    });

    const setImmersiveMode = (active) => {
      document.body.classList.toggle('hud-immersive', active);
      document.getElementById('toggle-immersive-btn')?.setAttribute('aria-pressed', active ? 'true' : 'false');
      document.getElementById('immersive-restore-btn')?.classList.toggle('hidden', !active);
      hideContextMenus();
      resizeCanvas();
      playSfx('switch');
      if (active) showToast('👁️ 클린 게임 화면 ON · 단축키 H 또는 우측 상단 버튼으로 복귀합니다');
    };
    document.getElementById('toggle-immersive-btn')?.addEventListener('click', () => {
      setImmersiveMode(!document.body.classList.contains('hud-immersive'));
    });
    document.getElementById('immersive-restore-btn')?.addEventListener('click', () => {
      setImmersiveMode(false);
    });

    document.getElementById('open-controls-help-btn')?.addEventListener('click', () => {
      hideContextMenus();
      document.getElementById('controls-help-dialog')?.showModal();
    });

    // Radial Wheel Pointer Steering & Slice Clicks
    document.getElementById('open-radial-dock-btn')?.addEventListener('click', e => {
      e.stopPropagation();
      if (radialState.open) closeRadialWheel(false);
      else openRadialWheelAtMe(false);
    });
    document.querySelectorAll('#game-radial-wheel .radial-slice').forEach(btn => {
      btn.addEventListener('pointerenter', () => {
        updateRadialWheelHighlight(Number(btn.dataset.radialIdx));
      });
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const act = btn.dataset.radialAct;
        closeRadialWheel(false);
        executeRadialSliceAction(act);
      });
    });
    window.addEventListener('pointermove', e => {
      if (!radialState.open) return;
      const dx = e.clientX - radialState.centerX;
      const dy = e.clientY - radialState.centerY;
      const dist = Math.hypot(dx, dy);
      if (dist < 34) {
        if (radialState.activeIdx !== -1) updateRadialWheelHighlight(-1);
        return;
      }
      // Slice 0 is at -90deg (top), advancing 45deg clockwise
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;
      const idx = Math.floor(((deg + 22.5) % 360) / 45);
      if (idx !== radialState.activeIdx) updateRadialWheelHighlight(idx);
    }, { passive: true });

    window.addEventListener('pointerdown', e => {
      if (radialState.open && !e.target.closest('#game-radial-wheel') && !e.target.closest('#open-radial-dock-btn') && !e.target.closest('#touch-wheel-btn')) {
        closeRadialWheel(false);
      }
      const railDrawer = document.getElementById('rail-more-drawer');
      if (railDrawer && !railDrawer.classList.contains('hidden') && !e.target.closest('#rail-more-drawer') && !e.target.closest('#toggle-rail-more-btn') && !e.target.closest('#lighting-popover')) {
        railDrawer.classList.add('hidden');
        document.getElementById('toggle-rail-more-btn')?.setAttribute('aria-expanded', 'false');
      }
    });

    // Proximity [E] Prompt & Off-Screen Partner Compass Clicks
    document.getElementById('proximity-prompt')?.addEventListener('click', e => {
      e.stopPropagation();
      triggerNearestInteraction();
    });
    document.getElementById('partner-compass-pill')?.addEventListener('click', e => {
      e.stopPropagation();
      window.CoupleVenues?.warpBesidePartner?.(false);
    });
    document.getElementById('partner-compass-pill')?.addEventListener('dblclick', e => {
      e.stopPropagation();
      window.CoupleVenues?.warpBesidePartner?.(true);
    });

    // Virtual Analog Touch Gamepad (Auto-On for Coarse Touch / iPad, Toggleable Anytime!)
    const padLayer = document.getElementById('touch-gamepad-layer');
    const padToggleBtn = document.getElementById('toggle-gamepad-btn');
    const savedPadPref = localStorage.getItem('couple_touch_pad');
    const defaultPadOn = savedPadPref !== null
      ? savedPadPref === '1'
      : Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);

    const setTouchPadEnabled = (enabled, save = false) => {
      padLayer?.classList.toggle('hidden', !enabled);
      padToggleBtn?.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      padToggleBtn?.classList.toggle('is-active', enabled);
      if (!enabled) {
        touchJoystick.active = false;
        touchJoystick.vx = 0;
        touchJoystick.vy = 0;
      }
      if (save) {
        localStorage.setItem('couple_touch_pad', enabled ? '1' : '0');
        showToast(enabled ? '🕹️ 가상 아날로그 조이스틱 & 액션 패드 ON!' : '🕹️ 가상 터치 패드를 숨겼어요');
      }
    };
    setTouchPadEnabled(defaultPadOn, false);
    padToggleBtn?.addEventListener('click', () => {
      playSfx('switch');
      setTouchPadEnabled(padLayer?.classList.contains('hidden'), true);
    });

    const joyZone = document.getElementById('touch-joy-zone');
    const joyKnob = document.getElementById('touch-joy-knob');
    const maxJoyR = 42;
    if (joyZone && joyKnob) {
      const updateJoyVector = (clientX, clientY) => {
        const dx = clientX - touchJoystick.originX;
        const dy = clientY - touchJoystick.originY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(maxJoyR, dist);
        const ang = Math.atan2(dy, dx);
        const kx = Math.cos(ang) * clamped;
        const ky = Math.sin(ang) * clamped;
        joyKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
        touchJoystick.vx = kx / maxJoyR;
        touchJoystick.vy = ky / maxJoyR;
      };
      joyZone.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        const rect = joyZone.getBoundingClientRect();
        touchJoystick.active = true;
        touchJoystick.pointerId = e.pointerId;
        touchJoystick.originX = rect.left + rect.width * 0.5;
        touchJoystick.originY = rect.top + rect.height * 0.5;
        joyZone.classList.add('is-active');
        try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
        updateJoyVector(e.clientX, e.clientY);
      });
      joyZone.addEventListener('pointermove', e => {
        if (!touchJoystick.active || e.pointerId !== touchJoystick.pointerId) return;
        e.preventDefault();
        updateJoyVector(e.clientX, e.clientY);
      });
      const resetJoy = e => {
        if (!touchJoystick.active || (e.pointerId !== undefined && e.pointerId !== touchJoystick.pointerId)) return;
        touchJoystick.active = false;
        touchJoystick.pointerId = null;
        touchJoystick.vx = 0;
        touchJoystick.vy = 0;
        joyZone.classList.remove('is-active');
        joyKnob.style.transform = 'translate3d(0, 0, 0)';
        try { joyZone.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      joyZone.addEventListener('pointerup', resetJoy);
      joyZone.addEventListener('pointercancel', resetJoy);
    }

    document.getElementById('touch-jump-btn')?.addEventListener('click', triggerUniversalJump);
    document.getElementById('touch-interact-btn')?.addEventListener('click', triggerNearestInteraction);
    document.getElementById('touch-dash-btn')?.addEventListener('click', () => toggleShashasakEffect(undefined, false));
    document.getElementById('touch-wheel-btn')?.addEventListener('click', e => {
      e.stopPropagation();
      if (radialState.open) closeRadialWheel(false);
      else openRadialWheelAtMe(false);
    });

    // Modern Web Guidance Roving-Tabindex Toolbar Fallback (when native focusgroup is unsupported)
    if (!('focusGroup' in HTMLElement.prototype)) {
      document.querySelectorAll('[role="toolbar"][focusgroup]').forEach(bar => {
        const items = [...bar.querySelectorAll('button')];
        if (!items.length) return;
        items.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
        bar.addEventListener('focusin', ({ target }) => {
          if (items.includes(target)) items.forEach(b => { b.tabIndex = b === target ? 0 : -1; });
        });
        bar.addEventListener('keydown', e => {
          const curIdx = items.indexOf(document.activeElement);
          if (curIdx < 0) return;
          const vertical = bar.getAttribute('aria-orientation') === 'vertical';
          const steps = vertical ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
          let nextIdx = -1;
          if (steps[e.key] !== undefined) nextIdx = (curIdx + steps[e.key] + items.length) % items.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = items.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            e.stopPropagation();
            items[nextIdx].focus();
          }
        });
      });
    }

    document.getElementById('door-menu-plaza-btn')?.addEventListener('click', () => {
      hideContextMenus();
      window.CoupleVenues?.switchToVenue?.('plaza', false);
    });
    document.getElementById('door-menu-worldmap-btn')?.addEventListener('click', () => {
      hideContextMenus();
      window.CoupleVenues?.openWorldMapDialog?.();
    });
    document.getElementById('door-menu-exit-btn').addEventListener('click', startWalkToExitDoor);
    document.getElementById('door-menu-wash-btn').addEventListener('click', startWalkToWashroom);

    document.querySelectorAll('[data-couple]').forEach(btn => {
      btn.addEventListener('click', () => requestCoupleInteraction(btn.dataset.couple));
    });
    document.querySelectorAll('[data-couple-action]').forEach(btn => {
      btn.addEventListener('click', () => requestCoupleInteraction(btn.dataset.coupleAction));
    });

    // Calendar & Fridge Forms
    document.getElementById('cal-prev-btn').addEventListener('click', () => {
      state.calCursor.setMonth(state.calCursor.getMonth() - 1);
      renderCalendarModal();
    });
    document.getElementById('cal-next-btn').addEventListener('click', () => {
      state.calCursor.setMonth(state.calCursor.getMonth() + 1);
      renderCalendarModal();
    });
    document.getElementById('cal-today-btn').addEventListener('click', () => {
      state.calCursor = new Date();
      state.calSelectedDate = formatDateStr(new Date());
      renderCalendarModal();
    });

    document.querySelectorAll('#date-cat-selector .cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#date-cat-selector .cat-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.selectedDateCat = btn.dataset.cat;
      });
    });

    document.getElementById('add-date-form').addEventListener('submit', e => {
      e.preventDefault();
      const titleIn = document.getElementById('date-title-input');
      const timeIn = document.getElementById('date-time-input');
      const placeIn = document.getElementById('date-place-input');
      const title = titleIn.value.trim();
      if (!title) return;

      state.dateEvents.push({
        id: 'ev_' + Date.now(),
        date: state.calSelectedDate,
        time: timeIn.value,
        title,
        place: placeIn.value.trim(),
        category: state.selectedDateCat
      });
      titleIn.value = '';
      placeIn.value = '';
      renderCalendarModal();
      updateTopHudTexts();
      bumpAndPublishMeta();
      showToast('새 데이트 일정이 함께 등록되었어요');
    });

    document.querySelectorAll('#sticky-color-picks .color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('#sticky-color-picks .color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        state.selectedStickyColor = dot.dataset.color;
      });
    });

    document.getElementById('sticky-add-form').addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('sticky-text-input');
      const txt = inp.value.trim();
      if (!txt) return;
      state.stickyNotes.unshift({
        id: 'sn_' + Date.now(),
        text: txt,
        author: state.myRole,
        color: state.selectedStickyColor,
        createdAt: formatDateStr(new Date())
      });
      inp.value = '';
      renderStickyNotes();
      addTimelineEntry(state.myRole, `냉장고에 메모를 붙였어요: "${txt}"`);
      showToast('냉장고에 새 포스트잇을 붙였어요');
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const active = document.activeElement;
        const tag = active?.tagName;
        const isInteractive = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || active?.isContentEditable);
        const anyDialogOpen = document.querySelector('dialog[open]');
        if (!anyDialogOpen && !isInteractive) {
          e.preventDefault();
          if (document.body.classList.contains('hud-immersive')) {
            document.getElementById('toggle-immersive-btn')?.click();
          }
          chatInput.focus();
        }
      } else if (e.key === 'Escape') {
        if (radialState.open) {
          e.preventDefault();
          closeRadialWheel(false);
          return;
        }
        if (window.CoupleDoodle?.isScreenPenActive?.()) {
          window.CoupleDoodle.setScreenPenMode(false);
        }
        if (state.grabSession.active) {
          const p = getPartner();
          finishDroppingPartner(p.u, p.v);
        }
        const tray = document.getElementById('quick-strip-tray');
        if (tray && !tray.classList.contains('is-collapsed')) {
          tray.classList.add('is-collapsed');
          document.getElementById('toggle-quick-tray-btn')?.setAttribute('aria-expanded', 'false');
          document.getElementById('toggle-quick-tray-btn')?.classList.remove('is-open');
        }
        hideContextMenus();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 16. Bootstrap
  // --------------------------------------------------------------------------
  initModernDialogs();
  bindEvents();
  applyLightingMode(state.lighting, false);
  document.getElementById('sound-icon').textContent = state.soundEnabled ? '🔊' : '🔇';
  setMyRole(state.myRole, hasExplicitRole);
  setKakaoCollapsed(state.kakaoCollapsed, false);
  updateLoveMeterUI();
  renderStickyNotes();
  renderTimelineList();
  renderMusicDialogUI();
  initWeatherWithGeo();
  connectRealtimeRoom(state.roomCode);
  requestAnimationFrame(renderFrame);

  setTimeout(() => {
    document.getElementById('control-guide-toast')?.classList.add('is-auto-faded');
  }, 4800);

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
