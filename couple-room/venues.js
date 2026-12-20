/* ==========================================================================
   Couple Room Open-World Date Plaza & 6 Date Venues Engine (venues.js)
   Venues:
   - home      : 🏠 우리만의 방 (Isometric Home Room)
   - plaza     : ⛲ 중앙 데이트 광장 (Wide Scrollable Open-World Town Hub + Portals)
   - rink      : ⛸️ 아이스 스케이트장 (Ice Glide Trails, Spin Jump, Hot Cocoa)
   - aquarium  : 🐠 심해 아쿠아리움 (Live Jellyfish/Bubbles/Caustics, Fish Heart Show)
   - amusement : 🎡 별빛 놀이동산 (Live Fireworks, Ferris Wheel, Carousel, Balloons)
   - park      : 🌳 벚꽃 호수공원 (Cherry Blossoms, Picnic Mat, Ducks, Long Walk)
   - cafe      : ☕ 루프탑 감성 카페 (Table Dessert/Coffee Service, Couple Q-Cards)
   - boardcafe : 🎲 보드게임 카페 (2P Game Tables, 3D Dice Roll, Truth/Mission Cards)
   + Hand-in-Hand Couple Walk/Skate, Live Mini-Map Radar & 4-Cut Photo Booth!
   ========================================================================== */

(() => {
  'use strict';

  const VENUE_DEFS = {
    home: {
      id: 'home',
      icon: '🏠',
      name: '우리만의 방',
      shortName: '우리 방',
      desc: '포근한 무드등과 침대·컴퓨터·TV가 있는 우리 둘만의 아지트',
      tag: '홈 아지트',
      thumb: 'assets/room_iso.png',
      isWide: false,
      defaultZoom: 1.0
    },
    plaza: {
      id: 'plaza',
      icon: '⛲',
      name: '중앙 데이트 광장',
      shortName: '데이트 광장',
      desc: '넓은 오픈월드 광장을 자유롭게 걸으며 인생네컷·분수대·6개 데이트 포털을 이용해요',
      tag: '오픈월드 광장 허브',
      img: 'assets/venue_plaza.jpg',
      isWide: true,
      defaultZoom: 1.52,
      charScale: 0.195,
      spawnGirl: { u: 0.44, v: 0.70 },
      spawnBoy:  { u: 0.56, v: 0.70 },
      bounds: { minU: 0.05, maxU: 0.95, minV: 0.33, maxV: 0.94 },
      // Central fountain obstacle ellipse
      obstacles: [{ cx: 0.50, cy: 0.445, rx: 0.145, ry: 0.105 }],
      hotspots: [
        { id: 'plaza_photobooth', label: '📸 인생네컷 포토부스 촬영하기', hitU: 0.215, hitV: 0.265, hitR: 0.058, walkU: 0.220, walkV: 0.365, action: 'photobooth' },
        { id: 'plaza_crepe',      label: '🍦 달콤 크레페 & 솜사탕 사먹기', hitU: 0.372, hitV: 0.245, hitR: 0.055, walkU: 0.372, walkV: 0.350, action: 'crepe' },
        { id: 'plaza_fountain',   label: '⛲ 소원의 분수대에 동전 던지기', hitU: 0.500, hitV: 0.425, hitR: 0.085, walkU: 0.500, walkV: 0.565, action: 'wish_coin' },
        { id: 'plaza_bench_l',    label: '🪑 광장 왼쪽 벤치 앉기',         hitU: 0.105, hitV: 0.455, hitR: 0.055, seats: [{ u: 0.090, v: 0.472, pose: 'sit_chair' }, { u: 0.128, v: 0.458, pose: 'sit_chair' }] },
        { id: 'plaza_bench_r',    label: '🪑 광장 오른쪽 벤치 앉기',       hitU: 0.892, hitV: 0.455, hitR: 0.055, seats: [{ u: 0.872, v: 0.458, pose: 'sit_chair' }, { u: 0.910, v: 0.472, pose: 'sit_chair' }] },
        // Interactive Town Portals!
        { id: 'portal_cafe',      label: '☕ [포털] 감성 카페로 들어가기',     hitU: 0.108, hitV: 0.275, hitR: 0.046, portalTo: 'cafe',      badge: '☕ 카페' },
        { id: 'portal_park',      label: '🌳 [포털] 호수공원 산책로로 가기',   hitU: 0.495, hitV: 0.185, hitR: 0.052, portalTo: 'park',      badge: '🌳 호수공원' },
        { id: 'portal_board',     label: '🎲 [포털] 보드게임 카페 들어가기',   hitU: 0.642, hitV: 0.235, hitR: 0.048, portalTo: 'boardcafe', badge: '🎲 보드게임' },
        { id: 'portal_amuse',     label: '🎡 [포털] 별빛 놀이동산으로 가기',   hitU: 0.800, hitV: 0.255, hitR: 0.050, portalTo: 'amusement', badge: '🎡 놀이동산' },
        { id: 'portal_aqua_rink', label: '🐠 [포털] 아쿠아리움 · 스케이트장',  hitU: 0.895, hitV: 0.285, hitR: 0.048, action: 'open_worldmap', badge: '⛸️🐠 이동' },
        { id: 'portal_home',      label: '🏠 우리 방으로 귀가하기',            hitU: 0.500, hitV: 0.930, hitR: 0.055, portalTo: 'home',      badge: '🏠 우리 방 귀가' }
      ],
      quickActions: [
        { id: 'photobooth', label: '📸 인생네컷 촬영' },
        { id: 'wish_coin',  label: '⛲ 분수대 소원동전' },
        { id: 'crepe',      label: '🍦 크레페·솜사탕' },
        { id: 'busking',    label: '🎸 광장 거리음악' }
      ]
    },
    rink: {
      id: 'rink',
      icon: '⛸️',
      name: '겨울 아이스 스케이트장',
      shortName: '스케이트장',
      desc: '반짝이는 빙판 위를 미끄러지듯 스케이팅하고 스핀 점프와 핫초코를 즐겨요',
      tag: '빙판 글라이딩 & 스핀',
      img: 'assets/venue_rink.jpg',
      isWide: true,
      isIce: true,
      defaultZoom: 1.44,
      charScale: 0.195,
      spawnGirl: { u: 0.45, v: 0.62 },
      spawnBoy:  { u: 0.56, v: 0.60 },
      bounds: { minU: 0.09, maxU: 0.92, minV: 0.34, maxV: 0.88 },
      hotspots: [
        { id: 'rink_cocoa', label: '☕ 오두막 따뜻한 핫초코 마시기', hitU: 0.340, hitV: 0.240, hitR: 0.065, walkU: 0.365, walkV: 0.355, action: 'hot_cocoa' },
        { id: 'rink_bench', label: '🪑 링크장 나무 벤치 쉬기',       hitU: 0.162, hitV: 0.355, hitR: 0.058, seats: [{ u: 0.145, v: 0.368, pose: 'sit_chair' }, { u: 0.184, v: 0.355, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'spin_jump',  label: '🌀 피겨 스핀점프' },
        { id: 'hot_cocoa',  label: '☕ 따뜻한 핫초코' },
        { id: 'snow_burst', label: '❄️ 첫눈 내리기' },
        { id: 'photobooth', label: '📸 스케이트 네컷' }
      ]
    },
    aquarium: {
      id: 'aquarium',
      icon: '🐠',
      name: '심해 파노라마 아쿠아리움',
      shortName: '아쿠아리움',
      desc: '거대한 고래상어와 몽환적인 발광 해파리 수조 앞에서 로맨틱한 시간을 보내요',
      tag: '해파리·고래상어 수조',
      img: 'assets/venue_aquarium.jpg',
      isWide: true,
      defaultZoom: 1.38,
      charScale: 0.20,
      spawnGirl: { u: 0.45, v: 0.68 },
      spawnBoy:  { u: 0.55, v: 0.68 },
      bounds: { minU: 0.07, maxU: 0.93, minV: 0.54, maxV: 0.94 },
      hotspots: [
        { id: 'aqua_bench_l', label: '🪑 해파리 수조 앞 소파 앉기',   hitU: 0.315, hitV: 0.535, hitR: 0.068, seats: [{ u: 0.285, v: 0.542, pose: 'sit_chair' }, { u: 0.345, v: 0.542, pose: 'sit_chair' }] },
        { id: 'aqua_bench_r', label: '🪑 고래상어 수조 앞 소파 앉기', hitU: 0.682, hitV: 0.535, hitR: 0.068, seats: [{ u: 0.652, v: 0.542, pose: 'sit_chair' }, { u: 0.712, v: 0.542, pose: 'sit_chair' }] },
        { id: 'aqua_jelly',   label: '🪼 발광 해파리 교감하기',       hitU: 0.255, hitV: 0.340, hitR: 0.075, walkU: 0.255, walkV: 0.565, action: 'jelly_glow' },
        { id: 'aqua_whale',   label: '🐋 메인 수조 하트 피딩쇼',      hitU: 0.595, hitV: 0.280, hitR: 0.085, walkU: 0.520, walkV: 0.560, action: 'fish_heart_show' }
      ],
      quickActions: [
        { id: 'fish_heart_show', label: '🐋 물고기 하트쇼' },
        { id: 'jelly_glow',      label: '🪼 발광 해파리 교감' },
        { id: 'photobooth',      label: '📸 수조 실루엣 네컷' }
      ]
    },
    amusement: {
      id: 'amusement',
      icon: '🎡',
      name: '별빛 테마파크 놀이동산',
      shortName: '놀이동산',
      desc: '대관람차와 회전목마, 밤하늘 커플 불꽃놀이로 동화 같은 데이트를 즐겨요',
      tag: '관람차 & 불꽃놀이',
      img: 'assets/venue_amusement.jpg',
      isWide: true,
      defaultZoom: 1.48,
      charScale: 0.195,
      spawnGirl: { u: 0.45, v: 0.68 },
      spawnBoy:  { u: 0.55, v: 0.68 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.40, maxV: 0.94 },
      hotspots: [
        { id: 'amuse_wheel',    label: '🎡 대관람차 커플 캐빈 타기',   hitU: 0.230, hitV: 0.220, hitR: 0.085, walkU: 0.240, walkV: 0.415, action: 'ferris_ride' },
        { id: 'amuse_carousel', label: '🎠 황금 회전목마 타기',        hitU: 0.500, hitV: 0.265, hitR: 0.075, walkU: 0.500, walkV: 0.415, action: 'carousel_ride' },
        { id: 'amuse_churro',   label: '🎈 풍선 & 츄러스 부스',        hitU: 0.742, hitV: 0.305, hitR: 0.065, walkU: 0.740, walkV: 0.430, action: 'balloon_churro' },
        { id: 'amuse_bench',    label: '🪑 가로등 벤치 앉기',          hitU: 0.900, hitV: 0.615, hitR: 0.055, seats: [{ u: 0.882, v: 0.610, pose: 'sit_chair' }, { u: 0.916, v: 0.628, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'fireworks',      label: '🎆 불꽃놀이 터뜨리기' },
        { id: 'ferris_ride',    label: '🎡 관람차 타기' },
        { id: 'carousel_ride',  label: '🎠 회전목마' },
        { id: 'balloon_churro', label: '🎈 하트풍선·츄러스' }
      ]
    },
    park: {
      id: 'park',
      icon: '🌳',
      name: '벚꽃 호수공원 산책로',
      shortName: '공원 산책',
      desc: '꽃잎 흩날리는 넓은 호숫가 산책로를 손잡고 걷거나 피크닉 돗자리에서 쉬어요',
      tag: '넓은 산책로 & 피크닉',
      img: 'assets/venue_park.jpg',
      isWide: true,
      defaultZoom: 1.54,
      charScale: 0.195,
      spawnGirl: { u: 0.48, v: 0.66 },
      spawnBoy:  { u: 0.58, v: 0.66 },
      bounds: { minU: 0.06, maxU: 0.95, minV: 0.32, maxV: 0.94 },
      hotspots: [
        { id: 'park_picnic', label: '🧺 체크 피크닉 돗자리에 앉기', hitU: 0.168, hitV: 0.388, hitR: 0.072, seats: [{ u: 0.146, v: 0.395, pose: 'sit_bed_1' }, { u: 0.196, v: 0.386, pose: 'sit_bed_2' }] },
        { id: 'park_bench',  label: '🪑 벚꽃 나무 아래 벤치 앉기',  hitU: 0.338, hitV: 0.422, hitR: 0.058, seats: [{ u: 0.320, v: 0.436, pose: 'sit_chair' }, { u: 0.358, v: 0.418, pose: 'sit_chair' }] },
        { id: 'park_ducks',  label: '🦆 호숫가 오리 먹이주기',      hitU: 0.680, hitV: 0.275, hitR: 0.075, walkU: 0.680, walkV: 0.365, action: 'feed_ducks' }
      ],
      quickActions: [
        { id: 'picnic_basket', label: '🧺 도시락 피크닉' },
        { id: 'feed_ducks',    label: '🦆 호수 오리 부르기' },
        { id: 'petal_breeze',  label: '🌸 벚꽃바람 불기' },
        { id: 'photobooth',    label: '📸 호수공원 네컷' }
      ]
    },
    cafe: {
      id: 'cafe',
      icon: '☕',
      name: '햇살 디저트 & 테라스 카페',
      shortName: '감성 카페',
      desc: '향긋한 커피와 딸기 케이크를 테이블에 시켜두고 커플 대화 카드로 이야기해요',
      tag: '디저트 주문 & 토크',
      img: 'assets/venue_cafe.jpg',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.205,
      spawnGirl: { u: 0.44, v: 0.66 },
      spawnBoy:  { u: 0.56, v: 0.66 },
      bounds: { minU: 0.12, maxU: 0.88, minV: 0.42, maxV: 0.93 },
      hotspots: [
        { id: 'cafe_counter', label: '🍰 커피 & 수제 케이크 주문하기', hitU: 0.370, hitV: 0.335, hitR: 0.080, walkU: 0.385, walkV: 0.455, action: 'order_cafe' },
        { id: 'cafe_table_l', label: '🪑 왼쪽 창가 원형 테이블 착석',   hitU: 0.072, hitV: 0.745, hitR: 0.075, seats: [{ u: 0.095, v: 0.685, pose: 'sit_chair' }, { u: 0.048, v: 0.830, pose: 'sit_chair' }] },
        { id: 'cafe_table_r1',label: '🪑 테라스 햇살 테이블 착석',      hitU: 0.825, hitV: 0.435, hitR: 0.068, seats: [{ u: 0.808, v: 0.392, pose: 'sit_chair' }, { u: 0.842, v: 0.492, pose: 'sit_chair' }] },
        { id: 'cafe_table_r2',label: '🪑 오른쪽 창가 테이블 착석',      hitU: 0.920, hitV: 0.750, hitR: 0.075, seats: [{ u: 0.900, v: 0.685, pose: 'sit_chair' }, { u: 0.946, v: 0.835, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'order_cafe',   label: '🍰 커피·케이크 주문' },
        { id: 'couple_qcard', label: '💌 커플 질문카드 뽑기' },
        { id: 'cafe_bgm',     label: '🎵 카페 로파이 틀기' }
      ]
    },
    boardcafe: {
      id: 'boardcafe',
      icon: '🎲',
      name: '커플 보드게임 카페',
      shortName: '보드게임 카페',
      desc: '테이블에 마주 앉아 주사위·진실카드·오목·쿼리도·알까기 실시간 대결을 펼쳐요',
      tag: '주사위·미션·6종 보드게임',
      img: 'assets/venue_boardcafe.jpg',
      isWide: true,
      defaultZoom: 1.30,
      charScale: 0.205,
      spawnGirl: { u: 0.44, v: 0.68 },
      spawnBoy:  { u: 0.56, v: 0.68 },
      bounds: { minU: 0.14, maxU: 0.86, minV: 0.49, maxV: 0.93 },
      hotspots: [
        { id: 'bc_shelf',   label: '📚 보드게임 골라 바로 시작하기', hitU: 0.385, hitV: 0.350, hitR: 0.085, walkU: 0.400, walkV: 0.510, action: 'open_boardgames' },
        { id: 'bc_counter', label: '🥤 에이드 & 나초 스낵 주문',      hitU: 0.645, hitV: 0.415, hitR: 0.070, walkU: 0.635, walkV: 0.515, action: 'order_snack' },
        { id: 'bc_table_l', label: '🪑 왼쪽 보드게임 테이블 마주 앉기', hitU: 0.252, hitV: 0.645, hitR: 0.088, seats: [{ u: 0.155, v: 0.652, pose: 'sit_chair' }, { u: 0.345, v: 0.665, pose: 'sit_chair' }] },
        { id: 'bc_table_r', label: '🪑 오른쪽 보드게임 테이블 마주 앉기', hitU: 0.748, hitV: 0.645, hitR: 0.088, seats: [{ u: 0.652, v: 0.665, pose: 'sit_chair' }, { u: 0.842, v: 0.652, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'open_boardgames', label: '🎮 6종 보드·미니게임' },
        { id: 'roll_dice',       label: '🎲 주사위 굴리기' },
        { id: 'mission_card',    label: '🃏 커플 미션·진실카드' },
        { id: 'order_snack',     label: '🥤 나초 & 에이드' }
      ]
    }
  };

  const COUPLE_QCARDS = [
    '💌 오늘 서로에게 가장 고마웠던 순간 하나씩 말해주기!',
    '💌 우리가 처음 만났을 때 첫인상 솔직하게 말해주기 ♥',
    '💌 올해 안에 꼭 같이 가보고 싶은 여행지 1순위 고르기!',
    '💌 서로가 제일 귀여워 보일 때는 언제인지 알려주기!',
    '💌 밸런스게임: 평생 여름 데이트 vs 평생 겨울 데이트?',
    '💌 밸런스게임: 1시간 일찍 와서 기다리는 연인 vs 5분 늦지만 양손 가득 간식 사 오는 연인?',
    '💌 다음 데이트 때 서로 입어줬으면 하는 코디 골라주기!'
  ];

  const BOARD_MISSIONS = [
    '🃏 [달콤 미션] 상대방 이름 부르면서 애교 섞인 칭찬 3가지 연속 말하기 ♥',
    '🃏 [진실 카드] 최근에 상대방 때문에 심쿵했던 순간 솔직하게 고백하기!',
    '🃏 [스킨십 미션] 지금 바로 캐릭터 다가와서 [안아주기] + [뽀뽀하기] 콤보 하기!',
    '🃏 [소원권 미션] 다음 주사위 굴려서 숫자 높게 나오는 사람이 커피/디저트 소원권 1장 획득!',
    '🃏 [텔레파시 미션] 하나 둘 셋 하면 오늘 저녁 먹고 싶은 메뉴 카톡창에 동시에 치기!',
    '🃏 [네컷 미션] 지금 입고 있는 옷 그대로 [📸 인생네컷] 찍어서 저장하기!'
  ];

  const CAFE_MENUS = [
    { icon: '☕🍰', name: '아이스 아메리카노 & 생딸기 케이크' },
    { icon: '🍓🥐', name: '생딸기 라떼 & 버터 크루아상' },
    { icon: '🍵🍮', name: '제주 말차라떼 & 수제 푸딩' },
    { icon: '🍫☕', name: '따뜻한 바닐라라떼 & 초코 브라우니' }
  ];

  let bridge = null;
  const imgCache = new Map();

  let currentVenue = 'home';
  let travelTogether = true;
  let handInHand = false;

  // Open-World Camera Follow & Zoom State
  let cameraFollow = true;
  let camU = 0.5;
  let camV = 0.65;
  let camZoom = 1.0;
  let targetZoom = 1.0;

  // Venue Ambient & Interactive Visual State
  const iceTrails = [];      // { u1, v1, u2, v2, bornAt }
  const prevCharPos = { girl: null, boy: null };
  const spinJumps = { girl: 0, boy: 0 }; // timestamp when spin started
  const balloons = { girl: '', boy: '' }; // floating amusement balloon color
  const fireworks = [];      // { u, v, sparks: [{du,dv,color}], bornAt }
  const ambientMotifs = [];  // petals / snowflakes / bubbles
  let fountainWish = { text: '', expiresAt: 0 };
  let fishHeartUntil = 0;
  let jellyGlowUntil = 0;
  let ducksUntil = 0;
  let cafeTableOrders = [];  // [{ u, v, icon, label, expiresAt }]
  let activeDiceBanner = { text: '', expiresAt: 0 };

  // 4-Cut Photo Booth State
  let photoFrameColor = '#ffe4ec';
  let photoPoseSeed = 0;

  function getImg(src) {
    if (!src) return null;
    let im = imgCache.get(src);
    if (!im) {
      im = new Image();
      im.src = src;
      imgCache.set(src, im);
    }
    return im;
  }

  function isImgReady(im) {
    return Boolean(im && im.complete && im.naturalWidth > 0);
  }

  function preloadVenueImages() {
    Object.values(VENUE_DEFS).forEach(v => {
      if (v.img) getImg(v.img);
    });
  }

  function getDef(id = currentVenue) {
    return VENUE_DEFS[id] || VENUE_DEFS.home;
  }

  // Clamp floor point for non-home venues (respecting bounds, park lake railing, and plaza fountain!)
  function clampVenuePoint(u, v, venueId = currentVenue) {
    const def = getDef(venueId);
    const b = def.bounds || { minU: 0.06, maxU: 0.94, minV: 0.35, maxV: 0.93 };
    let cu = Math.max(b.minU, Math.min(b.maxU, u));
    let cv = Math.max(b.minV, Math.min(b.maxV, v));

    // Park lake wooden railing diagonal guard (upper-right lake water!)
    if (venueId === 'park') {
      const lakeMinV = cu > 0.38 ? (0.31 + (cu - 0.38) * 0.14) : 0.31;
      if (cv < lakeMinV) cv = lakeMinV;
    }

    // Ice rink smooth rounded corners guard
    if (venueId === 'rink') {
      // Allow top-left wooden chalet deck (u: 0.14..0.44, v: 0.33..0.42)
      const onDeck = (cu >= 0.13 && cu <= 0.45 && cv >= 0.33 && cv <= 0.44);
      if (!onDeck) {
        const dx = (cu - 0.52) / 0.44;
        const dy = (cv - 0.63) / 0.29;
        const d = Math.hypot(dx, dy);
        if (d > 1) {
          cu = 0.52 + (dx / d) * 0.43;
          cv = 0.63 + (dy / d) * 0.28;
        }
      }
    }

    // Push gently outside elliptical obstacles (e.g. Plaza Wishing Fountain)
    if (Array.isArray(def.obstacles)) {
      def.obstacles.forEach(ob => {
        const nx = (cu - ob.cx) / ob.rx;
        const ny = (cv - ob.cy) / ob.ry;
        const d = Math.hypot(nx, ny);
        if (d < 1.0) {
          const safeD = Math.max(0.001, d);
          cu = ob.cx + (nx / safeD) * (ob.rx * 1.03);
          cv = ob.cy + (ny / safeD) * (ob.ry * 1.03);
        }
      });
    }

    return { u: cu, v: cv };
  }

  // Compute camera-following roomRect for wide 16:9 venues!
  function computeVenueRect(vw, vh, leftReserve, rightReserve, topReserve, botReserve, meChar, roomRectOut) {
    const def = getDef();
    const availW = Math.max(300, vw - leftReserve - rightReserve);
    const availH = Math.max(240, vh - topReserve - botReserve);

    // Base 16:9 fit that fills the stage cleanly
    const aspect = 16 / 9;
    let baseW = availW;
    let baseH = baseW / aspect;
    if (baseH < availH * 0.88) {
      baseH = availH * 0.92;
      baseW = baseH * aspect;
    }
    if (baseH > availH * 1.02) {
      baseH = availH * 1.02;
      baseW = baseH * aspect;
    }

    const effectiveZoom = cameraFollow ? camZoom : 1.0;
    const worldW = Math.round(baseW * effectiveZoom);
    const worldH = Math.round(baseH * effectiveZoom);

    const stageCenterX = leftReserve + availW * 0.5;
    const stageCenterY = topReserve + availH * 0.5;

    if (meChar && cameraFollow && effectiveZoom > 1.03) {
      camU += (meChar.u - camU) * 0.09;
      camV += (meChar.v - camV) * 0.09;
    } else {
      camU += (0.5 - camU) * 0.12;
      camV += (0.54 - camV) * 0.12;
    }

    let rx = stageCenterX - camU * worldW;
    let ry = stageCenterY - camV * worldH;

    // Clamp camera so background edges don't reveal empty bars when zoomed in
    if (worldW > availW) {
      const minX = leftReserve + availW - worldW;
      const maxX = leftReserve;
      rx = Math.max(minX, Math.min(maxX, rx));
    } else {
      rx = Math.round(stageCenterX - worldW * 0.5);
    }

    if (worldH > availH) {
      const minY = topReserve + availH - worldH;
      const maxY = topReserve;
      ry = Math.max(minY, Math.min(maxY, ry));
    } else {
      ry = Math.round(stageCenterY - worldH * 0.5);
    }

    roomRectOut.w = worldW;
    roomRectOut.h = worldH;
    roomRectOut.x = Math.round(rx);
    roomRectOut.y = Math.round(ry);
    roomRectOut.scale = worldH / 756;
  }

  // Ambient Motifs Spawner (Petals, Snowflakes, Underwater Bubbles)
  function ensureAmbientMotifs() {
    const needed = (currentVenue === 'park' || currentVenue === 'rink' || currentVenue === 'aquarium') ? 26 : 0;
    while (ambientMotifs.length < needed) {
      ambientMotifs.push({
        u: Math.random(),
        v: Math.random(),
        speedV: (0.025 + Math.random() * 0.035) * (currentVenue === 'aquarium' ? -1 : 1),
        driftU: (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2,
        size: 4 + Math.random() * 5
      });
    }
    if (needed === 0) ambientMotifs.length = 0;
  }

  function spawnFireworkBurst(u, v) {
    const colors = ['#ff4d6d', '#fde047', '#38bdf8', '#c084fc', '#4ade80', '#fb923c'];
    const baseCol = colors[Math.floor(Math.random() * colors.length)];
    const sparks = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const spd = 0.05 + Math.random() * 0.065;
      sparks.push({
        du: Math.cos(ang) * spd,
        dv: Math.sin(ang) * spd * 1.35,
        color: i % 3 === 0 ? '#ffffff' : baseCol
      });
    }
    fireworks.push({ u, v, sparks, bornAt: performance.now(), duration: 1450 });
  }

  function triggerLaunchFireworks(broadcast = true) {
    const spots = [
      { u: 0.24 + Math.random() * 0.14, v: 0.13 + Math.random() * 0.08 },
      { u: 0.46 + Math.random() * 0.12, v: 0.11 + Math.random() * 0.07 },
      { u: 0.68 + Math.random() * 0.16, v: 0.14 + Math.random() * 0.08 }
    ];
    spots.forEach((s, idx) => {
      setTimeout(() => {
        spawnFireworkBurst(s.u, s.v);
        bridge?.playSfx?.(idx === 0 ? 'love' : 'kiss');
      }, idx * 280);
    });
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'fireworks' });
      bridge?.showToast?.('🎆 밤하늘에 커플 불꽃놀이를 쏘아 올렸어요!');
    }
  }

  function updateVenueSimulation(dtSec, nowMs, chars) {
    camZoom += (targetZoom - camZoom) * 0.14;
    if (currentVenue === 'home') return;

    ensureAmbientMotifs();

    // Update ambient motifs
    ambientMotifs.forEach(m => {
      m.v += m.speedV * dtSec;
      m.u += (m.driftU + Math.sin(nowMs * 0.0015 + m.phase) * 0.015) * dtSec;
      if (currentVenue === 'aquarium') {
        if (m.v < 0.06) { m.v = 0.46; m.u = 0.08 + Math.random() * 0.84; }
      } else {
        if (m.v > 0.98) { m.v = 0.02; m.u = Math.random(); }
      }
      if (m.u < 0) m.u += 1;
      if (m.u > 1) m.u -= 1;
    });

    // Ice Rink Skate Blade Trails!
    if (currentVenue === 'rink' && chars) {
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom) return;
        const prev = prevCharPos[role];
        if (prev && Math.hypot(ch.u - prev.u, ch.v - prev.v) > 0.002) {
          iceTrails.push({
            u1: prev.u, v1: prev.v,
            u2: ch.u,   v2: ch.v,
            bornAt: nowMs
          });
          if (iceTrails.length > 160) iceTrails.shift();
        }
        prevCharPos[role] = { u: ch.u, v: ch.v };
      });
    } else {
      iceTrails.length = 0;
    }

    for (let i = iceTrails.length - 1; i >= 0; i--) {
      if (nowMs - iceTrails[i].bornAt > 3600) iceTrails.splice(i, 1);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      if (nowMs - fireworks[i].bornAt > fireworks[i].duration) fireworks.splice(i, 1);
    }
    cafeTableOrders = cafeTableOrders.filter(o => Date.now() < o.expiresAt);
  }

  // Render Venue Background + Pre-Character Floor FX (Ice skate trails, Fountain ripples, Aquarium caustics, Ducks)
  function drawVenueWorldUnderCharacters(ctx, roomRect, nowMs) {
    const def = getDef();
    const bgImg = getImg(def.img);

    if (isImgReady(bgImg)) {
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
      ctx.shadowBlur = 32;
      ctx.drawImage(bgImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();
    }

    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    // 1. Plaza Animated Fountain Water Sparkles & Portal Badges
    if (currentVenue === 'plaza') {
      const fc = uv2s(0.50, 0.422);
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const t = ((nowMs * 0.0014 + i * 0.17) % 1);
        const rx = (roomRect.w * 0.03) + t * (roomRect.w * 0.065);
        const ry = rx * 0.45;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(fc.x, fc.y + roomRect.h * 0.012, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Draw crisp floating portal badges on town storefronts
      def.hotspots.forEach(sp => {
        if (!sp.badge) return;
        const p = uv2s(sp.hitU, sp.hitV);
        const bob = Math.sin(nowMs * 0.004 + sp.hitU * 8) * 3.5;
        ctx.save();
        ctx.font = '800 12px "Pretendard Variable", Pretendard, sans-serif';
        const tw = ctx.measureText(sp.badge).width;
        const bw = tw + 18;
        const bh = 24;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(p.x - bw * 0.5, p.y + bob - bh * 0.5, bw, bh, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sp.badge, p.x, p.y + bob + 0.5);
        ctx.restore();
      });
    }

    // 2. Ice Rink Carved Skate Blade Trails on Ice
    if (currentVenue === 'rink' && iceTrails.length) {
      ctx.save();
      ctx.lineCap = 'round';
      iceTrails.forEach(tr => {
        const age = (nowMs - tr.bornAt) / 3600;
        const a = Math.max(0, (1 - age) * 0.55);
        const p1 = uv2s(tr.u1, tr.v1);
        const p2 = uv2s(tr.u2, tr.v2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p1.x - 4, p1.y);
        ctx.lineTo(p2.x - 4, p2.y);
        ctx.moveTo(p1.x + 4, p1.y + 1.5);
        ctx.lineTo(p2.x + 4, p2.y + 1.5);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Aquarium Animated Jellyfish, Bubbles, Caustic Shimmer & Golden Fish Heart Show!
    if (currentVenue === 'aquarium') {
      // Rising tank bubbles
      ctx.save();
      ambientMotifs.forEach(b => {
        if (b.v > 0.46) return;
        const p = uv2s(b.u, b.v);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, b.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Bioluminescent Jellyfish Glow Mode
      if (Date.now() < jellyGlowUntil) {
        for (let j = 0; j < 5; j++) {
          const ju = 0.18 + j * 0.055 + Math.sin(nowMs * 0.0015 + j) * 0.015;
          const jv = 0.25 + Math.cos(nowMs * 0.002 + j * 1.3) * 0.045;
          const jp = uv2s(ju, jv);
          const rad = roomRect.w * 0.032;
          const g = ctx.createRadialGradient(jp.x, jp.y, 2, jp.x, jp.y, rad);
          g.addColorStop(0, 'rgba(244, 114, 182, 0.65)');
          g.addColorStop(0.5, 'rgba(56, 189, 248, 0.30)');
          g.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(jp.x, jp.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Golden Tropical Fish Heart Formation inside Main Tank!
      if (Date.now() < fishHeartUntil) {
        const hc = uv2s(0.50, 0.25);
        const scale = roomRect.w * 0.0048;
        ctx.fillStyle = '#fde047';
        for (let i = 0; i < 26; i++) {
          const t = (i / 26) * Math.PI * 2 + nowMs * 0.0015;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          ctx.beginPath();
          ctx.ellipse(hc.x + hx * scale, hc.y + hy * scale, 5.5, 3, t, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 4. Park Lake Swimming Ducks when Fed!
    if (currentVenue === 'park' && Date.now() < ducksUntil) {
      ctx.save();
      ctx.font = `${Math.round(roomRect.h * 0.036)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      for (let d = 0; d < 3; d++) {
        const du = 0.62 + d * 0.048 + Math.sin(nowMs * 0.002 + d) * 0.02;
        const dv = 0.19 + d * 0.015 + Math.cos(nowMs * 0.003 + d) * 0.008;
        const dp = uv2s(du, dv);
        ctx.fillText(d === 0 ? '🦆' : '🐤', dp.x, dp.y);
      }
      ctx.restore();
    }

    // 5. Cafe Table Ordered Desserts & Drinks
    if (currentVenue === 'cafe' && cafeTableOrders.length) {
      ctx.save();
      ctx.font = `${Math.round(roomRect.h * 0.034)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      cafeTableOrders.forEach(ord => {
        const op = uv2s(ord.u, ord.v);
        ctx.fillText(ord.icon, op.x, op.y);
      });
      ctx.restore();
    }
  }

  // Render Post-Character Overlays (Cherry Blossom Petals, Snowflakes, Fireworks, Balloons, Hand-in-Hand Heart, Mini-Map!)
  function drawVenueWorldOverCharacters(ctx, roomRect, nowMs, chars, myRole) {
    if (currentVenue === 'home') return;
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    // 1. Hand-in-Hand Couple Link Glow between Girl & Boy!
    if (handInHand && chars?.girl?.inRoom && chars?.boy?.inRoom) {
      const gp = uv2s(chars.girl.u, chars.girl.v);
      const bp = uv2s(chars.boy.u, chars.boy.v);
      if (Math.hypot(gp.x - bp.x, gp.y - bp.y) < roomRect.w * 0.18) {
        const mx = (gp.x + bp.x) * 0.5;
        const my = (gp.y + bp.y) * 0.5 - roomRect.h * 0.085 + Math.sin(nowMs * 0.006) * 3;
        ctx.save();
        ctx.font = '18px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💗', mx, my);
        ctx.restore();
      }
    }

    // 2. Amusement Park Floating Heart Balloons tied to characters!
    ['girl', 'boy'].forEach(role => {
      const bCol = balloons[role];
      const ch = chars?.[role];
      if (!bCol || !ch || !ch.inRoom) return;
      const cp = uv2s(ch.u, ch.v);
      const bx = cp.x + (role === 'girl' ? -24 : 24) + Math.sin(nowMs * 0.003 + (role === 'boy' ? 1 : 0)) * 5;
      const by = cp.y - roomRect.h * 0.22 + Math.cos(nowMs * 0.004) * 4;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cp.x + (role === 'girl' ? -10 : 10), cp.y - roomRect.h * 0.09);
      ctx.quadraticCurveTo(bx, (by + cp.y) * 0.5, bx, by + 10);
      ctx.stroke();

      ctx.fillStyle = bCol;
      ctx.beginPath();
      ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(bx - 3.5, by - 3.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 3. Cherry Blossom Petals (Park) or Snowflakes (Ice Rink)
    if (currentVenue === 'park' || currentVenue === 'rink') {
      ctx.save();
      ambientMotifs.forEach(m => {
        const p = uv2s(m.u, m.v);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(nowMs * 0.002 + m.phase);
        if (currentVenue === 'park') {
          ctx.fillStyle = 'rgba(255, 182, 204, 0.82)';
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size * 0.9, m.size * 0.52, 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(0, 0, m.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      ctx.restore();
    }

    // 4. Amusement Park Fireworks Explosions
    if (fireworks.length) {
      ctx.save();
      fireworks.forEach(fw => {
        const t = Math.min(1, (nowMs - fw.bornAt) / fw.duration);
        const ease = 1 - Math.pow(1 - t, 2.4);
        const alpha = t < 0.7 ? 1 : (1 - (t - 0.7) / 0.3);
        fw.sparks.forEach(sp => {
          const su = fw.u + sp.du * ease;
          const sv = fw.v + sp.dv * ease + (t * t * 0.04);
          const p = uv2s(su, sv);
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.2 * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.restore();
    }

    // 5. Plaza Wishing Fountain Banner or Board-Game Dice Banner
    if (currentVenue === 'plaza' && Date.now() < fountainWish.expiresAt && fountainWish.text) {
      const fp = uv2s(0.50, 0.31);
      drawBannerPill(ctx, fp.x, fp.y, `🪙 분수대 소원: "${fountainWish.text}"`, 'rgba(14, 165, 233, 0.92)');
    }
    if (currentVenue === 'boardcafe' && Date.now() < activeDiceBanner.expiresAt && activeDiceBanner.text) {
      const dp = uv2s(0.50, 0.46);
      drawBannerPill(ctx, dp.x, dp.y, activeDiceBanner.text, 'rgba(99, 102, 241, 0.94)');
    }

    // 6. Sleek Open-World Mini-Map Radar (Top-Left/Right Safe Corner)
    drawMiniMapRadar(ctx, roomRect, chars, myRole);
  }

  function drawBannerPill(ctx, x, y, text, bgCol) {
    ctx.save();
    ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
    const tw = ctx.measureText(text).width;
    const bw = tw + 24;
    const bh = 30;
    ctx.fillStyle = bgCol;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawMiniMapRadar(ctx, roomRect, chars, myRole) {
    const def = getDef();
    if (!def.isWide || window.innerWidth < 720) return;

    const mw = 132;
    const mh = 76;
    const mx = window.innerWidth - 156 - (window.innerWidth > 920 ? 118 : 0);
    const my = 84;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 11);
    ctx.fill();
    ctx.stroke();

    // Camera viewport indicator box inside minimap
    const vLeft = Math.max(0, Math.min(1, -roomRect.x / Math.max(1, roomRect.w)));
    const vTop = Math.max(0, Math.min(1, -roomRect.y / Math.max(1, roomRect.h)));
    const vW = Math.min(1 - vLeft, window.innerWidth / Math.max(1, roomRect.w));
    const vH = Math.min(1 - vTop, window.innerHeight / Math.max(1, roomRect.h));
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + vLeft * mw, my + vTop * mh, vW * mw, vH * mh);

    // Character dots
    ['girl', 'boy'].forEach(role => {
      const ch = chars?.[role];
      if (!ch || !ch.inRoom) return;
      const dx = mx + ch.u * mw;
      const dy = my + ch.v * mh;
      ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(dx, dy, role === myRole ? 4.5 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '700 10px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${def.icon} ${def.shortName}`, mx + 7, my + 13);
    ctx.restore();
  }

  // Check Spin Jump Transform Modifier for Ice Rink!
  function getSpinJumpTransform(role, nowMs) {
    const start = spinJumps[role] || 0;
    if (!start) return null;
    const elapsed = nowMs - start;
    if (elapsed > 760) {
      spinJumps[role] = 0;
      return null;
    }
    const t = elapsed / 760;
    const liftPx = Math.sin(t * Math.PI) * 38;
    const flipCos = Math.cos(t * Math.PI * 4); // Two full 360 twirls!
    return { liftPx, scaleXMult: Math.abs(flipCos) < 0.18 ? 0.18 : flipCos };
  }

  // ==========================================================================
  // VENUE ACTIONS & INTERACTIONS
  // ==========================================================================
  function runVenueAction(actionId) {
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    const names = bridge.getNames();

    if (actionId === 'open_worldmap') {
      openWorldMapDialog();
      return;
    }
    if (actionId === 'photobooth') {
      openPhotoBoothDialog();
      return;
    }
    if (actionId === 'wish_coin') {
      const wishes = [
        '우리 앞으로도 매일매일 행복하게 해주세요 ♥',
        '올해 우리 커플 여행 꼭 떠나게 해주세요 ✨',
        '서로 아프지 말고 오래오래 사랑하자 ♥',
        '오늘 데이트 완벽하게 해주세요!'
      ];
      const w = wishes[Math.floor(Math.random() * wishes.length)];
      fountainWish = { text: w, expiresAt: Date.now() + 9000 };
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.43, ['🪙', '✨', '💧', '💗'], 12, 0.08);
      bridge.sendSpeechBubble(`🪙 (분수대에 동전 퐁당!) ${w}`, false, false);
      bridge.boostLove(8);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'wish_coin', text: w });
      return;
    }
    if (actionId === 'crepe') {
      const items = ['🍓 생딸기 생크림 크레페 냠냠!', '☁️ 폭신폭신 구름 솜사탕 달콤해 ♥', '🧇 따뜻한 버터 와플 같이 먹자!'];
      const msg = items[Math.floor(Math.random() * items.length)];
      bridge.setActivity('eat');
      bridge.sendSpeechBubble(msg, false, false);
      bridge.boostLove(6);
      return;
    }
    if (actionId === 'busking') {
      window.CoupleMusic?.selectTrack?.('spring_date');
      bridge.showToast('🎸 광장 어쿠스틱 거리 버스킹 음악이 흘러나와요!');
      bridge.spawnParticles(me.u, me.v, ['🎵', '🎶', '✨'], 10, 0.08);
      return;
    }
    if (actionId === 'spin_jump') {
      spinJumps[meRole] = performance.now();
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v, ['❄️', '✨', '⛸️'], 10, 0.06);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'spin_jump', role: meRole });
      bridge.showToast('🌀 트리플 악셀 피겨 스핀 점프!!');
      return;
    }
    if (actionId === 'hot_cocoa') {
      bridge.setActivity('rest');
      bridge.sendSpeechBubble('☕ 언 손 녹이는 달콤한 마시멜로 핫초코 최고야 ♥', false, false);
      bridge.boostLove(6);
      return;
    }
    if (actionId === 'snow_burst') {
      bridge.spawnParticles(0.50, 0.35, ['❄️', '☃️', '✨'], 18, 0.35);
      bridge.playSfx('love');
      bridge.sendSpeechBubble('❄️ 우와 첫눈이 내린다! 같이 맞으니까 더 좋아 ♥', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'snow_burst' });
      return;
    }
    if (actionId === 'jelly_glow') {
      jellyGlowUntil = Date.now() + 10000;
      bridge.playSfx('love');
      bridge.spawnParticles(0.26, 0.42, ['🪼', '✨', '🫧'], 12, 0.10);
      bridge.sendSpeechBubble('🪼 발광 해파리들이 우리 쪽으로 모였어! 너무 예쁘다 ✨', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'jelly_glow' });
      return;
    }
    if (actionId === 'fish_heart_show') {
      fishHeartUntil = Date.now() + 11000;
      bridge.playSfx('love');
      bridge.boostLove(12);
      bridge.spawnParticles(0.50, 0.34, ['🐠', '💛', '🫧', '✨'], 15, 0.14);
      bridge.sendSpeechBubble('🐋 우와!! 수조 속 물고기들이 큰 하트 모양을 만들었어 ♥', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'fish_heart_show' });
      return;
    }
    if (actionId === 'fireworks') {
      triggerLaunchFireworks(true);
      bridge.boostLove(10);
      return;
    }
    if (actionId === 'ferris_ride') {
      triggerLaunchFireworks(true);
      bridge.boostLove(15);
      bridge.sendSpeechBubble('🎡 관람차 꼭대기에서 보는 야경이랑 불꽃놀이 진짜 최고야 ♥', false, false);
      return;
    }
    if (actionId === 'carousel_ride') {
      window.CoupleMusic?.selectTrack?.('ghibli_waltz');
      me.hopVel = 0.005;
      bridge.spawnParticles(0.50, 0.35, ['🎠', '✨', '💗'], 12, 0.10);
      bridge.sendSpeechBubble('🎠 동화 속 회전목마 왈츠! 같이 사진 찍자 ♥', false, false);
      return;
    }
    if (actionId === 'balloon_churro') {
      const cols = ['#ff4d6d', '#38bdf8', '#facc15', '#c084fc'];
      balloons[meRole] = balloons[meRole] ? '' : cols[Math.floor(Math.random() * cols.length)];
      bridge.playSfx('switch');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'balloon', role: meRole, color: balloons[meRole] });
      if (balloons[meRole]) {
        bridge.spawnParticles(me.u, me.v, ['🎈', '🥨', '✨'], 8, 0.05);
        bridge.showToast('🎈 귀여운 놀이동산 풍선을 손목에 달았어요!');
      } else {
        bridge.showToast('🎈 풍선을 내려놓았어요');
      }
      return;
    }
    if (actionId === 'picnic_basket') {
      bridge.setActivity('eat');
      bridge.spawnParticles(0.17, 0.38, ['🥪', '🍓', '🧃', '💗'], 10, 0.06);
      bridge.sendSpeechBubble('🧺 벚꽃 나무 아래서 먹는 도시락이랑 딸기 진짜 꿀맛이다 ♥', false, false);
      bridge.boostLove(8);
      return;
    }
    if (actionId === 'feed_ducks') {
      ducksUntil = Date.now() + 12000;
      bridge.playSfx('bubble');
      bridge.spawnParticles(0.66, 0.25, ['🦆', '🐤', '💗'], 9, 0.08);
      bridge.sendSpeechBubble('🦆 오리 가족들이 호숫가로 헤엄쳐 왔어! 너무 귀엽다 ㅎㅎ', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'feed_ducks' });
      return;
    }
    if (actionId === 'petal_breeze') {
      bridge.spawnParticles(0.50, 0.35, ['🌸', '🌸', '✨', '💗'], 20, 0.38);
      bridge.playSfx('love');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'petal_breeze' });
      return;
    }
    if (actionId === 'order_cafe') {
      const pick = CAFE_MENUS[Math.floor(Math.random() * CAFE_MENUS.length)];
      const tableSpots = [
        { u: 0.068, v: 0.728 },
        { u: 0.825, v: 0.415 },
        { u: 0.922, v: 0.730 }
      ];
      // Place on nearest cafe table!
      let nearest = tableSpots[0];
      let bestD = Infinity;
      tableSpots.forEach(ts => {
        const d = Math.hypot(ts.u - me.u, ts.v - me.v);
        if (d < bestD) { bestD = d; nearest = ts; }
      });
      const ord = { u: nearest.u, v: nearest.v, icon: pick.icon, expiresAt: Date.now() + 180000 };
      cafeTableOrders.push(ord);
      bridge.playSfx('love');
      bridge.sendSpeechBubble(`${pick.icon} [${pick.name}] 나왔습니다! 맛있게 먹자 ♥`, false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cafe_order', ord });
      return;
    }
    if (actionId === 'couple_qcard') {
      const q = COUPLE_QCARDS[Math.floor(Math.random() * COUPLE_QCARDS.length)];
      bridge.playSfx('love');
      bridge.sendSpeechBubble(q, false, false);
      return;
    }
    if (actionId === 'cafe_bgm') {
      window.CoupleMusic?.selectTrack?.('lofi_cafe');
      bridge.showToast('☕ 포근한 카페 로파이 BGM을 켰어요');
      return;
    }
    if (actionId === 'open_boardgames') {
      window.CoupleArcade?.open?.('gomoku');
      return;
    }
    if (actionId === 'roll_dice') {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      const txt = `🎲 ${names[meRole]} 주사위: ${faces[d1 - 1]}(${d1}) + ${faces[d2 - 1]}(${d2}) = 합계 ${d1 + d2}!`;
      activeDiceBanner = { text: txt, expiresAt: Date.now() + 7500 };
      bridge.playSfx('dress');
      bridge.sendSpeechBubble(txt, false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'dice', text: txt });
      return;
    }
    if (actionId === 'mission_card') {
      const m = BOARD_MISSIONS[Math.floor(Math.random() * BOARD_MISSIONS.length)];
      bridge.playSfx('love');
      bridge.sendSpeechBubble(m, false, false);
      return;
    }
    if (actionId === 'order_snack') {
      bridge.setActivity('eat');
      bridge.sendSpeechBubble('🥤 시원한 자몽에이드랑 치즈 나초 시켰어! 보드게임 하면서 먹자 ♥', false, false);
      return;
    }
  }

  // ==========================================================================
  // TRAVEL & CONTEXTUAL VENUE BAR UI
  // ==========================================================================
  function switchToVenue(venueId, fromRemote = false, moveBoth = travelTogether) {
    if (!VENUE_DEFS[venueId]) return;
    const prevVenue = currentVenue;
    currentVenue = venueId;
    const def = getDef(venueId);

    targetZoom = def.isWide ? def.defaultZoom : 1.0;
    camZoom = targetZoom;

    const chars = bridge.getCharacters();
    const myRole = bridge.getMyRole();
    const partnerRole = myRole === 'girl' ? 'boy' : 'girl';

    const resetCharForVenue = (ch, role) => {
      if (!ch) return;
      ch.inRoom = true;
      ch.pose = 'idle';
      ch.pendingSpot = null;
      ch.pendingCoupleAction = null;
      if (venueId === 'home') {
        ch.u = role === 'girl' ? 0.475 : 0.575;
        ch.v = role === 'girl' ? 0.608 : 0.585;
      } else {
        const sp = role === 'girl' ? def.spawnGirl : def.spawnBoy;
        ch.u = sp.u;
        ch.v = sp.v;
      }
      ch.targetU = ch.u;
      ch.targetV = ch.v;
      camU = chars[myRole].u;
      camV = chars[myRole].v;
    };

    resetCharForVenue(chars[myRole], myRole);
    if (moveBoth || fromRemote || !bridge.isPartnerOnline()) {
      resetCharForVenue(chars[partnerRole], partnerRole);
    }

    iceTrails.length = 0;
    ambientMotifs.length = 0;

    renderVenueActionBarUI();
    renderWorldMapCards();
    bridge.onVenueChanged(venueId, prevVenue);

    if (!fromRemote) {
      bridge.playSfx('door');
      const dlg = document.getElementById('worldmap-dialog');
      if (dlg?.open) dlg.close();

      const names = bridge.getNames();
      const toastMsg = moveBoth
        ? `${def.icon} 연인과 함께 [${def.name}](으)로 이동했어요 ♥`
        : `${def.icon} [${def.name}](으)로 이동했어요`;
      bridge.showToast(toastMsg);

      bridge.sendPacket({
        kind: 'venue_travel',
        venueId,
        moveBoth,
        actorName: names[myRole]
      });
      bridge.syncMeta();
    }
  }

  function renderVenueActionBarUI() {
    const def = getDef();
    const hudLabel = document.getElementById('hud-venue-label');
    if (hudLabel) hudLabel.textContent = `${def.icon} ${def.shortName}`;

    const bar = document.getElementById('venue-action-bar');
    if (!bar) return;

    if (currentVenue === 'home') {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    bar.textContent = '';

    // 1. Current Venue Pill -> Opens World Map
    const mapBtn = document.createElement('button');
    mapBtn.type = 'button';
    mapBtn.className = 'venue-bar-chip is-venue-title';
    mapBtn.textContent = `${def.icon} ${def.shortName} ▾`;
    mapBtn.title = '클릭하여 다른 데이트 장소나 광장으로 이동';
    mapBtn.addEventListener('click', openWorldMapDialog);
    bar.appendChild(mapBtn);

    // 2. Hand-in-Hand Couple Walk / Pair Skate Toggle!
    const handBtn = document.createElement('button');
    handBtn.type = 'button';
    handBtn.className = 'venue-bar-chip' + (handInHand ? ' active-rose' : '');
    handBtn.textContent = currentVenue === 'rink'
      ? (handInHand ? '🤝 페어 스케이팅 중 ♥' : '🤝 손잡고 스케이팅')
      : (handInHand ? '🤝 손잡고 걷는 중 ♥' : '🤝 손잡고 같이 걷기');
    handBtn.addEventListener('click', () => {
      handInHand = !handInHand;
      bridge.playSfx('love');
      renderVenueActionBarUI();
      bridge.sendPacket({ kind: 'venue_hand', active: handInHand });
      bridge.showToast(handInHand ? '🤝 연인과 두 손을 꼭 잡았어요! 클릭하면 나란히 함께 이동합니다 ♥' : '손잡기 모드를 해제했어요');
    });
    bar.appendChild(handBtn);

    // 3. Venue-Specific Interactive Actions
    (def.quickActions || []).forEach(qa => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'venue-bar-chip';
      btn.textContent = qa.label;
      btn.addEventListener('click', () => runVenueAction(qa.id));
      bar.appendChild(btn);
    });

    // 4. Camera Overview vs Follow Toggle
    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'venue-bar-chip';
    camBtn.textContent = cameraFollow ? '🔭 맵 한눈에' : '🎥 캐릭터 추적';
    camBtn.addEventListener('click', () => {
      cameraFollow = !cameraFollow;
      targetZoom = cameraFollow ? def.defaultZoom : 1.0;
      bridge.playSfx('switch');
      renderVenueActionBarUI();
    });
    bar.appendChild(camBtn);

    // 5. Quick Return to Plaza or Home!
    const retBtn = document.createElement('button');
    retBtn.type = 'button';
    retBtn.className = 'venue-bar-chip is-return';
    if (currentVenue === 'plaza') {
      retBtn.textContent = '🏠 우리 방 귀가';
      retBtn.addEventListener('click', () => switchToVenue('home', false, travelTogether));
    } else {
      retBtn.textContent = '⛲ 광장으로';
      retBtn.addEventListener('click', () => switchToVenue('plaza', false, travelTogether));
    }
    bar.appendChild(retBtn);
  }

  function renderWorldMapCards() {
    const grid = document.getElementById('worldmap-cards-grid');
    if (!grid) return;
    grid.textContent = '';

    Object.values(VENUE_DEFS).forEach(v => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'worldmap-card' + (currentVenue === v.id ? ' active' : '');

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'worldmap-thumb-wrap';
      const img = document.createElement('img');
      img.src = v.img || v.thumb;
      img.alt = v.name;
      img.loading = 'lazy';
      const tag = document.createElement('span');
      tag.className = 'worldmap-tag-pill';
      tag.textContent = v.tag;
      thumbWrap.append(img, tag);

      const meta = document.createElement('div');
      meta.className = 'worldmap-card-meta';
      const st = document.createElement('strong');
      st.textContent = `${v.icon} ${v.name}`;
      const sp = document.createElement('span');
      sp.textContent = v.desc;
      meta.append(st, sp);

      if (currentVenue === v.id) {
        const curBadge = document.createElement('span');
        curBadge.className = 'worldmap-current-badge';
        curBadge.textContent = '현재 위치';
        card.append(curBadge);
      }

      card.append(thumbWrap, meta);
      card.addEventListener('click', () => switchToVenue(v.id, false, travelTogether));
      grid.appendChild(card);
    });
  }

  function openWorldMapDialog() {
    preloadVenueImages();
    renderWorldMapCards();
    const tog = document.getElementById('worldmap-together-check');
    if (tog) tog.checked = travelTogether;
    const dlg = document.getElementById('worldmap-dialog');
    if (dlg && !dlg.open) dlg.showModal();
  }

  // ==========================================================================
  // 4-CUT COUPLE PHOTO BOOTH (인생네컷 포토부스!)
  // ==========================================================================
  function renderFourCutPhotoStrip() {
    const cvs = document.getElementById('photobooth-canvas');
    if (!cvs || !bridge) return;
    const pCtx = cvs.getContext('2d');
    const W = cvs.width;  // 420
    const H = cvs.height; // 620

    const def = getDef();
    const bgImg = getImg(def.img || def.thumb);
    const names = bridge.getNames();
    const dday = bridge.getDdayText();

    // Outer Korean 4-Cut Frame
    pCtx.fillStyle = photoFrameColor;
    pCtx.fillRect(0, 0, W, H);

    const isDarkFrame = photoFrameColor === '#1e293b' || photoFrameColor === '#111827';
    const textCol = isDarkFrame ? '#f8fafc' : '#191f28';
    const subCol = isDarkFrame ? '#94a3b8' : '#64748b';

    const poseSets = [
      [
        { g: 'emote_love',  b: 'emote_love',  caption: 'Cut 1 · 설렘 가득' },
        { g: 'emote_kiss',  b: 'emote_love',  caption: 'Cut 2 · 달콤 뽀뽀' },
        { g: 'emote_laugh', b: 'emote_laugh', caption: 'Cut 3 · 빵터진 우리' },
        { couple: 'hug',                      caption: 'Cut 4 · 꼬옥 안아주기' }
      ],
      [
        { g: 'emote_kiss',  b: 'emote_kiss',  caption: 'Cut 1 · 더블 윙크' },
        { g: 'emote_pout',  b: 'emote_cry',   caption: 'Cut 2 · 장난꾸러기' },
        { couple: 'pat',                      caption: 'Cut 3 · 다정 쓰담' },
        { couple: 'shower',                   caption: 'Cut 4 · 커플 큰하트' }
      ]
    ];
    const activeSet = poseSets[photoPoseSeed % poseSets.length];

    // 2x2 Grid of 4 Crisp Photo Frames
    const padX = 22, topY = 26, gap = 14;
    const cellW = (W - padX * 2 - gap) / 2;
    const cellH = 232;

    activeSet.forEach((cut, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = padX + col * (cellW + gap);
      const cy = topY + row * (cellH + gap);

      pCtx.save();
      pCtx.beginPath();
      pCtx.roundRect(cx, cy, cellW, cellH, 10);
      pCtx.clip();

      // Backdrop from current Date Venue!
      pCtx.fillStyle = '#fff1f5';
      pCtx.fillRect(cx, cy, cellW, cellH);
      if (isImgReady(bgImg)) {
        pCtx.globalAlpha = 0.82;
        const scale = Math.max(cellW / bgImg.naturalWidth, cellH / bgImg.naturalHeight);
        const dw = bgImg.naturalWidth * scale;
        const dh = bgImg.naturalHeight * scale;
        pCtx.drawImage(bgImg, cx + (cellW - dw) * 0.5, cy + (cellH - dh) * 0.35, dw, dh);
        pCtx.globalAlpha = 1;
      }

      // Soft studio lighting vignette
      const grad = pCtx.createLinearGradient(cx, cy, cx, cy + cellH);
      grad.addColorStop(0, 'rgba(255,255,255,0.18)');
      grad.addColorStop(1, 'rgba(15,23,42,0.18)');
      pCtx.fillStyle = grad;
      pCtx.fillRect(cx, cy, cellW, cellH);

      // Draw Couple Characters Close-Up Bust/Full Shot!
      if (cut.couple) {
        const cImg = bridge.getCoupleImg(cut.couple);
        if (isImgReady(cImg)) {
          const ch = cellH * 0.86;
          const cw = ch * (cImg.naturalWidth / cImg.naturalHeight);
          pCtx.drawImage(cImg, cx + (cellW - cw) * 0.5, cy + cellH - ch + 8, cw, ch);
        }
      } else {
        const gImg = bridge.getCharImg('girl', cut.g);
        const bImg = bridge.getCharImg('boy', cut.b);
        const ch = cellH * 0.82;
        if (isImgReady(gImg)) {
          const gw = ch * (gImg.naturalWidth / gImg.naturalHeight);
          pCtx.drawImage(gImg, cx + cellW * 0.30 - gw * 0.5, cy + cellH - ch + 8, gw, ch);
        }
        if (isImgReady(bImg)) {
          const bw = ch * (bImg.naturalWidth / bImg.naturalHeight);
          pCtx.drawImage(bImg, cx + cellW * 0.70 - bw * 0.5, cy + cellH - ch + 8, bw, ch);
        }
      }
      pCtx.restore();
    });

    // Bottom Signature Korean Photo Booth Footer
    const footerY = topY + cellH * 2 + gap + 34;
    pCtx.fillStyle = textCol;
    pCtx.font = '900 20px "Pretendard Variable", Pretendard, sans-serif';
    pCtx.textAlign = 'center';
    pCtx.fillText(`우리만의 네컷 · ${names.girl} ♥ ${names.boy}`, W * 0.5, footerY);

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    pCtx.fillStyle = subCol;
    pCtx.font = '700 13px "Pretendard Variable", Pretendard, sans-serif';
    pCtx.fillText(`${def.icon} ${def.name}  |  ${dday}  |  ${dateStr}`, W * 0.5, footerY + 24);
  }

  function openPhotoBoothDialog() {
    const dlg = document.getElementById('photobooth-dialog');
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
    bridge?.playSfx?.('dress');
    setTimeout(renderFourCutPhotoStrip, 60);
  }

  // ==========================================================================
  // PUBLIC INTERFACE
  // ==========================================================================
  window.CoupleVenues = {
    VENUE_DEFS,

    init(bridgeConfig) {
      bridge = bridgeConfig;
      preloadVenueImages();

      document.getElementById('open-worldmap-btn')?.addEventListener('click', openWorldMapDialog);

      document.getElementById('worldmap-together-check')?.addEventListener('change', e => {
        travelTogether = Boolean(e.target.checked);
      });

      // Mouse wheel smooth zoom in wide outdoor/plaza venues!
      const canvas = document.getElementById('room-canvas');
      canvas?.addEventListener('wheel', e => {
        if (currentVenue === 'home') return;
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.12 : 0.12;
        targetZoom = Math.max(1.0, Math.min(1.88, targetZoom + delta));
        cameraFollow = targetZoom > 1.04;
        renderVenueActionBarUI();
      }, { passive: false });

      // Photo Booth Controls
      document.querySelectorAll('[data-photo-frame]').forEach(btn => {
        btn.addEventListener('click', () => {
          photoFrameColor = btn.dataset.photoFrame;
          document.querySelectorAll('[data-photo-frame]').forEach(b => b.classList.toggle('active', b === btn));
          renderFourCutPhotoStrip();
          bridge?.playSfx?.('switch');
        });
      });

      document.getElementById('photobooth-retake-btn')?.addEventListener('click', () => {
        photoPoseSeed++;
        bridge?.playSfx?.('dress');
        renderFourCutPhotoStrip();
      });

      document.getElementById('photobooth-download-btn')?.addEventListener('click', () => {
        const cvs = document.getElementById('photobooth-canvas');
        if (!cvs) return;
        const a = document.createElement('a');
        a.href = cvs.toDataURL('image/png');
        a.download = `couple-4cut-${currentVenue}-${Date.now()}.png`;
        a.click();
        bridge?.showToast?.('📸 우리만의 인생네컷 사진을 저장했어요!');
      });

      document.getElementById('photobooth-share-chat-btn')?.addEventListener('click', () => {
        const def = getDef();
        bridge?.sendSpeechBubble(`📸 [${def.name}]에서 우리 인생네컷 찍었어! 너무 잘 나왔다 ♥`, false, false);
        bridge?.boostLove?.(10);
        document.getElementById('photobooth-dialog')?.close();
      });

      renderVenueActionBarUI();
    },

    getCurrentVenue() {
      return currentVenue;
    },

    getDef,
    isHome() {
      return currentVenue === 'home';
    },
    isHandInHand() {
      return handInHand && currentVenue !== 'home';
    },

    openWorldMapDialog,
    openPhotoBoothDialog,
    switchToVenue,
    clampVenuePoint,
    computeVenueRect,
    updateVenueSimulation,
    drawVenueWorldUnderCharacters,
    drawVenueWorldOverCharacters,
    getSpinJumpTransform,

    findVenueHotspotAt(u, v) {
      if (currentVenue === 'home') return null;
      const def = getDef();
      let best = null;
      let bestD = Infinity;
      (def.hotspots || []).forEach(sp => {
        const d = Math.hypot(u - sp.hitU, v - sp.hitV);
        if (d <= (sp.hitR || 0.06) && d < bestD) {
          bestD = d;
          best = sp;
        }
      });
      return best;
    },

    handleHotspotClick(spot) {
      if (!spot) return false;
      if (spot.portalTo) {
        switchToVenue(spot.portalTo, false, travelTogether);
        return true;
      }
      if (Array.isArray(spot.seats)) {
        const chars = bridge.getCharacters();
        const myRole = bridge.getMyRole();
        const partnerRole = myRole === 'girl' ? 'boy' : 'girl';
        const partner = chars[partnerRole];

        let chosen = myRole === 'girl' ? spot.seats[0] : (spot.seats[1] || spot.seats[0]);
        if (partner && Math.hypot(partner.u - chosen.u, partner.v - chosen.v) < 0.015 && spot.seats[1]) {
          chosen = chosen === spot.seats[0] ? spot.seats[1] : spot.seats[0];
        }
        bridge.walkToCustomSeat({
          id: spot.id,
          walkU: chosen.u,
          walkV: Math.min(0.92, chosen.v + 0.03),
          seatU: chosen.u,
          seatV: chosen.v,
          pose: chosen.pose || 'sit_chair',
          facing: 1
        });
        return true;
      }
      if (spot.action) {
        if (spot.walkU && spot.walkV) {
          bridge.walkToFloorPoint(spot.walkU, spot.walkV);
        }
        runVenueAction(spot.action);
        return true;
      }
      return false;
    },

    serializeMeta() {
      return {
        currentVenue,
        handInHand
      };
    },

    applyRemoteMeta(meta) {
      if (!meta || typeof meta !== 'object') return;
      if (typeof meta.handInHand === 'boolean') {
        handInHand = meta.handInHand;
      }
      if (meta.currentVenue && VENUE_DEFS[meta.currentVenue] && meta.currentVenue !== currentVenue) {
        switchToVenue(meta.currentVenue, true, true);
      } else {
        renderVenueActionBarUI();
      }
    },

    onPacket(pkt) {
      if (!pkt) return;
      if (pkt.kind === 'venue_travel' && pkt.venueId) {
        if (pkt.moveBoth || currentVenue === pkt.venueId) {
          if (currentVenue !== pkt.venueId) {
            switchToVenue(pkt.venueId, true, true);
            const def = getDef(pkt.venueId);
            bridge?.showToast?.(`${def.icon} ${pkt.actorName || '연인'}님과 함께 [${def.name}](으)로 이동했어요 ♥`);
          }
        } else {
          const def = getDef(pkt.venueId);
          bridge?.showToast?.(`🗺️ ${pkt.actorName || '연인'}님이 [${def.name}](으)로 이동했어요 (상단 [장소 이동]에서 따라갈 수 있어요)`);
        }
      } else if (pkt.kind === 'venue_hand') {
        handInHand = Boolean(pkt.active);
        renderVenueActionBarUI();
      } else if (pkt.kind === 'venue_fx') {
        if (pkt.fx === 'fireworks') triggerLaunchFireworks(false);
        else if (pkt.fx === 'wish_coin') {
          fountainWish = { text: pkt.text || '', expiresAt: Date.now() + 9000 };
          bridge?.spawnParticles?.(0.50, 0.43, ['🪙', '✨', '💗'], 10, 0.07);
        } else if (pkt.fx === 'spin_jump' && pkt.role) {
          spinJumps[pkt.role] = performance.now();
        } else if (pkt.fx === 'snow_burst') {
          bridge?.spawnParticles?.(0.50, 0.35, ['❄️', '☃️', '✨'], 18, 0.35);
        } else if (pkt.fx === 'jelly_glow') {
          jellyGlowUntil = Date.now() + 10000;
        } else if (pkt.fx === 'fish_heart_show') {
          fishHeartUntil = Date.now() + 11000;
        } else if (pkt.fx === 'balloon' && pkt.role) {
          balloons[pkt.role] = pkt.color || '';
        } else if (pkt.fx === 'feed_ducks') {
          ducksUntil = Date.now() + 12000;
        } else if (pkt.fx === 'petal_breeze') {
          bridge?.spawnParticles?.(0.50, 0.35, ['🌸', '🌸', '✨'], 18, 0.35);
        } else if (pkt.fx === 'cafe_order' && pkt.ord) {
          cafeTableOrders.push(pkt.ord);
        } else if (pkt.fx === 'dice' && pkt.text) {
          activeDiceBanner = { text: pkt.text, expiresAt: Date.now() + 7500 };
        }
      }
    }
  };
})();
