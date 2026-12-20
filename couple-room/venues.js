/* ==========================================================================
   Couple Room Open-World Date Plaza & Living Animated Venues Engine (venues.js v2)
   - 60fps Living Animated Backgrounds across ALL Venues:
     * Amusement Park: Rotating Giant Ferris Wheel with upright swinging cabins
       (characters ACTUALLY board & orbit inside the VIP Heart Cabin!), Spinning
       Merry-Go-Round Carousel with 3D orbiting & bobbing horses (characters
       ACTUALLY mount & ride!), drifting sky hot-air balloon, chasing bulbs & fireworks!
     * Aquarium: 5-pane window-mullion-clipped live swimming Whale Shark, Manta Ray,
       Sea Turtle, pulsing Bioluminescent Jellyfish & 24 Boids Tropical Fish +
       Click-on-Glass Shrimp Feeding (fish actively swim to your touch spot!)
     * Ice Rink: Equipped Ice Skates on characters' feet, 1.6x faster ice glide +
       2.6x Turbo Skate Booster (Shift / Button) with aurora trails & ice inertia,
       360° Spin Jump (Space), Rink Clock Tower real time, & Couple Star Relay Mini-Game!
     * Plaza: Multi-tier shooting fountain jets, interactive scattering Plaza Doves,
       arcing coin toss mini-game, 4-Cut Photo Booth & 6 Town Portals!
     * Lake Park: Always-swimming Duck Family with water wakes, Click-on-Lake crumb
       feeding, shimmering water glints & drifting cherry blossom petals!
     * Cafe & Board-Game Cafe: Swaying sunbeams, espresso steam & pulsing Neon Sign!
   ========================================================================== */

(() => {
  'use strict';

  // Exact sub-pixel verified 5 Aquarium Glass Pane Quads (fish pass BEHIND the 4 dark steel mullions!)
  const AQUARIUM_PANES = [
    [{ u: 0.052, v: 0.005 }, { u: 0.253, v: 0.072 }, { u: 0.253, v: 0.625 }, { u: 0.052, v: 0.665 }],
    [{ u: 0.275, v: 0.082 }, { u: 0.453, v: 0.132 }, { u: 0.453, v: 0.598 }, { u: 0.275, v: 0.620 }],
    [{ u: 0.471, v: 0.138 }, { u: 0.622, v: 0.172 }, { u: 0.622, v: 0.580 }, { u: 0.471, v: 0.595 }],
    [{ u: 0.638, v: 0.176 }, { u: 0.776, v: 0.196 }, { u: 0.776, v: 0.575 }, { u: 0.638, v: 0.578 }],
    [{ u: 0.793, v: 0.198 }, { u: 0.933, v: 0.205 }, { u: 0.933, v: 0.573 }, { u: 0.793, v: 0.574 }]
  ];

  // Exact sub-pixel verified Amusement Park Ride Anchors on venue_amusement.jpg
  const FERRIS_HUB = { u: 0.171, v: 0.136 };
  const CAROUSEL_STAGE = { u: 0.500, v: 0.452, rxU: 0.098, ryV: 0.025 };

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
      desc: '넓은 오픈월드 광장! 분수대 물줄기·비둘기·인생네컷·6개 데이트 포털을 자유롭게 탐험해요',
      tag: '오픈월드 광장 허브',
      img: 'assets/venue_plaza.jpg',
      isWide: true,
      defaultZoom: 1.50,
      charScale: 0.195,
      spawnGirl: { u: 0.44, v: 0.70 },
      spawnBoy:  { u: 0.56, v: 0.70 },
      bounds: { minU: 0.05, maxU: 0.95, minV: 0.33, maxV: 0.94 },
      obstacles: [{ cx: 0.50, cy: 0.445, rx: 0.145, ry: 0.105 }],
      hotspots: [
        { id: 'plaza_photobooth', label: '📸 인생네컷 포토부스 촬영하기', hitU: 0.215, hitV: 0.265, hitR: 0.058, walkU: 0.220, walkV: 0.365, action: 'photobooth' },
        { id: 'plaza_crepe',      label: '🍦 달콤 크레페 & 솜사탕 사먹기', hitU: 0.372, hitV: 0.245, hitR: 0.055, walkU: 0.372, walkV: 0.350, action: 'crepe' },
        { id: 'plaza_fountain',   label: '⛲ 소원의 분수대에 행운 동전 던지기', hitU: 0.500, hitV: 0.425, hitR: 0.085, walkU: 0.500, walkV: 0.565, action: 'wish_coin' },
        { id: 'plaza_bench_l',    label: '🪑 광장 왼쪽 벤치 앉기',         hitU: 0.105, hitV: 0.455, hitR: 0.055, seats: [{ u: 0.090, v: 0.472, pose: 'sit_chair' }, { u: 0.128, v: 0.458, pose: 'sit_chair' }] },
        { id: 'plaza_bench_r',    label: '🪑 광장 오른쪽 벤치 앉기',       hitU: 0.892, hitV: 0.455, hitR: 0.055, seats: [{ u: 0.872, v: 0.458, pose: 'sit_chair' }, { u: 0.910, v: 0.472, pose: 'sit_chair' }] },
        { id: 'portal_cafe',      label: '☕ [포털] 감성 카페로 들어가기',     hitU: 0.108, hitV: 0.275, hitR: 0.046, portalTo: 'cafe',      badge: '☕ 카페' },
        { id: 'portal_park',      label: '🌳 [포털] 호수공원 산책로로 가기',   hitU: 0.495, hitV: 0.185, hitR: 0.052, portalTo: 'park',      badge: '🌳 호수공원' },
        { id: 'portal_board',     label: '🎲 [포털] 보드게임 카페 들어가기',   hitU: 0.642, hitV: 0.235, hitR: 0.048, portalTo: 'boardcafe', badge: '🎲 보드게임' },
        { id: 'portal_amuse',     label: '🎡 [포털] 별빛 놀이동산으로 가기',   hitU: 0.800, hitV: 0.255, hitR: 0.050, portalTo: 'amusement', badge: '🎡 놀이동산' },
        { id: 'portal_aqua_rink', label: '🐠 [포털] 아쿠아리움 · 스케이트장',  hitU: 0.895, hitV: 0.285, hitR: 0.048, action: 'open_worldmap', badge: '⛸️🐠 이동' },
        { id: 'portal_home',      label: '🏠 우리 방으로 귀가하기',            hitU: 0.500, hitV: 0.930, hitR: 0.055, portalTo: 'home',      badge: '🏠 우리 방 귀가' }
      ],
      quickActions: [
        { id: 'sprint_boost', label: '👟 달리기 부스트' },
        { id: 'photobooth',   label: '📸 인생네컷 촬영' },
        { id: 'wish_coin',    label: '🪙 분수대 동전던지기' },
        { id: 'crepe',        label: '🍦 크레페·솜사탕' }
      ]
    },
    rink: {
      id: 'rink',
      icon: '⛸️',
      name: '겨울 아이스 스케이트장',
      shortName: '스케이트장',
      desc: '스케이트를 신고 빠르게 빙판을 질주하세요! 터보 부스터·스핀점프·별빛 릴레이 미니게임 지원',
      tag: '스케이트 질주 & 별빛게임',
      img: 'assets/venue_rink.jpg',
      isWide: true,
      isIce: true,
      defaultZoom: 1.42,
      charScale: 0.195,
      spawnGirl: { u: 0.45, v: 0.62 },
      spawnBoy:  { u: 0.56, v: 0.60 },
      bounds: { minU: 0.09, maxU: 0.92, minV: 0.34, maxV: 0.88 },
      hotspots: [
        { id: 'rink_cocoa', label: '☕ 오두막 따뜻한 핫초코 마시기', hitU: 0.340, hitV: 0.240, hitR: 0.065, walkU: 0.365, walkV: 0.355, action: 'hot_cocoa' },
        { id: 'rink_bench', label: '🪑 링크장 나무 벤치 쉬기',       hitU: 0.162, hitV: 0.355, hitR: 0.058, seats: [{ u: 0.145, v: 0.368, pose: 'sit_chair' }, { u: 0.184, v: 0.355, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'skate_boost', label: '⚡ 스케이트 부스터!' },
        { id: 'spin_jump',   label: '🌀 360° 스핀점프' },
        { id: 'star_relay',  label: '⭐ 별빛 모으기 게임' },
        { id: 'hot_cocoa',   label: '☕ 핫초코 휴식' }
      ]
    },
    aquarium: {
      id: 'aquarium',
      icon: '🐠',
      name: '심해 파노라마 아쿠아리움',
      shortName: '아쿠아리움',
      desc: '유리창 너머 고래상어·가오리·해파리·열대어가 실제로 헤엄쳐요! 수조 유리를 클릭해 먹이를 줘보세요',
      tag: '실시간 유영 & 터치 먹이주기',
      img: 'assets/venue_aquarium.jpg?v=10',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.195,
      spawnGirl: { u: 0.48, v: 0.76 },
      spawnBoy:  { u: 0.58, v: 0.76 },
      bounds: { minU: 0.07, maxU: 0.93, minV: 0.65, maxV: 0.94 },
      hotspots: [
        { id: 'aqua_bench_l', label: '🪑 왼쪽 수조 관람 벤치 앉기',   hitU: 0.400, hitV: 0.668, hitR: 0.068, seats: [{ u: 0.368, v: 0.675, pose: 'sit_chair' }, { u: 0.432, v: 0.665, pose: 'sit_chair' }] },
        { id: 'aqua_bench_r', label: '🪑 오른쪽 수조 관람 벤치 앉기', hitU: 0.740, hitV: 0.625, hitR: 0.065, seats: [{ u: 0.712, v: 0.630, pose: 'sit_chair' }, { u: 0.766, v: 0.624, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'feed_tank_center', label: '🍤 수조 먹이 뿌리기' },
        { id: 'fish_heart_show',  label: '💛 물고기 하트 군무' },
        { id: 'jelly_color',      label: '🪼 발광 해파리 네온' },
        { id: 'photobooth',       label: '📸 아쿠아리움 네컷' }
      ]
    },
    amusement: {
      id: 'amusement',
      icon: '🎡',
      name: '별빛 테마파크 놀이동산',
      shortName: '놀이동산',
      desc: '실시간으로 도는 대관람차와 회전목마에 직접 탑승하고, 풍선 점프와 밤하늘 불꽃놀이를 즐겨요!',
      tag: '실제 놀이기구 회전 & 탑승',
      img: 'assets/venue_amusement.jpg?v=10',
      isWide: true,
      defaultZoom: 1.38,
      charScale: 0.190,
      spawnGirl: { u: 0.44, v: 0.72 },
      spawnBoy:  { u: 0.56, v: 0.72 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.48, maxV: 0.94 },
      hotspots: [
        { id: 'amuse_wheel',    label: '🎡 회전하는 대관람차 실제 탑승하기!', hitU: 0.175, hitV: 0.340, hitR: 0.115, walkU: 0.205, walkV: 0.525, action: 'ferris_ride' },
        { id: 'amuse_carousel', label: '🎠 움직이는 회전목마 실제 탑승하기!', hitU: 0.500, hitV: 0.395, hitR: 0.110, walkU: 0.500, walkV: 0.555, action: 'carousel_ride' },
        { id: 'amuse_churro',   label: '🎈 풍선 달기 (3개 달면 둥실 점프!) & 츄러스', hitU: 0.835, hitV: 0.390, hitR: 0.085, walkU: 0.790, walkV: 0.520, action: 'balloon_churro' },
        { id: 'amuse_bench',    label: '🪑 가로등 벤치 앉기',                 hitU: 0.875, hitV: 0.790, hitR: 0.065, seats: [{ u: 0.855, v: 0.782, pose: 'sit_chair' }, { u: 0.895, v: 0.805, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'ferris_ride',    label: '🎡 관람차 탑승' },
        { id: 'carousel_ride',  label: '🎠 회전목마 탑승' },
        { id: 'fireworks',      label: '🎆 불꽃놀이 발사' },
        { id: 'balloon_churro', label: '🎈 풍선 추가(부유점프)' }
      ]
    },
    park: {
      id: 'park',
      icon: '🌳',
      name: '벚꽃 호수공원 산책로',
      shortName: '공원 산책',
      desc: '오리 가족이 헤엄치는 반짝이는 호수에 먹이를 던져주고, 벚꽃 산책로를 손잡고 걸어요',
      tag: '오리 호수 & 넓은 산책로',
      img: 'assets/venue_park.jpg',
      isWide: true,
      defaultZoom: 1.52,
      charScale: 0.195,
      spawnGirl: { u: 0.48, v: 0.66 },
      spawnBoy:  { u: 0.58, v: 0.66 },
      bounds: { minU: 0.06, maxU: 0.95, minV: 0.32, maxV: 0.94 },
      hotspots: [
        { id: 'park_picnic', label: '🧺 체크 피크닉 돗자리에 앉기', hitU: 0.168, hitV: 0.388, hitR: 0.072, seats: [{ u: 0.146, v: 0.395, pose: 'sit_bed_1' }, { u: 0.196, v: 0.386, pose: 'sit_bed_2' }] },
        { id: 'park_bench',  label: '🪑 벚꽃 나무 아래 벤치 앉기',  hitU: 0.338, hitV: 0.422, hitR: 0.058, seats: [{ u: 0.320, v: 0.436, pose: 'sit_chair' }, { u: 0.358, v: 0.418, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'sprint_boost',  label: '👟 산책 달리기' },
        { id: 'feed_ducks',    label: '🦆 호수 오리 먹이주기' },
        { id: 'picnic_basket', label: '🧺 도시락 피크닉' },
        { id: 'petal_breeze',  label: '🌸 벚꽃바람' }
      ]
    },
    cafe: {
      id: 'cafe',
      icon: '☕',
      name: '햇살 디저트 & 테라스 카페',
      shortName: '감성 카페',
      desc: '창가 햇살이 흔들리는 카페에서 커피와 딸기 케이크를 테이블에 시켜두고 대화해요',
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
        { id: 'couple_qcard', label: '💌 커플 질문카드' },
        { id: 'cafe_bgm',     label: '🎵 카페 로파이 틀기' }
      ]
    },
    boardcafe: {
      id: 'boardcafe',
      icon: '🎲',
      name: '커플 보드게임 카페',
      shortName: '보드게임 카페',
      desc: '네온사인이 빛나는 보드게임 테이블에 마주 앉아 주사위·진실카드·6종 실시간 대결을 펼쳐요',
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
    '💌 다음 데이트 때 서로 입어줬으면 하는 코디 골라주기!'
  ];

  const BOARD_MISSIONS = [
    '🃏 [달콤 미션] 상대방 이름 부르면서 애교 섞인 칭찬 3가지 연속 말하기 ♥',
    '🃏 [진실 카드] 최근에 상대방 때문에 심쿵했던 순간 솔직하게 고백하기!',
    '🃏 [스킨십 미션] 지금 바로 캐릭터 다가와서 [안아주기] + [뽀뽀하기] 콤보 하기!',
    '🃏 [소원권 미션] 다음 주사위 굴려서 숫자 높게 나오는 사람이 디저트 소원권 1장 획득!',
    '🃏 [텔레파시 미션] 하나 둘 셋 하면 오늘 저녁 먹고 싶은 메뉴 카톡창에 동시에 치기!'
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

  // Camera
  let cameraFollow = true;
  let camU = 0.5;
  let camV = 0.65;
  let camZoom = 1.0;
  let targetZoom = 1.0;

  // Speed Boost & Ice Skating State
  const boostUntil = { girl: 0, boy: 0 };
  let shiftHeld = false;
  const iceTrails = []; // { u1, v1, u2, v2, boost, bornAt }
  const prevCharPos = { girl: null, boy: null };
  const spinJumps = { girl: 0, boy: 0 };

  // Ice Rink Couple Star Relay Mini-Game!
  let starGame = {
    active: false,
    endsAt: 0,
    score: 0,
    stars: [] // [{ id, u, v, icon }]
  };

  // Living Aquarium Creatures State
  let aquariumInitialized = false;
  const bigCreatures = []; // Whale shark, Manta ray, Sea turtle
  const jellySwarm = [];   // 5 pulsing jellyfish
  const tropicalSchool = []; // 24 schooling clownfish & butterflyfish
  const fishFoods = [];    // [{ u, v, bornAt }]
  let jellyColorIdx = 0;
  const JELLY_TINTS = ['rgba(244,114,182,0.55)', 'rgba(45,212,191,0.55)', 'rgba(250,204,21,0.55)', 'rgba(168,85,247,0.58)'];
  let fishHeartUntil = 0;

  // Living Amusement Park Rides & Balloons State
  let ferrisAngle = 0;     // radians, synced gracefully via Date.now()!
  let carouselAngle = 0;
  const ridingFerrisUntil = { girl: 0, boy: 0 };
  const ridingCarouselUntil = { girl: 0, boy: 0 };
  const balloonStacks = { girl: [], boy: [] }; // up to 3 balloon colors per character!
  const fireworks = [];

  // Living Plaza Doves & Coin Toss Arcs
  const plazaDoves = [
    { u: 0.36, v: 0.62, tu: 0.36, tv: 0.62, flying: false, wingPhase: 0 },
    { u: 0.40, v: 0.65, tu: 0.40, tv: 0.65, flying: false, wingPhase: 1.2 },
    { u: 0.62, v: 0.60, tu: 0.62, tv: 0.60, flying: false, wingPhase: 2.4 },
    { u: 0.54, v: 0.68, tu: 0.54, tv: 0.68, flying: false, wingPhase: 3.6 }
  ];
  const coinArcs = []; // [{ u0, v0, u1, v1, bornAt }]
  let fountainWish = { text: '', expiresAt: 0 };

  // Living Lake Park Swimming Duck Family & Lake Crumbs
  const parkDucks = { u: 0.68, v: 0.20, dir: -1, targetU: null, targetV: null };
  const lakeRipples = []; // [{ u, v, bornAt }]

  // Ambient Motifs & Table Items
  const ambientMotifs = [];
  let cafeTableOrders = [];
  let activeDiceBanner = { text: '', expiresAt: 0 };

  // 4-Cut Photo Booth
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
    Object.values(VENUE_DEFS).forEach(v => { if (v.img) getImg(v.img); });
    ['fish_whaleshark.png', 'fish_mantaray.png', 'fish_turtle.png', 'fish_jellyfish.png', 'fish_clown.png', 'fish_tang.png']
      .forEach(fn => getImg(`assets/${fn}`));
  }

  function initAquariumLife() {
    if (aquariumInitialized) return;
    aquariumInitialized = true;

    bigCreatures.push(
      { sprite: 'assets/fish_whaleshark.png', u: 0.72, v: 0.27, speed: -0.032, scale: 0.23, phase: 0 },
      { sprite: 'assets/fish_mantaray.png',   u: 0.24, v: 0.22, speed: 0.046,  scale: 0.145, phase: 1.7 },
      { sprite: 'assets/fish_turtle.png',     u: 0.52, v: 0.43, speed: -0.038, scale: 0.105, phase: 3.1 }
    );

    for (let j = 0; j < 5; j++) {
      jellySwarm.push({
        baseU: 0.13 + j * 0.18,
        u: 0.13 + j * 0.18,
        v: 0.24 + (j % 2) * 0.14,
        phase: j * 1.35,
        scale: 0.095 + (j % 3) * 0.015
      });
    }

    for (let i = 0; i < 24; i++) {
      const isClown = i % 2 === 0;
      tropicalSchool.push({
        sprite: isClown ? 'assets/fish_clown.png' : 'assets/fish_tang.png',
        u: 0.08 + Math.random() * 0.82,
        v: 0.18 + Math.random() * 0.36,
        vu: (Math.random() > 0.5 ? 1 : -1) * (0.035 + Math.random() * 0.04),
        vv: (Math.random() - 0.5) * 0.015,
        scale: 0.038 + Math.random() * 0.018,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function getDef(id = currentVenue) {
    return VENUE_DEFS[id] || VENUE_DEFS.home;
  }

  function clampVenuePoint(u, v, venueId = currentVenue) {
    const def = getDef(venueId);
    const b = def.bounds || { minU: 0.06, maxU: 0.94, minV: 0.35, maxV: 0.93 };
    let cu = Math.max(b.minU, Math.min(b.maxU, u));
    let cv = Math.max(b.minV, Math.min(b.maxV, v));

    if (venueId === 'park') {
      const lakeMinV = cu > 0.38 ? (0.31 + (cu - 0.38) * 0.14) : 0.31;
      if (cv < lakeMinV) cv = lakeMinV;
    }

    if (venueId === 'rink') {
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

  function computeVenueRect(vw, vh, leftReserve, rightReserve, topReserve, botReserve, meChar, roomRectOut) {
    const availW = Math.max(300, vw - leftReserve - rightReserve);
    const availH = Math.max(240, vh - topReserve - botReserve);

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
      const focusPos = getCharacterRideOverrideUV(meChar.role) || { u: meChar.u, v: meChar.v };
      camU += (focusPos.u - camU) * 0.09;
      camV += (focusPos.v - camV) * 0.09;
    } else {
      camU += (0.5 - camU) * 0.12;
      camV += (0.54 - camV) * 0.12;
    }

    let rx = stageCenterX - camU * worldW;
    let ry = stageCenterY - camV * worldH;

    if (worldW > availW) {
      rx = Math.max(leftReserve + availW - worldW, Math.min(leftReserve, rx));
    } else {
      rx = Math.round(stageCenterX - worldW * 0.5);
    }

    if (worldH > availH) {
      ry = Math.max(topReserve + availH - worldH, Math.min(topReserve, ry));
    } else {
      ry = Math.round(stageCenterY - worldH * 0.5);
    }

    roomRectOut.w = worldW;
    roomRectOut.h = worldH;
    roomRectOut.x = Math.round(rx);
    roomRectOut.y = Math.round(ry);
    roomRectOut.scale = worldH / 756;
  }

  // Returns live UV position when a character is physically riding the Ferris Wheel or Carousel!
  function getCharacterRideOverrideUV(role) {
    const now = Date.now();
    if (currentVenue !== 'amusement') return null;
    if (now < (ridingFerrisUntil[role] || 0)) {
      const rU = 0.082;
      const rV = 0.082 * (16 / 9);
      // Both couple members ride together inside Cabin #0!
      const cu = FERRIS_HUB.u + Math.cos(ferrisAngle) * rU;
      const cv = FERRIS_HUB.v + Math.sin(ferrisAngle) * rV + 0.036;
      return { u: cu + (role === 'girl' ? -0.008 : 0.008), v: cv, ride: 'ferris' };
    }
    if (now < (ridingCarouselUntil[role] || 0)) {
      const horseIdx = role === 'girl' ? 0 : 1;
      const theta = carouselAngle + horseIdx * (Math.PI / 3);
      const hu = CAROUSEL_STAGE.u + Math.cos(theta) * CAROUSEL_STAGE.rxU;
      const hv = CAROUSEL_STAGE.v + Math.sin(theta) * CAROUSEL_STAGE.ryV - 0.025 + Math.sin(carouselAngle * 3 + horseIdx * 1.4) * 0.018;
      return { u: hu, v: hv, ride: 'carousel' };
    }
    return null;
  }

  // ==========================================================================
  // 60FPS SIMULATION STEP FOR ALL LIVING VENUES
  // ==========================================================================
  function ensureAmbientMotifs() {
    const needed = (currentVenue === 'park' || currentVenue === 'rink' || currentVenue === 'aquarium') ? 28 : 0;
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

  function updateVenueSimulation(dtSec, nowMs, chars) {
    camZoom += (targetZoom - camZoom) * 0.14;

    // Deterministic wall-clock ride angles so BOTH partners see Ferris Wheel & Carousel in exact phase!
    const wallSec = Date.now() / 1000;
    ferrisAngle = (wallSec * 0.36) % (Math.PI * 2);   // Full scenic rotation ~17.4s
    carouselAngle = (wallSec * 0.95) % (Math.PI * 2); // Cheerful carousel spin ~6.6s

    if (currentVenue === 'home') return;
    ensureAmbientMotifs();

    ambientMotifs.forEach(m => {
      m.v += m.speedV * dtSec;
      m.u += (m.driftU + Math.sin(nowMs * 0.0015 + m.phase) * 0.015) * dtSec;
      if (currentVenue === 'aquarium') {
        if (m.v < 0.05) { m.v = 0.58; m.u = 0.07 + Math.random() * 0.85; }
      } else if (m.v > 0.98) {
        m.v = 0.02; m.u = Math.random();
      }
      if (m.u < 0) m.u += 1;
      if (m.u > 1) m.u -= 1;
    });

    // 1. Aquarium Living Marine Ecosystem Simulation!
    if (currentVenue === 'aquarium') {
      initAquariumLife();

      // Sink & expire dropped shrimp food pellets
      for (let i = fishFoods.length - 1; i >= 0; i--) {
        fishFoods[i].v += 0.028 * dtSec;
        if (fishFoods[i].v > 0.56 || Date.now() - fishFoods[i].bornAt > 7500) {
          fishFoods.splice(i, 1);
        }
      }

      // Giant Whale Shark, Manta Ray & Sea Turtle smooth panoramic swimming
      bigCreatures.forEach(bc => {
        if (bc.sprite.includes('turtle') && fishFoods.length) {
          const target = fishFoods[0];
          const du = target.u - bc.u;
          const dv = target.v - bc.v;
          const d = Math.hypot(du, dv);
          if (d > 0.01) {
            bc.speed = (du >= 0 ? 1 : -1) * 0.065;
            bc.u += (du / d) * 0.065 * dtSec;
            bc.v += (dv / d) * 0.045 * dtSec;
          }
        } else {
          bc.u += bc.speed * dtSec;
          bc.v += Math.sin(wallSec * 0.9 + bc.phase) * 0.008 * dtSec;
        }
        if (bc.speed < 0 && bc.u < -0.16) bc.u = 1.14;
        if (bc.speed > 0 && bc.u > 1.16) bc.u = -0.14;
      });

      // Pulsing Jellyfish vertical rhythmic drift
      jellySwarm.forEach(jl => {
        jl.u = jl.baseU + Math.sin(wallSec * 0.55 + jl.phase) * 0.032;
        jl.v = 0.28 + Math.cos(wallSec * 0.72 + jl.phase) * 0.13;
      });

      // 24 Tropical Fish Boids + Heart Formation + Active Food Chasing!
      const inHeartShow = Date.now() < fishHeartUntil;
      tropicalSchool.forEach((f, idx) => {
        if (inHeartShow) {
          const t = (idx / tropicalSchool.length) * Math.PI * 2 + wallSec * 0.9;
          const targetU = 0.48 + (16 * Math.pow(Math.sin(t), 3)) * 0.0075;
          const targetV = 0.33 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.0085;
          const du = targetU - f.u;
          const dv = targetV - f.v;
          f.vu = du * 2.4;
          f.vv = dv * 2.4;
          f.u += f.vu * dtSec;
          f.v += f.vv * dtSec;
        } else if (fishFoods.length) {
          // Swim eagerly toward nearest food pellet!
          let nearest = fishFoods[0];
          let bestD = Infinity;
          fishFoods.forEach(fd => {
            const d = Math.hypot(fd.u - f.u, fd.v - f.v);
            if (d < bestD) { bestD = d; nearest = fd; }
          });
          const du = nearest.u - f.u;
          const dv = nearest.v - f.v;
          const d = Math.max(0.01, Math.hypot(du, dv));
          f.vu += ((du / d) * 0.14 - f.vu) * 0.12;
          f.vv += ((dv / d) * 0.11 - f.vv) * 0.12;
          f.u += f.vu * dtSec;
          f.v += f.vv * dtSec;
        } else {
          f.u += f.vu * dtSec;
          f.v += (f.vv + Math.sin(wallSec * 1.8 + f.phase) * 0.012) * dtSec;
          if (f.u < 0.06) { f.u = 0.06; f.vu = Math.abs(f.vu); }
          if (f.u > 0.92) { f.u = 0.92; f.vu = -Math.abs(f.vu); }
          if (f.v < 0.14) { f.v = 0.14; f.vv = Math.abs(f.vv); }
          if (f.v > 0.54) { f.v = 0.54; f.vv = -Math.abs(f.vv); }
        }
      });
    }

    // 2. Plaza Living Doves (scatter & fly when a character walks/runs close!)
    if (currentVenue === 'plaza' && chars) {
      plazaDoves.forEach(dv => {
        dv.wingPhase += dtSec * (dv.flying ? 22 : 4);
        ['girl', 'boy'].forEach(r => {
          const ch = chars[r];
          if (!ch || !ch.inRoom) return;
          if (!dv.flying && Math.hypot(ch.u - dv.u, ch.v - dv.v) < 0.075) {
            dv.flying = true;
            dv.tu = 0.18 + Math.random() * 0.64;
            dv.tv = 0.52 + Math.random() * 0.34;
          }
        });
        if (dv.flying) {
          const dx = dv.tu - dv.u, dy = dv.tv - dv.v;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.015) {
            dv.flying = false;
          } else {
            dv.u += (dx / dist) * 0.28 * dtSec;
            dv.v += (dy / dist) * 0.28 * dtSec;
          }
        }
      });

      for (let i = coinArcs.length - 1; i >= 0; i--) {
        if (nowMs - coinArcs[i].bornAt > 750) coinArcs.splice(i, 1);
      }
    }

    // 3. Lake Park Always-Swimming Duck Family!
    if (currentVenue === 'park') {
      if (parkDucks.targetU !== null) {
        const du = parkDucks.targetU - parkDucks.u;
        const dv = parkDucks.targetV - parkDucks.v;
        const d = Math.hypot(du, dv);
        if (d > 0.012) {
          parkDucks.dir = du >= 0 ? 1 : -1;
          parkDucks.u += (du / d) * 0.075 * dtSec;
          parkDucks.v += (dv / d) * 0.055 * dtSec;
        } else {
          parkDucks.targetU = null;
        }
      } else {
        parkDucks.u += parkDucks.dir * 0.022 * dtSec;
        parkDucks.v = 0.18 + Math.sin(wallSec * 0.8) * 0.02;
        if (parkDucks.u < 0.52) { parkDucks.u = 0.52; parkDucks.dir = 1; }
        if (parkDucks.u > 0.88) { parkDucks.u = 0.88; parkDucks.dir = -1; }
      }
      for (let i = lakeRipples.length - 1; i >= 0; i--) {
        if (nowMs - lakeRipples[i].bornAt > 1600) lakeRipples.splice(i, 1);
      }
    }

    // 4. Ice Rink Skate Trails & Star Relay Mini-Game Collision!
    if (currentVenue === 'rink' && chars) {
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom) return;
        const prev = prevCharPos[role];
        const boosted = isRoleSpeedBoosted(role);
        if (prev && Math.hypot(ch.u - prev.u, ch.v - prev.v) > 0.002) {
          iceTrails.push({
            u1: prev.u, v1: prev.v,
            u2: ch.u,   v2: ch.v,
            boost: boosted,
            role,
            bornAt: nowMs
          });
          if (iceTrails.length > 190) iceTrails.shift();
        }
        prevCharPos[role] = { u: ch.u, v: ch.v };
      });

      // Check Star Relay Pickups!
      if (starGame.active) {
        if (Date.now() > starGame.endsAt) {
          starGame.active = false;
          starGame.stars = [];
          bridge?.playSfx?.('love');
          bridge?.boostLove?.(15);
          bridge?.showToast?.(`🏆 빙판 별빛 레이스 종료! 우리 둘이 총 ${starGame.score}개를 모았어요 ♥`);
        } else {
          const myRole = bridge?.getMyRole?.() || 'girl';
          const me = chars[myRole];
          if (me && me.inRoom) {
            for (let i = starGame.stars.length - 1; i >= 0; i--) {
              const st = starGame.stars[i];
              if (Math.hypot(me.u - st.u, me.v - st.v) < 0.055) {
                starGame.stars.splice(i, 1);
                starGame.score += 1;
                // Respawn a fresh star on the rink!
                const ang = Math.random() * Math.PI * 2;
                const rad = 0.12 + Math.random() * 0.26;
                starGame.stars.push({
                  id: 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
                  u: 0.52 + Math.cos(ang) * rad * 1.25,
                  v: 0.63 + Math.sin(ang) * rad * 0.72,
                  icon: ['⭐', '💎', '💖'][Math.floor(Math.random() * 3)]
                });
                bridge?.playSfx?.('kiss');
                bridge?.spawnParticles?.(st.u, st.v, ['⭐', '✨'], 6, 0.04);
                bridge?.sendPacket?.({
                  kind: 'venue_star_sync',
                  score: starGame.score,
                  endsAt: starGame.endsAt,
                  stars: starGame.stars
                });
                break;
              }
            }
          }
        }
      }
    } else {
      iceTrails.length = 0;
    }

    for (let i = iceTrails.length - 1; i >= 0; i--) {
      if (nowMs - iceTrails[i].bornAt > 3400) iceTrails.splice(i, 1);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      if (nowMs - fireworks[i].bornAt > fireworks[i].duration) fireworks.splice(i, 1);
    }
    cafeTableOrders = cafeTableOrders.filter(o => Date.now() < o.expiresAt);
  }

  // ==========================================================================
  // 60FPS ANIMATED VENUE RENDERERS (UNDER CHARACTERS)
  // ==========================================================================
  function drawRotatingFerrisWheel(ctx, roomRect, nowMs, chars) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const hub = uv2s(FERRIS_HUB.u, FERRIS_HUB.v);
    const R = roomRect.w * 0.084;
    const cabinColors = ['#ff8fab', '#fde047', '#7dd3fc', '#c4b5fd', '#86efac', '#fdba74', '#f9a8d4', '#93c5fd'];
    const numCabins = 8;

    ctx.save();

    // Soft magical twilight wheel glow behind spokes
    const glow = ctx.createRadialGradient(hub.x, hub.y, R * 0.1, hub.x, hub.y, R * 1.2);
    glow.addColorStop(0, 'rgba(244, 114, 182, 0.22)');
    glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, R * 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Outer & Inner Steel Rims
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = Math.max(2.5, roomRect.w * 0.0036);
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = Math.max(1.6, roomRect.w * 0.002);
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, R * 0.64, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating Spokes + Chasing Rim Bulbs
    for (let i = 0; i < 16; i++) {
      const a = ferrisAngle + (i * Math.PI * 2) / 16;
      const rx = hub.x + Math.cos(a) * R;
      const ry = hub.y + Math.sin(a) * R;
      ctx.strokeStyle = 'rgba(255, 228, 236, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(rx, ry);
      ctx.stroke();

      // Twinkling chasing rim bulb
      const pulse = (Math.sin(nowMs * 0.008 - i * 0.6) + 1) * 0.5;
      ctx.fillStyle = pulse > 0.5 ? '#fef08a' : '#f472b6';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2 + pulse * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8 Always-Upright Swinging Gondola Cabins! (Cabin #0 is the VIP Couple Heart Gondola!)
    const cabW = Math.max(20, roomRect.w * 0.025);
    const cabH = cabW * 0.92;
    const now = Date.now();
    const girlRiding = now < (ridingFerrisUntil.girl || 0);
    const boyRiding = now < (ridingFerrisUntil.boy || 0);

    for (let i = 0; i < numCabins; i++) {
      const a = ferrisAngle + (i * Math.PI * 2) / numCabins;
      const px = hub.x + Math.cos(a) * R;
      const py = hub.y + Math.sin(a) * R;
      const sway = Math.sin(nowMs * 0.003 + i) * 1.5;
      const cx = px + sway;
      const cy = py + cabH * 0.55;
      const isVip = i === 0 && (girlRiding || boyRiding);

      // Hanger rod
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(cx, cy - cabH * 0.42);
      ctx.stroke();

      // Gondola body
      ctx.fillStyle = isVip ? '#ff4d6d' : cabinColors[i % cabinColors.length];
      ctx.strokeStyle = '#3b2d38';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - cabW * 0.5, cy - cabH * 0.42, cabW, cabH, 7);
      ctx.fill();
      ctx.stroke();

      // Cabin panoramic window
      ctx.fillStyle = isVip ? '#fff1f5' : 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath();
      ctx.roundRect(cx - cabW * 0.38, cy - cabH * 0.28, cabW * 0.76, cabH * 0.46, 4);
      ctx.fill();

      // Draw actual riding chibi character heads inside VIP Cabin #0 window!
      if (isVip) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx - cabW * 0.38, cy - cabH * 0.28, cabW * 0.76, cabH * 0.46, 4);
        ctx.clip();
        if (girlRiding) {
          const gImg = bridge?.getCharImg?.('girl', 'emote_love');
          if (isImgReady(gImg)) {
            const dh = cabH * 1.05;
            const dw = dh * (gImg.naturalWidth / gImg.naturalHeight);
            ctx.drawImage(gImg, cx - (boyRiding ? cabW * 0.17 : 0) - dw * 0.5, cy - cabH * 0.30, dw, dh);
          }
        }
        if (boyRiding) {
          const bImg = bridge?.getCharImg?.('boy', 'emote_love');
          if (isImgReady(bImg)) {
            const dh = cabH * 1.05;
            const dw = dh * (bImg.naturalWidth / bImg.naturalHeight);
            ctx.drawImage(bImg, cx + (girlRiding ? cabW * 0.17 : 0) - dw * 0.5, cy - cabH * 0.30, dw, dh);
          }
        }
        ctx.restore();

        // Glowing heart emblem above VIP cabin
        ctx.font = `${Math.round(cabW * 0.5)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('💗', cx, cy - cabH * 0.62);
      }
    }

    // Center Pink Hub Cap (matches A-frame axle bolt seamlessly!)
    ctx.fillStyle = '#f4a4b8';
    ctx.strokeStyle = '#4a3540';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, Math.max(7, roomRect.w * 0.009), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawAnimatedCarousel(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const center = uv2s(CAROUSEL_STAGE.u, CAROUSEL_STAGE.v);
    const rx = roomRect.w * CAROUSEL_STAGE.rxU;
    const ry = roomRect.h * CAROUSEL_STAGE.ryV;
    const roofBottomY = roomRect.y + 0.295 * roomRect.h;

    const horseColors = ['#fff1f2', '#fef3c7', '#e0f2fe', '#fce7f3', '#f3e8ff', '#ffedd5'];
    const saddleColors = ['#fb7185', '#38bdf8', '#c084fc', '#f59e0b', '#34d399', '#f43f5e'];

    const horses = [];
    for (let k = 0; k < 6; k++) {
      const theta = carouselAngle + (k * Math.PI * 2) / 6;
      horses.push({
        idx: k,
        theta,
        depth: Math.sin(theta),
        x: center.x + Math.cos(theta) * rx,
        floorY: center.y + Math.sin(theta) * ry,
        bob: Math.sin(carouselAngle * 3 + k * 1.4) * (roomRect.h * 0.017)
      });
    }
    horses.sort((a, b) => a.depth - b.depth);

    const now = Date.now();
    const riders = {
      0: now < (ridingCarouselUntil.girl || 0) ? 'girl' : '',
      1: now < (ridingCarouselUntil.boy || 0) ? 'boy' : ''
    };

    ctx.save();

    // Twinkling chasing carnival bulbs along canopy roof trim!
    for (let b = 0; b < 13; b++) {
      const bu = 0.355 + (b / 12) * 0.29;
      const bp = uv2s(bu, 0.282);
      const on = ((Math.floor(nowMs / 240) + b) % 2) === 0;
      ctx.fillStyle = on ? '#fef08a' : 'rgba(253, 186, 116, 0.5)';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, on ? 3.2 : 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    horses.forEach(h => {
      // Occlude horses passing directly behind the central golden mirror column!
      const behindPillar = h.depth < -0.15 && Math.abs(h.x - center.x) < roomRect.w * 0.036;
      if (behindPillar) return;

      const scale = 0.84 + (h.depth + 1) * 0.13;
      const hw = roomRect.w * 0.028 * scale;
      const hh = hw * 0.72;
      const hy = h.floorY - roomRect.h * 0.042 + h.bob;
      const facingDir = Math.sin(h.theta) >= 0 ? -1 : 1;

      // Golden vertical brass pole from canopy to stage floor
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(h.x, roofBottomY);
      ctx.lineTo(h.x, h.floorY);
      ctx.stroke();

      // Floor shadow
      ctx.fillStyle = 'rgba(120, 53, 15, 0.18)';
      ctx.beginPath();
      ctx.ellipse(h.x, h.floorY, hw * 0.45, hw * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute Cel-Shaded Carousel Pony!
      ctx.save();
      ctx.translate(h.x, hy);
      ctx.scale(facingDir, 1);

      ctx.fillStyle = horseColors[h.idx];
      ctx.strokeStyle = '#4a3531';
      ctx.lineWidth = 1.5;

      // Pony body + neck + head + legs silhouette
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.46, hh * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Galloping legs
      ctx.beginPath();
      ctx.moveTo(-hw * 0.28, hh * 0.22); ctx.lineTo(-hw * 0.42, hh * 0.54);
      ctx.moveTo(hw * 0.26, hh * 0.22);  ctx.lineTo(hw * 0.44, hh * 0.48);
      ctx.stroke();

      // Neck & cute pony head
      ctx.beginPath();
      ctx.ellipse(hw * 0.34, -hh * 0.32, hw * 0.16, hh * 0.28, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hw * 0.46, -hh * 0.50, hw * 0.17, hh * 0.15, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pastel saddle blanket & flowing tail
      ctx.fillStyle = saddleColors[h.idx];
      ctx.beginPath();
      ctx.ellipse(-hw * 0.04, -hh * 0.08, hw * 0.20, hh * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = saddleColors[h.idx];
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.44, -hh * 0.08);
      ctx.quadraticCurveTo(-hw * 0.64, -hh * 0.22, -hw * 0.58, hh * 0.18);
      ctx.stroke();
      ctx.restore();

      // Draw actual riding character seated on top of this bobbing carousel horse!
      const riderRole = riders[h.idx];
      if (riderRole) {
        const rImg = bridge?.getCharImg?.(riderRole, 'bedsit');
        if (isImgReady(rImg)) {
          const rh = roomRect.h * 0.145 * scale;
          const rw = rh * (rImg.naturalWidth / rImg.naturalHeight);
          ctx.drawImage(rImg, h.x - rw * 0.5, hy - rh * 0.88, rw, rh);
        }
      }
    });

    ctx.restore();
  }

  function drawLivingAquariumTank(ctx, roomRect, nowMs) {
    initAquariumLife();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    ctx.save();
    // Clip ALL marine life strictly inside the 5 glass window panes (so dark steel mullions occlude them naturally!)
    ctx.beginPath();
    AQUARIUM_PANES.forEach(quad => {
      quad.forEach((pt, idx) => {
        const s = uv2s(pt.u, pt.v);
        if (idx === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      ctx.closePath();
    });
    ctx.clip();

    // 1. Moving Underwater Sunbeam Shimmer Rays
    for (let r = 0; r < 4; r++) {
      const ru = 0.18 + r * 0.21 + Math.sin(nowMs * 0.0007 + r) * 0.03;
      const topP = uv2s(ru, 0.02);
      const botP = uv2s(ru - 0.08, 0.62);
      const grad = ctx.createLinearGradient(topP.x, topP.y, botP.x, botP.y);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.15)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topP.x - 22, topP.y);
      ctx.lineTo(topP.x + 34, topP.y);
      ctx.lineTo(botP.x + 68, botP.y);
      ctx.lineTo(botP.x - 36, botP.y);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Giant Whale Shark, Manta Ray & Sea Turtle
    bigCreatures.forEach(bc => {
      const im = getImg(bc.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(bc.u, bc.v);
      const dw = roomRect.w * bc.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const facingFlip = bc.speed > 0 ? -1 : 1; // Original sprites face LEFT
      const swimSquash = 1 + Math.sin(nowMs * 0.003 + bc.phase) * 0.035;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(facingFlip * swimSquash, 1 / swimSquash);
      ctx.globalAlpha = 0.94;
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    // 3. Pulsing Bioluminescent Jellyfish
    const jImg = getImg('assets/fish_jellyfish.png');
    if (isImgReady(jImg)) {
      const glowCol = JELLY_TINTS[jellyColorIdx % JELLY_TINTS.length];
      jellySwarm.forEach(jl => {
        const p = uv2s(jl.u, jl.v);
        const pulse = Math.sin(nowMs * 0.0032 + jl.phase);
        const sx = 1 + pulse * 0.08;
        const sy = 1 - pulse * 0.07;
        const dh = roomRect.h * jl.scale * 1.45;
        const dw = dh * (jImg.naturalWidth / jImg.naturalHeight);

        // Bioluminescent aura
        const g = ctx.createRadialGradient(p.x, p.y - dh * 0.15, 2, p.x, p.y, dw * 0.95);
        g.addColorStop(0, glowCol);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y - dh * 0.1, dw * 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(sx, sy);
        ctx.globalAlpha = 0.92;
        ctx.drawImage(jImg, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      });
    }

    // 4. 24 Schooling Clownfish & Butterflyfish
    tropicalSchool.forEach(f => {
      const im = getImg(f.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(f.u, f.v);
      const dw = roomRect.w * f.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const flip = f.vu > 0 ? -1 : 1;
      const wiggle = 1 + Math.sin(nowMs * 0.012 + f.phase) * 0.05;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flip * wiggle, 1);
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    // 5. Sinking Shrimp / Fish Food Pellets
    fishFoods.forEach(fd => {
      const p = uv2s(fd.u, fd.v);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(p.x + 6, p.y + 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6. Rising Air Bubbles inside Tank
    ambientMotifs.forEach(b => {
      if (b.v > 0.62) return;
      const p = uv2s(b.u, b.v);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
      ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, b.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawVenueWorldUnderCharacters(ctx, roomRect, nowMs, chars) {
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

    // 1. PLAZA: Shooting Multi-Tier Fountain Water Jets, Interactive Doves, Coin Arcs & Portals!
    if (currentVenue === 'plaza') {
      const topNozzle = uv2s(0.500, 0.258);
      const midTier = uv2s(0.500, 0.340);
      const basin = uv2s(0.500, 0.425);

      ctx.save();
      // Concentric expanding basin ripples
      for (let i = 0; i < 5; i++) {
        const t = ((nowMs * 0.0014 + i * 0.2) % 1);
        const rx = (roomRect.w * 0.025) + t * (roomRect.w * 0.068);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.6})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(basin.x, basin.y + roomRect.h * 0.01, rx, rx * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Live parabolic shooting water streams from top finial & cascading tiers!
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.lineWidth = 2.0;
      [-1, -0.5, 0.5, 1].forEach((side, sIdx) => {
        const flow = (nowMs * 0.004 + sIdx * 0.3) % 1;
        ctx.beginPath();
        ctx.moveTo(topNozzle.x, topNozzle.y);
        ctx.quadraticCurveTo(
          topNozzle.x + side * roomRect.w * 0.024,
          topNozzle.y - roomRect.h * (0.025 + Math.sin(nowMs * 0.006) * 0.006),
          midTier.x + side * roomRect.w * 0.032,
          midTier.y
        );
        ctx.stroke();

        // Sparkling water droplets falling into main basin
        const dropX = midTier.x + side * roomRect.w * 0.042;
        const dropY = midTier.y + flow * (basin.y - midTier.y);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(dropX, dropY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Plaza Interactive White Doves!
      plazaDoves.forEach(dv => {
        const dp = uv2s(dv.u, dv.v);
        const lift = dv.flying ? (18 + Math.sin(dv.wingPhase) * 5) : 0;
        ctx.save();
        ctx.translate(dp.x, dp.y - lift);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (dv.flying) {
          const wingY = Math.sin(dv.wingPhase) * 6;
          ctx.beginPath();
          ctx.moveTo(-2, -1); ctx.lineTo(-8, -5 + wingY);
          ctx.moveTo(2, -1);  ctx.lineTo(8, -5 + wingY);
          ctx.stroke();
        }
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.arc(7, -1, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Arcing Golden Wishing Coins!
      coinArcs.forEach(ca => {
        const t = Math.min(1, (nowMs - ca.bornAt) / 750);
        const p0 = uv2s(ca.u0, ca.v0);
        const p1 = uv2s(ca.u1, ca.v1);
        const cx = p0.x + (p1.x - p0.x) * t;
        const cy = p0.y + (p1.y - p0.y) * t - Math.sin(t * Math.PI) * 56;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 6 * Math.abs(Math.cos(t * 10)), 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      // Portal Signboards
      def.hotspots.forEach(sp => {
        if (!sp.badge) return;
        const p = uv2s(sp.hitU, sp.hitV);
        const bob = Math.sin(nowMs * 0.004 + sp.hitU * 8) * 3.5;
        drawBannerPill(ctx, p.x, p.y + bob, sp.badge, 'rgba(15, 23, 42, 0.84)', 12);
      });
    }

    // 2. AMUSEMENT PARK: Live Rotating Giant Ferris Wheel, Bobbing Carousel Horses & Drifting Sky Balloon!
    if (currentVenue === 'amusement') {
      // Drifting distant pastel hot-air balloon across starry sky
      const skyU = 0.62 + Math.sin(nowMs * 0.00018) * 0.16;
      const skyV = 0.09 + Math.cos(nowMs * 0.00035) * 0.015;
      const sp = uv2s(skyU, skyV);
      ctx.save();
      ctx.fillStyle = '#fda4af';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(sp.x - 3.5, sp.y + 13, 7, 5);
      ctx.restore();

      drawRotatingFerrisWheel(ctx, roomRect, nowMs, chars);
      drawAnimatedCarousel(ctx, roomRect, nowMs);
    }

    // 3. AQUARIUM: 5-Pane Mullion-Clipped Live Marine Ecosystem!
    if (currentVenue === 'aquarium') {
      drawLivingAquariumTank(ctx, roomRect, nowMs);
    }

    // 4. ICE RINK: Carved Blade Trails, Aurora Booster Ribbons, Clock Hands, Chalet Steam & Star Relay!
    if (currentVenue === 'rink') {
      ctx.save();
      // Live KST Clock Hands on Vintage Rink Clock Tower (u=0.811, v=0.108)!
      const clk = uv2s(0.811, 0.108);
      const nowD = new Date();
      const minAng = ((nowD.getMinutes() + nowD.getSeconds() / 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
      const hrAng = (((nowD.getHours() % 12) + nowD.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI * 0.5;
      ctx.strokeStyle = '#334155';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(clk.x, clk.y); ctx.lineTo(clk.x + Math.cos(hrAng) * 6, clk.y + Math.sin(hrAng) * 6); ctx.stroke();
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(clk.x, clk.y); ctx.lineTo(clk.x + Math.cos(minAng) * 8.5, clk.y + Math.sin(minAng) * 8.5); ctx.stroke();

      // Rising warm steam from Chalet Hot Cocoa Mugs (u=0.315, v=0.228)
      for (let s = 0; s < 3; s++) {
        const ph = ((nowMs * 0.0008 + s * 0.33) % 1);
        const stP = uv2s(0.295 + s * 0.025, 0.23 - ph * 0.045);
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - ph) * 0.45})`;
        ctx.beginPath(); ctx.arc(stP.x + Math.sin(ph * 6) * 4, stP.y, 3 + ph * 4, 0, Math.PI * 2); ctx.fill();
      }

      // Carved Skate Blade Trails & Glowing Turbo Booster Ribbons!
      iceTrails.forEach(tr => {
        const age = (nowMs - tr.bornAt) / 3400;
        const a = Math.max(0, (1 - age) * (tr.boost ? 0.85 : 0.55));
        const p1 = uv2s(tr.u1, tr.v1);
        const p2 = uv2s(tr.u2, tr.v2);
        ctx.strokeStyle = tr.boost
          ? (tr.role === 'girl' ? `rgba(244, 114, 182, ${a.toFixed(3)})` : `rgba(56, 189, 248, ${a.toFixed(3)})`)
          : `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = tr.boost ? 4.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(p1.x - 4, p1.y); ctx.lineTo(p2.x - 4, p2.y);
        ctx.moveTo(p1.x + 4, p1.y + 1.5); ctx.lineTo(p2.x + 4, p2.y + 1.5);
        ctx.stroke();
      });

      // Star Relay Collectible Stars on the Ice!
      if (starGame.active) {
        ctx.font = `${Math.round(roomRect.h * 0.038)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        starGame.stars.forEach((st, idx) => {
          const sp = uv2s(st.u, st.v);
          const bob = Math.sin(nowMs * 0.006 + idx) * 5;
          ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
          ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 8, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(st.icon, sp.x, sp.y + bob);
        });
      }
      ctx.restore();
    }

    // 5. LAKE PARK: Shimmering Water Glints, Always-Swimming Duck Family & Crumb Ripples!
    if (currentVenue === 'park') {
      ctx.save();
      // Shimmering sunlight sparkles on turquoise lake
      for (let g = 0; g < 10; g++) {
        const gu = 0.52 + ((g * 0.047) % 0.42);
        const gv = 0.06 + ((g * 0.031) % 0.19);
        const gp = uv2s(gu, gv);
        const tw = (Math.sin(nowMs * 0.004 + g * 1.7) + 1) * 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${(tw * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(gp.x, gp.y, 6 * tw, 1.8 * tw, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crumb water ripples
      lakeRipples.forEach(rp => {
        const t = (nowMs - rp.bornAt) / 1600;
        const p = uv2s(rp.u, rp.v);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.75})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 6 + t * 28, 3 + t * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Live Swimming Mother Duck + 2 Baby Ducklings with V-wake!
      const dp = uv2s(parkDucks.u, parkDucks.v);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dp.x, dp.y + 4);
      ctx.lineTo(dp.x - parkDucks.dir * 22, dp.y - 3);
      ctx.moveTo(dp.x, dp.y + 4);
      ctx.lineTo(dp.x - parkDucks.dir * 22, dp.y + 10);
      ctx.stroke();

      ctx.font = `${Math.round(roomRect.h * 0.035)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(dp.x, dp.y);
      ctx.scale(parkDucks.dir === 1 ? -1 : 1, 1); // Emoji duck faces LEFT natively
      ctx.fillText('🦆', 0, 0);
      ctx.font = `${Math.round(roomRect.h * 0.024)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.fillText('🐤', 22, 4 + Math.sin(nowMs * 0.006) * 2);
      ctx.fillText('🐤', 38, 5 + Math.cos(nowMs * 0.006) * 2);
      ctx.restore();
      ctx.restore();
    }

    // 6. CAFE & BOARD-GAME CAFE: Swaying Sunbeams, Espresso Steam & Pulsing Neon Sign!
    if (currentVenue === 'cafe') {
      ctx.save();
      // Swaying terrace window sunbeam glow across oak floor
      const sway = Math.sin(nowMs * 0.0012) * 18;
      const sTop = uv2s(0.66, 0.34);
      const sBot = uv2s(0.46, 0.82);
      const sg = ctx.createLinearGradient(sTop.x, sTop.y, sBot.x, sBot.y);
      sg.addColorStop(0, 'rgba(254, 243, 199, 0.20)');
      sg.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sTop.x - 60, sTop.y);
      ctx.lineTo(sTop.x + 90, sTop.y);
      ctx.lineTo(sBot.x + 120 + sway, sBot.y);
      ctx.lineTo(sBot.x - 80 + sway, sBot.y);
      ctx.closePath();
      ctx.fill();

      // Espresso machine steam (u=0.265, v=0.220)
      for (let s = 0; s < 2; s++) {
        const ph = ((nowMs * 0.001 + s * 0.5) % 1);
        const ep = uv2s(0.265, 0.22 - ph * 0.04);
        ctx.fillStyle = `rgba(255,255,255,${(1 - ph) * 0.5})`;
        ctx.beginPath(); ctx.arc(ep.x + Math.sin(ph * 6) * 3, ep.y, 2.5 + ph * 3, 0, Math.PI * 2); ctx.fill();
      }

      if (cafeTableOrders.length) {
        ctx.font = `${Math.round(roomRect.h * 0.034)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        cafeTableOrders.forEach(ord => {
          const op = uv2s(ord.u, ord.v);
          ctx.fillText(ord.icon, op.x, op.y);
        });
      }
      ctx.restore();
    }

    if (currentVenue === 'boardcafe') {
      // Pulsing warm neon glow on the wall Dice & Meeple Neon Sign (u=0.665, v=0.218)
      const np = uv2s(0.665, 0.218);
      const pulse = 0.7 + Math.sin(nowMs * 0.004) * 0.3;
      const rad = roomRect.w * 0.075;
      const ng = ctx.createRadialGradient(np.x, np.y, 4, np.x, np.y, rad);
      ng.addColorStop(0, `rgba(251, 191, 36, ${(0.34 * pulse).toFixed(3)})`);
      ng.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.arc(np.x, np.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Draw Equipped Ice Skates & Gleaming Steel Blades directly onto character's feet in Ice Rink!
  function drawEquippedIceSkates(ctx, baseW, baseH, boosted, nowMs) {
    if (currentVenue !== 'rink') return;
    ctx.save();
    const shoeY = -2;
    const footOffX = baseW * 0.135;
    const bladeLen = Math.max(11, baseW * 0.20);

    [-footOffX, footOffX].forEach(fx => {
      // White figure-skate boot cuff highlight
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(fx - bladeLen * 0.38, shoeY - 7, bladeLen * 0.76, 6, 2.5);
      ctx.fill();
      ctx.stroke();

      // Gleaming silver steel ice blade + front toe-pick curl!
      ctx.strokeStyle = boosted ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(fx - bladeLen * 0.48, shoeY + 1.5);
      ctx.lineTo(fx + bladeLen * 0.48, shoeY + 1.5);
      ctx.quadraticCurveTo(fx + bladeLen * 0.58, shoeY - 1, fx + bladeLen * 0.46, shoeY - 3);
      ctx.stroke();
    });

    if (boosted) {
      // Turbo skate booster aura!
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.45 + Math.sin(nowMs * 0.02) * 0.25})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -baseH * 0.48, baseW * 0.58, baseH * 0.54, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Render Post-Character Overlays
  function drawVenueWorldOverCharacters(ctx, roomRect, nowMs, chars, myRole) {
    if (currentVenue === 'home') return;
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    // 1. Hand-in-Hand Heart Link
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

    // 2. Multi-Balloon Bundles (up to 3 balloons per character -> Low-Gravity Moon Jump!)
    ['girl', 'boy'].forEach(role => {
      const stack = balloonStacks[role];
      const ch = chars?.[role];
      if (!stack || !stack.length || !ch || !ch.inRoom) return;
      if (getCharacterRideOverrideUV(role)) return;

      const cp = uv2s(ch.u, ch.v);
      const hopLift = (ch.hopOffset || 0) * roomRect.h;
      stack.forEach((bCol, idx) => {
        const spread = (idx - (stack.length - 1) * 0.5) * 15;
        const bx = cp.x + (role === 'girl' ? -22 : 22) + spread + Math.sin(nowMs * 0.003 + idx) * 4;
        const by = cp.y - hopLift - roomRect.h * 0.22 - idx * 8 + Math.cos(nowMs * 0.004 + idx) * 3;

        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.78)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cp.x + (role === 'girl' ? -10 : 10), cp.y - hopLift - roomRect.h * 0.09);
        ctx.quadraticCurveTo(bx, (by + cp.y - hopLift) * 0.5, bx, by + 10);
        ctx.stroke();

        ctx.fillStyle = bCol;
        ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(bx - 3, by - 3, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    });

    // 3. Cherry Blossom Petals & Snowflakes
    if (currentVenue === 'park' || currentVenue === 'rink') {
      ctx.save();
      ambientMotifs.forEach(m => {
        const p = uv2s(m.u, m.v);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(nowMs * 0.002 + m.phase);
        if (currentVenue === 'park') {
          ctx.fillStyle = 'rgba(255, 182, 204, 0.84)';
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size * 0.9, m.size * 0.52, 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
          ctx.beginPath();
          ctx.arc(0, 0, m.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      ctx.restore();
    }

    // 4. Fireworks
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

    // 5. Scoreboards & Event Banners
    if (currentVenue === 'rink' && starGame.active) {
      const remSec = Math.max(0, Math.ceil((starGame.endsAt - Date.now()) / 1000));
      drawBannerPill(
        ctx,
        window.innerWidth * 0.5,
        98,
        `⭐ 커플 빙판 별빛 레이스! 획득: ${starGame.score}개 · 남은 시간 ${remSec}초 (Shift: 부스터!)`,
        'rgba(2, 132, 199, 0.94)',
        13.5
      );
    }
    if (currentVenue === 'plaza' && Date.now() < fountainWish.expiresAt && fountainWish.text) {
      const fp = uv2s(0.50, 0.22);
      drawBannerPill(ctx, fp.x, fp.y, fountainWish.text, 'rgba(14, 165, 233, 0.92)', 13);
    }
    if (currentVenue === 'boardcafe' && Date.now() < activeDiceBanner.expiresAt && activeDiceBanner.text) {
      const dp = uv2s(0.50, 0.46);
      drawBannerPill(ctx, dp.x, dp.y, activeDiceBanner.text, 'rgba(99, 102, 241, 0.94)', 13);
    }

    drawMiniMapRadar(ctx, roomRect, chars, myRole);
  }

  function drawBannerPill(ctx, x, y, text, bgCol, fontSize = 13) {
    ctx.save();
    ctx.font = `800 ${fontSize}px "Pretendard Variable", Pretendard, sans-serif`;
    const tw = ctx.measureText(text).width;
    const bw = tw + 22;
    const bh = fontSize + 15;
    ctx.fillStyle = bgCol;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, bh * 0.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawMiniMapRadar(ctx, roomRect, chars, myRole) {
    const def = getDef();
    if (!def.isWide || window.innerWidth < 720) return;

    const mw = 132, mh = 76;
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

    const vLeft = Math.max(0, Math.min(1, -roomRect.x / Math.max(1, roomRect.w)));
    const vTop = Math.max(0, Math.min(1, -roomRect.y / Math.max(1, roomRect.h)));
    const vW = Math.min(1 - vLeft, window.innerWidth / Math.max(1, roomRect.w));
    const vH = Math.min(1 - vTop, window.innerHeight / Math.max(1, roomRect.h));
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + vLeft * mw, my + vTop * mh, vW * mw, vH * mh);

    ['girl', 'boy'].forEach(role => {
      const ch = chars?.[role];
      if (!ch || !ch.inRoom) return;
      const pos = getCharacterRideOverrideUV(role) || ch;
      const dx = mx + pos.u * mw;
      const dy = my + pos.v * mh;
      ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(dx, dy, role === myRole ? 4.5 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '700 10px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${def.icon} ${def.shortName}`, mx + 7, my + 13);
    ctx.restore();
  }

  function isRoleSpeedBoosted(role) {
    if (role === bridge?.getMyRole?.() && shiftHeld) return true;
    return Date.now() < (boostUntil[role] || 0);
  }

  function getMovementSpeedForRole(role) {
    const boosted = isRoleSpeedBoosted(role);
    if (currentVenue === 'rink') {
      return boosted ? 0.64 : 0.39; // 1.6x faster on ice skates, 2.6x with Turbo Skate Booster!
    }
    if (currentVenue !== 'home') {
      return boosted ? 0.41 : 0.255; // 1.65x Sprint Run in Plaza & Outdoor Maps!
    }
    return boosted ? 0.35 : 0.245;
  }

  function getSpinJumpTransform(role, nowMs) {
    const start = spinJumps[role] || 0;
    if (!start) return null;
    const elapsed = nowMs - start;
    if (elapsed > 780) {
      spinJumps[role] = 0;
      return null;
    }
    const t = elapsed / 780;
    const liftPx = Math.sin(t * Math.PI) * 42;
    const flipCos = Math.cos(t * Math.PI * 4);
    return { liftPx, scaleXMult: Math.abs(flipCos) < 0.18 ? 0.18 : flipCos };
  }

  // ==========================================================================
  // VENUE ACTIONS & INTERACTIVE STAGE CLICKS (Feed Fish / Feed Ducks!)
  // ==========================================================================
  function handleStageBackgroundClick(u, v) {
    // 1. Clicking directly on the Aquarium Glass drops shrimp food that fish swim over to eat!
    if (currentVenue === 'aquarium' && v >= 0.05 && v <= 0.58 && u >= 0.05 && u <= 0.93) {
      dropAquariumFood(u, v, true);
      return true;
    }
    // 2. Clicking directly on the Park Turquoise Lake tosses crumbs that ducks swim over to eat!
    if (currentVenue === 'park' && u >= 0.45 && v <= 0.28) {
      feedLakeDucksAt(u, Math.min(0.24, Math.max(0.08, v)), true);
      return true;
    }
    return false;
  }

  function dropAquariumFood(u, v, broadcast = true) {
    fishFoods.push({ u, v, bornAt: Date.now() });
    if (fishFoods.length > 8) fishFoods.shift();
    bridge?.playSfx?.('bubble');
    bridge?.spawnParticles?.(u, v, ['🍤', '🫧'], 4, 0.03);
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'aqua_food', u: Number(u.toFixed(3)), v: Number(v.toFixed(3)) });
    }
  }

  function feedLakeDucksAt(u, v, broadcast = true) {
    lakeRipples.push({ u, v, bornAt: performance.now() });
    parkDucks.targetU = u;
    parkDucks.targetV = v;
    bridge?.playSfx?.('bubble');
    bridge?.spawnParticles?.(u, v, ['🍞', '💗'], 4, 0.03);
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'lake_crumb', u: Number(u.toFixed(3)), v: Number(v.toFixed(3)) });
    }
  }

  function spawnFireworkBurst(u, v) {
    const colors = ['#ff4d6d', '#fde047', '#38bdf8', '#c084fc', '#4ade80', '#fb923c'];
    const baseCol = colors[Math.floor(Math.random() * colors.length)];
    const sparks = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const spd = 0.05 + Math.random() * 0.065;
      sparks.push({ du: Math.cos(ang) * spd, dv: Math.sin(ang) * spd * 1.35, color: i % 3 === 0 ? '#ffffff' : baseCol });
    }
    fireworks.push({ u, v, sparks, bornAt: performance.now(), duration: 1450 });
  }

  function triggerLaunchFireworks(broadcast = true) {
    [
      { u: 0.24 + Math.random() * 0.14, v: 0.12 + Math.random() * 0.08 },
      { u: 0.48 + Math.random() * 0.12, v: 0.10 + Math.random() * 0.07 },
      { u: 0.70 + Math.random() * 0.16, v: 0.13 + Math.random() * 0.08 }
    ].forEach((s, idx) => {
      setTimeout(() => {
        spawnFireworkBurst(s.u, s.v);
        bridge?.playSfx?.(idx === 0 ? 'love' : 'kiss');
      }, idx * 260);
    });
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'fireworks' });
      bridge?.showToast?.('🎆 밤하늘에 커플 불꽃놀이를 쏘아 올렸어요!');
    }
  }

  function triggerCharacterJump() {
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    if (!me || !me.inRoom) return;

    if (currentVenue === 'rink') {
      runVenueAction('spin_jump');
      return;
    }

    const bCount = (balloonStacks[meRole] || []).length;
    me.hopVel = bCount >= 3 ? 0.0105 : (bCount >= 1 ? 0.0072 : 0.0052);
    bridge.playSfx('bubble');
    if (bCount >= 2) {
      bridge.spawnParticles(me.u, me.v, ['🎈', '✨'], 5, 0.04);
    }
    bridge.sendPacket({ kind: 'venue_fx', fx: 'jump', role: meRole, vel: me.hopVel });
  }

  function runVenueAction(actionId) {
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    const names = bridge.getNames();

    if (actionId === 'open_worldmap') { openWorldMapDialog(); return; }
    if (actionId === 'photobooth') { openPhotoBoothDialog(); return; }

    if (actionId === 'skate_boost' || actionId === 'sprint_boost') {
      boostUntil[meRole] = Date.now() + 5500;
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v, currentVenue === 'rink' ? ['⚡', '❄️', '💨'] : ['💨', '✨'], 8, 0.05);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'boost', role: meRole });
      bridge.showToast(currentVenue === 'rink'
        ? '⚡ 스케이트 터보 부스터 ON! (5.5초간 2.6배 초고속 질주 · Shift키로도 언제든 사용 가능)'
        : '👟 전력 달리기 부스트 ON! (Shift키를 누른 채 이동해도 빨라집니다)');
      renderVenueActionBarUI();
      return;
    }

    if (actionId === 'star_relay') {
      const stars = [];
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const rad = 0.16 + (i % 3) * 0.08;
        stars.push({
          id: 'st_' + i,
          u: 0.52 + Math.cos(ang) * rad * 1.2,
          v: 0.63 + Math.sin(ang) * rad * 0.72,
          icon: ['⭐', '💎', '💖'][i % 3]
        });
      }
      starGame = { active: true, endsAt: Date.now() + 25000, score: 0, stars };
      boostUntil[meRole] = Date.now() + 5500;
      bridge.playSfx('love');
      bridge.showToast('⭐ 25초 빙판 별빛 레이스 시작! 스케이트를 타고 별과 보석을 모아보세요!');
      bridge.sendPacket({ kind: 'venue_star_sync', score: 0, endsAt: starGame.endsAt, stars });
      return;
    }

    if (actionId === 'wish_coin') {
      coinArcs.push({ u0: me.u, v0: me.v - 0.08, u1: 0.50, v1: 0.41, bornAt: performance.now() });
      const fortunes = [
        '🎯 [황금동전 정중앙 골인!!] 오늘 두 사람 행운 지수 200% 대박 ♥',
        '🪙 [분수대 퐁당 성공!] 올해 소원 꼭 이루어진대요 ✨',
        '💖 [하트 물보라 골인!] 우리 앞으로도 지금처럼 달달하게 사랑하자 ♥'
      ];
      const w = fortunes[Math.floor(Math.random() * fortunes.length)];
      setTimeout(() => {
        fountainWish = { text: w, expiresAt: Date.now() + 8500 };
        bridge.playSfx('love');
        bridge.spawnParticles(0.50, 0.42, ['🪙', '💦', '✨', '💗'], 12, 0.08);
      }, 650);
      bridge.sendSpeechBubble(w, false, false);
      bridge.boostLove(8);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'wish_coin', text: w, u0: me.u, v0: me.v - 0.08 });
      return;
    }

    if (actionId === 'crepe') {
      const items = ['🍓 생딸기 생크림 크레페 냠냠!', '☁️ 폭신폭신 구름 솜사탕 달콤해 ♥', '🧇 따뜻한 버터 와플 같이 먹자!'];
      bridge.setActivity('eat');
      bridge.sendSpeechBubble(items[Math.floor(Math.random() * items.length)], false, false);
      bridge.boostLove(6);
      return;
    }

    if (actionId === 'spin_jump') {
      spinJumps[meRole] = performance.now();
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v, ['❄️', '✨', '⛸️'], 10, 0.06);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'spin_jump', role: meRole });
      return;
    }

    if (actionId === 'hot_cocoa') {
      bridge.setActivity('rest');
      bridge.sendSpeechBubble('☕ 스케이트 타고 마시는 따뜻한 마시멜로 핫초코 최고야 ♥', false, false);
      bridge.boostLove(6);
      return;
    }

    if (actionId === 'feed_tank_center') {
      for (let i = 0; i < 4; i++) {
        dropAquariumFood(0.32 + i * 0.11, 0.18 + (i % 2) * 0.05, true);
      }
      bridge.showToast('🍤 수조에 먹이를 뿌렸어요! 물고기와 바다거북이 모여듭니다 (수조 유리를 직접 클릭해도 먹이를 줄 수 있어요!)');
      return;
    }

    if (actionId === 'jelly_color') {
      jellyColorIdx = (jellyColorIdx + 1) % JELLY_TINTS.length;
      bridge.playSfx('switch');
      bridge.spawnParticles(0.45, 0.36, ['🪼', '✨', '🫧'], 10, 0.14);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'jelly_color', idx: jellyColorIdx });
      bridge.showToast('🪼 발광 해파리 수조의 네온 조명 색상을 바꿨어요!');
      return;
    }

    if (actionId === 'fish_heart_show') {
      fishHeartUntil = Date.now() + 10000;
      bridge.playSfx('love');
      bridge.boostLove(12);
      bridge.spawnParticles(0.48, 0.34, ['🐠', '💛', '🫧', '✨'], 15, 0.14);
      bridge.sendSpeechBubble('🐋 우와!! 열대어들이 수조 한가운데서 하트 모양으로 헤엄치고 있어 ♥', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'fish_heart_show' });
      return;
    }

    if (actionId === 'ferris_ride') {
      const until = Date.now() + 17000;
      const both = Boolean(handInHand || !bridge.isPartnerOnline());
      ridingCarouselUntil[meRole] = 0;
      ridingFerrisUntil[meRole] = until;
      if (both) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        ridingCarouselUntil[pRole] = 0;
        ridingFerrisUntil[pRole] = until;
      }
      triggerLaunchFireworks(true);
      bridge.boostLove(15);
      bridge.sendSpeechBubble('🎡 대관람차 VIP 하트 캐빈 탑승!! 하늘 위로 올라간다 ♥', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'ferris_ride', role: meRole, both, until });
      return;
    }

    if (actionId === 'carousel_ride') {
      const until = Date.now() + 14000;
      const both = Boolean(handInHand || !bridge.isPartnerOnline());
      ridingFerrisUntil[meRole] = 0;
      ridingCarouselUntil[meRole] = until;
      if (both) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        ridingFerrisUntil[pRole] = 0;
        ridingCarouselUntil[pRole] = until;
      }
      window.CoupleMusic?.selectTrack?.('ghibli_waltz');
      bridge.playSfx('love');
      bridge.sendSpeechBubble('🎠 회전목마 탑승! 오르골 왈츠에 맞춰 빙글빙글 돈다 ✨', false, false);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'carousel_ride', role: meRole, both, until });
      return;
    }

    if (actionId === 'fireworks') {
      triggerLaunchFireworks(true);
      bridge.boostLove(10);
      return;
    }

    if (actionId === 'balloon_churro') {
      const cols = ['#ff4d6d', '#38bdf8', '#facc15', '#c084fc', '#4ade80'];
      const cur = balloonStacks[meRole] || [];
      if (cur.length >= 3) {
        balloonStacks[meRole] = [];
        bridge.showToast('🎈 풍선을 하늘로 놓아주었어요');
      } else {
        cur.push(cols[cur.length % cols.length]);
        balloonStacks[meRole] = cur;
        bridge.spawnParticles(me.u, me.v, ['🎈', '✨'], 7, 0.05);
        if (cur.length === 3) {
          me.hopVel = 0.0105;
          bridge.showToast('🎈🎈🎈 풍선 3개 합체! 이제 Space바를 누르면 무중력처럼 둥실 높이 점프합니다!');
        } else {
          bridge.showToast(`🎈 풍선 ${cur.length}개 장착! (3개 모으면 둥실둥실 점프 가능 · Space바 점프)`);
        }
      }
      bridge.playSfx('switch');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'balloon_stack', role: meRole, stack: balloonStacks[meRole] });
      return;
    }

    if (actionId === 'picnic_basket') {
      bridge.setActivity('eat');
      bridge.spawnParticles(0.17, 0.38, ['🥪', '🍓', '🧃', '💗'], 10, 0.06);
      bridge.sendSpeechBubble('🧺 벚꽃 호숫가에서 먹는 피크닉 도시락 꿀맛이다 ♥', false, false);
      bridge.boostLove(8);
      return;
    }

    if (actionId === 'feed_ducks') {
      feedLakeDucksAt(0.66, 0.20, true);
      bridge.sendSpeechBubble('🦆 오리 가족들아 이리 와~ 빵조각 던져줬어! (호수 물을 직접 클릭해도 오리가 와요!)', false, false);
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
      const tableSpots = [{ u: 0.068, v: 0.728 }, { u: 0.825, v: 0.415 }, { u: 0.922, v: 0.730 }];
      let nearest = tableSpots[0], bestD = Infinity;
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
      bridge.playSfx('love');
      bridge.sendSpeechBubble(COUPLE_QCARDS[Math.floor(Math.random() * COUPLE_QCARDS.length)], false, false);
      return;
    }

    if (actionId === 'cafe_bgm') {
      window.CoupleMusic?.selectTrack?.('lofi_cafe');
      bridge.showToast('☕ 포근한 카페 로파이 BGM을 켰어요');
      return;
    }

    if (actionId === 'open_boardgames') { window.CoupleArcade?.open?.('gomoku'); return; }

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
      bridge.playSfx('love');
      bridge.sendSpeechBubble(BOARD_MISSIONS[Math.floor(Math.random() * BOARD_MISSIONS.length)], false, false);
      return;
    }

    if (actionId === 'order_snack') {
      bridge.setActivity('eat');
      bridge.sendSpeechBubble('🥤 자몽에이드랑 치즈 나초 시켰어! 보드게임 하면서 먹자 ♥', false, false);
      return;
    }
  }

  // ==========================================================================
  // TRAVEL, WORLD MAP & 4-CUT PHOTO BOOTH UI
  // ==========================================================================
  function switchToVenue(venueId, fromRemote = false, moveBoth = travelTogether) {
    if (!VENUE_DEFS[venueId]) return;
    const prevVenue = currentVenue;
    currentVenue = venueId;
    const def = getDef(venueId);

    targetZoom = def.isWide ? def.defaultZoom : 1.0;
    camZoom = targetZoom;
    ridingFerrisUntil.girl = 0; ridingFerrisUntil.boy = 0;
    ridingCarouselUntil.girl = 0; ridingCarouselUntil.boy = 0;
    starGame.active = false;

    const chars = bridge.getCharacters();
    const myRole = bridge.getMyRole();
    const partnerRole = myRole === 'girl' ? 'boy' : 'girl';

    const resetChar = (ch, role) => {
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
        ch.u = sp.u; ch.v = sp.v;
      }
      ch.targetU = ch.u; ch.targetV = ch.v;
      camU = chars[myRole].u; camV = chars[myRole].v;
    };

    resetChar(chars[myRole], myRole);
    if (moveBoth || fromRemote || !bridge.isPartnerOnline()) {
      resetChar(chars[partnerRole], partnerRole);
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
      const extraHint = venueId === 'rink'
        ? ' ⛸️ 스케이트를 신어 속도가 빨라졌어요! (Shift: 부스터 / Space: 스핀점프)'
        : (venueId === 'aquarium' ? ' 🐠 수조 유리를 클릭해 물고기들에게 직접 먹이를 줘보세요!' : '');
      bridge.showToast(`${def.icon} [${def.name}](으)로 이동했어요!${extraHint}`);

      bridge.sendPacket({ kind: 'venue_travel', venueId, moveBoth, actorName: names[myRole] });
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

    const mapBtn = document.createElement('button');
    mapBtn.type = 'button';
    mapBtn.className = 'venue-bar-chip is-venue-title';
    mapBtn.textContent = `${def.icon} ${def.shortName} ▾`;
    mapBtn.addEventListener('click', openWorldMapDialog);
    bar.appendChild(mapBtn);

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
      bridge.showToast(handInHand ? '🤝 두 손을 꼭 잡았어요! 클릭이나 방향키(WASD)로 나란히 함께 이동합니다 ♥' : '손잡기 모드를 해제했어요');
    });
    bar.appendChild(handBtn);

    (def.quickActions || []).forEach(qa => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isBoostChip = qa.id === 'skate_boost' || qa.id === 'sprint_boost';
      const activeBoost = isBoostChip && isRoleSpeedBoosted(bridge?.getMyRole?.() || 'girl');
      btn.className = 'venue-bar-chip' + (activeBoost ? ' active-rose' : '');
      btn.textContent = qa.label;
      btn.addEventListener('click', () => runVenueAction(qa.id));
      bar.appendChild(btn);
    });

    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'venue-bar-chip';
    camBtn.textContent = cameraFollow ? '🔭 한눈에' : '🎥 캐릭터 추적';
    camBtn.addEventListener('click', () => {
      cameraFollow = !cameraFollow;
      targetZoom = cameraFollow ? def.defaultZoom : 1.0;
      bridge.playSfx('switch');
      renderVenueActionBarUI();
    });
    bar.appendChild(camBtn);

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

  function renderFourCutPhotoStrip() {
    const cvs = document.getElementById('photobooth-canvas');
    if (!cvs || !bridge) return;
    const pCtx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    const def = getDef();
    const bgImg = getImg(def.img || def.thumb);
    const names = bridge.getNames();
    const dday = bridge.getDdayText();

    pCtx.fillStyle = photoFrameColor;
    pCtx.fillRect(0, 0, W, H);

    const isDarkFrame = photoFrameColor === '#1e293b' || photoFrameColor === '#111827';
    const textCol = isDarkFrame ? '#f8fafc' : '#191f28';
    const subCol = isDarkFrame ? '#94a3b8' : '#64748b';

    const poseSets = [
      [
        { g: 'emote_love',  b: 'emote_love' },
        { g: 'emote_kiss',  b: 'emote_love' },
        { g: 'emote_laugh', b: 'emote_laugh' },
        { couple: 'hug' }
      ],
      [
        { g: 'emote_kiss',  b: 'emote_kiss' },
        { g: 'emote_pout',  b: 'emote_cry' },
        { couple: 'pat' },
        { couple: 'shower' }
      ]
    ];
    const activeSet = poseSets[photoPoseSeed % poseSets.length];

    const padX = 22, topY = 26, gap = 14;
    const cellW = (W - padX * 2 - gap) / 2;
    const cellH = 232;

    activeSet.forEach((cut, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const cx = padX + col * (cellW + gap);
      const cy = topY + row * (cellH + gap);

      pCtx.save();
      pCtx.beginPath();
      pCtx.roundRect(cx, cy, cellW, cellH, 10);
      pCtx.clip();

      pCtx.fillStyle = '#fff1f5';
      pCtx.fillRect(cx, cy, cellW, cellH);
      if (isImgReady(bgImg)) {
        pCtx.globalAlpha = 0.84;
        const scale = Math.max(cellW / bgImg.naturalWidth, cellH / bgImg.naturalHeight);
        const dw = bgImg.naturalWidth * scale;
        const dh = bgImg.naturalHeight * scale;
        pCtx.drawImage(bgImg, cx + (cellW - dw) * 0.5, cy + (cellH - dh) * 0.35, dw, dh);
        pCtx.globalAlpha = 1;
      }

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
  // PUBLIC API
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

      // Shift Key Boost & Spacebar Jump / Spin-Jump!
      window.addEventListener('keydown', e => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) return;
        if (e.key === 'Shift') {
          shiftHeld = true;
        } else if (e.code === 'Space') {
          e.preventDefault();
          triggerCharacterJump();
        }
      });
      window.addEventListener('keyup', e => {
        if (e.key === 'Shift') shiftHeld = false;
      });

      const canvas = document.getElementById('room-canvas');
      canvas?.addEventListener('wheel', e => {
        if (currentVenue === 'home') return;
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.12 : 0.12;
        targetZoom = Math.max(1.0, Math.min(1.88, targetZoom + delta));
        cameraFollow = targetZoom > 1.04;
        renderVenueActionBarUI();
      }, { passive: false });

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

    getCurrentVenue: () => currentVenue,
    getDef,
    isHome: () => currentVenue === 'home',
    isHandInHand: () => handInHand && currentVenue !== 'home',
    isRoleSpeedBoosted,
    getMovementSpeedForRole,
    getCharacterRideOverrideUV,
    disembarkRide(role) {
      const now = Date.now();
      const wasFerris = now < (ridingFerrisUntil[role] || 0);
      const wasCarousel = now < (ridingCarouselUntil[role] || 0);
      if (!wasFerris && !wasCarousel) return false;
      ridingFerrisUntil[role] = 0;
      ridingCarouselUntil[role] = 0;
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: wasFerris ? 'ferris_ride' : 'carousel_ride', role, both: false, until: 0 });
      return true;
    },
    drawEquippedIceSkates,
    handleStageBackgroundClick,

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
      let best = null, bestD = Infinity;
      (def.hotspots || []).forEach(sp => {
        const d = Math.hypot(u - sp.hitU, v - sp.hitV);
        if (d <= (sp.hitR || 0.06) && d < bestD) { bestD = d; best = sp; }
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
        const partner = chars[myRole === 'girl' ? 'boy' : 'girl'];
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
        if (spot.walkU && spot.walkV) bridge.walkToFloorPoint(spot.walkU, spot.walkV);
        runVenueAction(spot.action);
        return true;
      }
      return false;
    },

    serializeMeta() {
      return { currentVenue, handInHand };
    },

    applyRemoteMeta(meta) {
      if (!meta || typeof meta !== 'object') return;
      if (typeof meta.handInHand === 'boolean') handInHand = meta.handInHand;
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
          bridge?.showToast?.(`🗺️ ${pkt.actorName || '연인'}님이 [${def.name}](으)로 이동했어요`);
        }
      } else if (pkt.kind === 'venue_hand') {
        handInHand = Boolean(pkt.active);
        renderVenueActionBarUI();
      } else if (pkt.kind === 'venue_star_sync') {
        starGame.active = Date.now() < (pkt.endsAt || 0);
        starGame.endsAt = pkt.endsAt || 0;
        starGame.score = pkt.score || 0;
        if (Array.isArray(pkt.stars)) starGame.stars = pkt.stars;
      } else if (pkt.kind === 'venue_fx') {
        if (pkt.fx === 'fireworks') triggerLaunchFireworks(false);
        else if (pkt.fx === 'wish_coin') {
          if (typeof pkt.u0 === 'number') {
            coinArcs.push({ u0: pkt.u0, v0: pkt.v0, u1: 0.50, v1: 0.41, bornAt: performance.now() });
          }
          setTimeout(() => {
            fountainWish = { text: pkt.text || '', expiresAt: Date.now() + 8500 };
            bridge?.spawnParticles?.(0.50, 0.42, ['🪙', '💦', '✨'], 10, 0.07);
          }, 600);
        } else if (pkt.fx === 'spin_jump' && pkt.role) {
          spinJumps[pkt.role] = performance.now();
        } else if (pkt.fx === 'jump' && pkt.role) {
          const ch = bridge?.getCharacters?.()?.[pkt.role];
          if (ch) ch.hopVel = pkt.vel || 0.0052;
        } else if (pkt.fx === 'boost' && pkt.role) {
          boostUntil[pkt.role] = Date.now() + 5500;
        } else if (pkt.fx === 'aqua_food') {
          dropAquariumFood(pkt.u, pkt.v, false);
        } else if (pkt.fx === 'lake_crumb') {
          feedLakeDucksAt(pkt.u, pkt.v, false);
        } else if (pkt.fx === 'jelly_color') {
          jellyColorIdx = pkt.idx || 0;
        } else if (pkt.fx === 'fish_heart_show') {
          fishHeartUntil = Date.now() + 10000;
        } else if (pkt.fx === 'ferris_ride') {
          if (pkt.until > 0) ridingCarouselUntil[pkt.role] = 0;
          ridingFerrisUntil[pkt.role] = pkt.until;
          if (pkt.both) {
            if (pkt.until > 0) { ridingCarouselUntil.girl = 0; ridingCarouselUntil.boy = 0; }
            ridingFerrisUntil.girl = pkt.until;
            ridingFerrisUntil.boy = pkt.until;
          }
        } else if (pkt.fx === 'carousel_ride') {
          if (pkt.until > 0) ridingFerrisUntil[pkt.role] = 0;
          ridingCarouselUntil[pkt.role] = pkt.until;
          if (pkt.both) {
            if (pkt.until > 0) { ridingFerrisUntil.girl = 0; ridingFerrisUntil.boy = 0; }
            ridingCarouselUntil.girl = pkt.until;
            ridingCarouselUntil.boy = pkt.until;
          }
        } else if (pkt.fx === 'balloon_stack' && pkt.role) {
          balloonStacks[pkt.role] = Array.isArray(pkt.stack) ? pkt.stack : [];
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
