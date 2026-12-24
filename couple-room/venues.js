/* ==========================================================================
   Couple Date World & Open-World Plaza Engine (venues.js v11)
   - Central Open-World Town Plaza (중앙 데이트 광장) + 7 HD Date Venues:
     1. ⛸️ 겨울 별빛 스케이트장 (Equipped Ice Skates, 2.6x Turbo Booster, Blade Trails, Star Relay)
     2. 🐠 심해 파노라마 아쿠아리움 (12 Animated Marine Species, 5-Pane Mullion Clipping,
        🤿 Snorkel & Dive Mask Underwater Tank Swimming + Ride Whale Shark/Dolphin/Manta/Turtle!)
     3. 🎡 별빛 테마파크 놀이동산 (5 High-Detail Illustrated Rides: Rotating Ferris Wheel w/
        Translucent Glass Cabin Boarding, Royal Illustrated Carousel Horses, Swinging Viking
        Pirate Ship, Spinning Strawberry Teacups, & Romantic Sky Hot-Air Balloon!)
     4. 🦁 사파리 & 힐링 동물원 (Live Animated Giraffe, Water-Spraying Baby Elephant,
        Bamboo-Munching Panda, Yuzu Hot-Spring Soaking Capybara, Penguins & Flamingos!)
     5. 🌳 벚꽃 호수공원 산책로 (Swimming Duck Family, Click-on-Lake Feeding, Picnic & Breeze)
     6. ☕ 햇살 디저트 & 테라스 카페 (Swaying Sunbeams, Table Coffee/Cake Orders, Couple Q-Cards)
     7. 🎲 커플 보드게임 카페 (Pulsing Neon Sign, 3D Dice, Truth/Love Cards, 6 Multiplayer Games)
   ========================================================================== */

(() => {
  'use strict';

  // Exact 5 Glass Window Panes of venue_aquarium.jpg (4 dark steel mullions occlude everything between panes!)
  const AQUARIUM_PANES = [
    [{ u: 0.0521, v: 0.0085 }, { u: 0.2528, v: 0.0882 }, { u: 0.2528, v: 0.6290 }, { u: 0.0521, v: 0.6770 }],
    [{ u: 0.2750, v: 0.0970 }, { u: 0.4535, v: 0.1465 }, { u: 0.4535, v: 0.6010 }, { u: 0.2750, v: 0.6250 }],
    [{ u: 0.4712, v: 0.1510 }, { u: 0.6222, v: 0.1810 }, { u: 0.6222, v: 0.5850 }, { u: 0.4712, v: 0.5990 }],
    [{ u: 0.6382, v: 0.1845 }, { u: 0.7760, v: 0.2005 }, { u: 0.7760, v: 0.5765 }, { u: 0.6382, v: 0.5835 }],
    [{ u: 0.7931, v: 0.2025 }, { u: 0.9337, v: 0.2125 }, { u: 0.9337, v: 0.5720 }, { u: 0.7931, v: 0.5760 }]
  ];

  const FERRIS_HUB = { u: 0.304, v: 0.194 };
  const CAROUSEL_STAGE = { u: 0.500, v: 0.448, rxU: 0.102, ryV: 0.026 };
  const VIKING_PIVOT = { u: 0.168, v: 0.136 };
  const TEACUP_STAGE = { u: 0.736, v: 0.652, rxU: 0.068, ryV: 0.023 };

  const ASSET_PORTAL_PEDESTAL = 'assets/portal_pedestal.png?v=17';
  const ASSET_FERRIS_RIM      = 'assets/ride_ferris_rim.png?v=17';
  const ASSET_FERRIS_CABIN    = 'assets/ride_ferris_cabin.png?v=17';
  const ASSET_HORSE_WHITE     = 'assets/ride_horse_white.png?v=17';
  const ASSET_HORSE_PINK      = 'assets/ride_horse_pink.png?v=17';
  const ASSET_TEACUP_DECK     = 'assets/ride_teacup_deck.png?v=17';
  const ASSET_RUDOLPH_SLEIGH  = 'assets/xmas_rudolph_sleigh.png?v=26';

  const VENUE_DEFS = {
    home: {
      id: 'home',
      icon: '🏠',
      name: '우리만의 아늑한 방',
      shortName: '우리 방',
      desc: '침대·게이밍PC·TV 미니게임·도화지·노란 무드등이 있는 아지트',
      tag: '홈 아지트',
      thumb: 'assets/room_iso.png',
      isWide: false
    },
    plaza: {
      id: 'plaza',
      icon: '⛲',
      name: '중앙 데이트 광장',
      shortName: '데이트 광장',
      desc: '물줄기가 솟구치는 분수대와 비둘기·파랑새 광장! 44곳의 데이트 명소로 이어지는 오픈월드 허브',
      tag: '오픈월드 광장 허브',
      img: 'assets/venue_plaza.jpg',
      isWide: true,
      defaultZoom: 1.46,
      charScale: 0.195,
      spawnGirl: { u: 0.46, v: 0.63 },
      spawnBoy:  { u: 0.54, v: 0.63 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.20, maxV: 0.94 },
      hotspots: [
        { id: 'portal_xmastree',    label: '🌟 해피빌 로열 크리스마스 대형 트리 광장 입장!', hitU: 0.503, hitV: 0.215, hitR: 0.060, portalTo: 'xmastree', badge: '🎄 대형 트리광장' },
        { id: 'portal_cafe',        label: '☕ 감성 테라스 카페로 들어가기',        hitU: 0.114, hitV: 0.342, hitR: 0.058, portalTo: 'cafe',        badge: '☕ 감성 카페' },
        { id: 'portal_zoo',         label: '🦁 사파리 & 힐링 동물원 입장',         hitU: 0.302, hitV: 0.295, hitR: 0.056, portalTo: 'zoo',         badge: '🦁 사파리 동물원' },
        { id: 'portal_park',        label: '🌳 벚꽃 호수공원으로 산책 가기',       hitU: 0.442, hitV: 0.238, hitR: 0.056, portalTo: 'park',        badge: '🌳 호수공원' },
        { id: 'portal_onsen',       label: '♨️ 별빛 노천 온천 료칸으로 입장',      hitU: 0.565, hitV: 0.238, hitR: 0.056, portalTo: 'onsen',       badge: '♨️ 노천 온천' },
        { id: 'portal_boardcafe',   label: '🎲 보드게임 카페로 들어가기',           hitU: 0.666, hitV: 0.295, hitR: 0.058, portalTo: 'boardcafe',   badge: '🎲 보드게임 카페' },
        { id: 'portal_hotel',       label: '🏨 스카이뷰 호캉스 호텔 스위트 입장',   hitU: 0.796, hitV: 0.322, hitR: 0.058, portalTo: 'hotel',       badge: '🏨 스카이뷰 호텔' },
        { id: 'portal_aquarium',    label: '🐠 심해 아쿠아리움으로 입장',          hitU: 0.886, hitV: 0.362, hitR: 0.058, portalTo: 'aquarium',    badge: '🐠 아쿠아리움' },
        { id: 'portal_amusement',   label: '🎡 별빛 놀이동산으로 입장',            hitU: 0.088, hitV: 0.585, hitR: 0.060, portalTo: 'amusement',   badge: '🎡 놀이동산' },
        { id: 'portal_pool',        label: '🏊 트로피컬 리조트 수영장 입장',       hitU: 0.088, hitV: 0.740, hitR: 0.060, portalTo: 'pool',        badge: '🏊 리조트 수영장' },
        { id: 'portal_rink',        label: '⛸️ 겨울 스케이트장으로 입장',          hitU: 0.912, hitV: 0.585, hitR: 0.060, portalTo: 'rink',        badge: '⛸️ 스케이트장' },
        { id: 'portal_cinema',      label: '🎬 루프탑 별빛 야외 시네마 입장',      hitU: 0.912, hitV: 0.740, hitR: 0.060, portalTo: 'cinema',      badge: '🎬 루프탑 시네마' },
        { id: 'portal_yacht',       label: '🛥️ 선셋 프라이빗 요트 크루즈 승선',   hitU: 0.135, hitV: 0.885, hitR: 0.062, portalTo: 'yacht',       badge: '🛥️ 선셋 요트' },
        { id: 'portal_beach',       label: '🏖️ 노을빛 오션뷰 해변으로 이동',       hitU: 0.310, hitV: 0.908, hitR: 0.062, portalTo: 'beach',       badge: '🏖️ 노을 해변' },
        { id: 'portal_home',        label: '🏠 우리 방으로 돌아가기',              hitU: 0.500, hitV: 0.920, hitR: 0.068, portalTo: 'home',        badge: '🏠 우리 방 귀가' },
        { id: 'portal_camping',     label: '⛺ 별빛 감성 글램핑 캠핑장 입장',      hitU: 0.690, hitV: 0.908, hitR: 0.062, portalTo: 'camping',     badge: '⛺ 별빛 글램핑' },
        { id: 'portal_nightmarket', label: '🏮 소원풍등 야시장 & 축제 거리 입장',   hitU: 0.865, hitV: 0.885, hitR: 0.062, portalTo: 'nightmarket', badge: '🏮 소원풍등 야시장' },
        { id: 'plaza_fountain',     label: '🪙 분수대에 행운의 동전 던지기',       hitU: 0.500, hitV: 0.435, hitR: 0.088, walkU: 0.500, walkV: 0.548, action: 'wish_coin' },
        { id: 'plaza_photo',        label: '📸 네컷 포토부스 커플 인생네컷 촬영',   hitU: 0.220, hitV: 0.305, hitR: 0.062, walkU: 0.222, walkV: 0.362, action: 'photobooth' },
        { id: 'plaza_crepe',        label: '🍓 민트 디저트카트 딸기 크레페 & 솜사탕', hitU: 0.372, hitV: 0.260, hitR: 0.058, walkU: 0.372, walkV: 0.325, action: 'crepe' },
        { id: 'plaza_bench_l',      label: '🪑 광장 왼쪽 나무 벤치 앉기',          hitU: 0.105, hitV: 0.452, hitR: 0.054, seats: [{ u: 0.084, v: 0.464, pose: 'sit_chair', facing: 1 }, { u: 0.128, v: 0.445, pose: 'sit_chair', facing: 1 }] },
        { id: 'plaza_bench_r',      label: '🪑 광장 오른쪽 나무 벤치 앉기',        hitU: 0.895, hitV: 0.452, hitR: 0.054, seats: [{ u: 0.872, v: 0.445, pose: 'sit_chair', facing: -1 }, { u: 0.916, v: 0.464, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'feed_plaza_birds', label: '🕊️ 광장 새 모이주기' },
        { id: 'wish_coin',        label: '🪙 분수대 소원동전' },
        { id: 'crepe',            label: '🍓 크레페 & 솜사탕' },
        { id: 'sprint_boost',     label: '👟 전력 달리기 (Shift)' },
        { id: 'photobooth',       label: '📸 광장 인생네컷' }
      ]
    },
    rink: {
      id: 'rink',
      icon: '⛸️',
      name: '겨울 별빛 아이스 스케이트장',
      shortName: '스케이트장',
      desc: '스케이트 부츠를 신고 1.6~2.6배 초고속 빙판 질주! 스핀점프와 25초 별빛 레이스를 즐겨요',
      tag: '스케이트 부스터 & 별빛게임',
      img: 'assets/venue_rink.jpg',
      isWide: true,
      defaultZoom: 1.40,
      charScale: 0.195,
      spawnGirl: { u: 0.46, v: 0.64 },
      spawnBoy:  { u: 0.55, v: 0.64 },
      bounds: { minU: 0.12, maxU: 0.89, minV: 0.35, maxV: 0.91 },
      hotspots: [
        { id: 'rink_cocoa', label: '☕ 오두막 따뜻한 핫초코 마시기', hitU: 0.340, hitV: 0.240, hitR: 0.065, walkU: 0.365, walkV: 0.360, action: 'hot_cocoa' },
        { id: 'rink_bench', label: '🪑 링크장 나무 벤치 쉬기',       hitU: 0.162, hitV: 0.355, hitR: 0.058, seats: [{ u: 0.145, v: 0.368, pose: 'sit_chair', facing: 1 }, { u: 0.184, v: 0.355, pose: 'sit_chair', facing: 1 }] }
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
      desc: '12종 고화질 해양생물이 헤엄치는 대형 수조! 잠수경만 끼고 직접 수조에 들어가 고래상어·돌고래를 타보세요!',
      tag: '잠수경 수조 입수 & 어종 탑승',
      img: 'assets/venue_aquarium.jpg?v=11',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.195,
      spawnGirl: { u: 0.46, v: 0.76 },
      spawnBoy:  { u: 0.56, v: 0.76 },
      bounds: { minU: 0.07, maxU: 0.93, minV: 0.65, maxV: 0.94 },
      hotspots: [
        { id: 'aqua_dive_ladder', label: '🤿 잠수경 끼고 수조 속으로 다이빙 입수!', hitU: 0.145, hitV: 0.655, hitR: 0.070, walkU: 0.165, walkV: 0.668, action: 'toggle_tank_dive' },
        { id: 'aqua_bench_l',     label: '🪑 왼쪽 수조 관람 벤치 앉기',             hitU: 0.400, hitV: 0.668, hitR: 0.068, seats: [{ u: 0.368, v: 0.675, pose: 'sit_chair', facing: 1 }, { u: 0.432, v: 0.665, pose: 'sit_chair', facing: -1 }] },
        { id: 'aqua_bench_r',     label: '🪑 오른쪽 수조 관람 벤치 앉기',           hitU: 0.740, hitV: 0.625, hitR: 0.065, seats: [{ u: 0.712, v: 0.630, pose: 'sit_chair', facing: 1 }, { u: 0.766, v: 0.624, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'toggle_tank_dive', label: '🤿 잠수경 수조 입수!' },
        { id: 'ride_sea_animal',  label: '🐬 수조 물고기 타기' },
        { id: 'feed_tank_center', label: '🍤 수조 먹이주기' },
        { id: 'fish_heart_show',  label: '💛 물고기 하트 군무' },
        { id: 'jelly_color',      label: '🪼 해파리 네온조명' }
      ]
    },
    amusement: {
      id: 'amusement',
      icon: '🎡',
      name: '별빛 테마파크 놀이동산',
      shortName: '놀이동산',
      desc: '고화질 대관람차·황금 회전목마·스릴 바이킹·딸기 회전찻잔·하늘 열기구 5종에 직접 탑승해요!',
      tag: '5대 고퀄 놀이기구 실제 탑승',
      img: 'assets/venue_amusement.jpg?v=11',
      isWide: true,
      defaultZoom: 1.36,
      charScale: 0.190,
      spawnGirl: { u: 0.44, v: 0.74 },
      spawnBoy:  { u: 0.56, v: 0.74 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.48, maxV: 0.94 },
      hotspots: [
        { id: 'amuse_wheel',    label: '🎡 별빛 대관람차 VIP 하트 캐빈 탑승하기!', hitU: 0.304, hitV: 0.255, hitR: 0.105, walkU: 0.304, walkV: 0.488, action: 'ferris_ride' },
        { id: 'amuse_viking',   label: '🏴‍☠️ 스릴 만점 바이킹 함선 탑승하기!',     hitU: 0.168, hitV: 0.445, hitR: 0.095, walkU: 0.205, walkV: 0.535, action: 'viking_ride' },
        { id: 'amuse_carousel', label: '🎠 황금 오르골 회전목마 탑승하기!',        hitU: 0.500, hitV: 0.415, hitR: 0.115, walkU: 0.500, walkV: 0.560, action: 'carousel_ride' },
        { id: 'amuse_teacup',   label: '☕ 딸기 포슬린 회전찻잔 탑승하기!',        hitU: 0.736, hitV: 0.652, hitR: 0.095, walkU: 0.660, walkV: 0.690, action: 'teacup_ride' },
        { id: 'amuse_balloon',  label: '🎈 로맨틱 하늘 열기구 탑승하기!',          hitU: 0.680, hitV: 0.165, hitR: 0.105, walkU: 0.760, walkV: 0.520, action: 'sky_balloon_ride' },
        { id: 'amuse_churro',   label: '🎈 손풍선 달기 (부유 점프!) & 츄러스',     hitU: 0.835, hitV: 0.390, hitR: 0.080, walkU: 0.795, walkV: 0.520, action: 'balloon_churro' },
        { id: 'amuse_bench',    label: '🪑 가로등 나무 벤치 앉기',                 hitU: 0.875, hitV: 0.790, hitR: 0.065, seats: [{ u: 0.855, v: 0.782, pose: 'sit_chair', facing: -1 }, { u: 0.895, v: 0.805, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'ferris_ride',      label: '🎡 대관람차' },
        { id: 'carousel_ride',    label: '🎠 회전목마' },
        { id: 'viking_ride',      label: '🏴‍☠️ 바이킹' },
        { id: 'teacup_ride',      label: '☕ 회전찻잔' },
        { id: 'sky_balloon_ride', label: '🎈 하늘열기구' },
        { id: 'fireworks',        label: '🎆 불꽃놀이' }
      ]
    },
    zoo: {
      id: 'zoo',
      icon: '🦁',
      name: '사파리 & 힐링 동물원',
      shortName: '사파리 동물원',
      desc: '기린·아기코끼리 초원, 대나무 판다와 유자온천 카피바라, 폭포 펭귄·홍학 라군을 산책하며 먹이를 줘보세요!',
      tag: '신규 고퀄 동물원 & 먹이체험',
      img: 'assets/venue_zoo.jpg?v=11',
      isWide: true,
      defaultZoom: 1.35,
      charScale: 0.195,
      spawnGirl: { u: 0.42, v: 0.78 },
      spawnBoy:  { u: 0.52, v: 0.79 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.64, maxV: 0.93 },
      hotspots: [
        { id: 'zoo_bench_tl', label: '🪑 사바나 전망 나무 벤치 앉기', hitU: 0.175, hitV: 0.628, hitR: 0.062, seats: [{ u: 0.150, v: 0.642, pose: 'sit_chair', facing: 1 }, { u: 0.202, v: 0.648, pose: 'sit_chair', facing: -1 }] },
        { id: 'zoo_bench_bl', label: '🪑 꽃밭 산책로 벤치 앉기',      hitU: 0.190, hitV: 0.838, hitR: 0.065, seats: [{ u: 0.165, v: 0.835, pose: 'sit_chair', facing: 1 }, { u: 0.218, v: 0.850, pose: 'sit_chair', facing: -1 }] },
        { id: 'zoo_bench_r',  label: '🪑 폭포 라군 전망 벤치 앉기',   hitU: 0.772, hitV: 0.818, hitR: 0.068, seats: [{ u: 0.742, v: 0.816, pose: 'sit_chair', facing: 1 }, { u: 0.802, v: 0.826, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'zoo_feed_savanna', label: '🌿 기린·코끼리 먹이주기' },
        { id: 'zoo_feed_panda',   label: '🎋 판다·유자온천 카피바라' },
        { id: 'zoo_feed_lagoon',  label: '🐟 펭귄·홍학 간식주기' },
        { id: 'photobooth',       label: '📸 동물원 인생네컷' }
      ]
    },
    hotel: {
      id: 'hotel',
      icon: '🏨',
      name: '스카이뷰 호캉스 호텔 스위트',
      shortName: '호캉스 호텔',
      desc: '반짝이는 도심 야경 펜트하우스! 장미꽃잎 자쿠지 스파 입욕, 킹사이즈 호텔 침대, 샴페인 룸서비스를 즐겨요',
      tag: '야경 자쿠지 스파 & 호캉스',
      img: 'assets/venue_hotel.jpg?v=12',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.202,
      sleepTilt: -0.06,
      spawnGirl: { u: 0.43, v: 0.76 },
      spawnBoy:  { u: 0.53, v: 0.76 },
      bounds: { minU: 0.12, maxU: 0.94, minV: 0.52, maxV: 0.94 },
      hotspots: [
        { id: 'hotel_jacuzzi',      label: '🛁 야경 장미꽃잎 자쿠지 스파 입욕하기!',       hitU: 0.208, hitV: 0.545, hitR: 0.105, walkU: 0.265, walkV: 0.625, action: 'toggle_jacuzzi' },
        { id: 'hotel_pillow_fight', label: '🪶 호텔 구스다운 베개더미 · 커플 베개싸움 시작!', hitU: 0.515, hitV: 0.595, hitR: 0.075, action: 'toggle_venue_battle' },
        { id: 'hotel_bed',          label: '🛏️ 킹사이즈 호텔 침대에 마주 앉기',           hitU: 0.625, hitV: 0.510, hitR: 0.102, seats: [{ u: 0.585, v: 0.525, pose: 'sit_bed_1', facing: 1 }, { u: 0.662, v: 0.540, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'hotel_dining',       label: '🥂 캔들라이트 라운지 체어 착석',               hitU: 0.895, hitV: 0.745, hitR: 0.095, seats: [{ u: 0.792, v: 0.715, pose: 'sit_chair', facing: 1 }, { u: 0.918, v: 0.748, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'toggle_jacuzzi',  label: '🛁 자쿠지 스파 입욕' },
        { id: 'hotel_bed_sleep', label: '🛌 호텔 침대 눕기' },
        { id: 'hotel_champagne', label: '🥂 샴페인 & 룸서비스' },
        { id: 'hotel_roses',     label: '🌹 로맨틱 장미꽃비' },
        { id: 'photobooth',      label: '📸 호캉스 인생네컷' }
      ]
    },
    pool: {
      id: 'pool',
      icon: '🏊',
      name: '트로피컬 리조트 인피니티 수영장',
      shortName: '리조트 수영장',
      desc: '에메랄드빛 수영장 물속에 직접 들어가 튜브를 끼고 수영해요! 워터슬라이드와 물장구 대결, 티키바 칵테일까지!',
      tag: '실제 물속 수영·튜브 & 슬라이드',
      img: 'assets/venue_pool.jpg?v=12',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.196,
      sleepTilt: -0.32,
      spawnGirl: { u: 0.44, v: 0.87 },
      spawnBoy:  { u: 0.56, v: 0.87 },
      bounds: { minU: 0.08, maxU: 0.92, minV: 0.44, maxV: 0.94 },
      hotspots: [
        { id: 'pool_slide',         label: '🛝 핑크 워터슬라이드 타고 풍덩 입수!',           hitU: 0.695, hitV: 0.475, hitR: 0.082, walkU: 0.715, walkV: 0.505, action: 'pool_waterslide' },
        { id: 'pool_watergun_rack', label: '🔫 워터건 보급함 · 실시간 커플 물총 서바이벌 시작!', hitU: 0.355, hitV: 0.865, hitR: 0.075, action: 'toggle_venue_battle' },
        { id: 'pool_sunbeds',       label: '🏖️ 파라솔 스트라이프 썬베드 휴식',               hitU: 0.155, hitV: 0.555, hitR: 0.085, seats: [{ u: 0.178, v: 0.525, pose: 'sit_bed_1', facing: 1 }, { u: 0.122, v: 0.592, pose: 'sit_bed_2', facing: 1 }] },
        { id: 'pool_tikibar',       label: '🍹 트로피컬 티키바 생과일 칵테일 주문',           hitU: 0.848, hitV: 0.545, hitR: 0.085, walkU: 0.815, walkV: 0.625, action: 'pool_cocktail' }
      ],
      quickActions: [
        { id: 'pool_jump_in',    label: '🏊 수영장 풍덩 입수!' },
        { id: 'pool_cycle_tube', label: '🦩 커플 튜브 끼기' },
        { id: 'pool_waterslide', label: '🛝 워터슬라이드!' },
        { id: 'pool_splash',     label: '💦 물장구 어택' },
        { id: 'pool_cocktail',   label: '🍹 트로피컬 칵테일' }
      ]
    },
    park: {
      id: 'park',
      icon: '🌳',
      name: '벚꽃 호수공원 산책로',
      shortName: '공원 산책',
      desc: '하트 백조 오리배를 타고 호수 위를 자유롭게 유람하고, 오리 가족 먹이주기와 벚꽃 산책을 즐겨요',
      tag: '백조 오리배 운항 & 호수 산책',
      img: 'assets/venue_park.jpg',
      isWide: true,
      defaultZoom: 1.50,
      charScale: 0.195,
      spawnGirl: { u: 0.48, v: 0.66 },
      spawnBoy:  { u: 0.58, v: 0.66 },
      bounds: { minU: 0.06, maxU: 0.95, minV: 0.32, maxV: 0.94 },
      hotspots: [
        { id: 'park_boat_dock', label: '🦢 호수 하트 백조 오리배 승선하기! (물 위 자유 조종)', hitU: 0.585, hitV: 0.305, hitR: 0.078, walkU: 0.560, walkV: 0.340, action: 'boat_toggle' },
        { id: 'park_picnic', label: '🧺 체크 피크닉 돗자리에 마주 앉기', hitU: 0.168, hitV: 0.388, hitR: 0.072, seats: [{ u: 0.142, v: 0.395, pose: 'sit_bed_1', facing: 1 }, { u: 0.198, v: 0.386, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'park_bench',  label: '🪑 벚꽃 나무 아래 벤치 앉기',       hitU: 0.338, hitV: 0.422, hitR: 0.058, seats: [{ u: 0.320, v: 0.436, pose: 'sit_chair', facing: 1 }, { u: 0.358, v: 0.418, pose: 'sit_chair', facing: 1 }] }
      ],
      quickActions: [
        { id: 'boat_toggle',   label: '🦢 호수 오리배 타기!' },
        { id: 'feed_ducks',    label: '🦆 호수 오리 먹이주기' },
        { id: 'picnic_basket', label: '🧺 도시락 피크닉' },
        { id: 'petal_breeze',  label: '🌸 벚꽃바람' },
        { id: 'sprint_boost',  label: '👟 산책 달리기' }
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
      bounds: { minU: 0.05, maxU: 0.95, minV: 0.39, maxV: 0.93 },
      hotspots: [
        { id: 'cafe_counter', label: '🍰 커피 & 수제 케이크 주문하기', hitU: 0.370, hitV: 0.335, hitR: 0.080, walkU: 0.385, walkV: 0.455, action: 'order_cafe' },
        { id: 'cafe_table_l', label: '🪑 왼쪽 창가 원형 테이블 마주 앉기', hitU: 0.072, hitV: 0.745, hitR: 0.078, tableU: 0.074, tableV: 0.740, seats: [{ u: 0.048, v: 0.815, pose: 'sit_chair', facing: 1 }, { u: 0.102, v: 0.695, pose: 'sit_chair', facing: -1 }] },
        { id: 'cafe_table_r1',label: '🪑 테라스 햇살 테이블 마주 앉기',    hitU: 0.825, hitV: 0.435, hitR: 0.070, tableU: 0.825, tableV: 0.434, seats: [{ u: 0.798, v: 0.405, pose: 'sit_chair', facing: 1 }, { u: 0.852, v: 0.485, pose: 'sit_chair', facing: -1 }] },
        { id: 'cafe_table_r2',label: '🪑 오른쪽 창가 테이블 마주 앉기',    hitU: 0.920, hitV: 0.750, hitR: 0.078, tableU: 0.922, tableV: 0.742, seats: [{ u: 0.892, v: 0.692, pose: 'sit_chair', facing: 1 }, { u: 0.946, v: 0.822, pose: 'sit_chair', facing: -1 }] }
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
      desc: '네온사인이 빛나는 보드게임 테이블에 마주 앉아 주사위·진실카드·7종 실시간 대결을 펼쳐요',
      tag: '주사위·미션·7종 보드게임',
      img: 'assets/venue_boardcafe.jpg',
      isWide: true,
      defaultZoom: 1.30,
      charScale: 0.205,
      spawnGirl: { u: 0.44, v: 0.68 },
      spawnBoy:  { u: 0.56, v: 0.68 },
      bounds: { minU: 0.14, maxU: 0.86, minV: 0.49, maxV: 0.93 },
      hotspots: [
        { id: 'bc_shelf',   label: '📚 보드게임 골라 바로 시작하기',     hitU: 0.385, hitV: 0.350, hitR: 0.085, walkU: 0.400, walkV: 0.510, action: 'open_boardgames' },
        { id: 'bc_counter', label: '🥤 에이드 & 나초 스낵 주문',          hitU: 0.645, hitV: 0.415, hitR: 0.070, walkU: 0.635, walkV: 0.515, action: 'order_snack' },
        { id: 'bc_table_l', label: '🪑 왼쪽 보드게임 테이블 마주 앉기',   hitU: 0.252, hitV: 0.645, hitR: 0.088, tableU: 0.252, tableV: 0.635, seats: [{ u: 0.162, v: 0.652, pose: 'sit_chair', facing: 1 }, { u: 0.342, v: 0.662, pose: 'sit_chair', facing: -1 }] },
        { id: 'bc_table_r', label: '🪑 오른쪽 보드게임 테이블 마주 앉기', hitU: 0.748, hitV: 0.645, hitR: 0.088, tableU: 0.748, tableV: 0.635, seats: [{ u: 0.655, v: 0.662, pose: 'sit_chair', facing: 1 }, { u: 0.838, v: 0.652, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'open_boardgames', label: '🎮 7종 보드·미니게임' },
        { id: 'roll_dice',       label: '🎲 주사위 굴리기' },
        { id: 'mission_card',    label: '🃏 커플 미션·진실카드' },
        { id: 'order_snack',     label: '🥤 나초 & 에이드' }
      ]
    },
    beach: {
      id: 'beach',
      icon: '🏖️',
      name: '노을빛 오션뷰 해변 & 불꽃놀이',
      shortName: '오션뷰 해변',
      desc: '밀려오는 에메랄드 파도에 발을 담그고, 해변 모닥불 마시멜로 불멍과 밤바다 불꽃놀이를 즐겨요!',
      tag: '신규 노을 해변 · 파도 입수 & 불멍',
      img: 'assets/venue_beach.jpg?v=13',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.194,
      sleepTilt: -0.32,
      spawnGirl: { u: 0.43, v: 0.74 },
      spawnBoy:  { u: 0.52, v: 0.74 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.34, maxV: 0.93 },
      hotspots: [
        { id: 'beach_sunbeds', label: '🏖️ 파라솔 스트라이프 해변 썬베드 휴식', hitU: 0.205, hitV: 0.705, hitR: 0.095, seats: [{ u: 0.155, v: 0.735, pose: 'sit_bed_1', facing: -1 }, { u: 0.252, v: 0.678, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'beach_bonfire', label: '🔥 해변 통나무 모닥불 불멍 & 마시멜로', hitU: 0.680, hitV: 0.675, hitR: 0.095, seats: [{ u: 0.622, v: 0.640, pose: 'sit_chair', facing: 1 }, { u: 0.748, v: 0.640, pose: 'sit_chair', facing: -1 }] },
        { id: 'beach_pier',    label: '🌅 노을 오션뷰 나무 부두 전망대 & 불꽃놀이', hitU: 0.642, hitV: 0.355, hitR: 0.085, walkU: 0.635, walkV: 0.365, action: 'fireworks' }
      ],
      quickActions: [
        { id: 'beach_wade',     label: '🌊 파도에 발 담그기' },
        { id: 'beach_bonfire',  label: '🔥 해변 불멍 & 마시멜로' },
        { id: 'fireworks',      label: '🎇 바다 불꽃놀이!' },
        { id: 'beach_coconut',  label: '🥥 선셋 코코넛 음료' },
        { id: 'photobooth',     label: '📸 노을해변 인생네컷' }
      ]
    },
    onsen: {
      id: 'onsen',
      icon: '♨️',
      name: '별빛 노천 온천 & 힐링 료칸',
      shortName: '노천 온천',
      desc: '밤벚꽃이 흩날리는 천연 암석 노천탕에 머리 수건을 올리고 몸을 담가요! 다다미 다실 말차와 당고 다과까지!',
      tag: '신규 노천탕 입욕 & 다다미 료칸',
      img: 'assets/venue_onsen.jpg?v=13',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.52, v: 0.74 },
      spawnBoy:  { u: 0.61, v: 0.74 },
      bounds: { minU: 0.18, maxU: 0.94, minV: 0.42, maxV: 0.93 },
      hotspots: [
        { id: 'onsen_bath',   label: '♨️ 천연 암석 노천 온천탕 입욕하기!', hitU: 0.245, hitV: 0.665, hitR: 0.115, walkU: 0.315, walkV: 0.685, action: 'toggle_onsen_bath' },
        { id: 'onsen_bench',  label: '🪣 편백나무 노천탕 벤치에 걸터앉기', hitU: 0.355, hitV: 0.785, hitR: 0.075, seats: [{ u: 0.325, v: 0.785, pose: 'sit_chair', facing: -1 }, { u: 0.388, v: 0.758, pose: 'sit_chair', facing: -1 }] },
        { id: 'onsen_tatami', label: '🍵 료칸 다다미 다실 방석에 마주 앉기', hitU: 0.885, hitV: 0.575, hitR: 0.095, seats: [{ u: 0.842, v: 0.558, pose: 'sit_bed_1', facing: 1 }, { u: 0.932, v: 0.598, pose: 'sit_bed_2', facing: -1 }] }
      ],
      quickActions: [
        { id: 'toggle_onsen_bath', label: '♨️ 노천 온천 입욕!' },
        { id: 'onsen_matcha',      label: '🍡 말차 & 삼색당고' },
        { id: 'petal_breeze',      label: '🌸 밤벚꽃 꽃보라' },
        { id: 'photobooth',        label: '📸 료칸 인생네컷' }
      ]
    },
    camping: {
      id: 'camping',
      icon: '⛺',
      name: '별빛 감성 글램핑 & 불멍 캠핑장',
      shortName: '별빛 글램핑',
      desc: '반딧불이와 은하수가 쏟아지는 숲속 돔 글램핑! 모닥불 불멍, 바비큐 파티, 천체망원경 유성우 관측을 즐겨요!',
      tag: '신규 감성 글램핑 · 불멍 & 유성우',
      img: 'assets/venue_camping.jpg?v=13',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.195,
      sleepTilt: -0.08,
      spawnGirl: { u: 0.44, v: 0.76 },
      spawnBoy:  { u: 0.53, v: 0.78 },
      bounds: { minU: 0.14, maxU: 0.92, minV: 0.46, maxV: 0.93 },
      hotspots: [
        { id: 'camp_dome',      label: '⛺ 포근한 돔 글램핑 텐트 러그에 마주 앉기', hitU: 0.258, hitV: 0.515, hitR: 0.095, seats: [{ u: 0.228, v: 0.510, pose: 'sit_bed_1', facing: 1 }, { u: 0.288, v: 0.520, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'camp_firepit',   label: '🔥 모닥불 캠핑 체어에 마주 앉아 불멍하기',  hitU: 0.580, hitV: 0.685, hitR: 0.105, seats: [{ u: 0.518, v: 0.642, pose: 'sit_chair', facing: 1 }, { u: 0.662, v: 0.688, pose: 'sit_chair', facing: -1 }] },
        { id: 'camp_bbq',       label: '🍖 캠핑 바비큐 테이블 요리 파티!',          hitU: 0.655, hitV: 0.512, hitR: 0.078, walkU: 0.635, walkV: 0.555, action: 'camp_bbq_party' },
        { id: 'camp_telescope', label: '🔭 천체망원경으로 은하수 유성우 관측!',      hitU: 0.845, hitV: 0.475, hitR: 0.088, walkU: 0.810, walkV: 0.555, action: 'camp_meteor_shower' }
      ],
      quickActions: [
        { id: 'camp_marshmallow',   label: '🔥 불멍 & 마시멜로' },
        { id: 'camp_bbq_party',     label: '🍖 바비큐 파티' },
        { id: 'camp_meteor_shower', label: '🌠 은하수 유성우!' },
        { id: 'photobooth',         label: '📸 글램핑 인생네컷' }
      ]
    },
    cinema: {
      id: 'cinema',
      icon: '🎬',
      name: '루프탑 별빛 야외 시네마',
      shortName: '루프탑 시네마',
      desc: '도심 야경 옥상에서 커플 빈백에 나란히 앉아 팝콘을 들고 대형 스크린 영화와 유튜브 같이보기를 즐겨요!',
      tag: '신규 야외 시네마 · 빈백 & 팝콘',
      img: 'assets/venue_cinema.jpg?v=14',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.196,
      spawnGirl: { u: 0.41, v: 0.72 },
      spawnBoy:  { u: 0.51, v: 0.74 },
      bounds: { minU: 0.19, maxU: 0.88, minV: 0.54, maxV: 0.91 },
      hotspots: [
        { id: 'cinema_screen',   label: '🎬 대형 야외 스크린 · 유튜브 실시간 영사하기!', hitU: 0.572, hitV: 0.365, hitR: 0.115, action: 'cinema_youtube' },
        { id: 'cinema_beanbags', label: '🛋️ 커플 빈백 소파에 나란히 앉아 스크린 감상',   hitU: 0.398, hitV: 0.745, hitR: 0.115, seats: [{ u: 0.324, v: 0.706, pose: 'sit_bed_1', facing: 1 }, { u: 0.472, v: 0.785, pose: 'sit_bed_2', facing: 1 }] },
        { id: 'cinema_popcorn',  label: '🍿 스트라이프 카트 카라멜 팝콘 & 콜라',        hitU: 0.145, hitV: 0.505, hitR: 0.095, walkU: 0.236, walkV: 0.585, action: 'cinema_popcorn' },
        { id: 'cinema_wine',     label: '🍷 루프탑 캔들라이트 와인 테이블 마주 앉기',    hitU: 0.812, hitV: 0.748, hitR: 0.088, seats: [{ u: 0.758, v: 0.728, pose: 'sit_chair', facing: 1 }, { u: 0.865, v: 0.775, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'cinema_youtube',     label: '📺 유튜브 스크린 영사' },
        { id: 'cinema_watch',       label: '🛋️ 빈백 감상' },
        { id: 'cinema_popcorn',     label: '🍿 팝콘 & 콜라' },
        { id: 'cinema_change_film', label: '🎞️ 무드 필름' },
        { id: 'cinema_wine',        label: '🍷 루프탑 와인' }
      ]
    },
    nightmarket: {
      id: 'nightmarket',
      icon: '🏮',
      name: '소원풍등 야시장 & 축제 거리',
      shortName: '소원풍등 야시장',
      desc: '홍등이 반짝이는 축제 거리에서 딸기 탕후루를 들고 산책하고, 인형 경품 게임과 밤하늘 소원 풍등을 날려보세요!',
      tag: '신규 야시장 · 소원 풍등 & 탕후루',
      img: 'assets/venue_nightmarket.jpg?v=14',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.198,
      spawnGirl: { u: 0.45, v: 0.70 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.12, maxU: 0.95, minV: 0.47, maxV: 0.94 },
      hotspots: [
        { id: 'nm_lantern_terrace', label: '🏮 강변 달빛 테라스에서 밤하늘 소원 풍등 날리기!', hitU: 0.795, hitV: 0.415, hitR: 0.105, walkU: 0.775, walkV: 0.488, action: 'nm_release_lantern' },
        { id: 'nm_tanghulu_stall',  label: '🍓 딸기 탕후루 & 타코야끼 포장마차',              hitU: 0.145, hitV: 0.515, hitR: 0.095, walkU: 0.215, walkV: 0.665, action: 'nm_tanghulu' },
        { id: 'nm_candy_stall',     label: '🍭 구름 솜사탕 포장마차',                         hitU: 0.355, hitV: 0.445, hitR: 0.088, walkU: 0.395, walkV: 0.585, action: 'nm_cotton_candy' },
        { id: 'nm_prize_booth',     label: '🧸 축제 인형 사격 경품 게임 도전!',                hitU: 0.542, hitV: 0.365, hitR: 0.092, walkU: 0.568, walkV: 0.508, action: 'nm_prize_game' },
        { id: 'nm_table_upper',     label: '🪑 야시장 원형 나무 테이블 마주 앉기',             hitU: 0.918, hitV: 0.715, hitR: 0.085, tableU: 0.922, tableV: 0.680, seats: [{ u: 0.858, v: 0.732, pose: 'sit_chair', facing: 1 }, { u: 0.962, v: 0.785, pose: 'sit_chair', facing: -1 }] },
        { id: 'nm_table_lower',     label: '🪑 야시장 앞쪽 원형 테이블 마주 앉기',             hitU: 0.776, hitV: 0.855, hitR: 0.088, tableU: 0.776, tableV: 0.822, seats: [{ u: 0.700, v: 0.862, pose: 'sit_chair', facing: 1 }, { u: 0.848, v: 0.925, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'nm_release_lantern', label: '🏮 소원 풍등 날리기!' },
        { id: 'nm_tanghulu',        label: '🍓 딸기 탕후루' },
        { id: 'nm_prize_game',      label: '🧸 인형 경품 게임' },
        { id: 'nm_pocha_feast',     label: '🍢 야시장 테이블 야식' },
        { id: 'photobooth',         label: '📸 야시장 인생네컷' }
      ]
    },
    yacht: {
      id: 'yacht',
      icon: '🛥️',
      name: '선셋 프라이빗 요트 크루즈',
      shortName: '선셋 요트',
      desc: '황금빛 노을 바다를 가르는 프라이빗 요트! 뱃머리 타이타닉 포즈, 조타석 운전, 돌고래 점프와 선상 샴페인을 즐겨요!',
      tag: '신규 프라이빗 요트 · 타이타닉 & 돌고래',
      img: 'assets/venue_yacht.jpg?v=14',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.188,
      sleepTilt: -0.22,
      spawnGirl: { u: 0.62, v: 0.58 },
      spawnBoy:  { u: 0.68, v: 0.62 },
      bounds: { minU: 0.15, maxU: 0.89, minV: 0.38, maxV: 0.83 },
      hotspots: [
        { id: 'yacht_bow_tip', label: '💞 요트 뱃머리 타이타닉 바닷바람 포즈!',    hitU: 0.165, hitV: 0.398, hitR: 0.082, walkU: 0.175, walkV: 0.405, action: 'yacht_titanic' },
        { id: 'yacht_sunbed',  label: '🛋️ 선수 화이트 더블 썬베드 휴식',           hitU: 0.308, hitV: 0.442, hitR: 0.085, seats: [{ u: 0.285, v: 0.436, pose: 'sit_bed_1', facing: -1 }, { u: 0.335, v: 0.454, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'yacht_helm',    label: '☸️ 캡틴 조타석 핸들 잡고 요트 운전하기!',   hitU: 0.525, hitV: 0.485, hitR: 0.082, seats: [{ u: 0.542, v: 0.468, pose: 'sit_chair', facing: -1 }, { u: 0.522, v: 0.526, pose: 'sit_chair', facing: -1 }] },
        { id: 'yacht_lounge',  label: '🥂 선미 티크 라운지 샴페인 & 과일 테이블',  hitU: 0.722, hitV: 0.618, hitR: 0.095, seats: [{ u: 0.662, v: 0.662, pose: 'sit_chair', facing: 1 }, { u: 0.752, v: 0.568, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'yacht_titanic',    label: '💞 뱃머리 타이타닉 포즈' },
        { id: 'yacht_helm_drive', label: '☸️ 조타석 요트 운전' },
        { id: 'yacht_sunbed_lie', label: '🛋️ 선수 썬베드 눕기' },
        { id: 'yacht_dolphins',   label: '🐬 돌고래 점프!' },
        { id: 'yacht_champagne',  label: '🥂 선상 샴페인 건배' }
      ]
    },
    botanical: {
      id: 'botanical',
      icon: '🌿',
      name: '크리스탈 보타니컬 유리온실',
      shortName: '보타니컬 온실',
      desc: '햇살이 쏟아지는 유럽풍 대온실! 빛나는 나비 떼를 부르고 장미 흔들그네와 수국 허브티 티타임을 즐겨요',
      tag: '신규 유리온실 · 나비 & 허브티',
      img: 'assets/venue_botanical.jpg?v=21',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.196,
      spawnGirl: { u: 0.45, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.16, maxU: 0.88, minV: 0.49, maxV: 0.93 },
      hotspots: [
        { id: 'bot_swing',    label: '🌸 장미 덩굴 흔들그네 벤치 나란히 앉기', hitU: 0.215, hitV: 0.618, hitR: 0.095, seats: [{ u: 0.186, v: 0.635, pose: 'sit_chair', facing: 1 }, { u: 0.246, v: 0.598, pose: 'sit_chair', facing: 1 }] },
        { id: 'bot_fountain', label: '⛲ 크리스탈 온실 분수대에 꽃잎 소원 띄우기', hitU: 0.605, hitV: 0.495, hitR: 0.095, walkU: 0.555, walkV: 0.575, action: 'bot_fountain_wish' },
        { id: 'bot_teatable', label: '🫖 수국 정원 원형 티테이블 마주 앉기',     hitU: 0.805, hitV: 0.768, hitR: 0.095, tableU: 0.802, tableV: 0.742, seats: [{ u: 0.738, v: 0.748, pose: 'sit_chair', facing: 1 }, { u: 0.865, v: 0.812, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'bot_herb_tea',      label: '🫖 플라워 허브티' },
        { id: 'bot_butterflies',   label: '🦋 빛나는 나비 부르기' },
        { id: 'bot_bouquet',       label: '💐 수국 꽃다발 선물' },
        { id: 'bot_fountain_wish', label: '⛲ 분수 꽃잎 소원' },
        { id: 'photobooth',        label: '📸 온실 인생네컷' }
      ]
    },
    observatory: {
      id: 'observatory',
      icon: '🌌',
      name: '별빛 구름 천문대 테라스',
      shortName: '별빛 천문대',
      desc: '보랏빛 구름 바다 위 황금 천문대! 굴절 망원경으로 밤하늘에 우리만의 하트 별자리를 그리고 유성우를 감상해요',
      tag: '신규 천문대 · 커플 별자리 & 혼천의',
      img: 'assets/venue_observatory.jpg?v=21',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.196,
      spawnGirl: { u: 0.44, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.16, maxU: 0.86, minV: 0.50, maxV: 0.93 },
      hotspots: [
        { id: 'obs_telescope', label: '🔭 황금 굴절 망원경으로 밤하늘 커플 하트 별자리 그리기!', hitU: 0.255, hitV: 0.420, hitR: 0.105, walkU: 0.345, walkV: 0.565, action: 'obs_draw_constellation' },
        { id: 'obs_armillary', label: '🪐 천구의 황금 혼천의 별빛 공명 가동!',                  hitU: 0.562, hitV: 0.455, hitR: 0.095, walkU: 0.562, walkV: 0.555, action: 'obs_armillary_spin' },
        { id: 'obs_sofa',      label: '🛋️ 구름 위 로열 벨벳 소파에 나란히 앉기',               hitU: 0.848, hitV: 0.605, hitR: 0.095, seats: [{ u: 0.816, v: 0.592, pose: 'sit_chair', facing: -1 }, { u: 0.882, v: 0.632, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'obs_draw_constellation', label: '✨ 커플 하트 별자리' },
        { id: 'obs_armillary_spin',     label: '🪐 혼천의 별빛 가동' },
        { id: 'camp_meteor_shower',     label: '🌠 은하수 유성우!' },
        { id: 'obs_starlight_tea',      label: '🥂 구름 테라스 건배' },
        { id: 'photobooth',             label: '📸 천문대 인생네컷' }
      ]
    },
    ski: {
      id: 'ski',
      icon: '🎿',
      name: '오로라 알파인 스키장 & 곤돌라',
      shortName: '오로라 스키장',
      desc: '오로라가 물결치는 설원! 커플 스노보드를 장착하고 눈보라를 가르며 질주하거나 설산 케이블카 곤돌라에 탑승해요!',
      tag: '신규 스키장 · 스노보드 & 곤돌라 탑승',
      img: 'assets/venue_ski.jpg?v=21',
      isWide: true,
      defaultZoom: 1.35,
      charScale: 0.195,
      spawnGirl: { u: 0.44, v: 0.75 },
      spawnBoy:  { u: 0.54, v: 0.75 },
      bounds: { minU: 0.16, maxU: 0.90, minV: 0.55, maxV: 0.94 },
      hotspots: [
        { id: 'ski_gondola',       label: '🚠 오로라 알파인 곤돌라 캐빈에 커플 탑승하기!', hitU: 0.818, hitV: 0.525, hitR: 0.105, walkU: 0.745, walkV: 0.655, action: 'ski_gondola_ride' },
        { id: 'ski_snowball_pile', label: '⛄ 눈뭉치 요새 · 실시간 커플 눈싸움 대결 시작!', hitU: 0.365, hitV: 0.745, hitR: 0.082, action: 'toggle_venue_battle' },
        { id: 'ski_firepit',       label: '🔥 통나무 산장 테라스 모닥불 벤치 휴식',        hitU: 0.185, hitV: 0.585, hitR: 0.100, seats: [{ u: 0.112, v: 0.588, pose: 'sit_chair', facing: 1 }, { u: 0.238, v: 0.572, pose: 'sit_chair', facing: -1 }] },
        { id: 'ski_slope_run',     label: '🏂 커플 스노보드 장착 & 설원 슬로프 활강!',     hitU: 0.520, hitV: 0.565, hitR: 0.088, walkU: 0.520, walkV: 0.620, action: 'ski_snowboard_toggle' }
      ],
      quickActions: [
        { id: 'ski_snowboard_toggle', label: '🏂 스노보드 활강 ON/OFF' },
        { id: 'ski_gondola_ride',     label: '🚠 설산 곤돌라 탑승!' },
        { id: 'ski_aurora_flare',     label: '🌌 오로라 극광 피날레' },
        { id: 'ski_lodge_cocoa',      label: '☕ 산장 모닥불 핫초코' },
        { id: 'photobooth',           label: '📸 스키장 인생네컷' }
      ]
    },
    chalet: {
      id: 'chalet',
      icon: '📚',
      name: '벽난로 산장 북카페 & 피아노',
      shortName: '산장 북카페',
      desc: '창밖으로 함박눈이 내리는 통나무 산장 서재! 타닥거리는 벽난로 소파에서 코코아를 마시고 피아노를 연주해요',
      tag: '신규 산장 북카페 · 벽난로 & 피아노',
      img: 'assets/venue_chalet.jpg?v=21',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.202,
      spawnGirl: { u: 0.45, v: 0.70 },
      spawnBoy:  { u: 0.55, v: 0.70 },
      bounds: { minU: 0.14, maxU: 0.90, minV: 0.49, maxV: 0.93 },
      hotspots: [
        { id: 'chalet_sofa',      label: '🛋️ 벽난로 앞 포근한 크림 소파 나란히 앉기', hitU: 0.355, hitV: 0.485, hitR: 0.095, seats: [{ u: 0.334, v: 0.502, pose: 'sit_chair', facing: 1 }, { u: 0.382, v: 0.472, pose: 'sit_chair', facing: 1 }] },
        { id: 'chalet_fireplace', label: '🔥 벽난로 장작 더 넣기 & 마시멜로 핫초코',   hitU: 0.555, hitV: 0.405, hitR: 0.095, walkU: 0.535, walkV: 0.515, action: 'chalet_fire_cocoa' },
        { id: 'chalet_piano',     label: '🎹 원목 업라이트 피아노 녹턴 연주하기!',     hitU: 0.822, hitV: 0.485, hitR: 0.095, action: 'chalet_play_piano' },
        { id: 'chalet_table',     label: '☕ 원형 원목 티테이블 마주 앉아 독서·대화',  hitU: 0.818, hitV: 0.775, hitR: 0.095, tableU: 0.818, tableV: 0.745, seats: [{ u: 0.742, v: 0.815, pose: 'sit_chair', facing: 1 }, { u: 0.892, v: 0.732, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'chalet_fire_cocoa',    label: '🔥 벽난로 핫초코' },
        { id: 'chalet_play_piano',    label: '🎹 산장 피아노 연주' },
        { id: 'chalet_read_together', label: '📖 나란히 독서하기' },
        { id: 'couple_qcard',         label: '💌 겨울 산장 질문카드' },
        { id: 'photobooth',           label: '📸 북카페 인생네컷' }
      ]
    },
    artmuseum: {
      id: 'artmuseum',
      icon: '🎨',
      name: '스카이라이트 감성 미술관',
      shortName: '감성 미술관',
      desc: '유리 천장 채광이 내리는 인상파 갤러리! 벨벳 벤치에 앉아 명화를 감상하고 커플 이젤에서 함께 그림을 그려요',
      tag: '신규 미술관 · 명화 조명 & 커플 이젤',
      img: 'assets/venue_artmuseum.jpg?v=21',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.44, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.10, maxU: 0.90, minV: 0.52, maxV: 0.93 },
      hotspots: [
        { id: 'art_bench',  label: '🛋️ 인상파 명화 앞 로즈 벨벳 벤치 나란히 감상',     hitU: 0.262, hitV: 0.625, hitR: 0.098, seats: [{ u: 0.222, v: 0.650, pose: 'sit_chair', facing: 1 }, { u: 0.305, v: 0.598, pose: 'sit_chair', facing: -1 }] },
        { id: 'art_easels', label: '🎨 커플 원목 이젤 · 실시간 커플 도화지 펼치기!',   hitU: 0.798, hitV: 0.648, hitR: 0.105, walkU: 0.705, walkV: 0.695, action: 'art_open_sketchpad' },
        { id: 'art_starry', label: '🖼️ 별이 빛나는 밤 명화 스포트라이트 조명 전환',   hitU: 0.372, hitV: 0.315, hitR: 0.090, walkU: 0.395, walkV: 0.545, action: 'art_cycle_lighting' }
      ],
      quickActions: [
        { id: 'art_open_sketchpad', label: '🎨 커플 이젤 도화지' },
        { id: 'art_screen_doodle',  label: '✏️ 화면 펜 낙서' },
        { id: 'art_cycle_lighting', label: '💡 갤러리 전시 조명' },
        { id: 'art_sit_appreciate', label: '🛋️ 벤치 명화 감상' },
        { id: 'photobooth',         label: '📸 미술관 인생네컷' }
      ]
    },
    catcafe: {
      id: 'catcafe',
      icon: '🐱',
      name: '햇살 고양이 & 강아지 펫카페',
      shortName: '고양이 펫카페',
      desc: '삼색냥·치즈냥·페르시안·포메라니안 5마리가 총총 뛰어노는 힐링 펫카페! 츄르 간식을 주면 품으로 모여들어요 ♥',
      tag: '신규 펫카페 · 5마리 냥이·강아지 교감',
      img: 'assets/venue_catcafe.jpg?v=21',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.44, v: 0.66 },
      spawnBoy:  { u: 0.54, v: 0.66 },
      bounds: { minU: 0.10, maxU: 0.88, minV: 0.47, maxV: 0.92 },
      hotspots: [
        { id: 'cat_tower',        label: '🐾 원목 캣타워 놀이터 · 깃털 장난감 흔들기!', hitU: 0.525, hitV: 0.335, hitR: 0.105, walkU: 0.525, walkV: 0.495, action: 'pet_feather_toy' },
        { id: 'cat_counter',      label: '🧁 카페 카운터 냥발바닥 라떼 & 츄르 받기',    hitU: 0.165, hitV: 0.435, hitR: 0.095, walkU: 0.285, walkV: 0.525, action: 'pet_give_churu' },
        { id: 'cat_window_bench', label: '🪟 햇살 아치 창가 쿠션 벤치 나란히 앉기',     hitU: 0.885, hitV: 0.535, hitR: 0.092, seats: [{ u: 0.835, v: 0.468, pose: 'sit_chair', facing: -1 }, { u: 0.920, v: 0.608, pose: 'sit_chair', facing: -1 }] },
        { id: 'cat_table_l',      label: '🍵 왼쪽 파스텔 좌식 방석 테이블 마주 앉기',   hitU: 0.158, hitV: 0.825, hitR: 0.092, tableU: 0.158, tableV: 0.798, seats: [{ u: 0.095, v: 0.895, pose: 'sit_bed_1', facing: 1 }, { u: 0.225, v: 0.885, pose: 'sit_bed_2', facing: -1 }] },
        { id: 'cat_table_r',      label: '🍵 오른쪽 파스텔 좌식 방석 테이블 마주 앉기', hitU: 0.815, hitV: 0.825, hitR: 0.092, tableU: 0.815, tableV: 0.798, seats: [{ u: 0.745, v: 0.885, pose: 'sit_bed_1', facing: 1 }, { u: 0.875, v: 0.895, pose: 'sit_bed_2', facing: -1 }] }
      ],
      quickActions: [
        { id: 'pet_give_churu',  label: '🐟 츄르 간식 주기!' },
        { id: 'pet_feather_toy', label: '🪶 깃털 장난감 놀기' },
        { id: 'pet_paw_latte',   label: '☕ 냥발바닥 라떼 주문' },
        { id: 'photobooth',      label: '📸 펫카페 인생네컷' }
      ]
    },
    arcadehall: {
      id: 'arcadehall',
      icon: '🕹️',
      name: '네온 레트로 오락실 & 코스믹 볼링',
      shortName: '레트로 오락실',
      desc: '펌프 리듬 댄스 발판, UFO 인형뽑기 크레인, 네온 코스믹 볼링 스트라이크와 7종 실시간 멀티 아케이드 대전!',
      tag: '신규 오락실 · 볼링·펌프·인형뽑기·7종게임',
      img: 'assets/venue_arcadehall.jpg?v=21',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.42, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.10, maxU: 0.90, minV: 0.42, maxV: 0.93 },
      hotspots: [
        { id: 'arc_cabinets', label: '🕹️ 레트로 아케이드 캐비닛 · 7종 실시간 멀티 대전 열기!', hitU: 0.285, hitV: 0.295, hitR: 0.110, walkU: 0.315, walkV: 0.445, action: 'arc_open_minigames' },
        { id: 'arc_ddr',      label: '💃 펌프 리듬 댄스 발판 · 커플 댄스 스테이지!',           hitU: 0.145, hitV: 0.635, hitR: 0.105, action: 'arc_ddr_dance' },
        { id: 'arc_claw',     label: '🧸 UFO 인형뽑기 크레인 도전하기!',                       hitU: 0.528, hitV: 0.345, hitR: 0.105, walkU: 0.515, walkV: 0.505, action: 'arc_claw_crane' },
        { id: 'arc_bowling',  label: '🎳 코스믹 네온 볼링 레인 스트라이크 투구!',              hitU: 0.785, hitV: 0.435, hitR: 0.110, walkU: 0.715, walkV: 0.575, action: 'arc_bowl_strike' }
      ],
      quickActions: [
        { id: 'arc_open_minigames', label: '🕹️ 7종 멀티 미니게임' },
        { id: 'arc_waterballoon',   label: '🎈 물풍선 배틀 시작!' },
        { id: 'arc_bowl_strike',    label: '🎳 코스믹 볼링 투구' },
        { id: 'arc_claw_crane',     label: '🧸 인형뽑기 크레인' },
        { id: 'arc_ddr_dance',      label: '💃 펌프 댄스 스테이지' }
      ]
    },
    skyrestaurant: {
      id: 'skyrestaurant',
      icon: '🍽️',
      name: '스카이 돔 파인다이닝 레스토랑',
      shortName: '스카이 레스토랑',
      desc: '360도 파노라마 야경 유리돔과 크리스탈 샹들리에! 그랜드 피아노 세레나데와 스테이크·샴페인 코스를 즐겨요',
      tag: '신규 파인다이닝 · 야경 스테이크 & 피아노',
      img: 'assets/venue_skyrestaurant.jpg?v=21',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.45, v: 0.70 },
      spawnBoy:  { u: 0.55, v: 0.70 },
      bounds: { minU: 0.10, maxU: 0.90, minV: 0.48, maxV: 0.93 },
      hotspots: [
        { id: 'sky_piano',     label: '🎹 화이트 그랜드 피아노 기념일 세레나데 연주!',   hitU: 0.245, hitV: 0.455, hitR: 0.105, action: 'sky_piano_serenade' },
        { id: 'sky_table_top', label: '🕯️ 스카이라인 전망 캔들라이트 디너 테이블 착석', hitU: 0.708, hitV: 0.475, hitR: 0.098, tableU: 0.708, tableV: 0.435, seats: [{ u: 0.632, v: 0.448, pose: 'sit_chair', facing: 1 }, { u: 0.785, v: 0.515, pose: 'sit_chair', facing: -1 }] },
        { id: 'sky_table_bot', label: '🥂 프라이빗 코너 파인다이닝 테이블 착석',         hitU: 0.918, hitV: 0.735, hitR: 0.098, tableU: 0.922, tableV: 0.702, seats: [{ u: 0.868, v: 0.658, pose: 'sit_chair', facing: 1 }, { u: 0.958, v: 0.835, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'sky_steak_course',    label: '🥩 스테이크 코스 디너' },
        { id: 'sky_champagne_toast', label: '🥂 빈티지 샴페인 건배' },
        { id: 'sky_piano_serenade',  label: '🎹 그랜드피아노 연주' },
        { id: 'sky_propose_bouquet', label: '💐 장미 꽃다발 선물' },
        { id: 'photobooth',          label: '📸 파인다이닝 네컷' }
      ]
    },
    santorini: {
      id: 'santorini',
      icon: '🏛️',
      name: '산토리니 블루돔 절벽마을',
      shortName: '산토리니 마을',
      desc: '황금빛 에게해 노을과 부겐빌레아 꽃길! 절벽 위 사랑의 종을 함께 울리고 파스텔 카트 수제 젤라또를 나눠 먹어요',
      tag: '신규 산토리니 · 사랑의 종 & 젤라또',
      img: 'assets/venue_santorini.jpg?v=21',
      isWide: true,
      defaultZoom: 1.34,
      charScale: 0.196,
      spawnGirl: { u: 0.44, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.18, maxU: 0.88, minV: 0.54, maxV: 0.93 },
      hotspots: [
        { id: 'san_bell',        label: '🔔 에게해 절벽 사랑의 종 함께 울리기!',      hitU: 0.544, hitV: 0.425, hitR: 0.098, walkU: 0.544, walkV: 0.548, action: 'san_ring_bell' },
        { id: 'san_gelato',      label: '🍨 스트라이프 카트 수제 피스타치오·딸기 젤라또', hitU: 0.882, hitV: 0.558, hitR: 0.095, walkU: 0.805, walkV: 0.648, action: 'san_gelato_cart' },
        { id: 'san_table',       label: '🌅 산토리니 오션뷰 절벽 테이블 마주 앉기',   hitU: 0.802, hitV: 0.805, hitR: 0.095, tableU: 0.802, tableV: 0.768, seats: [{ u: 0.735, v: 0.842, pose: 'sit_chair', facing: 1 }, { u: 0.865, v: 0.825, pose: 'sit_chair', facing: -1 }] },
        { id: 'san_flower_arch', label: '🌺 부겐빌레아 꽃아치 포토존 꽃다발 선물',    hitU: 0.198, hitV: 0.555, hitR: 0.092, walkU: 0.245, walkV: 0.655, action: 'san_bougainvillea' }
      ],
      quickActions: [
        { id: 'san_ring_bell',     label: '🔔 사랑의 종 울리기!' },
        { id: 'san_gelato_cart',   label: '🍨 산토리니 젤라또' },
        { id: 'san_sunset_toast',  label: '🥂 에게해 노을 건배' },
        { id: 'san_bougainvillea', label: '🌺 꽃아치 꽃다발' },
        { id: 'photobooth',        label: '📸 산토리니 인생네컷' }
      ]
    },
    underwatercafe: {
      id: 'underwatercafe',
      icon: '🫧',
      name: '해저 크리스탈 유리돔 라운지',
      shortName: '해저 유리돔',
      desc: '머리 위 투명 유리돔 너머로 바다거북·만타가오리·돌고래가 유영하는 환상의 해저 디저트 카페 & 진주 조개 소파!',
      tag: '신규 해저 유리돔 · 가오리 유영 & 진주소파',
      img: 'assets/venue_underwatercafe.jpg?v=21',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.44, v: 0.68 },
      spawnBoy:  { u: 0.54, v: 0.68 },
      bounds: { minU: 0.16, maxU: 0.88, minV: 0.46, maxV: 0.93 },
      hotspots: [
        { id: 'uw_shell_sofa', label: '🐚 진주 조개껍질 벨벳 소파에 나란히 앉기',     hitU: 0.205, hitV: 0.565, hitR: 0.100, seats: [{ u: 0.168, v: 0.592, pose: 'sit_chair', facing: 1 }, { u: 0.244, v: 0.548, pose: 'sit_chair', facing: 1 }] },
        { id: 'uw_counter',    label: '🧁 산호초 디저트 바 진주 마카롱 & 에이드 주문', hitU: 0.725, hitV: 0.495, hitR: 0.105, walkU: 0.655, walkV: 0.565, action: 'uw_pearl_dessert' },
        { id: 'uw_table',      label: '🫧 해저 크리스탈 글래스 테이블 마주 앉기',     hitU: 0.825, hitV: 0.775, hitR: 0.095, tableU: 0.825, tableV: 0.742, seats: [{ u: 0.755, v: 0.832, pose: 'sit_chair', facing: 1 }, { u: 0.892, v: 0.722, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'uw_summon_dolphins', label: '🐬 유리돔 돌고래·가오리' },
        { id: 'uw_pearl_dessert',   label: '🧁 진주 마카롱 티타임' },
        { id: 'uw_shell_relax',     label: '🐚 진주 조개소파 휴식' },
        { id: 'uw_biolum_glow',     label: '🪼 심해 야광 무드조명' },
        { id: 'photobooth',         label: '📸 해저돔 인생네컷' }
      ]
    },

    // ========================================================================
    // v23 EXPANSION: 10 MORE STUDIO DATE VENUES (27 -> 37 TOTAL MAPS!)
    // ========================================================================
    ranch: {
      id: 'ranch',
      icon: '🐑',
      name: '대관령 알프스 양떼목장',
      shortName: '양떼목장',
      desc: '푸른 초원과 빨간 지붕 풍차! 복슬복슬 아기양들에게 건초를 먹이고 목장 유기농 우유 소프트콘을 나눠 먹어요',
      tag: '신규 알프스 목장 · 아기양 먹이 & 소프트콘',
      img: 'assets/venue_ranch.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.44, v: 0.75 },
      spawnBoy:  { u: 0.54, v: 0.75 },
      bounds: { minU: 0.14, maxU: 0.88, minV: 0.60, maxV: 0.94 },
      hotspots: [
        { id: 'ranch_bench',    label: '🪑 풍차 초원 통나무 벤치에 나란히 앉기',        hitU: 0.186, hitV: 0.710, hitR: 0.088, seats: [{ u: 0.160, v: 0.724, pose: 'sit_chair', facing: 1 }, { u: 0.212, v: 0.702, pose: 'sit_chair', facing: 1 }] },
        { id: 'ranch_hay',      label: '🐑 복슬복슬 아기양들에게 신선한 건초 먹이 주기!', hitU: 0.485, hitV: 0.655, hitR: 0.098, action: 'ranch_feed_sheep' },
        { id: 'ranch_table',    label: '🧀 목장 원목 피크닉 테이블 마주 앉기',          hitU: 0.722, hitV: 0.688, hitR: 0.095, tableU: 0.722, tableV: 0.665, seats: [{ u: 0.678, v: 0.692, pose: 'sit_chair', facing: 1 }, { u: 0.762, v: 0.706, pose: 'sit_chair', facing: -1 }] },
        { id: 'ranch_icecream', label: '🍦 민트 카트 목장 유기농 우유 소프트 아이스크림', hitU: 0.865, hitV: 0.625, hitR: 0.095, walkU: 0.798, walkV: 0.725, action: 'ranch_milk_icecream' }
      ],
      quickActions: [
        { id: 'ranch_feed_sheep',    label: '🐑 양떼 건초 주기!' },
        { id: 'ranch_milk_icecream', label: '🍦 우유 소프트콘' },
        { id: 'ranch_cheese_picnic', label: '🧀 목장 치즈 피크닉' },
        { id: 'ranch_meadow_breeze', label: '🌼 알프스 꽃바람' },
        { id: 'photobooth',          label: '📸 양떼목장 네컷' }
      ]
    },
    bamboo: {
      id: 'bamboo',
      icon: '🎋',
      name: '반딧불 대나무숲 & 다도 정자',
      shortName: '반딧불 대나무숲',
      desc: '초록 대나무숲 사이 황금빛 반딧불이와 옥빛 시냇물 비단잉어! 한옥 정자에 마주 앉아 따뜻한 말차 다도를 즐겨요',
      tag: '신규 힐링 대나무숲 · 반딧불이 & 다도 정자',
      img: 'assets/venue_bamboo.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.43, v: 0.76 },
      spawnBoy:  { u: 0.53, v: 0.76 },
      bounds: { minU: 0.14, maxU: 0.88, minV: 0.62, maxV: 0.94 },
      hotspots: [
        { id: 'bamboo_lantern',   label: '🏮 이끼 돌등롱 반딧불이 소원 불빛 부르기',     hitU: 0.268, hitV: 0.568, hitR: 0.088, walkU: 0.295, walkV: 0.685, action: 'bamboo_firefly_call' },
        { id: 'bamboo_stream',    label: '🐟 아치 나무다리 시냇물 비단잉어 먹이 주기',   hitU: 0.485, hitV: 0.545, hitR: 0.095, walkU: 0.485, walkV: 0.635, action: 'bamboo_feed_koi' },
        { id: 'bamboo_windchime', label: '🎐 정자 처마 대나무 풍경 종소리 울리기',       hitU: 0.638, hitV: 0.355, hitR: 0.090, walkU: 0.648, walkV: 0.655, action: 'bamboo_windchime' },
        { id: 'bamboo_pavilion',  label: '🍵 전통 원목 정자 다도 방석에 마주 앉기',      hitU: 0.812, hitV: 0.628, hitR: 0.102, tableU: 0.812, tableV: 0.618, seats: [{ u: 0.755, v: 0.625, pose: 'sit_bed_1', facing: 1 }, { u: 0.868, v: 0.652, pose: 'sit_bed_2', facing: -1 }] }
      ],
      quickActions: [
        { id: 'bamboo_tea_ceremony', label: '🍵 정자 말차 다도' },
        { id: 'bamboo_firefly_call', label: '✨ 반딧불이 군무!' },
        { id: 'bamboo_feed_koi',     label: '🐟 비단잉어 먹이' },
        { id: 'bamboo_windchime',    label: '🎐 대나무 풍경소리' },
        { id: 'photobooth',          label: '📸 대나무숲 네컷' }
      ]
    },
    igloo: {
      id: 'igloo',
      icon: '❄️',
      name: '오로라 유리 이글루 글램핑',
      shortName: '유리 이글루',
      desc: '밤하늘 가득 에메랄드·핑크 오로라가 쏟아지는 투명 유리돔 침대! 설원 모닥불 스모어와 루돌프 원목 썰매를 타봐요',
      tag: '신규 북유럽 유리돔 · 오로라 침대 & 썰매',
      img: 'assets/venue_igloo.jpg?v=23',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.198,
      spawnGirl: { u: 0.47, v: 0.75 },
      spawnBoy:  { u: 0.56, v: 0.75 },
      bounds: { minU: 0.14, maxU: 0.90, minV: 0.58, maxV: 0.94 },
      hotspots: [
        { id: 'igloo_dome_bed', label: '🛏️ 따뜻한 유리 이글루 퍼 침대에 나란히 앉기',     hitU: 0.245, hitV: 0.648, hitR: 0.110, seats: [{ u: 0.205, v: 0.648, pose: 'sit_bed_1', facing: 1 }, { u: 0.285, v: 0.672, pose: 'sit_bed_2', facing: 1 }] },
        { id: 'igloo_sleigh',   label: '🛷 북유럽 루돌프 원목 썰매에 나란히 탑승하기',   hitU: 0.825, hitV: 0.605, hitR: 0.098, seats: [{ u: 0.785, v: 0.618, pose: 'sit_chair', facing: -1 }, { u: 0.855, v: 0.605, pose: 'sit_chair', facing: -1 }] },
        { id: 'igloo_campfire', label: '🔥 설원 돌 모닥불 통나무 벤치 스모어 구워 먹기', hitU: 0.808, hitV: 0.778, hitR: 0.105, seats: [{ u: 0.715, v: 0.758, pose: 'sit_chair', facing: 1 }, { u: 0.892, v: 0.758, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'igloo_dome_lie',     label: '🛌 유리돔 누워 오로라' },
        { id: 'igloo_roast_smores', label: '🔥 설원 모닥불 스모어' },
        { id: 'igloo_aurora_burst', label: '🌌 오로라 대폭발!' },
        { id: 'igloo_sleigh_bell',  label: '🛷 루돌프 썰매 방울' },
        { id: 'photobooth',         label: '📸 이글루 인생네컷' }
      ]
    },
    santa: {
      id: 'santa',
      icon: '🎄',
      name: '크리스마스 산타 마켓 마을',
      shortName: '산타 마켓 마을',
      desc: '눈 내리는 유럽 동화 마을과 반짝이는 대형 크리스마스 트리! 따뜻한 시나몬 뱅쇼·진저브레드와 깜짝 선물상자를 열어요',
      tag: '신규 크리스마스 마을 · 대형트리 & 산타썰매',
      img: 'assets/venue_santa.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.46, v: 0.79 },
      spawnBoy:  { u: 0.55, v: 0.79 },
      bounds: { minU: 0.16, maxU: 0.88, minV: 0.63, maxV: 0.94 },
      hotspots: [
        { id: 'santa_chalet', label: '🍷 목조 마켓 오두막 시나몬 뱅쇼 & 진저브레드 주문', hitU: 0.215, hitV: 0.635, hitR: 0.110, walkU: 0.365, walkV: 0.735, action: 'santa_mulled_wine' },
        { id: 'santa_bench',  label: '🪑 눈 덮인 동화 마을 나무 벤치 쉬기',               hitU: 0.415, hitV: 0.642, hitR: 0.075, seats: [{ u: 0.398, v: 0.648, pose: 'sit_chair', facing: 1 }, { u: 0.435, v: 0.648, pose: 'sit_chair', facing: 1 }] },
        { id: 'santa_tree',   label: '🎄 대형 크리스마스 트리 깜짝 선물상자 열어보기!',    hitU: 0.580, hitV: 0.595, hitR: 0.110, walkU: 0.565, walkV: 0.725, action: 'santa_open_gift' },
        { id: 'santa_sleigh', label: '🎅 산타클로스 레드 벨벳 썰매 포토존 착석',           hitU: 0.835, hitV: 0.725, hitR: 0.102, seats: [{ u: 0.798, v: 0.725, pose: 'sit_chair', facing: -1 }, { u: 0.868, v: 0.742, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'santa_open_gift',    label: '🎁 깜짝 선물상자 열기!' },
        { id: 'santa_tree_lights',  label: '🎄 트리 조명쇼 전환' },
        { id: 'santa_mulled_wine',  label: '🍷 따뜻한 뱅쇼·쿠키' },
        { id: 'santa_sleigh_photo', label: '🎅 산타 썰매 앉기' },
        { id: 'photobooth',         label: '📸 산타마을 네컷' }
      ]
    },
    perfume: {
      id: 'perfume',
      icon: '🧴',
      name: '플라워 향수 & 반지 공방',
      shortName: '향수·반지 공방',
      desc: '햇살 가득한 프렌치 장미 정원 아틀리에! 우리만의 시그니처 커플 향수를 조향하고 이니셜 순은 커플링을 직접 만들어요',
      tag: '신규 공방 데이트 · 커플향수 조향 & 반지세공',
      img: 'assets/venue_perfume.jpg?v=23',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.46, v: 0.77 },
      spawnBoy:  { u: 0.55, v: 0.77 },
      bounds: { minU: 0.22, maxU: 0.75, minV: 0.65, maxV: 0.94 },
      hotspots: [
        { id: 'perfume_cabinet',   label: '🧴 플로럴 향료 유리병 시향 & 시그니처 향수 조향!', hitU: 0.155, hitV: 0.495, hitR: 0.105, walkU: 0.275, walkV: 0.775, action: 'perfume_blend_scent' },
        { id: 'perfume_sofa',      label: '🛋️ 프렌치 로즈 벨벳 소파에 나란히 앉기',          hitU: 0.322, hitV: 0.642, hitR: 0.095, seats: [{ u: 0.292, v: 0.658, pose: 'sit_chair', facing: 1 }, { u: 0.358, v: 0.635, pose: 'sit_chair', facing: 1 }] },
        { id: 'perfume_workbench', label: '💍 원목 공방 작업대 스툴에 나란히 앉기',           hitU: 0.775, hitV: 0.785, hitR: 0.095, seats: [{ u: 0.738, v: 0.742, pose: 'sit_chair', facing: 1 }, { u: 0.750, v: 0.852, pose: 'sit_chair', facing: 1 }] },
        { id: 'perfume_ringbox',   label: '💎 세상에 하나뿐인 각인 순은 커플링 완성하기!',     hitU: 0.905, hitV: 0.825, hitR: 0.095, walkU: 0.742, walkV: 0.825, action: 'perfume_craft_ring' }
      ],
      quickActions: [
        { id: 'perfume_blend_scent', label: '🧴 커플 향수 조향!' },
        { id: 'perfume_craft_ring',  label: '💍 각인 커플링 제작!' },
        { id: 'perfume_rose_shower', label: '🌹 장미 정원 꽃바람' },
        { id: 'perfume_sofa_rest',   label: '🛋️ 로즈 소파 휴식' },
        { id: 'photobooth',          label: '📸 공방 인생네컷' }
      ]
    },
    karaoke: {
      id: 'karaoke',
      icon: '🎤',
      name: '네온 코인노래방 & 레코드 라운지',
      shortName: '네온 코인노래방',
      desc: '미러볼 레이저 조명과 와이드 유튜브 연동 노래방 스크린! 빈티지 스탠드 마이크 듀엣 열창과 100점 팡파르에 도전해요',
      tag: '신규 코인노래방 · 유튜브 스크린 연동 & 듀엣',
      img: 'assets/venue_karaoke.jpg?v=23',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.44, v: 0.77 },
      spawnBoy:  { u: 0.55, v: 0.77 },
      bounds: { minU: 0.18, maxU: 0.90, minV: 0.66, maxV: 0.94 },
      hotspots: [
        { id: 'karaoke_screen',     label: '📺 와이드 노래방 모니터 · 유튜브 노래방/MV 실시간 투사!', hitU: 0.500, hitV: 0.405, hitR: 0.118, action: 'karaoke_youtube' },
        { id: 'karaoke_disco',      label: '🪩 크리스탈 미러볼 레이저 파티 조명 전환!',               hitU: 0.500, hitV: 0.135, hitR: 0.088, action: 'karaoke_disco_mode' },
        { id: 'karaoke_sofa',       label: '🛋️ 핑크 벨벳 라운지 소파 착석 & 상큼 목테일',             hitU: 0.185, hitV: 0.660, hitR: 0.098, seats: [{ u: 0.185, v: 0.668, pose: 'sit_chair', facing: 1 }, { u: 0.258, v: 0.662, pose: 'sit_chair', facing: 1 }] },
        { id: 'karaoke_tambourine', label: '🪘 황금 탬버린 챙겨서 신나게 흔들기!',                    hitU: 0.232, hitV: 0.742, hitR: 0.082, walkU: 0.318, walkV: 0.768, action: 'karaoke_tambourine' },
        { id: 'karaoke_stage',      label: '🎤 스탠드 마이크 스테이지 커플 듀엣 열창 & 100점 도전!',  hitU: 0.795, hitV: 0.705, hitR: 0.110, action: 'karaoke_duet_stage' }
      ],
      quickActions: [
        { id: 'karaoke_duet_stage', label: '🎤 듀엣 열창 & 100점!' },
        { id: 'karaoke_youtube',    label: '📺 유튜브 노래방 MV' },
        { id: 'karaoke_tambourine', label: '🪘 탬버린 흔들기!' },
        { id: 'karaoke_disco_mode', label: '🪩 미러볼 파티조명' },
        { id: 'photobooth',         label: '📸 노래방 인생네컷' }
      ]
    },
    hangang: {
      id: 'hangang',
      icon: '🍜',
      name: '한강 야경 라면 & 피크닉 공원',
      shortName: '한강 야경공원',
      desc: '반포 무지개 달빛분수 대교가 빛나는 서울 한강공원! 보글보글 즉석 한강라면을 끓여 강변 체크 피크닉 매트에서 먹어요',
      tag: '신규 한강 피크닉 · 즉석라면 & 무지개분수',
      img: 'assets/venue_hangang.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.44, v: 0.74 },
      spawnBoy:  { u: 0.54, v: 0.74 },
      bounds: { minU: 0.16, maxU: 0.92, minV: 0.54, maxV: 0.94 },
      hotspots: [
        { id: 'hangang_boat_dock', label: '🚤 한강 야경 LED 튜브스터 원형보트 승선! (수상 자유 운항)', hitU: 0.535, hitV: 0.495, hitR: 0.088, walkU: 0.485, walkV: 0.580, action: 'boat_toggle' },
        { id: 'hangang_ramyun',   label: '🍜 한강 편의점 즉석 라면 조리기 · 보글보글 냄비라면!', hitU: 0.198, hitV: 0.575, hitR: 0.108, walkU: 0.335, walkV: 0.685, action: 'hangang_cook_ramyun' },
        { id: 'hangang_fountain', label: '🌈 반포 달빛무지개분수 음악분수 라이트쇼 전환!',      hitU: 0.665, hitV: 0.325, hitR: 0.115, action: 'hangang_toggle_fountain' },
        { id: 'hangang_picnic',   label: '🧺 강변 체크 피크닉 매트 & 미니 테이블 마주 앉기',     hitU: 0.822, hitV: 0.805, hitR: 0.108, tableU: 0.825, tableV: 0.768, seats: [{ u: 0.762, v: 0.798, pose: 'sit_bed_1', facing: 1 }, { u: 0.875, v: 0.838, pose: 'sit_bed_2', facing: -1 }] }
      ],
      quickActions: [
        { id: 'boat_toggle',             label: '🚤 한강 튜브스터 보트!' },
        { id: 'hangang_cook_ramyun',     label: '🍜 한강 즉석라면 먹방' },
        { id: 'hangang_picnic_mat',      label: '🧺 피크닉 매트 치맥' },
        { id: 'hangang_toggle_fountain', label: '🌈 무지개 달빛분수쇼' },
        { id: 'fireworks',               label: '🎆 한강 불꽃축제' }
      ]
    },
    witchcastle: {
      id: 'witchcastle',
      icon: '🏰',
      name: '별빛 마법학교 마법성 홀',
      shortName: '별빛 마법성',
      desc: '공중에 둥실 떠 있는 촛불과 마법서, 황금 별자리 마법진! 지팡이로 하트 패트로누스 마법을 소환하고 수정구슬 운세를 봐요',
      tag: '신규 판타지 마법성 · 패트로누스 & 수정구슬',
      img: 'assets/venue_witchcastle.jpg?v=23',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.198,
      spawnGirl: { u: 0.45, v: 0.74 },
      spawnBoy:  { u: 0.55, v: 0.74 },
      bounds: { minU: 0.14, maxU: 0.88, minV: 0.60, maxV: 0.94 },
      hotspots: [
        { id: 'witch_books',  label: '📖 공중 부양 고대 마법서 & 별빛 촛불 주문 시전!', hitU: 0.215, hitV: 0.585, hitR: 0.098, walkU: 0.265, walkV: 0.725, action: 'witch_levitate_books' },
        { id: 'witch_runes',  label: '✨ 황금 별자리 마법진 · 하트 패트로누스 소환!',   hitU: 0.495, hitV: 0.745, hitR: 0.108, action: 'witch_cast_patronus' },
        { id: 'witch_bench',  label: '🛋️ 마법성 크림슨 벨벳 벤치에 나란히 앉기',        hitU: 0.855, hitV: 0.725, hitR: 0.092, seats: [{ u: 0.825, v: 0.702, pose: 'sit_chair', facing: -1 }, { u: 0.878, v: 0.752, pose: 'sit_chair', facing: -1 }] },
        { id: 'witch_orb',    label: '🔮 신비한 수정구슬 오늘의 커플 운세 점치기!',     hitU: 0.932, hitV: 0.768, hitR: 0.088, walkU: 0.855, walkV: 0.825, action: 'witch_fortune_orb' }
      ],
      quickActions: [
        { id: 'witch_cast_patronus',  label: '✨ 하트 패트로누스!' },
        { id: 'witch_fortune_orb',    label: '🔮 수정구슬 커플운세' },
        { id: 'witch_levitate_books', label: '🕯️ 공중 부양 촛불쇼' },
        { id: 'witch_butterbeer',     label: '🍺 달콤 버터비어 건배' },
        { id: 'photobooth',           label: '📸 마법학교 네컷' }
      ]
    },
    maldives: {
      id: 'maldives',
      icon: '🏝️',
      name: '몰디브 수상 방갈로 & 해먹',
      shortName: '몰디브 방갈로',
      desc: '투명한 에메랄드 산호초 바다 위 수상 빌라! 바다 위 그물 해먹에 나란히 누워 발아래 헤엄치는 열대어와 바다거북을 구경해요',
      tag: '신규 몰디브 휴양지 · 수상 그물해먹 & 산호초',
      img: 'assets/venue_maldives.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.36, v: 0.72 },
      spawnBoy:  { u: 0.46, v: 0.72 },
      bounds: { minU: 0.10, maxU: 0.84, minV: 0.53, maxV: 0.94 },
      hotspots: [
        { id: 'maldives_kayak_dock', label: '🛶 몰디브 투명 크리스탈 카약 승선! (산호초 바다 자유 유영)', hitU: 0.695, hitV: 0.755, hitR: 0.088, walkU: 0.600, walkV: 0.625, action: 'boat_toggle' },
        { id: 'maldives_daybed',  label: '🛏️ 수상 방갈로 캐노피 데이베드에 나란히 앉기',       hitU: 0.218, hitV: 0.542, hitR: 0.105, seats: [{ u: 0.185, v: 0.548, pose: 'sit_bed_1', facing: 1 }, { u: 0.258, v: 0.535, pose: 'sit_bed_2', facing: 1 }] },
        { id: 'maldives_table',   label: '🍹 라군 티크 테이블 트로피컬 칵테일 트레이 세팅',    hitU: 0.578, hitV: 0.585, hitR: 0.088, walkU: 0.535, walkV: 0.635, action: 'maldives_tropical_tray' },
        { id: 'maldives_hammock', label: '🏝️ 에메랄드 바다 위 수상 그물 해먹에 나란히 쉬기!', hitU: 0.768, hitV: 0.625, hitR: 0.108, seats: [{ u: 0.735, v: 0.612, pose: 'sit_bed_1', facing: -1 }, { u: 0.808, v: 0.638, pose: 'sit_bed_2', facing: -1 }] }
      ],
      quickActions: [
        { id: 'boat_toggle',            label: '🛶 투명 카약 타기!' },
        { id: 'maldives_hammock_chill', label: '🏝️ 바다 위 그물해먹' },
        { id: 'maldives_daybed_sleep',  label: '🛌 방갈로 침대 눕기' },
        { id: 'maldives_feed_lagoon',   label: '🐠 산호초 거북이·열대어' },
        { id: 'maldives_tropical_tray', label: '🍹 선셋 칵테일 트레이' }
      ]
    },
    cruise: {
      id: 'cruise',
      icon: '🚢',
      name: '로열 스타라이트 크루즈 갑판',
      shortName: '스타라이트 크루즈',
      desc: '별빛 밤바다를 가르는 초호화 크루즈 최상층 데크! 월풀 분수와 샴페인 바, 출항 뱃고동 불꽃축포와 문라이트 왈츠를 즐겨요',
      tag: '신규 초호화 크루즈 · 출항 축포 & 선상 디너',
      img: 'assets/venue_cruise.jpg?v=23',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.44, v: 0.72 },
      spawnBoy:  { u: 0.54, v: 0.72 },
      bounds: { minU: 0.14, maxU: 0.86, minV: 0.52, maxV: 0.93 },
      hotspots: [
        { id: 'cruise_loungers', label: '🏖️ 파라솔 오션 데크 썬베드에 나란히 쉬기',       hitU: 0.235, hitV: 0.615, hitR: 0.105, seats: [{ u: 0.198, v: 0.638, pose: 'sit_bed_1', facing: 1 }, { u: 0.285, v: 0.595, pose: 'sit_bed_2', facing: 1 }] },
        { id: 'cruise_pool',     label: '🚢 크루즈 월풀 분수 데크 · 출항 뱃고동 & 불꽃축포!', hitU: 0.555, hitV: 0.505, hitR: 0.102, walkU: 0.515, walkV: 0.565, action: 'cruise_horn_fireworks' },
        { id: 'cruise_bar',      label: '🥂 선상 티크 샴페인 & 젤라또 라운지 바 주문',     hitU: 0.805, hitV: 0.555, hitR: 0.095, walkU: 0.715, walkV: 0.625, action: 'cruise_champagne_bar' },
        { id: 'cruise_table',    label: '🕯️ 크루즈 선상 캔들라이트 디너 테이블 마주 앉기', hitU: 0.798, hitV: 0.725, hitR: 0.098, tableU: 0.798, tableV: 0.695, seats: [{ u: 0.742, v: 0.732, pose: 'sit_chair', facing: 1 }, { u: 0.852, v: 0.745, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'cruise_horn_fireworks',  label: '🚢 출항 뱃고동·축포!' },
        { id: 'cruise_moonlight_waltz', label: '💃 갑판 문라이트 왈츠' },
        { id: 'cruise_champagne_bar',   label: '🥂 선상 샴페인 디너' },
        { id: 'cruise_lounger_sleep',   label: '🏖️ 데크 썬베드 눕기' },
        { id: 'photobooth',             label: '📸 크루즈 인생네컷' }
      ]
    },
    venice: {
      id: 'venice',
      icon: '🛶',
      name: '베네치아 운하 곤돌라 수상마을',
      shortName: '베네치아 운하',
      desc: '황금빛 노을이 비치는 이탈리아 베네치아 운하! 둘만의 로맨틱 곤돌라를 직접 조종해 탄식의 다리 아래 소원의 종을 울려보세요',
      tag: '신규 곤돌라 배 타기 & 운하 세레나데',
      img: 'assets/venue_venice.jpg?v=25',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.196,
      spawnGirl: { u: 0.54, v: 0.82 },
      spawnBoy:  { u: 0.63, v: 0.80 },
      bounds: { minU: 0.07, maxU: 0.94, minV: 0.66, maxV: 0.94 },
      hotspots: [
        { id: 'venice_dock',   label: '🛶 베네치아 로맨틱 곤돌라 승선하기! (클릭·WASD 자유 운항)', hitU: 0.340, hitV: 0.790, hitR: 0.095, walkU: 0.340, walkV: 0.790, action: 'boat_toggle' },
        { id: 'venice_bridge', label: '🔔 탄식의 다리 황금 소원의 종 울리기!',                     hitU: 0.534, hitV: 0.462, hitR: 0.088, action: 'venice_wish_bell' },
        { id: 'venice_bistro', label: '🕯️ 노을빛 운하 테라스 카페 테이블 마주 앉기',              hitU: 0.862, hitV: 0.725, hitR: 0.095, tableU: 0.862, tableV: 0.688, seats: [{ u: 0.785, v: 0.742, pose: 'sit_chair', facing: 1 }, { u: 0.928, v: 0.718, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'boat_toggle',      label: '🛶 베네치아 곤돌라 타기!' },
        { id: 'venice_wish_bell', label: '🔔 탄식의 다리 소원종' },
        { id: 'venice_serenade',  label: '🪗 곤돌라 세레나데' },
        { id: 'venice_gelato',    label: '🍨 운하 젤라또·티라미수' },
        { id: 'photobooth',       label: '📸 베네치아 네컷' }
      ]
    },
    fishing: {
      id: 'fishing',
      icon: '🎣',
      name: '별빛 반딧불 수상 낚시터 & 나룻배',
      shortName: '반딧불 낚시터',
      desc: '원목 나룻배를 타고 노을빛 호수를 노 저어 유람하고, 타이밍 손맛 찌 낚시로 12종 물고기·보물 도감을 모아 숯불구이를 즐겨요!',
      tag: '신규 나룻배 운항 & 실시간 찌 낚시',
      img: 'assets/venue_fishing.jpg?v=25',
      isWide: true,
      defaultZoom: 1.33,
      charScale: 0.198,
      spawnGirl: { u: 0.28, v: 0.74 },
      spawnBoy:  { u: 0.36, v: 0.77 },
      bounds: { minU: 0.08, maxU: 0.73, minV: 0.58, maxV: 0.93 },
      hotspots: [
        { id: 'fishing_dock',   label: '🚣 호수 원목 나룻배 승선하기! (호수 위 자유 노젓기)', hitU: 0.495, hitV: 0.735, hitR: 0.088, walkU: 0.465, walkV: 0.720, action: 'boat_toggle' },
        { id: 'fishing_spot',   label: '🎣 호숫가 나무 낚시 의자 · 실시간 찌 낚시 캐스팅!',   hitU: 0.395, hitV: 0.625, hitR: 0.092, walkU: 0.425, walkV: 0.648, action: 'fishing_cast_or_hook' },
        { id: 'fishing_chairs', label: '🪑 호숫가 캠핑 체어에 나란히 앉기',                   hitU: 0.365, hitV: 0.615, hitR: 0.075, seats: [{ u: 0.345, v: 0.622, pose: 'sit_chair', facing: 1 }, { u: 0.402, v: 0.638, pose: 'sit_chair', facing: 1 }] },
        { id: 'fishing_grill',  label: '🐟 돌화덕 숯불 생선구이 & 피크닉 테이블 만찬!',       hitU: 0.175, hitV: 0.585, hitR: 0.095, tableU: 0.192, tableV: 0.565, walkU: 0.215, walkV: 0.635, action: 'fishing_grill_feast' }
      ],
      quickActions: [
        { id: 'boat_toggle',          label: '🚣 호수 나룻배 타기!' },
        { id: 'fishing_cast_or_hook', label: '🎣 찌 낚시 캐스팅!' },
        { id: 'fishing_grill_feast',  label: '🐟 숯불 생선구이 만찬' },
        { id: 'fishing_fireflies',    label: '✨ 호수 반딧불이 군무' },
        { id: 'photobooth',           label: '📸 낚시터 인생네컷' }
      ]
    },
    kart: {
      id: 'kart',
      icon: '🏎️',
      name: '레인보우 오션뷰 카트 레이싱 서킷',
      shortName: '카트 레이싱장',
      desc: '노을빛 바다가 펼쳐진 해안 레이싱 서킷! 핑크·스카이 커플 고카트에 탑승해 부스터 패드를 밟으며 3바퀴 타임어택 레이스를 펼쳐요!',
      tag: '신규 커플 카트 주행 & 3바퀴 레이스',
      img: 'assets/venue_kart.jpg?v=25',
      isWide: true,
      defaultZoom: 1.30,
      charScale: 0.190,
      spawnGirl: { u: 0.39, v: 0.75 },
      spawnBoy:  { u: 0.45, v: 0.79 },
      bounds: { minU: 0.07, maxU: 0.93, minV: 0.34, maxV: 0.91 },
      hotspots: [
        { id: 'kart_start_arch', label: '🏁 체크무늬 스타트 아치 · 3바퀴 타임어택 레이스 시작!', hitU: 0.352, hitV: 0.685, hitR: 0.105, action: 'kart_start_race' },
        { id: 'kart_podium',     label: '🏆 우승자 시상대 포디움 기념 세리머니!',                hitU: 0.675, hitV: 0.562, hitR: 0.088, action: 'kart_podium_ceremony' },
        { id: 'kart_pitstop',    label: '🔧 파스텔 피트스톱 차고 · 카트 탑승/하차 전환',         hitU: 0.155, hitV: 0.365, hitR: 0.088, action: 'kart_mount_toggle' }
      ],
      quickActions: [
        { id: 'kart_start_race',      label: '🏁 3바퀴 레이스 스타트!' },
        { id: 'kart_mount_toggle',    label: '🏎️ 커플 카트 탑승/하차' },
        { id: 'kart_turbo_drift',     label: '⚡ 부스터 드리프트!' },
        { id: 'kart_podium_ceremony', label: '🏆 시상대 세리머니' },
        { id: 'photobooth',           label: '📸 서킷 우승 네컷' }
      ]
    },
    cablecar: {
      id: 'cablecar',
      icon: '🚡',
      name: '파노라마 크리스탈 해상 케이블카',
      shortName: '해상 케이블카',
      desc: '바닥이 투명한 크리스탈 케이블카를 타고 피오르드 협곡 하늘을 날고, 아찔한 유리 스카이워크와 하트 사랑의 자물쇠를 채워요!',
      tag: '신규 해상 케이블카 & 사랑의 자물쇠',
      img: 'assets/venue_cablecar.jpg?v=25',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.195,
      spawnGirl: { u: 0.31, v: 0.78 },
      spawnBoy:  { u: 0.39, v: 0.78 },
      bounds: { minU: 0.10, maxU: 0.85, minV: 0.57, maxV: 0.93 },
      hotspots: [
        { id: 'cablecar_station',  label: '🚡 파노라마 크리스탈 해상 케이블카 탑승하기!',     hitU: 0.215, hitV: 0.565, hitR: 0.105, walkU: 0.205, walkV: 0.625, action: 'cablecar_ride_toggle' },
        { id: 'cablecar_padlocks', label: '🔐 하트 난간에 우리 이름 사랑의 자물쇠 채우기!',   hitU: 0.422, hitV: 0.665, hitR: 0.088, walkU: 0.395, walkV: 0.735, action: 'cablecar_lock_padlock' },
        { id: 'cablecar_skywalk',  label: '🌉 아찔한 투명 유리 바닥 스카이워크 끝까지 걷기!', hitU: 0.765, hitV: 0.648, hitR: 0.098, action: 'cablecar_skywalk' },
        { id: 'cablecar_bench',    label: '🪑 노을 피오르드 전망 나무 벤치에 나란히 앉기',    hitU: 0.168, hitV: 0.805, hitR: 0.082, seats: [{ u: 0.152, v: 0.778, pose: 'sit_chair', facing: 1 }, { u: 0.180, v: 0.832, pose: 'sit_chair', facing: 1 }] }
      ],
      quickActions: [
        { id: 'cablecar_ride_toggle',  label: '🚡 크리스탈 케이블카 탑승!' },
        { id: 'cablecar_lock_padlock', label: '🔐 사랑의 자물쇠 채우기' },
        { id: 'cablecar_skywalk',      label: '🌉 유리 스카이워크 산책' },
        { id: 'fireworks',             label: '🎆 협곡 노을 불꽃축포' },
        { id: 'photobooth',            label: '📸 전망대 인생네컷' }
      ]
    },
    cooking: {
      id: 'cooking',
      icon: '🍳',
      name: '커플 쿠킹 & 베이킹 클래스 스튜디오',
      shortName: '쿠킹·베이킹 공방',
      desc: '햇살 가득한 프렌치 키친 스튜디오! 반죽 손질부터 플람베 불꽃 조리, 화덕 오븐 굽기, 2단 생딸기 하트 케이크 데코와 시식까지 함께해요!',
      tag: '신규 4단계 쿠킹 & 기념일 케이크 클래스',
      img: 'assets/venue_cooking.jpg?v=25',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.50, v: 0.75 },
      spawnBoy:  { u: 0.59, v: 0.75 },
      bounds: { minU: 0.10, maxU: 0.92, minV: 0.55, maxV: 0.93 },
      hotspots: [
        { id: 'cooking_island', label: '👩‍🍳 마블 쿠킹 아일랜드 · 다음 요리/케이크 단계 진행!', hitU: 0.315, hitV: 0.585, hitR: 0.115, walkU: 0.465, walkV: 0.685, action: 'cooking_next_step' },
        { id: 'cooking_hearth', label: '🔥 아치형 벽돌 화덕 오븐 · 노릇노릇 베이킹 가열!',     hitU: 0.695, hitV: 0.475, hitR: 0.092, walkU: 0.655, walkV: 0.615, action: 'cooking_oven_bake' },
        { id: 'cooking_table',  label: '🍽️ 원형 오크 다이닝 테이블에 마주 앉아 완성 요리 시식!', hitU: 0.840, hitV: 0.675, hitR: 0.095, tableU: 0.840, tableV: 0.650, seats: [{ u: 0.778, v: 0.668, pose: 'sit_chair', facing: 1 }, { u: 0.902, v: 0.702, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'cooking_next_step',  label: '👩‍🍳 쿠킹 1단계: 반죽·손질!' },
        { id: 'cooking_oven_bake',  label: '🔥 플람베 & 화덕 오븐' },
        { id: 'cooking_taste_cake', label: '🎂 완성 케이크 시식·건배' },
        { id: 'cooking_reset',      label: '🔄 새 레시피 다시 시작' },
        { id: 'photobooth',         label: '📸 쿠킹클래스 네컷' }
      ]
    },
    pottery: {
      id: 'pottery',
      icon: '🏺',
      name: '물레 도자기 & 오르골 세라믹 공방',
      shortName: '도자기·오르골 공방',
      desc: '빙글빙글 도는 물레 위에 백자 점토를 올려 커플 머그컵을 빚고, 하트 유약 페인팅과 벽돌 가마 소성, 도자기 오르골 멜로디를 감상해요!',
      tag: '신규 4단계 물레 도자기 & 오르골 제작',
      img: 'assets/venue_pottery.jpg?v=25',
      isWide: true,
      defaultZoom: 1.32,
      charScale: 0.200,
      spawnGirl: { u: 0.46, v: 0.75 },
      spawnBoy:  { u: 0.55, v: 0.75 },
      bounds: { minU: 0.12, maxU: 0.90, minV: 0.56, maxV: 0.93 },
      hotspots: [
        { id: 'pottery_wheels',      label: '🏺 커플 회전 물레 작업대 · 물레 성형 단계 진행!',      hitU: 0.275, hitV: 0.615, hitR: 0.115, seats: [{ u: 0.165, v: 0.692, pose: 'sit_chair', facing: 1 }, { u: 0.238, v: 0.742, pose: 'sit_chair', facing: 1 }] },
        { id: 'pottery_kiln',        label: '🔥 전통 벽돌 도자기 가마 · 1250°C 유약 소성하기!',    hitU: 0.718, hitV: 0.485, hitR: 0.095, walkU: 0.615, walkV: 0.635, action: 'pottery_fire_kiln' },
        { id: 'pottery_paint_table', label: '🎨 도자기 하트 유약 페인팅 & 오르골 조립 테이블 착석', hitU: 0.805, hitV: 0.685, hitR: 0.105, tableU: 0.805, tableV: 0.655, seats: [{ u: 0.665, v: 0.758, pose: 'sit_chair', facing: 1 }, { u: 0.892, v: 0.825, pose: 'sit_chair', facing: -1 }] }
      ],
      quickActions: [
        { id: 'pottery_next_step', label: '🏺 도자기 1단계: 점토 올리기!' },
        { id: 'pottery_fire_kiln', label: '🔥 벽돌 가마 소성하기' },
        { id: 'pottery_musicbox',  label: '🎶 도자기 오르골 태엽 감기' },
        { id: 'pottery_reset',     label: '🔄 새 도자기 다시 빚기' },
        { id: 'photobooth',        label: '📸 도자기공방 네컷' }
      ]
    },
    xmastree: {
      id: 'xmastree',
      icon: '🌟',
      name: '해피빌 로열 크리스마스 대형 트리 광장',
      shortName: '크리스마스 트리광장',
      desc: '오로라 밤하늘 아래 25m 로열 자이언트 크리스마스 트리! 시네마틱 트리 점등식과 직접 달아보는 오너먼트·소원카드, 하늘을 나는 루돌프 썰매와 5음계 캐롤 종각을 즐겨요!',
      tag: '스페셜 크리스마스 · 그랜드 점등식 & 오너먼트 꾸미기 & 하늘썰매',
      img: 'assets/venue_xmastree.jpg?v=26',
      isWide: true,
      defaultZoom: 1.28,
      charScale: 0.194,
      spawnGirl: { u: 0.45, v: 0.88 },
      spawnBoy:  { u: 0.55, v: 0.88 },
      bounds: { minU: 0.08, maxU: 0.92, minV: 0.69, maxV: 0.95 },
      hotspots: [
        { id: 'xmas_star_topper',    label: '🌟 베들레헴 황금별 · 시네마틱 그랜드 트리 점등식 시작!',     hitU: 0.500, hitV: 0.105, hitR: 0.072, walkU: 0.500, walkV: 0.840, action: 'xmas_lighting_ceremony' },
        { id: 'xmas_gift_pedestal',  label: '🎁 트리 아래 크리스마스 이브 시크릿 선물상자 열기!',         hitU: 0.500, hitV: 0.728, hitR: 0.102, walkU: 0.500, walkV: 0.832, action: 'xmas_secret_gift' },
        { id: 'xmas_bell_pavilion',  label: '🔔 5음계 황금 캐롤 종각 · 크리스마스 캐롤 핸드벨 합주!',     hitU: 0.203, hitV: 0.625, hitR: 0.095, walkU: 0.225, walkV: 0.775, action: 'xmas_carol_bells' },
        { id: 'xmas_snowglobe_dome', label: '🔮 크리스탈 스노우글로브 포토돔 벨벳 커플 소파에 나란히 앉기!', hitU: 0.832, hitV: 0.688, hitR: 0.096, seats: [{ u: 0.812, v: 0.706, pose: 'sit_chair', facing: -1 }, { u: 0.852, v: 0.714, pose: 'sit_chair', facing: -1 }] },
        { id: 'xmas_cocoa_brazier',  label: '☕ 장작 화로 옆 마시멜로 핫초코 & 온기 나누기',              hitU: 0.892, hitV: 0.768, hitR: 0.072, walkU: 0.815, walkV: 0.795, action: 'xmas_cocoa_toast' }
      ],
      quickActions: [
        { id: 'xmas_lighting_ceremony', label: '✨ 그랜드 트리 점등식!' },
        { id: 'xmas_decorate_mode',     label: '🎀 트리 오너먼트 달기' },
        { id: 'xmas_sleigh_toggle',     label: '🦌 루돌프 하늘썰매!' },
        { id: 'xmas_carol_bells',       label: '🔔 캐롤 핸드벨 합주' },
        { id: 'xmas_secret_gift',       label: '🎁 이브 선물교환!' },
        { id: 'xmas_light_palette',     label: '🌈 트리 조명테마 전환' }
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

  // Speed Boost & Skate Physics State
  let shiftHeld = false;
  const boostUntil = { girl: 0, boy: 0 };
  const spinJumps = { girl: 0, boy: 0 };
  const iceTrails = [];
  const lastTrailPos = { girl: { u: 0, v: 0 }, boy: { u: 0, v: 0 } };
  let starGame = { active: false, endsAt: 0, score: 0, stars: [] };

  // Amusement Park 5 Rides State!
  let ferrisAngle = 0;
  let carouselAngle = 0;
  let vikingAngle = 0;
  let teacupAngle = 0;
  let skyBalloonPos = { u: 0.66, v: 0.15 };

  const activeThemeRide = {
    girl: { type: '', until: 0 }, // '' | 'ferris' | 'carousel' | 'viking' | 'teacup' | 'balloon'
    boy:  { type: '', until: 0 }
  };
  const balloonStacks = { girl: [], boy: [] };
  const fireworks = [];

  // Aquarium 12-Species Ecosystem + Snorkel Underwater Diving & Creature Riding!
  let aquaInitialized = false;
  let bigCreatures = [];
  let extraMarineLife = [];
  let jellySwarm = [];
  let tropicalSchool = [];
  let fishFoods = [];
  let jellyColorIdx = 0;
  let fishHeartUntil = 0;
  const JELLY_TINTS = [
    'rgba(244, 114, 182, 0.34)',
    'rgba(56, 189, 248, 0.36)',
    'rgba(192, 132, 252, 0.36)',
    'rgba(74, 222, 128, 0.34)'
  ];

  const tankDive = {
    girl: { active: false, u: 0.44, v: 0.36, targetU: 0.44, targetV: 0.36, facing: -1, ridingIdx: -1, bubbleTimer: 0 },
    boy:  { active: false, u: 0.54, v: 0.36, targetU: 0.54, targetV: 0.36, facing: -1, ridingIdx: -1, bubbleTimer: 0 }
  };

  // Safari & Healing Zoo Living Habitat State!
  let zooInitialized = false;
  let zooState = {
    giraffe:  { u: 0.18, v: 0.47, dir: 1, feedUntil: 0 },
    elephant: { u: 0.29, v: 0.49, dir: -1, sprayUntil: 0, feedUntil: 0 },
    panda:    { u: 0.425, v: 0.515, feedUntil: 0 },
    capybara: { u: 0.532, v: 0.512, feedUntil: 0 },
    penguins: [
      { u: 0.745, v: 0.625, dir: 1, hop: 0 },
      { u: 0.795, v: 0.642, dir: -1, hop: 0 }
    ],
    flamingos: [
      { u: 0.845, v: 0.558, phase: 0.4 },
      { u: 0.902, v: 0.576, phase: 2.2 }
    ],
    treats: [] // { u, v, icon, bornAt }
  };

  // Plaza Doves, Bluebirds & Birdseed
  let plazaDoves = [];
  let plazaBluebirds = [];
  let plazaSeeds = [];
  let coinArcs = [];
  let fountainWish = { text: '', expiresAt: 0 };

  // Lake Park Ducks (Mother + 2 Trailing Ducklings) & Swan Couple
  let parkDucks = { u: 0.68, v: 0.16, targetU: 0.56, targetV: 0.15, dir: -1, flipSmooth: 1, trail: [] };
  let parkSwans = { u: 0.82, v: 0.12, targetU: 0.72, targetV: 0.13, dir: -1, flipSmooth: 1 };
  let lakeRipples = [];

  // Cafe & Board Cafe
  let cafeTableOrders = [];
  let activeDiceBanner = { text: '', expiresAt: 0 };
  const ambientMotifs = [];

  // Luxury Sky Hotel, Tropical Resort Pool, Sunset Beach, Starlit Onsen & Glamping State!
  const hotelJacuzzi = { girl: false, boy: false };
  let hotelPlatterUntil = 0;
  const poolTubes = { girl: 0, boy: 0 }; // 0: none, 1: flamingo, 2: donut, 3: ducky
  const poolSlides = { girl: 0, boy: 0 }; // timestamp of active slide whoosh
  let poolSplashArcs = [];
  const onsenBathing = { girl: false, boy: false };
  let onsenMatchaUntil = 0;
  let campShootingStars = [];
  let campBbqUntil = 0;

  // v19 Calibrated Rooftop Cinema Projector Screen Inner Bezel Quad (Sub-Pixel Verified on 1344x756 venue_cinema.jpg!)
  let cinemaChannel = 0; // 0: Native Twilight Cloudscape, 1: Rosy Aurora Tint, 2: Golden Sunset Tint
  const CINEMA_FILMS = [
    { title: '🌠 황혼의 도심 별빛 필름', tint: 'rgba(56, 189, 248, 0.06)', beam: 'rgba(125, 211, 252, 0.13)' },
    { title: '🌸 로즈 오로라 로맨스 필름', tint: 'rgba(244, 114, 182, 0.18)', beam: 'rgba(244, 114, 182, 0.15)' },
    { title: '🌅 골든 아워 노을 필름', tint: 'rgba(251, 146, 60, 0.18)', beam: 'rgba(253, 224, 71, 0.15)' }
  ];
  const CINEMA_SCREEN_QUAD = [
    { u: 0.4702, v: 0.2116 }, // TL
    { u: 0.6734, v: 0.2545 }, // TR
    { u: 0.6728, v: 0.5198 }, // BR
    { u: 0.4702, v: 0.4537 }  // BL
  ];
  let skyLanterns = []; // { u, v, driftU, speedV, label, bornAt }
  let nmTableFoodUntil = 0;
  let yachtDolphins = []; // { u0, v0, du, apexV, dir, bornAt, duration }
  let yachtTitanicUntil = 0;
  let yachtHelmBoostUntil = 0;

  // v21: 10 Brand-New Venues Live Simulation & Interactive State!
  let botanicalButterflies = [];
  let botButterflyCallUntil = 0;
  let botTableTeaUntil = 0;
  let obsConstellationUntil = 0;
  let obsConstellationStartedAt = 0;
  let obsArmillaryUntil = 0;
  const skiSnowboard = { girl: false, boy: false };
  const skiGondolaRide = { girl: false, boy: false };
  let skiGondolaPhase = 0;
  let skiAuroraBoostUntil = 0;
  let chaletPianoUntil = 0;
  let chaletTeaUntil = 0;
  let artLightMode = 0; // 0: Daylight Skylight, 1: Golden Docent Spotlights, 2: Starry-Night Indigo Mood
  let catCafePets = [];
  let catChuruUntil = 0;
  let catChuruTarget = { u: 0.48, v: 0.66 };
  let catLatteUntil = 0;
  let arcBowlingStartedAt = 0;
  let arcClawStartedAt = 0;
  let arcDanceUntil = 0;
  let skyPianoUntil = 0;
  let skyCourseUntil = 0;
  let sanBellStartedAt = 0;
  let sanTableToastUntil = 0;
  let uwDomeCreatures = [];
  let uwBiolumMode = 0;
  let uwDessertUntil = 0;

  // v23: 10 More Studio Date Venues Live Simulation & Screen Quad State!
  const KARAOKE_SCREEN_QUAD = [
    { u: 0.3728, v: 0.2765 }, // TL (Sub-pixel calibrated on 1344x756 venue_karaoke.jpg)
    { u: 0.6265, v: 0.2765 }, // TR
    { u: 0.6265, v: 0.5304 }, // BR
    { u: 0.3728, v: 0.5304 }  // BL
  ];
  let ranchSheep = [];
  let ranchHayUntil = 0;
  let ranchHayTarget = { u: 0.50, v: 0.68 };
  let ranchTableUntil = 0;
  let bambooKoi = [];
  let bambooFireflyBoostUntil = 0;
  let bambooChimeStartedAt = 0;
  let bambooTeaUntil = 0;
  let bambooKoiFeedUntil = 0;
  let iglooAuroraBoostUntil = 0;
  let iglooBellStartedAt = 0;
  let santaTreeMode = 0;
  let santaGiftStartedAt = 0;
  let santaWineUntil = 0;
  let perfumeAuraIdx = 0;
  let perfumeAuraUntil = 0;
  let perfumeRingStartedAt = 0;
  let karaokeDiscoMode = 0;
  let karaokeDuetUntil = 0;
  let karaokeScoreBannerUntil = 0;
  let hangangFountainOn = true;
  let hangangRamyunUntil = 0;
  let witchPatronusStartedAt = 0;
  let witchBooksBoostUntil = 0;
  let witchOrbBanner = { text: '', expiresAt: 0 };
  let maldivesLagoonFish = [];
  let maldivesFeedUntil = 0;
  let maldivesTrayUntil = 0;
  let cruiseHornStartedAt = 0;
  let cruiseWaltzUntil = 0;
  let cruiseTableUntil = 0;

  // ==========================================================================
  // v25: UNIVERSAL STEERABLE BOAT ENGINE (5 MAPS) + 6 NEW VENUE PROGRAMS STATE
  // ==========================================================================
  const BOAT_CONFIGS = {
    venice: {
      kind: 'gondola',
      name: '베네치아 로맨틱 곤돌라',
      icon: '🛶',
      btnOn: '🛶 베네치아 곤돌라 타기!',
      btnOff: '⚓ 선착장에 하선하기',
      rideLabel: '· 🛶 곤돌라 운항 중',
      dockU: 0.340, dockV: 0.790,
      spawnU: 0.420, spawnV: 0.620,
      speed: 0.21,
      water: { minU: 0.08, maxU: 0.92, minV: 0.51, maxV: 0.72 }
    },
    fishing: {
      kind: 'rowboat',
      name: '호수 원목 나룻배',
      icon: '🚣',
      btnOn: '🚣 호수 나룻배 타기!',
      btnOff: '⚓ 나루터에 하선하기',
      rideLabel: '· 🚣 나룻배 노젓기',
      dockU: 0.485, dockV: 0.725,
      spawnU: 0.640, spawnV: 0.610,
      speed: 0.20,
      water: { minU: 0.56, maxU: 0.92, minV: 0.47, maxV: 0.76 }
    },
    park: {
      kind: 'swanboat',
      name: '하트 백조 오리배',
      icon: '🦢',
      btnOn: '🦢 호수 오리배 타기!',
      btnOff: '⚓ 호숫가에 하선하기',
      rideLabel: '· 🦢 백조 오리배',
      dockU: 0.560, dockV: 0.340,
      spawnU: 0.660, spawnV: 0.170,
      speed: 0.20,
      water: { minU: 0.49, maxU: 0.93, minV: 0.08, maxV: 0.25 }
    },
    hangang: {
      kind: 'tubester',
      name: '한강 LED 튜브스터 보트',
      icon: '🚤',
      btnOn: '🚤 한강 튜브스터 보트!',
      btnOff: '⚓ 한강 둔치 하선하기',
      rideLabel: '· 🚤 한강 튜브스터',
      dockU: 0.485, dockV: 0.580,
      spawnU: 0.640, spawnV: 0.430,
      speed: 0.22,
      water: { minU: 0.44, maxU: 0.93, minV: 0.36, maxV: 0.49 }
    },
    maldives: {
      kind: 'kayak',
      name: '몰디브 투명 크리스탈 카약',
      icon: '🛶',
      btnOn: '🛶 투명 카약 타기!',
      btnOff: '⚓ 방갈로 데크 하선하기',
      rideLabel: '· 🛶 투명 산호 카약',
      dockU: 0.600, dockV: 0.625,
      spawnU: 0.770, spawnV: 0.740,
      speed: 0.21,
      water: { minU: 0.66, maxU: 0.93, minV: 0.46, maxV: 0.88 }
    }
  };

  const coupleBoat = {
    active: false,
    venue: '',
    girl: false,
    boy: false,
    u: 0.50,
    v: 0.60,
    targetU: 0.50,
    targetV: 0.60,
    facing: 1,
    moving: false,
    oarPhase: 0,
    wakes: []
  };

  const FISH_SPECIES = [
    { id: 'trout',    name: '별빛 무지개송어',      rarity: '일반',       col: '#38bdf8', fin: '#f472b6' },
    { id: 'smelt',    name: '크리스탈 은빛빙어',    rarity: '일반',       col: '#e2e8f0', fin: '#93c5fd' },
    { id: 'carp',     name: '비단 홍백코이',        rarity: '일반',       col: '#fb7185', fin: '#ffffff' },
    { id: 'mandarin', name: '달빛 금빛쏘가리',      rarity: '★레어',      col: '#facc15', fin: '#ca8a04' },
    { id: 'salmon',   name: '루비 노을연어',        rarity: '★레어',      col: '#f97316', fin: '#fda4af' },
    { id: 'heartfish',name: '핑크 하트엔젤어',      rarity: '★레어',      col: '#f472b6', fin: '#ec4899' },
    { id: 'puffer',   name: '동글 별사탕복어',      rarity: '★레어',      col: '#a78bfa', fin: '#fde047' },
    { id: 'catfish',  name: '반딧불 수염메기',      rarity: '일반',       col: '#64748b', fin: '#38bdf8' },
    { id: 'goldkoi',  name: '황금 행운잉어',        rarity: '★★전설 SSR', col: '#fde047', fin: '#f59e0b' },
    { id: 'dragonkoi',name: '전설의 은하수 용왕어', rarity: '★★전설 SSR', col: '#67e8f9', fin: '#f472b6' },
    { id: 'pearl',    name: '무지개 진주조개 보물', rarity: '★★전설 SSR', col: '#fbcfe8', fin: '#fef08a' },
    { id: 'bottle',   name: '유리병 타임캡슐 편지', rarity: '★★전설 SSR', col: '#bae6fd', fin: '#38bdf8' }
  ];

  const fishingProg = {
    phase: 'idle', // 'idle' | 'waiting' | 'bite' | 'caught'
    angler: 'girl',
    bobberU: 0.65,
    bobberV: 0.61,
    nextPhaseAt: 0,
    lastCatch: null,
    catchStartedAt: 0,
    totalCaught: 0,
    dexSet: new Set()
  };
  let fishingGrillUntil = 0;
  let fishingFireflyBoostUntil = 0;

  // Venice State
  let veniceBellStartedAt = 0;
  let veniceSerenadeUntil = 0;
  let veniceGelatoUntil = 0;

  // Go-Kart Circuit & 3-Lap Time-Attack Race State
  const kartMounted = { girl: true, boy: true };
  const KART_BOOST_PADS = [
    { u: 0.112, v: 0.542 },
    { u: 0.162, v: 0.432 },
    { u: 0.870, v: 0.535 },
    { u: 0.880, v: 0.745 },
    { u: 0.582, v: 0.862 }
  ];
  const KART_AI_WAYPOINTS = [
    { u: 0.22, v: 0.62 },
    { u: 0.11, v: 0.53 },
    { u: 0.18, v: 0.42 },
    { u: 0.42, v: 0.37 },
    { u: 0.48, v: 0.45 },
    { u: 0.74, v: 0.47 },
    { u: 0.88, v: 0.56 },
    { u: 0.88, v: 0.75 },
    { u: 0.60, v: 0.86 },
    { u: 0.35, v: 0.71 }
  ];
  const KART_CHECKPOINTS = [
    { u: 0.14, v: 0.49 },
    { u: 0.52, v: 0.43 },
    { u: 0.88, v: 0.66 },
    { u: 0.35, v: 0.70 } // Finish Line Arch!
  ];
  const kartBoostPadCooldown = { girl: 0, boy: 0 };
  const kartRace = {
    active: false,
    startedAt: 0,
    countdownUntil: 0,
    lap: 1,
    totalLaps: 3,
    cpIndex: 0,
    aiWpIndex: 0,
    bestMs: 0,
    finishBannerUntil: 0,
    lastFinishSec: ''
  };

  // Panoramic Glass Cable-Car & Love Padlocks State
  const cableCarRide = { girl: false, boy: false };
  let cableCarPhase = 0;
  let cablePadlockKeyArcAt = 0;
  let couplePadlocks = [];
  try {
    const rawLocks = JSON.parse(localStorage.getItem('couple_skywalk_padlocks_v25') || '[]');
    if (Array.isArray(rawLocks)) couplePadlocks = rawLocks.slice(-12);
  } catch (_) {}

  // 4-Step Co-Op Cooking & Baking Studio State (0..4)
  let cookingStage = 0;
  let cookingBakeStartedAt = 0;

  // 4-Step Spinning Potter's Wheel & Ceramic Music-Box State (0..4)
  let potteryStage = 0;
  let potteryWheelAngle = 0;
  let potteryKilnStartedAt = 0;
  let potteryMusicBoxUntil = 0;

  // ==========================================================================
  // v26: AAA GRAND CHRISTMAS TREE SANCTUARY STATE (xmastree)
  //      - 64-Bulb 7-Tier Spiral Illumination + 5.2s Cinematic Lighting Ceremony
  //      - Direct-Click 8-Type Cel-Shaded Ornament & Couple Wish-Card Decorator
  //      - Free-Flying Steerable Rudolph Santa Sleigh (assets/xmas_rudolph_sleigh.png)
  //      - Playable 5-Bell Golden Carol Pavilion + Crystal Snowglobe + Secret Gifts
  // ==========================================================================
  const XMAS_LIGHT_PALETTES = [
    { name: '✨ 로열 샴페인 골드',     cols: ['#fef08a', '#fde047', '#fed7aa', '#ffffff'] },
    { name: '🎄 클래식 루비·에메랄드', cols: ['#ef4444', '#4ade80', '#fde047', '#ffffff'] },
    { name: '❄️ 프로즌 아이스 크리스탈', cols: ['#38bdf8', '#e0f2fe', '#c084fc', '#ffffff'] },
    { name: '💖 로맨틱 핑크 하트',     cols: ['#f472b6', '#fda4af', '#fef08a', '#fbcfe8'] },
    { name: '🌈 캐롤 레인보우 심포니', cols: ['#f43f5e', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'] }
  ];

  // Precomputed 64 Garland Fairy Bulbs following the exact 7 garland drapes of venue_xmastree.jpg
  const XMAS_TREE_BULBS = (() => {
    const arr = [];
    const tiers = 7;
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1); // 0 top .. 1 bottom
      const baseV = 0.165 + frac * 0.475;
      const halfSpan = 0.022 + frac * 0.098;
      const count = 6 + Math.round(frac * 6);
      for (let i = 0; i < count; i++) {
        const s = count > 1 ? (i / (count - 1)) * 2 - 1 : 0; // -1 .. +1
        const sag = (1 - s * s) * (0.012 + frac * 0.014);
        arr.push({
          u: 0.500 + s * halfSpan,
          v: baseV + sag,
          tier: t,
          idx: arr.length
        });
      }
    }
    return arr;
  })();

  const XMAS_ORNAMENT_TYPES = [
    { id: 'ruby_heart',     name: '🔴 루비 하트 볼' },
    { id: 'gold_star',      name: '🌟 황금 베들레헴 별' },
    { id: 'gingerbread',    name: '🍪 진저브레드 쿠키' },
    { id: 'carol_bell',     name: '🔔 황금 리본 캐롤종' },
    { id: 'candy_cane',     name: '🍬 페퍼민트 지팡이캔디' },
    { id: 'ice_crystal',    name: '❄️ 크리스탈 눈꽃결정' },
    { id: 'santa_stocking', name: '🧦 산타 선물양말' },
    { id: 'wish_card',      name: '💌 크리스마스 소원카드' }
  ];

  const XMAS_WISH_TEMPLATES = [
    '메리 크리스마스! 내년에도 우리 지금처럼 행복하자 ♥',
    '추운 겨울에도 손 꼭 잡고 평생 함께 걷기 🎄✨',
    '우리 둘만의 첫 해피빌 자이언트 소원트리 ★',
    '올 한 해 내 옆에 있어줘서 제일 고마워 사랑해 ♥',
    '2027년에도 반짝반짝 꽃길만 걷게 해주세요 🌟'
  ];

  const XMAS_PAVILION_BELLS = [
    { u: 0.105, v: 0.556, freq: 698.46, note: 'F5',  col: '#fde047' },
    { u: 0.170, v: 0.546, freq: 783.99, note: 'G5',  col: '#fda4af' },
    { u: 0.203, v: 0.534, freq: 880.00, note: 'A5',  col: '#fef08a' },
    { u: 0.236, v: 0.544, freq: 932.33, note: 'Bb5', col: '#7dd3fc' },
    { u: 0.260, v: 0.558, freq: 1046.50, note: 'C6', col: '#c084fc' }
  ];

  const XMAS_SECRET_GIFTS = [
    { icon: '🧣', title: '커플 레드 캐시미어 목도리',   msg: '포근하게 둘이 함께 두르는 크리스마스 커플 목도리 당첨!! ♥' },
    { icon: '🎠', title: '황금 회전목마 크리스탈 오르골', msg: '태엽을 감으면 별빛 캐롤이 흐르는 한정판 오르골 선물!! ✨' },
    { icon: '💍', title: '화이트골드 눈꽃 커플링',       msg: '영원히 변치 않는 눈꽃 다이아 커플링이 상자 속에서 반짝여요!! 💖' },
    { icon: '🎂', title: '성탄절 생딸기 부쉬드노엘 케이크', msg: '달콤한 초콜릿 통나무와 생딸기가 올라간 크리스마스 케이크!! 🍓' },
    { icon: '💌', title: '진심 가득 크리스마스 손편지',   msg: '"올해도 내 곁에 있어줘서 고마워, 메리 크리스마스 내 사랑 ♥"' },
    { icon: '🌟', title: '베들레헴 별빛 소원 펜던트',     msg: '두 사람의 크리스마스 소원을 이뤄주는 황금 별빛 목걸이!! 🌟' }
  ];

  let xmasPaletteIdx = 0;
  let xmasLightingStartedAt = 0; // >0 during 5.2s cinematic lighting ceremony
  let xmasDecorateMode = false;
  let xmasBrushIdx = 0;
  let xmasBellRings = []; // { idx, bornAt }
  let xmasCarolTimers = [];
  let xmasGiftBanner = { text: '', title: '', expiresAt: 0, bornAt: 0 };
  let xmasSnowglobeFlurryUntil = 0;

  let xmasOrnaments = [
    { u: 0.478, v: 0.255, kind: 'gold_star',      wish: '', seed: 0.4 },
    { u: 0.528, v: 0.315, kind: 'ruby_heart',     wish: '', seed: 1.3 },
    { u: 0.455, v: 0.395, kind: 'gingerbread',    wish: '', seed: 2.2 },
    { u: 0.545, v: 0.445, kind: 'wish_card',      wish: '메리 크리스마스! 우리 영원히 행복하자 ♥', seed: 3.1 },
    { u: 0.442, v: 0.535, kind: 'candy_cane',     wish: '', seed: 4.0 },
    { u: 0.558, v: 0.565, kind: 'santa_stocking', wish: '', seed: 4.9 }
  ];
  try {
    const savedOrns = JSON.parse(localStorage.getItem('couple_xmastree_ornaments_v26') || 'null');
    if (Array.isArray(savedOrns) && savedOrns.length > 0) {
      xmasOrnaments = savedOrns.slice(-36);
    }
  } catch (_) {}

  const xmasSleigh = {
    active: false,
    girl: false,
    boy: false,
    u: 0.26,
    v: 0.20,
    targetU: 0.26,
    targetV: 0.20,
    facing: 1,
    idlePhase: 0,
    trail: [] // { u, v, bornAt }
  };

  const pendingVenueTasks = { girl: null, boy: null };

  // ==========================================================================
  // v25: 43-NODE MAPLESTORY CONTINENT GRAPH, EDGE LIGHT-PILLAR PORTALS & WARP
  // ==========================================================================
  const WORLD_MAP_REGIONS = {
    town:   { id: 'town',   label: '🏘️ 중앙 하트타운',     color: '#f97316' },
    nature: { id: 'nature', label: '🌸 호수·낚시·숲',      color: '#10b981' },
    snow:   { id: 'snow',   label: '❄️ 설산·케이블카',     color: '#38bdf8' },
    city:   { id: 'city',   label: '🎡 시티·카트·한강',    color: '#a855f7' },
    ocean:  { id: 'ocean',  label: '🌊 베네치아·해안',     color: '#0ea5e9' }
  };

  // Calibrated 1:1 against assets/maple_worldmap.jpg across all 43 venues (all u in [0.115, 0.898] -> zero edge clipping, min separation >= 0.074)!
  const WORLD_MAP_NODES = {
    // Central Heart Town & Craft Ateliers (10)
    home:           { id: 'home',           u: 0.495, v: 0.635, region: 'town',   isHub: true,  neighbors: ['plaza', 'camping', 'beach', 'pool', 'nightmarket', 'karaoke', 'cooking'] },
    plaza:          { id: 'plaza',          u: 0.495, v: 0.495, region: 'town',   isHub: true,  neighbors: ['home', 'cafe', 'boardcafe', 'park', 'rink', 'artmuseum', 'catcafe', 'perfume', 'cooking'] },
    cafe:           { id: 'cafe',           u: 0.392, v: 0.542, region: 'town',   isHub: false, neighbors: ['plaza', 'park', 'camping', 'artmuseum', 'perfume', 'cooking', 'pottery'] },
    cooking:        { id: 'cooking',        u: 0.402, v: 0.652, region: 'town',   isHub: false, neighbors: ['home', 'cafe', 'pottery', 'plaza', 'beach'] },
    pottery:        { id: 'pottery',        u: 0.310, v: 0.568, region: 'town',   isHub: false, neighbors: ['cafe', 'perfume', 'cooking', 'camping', 'bamboo'] },
    perfume:        { id: 'perfume',        u: 0.338, v: 0.455, region: 'town',   isHub: false, neighbors: ['cafe', 'artmuseum', 'plaza', 'bamboo', 'pottery'] },
    artmuseum:      { id: 'artmuseum',      u: 0.422, v: 0.392, region: 'town',   isHub: false, neighbors: ['plaza', 'cafe', 'park', 'catcafe', 'perfume'] },
    catcafe:        { id: 'catcafe',        u: 0.575, v: 0.395, region: 'town',   isHub: false, neighbors: ['plaza', 'boardcafe', 'rink', 'artmuseum'] },
    boardcafe:      { id: 'boardcafe',      u: 0.605, v: 0.520, region: 'town',   isHub: false, neighbors: ['plaza', 'nightmarket', 'onsen', 'catcafe', 'arcadehall', 'karaoke'] },
    karaoke:        { id: 'karaoke',        u: 0.612, v: 0.625, region: 'town',   isHub: false, neighbors: ['boardcafe', 'home', 'nightmarket', 'arcadehall', 'hangang'] },

    // Nature / Firefly Fishing Lake / Highland Ranch / Bamboo Grove (8)
    park:           { id: 'park',           u: 0.345, v: 0.295, region: 'nature', isHub: false, neighbors: ['plaza', 'cafe', 'zoo', 'rink', 'botanical', 'observatory', 'artmuseum', 'bamboo', 'ranch', 'fishing'] },
    fishing:        { id: 'fishing',        u: 0.242, v: 0.352, region: 'nature', isHub: false, neighbors: ['park', 'zoo', 'bamboo', 'ranch', 'botanical'] },
    bamboo:         { id: 'bamboo',         u: 0.248, v: 0.472, region: 'nature', isHub: false, neighbors: ['park', 'zoo', 'camping', 'perfume', 'fishing', 'pottery'] },
    zoo:            { id: 'zoo',            u: 0.125, v: 0.395, region: 'nature', isHub: false, neighbors: ['park', 'camping', 'botanical', 'ranch', 'bamboo', 'fishing'] },
    camping:        { id: 'camping',        u: 0.205, v: 0.622, region: 'nature', isHub: false, neighbors: ['zoo', 'cafe', 'home', 'beach', 'santorini', 'bamboo', 'venice', 'pottery'] },
    botanical:      { id: 'botanical',      u: 0.245, v: 0.195, region: 'nature', isHub: false, neighbors: ['park', 'zoo', 'observatory', 'ranch', 'fishing'] },
    observatory:    { id: 'observatory',    u: 0.395, v: 0.152, region: 'nature', isHub: false, neighbors: ['botanical', 'park', 'chalet'] },
    ranch:          { id: 'ranch',          u: 0.125, v: 0.238, region: 'nature', isHub: false, neighbors: ['botanical', 'zoo', 'park', 'fishing'] },

    // Snow Peaks / Royal Christmas Tree Plaza / Cable-Car / Ski / Igloo / Santa Village / Onsen (8)
    chalet:         { id: 'chalet',         u: 0.505, v: 0.165, region: 'snow',   isHub: false, neighbors: ['observatory', 'rink', 'ski', 'igloo'] },
    ski:            { id: 'ski',            u: 0.635, v: 0.148, region: 'snow',   isHub: false, neighbors: ['chalet', 'rink', 'onsen', 'igloo', 'santa', 'cablecar'] },
    rink:           { id: 'rink',           u: 0.558, v: 0.278, region: 'snow',   isHub: false, neighbors: ['plaza', 'park', 'onsen', 'chalet', 'ski', 'catcafe', 'xmastree'] },
    cablecar:       { id: 'cablecar',       u: 0.715, v: 0.215, region: 'snow',   isHub: false, neighbors: ['ski', 'igloo', 'onsen', 'santa'] },
    onsen:          { id: 'onsen',          u: 0.692, v: 0.320, region: 'snow',   isHub: false, neighbors: ['rink', 'boardcafe', 'amusement', 'ski', 'santa', 'cablecar'] },
    igloo:          { id: 'igloo',          u: 0.778, v: 0.130, region: 'snow',   isHub: false, neighbors: ['ski', 'santa', 'chalet', 'cablecar', 'xmastree'] },
    santa:          { id: 'santa',          u: 0.808, v: 0.242, region: 'snow',   isHub: false, neighbors: ['igloo', 'ski', 'onsen', 'amusement', 'witchcastle', 'cablecar', 'xmastree'] },
    xmastree:       { id: 'xmastree',       u: 0.885, v: 0.145, region: 'snow',   isHub: true,  neighbors: ['santa', 'igloo', 'witchcastle', 'rink', 'plaza'] },

    // Starlight City / Kart Racing Circuit / Magic Castle / Hangang (9)
    witchcastle:    { id: 'witchcastle',    u: 0.895, v: 0.255, region: 'city',   isHub: false, neighbors: ['amusement', 'skyrestaurant', 'arcadehall', 'santa', 'xmastree'] },
    amusement:      { id: 'amusement',      u: 0.842, v: 0.355, region: 'city',   isHub: false, neighbors: ['onsen', 'hotel', 'cinema', 'arcadehall', 'skyrestaurant', 'santa', 'witchcastle'] },
    arcadehall:     { id: 'arcadehall',     u: 0.735, v: 0.455, region: 'city',   isHub: false, neighbors: ['boardcafe', 'amusement', 'hotel', 'nightmarket', 'karaoke', 'witchcastle'] },
    skyrestaurant:  { id: 'skyrestaurant',  u: 0.898, v: 0.468, region: 'city',   isHub: false, neighbors: ['amusement', 'hotel', 'cinema', 'witchcastle'] },
    hotel:          { id: 'hotel',          u: 0.812, v: 0.545, region: 'city',   isHub: false, neighbors: ['amusement', 'nightmarket', 'cinema', 'arcadehall', 'skyrestaurant', 'hangang', 'kart'] },
    cinema:         { id: 'cinema',         u: 0.892, v: 0.622, region: 'city',   isHub: false, neighbors: ['hotel', 'amusement', 'aquarium', 'skyrestaurant', 'kart'] },
    nightmarket:    { id: 'nightmarket',    u: 0.722, v: 0.605, region: 'city',   isHub: false, neighbors: ['boardcafe', 'hotel', 'aquarium', 'home', 'arcadehall', 'karaoke', 'hangang'] },
    hangang:        { id: 'hangang',        u: 0.718, v: 0.708, region: 'city',   isHub: false, neighbors: ['nightmarket', 'hotel', 'aquarium', 'karaoke', 'kart'] },
    kart:           { id: 'kart',           u: 0.838, v: 0.698, region: 'city',   isHub: false, neighbors: ['hangang', 'cinema', 'hotel', 'aquarium'] },

    // Venice Canal / Sunset Coastline / Santorini / Maldives / Cruise (9)
    santorini:      { id: 'santorini',      u: 0.118, v: 0.745, region: 'ocean',  isHub: false, neighbors: ['camping', 'beach', 'yacht', 'venice'] },
    venice:         { id: 'venice',         u: 0.228, v: 0.738, region: 'ocean',  isHub: false, neighbors: ['santorini', 'camping', 'beach', 'yacht'] },
    beach:          { id: 'beach',          u: 0.362, v: 0.772, region: 'ocean',  isHub: false, neighbors: ['camping', 'yacht', 'pool', 'home', 'santorini', 'maldives', 'venice', 'cooking'] },
    yacht:          { id: 'yacht',          u: 0.238, v: 0.872, region: 'ocean',  isHub: false, neighbors: ['beach', 'pool', 'aquarium', 'santorini', 'underwatercafe', 'maldives', 'cruise', 'venice'] },
    maldives:       { id: 'maldives',       u: 0.468, v: 0.882, region: 'ocean',  isHub: false, neighbors: ['beach', 'pool', 'yacht', 'cruise'] },
    pool:           { id: 'pool',           u: 0.585, v: 0.808, region: 'ocean',  isHub: false, neighbors: ['home', 'beach', 'aquarium', 'yacht', 'underwatercafe', 'maldives'] },
    underwatercafe: { id: 'underwatercafe', u: 0.705, v: 0.882, region: 'ocean',  isHub: false, neighbors: ['pool', 'aquarium', 'yacht', 'cruise'] },
    aquarium:       { id: 'aquarium',       u: 0.815, v: 0.792, region: 'ocean',  isHub: false, neighbors: ['nightmarket', 'pool', 'cinema', 'yacht', 'underwatercafe', 'hangang', 'cruise', 'kart'] },
    cruise:         { id: 'cruise',         u: 0.895, v: 0.882, region: 'ocean',  isHub: false, neighbors: ['aquarium', 'underwatercafe', 'yacht', 'maldives'] }
  };

  // Guarantee 100% Bidirectional Graph Symmetry Across All 27 Continent Nodes
  Object.values(WORLD_MAP_NODES).forEach(node => {
    (node.neighbors || []).forEach(nbId => {
      const nb = WORLD_MAP_NODES[nbId];
      if (nb && !nb.neighbors.includes(node.id)) nb.neighbors.push(node.id);
    });
  });

  // Bidirectional MapleStory Glowing Edge Portals for all 25 Field Date Venues!
  const VENUE_EDGE_PORTALS = {
    rink: [
      { id: 'ep_rink_park',   portalTo: 'park',          hitU: 0.265, hitV: 0.425, inwardU: 0.315, inwardV: 0.495, badge: '◂ 🌳 호수공원',    label: '🚪 [벚꽃 호수공원] 나무데크 포털' },
      { id: 'ep_rink_chalet', portalTo: 'chalet',        hitU: 0.495, hitV: 0.382, inwardU: 0.495, inwardV: 0.465, badge: '📚 산장 북카페 ▴', label: '🚪 [벽난로 산장 북카페] 설원 오두막 포털' },
      { id: 'ep_rink_ski',    portalTo: 'ski',           hitU: 0.735, hitV: 0.425, inwardU: 0.685, inwardV: 0.495, badge: '🎿 오로라 스키장 ▴', label: '🚪 [오로라 알파인 스키장] 슬로프 포털' },
      { id: 'ep_rink_onsen',  portalTo: 'onsen',         hitU: 0.848, hitV: 0.605, inwardU: 0.775, inwardV: 0.615, badge: '♨️ 노천 온천 ▸',   label: '🚪 [별빛 노천 온천] 설산 포털' },
      { id: 'ep_rink_plaza',  portalTo: 'plaza',         hitU: 0.385, hitV: 0.875, inwardU: 0.415, inwardV: 0.805, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    onsen: [
      { id: 'ep_ons_rink',    portalTo: 'rink',          hitU: 0.295, hitV: 0.425, inwardU: 0.355, inwardV: 0.485, badge: '◂ ⛸️ 스케이트장',  label: '🚪 [겨울 스케이트장] 정원문 포털' },
      { id: 'ep_ons_ski',     portalTo: 'ski',           hitU: 0.645, hitV: 0.435, inwardU: 0.615, inwardV: 0.505, badge: '🎿 오로라 스키장 ▴', label: '🚪 [오로라 알파인 스키장] 설산 포털' },
      { id: 'ep_ons_santa',   portalTo: 'santa',         hitU: 0.835, hitV: 0.685, inwardU: 0.775, inwardV: 0.705, badge: '🎄 산타 마켓 마을 ▸', label: '🚪 [크리스마스 산타 마켓 마을] 눈꽃 포털' },
      { id: 'ep_ons_amuse',   portalTo: 'amusement',     hitU: 0.835, hitV: 0.885, inwardU: 0.775, inwardV: 0.825, badge: '🎡 놀이동산 ▸',    label: '🚪 [별빛 놀이동산] 돌담길 포털' },
      { id: 'ep_ons_plaza',   portalTo: 'plaza',         hitU: 0.565, hitV: 0.898, inwardU: 0.565, inwardV: 0.825, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    amusement: [
      { id: 'ep_amu_onsen',   portalTo: 'onsen',         hitU: 0.090, hitV: 0.835, inwardU: 0.165, inwardV: 0.815, badge: '◂ ♨️ 노천 온천',   label: '🚪 [별빛 노천 온천] 포털' },
      { id: 'ep_amu_arcade',  portalTo: 'arcadehall',    hitU: 0.255, hitV: 0.905, inwardU: 0.285, inwardV: 0.830, badge: '🕹️ 레트로 오락실 ▾', label: '🚪 [네온 레트로 오락실] 시티 포털' },
      { id: 'ep_amu_witch',   portalTo: 'witchcastle',   hitU: 0.755, hitV: 0.905, inwardU: 0.725, inwardV: 0.830, badge: '🏰 별빛 마법성 ▾',  label: '🚪 [별빛 마법학교 마법성 홀] 환상 포털' },
      { id: 'ep_amu_skyrest', portalTo: 'skyrestaurant', hitU: 0.912, hitV: 0.565, inwardU: 0.840, inwardV: 0.595, badge: '🍽️ 스카이 레스토랑 ▸', label: '🚪 [스카이 파인다이닝 레스토랑] 전망 타워 포털' },
      { id: 'ep_amu_hotel',   portalTo: 'hotel',         hitU: 0.912, hitV: 0.695, inwardU: 0.840, inwardV: 0.695, badge: '🏨 호캉스 호텔 ▸',  label: '🚪 [스카이뷰 호텔] 시티 포털' },
      { id: 'ep_amu_plaza',   portalTo: 'plaza',         hitU: 0.500, hitV: 0.912, inwardU: 0.500, inwardV: 0.840, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 정문 포털' }
    ],
    hotel: [
      { id: 'ep_hot_nm',      portalTo: 'nightmarket',   hitU: 0.150, hitV: 0.845, inwardU: 0.225, inwardV: 0.825, badge: '◂ 🏮 소원 야시장',  label: '🚪 [소원풍등 야시장] 거리 포털' },
      { id: 'ep_hot_arcade',  portalTo: 'arcadehall',    hitU: 0.150, hitV: 0.695, inwardU: 0.230, inwardV: 0.705, badge: '◂ 🕹️ 레트로 오락실', label: '🚪 [네온 레트로 오락실] 아케이드 포털' },
      { id: 'ep_hot_skyrest', portalTo: 'skyrestaurant', hitU: 0.725, hitV: 0.555, inwardU: 0.685, inwardV: 0.615, badge: '🍽️ 스카이 레스토랑 ▴', label: '🚪 [스카이 파인다이닝] 펜트하우스 엘리베이터 포털' },
      { id: 'ep_hot_cinema',  portalTo: 'cinema',        hitU: 0.865, hitV: 0.585, inwardU: 0.795, inwardV: 0.625, badge: '🎬 루프탑 시네마 ▸', label: '🚪 [루프탑 야외 시네마] 옥상 연결 포털' },
      { id: 'ep_hot_plaza',   portalTo: 'plaza',         hitU: 0.485, hitV: 0.915, inwardU: 0.485, inwardV: 0.840, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 로비 포털' }
    ],
    cinema: [
      { id: 'ep_cin_hotel',   portalTo: 'hotel',         hitU: 0.215, hitV: 0.815, inwardU: 0.285, inwardV: 0.785, badge: '◂ 🏨 호캉스 호텔',  label: '🚪 [스카이뷰 호텔] 스위트룸 포털' },
      { id: 'ep_cin_skyrest', portalTo: 'skyrestaurant', hitU: 0.245, hitV: 0.605, inwardU: 0.305, inwardV: 0.645, badge: '◂ 🍽️ 스카이 레스토랑', label: '🚪 [스카이 파인다이닝] 루프탑 브릿지 포털' },
      { id: 'ep_cin_aqua',    portalTo: 'aquarium',      hitU: 0.855, hitV: 0.615, inwardU: 0.785, inwardV: 0.635, badge: '🐠 아쿠아리움 ▸',  label: '🚪 [심해 아쿠아리움] 해안 엘리베이터 포털' },
      { id: 'ep_cin_plaza',   portalTo: 'plaza',         hitU: 0.565, hitV: 0.890, inwardU: 0.545, inwardV: 0.820, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    nightmarket: [
      { id: 'ep_nm_bc',       portalTo: 'boardcafe',     hitU: 0.155, hitV: 0.825, inwardU: 0.230, inwardV: 0.800, badge: '◂ 🎲 보드게임카페', label: '🚪 [보드게임 카페] 돌다리 포털' },
      { id: 'ep_nm_arcade',   portalTo: 'arcadehall',    hitU: 0.635, hitV: 0.505, inwardU: 0.615, inwardV: 0.575, badge: '🕹️ 레트로 오락실 ▴', label: '🚪 [네온 레트로 오락실] 축제 골목 포털' },
      { id: 'ep_nm_hotel',    portalTo: 'hotel',         hitU: 0.905, hitV: 0.565, inwardU: 0.835, inwardV: 0.585, badge: '🏨 호캉스 호텔 ▸',  label: '🚪 [스카이뷰 호텔] 포털' },
      { id: 'ep_nm_hangang',  portalTo: 'hangang',       hitU: 0.295, hitV: 0.915, inwardU: 0.325, inwardV: 0.840, badge: '🍜 한강 야경공원 ▾', label: '🚪 [한강 야경 라면 & 피크닉 공원] 강변 산책로 포털' },
      { id: 'ep_nm_aqua',     portalTo: 'aquarium',      hitU: 0.565, hitV: 0.915, inwardU: 0.545, inwardV: 0.840, badge: '🐠 아쿠아리움 ▾',  label: '🚪 [심해 아쿠아리움] 강변 선착장 포털' }
    ],
    aquarium: [
      { id: 'ep_aq_pool',     portalTo: 'pool',          hitU: 0.098, hitV: 0.845, inwardU: 0.175, inwardV: 0.825, badge: '◂ 🏊 리조트 수영장', label: '🚪 [트로피컬 리조트 수영장] 해안 포털' },
      { id: 'ep_aq_uwcafe',   portalTo: 'underwatercafe',hitU: 0.295, hitV: 0.912, inwardU: 0.325, inwardV: 0.840, badge: '🫧 해저 유리돔 ▾',  label: '🚪 [해저 크리스탈 유리돔] 수중 터널 포털' },
      { id: 'ep_aq_cruise',   portalTo: 'cruise',        hitU: 0.715, hitV: 0.912, inwardU: 0.685, inwardV: 0.840, badge: '🚢 로열 크루즈 ▾',  label: '🚪 [로열 스타라이트 크루즈] 부두 승선 포털' },
      { id: 'ep_aq_nm',       portalTo: 'nightmarket',   hitU: 0.902, hitV: 0.845, inwardU: 0.825, inwardV: 0.825, badge: '🏮 소원 야시장 ▸',  label: '🚪 [소원풍등 야시장] 포털' },
      { id: 'ep_aq_plaza',    portalTo: 'plaza',         hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.845, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    pool: [
      { id: 'ep_pl_beach',    portalTo: 'beach',         hitU: 0.115, hitV: 0.865, inwardU: 0.190, inwardV: 0.860, badge: '◂ 🏖️ 오션뷰 해변', label: '🚪 [노을빛 오션뷰 해변] 해안 산책로 포털' },
      { id: 'ep_pl_maldives', portalTo: 'maldives',      hitU: 0.295, hitV: 0.912, inwardU: 0.325, inwardV: 0.855, badge: '🏝️ 몰디브 방갈로 ▾', label: '🚪 [몰디브 수상 방갈로] 산호초 제티 포털' },
      { id: 'ep_pl_uwcafe',   portalTo: 'underwatercafe',hitU: 0.725, hitV: 0.912, inwardU: 0.695, inwardV: 0.855, badge: '🫧 해저 유리돔 ▾',  label: '🚪 [해저 크리스탈 유리돔] 해저 엘리베이터 포털' },
      { id: 'ep_pl_aqua',     portalTo: 'aquarium',      hitU: 0.885, hitV: 0.865, inwardU: 0.810, inwardV: 0.860, badge: '🐠 아쿠아리움 ▸',  label: '🚪 [심해 아쿠아리움] 포털' },
      { id: 'ep_pl_home',     portalTo: 'home',          hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.865, badge: '🏠 우리 방 ▾',     label: '🚪 [우리 방] 정원 귀가 포털' }
    ],
    beach: [
      { id: 'ep_bc_santo',    portalTo: 'santorini',     hitU: 0.095, hitV: 0.645, inwardU: 0.175, inwardV: 0.665, badge: '◂ 🏛️ 산토리니 마을', label: '🚪 [산토리니 블루돔 절벽마을] 해안 절벽길 포털' },
      { id: 'ep_bc_yacht',    portalTo: 'yacht',         hitU: 0.095, hitV: 0.845, inwardU: 0.175, inwardV: 0.825, badge: '◂ 🛥️ 선셋 요트',   label: '🚪 [선셋 프라이빗 요트] 선착장 승선 포털' },
      { id: 'ep_bc_maldives', portalTo: 'maldives',      hitU: 0.500, hitV: 0.912, inwardU: 0.500, inwardV: 0.840, badge: '🏝️ 몰디브 방갈로 ▾', label: '🚪 [몰디브 수상 방갈로 & 해먹] 수상 보트 포털' },
      { id: 'ep_bc_pool',     portalTo: 'pool',          hitU: 0.895, hitV: 0.825, inwardU: 0.820, inwardV: 0.810, badge: '🏊 리조트 수영장 ▸', label: '🚪 [리조트 수영장] 포털' },
      { id: 'ep_bc_camp',     portalTo: 'camping',       hitU: 0.885, hitV: 0.545, inwardU: 0.815, inwardV: 0.585, badge: '⛺ 별빛 글램핑 ▴',  label: '🚪 [별빛 글램핑 캠핑장] 숲길 포털' }
    ],
    yacht: [
      { id: 'ep_yc_santo',    portalTo: 'santorini',     hitU: 0.425, hitV: 0.515, inwardU: 0.475, inwardV: 0.525, badge: '◂ 🏛️ 산토리니 항구', label: '🚪 [산토리니 블루돔 마을] 크루즈 입항 포털' },
      { id: 'ep_yc_beach',    portalTo: 'beach',         hitU: 0.872, hitV: 0.755, inwardU: 0.795, inwardV: 0.695, badge: '🏖️ 노을 해변 ▸',   label: '🚪 [노을빛 오션뷰 해변] 선착장 하선 포털' },
      { id: 'ep_yc_uwcafe',   portalTo: 'underwatercafe',hitU: 0.825, hitV: 0.635, inwardU: 0.745, inwardV: 0.615, badge: '🫧 해저 유리돔 ▴',  label: '🚪 [해저 크리스탈 유리돔] 잠수 항로 포털' }
    ],
    camping: [
      { id: 'ep_cp_zoo',      portalTo: 'zoo',           hitU: 0.165, hitV: 0.765, inwardU: 0.240, inwardV: 0.765, badge: '◂ 🦁 사파리 동물원', label: '🚪 [사파리 & 힐링 동물원] 숲길 포털' },
      { id: 'ep_cp_santo',    portalTo: 'santorini',     hitU: 0.245, hitV: 0.905, inwardU: 0.285, inwardV: 0.835, badge: '🏛️ 산토리니 마을 ▾', label: '🚪 [산토리니 블루돔 절벽마을] 해안 언덕 포털' },
      { id: 'ep_cp_home',     portalTo: 'home',          hitU: 0.892, hitV: 0.765, inwardU: 0.815, inwardV: 0.765, badge: '🏠 우리 방 ▸',      label: '🚪 [우리 방] 나무다리 귀가 포털' },
      { id: 'ep_cp_beach',    portalTo: 'beach',         hitU: 0.545, hitV: 0.908, inwardU: 0.545, inwardV: 0.835, badge: '🏖️ 오션뷰 해변 ▾', label: '🚪 [노을빛 오션뷰 해변] 해안길 포털' }
    ],
    zoo: [
      { id: 'ep_zo_camp',     portalTo: 'camping',       hitU: 0.092, hitV: 0.745, inwardU: 0.170, inwardV: 0.755, badge: '◂ ⛺ 별빛 글램핑',  label: '🚪 [별빛 글램핑 캠핑장] 포털' },
      { id: 'ep_zo_botan',    portalTo: 'botanical',     hitU: 0.345, hitV: 0.655, inwardU: 0.365, inwardV: 0.725, badge: '🌿 보타니컬 온실 ▴', label: '🚪 [크리스탈 보타니컬 유리온실] 정원 포털' },
      { id: 'ep_zo_park',     portalTo: 'park',          hitU: 0.905, hitV: 0.865, inwardU: 0.830, inwardV: 0.850, badge: '🌳 호수공원 ▸',     label: '🚪 [벚꽃 호수공원] 산책로 포털' },
      { id: 'ep_zo_plaza',    portalTo: 'plaza',         hitU: 0.485, hitV: 0.912, inwardU: 0.485, inwardV: 0.840, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    park: [
      { id: 'ep_pk_zoo',      portalTo: 'zoo',           hitU: 0.090, hitV: 0.665, inwardU: 0.170, inwardV: 0.665, badge: '◂ 🦁 사파리 동물원', label: '🚪 [사파리 & 힐링 동물원] 포털' },
      { id: 'ep_pk_bamboo',   portalTo: 'bamboo',        hitU: 0.215, hitV: 0.905, inwardU: 0.265, inwardV: 0.835, badge: '🎋 반딧불 대나무숲 ▾', label: '🚪 [반딧불 대나무숲 & 다도 정자] 오솔길 포털' },
      { id: 'ep_pk_botan',    portalTo: 'botanical',     hitU: 0.095, hitV: 0.485, inwardU: 0.175, inwardV: 0.525, badge: '◂ 🌿 보타니컬 온실', label: '🚪 [보타니컬 유리온실] 숲속 산책로 포털' },
      { id: 'ep_pk_obs',      portalTo: 'observatory',   hitU: 0.465, hitV: 0.345, inwardU: 0.465, inwardV: 0.425, badge: '🌌 별빛 천문대 ▴',  label: '🚪 [별빛 구름 천문대] 언덕 계단 포털' },
      { id: 'ep_pk_rink',     portalTo: 'rink',          hitU: 0.912, hitV: 0.645, inwardU: 0.835, inwardV: 0.645, badge: '⛸️ 스케이트장 ▸',  label: '🚪 [겨울 스케이트장] 설산 포털' },
      { id: 'ep_pk_art',      portalTo: 'artmuseum',     hitU: 0.745, hitV: 0.905, inwardU: 0.715, inwardV: 0.830, badge: '🎨 감성 미술관 ▾',  label: '🚪 [스카이라이트 감성 미술관] 산책로 포털' },
      { id: 'ep_pk_cafe',     portalTo: 'cafe',          hitU: 0.485, hitV: 0.910, inwardU: 0.485, inwardV: 0.835, badge: '☕ 테라스 카페 ▾',  label: '🚪 [햇살 테라스 카페 · 광장] 다리 포털' }
    ],
    cafe: [
      { id: 'ep_cf_park',     portalTo: 'park',          hitU: 0.652, hitV: 0.408, inwardU: 0.652, inwardV: 0.482, badge: '🌳 호수공원 테라스 ▴', label: '🚪 [벚꽃 호수공원] 유리 테라스문 포털' },
      { id: 'ep_cf_art',      portalTo: 'artmuseum',     hitU: 0.245, hitV: 0.895, inwardU: 0.285, inwardV: 0.825, badge: '◂ 🎨 감성 미술관',   label: '🚪 [스카이라이트 감성 미술관] 문화거리 포털' },
      { id: 'ep_cf_perfume',  portalTo: 'perfume',       hitU: 0.815, hitV: 0.895, inwardU: 0.755, inwardV: 0.825, badge: '🧴 향수·반지 공방 ▸', label: '🚪 [플라워 향수 & 반지 공방] 아틀리에 포털' },
      { id: 'ep_cf_plaza',    portalTo: 'plaza',         hitU: 0.545, hitV: 0.898, inwardU: 0.545, inwardV: 0.825, badge: '⛲ 중앙 광장 ▾',      label: '🚪 [중앙 데이트 광장] 정문 포털' }
    ],
    boardcafe: [
      { id: 'ep_bc_plaza',    portalTo: 'plaza',         hitU: 0.205, hitV: 0.895, inwardU: 0.275, inwardV: 0.835, badge: '◂ ⛲ 중앙 광장',    label: '🚪 [중앙 데이트 광장] 정문 포털' },
      { id: 'ep_bc_cat',      portalTo: 'catcafe',       hitU: 0.435, hitV: 0.905, inwardU: 0.445, inwardV: 0.835, badge: '🐱 고양이 펫카페 ▾', label: '🚪 [햇살 고양이 펫카페] 2층 계단 포털' },
      { id: 'ep_bc_karaoke',  portalTo: 'karaoke',       hitU: 0.635, hitV: 0.905, inwardU: 0.615, inwardV: 0.835, badge: '🎤 코인노래방 ▾',    label: '🚪 [네온 코인노래방] 지하 라운지 포털' },
      { id: 'ep_bc_arcade',   portalTo: 'arcadehall',    hitU: 0.825, hitV: 0.895, inwardU: 0.755, inwardV: 0.835, badge: '🕹️ 레트로 오락실 ▸', label: '🚪 [네온 레트로 오락실] 아케이드 포털' }
    ],

    // === 10 BRAND-NEW V21 VENUES EDGE PORTALS ===
    botanical: [
      { id: 'ep_bot_ranch',   portalTo: 'ranch',         hitU: 0.145, hitV: 0.715, inwardU: 0.225, inwardV: 0.725, badge: '◂ 🐑 양떼목장',     label: '🚪 [대관령 알프스 양떼목장] 초원 언덕 포털' },
      { id: 'ep_bot_zoo',     portalTo: 'zoo',           hitU: 0.205, hitV: 0.875, inwardU: 0.275, inwardV: 0.815, badge: '◂ 🦁 사파리 동물원', label: '🚪 [사파리 & 힐링 동물원] 온실 서문 포털' },
      { id: 'ep_bot_obs',     portalTo: 'observatory',   hitU: 0.365, hitV: 0.505, inwardU: 0.405, inwardV: 0.575, badge: '🌌 별빛 천문대 ▴',  label: '🚪 [별빛 구름 천문대] 유리 아치문 포털' },
      { id: 'ep_bot_park',    portalTo: 'park',          hitU: 0.525, hitV: 0.912, inwardU: 0.525, inwardV: 0.835, badge: '🌳 호수공원 ▾',     label: '🚪 [벚꽃 호수공원] 온실 정문 포털' }
    ],
    observatory: [
      { id: 'ep_obs_botan',   portalTo: 'botanical',     hitU: 0.195, hitV: 0.875, inwardU: 0.265, inwardV: 0.815, badge: '◂ 🌿 보타니컬 온실', label: '🚪 [크리스탈 보타니컬 온실] 구름 계단 포털' },
      { id: 'ep_obs_chalet',  portalTo: 'chalet',        hitU: 0.815, hitV: 0.865, inwardU: 0.745, inwardV: 0.805, badge: '📚 산장 북카페 ▸',  label: '🚪 [벽난로 산장 북카페] 설산 능선 포털' },
      { id: 'ep_obs_park',    portalTo: 'park',          hitU: 0.500, hitV: 0.915, inwardU: 0.500, inwardV: 0.835, badge: '🌳 호수공원 ▾',     label: '🚪 [벚꽃 호수공원] 하산 포털' }
    ],
    ski: [
      { id: 'ep_ski_chalet',  portalTo: 'chalet',        hitU: 0.205, hitV: 0.885, inwardU: 0.275, inwardV: 0.825, badge: '◂ 📚 산장 북카페',  label: '🚪 [벽난로 산장 북카페] 통나무 산장문 포털' },
      { id: 'ep_ski_igloo',   portalTo: 'igloo',         hitU: 0.865, hitV: 0.715, inwardU: 0.790, inwardV: 0.725, badge: '❄️ 유리 이글루 ▸',   label: '🚪 [오로라 유리 이글루 글램핑] 설원 능선 포털' },
      { id: 'ep_ski_onsen',   portalTo: 'onsen',         hitU: 0.865, hitV: 0.875, inwardU: 0.795, inwardV: 0.815, badge: '♨️ 노천 온천 ▸',   label: '🚪 [별빛 노천 온천] 스키 후 온천욕 포털' },
      { id: 'ep_ski_rink',    portalTo: 'rink',          hitU: 0.525, hitV: 0.918, inwardU: 0.525, inwardV: 0.840, badge: '⛸️ 스케이트장 ▾',  label: '🚪 [겨울 별빛 스케이트장] 설원 광장 포털' }
    ],
    chalet: [
      { id: 'ep_cha_obs',     portalTo: 'observatory',   hitU: 0.175, hitV: 0.885, inwardU: 0.245, inwardV: 0.820, badge: '◂ 🌌 별빛 천문대',  label: '🚪 [별빛 구름 천문대] 전망대 포털' },
      { id: 'ep_cha_ski',     portalTo: 'ski',           hitU: 0.645, hitV: 0.505, inwardU: 0.615, inwardV: 0.575, badge: '🎿 오로라 스키장 ▴', label: '🚪 [오로라 알파인 스키장] 슬로프 포털' },
      { id: 'ep_cha_rink',    portalTo: 'rink',          hitU: 0.485, hitV: 0.912, inwardU: 0.485, inwardV: 0.835, badge: '⛸️ 스케이트장 ▾',  label: '🚪 [겨울 별빛 스케이트장] 포털' }
    ],
    artmuseum: [
      { id: 'ep_art_park',    portalTo: 'park',          hitU: 0.135, hitV: 0.865, inwardU: 0.210, inwardV: 0.815, badge: '◂ 🌳 호수공원',    label: '🚪 [벚꽃 호수공원] 정원 산책로 포털' },
      { id: 'ep_art_cat',     portalTo: 'catcafe',       hitU: 0.865, hitV: 0.885, inwardU: 0.790, inwardV: 0.825, badge: '🐱 고양이 펫카페 ▸', label: '🚪 [햇살 고양이 펫카페] 타운 골목 포털' },
      { id: 'ep_art_plaza',   portalTo: 'plaza',         hitU: 0.500, hitV: 0.915, inwardU: 0.500, inwardV: 0.835, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 미술관 로비 포털' }
    ],
    catcafe: [
      { id: 'ep_cat_art',     portalTo: 'artmuseum',     hitU: 0.315, hitV: 0.505, inwardU: 0.355, inwardV: 0.575, badge: '◂ 🎨 감성 미술관',  label: '🚪 [스카이라이트 감성 미술관] 포털' },
      { id: 'ep_cat_bc',      portalTo: 'boardcafe',     hitU: 0.685, hitV: 0.505, inwardU: 0.645, inwardV: 0.575, badge: '🎲 보드게임카페 ▸', label: '🚪 [커플 보드게임 카페] 포털' },
      { id: 'ep_cat_plaza',   portalTo: 'plaza',         hitU: 0.500, hitV: 0.905, inwardU: 0.500, inwardV: 0.825, badge: '⛲ 중앙 광장 ▾',   label: '🚪 [중앙 데이트 광장] 펫카페 정문 포털' }
    ],
    arcadehall: [
      { id: 'ep_arc_bc',      portalTo: 'boardcafe',     hitU: 0.165, hitV: 0.885, inwardU: 0.240, inwardV: 0.820, badge: '◂ 🎲 보드게임카페', label: '🚪 [커플 보드게임 카페] 포털' },
      { id: 'ep_arc_amuse',   portalTo: 'amusement',     hitU: 0.865, hitV: 0.785, inwardU: 0.790, inwardV: 0.755, badge: '🎡 별빛 놀이동산 ▸', label: '🚪 [별빛 테마파크 놀이동산] 포털' },
      { id: 'ep_arc_nm',      portalTo: 'nightmarket',   hitU: 0.500, hitV: 0.915, inwardU: 0.500, inwardV: 0.835, badge: '🏮 소원 야시장 ▾',  label: '🚪 [소원풍등 야시장] 축제 거리 포털' }
    ],
    skyrestaurant: [
      { id: 'ep_sky_amuse',   portalTo: 'amusement',     hitU: 0.155, hitV: 0.865, inwardU: 0.235, inwardV: 0.805, badge: '◂ 🎡 별빛 놀이동산', label: '🚪 [별빛 테마파크 놀이동산] 스카이워크 포털' },
      { id: 'ep_sky_cinema',  portalTo: 'cinema',        hitU: 0.735, hitV: 0.895, inwardU: 0.685, inwardV: 0.825, badge: '🎬 루프탑 시네마 ▸', label: '🚪 [루프탑 별빛 시네마] 테라스 포털' },
      { id: 'ep_sky_hotel',   portalTo: 'hotel',         hitU: 0.465, hitV: 0.915, inwardU: 0.465, inwardV: 0.835, badge: '🏨 호캉스 호텔 ▾',  label: '🚪 [스카이뷰 호캉스 호텔] 전용 엘리베이터 포털' }
    ],
    santorini: [
      { id: 'ep_san_camp',    portalTo: 'camping',       hitU: 0.215, hitV: 0.885, inwardU: 0.285, inwardV: 0.820, badge: '◂ ⛺ 별빛 글램핑',  label: '🚪 [별빛 감성 글램핑] 해안 숲길 포털' },
      { id: 'ep_san_beach',   portalTo: 'beach',         hitU: 0.645, hitV: 0.565, inwardU: 0.615, inwardV: 0.635, badge: '🏖️ 오션뷰 해변 ▴', label: '🚪 [노을빛 오션뷰 해변] 산책 계단 포털' },
      { id: 'ep_san_yacht',   portalTo: 'yacht',         hitU: 0.485, hitV: 0.915, inwardU: 0.485, inwardV: 0.835, badge: '🛥️ 선셋 요트 ▾',   label: '🚪 [선셋 프라이빗 요트] 산토리니 부두 포털' }
    ],
    underwatercafe: [
      { id: 'ep_uw_yacht',    portalTo: 'yacht',         hitU: 0.215, hitV: 0.875, inwardU: 0.285, inwardV: 0.815, badge: '◂ 🛥️ 선셋 요트',   label: '🚪 [선셋 프라이빗 요트] 해상 도크 포털' },
      { id: 'ep_uw_aqua',     portalTo: 'aquarium',      hitU: 0.495, hitV: 0.485, inwardU: 0.495, inwardV: 0.565, badge: '🐠 심해 아쿠아리움 ▴', label: '🚪 [심해 파노라마 아쿠아리움] 해저 터널 포털' },
      { id: 'ep_uw_cruise',   portalTo: 'cruise',        hitU: 0.785, hitV: 0.895, inwardU: 0.715, inwardV: 0.825, badge: '🚢 로열 크루즈 ▸',   label: '🚪 [로열 스타라이트 크루즈] 해상 승선 포털' },
      { id: 'ep_uw_pool',     portalTo: 'pool',          hitU: 0.525, hitV: 0.915, inwardU: 0.525, inwardV: 0.835, badge: '🏊 리조트 수영장 ▾', label: '🚪 [트로피컬 리조트 수영장] 라군 엘리베이터 포털' }
    ],

    // === 10 BRAND-NEW V23 VENUES EDGE PORTALS ===
    ranch: [
      { id: 'ep_ran_zoo',     portalTo: 'zoo',           hitU: 0.165, hitV: 0.895, inwardU: 0.245, inwardV: 0.825, badge: '◂ 🦁 사파리 동물원', label: '🚪 [사파리 & 힐링 동물원] 목장 울타리 포털' },
      { id: 'ep_ran_botan',   portalTo: 'botanical',     hitU: 0.845, hitV: 0.885, inwardU: 0.775, inwardV: 0.820, badge: '🌿 보타니컬 온실 ▸', label: '🚪 [크리스탈 보타니컬 유리온실] 언덕길 포털' },
      { id: 'ep_ran_park',    portalTo: 'park',          hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '🌳 호수공원 ▾',     label: '🚪 [벚꽃 호수공원] 초원 산책로 포털' }
    ],
    bamboo: [
      { id: 'ep_bam_zoo',     portalTo: 'zoo',           hitU: 0.165, hitV: 0.895, inwardU: 0.245, inwardV: 0.825, badge: '◂ 🦁 사파리 동물원', label: '🚪 [사파리 & 힐링 동물원] 대나무 숲길 포털' },
      { id: 'ep_bam_perfume', portalTo: 'perfume',       hitU: 0.845, hitV: 0.895, inwardU: 0.775, inwardV: 0.825, badge: '🧴 향수·반지 공방 ▸', label: '🚪 [플라워 향수 & 반지 공방] 정원 오솔길 포털' },
      { id: 'ep_bam_park',    portalTo: 'park',          hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '🌳 호수공원 ▾',     label: '🚪 [벚꽃 호수공원] 돌담길 포털' }
    ],
    igloo: [
      { id: 'ep_igl_chalet',  portalTo: 'chalet',        hitU: 0.185, hitV: 0.895, inwardU: 0.265, inwardV: 0.825, badge: '◂ 📚 산장 북카페',  label: '🚪 [벽난로 산장 북카페] 설원 오솔길 포털' },
      { id: 'ep_igl_ski',     portalTo: 'ski',           hitU: 0.565, hitV: 0.595, inwardU: 0.565, inwardV: 0.675, badge: '🎿 오로라 스키장 ▴', label: '🚪 [오로라 알파인 스키장] 이글루 마을길 포털' },
      { id: 'ep_igl_santa',   portalTo: 'santa',         hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '🎄 산타 마켓 마을 ▾', label: '🚪 [크리스마스 산타 마켓 마을] 루돌프 길 포털' }
    ],
    santa: [
      { id: 'ep_san_igloo',   portalTo: 'igloo',         hitU: 0.205, hitV: 0.895, inwardU: 0.285, inwardV: 0.825, badge: '◂ ❄️ 유리 이글루',   label: '🚪 [오로라 유리 이글루 글램핑] 포털' },
      { id: 'ep_san_xmas',    portalTo: 'xmastree',      hitU: 0.665, hitV: 0.655, inwardU: 0.635, inwardV: 0.725, badge: '🌟 대형 트리광장 ▴', label: '🚪 [해피빌 로열 크리스마스 대형 트리 광장] 성탄 포털' },
      { id: 'ep_san_onsen',   portalTo: 'onsen',         hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '♨️ 노천 온천 ▾',    label: '🚪 [별빛 노천 온천] 눈꽃 광장 포털' },
      { id: 'ep_san_witch',   portalTo: 'witchcastle',   hitU: 0.835, hitV: 0.895, inwardU: 0.765, inwardV: 0.825, badge: '🏰 별빛 마법성 ▸',  label: '🚪 [별빛 마법학교 마법성 홀] 시계탑 포털' }
    ],
    perfume: [
      { id: 'ep_prf_bamboo',  portalTo: 'bamboo',        hitU: 0.255, hitV: 0.905, inwardU: 0.315, inwardV: 0.830, badge: '◂ 🎋 반딧불 대나무숲', label: '🚪 [반딧불 대나무숲] 허브 정원 포털' },
      { id: 'ep_prf_art',     portalTo: 'artmuseum',     hitU: 0.568, hitV: 0.665, inwardU: 0.568, inwardV: 0.735, badge: '🎨 감성 미술관 ▴',   label: '🚪 [스카이라이트 감성 미술관] 장미 정원문 포털' },
      { id: 'ep_prf_cafe',    portalTo: 'cafe',          hitU: 0.515, hitV: 0.918, inwardU: 0.515, inwardV: 0.835, badge: '☕ 테라스 카페 ▾',   label: '🚪 [햇살 디저트 & 테라스 카페] 공방 거리 포털' }
    ],
    karaoke: [
      { id: 'ep_kar_bc',      portalTo: 'boardcafe',     hitU: 0.215, hitV: 0.905, inwardU: 0.285, inwardV: 0.830, badge: '◂ 🎲 보드게임카페', label: '🚪 [커플 보드게임 카페] 라운지 포털' },
      { id: 'ep_kar_hangang', portalTo: 'hangang',       hitU: 0.835, hitV: 0.905, inwardU: 0.765, inwardV: 0.830, badge: '🍜 한강 야경공원 ▸', label: '🚪 [한강 야경 라면 & 피크닉 공원] 포털' },
      { id: 'ep_kar_home',    portalTo: 'home',          hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '🏠 우리 방 ▾',      label: '🚪 [우리 방] 귀가 포털' }
    ],
    hangang: [
      { id: 'ep_hg_karaoke',  portalTo: 'karaoke',       hitU: 0.195, hitV: 0.895, inwardU: 0.275, inwardV: 0.825, badge: '◂ 🎤 코인노래방',   label: '🚪 [네온 코인노래방] 강변역 포털' },
      { id: 'ep_hg_nm',       portalTo: 'nightmarket',   hitU: 0.455, hitV: 0.565, inwardU: 0.455, inwardV: 0.645, badge: '🏮 소원 야시장 ▴',  label: '🚪 [소원풍등 야시장] 도깨비 야시장 포털' },
      { id: 'ep_hg_aqua',     portalTo: 'aquarium',      hitU: 0.525, hitV: 0.918, inwardU: 0.525, inwardV: 0.840, badge: '🐠 아쿠아리움 ▾',   label: '🚪 [심해 아쿠아리움] 수상택시 포털' }
    ],
    witchcastle: [
      { id: 'ep_wc_santa',    portalTo: 'santa',         hitU: 0.195, hitV: 0.895, inwardU: 0.275, inwardV: 0.825, badge: '◂ 🎄 산타 마켓 마을', label: '🚪 [크리스마스 산타 마켓 마을] 눈꽃 마법문 포털' },
      { id: 'ep_wc_skyrest',  portalTo: 'skyrestaurant', hitU: 0.495, hitV: 0.615, inwardU: 0.495, inwardV: 0.695, badge: '🍽️ 스카이 레스토랑 ▴', label: '🚪 [스카이 파인다이닝] 천공 첨탑 포털' },
      { id: 'ep_wc_amuse',    portalTo: 'amusement',     hitU: 0.500, hitV: 0.918, inwardU: 0.500, inwardV: 0.835, badge: '🎡 별빛 놀이동산 ▾', label: '🚪 [별빛 테마파크 놀이동산] 정문 포털' }
    ],
    maldives: [
      { id: 'ep_mal_beach',   portalTo: 'beach',         hitU: 0.165, hitV: 0.895, inwardU: 0.245, inwardV: 0.825, badge: '◂ 🏖️ 오션뷰 해변', label: '🚪 [노을빛 오션뷰 해변] 산호 해변 포털' },
      { id: 'ep_mal_cruise',  portalTo: 'cruise',        hitU: 0.585, hitV: 0.545, inwardU: 0.545, inwardV: 0.625, badge: '🚢 로열 크루즈 ▴',  label: '🚪 [로열 스타라이트 크루즈] 수상 제티 승선 포털' },
      { id: 'ep_mal_pool',    portalTo: 'pool',          hitU: 0.425, hitV: 0.918, inwardU: 0.425, inwardV: 0.835, badge: '🏊 리조트 수영장 ▾', label: '🚪 [트로피컬 리조트 수영장] 메인 빌라 포털' }
    ],
    cruise: [
      { id: 'ep_cru_maldives',portalTo: 'maldives',      hitU: 0.195, hitV: 0.895, inwardU: 0.275, inwardV: 0.825, badge: '◂ 🏝️ 몰디브 방갈로', label: '🚪 [몰디브 수상 방갈로] 보트 텐더 포털' },
      { id: 'ep_cru_uwcafe',  portalTo: 'underwatercafe',hitU: 0.785, hitV: 0.895, inwardU: 0.715, inwardV: 0.825, badge: '🫧 해저 유리돔 ▸',  label: '🚪 [해저 크리스탈 유리돔] 해저 라운지 포털' },
      { id: 'ep_cru_aqua',    portalTo: 'aquarium',      hitU: 0.495, hitV: 0.918, inwardU: 0.495, inwardV: 0.835, badge: '🐠 아쿠아리움 ▾',   label: '🚪 [심해 파노라마 아쿠아리움] 항구 귀항 포털' }
    ],

    // === 6 BRAND-NEW V25 INTERACTIVE PROGRAM VENUES EDGE PORTALS ===
    venice: [
      { id: 'ep_ven_santo',   portalTo: 'santorini',     hitU: 0.135, hitV: 0.905, inwardU: 0.215, inwardV: 0.865, badge: '◂ 🏛️ 산토리니 마을', label: '🚪 [산토리니 블루돔 절벽마을] 해안 운하 포털' },
      { id: 'ep_ven_beach',   portalTo: 'beach',         hitU: 0.725, hitV: 0.905, inwardU: 0.665, inwardV: 0.835, badge: '🏖️ 오션뷰 해변 ▸',   label: '🚪 [노을빛 오션뷰 해변] 라군 산책로 포털' },
      { id: 'ep_ven_yacht',   portalTo: 'yacht',         hitU: 0.495, hitV: 0.918, inwardU: 0.515, inwardV: 0.845, badge: '🛥️ 선셋 요트 ▾',     label: '🚪 [선셋 프라이빗 요트] 항구 선착장 포털' }
    ],
    fishing: [
      { id: 'ep_fsh_ranch',   portalTo: 'ranch',         hitU: 0.135, hitV: 0.885, inwardU: 0.215, inwardV: 0.815, badge: '◂ 🐑 양떼목장',       label: '🚪 [대관령 알프스 양떼목장] 호수 언덕 포털' },
      { id: 'ep_fsh_bamboo',  portalTo: 'bamboo',        hitU: 0.595, hitV: 0.895, inwardU: 0.515, inwardV: 0.825, badge: '🎋 반딧불 대나무숲 ▸', label: '🚪 [반딧불 대나무숲] 호숫가 오솔길 포털' },
      { id: 'ep_fsh_park',    portalTo: 'park',          hitU: 0.355, hitV: 0.915, inwardU: 0.355, inwardV: 0.835, badge: '🌳 호수공원 ▾',       label: '🚪 [벚꽃 호수공원] 나무데크 포털' }
    ],
    kart: [
      { id: 'ep_krt_hangang', portalTo: 'hangang',       hitU: 0.195, hitV: 0.885, inwardU: 0.275, inwardV: 0.815, badge: '◂ 🍜 한강 야경공원', label: '🚪 [한강 야경 라면 공원] 해안 도로 포털' },
      { id: 'ep_krt_cinema',  portalTo: 'cinema',        hitU: 0.835, hitV: 0.885, inwardU: 0.765, inwardV: 0.815, badge: '🎬 루프탑 시네마 ▸', label: '🚪 [루프탑 별빛 시네마] 시티 하이웨이 포털' },
      { id: 'ep_krt_aqua',    portalTo: 'aquarium',      hitU: 0.505, hitV: 0.905, inwardU: 0.505, inwardV: 0.825, badge: '🐠 아쿠아리움 ▾',    label: '🚪 [심해 아쿠아리움] 오션 서킷 포털' }
    ],
    cablecar: [
      { id: 'ep_cbl_ski',     portalTo: 'ski',           hitU: 0.145, hitV: 0.645, inwardU: 0.225, inwardV: 0.665, badge: '◂ 🎿 오로라 스키장', label: '🚪 [오로라 알파인 스키장] 설산 능선 포털' },
      { id: 'ep_cbl_santa',   portalTo: 'santa',         hitU: 0.455, hitV: 0.895, inwardU: 0.415, inwardV: 0.825, badge: '🎄 산타 마켓 마을 ▸', label: '🚪 [크리스마스 산타 마켓 마을] 포털' },
      { id: 'ep_cbl_onsen',   portalTo: 'onsen',         hitU: 0.285, hitV: 0.915, inwardU: 0.305, inwardV: 0.835, badge: '♨️ 노천 온천 ▾',     label: '🚪 [별빛 노천 온천] 산악 계단 포털' }
    ],
    cooking: [
      { id: 'ep_ck_pottery',  portalTo: 'pottery',       hitU: 0.185, hitV: 0.905, inwardU: 0.265, inwardV: 0.825, badge: '◂ 🏺 도자기 공방',   label: '🚪 [물레 도자기 & 오르골 공방] 공방거리 포털' },
      { id: 'ep_ck_cafe',     portalTo: 'cafe',          hitU: 0.555, hitV: 0.575, inwardU: 0.555, inwardV: 0.655, badge: '☕ 감성 카페 ▴',     label: '🚪 [햇살 디저트 & 테라스 카페] 정원문 포털' },
      { id: 'ep_ck_plaza',    portalTo: 'plaza',         hitU: 0.515, hitV: 0.918, inwardU: 0.515, inwardV: 0.835, badge: '⛲ 중앙 광장 ▾',     label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ],
    pottery: [
      { id: 'ep_pot_perfume', portalTo: 'perfume',       hitU: 0.465, hitV: 0.575, inwardU: 0.465, inwardV: 0.655, badge: '🧴 향수·반지 공방 ▴', label: '🚪 [플라워 향수 & 반지 공방] 아틀리에 포털' },
      { id: 'ep_pot_cooking', portalTo: 'cooking',       hitU: 0.725, hitV: 0.908, inwardU: 0.665, inwardV: 0.835, badge: '🍳 쿠킹·베이킹 ▸',   label: '🚪 [커플 쿠킹 & 베이킹 스튜디오] 포털' },
      { id: 'ep_pot_cafe',    portalTo: 'cafe',          hitU: 0.435, hitV: 0.918, inwardU: 0.455, inwardV: 0.835, badge: '☕ 감성 카페 ▾',     label: '🚪 [햇살 디저트 & 테라스 카페] 포털' }
    ],
    xmastree: [
      { id: 'ep_xm_santa',    portalTo: 'santa',         hitU: 0.145, hitV: 0.885, inwardU: 0.235, inwardV: 0.845, badge: '◂ 🎄 산타 마켓 마을', label: '🚪 [크리스마스 산타 마켓 마을] 성탄 골목 포털' },
      { id: 'ep_xm_igloo',    portalTo: 'igloo',         hitU: 0.342, hitV: 0.708, inwardU: 0.345, inwardV: 0.790, badge: '❄️ 유리 이글루 ▴',   label: '🚪 [오로라 유리 이글루 글램핑] 설원 길 포털' },
      { id: 'ep_xm_witch',    portalTo: 'witchcastle',   hitU: 0.662, hitV: 0.708, inwardU: 0.655, inwardV: 0.790, badge: '🏰 별빛 마법성 ▴',   label: '🚪 [별빛 마법학교 마법성 홀] 환상 포털' },
      { id: 'ep_xm_rink',     portalTo: 'rink',          hitU: 0.855, hitV: 0.885, inwardU: 0.765, inwardV: 0.845, badge: '⛸️ 스케이트장 ▸',   label: '🚪 [겨울 별빛 스케이트장] 포털' },
      { id: 'ep_xm_plaza',    portalTo: 'plaza',         hitU: 0.500, hitV: 0.932, inwardU: 0.500, inwardV: 0.865, badge: '⛲ 중앙 광장 ▾',     label: '🚪 [중앙 데이트 광장] 귀환 포털' }
    ]
  };

  function injectConnectedEdgePortals() {
    Object.entries(VENUE_EDGE_PORTALS).forEach(([vId, portals]) => {
      const def = VENUE_DEFS[vId];
      if (!def) return;
      if (!Array.isArray(def.hotspots)) def.hotspots = [];
      portals.forEach(pt => {
        if (!def.hotspots.some(h => h.id === pt.id)) {
          def.hotspots.push({
            ...pt,
            hitR: pt.hitR || 0.064,
            isEdgePortal: true
          });
        }
      });
    });
  }
  injectConnectedEdgePortals();

  let worldMapViewMode = 'maple'; // 'maple' | 'cards'
  let worldMapRegionFilter = 'all';
  let selectedMapVenue = 'plaza';
  let isTransitioningVenue = false;
  let areaCrestTimer = null;
  let portalPushState = { spotId: '', charge: 0 };

  function findShortestWorldPath(startId, goalId) {
    if (!WORLD_MAP_NODES[startId] || !WORLD_MAP_NODES[goalId]) return [goalId];
    if (startId === goalId) return [startId];
    const queue = [[startId]];
    const visited = new Set([startId]);
    while (queue.length) {
      const path = queue.shift();
      const last = path[path.length - 1];
      const neighbors = WORLD_MAP_NODES[last]?.neighbors || [];
      for (const nb of neighbors) {
        if (nb === goalId) return [...path, nb];
        if (!visited.has(nb) && WORLD_MAP_NODES[nb]) {
          visited.add(nb);
          queue.push([...path, nb]);
        }
      }
    }
    return [startId, goalId];
  }

  // Interactive Smart Minimap v2 State!
  let minimapMode = localStorage.getItem('couple_minimap_mode') || 'normal'; // 'normal' | 'expanded' | 'collapsed'
  let minimapHoverInfo = '';
  let lastMinimapLayout = null;
  let minimapDragging = false;

  function isPointInBeachWater(u, v) {
    if (currentVenue !== 'beach') return false;
    // Exclude wooden pier boardwalk on right (u >= 0.585)
    if (u >= 0.585 || v < 0.335) return false;
    const shoreLineV = 0.552 - u * 0.255;
    return v <= shoreLineV;
  }

  function isPointInPoolWater(u, v) {
    if (currentVenue === 'beach') return isPointInBeachWater(u, v);
    if (currentVenue !== 'pool') return false;
    if (v < 0.432 || v > 0.802) return false;
    const t = (v - 0.422) / (0.808 - 0.422);
    const leftU = 0.368 - t * 0.213 + 0.014;
    const rightU = 0.632 + t * 0.213 - 0.014;
    return u >= leftU && u <= rightU;
  }

  // Photo Booth
  let photoFrameColor = '#ffe4ec';
  let photoPoseSeed = 0;

  function getImg(src) {
    if (!src) return null;
    if (!imgCache.has(src)) {
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
      imgCache.set(src, im);
    }
    return imgCache.get(src);
  }

  function isImgReady(im) {
    return Boolean(im && im.complete && im.naturalWidth > 0);
  }

  function preloadVenueImages() {
    getImg('assets/maple_worldmap.jpg?v=15');
    getImg('assets/room_iso.png');
    Object.values(VENUE_DEFS).forEach(v => { if (v.img) getImg(v.img); });
    [
      'assets/fish_whaleshark.png', 'assets/fish_mantaray.png', 'assets/fish_turtle.png',
      'assets/fish_jellyfish.png', 'assets/fish_clown.png', 'assets/fish_tang.png',
      'assets/fish_dolphin.png', 'assets/fish_shark.png', 'assets/fish_penguin.png',
      'assets/fish_seahorse.png', 'assets/fish_octopus.png', 'assets/fish_angelfish.png',
      ASSET_PORTAL_PEDESTAL, ASSET_FERRIS_RIM, ASSET_FERRIS_CABIN,
      ASSET_HORSE_WHITE, ASSET_HORSE_PINK, ASSET_TEACUP_DECK, ASSET_RUDOLPH_SLEIGH,
      'assets/ride_viking_ship.png', 'assets/ride_teacup.png', 'assets/ride_sky_balloon.png',
      'assets/zoo_giraffe.png', 'assets/zoo_elephant.png', 'assets/zoo_panda.png',
      'assets/zoo_capybara.png', 'assets/zoo_penguin.png', 'assets/zoo_flamingo.png',
      'assets/bird_dove_idle.png', 'assets/bird_dove_peck.png', 'assets/bird_dove_fly1.png', 'assets/bird_dove_fly2.png',
      'assets/bird_blue_fly1.png', 'assets/bird_blue_fly2.png', 'assets/bird_swan.png', 'assets/bird_duck.png'
    ].forEach(getImg);
  }

  function initAquariumLife() {
    if (aquaInitialized) return;
    aquaInitialized = true;

    // 5 Rideable Hero Marine Creatures!
    bigCreatures = [
      { id: 'whaleshark', name: '고래상어', icon: '🐋', sprite: 'assets/fish_whaleshark.png', u: 0.56, v: 0.25, speed: -0.032, baseSpeed: 0.032, scale: 0.235, phase: 0.2, seatY: 0.34 },
      { id: 'dolphin',    name: '돌고래',   icon: '🐬', sprite: 'assets/fish_dolphin.png',    u: 0.24, v: 0.21, speed:  0.056, baseSpeed: 0.056, scale: 0.150, phase: 1.4, seatY: 0.36 },
      { id: 'mantaray',   name: '만타가오리', icon: '🪸', sprite: 'assets/fish_mantaray.png', u: 0.78, v: 0.37, speed: -0.044, baseSpeed: 0.044, scale: 0.172, phase: 2.3, seatY: 0.30 },
      { id: 'shark',      name: '리프상어', icon: '🦈', sprite: 'assets/fish_shark.png',      u: 0.14, v: 0.32, speed:  0.050, baseSpeed: 0.050, scale: 0.160, phase: 3.6, seatY: 0.34 },
      { id: 'turtle',     name: '바다거북', icon: '🐢', sprite: 'assets/fish_turtle.png',     u: 0.42, v: 0.46, speed:  0.035, baseSpeed: 0.035, scale: 0.122, phase: 4.5, seatY: 0.36 }
    ];

    // Swimming Penguins, Dumbo Octopuses, & Reef Seahorses!
    extraMarineLife = [
      { kind: 'penguin',  sprite: 'assets/fish_penguin.png',  u: 0.34, v: 0.19, speed: 0.068,  scale: 0.095, phase: 0.6 },
      { kind: 'penguin',  sprite: 'assets/fish_penguin.png',  u: 0.39, v: 0.23, speed: 0.068,  scale: 0.088, phase: 1.9 },
      { kind: 'octopus',  sprite: 'assets/fish_octopus.png',  u: 0.22, v: 0.48, speed: 0.016,  scale: 0.072, phase: 0.8 },
      { kind: 'octopus',  sprite: 'assets/fish_octopus.png',  u: 0.72, v: 0.45, speed: -0.015, scale: 0.068, phase: 2.9 },
      { kind: 'seahorse', sprite: 'assets/fish_seahorse.png', u: 0.12, v: 0.44, speed: 0,      scale: 0.040, phase: 0.3 },
      { kind: 'seahorse', sprite: 'assets/fish_seahorse.png', u: 0.84, v: 0.42, speed: 0,      scale: 0.042, phase: 2.1 },
      { kind: 'seahorse', sprite: 'assets/fish_seahorse.png', u: 0.88, v: 0.46, speed: 0,      scale: 0.036, phase: 3.8 }
    ];

    jellySwarm = [];
    for (let i = 0; i < 6; i++) {
      jellySwarm.push({
        u: 0.15 + i * 0.145,
        v: 0.22 + (i % 3) * 0.11,
        baseU: 0.15 + i * 0.145,
        phase: i * 1.35,
        scale: 0.056 + (i % 2) * 0.014
      });
    }

    const schoolSprites = ['assets/fish_clown.png', 'assets/fish_tang.png', 'assets/fish_angelfish.png'];
    tropicalSchool = [];
    for (let i = 0; i < 27; i++) {
      const dir = i < 14 ? 1 : -1;
      tropicalSchool.push({
        sprite: schoolSprites[i % 3],
        u: 0.08 + Math.random() * 0.82,
        v: 0.16 + Math.random() * 0.37,
        vu: dir * (0.042 + Math.random() * 0.028),
        vv: (Math.random() - 0.5) * 0.015,
        scale: i % 3 === 2 ? (0.046 + (i % 2) * 0.008) : (0.038 + (i % 3) * 0.007),
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function initPlazaDoves() {
    if (plazaDoves.length) return;
    const spots = [
      { u: 0.385, v: 0.545, dir:  1 },
      { u: 0.420, v: 0.578, dir: -1 },
      { u: 0.448, v: 0.535, dir:  1 },
      { u: 0.578, v: 0.522, dir: -1 },
      { u: 0.612, v: 0.558, dir: -1 },
      { u: 0.452, v: 0.342, dir:  1 },
      { u: 0.548, v: 0.335, dir: -1 }
    ];
    plazaDoves = spots.map((s, idx) => ({
      u: s.u, v: s.v, homeU: s.u, homeV: s.v,
      targetU: s.u, targetV: s.v,
      dir: s.dir,
      flying: false, flyTimer: 0, flyDur: 2.6, vu: 0, vv: 0,
      phase: idx * 1.35, wingPhase: idx * 0.9,
      pecking: idx % 2 === 0, hopPhase: 0
    }));

    plazaBluebirds = [
      { u: 0.24, v: 0.26, baseV: 0.25, speedU:  0.068, phase: 0.4, wingPhase: 0 },
      { u: 0.72, v: 0.22, baseV: 0.22, speedU: -0.062, phase: 2.1, wingPhase: 1.8 },
      { u: 0.48, v: 0.17, baseV: 0.18, speedU:  0.054, phase: 3.9, wingPhase: 3.2 }
    ];
  }

  function getDef(id = currentVenue) {
    return VENUE_DEFS[id] || VENUE_DEFS.home;
  }

  function clampVenuePoint(u, v, id = currentVenue) {
    const def = getDef(id);
    if (!def.bounds) return { u, v };
    const cu = Math.max(def.bounds.minU, Math.min(def.bounds.maxU, u));

    // Keep characters strictly inside the Sunset Yacht's diagonal wooden deck & railings (never on open water!)
    if (id === 'yacht') {
      const anchors = [
        { u: 0.15, minV: 0.382, maxV: 0.422 },
        { u: 0.32, minV: 0.410, maxV: 0.505 },
        { u: 0.53, minV: 0.452, maxV: 0.562 },
        { u: 0.73, minV: 0.538, maxV: 0.708 },
        { u: 0.89, minV: 0.668, maxV: 0.828 }
      ];
      let seg = anchors[0];
      let next = anchors[anchors.length - 1];
      for (let i = 0; i < anchors.length - 1; i++) {
        if (cu >= anchors[i].u && cu <= anchors[i + 1].u) {
          seg = anchors[i];
          next = anchors[i + 1];
          break;
        }
      }
      const t = next.u > seg.u ? (cu - seg.u) / (next.u - seg.u) : 0;
      const deckMinV = seg.minV + (next.minV - seg.minV) * t;
      const deckMaxV = seg.maxV + (next.maxV - seg.maxV) * t;
      return { u: cu, v: Math.max(deckMinV, Math.min(deckMaxV, v)) };
    }

    let minV = def.bounds.minV;
    // In Zoo, the stone promenade curves gently down on the right side in front of the wooden fence
    if (id === 'zoo') {
      minV = Math.max(0.63, 0.63 + Math.max(0, cu - 0.40) * 0.24);
    } else if (id === 'cinema') {
      // Keep characters naturally on the wooden viewing deck in front of the outdoor projector truss!
      if (cu >= 0.42 && cu <= 0.72) {
        minV = 0.685 + (cu - 0.42) * 0.14;
      } else if (cu > 0.72) {
        minV = 0.61;
      } else {
        minV = 0.56;
      }
    } else if (id === 'hangang') {
      // Keep characters strictly on the riverside promenade & picnic mat inside the diagonal river railing!
      minV = Math.max(0.54, 0.36 + cu * 0.40);
    } else if (id === 'maldives' && cu > 0.63) {
      // On the right side of the teak deck, allow stepping onto the overwater net hammock (v: 0.56..0.68), never open lagoon water!
      return {
        u: Math.min(0.84, cu),
        v: Math.max(0.56, Math.min(0.68, v))
      };
    } else if (id === 'venice') {
      // Follow the stone quay & wooden gondola mooring dock along the emerald Venice canal!
      if (cu < 0.24) minV = 0.86;
      else if (cu <= 0.44) minV = 0.76;
      else minV = Math.max(0.66, 0.79 - (cu - 0.44) * 0.24);
    } else if (id === 'fishing') {
      // Keep walkers strictly on the timber fishing deck & foreground boardwalk (never walking onto the lake!)
      minV = cu <= 0.52 ? 0.58 : Math.min(0.88, 0.58 + (cu - 0.52) * 1.38);
    } else if (id === 'cablecar' && cu > 0.52) {
      // Allow walking right out onto the transparent Glass-Floor Skywalk suspended over the fjord!
      const skyU = Math.min(0.84, cu);
      const centerV = 0.73 - (skyU - 0.52) * 0.30;
      return {
        u: skyU,
        v: Math.max(centerV - 0.042, Math.min(centerV + 0.042, v))
      };
    } else if (id === 'xmastree') {
      // Smoothly route walkers around the central white-marble & gold Christmas Tree pedestal ring!
      const cv = Math.max(def.bounds.minV, Math.min(def.bounds.maxV, v));
      const du = (cu - 0.500) / 0.144;
      const dv = (cv - 0.748) / 0.064;
      const ellD = Math.hypot(du, dv);
      if (ellD < 1.0 && ellD > 0.001) {
        return {
          u: Math.max(def.bounds.minU, Math.min(def.bounds.maxU, 0.500 + (du / ellD) * 0.145)),
          v: Math.max(def.bounds.minV, Math.min(def.bounds.maxV, 0.748 + (dv / ellD) * 0.065))
        };
      }
    }
    return {
      u: cu,
      v: Math.max(minV, Math.min(def.bounds.maxV, v))
    };
  }

  function isRoleInXmasSleigh(role) {
    return Boolean(currentVenue === 'xmastree' && xmasSleigh.active && xmasSleigh[role]);
  }

  function isPointOnGiantXmasTree(u, v) {
    if (v < 0.145 || v > 0.665) return false;
    const halfW = 0.018 + ((v - 0.135) / 0.53) * 0.116;
    return Math.abs(u - 0.500) <= halfW;
  }

  function isRoleInCoupleBoat(role) {
    return Boolean(coupleBoat.active && coupleBoat.venue === currentVenue && BOAT_CONFIGS[currentVenue] && coupleBoat[role]);
  }

  function getCableCarCablePoint(phase) {
    const t = (Math.sin(phase) + 1) * 0.5; // 0 .. 1 along the diagonal steel fjord cable
    const u = 0.355 + t * 0.515;
    const v = 0.378 - t * 0.305;
    return { u, v, t };
  }

  function getThemeRideActiveType(role) {
    const r = activeThemeRide[role];
    if (!r || !r.type || Date.now() >= r.until) return '';
    return r.type;
  }

  // Returns { u, v, ride, label } when a character is rendered INSIDE a boat, sleigh, go-kart, cable-car, theme-park ride, or underwater tank!
  function getCharacterRideOverrideUV(role) {
    if (isRoleInXmasSleigh(role)) {
      const bothIn = xmasSleigh.girl && xmasSleigh.boy;
      const sideOff = bothIn ? (role === 'girl' ? -0.012 : 0.012) : 0;
      return {
        u: xmasSleigh.u + sideOff,
        v: xmasSleigh.v + 0.02,
        ride: 'xmas_sleigh',
        label: '· 🦌 루돌프 하늘썰매 비행'
      };
    }

    if (isRoleInCoupleBoat(role)) {
      const cfg = BOAT_CONFIGS[currentVenue];
      const bothAboard = coupleBoat.girl && coupleBoat.boy;
      const sideOff = bothAboard ? (role === 'girl' ? -0.014 : 0.014) : 0;
      return {
        u: coupleBoat.u + sideOff,
        v: coupleBoat.v,
        ride: 'couple_boat',
        label: cfg.rideLabel
      };
    }

    if (currentVenue === 'cablecar' && cableCarRide[role]) {
      const cp = getCableCarCablePoint(cableCarPhase);
      return {
        u: cp.u,
        v: cp.v + 0.058,
        ride: 'fjord_cablecar',
        label: '· 🚡 해상 케이블카 비행'
      };
    }

    if (currentVenue === 'kart' && kartMounted[role]) {
      const ch = bridge?.getCharacters?.()?.[role];
      if (ch && ch.inRoom) {
        return {
          u: ch.u,
          v: ch.v,
          ride: 'couple_kart',
          label: '· 🏎️ 레이싱 카트'
        };
      }
    }
    if (currentVenue === 'hotel' && hotelJacuzzi[role]) {
      return {
        u: role === 'girl' ? 0.175 : 0.246,
        v: role === 'girl' ? 0.560 : 0.540,
        ride: 'hotel_jacuzzi',
        label: '· 🛁 호텔 자쿠지 스파'
      };
    }

    if (currentVenue === 'onsen' && onsenBathing[role]) {
      return {
        u: role === 'girl' ? 0.205 : 0.285,
        v: role === 'girl' ? 0.668 : 0.652,
        ride: 'onsen_bath',
        label: '· ♨️ 노천 온천 입욕 중'
      };
    }

    if (currentVenue === 'pool' && poolSlides[role] > 0) {
      const elapsed = performance.now() - poolSlides[role];
      if (elapsed < 720) {
        const t = elapsed / 720;
        const ease = t * t * (3 - 2 * t);
        const su = 0.718 + (0.638 - 0.718) * ease;
        const sv = 0.405 + (0.538 - 0.405) * ease - Math.sin(t * Math.PI) * 0.018;
        return {
          u: su,
          v: sv,
          ride: 'pool_slide',
          label: '· 🛝 슬라이드 활강!'
        };
      }
      poolSlides[role] = 0;
    }

    if (currentVenue === 'aquarium' && tankDive[role]?.active) {
      const d = tankDive[role];
      const creature = d.ridingIdx >= 0 ? bigCreatures[d.ridingIdx] : null;
      return {
        u: d.u,
        v: d.v,
        ride: 'aquarium_dive',
        label: creature ? `· ${creature.icon} ${creature.name} 탑승 잠수` : '· 🤿 수조 스노클 잠수'
      };
    }

    if (currentVenue === 'ski' && skiGondolaRide[role]) {
      const gp = getSkiGondolaCablePoint(skiGondolaPhase);
      return {
        u: gp.u,
        v: gp.v + 0.052,
        ride: 'ski_gondola',
        label: '· 🚠 설산 곤돌라 탑승'
      };
    }

    if (currentVenue !== 'amusement') return null;
    const rType = getThemeRideActiveType(role);
    if (!rType) return null;

    if (rType === 'ferris') {
      const R_u = 0.083;
      const R_v = 0.083 * (16 / 9);
      return {
        u: FERRIS_HUB.u + Math.cos(ferrisAngle) * R_u,
        v: FERRIS_HUB.v + Math.sin(ferrisAngle) * R_v + 0.032,
        ride: 'ferris',
        label: '· 🎡 대관람차 탑승'
      };
    }
    if (rType === 'carousel') {
      const horseIdx = role === 'girl' ? 0 : 1;
      const theta = carouselAngle + horseIdx * (Math.PI / 3);
      return {
        u: CAROUSEL_STAGE.u + Math.cos(theta) * CAROUSEL_STAGE.rxU,
        v: CAROUSEL_STAGE.v + Math.sin(theta) * CAROUSEL_STAGE.ryV - 0.032 + Math.sin(carouselAngle * 3 + horseIdx * 1.4) * 0.015,
        ride: 'carousel',
        label: '· 🎠 회전목마 탑승'
      };
    }
    if (rType === 'viking') {
      const armU = 0.156;
      const armV = 0.278;
      return {
        u: VIKING_PIVOT.u - Math.sin(vikingAngle) * armU,
        v: VIKING_PIVOT.v + Math.cos(vikingAngle) * armV - 0.012,
        ride: 'viking',
        label: '· 🏴‍☠️ 바이킹 탑승!'
      };
    }
    if (rType === 'teacup') {
      const cupIdx = 0;
      const theta = teacupAngle + cupIdx * ((Math.PI * 2) / 3);
      return {
        u: TEACUP_STAGE.u + Math.cos(theta) * TEACUP_STAGE.rxU,
        v: TEACUP_STAGE.v + Math.sin(theta) * TEACUP_STAGE.ryV - 0.02,
        ride: 'teacup',
        label: '· ☕ 회전찻잔 탑승'
      };
    }
    if (rType === 'balloon') {
      return {
        u: skyBalloonPos.u,
        v: skyBalloonPos.v + 0.09,
        ride: 'balloon',
        label: '· 🎈 하늘열기구 비행'
      };
    }
    return null;
  }

  // ==========================================================================
  // 60FPS SIMULATION STEP FOR ALL LIVING VENUES
  // ==========================================================================
  function getSkiGondolaCablePoint(phase) {
    // Oscillates smoothly along the alpine steel cable between upper mountain pylon (0.495, 0.445) and station platform (0.812, 0.465) -> high ridge (0.955, 0.105)!
    const t = (Math.sin(phase) + 1) * 0.5; // 0 .. 1
    // Two-segment mountain cable path matching venue_ski.jpg's diagonal lift line:
    // t=0: Station approach (0.768, 0.425) -> t=1: High snowy peak ridge (0.945, 0.138)
    const u = 0.655 + t * 0.275;
    const v = 0.348 - t * 0.195;
    return { u, v, t };
  }

  function initBotanicalButterflies() {
    if (botanicalButterflies.length) return;
    const colors = [
      { wing: '#38bdf8', edge: '#0284c7', glow: 'rgba(125,211,252,0.45)' },
      { wing: '#f472b6', edge: '#be185d', glow: 'rgba(244,114,182,0.45)' },
      { wing: '#fde047', edge: '#ca8a04', glow: 'rgba(253,224,71,0.45)' },
      { wing: '#c084fc', edge: '#7e22ce', glow: 'rgba(192,132,252,0.45)' }
    ];
    for (let i = 0; i < 8; i++) {
      const c = colors[i % colors.length];
      botanicalButterflies.push({
        u: 0.18 + (i * 0.095) % 0.68,
        v: 0.36 + (i % 3) * 0.14,
        homeU: 0.18 + (i * 0.095) % 0.68,
        homeV: 0.36 + (i % 3) * 0.14,
        phase: i * 1.15,
        col: c
      });
    }
  }

  function initCatCafePets() {
    if (catCafePets.length) return;
    catCafePets = [
      { id: 'calico',     kind: 'cat', name: '삼색이', body: '#fffbeb', patch1: '#fb923c', patch2: '#451a03', u: 0.35, v: 0.62, targetU: 0.46, targetV: 0.65, dir: 1,  phase: 0.3, sleeping: false },
      { id: 'ginger',     kind: 'cat', name: '치즈냥', body: '#fdba74', patch1: '#ea580c', patch2: '#fff7ed', u: 0.64, v: 0.58, targetU: 0.52, targetV: 0.62, dir: -1, phase: 1.7, sleeping: false },
      { id: 'persian',    kind: 'cat', name: '설탕이', body: '#ffffff', patch1: '#fbcfe8', patch2: '#e2e8f0', u: 0.48, v: 0.78, targetU: 0.36, targetV: 0.74, dir: -1, phase: 2.9, sleeping: false, ribbon: true },
      { id: 'pomeranian', kind: 'dog', name: '포메콩', body: '#fef3c7', patch1: '#f59e0b', patch2: '#ffffff', u: 0.58, v: 0.72, targetU: 0.68, targetV: 0.68, dir: 1,  phase: 4.1, sleeping: false },
      { id: 'hammock',    kind: 'cat', name: '코코냥', body: '#fde68a', patch1: '#d97706', patch2: '#fffbeb', u: 0.376, v: 0.365, targetU: 0.376, targetV: 0.365, dir: 1, phase: 5.2, sleeping: true }
    ];
  }

  function initUnderwaterDomeLife() {
    if (uwDomeCreatures.length) return;
    uwDomeCreatures = [
      { sprite: 'assets/fish_mantaray.png',  u: 0.24, v: 0.16, baseV: 0.16, speed:  0.042, scale: 0.145, phase: 0.4 },
      { sprite: 'assets/fish_turtle.png',    u: 0.72, v: 0.22, baseV: 0.22, speed: -0.034, scale: 0.105, phase: 1.9 },
      { sprite: 'assets/fish_dolphin.png',   u: 0.52, v: 0.12, baseV: 0.12, speed:  0.056, scale: 0.128, phase: 3.1 },
      { sprite: 'assets/fish_jellyfish.png', u: 0.14, v: 0.29, baseV: 0.29, speed:  0.012, scale: 0.058, phase: 0.8 },
      { sprite: 'assets/fish_jellyfish.png', u: 0.86, v: 0.27, baseV: 0.27, speed: -0.012, scale: 0.054, phase: 2.6 },
      { sprite: 'assets/fish_clown.png',     u: 0.36, v: 0.26, baseV: 0.26, speed:  0.048, scale: 0.040, phase: 1.2 },
      { sprite: 'assets/fish_tang.png',      u: 0.41, v: 0.28, baseV: 0.28, speed:  0.048, scale: 0.040, phase: 2.0 },
      { sprite: 'assets/fish_angelfish.png', u: 0.64, v: 0.24, baseV: 0.24, speed: -0.044, scale: 0.044, phase: 3.7 }
    ];
  }

  function initRanchSheep() {
    if (ranchSheep.length) return;
    ranchSheep = [
      { id: 'sh1', name: '구름양', u: 0.30, v: 0.64, targetU: 0.38, targetV: 0.66, dir: 1,  scale: 1.02, phase: 0.4, moving: false },
      { id: 'sh2', name: '솜사탕양', u: 0.46, v: 0.62, targetU: 0.54, targetV: 0.64, dir: 1, scale: 0.96, phase: 1.7, moving: false },
      { id: 'sh3', name: '아기메에', u: 0.53, v: 0.69, targetU: 0.44, targetV: 0.71, dir: -1, scale: 0.76, phase: 2.8, moving: false, baby: true },
      { id: 'sh4', name: '밀크양', u: 0.62, v: 0.63, targetU: 0.58, targetV: 0.66, dir: -1, scale: 1.00, phase: 3.9, moving: false },
      { id: 'sh5', name: '뽀송아기양', u: 0.36, v: 0.74, targetU: 0.45, targetV: 0.76, dir: 1, scale: 0.74, phase: 5.1, moving: false, baby: true }
    ];
  }

  function initBambooKoi() {
    if (bambooKoi.length) return;
    bambooKoi = [
      { u: 0.44, v: 0.555, dir: 1,  col: '#fb923c', spot: '#ffffff', phase: 0.3 },
      { u: 0.51, v: 0.575, dir: -1, col: '#f8fafc', spot: '#ef4444', phase: 1.9 },
      { u: 0.47, v: 0.592, dir: 1,  col: '#facc15', spot: '#ea580c', phase: 3.4 },
      { u: 0.54, v: 0.548, dir: -1, col: '#f43f5e', spot: '#fffbeb', phase: 4.7 }
    ];
  }

  function initMaldivesLagoonLife() {
    if (maldivesLagoonFish.length) return;
    maldivesLagoonFish = [
      { sprite: 'assets/fish_turtle.png',    u: 0.76, v: 0.79, baseV: 0.79, speed: -0.022, scale: 0.082, phase: 0.5 },
      { sprite: 'assets/fish_clown.png',     u: 0.69, v: 0.74, baseV: 0.74, speed:  0.032, scale: 0.036, phase: 1.6 },
      { sprite: 'assets/fish_tang.png',      u: 0.84, v: 0.83, baseV: 0.83, speed: -0.035, scale: 0.038, phase: 2.8 },
      { sprite: 'assets/fish_angelfish.png', u: 0.73, v: 0.87, baseV: 0.87, speed:  0.028, scale: 0.040, phase: 4.0 },
      { sprite: 'assets/fish_clown.png',     u: 0.88, v: 0.76, baseV: 0.76, speed: -0.030, scale: 0.033, phase: 5.1 }
    ];
  }

  function ensureAmbientMotifs() {
    const needed = currentVenue === 'xmastree'
      ? 36
      : ((
        currentVenue === 'park' || currentVenue === 'onsen' || currentVenue === 'rink' ||
        currentVenue === 'ski' || currentVenue === 'aquarium' || currentVenue === 'botanical' ||
        currentVenue === 'santorini' || currentVenue === 'underwatercafe' ||
        currentVenue === 'igloo' || currentVenue === 'santa' || currentVenue === 'ranch' || currentVenue === 'perfume'
      ) ? 26 : 0);
    while (ambientMotifs.length < needed) {
      const rising = currentVenue === 'aquarium' || currentVenue === 'underwatercafe';
      ambientMotifs.push({
        u: Math.random(),
        v: Math.random(),
        speedV: (0.022 + Math.random() * 0.032) * (rising ? -1 : 1),
        driftU: (Math.random() - 0.5) * 0.028,
        phase: Math.random() * Math.PI * 2,
        size: 4 + Math.random() * 5
      });
    }
    if (needed === 0) ambientMotifs.length = 0;
  }

  function updateVenueSimulation(dtSec, nowMs, chars) {
    camZoom += (targetZoom - camZoom) * 0.14;

    const wallSec = Date.now() / 1000;
    ferrisAngle = (wallSec * 0.34) % (Math.PI * 2);
    carouselAngle = (wallSec * 0.92) % (Math.PI * 2);
    // Gravity-pendulum harmonics: lingers naturally at high apexes and accelerates thrillingly through bottom!
    const vkPhase = wallSec * 1.82;
    vikingAngle = (Math.sin(vkPhase) - 0.11 * Math.sin(vkPhase * 3)) * 0.70;
    teacupAngle = (wallSec * 1.35) % (Math.PI * 2);
    const burnerLift = Math.max(0, Math.sin(wallSec * 3.2)) * 0.004;
    skyBalloonPos.u = 0.58 + Math.sin(wallSec * 0.16) * 0.24;
    skyBalloonPos.v = 0.132 + Math.cos(wallSec * 0.33) * 0.020 - burnerLift;

    if (currentVenue === 'home') return;
    ensureAmbientMotifs();

    // Check Choreographed Walk-Then-Perform Venue Actions upon Arrival!
    const myRoleForTask = bridge?.getMyRole?.();
    if (myRoleForTask && pendingVenueTasks[myRoleForTask] && chars?.[myRoleForTask]) {
      const task = pendingVenueTasks[myRoleForTask];
      const meCh = chars[myRoleForTask];
      if (Math.hypot((meCh.targetU ?? meCh.u) - task.targetU, (meCh.targetV ?? meCh.v) - task.targetV) > 0.055) {
        // Cancelled cleanly because user manually steered elsewhere
        pendingVenueTasks[myRoleForTask] = null;
      } else if (
        Math.hypot(meCh.u - task.targetU, meCh.v - task.targetV) <= 0.038 ||
        meCh.pose !== 'walk' ||
        (Date.now() - task.startedAt > 4800)
      ) {
        pendingVenueTasks[myRoleForTask] = null;
        if (task.facing) meCh.facing = task.facing;
        bridge?.publishMyCharacter?.(true);
        task.cb?.();
      }
    }

    // Hands-Free MapleStory Edge-Portal Walk-Through! (Hold WASD/Arrows into a portal ring for 0.28s to glide seamlessly into next map!)
    if (
      !isTransitioningVenue && myRoleForTask && chars?.[myRoleForTask] &&
      !(currentVenue === 'aquarium' && tankDive[myRoleForTask]?.active) &&
      !isRoleInCoupleBoat(myRoleForTask) &&
      !isRoleInXmasSleigh(myRoleForTask) &&
      !(currentVenue === 'cablecar' && cableCarRide[myRoleForTask])
    ) {
      const meCh = chars[myRoleForTask];
      const kbMoving = Boolean(bridge?.isKeyboardMoving?.());
      let pushedPortal = null;
      if (kbMoving && meCh.inRoom) {
        const def = getDef();
        for (const sp of (def.hotspots || [])) {
          if (sp.portalTo && Math.hypot(meCh.u - sp.hitU, meCh.v - sp.hitV) < 0.052) {
            pushedPortal = sp;
            break;
          }
        }
      }
      if (pushedPortal) {
        if (portalPushState.spotId !== pushedPortal.id) {
          portalPushState.spotId = pushedPortal.id;
          portalPushState.charge = 0;
        }
        portalPushState.charge = Math.min(1, portalPushState.charge + dtSec / 0.28);
        if (portalPushState.charge >= 1) {
          portalPushState.charge = 0;
          switchToVenue(pushedPortal.portalTo, false, travelTogether);
        }
      } else {
        portalPushState.charge = Math.max(0, portalPushState.charge - dtSec * 4.5);
        if (portalPushState.charge === 0) portalPushState.spotId = '';
      }
    }

    ambientMotifs.forEach(m => {
      m.v += m.speedV * dtSec;
      m.u += (m.driftU + Math.sin(nowMs * 0.0015 + m.phase) * 0.015) * dtSec;
      if (currentVenue === 'aquarium' || currentVenue === 'underwatercafe') {
        if (m.v < 0.03) { m.v = currentVenue === 'underwatercafe' ? 0.42 : 0.58; m.u = 0.07 + Math.random() * 0.85; }
      } else if (m.v > 0.98) {
        m.v = 0.02; m.u = Math.random();
      }
      if (m.u < 0) m.u += 1;
      if (m.u > 1) m.u -= 1;
    });

    // 1. Aquarium 12-Species Marine Ecosystem + Underwater Snorkel Divers!
    if (currentVenue === 'aquarium') {
      initAquariumLife();

      for (let i = fishFoods.length - 1; i >= 0; i--) {
        fishFoods[i].v += 0.028 * dtSec;
        if (fishFoods[i].v > 0.56 || Date.now() - fishFoods[i].bornAt > 7500) {
          fishFoods.splice(i, 1);
        }
      }

      // Check which creatures currently have a rider steering them!
      const steeredByRole = {};
      ['girl', 'boy'].forEach(role => {
        const d = tankDive[role];
        if (d.active && d.ridingIdx >= 0 && bigCreatures[d.ridingIdx]) {
          steeredByRole[d.ridingIdx] = role;
        }
      });

      bigCreatures.forEach((bc, idx) => {
        const riderRole = steeredByRole[idx];
        if (riderRole) {
          const d = tankDive[riderRole];
          const du = d.targetU - bc.u;
          const dv = d.targetV - bc.v;
          const dist = Math.hypot(du, dv);
          if (dist > 0.006) {
            const rideSpd = 0.22;
            const step = Math.min(dist, rideSpd * dtSec);
            bc.u = Math.max(0.08, Math.min(0.90, bc.u + (du / dist) * step));
            bc.v = Math.max(0.11, Math.min(0.53, bc.v + (dv / dist) * step));
            if (Math.abs(du) > 0.003) bc.speed = (du >= 0 ? 1 : -1) * bc.baseSpeed;
          } else {
            // Gentle idle cruise when rider isn't actively steering
            bc.v += Math.sin(wallSec * 1.4 + bc.phase) * 0.008 * dtSec;
          }
        } else if (bc.id === 'turtle' && fishFoods.length) {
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
          bc.v += Math.sin(wallSec * 0.95 + bc.phase) * 0.009 * dtSec;
        }
        if (!riderRole) {
          if (bc.speed < 0 && bc.u < -0.16) bc.u = 1.14;
          if (bc.speed > 0 && bc.u > 1.16) bc.u = -0.14;
        }
      });

      // Update Underwater Snorkel Divers!
      ['girl', 'boy'].forEach(role => {
        const d = tankDive[role];
        if (!d.active) return;
        if (d.ridingIdx >= 0 && bigCreatures[d.ridingIdx]) {
          const bc = bigCreatures[d.ridingIdx];
          const offsetSide = (role === 'boy' && tankDive.girl.active && tankDive.girl.ridingIdx === d.ridingIdx) ? 0.025 : 0;
          d.u = bc.u + offsetSide;
          d.v = bc.v - 0.022;
          d.facing = bc.speed >= 0 ? 1 : -1;
        } else {
          const du = d.targetU - d.u;
          const dv = d.targetV - d.v;
          const dist = Math.hypot(du, dv);
          if (dist > 0.004) {
            const swimSpd = isRoleSpeedBoosted(role) ? 0.34 : 0.21;
            const step = Math.min(dist, swimSpd * dtSec);
            d.u = Math.max(0.08, Math.min(0.90, d.u + (du / dist) * step));
            d.v = Math.max(0.11, Math.min(0.54, d.v + (dv / dist) * step));
            if (Math.abs(du) > 0.003) d.facing = du >= 0 ? 1 : -1;
          }
        }
      });

      // Extra Penguins, Octopuses & Seahorses
      extraMarineLife.forEach(em => {
        if (em.kind === 'seahorse') {
          em.v += Math.sin(wallSec * 1.4 + em.phase) * 0.008 * dtSec;
        } else if (em.kind === 'octopus') {
          em.u += em.speed * dtSec;
          em.v += Math.sin(wallSec * 1.8 + em.phase) * 0.014 * dtSec;
          if (em.u < 0.09 || em.u > 0.88) em.speed *= -1;
        } else {
          em.u += em.speed * dtSec;
          em.v += Math.sin(wallSec * 2.2 + em.phase) * 0.018 * dtSec;
          if (em.speed > 0 && em.u > 1.08) em.u = -0.08;
          if (em.speed < 0 && em.u < -0.08) em.u = 1.08;
        }
      });

      jellySwarm.forEach(jl => {
        // Realistic bell-contraction jet-and-glide propulsion!
        const cyc = wallSec * 1.75 + jl.phase;
        const jet = Math.sin(cyc) - 0.22 * Math.cos(cyc * 2);
        jl.u = jl.baseU + Math.sin(wallSec * 0.52 + jl.phase) * 0.032;
        jl.v = 0.28 + Math.cos(wallSec * 0.68 + jl.phase) * 0.12 - jet * 0.014;
      });

      const inHeartShow = Date.now() < fishHeartUntil;
      tropicalSchool.forEach((f, idx) => {
        if (inHeartShow) {
          const t = (idx / tropicalSchool.length) * Math.PI * 2 + wallSec * 0.9;
          const targetU = 0.48 + (16 * Math.pow(Math.sin(t), 3)) * 0.0075;
          const targetV = 0.33 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.0085;
          f.vu = (targetU - f.u) * 2.4;
          f.vv = (targetV - f.v) * 2.4;
          f.u += f.vu * dtSec;
          f.v += f.vv * dtSec;
        } else if (fishFoods.length) {
          let nearest = fishFoods[0], bestD = Infinity;
          fishFoods.forEach(fd => {
            const d = Math.hypot(fd.u - f.u, fd.v - f.v);
            if (d < bestD) { bestD = d; nearest = fd; }
          });
          const du = nearest.u - f.u, dv = nearest.v - f.v;
          const d = Math.hypot(du, dv) || 0.001;
          if (d < 0.022) {
            const fi = fishFoods.indexOf(nearest);
            if (fi >= 0) {
              fishFoods.splice(fi, 1);
              bridge?.playSfx?.('bubble');
            }
          } else {
            f.vu += ((du / d) * 0.18 - f.vu) * 4.2 * dtSec;
            f.vv += ((dv / d) * 0.14 - f.vv) * 4.2 * dtSec;
          }
          f.u += f.vu * dtSec;
          f.v += f.vv * dtSec;
        } else {
          f.u += f.vu * dtSec;
          f.v += (f.vv + Math.sin(wallSec * 1.8 + f.phase) * 0.015) * dtSec;
          if (f.v < 0.12) f.vv = Math.abs(f.vv) + 0.006;
          if (f.v > 0.54) f.vv = -Math.abs(f.vv) - 0.006;
          if (f.vu > 0 && f.u > 0.96) f.u = 0.04;
          if (f.vu < 0 && f.u < 0.04) f.u = 0.96;
        }
      });
    }

    // 2. Safari & Healing Zoo Living Animals Simulation (Organic Stroll -> Pause/Graze -> Stroll Cadence!)
    if (currentVenue === 'zoo') {
      const now = Date.now();
      const g = zooState.giraffe;
      const gGait = Math.max(0, Math.min(1, Math.sin(wallSec * 0.55 + 0.4) * 0.85 + 0.45));
      g.gait = gGait;
      if (now < g.feedUntil) {
        g.u += (0.19 - g.u) * 2.2 * dtSec;
        g.v += (0.52 - g.v) * 2.2 * dtSec;
        g.gait = Math.min(1, Math.hypot(0.19 - g.u, 0.52 - g.v) * 18);
      } else {
        g.u += g.dir * 0.021 * gGait * dtSec;
        g.v += (0.46 + Math.sin(wallSec * 0.35) * 0.012 - g.v) * 1.2 * dtSec;
        if (g.u > 0.25) g.dir = -1;
        if (g.u < 0.11) g.dir = 1;
      }

      const el = zooState.elephant;
      const elGait = Math.max(0, Math.min(1, Math.sin(wallSec * 0.68 + 2.1) * 0.85 + 0.48));
      el.gait = elGait;
      if (now < el.feedUntil) {
        el.u += (0.29 - el.u) * 2.2 * dtSec;
        el.v += (0.53 - el.v) * 2.2 * dtSec;
        el.gait = Math.min(1, Math.hypot(0.29 - el.u, 0.53 - el.v) * 18);
      } else {
        el.u += el.dir * 0.024 * elGait * dtSec;
        el.v += (0.48 + Math.cos(wallSec * 0.42) * 0.010 - el.v) * 1.2 * dtSec;
        if (el.u > 0.34) el.dir = -1;
        if (el.u < 0.23) el.dir = 1;
      }

      zooState.penguins.forEach((pg, idx) => {
        const pgPause = Math.max(0.15, Math.min(1, Math.sin(wallSec * 0.9 + idx * 1.9) * 0.6 + 0.65));
        pg.gait = pgPause;
        pg.u += pg.dir * (0.026 + idx * 0.005) * pgPause * dtSec;
        if (pg.u > 0.815) { pg.dir = -1; if (pg.hop <= 0) pg.hop = 0.85; }
        if (pg.u < 0.725) { pg.dir = 1;  if (pg.hop <= 0) pg.hop = 0.85; }
        if (pg.hop > 0) pg.hop = Math.max(0, pg.hop - dtSec * 2.6);
      });

      zooState.treats = zooState.treats.filter(t => now - t.bornAt < 3500);
    }

    // 3. Plaza High-Detail Illustrated Doves, Soaring Bluebirds, Birdseed & Coin Arcs
    if (currentVenue === 'plaza') {
      initPlazaDoves();
      const now = Date.now();
      plazaSeeds = plazaSeeds.filter(s => now - s.bornAt < 6500);

      plazaDoves.forEach((dv, idx) => {
        if (!dv.flying) {
          dv.hopPhase += dtSec * 4.5;
          if (Math.random() < dtSec * 0.65) dv.pecking = !dv.pecking;

          // Walk/hop toward tossed birdseed if nearby!
          if (plazaSeeds.length) {
            const seed = plazaSeeds[idx % plazaSeeds.length];
            const sdu = seed.u + (idx - 3) * 0.016 - dv.u;
            const sdv = seed.v + ((idx % 3) - 1) * 0.012 - dv.v;
            const sd = Math.hypot(sdu, sdv);
            if (sd > 0.012) {
              dv.dir = sdu >= 0 ? 1 : -1;
              dv.u += (sdu / sd) * 0.075 * dtSec;
              dv.v += (sdv / sd) * 0.055 * dtSec;
              dv.pecking = false;
            } else {
              dv.pecking = true;
            }
          }

          ['girl', 'boy'].forEach(r => {
            const ch = chars?.[r];
            if (ch?.inRoom && Math.hypot(ch.u - dv.u, ch.v - dv.v) < 0.068 && !plazaSeeds.length) {
              dv.flying = true;
              dv.flyDur = 2.5 + (idx % 3) * 0.25;
              dv.flyTimer = dv.flyDur;
              const ang = Math.atan2(dv.v - ch.v, dv.u - ch.u);
              dv.vu = Math.cos(ang) * 0.21;
              dv.vv = Math.sin(ang) * 0.14 - 0.09;
              dv.dir = dv.vu >= 0 ? 1 : -1;
              bridge?.spawnParticles?.(dv.u, dv.v, ['🪶', '✨'], 2, 0.02);
            }
          });
        } else {
          dv.flyTimer -= dtSec;
          dv.wingPhase += dtSec * 24;
          if (dv.flyTimer > 1.15) {
            dv.u = Math.max(0.08, Math.min(0.92, dv.u + dv.vu * dtSec));
            dv.v = Math.max(0.16, Math.min(0.86, dv.v + dv.vv * dtSec));
            dv.dir = dv.vu >= 0 ? 1 : -1;
          } else {
            const destU = plazaSeeds.length ? (plazaSeeds[0].u + (idx - 3) * 0.018) : dv.homeU;
            const destV = plazaSeeds.length ? (plazaSeeds[0].v + ((idx % 2) * 0.015)) : dv.homeV;
            dv.dir = (destU - dv.u) >= 0 ? 1 : -1;
            dv.u += (destU - dv.u) * 2.5 * dtSec;
            dv.v += (destV - dv.v) * 2.5 * dtSec;
            if (dv.flyTimer <= 0) {
              dv.flying = false;
              dv.pecking = Boolean(plazaSeeds.length);
            }
          }
        }
      });

      plazaBluebirds.forEach(bb => {
        bb.wingPhase += dtSec * 22;
        bb.u += bb.speedU * dtSec;
        bb.v = bb.baseV + Math.sin(wallSec * 1.7 + bb.phase) * 0.024;
        if (bb.speedU > 0 && bb.u > 1.06) bb.u = -0.06;
        if (bb.speedU < 0 && bb.u < -0.06) bb.u = 1.06;
      });

      coinArcs = coinArcs.filter(c => nowMs - c.bornAt < 750);
    }

    // 4. Lake Park Illustrated Swan Couple & Mallard Duck Family (+ 2 Trailing Baby Ducklings!)
    if (currentVenue === 'park') {
      const du = parkDucks.targetU - parkDucks.u;
      const dv = parkDucks.targetV - parkDucks.v;
      const dist = Math.hypot(du, dv);
      if (dist < 0.015) {
        parkDucks.targetU = 0.50 + Math.random() * 0.42;
        parkDucks.targetV = 0.09 + Math.random() * 0.14;
      } else {
        const spd = lakeRipples.length ? 0.088 : 0.032;
        parkDucks.dir = du >= 0 ? 1 : -1;
        parkDucks.u += (du / dist) * spd * dtSec;
        parkDucks.v += (dv / dist) * spd * dtSec;
      }
      const targetDuckFlip = parkDucks.dir === 1 ? -1 : 1;
      parkDucks.flipSmooth = (parkDucks.flipSmooth ?? targetDuckFlip) + (targetDuckFlip - (parkDucks.flipSmooth ?? targetDuckFlip)) * Math.min(1, dtSec * 9);
      if (!parkDucks.trail.length || Math.hypot(parkDucks.u - parkDucks.trail[0].u, parkDucks.v - parkDucks.trail[0].v) > 0.008) {
        parkDucks.trail.unshift({ u: parkDucks.u, v: parkDucks.v, dir: parkDucks.dir });
        if (parkDucks.trail.length > 14) parkDucks.trail.pop();
      }

      const sdu = parkSwans.targetU - parkSwans.u;
      const sdv = parkSwans.targetV - parkSwans.v;
      const sdist = Math.hypot(sdu, sdv);
      if (sdist < 0.015) {
        parkSwans.targetU = 0.54 + Math.random() * 0.38;
        parkSwans.targetV = 0.07 + Math.random() * 0.12;
      } else {
        const sspd = lakeRipples.length ? 0.062 : 0.024;
        parkSwans.dir = sdu >= 0 ? 1 : -1;
        parkSwans.u += (sdu / sdist) * sspd * dtSec;
        parkSwans.v += (sdv / sdist) * sspd * dtSec;
      }
      const targetSwanFlip = parkSwans.dir === 1 ? -1 : 1;
      parkSwans.flipSmooth = (parkSwans.flipSmooth ?? targetSwanFlip) + (targetSwanFlip - (parkSwans.flipSmooth ?? targetSwanFlip)) * Math.min(1, dtSec * 7.5);
      lakeRipples = lakeRipples.filter(r => nowMs - r.bornAt < 1600);
    }

    // 4B. Camping & Observatory Milky Way Ambient Shooting Stars
    if (currentVenue === 'camping' || currentVenue === 'observatory') {
      if (Math.random() < dtSec * 0.34 && campShootingStars.length < 8) {
        campShootingStars.push({
          u0: 0.24 + Math.random() * 0.56,
          v0: 0.03 + Math.random() * 0.16,
          du: -(0.16 + Math.random() * 0.14),
          dv: 0.08 + Math.random() * 0.07,
          bornAt: nowMs,
          duration: 850 + Math.random() * 450
        });
      }
      campShootingStars = campShootingStars.filter(s => nowMs - s.bornAt < s.duration);
    }

    // 4E. Botanical Conservatory Butterflies
    if (currentVenue === 'botanical') {
      initBotanicalButterflies();
      const callActive = Date.now() < botButterflyCallUntil;
      const focusRole = bridge?.getMyRole?.() || 'girl';
      const focusCh = chars?.[focusRole];
      botanicalButterflies.forEach((bf, idx) => {
        if (callActive && focusCh?.inRoom) {
          const ang = wallSec * 1.65 + idx * ((Math.PI * 2) / botanicalButterflies.length);
          const tu = focusCh.u + Math.cos(ang) * 0.068;
          const tv = (focusCh.v - 0.085) + Math.sin(ang * 1.3) * 0.045;
          bf.u += (tu - bf.u) * 2.8 * dtSec;
          bf.v += (tv - bf.v) * 2.8 * dtSec;
        } else {
          const tu = bf.homeU + Math.sin(wallSec * 0.72 + bf.phase) * 0.055;
          const tv = bf.homeV + Math.cos(wallSec * 0.94 + bf.phase) * 0.042;
          bf.u += (tu - bf.u) * 1.6 * dtSec;
          bf.v += (tv - bf.v) * 1.6 * dtSec;
        }
      });
    }

    // 4F. Aurora Ski Resort Gondola Lift Phase
    if (currentVenue === 'ski') {
      skiGondolaPhase = wallSec * 0.42;
    }

    // 4G. Cat & Puppy Pet Cafe 5 Roaming Chibi Pets
    if (currentVenue === 'catcafe') {
      initCatCafePets();
      const churuActive = Date.now() < catChuruUntil;
      catCafePets.forEach((pet, idx) => {
        if (pet.sleeping) return;
        if (churuActive) {
          const ringAng = (idx / 4) * Math.PI * 2 + 0.4;
          pet.targetU = Math.max(0.16, Math.min(0.82, catChuruTarget.u + Math.cos(ringAng) * 0.058));
          pet.targetV = Math.max(0.50, Math.min(0.88, catChuruTarget.v + Math.sin(ringAng) * 0.036));
        }
        const du = pet.targetU - pet.u;
        const dv = pet.targetV - pet.v;
        const dist = Math.hypot(du, dv);
        if (dist < 0.014) {
          if (!churuActive && Math.random() < dtSec * 0.55) {
            pet.targetU = 0.20 + Math.random() * 0.58;
            pet.targetV = 0.50 + Math.random() * 0.34;
          }
          pet.moving = false;
        } else {
          const spd = churuActive ? (pet.kind === 'dog' ? 0.135 : 0.115) : (pet.kind === 'dog' ? 0.056 : 0.042);
          pet.dir = du >= 0 ? 1 : -1;
          pet.u += (du / dist) * spd * dtSec;
          pet.v += (dv / dist) * spd * dtSec;
          pet.moving = true;
        }
      });
    }

    // 4H. Underwater Glass Dome Overhead Marine Life
    if (currentVenue === 'underwatercafe') {
      initUnderwaterDomeLife();
      uwDomeCreatures.forEach(mc => {
        mc.u += mc.speed * dtSec;
        mc.v = mc.baseV + Math.sin(wallSec * 0.95 + mc.phase) * 0.018;
        if (mc.speed > 0 && mc.u > 1.12) mc.u = -0.12;
        if (mc.speed < 0 && mc.u < -0.12) mc.u = 1.12;
      });
    }

    // 4I. Alpine Sheep Ranch 5 Fluffy Grazing & Trotting Sheep!
    if (currentVenue === 'ranch') {
      initRanchSheep();
      const hayActive = Date.now() < ranchHayUntil;
      ranchSheep.forEach((sh, idx) => {
        if (hayActive) {
          const ang = (idx / ranchSheep.length) * Math.PI * 2 + 0.3;
          sh.targetU = Math.max(0.22, Math.min(0.80, ranchHayTarget.u + Math.cos(ang) * 0.062));
          sh.targetV = Math.max(0.60, Math.min(0.86, ranchHayTarget.v + Math.sin(ang) * 0.036));
        }
        const du = sh.targetU - sh.u;
        const dv = sh.targetV - sh.v;
        const dist = Math.hypot(du, dv);
        if (dist < 0.013) {
          if (!hayActive && Math.random() < dtSec * 0.45) {
            sh.targetU = 0.24 + Math.random() * 0.46;
            sh.targetV = 0.60 + Math.random() * 0.22;
          }
          sh.moving = false;
        } else {
          const spd = hayActive ? 0.105 : 0.034;
          sh.dir = du >= 0 ? 1 : -1;
          sh.u += (du / dist) * spd * dtSec;
          sh.v += (dv / dist) * spd * dtSec;
          sh.moving = true;
        }
      });
    }

    // 4J. Firefly Bamboo Grove Jade-Stream Koi Fish
    if (currentVenue === 'bamboo') {
      initBambooKoi();
      const feeding = Date.now() < bambooKoiFeedUntil;
      bambooKoi.forEach((koi, idx) => {
        const spd = feeding ? 0.048 : 0.022;
        koi.u += koi.dir * spd * dtSec;
        koi.v = 0.555 + (idx % 3) * 0.016 + Math.sin(wallSec * 1.6 + koi.phase) * 0.006;
        if (koi.u > 0.565) koi.dir = -1;
        if (koi.u < 0.415) koi.dir = 1;
      });
    }

    // 4K. Maldives Overwater Lagoon Coral Reef Fish & Sea Turtle
    if (currentVenue === 'maldives') {
      initMaldivesLagoonLife();
      const feeding = Date.now() < maldivesFeedUntil;
      maldivesLagoonFish.forEach(lf => {
        lf.u += lf.speed * (feeding ? 1.65 : 1.0) * dtSec;
        lf.v = lf.baseV + Math.sin(wallSec * 1.3 + lf.phase) * 0.014;
        if (lf.speed > 0 && lf.u > 0.96) lf.speed = -Math.abs(lf.speed);
        if (lf.speed < 0 && lf.u < 0.65) lf.speed = Math.abs(lf.speed);
      });
    }

    // 4C. Night Market Rising Sky Wish Lanterns
    if (currentVenue === 'nightmarket') {
      for (let i = skyLanterns.length - 1; i >= 0; i--) {
        const ln = skyLanterns[i];
        ln.v -= ln.speedV * dtSec;
        ln.u += (ln.driftU + Math.sin(nowMs * 0.0018 + ln.phase) * 0.012) * dtSec;
        if (ln.v < -0.06 || Date.now() - ln.bornAt > 16000) {
          skyLanterns.splice(i, 1);
        }
      }
    }

    // 4D. Sunset Yacht Ambient & Triggered Leaping Dolphins!
    if (currentVenue === 'yacht') {
      if (Math.random() < dtSec * 0.24 && yachtDolphins.length < 3) {
        spawnYachtDolphinLeap(0, false);
      }
      yachtDolphins = yachtDolphins.filter(d => nowMs - d.bornAt < d.duration);
    }

    // 4L. Universal Steerable Couple Boat Simulation (venice, fishing, park, hangang, maldives!)
    if (coupleBoat.active && coupleBoat.venue === currentVenue && BOAT_CONFIGS[currentVenue]) {
      const cfg = BOAT_CONFIGS[currentVenue];
      const du = coupleBoat.targetU - coupleBoat.u;
      const dv = coupleBoat.targetV - coupleBoat.v;
      const dist = Math.hypot(du, dv);
      const driverRole = bridge?.getMyRole?.() || 'girl';
      if (dist > 0.004) {
        const spd = cfg.speed * (isRoleSpeedBoosted(driverRole) ? 1.58 : 1.0);
        const step = Math.min(dist, spd * dtSec);
        coupleBoat.u = Math.max(cfg.water.minU, Math.min(cfg.water.maxU, coupleBoat.u + (du / dist) * step));
        coupleBoat.v = Math.max(cfg.water.minV, Math.min(cfg.water.maxV, coupleBoat.v + (dv / dist) * step));
        if (Math.abs(du) > 0.002) coupleBoat.facing = du >= 0 ? 1 : -1;
        coupleBoat.moving = true;
        coupleBoat.oarPhase += dtSec * 7.2;
        if (!coupleBoat.wakes.length || nowMs - coupleBoat.wakes[coupleBoat.wakes.length - 1].bornAt > 110) {
          coupleBoat.wakes.push({ u: coupleBoat.u, v: coupleBoat.v, dir: coupleBoat.facing, bornAt: nowMs });
          if (coupleBoat.wakes.length > 18) coupleBoat.wakes.shift();
        }
      } else {
        coupleBoat.moving = false;
        coupleBoat.oarPhase += dtSec * 1.4;
      }
      coupleBoat.wakes = coupleBoat.wakes.filter(w => nowMs - w.bornAt < 1650);
    }

    // 4M. Real-Time Bobber Timing Fishing Simulation (fishing)
    if (currentVenue === 'fishing') {
      const now = Date.now();
      if (fishingProg.phase === 'waiting' && now >= fishingProg.nextPhaseAt) {
        fishingProg.phase = 'bite';
        fishingProg.nextPhaseAt = now + 2600;
        bridge?.playSfx?.('bubble');
        bridge?.spawnParticles?.(fishingProg.bobberU, fishingProg.bobberV, ['💦', '❗', '✨'], 7, 0.04);
        renderVenueActionBarUI();
      } else if (fishingProg.phase === 'bite' && now >= fishingProg.nextPhaseAt) {
        fishingProg.phase = 'idle';
        bridge?.playSfx?.('switch');
        bridge?.showToast?.('🐟 아깝다!! 물고기가 미끼만 물고 도망갔어요! 다시 캐스팅해보세요');
        renderVenueActionBarUI();
      } else if (fishingProg.phase === 'caught' && now >= fishingProg.nextPhaseAt) {
        fishingProg.phase = 'idle';
        renderVenueActionBarUI();
      }
    }

    // 4N. Panoramic Fjord Glass Cable-Car, Pottery Wheel & Flying Rudolph Sleigh Simulation
    if (currentVenue === 'cablecar') {
      cableCarPhase = wallSec * 0.36;
    }
    if (currentVenue === 'pottery' && potteryStage >= 1 && potteryStage <= 2) {
      potteryWheelAngle = (potteryWheelAngle + dtSec * 8.5) % (Math.PI * 2);
    }
    if (currentVenue === 'xmastree') {
      if (xmasSleigh.active) {
        const du = xmasSleigh.targetU - xmasSleigh.u;
        const dv = xmasSleigh.targetV - xmasSleigh.v;
        const dist = Math.hypot(du, dv);
        const driver = bridge?.getMyRole?.() || 'girl';
        if (dist > 0.004) {
          const spd = isRoleSpeedBoosted(driver) ? 0.39 : 0.25;
          const step = Math.min(dist, spd * dtSec);
          xmasSleigh.u = Math.max(0.08, Math.min(0.92, xmasSleigh.u + (du / dist) * step));
          xmasSleigh.v = Math.max(0.09, Math.min(0.58, xmasSleigh.v + (dv / dist) * step));
          if (Math.abs(du) > 0.002) xmasSleigh.facing = du >= 0 ? 1 : -1;
        } else {
          // Gentle hovering sleigh bob
          xmasSleigh.v = Math.max(0.09, Math.min(0.58, xmasSleigh.v + Math.sin(wallSec * 2.0) * 0.005 * dtSec));
        }
      } else {
        // Autonomous figure-8 royal sky patrol around the Giant Christmas Tree crest!
        xmasSleigh.idlePhase = wallSec * 0.38;
        const prevU = xmasSleigh.u;
        xmasSleigh.u = 0.50 + Math.sin(xmasSleigh.idlePhase) * 0.33;
        xmasSleigh.v = 0.205 + Math.sin(xmasSleigh.idlePhase * 2) * 0.055;
        if (Math.abs(xmasSleigh.u - prevU) > 0.0002) {
          xmasSleigh.facing = xmasSleigh.u >= prevU ? 1 : -1;
        }
      }
      if (!xmasSleigh.trail.length || nowMs - xmasSleigh.trail[xmasSleigh.trail.length - 1].bornAt > 75) {
        xmasSleigh.trail.push({ u: xmasSleigh.u, v: xmasSleigh.v, bornAt: nowMs });
        if (xmasSleigh.trail.length > 18) xmasSleigh.trail.shift();
      }
      xmasSleigh.trail = xmasSleigh.trail.filter(t => nowMs - t.bornAt < 1350);
      xmasBellRings = xmasBellRings.filter(b => nowMs - b.bornAt < 1600);
    }

    // 4O. Go-Kart Boost Pads, Tire Drift Trails & 3-Lap Time-Attack Checkpoint Race!
    if (currentVenue === 'kart' && chars) {
      const now = Date.now();
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom || !kartMounted[role]) return;

        // Tire drift marks when driving
        const prev = lastTrailPos[role];
        const dist = Math.hypot(ch.u - prev.u, ch.v - prev.v);
        if (dist > 0.009 && dist < 0.16) {
          iceTrails.push({
            u1: prev.u, v1: prev.v,
            u2: ch.u, v2: ch.v,
            role,
            boost: isRoleSpeedBoosted(role),
            bornAt: nowMs
          });
          if (iceTrails.length > 140) iceTrails.shift();
          prev.u = ch.u;
          prev.v = ch.v;
        } else if (dist >= 0.16 || (prev.u === 0 && prev.v === 0)) {
          prev.u = ch.u;
          prev.v = ch.v;
        }

        // Check Track Boost Chevron Pads!
        if (now > (kartBoostPadCooldown[role] || 0)) {
          for (const pad of KART_BOOST_PADS) {
            if (Math.hypot(ch.u - pad.u, ch.v - pad.v) < 0.055) {
              boostUntil[role] = now + 1950;
              kartBoostPadCooldown[role] = now + 1200;
              if (role === bridge?.getMyRole?.()) {
                bridge?.playSfx?.('portal');
                bridge?.spawnParticles?.(pad.u, pad.v, ['⚡', '🔥', '💨'], 6, 0.04);
              }
              break;
            }
          }
        }
      });

      if (kartRace.active && now >= kartRace.countdownUntil) {
        const myR = bridge?.getMyRole?.() || 'girl';
        const me = chars[myR];
        if (me && me.inRoom) {
          const cp = KART_CHECKPOINTS[kartRace.cpIndex];
          if (cp && Math.hypot(me.u - cp.u, me.v - cp.v) < 0.095) {
            kartRace.cpIndex += 1;
            bridge?.playSfx?.('switch');
            if (kartRace.cpIndex >= KART_CHECKPOINTS.length) {
              kartRace.cpIndex = 0;
              if (kartRace.lap >= kartRace.totalLaps) {
                const elapsedSec = ((now - kartRace.countdownUntil) / 1000).toFixed(2);
                kartRace.active = false;
                kartRace.lastFinishSec = elapsedSec;
                kartRace.finishBannerUntil = now + 9500;
                triggerLaunchFireworks(true);
                bridge?.playSfx?.('love');
                bridge?.boostLove?.(15);
                bridge?.sendSpeechBubble(`🏁 카트 3바퀴 완주 성공!! 기록 ${elapsedSec}초 달성!! 🏆♥`, false, true);
                bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'kart_race_finish', sec: elapsedSec });
                renderVenueActionBarUI();
              } else {
                kartRace.lap += 1;
                bridge?.showToast?.(`🏁 LAP ${kartRace.lap} / ${kartRace.totalLaps} 돌입!! 부스터 발판을 밟아보세요!`);
              }
            }
          }
        }

        // Friendly Companion Partner Kart Pacing in Solo Mode!
        if (!bridge?.isPartnerOnline?.()) {
          const pRole = myR === 'girl' ? 'boy' : 'girl';
          const partner = chars[pRole];
          if (partner && partner.inRoom && kartMounted[pRole]) {
            const wp = KART_AI_WAYPOINTS[kartRace.aiWpIndex % KART_AI_WAYPOINTS.length];
            if (Math.hypot(partner.u - wp.u, partner.v - wp.v) < 0.055) {
              kartRace.aiWpIndex = (kartRace.aiWpIndex + 1) % KART_AI_WAYPOINTS.length;
            }
            const nextWp = KART_AI_WAYPOINTS[kartRace.aiWpIndex % KART_AI_WAYPOINTS.length];
            partner.targetU = nextWp.u;
            partner.targetV = nextWp.v;
            partner.pose = 'walk';
            partner.facing = nextWp.u >= partner.u ? 1 : -1;
          }
        }
      }
    }

    // 5. Ice Rink Blade Trails, Ski Snowboard Carve Trails & Star Relay
    if ((currentVenue === 'rink' || currentVenue === 'ski') && chars) {
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom) return;
        if (currentVenue === 'ski' && (!skiSnowboard[role] || skiGondolaRide[role])) return;
        const prev = lastTrailPos[role];
        const dist = Math.hypot(ch.u - prev.u, ch.v - prev.v);
        if (dist > 0.008 && dist < 0.15) {
          const boosted = isRoleSpeedBoosted(role) || (currentVenue === 'ski' && skiSnowboard[role]);
          iceTrails.push({
            u1: prev.u, v1: prev.v,
            u2: ch.u, v2: ch.v,
            role,
            boost: boosted,
            bornAt: nowMs
          });
          if (iceTrails.length > 130) iceTrails.shift();
          prev.u = ch.u;
          prev.v = ch.v;
        } else if (dist >= 0.15 || (prev.u === 0 && prev.v === 0)) {
          prev.u = ch.u;
          prev.v = ch.v;
        }
      });

      if (starGame.active) {
        if (Date.now() > starGame.endsAt) {
          starGame.active = false;
          bridge?.playSfx?.('love');
          bridge?.showToast?.(`🏆 스케이트 별빛 레이스 종료! 총 ${starGame.score}개 획득 ♥`);
          if (starGame.score >= 5) bridge?.boostLove?.(12);
        } else {
          const meRole = bridge?.getMyRole?.();
          const me = meRole ? chars[meRole] : null;
          if (me && me.inRoom) {
            for (let i = starGame.stars.length - 1; i >= 0; i--) {
              const st = starGame.stars[i];
              if (Math.hypot(me.u - st.u, me.v - st.v) < 0.058) {
                starGame.score += 1;
                bridge?.playSfx?.('bubble');
                bridge?.spawnParticles?.(st.u, st.v, ['⭐', '✨', '❄️'], 7, 0.05);
                st.u = 0.18 + Math.random() * 0.64;
                st.v = 0.40 + Math.random() * 0.44;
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
    } else if (currentVenue !== 'kart') {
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
  // STUDIO-GRADE ILLUSTRATED RIDE & ECOSYSTEM RENDERERS (v17 NEXON AAA PASS)
  // ==========================================================================
  function drawVenueBgPolygon(ctx, bgImg, roomRect, uvPoly) {
    if (!isImgReady(bgImg) || !Array.isArray(uvPoly) || uvPoly.length < 3) return;
    ctx.save();
    ctx.beginPath();
    uvPoly.forEach((pt, idx) => {
      const sx = roomRect.x + pt.u * roomRect.w;
      const sy = roomRect.y + pt.v * roomRect.h;
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(bgImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
    ctx.restore();
  }

  function drawCelSteelBeam(ctx, x1, y1, x2, y2, outerW, innerCol, hiCol) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a3238';
    ctx.lineWidth = outerW;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.strokeStyle = innerCol;
    ctx.lineWidth = Math.max(1.5, outerW * 0.58);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    if (hiCol) {
      ctx.strokeStyle = hiCol;
      ctx.lineWidth = Math.max(0.9, outerW * 0.20);
      ctx.beginPath(); ctx.moveTo(x1 - 0.8, y1 - 0.8); ctx.lineTo(x2 - 0.8, y2 - 0.8); ctx.stroke();
    }
    ctx.restore();
  }

  function drawRiderPortraitInBox(ctx, role, cx, cy, targetH, poseOverride = 'emote_love') {
    const ch = bridge?.getCharacters?.()?.[role];
    const rImg = ch?.animalForm
      ? bridge?.getAnimalImg?.(role, 'idle')
      : bridge?.getCharImg?.(role, poseOverride);
    if (!isImgReady(rImg)) return;
    const dh = ch?.animalForm ? targetH * 0.80 : targetH;
    const dw = dh * (rImg.naturalWidth / rImg.naturalHeight);
    ctx.drawImage(rImg, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
  }

  function drawRotatingFerrisWheel(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const hub = uv2s(FERRIS_HUB.u, FERRIS_HUB.v);
    const groundL = uv2s(FERRIS_HUB.u - 0.048, 0.418);
    const groundR = uv2s(FERRIS_HUB.u + 0.048, 0.418);
    const R = roomRect.w * 0.094;
    const rimImg = getImg(ASSET_FERRIS_RIM);
    const cabImg = getImg(ASSET_FERRIS_CABIN);
    const bgImg = getImg(getDef('amusement').img);
    const numCabins = 8;

    ctx.save();

    // 1. Soft Twilight Skyline Glow behind Grand Ferris Wheel
    const glow = ctx.createRadialGradient(hub.x, hub.y, R * 0.12, hub.x, hub.y, R * 1.30);
    glow.addColorStop(0, 'rgba(244, 114, 182, 0.25)');
    glow.addColorStop(0.58, 'rgba(251, 191, 36, 0.11)');
    glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R * 1.30, 0, Math.PI * 2); ctx.fill();

    // 2. Rear Victorian Pastel-Rose & Gold A-Frame Tower (rises from behind park hedge!)
    const rearLegW = Math.max(4.4, roomRect.w * 0.0048);
    drawCelSteelBeam(ctx, groundL.x + 6, groundL.y, hub.x, hub.y, rearLegW, '#c08497', null);
    drawCelSteelBeam(ctx, groundR.x - 6, groundR.y, hub.x, hub.y, rearLegW, '#c08497', null);
    // Horizontal cross-brace
    const braceY = hub.y + (groundL.y - hub.y) * 0.62;
    const braceHalfX = (groundR.x - hub.x) * 0.60;
    drawCelSteelBeam(ctx, hub.x - braceHalfX, braceY, hub.x + braceHalfX, braceY, rearLegW * 0.78, '#d98a9c', '#fce7f3');

    // 3. Studio-Illustrated Ornate Victorian Double-Truss Ferris Rim!
    if (isImgReady(rimImg)) {
      const rimSize = R * 2.12;
      ctx.save();
      ctx.translate(hub.x, hub.y);
      ctx.rotate(ferrisAngle);
      ctx.drawImage(rimImg, -rimSize * 0.5, -rimSize * 0.5, rimSize, rimSize);
      ctx.restore();
    } else {
      ctx.strokeStyle = '#5c3d46';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, R * 0.88, 0, Math.PI * 2); ctx.stroke();
    }

    // Sequential Chasing Warm Carnival Rim Lights
    const ledPalette = ['#fef08a', '#fbcfe8', '#bae6fd', '#fde68a'];
    const spokeR = R * 0.885;
    for (let i = 0; i < 16; i++) {
      const a = ferrisAngle + (i * Math.PI * 2) / 16;
      const ox = hub.x + Math.cos(a) * spokeR;
      const oy = hub.y + Math.sin(a) * spokeR;
      const chaseIdx = (i + Math.floor(nowMs * 0.0055)) % 4;
      const pulse = (Math.sin(nowMs * 0.007 - i * 0.55) + 1) * 0.5;
      ctx.fillStyle = ledPalette[chaseIdx];
      ctx.beginPath();
      ctx.arc(ox, oy, 1.8 + pulse * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. 8 Translucent-Glass Heart Gondolas with Gravity-Damped Pendulum Suspension!
    const cabW = Math.max(29, roomRect.w * 0.037);
    const cabH = isImgReady(cabImg) ? cabW * (cabImg.naturalHeight / cabImg.naturalWidth) : cabW * 1.12;
    const girlRiding = getThemeRideActiveType('girl') === 'ferris';
    const boyRiding = getThemeRideActiveType('boy') === 'ferris';

    for (let i = 0; i < numCabins; i++) {
      const a = ferrisAngle + (i * Math.PI * 2) / numCabins;
      const px = hub.x + Math.cos(a) * spokeR;
      const py = hub.y + Math.sin(a) * spokeR;
      // Gravity-damped angular pendulum lag + gentle breeze sway!
      const tilt = -Math.cos(a) * 0.052 + Math.sin(nowMs * 0.0024 + i * 1.1) * 0.034;
      const isVip = i === 0 && (girlRiding || boyRiding);

      if (isImgReady(cabImg)) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);

        // Cel-shaded brass hanger yoke & pivot pin
        drawCelSteelBeam(ctx, 0, 0, 0, cabH * 0.13, 3.2, '#fbbf24', '#fef9c3');
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#4a3238';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        const cy = cabH * 0.52;
        if (isVip) {
          // Warm interior cabin glow + Couple seated INSIDE behind translucent glass panes!
          ctx.save();
          ctx.fillStyle = 'rgba(255, 241, 245, 0.72)';
          ctx.beginPath();
          ctx.roundRect(-cabW * 0.34, cy - cabH * 0.22, cabW * 0.68, cabH * 0.34, 4);
          ctx.fill();
          ctx.clip();
          if (girlRiding) {
            drawRiderPortraitInBox(ctx, 'girl', -(boyRiding ? cabW * 0.15 : 0), cy - cabH * 0.01, cabH * 0.58, 'emote_love');
          }
          if (boyRiding) {
            drawRiderPortraitInBox(ctx, 'boy', (girlRiding ? cabW * 0.15 : 0), cy - cabH * 0.01, cabH * 0.58, 'emote_love');
          }
          ctx.restore();
        }

        // Gondola body (window panes have genuine alpha=50 glass translucency & specular sheen!)
        ctx.drawImage(cabImg, -cabW * 0.5, cy - cabH * 0.46, cabW, cabH);

        if (isVip) {
          const tw = 0.65 + 0.35 * Math.sin(nowMs * 0.01);
          drawFourPointStar(ctx, -cabW * 0.46, cy - cabH * 0.36, 4.8, '#fef08a', tw);
          drawFourPointStar(ctx,  cabW * 0.46, cy - cabH * 0.24, 4.0, '#fbcfe8', tw);
        }
        ctx.restore();
      }
    }

    // 5. Front Victorian A-Frame Support Struts & Golden Star Axle Cap
    const frontLegW = Math.max(5.2, roomRect.w * 0.0054);
    drawCelSteelBeam(ctx, groundL.x, groundL.y, hub.x, hub.y, frontLegW, '#f4a4b8', '#ffe4e6');
    drawCelSteelBeam(ctx, groundR.x, groundR.y, hub.x, hub.y, frontLegW, '#f4a4b8', '#ffe4e6');

    const capR = Math.max(7.5, roomRect.w * 0.0092);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#4a3540';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, capR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawFourPointStar(ctx, hub.x, hub.y, capR * 0.72, '#fef9c3', 0.95);

    // 6. True 3D Foreground Occlusion: Solid Park Hedge & Carousel Left Roof Eave in front of distant wheel!
    drawVenueBgPolygon(ctx, bgImg, roomRect, [
      { u: 0.225, v: 0.412 }, { u: 0.255, v: 0.402 }, { u: 0.295, v: 0.404 },
      { u: 0.348, v: 0.402 }, { u: 0.348, v: 0.448 }, { u: 0.225, v: 0.448 }
    ]);
    drawVenueBgPolygon(ctx, bgImg, roomRect, [
      { u: 0.326, v: 0.236 }, { u: 0.435, v: 0.132 },
      { u: 0.435, v: 0.292 }, { u: 0.336, v: 0.288 }
    ]);

    ctx.restore();
  }

  function drawAnimatedCarousel(ctx, roomRect) {
    const horseWhite = getImg(ASSET_HORSE_WHITE);
    const horsePink = getImg(ASSET_HORSE_PINK);
    if (!isImgReady(horseWhite) && !isImgReady(horsePink)) return;

    const nowMs = performance.now();
    const bgImg = getImg(getDef('amusement').img);
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const center = uv2s(CAROUSEL_STAGE.u, CAROUSEL_STAGE.v);
    const rx = roomRect.w * CAROUSEL_STAGE.rxU;
    const ry = roomRect.h * CAROUSEL_STAGE.ryV;
    const roofBottomY = roomRect.y + 0.284 * roomRect.h;

    ctx.save();

    // 1. Warm Twinkling Carnival Bulbs along Turntable Rim & Scalloped Valance
    for (let b = 0; b < 12; b++) {
      const ba = carouselAngle + (b * Math.PI * 2) / 12;
      const bx = center.x + Math.cos(ba) * rx * 1.14;
      const by = center.y + Math.sin(ba) * ry * 1.20 + 6;
      if (Math.sin(ba) < -0.15) continue; // Only visible along front half of deck rim
      const tw = (Math.sin(nowMs * 0.008 + b) + 1) * 0.5;
      ctx.fillStyle = tw > 0.4 ? '#fef08a' : '#fbcfe8';
      ctx.beginPath(); ctx.arc(bx, by, 1.9 + tw * 1.1, 0, Math.PI * 2); ctx.fill();
    }

    const horses = [];
    for (let k = 0; k < 6; k++) {
      const theta = carouselAngle + (k * Math.PI * 2) / 6;
      const bobPhase = carouselAngle * 3 + k * 1.4;
      // Asymmetric dressage canter curve: brisk upward bound, graceful crest hang, cushioned descent!
      const canterWave = Math.sin(bobPhase) + 0.22 * Math.sin(bobPhase * 2);
      horses.push({
        idx: k,
        theta,
        depth: Math.sin(theta),
        x: center.x + Math.cos(theta) * rx,
        floorY: center.y + Math.sin(theta) * ry,
        bob: canterWave * (roomRect.h * 0.013),
        pitch: (Math.cos(bobPhase) + 0.18 * Math.cos(bobPhase * 2)) * 0.058
      });
    }
    horses.sort((a, b) => a.depth - b.depth);

    const riders = {
      0: getThemeRideActiveType('girl') === 'carousel' ? 'girl' : '',
      1: getThemeRideActiveType('boy') === 'carousel' ? 'boy' : ''
    };

    const drawSingleCarouselHorse = (h) => {
      const scale = 0.85 + (h.depth + 1) * 0.13;
      const sprite = (h.idx % 2 === 0 ? horseWhite : horsePink) || horseWhite;
      // Tight-cropped pole-free royal carousel steed proportioned naturally to chibi riders!
      const hw = roomRect.w * 0.102 * scale;
      const hh = hw * (sprite.naturalHeight / sprite.naturalWidth);
      const hy = h.floorY - hh * 0.60 - roomRect.h * 0.012 + h.bob;
      const poleW = Math.max(3.0, 3.8 * scale);

      ctx.save();

      // Floor brass flange & soft warm contact shadow on wooden carousel deck
      ctx.fillStyle = 'rgba(120, 53, 15, 0.22)';
      ctx.beginPath(); ctx.ellipse(h.x, h.floorY + 3, hw * 0.30, hw * 0.085, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(h.x, h.floorY + 2, poleW * 1.45, poleW * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Lower brass pole (from horse belly down into deck flange)
      drawCelSteelBeam(ctx, h.x, hy, h.x, h.floorY + 1, poleW, '#eab308', '#fef9c3');

      // Tangent direction: front half (sin(theta) >= 0) moves LEFT (flip=1), back half moves RIGHT (flip=-1)
      const flip = h.depth >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(h.x, hy);
      ctx.scale(flip, 1);
      ctx.rotate(h.pitch);
      ctx.drawImage(sprite, -hw * 0.5, -hh * 0.5, hw, hh);
      ctx.restore();

      // Upper spiraled brass pole rising out of the golden saddle into pavilion ceiling!
      drawCelSteelBeam(ctx, h.x, roofBottomY, h.x, hy - hh * 0.12, poleW, '#eab308', '#fef9c3');

      // Anatomically proportioned rider seated gracefully on the saddle!
      const riderRole = riders[h.idx];
      if (riderRole) {
        const ch = bridge?.getCharacters?.()?.[riderRole];
        const rImg = ch?.animalForm
          ? bridge?.getAnimalImg?.(riderRole, 'idle')
          : bridge?.getCharImg?.(riderRole, 'sit');
        if (isImgReady(rImg)) {
          const rh = roomRect.h * (ch?.animalForm ? 0.078 : 0.112) * scale;
          const rw = rh * (rImg.naturalWidth / rImg.naturalHeight);
          ctx.save();
          ctx.translate(h.x + flip * hw * 0.03, hy + hh * 0.06);
          ctx.scale(flip, 1);
          ctx.rotate(h.pitch * 0.65);
          ctx.drawImage(rImg, -rw * 0.5, -rh * 0.88, rw, rh);
          ctx.restore();
        }
      }

      ctx.restore();
    };

    // 2. Back Horses (depth < 0) pass BEHIND the painted central gilded mirror column!
    horses.filter(h => h.depth < 0).forEach(drawSingleCarouselHorse);

    // 3. Exact 3D Occlusion Cutout of Painted Central Gilded Mirror Column!
    drawVenueBgPolygon(ctx, bgImg, roomRect, [
      { u: 0.456, v: 0.286 }, { u: 0.544, v: 0.286 },
      { u: 0.538, v: 0.346 }, { u: 0.538, v: 0.480 },
      { u: 0.500, v: 0.487 }, { u: 0.462, v: 0.480 },
      { u: 0.462, v: 0.346 }
    ]);

    // 4. Front Horses (depth >= 0) pass IN FRONT OF the central mirror column!
    horses.filter(h => h.depth >= 0).forEach(drawSingleCarouselHorse);

    // 5. Overdraw Upper Scalloped Canopy Valance so brass pole tops tuck cleanly under the roof!
    drawVenueBgPolygon(ctx, bgImg, roomRect, [
      { u: 0.336, v: 0.236 }, { u: 0.664, v: 0.236 },
      { u: 0.660, v: 0.287 }, { u: 0.500, v: 0.294 },
      { u: 0.340, v: 0.287 }
    ]);

    for (let c = 0; c < 9; c++) {
      const cu = 0.405 + c * 0.0235;
      const cp = uv2s(cu, 0.292 + Math.sin((c / 8) * Math.PI) * 0.007);
      const tw = (Math.sin(nowMs * 0.007 + c * 0.9) + 1) * 0.5;
      ctx.fillStyle = tw > 0.45 ? '#fde047' : '#fbcfe8';
      ctx.beginPath(); ctx.arc(cp.x, cp.y, 1.9 + tw * 1.0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function drawSwingingVikingRide(ctx, roomRect) {
    const shipImg = getImg('assets/ride_viking_ship.png');
    if (!isImgReady(shipImg)) return;

    const nowMs = performance.now();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    // Anchored 1:1 to the actual painted pink Viking A-frame rotary hub in venue_amusement.jpg!
    const pivot = uv2s(VIKING_PIVOT.u, VIKING_PIVOT.v);
    const frontFootL = uv2s(0.098, 0.518);
    const frontFootR = uv2s(0.250, 0.472);
    const armLen = roomRect.h * 0.276;

    ctx.save();

    // 1. Dynamic Ground Shadow under Swinging Hull inside Painted Boarding Area
    const shadowU = VIKING_PIVOT.u - Math.sin(vikingAngle) * 0.095;
    const shadowP = uv2s(Math.max(0.08, Math.min(0.26, shadowU)), 0.482);
    const heightLift = 1 - Math.cos(vikingAngle);
    ctx.fillStyle = `rgba(45, 26, 40, ${(0.24 - heightLift * 0.14).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(shadowP.x, shadowP.y, roomRect.w * (0.062 - heightLift * 0.02), roomRect.h * 0.015, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. High-Speed Pendulum Wind-Whoosh Slipstream Arc
    const swingIntensity = Math.min(1, Math.abs(Math.cos((Date.now() / 1000) * 1.85)));
    if (swingIntensity > 0.38) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(swingIntensity * 0.28).toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, armLen * 1.02, Math.PI * 0.5 - vikingAngle - 0.22, Math.PI * 0.5 - vikingAngle + 0.22);
      ctx.stroke();
    }

    // 3. Rotating Twin Steel Suspension Struts + Wooden Dragon Viking Hull + Seated Riders!
    ctx.save();
    ctx.translate(pivot.x, pivot.y);
    ctx.rotate(vikingAngle);

    const shipW = roomRect.w * 0.138;
    const shipH = shipW * (shipImg.naturalHeight / shipImg.naturalWidth);
    const strutW = Math.max(3.6, roomRect.w * 0.0036);
    drawCelSteelBeam(ctx, 0, 0, -shipW * 0.19, armLen - shipH * 0.06, strutW, '#e598ad', '#ffe4e6');
    drawCelSteelBeam(ctx, 0, 0,  shipW * 0.19, armLen - shipH * 0.06, strutW, '#e598ad', '#ffe4e6');

    const girlViking = getThemeRideActiveType('girl') === 'viking';
    const boyViking = getThemeRideActiveType('boy') === 'viking';
    if (girlViking || boyViking) {
      // Clip riders at wooden gunwale line + centrifugal inertia counter-lean!
      ctx.save();
      ctx.beginPath();
      ctx.rect(-shipW * 0.34, armLen - shipH * 0.72, shipW * 0.68, shipH * 0.66);
      ctx.clip();
      const riderLean = -vikingAngle * 0.18;
      if (girlViking) {
        ctx.save();
        ctx.translate(-shipW * 0.07, armLen - shipH * 0.14);
        ctx.rotate(riderLean);
        drawRiderPortraitInBox(ctx, 'girl', 0, 0, shipH * 0.62, 'emote_laugh');
        ctx.restore();
      }
      if (boyViking) {
        ctx.save();
        ctx.translate(shipW * 0.09, armLen - shipH * 0.15);
        ctx.rotate(riderLean);
        drawRiderPortraitInBox(ctx, 'boy', 0, 0, shipH * 0.62, 'emote_laugh');
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.drawImage(shipImg, -shipW * 0.5, armLen - shipH * 0.52, shipW, shipH);
    ctx.restore();

    // 4. True 3D Front A-Frame Tower Struts (aligned 1:1 over the painted front pink tower legs so the boat swings INSIDE the tower!)
    const legW = Math.max(7.2, roomRect.w * 0.0076);
    drawCelSteelBeam(ctx, frontFootL.x, frontFootL.y, pivot.x, pivot.y, legW, '#e598ad', '#fce7f3');
    drawCelSteelBeam(ctx, frontFootR.x, frontFootR.y, pivot.x, pivot.y, legW, '#e598ad', '#fce7f3');

    // Horizontal painted tower cross-beam at v ~ 0.302
    const crossL = uv2s(0.135, 0.304);
    const crossR = uv2s(0.206, 0.300);
    drawCelSteelBeam(ctx, crossL.x, crossL.y, crossR.x, crossR.y, legW * 0.74, '#e598ad', '#fce7f3');

    for (let b = 1; b <= 4; b++) {
      const t = b / 5;
      const pulse = (Math.sin(nowMs * 0.008 + b) + 1) * 0.5;
      ctx.fillStyle = pulse > 0.45 ? '#fef08a' : '#fbcfe8';
      ctx.beginPath();
      ctx.arc(frontFootL.x + (pivot.x - frontFootL.x) * t, frontFootL.y + (pivot.y - frontFootL.y) * t, 2.0, 0, Math.PI * 2);
      ctx.arc(frontFootR.x + (pivot.x - frontFootR.x) * t, frontFootR.y + (pivot.y - frontFootR.y) * t, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    const axleR = Math.max(7.5, roomRect.w * 0.0082);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#4a3238';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(pivot.x, pivot.y, axleR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(pivot.x, pivot.y, axleR * 0.42, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawSpinningTeacupsRide(ctx, roomRect) {
    const cupImg = getImg('assets/ride_teacup.png');
    const deckImg = getImg(ASSET_TEACUP_DECK);
    if (!isImgReady(cupImg)) return;

    const nowMs = performance.now();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const center = uv2s(TEACUP_STAGE.u, TEACUP_STAGE.v);
    const rx = roomRect.w * TEACUP_STAGE.rxU;
    const ry = roomRect.h * TEACUP_STAGE.ryV;

    ctx.save();

    // 1. Studio-Illustrated Victorian Pastel-Pink & Gold Turntable Platform Deck!
    const deckW = roomRect.w * 0.228;
    const deckH = isImgReady(deckImg) ? deckW * (deckImg.naturalHeight / deckImg.naturalWidth) : ry * 4.2;
    const deckTop = center.y - deckH * 0.60;
    if (isImgReady(deckImg)) {
      ctx.fillStyle = 'rgba(45, 25, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(center.x, center.y + deckH * 0.10, deckW * 0.47, deckH * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(deckImg, center.x - deckW * 0.5, deckTop, deckW, deckH);
    }

    const cups = [0, 1, 2].map(i => {
      const th = teacupAngle + (i * Math.PI * 2) / 3;
      const selfSpin = -teacupAngle * 2.6 + i * 2.1;
      return {
        idx: i,
        depth: Math.sin(th),
        x: center.x + Math.cos(th) * rx,
        y: center.y + Math.sin(th) * ry + 4,
        // Epicyclic centrifugal outward bank + cup spin wobble!
        wobble: Math.sin(selfSpin) * 0.078 + Math.cos(th) * 0.036,
        spinSquash: 0.94 + Math.cos(selfSpin) * 0.06
      };
    });
    cups.sort((a, b) => a.depth - b.depth);

    const girlCup = getThemeRideActiveType('girl') === 'teacup';
    const boyCup = getThemeRideActiveType('boy') === 'teacup';

    const drawSingleCup = (c) => {
      const sc = 0.90 + (c.depth + 1) * 0.10;
      const cw = roomRect.w * 0.065 * sc;
      const ch = cw * (cupImg.naturalHeight / cupImg.naturalWidth);

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.wobble);
      ctx.scale(c.spinSquash, 1);

      ctx.fillStyle = 'rgba(131, 24, 67, 0.18)';
      ctx.beginPath(); ctx.ellipse(0, 3, cw * 0.42, cw * 0.13, 0, 0, Math.PI * 2); ctx.fill();

      // Base porcelain cup & back rim
      ctx.drawImage(cupImg, -cw * 0.5, -ch * 0.66, cw, ch);

      // Riders seated INSIDE cup 0, occluded by front porcelain cup wall overdraw!
      if (c.idx === 0 && (girlCup || boyCup)) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-cw * 0.38, -ch * 1.05, cw * 0.76, ch * 0.78);
        ctx.clip();
        if (girlCup) drawRiderPortraitInBox(ctx, 'girl', boyCup ? -cw * 0.13 : 0, -ch * 0.48, ch * 0.78, 'emote_laugh');
        if (boyCup)  drawRiderPortraitInBox(ctx, 'boy',  girlCup ? cw * 0.13 : 0, -ch * 0.48, ch * 0.78, 'emote_laugh');
        ctx.restore();

        // Overdraw front lower porcelain cup wall (bottom 63% of sprite) so riders sit genuinely INSIDE the teacup!
        const sy = Math.round(cupImg.naturalHeight * 0.37);
        const sh = cupImg.naturalHeight - sy;
        ctx.drawImage(
          cupImg,
          0, sy, cupImg.naturalWidth, sh,
          -cw * 0.5, -ch * 0.66 + ch * 0.37, cw, ch * 0.63
        );
      }
      ctx.restore();
    };

    // 2. Back Cups (depth < 0) pass BEHIND the Center Strawberry Porcelain Teapot!
    cups.filter(c => c.depth < 0).forEach(drawSingleCup);

    // 3. Overdraw Center Porcelain Teapot Sculpture from ride_teacup_deck.png + Soft Tea-Aroma Steam!
    if (isImgReady(deckImg)) {
      const nw = deckImg.naturalWidth;
      const nh = deckImg.naturalHeight;
      const sx = Math.round(nw * 0.35), sw = Math.round(nw * 0.30);
      const sy = 0, sh = Math.round(nh * 0.54);
      ctx.drawImage(
        deckImg,
        sx, sy, sw, sh,
        center.x - deckW * 0.5 + deckW * 0.35,
        deckTop,
        deckW * 0.30,
        deckH * 0.54
      );
      for (let st = 0; st < 2; st++) {
        const ph = ((nowMs * 0.0012 + st * 0.5) % 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.48).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(center.x + Math.sin(ph * 6) * 3.5, deckTop + 4 - ph * 15, 2.2 + ph * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Front Cups (depth >= 0) pass IN FRONT OF the Center Teapot!
    cups.filter(c => c.depth >= 0).forEach(drawSingleCup);

    ctx.restore();
  }

  function drawSkyHotAirBalloon(ctx, roomRect) {
    const balImg = getImg('assets/ride_sky_balloon.png');
    if (!isImgReady(balImg)) return;

    const nowMs = performance.now();
    const p = { x: roomRect.x + skyBalloonPos.u * roomRect.w, y: roomRect.y + skyBalloonPos.v * roomRect.h };
    const girlBal = getThemeRideActiveType('girl') === 'balloon';
    const boyBal = getThemeRideActiveType('boy') === 'balloon';
    const bw = roomRect.w * ((girlBal || boyBal) ? 0.090 : 0.068);
    const bh = bw * (balImg.naturalHeight / balImg.naturalWidth);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(nowMs * 0.0014) * 0.038);

    // 1. Base Illustrated Hot-Air Balloon & Wicker Basket
    ctx.drawImage(balImg, -bw * 0.5, -bh * 0.5, bw, bh);

    // 2. Periodic Warm Golden Burner Flame Glow Illuminating Balloon Throat!
    const burnerPulse = Math.max(0, Math.sin(nowMs * 0.0032));
    if (burnerPulse > 0.22) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fg = ctx.createRadialGradient(0, bh * 0.17, 1.5, 0, bh * 0.08, bw * 0.42);
      fg.addColorStop(0, `rgba(254, 240, 138, ${(burnerPulse * 0.58).toFixed(2)})`);
      fg.addColorStop(0.5, `rgba(251, 146, 60, ${(burnerPulse * 0.26).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, bh * 0.08, bw * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Couple Standing INSIDE the Wicker Gondola Basket (front basket wall overdrawn over lower waists!)
    if (girlBal || boyBal) {
      const basketY = bh * 0.30;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-bw * 0.24, bh * 0.10, bw * 0.48, bh * 0.32);
      ctx.clip();
      if (girlBal) drawRiderPortraitInBox(ctx, 'girl', boyBal ? -bw * 0.075 : 0, basketY, bh * 0.26, 'emote_love');
      if (boyBal)  drawRiderPortraitInBox(ctx, 'boy',  girlBal ? bw * 0.075 : 0, basketY, bh * 0.26, 'emote_love');
      ctx.restore();

      const sy = Math.round(balImg.naturalHeight * 0.80);
      const sh = balImg.naturalHeight - sy;
      ctx.drawImage(
        balImg,
        0, sy, balImg.naturalWidth, sh,
        -bw * 0.5, -bh * 0.5 + bh * 0.80, bw, bh * 0.20
      );
    }

    ctx.restore();
  }

  function drawCelGlossyHeart(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    const hg = ctx.createLinearGradient(0, -r, 0, r);
    hg.addColorStop(0, '#ff758f');
    hg.addColorStop(1, '#e11d48');
    ctx.fillStyle = hg;
    ctx.strokeStyle = '#4a2535';
    ctx.lineWidth = Math.max(1.3, r * 0.20);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.88);
    ctx.bezierCurveTo(-r * 1.25, r * 0.10, -r * 1.05, -r * 0.92, 0, -r * 0.32);
    ctx.bezierCurveTo(r * 1.05, -r * 0.92, r * 1.25, r * 0.10, 0, r * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.30, r * 0.20, r * 0.11, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCelStarCrystal(ctx, x, y, r, variant, nowMs) {
    ctx.save();
    ctx.translate(x, y);
    const spin = Math.sin(nowMs * 0.005 + x * 0.02) * 0.14;
    ctx.rotate(spin);

    if (variant === 2) {
      drawCelGlossyHeart(ctx, 0, 0, r * 0.86);
    } else if (variant === 1) {
      // Faceted Sky-Cyan Diamond Gem
      const dg = ctx.createLinearGradient(-r, -r, r, r);
      dg.addColorStop(0, '#e0f2fe');
      dg.addColorStop(0.45, '#38bdf8');
      dg.addColorStop(1, '#0284c7');
      ctx.fillStyle = dg;
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, -r * 0.18);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.82);
      ctx.lineTo(r * 0.44, -r * 0.18);
      ctx.lineTo(0, -r * 0.05);
      ctx.lineTo(-r * 0.44, -r * 0.18);
      ctx.closePath();
      ctx.fill();
    } else {
      // 5-Point Golden Star Crystal
      const sg = ctx.createLinearGradient(0, -r, 0, r);
      sg.addColorStop(0, '#fef9c3');
      sg.addColorStop(0.5, '#facc15');
      sg.addColorStop(1, '#ea580c');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#4a3222';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.46;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.22, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawFourPointStar(ctx, x + r * 0.75, y - r * 0.65, r * 0.40, '#ffffff', 0.85);
  }

  function drawCelCuteCrab(ctx, x, y, r, nowMs) {
    ctx.save();
    ctx.translate(x, y);
    const wiggle = Math.sin(nowMs * 0.015) * 1.6;
    ctx.strokeStyle = '#4a2525';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';

    // Tiny scurrying legs
    [-1, 1].forEach(side => {
      for (let l = 0; l < 3; l++) {
        const ly = -1 + l * 2.2;
        ctx.beginPath();
        ctx.moveTo(side * r * 0.6, ly);
        ctx.lineTo(side * (r * 1.05 + (l % 2 === 0 ? wiggle : -wiggle) * 0.35), ly + 2.4);
        ctx.stroke();
      }
      // Raised cute claws
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(side * r * 0.82, -r * 0.58 + (side > 0 ? wiggle : -wiggle) * 0.25, r * 0.30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Oval coral shell
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular & cute anime dot eyes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.20, r * 0.22, r * 0.11, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#29151a';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.08, 1.3, 0, Math.PI * 2);
    ctx.arc( r * 0.24, -r * 0.08, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCelZooTreat(ctx, x, y, r, kind) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (kind === '🐟' || kind === 'lagoon') {
      // Cute cel-shaded silvery-blue snack fish
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, 0);
      ctx.quadraticCurveTo(0, -r * 0.65, -r * 0.55, 0);
      ctx.lineTo(-r * 0.95, -r * 0.42);
      ctx.lineTo(-r * 0.95, r * 0.42);
      ctx.lineTo(-r * 0.55, 0);
      ctx.quadraticCurveTo(0, r * 0.65, r * 0.85, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(r * 0.42, -r * 0.10, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (kind === '🎋' || kind === 'panda') {
      // Cel-shaded emerald bamboo stalk & leaf
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.7); ctx.lineTo(r * 0.25, -r * 0.7); ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.7); ctx.lineTo(r * 0.25, -r * 0.7); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(r * 0.48, -r * 0.32, r * 0.42, r * 0.18, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Fresh green acacia leaf sprig
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.5); ctx.quadraticCurveTo(0, 0, r * 0.6, -r * 0.5); ctx.stroke();
      ctx.fillStyle = '#4ade80';
      [[-0.2, 0.15, -0.6], [0.22, -0.18, -0.5], [0.52, -0.45, -0.2]].forEach(([lx, ly, rot]) => {
        ctx.beginPath(); ctx.ellipse(r * lx, r * ly, r * 0.36, r * 0.18, rot, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawCelTableFeast(ctx, x, y, sc, kind) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'onsen_sake') {
      // White porcelain tokkuri sake carafe & cup
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(-2, 1, 4.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-5, -1, 6, 2.2);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-3.8, -7.5, 3.6, 4.5, 1.2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(5.5, 3, 2.8, 0, Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }

    // Porcelain / Wooden Platter Base
    const isWood = kind === 'camping' || kind === 'nightmarket_1' || kind === 'nightmarket_2';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
    ctx.beginPath(); ctx.ellipse(0, 5, 16, 6.5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = isWood ? '#d97706' : '#fffbeb';
    ctx.strokeStyle = '#4a3540';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 3, 15, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (kind === 'onsen_matcha') {
      // Tri-color Hanami Dango Skewer + Ceramic Matcha Cup
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-11, 4); ctx.lineTo(3, -3); ctx.stroke();
      [['#86efac', -7, 2], ['#ffffff', -3.5, 0.2], ['#f9a8d4', 0, -1.6]].forEach(([col, dx, dy]) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = '#4a3540';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(dx, dy, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#365314';
      ctx.beginPath(); ctx.roundRect(4.5, -5, 7.5, 7.5, [1, 1, 3.5, 3.5]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#84cc16';
      ctx.beginPath(); ctx.ellipse(8.2, -4.5, 3.2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'hotel') {
      // Sparkling Champagne Flutes & Crimson Strawberries
      [-5.5, 5.5].forEach(gx => {
        ctx.strokeStyle = '#4a3540';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(gx, 2); ctx.lineTo(gx, -3); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.roundRect(gx - 2.6, -11, 5.2, 8, [1, 1, 2.5, 2.5]); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#e11d48';
      ctx.beginPath(); ctx.arc(0, 2.2, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'sky_steak') {
      // Fine-Dining Filet Mignon Steak, Asparagus Garnish & Ruby Wine Glasses
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(-2.5, 2.0, 6.2, 3.8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-6, -1.5); ctx.lineTo(3, 4.2); ctx.stroke();
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(7.5, 3); ctx.lineTo(7.5, -2.5); ctx.stroke();
      ctx.fillStyle = '#be123c';
      ctx.beginPath(); ctx.roundRect(4.8, -9.5, 5.4, 7.0, [1, 1, 2.8, 2.8]); ctx.fill(); ctx.stroke();
    } else if (kind === 'uw_macaron') {
      // Pastel Pearl Macaron Tower & Aquamarine Sparkling Tea
      [['#f9a8d4', -6.5, 2.2], ['#7dd3fc', -1.0, 2.6], ['#fde047', -3.8, -1.2]].forEach(([col, mx, my]) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = '#4a3540';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(mx, my, 3.3, 2.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0369a1';
      ctx.beginPath(); ctx.roundRect(4.2, -5.5, 6.2, 8.0, [1.5, 1.5, 3, 3]); ctx.fill(); ctx.stroke();
    } else if (kind === 'camping' || kind === 'nightmarket_1' || kind === 'nightmarket_2') {
      // Sizzling Grilled Skewers, Golden Corn/Takoyaki & Berry Tanghulu
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(-4, 1.5, 6.5, 3.6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = kind === 'camping' ? '#facc15' : '#fb7185';
      ctx.beginPath(); ctx.arc(5, 1.5, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(8.5, -0.5, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Cafe Strawberry Shortcake Slice & Warm Latte Mug
      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-9, 3); ctx.lineTo(-1, -4); ctx.lineTo(1, 3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(-3.5, -3.5, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.roundRect(3.5, -4.5, 7.5, 7.2, [1, 1, 3, 3]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(7.2, -4.0, 3.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawInteractiveGlint(ctx, x, y, nowMs, color = '#fef08a') {
    const pulse = (Math.sin(nowMs * 0.0045 + x * 0.02) + 1) * 0.5;
    const r = 4.2 + pulse * 2.2;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r * 2.4);
    g.addColorStop(0, `rgba(255, 255, 255, ${(0.42 + pulse * 0.32).toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawFourPointStar(ctx, x, y, r, color, 0.58 + pulse * 0.38);
  }

  function drawSnorkelMaskOverlay(ctx, dw, dh, isAnimal) {
    ctx.save();
    const maskY = isAnimal ? -dh * 0.62 : -dh * 0.70;
    const maskW = isAnimal ? dw * 0.44 : dw * 0.50;
    const maskH = isAnimal ? dh * 0.14 : dh * 0.135;

    // J-shaped bright coral-yellow snorkel breathing tube on right side of head
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(2.4, dw * 0.048);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(maskW * 0.42, maskY + maskH * 0.7);
    ctx.quadraticCurveTo(maskW * 0.66, maskY + maskH * 0.7, maskW * 0.64, maskY - maskH * 1.45);
    ctx.stroke();

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(maskW * 0.64, maskY - maskH * 1.52, Math.max(2.4, dw * 0.036), 0, Math.PI * 2);
    ctx.fill();

    // Headband strap
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(2.0, dw * 0.035);
    ctx.beginPath();
    ctx.moveTo(-maskW * 0.56, maskY);
    ctx.lineTo(maskW * 0.56, maskY);
    ctx.stroke();

    // Clear Aqua Dive Goggles Visor (eyes stay visible through translucent glass!)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = Math.max(1.8, dw * 0.032);
    ctx.beginPath();
    ctx.roundRect(-maskW * 0.5, maskY - maskH * 0.5, maskW, maskH, maskH * 0.42);
    ctx.fill();
    ctx.stroke();

    // Crisp diagonal glass specular highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-maskW * 0.32, maskY - maskH * 0.24);
    ctx.lineTo(-maskW * 0.12, maskY + maskH * 0.20);
    ctx.stroke();

    ctx.restore();
  }

  function drawUnderwaterSnorkelDiver(ctx, roomRect, nowMs, role) {
    const d = tankDive[role];
    if (!d || !d.active) return;

    const ch = bridge?.getCharacters?.()?.[role];
    const isAnimal = Boolean(ch?.animalForm);
    const isRidingFish = d.ridingIdx >= 0 && Boolean(bigCreatures[d.ridingIdx]);
    const swimming = Math.hypot(d.targetU - d.u, d.targetV - d.v) > 0.008;

    let sprite = null;
    if (isAnimal) {
      const step = Math.floor((nowMs * 0.008) % 2) === 0 ? 'walk1' : 'walk2';
      sprite = bridge?.getAnimalImg?.(role, (swimming || isRidingFish) ? step : 'idle');
    } else {
      const pose = isRidingFish ? 'bedsit' : (swimming ? (Math.floor((nowMs * 0.007) % 2) === 0 ? 'walk1' : 'walk2') : 'emote_love');
      sprite = bridge?.getCharImg?.(role, pose);
    }
    if (!isImgReady(sprite)) return;

    const p = { x: roomRect.x + d.u * roomRect.w, y: roomRect.y + d.v * roomRect.h };
    const bob = Math.sin(nowMs * 0.0036 + (role === 'boy' ? 1.5 : 0)) * (isRidingFish ? 3 : 6);
    const dh = roomRect.h * (isAnimal ? 0.095 : (isRidingFish ? 0.138 : 0.155));
    const dw = dh * (sprite.naturalWidth / sprite.naturalHeight);

    // Animal sprites natively face LEFT; human walk sprites natively face RIGHT while bedsit/emote face FRONT
    let flipX = 1;
    if (isAnimal) {
      flipX = d.facing === 1 ? -1 : 1;
    } else if (!isRidingFish && swimming) {
      flipX = d.facing === -1 ? 1 : -1;
    }

    const swimTilt = isRidingFish ? 0 : (swimming ? d.facing * 0.22 : Math.sin(nowMs * 0.002) * 0.06);

    ctx.save();
    ctx.translate(p.x, p.y + bob);

    // Soft underwater bioluminescent rim glow around swimmer
    const aura = ctx.createRadialGradient(0, -dh * 0.45, 4, 0, -dh * 0.45, dh * 0.72);
    aura.addColorStop(0, 'rgba(125, 211, 252, 0.25)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -dh * 0.45, dh * 0.72, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(swimTilt);
    ctx.save();
    ctx.scale(flipX, 1);
    ctx.drawImage(sprite, -dw * 0.5, -dh, dw, dh);
    drawSnorkelMaskOverlay(ctx, dw, dh, isAnimal);
    ctx.restore();

    // Rising snorkel air bubbles!
    for (let b = 0; b < 3; b++) {
      const ph = ((nowMs * 0.0011 + b * 0.33 + (role === 'boy' ? 0.17 : 0)) % 1);
      const bx = Math.sin(ph * 8 + b) * 6 + d.facing * 6;
      const by = -dh * 0.88 - ph * 28;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - ph) * 0.85})`;
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - ph) * 0.30})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 + ph * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawLivingAquariumTank(ctx, roomRect, nowMs) {
    initAquariumLife();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    ctx.save();
    // Clip ALL marine life AND underwater snorkel divers strictly inside the 5 glass window panes!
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
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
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

    // 2. Extra Reef Creatures (Penguins, Octopuses, Seahorses)
    extraMarineLife.forEach(em => {
      const im = getImg(em.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(em.u, em.v);
      const dw = roomRect.w * em.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const flip = em.speed > 0 ? -1 : 1;
      const pulse = 1 + Math.sin(nowMs * 0.004 + em.phase) * 0.04;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flip * pulse, 1 / pulse);
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    // 3. 5 Hero Rideable Marine Creatures (Whale Shark, Dolphin, Manta Ray, Reef Shark, Sea Turtle)
    bigCreatures.forEach((bc, idx) => {
      const im = getImg(bc.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(bc.u, bc.v);
      const dw = roomRect.w * bc.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const facingFlip = bc.speed > 0 ? -1 : 1;
      const wavePh = nowMs * 0.0032 + bc.phase;
      const swimSquash = 1 + Math.sin(wavePh) * 0.034;
      const cruisePitch = Math.cos(nowMs * 0.00095 + bc.phase) * -0.065;
      const finShear = (bc.id === 'manta' || bc.id === 'turtle') ? Math.sin(wavePh * 1.25) * 0.048 : Math.sin(wavePh) * 0.025;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(facingFlip * swimSquash, 1 / swimSquash);
      ctx.rotate(cruisePitch);
      ctx.transform(1, 0, finShear, 1, 0, 0);
      ctx.globalAlpha = 0.96;
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();

      // Subtle rideable indicator ring when player is diving free inside the tank!
      const myRole = bridge?.getMyRole?.();
      if (myRole && tankDive[myRole]?.active && tankDive[myRole].ridingIdx !== idx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, dw * 0.42, dh * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 4. Pulsing Bioluminescent Jellyfish (Realistic Bell-Contraction Jet & Tentacle Trailing!)
    const jImg = getImg('assets/fish_jellyfish.png');
    if (isImgReady(jImg)) {
      const glowCol = JELLY_TINTS[jellyColorIdx % JELLY_TINTS.length];
      jellySwarm.forEach(jl => {
        const p = uv2s(jl.u, jl.v);
        const cyc = nowMs * 0.00175 + jl.phase;
        const contract = Math.sin(cyc);
        // Bell contracts narrow & tall during upward jet, then flares wide during slow glide!
        const sx = 1 - contract * 0.11;
        const sy = 1 + contract * 0.10;
        const driftTilt = Math.cos(nowMs * 0.00052 + jl.phase) * 0.08;
        const dh = roomRect.h * jl.scale * 1.45;
        const dw = dh * (jImg.naturalWidth / jImg.naturalHeight);

        const g = ctx.createRadialGradient(p.x, p.y - dh * 0.15, 2, p.x, p.y, dw * 0.95);
        g.addColorStop(0, glowCol);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y - dh * 0.1, dw * 0.95, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(driftTilt);
        ctx.scale(sx, sy);
        ctx.globalAlpha = 0.93;
        ctx.drawImage(jImg, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      });
    }

    // 5. 27 Schooling Clownfish, Butterflyfish & Royal Angelfish (True Swim-Vector Pitch & Tail Undulation!)
    tropicalSchool.forEach(f => {
      const im = getImg(f.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(f.u, f.v);
      const dw = roomRect.w * f.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const flip = f.vu > 0 ? -1 : 1;
      const tailWave = Math.sin(nowMs * 0.013 + f.phase);
      const wiggle = 1 + tailWave * 0.045;
      const vyLocal = (f.vv || 0) + Math.sin(nowMs * 0.0018 + f.phase) * 0.015;
      // Native fish sprites face LEFT (-X), so diving (+vyLocal) pitches counter-clockwise (-angle in local space)
      const swimPitch = Math.max(-0.34, Math.min(0.34, -Math.atan2(vyLocal, Math.abs(f.vu) + 0.025) * 0.78));

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flip * wiggle, 1);
      ctx.rotate(swimPitch);
      ctx.transform(1, 0, tailWave * 0.045, 1, 0, 0);
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    // 6. Underwater Snorkel Divers (Clipped inside the 5 Aquarium Glass Panes!)
    drawUnderwaterSnorkelDiver(ctx, roomRect, nowMs, 'girl');
    drawUnderwaterSnorkelDiver(ctx, roomRect, nowMs, 'boy');

    // 7. Sinking Shrimp Pellets & Rising Tank Bubbles
    fishFoods.forEach(fd => {
      const p = uv2s(fd.u, fd.v);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.arc(p.x + 6, p.y + 5, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    ambientMotifs.forEach(b => {
      if (b.v > 0.62) return;
      const p = uv2s(b.u, b.v);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
      ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, b.size * 0.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    ctx.restore();
  }

  function drawLivingZooHabitats(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const now = Date.now();

    ctx.save();

    // 1. Savanna Meadow: Articulated Striding Giraffe & Rainbow-Mist Spraying Baby Elephant!
    const girImg = getImg('assets/zoo_giraffe.png');
    if (isImgReady(girImg)) {
      const g = zooState.giraffe;
      const gp = uv2s(g.u, g.v);
      const gh = roomRect.h * 0.258;
      const gw = gh * (girImg.naturalWidth / girImg.naturalHeight);
      const flip = g.dir === 1 ? -1 : 1;
      const isFed = now < g.feedUntil;
      const gaitAmt = g.gait ?? 1;
      const stride = Math.sin(nowMs * 0.0044) * gaitAmt;
      const stepBob = Math.abs(stride) * 3.4;
      const gaitShear = isFed ? 0 : stride * 0.044;
      const grazeAmt = 1 - gaitAmt;
      const neckDip = isFed
        ? (-0.12 + Math.sin(nowMs * 0.012) * 0.035)
        : (-0.075 * grazeAmt + Math.sin(nowMs * 0.0024) * 0.028);

      ctx.fillStyle = 'rgba(92, 64, 28, 0.22)';
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y - 2, gw * 0.34, gw * 0.11, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(gp.x, gp.y - stepBob);
      ctx.scale(flip, 1 + Math.sin(nowMs * 0.003) * 0.008);
      ctx.transform(1, 0, gaitShear, 1, 0, 0);
      ctx.rotate(neckDip);
      ctx.drawImage(girImg, -gw * 0.5, -gh, gw, gh);
      ctx.restore();

      if (isFed) {
        const fx = gp.x + (g.dir === 1 ? 18 : -18);
        const fy = gp.y - gh - 10 + Math.sin(nowMs * 0.008) * 3;
        drawCelZooTreat(ctx, fx - 8, fy, 9, 'savanna');
        drawCelGlossyHeart(ctx, fx + 8, fy - 2, 6.5);
      }
    }

    const eleImg = getImg('assets/zoo_elephant.png');
    if (isImgReady(eleImg)) {
      const el = zooState.elephant;
      const ep = uv2s(el.u, el.v);
      const eh = roomRect.h * 0.150;
      const ew = eh * (eleImg.naturalWidth / eleImg.naturalHeight);
      const flip = el.dir === 1 ? -1 : 1;
      const gaitAmt = el.gait ?? 1;
      const stride = Math.sin(nowMs * 0.0054) * gaitAmt;
      const stepBob = Math.abs(stride) * 3.8;
      const earSquash = 1 + Math.sin(nowMs * 0.0075) * 0.026;
      const spraying = (Math.sin(nowMs * 0.0018) > 0.22) || now < el.feedUntil;

      ctx.fillStyle = 'rgba(92, 64, 28, 0.22)';
      ctx.beginPath(); ctx.ellipse(ep.x, ep.y - 2, ew * 0.38, ew * 0.12, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(ep.x, ep.y - stepBob);
      ctx.scale(flip * earSquash, 2 - earSquash);
      ctx.transform(1, 0, stride * 0.036, 1, 0, 0);
      ctx.drawImage(eleImg, -ew * 0.5, -eh, ew, eh);

      if (spraying) {
        // Soft pastel rainbow mist arc above spraying trunk!
        const rCols = ['rgba(251,113,133,0.34)', 'rgba(250,204,21,0.34)', 'rgba(56,189,248,0.36)'];
        rCols.forEach((rc, ri) => {
          ctx.strokeStyle = rc;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(-ew * 0.52, -eh * 0.68, 16 + ri * 3.2, Math.PI * 1.08, Math.PI * 1.88);
          ctx.stroke();
        });
        ctx.fillStyle = 'rgba(186, 230, 253, 0.92)';
        for (let w = 0; w < 6; w++) {
          const ph = ((nowMs * 0.0032 + w * 0.16) % 1);
          const wx = -ew * 0.42 - ph * 22;
          const wy = -eh * 0.78 - Math.sin(ph * Math.PI) * 24;
          ctx.beginPath(); ctx.arc(wx, wy, 2.3 * (1.2 - ph * 0.5), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    // 2. Bamboo & Steaming Yuzu Hot-Spring: Munching Giant Panda & Yuzu-Balanced Zen Capybara!
    const panImg = getImg('assets/zoo_panda.png');
    if (isImgReady(panImg)) {
      const pState = zooState.panda;
      const pp = uv2s(pState.u, pState.v);
      const ph = roomRect.h * 0.148;
      const pw = ph * (panImg.naturalWidth / panImg.naturalHeight);
      const isFed = now < pState.feedUntil;
      const chew = 1 + Math.sin(nowMs * (isFed ? 0.013 : 0.007)) * (isFed ? 0.042 : 0.025);
      const rock = Math.sin(nowMs * 0.0032) * 0.045;
      const happyHop = isFed ? Math.abs(Math.sin(nowMs * 0.009)) * 5 : 0;

      ctx.fillStyle = 'rgba(20, 50, 28, 0.22)';
      ctx.beginPath(); ctx.ellipse(pp.x, pp.y - 2, pw * 0.40, pw * 0.13, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(pp.x, pp.y - happyHop);
      ctx.rotate(rock);
      ctx.scale(1 / chew, chew);
      ctx.drawImage(panImg, -pw * 0.5, -ph, pw, ph);

      // Animated swaying green bamboo shoot held & munched!
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-pw * 0.18, -ph * 0.34);
      ctx.quadraticCurveTo(-pw * 0.36, -ph * 0.58, -pw * 0.28 + Math.sin(nowMs * 0.01) * 3, -ph * 0.82);
      ctx.stroke();
      ctx.restore();

      if (isFed) {
        const fy = pp.y - ph - 12 - happyHop;
        drawCelZooTreat(ctx, pp.x - 8, fy, 8.5, 'panda');
        drawCelGlossyHeart(ctx, pp.x + 8, fy - 1, 6.2);
      }
    }

    const capImg = getImg('assets/zoo_capybara.png');
    if (isImgReady(capImg)) {
      const cp = uv2s(zooState.capybara.u, zooState.capybara.v);
      const ch = roomRect.h * 0.118;
      const cw = ch * (capImg.naturalWidth / capImg.naturalHeight);
      const bob = Math.sin(nowMs * 0.0028) * 2.2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(cp.x - cw, cp.y - ch * 1.35, cw * 2, ch * 1.07);
      ctx.clip();
      ctx.drawImage(capImg, cp.x - cw * 0.5, cp.y - ch + bob, cw, ch);

      // Golden Yuzu Citrus balanced cutely right on Capybara's head!
      const yx = cp.x - cw * 0.10;
      const yy = cp.y - ch * 0.96 + bob;
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(yx, yy, Math.max(3.8, cw * 0.075), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(yx + 2, yy - 4, 3, 1.5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Floating Yuzu Oranges bobbing in the hot-spring pool around Capybara!
      [-0.46, 0.44].forEach((ox, oi) => {
        const fx = cp.x + cw * ox + Math.sin(nowMs * 0.002 + oi * 2) * 3;
        const fy = cp.y - ch * 0.24 + Math.cos(nowMs * 0.003 + oi) * 1.5;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(fx, fy, 3.6, 0, Math.PI * 2); ctx.fill();
      });

      // Concentric hot-spring water ripples & rising steam
      const rip = (nowMs * 0.0014) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 - rip * 0.5).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cp.x, cp.y - ch * 0.26, cw * (0.48 + rip * 0.22), cw * (0.13 + rip * 0.06), 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 3; s++) {
        const sp = ((nowMs * 0.0008 + s * 0.33) % 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.46})`;
        ctx.beginPath();
        ctx.arc(cp.x - 14 + s * 14 + Math.sin(sp * 6) * 4, cp.y - ch * 0.4 - sp * 28, 3.5 + sp * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Turquoise Waterfall Lagoon: Shimmering Waterfall Cascade, Flamingos & Playful Penguins!
    const wf = uv2s(0.892, 0.482);
    for (let m = 0; m < 5; m++) {
      const mp = ((nowMs * 0.0020 + m * 0.2) % 1);
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - mp) * 0.52})`;
      ctx.beginPath();
      ctx.arc(wf.x - 14 + m * 7, wf.y - mp * 12, 4 + mp * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    const flmImg = getImg('assets/zoo_flamingo.png');
    if (isImgReady(flmImg)) {
      zooState.flamingos.forEach((fl, idx) => {
        const fp = uv2s(fl.u, fl.v);
        const fh = roomRect.h * 0.144;
        const fw = fh * (flmImg.naturalWidth / flmImg.naturalHeight);
        // Smooth eased S-neck foraging dip (zero abrupt angle snap!)
        const dipRaw = Math.sin(nowMs * 0.0022 + fl.phase);
        const dipBlend = Math.max(0, Math.min(1, (dipRaw - 0.35) / 0.55));
        const smoothDip = dipBlend * dipBlend * (3 - 2 * dipBlend);
        const sway = dipRaw * 0.038 - smoothDip * 0.17;
        const rip = ((nowMs * 0.0016 + idx * 0.5) % 1);

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.62 - rip * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(fp.x, fp.y - 3, fw * (0.34 + rip * 0.18), fw * (0.10 + rip * 0.05), 0, 0, Math.PI * 2); ctx.stroke();

        ctx.save();
        ctx.translate(fp.x, fp.y);
        ctx.scale(idx === 1 ? -1 : 1, 1);
        ctx.rotate(sway);
        ctx.drawImage(flmImg, -fw * 0.5, -fh, fw, fh);
        ctx.restore();
      });
    }

    const pgImg = getImg('assets/zoo_penguin.png');
    if (isImgReady(pgImg)) {
      zooState.penguins.forEach((pg, idx) => {
        const pp = uv2s(pg.u, pg.v);
        const ph = roomRect.h * 0.108;
        const pw = ph * (pgImg.naturalWidth / pgImg.naturalHeight);
        const gaitAmt = pg.gait ?? 1;
        const waddleCycle = nowMs * 0.012 + idx * 2;
        const waddle = Math.sin(waddleCycle) * 0.105 * gaitAmt;
        const stepTap = Math.abs(Math.sin(waddleCycle)) * 2.4 * gaitAmt;
        const hopPx = Math.sin(pg.hop * Math.PI) * 16 + stepTap;
        const hopSquash = pg.hop > 0 ? (1 + Math.sin(pg.hop * Math.PI * 2) * 0.06) : 1;

        ctx.fillStyle = 'rgba(30, 58, 78, 0.20)';
        ctx.beginPath(); ctx.ellipse(pp.x, pp.y - 2, pw * 0.36, pw * 0.12, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(pp.x, pp.y - hopPx);
        ctx.scale((pg.dir === 1 ? -1 : 1) * (2 - hopSquash), hopSquash);
        ctx.rotate(waddle);
        ctx.drawImage(pgImg, -pw * 0.5, -ph, pw, ph);
        ctx.restore();
      });
    }

    // Tossed Cel-Shaded Zoo Snacks!
    if (zooState.treats.length) {
      const trR = Math.max(8, roomRect.h * 0.014);
      zooState.treats.forEach(tr => {
        const tp = uv2s(tr.u, tr.v);
        drawCelZooTreat(ctx, tp.x, tp.y, trR, tr.icon);
      });
    }

    ctx.restore();
  }

  function drawHotelSuiteAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Twinkling Night City Skyline Lights across Curved Penthouse Windows
    for (let i = 0; i < 16; i++) {
      const wu = i < 13 ? (0.095 + i * 0.030) : (0.855 + (i - 13) * 0.024);
      const wv = 0.25 + ((i * 0.037) % 0.14);
      const wp = uv2s(wu, wv);
      const tw = (Math.sin(nowMs * 0.0036 + i * 1.9) + 1) * 0.5;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(254, 240, 138, ${(0.25 + tw * 0.65).toFixed(2)})`
        : `rgba(125, 211, 252, ${(0.20 + tw * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 1.4 + tw * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Steaming Rose-Petal Sunken Marble Jacuzzi Tub + Immersed Couple Bathers!
    const jacCenter = uv2s(0.208, 0.552);
    for (let b = 0; b < 5; b++) {
      const ph = ((nowMs * 0.0012 + b * 0.2) % 1);
      const bp = uv2s(0.14 + b * 0.035, 0.565 - ph * 0.055);
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.42).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bp.x + Math.sin(ph * 6 + b) * 4, bp.y, 3 + ph * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ['girl', 'boy'].forEach(role => {
      if (!hotelJacuzzi[role]) return;
      const ju = role === 'girl' ? 0.175 : 0.246;
      const jv = role === 'girl' ? 0.560 : 0.540;
      const jp = uv2s(ju, jv);
      const bob = Math.sin(nowMs * 0.003 + (role === 'boy' ? 1.2 : 0)) * 2.0;

      const ch = bridge?.getCharacters?.()?.[role];
      const spr = ch?.animalForm
        ? bridge?.getAnimalImg?.(role, 'idle')
        : bridge?.getCharImg?.(role, 'emote_love');
      if (isImgReady(spr)) {
        const dh = roomRect.h * (ch?.animalForm ? 0.098 : 0.165);
        const dw = dh * (spr.naturalWidth / spr.naturalHeight);
        // Clip lower 52% of body so they are shoulder-deep in warm sparkling Jacuzzi water!
        ctx.save();
        ctx.beginPath();
        ctx.rect(jp.x - dw, jp.y - dh * 1.2, dw * 2, dh * (ch?.animalForm ? 0.72 : 0.54));
        ctx.clip();
        ctx.drawImage(spr, jp.x - dw * 0.5, jp.y - dh + bob, dw, dh);
        ctx.restore();

        // Sparkling Jacuzzi water ripple ring around shoulders
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(jp.x, jp.y - dh * (ch?.animalForm ? 0.28 : 0.46) + bob, dw * 0.36, dw * 0.10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // 3. Warm Candlelight Flicker & Champagne Platter on Room-Service Table (0.900, 0.728)
    const candle = uv2s(0.900, 0.725);
    const flicker = 0.8 + Math.sin(nowMs * 0.014) * 0.2;
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.24 * flicker).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(candle.x, candle.y, roomRect.w * 0.026, 0, Math.PI * 2); ctx.fill();

    if (Date.now() < hotelPlatterUntil) {
      const tp = uv2s(0.848, 0.715);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 700), 'hotel');
    }

    if (!hotelJacuzzi.girl && !hotelJacuzzi.boy) {
      drawInteractiveGlint(ctx, jacCenter.x, jacCenter.y - roomRect.h * 0.035, nowMs, '#fbcfe8');
    }
    ctx.restore();
  }

  function drawResortPoolAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Shimmering Turquoise Pool & Azure Ocean Horizon Glints
    for (let i = 0; i < 12; i++) {
      const pu = 0.28 + ((i * 0.043) % 0.44);
      const pv = 0.47 + ((i * 0.039) % 0.28);
      const pp = uv2s(pu, pv);
      const tw = (Math.sin(nowMs * 0.0042 + i * 1.6) + 1) * 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${(tw * 0.68).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(pp.x, pp.y, 7 * tw, 2.0 * tw, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Active Pink Water Slide Riders Whooshing Down Chute!
    ['girl', 'boy'].forEach(role => {
      const ov = getCharacterRideOverrideUV(role);
      if (!ov || ov.ride !== 'pool_slide') return;
      const sp = uv2s(ov.u, ov.v);
      const ch = bridge?.getCharacters?.()?.[role];
      const spr = ch?.animalForm
        ? bridge?.getAnimalImg?.(role, 'walk2')
        : bridge?.getCharImg?.(role, 'emote_laugh');
      if (isImgReady(spr)) {
        const dh = roomRect.h * (ch?.animalForm ? 0.098 : 0.155);
        const dw = dh * (spr.naturalWidth / spr.naturalHeight);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(0.28);
        ctx.drawImage(spr, -dw * 0.5, -dh * 0.85, dw, dh);
        ctx.restore();
      }
    });

    // 3. Water Splash Fight Arcs!
    poolSplashArcs = poolSplashArcs.filter(a => nowMs - a.bornAt < 560);
    poolSplashArcs.forEach(a => {
      const t = (nowMs - a.bornAt) / 560;
      const p0 = uv2s(a.u0, a.v0);
      const p1 = uv2s(a.u1, a.v1);
      for (let d = 0; d < 5; d++) {
        const dt = Math.max(0, Math.min(1, t - d * 0.06));
        const dx = p0.x + (p1.x - p0.x) * dt;
        const dy = p0.y + (p1.y - p0.y) * dt - Math.sin(dt * Math.PI) * 44;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.90)';
        ctx.beginPath(); ctx.arc(dx, dy, 4.2 - d * 0.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    const slideLbl = uv2s(0.705, 0.435);
    drawInteractiveGlint(ctx, slideLbl.x, slideLbl.y, nowMs, '#fef08a');
    ctx.restore();
  }

  function drawBeachSunsetAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Golden-Hour Sunset Ocean Glints & Rolling Translucent Surf Seafoam along Diagonal Shoreline!
    for (let i = 0; i < 14; i++) {
      const su = 0.08 + ((i * 0.041) % 0.48);
      const sv = 0.21 + ((i * 0.017) % 0.14);
      const sp = uv2s(su, sv);
      const tw = (Math.sin(nowMs * 0.004 + i * 1.4) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(tw * 0.72).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y, 7.5 * tw, 1.8 * tw, 0, 0, Math.PI * 2); ctx.fill();
    }

    for (let w = 0; w < 2; w++) {
      const wavePh = ((nowMs * 0.00038 + w * 0.5) % 1);
      const surge = Math.sin(wavePh * Math.PI);
      const alpha = (1 - Math.abs(wavePh - 0.5) * 1.8) * 0.58;
      if (alpha > 0.04) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2.6 - w * 0.7;
        ctx.beginPath();
        for (let seg = 0; seg <= 14; seg++) {
          const u = 0.02 + (seg / 14) * 0.56;
          const baseShoreV = 0.535 - u * 0.255;
          const v = baseShoreV - (1 - surge) * 0.032 + Math.sin(seg * 0.9 + nowMs * 0.003) * 0.006;
          const pt = uv2s(u, v);
          if (seg === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
    }

    // 2. Soaring Sunset Seagulls (using our illustrated white bird flight frames!)
    const gFly1 = getImg('assets/bird_dove_fly1.png');
    const gFly2 = getImg('assets/bird_dove_fly2.png');
    if (isImgReady(gFly1) && isImgReady(gFly2)) {
      for (let g = 0; g < 2; g++) {
        const gu = 0.85 - ((nowMs * 0.000035 + g * 0.35) % 0.92);
        const gv = 0.11 + g * 0.045 + Math.sin(nowMs * 0.002 + g * 2) * 0.012;
        const gp = uv2s(gu, gv);
        const spr = Math.sin(nowMs * 0.013 + g * 2.2) > 0 ? gFly1 : gFly2;
        const bw = roomRect.w * 0.028;
        const bh = bw * (spr.naturalHeight / spr.naturalWidth);
        ctx.globalAlpha = 0.88;
        ctx.drawImage(spr, gp.x - bw * 0.5, gp.y - bh * 0.5, bw, bh);
        ctx.globalAlpha = 1;
      }
    }

    // 3. Crackling Driftwood Beach Bonfire Glow & Rising Embers at (0.682, 0.665)
    const fire = uv2s(0.682, 0.662);
    const flicker = 0.82 + Math.sin(nowMs * 0.016) * 0.18;
    const fg = ctx.createRadialGradient(fire.x, fire.y, 4, fire.x, fire.y, roomRect.w * 0.095);
    fg.addColorStop(0, `rgba(251, 146, 60, ${(0.34 * flicker).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fire.x, fire.y, roomRect.w * 0.095, 0, Math.PI * 2); ctx.fill();

    for (let e = 0; e < 5; e++) {
      const ep = ((nowMs * 0.0011 + e * 0.2) % 1);
      const ex = fire.x + Math.sin(ep * 7 + e * 1.5) * 10;
      const ey = fire.y - 10 - ep * 36;
      ctx.fillStyle = `rgba(253, 224, 71, ${((1 - ep) * 0.85).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(ex, ey, 2.0 * (1 - ep * 0.5), 0, Math.PI * 2); ctx.fill();
    }

    // Cute cel-shaded beach crab scurrying near shoreline!
    const crabU = 0.39 + Math.sin(nowMs * 0.0012) * 0.045;
    const crabP = uv2s(crabU, 0.515);
    drawCelCuteCrab(ctx, crabP.x, crabP.y, Math.max(8, roomRect.h * 0.013), nowMs);

    ctx.restore();
  }

  function drawOnsenRyokanAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Shimmering Hot-Spring Rock Waterfall & Mineral Bath Steam (0.172, 0.560 -> 0.245, 0.675)
    const wf = uv2s(0.172, 0.585);
    for (let m = 0; m < 4; m++) {
      const mp = ((nowMs * 0.0022 + m * 0.25) % 1);
      ctx.fillStyle = `rgba(224, 242, 254, ${((1 - mp) * 0.52).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(wf.x - 6 + m * 4, wf.y - mp * 8, 3 + mp * 4, 0, Math.PI * 2); ctx.fill();
    }

    for (let s = 0; s < 6; s++) {
      const ph = ((nowMs * 0.00085 + s * 0.17) % 1);
      const sp = uv2s(0.14 + (s % 3) * 0.075, 0.68 - ph * 0.08);
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.36).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sp.x + Math.sin(ph * 6 + s) * 6, sp.y, 5 + ph * 8, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Shoulder-Deep Couple Bathers inside Natural Rock Rotenburo + Folded White Onsen Head-Towel!
    const bothBathing = onsenBathing.girl && onsenBathing.boy;
    ['girl', 'boy'].forEach(role => {
      if (!onsenBathing[role]) return;
      const ou = role === 'girl' ? 0.205 : 0.285;
      const ov = role === 'girl' ? 0.668 : 0.652;
      const op = uv2s(ou, ov);
      const bob = Math.sin(nowMs * 0.0028 + (role === 'boy' ? 1.3 : 0)) * 2.0;

      const ch = bridge?.getCharacters?.()?.[role];
      const spr = ch?.animalForm
        ? bridge?.getAnimalImg?.(role, 'idle')
        : bridge?.getCharImg?.(role, 'emote_love');
      if (isImgReady(spr)) {
        const dh = roomRect.h * (ch?.animalForm ? 0.098 : 0.165);
        const dw = dh * (spr.naturalWidth / spr.naturalHeight);
        ctx.save();
        ctx.beginPath();
        ctx.rect(op.x - dw, op.y - dh * 1.25, dw * 2, dh * (ch?.animalForm ? 0.78 : 0.58));
        ctx.clip();
        ctx.drawImage(spr, op.x - dw * 0.5, op.y - dh + bob, dw, dh);

        // Cute folded white Japanese/Korean Onsen Head-Towel perched on top of head!
        const twW = dw * 0.34, twH = Math.max(4.5, dh * 0.068);
        const twY = op.y - dh * (ch?.animalForm ? 0.90 : 0.97) + bob;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(op.x - twW * 0.5, twY, twW, twH, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Warm mineral water ripple ring
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(op.x, op.y - dh * (ch?.animalForm ? 0.25 : 0.43) + bob, dw * 0.38, dw * 0.11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Floating Wooden Hinoki Tray with Porcelain Sake Carafe bobbing on the hot-spring water!
    if (onsenBathing.girl || onsenBathing.boy) {
      const trayP = uv2s(bothBathing ? 0.245 : 0.248, 0.695);
      const tbob = Math.sin(nowMs * 0.0034) * 2.2;
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(trayP.x, trayP.y + tbob, roomRect.w * 0.019, roomRect.h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCelTableFeast(ctx, trayP.x, trayP.y - 3 + tbob, Math.max(0.75, roomRect.h / 760), 'onsen_sake');
    }

    // 3. Warm Lantern Glows & Matcha/Dango Platter on Tatami Table (0.888, 0.555)
    [[0.425, 0.178], [0.534, 0.228], [0.648, 0.262], [0.708, 0.325], [0.932, 0.695]].forEach(([lu, lv], idx) => {
      const lp = uv2s(lu, lv);
      const pulse = 0.78 + Math.sin(nowMs * 0.0035 + idx) * 0.22;
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.18 * pulse).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.028, 0, Math.PI * 2); ctx.fill();
    });

    if (Date.now() < onsenMatchaUntil) {
      const mp = uv2s(0.888, 0.548);
      drawCelTableFeast(ctx, mp.x, mp.y, Math.max(0.85, roomRect.h / 720), 'onsen_matcha');
    }

    if (!onsenBathing.girl && !onsenBathing.boy) {
      const bathGlint = uv2s(0.245, 0.645);
      drawInteractiveGlint(ctx, bathGlint.x, bathGlint.y, nowMs, '#fde68a');
    }
    ctx.restore();
  }

  function drawCampingGlampingAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Milky Way Shooting Stars across the Starry Night Sky!
    campShootingStars.forEach(st => {
      const t = Math.min(1, (nowMs - st.bornAt) / st.duration);
      const headU = st.u0 + st.du * t;
      const headV = st.v0 + st.dv * t;
      const tailU = st.u0 + st.du * Math.max(0, t - 0.22);
      const tailV = st.v0 + st.dv * Math.max(0, t - 0.22);
      const hp = uv2s(headU, headV);
      const tp = uv2s(tailU, tailV);
      const alpha = Math.sin(t * Math.PI);
      const grad = ctx.createLinearGradient(tp.x, tp.y, hp.x, hp.y);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, `rgba(254, 240, 138, ${alpha.toFixed(2)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(hp.x, hp.y); ctx.stroke();
    });

    // 2. Crackling Stone Campfire Glow & Rising Golden Sparks at (0.575, 0.695)
    const fire = uv2s(0.575, 0.690);
    const flicker = 0.82 + Math.sin(nowMs * 0.018) * 0.18;
    const fg = ctx.createRadialGradient(fire.x, fire.y, 4, fire.x, fire.y, roomRect.w * 0.11);
    fg.addColorStop(0, `rgba(251, 146, 60, ${(0.36 * flicker).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fire.x, fire.y, roomRect.w * 0.11, 0, Math.PI * 2); ctx.fill();

    for (let e = 0; e < 6; e++) {
      const ep = ((nowMs * 0.0012 + e * 0.17) % 1);
      const ex = fire.x + Math.sin(ep * 8 + e * 1.4) * 11;
      const ey = fire.y - 12 - ep * 42;
      ctx.fillStyle = `rgba(253, 224, 71, ${((1 - ep) * 0.88).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(ex, ey, 2.1 * (1 - ep * 0.5), 0, Math.PI * 2); ctx.fill();
    }

    // 3. Drifting Golden Forest Fireflies (반딧불이)!
    for (let f = 0; f < 10; f++) {
      const fu = 0.12 + ((f * 0.083 + Math.sin(nowMs * 0.0007 + f) * 0.03) % 0.82);
      const fv = 0.44 + ((f * 0.049 + Math.cos(nowMs * 0.0009 + f * 1.3) * 0.025) % 0.44);
      const fp = uv2s(fu, fv);
      const glow = (Math.sin(nowMs * 0.0045 + f * 1.9) + 1) * 0.5;
      ctx.fillStyle = `rgba(217, 249, 157, ${(0.25 + glow * 0.70).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(fp.x, fp.y, 1.6 + glow * 1.6, 0, Math.PI * 2); ctx.fill();
    }

    if (Date.now() < campBbqUntil) {
      const bp = uv2s(0.655, 0.486);
      drawCelTableFeast(ctx, bp.x, bp.y, Math.max(0.85, roomRect.h / 720), 'camping');
    }

    const scopeGlint = uv2s(0.846, 0.435);
    drawInteractiveGlint(ctx, scopeGlint.x, scopeGlint.y, nowMs, '#bae6fd');
    ctx.restore();
  }

  // Perspective-interpolated 14-strip quad image renderer (Zero white skew triangle gap on true perspective screens!)
  function drawPerspectiveImageQuad(ctx, img, tl, tr, br, bl, strips = 14) {
    if (!isImgReady(img)) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    // Crop 16:9 center slice of YouTube 4:3 hqdefault thumbnail (removes black top/bottom letterbox bars!)
    const targetAspect = 16 / 9;
    const srcAspect = iw / Math.max(1, ih);
    let syBase = 0, shTotal = ih;
    if (srcAspect < targetAspect * 0.92) {
      shTotal = iw / targetAspect;
      syBase = (ih - shTotal) * 0.5;
    }

    for (let i = 0; i < strips; i++) {
      const t0 = i / strips;
      const t1 = Math.min(1, (i + 1.04) / strips); // 4% strip overlap eliminates hairline seams
      const dt = Math.max(1e-4, t1 - t0);

      const lx0 = tl.x + (bl.x - tl.x) * t0;
      const ly0 = tl.y + (bl.y - tl.y) * t0;
      const rx0 = tr.x + (br.x - tr.x) * t0;
      const ry0 = tr.y + (br.y - tr.y) * t0;

      const lx1 = tl.x + (bl.x - tl.x) * t1;
      const ly1 = tl.y + (bl.y - tl.y) * t1;
      const rx1 = tr.x + (br.x - tr.x) * t1;
      const ry1 = tr.y + (br.y - tr.y) * t1;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lx0, ly0);
      ctx.lineTo(rx0, ry0);
      ctx.lineTo(rx1, ry1);
      ctx.lineTo(lx1, ly1);
      ctx.closePath();
      ctx.clip();

      const sw = iw;
      const sh = Math.max(1, shTotal * dt);
      const sy = syBase + shTotal * t0;

      ctx.transform(
        (rx0 - lx0) / sw,
        (ry0 - ly0) / sw,
        (lx1 - lx0) / sh,
        (ly1 - ly0) / sh,
        lx0,
        ly0
      );
      ctx.drawImage(img, 0, sy, sw, sh, 0, 0, sw, sh);
      ctx.restore();
    }
  }

  function drawRooftopCinemaAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const ytProjected = Boolean(window.CoupleYouTube?.isProjected?.());
    const ytActive = Boolean(window.CoupleYouTube?.isActive?.());
    const ytSnap = window.CoupleYouTube?.getSnapshot?.();
    const film = CINEMA_FILMS[cinemaChannel % CINEMA_FILMS.length];

    const tl = uv2s(CINEMA_SCREEN_QUAD[0].u, CINEMA_SCREEN_QUAD[0].v);
    const tr = uv2s(CINEMA_SCREEN_QUAD[1].u, CINEMA_SCREEN_QUAD[1].v);
    const br = uv2s(CINEMA_SCREEN_QUAD[2].u, CINEMA_SCREEN_QUAD[2].v);
    const bl = uv2s(CINEMA_SCREEN_QUAD[3].u, CINEMA_SCREEN_QUAD[3].v);
    const scCenter = uv2s(0.572, 0.365);

    ctx.save();

    // 1. Volumetric Projector Light Cone + Floating Golden Cinema Dust Motes onto Teak Deck
    const deckTarget = uv2s(0.40, 0.74);
    const coneGrad = ctx.createLinearGradient(scCenter.x, scCenter.y, deckTarget.x, deckTarget.y);
    coneGrad.addColorStop(0, ytActive ? 'rgba(56, 189, 248, 0.16)' : film.beam);
    coneGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(bl.x, bl.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(uv2s(0.60, 0.84).x, uv2s(0.60, 0.84).y);
    ctx.lineTo(uv2s(0.24, 0.74).x, uv2s(0.24, 0.74).y);
    ctx.closePath();
    ctx.fill();

    for (let m = 0; m < 7; m++) {
      const ph = ((nowMs * 0.00028 + m * 0.145) % 1);
      const mu = 0.36 + ((m * 0.067) % 0.28) + Math.sin(ph * 6 + m) * 0.015;
      const mv = 0.48 + ph * 0.28;
      const mp = uv2s(mu, mv);
      const alpha = Math.sin(ph * Math.PI) * 0.45;
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 1.4 + (m % 2) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Giant Outdoor Screen Surface Rendering (3 Seamless Modes, Zero Low-Quality Vector Cartoons!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.clip();

    if (ytActive) {
      // Render Live YouTube Video Thumbnail in Full 3D Perspective (also acts as seamless poster under #yt-world-screen-stage!)
      ctx.fillStyle = '#090d16';
      ctx.fill();
      const thumbImg = window.CoupleYouTube?.getThumbnailImage?.(ytSnap?.videoId);
      if (thumbImg) {
        drawPerspectiveImageQuad(ctx, thumbImg, tl, tr, br, bl, 14);
      }

      if (!ytProjected) {
        // Subtle lower vignette + Live Sync Progress Bar when screen mirror is toggled off
        const vig = ctx.createLinearGradient(0, tl.y, 0, br.y);
        vig.addColorStop(0, 'rgba(2, 6, 23, 0.18)');
        vig.addColorStop(0.62, 'rgba(2, 6, 23, 0.10)');
        vig.addColorStop(1, 'rgba(2, 6, 23, 0.86)');
        ctx.fillStyle = vig;
        ctx.fill();

        const barT = 0.90;
        const pL = { x: tl.x + (bl.x - tl.x) * barT, y: tl.y + (bl.y - tl.y) * barT };
        const pR = { x: tr.x + (br.x - tr.x) * barT, y: tr.y + (br.y - tr.y) * barT };
        const inL = { x: pL.x + (pR.x - pL.x) * 0.06, y: pL.y + (pR.y - pL.y) * 0.06 };
        const inR = { x: pL.x + (pR.x - pL.x) * 0.94, y: pL.y + (pR.y - pL.y) * 0.94 };
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(inL.x, inL.y); ctx.lineTo(inR.x, inR.y); ctx.stroke();

        const prog = ytSnap?.playing ? (((ytSnap.estimatedTime || 0) % 180) / 180) : 0.35;
        ctx.strokeStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(inL.x, inL.y);
        ctx.lineTo(inL.x + (inR.x - inL.x) * prog, inL.y + (inR.y - inL.y) * prog);
        ctx.stroke();
      }
    } else {
      // Idle Cinema Mode: Preserve venue_cinema.jpg's gorgeous studio-painted twilight cloudscape screen!
      // Add only delicate color-grade film wash, twinkling stars & subtle cinema glass sheen!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = film.tint;
      ctx.fill();
      ctx.restore();

      for (let s = 0; s < 9; s++) {
        const su = 0.08 + ((s * 0.113) % 0.84);
        const sv = 0.14 + ((s * 0.179) % 0.56);
        const topX = tl.x + (tr.x - tl.x) * su;
        const topY = tl.y + (tr.y - tl.y) * su;
        const botX = bl.x + (br.x - bl.x) * su;
        const botY = bl.y + (br.y - bl.y) * su;
        const sx = topX + (botX - topX) * sv;
        const sy = topY + (botY - topY) * sv;
        const tw = (Math.sin(nowMs * 0.0038 + s * 1.7) + 1) * 0.5;
        drawFourPointStar(ctx, sx, sy, 2.2 + tw * 2.2, s % 2 === 0 ? '#fef9c3' : '#e0f2fe', 0.35 + tw * 0.55);
      }

      // Delicate shooting star gliding across painted twilight clouds
      const stCycle = (nowMs * 0.00022) % 1;
      if (stCycle < 0.34) {
        const p = stCycle / 0.34;
        const su0 = 0.78 - p * 0.44;
        const sv0 = 0.18 + p * 0.28;
        const mapScreenUV = (u, v) => {
          const tx = tl.x + (tr.x - tl.x) * u, ty = tl.y + (tr.y - tl.y) * u;
          const bx = bl.x + (br.x - bl.x) * u, by = bl.y + (br.y - bl.y) * u;
          return { x: tx + (bx - tx) * v, y: ty + (by - ty) * v };
        };
        const head = mapScreenUV(su0, sv0);
        const tail = mapScreenUV(su0 + 0.11, sv0 - 0.07);
        const sg = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sg.addColorStop(1, `rgba(254, 249, 195, ${(Math.sin(p * Math.PI) * 0.85).toFixed(2)})`);
        ctx.strokeStyle = sg;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(head.x, head.y); ctx.stroke();
      }

      // Soft diagonal cinema screen reflection sheen
      const sheen = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
      sheen.addColorStop(0.4, 'rgba(255, 255, 255, 0.02)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fill();
    }
    ctx.restore();

    // 3. Warm Edison String Bulbs & Wine Table Candle Flicker + Subtle Interactive Screen Glint
    const candle = uv2s(0.813, 0.706);
    const flk = 0.8 + Math.sin(nowMs * 0.014) * 0.2;
    ctx.fillStyle = `rgba(253, 224, 71, ${(0.24 * flk).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(candle.x, candle.y, roomRect.w * 0.022, 0, Math.PI * 2); ctx.fill();

    if (!ytProjected) {
      drawInteractiveGlint(ctx, scCenter.x, scCenter.y, nowMs, '#7dd3fc');
    }
    ctx.restore();
  }

  function drawNightMarketAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Breathing Warm Festival Lantern Glows & Shimmering River Moon Reflections!
    [[0.12, 0.17], [0.24, 0.12], [0.43, 0.06], [0.56, 0.11], [0.71, 0.17], [0.84, 0.23], [0.93, 0.25]].forEach(([lu, lv], idx) => {
      const lp = uv2s(lu, lv);
      const pulse = 0.76 + Math.sin(nowMs * 0.0038 + idx * 1.1) * 0.24;
      ctx.fillStyle = `rgba(251, 146, 60, ${(0.18 * pulse).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.032, 0, Math.PI * 2); ctx.fill();
    });

    for (let r = 0; r < 7; r++) {
      const ru = 0.74 + (r % 3) * 0.035;
      const rv = 0.25 + r * 0.018;
      const rp = uv2s(ru, rv);
      const tw = (Math.sin(nowMs * 0.0045 + r * 1.3) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.25 + tw * 0.45).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, 7 + tw * 5, 1.7, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Cel-Shaded Street-Food Feast Platters on Round Wooden Tables!
    if (Date.now() < nmTableFoodUntil) {
      [[0.922, 0.678, 'nightmarket_1'], [0.776, 0.822, 'nightmarket_2']].forEach(([tu, tv, kind]) => {
        const tp = uv2s(tu, tv);
        drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), kind);
      });
    }

    // 3. Rising Golden Sky Wish Lanterns Floating up into the Starry Sky!
    skyLanterns.forEach((ln, idx) => {
      const lp = uv2s(ln.u, ln.v);
      const ageSec = (Date.now() - ln.bornAt) / 1000;
      const scale = Math.max(0.52, 1 - ageSec * 0.032);
      const lw = roomRect.w * 0.022 * scale;
      const lh = lw * 1.32;
      const sway = Math.sin(nowMs * 0.003 + ln.phase) * 0.08;

      ctx.save();
      ctx.translate(lp.x, lp.y);
      ctx.rotate(sway);

      const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, lw * 2.1);
      lg.addColorStop(0, 'rgba(253, 224, 71, 0.62)');
      lg.addColorStop(0.5, 'rgba(251, 146, 60, 0.25)');
      lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(0, 0, lw * 2.1, 0, Math.PI * 2); ctx.fill();

      const bodyG = ctx.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      bodyG.addColorStop(0, '#ea580c');
      bodyG.addColorStop(0.65, '#fb923c');
      bodyG.addColorStop(1, '#fef08a');
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-lw * 0.5, -lh * 0.5, lw, lh, [lw * 0.42, lw * 0.42, 3, 3]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, lh * 0.30, lw * 0.18, 0, Math.PI * 2); ctx.fill();

      if (ln.label && scale > 0.72 && idx === skyLanterns.length - 1) {
        ctx.rotate(-sway);
        drawBannerPill(ctx, 0, -lh * 0.92, ln.label, 'rgba(124, 45, 18, 0.85)', 10.5);
      }
      ctx.restore();
    });

    const terGlint = uv2s(0.798, 0.395);
    drawInteractiveGlint(ctx, terGlint.x, terGlint.y, nowMs, '#fde047');
    ctx.restore();
  }

  function drawSunsetYachtAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const turbo = Date.now() < yachtHelmBoostUntil;
    ctx.save();

    // 1. Streaming White Seafoam Bow Spray & Stern Wake Waves (Cruising Motion!)
    const wakeSpeed = turbo ? 0.0024 : 0.0013;
    for (let w = 0; w < 6; w++) {
      const ph = ((nowMs * wakeSpeed + w * 0.165) % 1);
      // Port-side hull foam streaming from bow (0.16, 0.56) toward stern (0.82, 0.93)
      const wu1 = 0.18 + ph * 0.62;
      const wv1 = 0.58 + ph * 0.34 + Math.sin(ph * 10 + w) * 0.008;
      const p1 = uv2s(wu1, wv1);
      const alpha = Math.sin(ph * Math.PI) * (turbo ? 0.72 : 0.50);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = turbo ? 3.0 : 2.0;
      ctx.beginPath();
      ctx.moveTo(p1.x - 14, p1.y - 7);
      ctx.lineTo(p1.x + 14, p1.y + 7);
      ctx.stroke();

      // Aft stern wake turbulence behind swim deck (0.91..0.99, 0.62..0.88)
      const sp = uv2s(0.90 + ph * 0.09, 0.64 + (w % 3) * 0.08 + ph * 0.04);
      ctx.fillStyle = `rgba(240, 249, 255, ${(alpha * 0.75).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, 8 + ph * 10, 3 + ph * 3, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Golden Sunset Ocean Sun-Path Glints
    for (let g = 0; g < 12; g++) {
      const gu = 0.06 + ((g * 0.078) % 0.88);
      const gv = gu < 0.45 ? (0.72 + (g % 3) * 0.07) : (0.32 + (g % 4) * 0.045);
      const gp = uv2s(gu, gv);
      const tw = (Math.sin(nowMs * 0.0045 + g * 1.7) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(tw * 0.75).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 7.5 * tw, 2.0 * tw, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Illustrated Leaping Dolphins Alongside the Yacht!
    const dolImg = getImg('assets/fish_dolphin.png');
    if (isImgReady(dolImg)) {
      yachtDolphins.forEach(dl => {
        const t = Math.min(1, (nowMs - dl.bornAt) / dl.duration);
        const du = dl.u0 + dl.du * t;
        const arc = Math.sin(t * Math.PI);
        const dv = dl.v0 - arc * dl.apexV;
        const dp = uv2s(du, dv);
        const dw = roomRect.w * 0.076;
        const dh = dw * (dolImg.naturalHeight / dolImg.naturalWidth);
        // Pitch nose upward on ascent (t < 0.5), downward on dive (t > 0.5)!
        const pitch = (t - 0.5) * 1.15;

        // Entry & exit turquoise water splash rings + sparkling spray droplets!
        if (t < 0.22 || t > 0.78) {
          const splashP = uv2s(du, dl.v0);
          const spT = t < 0.22 ? (t / 0.22) : ((1 - t) / 0.22);
          ctx.strokeStyle = `rgba(224, 242, 254, ${(0.85 * spT).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(splashP.x, splashP.y, 12 + (1 - spT) * 14, 4 + (1 - spT) * 4, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          for (let sd = -2; sd <= 2; sd++) {
            ctx.beginPath();
            ctx.arc(splashP.x + sd * 6, splashP.y - spT * (10 + (2 - Math.abs(sd)) * 5), 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.save();
        ctx.translate(dp.x, dp.y);
        ctx.scale((dl.dir === 1 ? -1 : 1) * (1 + arc * 0.04), 1 - arc * 0.03);
        ctx.rotate(-pitch);
        ctx.drawImage(dolImg, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      });
    }

    // 4. Titanic Bow Sea-Breeze Ribbons when Titanic Pose is Active!
    if (Date.now() < yachtTitanicUntil) {
      const bowP = uv2s(0.155, 0.365);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.lineWidth = 1.8;
      for (let b = 0; b < 3; b++) {
        const ph = ((nowMs * 0.0022 + b * 0.33) % 1);
        const bx = bowP.x - 18 + ph * 68;
        const by = bowP.y - 16 + b * 11 + Math.sin(ph * 6 + b) * 5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + 14, by - 4, bx + 28, by + 2);
        ctx.stroke();
      }
      drawBannerPill(ctx, bowP.x + 12, bowP.y - 34, '💞 선셋 뱃머리 타이타닉 포즈 ♥', 'rgba(225, 29, 72, 0.88)', 11);
    } else {
      const bowGlint = uv2s(0.165, 0.388);
      drawInteractiveGlint(ctx, bowGlint.x, bowGlint.y, nowMs, '#fef08a');
    }

    ctx.restore();
  }

  // ==========================================================================
  // v24: SUBTLE LIVING WORLD AMBIENCE ENGINE (ALL 36 DATE MAPS: WATER, SKY,
  //      CONTRAPTIONS, COZY OBJECTS, SMOKE/FLAMES & WILDLIFE — 60FPS ZERO-BLUR)
  // ==========================================================================
  const WATER_RIPPLE_ZONES = {
    park:        { u: 0.48, v: 0.05, w: 0.47, h: 0.21, amp: 1.9 },
    bamboo:      { u: 0.40, v: 0.54, w: 0.18, h: 0.07, amp: 1.5 },
    hangang:     { u: 0.42, v: 0.32, w: 0.55, h: 0.20, amp: 2.1 },
    nightmarket: { u: 0.71, v: 0.24, w: 0.26, h: 0.14, amp: 1.7 },
    pool:        { u: 0.25, v: 0.47, w: 0.50, h: 0.29, amp: 1.8 },
    beach:       { u: 0.03, v: 0.20, w: 0.48, h: 0.22, amp: 1.9 },
    maldives:    { u: 0.65, v: 0.39, w: 0.33, h: 0.52, amp: 1.9 },
    santorini:   { u: 0.60, v: 0.26, w: 0.28, h: 0.20, amp: 1.7 },
    yacht:       { u: 0.02, v: 0.31, w: 0.32, h: 0.26, amp: 2.0 },
    cruise:      { u: 0.02, v: 0.33, w: 0.18, h: 0.34, amp: 2.0 },
    onsen:       { u: 0.13, v: 0.62, w: 0.19, h: 0.09, amp: 1.4 },
    venice:      { u: 0.04, v: 0.49, w: 0.92, h: 0.24, amp: 2.0 },
    fishing:     { u: 0.52, v: 0.44, w: 0.45, h: 0.36, amp: 1.8 },
    kart:        { u: 0.32, v: 0.19, w: 0.58, h: 0.12, amp: 1.5 },
    cablecar:    { u: 0.44, v: 0.45, w: 0.30, h: 0.20, amp: 1.6 }
  };

  const KARAOKE_VINYL_DISCS = [
    { u: 0.2254, v: 0.3638, rU: 0.0305, dir:  1, lbl: '#facc15' },
    { u: 0.2824, v: 0.2976, rU: 0.0234, dir: -1, lbl: '#f472b6' },
    { u: 0.2861, v: 0.4332, rU: 0.0272, dir:  1, lbl: '#38bdf8' },
    { u: 0.7169, v: 0.2917, rU: 0.0234, dir:  1, lbl: '#fb7185' },
    { u: 0.7701, v: 0.3671, rU: 0.0320, dir: -1, lbl: '#c084fc' },
    { u: 0.8214, v: 0.2976, rU: 0.0313, dir:  1, lbl: '#4ade80' }
  ];

  function drawWaterRippleShimmer(ctx, bgImg, roomRect, zone, nowMs) {
    if (!isImgReady(bgImg) || !zone) return;
    const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
    if (iw < 32 || ih < 32) return;

    const strips = 9;
    const dxBase = roomRect.x + zone.u * roomRect.w;
    const dyBase = roomRect.y + zone.v * roomRect.h;
    const dw = zone.w * roomRect.w;
    const dh = zone.h * roomRect.h;

    ctx.save();
    ctx.beginPath();
    ctx.rect(dxBase, dyBase, dw, dh);
    ctx.clip();
    ctx.globalAlpha = 0.46;

    for (let i = 0; i < strips; i++) {
      const t0 = i / strips;
      const t1 = (i + 1.05) / strips;
      const dt = Math.min(1 - t0, t1 - t0);
      if (dt <= 0) continue;
      const shiftPx = Math.sin(nowMs * 0.0029 + i * 1.15) * (zone.amp || 1.8);
      const sx = zone.u * iw;
      const sy = (zone.v + zone.h * t0) * ih;
      const sw = zone.w * iw;
      const sh = Math.max(1, zone.h * dt * ih);
      const dy = dyBase + dh * t0;
      const dStripH = dh * dt;
      ctx.drawImage(bgImg, sx, sy, sw, sh, dxBase + shiftPx, dy, dw, dStripH);
    }
    ctx.restore();
  }

  function drawSubtleSkyClouds(ctx, roomRect, nowMs, minV, maxV, count, color) {
    ctx.save();
    ctx.fillStyle = color;
    for (let c = 0; c < count; c++) {
      const u = ((c * 0.37 + nowMs * (0.0000042 + (c % 2) * 0.0000016)) % 1.24) - 0.12;
      const v = minV + ((c * 0.047) % Math.max(0.02, maxV - minV)) + Math.sin(nowMs * 0.0005 + c) * 0.004;
      const cx = roomRect.x + u * roomRect.w;
      const cy = roomRect.y + v * roomRect.h;
      const rw = roomRect.w * (0.055 + (c % 3) * 0.018);
      const rh = rw * 0.28;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - rw * 0.38, cy + rh * 0.18, rw * 0.62, rh * 0.75, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + rw * 0.36, cy + rh * 0.16, rw * 0.58, rh * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRisingSmokePuffs(ctx, x, y, nowMs, seed = 0, scale = 1, tint = '255, 255, 255', maxAlpha = 0.34) {
    ctx.save();
    for (let p = 0; p < 4; p++) {
      const ph = ((nowMs * 0.00042 + seed * 0.27 + p * 0.25) % 1);
      const px = x + Math.sin(ph * 5.2 + seed + p) * 6 * scale + ph * 8 * scale;
      const py = y - ph * 28 * scale;
      const pr = (2.4 + ph * 5.8) * scale;
      const a = Math.sin(ph * Math.PI) * maxAlpha;
      ctx.fillStyle = `rgba(${tint}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFlickeringCandleFlame(ctx, x, y, nowMs, seed = 0, scale = 1) {
    const flk = 0.85 + Math.sin(nowMs * 0.017 + seed * 2.1) * 0.15;
    const tilt = Math.sin(nowMs * 0.009 + seed) * 1.2 * scale;
    const h = 6.5 * scale * flk;
    const w = 2.4 * scale;
    ctx.save();
    ctx.fillStyle = `rgba(253, 224, 71, ${(0.24 * flk).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.4, 9 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 0.5, y - h * 0.7, x + tilt, y - h);
    ctx.quadraticCurveTo(x + w * 0.5, y - h * 0.7, x + w, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.ellipse(x + tilt * 0.3, y - h * 0.32, w * 0.48, h * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCelFlutterButterfly(ctx, x, y, r, wingCol, edgeCol, nowMs, phase) {
    const flap = 0.25 + Math.abs(Math.sin(nowMs * 0.018 + phase)) * 0.85;
    ctx.save();
    ctx.translate(x, y + Math.sin(nowMs * 0.0045 + phase) * 3.5);
    ctx.rotate(Math.sin(nowMs * 0.0028 + phase) * 0.22);
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.scale(side * flap, 1);
      ctx.fillStyle = wingCol;
      ctx.strokeStyle = edgeCol;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(r * 0.52, -r * 0.24, r * 0.58, r * 0.40, -0.32, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(r * 0.42, r * 0.30, r * 0.42, r * 0.30, 0.32, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawCelSpinningPinwheel(ctx, x, y, r, nowMs, seed = 0) {
    ctx.save();
    // Wooden stick
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + r * 2.0);
    ctx.stroke();

    ctx.translate(x, y);
    ctx.rotate(nowMs * 0.0038 + seed);
    const cols = ['#fb7185', '#fde047', '#38bdf8', '#4ade80'];
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = cols[i];
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.58, r, 0);
      ctx.quadraticCurveTo(r * 0.52, r * 0.32, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCelTinyBird(ctx, x, y, r, bodyCol, breastCol, nowMs, phase = 0, facing = 1) {
    const hop = Math.max(0, Math.sin(nowMs * 0.007 + phase)) * 2.4;
    const tilt = Math.sin(nowMs * 0.004 + phase * 1.7) * 0.12;
    ctx.save();
    ctx.translate(x, y - hop);
    ctx.scale(facing, 1);
    ctx.rotate(tilt);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.05;
    // Tail
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.2);
    ctx.lineTo(-r * 1.25, -r * 0.65);
    ctx.lineTo(-r * 1.05, -r * 0.05);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Plump body & breast
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.38, r * 0.72, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = breastCol;
    ctx.beginPath();
    ctx.ellipse(r * 0.20, -r * 0.30, r * 0.44, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak & eye
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(r * 0.34, -r * 0.80, r * 0.44, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(r * 0.72, -r * 0.86);
    ctx.lineTo(r * 1.05, -r * 0.76);
    ctx.lineTo(r * 0.72, -r * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(r * 0.46, -r * 0.84, 1.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCelRedSquirrel(ctx, x, y, r, nowMs) {
    const hop = Math.abs(Math.sin(nowMs * 0.0048)) * 3.0;
    const tailTwitch = Math.sin(nowMs * 0.011) * 0.18;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(x, y + 1.5, r * 0.85, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(x, y - hop);
    ctx.lineJoin = 'round';
    // Big curled bushy tail
    ctx.save();
    ctx.translate(-r * 0.35, -r * 0.30);
    ctx.rotate(tailTwitch);
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.48, r * 0.48, r * 0.72, -0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    // Body & head holding tiny acorn
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(r * 0.08, -r * 0.42, r * 0.48, r * 0.56, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.24, -r * 0.98, r * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(r * 0.06, -r * 1.28); ctx.lineTo(r * 0.14, -r * 1.54); ctx.lineTo(r * 0.28, -r * 1.30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(r * 0.38, -r * 1.02, 1.1, 0, Math.PI * 2); ctx.fill();
    // Tiny acorn in paws
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.arc(r * 0.56, -r * 0.58, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCelArcticFox(ctx, x, y, r, dir, nowMs) {
    const bob = Math.abs(Math.sin(nowMs * 0.008)) * 2.5;
    const wag = Math.sin(nowMs * 0.010) * 0.24;
    ctx.save();
    ctx.fillStyle = 'rgba(30, 58, 138, 0.16)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, r * 1.05, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(x, y - bob);
    ctx.scale(dir === 1 ? -1 : 1, 1); // native faces left (-X)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.25;
    // Fluffy snow-white fox tail
    ctx.save();
    ctx.translate(r * 0.65, -r * 0.42);
    ctx.rotate(wag);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(r * 0.48, -r * 0.18, r * 0.58, r * 0.28, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Body & cute fox head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(r * 0.10, -r * 0.42, r * 0.68, r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, -r * 0.92); ctx.lineTo(-r * 0.42, -r * 1.32); ctx.lineTo(-r * 0.24, -r * 0.92);
    ctx.moveTo(-r * 0.28, -r * 0.92); ctx.lineTo(-r * 0.10, -r * 1.30); ctx.lineTo(r * 0.04, -r * 0.90);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.72, r * 0.46, r * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-r * 0.50, -r * 0.74, 1.2, 0, Math.PI * 2);
    ctx.arc(-r * 0.26, -r * 0.74, 1.2, 0, Math.PI * 2);
    ctx.arc(-r * 0.76, -r * 0.66, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCelHummingbird(ctx, x, y, r, nowMs, phase = 0, dir = 1) {
    const hoverY = Math.sin(nowMs * 0.008 + phase) * 3.5;
    const wingBlur = Math.sin(nowMs * 0.065 + phase) * 0.45;
    ctx.save();
    ctx.translate(x, y + hoverY);
    ctx.scale(dir, 1);
    // Translucent rapid-beat wings
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.45, r * 0.72, r * 0.26, -0.5 + wingBlur, 0, Math.PI * 2);
    ctx.fill();
    // Emerald-teal jewel body & ruby throat
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.62, r * 0.32, -0.25, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(r * 0.38, -r * 0.08, r * 0.22, 0, Math.PI * 2); ctx.fill();
    // Slender nectar beak
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(r * 0.58, -r * 0.14); ctx.lineTo(r * 1.32, -r * 0.22); ctx.stroke();
    ctx.restore();
  }

  function drawCelGlidingOwl(ctx, x, y, r, dir, nowMs) {
    const flap = Math.sin(nowMs * 0.009) * r * 0.55;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.strokeStyle = '#475569';
    ctx.fillStyle = '#f8fafc';
    ctx.lineWidth = 1.3;
    // Outstretched snowy wings
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, 0);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.5 - flap, -r * 1.6, -flap * 0.7);
    ctx.quadraticCurveTo(-r * 0.8, r * 0.28, -r * 0.2, r * 0.22);
    ctx.moveTo(r * 0.2, 0);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.5 - flap, r * 1.6, -flap * 0.7);
    ctx.quadraticCurveTo(r * 0.8, r * 0.28, r * 0.2, r * 0.22);
    ctx.fill(); ctx.stroke();
    // Owl body, round head & golden eyes + tiny sealed wax letter!
    ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.42, r * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -r * 0.36, r * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-r * 0.14, -r * 0.38, 1.5, 0, Math.PI * 2);
    ctx.arc(r * 0.14, -r * 0.38, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Envelope in claws
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.roundRect(-r * 0.28, r * 0.52, r * 0.56, r * 0.36, 1.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.arc(0, r * 0.70, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDistantSailboat(ctx, x, y, sc, dir, nowMs) {
    const rock = Math.sin(nowMs * 0.0024) * 0.045;
    ctx.save();
    ctx.translate(x, y + Math.sin(nowMs * 0.003) * 1.4);
    ctx.scale(dir * sc, sc);
    ctx.rotate(rock);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.lineWidth = 1.0;
    // Main sail & jib
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(-10, -2); ctx.lineTo(0, -2); ctx.closePath();
    ctx.moveTo(1.5, -15); ctx.lineTo(9, -2); ctx.lineTo(1.5, -2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Hull
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-12, -1); ctx.lineTo(12, -1); ctx.lineTo(8, 3.5); ctx.lineTo(-9, 3.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawSoaringSeaBirds(ctx, roomRect, nowMs, baseV = 0.14, count = 2) {
    const f1 = getImg('assets/bird_dove_fly1.png');
    const f2 = getImg('assets/bird_dove_fly2.png');
    if (!isImgReady(f1) || !isImgReady(f2)) return;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const raw = ((nowMs * 0.000032 + i * 0.43) % 1.16) - 0.08;
      const u = dir < 0 ? (1.0 - raw) : raw;
      const v = baseV + i * 0.042 + Math.sin(nowMs * 0.0022 + i * 2) * 0.012;
      const p = { x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h };
      const spr = Math.sin(nowMs * 0.013 + i * 2.1) > 0 ? f1 : f2;
      const bw = roomRect.w * 0.025;
      const bh = bw * (spr.naturalHeight / spr.naturalWidth);
      ctx.save();
      ctx.globalAlpha = 0.84;
      ctx.translate(p.x, p.y);
      ctx.scale(dir === 1 ? -1 : 1, 1);
      ctx.drawImage(spr, -bw * 0.5, -bh * 0.5, bw, bh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawUniversalSubtleMapLife(ctx, roomRect, bgImg, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.82, roomRect.h / 720);

    // 1. Real Scanline Water-Ripple Wave Refraction on All 11 Waterfront Maps!
    if (WATER_RIPPLE_ZONES[currentVenue]) {
      drawWaterRippleShimmer(ctx, bgImg, roomRect, WATER_RIPPLE_ZONES[currentVenue], nowMs);
    }

    // 2. Soft Drifting Clouds / Sea-of-Clouds / Conservatory Mist
    if (currentVenue === 'plaza' || currentVenue === 'ranch' || currentVenue === 'park' || currentVenue === 'zoo') {
      drawSubtleSkyClouds(ctx, roomRect, nowMs, 0.06, 0.19, 3, 'rgba(255, 255, 255, 0.16)');
    } else if (currentVenue === 'santorini' || currentVenue === 'maldives' || currentVenue === 'beach') {
      drawSubtleSkyClouds(ctx, roomRect, nowMs, 0.06, 0.17, 3, 'rgba(255, 237, 213, 0.15)');
    } else if (currentVenue === 'observatory') {
      drawSubtleSkyClouds(ctx, roomRect, nowMs, 0.37, 0.47, 4, 'rgba(224, 231, 255, 0.13)');
    } else if (currentVenue === 'botanical') {
      drawSubtleSkyClouds(ctx, roomRect, nowMs, 0.42, 0.56, 3, 'rgba(240, 253, 244, 0.11)');
    }

    // 3. Per-Venue Subtle Moving Contraptions, Objects, Smoke, Flames & Wildlife!
    if (currentVenue === 'plaza') {
      // Mint Crepe-Cart warm waffle steam + fluttering awning pennant + floating sunlit pollen motes
      const cartP = uv2s(0.372, 0.245);
      drawRisingSmokePuffs(ctx, cartP.x, cartP.y, nowMs, 1.1, 0.85 * sc, '255, 255, 255', 0.32);
      for (let m = 0; m < 8; m++) {
        const ph = ((nowMs * 0.00022 + m * 0.125) % 1);
        const mp = uv2s(0.18 + ((m * 0.089) % 0.64) + Math.sin(ph * 6 + m) * 0.015, 0.68 - ph * 0.32);
        ctx.fillStyle = `rgba(254, 249, 195, ${(Math.sin(ph * Math.PI) * 0.34).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(mp.x, mp.y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'ranch') {
      // Windmill wind-slipstream arcs around (0.2917, 0.3571) + 2 spinning garden pinwheels + bunting & 2 meadow butterflies!
      const hub = uv2s(0.2917, 0.3571);
      const wR = roomRect.w * 0.082;
      ctx.save();
      ctx.translate(hub.x, hub.y);
      ctx.rotate(nowMs * 0.00085);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 4; a++) {
        const startA = (a * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, wR * (0.72 + (a % 2) * 0.18), startA, startA + 0.52);
        ctx.stroke();
      }
      ctx.restore();

      const pw1 = uv2s(0.232, 0.688);
      const pw2 = uv2s(0.806, 0.618);
      drawCelSpinningPinwheel(ctx, pw1.x, pw1.y, 8.5 * sc, nowMs, 0.2);
      drawCelSpinningPinwheel(ctx, pw2.x, pw2.y, 9.0 * sc, nowMs, 1.9);

      const chm = uv2s(0.182, 0.395);
      drawRisingSmokePuffs(ctx, chm.x, chm.y, nowMs, 0.4, 0.85 * sc, '255, 255, 255', 0.26);

      const bf1 = uv2s(0.26 + Math.sin(nowMs * 0.0011) * 0.035, 0.63 + Math.cos(nowMs * 0.0015) * 0.02);
      const bf2 = uv2s(0.65 + Math.cos(nowMs * 0.0012) * 0.035, 0.61 + Math.sin(nowMs * 0.0014) * 0.02);
      drawCelFlutterButterfly(ctx, bf1.x, bf1.y, 6.2 * sc, '#fef08a', '#ca8a04', nowMs, 0.5);
      drawCelFlutterButterfly(ctx, bf2.x, bf2.y, 5.8 * sc, '#ffffff', '#94a3b8', nowMs, 2.3);
    } else if (currentVenue === 'bamboo') {
      // Gently swinging wind-chime paper strip (단자쿠), pavilion teapot steam & drifting emerald bamboo leaves!
      const chP = uv2s(0.638, 0.358);
      const swing = Math.sin(nowMs * 0.0026) * 0.22;
      ctx.save();
      ctx.translate(chP.x, chP.y);
      ctx.rotate(swing);
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.75)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12 * sc); ctx.stroke();
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = '#15803d';
      ctx.beginPath(); ctx.roundRect(-2.6 * sc, 12 * sc, 5.2 * sc, 13 * sc, 1.5); ctx.fill(); ctx.stroke();
      ctx.restore();

      const teaP = uv2s(0.812, 0.606);
      drawRisingSmokePuffs(ctx, teaP.x, teaP.y, nowMs, 2.2, 0.75 * sc, '255, 255, 255', 0.30);

      for (let l = 0; l < 7; l++) {
        const ph = ((nowMs * 0.00016 + l * 0.142) % 1);
        const lu = 0.12 + ((l * 0.13 + ph * 0.22) % 0.78);
        const lv = 0.08 + ph * 0.76;
        const lp = uv2s(lu, lv);
        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(nowMs * 0.002 + l * 1.3);
        ctx.fillStyle = 'rgba(74, 222, 128, 0.65)';
        ctx.beginPath(); ctx.ellipse(0, 0, 5.2 * sc, 1.9 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (currentVenue === 'igloo') {
      // Roaming Arctic White Fox near snowy pines + twinkling fairy bulbs in foreground & distant glass domes + post lantern sway!
      const foxT = (Math.sin(nowMs * 0.00055) + 1) * 0.5;
      const foxDir = Math.cos(nowMs * 0.00055) >= 0 ? 1 : -1;
      const foxP = uv2s(0.51 + foxT * 0.14, 0.605 + Math.sin(foxT * Math.PI) * 0.012);
      drawCelArcticFox(ctx, foxP.x, foxP.y, 11.5 * sc, foxDir, nowMs);

      for (let b = 0; b < 9; b++) {
        const bu = 0.13 + (b % 5) * 0.052;
        const bv = 0.38 + Math.floor(b / 5) * 0.065 + Math.sin(b) * 0.015;
        const bp = uv2s(bu, bv);
        const tw = (Math.sin(nowMs * 0.0055 + b * 1.4) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 240, 138, ${(0.32 + tw * 0.58).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 1.6 + tw * 1.3, 0, Math.PI * 2); ctx.fill();
      }
      [[0.518, 0.525], [0.685, 0.525], [0.706, 0.445], [0.902, 0.422]].forEach(([lu, lv], idx) => {
        const lp = uv2s(lu, lv);
        const pulse = 0.72 + Math.sin(nowMs * 0.004 + idx * 1.6) * 0.28;
        ctx.fillStyle = `rgba(253, 224, 71, ${(0.20 * pulse).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.024, 0, Math.PI * 2); ctx.fill();
      });
    } else if (currentVenue === 'santa') {
      // Curling white chimney smoke from 3 village roofs + cute Winter Robin hopping by the bench!
      [[0.132, 0.215], [0.365, 0.372], [0.768, 0.358]].forEach(([cu, cv], idx) => {
        const cp = uv2s(cu, cv);
        drawRisingSmokePuffs(ctx, cp.x, cp.y, nowMs, idx * 1.7, 1.05 * sc, '241, 245, 249', 0.36);
      });
      const rbP = uv2s(0.422 + Math.sin(nowMs * 0.0012) * 0.014, 0.625);
      drawCelTinyBird(ctx, rbP.x, rbP.y, 6.2 * sc, '#78350f', '#ef4444', nowMs, 0.6, Math.cos(nowMs * 0.0012) >= 0 ? 1 : -1);
    } else if (currentVenue === 'perfume') {
      // 2 Pastel Garden Butterflies near sunlit rose-arch French doors + rising micro scent bubbles in apothecary jars + floating pollen!
      const bf1 = uv2s(0.535 + Math.sin(nowMs * 0.0013) * 0.032, 0.44 + Math.cos(nowMs * 0.0017) * 0.028);
      const bf2 = uv2s(0.605 + Math.cos(nowMs * 0.0011) * 0.028, 0.40 + Math.sin(nowMs * 0.0015) * 0.025);
      drawCelFlutterButterfly(ctx, bf1.x, bf1.y, 6.0 * sc, '#fbcfe8', '#db2777', nowMs, 0.8);
      drawCelFlutterButterfly(ctx, bf2.x, bf2.y, 5.5 * sc, '#fef08a', '#d97706', nowMs, 2.5);

      [[0.075, 0.39], [0.155, 0.38], [0.195, 0.48], [0.835, 0.68]].forEach(([ju, jv], idx) => {
        const jp = uv2s(ju, jv);
        const tw = (Math.sin(nowMs * 0.0045 + idx * 1.9) + 1) * 0.5;
        drawFourPointStar(ctx, jp.x, jp.y, 2.4 + tw * 2.2, '#fef9c3', 0.35 + tw * 0.45);
      });
    } else if (currentVenue === 'karaoke') {
      // 6 Spinning Wall-Mounted Vinyl LP Records (exact measured centers!) + disco-ball facet sparkles + fizzy mocktail bubbles!
      KARAOKE_VINYL_DISCS.forEach((vd, idx) => {
        const vp = uv2s(vd.u, vd.v);
        const r = vd.rU * roomRect.w;
        const rot = nowMs * 0.0024 * vd.dir + idx * 0.9;
        ctx.save();
        ctx.translate(vp.x, vp.y);
        ctx.rotate(rot);
        // Dual rotating vinyl groove specular sheen wedges
        [-1, 1].forEach(side => {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r * 0.92, side > 0 ? -0.22 : Math.PI - 0.22, side > 0 ? 0.22 : Math.PI + 0.22);
          ctx.closePath();
          ctx.fill();
        });
        // Spinning record label marker dot
        ctx.fillStyle = vd.lbl;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(r * 0.20, 0, Math.max(1.5, r * 0.075), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Mirror-ball rotating crystal glints
      const mb = uv2s(0.500, 0.122);
      for (let g = 0; g < 4; g++) {
        const ga = nowMs * 0.003 + g * 1.57;
        const gx = mb.x + Math.cos(ga) * roomRect.w * 0.024;
        const gy = mb.y + Math.sin(ga * 1.3) * roomRect.h * 0.032;
        drawFourPointStar(ctx, gx, gy, 3.8 * sc, '#ffffff', 0.75);
      }

      // Fizzy bubbles rising inside the two mocktail glasses (0.195, 0.678 & 0.222, 0.674)
      [[0.195, 0.678], [0.222, 0.674]].forEach(([gu, gv], gi) => {
        for (let b = 0; b < 3; b++) {
          const ph = ((nowMs * 0.0014 + b * 0.33 + gi * 0.5) % 1);
          const bp = uv2s(gu + Math.sin(ph * 6 + b) * 0.003, gv - ph * 0.022);
          ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.72).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(bp.x, bp.y, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      });
    } else if (currentVenue === 'hangang') {
      // Cruising Illuminated Han River Pleasure Boat + Miniature Bridge Traffic Headlights/Taillights!
      const boatT = ((nowMs * 0.000018) % 1);
      const bu = 0.88 - boatT * 0.42;
      const bv = 0.388 + boatT * 0.022;
      const bp = uv2s(bu, bv);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bp.x + 12 * sc, bp.y + 3 * sc); ctx.lineTo(bp.x + 34 * sc, bp.y + 4 * sc); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(bp.x - 14 * sc, bp.y + 2 * sc);
      ctx.lineTo(bp.x + 13 * sc, bp.y + 2 * sc);
      ctx.lineTo(bp.x + 10 * sc, bp.y - 3 * sc);
      ctx.lineTo(bp.x - 10 * sc, bp.y - 3 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      for (let w = -2; w <= 2; w++) {
        ctx.fillRect(bp.x + w * 3.5 * sc - 1, bp.y - 1.5 * sc, 2.2 * sc, 1.8 * sc);
      }
      ctx.restore();

      // Tiny glowing bridge cars gliding smoothly across Banpo Bridge deck
      for (let c = 0; c < 5; c++) {
        const ct = ((nowMs * 0.000055 + c * 0.2) % 1);
        const dir = c % 2 === 0 ? 1 : -1;
        const t = dir > 0 ? ct : (1 - ct);
        const cu = 0.47 + t * 0.44;
        const cv = 0.252 + t * 0.067;
        const cp = uv2s(cu, cv);
        ctx.fillStyle = dir > 0 ? 'rgba(254, 249, 195, 0.78)' : 'rgba(248, 113, 113, 0.75)';
        ctx.beginPath(); ctx.arc(cp.x, cp.y, 1.5 * sc, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'witchcastle') {
      // Gliding Snowy Messenger Owl + 2 Levitating Open Spellbooks + Rotating Inner Golden Zodiac Ring!
      const owlRaw = ((nowMs * 0.000042) % 1.2) - 0.1;
      const owlP = uv2s(owlRaw, 0.175 + Math.sin(nowMs * 0.0022) * 0.015);
      drawCelGlidingOwl(ctx, owlP.x, owlP.y, 10.5 * sc, 1, nowMs);

      [[0.228, 0.515, 0], [0.472, 0.485, 2.1]].forEach(([bu, bv, ph]) => {
        const bp = uv2s(bu, bv + Math.sin(nowMs * 0.0026 + ph) * 0.012);
        const flap = Math.sin(nowMs * 0.008 + ph) * 0.18;
        ctx.save();
        ctx.translate(bp.x, bp.y);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.20)';
        ctx.beginPath(); ctx.arc(0, 0, 14 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7c2d12';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(0, 2 * sc, 9.5 * sc, 3.8 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        [-1, 1].forEach(s => {
          ctx.save();
          ctx.rotate(s * (-0.22 + flap));
          ctx.beginPath(); ctx.roundRect(s > 0 ? 0 : -8.5 * sc, -3.5 * sc, 8.5 * sc, 5.2 * sc, 1); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      });

      const rc = uv2s(0.495, 0.735);
      ctx.save();
      ctx.translate(rc.x, rc.y);
      ctx.scale(1, 0.41);
      ctx.rotate(nowMs * 0.0005);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.26)';
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, roomRect.w * 0.115, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (currentVenue === 'maldives') {
      // Soaring ocean seagulls + billowing sheer white bungalow curtains shimmer!
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.13, 2);
      [[0.145, 0.44], [0.312, 0.44]].forEach(([cu, cv], idx) => {
        const cp = uv2s(cu, cv);
        const sway = Math.sin(nowMs * 0.0022 + idx * 1.6) * 5 * sc;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y - 26 * sc);
        ctx.quadraticCurveTo(cp.x + sway, cp.y, cp.x + sway * 1.3, cp.y + 26 * sc);
        ctx.stroke();
      });
    } else if (currentVenue === 'cruise') {
      // Soaring twilight seagulls + twinkling deck festoon bulbs + real candle flame on dinner table!
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.15, 2);
      const cdl = uv2s(0.798, 0.684);
      drawFlickeringCandleFlame(ctx, cdl.x, cdl.y, nowMs, 0.7, 0.95 * sc);
      for (let f = 0; f < 8; f++) {
        const fp = uv2s(0.62 + f * 0.042, 0.18 + Math.sin((f / 7) * Math.PI) * 0.035);
        const tw = (Math.sin(nowMs * 0.005 + f) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 240, 138, ${(0.30 + tw * 0.55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(fp.x, fp.y, 1.8 + tw * 1.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'park') {
      // Cute Red Squirrel hopping by cherry tree + 2 fluttering meadow butterflies!
      const sqP = uv2s(0.155 + Math.sin(nowMs * 0.0009) * 0.012, 0.355);
      drawCelRedSquirrel(ctx, sqP.x, sqP.y, 9.2 * sc, nowMs);
      const bf1 = uv2s(0.25 + Math.sin(nowMs * 0.0012) * 0.03, 0.50 + Math.cos(nowMs * 0.0016) * 0.02);
      const bf2 = uv2s(0.34 + Math.cos(nowMs * 0.0011) * 0.03, 0.46 + Math.sin(nowMs * 0.0015) * 0.02);
      drawCelFlutterButterfly(ctx, bf1.x, bf1.y, 5.8 * sc, '#fef08a', '#ca8a04', nowMs, 0.3);
      drawCelFlutterButterfly(ctx, bf2.x, bf2.y, 5.4 * sc, '#fbcfe8', '#db2777', nowMs, 2.1);
    } else if (currentVenue === 'cafe') {
      // 2 Cute Chirping Sparrows on the sunny terrace railing + swaying warm pendant lamp halos & dust motes!
      const sp1 = uv2s(0.686, 0.395);
      const sp2 = uv2s(0.714, 0.397);
      drawCelTinyBird(ctx, sp1.x, sp1.y, 5.6 * sc, '#92400e', '#fef3c7', nowMs, 0.2, 1);
      drawCelTinyBird(ctx, sp2.x, sp2.y, 5.4 * sc, '#a16207', '#fef3c7', nowMs, 2.0, -1);
      [[0.35, 0.12], [0.52, 0.12]].forEach(([lu, lv], idx) => {
        const lp = uv2s(lu + Math.sin(nowMs * 0.0016 + idx) * 0.004, lv);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
        ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.028, 0, Math.PI * 2); ctx.fill();
      });
    } else if (currentVenue === 'boardcafe') {
      // Gently bobbing neon 3D Die emblem + warm steaming mugs on game tables!
      const dieP = uv2s(0.665, 0.165 + Math.sin(nowMs * 0.0028) * 0.008);
      ctx.save();
      ctx.translate(dieP.x, dieP.y);
      ctx.rotate(Math.sin(nowMs * 0.002) * 0.18);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-7 * sc, -7 * sc, 14 * sc, 14 * sc, 3 * sc); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      [[-3, -3], [0, 0], [3, 3]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx * sc, dy * sc, 1.3 * sc, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      [[0.252, 0.630], [0.748, 0.630]].forEach(([tu, tv], idx) => {
        const tp = uv2s(tu, tv);
        drawRisingSmokePuffs(ctx, tp.x, tp.y, nowMs, idx * 1.5, 0.65 * sc, '255, 255, 255', 0.24);
      });
    } else if (currentVenue === 'artmuseum') {
      // Slowly rotating golden-pastel Kinetic Mobile Sculpture suspended under the glass skylight!
      const mob = uv2s(0.500, 0.115);
      const sway = Math.sin(nowMs * 0.0014) * 0.08;
      const span = Math.cos(nowMs * 0.0011) * 26 * sc;
      ctx.save();
      ctx.translate(mob.x, mob.y);
      ctx.rotate(sway);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -24 * sc); ctx.lineTo(0, 0);
      ctx.moveTo(-span, 6 * sc); ctx.quadraticCurveTo(0, -2 * sc, span, 4 * sc);
      ctx.stroke();
      [['#f472b6', -span, 9 * sc], ['#38bdf8', span, 7 * sc], ['#fde047', 0, 12 * sc]].forEach(([col, lx, ly]) => {
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.82;
        ctx.beginPath(); ctx.ellipse(lx, ly, 6.5 * sc, 3.2 * sc, 0.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    } else if (currentVenue === 'catcafe') {
      // Swinging dangling cat-tower pom-pom ball toy + soft sleep bubbles above hammock kitty!
      const toyTop = uv2s(0.418, 0.345);
      const ang = Math.sin(nowMs * 0.0034) * 0.32;
      const len = 22 * sc;
      const bx = toyTop.x + Math.sin(ang) * len;
      const by = toyTop.y + Math.cos(ang) * len;
      ctx.save();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(toyTop.x, toyTop.y); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#9d174d';
      ctx.beginPath(); ctx.arc(bx, by, 4.2 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let z = 0; z < 2; z++) {
        const ph = ((nowMs * 0.00055 + z * 0.5) % 1);
        const zp = uv2s(0.362 - ph * 0.012, 0.348 - ph * 0.045);
        ctx.strokeStyle = `rgba(251, 146, 60, ${(Math.sin(ph * Math.PI) * 0.55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(zp.x, zp.y, (2.2 + ph * 3.0) * sc, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    } else if (currentVenue === 'arcadehall') {
      // Continuous idle pendulum sway of UFO Claw Crane + scrolling neon bowling lane chevron arrows!
      if (arcClawStartedAt === 0) {
        const topP = uv2s(0.515 + Math.sin(nowMs * 0.0018) * 0.014, 0.185);
        ctx.save();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(topP.x, topP.y); ctx.lineTo(topP.x, topP.y + 14 * sc); ctx.stroke();
        ctx.strokeStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(topP.x, topP.y + 18 * sc, 5.5 * sc, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
        ctx.restore();
      }
      for (let a = 0; a < 3; a++) {
        const ph = ((nowMs * 0.0008 + a * 0.333) % 1);
        const ap = uv2s(0.735 + ph * 0.125, 0.435 - ph * 0.245);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(Math.sin(ph * Math.PI) * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ap.x - 5 * sc, ap.y + 2 * sc);
        ctx.lineTo(ap.x + 2 * sc, ap.y - 4 * sc);
        ctx.lineTo(ap.x + 6 * sc, ap.y + 3 * sc);
        ctx.stroke();
      }
    } else if (currentVenue === 'amusement') {
      // Fluttering pastel spire pennant flag + floating iridescent carnival soap bubbles!
      const flagP = uv2s(0.500, 0.095);
      const wave = Math.sin(nowMs * 0.006) * 3.5 * sc;
      ctx.save();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(flagP.x, flagP.y - 5 * sc);
      ctx.quadraticCurveTo(flagP.x + 9 * sc, flagP.y - 3 * sc + wave, flagP.x + 18 * sc, flagP.y - 1 * sc - wave * 0.5);
      ctx.lineTo(flagP.x, flagP.y + 4 * sc);
      ctx.closePath();
      ctx.fill();
      for (let b = 0; b < 6; b++) {
        const ph = ((nowMs * 0.00025 + b * 0.166) % 1);
        const bp = uv2s(0.18 + ((b * 0.13) % 0.64) + Math.sin(ph * 5 + b) * 0.018, 0.72 - ph * 0.44);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(Math.sin(ph * Math.PI) * 0.48).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, (3.2 + (b % 3) * 1.4) * sc, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    } else if (currentVenue === 'botanical') {
      // 2 Hovering Jewel-Emerald Hummingbirds darting delicately near the hydrangea blooms!
      const hb1 = uv2s(0.235 + Math.sin(nowMs * 0.0016) * 0.018, 0.475);
      const hb2 = uv2s(0.748 + Math.cos(nowMs * 0.0015) * 0.018, 0.455);
      drawCelHummingbird(ctx, hb1.x, hb1.y, 7.5 * sc, nowMs, 0.4, 1);
      drawCelHummingbird(ctx, hb2.x, hb2.y, 7.2 * sc, nowMs, 2.2, -1);
    } else if (currentVenue === 'zoo') {
      // 2 Soaring Sky-Blue Songbirds gliding above the open-air zoo habitats!
      const bf1 = getImg('assets/bird_blue_fly1.png');
      const bf2 = getImg('assets/bird_blue_fly2.png');
      if (isImgReady(bf1) && isImgReady(bf2)) {
        for (let i = 0; i < 2; i++) {
          const u = ((nowMs * 0.000045 + i * 0.48) % 1.16) - 0.08;
          const v = 0.13 + i * 0.045 + Math.sin(nowMs * 0.0024 + i) * 0.012;
          const p = uv2s(u, v);
          const spr = Math.sin(nowMs * 0.016 + i * 2) > 0 ? bf1 : bf2;
          const bw = roomRect.w * 0.024;
          const bh = bw * (spr.naturalHeight / spr.naturalWidth);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(-1, 1);
          ctx.drawImage(spr, -bw * 0.5, -bh * 0.5, bw, bh);
          ctx.restore();
        }
      }
    } else if (currentVenue === 'rink') {
      // Sweeping pastel ice spotlight cones + cocoa cabin chimney smoke!
      const chm = uv2s(0.342, 0.178);
      drawRisingSmokePuffs(ctx, chm.x, chm.y, nowMs, 0.9, 0.95 * sc, '255, 255, 255', 0.34);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let s = 0; s < 2; s++) {
        const sp = uv2s(0.36 + s * 0.28 + Math.sin(nowMs * 0.0011 + s * 2) * 0.12, 0.64 + Math.cos(nowMs * 0.0014 + s) * 0.08);
        ctx.fillStyle = s === 0 ? 'rgba(125, 211, 252, 0.11)' : 'rgba(244, 114, 182, 0.10)';
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y, roomRect.w * 0.09, roomRect.h * 0.045, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (currentVenue === 'ski') {
      // 2 Distant Miniature Skiers carving smooth S-turns down the far upper snow slope + lodge chimney smoke!
      const chm = uv2s(0.165, 0.355);
      drawRisingSmokePuffs(ctx, chm.x, chm.y, nowMs, 1.4, 0.95 * sc, '241, 245, 249', 0.34);
      for (let k = 0; k < 2; k++) {
        const ph = ((nowMs * 0.00011 + k * 0.5) % 1);
        const su = 0.42 + ph * 0.12 + Math.sin(ph * 14 + k) * 0.024;
        const sv = 0.30 + ph * 0.14;
        const sp = uv2s(su, sv);
        ctx.fillStyle = k === 0 ? '#f43f5e' : '#38bdf8';
        ctx.beginPath(); ctx.arc(sp.x, sp.y - 2 * sc, 2.2 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(sp.x - 4 * sc, sp.y + 1); ctx.lineTo(sp.x + 4 * sc, sp.y + 2); ctx.stroke();
      }
    } else if (currentVenue === 'chalet') {
      // Dancing fireplace flame tongues + warm mug steam on reading table!
      const fp = uv2s(0.555, 0.422);
      drawFlickeringCandleFlame(ctx, fp.x - 5 * sc, fp.y, nowMs, 0.2, 1.45 * sc);
      drawFlickeringCandleFlame(ctx, fp.x + 4 * sc, fp.y + 1, nowMs, 1.6, 1.30 * sc);
      const mug = uv2s(0.818, 0.720);
      drawRisingSmokePuffs(ctx, mug.x, mug.y, nowMs, 0.5, 0.65 * sc, '255, 255, 255', 0.28);
    } else if (currentVenue === 'onsen') {
      // Floating pink sakura petals drifting slowly across the steaming mineral hot-spring water!
      for (let p = 0; p < 5; p++) {
        const ph = ((nowMs * 0.00014 + p * 0.2) % 1);
        const pp = uv2s(0.14 + ph * 0.16, 0.655 + (p % 3) * 0.018 + Math.sin(ph * 6 + p) * 0.005);
        ctx.fillStyle = 'rgba(251, 207, 232, 0.85)';
        ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 3.2 * sc, 1.7 * sc, ph * 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'camping') {
      // Breathing warm canvas glamping tent glow + curling BBQ grill smoke!
      const tent = uv2s(0.262, 0.485);
      const pulse = 0.75 + Math.sin(nowMs * 0.003) * 0.25;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.18 * pulse).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(tent.x, tent.y, roomRect.w * 0.075, 0, Math.PI * 2); ctx.fill();
      const bbq = uv2s(0.655, 0.472);
      drawRisingSmokePuffs(ctx, bbq.x, bbq.y, nowMs, 1.2, 0.85 * sc, '255, 255, 255', 0.28);
    } else if (currentVenue === 'hotel' || currentVenue === 'skyrestaurant') {
      // Distant night airplane blinking beacon gliding slowly across the city sky + floating rose petals / candle flames!
      const planeU = ((nowMs * 0.000028) % 0.82) + 0.08;
      const planeP = uv2s(planeU, currentVenue === 'hotel' ? 0.19 : 0.24);
      const blink = Math.sin(nowMs * 0.012) > 0.2;
      ctx.fillStyle = blink ? '#ef4444' : 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath(); ctx.arc(planeP.x, planeP.y, 1.7 * sc, 0, Math.PI * 2); ctx.fill();
      if (currentVenue === 'hotel') {
        const cdl = uv2s(0.900, 0.720);
        drawFlickeringCandleFlame(ctx, cdl.x, cdl.y, nowMs, 1.1, 0.9 * sc);
        for (let r = 0; r < 4; r++) {
          const rp = uv2s(0.165 + r * 0.026 + Math.sin(nowMs * 0.0018 + r) * 0.006, 0.558 + (r % 2) * 0.012);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.78)';
          ctx.beginPath(); ctx.ellipse(rp.x, rp.y, 2.8 * sc, 1.6 * sc, r, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        [[0.708, 0.362], [0.942, 0.622]].forEach(([cu, cv], idx) => {
          const cp = uv2s(cu, cv);
          drawFlickeringCandleFlame(ctx, cp.x, cp.y, nowMs, idx * 1.4, 0.85 * sc);
        });
      }
    } else if (currentVenue === 'cinema') {
      // Gently swaying & twinkling warm Edison string-light bulbs + warm popcorn machine steam!
      const pop = uv2s(0.182, 0.495);
      drawRisingSmokePuffs(ctx, pop.x, pop.y, nowMs, 0.8, 0.75 * sc, '254, 249, 195', 0.28);
      [[0.08, 0.24], [0.15, 0.27], [0.22, 0.28], [0.80, 0.33], [0.87, 0.36], [0.93, 0.39]].forEach(([bu, bv], idx) => {
        const bp = uv2s(bu, bv + Math.sin(nowMs * 0.0024 + idx) * 0.003);
        const tw = (Math.sin(nowMs * 0.0045 + idx * 1.3) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 240, 138, ${(0.22 + tw * 0.35).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 5.5 * sc, 0, Math.PI * 2); ctx.fill();
      });
    } else if (currentVenue === 'nightmarket') {
      // 3 Continuous Ambient Distant Golden Sky Wish-Lanterns + Street-Food Stall Wok Steam!
      [[0.195, 0.505], [0.365, 0.455]].forEach(([su, sv], idx) => {
        const sp = uv2s(su, sv);
        drawRisingSmokePuffs(ctx, sp.x, sp.y, nowMs, idx * 1.9, 0.85 * sc, '255, 255, 255', 0.30);
      });
      for (let l = 0; l < 3; l++) {
        const ph = ((nowMs * 0.000045 + l * 0.333) % 1);
        const lp = uv2s(0.70 + l * 0.085 + Math.sin(ph * 6 + l) * 0.015, 0.24 - ph * 0.20);
        const a = Math.sin(ph * Math.PI) * 0.85;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 8 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.roundRect(lp.x - 3 * sc, lp.y - 4 * sc, 6 * sc, 8 * sc, 2 * sc); ctx.fill();
        ctx.restore();
      }
    } else if (currentVenue === 'pool') {
      // Gently bobbing pastel striped beach-ball on pool water + flowing waterslide water stream + ocean seagulls!
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.12, 2);
      const bb = uv2s(0.39 + Math.sin(nowMs * 0.0011) * 0.012, 0.565 + Math.cos(nowMs * 0.0022) * 0.006);
      const br = 7.5 * sc;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath(); ctx.ellipse(bb.x, bb.y + br * 0.65, br * 1.35, br * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.translate(bb.x, bb.y);
      ctx.rotate(Math.sin(nowMs * 0.0018) * 0.25);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(0, -br); ctx.arc(0, 0, br, -Math.PI * 0.5, 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(0, br); ctx.arc(0, 0, br, Math.PI * 0.5, Math.PI * 1.15); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (currentVenue === 'beach') {
      // Distant white sailboat gliding slowly along the golden sunset horizon!
      const sbT = ((nowMs * 0.000014) % 1);
      const sbP = uv2s(0.10 + sbT * 0.36, 0.195);
      drawDistantSailboat(ctx, sbP.x, sbP.y, 0.85 * sc, 1, nowMs);
    } else if (currentVenue === 'yacht') {
      // Trailing white seagulls & fluttering bow pennant ribbon!
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.14, 2);
      const pen = uv2s(0.156, 0.382);
      const wv = Math.sin(nowMs * 0.008) * 3 * sc;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(pen.x, pen.y);
      ctx.quadraticCurveTo(pen.x + 8 * sc, pen.y - 3 * sc + wv, pen.x + 16 * sc, pen.y + wv * 0.5);
      ctx.lineTo(pen.x, pen.y + 4 * sc);
      ctx.closePath();
      ctx.fill();
    } else if (currentVenue === 'santorini') {
      // Distant Aegean sailboat + 2 lazy Santorini cats napping/tail-wagging on sunlit whitewashed terrace + soaring doves!
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.12, 2);
      const sbT = ((nowMs * 0.000015) % 1);
      const sbP = uv2s(0.84 - sbT * 0.20, 0.325);
      drawDistantSailboat(ctx, sbP.x, sbP.y, 0.82 * sc, -1, nowMs);

      const cat1P = uv2s(0.342, 0.585);
      const cat2P = uv2s(0.652, 0.602);
      drawCelChibiPet(ctx, cat1P.x, cat1P.y, 11.5 * sc, { id: 'persian', kind: 'cat', body: '#ffffff', patch1: '#fde68a', dir: 1, phase: 0.5, sleeping: true }, nowMs, false);
      drawCelChibiPet(ctx, cat2P.x, cat2P.y, 11.5 * sc, { id: 'ginger', kind: 'cat', body: '#fdba74', patch1: '#ea580c', dir: -1, phase: 2.1, sleeping: false, moving: false }, nowMs, false);
    } else if (currentVenue === 'aquarium') {
      // Animated turquoise underwater caustic light-ripples shimmering across the dark viewing-hall floor!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let c = 0; c < 3; c++) {
        const cp = uv2s(0.30 + c * 0.20 + Math.sin(nowMs * 0.0014 + c) * 0.025, 0.78 + (c % 2) * 0.04);
        const pulse = 0.85 + Math.sin(nowMs * 0.0024 + c * 1.7) * 0.15;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y, roomRect.w * 0.085 * pulse, roomRect.h * 0.028 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (currentVenue === 'underwatercafe') {
      // Gently breathing luminescent Pearl Clam near the shell sofa revealing a glowing pearl!
      const clm = uv2s(0.138, 0.665);
      const openAmt = (Math.sin(nowMs * 0.0022) + 1) * 0.5;
      ctx.save();
      ctx.translate(clm.x, clm.y);
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 2 * sc, 9 * sc, 4 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.35 + openAmt * 0.55).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(0, 0, (2.6 + openAmt * 1.4) * sc, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.rotate(-0.18 - openAmt * 0.36);
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath(); ctx.ellipse(0, -2 * sc, 9 * sc, 4 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
    } else if (currentVenue === 'venice') {
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.13, 2);
      const cdl = uv2s(0.861, 0.648);
      drawFlickeringCandleFlame(ctx, cdl.x, cdl.y, nowMs, 1.3, 0.92 * sc);
    } else if (currentVenue === 'fishing') {
      //Stone hearth smoke + warm lantern halos + drifting lake fireflies
      const grl = uv2s(0.098, 0.505);
      drawRisingSmokePuffs(ctx, grl.x, grl.y, nowMs, 0.8, 0.95 * sc, '226, 232, 240', 0.34);
      const ffCount = Date.now() < fishingFireflyBoostUntil ? 22 : 11;
      for (let f = 0; f < ffCount; f++) {
        const fu = 0.52 + ((f * 0.043) % 0.43) + Math.sin(nowMs * 0.0016 + f) * 0.018;
        const fv = 0.48 + ((f * 0.039) % 0.38) + Math.cos(nowMs * 0.0019 + f * 1.4) * 0.016;
        const fp = uv2s(fu, fv);
        const tw = (Math.sin(nowMs * 0.006 + f * 1.7) + 1) * 0.5;
        ctx.fillStyle = `rgba(190, 242, 100, ${(0.25 + tw * 0.70).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(fp.x, fp.y, 1.8 + tw * 1.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'kart') {
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.11, 2);
      const sbT = ((nowMs * 0.000016) % 1);
      const sbP = uv2s(0.45 + sbT * 0.26, 0.225);
      drawDistantSailboat(ctx, sbP.x, sbP.y, 0.78 * sc, 1, nowMs);
    } else if (currentVenue === 'cablecar') {
      drawSubtleSkyClouds(ctx, roomRect, nowMs, 0.32, 0.46, 3, 'rgba(255, 255, 255, 0.14)');
      drawSoaringSeaBirds(ctx, roomRect, nowMs, 0.16, 2);
    } else if (currentVenue === 'cooking') {
      const hth = uv2s(0.695, 0.435);
      drawFlickeringCandleFlame(ctx, hth.x, hth.y, nowMs, 0.5, 1.35 * sc);
      const bf = uv2s(0.56 + Math.sin(nowMs * 0.0012) * 0.035, 0.28 + Math.cos(nowMs * 0.0016) * 0.02);
      drawCelFlutterButterfly(ctx, bf.x, bf.y, 5.2 * sc, '#fef08a', '#ca8a04', nowMs, 0.7);
    } else if (currentVenue === 'pottery') {
      const kln = uv2s(0.718, 0.448);
      drawFlickeringCandleFlame(ctx, kln.x, kln.y, nowMs, 1.1, 1.45 * sc);
      for (let m = 0; m < 7; m++) {
        const ph = ((nowMs * 0.0002 + m * 0.142) % 1);
        const mp = uv2s(0.36 + (m % 4) * 0.06, 0.68 - ph * 0.28);
        ctx.fillStyle = `rgba(254, 249, 195, ${(Math.sin(ph * Math.PI) * 0.36).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(mp.x, mp.y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (currentVenue === 'xmastree') {
      // Curling white winter chimney smoke from 4 fairytale roofs + crackling iron fire brazier + steaming cocoa mugs!
      [[0.130, 0.262], [0.270, 0.320], [0.732, 0.318], [0.885, 0.230]].forEach(([cu, cv], idx) => {
        const cp = uv2s(cu, cv);
        drawRisingSmokePuffs(ctx, cp.x, cp.y, nowMs, idx * 1.4, 0.95 * sc, '226, 232, 240', 0.30);
      });
      const brz = uv2s(0.916, 0.760);
      drawFlickeringCandleFlame(ctx, brz.x, brz.y, nowMs, 0.9, 1.65 * sc);
      const coc1 = uv2s(0.858, 0.734);
      const coc2 = uv2s(0.876, 0.734);
      drawRisingSmokePuffs(ctx, coc1.x, coc1.y, nowMs, 0.3, 0.55 * sc, '255, 255, 255', 0.38);
      drawRisingSmokePuffs(ctx, coc2.x, coc2.y, nowMs, 1.8, 0.55 * sc, '255, 255, 255', 0.38);
    }
  }

  function drawVenueWorldUnderCharacters(ctx, roomRect, nowMs) {
    const def = getDef();
    const bgImg = getImg(def.img);

    if (isImgReady(bgImg)) {
      // Lightweight zero-blur drop frame (eliminates expensive 32px Gaussian blur over 1.4M pixels!)
      ctx.fillStyle = 'rgba(8, 12, 24, 0.24)';
      ctx.fillRect(roomRect.x + 4, roomRect.y + 8, roomRect.w, roomRect.h);
      ctx.drawImage(bgImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      drawUniversalSubtleMapLife(ctx, roomRect, bgImg, nowMs);
    }

    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    // 1. PLAZA
    if (currentVenue === 'plaza') {
      const topNozzle = uv2s(0.500, 0.258);
      const midTier = uv2s(0.500, 0.340);
      const basin = uv2s(0.500, 0.425);

      ctx.save();
      for (let i = 0; i < 5; i++) {
        const t = ((nowMs * 0.0014 + i * 0.2) % 1);
        const rx = (roomRect.w * 0.025) + t * (roomRect.w * 0.068);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.6})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(basin.x, basin.y + roomRect.h * 0.01, rx, rx * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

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

        const dropX = midTier.x + side * roomRect.w * 0.042;
        const dropY = midTier.y + flow * (basin.y - midTier.y);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath(); ctx.arc(dropX, dropY, 2.3, 0, Math.PI * 2); ctx.fill();
      });

      // Tossed golden birdseeds on Plaza cobbles!
      plazaSeeds.forEach(sd => {
        const sp = uv2s(sd.u, sd.v);
        ctx.fillStyle = '#fde047';
        [-6, 0, 5, -3, 7].forEach((ox, oi) => {
          ctx.beginPath(); ctx.arc(sp.x + ox, sp.y + (oi % 2) * 3, 1.9, 0, Math.PI * 2); ctx.fill();
        });
      });

      // High-Detail Studio-Illustrated White Plaza Doves (4-Frame Animated Perch/Peck/Wing-Beat!)
      const dIdle = getImg('assets/bird_dove_idle.png');
      const dPeck = getImg('assets/bird_dove_peck.png');
      const dFly1 = getImg('assets/bird_dove_fly1.png');
      const dFly2 = getImg('assets/bird_dove_fly2.png');

      plazaDoves.forEach(dv => {
        const dp = uv2s(dv.u, dv.v);
        // Smooth parabolic takeoff climb & landing flare (zero 1-frame vertical snap!)
        const flyProg = dv.flying ? Math.max(0, Math.min(1, 1 - dv.flyTimer / Math.max(0.4, dv.flyDur || 2.6))) : 0;
        const flyArc = dv.flying ? Math.sin(flyProg * Math.PI) : 0;
        const lift = dv.flying
          ? (flyArc * 32 + Math.sin(dv.wingPhase * 0.5) * 4 * flyArc)
          : Math.abs(Math.sin(dv.hopPhase)) * (dv.pecking ? 0.5 : 2.2);
        let spr = dIdle;
        if (dv.flying) {
          spr = Math.sin(dv.wingPhase) >= 0 ? dFly1 : dFly2;
        } else if (dv.pecking) {
          spr = (Math.sin(nowMs * 0.011 + dv.phase) > -0.2 && isImgReady(dPeck)) ? dPeck : dIdle;
        }

        const bw = roomRect.w * (0.030 + flyArc * 0.006);
        const bh = isImgReady(spr) ? bw * (spr.naturalHeight / spr.naturalWidth) : bw;
        // Raw bird sprites natively face 3/4 LEFT: flipX = -1 when moving/facing RIGHT (dv.dir === 1)
        const flipX = dv.dir === 1 ? -1 : 1;
        const bankPitch = dv.flying ? (flyProg < 0.35 ? 0.14 : (flyProg > 0.72 ? -0.10 : 0.03)) : 0;

        // Realistic ground shadow that shrinks & softens proportionally to altitude
        const shScale = Math.max(0.55, 1 - lift / 78);
        ctx.fillStyle = `rgba(15, 23, 42, ${(0.22 * shScale).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y + 1, bw * 0.34 * shScale, bw * 0.12 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isImgReady(spr)) {
          ctx.save();
          ctx.translate(dp.x, dp.y - lift);
          ctx.scale(flipX, 1);
          ctx.rotate(bankPitch);
          ctx.drawImage(spr, -bw * 0.5, -bh * 0.88, bw, bh);
          ctx.restore();
        }
      });

      // Soaring Pastel Sky-Blue Songbirds across Upper Plaza!
      const bFly1 = getImg('assets/bird_blue_fly1.png');
      const bFly2 = getImg('assets/bird_blue_fly2.png');
      if (isImgReady(bFly1) && isImgReady(bFly2)) {
        plazaBluebirds.forEach(bb => {
          const bp = uv2s(bb.u, bb.v);
          const spr = Math.sin(bb.wingPhase) >= 0 ? bFly1 : bFly2;
          const bw = roomRect.w * 0.028;
          const bh = bw * (spr.naturalHeight / spr.naturalWidth);
          const flipX = bb.speedU > 0 ? -1 : 1;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
          ctx.beginPath(); ctx.ellipse(bp.x, bp.y + roomRect.h * 0.07, bw * 0.26, bw * 0.09, 0, 0, Math.PI * 2); ctx.fill();

          ctx.save();
          ctx.translate(bp.x, bp.y);
          ctx.scale(flipX, 1);
          ctx.drawImage(spr, -bw * 0.5, -bh * 0.5, bw, bh);
          ctx.restore();
        });
      }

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

      def.hotspots.forEach(sp => {
        if (!sp.badge) return;
        const p = uv2s(sp.hitU, sp.hitV);
        drawMaplePortalColumn(ctx, p.x, p.y, roomRect, sp, nowMs, 0.72);
      });
    }

    // 2. AMUSEMENT PARK: 5 Studio-Grade Illustrated Rides!
    if (currentVenue === 'amusement') {
      drawSkyHotAirBalloon(ctx, roomRect);
      drawRotatingFerrisWheel(ctx, roomRect, nowMs);
      drawAnimatedCarousel(ctx, roomRect);
      drawSwingingVikingRide(ctx, roomRect);
      drawSpinningTeacupsRide(ctx, roomRect);
    }

    // 3. AQUARIUM: 12 Marine Species + Snorkel Underwater Divers Clipped inside 5 Glass Panes!
    if (currentVenue === 'aquarium') {
      drawLivingAquariumTank(ctx, roomRect, nowMs);
      const diveEntry = uv2s(0.145, 0.642);
      drawInteractiveGlint(ctx, diveEntry.x, diveEntry.y, nowMs, '#7dd3fc');
    }

    // 4. SAFARI & HEALING ZOO: 6 Living Animated Animals Across 3 Scenic Habitats!
    if (currentVenue === 'zoo') {
      drawLivingZooHabitats(ctx, roomRect, nowMs);
    }

    // 4B. LUXURY SKY HOTEL, RESORT POOL, SUNSET BEACH, STARLIT ONSEN & GLAMPING!
    if (currentVenue === 'hotel') {
      drawHotelSuiteAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'pool') {
      drawResortPoolAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'beach') {
      drawBeachSunsetAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'onsen') {
      drawOnsenRyokanAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'camping') {
      drawCampingGlampingAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'cinema') {
      drawRooftopCinemaAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'nightmarket') {
      drawNightMarketAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'yacht') {
      drawSunsetYachtAmbience(ctx, roomRect, nowMs);
    }

    // 5. ICE RINK
    if (currentVenue === 'rink') {
      ctx.save();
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

      for (let s = 0; s < 3; s++) {
        const ph = ((nowMs * 0.0008 + s * 0.33) % 1);
        const stP = uv2s(0.295 + s * 0.025, 0.23 - ph * 0.045);
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - ph) * 0.45})`;
        ctx.beginPath(); ctx.arc(stP.x + Math.sin(ph * 6) * 4, stP.y, 3 + ph * 4, 0, Math.PI * 2); ctx.fill();
      }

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

      if (starGame.active) {
        const gemR = Math.max(9.5, roomRect.h * 0.019);
        starGame.stars.forEach((st, idx) => {
          const sp = uv2s(st.u, st.v);
          const bob = Math.sin(nowMs * 0.006 + idx) * 5;
          ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
          ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 8, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          drawCelStarCrystal(ctx, sp.x, sp.y + bob, gemR, idx % 3, nowMs);
        });
      }
      ctx.restore();
    }

    // 6. LAKE PARK
    if (currentVenue === 'park') {
      ctx.save();
      for (let g = 0; g < 10; g++) {
        const gu = 0.52 + ((g * 0.047) % 0.42);
        const gv = 0.06 + ((g * 0.031) % 0.19);
        const gp = uv2s(gu, gv);
        const tw = (Math.sin(nowMs * 0.004 + g * 1.7) + 1) * 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${(tw * 0.75).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 6 * tw, 1.8 * tw, 0, 0, Math.PI * 2); ctx.fill();
      }

      lakeRipples.forEach(rp => {
        const t = (nowMs - rp.bornAt) / 1600;
        const p = uv2s(rp.u, rp.v);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.75})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 6 + t * 28, 3 + t * 12, 0, 0, Math.PI * 2); ctx.stroke();
      });

      // Studio-Illustrated White Swan & Mallard Duck Family on the Turquoise Lake!
      const swanImg = getImg('assets/bird_swan.png');
      if (isImgReady(swanImg)) {
        const sp = uv2s(parkSwans.u, parkSwans.v);
        const sw = roomRect.w * 0.044;
        const sh = sw * (swanImg.naturalHeight / swanImg.naturalWidth);
        const sBob = Math.sin(nowMs * 0.003) * 1.8;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y + 4); ctx.lineTo(sp.x - parkSwans.dir * 24, sp.y - 3);
        ctx.moveTo(sp.x, sp.y + 4); ctx.lineTo(sp.x - parkSwans.dir * 24, sp.y + 9);
        ctx.stroke();

        const sFlip = Math.abs(parkSwans.flipSmooth || 1) < 0.2 ? (parkSwans.dir === 1 ? -0.2 : 0.2) : (parkSwans.flipSmooth ?? (parkSwans.dir === 1 ? -1 : 1));
        ctx.save();
        ctx.translate(sp.x, sp.y + sBob);
        ctx.scale(sFlip, 1);
        ctx.rotate(Math.sin(nowMs * 0.0024) * 0.03);
        ctx.drawImage(swanImg, -sw * 0.5, -sh * 0.72, sw, sh);
        ctx.restore();
      }

      const dp = uv2s(parkDucks.u, parkDucks.v);
      const duckImg = getImg('assets/bird_duck.png');
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dp.x, dp.y + 4); ctx.lineTo(dp.x - parkDucks.dir * 22, dp.y - 3);
      ctx.moveTo(dp.x, dp.y + 4); ctx.lineTo(dp.x - parkDucks.dir * 22, dp.y + 10);
      ctx.stroke();

      // 2 Cute Trailing Baby Ducklings Paddling in Mother Duck's V-Wake!
      for (let k = 1; k <= 2; k++) {
        const trNode = parkDucks.trail?.[Math.min((parkDucks.trail?.length || 1) - 1, k * 4)];
        const bu = trNode ? trNode.u : (parkDucks.u - parkDucks.dir * 0.022 * k);
        const bv = (trNode ? trNode.v : parkDucks.v) + (k === 1 ? 0.007 : -0.005);
        const bDir = trNode ? trNode.dir : parkDucks.dir;
        const bp = uv2s(bu, bv);
        const bBob = Math.sin(nowMs * 0.0068 + k * 1.9) * 1.6;
        const r = Math.max(4.5, roomRect.w * 0.0062);

        ctx.save();
        ctx.translate(bp.x, bp.y + bBob);
        ctx.scale(bDir === 1 ? -1 : 1, 1);
        ctx.rotate(Math.sin(nowMs * 0.009 + k) * 0.07);
        // Fluffy golden-yellow duckling body, head & tiny orange bill
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-r * 0.65, -r * 0.68, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(-r * 1.22, -r * 0.62, r * 0.34, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(-r * 0.80, -r * 0.76, 1.0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (isImgReady(duckImg)) {
        const dw = roomRect.w * 0.046;
        const dh = dw * (duckImg.naturalHeight / duckImg.naturalWidth);
        const dBob = Math.sin(nowMs * 0.0042 + 1.1) * 1.8;
        const dFlip = Math.abs(parkDucks.flipSmooth || 1) < 0.2 ? (parkDucks.dir === 1 ? -0.2 : 0.2) : (parkDucks.flipSmooth ?? (parkDucks.dir === 1 ? -1 : 1));
        ctx.save();
        ctx.translate(dp.x, dp.y + dBob);
        ctx.scale(dFlip, 1);
        ctx.rotate(Math.sin(nowMs * 0.0055) * 0.04);
        ctx.drawImage(duckImg, -dw * 0.5, -dh * 0.72, dw, dh);
        ctx.restore();
      }
      ctx.restore();
    }

    // 7. CAFE & BOARD-GAME CAFE
    if (currentVenue === 'cafe') {
      ctx.save();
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

      for (let s = 0; s < 2; s++) {
        const ph = ((nowMs * 0.001 + s * 0.5) % 1);
        const ep = uv2s(0.265, 0.22 - ph * 0.04);
        ctx.fillStyle = `rgba(255,255,255,${(1 - ph) * 0.5})`;
        ctx.beginPath(); ctx.arc(ep.x + Math.sin(ph * 6) * 3, ep.y, 2.5 + ph * 3, 0, Math.PI * 2); ctx.fill();
      }

      if (cafeTableOrders.length) {
        const sc = Math.max(0.85, roomRect.h / 720);
        cafeTableOrders.forEach(ord => {
          const op = uv2s(ord.u, ord.v);
          drawCelTableFeast(ctx, op.x, op.y, sc, 'cafe');
        });
      }
      ctx.restore();
    }

    if (currentVenue === 'boardcafe') {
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

    // 8. TEN BRAND-NEW V21 STUDIO DATE VENUES AMBIENCE & LIVING CREATURES!
    if (currentVenue === 'botanical') {
      drawBotanicalConservatoryAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'observatory') {
      drawObservatoryAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'ski') {
      drawAuroraSkiResortAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'chalet') {
      drawChaletBookCafeAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'artmuseum') {
      drawArtMuseumAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'catcafe') {
      drawCatCafeAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'arcadehall') {
      drawArcadeHallAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'skyrestaurant') {
      drawSkyRestaurantAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'santorini') {
      drawSantoriniAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'underwatercafe') {
      drawUnderwaterDomeAmbience(ctx, roomRect, nowMs);
    }

    // 9. TEN BRAND-NEW V23 STUDIO DATE VENUES AMBIENCE & LIVING CREATURES (37 TOTAL MAPS!)
    if (currentVenue === 'ranch') {
      drawAlpineRanchAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'bamboo') {
      drawBambooGroveAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'igloo') {
      drawAuroraIglooAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'santa') {
      drawSantaMarketAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'perfume') {
      drawPerfumeAtelierAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'karaoke') {
      drawNeonKaraokeAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'hangang') {
      drawHangangParkAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'witchcastle') {
      drawWitchCastleAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'maldives') {
      drawMaldivesBungalowAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'cruise') {
      drawRoyalCruiseAmbience(ctx, roomRect, nowMs);
    }

    // 10. SIX BRAND-NEW V25 INTERACTIVE PROGRAM VENUES + UNIVERSAL 5-MAP BOAT ENGINE (43 TOTAL MAPS!)
    if (currentVenue === 'venice') {
      drawVeniceCanalAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'fishing') {
      drawFishingLakeAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'kart') {
      drawKartCircuitAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'cablecar') {
      drawCableCarSkywalkAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'cooking') {
      drawCookingStudioAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'pottery') {
      drawPotteryAtelierAmbience(ctx, roomRect, nowMs);
    }
    if (currentVenue === 'xmastree') {
      drawGrandXmasTreeSquareAmbience(ctx, roomRect, nowMs);
    }
    if (BOAT_CONFIGS[currentVenue]) {
      drawCoupleBoatOnWater(ctx, roomRect, nowMs);
    }

    // Draw MapleStory Glowing Light-Column Edge Portals in All 42 Field Date Venues!
    if (currentVenue !== 'plaza' && currentVenue !== 'home') {
      (def.hotspots || []).forEach(sp => {
        if (!sp.portalTo) return;
        const p = uv2s(sp.hitU, sp.hitV);
        drawMaplePortalColumn(ctx, p.x, p.y, roomRect, sp, nowMs, 1.0);
      });
    }
  }

  // Pre-baked Volumetric Gaussian-Feathered MapleStory Portal Beam Textures (Zero sharp trapezoid edges!)
  const portalBeamCache = { hub: null, field: null };
  function getPortalBeamSprite(isHub) {
    const key = isHub ? 'hub' : 'field';
    if (portalBeamCache[key]) return portalBeamCache[key];
    if (typeof document === 'undefined' || !document.createElement) return null;
    const w = 128, h = 192;
    const cvs = document.createElement('canvas');
    cvs.width = w;
    cvs.height = h;
    const bCtx = cvs.getContext('2d');
    if (!bCtx || typeof bCtx.createImageData !== 'function') return null;
    const imgData = bCtx.createImageData(w, h);
    const d = imgData.data;

    for (let y = 0; y < h; y++) {
      const v = 1 - y / (h - 1); // 0 at pedestal base -> 1 at top fade
      const halfW = 0.84 - v * 0.24;
      const vFade = Math.pow(1 - v, 1.32) * Math.min(1, v * 15 + 0.24);
      for (let x = 0; x < w; x++) {
        const u = (x / (w - 1)) * 2 - 1;
        const nu = Math.abs(u) / halfW;
        if (nu >= 1) continue;
        const bell = Math.pow(Math.cos(nu * Math.PI * 0.5), 2.15);
        const curtain = 0.62 + 0.38 * Math.pow(Math.sin(nu * Math.PI), 1.5) + 0.48 * Math.exp(-nu * nu * 9.5);
        const intensity = Math.min(1, bell * curtain * vFade * 0.92);
        if (intensity <= 0.003) continue;

        const coreMix = Math.exp(-nu * nu * 5.5) * (1 - v * 0.45);
        let r, g, b;
        if (isHub) {
          // Royal Sanctuary Gold -> Warm Amber -> Ivory Core
          r = Math.round(248 + 7 * coreMix);
          g = Math.round(176 + 72 * coreMix - v * 18);
          b = Math.round(48 + 168 * coreMix);
        } else {
          // Arcane Sky-Cyan -> Twilight Violet -> Ice-White Core
          r = Math.round(68 + 104 * v + 145 * coreMix);
          g = Math.round(192 - 64 * v + 63 * coreMix);
          b = Math.round(252 + 3 * coreMix);
        }
        const idx = (y * w + x) * 4;
        d[idx]     = Math.min(255, Math.max(0, r));
        d[idx + 1] = Math.min(255, Math.max(0, g));
        d[idx + 2] = Math.min(255, Math.max(0, b));
        d[idx + 3] = Math.min(255, Math.round(intensity * 235));
      }
    }
    bCtx.putImageData(imgData, 0, 0);
    portalBeamCache[key] = cvs;
    return cvs;
  }

  function drawFourPointStar(ctx, x, y, r, color, alpha = 1) {
    if (alpha <= 0.01 || r <= 0.3) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.26;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : inner;
      const sx = x + Math.cos(ang) * rad;
      const sy = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPortalNameplate(ctx, x, y, text, isHubDest, isActive) {
    ctx.save();
    const fontSize = isActive ? 11.5 : 10.5;
    ctx.font = `800 ${fontSize}px "Pretendard Variable", Pretendard, sans-serif`;
    const tw = ctx.measureText(text).width;
    const padX = isActive ? 13 : 10;
    const bw = tw + padX * 2;
    const bh = fontSize + 11;
    const left = x - bw * 0.5;
    const top = y - bh * 0.5;

    // Soft drop shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.roundRect(left, top + 2, bw, bh, bh * 0.5);
    ctx.fill();

    // Nexon Dark-Crystal Glass Body
    const bgG = ctx.createLinearGradient(0, top, 0, top + bh);
    if (isActive) {
      bgG.addColorStop(0, isHubDest ? 'rgba(161, 98, 7, 0.96)' : 'rgba(3, 105, 161, 0.96)');
      bgG.addColorStop(1, isHubDest ? 'rgba(113, 63, 18, 0.96)' : 'rgba(15, 23, 42, 0.96)');
    } else {
      bgG.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
      bgG.addColorStop(1, 'rgba(7, 11, 22, 0.92)');
    }
    ctx.fillStyle = bgG;
    ctx.beginPath();
    ctx.roundRect(left, top, bw, bh, bh * 0.5);
    ctx.fill();

    // Crisp Metallic Gold / Sky-Crystal Bevel Frame
    ctx.strokeStyle = isHubDest
      ? (isActive ? '#fef08a' : 'rgba(250, 204, 21, 0.72)')
      : (isActive ? '#bae6fd' : 'rgba(125, 211, 252, 0.68)');
    ctx.lineWidth = isActive ? 1.5 : 1.15;
    ctx.stroke();

    // Top inner glass specular hairline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(left + bh * 0.45, top + 1.5);
    ctx.lineTo(left + bw - bh * 0.45, top + 1.5);
    ctx.stroke();

    // Decorative side diamond finials when hovered or near
    if (isActive) {
      const gemCol = isHubDest ? '#fde047' : '#7dd3fc';
      drawFourPointStar(ctx, left - 4, y, 4.2, gemCol, 0.95);
      drawFourPointStar(ctx, left + bw + 4, y, 4.2, gemCol, 0.95);
    }

    ctx.fillStyle = isActive ? '#ffffff' : (isHubDest ? '#fef9c3' : '#f0f9ff');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawMaplePortalColumn(ctx, px, py, roomRect, sp, nowMs, sizeMult = 1.0) {
    const myRole = bridge?.getMyRole?.();
    const me = myRole ? bridge?.getCharacters?.()?.[myRole] : null;
    const dist = (me && me.inRoom) ? Math.hypot(me.u - sp.hitU, me.v - sp.hitV) : 1;
    const hoveredId = bridge?.getHoveredHotspot?.()?.id || '';
    const isHovered = hoveredId === sp.id || (sp.id === 'home_door_portal' && hoveredId === 'middle_door');
    const isNear = dist < 0.095;
    const isActive = isNear || isHovered;
    const charge = (portalPushState.spotId === sp.id) ? portalPushState.charge : 0;

    const isHubDest = sp.portalTo === 'home' || sp.portalTo === 'plaza';
    const baseRx = Math.max(19, roomRect.w * 0.026 * sizeMult) * (isActive ? 1.12 : 1.0);
    const baseRy = baseRx * 0.41;
    const beamH = Math.max(54, roomRect.h * 0.112 * sizeMult) * (isActive ? 1.14 : 1.0);
    const phase = sp.hitU * 11 + sp.hitV * 7;
    const pulse = 0.82 + Math.sin(nowMs * 0.0042 + phase) * 0.18;

    ctx.save();

    // 1. Soft Ground Bounce-Light Halo under the Arcane Pedestal
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const haloR = baseRx * 1.65;
    const haloG = ctx.createRadialGradient(px, py, 2, px, py, haloR);
    if (isHubDest) {
      haloG.addColorStop(0, `rgba(253, 224, 71, ${(0.34 * pulse).toFixed(2)})`);
      haloG.addColorStop(0.55, `rgba(245, 158, 11, ${(0.14 * pulse).toFixed(2)})`);
      haloG.addColorStop(1, 'rgba(245, 158, 11, 0)');
    } else {
      haloG.addColorStop(0, `rgba(56, 189, 248, ${(0.36 * pulse).toFixed(2)})`);
      haloG.addColorStop(0.55, `rgba(168, 85, 247, ${(0.14 * pulse).toFixed(2)})`);
      haloG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = haloG;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, 0.45);
    ctx.beginPath(); ctx.arc(0, 0, haloR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();

    // 2. Studio-Illustrated Carved Marble & Brushed-Gold Arcane Portal Pedestal!
    const pedImg = getImg(ASSET_PORTAL_PEDESTAL);
    if (isImgReady(pedImg)) {
      const pedW = baseRx * 2.28;
      const pedH = pedW * (pedImg.naturalHeight / pedImg.naturalWidth);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(px, py + pedH * 0.08, pedW * 0.46, pedH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(pedImg, px - pedW * 0.5, py - pedH * 0.52, pedW, pedH);
    } else {
      ctx.strokeStyle = isHubDest ? 'rgba(254, 240, 138, 0.90)' : 'rgba(125, 211, 252, 0.90)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(px, py, baseRx, baseRy, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Inner Rune Core Glow on Pedestal
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = isHubDest
      ? `rgba(254, 240, 138, ${(0.34 * pulse).toFixed(2)})`
      : `rgba(125, 211, 252, ${(0.34 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(px, py - 1, baseRx * 0.56, baseRy * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Back Half of 3D Helical Rising Energy Ribbon (passes behind volumetric beam)
    const drawHelixPass = (frontPass) => {
      const ribbonCol = isHubDest ? '254, 240, 138' : '165, 243, 252';
      for (let s = 0; s < 2; s++) {
        const baseRot = -nowMs * 0.0034 + phase + s * Math.PI;
        for (let seg = 0; seg < 12; seg++) {
          const t0 = seg / 12;
          const t1 = (seg + 1) / 12;
          const a0 = baseRot + t0 * Math.PI * 2.3;
          const a1 = baseRot + t1 * Math.PI * 2.3;
          const zMid = Math.sin((a0 + a1) * 0.5);
          if (frontPass ? (zMid < 0) : (zMid >= 0)) continue;
          const r0 = baseRx * (0.76 - t0 * 0.24);
          const r1 = baseRx * (0.76 - t1 * 0.24);
          const x0 = px + Math.cos(a0) * r0;
          const y0 = py - t0 * beamH * 0.86 + Math.sin(a0) * baseRy * 0.52;
          const x1 = px + Math.cos(a1) * r1;
          const y1 = py - t1 * beamH * 0.86 + Math.sin(a1) * baseRy * 0.52;
          const segAlpha = (1 - t0) * (frontPass ? 0.62 : 0.28) * pulse;
          ctx.strokeStyle = `rgba(${ribbonCol}, ${segAlpha.toFixed(3)})`;
          ctx.lineWidth = (frontPass ? 2.1 : 1.4) * (1 - t0 * 0.35);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
    };
    drawHelixPass(false);

    // 4. Feathered Volumetric Light Curtain (Offscreen Gaussian-Feathered Sprite — Zero Sharp Edges!)
    const beamSprite = getPortalBeamSprite(isHubDest);
    if (beamSprite) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const bw = baseRx * 2.35;
      ctx.globalAlpha = Math.min(1, (isActive ? 0.96 : 0.82) * pulse);
      ctx.drawImage(beamSprite, px - bw * 0.5, py - beamH, bw, beamH + baseRy * 0.45);
      // Secondary breathing inner aurora core filament
      const innerW = bw * (0.54 + Math.sin(nowMs * 0.0062 + phase) * 0.08);
      ctx.globalAlpha = Math.min(1, (isActive ? 0.65 : 0.45) * pulse);
      ctx.drawImage(beamSprite, px - innerW * 0.5, py - beamH * 0.92, innerW, beamH * 0.92 + baseRy * 0.3);
      ctx.restore();
    }

    // 5. Front Half of 3D Helical Rising Energy Ribbon + Crisp 4-Point Diamond Star Flares!
    drawHelixPass(true);

    const starCol = isHubDest ? '#fef9c3' : '#e0f2fe';
    for (let m = 0; m < 4; m++) {
      const ph = ((nowMs * 0.00095 + m * 0.25 + sp.hitU) % 1);
      const ang = ph * Math.PI * 2.4 + m * 1.7;
      const mx = px + Math.cos(ang) * baseRx * (0.64 - ph * 0.22);
      const my = py - 4 - ph * (beamH * 0.84);
      const twinkle = Math.sin(ph * Math.PI) * (0.65 + 0.35 * Math.sin(nowMs * 0.012 + m * 2));
      drawFourPointStar(ctx, mx, my, (isActive ? 5.2 : 4.2) * (1 - ph * 0.3), starCol, twinkle);
    }

    // 6. WASD Walk-Through Charge Progress Ring
    if (charge > 0.04) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(px, py, baseRx * 1.18, baseRy * 1.18, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * charge);
      ctx.stroke();
    }

    // 7. Ornate Nexon RPG Crystal Nameplate above Portal Column (with smart distance focus in 16-portal Plaza!)
    if (sp.badge) {
      const bob = Math.sin(nowMs * 0.0038 + phase) * 2.5;
      const labelText = isNear ? `${sp.badge} [E]` : sp.badge;
      const plateFocusAlpha = (currentVenue === 'plaza' && !isActive && !isHubDest && dist > 0.18)
        ? Math.max(0.72, 1 - (dist - 0.18) * 0.55)
        : 1.0;
      ctx.save();
      ctx.globalAlpha *= plateFocusAlpha;
      drawPortalNameplate(ctx, px, py - beamH * 0.78 + bob, labelText, isHubDest, isActive);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCelMelodyNote(ctx, x, y, r, color = '#fde047', alpha = 0.9) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.strokeStyle = '#451a03';
    ctx.fillStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, r * 0.42, r * 0.38, r * 0.26, -0.35, 0, Math.PI * 2);
    ctx.ellipse(r * 0.45, r * 0.24, r * 0.38, r * 0.26, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.04, r * 0.32);
    ctx.lineTo(-r * 0.04, -r * 0.62);
    ctx.lineTo(r * 0.74, -r * 0.78);
    ctx.lineTo(r * 0.74, r * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  function drawBotanicalConservatoryAmbience(ctx, roomRect, nowMs) {
    initBotanicalButterflies();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Warm Swaying Glass-Dome Sunbeams
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let b = 0; b < 3; b++) {
      const topP = uv2s(0.32 + b * 0.20, 0.02);
      const sway = Math.sin(nowMs * 0.0009 + b * 1.4) * 26;
      const botP = uv2s(0.22 + b * 0.22, 0.86);
      const sg = ctx.createLinearGradient(topP.x, topP.y, botP.x, botP.y);
      sg.addColorStop(0, 'rgba(254, 249, 195, 0.16)');
      sg.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(topP.x - 28, topP.y);
      ctx.lineTo(topP.x + 42, topP.y);
      ctx.lineTo(botP.x + 76 + sway, botP.y);
      ctx.lineTo(botP.x - 44 + sway, botP.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 2. Crystal 3-Tier Marble Fountain Sparkling Water Streams & Ripples (0.605, 0.295..0.505)
    const topSpout = uv2s(0.603, 0.278);
    const midBowl = uv2s(0.603, 0.375);
    const basin = uv2s(0.605, 0.505);
    for (let i = 0; i < 4; i++) {
      const t = ((nowMs * 0.0014 + i * 0.25) % 1);
      const rx = roomRect.w * (0.024 + t * 0.068);
      ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - t) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(basin.x, basin.y, rx, rx * 0.30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.lineWidth = 1.6;
    [-1, -0.45, 0.45, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(topSpout.x, topSpout.y);
      ctx.quadraticCurveTo(topSpout.x + side * roomRect.w * 0.018, topSpout.y - 10, midBowl.x + side * roomRect.w * 0.026, midBowl.y);
      ctx.stroke();
    });

    // 3. Herbal Tea & Berry Cake Platter on Garden Wrought-Iron Table
    if (Date.now() < botTableTeaUntil) {
      const tp = uv2s(0.802, 0.715);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), 'cafe');
    }

    // 4. 8 Fluttering Cel-Shaded Pastel Morpho & Golden Butterflies
    botanicalButterflies.forEach(bf => {
      const p = uv2s(bf.u, bf.v);
      const flap = 0.28 + Math.abs(Math.sin(nowMs * 0.020 + bf.phase)) * 0.85;
      const r = Math.max(6.5, roomRect.h * 0.011);
      ctx.save();
      ctx.translate(p.x, p.y + Math.sin(nowMs * 0.005 + bf.phase) * 4);
      ctx.rotate(Math.sin(nowMs * 0.003 + bf.phase) * 0.22);

      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.2);
      g.addColorStop(0, bf.col.glow);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();

      [-1, 1].forEach(side => {
        ctx.save();
        ctx.scale(side * flap, 1);
        ctx.fillStyle = bf.col.wing;
        ctx.strokeStyle = bf.col.edge;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(r * 0.55, -r * 0.28, r * 0.62, r * 0.44, -0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(r * 0.45, r * 0.34, r * 0.46, r * 0.34, 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    });

    ctx.restore();
  }

  function drawObservatoryAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Twinkling Milky Way Diamond Stars & Shooting Stars across Open Sky Arches
    for (let i = 0; i < 16; i++) {
      const su = 0.14 + ((i * 0.056) % 0.72);
      const sv = 0.06 + ((i * 0.037) % 0.22);
      const sp = uv2s(su, sv);
      const tw = (Math.sin(nowMs * 0.0038 + i * 1.7) + 1) * 0.5;
      drawFourPointStar(ctx, sp.x, sp.y, 2.4 + tw * 2.6, i % 2 === 0 ? '#fef9c3' : '#bae6fd', 0.35 + tw * 0.60);
    }

    campShootingStars.forEach(st => {
      const t = Math.min(1, (nowMs - st.bornAt) / st.duration);
      const hp = uv2s(st.u0 + st.du * t, st.v0 + st.dv * t);
      const tp = uv2s(st.u0 + st.du * Math.max(0, t - 0.22), st.v0 + st.dv * Math.max(0, t - 0.22));
      const grad = ctx.createLinearGradient(tp.x, tp.y, hp.x, hp.y);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, `rgba(254, 240, 138, ${Math.sin(t * Math.PI).toFixed(2)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(hp.x, hp.y); ctx.stroke();
    });

    // 2. Rotating Celestial Golden Orbit Aura around Armillary Sphere (0.562, 0.398)
    const arm = uv2s(0.562, 0.395);
    const armActive = Date.now() < obsArmillaryUntil;
    const armR = roomRect.w * (armActive ? 0.068 : 0.055);
    ctx.save();
    ctx.translate(arm.x, arm.y);
    ctx.globalCompositeOperation = 'screen';
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.rotate(nowMs * (armActive ? 0.0026 : 0.0008) * (r === 0 ? 1 : -1.2) + r * 0.9);
      ctx.strokeStyle = armActive ? 'rgba(253, 224, 71, 0.72)' : 'rgba(253, 224, 71, 0.28)';
      ctx.lineWidth = armActive ? 2.0 : 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, armR, armR * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 3. Progressive Golden Couple Heart Constellation in the Twilight Sky!
    if (Date.now() < obsConstellationUntil) {
      const prog = Math.min(1, (Date.now() - obsConstellationStartedAt) / 1600);
      const heartPts = [
        [0.562, 0.248], [0.515, 0.198], [0.492, 0.145], [0.515, 0.102], [0.545, 0.112],
        [0.562, 0.142], [0.579, 0.112], [0.609, 0.102], [0.632, 0.145], [0.609, 0.198], [0.562, 0.248]
      ];
      const totalSegs = heartPts.length - 1;
      const litSegs = prog * totalSegs;

      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < totalSegs; i++) {
        if (i > litSegs) break;
        const p0 = uv2s(heartPts[i][0], heartPts[i][1]);
        const p1 = uv2s(heartPts[i + 1][0], heartPts[i + 1][1]);
        const segT = Math.min(1, litSegs - i);
        if (i === 0) ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p0.x + (p1.x - p0.x) * segT, p0.y + (p1.y - p0.y) * segT);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      heartPts.slice(0, -1).forEach(([hu, hv], idx) => {
        if (idx <= litSegs + 0.2) {
          const sp = uv2s(hu, hv);
          drawFourPointStar(ctx, sp.x, sp.y, 5.5 + Math.sin(nowMs * 0.008 + idx) * 1.5, '#fef08a', 0.95);
        }
      });

      if (prog >= 0.85) {
        const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
        const cp = uv2s(0.562, 0.278);
        drawBannerPill(ctx, cp.x, cp.y, `✨ ${names.girl} ♥ ${names.boy} 영원의 별자리`, 'rgba(88, 28, 135, 0.90)', 11.5);
      }
      ctx.restore();
    } else {
      const scopeTip = uv2s(0.320, 0.245);
      drawInteractiveGlint(ctx, scopeTip.x, scopeTip.y, nowMs, '#fde047');
    }

    ctx.restore();
  }

  function drawAuroraSkiResortAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const auroraBoost = Date.now() < skiAuroraBoostUntil;
    ctx.save();

    // 1. Live Undulating Emerald & Violet Aurora Borealis Curtains across Night Sky
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let c = 0; c < 3; c++) {
      const baseAlpha = (auroraBoost ? 0.30 : 0.14) - c * 0.03;
      const col = c === 1 ? `rgba(192, 132, 252, ${baseAlpha.toFixed(2)})` : `rgba(52, 211, 153, ${baseAlpha.toFixed(2)})`;
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const u = 0.06 + (s / 16) * 0.88;
        const v = 0.08 + c * 0.035 + Math.sin(s * 0.55 + nowMs * 0.0014 + c * 1.6) * 0.032;
        const p = uv2s(u, v);
        if (s === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      for (let s = 16; s >= 0; s--) {
        const u = 0.06 + (s / 16) * 0.88;
        const v = 0.17 + c * 0.035 + Math.sin(s * 0.55 + nowMs * 0.0014 + c * 1.6) * 0.032;
        const p = uv2s(u, v);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    }
    ctx.restore();

    // 2. Lodge Firepit Warm Hearth Glow & Rising Sparks (0.174, 0.595)
    const fire = uv2s(0.174, 0.595);
    const flk = 0.82 + Math.sin(nowMs * 0.016) * 0.18;
    const fg = ctx.createRadialGradient(fire.x, fire.y, 3, fire.x, fire.y, roomRect.w * 0.085);
    fg.addColorStop(0, `rgba(251, 146, 60, ${(0.36 * flk).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fire.x, fire.y, roomRect.w * 0.085, 0, Math.PI * 2); ctx.fill();

    for (let e = 0; e < 5; e++) {
      const ep = ((nowMs * 0.0012 + e * 0.2) % 1);
      ctx.fillStyle = `rgba(254, 240, 138, ${((1 - ep) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fire.x + Math.sin(ep * 7 + e) * 8, fire.y - 8 - ep * 28, 1.9 * (1 - ep * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Snowboard Carve Trails on Groomed Snow Slope
    iceTrails.forEach(tr => {
      const age = (nowMs - tr.bornAt) / 3400;
      const a = Math.max(0, (1 - age) * 0.68);
      const p1 = uv2s(tr.u1, tr.v1);
      const p2 = uv2s(tr.u2, tr.v2);
      ctx.strokeStyle = tr.role === 'girl' ? `rgba(244, 114, 182, ${a.toFixed(3)})` : `rgba(56, 189, 248, ${a.toFixed(3)})`;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });

    // 4. Animated Ascending/Descending Alpine Cable-Car Gondola + Seated Couple Riders!
    const gp = getSkiGondolaCablePoint(skiGondolaPhase);
    const cabAnchor = uv2s(gp.u, gp.v);
    const cabW = Math.max(36, roomRect.w * 0.052);
    const cabH = cabW * 0.92;
    const sway = Math.sin(nowMs * 0.0024) * 0.045;
    const girlInCab = skiGondolaRide.girl;
    const boyInCab = skiGondolaRide.boy;

    ctx.save();
    ctx.translate(cabAnchor.x, cabAnchor.y);
    ctx.rotate(sway);

    // Steel hanger arm & pulley wheel on cable
    drawCelSteelBeam(ctx, 0, 0, 0, cabH * 0.36, 3.2, '#94a3b8', '#e2e8f0');
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();

    const bodyTop = cabH * 0.34;
    // Cabin shell
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-cabW * 0.5, bodyTop, cabW, cabH, 10);
    ctx.fill();
    ctx.stroke();

    // Warm sunlit glass window + couple inside!
    ctx.save();
    ctx.fillStyle = (girlInCab || boyInCab) ? 'rgba(254, 243, 199, 0.85)' : 'rgba(186, 230, 253, 0.46)';
    ctx.beginPath();
    ctx.roundRect(-cabW * 0.40, bodyTop + cabH * 0.14, cabW * 0.80, cabH * 0.52, 6);
    ctx.fill();
    ctx.clip();
    if (girlInCab) drawRiderPortraitInBox(ctx, 'girl', boyInCab ? -cabW * 0.16 : 0, bodyTop + cabH * 0.46, cabH * 0.72, 'emote_love');
    if (boyInCab)  drawRiderPortraitInBox(ctx, 'boy',  girlInCab ? cabW * 0.16 : 0, bodyTop + cabH * 0.46, cabH * 0.72, 'emote_love');
    ctx.restore();

    // Lower pastel accent stripe & glass mullion
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-cabW * 0.46, bodyTop + cabH * 0.72, cabW * 0.92, cabH * 0.12);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, bodyTop + cabH * 0.14);
    ctx.lineTo(0, bodyTop + cabH * 0.66);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawChaletBookCafeAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Falling Snowflakes Clipped Strictly Inside the Two Arched Pine Windows!
    const winBoxes = [
      { u: 0.392, v: 0.015, w: 0.088, h: 0.335 },
      { u: 0.656, v: 0.015, w: 0.094, h: 0.355 }
    ];
    winBoxes.forEach((wb, wIdx) => {
      const tl = uv2s(wb.u, wb.v);
      ctx.save();
      ctx.beginPath();
      ctx.rect(tl.x, tl.y, wb.w * roomRect.w, wb.h * roomRect.h);
      ctx.clip();
      for (let s = 0; s < 9; s++) {
        const ph = ((nowMs * 0.00024 + s * 0.11 + wIdx * 0.3) % 1);
        const su = wb.u + ((s * 0.023 + Math.sin(ph * 6 + s) * 0.008) % wb.w);
        const sv = wb.v + ph * wb.h;
        const sp = uv2s(su, sv);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 1.8 + (s % 2), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // 2. Crackling Stone Fireplace Hearth Glow (0.555, 0.405)
    const hearth = uv2s(0.555, 0.408);
    const flk = 0.84 + Math.sin(nowMs * 0.015) * 0.16;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const hg = ctx.createRadialGradient(hearth.x, hearth.y, 4, hearth.x, hearth.y + roomRect.h * 0.05, roomRect.w * 0.15);
    hg.addColorStop(0, `rgba(251, 146, 60, ${(0.36 * flk).toFixed(2)})`);
    hg.addColorStop(0.6, `rgba(253, 224, 71, ${(0.12 * flk).toFixed(2)})`);
    hg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hearth.x, hearth.y + roomRect.h * 0.04, roomRect.w * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    if (Date.now() < chaletTeaUntil) {
      const tp = uv2s(0.818, 0.728);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), 'cafe');
    }

    // 3. Floating Golden Melody Notes from Upright Wooden Piano (0.825, 0.425)
    if (Date.now() < chaletPianoUntil) {
      const pianoP = uv2s(0.818, 0.415);
      for (let n = 0; n < 4; n++) {
        const ph = ((nowMs * 0.00075 + n * 0.25) % 1);
        const nx = pianoP.x - 18 + n * 12 + Math.sin(ph * 6 + n) * 8;
        const ny = pianoP.y - ph * 56;
        drawCelMelodyNote(ctx, nx, ny, 8.5, n % 2 === 0 ? '#fde047' : '#fda4af', Math.sin(ph * Math.PI));
      }
    }

    ctx.restore();
  }

  function drawArtMuseumAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Switchable Gallery Exhibition Mood Wash & Spotlights
    if (artLightMode === 1) {
      // Golden Docent Gallery Spotlights over the 3 Masterpiece Frames
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      [[0.155, 0.325], [0.372, 0.295], [0.592, 0.305], [0.862, 0.325]].forEach(([pu, pv]) => {
        const pp = uv2s(pu, pv);
        const sg = ctx.createRadialGradient(pp.x, pp.y, 4, pp.x, pp.y + 18, roomRect.w * 0.11);
        sg.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(pp.x, pp.y + 18, roomRect.w * 0.11, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    } else if (artLightMode === 2) {
      // Starry-Night Twilight Indigo Gallery Mood
      ctx.fillStyle = 'rgba(30, 27, 75, 0.28)';
      ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      const stP = uv2s(0.372, 0.295);
      drawFourPointStar(ctx, stP.x - 12, stP.y - 16, 5 + Math.sin(nowMs * 0.006) * 2, '#fde047', 0.85);
      drawFourPointStar(ctx, stP.x + 14, stP.y - 8, 4 + Math.cos(nowMs * 0.006) * 1.5, '#7dd3fc', 0.85);
    } else {
      // Natural Glass Skylight Sunbeams
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      [[0.38, 0.04, 0.28, 0.82], [0.64, 0.04, 0.52, 0.84]].forEach(([u0, v0, u1, v1], idx) => {
        const p0 = uv2s(u0, v0);
        const p1 = uv2s(u1, v1);
        const sway = Math.sin(nowMs * 0.001 + idx) * 16;
        const g = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        g.addColorStop(0, 'rgba(254, 249, 195, 0.17)');
        g.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(p0.x - 36, p0.y);
        ctx.lineTo(p0.x + 48, p0.y);
        ctx.lineTo(p1.x + 74 + sway, p1.y);
        ctx.lineTo(p1.x - 46 + sway, p1.y);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    // 2. Twin Couple Easels Shimmer Glint (0.798, 0.605)
    const easelP = uv2s(0.845, 0.605);
    drawInteractiveGlint(ctx, easelP.x, easelP.y, nowMs, '#f472b6');

    ctx.restore();
  }

  function drawCelChibiPet(ctx, x, y, r, pet, nowMs, churuActive) {
    const bob = pet.sleeping
      ? 0
      : (pet.moving ? Math.abs(Math.sin(nowMs * 0.015 + pet.phase)) * 4.2 : Math.sin(nowMs * 0.004 + pet.phase) * 0.8);
    const breathe = 1 + Math.sin(nowMs * 0.0045 + pet.phase) * 0.035;
    const flip = pet.dir === 1 ? -1 : 1; // native faces left (-X)

    ctx.save();
    if (!pet.sleeping) {
      ctx.fillStyle = 'rgba(120, 53, 15, 0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, r * 0.95, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(x, y - bob);
    ctx.scale(flip, breathe);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (pet.sleeping) {
      // Curled-up sleeping kitty on cat-tower hammock
      ctx.fillStyle = pet.body;
      ctx.strokeStyle = '#573b26';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = pet.patch1;
      ctx.beginPath(); ctx.arc(r * 0.25, -r * 0.12, r * 0.28, 0, Math.PI * 2); ctx.fill();
      // Closed peaceful eyes
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-r * 0.45, 0, r * 0.14, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Wagging curved tail (+X rear)
    const tailWag = Math.sin(nowMs * (churuActive ? 0.024 : 0.009) + pet.phase) * 0.35;
    ctx.save();
    ctx.translate(r * 0.72, -r * 0.38);
    ctx.rotate(tailWag);
    ctx.strokeStyle = '#573b26';
    ctx.lineWidth = pet.kind === 'dog' ? r * 0.42 : r * 0.28;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.55, -r * 0.55, r * (pet.kind === 'dog' ? 0.25 : 0.48), -r * 0.92);
    ctx.stroke();
    ctx.strokeStyle = pet.kind === 'dog' ? pet.body : pet.patch1;
    ctx.lineWidth = pet.kind === 'dog' ? r * 0.28 : r * 0.16;
    ctx.stroke();
    ctx.restore();

    // Plump chibi body
    ctx.fillStyle = pet.body;
    ctx.strokeStyle = '#573b26';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(r * 0.12, -r * 0.42, r * 0.78, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Calico / tabby back patch
    if (pet.id === 'calico' || pet.id === 'ginger') {
      ctx.fillStyle = pet.patch1;
      ctx.beginPath();
      ctx.ellipse(r * 0.22, -r * 0.68, r * 0.32, r * 0.20, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little paws
    const step = pet.moving ? Math.sin(nowMs * 0.022 + pet.phase) * r * 0.18 : 0;
    ctx.fillStyle = pet.body;
    [[-r * 0.32 + step, -r * 0.04], [r * 0.46 - step, -r * 0.04]].forEach(([px, py]) => {
      ctx.beginPath(); ctx.arc(px, py, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Cute oversized chibi head (-X front)
    const hx = -r * 0.42, hy = -r * 0.78;
    // Ears
    [[-r * 0.36, -0.24], [r * 0.28, 0.26]].forEach(([ex, tilt], ei) => {
      ctx.save();
      ctx.translate(hx + ex, hy - r * 0.46);
      ctx.rotate(tilt);
      ctx.fillStyle = (pet.id === 'calico' && ei === 1) ? pet.patch2 : (pet.id === 'calico' ? pet.patch1 : pet.body);
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, r * 0.20);
      ctx.lineTo(0, -r * (pet.kind === 'dog' ? 0.30 : 0.38));
      ctx.lineTo(r * 0.24, r * 0.20);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(-r * 0.11, r * 0.14);
      ctx.lineTo(0, -r * 0.18);
      ctx.lineTo(r * 0.11, r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = pet.body;
    ctx.beginPath();
    ctx.ellipse(hx, hy, r * (pet.kind === 'dog' ? 0.62 : 0.58), r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes, blush & tiny pink nose
    const blink = Math.sin(nowMs * 0.0023 + pet.phase * 3) > 0.97;
    ctx.fillStyle = 'rgba(251, 113, 133, 0.38)';
    ctx.beginPath();
    ctx.ellipse(hx - r * 0.30, hy + r * 0.10, r * 0.11, r * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(hx + r * 0.16, hy + r * 0.10, r * 0.11, r * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pet.id === 'persian' ? '#0284c7' : '#1e293b';
    if (blink) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(hx - r * 0.30, hy); ctx.lineTo(hx - r * 0.16, hy);
      ctx.moveTo(hx + r * 0.04, hy); ctx.lineTo(hx + r * 0.18, hy);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(hx - r * 0.23, hy - r * 0.02, r * 0.085, 0, Math.PI * 2);
      ctx.arc(hx + r * 0.11, hy - r * 0.02, r * 0.085, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = pet.kind === 'dog' ? '#1e293b' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx - r * 0.07, hy + r * 0.09, r * 0.055, 0, Math.PI * 2);
    ctx.fill();

    if (pet.ribbon) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(hx + r * 0.24, hy - r * 0.42, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (churuActive) {
      drawCelGlossyHeart(ctx, x, y - r * 1.65 - bob, 5.5 + Math.sin(nowMs * 0.01 + pet.phase) * 1.0);
    }
  }

  function drawCatCafeAmbience(ctx, roomRect, nowMs) {
    initCatCafePets();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const churuActive = Date.now() < catChuruUntil;
    ctx.save();

    // 1. Warm Window Sunbeams on Wood Planks
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const wTop = uv2s(0.88, 0.24);
    const wBot = uv2s(0.66, 0.72);
    const wg = ctx.createLinearGradient(wTop.x, wTop.y, wBot.x, wBot.y);
    wg.addColorStop(0, 'rgba(254, 243, 199, 0.20)');
    wg.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(wTop.x - 40, wTop.y);
    ctx.lineTo(wTop.x + 35, wTop.y + 50);
    ctx.lineTo(wBot.x + 90, wBot.y);
    ctx.lineTo(wBot.x - 65, wBot.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (Date.now() < catLatteUntil) {
      [[0.158, 0.790], [0.815, 0.790]].forEach(([tu, tv]) => {
        const tp = uv2s(tu, tv);
        drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.82, roomRect.h / 740), 'cafe');
      });
    }

    // 2. 5 Live Roaming & Napping Chibi Cats & Pomeranian Puppy!
    const petR = Math.max(13, roomRect.h * 0.025);
    const sortedPets = [...catCafePets].sort((a, b) => a.v - b.v);
    sortedPets.forEach(pet => {
      const p = uv2s(pet.u, pet.v);
      drawCelChibiPet(ctx, p.x, p.y, petR, pet, nowMs, churuActive);
    });

    ctx.restore();
  }

  function drawArcadeHallAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Pulsing Pastel CRT Screen Glows & DDR 9-Panel Rhythm Dance Floor!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    [[0.08, 0.25, '#f472b6'], [0.21, 0.16, '#fb923c'], [0.26, 0.18, '#4ade80'], [0.33, 0.21, '#38bdf8'], [0.40, 0.24, '#c084fc']].forEach(([au, av, col], idx) => {
      const ap = uv2s(au, av);
      const pulse = 0.65 + Math.sin(nowMs * 0.006 + idx * 1.4) * 0.35;
      ctx.globalAlpha = 0.24 * pulse;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(ap.x, ap.y, roomRect.w * 0.036, 0, Math.PI * 2); ctx.fill();
    });

    const danceOn = Date.now() < arcDanceUntil;
    const padTiles = [
      [0.105, 0.565, '#f472b6'], [0.155, 0.535, '#fde047'], [0.198, 0.575, '#4ade80'],
      [0.068, 0.618, '#38bdf8'], [0.135, 0.625, '#fb923c'], [0.198, 0.648, '#c084fc'],
      [0.095, 0.708, '#f43f5e'], [0.155, 0.695, '#38bdf8']
    ];
    padTiles.forEach(([tu, tv, col], idx) => {
      const beat = danceOn
        ? ((Math.floor(nowMs / 170) + idx) % 3 === 0 ? 0.85 : 0.18)
        : (0.16 + Math.max(0, Math.sin(nowMs * 0.004 + idx)) * 0.24);
      const tp = uv2s(tu, tv);
      ctx.globalAlpha = beat;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y, roomRect.w * 0.025, roomRect.h * 0.022, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 2. Animated UFO Claw Crane Drop inside Pink Teddy-Bear Cabinet (0.482, 0.215)
    if (arcClawStartedAt > 0) {
      const el = nowMs - arcClawStartedAt;
      if (el < 1800) {
        const t = el / 1800;
        const drop = Math.sin(t * Math.PI);
        const topP = uv2s(0.515, 0.185);
        const clawY = topP.y + drop * roomRect.h * 0.105;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(topP.x, topP.y); ctx.lineTo(topP.x, clawY); ctx.stroke();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(topP.x, clawY + 5, 7, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      } else {
        arcClawStartedAt = 0;
      }
    }

    // 3. Cosmic Neon Bowling Ball Rolling & Strike Pin Scatter!
    if (arcBowlingStartedAt > 0) {
      const el = nowMs - arcBowlingStartedAt;
      if (el < 1550) {
        const rollT = Math.min(1, el / 920);
        const bu = 0.725 + (0.872 - 0.725) * rollT;
        const bv = 0.455 + (0.148 - 0.455) * rollT;
        const bp = uv2s(bu, bv);
        const br = Math.max(5.5, roomRect.w * (0.013 - rollT * 0.004));

        if (el < 960) {
          const bg = ctx.createRadialGradient(bp.x - br * 0.3, bp.y - br * 0.3, 1, bp.x, bp.y, br);
          bg.addColorStop(0, '#bae6fd');
          bg.addColorStop(1, '#0284c7');
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#0c4a6e';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(bp.x, bp.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          // Strike Pin Burst!
          const stT = (el - 920) / 630;
          const pinCenter = uv2s(0.872, 0.145);
          drawFourPointStar(ctx, pinCenter.x, pinCenter.y, (18 + stT * 14) * (1 - stT * 0.5), '#fde047', 1 - stT * 0.6);
          for (let p = 0; p < 5; p++) {
            const ang = -Math.PI * 0.85 + p * 0.34;
            const px = pinCenter.x + Math.cos(ang) * stT * 34;
            const py = pinCenter.y + Math.sin(ang) * stT * 26 - Math.sin(stT * Math.PI) * 14;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(stT * 5 * (p % 2 === 0 ? 1 : -1));
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.roundRect(-2.5, -6, 5, 12, 2.5); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
          drawBannerPill(ctx, pinCenter.x - 16, pinCenter.y + 18, '🎳 STRIKE!! 퍼펙트 스트라이크!', 'rgba(124, 58, 237, 0.92)', 11);
        }
      } else {
        arcBowlingStartedAt = 0;
      }
    }

    ctx.restore();
  }

  function drawSkyRestaurantAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Twinkling Twilight City Skyline Lights & Crystal Chandelier Diamond Flares
    for (let i = 0; i < 20; i++) {
      const su = 0.06 + ((i * 0.046) % 0.88);
      const sv = 0.27 + ((i * 0.029) % 0.11);
      const sp = uv2s(su, sv);
      const tw = (Math.sin(nowMs * 0.0038 + i * 1.5) + 1) * 0.5;
      ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${(0.25 + tw * 0.65).toFixed(2)})` : `rgba(244, 114, 182, ${(0.20 + tw * 0.55).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 1.4 + tw * 1.3, 0, Math.PI * 2); ctx.fill();
    }

    [[0.498, 0.155], [0.465, 0.135], [0.535, 0.135], [0.498, 0.215]].forEach(([cu, cv], idx) => {
      const cp = uv2s(cu, cv);
      const tw = (Math.sin(nowMs * 0.005 + idx * 1.6) + 1) * 0.5;
      drawFourPointStar(ctx, cp.x, cp.y, 3.5 + tw * 3.0, '#fef9c3', 0.45 + tw * 0.5);
    });

    // 2. Warm Flickering Table Candelabras & Fine-Dining Steak Course Platters
    [[0.708, 0.365], [0.942, 0.625]].forEach(([cu, cv], idx) => {
      const cp = uv2s(cu, cv);
      const flk = 0.8 + Math.sin(nowMs * 0.015 + idx) * 0.2;
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.22 * flk).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(cp.x, cp.y, roomRect.w * 0.026, 0, Math.PI * 2); ctx.fill();
    });

    if (Date.now() < skyCourseUntil) {
      [[0.708, 0.428], [0.922, 0.695]].forEach(([tu, tv]) => {
        const tp = uv2s(tu, tv);
        drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.88, roomRect.h / 700), 'sky_steak');
      });
    }

    // 3. White Grand Piano Serenade Notes (0.245, 0.405)
    if (Date.now() < skyPianoUntil) {
      const pp = uv2s(0.245, 0.395);
      for (let n = 0; n < 4; n++) {
        const ph = ((nowMs * 0.00072 + n * 0.25) % 1);
        drawCelMelodyNote(ctx, pp.x - 16 + n * 12 + Math.sin(ph * 6 + n) * 7, pp.y - ph * 58, 9, n % 2 === 0 ? '#fde047' : '#fbcfe8', Math.sin(ph * Math.PI));
      }
    }

    ctx.restore();
  }

  function drawSantoriniAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Shimmering Golden Aegean Sunset Glints
    for (let g = 0; g < 14; g++) {
      const gu = 0.62 + ((g * 0.023) % 0.24);
      const gv = 0.28 + ((g * 0.017) % 0.18);
      const gp = uv2s(gu, gv);
      const tw = (Math.sin(nowMs * 0.0042 + g * 1.5) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.25 + tw * 0.65).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 8 * tw, 1.8 * tw, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Drifting Rose Bougainvillea Petals
    ambientMotifs.forEach(m => {
      const p = uv2s(m.u, m.v);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(nowMs * 0.0024 + m.phase);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.78)';
      ctx.beginPath(); ctx.ellipse(0, 0, m.size * 0.72, m.size * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    if (Date.now() < sanTableToastUntil) {
      const tp = uv2s(0.802, 0.755);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), 'hotel');
    }

    // 3. Cliffside Wishing Bell Sonic Chime Rings & Soaring White Aegean Doves (0.544, 0.390)
    const bellP = uv2s(0.544, 0.390);
    if (sanBellStartedAt > 0 && nowMs - sanBellStartedAt < 3800) {
      const el = (nowMs - sanBellStartedAt) / 1000;
      for (let r = 0; r < 3; r++) {
        const rt = ((el * 0.9 + r * 0.33) % 1);
        ctx.strokeStyle = `rgba(253, 224, 71, ${((1 - rt) * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(bellP.x, bellP.y, 12 + rt * 58, 0, Math.PI * 2); ctx.stroke();
      }
      drawCelMelodyNote(ctx, bellP.x - 24, bellP.y - 18 - (el % 1) * 20, 8.5, '#fde047', 0.85);
      drawCelMelodyNote(ctx, bellP.x + 26, bellP.y - 14 - ((el + 0.4) % 1) * 20, 8.5, '#fda4af', 0.85);

      const dFly1 = getImg('assets/bird_dove_fly1.png');
      const dFly2 = getImg('assets/bird_dove_fly2.png');
      if (isImgReady(dFly1) && isImgReady(dFly2)) {
        for (let d = 0; d < 2; d++) {
          const du = 0.54 + (d === 0 ? 1 : -1) * el * 0.085;
          const dv = 0.36 - el * 0.055 - d * 0.02;
          const dp = uv2s(du, dv);
          const spr = Math.sin(nowMs * 0.02 + d) >= 0 ? dFly1 : dFly2;
          const bw = roomRect.w * 0.028;
          const bh = bw * (spr.naturalHeight / spr.naturalWidth);
          ctx.save();
          ctx.translate(dp.x, dp.y);
          ctx.scale(d === 0 ? -1 : 1, 1);
          ctx.drawImage(spr, -bw * 0.5, -bh * 0.5, bw, bh);
          ctx.restore();
        }
      }
    } else {
      drawInteractiveGlint(ctx, bellP.x, bellP.y, nowMs, '#fde047');
    }

    ctx.restore();
  }

  function drawUnderwaterDomeAmbience(ctx, roomRect, nowMs) {
    initUnderwaterDomeLife();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Overhead Glass Dome Marine Creatures (Clipped Strictly to Upper Curved Ocean Glass Arch!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(roomRect.x, roomRect.y);
    ctx.lineTo(roomRect.x + roomRect.w, roomRect.y);
    ctx.lineTo(roomRect.x + roomRect.w, roomRect.y + roomRect.h * 0.44);
    ctx.quadraticCurveTo(
      roomRect.x + roomRect.w * 0.5,
      roomRect.y + roomRect.h * 0.36,
      roomRect.x,
      roomRect.y + roomRect.h * 0.44
    );
    ctx.closePath();
    ctx.clip();

    uwDomeCreatures.forEach(mc => {
      const im = getImg(mc.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(mc.u, mc.v);
      const dw = roomRect.w * mc.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const flip = mc.speed > 0 ? -1 : 1;
      const wave = 1 + Math.sin(nowMs * 0.004 + mc.phase) * 0.035;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flip * wave, 1 / wave);
      ctx.globalAlpha = 0.90;
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    ambientMotifs.forEach(b => {
      if (b.v > 0.42) return;
      const p = uv2s(b.u, b.v);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.58)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, b.size * 0.55, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();

    // 2. Shimmering Turquoise Water-Caustic Light Ripples on the Mosaic Marble Floor!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const floorC = uv2s(0.495, 0.685);
    for (let r = 0; r < 2; r++) {
      const pulse = 0.85 + Math.sin(nowMs * 0.0022 + r * 1.6) * 0.15;
      ctx.strokeStyle = uwBiolumMode === 1 ? 'rgba(192, 132, 252, 0.22)' : 'rgba(125, 211, 252, 0.20)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(floorC.x, floorC.y, roomRect.w * (0.16 + r * 0.07) * pulse, roomRect.h * (0.08 + r * 0.04) * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (uwBiolumMode === 1) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
      ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
    }
    ctx.restore();

    if (Date.now() < uwDessertUntil) {
      const tp = uv2s(0.825, 0.728);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.88, roomRect.h / 700), 'uw_macaron');
    }

    ctx.restore();
  }

  // ==========================================================================
  // v23: 10 BRAND-NEW STUDIO VENUE AMBIENCE & LIVING CREATURE RENDERERS
  // ==========================================================================
  function drawCelChibiSheep(ctx, x, y, r, sh, nowMs, hayActive) {
    const hop = sh.moving ? Math.abs(Math.sin(nowMs * 0.016 + sh.phase)) * 4.5 : Math.sin(nowMs * 0.004 + sh.phase) * 0.8;
    const flip = sh.dir === 1 ? -1 : 1; // native faces left (-X)
    ctx.save();
    ctx.fillStyle = 'rgba(20, 83, 45, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2.5, r * 0.98, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y - hop);
    ctx.scale(flip, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Cute dark-brown hooves
    const step = sh.moving ? Math.sin(nowMs * 0.02 + sh.phase) * r * 0.18 : 0;
    ctx.strokeStyle = '#3f2e21';
    ctx.lineWidth = Math.max(2.2, r * 0.18);
    [[-r * 0.34 + step, 0], [-r * 0.14 - step, 0], [r * 0.24 - step, 0], [r * 0.44 + step, 0]].forEach(([lx]) => {
      ctx.beginPath();
      ctx.moveTo(lx, -r * 0.36);
      ctx.lineTo(lx, -1);
      ctx.stroke();
    });

    // Cloud-fluffy scalloped wool coat
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.45;
    const puffs = [
      [0.08, -0.58, 0.72, 0.52],
      [-0.36, -0.62, 0.36, 0.34],
      [0.48, -0.60, 0.36, 0.34],
      [0.06, -0.88, 0.42, 0.30],
      [-0.18, -0.82, 0.32, 0.26],
      [0.32, -0.80, 0.32, 0.26]
    ];
    puffs.forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(r * px, r * py, r * rx, r * ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.ellipse(r * 0.08, -r * 0.60, r * 0.78, r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cream chibi sheep face & floppy ears (-X front)
    const hx = -r * 0.56, hy = -r * 0.72;
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 1.35;
    // Floppy side ears
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.34, hy - r * 0.06, r * 0.22, r * 0.11, 0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Face oval
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(hx, hy, r * 0.42, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Wool forelock tuft
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx - r * 0.04, hy - r * 0.32, r * 0.22, 0, Math.PI * 2);
    ctx.arc(hx + r * 0.14, hy - r * 0.30, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheeks & shiny eyes
    ctx.fillStyle = 'rgba(244, 63, 94, 0.36)';
    ctx.beginPath();
    ctx.ellipse(hx - r * 0.22, hy + r * 0.08, r * 0.09, r * 0.05, 0, 0, Math.PI * 2);
    ctx.ellipse(hx + r * 0.12, hy + r * 0.08, r * 0.09, r * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(hx - r * 0.16, hy - r * 0.02, r * 0.068, 0, Math.PI * 2);
    ctx.arc(hx + r * 0.06, hy - r * 0.02, r * 0.068, 0, Math.PI * 2);
    ctx.fill();
    if (sh.baby) {
      // Pastel bell ribbon on baby lamb!
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(hx + r * 0.12, hy + r * 0.32, r * 0.11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (hayActive) {
      drawCelGlossyHeart(ctx, x, y - r * 1.55 - hop, 5.5 + Math.sin(nowMs * 0.01 + sh.phase) * 1.0);
    }
  }

  function drawAlpineRanchAmbience(ctx, roomRect, nowMs) {
    initRanchSheep();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const hayActive = Date.now() < ranchHayUntil;
    ctx.save();

    // 1. Warm Alpine Sunlight Glint on Windmill Hub (0.285, 0.345) & Gentle Meadow Shimmer
    const wm = uv2s(0.285, 0.345);
    drawFourPointStar(ctx, wm.x, wm.y, 4.5 + Math.sin(nowMs * 0.005) * 1.8, '#fef9c3', 0.72);

    if (hayActive) {
      const hp = uv2s(ranchHayTarget.u, ranchHayTarget.v);
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(hp.x, hp.y + 3, 14, 6.5, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    if (Date.now() < ranchTableUntil) {
      const tp = uv2s(0.722, 0.652);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), 'cafe');
    }

    // 2. 5 Live Roaming Fluffy Chibi Sheep & Baby Lambs!
    const baseR = Math.max(14, roomRect.h * 0.028);
    [...ranchSheep].sort((a, b) => a.v - b.v).forEach(sh => {
      const p = uv2s(sh.u, sh.v);
      drawCelChibiSheep(ctx, p.x, p.y, baseR * (sh.scale || 1), sh, nowMs, hayActive);
    });
    ctx.restore();
  }

  function drawBambooGroveAmbience(ctx, roomRect, nowMs) {
    initBambooKoi();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const fireflyBoost = Date.now() < bambooFireflyBoostUntil;
    ctx.save();

    // 1. Jade Stream Ripples & Swimming Cel-Shaded Koi Fish under Arched Wooden Bridge!
    bambooKoi.forEach(koi => {
      const kp = uv2s(koi.u, koi.v);
      const r = Math.max(5.5, roomRect.w * 0.0085);
      const wag = Math.sin(nowMs * 0.014 + koi.phase) * 0.25;
      ctx.save();
      ctx.translate(kp.x, kp.y);
      ctx.scale(koi.dir, 1);
      ctx.fillStyle = koi.col;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.46, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = koi.spot;
      ctx.beginPath(); ctx.arc(r * 0.22, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = koi.col;
      ctx.beginPath();
      ctx.moveTo(-r * 1.05, 0);
      ctx.lineTo(-r * 1.65, -r * 0.42 + wag * r);
      ctx.lineTo(-r * 1.65, r * 0.42 + wag * r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 2. Warm Paper Pavilion Lantern & Stone Lantern Halo
    [[0.268, 0.525, 0.055], [0.638, 0.338, 0.068]].forEach(([lu, lv, rad], idx) => {
      const lp = uv2s(lu, lv);
      const pulse = 0.8 + Math.sin(nowMs * 0.004 + idx * 1.5) * 0.2;
      const lg = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, roomRect.w * rad);
      lg.addColorStop(0, `rgba(253, 224, 71, ${(0.36 * pulse).toFixed(2)})`);
      lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * rad, 0, Math.PI * 2); ctx.fill();
    });

    if (Date.now() < bambooTeaUntil) {
      const tp = uv2s(0.812, 0.610);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.86, roomRect.h / 720), 'onsen_matcha');
    }

    // 3. Bamboo Wind-Chime Sonic Rings & Melody Notes (0.638, 0.345)
    if (bambooChimeStartedAt > 0 && nowMs - bambooChimeStartedAt < 3600) {
      const el = (nowMs - bambooChimeStartedAt) / 1000;
      const cp = uv2s(0.638, 0.345);
      for (let r = 0; r < 3; r++) {
        const rt = ((el * 0.85 + r * 0.33) % 1);
        ctx.strokeStyle = `rgba(167, 243, 208, ${((1 - rt) * 0.72).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(cp.x, cp.y, 10 + rt * 52, 0, Math.PI * 2); ctx.stroke();
      }
      drawCelMelodyNote(ctx, cp.x - 18, cp.y - 12 - (el % 1) * 18, 8, '#fef08a', 0.88);
      drawCelMelodyNote(ctx, cp.x + 20, cp.y - 8 - ((el + 0.4) % 1) * 18, 8, '#86efac', 0.88);
    }

    // 4. 24 Drifting Luminous Emerald-Gold Fireflies!
    const count = fireflyBoost ? 28 : 16;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let f = 0; f < count; f++) {
      const fu = 0.08 + ((f * 0.067 + Math.sin(nowMs * 0.00065 + f * 1.1) * 0.045) % 0.86);
      const fv = 0.18 + ((f * 0.053 + Math.cos(nowMs * 0.00082 + f * 1.4) * 0.038) % 0.68);
      const fp = uv2s(fu, fv);
      const tw = (Math.sin(nowMs * 0.0048 + f * 1.7) + 1) * 0.5;
      const rad = (fireflyBoost ? 10 : 7) * (0.6 + tw * 0.6);
      const fg = ctx.createRadialGradient(fp.x, fp.y, 0.5, fp.x, fp.y, rad);
      fg.addColorStop(0, `rgba(236, 252, 203, ${(0.45 + tw * 0.50).toFixed(2)})`);
      fg.addColorStop(0.5, `rgba(134, 239, 172, ${(0.22 + tw * 0.25).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(74, 222, 128, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fp.x, fp.y, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawAuroraIglooAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const boost = Date.now() < iglooAuroraBoostUntil;
    ctx.save();

    // 1. Shimmering Emerald & Rose-Violet Aurora Borealis Curtains
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let c = 0; c < 3; c++) {
      const a = (boost ? 0.30 : 0.15) - c * 0.03;
      ctx.fillStyle = c === 1 ? `rgba(232, 121, 249, ${a.toFixed(2)})` : `rgba(52, 211, 153, ${a.toFixed(2)})`;
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const u = 0.08 + (s / 16) * 0.84;
        const v = 0.06 + c * 0.04 + Math.sin(s * 0.6 + nowMs * 0.0015 + c * 1.5) * 0.034;
        const p = uv2s(u, v);
        if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      for (let s = 16; s >= 0; s--) {
        const u = 0.08 + (s / 16) * 0.84;
        const v = 0.18 + c * 0.04 + Math.sin(s * 0.6 + nowMs * 0.0015 + c * 1.5) * 0.034;
        const p = uv2s(u, v);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fill();
    }

    // 2. Geodesic Glass Igloo Warm Fairy-Light Glow & Nordic Stone Campfire Sparks!
    const domeP = uv2s(0.245, 0.525);
    const dg = ctx.createRadialGradient(domeP.x, domeP.y, 6, domeP.x, domeP.y, roomRect.w * 0.19);
    dg.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
    dg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(domeP.x, domeP.y, roomRect.w * 0.19, 0, Math.PI * 2); ctx.fill();

    const fire = uv2s(0.808, 0.780);
    const flk = 0.82 + Math.sin(nowMs * 0.017) * 0.18;
    const fg = ctx.createRadialGradient(fire.x, fire.y, 3, fire.x, fire.y, roomRect.w * 0.10);
    fg.addColorStop(0, `rgba(251, 146, 60, ${(0.38 * flk).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fire.x, fire.y, roomRect.w * 0.10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    for (let e = 0; e < 6; e++) {
      const ep = ((nowMs * 0.0013 + e * 0.17) % 1);
      ctx.fillStyle = `rgba(254, 240, 138, ${((1 - ep) * 0.88).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fire.x + Math.sin(ep * 8 + e) * 10, fire.y - 10 - ep * 36, 2.0 * (1 - ep * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    if (iglooBellStartedAt > 0 && nowMs - iglooBellStartedAt < 3000) {
      const sp = uv2s(0.825, 0.565);
      const el = (nowMs - iglooBellStartedAt) / 1000;
      drawCelMelodyNote(ctx, sp.x - 16, sp.y - (el % 1) * 24, 8.5, '#fde047', 0.9);
      drawCelMelodyNote(ctx, sp.x + 18, sp.y - ((el + 0.45) % 1) * 24, 8.5, '#bae6fd', 0.9);
    }
    ctx.restore();
  }

  function drawSantaMarketAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Pulsing Golden Star Topper (0.580, 0.118) & Multi-Mode Twinkling Tree Lights!
    const starP = uv2s(0.580, 0.118);
    const starPulse = 0.75 + Math.sin(nowMs * 0.006) * 0.25;
    drawFourPointStar(ctx, starP.x, starP.y, 12 * starPulse, '#fef08a', 0.92);

    const palettes = [
      ['#fef08a', '#fde047', '#fed7aa'],
      ['#ef4444', '#4ade80', '#fef08a'],
      ['#38bdf8', '#f472b6', '#c084fc', '#fde047']
    ];
    const pal = palettes[santaTreeMode % palettes.length];
    for (let i = 0; i < 18; i++) {
      const row = i / 18;
      const spread = 0.018 + row * 0.075;
      const lu = 0.580 + Math.sin(i * 2.3) * spread;
      const lv = 0.175 + row * 0.44;
      const lp = uv2s(lu, lv);
      const tw = (Math.sin(nowMs * 0.007 + i * 1.3) + 1) * 0.5;
      const col = pal[(i + Math.floor(nowMs / 360)) % pal.length];
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.45 + tw * 0.55;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, 2.2 + tw * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. Steaming Mulled Wine Mugs at Left Chalet Counter (0.165, 0.625)
    for (let w = 0; w < 3; w++) {
      const ph = ((nowMs * 0.001 + w * 0.33) % 1);
      const mp = uv2s(0.155 + w * 0.022, 0.618 - ph * 0.045);
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.48).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(mp.x + Math.sin(ph * 5) * 3, mp.y, 2.5 + ph * 3.5, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Surprise Christmas Gift Box Unwrapping Ribbon Burst!
    if (santaGiftStartedAt > 0 && nowMs - santaGiftStartedAt < 2600) {
      const t = (nowMs - santaGiftStartedAt) / 2600;
      const gp = uv2s(0.580, 0.655);
      drawFourPointStar(ctx, gp.x, gp.y - t * 44, (16 - t * 8), '#fde047', 1 - t * 0.7);
      drawCelGlossyHeart(ctx, gp.x, gp.y - 18 - t * 36, 9 * (1 - t * 0.3));
    }
    ctx.restore();
  }

  function drawPerfumeAtelierAmbience(ctx, roomRect, nowMs) {
    const chars = bridge?.getCharacters?.();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Diagonal Golden French-Garden Sunbeams Across Herringbone Parquet Floor
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    [[0.44, 0.24, 0.34, 0.86], [0.68, 0.24, 0.56, 0.88]].forEach(([u0, v0, u1, v1], idx) => {
      const p0 = uv2s(u0, v0);
      const p1 = uv2s(u1, v1);
      const sway = Math.sin(nowMs * 0.001 + idx) * 14;
      const g = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
      g.addColorStop(0, 'rgba(254, 249, 195, 0.20)');
      g.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(p0.x - 30, p0.y);
      ctx.lineTo(p0.x + 36, p0.y);
      ctx.lineTo(p1.x + 64 + sway, p1.y);
      ctx.lineTo(p1.x - 42 + sway, p1.y);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // 2. Orbiting Pastel Signature Fragrance Aura Around Couple!
    if (Date.now() < perfumeAuraUntil && chars) {
      const scents = [
        { col: 'rgba(244, 114, 182, 0.34)', star: '#f9a8d4' },
        { col: 'rgba(192, 132, 252, 0.34)', star: '#d8b4fe' },
        { col: 'rgba(253, 224, 71, 0.34)',  star: '#fef08a' },
        { col: 'rgba(110, 231, 183, 0.34)', star: '#a7f3d0' }
      ];
      const sc = scents[perfumeAuraIdx % scents.length];
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch?.inRoom) return;
        const cp = uv2s(ch.u, ch.v - 0.06);
        ctx.fillStyle = sc.col;
        ctx.beginPath(); ctx.arc(cp.x, cp.y, roomRect.w * 0.035, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 3; k++) {
          const ang = nowMs * 0.003 + k * ((Math.PI * 2) / 3);
          drawFourPointStar(ctx, cp.x + Math.cos(ang) * 22, cp.y + Math.sin(ang) * 12, 4.2, sc.star, 0.85);
        }
      });
    }

    // 3. Silver Couple-Ring Diamond Sparkle on Velvet Ring Box (0.912, 0.825)
    const ringP = uv2s(0.912, 0.825);
    const ringActive = perfumeRingStartedAt > 0 && (nowMs - perfumeRingStartedAt < 4000);
    drawFourPointStar(ctx, ringP.x, ringP.y - 4, ringActive ? 11 : 5.5, '#fef08a', 0.9);
    ctx.restore();
  }

  function drawNeonKaraokeAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const ytProjected = Boolean(window.CoupleYouTube?.isProjected?.());
    const ytActive = Boolean(window.CoupleYouTube?.isActive?.());
    const ytSnap = window.CoupleYouTube?.getSnapshot?.();
    const duetOn = Date.now() < karaokeDuetUntil;
    ctx.save();

    // 1. Widescreen Karaoke Monitor Surface (Projects Live YouTube MV or Pulsing Neon EQ Visualizer!)
    const tl = uv2s(KARAOKE_SCREEN_QUAD[0].u, KARAOKE_SCREEN_QUAD[0].v);
    const tr = uv2s(KARAOKE_SCREEN_QUAD[1].u, KARAOKE_SCREEN_QUAD[1].v);
    const br = uv2s(KARAOKE_SCREEN_QUAD[2].u, KARAOKE_SCREEN_QUAD[2].v);
    const bl = uv2s(KARAOKE_SCREEN_QUAD[3].u, KARAOKE_SCREEN_QUAD[3].v);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.clip();

    if (ytActive) {
      ctx.fillStyle = '#090d16';
      ctx.fill();
      const thumbImg = window.CoupleYouTube?.getThumbnailImage?.(ytSnap?.videoId);
      if (thumbImg) drawPerspectiveImageQuad(ctx, thumbImg, tl, tr, br, bl, 10);
    } else {
      // Animated Karaoke Audio Spectrum Bars over the Painted Neon Wave Screen
      const sw = tr.x - tl.x;
      const sh = bl.y - tl.y;
      const bars = 18;
      const bw = (sw * 0.76) / bars;
      const startX = tl.x + sw * 0.12;
      const baseY = bl.y - sh * 0.16;
      for (let b = 0; b < bars; b++) {
        const amp = (duetOn ? 0.55 : 0.25) + Math.abs(Math.sin(nowMs * (duetOn ? 0.011 : 0.005) + b * 0.55)) * (duetOn ? 0.36 : 0.20);
        const bh = sh * amp * 0.52;
        ctx.fillStyle = b % 2 === 0 ? 'rgba(244, 114, 182, 0.58)' : 'rgba(56, 189, 248, 0.58)';
        ctx.beginPath();
        ctx.roundRect(startX + b * bw, baseY - bh, Math.max(2, bw - 3), bh, 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Spinning Crystal Mirror-Ball (0.500, 0.122) Sweeping Laser Cones & Floor Light Spots!
    const ball = uv2s(0.500, 0.122);
    const beamColors = karaokeDiscoMode === 1
      ? ['rgba(244, 63, 94, 0.18)', 'rgba(250, 204, 21, 0.18)', 'rgba(74, 222, 128, 0.18)', 'rgba(56, 189, 248, 0.18)']
      : (karaokeDiscoMode === 2
          ? ['rgba(253, 224, 71, 0.20)', 'rgba(244, 114, 182, 0.18)']
          : ['rgba(244, 114, 182, 0.15)', 'rgba(56, 189, 248, 0.15)', 'rgba(192, 132, 252, 0.15)']);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const sweepU = 0.18 + ((i * 0.17 + Math.sin(nowMs * 0.0016 + i * 1.3) * 0.14 + 1) % 0.68);
      const target = uv2s(sweepU, 0.84);
      const lg = ctx.createLinearGradient(ball.x, ball.y, target.x, target.y);
      lg.addColorStop(0, beamColors[i % beamColors.length]);
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(ball.x - 6, ball.y);
      ctx.lineTo(ball.x + 6, ball.y);
      ctx.lineTo(target.x + 36, target.y);
      ctx.lineTo(target.x - 36, target.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = beamColors[i % beamColors.length];
      ctx.beginPath();
      ctx.ellipse(target.x, target.y, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Floating Neon Duet Melody Notes above Twin Stand Microphones (0.760 & 0.842, 0.42)
    if (duetOn) {
      [[0.760, 0.415], [0.842, 0.415]].forEach(([mu, mv], mIdx) => {
        const mp = uv2s(mu, mv);
        for (let n = 0; n < 3; n++) {
          const ph = ((nowMs * 0.00085 + n * 0.33 + mIdx * 0.5) % 1);
          drawCelMelodyNote(ctx, mp.x + Math.sin(ph * 6 + n) * 12, mp.y - ph * 54, 8.5, n % 2 === 0 ? '#f472b6' : '#38bdf8', Math.sin(ph * Math.PI));
        }
      });
    }

    if (!ytProjected) {
      const scMid = uv2s(0.500, 0.405);
      drawInteractiveGlint(ctx, scMid.x, scMid.y, nowMs, '#7dd3fc');
    }
    ctx.restore();
  }

  function drawHangangParkAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Animated Banpo Rainbow Fountain Bridge Multi-Color Water Jets & Shimmering Han River Reflections!
    if (hangangFountainOn) {
      const rainbow = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let j = 0; j < 18; j++) {
        const t = j / 17;
        const bu = 0.465 + t * 0.445;
        const bv = 0.258 + t * 0.068;
        const start = uv2s(bu, bv);
        const dropH = (0.055 + Math.sin(nowMs * 0.005 + j * 0.6) * 0.015) * roomRect.h;
        const archX = (0.024 + Math.sin(nowMs * 0.003 + j) * 0.005) * roomRect.w;
        const col = rainbow[(j + Math.floor(nowMs / 280)) % rainbow.length];

        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.56;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.quadraticCurveTo(start.x - archX * 0.6, start.y + dropH * 0.35, start.x - archX, start.y + dropH);
        ctx.stroke();

        // Matching rainbow shimmer on Han River water surface
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(start.x - archX, start.y + dropH + 4, 8, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Steaming Boiling Golden Hangang Ramyun Pot on Picnic Table (0.825, 0.768) & Convenience Pavilion Steam!
    for (let s = 0; s < 2; s++) {
      const ph = ((nowMs * 0.0011 + s * 0.5) % 1);
      const kp = uv2s(0.185 + s * 0.03, 0.545 - ph * 0.045);
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.45).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(kp.x, kp.y, 2.5 + ph * 3.5, 0, Math.PI * 2); ctx.fill();
    }

    if (Date.now() < hangangRamyunUntil) {
      const tp = uv2s(0.825, 0.760);
      const sc = Math.max(0.88, roomRect.h / 700);
      ctx.save();
      ctx.translate(tp.x, tp.y);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 2, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.ellipse(0, 1.2, 8.8, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      for (let w = 0; w < 3; w++) {
        const ph = ((nowMs * 0.0015 + w * 0.33) % 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.72).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(-3 + w * 3 + Math.sin(ph * 6) * 2, -3 - ph * 14, 2 + ph * 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawWitchCastleAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const booksBoost = Date.now() < witchBooksBoostUntil;
    ctx.save();

    // 1. Pulsing Golden Astronomical Floor Rune Circle (0.495, 0.735)
    const runeC = uv2s(0.495, 0.735);
    const runePulse = 0.65 + Math.sin(nowMs * 0.0035) * 0.35;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.22 * runePulse).toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(runeC.x, runeC.y, roomRect.w * 0.165, roomRect.h * 0.068, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Floating Ceiling Candles Gently Bobbing & Twinkling!
    const candleSpots = [
      [0.36, 0.14], [0.43, 0.19], [0.50, 0.12], [0.57, 0.18], [0.64, 0.14],
      [0.31, 0.23], [0.69, 0.22], [0.47, 0.24], [0.54, 0.25]
    ];
    candleSpots.forEach(([cu, cv], idx) => {
      const bobV = Math.sin(nowMs * 0.0028 + idx * 1.3) * (booksBoost ? 0.014 : 0.007);
      const cp = uv2s(cu, cv + bobV);
      const flk = 0.75 + Math.sin(nowMs * 0.015 + idx * 2) * 0.25;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.34 * flk).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(cp.x, cp.y, (booksBoost ? 14 : 9) * flk, 0, Math.PI * 2); ctx.fill();
    });

    // 3. Glowing Crystal Fortune Orb on Brass Pedestal (0.934, 0.758)
    const orbP = uv2s(0.934, 0.758);
    const og = ctx.createRadialGradient(orbP.x, orbP.y, 2, orbP.x, orbP.y, roomRect.w * 0.045);
    og.addColorStop(0, 'rgba(192, 132, 252, 0.55)');
    og.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = og;
    ctx.beginPath(); ctx.arc(orbP.x, orbP.y, roomRect.w * 0.045, 0, Math.PI * 2); ctx.fill();

    // 4. Silver-Blue & Gold Heart Patronus Spell Soaring Around the Grand Hall!
    if (witchPatronusStartedAt > 0 && nowMs - witchPatronusStartedAt < 4500) {
      const t = (nowMs - witchPatronusStartedAt) / 4500;
      const ang = t * Math.PI * 3.2;
      const pu = 0.50 + Math.cos(ang) * (0.24 * (1 - t * 0.25));
      const pv = 0.54 - t * 0.22 + Math.sin(ang * 1.5) * 0.06;
      const pp = uv2s(pu, pv);
      for (let tr = 1; tr <= 6; tr++) {
        const ta = ang - tr * 0.16;
        const tp = uv2s(0.50 + Math.cos(ta) * (0.24 * (1 - t * 0.25)), 0.54 - t * 0.22 + Math.sin(ta * 1.5) * 0.06);
        ctx.fillStyle = `rgba(125, 211, 252, ${((1 - tr / 7) * 0.45).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(tp.x, tp.y, 12 - tr * 1.5, 0, Math.PI * 2); ctx.fill();
      }
      drawFourPointStar(ctx, pp.x, pp.y, 16, '#e0f2fe', 1 - t * 0.4);
      drawCelGlossyHeart(ctx, pp.x, pp.y, 11 * (1 - t * 0.2));
    }
    ctx.restore();
    ctx.restore();
  }

  function drawMaldivesBungalowAmbience(ctx, roomRect, nowMs) {
    initMaldivesLagoonLife();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Live Tropical Clownfish, Blue Tangs & Sea Turtle Swimming in Clear Coral Lagoon (Right Side u >= 0.64)
    ctx.save();
    ctx.beginPath();
    ctx.rect(roomRect.x + roomRect.w * 0.64, roomRect.y + roomRect.h * 0.66, roomRect.w * 0.36, roomRect.h * 0.34);
    ctx.clip();
    maldivesLagoonFish.forEach(lf => {
      const im = getImg(lf.sprite);
      if (!isImgReady(im)) return;
      const p = uv2s(lf.u, lf.v);
      const dw = roomRect.w * lf.scale;
      const dh = dw * (im.naturalHeight / im.naturalWidth);
      const flip = lf.speed > 0 ? -1 : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flip, 1);
      ctx.globalAlpha = 0.82;
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });
    ctx.restore();

    // 2. Golden Sunset Lagoon Glints & Floating Tropical Cocktail Tray
    for (let g = 0; g < 12; g++) {
      const gu = 0.52 + ((g * 0.039) % 0.44);
      const gv = 0.34 + ((g * 0.027) % 0.22);
      const gp = uv2s(gu, gv);
      const tw = (Math.sin(nowMs * 0.004 + g * 1.4) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.28 + tw * 0.60).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 7.5 * tw, 1.8 * tw, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (Date.now() < maldivesTrayUntil) {
      const tp = uv2s(0.578, 0.562);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.85, roomRect.h / 720), 'hotel');
    }
    ctx.restore();
  }

  function drawRoyalCruiseAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Streaming White Ocean-Liner Wake Foam Along Outer Sea Horizon & Sparkling Whirlpool Fountain!
    for (let w = 0; w < 10; w++) {
      const ph = ((nowMs * 0.00045 + w * 0.1) % 1);
      const wu = 0.04 + ph * 0.16;
      const wv = 0.42 + ph * 0.34;
      const wp = uv2s(wu, wv);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(Math.sin(ph * Math.PI) * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(wp.x, wp.y); ctx.lineTo(wp.x - 16, wp.y + 10); ctx.stroke();
    }

    // Turquoise Deck Whirlpool Fountain Jets (0.555, 0.485)
    const poolC = uv2s(0.555, 0.485);
    for (let r = 0; r < 3; r++) {
      const t = ((nowMs * 0.0014 + r * 0.33) % 1);
      ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - t) * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(poolC.x, poolC.y, roomRect.w * (0.02 + t * 0.045), roomRect.h * (0.009 + t * 0.018), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (Date.now() < cruiseTableUntil) {
      const tp = uv2s(0.798, 0.688);
      drawCelTableFeast(ctx, tp.x, tp.y, Math.max(0.86, roomRect.h / 710), 'sky_steak');
    }

    if (Date.now() < cruiseWaltzUntil) {
      const wp = uv2s(0.495, 0.665);
      for (let n = 0; n < 4; n++) {
        const ph = ((nowMs * 0.0008 + n * 0.25) % 1);
        drawCelMelodyNote(ctx, wp.x - 24 + n * 16, wp.y - 30 - ph * 48, 8.5, n % 2 === 0 ? '#fde047' : '#f9a8d4', Math.sin(ph * Math.PI));
      }
    }

    if (cruiseHornStartedAt > 0 && nowMs - cruiseHornStartedAt < 2800) {
      const hp = uv2s(0.555, 0.225);
      const el = (nowMs - cruiseHornStartedAt) / 2800;
      ctx.strokeStyle = `rgba(253, 224, 71, ${((1 - el) * 0.65).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(hp.x, hp.y, 18 + el * 85, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ==========================================================================
  // v25: UNIVERSAL 5-MAP STEERABLE COUPLE BOAT RENDERER + 6 PROGRAM RENDERERS
  // ==========================================================================
  function drawCoupleBoatOnWater(ctx, roomRect, nowMs) {
    const cfg = BOAT_CONFIGS[currentVenue];
    if (!cfg) return;
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.84, roomRect.h / 720);

    // Subtle dock glint when boat is moored / ready to board
    if (!coupleBoat.active || coupleBoat.venue !== currentVenue) {
      const dp = uv2s(cfg.dockU, cfg.dockV);
      drawInteractiveGlint(ctx, dp.x, dp.y - 10 * sc, nowMs, '#7dd3fc');
      // Draw moored empty vessel gently bobbing near spawn/dock on Venice & Fishing!
      if (currentVenue === 'venice' || currentVenue === 'fishing') {
        const mp = uv2s(currentVenue === 'venice' ? 0.37 : 0.56, currentVenue === 'venice' ? 0.70 : 0.69);
        drawVesselHullAndRiders(ctx, mp.x, mp.y, sc * 0.92, cfg.kind, 1, nowMs, false, false, 0, false);
      }
      return;
    }

    // 1. Sparkling Trailing V-Wake Water Ripples
    ctx.save();
    coupleBoat.wakes.forEach(wk => {
      const age = (nowMs - wk.bornAt) / 1650;
      if (age >= 1) return;
      const wp = uv2s(wk.u, wk.v);
      const a = (1 - age) * 0.55;
      ctx.strokeStyle = `rgba(224, 242, 254, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(wp.x, wp.y + 4 * sc, (14 + age * 36) * sc, (4 + age * 11) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Destination water ripple indicator when sailing to a clicked point
    if (coupleBoat.moving) {
      const tp = uv2s(coupleBoat.targetU, coupleBoat.targetV);
      const pulse = (nowMs * 0.003) % 1;
      ctx.strokeStyle = `rgba(125, 211, 252, ${((1 - pulse) * 0.75).toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y, (8 + pulse * 18) * sc, (3.5 + pulse * 7) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Active Steerable Couple Vessel + Seated Couple Riders!
    const bp = uv2s(coupleBoat.u, coupleBoat.v);
    const vesselScale = sc * (currentVenue === 'park' ? 0.80 : (currentVenue === 'hangang' ? 0.86 : 1.04));
    drawVesselHullAndRiders(
      ctx,
      bp.x,
      bp.y,
      vesselScale,
      cfg.kind,
      coupleBoat.facing,
      nowMs,
      coupleBoat.girl,
      coupleBoat.boy,
      coupleBoat.oarPhase,
      coupleBoat.moving
    );
  }

  function drawVesselHullAndRiders(ctx, x, y, sc, kind, facing, nowMs, girlIn, boyIn, oarPhase, moving) {
    const bob = Math.sin(nowMs * 0.0036) * 2.4 * sc;
    const rock = Math.sin(nowMs * 0.0027) * 0.028;
    const dir = facing >= 0 ? 1 : -1; // +1 faces right (+X in local coords after scale(dir, 1))

    ctx.save();
    ctx.translate(x, y + bob);
    // Water reflection shadow beneath hull
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, 48 * sc, 11 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    ctx.rotate(rock);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const riderH = 54 * sc;
    const drawSeatedPair = (yOff = -10 * sc, spread = 13 * sc) => {
      // Unflip inside portrait box if needed so faces aren't distorted
      ctx.save();
      if (girlIn) {
        ctx.save();
        ctx.translate(boyIn ? -spread : 0, yOff);
        ctx.scale(dir, 1);
        drawRiderPortraitInBox(ctx, 'girl', 0, 0, riderH, 'sit');
        ctx.restore();
      }
      if (boyIn) {
        ctx.save();
        ctx.translate(girlIn ? spread : 0, yOff);
        ctx.scale(dir, 1);
        drawRiderPortraitInBox(ctx, 'boy', 0, 0, riderH, 'sit');
        ctx.restore();
      }
      ctx.restore();
    };

    if (kind === 'gondola') {
      // Royal Venetian Black & Gold Gondola with Crimson Velvet Sofa & Bow Lantern
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-24 * sc, -13 * sc, 44 * sc, 14 * sc, 5 * sc);
      ctx.fill(); ctx.stroke();

      drawSeatedPair(-20 * sc, 12 * sc);

      // Sleek curved ebony hull + golden trim & iconic Venetian Ferro prow (+X front)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-56 * sc, -18 * sc);
      ctx.quadraticCurveTo(-42 * sc, 9 * sc, 0, 9 * sc);
      ctx.quadraticCurveTo(44 * sc, 9 * sc, 58 * sc, -22 * sc);
      ctx.quadraticCurveTo(48 * sc, -4 * sc, 0, -3 * sc);
      ctx.quadraticCurveTo(-44 * sc, -4 * sc, -56 * sc, -18 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Golden Ferro bow crest & warm brass lantern
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(58 * sc, -24 * sc, 3.6 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.34)';
      ctx.beginPath(); ctx.arc(43 * sc, -13 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(43 * sc, -13 * sc, 2.8 * sc, 0, Math.PI * 2); ctx.fill();

      // Sweeping wooden gondolier oar
      const sweep = Math.sin(oarPhase) * 14 * sc;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.4 * sc;
      ctx.beginPath();
      ctx.moveTo(-30 * sc, -10 * sc);
      ctx.lineTo(-38 * sc + sweep, 16 * sc);
      ctx.stroke();
    } else if (kind === 'rowboat') {
      // Hand-Crafted Cedar Lake Rowboat with Glowing Paper Bow Lantern & Twin Rowing Oars
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -2 * sc, 44 * sc, 11 * sc, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      drawSeatedPair(-18 * sc, 13 * sc);

      const hg = ctx.createLinearGradient(0, -8 * sc, 0, 10 * sc);
      hg.addColorStop(0, '#d97706');
      hg.addColorStop(1, '#78350f');
      ctx.fillStyle = hg;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-44 * sc, -6 * sc);
      ctx.quadraticCurveTo(-36 * sc, 10 * sc, 0, 10 * sc);
      ctx.quadraticCurveTo(38 * sc, 10 * sc, 48 * sc, -8 * sc);
      ctx.lineTo(36 * sc, -2 * sc);
      ctx.lineTo(-36 * sc, -2 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Warm hanging bow paper lantern
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(42 * sc, -6 * sc); ctx.lineTo(46 * sc, -18 * sc); ctx.stroke();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.beginPath(); ctx.arc(46 * sc, -13 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(46 * sc, -13 * sc, 3.5 * sc, 4.8 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Foreground rowing oar dipping rhythmically into the lake
      const rowAng = Math.sin(oarPhase) * 0.48;
      ctx.save();
      ctx.translate(-4 * sc, -1 * sc);
      ctx.rotate(rowAng);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.5 * sc;
      ctx.beginPath(); ctx.moveTo(0, -3 * sc); ctx.lineTo(-10 * sc, 16 * sc); ctx.stroke();
      ctx.restore();
    } else if (kind === 'swanboat') {
      // Pastel White & Rose-Pink Heart Canopy Swan Pedal-Boat!
      // Heart parasol canopy posts & pink scalloped roof
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2.0 * sc;
      ctx.beginPath();
      ctx.moveTo(-22 * sc, -6 * sc); ctx.lineTo(-20 * sc, -38 * sc);
      ctx.moveTo(16 * sc, -6 * sc);  ctx.lineTo(14 * sc, -38 * sc);
      ctx.stroke();

      drawSeatedPair(-18 * sc, 12 * sc);

      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#db2777';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-3 * sc, -39 * sc, 26 * sc, 7 * sc, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      drawCelGlossyHeart(ctx, -3 * sc, -45 * sc, 5.5 * sc);

      // White swan hull + graceful curved swan neck & crowned head at +X bow
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-34 * sc, -6 * sc, 64 * sc, 15 * sc, 8 * sc);
      ctx.fill(); ctx.stroke();

      // Pink wing trim
      ctx.fillStyle = '#fce7f3';
      ctx.strokeStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(-4 * sc, 1 * sc, 20 * sc, 5 * sc, -0.08, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Swan neck & orange beak
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6.5 * sc;
      ctx.beginPath();
      ctx.moveTo(26 * sc, -4 * sc);
      ctx.quadraticCurveTo(38 * sc, -22 * sc, 30 * sc, -30 * sc);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(32 * sc, -30 * sc, 5.5 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(38 * sc, -29 * sc, 3.8 * sc, 2.0 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(34 * sc, -31 * sc, 1.2 * sc, 0, Math.PI * 2); ctx.fill();

      if (moving) {
        for (let s = 0; s < 3; s++) {
          const ph = ((nowMs * 0.005 + s * 0.33) % 1);
          ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.8).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(-36 * sc - ph * 10 * sc, 5 * sc - Math.sin(ph * Math.PI) * 5 * sc, 2.4 * sc, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (kind === 'tubester') {
      // Iconic Hangang Circular LED Tubester Lounge Boat with Neon Rim & Translucent Dome Canopy!
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      ctx.moveTo(-20 * sc, -4 * sc); ctx.lineTo(-16 * sc, -36 * sc);
      ctx.moveTo(20 * sc, -4 * sc);  ctx.lineTo(16 * sc, -36 * sc);
      ctx.stroke();

      drawSeatedPair(-17 * sc, 13 * sc);

      // Glowing circular white hull + cyan-pink LED ring
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 2 * sc, 36 * sc, 11 * sc, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 5 * sc, 35 * sc, 9.5 * sc, 0, 0, Math.PI);
      ctx.stroke();

      // Warm glowing dome parasol top
      ctx.fillStyle = 'rgba(254, 249, 195, 0.82)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -34 * sc, 24 * sc, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      // Maldives Transparent Crystal-Glass Coral Kayak!
      ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-44 * sc, 0);
      ctx.quadraticCurveTo(0, -10 * sc, 46 * sc, 0);
      ctx.quadraticCurveTo(0, 11 * sc, -44 * sc, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      drawSeatedPair(-17 * sc, 12 * sc);

      // Translucent front rim highlight + double-bladed turquoise kayak paddle
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-42 * sc, 0);
      ctx.quadraticCurveTo(0, 9 * sc, 44 * sc, 0);
      ctx.stroke();

      const padAng = Math.sin(oarPhase) * 0.46;
      ctx.save();
      ctx.translate(4 * sc, -12 * sc);
      ctx.rotate(padAng);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.0 * sc;
      ctx.beginPath(); ctx.moveTo(-22 * sc, -6 * sc); ctx.lineTo(22 * sc, 6 * sc); ctx.stroke();
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath(); ctx.ellipse(-24 * sc, -7 * sc, 5.5 * sc, 2.5 * sc, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(24 * sc, 7 * sc, 5.5 * sc, 2.5 * sc, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawVeniceCanalAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.85, roomRect.h / 720);
    ctx.save();

    // 1. Golden Sunset Shimmer on the Emerald Canal
    for (let g = 0; g < 14; g++) {
      const gu = 0.14 + ((g * 0.061) % 0.78);
      const gv = 0.51 + ((g * 0.037) % 0.18);
      const gp = uv2s(gu, gv);
      const tw = (Math.sin(nowMs * 0.004 + g * 1.4) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.22 + tw * 0.56).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 8 * tw * sc, 1.8 * tw * sc, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Bridge of Sighs Brass Wish-Bell Chime Rings (0.534, 0.455)
    const bellP = uv2s(0.534, 0.455);
    if (veniceBellStartedAt > 0 && nowMs - veniceBellStartedAt < 3800) {
      const el = (nowMs - veniceBellStartedAt) / 1000;
      for (let r = 0; r < 3; r++) {
        const rt = ((el * 0.85 + r * 0.33) % 1);
        ctx.strokeStyle = `rgba(253, 224, 71, ${((1 - rt) * 0.78).toFixed(2)})`;
        ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(bellP.x, bellP.y, 12 + rt * 64, 0, Math.PI * 2); ctx.stroke();
      }
      drawCelGlossyHeart(ctx, bellP.x, bellP.y - 18 - (el % 1) * 18, 7 * sc);
    }

    // 3. Accordion Serenade Musical Notes Floating Over Canal / Gondola
    if (Date.now() < veniceSerenadeUntil) {
      const srcU = coupleBoat.active && coupleBoat.venue === 'venice' ? coupleBoat.u : 0.46;
      const srcV = coupleBoat.active && coupleBoat.venue === 'venice' ? coupleBoat.v - 0.05 : 0.62;
      const sp = uv2s(srcU, srcV);
      for (let n = 0; n < 4; n++) {
        const ph = ((nowMs * 0.00078 + n * 0.25) % 1);
        drawCelMelodyNote(ctx, sp.x - 20 + n * 14 + Math.sin(ph * 6 + n) * 8, sp.y - ph * 52, 8.5 * sc, n % 2 === 0 ? '#fde047' : '#fb7185', Math.sin(ph * Math.PI));
      }
    }

    // 4. Gelato & Tiramisu Dessert Platter on Canal Bistro Table (0.862, 0.672)
    if (Date.now() < veniceGelatoUntil) {
      const tp = uv2s(0.862, 0.672);
      drawCelTableFeast(ctx, tp.x, tp.y, sc, 'cafe');
    }
    ctx.restore();
  }

  function drawCelFishIcon(ctx, x, y, r, col, finCol, angle = -0.35) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = finCol;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.lineTo(-r * 1.45, -r * 0.55);
    ctx.lineTo(-r * 1.45, r * 0.55);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(r * 0.15, -r * 0.18, r * 0.45, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(r * 0.55, -r * 0.10, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawFishingLakeAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.86, roomRect.h / 720);
    ctx.save();

    // 1. Warm Post Paper Lantern Glows Along Timber Deck
    [[0.056, 0.415], [0.178, 0.408], [0.298, 0.402], [0.498, 0.408]].forEach(([lu, lv], idx) => {
      const lp = uv2s(lu, lv);
      const pulse = 0.78 + Math.sin(nowMs * 0.004 + idx * 1.5) * 0.22;
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.20 * pulse).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.028, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Sizzling Charcoal Grilled-Fish Feast on Stone Hearth & Picnic Table (0.192, 0.552)
    if (Date.now() < fishingGrillUntil) {
      const gp = uv2s(0.192, 0.552);
      drawCelTableFeast(ctx, gp.x, gp.y, sc, 'sky_steak');
      const grillFire = uv2s(0.098, 0.525);
      drawCelFishIcon(ctx, grillFire.x, grillFire.y - 4 * sc, 9 * sc, '#f59e0b', '#b45309', 0);
    }

    // 3. Live Interactive Fishing Rod, Line, Floating Bobber & Leaping Caught Fish!
    if (fishingProg.phase !== 'idle') {
      const chars = bridge?.getCharacters?.();
      const anglerCh = chars?.[fishingProg.angler];
      const inBoat = isRoleInCoupleBoat(fishingProg.angler);
      const baseU = inBoat ? coupleBoat.u : (anglerCh?.u ?? 0.425);
      const baseV = inBoat ? coupleBoat.v : (anglerCh?.v ?? 0.648);
      const handP = uv2s(baseU + 0.018, baseV - (inBoat ? 0.035 : 0.095));
      const isBite = fishingProg.phase === 'bite';
      const rodFlex = isBite ? Math.sin(nowMs * 0.045) * 8 * sc : Math.sin(nowMs * 0.004) * 2 * sc;
      const tipX = handP.x + 54 * sc;
      const tipY = handP.y - 42 * sc + rodFlex;
      const bobP = uv2s(fishingProg.bobberU, fishingProg.bobberV);
      const bobSink = isBite ? (Math.sin(nowMs * 0.055) * 5 + 4) * sc : Math.sin(nowMs * 0.005) * 2.2 * sc;

      // Arching bamboo fishing rod
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3.0 * sc;
      ctx.beginPath();
      ctx.moveTo(handP.x, handP.y);
      ctx.quadraticCurveTo((handP.x + tipX) * 0.5, tipY - 12 * sc, tipX, tipY);
      ctx.stroke();

      // Taut silver fishing line to bobber
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      if (fishingProg.phase === 'caught' && fishingProg.lastCatch) {
        const el = Math.min(1, (Date.now() - fishingProg.catchStartedAt) / 1400);
        const fx = bobP.x + (tipX - bobP.x) * el;
        const fy = bobP.y + (tipY - bobP.y) * el - Math.sin(el * Math.PI) * 68 * sc;
        ctx.lineTo(fx, fy);
        ctx.stroke();
        drawFourPointStar(ctx, fx, fy - 14 * sc, 9 * sc, '#fde047', 1);
        drawCelFishIcon(ctx, fx, fy, 14 * sc, fishingProg.lastCatch.col, fishingProg.lastCatch.fin, -0.5 + el * 1.1);
      } else {
        ctx.quadraticCurveTo((tipX + bobP.x) * 0.5, Math.max(tipY, bobP.y) + (isBite ? 0 : 12 * sc), bobP.x, bobP.y + bobSink);
        ctx.stroke();

        // Concentric water rings around bobber
        const ringCount = isBite ? 3 : 2;
        for (let r = 0; r < ringCount; r++) {
          const ph = ((nowMs * (isBite ? 0.0042 : 0.0014) + r / ringCount) % 1);
          ctx.strokeStyle = isBite
            ? `rgba(253, 224, 71, ${((1 - ph) * 0.90).toFixed(2)})`
            : `rgba(224, 242, 254, ${((1 - ph) * 0.65).toFixed(2)})`;
          ctx.lineWidth = isBite ? 2.2 : 1.3;
          ctx.beginPath();
          ctx.ellipse(bobP.x, bobP.y + 3 * sc, (6 + ph * (isBite ? 34 : 20)) * sc, (2.5 + ph * (isBite ? 13 : 7)) * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Red-and-white cel-shaded fishing bobber float
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(bobP.x, bobP.y + bobSink, 5.2 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(bobP.x, bobP.y + bobSink, 5.2 * sc, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.0 * sc;
        ctx.beginPath(); ctx.moveTo(bobP.x, bobP.y + bobSink - 5 * sc); ctx.lineTo(bobP.x, bobP.y + bobSink - 12 * sc); ctx.stroke();

        if (isBite) {
          drawBannerPill(ctx, bobP.x, bobP.y - 28 * sc, '❗ 입질 왔다!! [클릭 / Space]', 'rgba(225, 29, 72, 0.95)', 12);
        }
      }
    }
    ctx.restore();
  }

  function drawKartCircuitAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.85, roomRect.h / 720);
    ctx.save();

    // 1. Pulsing Neon Boost Pad Chevrons & Next Race Checkpoint Beacon!
    KART_BOOST_PADS.forEach((pad, idx) => {
      const pp = uv2s(pad.u, pad.v);
      const pulse = (Math.sin(nowMs * 0.008 + idx * 1.3) + 1) * 0.5;
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.12 + pulse * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(pp.x, pp.y, 20 * sc, 9 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    if (kartRace.active && KART_CHECKPOINTS[kartRace.cpIndex]) {
      const cp = KART_CHECKPOINTS[kartRace.cpIndex];
      const cpp = uv2s(cp.u, cp.v);
      const pulse = (Math.sin(nowMs * 0.009) + 1) * 0.5;
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 + pulse * 0.40).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(cpp.x, cpp.y, (32 + pulse * 8) * sc, (14 + pulse * 4) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      drawBannerPill(ctx, cpp.x, cpp.y - 26 * sc, kartRace.cpIndex === 3 ? '🏁 결승선 통과!' : `🚩 체크포인트 ${kartRace.cpIndex + 1}/4`, 'rgba(234, 179, 8, 0.92)', 11);
    }

    // 2. Asphalt Tire Drift & Turbo Flame Trails
    iceTrails.forEach(tr => {
      const age = (nowMs - tr.bornAt) / 3000;
      const a = Math.max(0, (1 - age) * (tr.boost ? 0.80 : 0.36));
      const p1 = uv2s(tr.u1, tr.v1);
      const p2 = uv2s(tr.u2, tr.v2);
      ctx.strokeStyle = tr.boost
        ? (tr.role === 'girl' ? `rgba(244, 114, 182, ${a.toFixed(3)})` : `rgba(56, 189, 248, ${a.toFixed(3)})`)
        : `rgba(30, 41, 59, ${a.toFixed(3)})`;
      ctx.lineWidth = tr.boost ? 4.4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(p1.x - 6, p1.y); ctx.lineTo(p2.x - 6, p2.y);
      ctx.moveTo(p1.x + 6, p1.y + 2); ctx.lineTo(p2.x + 6, p2.y + 2);
      ctx.stroke();
    });

    // 3. Render Full 3-Layer Cel-Shaded Couple Racing Go-Karts (Depth-Sorted by V!)
    const chars = bridge?.getCharacters?.();
    if (chars) {
      const racers = ['girl', 'boy']
        .filter(r => chars[r]?.inRoom && kartMounted[r])
        .sort((a, b) => chars[a].v - chars[b].v);

      racers.forEach(role => {
        const ch = chars[role];
        const kp = uv2s(ch.u, ch.v);
        const depth = 0.78 + ch.v * 0.32;
        const kSc = sc * depth * 0.98;
        const dir = ch.facing >= 0 ? 1 : -1;
        const boosted = isRoleSpeedBoosted(role);
        const isMoving = ch.pose === 'walk';
        const bodyMain = role === 'girl' ? '#f43f5e' : '#0284c7';
        const bodyLight = role === 'girl' ? '#fbcfe8' : '#bae6fd';
        const vib = isMoving ? Math.sin(nowMs * 0.045 + (role === 'boy' ? 1 : 0)) * 1.3 * kSc : 0;

        ctx.save();
        ctx.translate(kp.x, kp.y + vib);

        // Kart asphalt shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
        ctx.beginPath();
        ctx.ellipse(0, 4 * kSc, 36 * kSc, 11 * kSc, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.scale(dir, 1);

        // Twin turbo exhaust flames when moving or boosted (-X rear)
        if (isMoving || boosted) {
          const fLen = (boosted ? 24 : 11) * kSc * (0.78 + Math.sin(nowMs * 0.05) * 0.22);
          ctx.fillStyle = boosted ? 'rgba(56, 189, 248, 0.88)' : 'rgba(251, 146, 60, 0.82)';
          ctx.beginPath();
          ctx.moveTo(-30 * kSc, -6 * kSc);
          ctx.lineTo(-30 * kSc - fLen, -3 * kSc);
          ctx.lineTo(-30 * kSc, 0);
          ctx.closePath();
          ctx.fill();
        }

        // Rear spoiler wing & rear rubber wheel
        ctx.fillStyle = bodyMain;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-26 * kSc, -8 * kSc);
        ctx.lineTo(-34 * kSc, -22 * kSc);
        ctx.lineTo(-22 * kSc, -22 * kSc);
        ctx.lineTo(-18 * kSc, -8 * kSc);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Seated Driver Portrait inside Kart Cockpit!
        ctx.save();
        ctx.translate(-3 * kSc, -23 * kSc);
        ctx.scale(dir, 1);
        drawRiderPortraitInBox(ctx, role, 0, 0, 56 * kSc, 'sit');
        ctx.restore();

        // Sleek aerodynamic Go-Kart chassis fairing & steering wheel (+X front)
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2 * kSc;
        ctx.beginPath();
        ctx.moveTo(8 * kSc, -9 * kSc);
        ctx.lineTo(3 * kSc, -18 * kSc);
        ctx.stroke();

        ctx.fillStyle = bodyMain;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-30 * kSc, -2 * kSc);
        ctx.lineTo(-24 * kSc, -11 * kSc);
        ctx.lineTo(10 * kSc, -10 * kSc);
        ctx.lineTo(24 * kSc, -15 * kSc);
        ctx.lineTo(34 * kSc, -3 * kSc);
        ctx.lineTo(30 * kSc, 5 * kSc);
        ctx.lineTo(-28 * kSc, 5 * kSc);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Racing stripe & number badge
        ctx.fillStyle = bodyLight;
        ctx.beginPath();
        ctx.roundRect(-16 * kSc, -7 * kSc, 36 * kSc, 4.5 * kSc, 2 * kSc);
        ctx.fill();

        // Front & Rear Racing Slick Tires with Spinning Spokes
        [-20 * kSc, 21 * kSc].forEach(wx => {
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(wx, 3 * kSc, 8.2 * kSc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.arc(wx, 3 * kSc, 3.8 * kSc, 0, Math.PI * 2); ctx.fill();
          if (isMoving) {
            const spA = nowMs * 0.025;
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(wx - Math.cos(spA) * 3.5 * kSc, 3 * kSc - Math.sin(spA) * 3.5 * kSc);
            ctx.lineTo(wx + Math.cos(spA) * 3.5 * kSc, 3 * kSc + Math.sin(spA) * 3.5 * kSc);
            ctx.stroke();
          }
        });

        ctx.restore();
      });
    }
    ctx.restore();
  }

  function drawCableCarSkywalkAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.85, roomRect.h / 720);
    ctx.save();

    // 1. Shimmering Glass-Floor Skywalk Caustics (Right Cliff Bridge)
    for (let g = 0; g < 6; g++) {
      const gu = 0.56 + g * 0.046;
      const gv = 0.72 - g * 0.015;
      const gp = uv2s(gu, gv);
      const tw = (Math.sin(nowMs * 0.0035 + g * 1.3) + 1) * 0.5;
      drawFourPointStar(ctx, gp.x, gp.y, (3 + tw * 3) * sc, '#e0f2fe', 0.35 + tw * 0.45);
    }

    // 2. Custom Couple Engraved Heart Love-Padlocks on the Heart Railing (0.422, 0.655) + Golden Key Toss Arc!
    const railC = uv2s(0.422, 0.648);
    couplePadlocks.forEach((lk, idx) => {
      const col = ['#fb7185', '#38bdf8', '#fde047', '#c084fc', '#4ade80'][idx % 5];
      const ang = (idx * 2.15) % (Math.PI * 2);
      const lx = railC.x + Math.cos(ang) * (10 + (idx % 3) * 7) * sc;
      const ly = railC.y + Math.sin(ang) * (12 + (idx % 3) * 8) * sc;
      drawCelGlossyHeart(ctx, lx, ly, 4.5 * sc);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(lx, ly - 2 * sc, 2.2 * sc, 0, Math.PI * 2); ctx.fill();
    });
    if (couplePadlocks.length > 0) {
      const latest = couplePadlocks[couplePadlocks.length - 1];
      drawBannerPill(ctx, railC.x, railC.y - 44 * sc, `🔐 ${latest.label} (${couplePadlocks.length}개 봉인 ♥)`, 'rgba(219, 39, 119, 0.88)', 10.5);
    }
    if (cablePadlockKeyArcAt > 0 && nowMs - cablePadlockKeyArcAt < 1100) {
      const t = (nowMs - cablePadlockKeyArcAt) / 1100;
      const kx = railC.x + t * 115 * sc;
      const ky = railC.y + t * 42 * sc - Math.sin(t * Math.PI) * 58 * sc;
      drawFourPointStar(ctx, kx, ky, 7 * sc, '#fde047', 1 - t * 0.4);
    }

    // 3. Panoramic Crystal Glass-Floor Fjord Cable-Car Cabin Gliding Along the Exact Diagonal Steel Cables!
    const cp = getCableCarCablePoint(cableCarPhase);
    const cabAnchor = uv2s(cp.u, cp.v);
    const cabW = Math.max(42, roomRect.w * 0.058 * (1 - cp.t * 0.24));
    const cabH = cabW * 0.94;
    const sway = Math.sin(nowMs * 0.0022) * 0.04;
    const girlIn = cableCarRide.girl;
    const boyIn = cableCarRide.boy;

    ctx.save();
    ctx.translate(cabAnchor.x, cabAnchor.y);
    ctx.rotate(sway);

    // Pulley trolley & hanger arm riding directly on the diagonal cable
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, cabH * 0.36); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(-5, 2, 3.8, 0, Math.PI * 2); ctx.arc(5, -3, 3.8, 0, Math.PI * 2); ctx.fill();

    const topY = cabH * 0.34;
    // Crystal panoramic glass cabin shell
    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-cabW * 0.5, topY, cabW, cabH, 12);
    ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.fillStyle = (girlIn || boyIn) ? 'rgba(254, 240, 138, 0.72)' : 'rgba(186, 230, 253, 0.52)';
    ctx.beginPath();
    ctx.roundRect(-cabW * 0.42, topY + cabH * 0.12, cabW * 0.84, cabH * 0.68, 8);
    ctx.fill();
    ctx.clip();
    if (girlIn) drawRiderPortraitInBox(ctx, 'girl', boyIn ? -cabW * 0.17 : 0, topY + cabH * 0.50, cabH * 0.76, 'emote_love');
    if (boyIn)  drawRiderPortraitInBox(ctx, 'boy',  girlIn ? cabW * 0.17 : 0, topY + cabH * 0.50, cabH * 0.76, 'emote_love');
    ctx.restore();

    // Rose-pink & sky panoramic trim band
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(-cabW * 0.46, topY + cabH * 0.82, cabW * 0.92, cabH * 0.09);
    ctx.restore();

    ctx.restore();
  }

  function drawCelTwoTierHeartCake(ctx, x, y, sc, decorated = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    // Gold cake stand
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, 8, 22, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Bottom tier
    ctx.fillStyle = decorated ? '#fff1f2' : '#fcd34d';
    ctx.strokeStyle = decorated ? '#f43f5e' : '#b45309';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-16, -6, 32, 13, 4); ctx.fill(); ctx.stroke();
    // Top tier
    ctx.beginPath(); ctx.roundRect(-11, -16, 22, 11, 3.5); ctx.fill(); ctx.stroke();
    if (decorated) {
      // Strawberry dots & glossy heart topper
      ctx.fillStyle = '#e11d48';
      [-11, -4, 4, 11].forEach(sx => {
        ctx.beginPath(); ctx.arc(sx, -5, 2.2, 0, Math.PI * 2); ctx.fill();
      });
      [-6, 0, 6].forEach(sx => {
        ctx.beginPath(); ctx.arc(sx, -16, 2.1, 0, Math.PI * 2); ctx.fill();
      });
      drawCelGlossyHeart(ctx, 0, -23, 5.2);
    }
    ctx.restore();
  }

  function drawCookingStudioAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.86, roomRect.h / 720);
    const islandP = uv2s(0.325, 0.545);
    const ovenP = uv2s(0.348, 0.390);
    const hearthP = uv2s(0.695, 0.435);
    const tableP = uv2s(0.840, 0.635);
    ctx.save();

    if (cookingStage === 0) {
      drawInteractiveGlint(ctx, islandP.x, islandP.y - 8 * sc, nowMs, '#fb7185');
    } else if (cookingStage === 1) {
      // Stage 1: Whipping Batter Bowl & Chopped Strawberries on Marble Island!
      const whiskX = islandP.x + Math.sin(nowMs * 0.025) * 6 * sc;
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(islandP.x, islandP.y, 13 * sc, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(whiskX, islandP.y - 2 * sc); ctx.lineTo(whiskX + 6 * sc, islandP.y - 18 * sc); ctx.stroke();
      drawBannerPill(ctx, islandP.x, islandP.y - 36 * sc, '🥣 1/4단계: 생크림 반죽 휘핑 & 생딸기 손질 중!', 'rgba(234, 88, 12, 0.92)', 11.5);
    } else if (cookingStage === 2) {
      // Stage 2: Flambé Skillet Flame & Glowing Oven / Hearth Baking Gauge!
      const prog = Math.min(100, Math.round(((nowMs - cookingBakeStartedAt) / 2600) * 100));
      drawFlickeringCandleFlame(ctx, islandP.x + 18 * sc, islandP.y - 4 * sc, nowMs, 0.2, 2.2 * sc);
      drawRisingSmokePuffs(ctx, ovenP.x, ovenP.y - 12 * sc, nowMs, 0.5, 0.9 * sc, '254, 243, 199', 0.36);
      drawRisingSmokePuffs(ctx, hearthP.x, hearthP.y - 18 * sc, nowMs, 1.4, 1.0 * sc, '254, 243, 199', 0.38);
      drawCelTwoTierHeartCake(ctx, islandP.x - 10 * sc, islandP.y, 0.85 * sc, false);
      drawBannerPill(ctx, islandP.x, islandP.y - 40 * sc, `🔥 2/4단계: 플람베 & 화덕 오븐 베이킹 (${prog}%)`, 'rgba(225, 29, 72, 0.93)', 11.5);
    } else if (cookingStage === 3) {
      // Stage 3: 2-Tier Strawberry Heart Anniversary Cake Assembled on Marble Island!
      drawCelTwoTierHeartCake(ctx, islandP.x, islandP.y - 2 * sc, 1.12 * sc, true);
      drawFourPointStar(ctx, islandP.x - 22 * sc, islandP.y - 18 * sc, 6 * sc, '#fde047', 0.9);
      drawFourPointStar(ctx, islandP.x + 22 * sc, islandP.y - 22 * sc, 7 * sc, '#fb7185', 0.9);
      drawBannerPill(ctx, islandP.x, islandP.y - 46 * sc, '🎂 3/4단계: 2단 생딸기 하트 케이크 데코 완성!! (테이블에서 시식해보세요)', 'rgba(219, 39, 119, 0.94)', 11.5);
    } else if (cookingStage >= 4) {
      // Stage 4: Plated Anniversary Heart Cake & Pasta Feast on the Round Oak Tasting Table!
      drawCelTableFeast(ctx, tableP.x - 14 * sc, tableP.y + 4 * sc, 0.85 * sc, 'sky_steak');
      drawCelTwoTierHeartCake(ctx, tableP.x + 12 * sc, tableP.y - 2 * sc, 0.96 * sc, true);
      drawFourPointStar(ctx, tableP.x, tableP.y - 28 * sc, 6.5 * sc, '#fde047', 0.9);
    }
    ctx.restore();
  }

  function drawCelPotteryVessel(ctx, x, y, sc, stage, spinAngle, isBoy = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Spinning wheel concentric groove lines on stages 1..2
    if (stage <= 2) {
      ctx.save();
      ctx.scale(1, 0.38);
      ctx.rotate(spinAngle);
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 4, 15, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    if (stage === 1) {
      // Raw centered porcelain clay mound
      ctx.fillStyle = '#d6d3d1';
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(-12, -13, 0, -14);
      ctx.quadraticCurveTo(12, -13, 11, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      // Shaped couple ceramic mug / vase (stage 2: raw clay, stage 3: pastel glaze, stage 4: high-gloss fired!)
      const wobble = stage === 2 ? Math.sin(spinAngle * 2) * 1.1 : 0;
      const bodyCol = stage === 2 ? '#e7e5e4' : (isBoy ? '#bae6fd' : '#fbcfe8');
      const rimCol  = stage === 2 ? '#78716c' : (isBoy ? '#0284c7' : '#db2777');
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.bezierCurveTo(-14 - wobble, -7, -11 + wobble, -18, -10, -23);
      ctx.lineTo(10, -23);
      ctx.bezierCurveTo(11 - wobble, -18, 14 + wobble, -7, 9, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Mug handle on stage >= 3
      if (stage >= 3) {
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(11, -11, 5.5, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        drawCelGlossyHeart(ctx, 0, -11, 4.4);
      }
      // Fired porcelain specular highlight on stage 4
      if (stage >= 4) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath(); ctx.ellipse(-5, -13, 2.2, 6.2, -0.15, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawPotteryAtelierAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.86, roomRect.h / 720);
    // Exact centers of the twin flat metal potter's wheel heads in venue_pottery.jpg!
    const wheelL = uv2s(0.232, 0.580);
    const wheelR = uv2s(0.304, 0.612);
    const kilnP  = uv2s(0.718, 0.452);
    const paintT = uv2s(0.802, 0.642);
    ctx.save();

    if (potteryStage === 0) {
      drawInteractiveGlint(ctx, wheelL.x, wheelL.y - 6 * sc, nowMs, '#fde047');
      drawInteractiveGlint(ctx, wheelR.x, wheelR.y - 6 * sc, nowMs, '#38bdf8');
    } else if (potteryStage === 1 || potteryStage === 2) {
      drawCelPotteryVessel(ctx, wheelL.x, wheelL.y, 0.95 * sc, potteryStage, potteryWheelAngle, false);
      drawCelPotteryVessel(ctx, wheelR.x, wheelR.y, 0.95 * sc, potteryStage, -potteryWheelAngle, true);
      drawBannerPill(
        ctx,
        (wheelL.x + wheelR.x) * 0.5,
        wheelL.y - 46 * sc,
        potteryStage === 1
          ? '🧱 1/4단계: 회전 물레 위에 백자 점토 올리기!'
          : '🌀 2/4단계: 빙글빙글 회전 물레로 커플 도자기 성형 중!',
        'rgba(180, 83, 9, 0.92)',
        11.5
      );
    } else if (potteryStage === 3) {
      drawCelPotteryVessel(ctx, paintT.x - 16 * sc, paintT.y, 1.0 * sc, 3, 0, false);
      drawCelPotteryVessel(ctx, paintT.x + 16 * sc, paintT.y + 3 * sc, 1.0 * sc, 3, 0, true);
      drawBannerPill(ctx, paintT.x, paintT.y - 44 * sc, '🎨 3/4단계: 핑크·셀라돈 유약 & 커플 하트 핸드페인팅 완료!', 'rgba(219, 39, 119, 0.92)', 11.5);
    } else if (potteryStage >= 4) {
      // Blazing brick kiln glow + finished glossy couple mugs on workbench!
      if (nowMs - potteryKilnStartedAt < 3500) {
        const kg = ctx.createRadialGradient(kilnP.x, kilnP.y, 4, kilnP.x, kilnP.y, roomRect.w * 0.08);
        kg.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
        kg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = kg;
        ctx.beginPath(); ctx.arc(kilnP.x, kilnP.y, roomRect.w * 0.08, 0, Math.PI * 2); ctx.fill();
      }
      drawCelPotteryVessel(ctx, paintT.x - 16 * sc, paintT.y, 1.06 * sc, 4, 0, false);
      drawCelPotteryVessel(ctx, paintT.x + 16 * sc, paintT.y + 3 * sc, 1.06 * sc, 4, 0, true);
      drawFourPointStar(ctx, paintT.x, paintT.y - 26 * sc, 7 * sc, '#fde047', 0.92);
    }

    // Floating Ceramic Music-Box Waltz Notes
    if (Date.now() < potteryMusicBoxUntil) {
      for (let n = 0; n < 4; n++) {
        const ph = ((nowMs * 0.00075 + n * 0.25) % 1);
        drawCelMelodyNote(ctx, paintT.x - 18 + n * 13 + Math.sin(ph * 6 + n) * 7, paintT.y - 16 - ph * 52, 8.5 * sc, n % 2 === 0 ? '#fde047' : '#f472b6', Math.sin(ph * Math.PI));
      }
    }

    ctx.restore();
  }

  // ==========================================================================
  // v26: AAA GRAND CHRISTMAS TREE SANCTUARY RENDERER (xmastree)
  // ==========================================================================
  function drawCelXmasOrnament(ctx, x, y, sc, orn, nowMs, litFactor = 1) {
    const sway = Math.sin(nowMs * 0.0028 + (orn.seed || 0) * 2.1) * 0.14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);

    // Golden hanging hook thread
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(0, -8 * sc);
    ctx.lineTo(0, 0);
    ctx.stroke();

    if (litFactor > 0.25) {
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.22 * litFactor).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 5 * sc, 12 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    const r = 6.5 * sc;
    const kind = orn.kind || 'ruby_heart';

    if (kind === 'ruby_heart') {
      const g = ctx.createRadialGradient(-r * 0.3, 3 * sc, 1, 0, 5 * sc, r);
      g.addColorStop(0, '#fda4af');
      g.addColorStop(0.55, '#e11d48');
      g.addColorStop(1, '#881337');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 5.5 * sc, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-2.2 * sc, -1.2 * sc, 4.4 * sc, 2.2 * sc);
      drawCelGlossyHeart(ctx, 0, 5.5 * sc, 3.2 * sc);
    } else if (kind === 'gold_star') {
      drawFourPointStar(ctx, 0, 5.5 * sc, 9.2 * sc, '#fde047', 0.98);
      drawFourPointStar(ctx, 0, 5.5 * sc, 5.0 * sc, '#ffffff', 0.92);
    } else if (kind === 'gingerbread') {
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 2.2 * sc, 3.6 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-4.6 * sc, 5.2 * sc, 9.2 * sc, 5.8 * sc, 2.5 * sc); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, 7.2 * sc, 1.3 * sc, 0, Math.PI * 2); ctx.arc(0, 9.6 * sc, 1.3 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'carol_bell') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3.2 * sc, 1 * sc);
      ctx.quadraticCurveTo(-5.6 * sc, 8 * sc, -6.5 * sc, 10 * sc);
      ctx.lineTo(6.5 * sc, 10 * sc);
      ctx.quadraticCurveTo(5.6 * sc, 8 * sc, 3.2 * sc, 1 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0, 0.8 * sc, 2.3 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'candy_cane') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.4 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-1.8 * sc, 3.2 * sc, 3.0 * sc, Math.PI, 0);
      ctx.lineTo(1.2 * sc, 11.5 * sc);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([2.4 * sc, 2.4 * sc]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === 'ice_crystal') {
      ctx.save();
      ctx.translate(0, 5.5 * sc);
      ctx.rotate(nowMs * 0.0012 + (orn.seed || 0));
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5 * sc;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const a = (k * Math.PI) / 3;
        ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    } else if (kind === 'santa_stocking') {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-2.8 * sc, 2.5 * sc, 5.6 * sc, 7.5 * sc, 2 * sc);
      ctx.roundRect(-5.2 * sc, 7.2 * sc, 6.8 * sc, 4.2 * sc, 2 * sc);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(-3.4 * sc, 0.5 * sc, 6.8 * sc, 2.8 * sc, 1.2 * sc); ctx.fill();
    } else {
      // Romantic Fluttering Couple Wish Card!
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-5.2 * sc, 1.0 * sc, 10.4 * sc, 12.2 * sc, 2 * sc);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0, 1.2 * sc, 2.0 * sc, 0, Math.PI * 2); ctx.fill();
      drawCelGlossyHeart(ctx, 0, 7.4 * sc, 3.3 * sc);
    }

    ctx.restore();
  }

  function drawFlyingRudolphSleigh(ctx, roomRect, nowMs) {
    const sleighImg = getImg(ASSET_RUDOLPH_SLEIGH);
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.86, roomRect.h / 720);

    // 1. Sparkling Golden Stardust & Snow-Ribbon Contrail Behind Sleigh
    ctx.save();
    xmasSleigh.trail.forEach((tr, idx) => {
      const age = (nowMs - tr.bornAt) / 1350;
      if (age >= 1) return;
      const tp = uv2s(tr.u, tr.v);
      const a = (1 - age) * 0.72;
      drawFourPointStar(ctx, tp.x, tp.y + Math.sin(idx + nowMs * 0.005) * 4, (6.5 - age * 4.5) * sc, idx % 2 === 0 ? '#fde047' : '#bae6fd', a);
    });
    ctx.restore();

    if (!isImgReady(sleighImg)) return;

    const sp = uv2s(xmasSleigh.u, xmasSleigh.v);
    const girlIn = xmasSleigh.active && xmasSleigh.girl;
    const boyIn  = xmasSleigh.active && xmasSleigh.boy;
    const sw = roomRect.w * ((girlIn || boyIn) ? 0.195 : 0.150);
    const sh = sw * (sleighImg.naturalHeight / sleighImg.naturalWidth);
    // Sprite natively faces LEFT (-X): flipX = -1 when flying RIGHT (facing === 1)
    const flipX = xmasSleigh.facing === 1 ? -1 : 1;
    const pitch = Math.sin(nowMs * 0.0032) * 0.045;
    const hoverBob = Math.sin(nowMs * 0.0042) * 3.2 * sc;

    ctx.save();
    ctx.translate(sp.x, sp.y + hoverBob);
    ctx.scale(flipX, 1);
    ctx.rotate(pitch);

    // Soft magical golden glow beneath sleigh runners
    const ug = ctx.createRadialGradient(sw * 0.18, sh * 0.16, 4, sw * 0.18, sh * 0.16, sw * 0.42);
    ug.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    ug.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = ug;
    ctx.beginPath(); ctx.arc(sw * 0.18, sh * 0.16, sw * 0.42, 0, Math.PI * 2); ctx.fill();

    // Layer 1: Base Studio Rudolph Reindeer & Royal Sleigh Sprite
    ctx.drawImage(sleighImg, -sw * 0.5, -sh * 0.5, sw, sh);

    // Pulsing Ruby-Red Glow on Lead Rudolph's Nose (-0.472 * sw, -0.10 * sh)!
    const nosePulse = 0.72 + Math.sin(nowMs * 0.010) * 0.28;
    const ng = ctx.createRadialGradient(-sw * 0.472, -sh * 0.10, 1, -sw * 0.472, -sh * 0.10, 15 * sc * nosePulse);
    ng.addColorStop(0, 'rgba(255, 90, 110, 0.92)');
    ng.addColorStop(0.45, 'rgba(244, 63, 94, 0.42)');
    ng.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = ng;
    ctx.beginPath(); ctx.arc(-sw * 0.472, -sh * 0.10, 15 * sc * nosePulse, 0, Math.PI * 2); ctx.fill();

    // Layer 2: Seated Couple Riders Snugly Inside the Cream-Tufted Sleigh Cabin!
    if (girlIn || boyIn) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(sw * 0.08, -sh * 0.52, sw * 0.34, sh * 0.62);
      ctx.clip();
      if (girlIn) {
        ctx.save();
        ctx.translate(sw * (boyIn ? 0.20 : 0.24), -sh * 0.10);
        ctx.scale(flipX, 1);
        drawRiderPortraitInBox(ctx, 'girl', 0, 0, sh * 0.66, 'emote_love');
        ctx.restore();
      }
      if (boyIn) {
        ctx.save();
        ctx.translate(sw * (girlIn ? 0.29 : 0.24), -sh * 0.11);
        ctx.scale(flipX, 1);
        drawRiderPortraitInBox(ctx, 'boy', 0, 0, sh * 0.66, 'emote_love');
        ctx.restore();
      }
      ctx.restore();

      // Layer 3: Foreground Crimson-and-Gold Holly Armrest Slice Overdrawn Over Lower Laps!
      const sx = Math.round(sleighImg.naturalWidth * 0.58);
      const sy = Math.round(sleighImg.naturalHeight * 0.48);
      const sWidth = Math.round(sleighImg.naturalWidth * 0.38);
      const sHeight = Math.round(sleighImg.naturalHeight * 0.34);
      ctx.drawImage(
        sleighImg,
        sx, sy, sWidth, sHeight,
        -sw * 0.5 + sw * 0.58, -sh * 0.5 + sh * 0.48, sw * 0.38, sh * 0.34
      );
    }

    ctx.restore();
  }

  function drawGrandXmasTreeSquareAmbience(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const sc = Math.max(0.86, roomRect.h / 720);
    const ceremonyElapsed = xmasLightingStartedAt > 0 ? (nowMs - xmasLightingStartedAt) : -1;
    const inCeremony = ceremonyElapsed >= 0 && ceremonyElapsed < 5400;
    const palette = XMAS_LIGHT_PALETTES[xmasPaletteIdx % XMAS_LIGHT_PALETTES.length].cols;

    ctx.save();

    // 1. Undulating Emerald & Rose Holiday Aurora Borealis Curtains in the Upper Night Sky!
    const auroraBoost = (inCeremony && ceremonyElapsed >= 3200) ? 1.85 : 1.0;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let a = 0; a < 3; a++) {
      const yBase = roomRect.y + roomRect.h * (0.08 + a * 0.045);
      const ag = ctx.createLinearGradient(roomRect.x, yBase - 36, roomRect.x + roomRect.w, yBase + 36);
      ag.addColorStop(0, 'rgba(16, 185, 129, 0)');
      ag.addColorStop(0.28, `rgba(52, 211, 153, ${(0.11 * auroraBoost).toFixed(3)})`);
      ag.addColorStop(0.50, 'rgba(56, 189, 248, 0.04)');
      ag.addColorStop(0.74, `rgba(244, 114, 182, ${(0.09 * auroraBoost).toFixed(3)})`);
      ag.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.strokeStyle = ag;
      ctx.lineWidth = (22 + a * 8) * sc;
      ctx.beginPath();
      for (let step = 0; step <= 16; step++) {
        const t = step / 16;
        const ax = roomRect.x + t * roomRect.w;
        const ay = yBase + Math.sin(t * Math.PI * 3 + nowMs * 0.0011 + a * 1.4) * 18 * sc;
        if (step === 0) ctx.moveTo(ax, ay);
        else ctx.lineTo(ax, ay);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Cinematic Phase-1 Velvet Midnight Hush Overlay (0.0s .. 1.35s of Grand Tree Lighting Ceremony!)
    let waveCutoffV = 0.0; // bulbs with v >= waveCutoffV are lit
    if (inCeremony) {
      if (ceremonyElapsed < 1300) {
        const hush = Math.min(1, ceremonyElapsed / 380);
        ctx.fillStyle = `rgba(3, 7, 22, ${(0.56 * hush).toFixed(2)})`;
        ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
        waveCutoffV = 0.72; // tree dark during hush countdown!
      } else if (ceremonyElapsed < 3300) {
        const climbT = (ceremonyElapsed - 1300) / 2000; // 0 bottom -> 1 top
        const fadeOut = 1 - climbT * 0.85;
        ctx.fillStyle = `rgba(3, 7, 22, ${(0.48 * fadeOut).toFixed(2)})`;
        ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
        waveCutoffV = 0.66 - climbT * 0.58;

        // Ascending Golden Spiral Comet corkscrewing up the Giant Christmas Tree!
        const cometV = waveCutoffV;
        const halfW = 0.016 + ((Math.max(0.13, cometV) - 0.13) / 0.53) * 0.115;
        const helixAng = climbT * Math.PI * 7;
        const cometU = 0.500 + Math.sin(helixAng) * halfW;
        const cp = uv2s(cometU, cometV);
        for (let k = 0; k < 10; k++) {
          const backT = Math.max(0, climbT - k * 0.018);
          const bv = 0.66 - backT * 0.58;
          const bhw = 0.016 + ((Math.max(0.13, bv) - 0.13) / 0.53) * 0.115;
          const bu = 0.500 + Math.sin(backT * Math.PI * 7) * bhw;
          const bp = uv2s(bu, bv);
          drawFourPointStar(ctx, bp.x, bp.y, (13 - k * 1.1) * sc, k % 2 === 0 ? '#fef08a' : '#ffffff', 1 - k * 0.09);
        }
        const cg = ctx.createRadialGradient(cp.x, cp.y, 2, cp.x, cp.y, 38 * sc);
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        cg.addColorStop(0.4, 'rgba(253, 224, 71, 0.55)');
        cg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cp.x, cp.y, 38 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 3. Flying Studio Rudolph Sleigh (Soaring across the Starlit Aurora Sky!)
    drawFlyingRudolphSleigh(ctx, roomRect, nowMs);

    // 4. Optional Golden Guide Outline Around Giant Tree When Ornament-Decorating Mode is Active
    if (xmasDecorateMode) {
      const topA = uv2s(0.500, 0.135);
      const botL = uv2s(0.366, 0.665);
      const botR = uv2s(0.634, 0.665);
      const pulse = 0.55 + Math.sin(nowMs * 0.008) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(topA.x, topA.y);
      ctx.lineTo(botR.x, botR.y);
      ctx.quadraticCurveTo(uv2s(0.500, 0.690).x, uv2s(0.500, 0.690).y, botL.x, botL.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 5. 64-Bulb 7-Tier Dynamic Garland Fairy Lights & Bethlehem Star Crown!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    XMAS_TREE_BULBS.forEach(b => {
      if (b.v < waveCutoffV) return;
      const bp = uv2s(b.u, b.v);
      const col = palette[(b.idx + Math.floor(nowMs / 310)) % palette.length];
      const tw = (Math.sin(nowMs * 0.0068 + b.idx * 1.37) + 1) * 0.5;
      const r = (2.3 + tw * 2.1) * sc;

      ctx.fillStyle = col;
      ctx.globalAlpha = 0.24 + tw * 0.32;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, r * 3.1, 0, Math.PI * 2); ctx.fill();

      ctx.globalAlpha = 0.72 + tw * 0.28;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, r, 0, Math.PI * 2); ctx.fill();
    });

    // Bethlehem Star Peak at (0.500, 0.095) + Rotating Cathedral God-Rays!
    if (waveCutoffV <= 0.11) {
      const starP = uv2s(0.500, 0.095);
      const burst = (inCeremony && ceremonyElapsed >= 3250)
        ? (1 + Math.sin(Math.min(1, (ceremonyElapsed - 3250) / 1900) * Math.PI) * 0.95)
        : 1.0;
      const sg = ctx.createRadialGradient(starP.x, starP.y, 3, starP.x, starP.y, 64 * sc * burst);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      sg.addColorStop(0.32, 'rgba(254, 240, 138, 0.52)');
      sg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(starP.x, starP.y, 64 * sc * burst, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(starP.x, starP.y);
      ctx.rotate(nowMs * 0.00045);
      ctx.strokeStyle = `rgba(254, 249, 195, ${(0.34 * Math.min(1.4, burst)).toFixed(2)})`;
      ctx.lineWidth = 2.0 * sc;
      for (let ray = 0; ray < 8; ray++) {
        const ra = (ray * Math.PI) / 4;
        const rLen = (ray % 2 === 0 ? 48 : 30) * sc * burst;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ra) * rLen, Math.sin(ra) * rLen);
        ctx.stroke();
      }
      ctx.restore();
      drawFourPointStar(ctx, starP.x, starP.y, 17 * sc * burst, '#fef08a', 0.96);
    }
    ctx.restore();

    // 6. Couple-Hung Custom Cel-Shaded Ornaments & Wish Cards on the Giant Fir Branches!
    xmasOrnaments.forEach(orn => {
      const lit = orn.v >= waveCutoffV ? 1 : 0.15;
      const op = uv2s(orn.u, orn.v);
      drawCelXmasOrnament(ctx, op.x, op.y, sc, orn, nowMs, lit);
    });

    // 7. 5-Bell Golden Carol Pavilion Harmonic Shockwave Rings & Rising Notes!
    xmasBellRings.forEach(br => {
      const bell = XMAS_PAVILION_BELLS[br.idx];
      if (!bell) return;
      const t = (nowMs - br.bornAt) / 1600;
      if (t >= 1) return;
      const bp = uv2s(bell.u, bell.v);
      ctx.strokeStyle = `rgba(253, 224, 71, ${((1 - t) * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, (8 + t * 44) * sc, 0, Math.PI * 2); ctx.stroke();
      drawCelMelodyNote(ctx, bp.x + Math.sin(t * 7 + br.idx) * 10, bp.y - 10 - t * 46 * sc, 8.5 * sc, bell.col, 1 - t);
    });

    // 8. Swirling Enchanted Snow & Gold Stardust Strictly Clipped Inside the Right Crystal Snowglobe Gazebo!
    const domeC = uv2s(0.832, 0.585);
    const domeRx = roomRect.w * 0.088;
    const domeRy = roomRect.h * 0.155;
    const flurry = Date.now() < xmasSnowglobeFlurryUntil;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(domeC.x, domeC.y, domeRx, domeRy, 0, 0, Math.PI * 2);
    ctx.clip();
    const flakeN = flurry ? 34 : 18;
    for (let s = 0; s < flakeN; s++) {
      const ph = ((nowMs * (flurry ? 0.00075 : 0.00032) + s * (1 / flakeN)) % 1);
      const swirlX = domeC.x + Math.sin(ph * Math.PI * 4 + s * 1.7) * domeRx * 0.78;
      const swirlY = (domeC.y - domeRy * 0.85) + ph * domeRy * 1.7;
      ctx.fillStyle = s % 3 === 0 ? 'rgba(254, 240, 138, 0.88)' : 'rgba(255, 255, 255, 0.86)';
      ctx.beginPath(); ctx.arc(swirlX, swirlY, (1.5 + (s % 3) * 0.9) * sc, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 9. Warm Victorian Wreath Streetlamp Halos & Foreground Golden Snowflake Medallion Shimmer!
    [[0.036, 0.495], [0.332, 0.535], [0.690, 0.535], [0.964, 0.495]].forEach(([lu, lv], idx) => {
      const lp = uv2s(lu, lv);
      const p = 0.82 + Math.sin(nowMs * 0.004 + idx) * 0.18;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.18 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, roomRect.w * 0.028, 0, Math.PI * 2); ctx.fill();
    });
    const medP = uv2s(0.500, 0.905);
    drawFourPointStar(ctx, medP.x + Math.sin(nowMs * 0.002) * 26 * sc, medP.y, 4.2 * sc, '#fef08a', 0.48 + Math.sin(nowMs * 0.005) * 0.35);

    ctx.restore();
  }

  function drawEquippedIceSkates(ctx, baseW, baseH, boosted, nowMs, role = '') {
    if (currentVenue === 'ski' && role && skiSnowboard[role]) {
      // Sleek Cel-Shaded Pastel Couple Snowboard under Feet!
      ctx.save();
      const boardW = Math.max(30, baseW * 0.72);
      const boardH = Math.max(8, baseW * 0.14);
      const bg = ctx.createLinearGradient(-boardW * 0.5, 0, boardW * 0.5, 0);
      if (role === 'girl') {
        bg.addColorStop(0, '#f43f5e');
        bg.addColorStop(0.5, '#fbcfe8');
        bg.addColorStop(1, '#ec4899');
      } else {
        bg.addColorStop(0, '#0284c7');
        bg.addColorStop(0.5, '#bae6fd');
        bg.addColorStop(1, '#2563eb');
      }
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-boardW * 0.5, -boardH * 0.48, boardW, boardH, boardH * 0.5);
      ctx.fill();
      ctx.stroke();
      // Bindings
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-boardW * 0.22, -boardH * 0.52, 4.5, boardH * 1.04);
      ctx.fillRect(boardW * 0.14, -boardH * 0.52, 4.5, boardH * 1.04);
      ctx.restore();
      return;
    }
    if (currentVenue !== 'rink') return;
    ctx.save();
    const shoeY = -2;
    const footOffX = baseW * 0.135;
    const bladeLen = Math.max(11, baseW * 0.20);

    [-footOffX, footOffX].forEach(fx => {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(fx - bladeLen * 0.34, shoeY - 6, bladeLen * 0.68, 5, 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = boosted ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fx - bladeLen * 0.48, shoeY + 1.5);
      ctx.lineTo(fx + bladeLen * 0.42, shoeY + 1.5);
      ctx.quadraticCurveTo(fx + bladeLen * 0.56, shoeY + 1.5, fx + bladeLen * 0.52, shoeY - 2.5);
      ctx.stroke();
    });

    if (boosted) {
      const pulse = 0.7 + Math.sin(nowMs * 0.02) * 0.3;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -baseH * 0.45, baseW * 0.48, baseH * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVenueWorldOverCharacters(ctx, roomRect, nowMs, chars, myRole) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });

    // 1. Hand-in-Hand Heart Ribbon (ground walk)
    if (handInHand && chars?.girl?.inRoom && chars?.boy?.inRoom) {
      const gRide = getCharacterRideOverrideUV('girl');
      const bRide = getCharacterRideOverrideUV('boy');
      if (!gRide && !bRide) {
        const gp = uv2s(chars.girl.u, chars.girl.v);
        const bp = uv2s(chars.boy.u, chars.boy.v);
        if (Math.hypot(chars.girl.u - chars.boy.u, chars.girl.v - chars.boy.v) < 0.14) {
          const mx = (gp.x + bp.x) * 0.5;
          const my = (gp.y + bp.y) * 0.5 - roomRect.h * 0.078 + Math.sin(nowMs * 0.006) * 3;
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 77, 109, 0.62)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(gp.x, gp.y - roomRect.h * 0.072);
          ctx.quadraticCurveTo(mx, my + 8, bp.x, bp.y - roomRect.h * 0.072);
          ctx.stroke();
          drawCelGlossyHeart(ctx, mx, my - 3, 7.2 + Math.sin(nowMs * 0.008) * 0.9);
          ctx.restore();
        }
      }
    }

    // 2. Floating Balloons Held by Characters
    ['girl', 'boy'].forEach(role => {
      const stack = balloonStacks[role] || [];
      const ch = chars?.[role];
      if (!stack.length || !ch || !ch.inRoom || getCharacterRideOverrideUV(role)) return;
      const p = uv2s(ch.u, ch.v);
      const handY = p.y - roomRect.h * (ch.animalForm ? 0.07 : 0.11) - (ch.hopOffset || 0) * roomRect.h;

      ctx.save();
      stack.forEach((col, bIdx) => {
        const spreadX = (bIdx - (stack.length - 1) * 0.5) * 15 + (role === 'girl' ? -16 : 16);
        const bx = p.x + spreadX + Math.sin(nowMs * 0.003 + bIdx) * 4;
        const by = handY - roomRect.h * 0.11 - bIdx * 7 + Math.cos(nowMs * 0.004 + bIdx) * 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(p.x + (role === 'girl' ? -10 : 10), handY);
        ctx.quadraticCurveTo(bx, (handY + by) * 0.5, bx, by + 11);
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(bx, by, 10, 12.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath(); ctx.ellipse(bx - 3.5, by - 4, 2.5, 4, -0.4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    });

    // 3. Snowflakes, Flower Petals & Floating Meadow Dandelion Seeds
    if (
      currentVenue === 'rink' || currentVenue === 'ski' || currentVenue === 'igloo' || currentVenue === 'santa' ||
      currentVenue === 'xmastree' || currentVenue === 'park' || currentVenue === 'onsen' || currentVenue === 'botanical' ||
      currentVenue === 'ranch' || currentVenue === 'perfume'
    ) {
      ctx.save();
      ambientMotifs.forEach((m, mIdx) => {
        const p = uv2s(m.u, m.v);
        if (currentVenue === 'xmastree') {
          if (mIdx % 5 === 0) {
            drawFourPointStar(ctx, p.x, p.y, m.size * 0.72, '#fef9c3', 0.78);
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.beginPath(); ctx.arc(p.x, p.y, m.size * 0.46, 0, Math.PI * 2); ctx.fill();
          }
        } else if (currentVenue === 'rink' || currentVenue === 'ski' || currentVenue === 'igloo' || currentVenue === 'santa') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
          ctx.beginPath(); ctx.arc(p.x, p.y, m.size * 0.45, 0, Math.PI * 2); ctx.fill();
        } else if (currentVenue === 'ranch') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
          ctx.beginPath(); ctx.arc(p.x, p.y, m.size * 0.35, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(nowMs * 0.002 + m.phase);
          ctx.fillStyle = currentVenue === 'botanical' ? 'rgba(254, 240, 138, 0.72)' : 'rgba(255, 183, 206, 0.88)';
          ctx.beginPath(); ctx.ellipse(0, 0, m.size * 0.85, m.size * 0.48, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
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
          ctx.beginPath(); ctx.arc(p.x, p.y, 3.2 * (1 - t * 0.4), 0, Math.PI * 2); ctx.fill();
        });
      });
      ctx.restore();
    }

    // 5. Event Banners
    if (currentVenue === 'aquarium' && tankDive[myRole]?.active) {
      const d = tankDive[myRole];
      const cr = d.ridingIdx >= 0 ? bigCreatures[d.ridingIdx] : null;
      drawBannerPill(
        ctx,
        window.innerWidth * 0.5,
        96,
        cr
          ? `${cr.icon} [${cr.name}] 등에 탑승 중! 수조 클릭 또는 WASD로 함께 유영 (바닥 클릭 시 수조 퇴장)`
          : '🤿 수조 스노클 잠수 중! 고래상어·돌고래·만타가오리·거북이를 클릭하면 직접 올라탈 수 있어요!',
        'rgba(3, 105, 161, 0.92)',
        12.5
      );
    }
    if (currentVenue === 'rink' && starGame.active) {
      const remSec = Math.max(0, Math.ceil((starGame.endsAt - Date.now()) / 1000));
      drawBannerPill(
        ctx,
        window.innerWidth * 0.5,
        96,
        `⭐ 커플 빙판 별빛 레이스! 획득: ${starGame.score}개 · 남은 시간 ${remSec}초 (Shift: 부스터!)`,
        'rgba(2, 132, 199, 0.94)',
        13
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
    if (currentVenue === 'karaoke' && Date.now() < karaokeScoreBannerUntil) {
      const kp = uv2s(0.50, 0.23);
      drawBannerPill(ctx, kp.x, kp.y, '🎤 💯 100점!! 환상의 커플 듀엣 하모니 달성!! 🎉', 'rgba(219, 39, 119, 0.94)', 13);
    }
    if (currentVenue === 'witchcastle' && Date.now() < witchOrbBanner.expiresAt && witchOrbBanner.text) {
      const wp = uv2s(0.50, 0.24);
      drawBannerPill(ctx, wp.x, wp.y, witchOrbBanner.text, 'rgba(109, 40, 217, 0.94)', 12.5);
    }
    if (isRoleInCoupleBoat(myRole)) {
      const bCfg = BOAT_CONFIGS[currentVenue];
      drawBannerPill(
        ctx,
        window.innerWidth * 0.5,
        96,
        `${bCfg.icon} [${bCfg.name}] 운항 중! 물 위 클릭 또는 WASD로 자유 조종 (Shift: 쾌속 · 육지 클릭 시 하선)`,
        'rgba(3, 105, 161, 0.93)',
        12.5
      );
    }
    if (currentVenue === 'xmastree') {
      const cerEl = xmasLightingStartedAt > 0 ? (nowMs - xmasLightingStartedAt) : -1;
      if (cerEl >= 0 && cerEl < 5400) {
        let cerTxt = '✨ 그랜드 크리스마스 트리 점등 카운트다운... 3 · 2 · 1 !!';
        if (cerEl >= 1300 && cerEl < 3300) cerTxt = '🌟 황금 별빛이 대형 트리를 타고 꼭대기 베들레헴 별까지 피어오릅니다...!!';
        else if (cerEl >= 3300) cerTxt = '🎄✨ 메리 크리스마스!! 로열 자이언트 소원트리 그랜드 점등 완료!! 🎆♥';
        drawBannerPill(ctx, window.innerWidth * 0.5, 96, cerTxt, 'rgba(185, 28, 28, 0.95)', 13.5);
      } else if (isRoleInXmasSleigh(myRole)) {
        drawBannerPill(
          ctx,
          window.innerWidth * 0.5,
          96,
          '🦌 [루돌프 산타 하늘썰매] 비행 중! 밤하늘 클릭 또는 WASD 자유 비행 · Shift: 부스터 · 눈꽃 광장 클릭 시 착륙',
          'rgba(185, 28, 28, 0.93)',
          12.5
        );
      } else if (xmasDecorateMode) {
        const curBrush = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
        drawBannerPill(
          ctx,
          window.innerWidth * 0.5,
          96,
          `🎀 트리 꾸미기 모드 [선택: ${curBrush.name}] · 대형 트리 나뭇가지를 클릭해 달아보세요! (버튼 재클릭 시 오너먼트 종류 변경 · 현재 ${xmasOrnaments.length}개)`,
          'rgba(21, 128, 61, 0.94)',
          12.2
        );
      } else if (Date.now() < xmasGiftBanner.expiresAt && xmasGiftBanner.text) {
        drawBannerPill(
          ctx,
          window.innerWidth * 0.5,
          96,
          `🎁 [${xmasGiftBanner.title}] ${xmasGiftBanner.text}`,
          'rgba(190, 18, 60, 0.95)',
          12.8
        );
      }
    }
    if (currentVenue === 'fishing' && fishingProg.phase === 'caught' && fishingProg.lastCatch) {
      const fc = fishingProg.lastCatch;
      drawBannerPill(
        ctx,
        window.innerWidth * 0.5,
        coupleBoat.active ? 128 : 96,
        `🎣 월척!! [${fc.rarity} · ${fc.name}] 낚기 성공!! (수집 도감 ${fishingProg.dexSet.size}/${FISH_SPECIES.length}종 · 누적 ${fishingProg.totalCaught}마리)`,
        'rgba(5, 150, 105, 0.95)',
        12.5
      );
    }
    if (currentVenue === 'kart') {
      const now = Date.now();
      if (kartRace.active) {
        if (now < kartRace.countdownUntil) {
          const cnt = Math.max(1, Math.ceil((kartRace.countdownUntil - now) / 700));
          drawBannerPill(ctx, window.innerWidth * 0.5, 96, `🏎️ 레이스 출발 카운트다운... ${cnt}!!`, 'rgba(225, 29, 72, 0.95)', 14);
        } else {
          const sec = ((now - kartRace.countdownUntil) / 1000).toFixed(1);
          drawBannerPill(
            ctx,
            window.innerWidth * 0.5,
            96,
            `🏁 오션 서킷 레이스 LAP ${kartRace.lap}/${kartRace.totalLaps} · ⏱️ ${sec}초 · 노란 링 체크포인트(${kartRace.cpIndex + 1}/4)를 순서대로 통과하세요!`,
            'rgba(15, 23, 42, 0.93)',
            12.5
          );
        }
      } else if (now < kartRace.finishBannerUntil && kartRace.lastFinishSec) {
        drawBannerPill(
          ctx,
          window.innerWidth * 0.5,
          96,
          `🏆 3바퀴 완주 기록 ${kartRace.lastFinishSec}초!! 중앙 [🏆 시상대 세리머니]에서 우승을 축하해보세요 ♥`,
          'rgba(217, 119, 6, 0.95)',
          13
        );
      }
    }

    drawMiniMapRadar(ctx, roomRect, chars, myRole);
  }

  function drawBannerPill(ctx, x, y, text, bgCol, fontSize = 13) {
    // Keep world-space banners below Top HUD pills (while allowing negative local offsets inside translated groups)
    const safeY = y < 0 ? y : Math.max(88, y);
    ctx.save();
    ctx.font = `800 ${fontSize}px "Pretendard Variable", Pretendard, sans-serif`;
    const tw = ctx.measureText(text).width;
    const bw = tw + 24;
    const bh = fontSize + 14;
    const left = x - bw * 0.5;
    const top = safeY - bh * 0.5;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.beginPath();
    ctx.roundRect(left, top + 2.5, bw, bh, bh * 0.5);
    ctx.fill();

    ctx.fillStyle = bgCol;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.58)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(left, top, bw, bh, bh * 0.5);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(left + bh * 0.48, top + 1.5);
    ctx.lineTo(left + bw - bh * 0.48, top + 1.5);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, safeY + 0.5);
    ctx.restore();
  }

  function cycleMinimapMode() {
    if (minimapMode === 'normal') minimapMode = 'expanded';
    else if (minimapMode === 'expanded') minimapMode = 'collapsed';
    else minimapMode = 'normal';
    try { localStorage.setItem('couple_minimap_mode', minimapMode); } catch (_) {}
    bridge?.playSfx?.('switch');
    const modeNames = { normal: '기본 미니맵', expanded: '전술 확대 미니맵 (포털·놀이기구 클릭 이동!)', collapsed: '미니맵 접기' };
    bridge?.showToast?.(`🗺️ ${modeNames[minimapMode]} (단축키 M)`);
  }

  function warpBesidePartner(instantTeleport = false) {
    const chars = bridge?.getCharacters?.();
    const myRole = bridge?.getMyRole?.();
    if (!chars || !myRole) return;
    const pRole = myRole === 'girl' ? 'boy' : 'girl';
    const partner = chars[pRole];
    if (!partner || !partner.inRoom) {
      bridge?.showToast?.('연인이 현재 외출 중이에요!');
      return;
    }
    const pPos = getCharacterRideOverrideUV(pRole) || partner;
    const dest = currentVenue === 'home'
      ? { u: Math.max(0.28, Math.min(0.76, pPos.u + (myRole === 'girl' ? -0.045 : 0.045))), v: Math.max(0.46, Math.min(0.76, pPos.v)) }
      : clampVenuePoint(pPos.u + (myRole === 'girl' ? -0.038 : 0.038), pPos.v);
    camU = dest.u;
    camV = dest.v;
    if (instantTeleport && bridge.teleportToPoint) {
      bridge.teleportToPoint(dest.u, dest.v);
      bridge.showToast('⚡ 연인 옆으로 즉시 순간이동했어요! ♥');
    } else {
      bridge.walkToFloorPoint(dest.u, dest.v);
      bridge.playSfx('love');
      bridge.spawnParticles(dest.u, dest.v, ['💘', '✨'], 6, 0.04);
      bridge.showToast('💘 연인 위치로 이동합니다! (더블클릭 시 즉시 순간이동)');
    }
  }

  function getMinimapQuickDestinations() {
    const node = WORLD_MAP_NODES[currentVenue] || WORLD_MAP_NODES.home;
    const picks = [];
    const pushUnique = id => {
      if (id && id !== currentVenue && VENUE_DEFS[id] && !picks.includes(id)) picks.push(id);
    };
    if (currentVenue !== 'home') pushUnique('home');
    if (currentVenue !== 'plaza') pushUnique('plaza');
    (node.neighbors || []).forEach(pushUnique);
    ['beach', 'amusement', 'nightmarket', 'yacht'].forEach(pushUnique);
    return picks.slice(0, minimapMode === 'expanded' ? 5 : 3);
  }

  function drawHomePortalAndMinimap(ctx, roomRect, nowMs, chars, myRole, hoveredSpot) {
    // 1. Subtle MapleStory Exit Portal Aura at Middle Sliding Door when hovered or approached!
    const me = myRole ? chars?.[myRole] : null;
    const doorU = 0.558, doorV = 0.485;
    const dist = (me && me.inRoom) ? Math.hypot(me.u - doorU, me.v - doorV) : 1;
    const isDoorHovered = hoveredSpot?.id === 'middle_door';
    if (dist < 0.14 || isDoorHovered) {
      const dp = { x: roomRect.x + doorU * roomRect.w, y: roomRect.y + doorV * roomRect.h };
      drawMaplePortalColumn(
        ctx,
        dp.x,
        dp.y,
        roomRect,
        { id: 'home_door_portal', hitU: doorU, hitV: doorV, portalTo: 'plaza', badge: '⛲ 데이트 광장 (더블클릭)' },
        nowMs,
        0.78
      );
    }
    // 2. Functional MapleStory Minimap v3 right inside Home Room too!
    drawMiniMapRadar(ctx, roomRect, chars, myRole);
  }

  function drawMiniMapRadar(ctx, roomRect, chars, myRole) {
    if (window.innerWidth < 680 || document.body?.classList?.contains('hud-immersive')) {
      lastMinimapLayout = null;
      return;
    }
    const def = getDef();
    const isHome = currentVenue === 'home';

    const isExpanded = minimapMode === 'expanded';
    const isCollapsed = minimapMode === 'collapsed';
    const mw = isCollapsed ? 186 : (isExpanded ? 314 : 214);
    const headerH = 26;
    const mapH = isCollapsed ? 0 : (isExpanded ? 168 : 112);
    const quickBarH = isCollapsed ? 25 : 27;
    const totalH = headerH + mapH + quickBarH;
    const rightOffset = 16;
    const mx = Math.max(12, window.innerWidth - mw - rightOffset);
    const my = 72;

    const btnSizeW = 24, btnMapW = 40, btnPartnerW = 44;
    const btnY = my + 3, btnH = 20;
    const btnSizeRect    = { x: mx + mw - 4 - btnSizeW, y: btnY, w: btnSizeW, h: btnH };
    const btnWorldRect   = { x: btnSizeRect.x - 3 - btnMapW, y: btnY, w: btnMapW, h: btnH };
    const btnPartnerRect = { x: btnWorldRect.x - 3 - btnPartnerW, y: btnY, w: btnPartnerW, h: btnH };
    const mapRect        = { x: mx, y: my + headerH, w: mw, h: mapH };
    const quickBarY      = my + headerH + mapH;

    // Compute 1-Click Connected Neighbor Quick-Switch Pills!
    const quickDestIds = getMinimapQuickDestinations();
    const quickChipRects = [];
    const padX = 5, gapX = 4;
    const chipW = quickDestIds.length ? (mw - padX * 2 - gapX * (quickDestIds.length - 1)) / quickDestIds.length : 0;
    quickDestIds.forEach((vid, idx) => {
      quickChipRects.push({
        venueId: vid,
        x: mx + padX + idx * (chipW + gapX),
        y: quickBarY + 3,
        w: chipW,
        h: quickBarH - 6
      });
    });

    lastMinimapLayout = {
      box: { x: mx, y: my, w: mw, h: totalH },
      mapRect,
      btnSizeRect,
      btnWorldRect,
      btnPartnerRect,
      quickChipRects,
      isCollapsed,
      isExpanded
    };

    ctx.save();

    // Outer Rounded Maple Glass Window
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = isExpanded ? 'rgba(250, 204, 21, 0.68)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, totalH, 12);
    ctx.fill();
    ctx.stroke();

    // Header Bar & Interactive Micro Buttons ([💘연인] [🗺️월드] [⤢])
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 10.5px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxTitleLen = isCollapsed ? 5 : (isExpanded ? 14 : 6);
    const shortTitle = def.shortName.length > maxTitleLen ? def.shortName.slice(0, maxTitleLen) : def.shortName;
    ctx.fillText(`${def.icon} ${shortTitle}`, mx + 8, my + headerH * 0.5);

    const drawMiniBtn = (r, label, bg) => {
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, r.x + r.w * 0.5, r.y + r.h * 0.5 + 0.5);
    };
    drawMiniBtn(btnPartnerRect, '💘연인', 'rgba(244, 63, 94, 0.84)');
    drawMiniBtn(btnWorldRect, '🗺️월드', 'rgba(59, 130, 246, 0.84)');
    drawMiniBtn(btnSizeRect, isCollapsed ? '▼' : (isExpanded ? '🗕' : '⤢'), 'rgba(255, 255, 255, 0.16)');

    if (!isCollapsed) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(mapRect.x + 1.5, mapRect.y, mapRect.w - 3, mapRect.h);
      ctx.clip();

      // 1. Real Venue / Home Room Map Thumbnail Background!
      const bgImg = getImg(def.img || def.thumb);
      if (isImgReady(bgImg)) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);
        ctx.globalAlpha = 0.88;
        if (isHome) {
          const fitH = mapRect.h * 0.96;
          const fitW = fitH * (bgImg.naturalWidth / bgImg.naturalHeight);
          ctx.drawImage(bgImg, mapRect.x + (mapRect.w - fitW) * 0.5, mapRect.y + (mapRect.h - fitH) * 0.5, fitW, fitH);
        } else {
          ctx.drawImage(bgImg, mapRect.x, mapRect.y, mapRect.w, mapRect.h);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.fillRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);
      }

      // 2. Walkable Zone Subtle Outline (in expanded mode)
      if (isExpanded && def.bounds) {
        const bx = mapRect.x + def.bounds.minU * mapRect.w;
        const by = mapRect.y + def.bounds.minV * mapRect.h;
        const bw = (def.bounds.maxU - def.bounds.minU) * mapRect.w;
        const bh = (def.bounds.maxV - def.bounds.minV) * mapRect.h;
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.30)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);
      }

      // 3. Hotspot & Glowing Maple Portal Rings on Minimap!
      const spotsToDraw = isHome
        ? [{ hitU: 0.558, hitV: 0.485, portalTo: 'plaza', badge: '⛲ 광장 포털' }]
        : (def.hotspots || []);
      const pPulse = (Math.sin(performance.now() * 0.007) + 1) * 0.5;

      spotsToDraw.forEach(sp => {
        const px = mapRect.x + sp.hitU * mapRect.w;
        const py = mapRect.y + sp.hitV * mapRect.h;
        const isPortal = Boolean(sp.portalTo);
        if (isPortal) {
          ctx.strokeStyle = `rgba(250, 204, 21, ${(0.45 + pPulse * 0.45).toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, py, (isExpanded ? 6.2 : 4.6) + pPulse * 1.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isPortal ? '#38bdf8' : (sp.action ? '#a78bfa' : 'rgba(255, 255, 255, 0.70)');
        ctx.strokeStyle = isPortal ? '#fef08a' : 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, isExpanded ? (isPortal ? 4.3 : 3.2) : (isPortal ? 3.2 : 2.1), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (isExpanded && sp.badge) {
          ctx.font = '700 8.5px "Pretendard Variable", Pretendard, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          const tw = ctx.measureText(sp.badge).width + 6;
          ctx.fillRect(px - tw * 0.5, py - 14, tw, 10);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(sp.badge, px, py - 9);
        }
      });

      // 4. Camera Viewport Frame (wide maps)
      if (!isHome) {
        const vLeft = Math.max(0, Math.min(1, -roomRect.x / Math.max(1, roomRect.w)));
        const vTop = Math.max(0, Math.min(1, -roomRect.y / Math.max(1, roomRect.h)));
        const vW = Math.min(1 - vLeft, window.innerWidth / Math.max(1, roomRect.w));
        const vH = Math.min(1 - vTop, window.innerHeight / Math.max(1, roomRect.h));
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.80)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(mapRect.x + vLeft * mapRect.w, mapRect.y + vTop * mapRect.h, vW * mapRect.w, vH * mapRect.h);
      }

      // 5. My Dotted Navigation Path & Target Destination Ping!
      const me = myRole ? chars?.[myRole] : null;
      if (me && me.inRoom && !getCharacterRideOverrideUV(myRole)) {
        const distToTarget = Math.hypot((me.targetU ?? me.u) - me.u, (me.targetV ?? me.v) - me.v);
        if (distToTarget > 0.018) {
          const sx = mapRect.x + me.u * mapRect.w;
          const sy = mapRect.y + me.v * mapRect.h;
          const tx = mapRect.x + me.targetU * mapRect.w;
          const ty = mapRect.y + me.targetV * mapRect.h;
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.88)';
          ctx.setLineDash([3, 2]);
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#4ade80';
          ctx.beginPath(); ctx.arc(tx, ty, 3.0, 0, Math.PI * 2); ctx.fill();
        }
      }

      // 6. Live Pulsing Couple Radar Markers
      const pulse = (Math.sin(performance.now() * 0.006) + 1) * 0.5;
      ['girl', 'boy'].forEach(role => {
        const ch = chars?.[role];
        if (!ch || !ch.inRoom) return;
        const pos = getCharacterRideOverrideUV(role) || ch;
        const dx = mapRect.x + pos.u * mapRect.w;
        const dy = mapRect.y + pos.v * mapRect.h;
        const col = role === 'girl' ? '#ff4d6d' : '#38bdf8';

        if (role === myRole) {
          ctx.strokeStyle = role === 'girl' ? 'rgba(255, 77, 109, 0.55)' : 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(dx, dy, 5.5 + pulse * 3.5, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(dx, dy, role === myRole ? 4.8 : 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      if (isExpanded) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
        ctx.fillRect(mapRect.x, mapRect.y + mapRect.h - 15, mapRect.w, 15);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 8.8px "Pretendard Variable", Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('클릭: 이동 · 더블클릭: ⚡순간이동 · 하늘색 링: 포털 워프', mapRect.x + mapRect.w * 0.5, mapRect.y + mapRect.h - 7.5);
      }

      ctx.restore();
    }

    // 7. Bottom 1-Click Connected Venue Quick-Switch Bar! ("바로바로 전환 가능하게")
    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.beginPath();
    ctx.roundRect(mx + 1.5, quickBarY, mw - 3, quickBarH - 1.5, [0, 0, 10, 10]);
    ctx.fill();

    quickChipRects.forEach(cr => {
      const vDef = getDef(cr.venueId);
      const isHub = cr.venueId === 'home' || cr.venueId === 'plaza';
      ctx.fillStyle = isHub ? 'rgba(250, 204, 21, 0.18)' : 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = isHub ? 'rgba(250, 204, 21, 0.42)' : 'rgba(125, 211, 252, 0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHub ? '#fef08a' : '#e0f2fe';
      ctx.font = '800 9.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxChars = isExpanded ? 5 : 4;
      const lbl = vDef.shortName.replace(/\s+/g, '').slice(0, maxChars);
      ctx.fillText(`${vDef.icon}${lbl}`, cr.x + cr.w * 0.5, cr.y + cr.h * 0.5 + 0.5);
    });

    if (minimapHoverInfo) {
      drawBannerPill(ctx, mx + mw * 0.5, my + totalH + 15, minimapHoverInfo, 'rgba(15, 23, 42, 0.94)', 10.5);
    }

    ctx.restore();
  }

  function isPtInRect(x, y, r) {
    return Boolean(r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  }

  function findMinimapHotspotNear(u, v) {
    if (currentVenue === 'home') {
      return Math.hypot(u - 0.558, v - 0.485) <= 0.065
        ? { id: 'home_door_portal', hitU: 0.558, hitV: 0.485, portalTo: 'plaza', label: '🚪 데이트 광장으로 나가기' }
        : null;
    }
    const def = getDef();
    let best = null, bestD = Infinity;
    const hitRadius = minimapMode === 'expanded' ? 0.056 : 0.042;
    (def.hotspots || []).forEach(sp => {
      const d = Math.hypot(u - sp.hitU, v - sp.hitV);
      if (d <= hitRadius && d < bestD) { bestD = d; best = sp; }
    });
    return best;
  }

  function steerFromMinimapPoint(sx, sy, allowHotspotTrigger, isDoubleClick = false) {
    if (!lastMinimapLayout || lastMinimapLayout.isCollapsed) return;
    const mr = lastMinimapLayout.mapRect;
    const u = Math.max(0.02, Math.min(0.98, (sx - mr.x) / Math.max(1, mr.w)));
    const v = Math.max(0.02, Math.min(0.98, (sy - mr.y) / Math.max(1, mr.h)));

    if (allowHotspotTrigger || isDoubleClick) {
      const sp = findMinimapHotspotNear(u, v);
      if (sp) {
        if (sp.portalTo) {
          // Clicking or double-clicking a portal ring on the minimap immediately transitions to that venue!
          switchToVenue(sp.portalTo, false, travelTogether);
          return;
        }
        if (!isDoubleClick && window.CoupleVenues.handleHotspotClick(sp)) {
          camU = sp.hitU;
          camV = sp.hitV;
          return;
        }
      }
    }

    const clamped = currentVenue === 'home'
      ? { u: Math.max(0.26, Math.min(0.78, u)), v: Math.max(0.45, Math.min(0.76, v)) }
      : clampVenuePoint(u, v);
    camU = clamped.u;
    camV = clamped.v;

    if (isDoubleClick && bridge?.teleportToPoint) {
      bridge.teleportToPoint(clamped.u, clamped.v);
      bridge.showToast?.('⚡ 미니맵 더블클릭으로 즉시 순간이동했어요!');
    } else {
      bridge?.walkToFloorPoint?.(clamped.u, clamped.v);
    }
  }

  function isRoleSpeedBoosted(role) {
    if (role === bridge?.getMyRole?.() && shiftHeld) return true;
    return Date.now() < (boostUntil[role] || 0);
  }

  function getMovementSpeedForRole(role) {
    const boosted = isRoleSpeedBoosted(role);
    let base = 0.245;
    if (currentVenue === 'kart' && kartMounted[role]) base = boosted ? 0.78 : 0.52;
    else if (currentVenue === 'rink') base = boosted ? 0.64 : 0.39;
    else if (currentVenue === 'ski' && skiSnowboard[role]) base = boosted ? 0.62 : 0.43;
    else if (currentVenue !== 'home') base = boosted ? 0.41 : 0.255;
    else base = boosted ? 0.35 : 0.245;

    const ch = bridge?.getCharacters?.()?.[role];
    const mountMult = bridge?.getMountSpeedMult?.(ch?.mountId) || 1.0;
    const animalMult = (!ch?.mountId && ch?.animalForm) ? (role === 'boy' ? 1.22 : 1.16) : 1.0;
    const shMult = bridge?.getShashasakSpeedMult?.(role) || 1.0;
    return Math.min(0.86, base * Math.max(mountMult, animalMult) * shMult);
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
  // AQUARIUM SNORKEL DIVING, ZOO HABITAT FEEDING & STAGE BACKGROUND CLICKS
  // ==========================================================================
  function syncTankDiveState(role, broadcast = true) {
    const d = tankDive[role];
    if (broadcast) {
      bridge?.sendPacket?.({
        kind: 'venue_fx',
        fx: 'tank_dive_sync',
        role,
        dive: {
          active: d.active,
          u: Number(d.u.toFixed(3)),
          v: Number(d.v.toFixed(3)),
          targetU: Number(d.targetU.toFixed(3)),
          targetV: Number(d.targetV.toFixed(3)),
          facing: d.facing,
          ridingIdx: d.ridingIdx
        }
      });
    }
  }

  function toggleSnorkelTankDive(forceActive) {
    const myRole = bridge.getMyRole();
    const d = tankDive[myRole];
    const nextActive = typeof forceActive === 'boolean' ? forceActive : !d.active;
    const both = Boolean(handInHand || !bridge.isPartnerOnline());
    const pRole = myRole === 'girl' ? 'boy' : 'girl';

    d.active = nextActive;
    d.ridingIdx = -1;
    if (nextActive) {
      d.u = myRole === 'girl' ? 0.44 : 0.54;
      d.v = 0.34;
      d.targetU = d.u;
      d.targetV = d.v;
      bridge.playSfx('bubble');
      bridge.spawnParticles(d.u, 0.22, ['💦', '🫧', '🤿'], 10, 0.08);
      bridge.sendSpeechBubble('🤿 풍덩!! 잠수경 끼고 수조 속으로 들어왔어! 물고기 클릭해서 타보자 ♥', false, true);
      bridge.showToast('🤿 수조 입수! 물고기를 클릭하거나 [🐬 수조 물고기 타기]를 눌러 등에 올라타보세요!');
    } else {
      bridge.playSfx('switch');
      bridge.spawnParticles(0.48, 0.68, ['💦', '✨'], 6, 0.05);
      bridge.showToast('🪜 수조 밖 관람석으로 나왔어요');
    }
    syncTankDiveState(myRole, true);

    if (both) {
      const pd = tankDive[pRole];
      pd.active = nextActive;
      pd.ridingIdx = -1;
      if (nextActive) {
        pd.u = pRole === 'girl' ? 0.44 : 0.54;
        pd.v = 0.36;
        pd.targetU = pd.u;
        pd.targetV = pd.v;
      }
      syncTankDiveState(pRole, true);
    }
    renderVenueActionBarUI();
  }

  function cycleRideableSeaCreature() {
    initAquariumLife();
    const myRole = bridge.getMyRole();
    const d = tankDive[myRole];
    if (!d.active) {
      toggleSnorkelTankDive(true);
    }
    d.ridingIdx = (d.ridingIdx + 1) >= bigCreatures.length ? -1 : (d.ridingIdx + 1);
    if (d.ridingIdx >= 0) {
      const bc = bigCreatures[d.ridingIdx];
      d.u = bc.u;
      d.v = bc.v - 0.02;
      d.targetU = bc.u;
      d.targetV = bc.v;
      bridge.playSfx('love');
      bridge.boostLove(8);
      bridge.spawnParticles(bc.u, bc.v, [bc.icon, '🫧', '💗'], 8, 0.06);
      bridge.sendSpeechBubble(`${bc.icon} 우와!! ${bc.name} 등에 올라탔어!!`, false, true);
      bridge.showToast(`${bc.icon} [${bc.name}] 탑승! 수조를 클릭하거나 WASD로 원하는 곳으로 유영해보세요!`);
    } else {
      bridge.playSfx('bubble');
      bridge.showToast('🤿 물고기에서 내려 자유 스노클링 수영으로 전환했어요');
    }
    syncTankDiveState(myRole, true);
    renderVenueActionBarUI();
  }

  function isPointInBoatWater(u, v, venueId = currentVenue) {
    const cfg = BOAT_CONFIGS[venueId];
    if (!cfg) return false;
    return u >= cfg.water.minU - 0.02 && u <= cfg.water.maxU + 0.02 &&
           v >= cfg.water.minV - 0.02 && v <= cfg.water.maxV + 0.02;
  }

  function syncCoupleBoatState(broadcast = true) {
    if (!broadcast) return;
    bridge?.sendPacket?.({
      kind: 'venue_fx',
      fx: 'boat_sync',
      boat: {
        active: coupleBoat.active,
        venue: coupleBoat.venue,
        girl: coupleBoat.girl,
        boy: coupleBoat.boy,
        u: Number(coupleBoat.u.toFixed(3)),
        v: Number(coupleBoat.v.toFixed(3)),
        targetU: Number(coupleBoat.targetU.toFixed(3)),
        targetV: Number(coupleBoat.targetV.toFixed(3)),
        facing: coupleBoat.facing
      }
    });
  }

  function toggleCoupleBoat(forceActive) {
    const cfg = BOAT_CONFIGS[currentVenue];
    if (!cfg || !bridge) return false;
    const myRole = bridge.getMyRole();
    const pRole = myRole === 'girl' ? 'boy' : 'girl';
    const both = Boolean(handInHand || !bridge.isPartnerOnline());
    const currentlyIn = isRoleInCoupleBoat(myRole);
    const nextActive = typeof forceActive === 'boolean' ? forceActive : !currentlyIn;

    if (nextActive) {
      const joiningExisting = coupleBoat.active && coupleBoat.venue === currentVenue && coupleBoat[pRole];
      coupleBoat.active = true;
      coupleBoat.venue = currentVenue;
      coupleBoat[myRole] = true;
      if (both) coupleBoat[pRole] = true;
      if (!joiningExisting) {
        coupleBoat.u = cfg.spawnU;
        coupleBoat.v = cfg.spawnV;
        coupleBoat.targetU = cfg.spawnU;
        coupleBoat.targetV = cfg.spawnV;
        coupleBoat.facing = 1;
        coupleBoat.wakes = [];
      }
      bridge.playSfx('bubble');
      bridge.boostLove(10);
      bridge.spawnParticles(coupleBoat.u, coupleBoat.v, [cfg.icon, '💦', '💗', '✨'], 10, 0.07);
      bridge.sendSpeechBubble(`${cfg.icon} [${cfg.name}]에 올라탔어! 물 위를 클릭하거나 방향키로 저어가 보자 ♥`, false, true);
      bridge.showToast(`${cfg.icon} [${cfg.name}] 승선! 물 위를 클릭하거나 WASD로 자유롭게 운항해보세요!`);
    } else {
      coupleBoat[myRole] = false;
      if (both) coupleBoat[pRole] = false;
      if (!coupleBoat.girl && !coupleBoat.boy) {
        coupleBoat.active = false;
        coupleBoat.wakes = [];
      }
      const chars = bridge.getCharacters();
      const landRole = r => {
        if (!chars?.[r]) return;
        const pt = clampVenuePoint(cfg.dockU + (r === 'girl' ? -0.025 : 0.025), cfg.dockV);
        chars[r].u = pt.u; chars[r].v = pt.v;
        chars[r].targetU = pt.u; chars[r].targetV = pt.v;
        chars[r].pose = 'idle';
      };
      landRole(myRole);
      if (both) landRole(pRole);
      bridge.publishMyCharacter?.(true);
      bridge.playSfx('switch');
      bridge.showToast(`⚓ 선착장에 안전하게 하선했어요!`);
    }

    syncCoupleBoatState(true);
    renderVenueActionBarUI();
    return true;
  }

  function triggerFishingCastOrHook() {
    if (currentVenue !== 'fishing' || !bridge) return;
    const myRole = bridge.getMyRole();

    if (fishingProg.phase === 'bite') {
      // HOOK THE FISH!
      const roll = Math.random();
      let pool = FISH_SPECIES.filter(f => f.rarity === '일반');
      if (roll > 0.78) pool = FISH_SPECIES.filter(f => f.rarity.includes('SSR'));
      else if (roll > 0.40) pool = FISH_SPECIES.filter(f => f.rarity === '★레어');
      const caught = pool[Math.floor(Math.random() * pool.length)] || FISH_SPECIES[0];

      fishingProg.phase = 'caught';
      fishingProg.lastCatch = caught;
      fishingProg.catchStartedAt = Date.now();
      fishingProg.nextPhaseAt = Date.now() + 3400;
      fishingProg.totalCaught += 1;
      fishingProg.dexSet.add(caught.id);

      bridge.playSfx('love');
      bridge.boostLove(caught.rarity.includes('SSR') ? 16 : 10);
      bridge.spawnParticles(fishingProg.bobberU, fishingProg.bobberV, ['🐟', '💦', '✨', '💗'], 13, 0.08);
      bridge.sendSpeechBubble(`🎣 낚았다!! [${caught.rarity} · ${caught.name}] 월척 성공!! (도감 ${fishingProg.dexSet.size}/${FISH_SPECIES.length}종) ♥`, false, true);
      bridge.sendPacket({
        kind: 'venue_fx',
        fx: 'fishing_catch',
        angler: myRole,
        fishId: caught.id,
        bobberU: fishingProg.bobberU,
        bobberV: fishingProg.bobberV,
        totalCaught: fishingProg.totalCaught
      });
      renderVenueActionBarUI();
      return;
    }

    if (fishingProg.phase === 'waiting') {
      bridge.showToast('🌊 아직 찌가 잔잔해요... [❗ 입질 왔다!] 신호가 뜨면 클릭 또는 Space 키를 눌러주세요!');
      return;
    }

    const doCast = () => {
      const inBoat = isRoleInCoupleBoat(myRole);
      fishingProg.angler = myRole;
      fishingProg.phase = 'waiting';
      fishingProg.bobberU = inBoat
        ? Math.min(0.91, Math.max(0.58, coupleBoat.u + (coupleBoat.facing >= 0 ? 0.10 : -0.10)))
        : (0.62 + Math.random() * 0.12);
      fishingProg.bobberV = inBoat
        ? Math.min(0.75, Math.max(0.49, coupleBoat.v + 0.03))
        : (0.58 + Math.random() * 0.10);
      fishingProg.nextPhaseAt = Date.now() + 1800 + Math.random() * 1700;

      bridge.playSfx('bubble');
      bridge.spawnParticles(fishingProg.bobberU, fishingProg.bobberV, ['🎣', '💧', '✨'], 6, 0.04);
      bridge.showToast('🎣 찌를 던졌어요! 찌가 쏙 들어가며 [❗ 입질]이 오면 클릭 또는 Space를 누르세요!');
      bridge.sendPacket({
        kind: 'venue_fx',
        fx: 'fishing_cast',
        angler: myRole,
        bobberU: Number(fishingProg.bobberU.toFixed(3)),
        bobberV: Number(fishingProg.bobberV.toFixed(3)),
        waitMs: Math.round(fishingProg.nextPhaseAt - Date.now())
      });
      renderVenueActionBarUI();
    };

    if (isRoleInCoupleBoat(myRole)) doCast();
    else walkToAndPerform(0.435, 0.648, 1, doCast);
  }

  let diveKeySyncTimer = 0;
  let boatKeySyncTimer = 0;
  let sleighKeySyncTimer = 0;

  function playXmasHandbellNote(freq = 880) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!playXmasHandbellNote._ctx) playXmasHandbellNote._ctx = new AC();
      const actx = playXmasHandbellNote._ctx;
      if (actx.state === 'suspended') actx.resume?.();
      const t0 = actx.currentTime;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.13, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 1.15);
      g.connect(actx.destination);

      [1, 2.0, 3.01].forEach((mult, idx) => {
        const osc = actx.createOscillator();
        const og = actx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq * mult, t0);
        og.gain.setValueAtTime(idx === 0 ? 1.0 : (idx === 1 ? 0.35 : 0.14), t0);
        osc.connect(og);
        og.connect(g);
        osc.start(t0);
        osc.stop(t0 + 1.18);
      });
    } catch (_) {}
  }

  function ringXmasPavilionBell(bellIdx, broadcast = true) {
    const bell = XMAS_PAVILION_BELLS[bellIdx];
    if (!bell) return;
    xmasBellRings.push({ idx: bellIdx, bornAt: performance.now() });
    playXmasHandbellNote(bell.freq);
    bridge?.spawnParticles?.(bell.u, bell.v, ['🔔', '🎶', '✨'], 5, 0.03);
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'xmas_bell_ring', idx: bellIdx });
    }
  }

  function syncXmasSleighState(broadcast = true) {
    if (!broadcast) return;
    bridge?.sendPacket?.({
      kind: 'venue_fx',
      fx: 'xmas_sleigh_sync',
      sleigh: {
        active: xmasSleigh.active,
        girl: xmasSleigh.girl,
        boy: xmasSleigh.boy,
        u: Number(xmasSleigh.u.toFixed(3)),
        v: Number(xmasSleigh.v.toFixed(3)),
        targetU: Number(xmasSleigh.targetU.toFixed(3)),
        targetV: Number(xmasSleigh.targetV.toFixed(3)),
        facing: xmasSleigh.facing
      }
    });
  }

  function toggleXmasSleighRide(forceActive) {
    if (currentVenue !== 'xmastree' || !bridge) return false;
    const myRole = bridge.getMyRole();
    const pRole = myRole === 'girl' ? 'boy' : 'girl';
    const both = Boolean(handInHand || !bridge.isPartnerOnline());
    const next = typeof forceActive === 'boolean' ? forceActive : !isRoleInXmasSleigh(myRole);

    if (next) {
      const joining = xmasSleigh.active && xmasSleigh[pRole];
      xmasSleigh.active = true;
      xmasSleigh[myRole] = true;
      if (both) xmasSleigh[pRole] = true;
      if (!joining) {
        xmasSleigh.u = Math.max(0.18, Math.min(0.82, xmasSleigh.u));
        xmasSleigh.v = Math.max(0.15, Math.min(0.42, xmasSleigh.v));
        xmasSleigh.targetU = xmasSleigh.u;
        xmasSleigh.targetV = xmasSleigh.v;
      }
      bridge.playSfx('love');
      bridge.boostLove(13);
      bridge.spawnParticles(xmasSleigh.u, xmasSleigh.v, ['🦌', '🛷', '🌟', '❄️', '💗'], 13, 0.08);
      bridge.sendSpeechBubble('🦌 우와!! 빨간코 루돌프가 끄는 산타 하늘썰매에 올라탔어! 오로라 밤하늘을 날아보자 ♥', false, true);
      bridge.showToast('🦌 루돌프 하늘썰매 탑승! 밤하늘을 클릭하거나 WASD로 대형 트리 주위를 자유롭게 비행해보세요!');
    } else {
      xmasSleigh[myRole] = false;
      if (both) xmasSleigh[pRole] = false;
      if (!xmasSleigh.girl && !xmasSleigh.boy) {
        xmasSleigh.active = false;
      }
      const chars = bridge.getCharacters();
      const landPt = r => {
        if (!chars?.[r]) return;
        chars[r].u = r === 'girl' ? 0.46 : 0.54;
        chars[r].v = 0.88;
        chars[r].targetU = chars[r].u;
        chars[r].targetV = chars[r].v;
        chars[r].pose = 'idle';
      };
      landPt(myRole);
      if (both) landPt(pRole);
      bridge.publishMyCharacter?.(true);
      bridge.playSfx('switch');
      bridge.showToast('🛷 눈꽃 메달리온 광장에 사뿐히 착륙했어요!');
    }
    syncXmasSleighState(true);
    renderVenueActionBarUI();
    return true;
  }

  function placeXmasTreeOrnament(u, v) {
    if (!bridge) return;
    const brush = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
    const names = bridge.getNames();
    const wish = brush.id === 'wish_card'
      ? `${names.girl} ♥ ${names.boy} · ${XMAS_WISH_TEMPLATES[xmasOrnaments.length % XMAS_WISH_TEMPLATES.length]}`
      : '';
    const orn = {
      u: Number(u.toFixed(3)),
      v: Number(v.toFixed(3)),
      kind: brush.id,
      wish,
      seed: Number((Math.random() * 6.28).toFixed(2))
    };
    const overlapIdx = xmasOrnaments.findIndex(o => Math.hypot(o.u - orn.u, o.v - orn.v) < 0.022);
    if (overlapIdx >= 0) xmasOrnaments.splice(overlapIdx, 1);
    xmasOrnaments.push(orn);
    if (xmasOrnaments.length > 36) xmasOrnaments.shift();
    try { localStorage.setItem('couple_xmastree_ornaments_v26', JSON.stringify(xmasOrnaments)); } catch (_) {}

    playXmasHandbellNote(880 + (xmasBrushIdx % 5) * 80);
    bridge.boostLove(6);
    bridge.spawnParticles(u, v, ['🎄', '✨', '🌟', '💗'], 9, 0.05);
    if (brush.id === 'wish_card') {
      bridge.sendSpeechBubble(`💌 대형 트리에 우리 소원카드 달았어! "${wish}"`, false, true);
    } else {
      bridge.showToast(`🎄 트리에 [${brush.name}] 장식을 달았어요! (현재 총 ${xmasOrnaments.length}개)`);
    }
    // Automatically advance brush for delightful variety when clicking multiple branches!
    xmasBrushIdx = (xmasBrushIdx + 1) % XMAS_ORNAMENT_TYPES.length;
    bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_ornament_add', orn });
    renderVenueActionBarUI();
  }

  function steerUnderwaterDiver(nx, ny, dtSec, dtMs) {
    const myRole = bridge?.getMyRole?.();
    if (myRole && isRoleInXmasSleigh(myRole)) {
      const spd = isRoleSpeedBoosted(myRole) ? 0.40 : 0.25;
      xmasSleigh.u = Math.max(0.08, Math.min(0.92, xmasSleigh.u + nx * spd * dtSec));
      xmasSleigh.v = Math.max(0.09, Math.min(0.58, xmasSleigh.v + ny * spd * dtSec));
      xmasSleigh.targetU = xmasSleigh.u;
      xmasSleigh.targetV = xmasSleigh.v;
      if (Math.abs(nx) > 0.01) xmasSleigh.facing = nx >= 0 ? 1 : -1;
      sleighKeySyncTimer += dtMs;
      if (sleighKeySyncTimer >= 115) {
        sleighKeySyncTimer = 0;
        syncXmasSleighState(true);
      }
      return true;
    }
    if (myRole && isRoleInCoupleBoat(myRole)) {
      const cfg = BOAT_CONFIGS[currentVenue];
      const spd = cfg.speed * (isRoleSpeedBoosted(myRole) ? 1.58 : 1.0);
      coupleBoat.u = Math.max(cfg.water.minU, Math.min(cfg.water.maxU, coupleBoat.u + nx * spd * dtSec));
      coupleBoat.v = Math.max(cfg.water.minV, Math.min(cfg.water.maxV, coupleBoat.v + ny * spd * dtSec));
      coupleBoat.targetU = coupleBoat.u;
      coupleBoat.targetV = coupleBoat.v;
      coupleBoat.moving = true;
      coupleBoat.oarPhase += dtSec * 7.5;
      if (Math.abs(nx) > 0.01) coupleBoat.facing = nx >= 0 ? 1 : -1;
      const nowMs = performance.now();
      if (!coupleBoat.wakes.length || nowMs - coupleBoat.wakes[coupleBoat.wakes.length - 1].bornAt > 110) {
        coupleBoat.wakes.push({ u: coupleBoat.u, v: coupleBoat.v, dir: coupleBoat.facing, bornAt: nowMs });
        if (coupleBoat.wakes.length > 18) coupleBoat.wakes.shift();
      }
      boatKeySyncTimer += dtMs;
      if (boatKeySyncTimer >= 115) {
        boatKeySyncTimer = 0;
        syncCoupleBoatState(true);
      }
      return true;
    }

    if (currentVenue !== 'aquarium') return false;
    if (!myRole || !tankDive[myRole]?.active) return false;
    const d = tankDive[myRole];
    const spd = isRoleSpeedBoosted(myRole) ? 0.34 : 0.22;

    if (d.ridingIdx >= 0 && bigCreatures[d.ridingIdx]) {
      const bc = bigCreatures[d.ridingIdx];
      bc.u = Math.max(0.08, Math.min(0.90, bc.u + nx * spd * dtSec));
      bc.v = Math.max(0.11, Math.min(0.53, bc.v + ny * spd * dtSec));
      if (Math.abs(nx) > 0.01) bc.speed = (nx >= 0 ? 1 : -1) * bc.baseSpeed;
      d.u = bc.u;
      d.v = bc.v - 0.022;
      d.targetU = bc.u;
      d.targetV = bc.v;
      d.facing = bc.speed >= 0 ? 1 : -1;
    } else {
      d.u = Math.max(0.08, Math.min(0.90, d.u + nx * spd * dtSec));
      d.v = Math.max(0.11, Math.min(0.54, d.v + ny * spd * dtSec));
      d.targetU = d.u;
      d.targetV = d.v;
      if (Math.abs(nx) > 0.01) d.facing = nx >= 0 ? 1 : -1;
    }

    diveKeySyncTimer += dtMs;
    if (diveKeySyncTimer >= 120) {
      diveKeySyncTimer = 0;
      syncTankDiveState(myRole, true);
    }
    return true;
  }

  function feedZooHabitat(zone, u, v, broadcast = true) {
    const now = Date.now();
    if (zone === 'savanna') {
      zooState.giraffe.feedUntil = now + 5500;
      zooState.elephant.feedUntil = now + 5500;
      zooState.treats.push({ u: u || 0.23, v: v || 0.51, icon: '🌿', bornAt: now });
      bridge?.playSfx?.('love');
      bridge?.spawnParticles?.(0.22, 0.44, ['🌿', '🍎', '💗'], 8, 0.07);
      if (broadcast) bridge?.showToast?.('🌿 기린과 아기코끼리에게 신선한 아카시아 잎을 줬어요!');
    } else if (zone === 'panda') {
      zooState.panda.feedUntil = now + 5500;
      zooState.capybara.feedUntil = now + 5500;
      zooState.treats.push({ u: u || 0.48, v: v || 0.51, icon: '🎋', bornAt: now });
      bridge?.playSfx?.('love');
      bridge?.spawnParticles?.(0.49, 0.48, ['🎋', '🍊', '♨️', '💗'], 9, 0.07);
      if (broadcast) bridge?.showToast?.('🎋 판다에게 대나무를, 카피바라 온천에 향긋한 유자를 띄워줬어요!');
    } else {
      zooState.penguins.forEach(p => { p.hop = 1.0; });
      zooState.treats.push({ u: u || 0.78, v: v || 0.60, icon: '🐟', bornAt: now });
      bridge?.playSfx?.('bubble');
      bridge?.spawnParticles?.(0.80, 0.57, ['🐟', '💦', '💗'], 8, 0.07);
      if (broadcast) bridge?.showToast?.('🐟 펭귄과 홍학에게 간식을 던져줬어요! 펭귄들이 신나서 폴짝 뛰어요!');
    }
    if (broadcast) {
      bridge?.boostLove?.(5);
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'zoo_feed', zone, u, v });
    }
  }

  function getBackgroundHoverHint(u, v, role) {
    if (currentVenue === 'xmastree') {
      if (role && isRoleInXmasSleigh(role)) {
        return v <= 0.68
          ? '🦌 클릭하여 이 오로라 밤하늘로 루돌프 썰매 비행! (WASD / Shift 부스터 가능)'
          : '🛷 클릭하여 눈꽃 광장 바닥에 사뿐히 착륙하기';
      }
      if (!xmasSleigh.active && Math.hypot(u - xmasSleigh.u, v - xmasSleigh.v) < 0.09) {
        return '🦌 클릭하여 하늘을 나는 루돌프 산타 썰매에 직접 탑승하기!';
      }
      for (let i = 0; i < XMAS_PAVILION_BELLS.length; i++) {
        const b = XMAS_PAVILION_BELLS[i];
        if (Math.hypot(u - b.u, v - b.v) < 0.032) {
          return `🔔 클릭하여 [${b.note}] 황금 캐롤 종 직접 울리기!`;
        }
      }
      for (let i = xmasOrnaments.length - 1; i >= 0; i--) {
        const orn = xmasOrnaments[i];
        if (Math.hypot(u - orn.u, v - orn.v) < 0.026) {
          if (orn.wish) return `💌 소원카드: "${orn.wish}"`;
          const meta = XMAS_ORNAMENT_TYPES.find(t => t.id === orn.kind);
          return `🎄 우리가 꾸민 [${meta?.name || '오너먼트'}] (다른 나뭇가지 클릭 시 추가 장식!)`;
        }
      }
      if (isPointOnGiantXmasTree(u, v)) {
        const brush = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
        return `🎄 클릭하여 이 나뭇가지에 [${brush.name}] 직접 달기!`;
      }
    }
    if (currentVenue === 'fishing' && fishingProg.phase === 'bite') {
      return '❗ 입질 왔다!! 지금 바로 클릭(또는 Space)해서 낚아채세요!!';
    }
    if (role && isRoleInCoupleBoat(role)) {
      const cfg = BOAT_CONFIGS[currentVenue];
      return isPointInBoatWater(u, v)
        ? `${cfg.icon} 클릭하여 이 물결로 [${cfg.name}] 운항하기! (WASD 조종 가능)`
        : '⚓ 클릭하여 육지 선착장에 하선하기';
    }
    if ((currentVenue === 'venice' || currentVenue === 'fishing') && isPointInBoatWater(u, v)) {
      const cfg = BOAT_CONFIGS[currentVenue];
      return `${cfg.icon} 클릭하여 [${cfg.name}] 타고 물 위로 나가기!`;
    }
    if (currentVenue === 'cablecar' && u > 0.54 && v >= 0.58 && v <= 0.78) {
      return '🌉 클릭하여 투명 유리 바닥 스카이워크 전망대 위로 걸어가기!';
    }
    return '';
  }

  function handleStageBackgroundClick(u, v) {
    const myRoleForClick = bridge?.getMyRole?.();

    // 00. GRAND CHRISTMAS TREE SANCTUARY: Sky Sleigh Flight, Direct Tree Ornament Hanging & 5-Bell Chimes!
    if (currentVenue === 'xmastree') {
      if (myRoleForClick && isRoleInXmasSleigh(myRoleForClick)) {
        if (v <= 0.68) {
          xmasSleigh.targetU = Math.max(0.08, Math.min(0.92, u));
          xmasSleigh.targetV = Math.max(0.09, Math.min(0.58, v));
          if (Math.abs(xmasSleigh.targetU - xmasSleigh.u) > 0.004) {
            xmasSleigh.facing = xmasSleigh.targetU >= xmasSleigh.u ? 1 : -1;
          }
          playXmasHandbellNote(1046.5);
          syncXmasSleighState(true);
          return true;
        }
        toggleXmasSleighRide(false);
        return true;
      }

      // Click directly on the flying Rudolph Sleigh in the sky -> board immediately!
      if (!xmasSleigh.active && Math.hypot(u - xmasSleigh.u, v - xmasSleigh.v) < 0.095) {
        toggleXmasSleighRide(true);
        return true;
      }

      // Click directly on any of the 5 hanging brass bells on the left Carol Pavilion!
      for (let i = 0; i < XMAS_PAVILION_BELLS.length; i++) {
        const b = XMAS_PAVILION_BELLS[i];
        if (Math.hypot(u - b.u, v - b.v) < 0.033) {
          ringXmasPavilionBell(i, true);
          return true;
        }
      }

      // Click directly on the Giant Christmas Tree branches (above topper hotspot v > 0.145) -> hang ornament!
      if (isPointOnGiantXmasTree(u, v) && v > 0.15) {
        placeXmasTreeOrnament(u, v);
        return true;
      }
    }

    // 0A. FISHING BITE HOOK: Instant hook when a fish is biting!
    if (currentVenue === 'fishing' && fishingProg.phase === 'bite') {
      triggerFishingCastOrHook();
      return true;
    }

    // 0B. ACTIVE COUPLE BOAT STEERING & SHORE DISEMBARK (5 Waterfront Venues!)
    if (myRoleForClick && isRoleInCoupleBoat(myRoleForClick)) {
      const cfg = BOAT_CONFIGS[currentVenue];
      if (isPointInBoatWater(u, v)) {
        coupleBoat.targetU = Math.max(cfg.water.minU, Math.min(cfg.water.maxU, u));
        coupleBoat.targetV = Math.max(cfg.water.minV, Math.min(cfg.water.maxV, v));
        if (Math.abs(coupleBoat.targetU - coupleBoat.u) > 0.004) {
          coupleBoat.facing = coupleBoat.targetU >= coupleBoat.u ? 1 : -1;
        }
        bridge?.playSfx?.('bubble');
        syncCoupleBoatState(true);
        return true;
      }
      // Clicked shore/walkway -> disembark onto dock!
      toggleCoupleBoat(false);
      return true;
    }

    // 0C. VENICE & FISHING WATER CLICK WHILE ON LAND -> Walk to Dock & Board Boat!
    if ((currentVenue === 'venice' || currentVenue === 'fishing') && isPointInBoatWater(u, v)) {
      runVenueAction('boat_toggle');
      return true;
    }

    // 1. AQUARIUM: Underwater Snorkel Swim & Sea Creature Click-to-Ride OR Shrimp Feeding!
    if (currentVenue === 'aquarium') {
      const myRole = bridge?.getMyRole?.();
      const d = myRole ? tankDive[myRole] : null;

      if (d?.active) {
        // Clicking the floor walkway exits the tank!
        if (v > 0.63) {
          toggleSnorkelTankDive(false);
          return true;
        }
        // Check if user clicked directly on one of the 5 Rideable Sea Creatures!
        initAquariumLife();
        for (let i = 0; i < bigCreatures.length; i++) {
          const bc = bigCreatures[i];
          if (Math.hypot(u - bc.u, v - bc.v) < bc.scale * 0.62) {
            d.ridingIdx = i;
            d.u = bc.u;
            d.v = bc.v - 0.022;
            d.targetU = bc.u;
            d.targetV = bc.v;
            bridge?.playSfx?.('love');
            bridge?.spawnParticles?.(bc.u, bc.v, [bc.icon, '🫧', '💗'], 8, 0.06);
            bridge?.sendSpeechBubble(`${bc.icon} ${bc.name} 등에 올라탔어!! ♥`, false, true);
            bridge?.showToast?.(`${bc.icon} [${bc.name}]에 올라탔어요! 수조를 클릭해 원하는 방향으로 유영하세요!`);
            syncTankDiveState(myRole, true);
            renderVenueActionBarUI();
            return true;
          }
        }
        // Otherwise swim / steer to clicked underwater coordinate!
        d.targetU = Math.max(0.08, Math.min(0.90, u));
        d.targetV = Math.max(0.11, Math.min(0.54, v));
        if (Math.abs(d.targetU - d.u) > 0.005) d.facing = d.targetU >= d.u ? 1 : -1;
        bridge?.playSfx?.('bubble');
        bridge?.spawnParticles?.(d.targetU, d.targetV, ['🫧'], 3, 0.02);
        syncTankDiveState(myRole, true);
        return true;
      }

      if (v >= 0.05 && v <= 0.58 && u >= 0.05 && u <= 0.93) {
        dropAquariumFood(u, v, true);
        return true;
      }
    }

    // 2. ZOO: Clicking on any of the 3 animal habitats pets & feeds the animals!
    if (currentVenue === 'zoo' && v <= 0.61) {
      if (u <= 0.37) feedZooHabitat('savanna', u, Math.min(0.52, v), true);
      else if (u <= 0.66) feedZooHabitat('panda', u, Math.min(0.52, v), true);
      else feedZooHabitat('lagoon', u, Math.min(0.60, v), true);
      return true;
    }

    // 2B. PLAZA: Clicking directly on a perched Plaza Dove tosses birdseed right to the flock!
    if (currentVenue === 'plaza') {
      for (let i = 0; i < plazaDoves.length; i++) {
        const dv = plazaDoves[i];
        if (!dv.flying && Math.hypot(u - dv.u, v - dv.v) < 0.045) {
          tossPlazaBirdseed(u, v, true);
          return true;
        }
      }
    }

    // 3. PARK: Clicking on the turquoise lake feeds both the swan & duck family!
    if (currentVenue === 'park' && u >= 0.45 && v <= 0.28) {
      feedLakeDucksAt(u, Math.min(0.24, Math.max(0.08, v)), true);
      return true;
    }

    // 4. NIGHT MARKET: Clicking the moonlit river/sky walks to the terrace & releases a Sky Wish Lantern!
    if (currentVenue === 'nightmarket' && u >= 0.66 && v <= 0.36) {
      runVenueAction('nm_release_lantern');
      return true;
    }

    // 5. SUNSET YACHT: Clicking open ocean water around the yacht summons a leaping Dolphin!
    if (currentVenue === 'yacht') {
      const cl = clampVenuePoint(u, v, 'yacht');
      if (Math.hypot(u - cl.u, v - cl.v) > 0.075 && v >= 0.28) {
        yachtDolphins.push({
          u0: Math.max(0.16, Math.min(0.86, u + 0.06)),
          v0: Math.max(0.34, Math.min(0.86, v)),
          du: -0.14,
          apexV: 0.10,
          dir: -1,
          bornAt: performance.now(),
          duration: 1200
        });
        bridge?.playSfx?.('bubble');
        bridge?.spawnParticles?.(u, v, ['🐬', '💦', '✨'], 7, 0.05);
        bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'yacht_dolphins' });
        return true;
      }
    }

    // 6. CAT CAFE: Clicking directly on a roaming cat or puppy pets them & calls them over with hearts!
    if (currentVenue === 'catcafe') {
      initCatCafePets();
      for (const pet of catCafePets) {
        if (Math.hypot(u - pet.u, v - pet.v) < 0.055) {
          catChuruUntil = Date.now() + 7500;
          catChuruTarget = { u: pet.u, v: pet.v };
          bridge?.playSfx?.('love');
          bridge?.spawnParticles?.(pet.u, pet.v, ['🐾', '💗', '✨'], 8, 0.05);
          bridge?.showToast?.(`🐾 [${pet.name}]를 쓰다듬어줬어요! 골골송을 부르며 좋아합니다 ♥`);
          bridge?.boostLove?.(5);
          bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'cat_churu', u: pet.u, v: pet.v });
          return true;
        }
      }
    }

    // 7. UNDERWATER DOME: Clicking the upper glass dome summons marine life overhead!
    if (currentVenue === 'underwatercafe' && v <= 0.38) {
      runVenueAction('uw_summon_dolphins');
      return true;
    }

    // 8. ALPINE RANCH: Clicking directly on a roaming sheep or lamb pets & feeds them hay!
    if (currentVenue === 'ranch') {
      initRanchSheep();
      for (const sh of ranchSheep) {
        if (Math.hypot(u - sh.u, v - sh.v) < 0.058) {
          ranchHayUntil = Date.now() + 8500;
          ranchHayTarget = { u: sh.u, v: sh.v };
          bridge?.playSfx?.('love');
          bridge?.spawnParticles?.(sh.u, sh.v, ['🐑', '🌾', '💗'], 9, 0.05);
          bridge?.showToast?.(`🐑 [${sh.name}]에게 건초를 줬어요! 복슬복슬 양들이 쪼르르 모여듭니다 ♥`);
          bridge?.boostLove?.(6);
          bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'ranch_hay', u: sh.u, v: sh.v });
          return true;
        }
      }
    }

    // 9. BAMBOO GROVE: Clicking the jade koi stream feeds the swimming koi!
    if (currentVenue === 'bamboo' && u >= 0.36 && u <= 0.62 && v <= 0.60) {
      runVenueAction('bamboo_feed_koi');
      return true;
    }

    // 10. MALDIVES BUNGALOW: Clicking the turquoise coral lagoon calls tropical fish & sea turtle!
    if (currentVenue === 'maldives' && u >= 0.64 && v >= 0.70) {
      runVenueAction('maldives_feed_lagoon');
      return true;
    }

    return false;
  }

  function tossPlazaBirdseed(u, v, broadcast = true) {
    plazaSeeds.push({ u, v, bornAt: Date.now() });
    if (plazaSeeds.length > 4) plazaSeeds.shift();
    bridge?.playSfx?.('bubble');
    bridge?.spawnParticles?.(u, v, ['🌾', '🕊️', '💗'], 5, 0.04);
    if (broadcast) {
      bridge?.showToast?.('🕊️ 광장 바닥에 새 모이를 뿌렸어요! 비둘기들이 쪼르르 모여듭니다');
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'plaza_seed', u: Number(u.toFixed(3)), v: Number(v.toFixed(3)) });
    }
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
    parkSwans.targetU = Math.min(0.92, u + 0.06);
    parkSwans.targetV = Math.max(0.07, v - 0.02);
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
    if (currentVenue === 'fishing' && fishingProg.phase === 'bite') {
      triggerFishingCastOrHook();
      return;
    }
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    if (!me || !me.inRoom) return;

    if (currentVenue === 'rink') {
      runVenueAction('spin_jump');
      return;
    }

    const bCount = (balloonStacks[meRole] || []).length;
    me.hopVel = bCount >= 3 ? 0.0105 : (bCount >= 1 ? 0.0072 : 0.0052);
    bridge.playSfx('jump');
    if (bCount >= 2) bridge.spawnParticles(me.u, me.v, ['🎈', '✨'], 5, 0.04);
    bridge.sendPacket({ kind: 'venue_fx', fx: 'jump', role: meRole, vel: me.hopVel });
  }

  function boardThemeParkRide(rideType, durationMs, speechLine, playWaltz = false, withFireworks = false) {
    const meRole = bridge.getMyRole();
    const both = Boolean(handInHand || !bridge.isPartnerOnline());
    const until = Date.now() + durationMs;
    activeThemeRide[meRole] = { type: rideType, until };
    if (both) {
      const pRole = meRole === 'girl' ? 'boy' : 'girl';
      activeThemeRide[pRole] = { type: rideType, until };
    }
    if (withFireworks) triggerLaunchFireworks(true);
    if (playWaltz) window.CoupleMusic?.selectTrack?.('ghibli_waltz');
    bridge.playSfx('love');
    bridge.boostLove(12);
    bridge.sendSpeechBubble(speechLine, false, true);
    bridge.sendPacket({ kind: 'venue_fx', fx: 'theme_ride', rideType, role: meRole, both, until });
    renderVenueActionBarUI();
  }

  function spawnYachtDolphinLeap(delayMs = 0, fromRightSide = false) {
    setTimeout(() => {
      const topWater = fromRightSide || Math.random() > 0.55;
      yachtDolphins.push({
        u0: topWater ? (0.58 + Math.random() * 0.16) : (0.20 + Math.random() * 0.18),
        v0: topWater ? (0.36 + Math.random() * 0.05) : (0.76 + Math.random() * 0.08),
        du: -0.15,
        apexV: 0.095 + Math.random() * 0.03,
        dir: -1, // moving left alongside the cruising yacht bow!
        bornAt: performance.now(),
        duration: 1250
      });
    }, delayMs);
  }

  function releaseSkyWishLantern(label = '우리 영원히 행복하자 ♥', broadcast = true) {
    const baseU = 0.75 + (Math.random() - 0.5) * 0.10;
    const baseV = 0.41;
    skyLanterns.push({
      u: baseU,
      v: baseV,
      driftU: -0.010 + (Math.random() - 0.5) * 0.016,
      speedV: 0.026 + Math.random() * 0.010,
      phase: Math.random() * Math.PI * 2,
      label,
      bornAt: Date.now()
    });
    if (skyLanterns.length > 10) skyLanterns.shift();
    bridge?.playSfx?.('love');
    bridge?.spawnParticles?.(baseU, baseV, ['🏮', '✨', '🌕', '💗'], 11, 0.08);
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'sky_lantern', label });
    }
  }

  // Natural Walk-Then-Perform Helper: walks to the actual spot/prop first, faces naturally, then executes!
  function walkToAndPerform(targetU, targetV, facing, cb) {
    const meRole = bridge?.getMyRole?.();
    const chars = bridge?.getCharacters?.();
    const me = meRole ? chars?.[meRole] : null;
    if (!me || !meRole) { cb?.(); return; }

    const clamped = clampVenuePoint(targetU, targetV);
    const dist = Math.hypot(me.u - clamped.u, me.v - clamped.v);
    if (dist <= 0.042) {
      pendingVenueTasks[meRole] = null;
      if (facing) me.facing = facing;
      bridge.publishMyCharacter?.(true);
      cb?.();
      return;
    }

    bridge.walkToFloorPoint(clamped.u, clamped.v);
    pendingVenueTasks[meRole] = {
      targetU: clamped.u,
      targetV: clamped.v,
      facing,
      startedAt: Date.now(),
      cb
    };
  }

  // Seats my character (and offline/hand-in-hand partner on the opposite facing chair!) + equips hand prop!
  function seatAtHotspotAndEquip(spotId, propKey = '', cb = null) {
    const def = getDef();
    const spot = (def.hotspots || []).find(h => h.id === spotId && Array.isArray(h.seats));
    const chars = bridge?.getCharacters?.();
    const myRole = bridge?.getMyRole?.();
    if (!spot || !chars || !myRole) { cb?.(); return; }

    const pRole = myRole === 'girl' ? 'boy' : 'girl';
    const partner = chars[pRole];
    const both = Boolean(handInHand || !bridge.isPartnerOnline());

    let myIdx = myRole === 'girl' ? 0 : (spot.seats[1] ? 1 : 0);
    let chosen = spot.seats[myIdx];
    if (!both && partner && Math.hypot(partner.u - chosen.u, partner.v - chosen.v) < 0.018 && spot.seats[1]) {
      myIdx = myIdx === 0 ? 1 : 0;
      chosen = spot.seats[myIdx];
    }

    pendingVenueTasks[myRole] = null;
    bridge.walkToCustomSeat({
      id: spot.id,
      walkU: chosen.u,
      walkV: clampVenuePoint(chosen.u, chosen.v + 0.025).v,
      seatU: chosen.u,
      seatV: chosen.v,
      pose: chosen.pose || 'sit_chair',
      facing: chosen.facing ?? (myIdx === 0 ? 1 : -1)
    });

    // If solo companion mode or hand-in-hand, seat partner naturally on the paired chair facing me!
    if (both && partner?.inRoom && spot.seats[1]) {
      const pIdx = myIdx === 0 ? 1 : 0;
      const pSeat = spot.seats[pIdx];
      partner.pose = 'walk';
      partner.targetU = pSeat.u;
      partner.targetV = pSeat.v;
      partner.pendingSpot = {
        id: spot.id + '_p',
        seatU: pSeat.u,
        seatV: pSeat.v,
        pose: pSeat.pose || 'sit_chair',
        facing: pSeat.facing ?? (pIdx === 0 ? 1 : -1)
      };
      partner.facing = pSeat.u >= partner.u ? 1 : -1;
    }

    if (propKey) {
      bridge.setHeldProp?.(myRole, propKey, 65000, both);
    }
    cb?.(spot);
  }

  function handleVenueSleepToggle() {
    const meRole = bridge?.getMyRole?.();
    const chars = bridge?.getCharacters?.();
    if (!meRole || !chars) return false;
    const pRole = meRole === 'girl' ? 'boy' : 'girl';
    const partner = chars[pRole];
    const both = Boolean(handInHand || !bridge.isPartnerOnline());

    const sleepConfigs = {
      hotel: [
        { u: 0.585, v: 0.505, pose: 'sleep_1', facing: 1 },
        { u: 0.655, v: 0.525, pose: 'sleep_2', facing: -1 }
      ],
      yacht: [
        { u: 0.285, v: 0.436, pose: 'sleep_1', facing: -1 },
        { u: 0.335, v: 0.454, pose: 'sleep_2', facing: -1 }
      ],
      camping: [
        { u: 0.235, v: 0.505, pose: 'sleep_1', facing: 1 },
        { u: 0.285, v: 0.515, pose: 'sleep_2', facing: -1 }
      ],
      pool: [
        { u: 0.178, v: 0.525, pose: 'sleep_1', facing: 1 },
        { u: 0.122, v: 0.592, pose: 'sleep_2', facing: 1 }
      ],
      beach: [
        { u: 0.155, v: 0.735, pose: 'sleep_1', facing: -1 },
        { u: 0.252, v: 0.678, pose: 'sleep_2', facing: -1 }
      ],
      igloo: [
        { u: 0.205, v: 0.648, pose: 'sleep_1', facing: 1 },
        { u: 0.285, v: 0.672, pose: 'sleep_2', facing: -1 }
      ],
      maldives: [
        { u: 0.185, v: 0.548, pose: 'sleep_1', facing: 1 },
        { u: 0.258, v: 0.535, pose: 'sleep_2', facing: -1 }
      ],
      cruise: [
        { u: 0.198, v: 0.638, pose: 'sleep_1', facing: 1 },
        { u: 0.285, v: 0.595, pose: 'sleep_2', facing: 1 }
      ]
    };

    const cfg = sleepConfigs[currentVenue];
    if (!cfg) return false;

    hotelJacuzzi[meRole] = false;
    onsenBathing[meRole] = false;
    const myIdx = meRole === 'girl' ? 0 : 1;
    const s = cfg[myIdx];
    bridge.walkToCustomSeat({
      id: `${currentVenue}_sleep_${meRole}`,
      walkU: s.u,
      walkV: clampVenuePoint(s.u, s.v + 0.03).v,
      seatU: s.u,
      seatV: s.v,
      pose: s.pose,
      facing: s.facing
    });
    if (both && partner?.inRoom) {
      const ps = cfg[myIdx === 0 ? 1 : 0];
      partner.pose = 'walk';
      partner.targetU = ps.u;
      partner.targetV = ps.v;
      partner.pendingSpot = { id: `${currentVenue}_sleep_p`, seatU: ps.u, seatV: ps.v, pose: ps.pose, facing: ps.facing };
    }
    return true;
  }

  function runVenueAction(actionId) {
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    const names = bridge.getNames();
    const bothProps = Boolean(handInHand || !bridge.isPartnerOnline());

    if (actionId === 'open_worldmap') { openWorldMapDialog(); return; }
    if (actionId === 'photobooth') { openPhotoBoothDialog(); return; }
    if (actionId === 'toggle_venue_battle') { window.CoupleBattle?.toggleBattle?.(); return; }

    if (actionId === 'toggle_tank_dive') {
      if (!tankDive[meRole]?.active) {
        walkToAndPerform(0.165, 0.668, -1, () => toggleSnorkelTankDive(true));
      } else {
        toggleSnorkelTankDive(false);
      }
      return;
    }
    if (actionId === 'ride_sea_animal') { cycleRideableSeaCreature(); return; }

    if (actionId === 'zoo_feed_savanna') {
      walkToAndPerform(0.235, 0.645, -1, () => feedZooHabitat('savanna'));
      return;
    }
    if (actionId === 'zoo_feed_panda') {
      walkToAndPerform(0.485, 0.655, -1, () => feedZooHabitat('panda'));
      return;
    }
    if (actionId === 'zoo_feed_lagoon') {
      walkToAndPerform(0.785, 0.745, 1, () => feedZooHabitat('lagoon'));
      return;
    }

    // Hotel Suite Actions (Natural Walk -> Bathe / Sleep / Lounge Table Champagne)
    if (actionId === 'toggle_jacuzzi') {
      const next = !hotelJacuzzi[meRole];
      const enterOrExit = () => {
        const both = Boolean(handInHand || !bridge.isPartnerOnline());
        hotelJacuzzi[meRole] = next;
        if (both) hotelJacuzzi[meRole === 'girl' ? 'boy' : 'girl'] = next;
        bridge.setHeldProp?.(meRole, '', 0, both);
        bridge.playSfx(next ? 'bubble' : 'switch');
        if (next) {
          bridge.spawnParticles(0.21, 0.52, ['🛁', '🌹', '🫧', '💗'], 10, 0.08);
          bridge.sendSpeechBubble('🛁 따뜻한 야경 장미 스파 최고다.. 피로가 사르르 녹아 ♥', false, true);
          bridge.boostLove(10);
        }
        bridge.sendPacket({ kind: 'venue_fx', fx: 'hotel_jacuzzi', role: meRole, both, active: next });
        renderVenueActionBarUI();
      };
      if (next) walkToAndPerform(0.265, 0.625, -1, enterOrExit);
      else enterOrExit();
      return;
    }
    if (actionId === 'hotel_bed_sleep') {
      handleVenueSleepToggle();
      bridge.sendSpeechBubble('🛌 호텔 침구 진짜 폭신폭신해.. 이리 와서 같이 눕자 ♥', false, true);
      return;
    }
    if (actionId === 'hotel_champagne') {
      hotelJacuzzi[meRole] = false;
      seatAtHotspotAndEquip('hotel_dining', 'champagne', () => {
        hotelPlatterUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.85, 0.70, ['🥂', '✨', '🥩', '💗'], 11, 0.08);
        bridge.sendSpeechBubble('🥂 도심 야경 보면서 마주 앉아 샴페인 건배! 호캉스 너무 행복해 ♥', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'hotel_champagne' });
      });
      return;
    }
    if (actionId === 'hotel_roses') {
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.35, ['🌹', '💗', '✨'], 18, 0.36);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'hotel_roses' });
      bridge.showToast('🌹 펜트하우스 가득 로맨틱 장미꽃잎이 흩날려요 ♥');
      return;
    }

    // Tropical Resort Pool Actions
    if (actionId === 'pool_jump_in') {
      const pu = meRole === 'girl' ? 0.45 : 0.55;
      const pv = 0.61;
      bridge.walkToFloorPoint(pu, pv);
      if (poolTubes[meRole] === 0) poolTubes[meRole] = meRole === 'girl' ? 1 : 3;
      bridge.playSfx('bubble');
      bridge.spawnParticles(pu, pv, ['💦', '🌊', '🦩'], 10, 0.07);
      bridge.sendSpeechBubble('🏊 풍덩!! 물 엄청 시원해! 수영장으로 들어와 ♥', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_tube', role: meRole, tube: poolTubes[meRole] });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'pool_cycle_tube') {
      poolTubes[meRole] = (poolTubes[meRole] + 1) % 4;
      const namesTube = ['튜브 벗기', '🦩 핑크 플라밍고 튜브', '🍩 딸기 도넛 튜브', '🦆 노란 오리 튜브'];
      bridge.playSfx('bubble');
      bridge.showToast(`${namesTube[poolTubes[meRole]]} 선택! (수영장 물속에 들어가면 착용됩니다)`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_tube', role: meRole, tube: poolTubes[meRole] });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'pool_waterslide') {
      walkToAndPerform(0.715, 0.505, -1, () => {
        poolSlides[meRole] = performance.now();
        bridge.playSfx('love');
        bridge.sendSpeechBubble('🛝 꺄아아~!! 워터슬라이드 내려간다 풍덩!! 💦', false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_slide', role: meRole });
        setTimeout(() => {
          bridge.walkToFloorPoint(meRole === 'girl' ? 0.54 : 0.59, 0.58);
          bridge.playSfx('bubble');
          bridge.spawnParticles(0.62, 0.55, ['💦', '🌊', '🫧', '✨'], 14, 0.08);
        }, 700);
      });
      return;
    }
    if (actionId === 'pool_splash') {
      const pRole = meRole === 'girl' ? 'boy' : 'girl';
      const partner = bridge.getCharacters()[pRole];
      me.facing = partner.u >= me.u ? 1 : -1;
      poolSplashArcs.push({ u0: me.u, v0: me.v - 0.05, u1: partner.u, v1: partner.v - 0.05, bornAt: performance.now() });
      bridge.playSfx('bubble');
      bridge.spawnParticles(partner.u, partner.v, ['💦', '😆', '💗'], 9, 0.06);
      bridge.sendSpeechBubble('💦 에잇 시원한 물장구 받아라~!! ㅎㅎ', false, true);
      bridge.boostLove(8);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_splash', u0: me.u, v0: me.v - 0.05, u1: partner.u, v1: partner.v - 0.05 });
      return;
    }
    if (actionId === 'pool_cocktail') {
      walkToAndPerform(0.815, 0.625, 1, () => {
        const drinks = ['🍹 시원한 파인애플 피나콜라다 손에 들고 건배!', '🥭 달콤한 생망고 칵테일 최고야 ♥', '🥥 야자수 코코넛 & 블루하와이 칵테일!'];
        bridge.setHeldProp?.(meRole, 'cocktail', 60000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v, ['🍹', '🍍', '🌺'], 8, 0.05);
        bridge.sendSpeechBubble(drinks[Math.floor(Math.random() * drinks.length)], false, true);
        bridge.boostLove(7);
      });
      return;
    }

    if (actionId === 'skate_boost' || actionId === 'sprint_boost') {
      boostUntil[meRole] = Date.now() + 5500;
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v, currentVenue === 'rink' ? ['⚡', '❄️', '💨'] : ['💨', '✨'], 8, 0.05);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'boost', role: meRole });
      bridge.showToast(currentVenue === 'rink'
        ? '⚡ 스케이트 터보 부스터 ON! (5.5초간 2.6배 초고속 질주 · Shift키 지원)'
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
      walkToAndPerform(0.500, 0.548, -1, () => {
        me.hopVel = 0.0038;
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
        bridge.sendSpeechBubble(w, false, true);
        bridge.boostLove(8);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'wish_coin', text: w, u0: me.u, v0: me.v - 0.08 });
      });
      return;
    }

    if (actionId === 'crepe') {
      walkToAndPerform(0.372, 0.325, -1, () => {
        const items = ['🍓 민트 디저트카트에서 갓 구운 생딸기 크레페 받았어! 냠냠 ♥', '☁️ 폭신폭신 구름 솜사탕 들고 광장 산책하자 ♥', '🧇 따뜻한 버터 와플 & 아이스크림 같이 먹자!'];
        bridge.setHeldProp?.(meRole, 'crepe', 60000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v, ['🍓', '🍦', '✨'], 7, 0.05);
        bridge.sendSpeechBubble(items[Math.floor(Math.random() * items.length)], false, true);
        bridge.boostLove(6);
      });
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
      walkToAndPerform(0.365, 0.362, -1, () => {
        bridge.setHeldProp?.(meRole, 'cocoa', 60000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v, ['☕', '🤍', '✨'], 7, 0.05);
        bridge.sendSpeechBubble('☕ 오두막에서 받은 김 모락모락 마시멜로 핫초코 최고야 ♥', false, true);
        bridge.boostLove(6);
      });
      return;
    }

    if (actionId === 'feed_tank_center') {
      walkToAndPerform(0.485, 0.665, -1, () => {
        for (let i = 0; i < 4; i++) {
          dropAquariumFood(0.32 + i * 0.11, 0.18 + (i % 2) * 0.05, true);
        }
        bridge.showToast('🍤 수조 앞으로 다가가 새우 먹이를 뿌렸어요! 물고기와 바다거북이 모여듭니다');
      });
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
      bridge.sendSpeechBubble('🐋 우와!! 열대어들이 수조 한가운데서 하트 모양으로 헤엄치고 있어 ♥', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'fish_heart_show' });
      return;
    }

    // Theme Park Rides: walk naturally to boarding gate if far away, then hop aboard!
    if (actionId === 'ferris_ride') {
      walkToAndPerform(0.304, 0.488, -1, () => boardThemeParkRide('ferris', 17000, '🎡 대관람차 VIP 하트 캐빈 탑승!! 하늘 위로 올라간다 ♥', false, true));
      return;
    }
    if (actionId === 'carousel_ride') {
      walkToAndPerform(0.500, 0.560, -1, () => boardThemeParkRide('carousel', 15000, '🎠 황금 회전목마 탑승! 오르골 왈츠에 맞춰 빙글빙글 ✨', true, false));
      return;
    }
    if (actionId === 'viking_ride') {
      walkToAndPerform(0.205, 0.535, -1, () => boardThemeParkRide('viking', 15000, '🏴‍☠️ 꺄아아아!! 바이킹 최고 높이까지 올라간다!! 💨', false, false));
      return;
    }
    if (actionId === 'teacup_ride') {
      walkToAndPerform(0.660, 0.690, 1, () => boardThemeParkRide('teacup', 14000, '☕ 딸기 회전찻잔 안에서 빙글빙글~ 어지럽고 재밌다 ♥', false, false));
      return;
    }
    if (actionId === 'sky_balloon_ride') {
      walkToAndPerform(0.760, 0.520, -1, () => boardThemeParkRide('balloon', 17000, '🎈 별빛 열기구 타고 놀이동산 밤하늘 산책 중 ♥', false, true));
      return;
    }

    if (actionId === 'fireworks') {
      if (currentVenue === 'beach') {
        walkToAndPerform(0.635, 0.368, -1, () => {
          triggerLaunchFireworks(true);
          bridge.boostLove(10);
        });
      } else {
        triggerLaunchFireworks(true);
        bridge.boostLove(10);
      }
      return;
    }

    if (actionId === 'balloon_churro') {
      walkToAndPerform(0.795, 0.520, 1, () => {
        const palette = ['#ff8fab', '#7dd3fc', '#fde047', '#c4b5fd', '#86efac'];
        const cur = balloonStacks[meRole] || [];
        if (cur.length >= 3) cur.length = 0;
        cur.push(palette[Math.floor(Math.random() * palette.length)]);
        balloonStacks[meRole] = cur;
        me.hopVel = 0.004 + cur.length * 0.0022;
        bridge.setHeldProp?.(meRole, 'crepe', 45000, false);
        bridge.playSfx('bubble');
        bridge.sendPacket({ kind: 'venue_fx', fx: 'balloon_stack', role: meRole, stack: cur });
        bridge.showToast(cur.length === 3
          ? '🎈🎈🎈 풍선 3개 완성! 이제 [Space키]를 누르면 둥실 높이 떠올라요!'
          : `🎈 풍선 ${cur.length}개와 달콤한 간식을 챙겼어요! (3개 모으면 무중력 점프!)`);
      });
      return;
    }

    if (actionId === 'feed_ducks') {
      walkToAndPerform(0.585, 0.335, 1, () => {
        feedLakeDucksAt(0.62 + Math.random() * 0.16, 0.15 + Math.random() * 0.06, true);
        bridge.showToast('🦆 호숫가로 다가가 빵조각을 던졌어요! 백조와 오리 가족이 헤엄쳐 옵니다');
      });
      return;
    }

    if (actionId === 'picnic_basket') {
      seatAtHotspotAndEquip('park_picnic', 'crepe', () => {
        bridge.spawnParticles(0.17, 0.39, ['🥪', '🍓', '🧃', '💗'], 9, 0.06);
        bridge.sendSpeechBubble('🧺 돗자리에 마주 앉아 수제 샌드위치랑 딸기 피크닉 타임 ♥', false, true);
        bridge.boostLove(8);
      });
      return;
    }

    if (actionId === 'petal_breeze') {
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.35, ['🌸', '🌸', '✨', '💗'], 18, 0.35);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'petal_breeze' });
      bridge.showToast('🌸 분홍빛 벚꽃잎 바람이 가득 흩날려요');
      return;
    }

    // Cafe: Seat facing partner at nearest table & place coffee/cake platter directly onto the tabletop!
    if (actionId === 'order_cafe') {
      const def = getDef();
      const tables = (def.hotspots || []).filter(h => h.tableU && Array.isArray(h.seats));
      tables.sort((a, b) => Math.hypot(a.hitU - me.u, a.hitV - me.v) - Math.hypot(b.hitU - me.u, b.hitV - me.v));
      const nearestTable = tables[0] || { id: 'cafe_table_r1', tableU: 0.825, tableV: 0.434 };
      seatAtHotspotAndEquip(nearestTable.id, 'cocoa', () => {
        const pick = CAFE_MENUS[Math.floor(Math.random() * CAFE_MENUS.length)];
        const ord = { u: nearestTable.tableU, v: nearestTable.tableV - 0.015, icon: pick.icon, expiresAt: Date.now() + 90000 };
        cafeTableOrders = cafeTableOrders.filter(o => Math.hypot(o.u - ord.u, o.v - ord.v) > 0.04);
        cafeTableOrders.push(ord);
        bridge.playSfx('love');
        bridge.spawnParticles(ord.u, ord.v, ['☕', '🍰', '💗'], 8, 0.05);
        bridge.sendSpeechBubble(`${pick.icon} [${pick.name}] 테이블에 세팅 완료! 마주 앉아 먹자 ♥`, false, true);
        bridge.boostLove(8);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cafe_order', ord });
      });
      return;
    }

    if (actionId === 'couple_qcard') {
      const q = COUPLE_QCARDS[Math.floor(Math.random() * COUPLE_QCARDS.length)];
      bridge.sendSpeechBubble(q, false, false);
      bridge.showToast('💌 오늘의 커플 대화 주제 카드를 뽑았어요!');
      return;
    }

    if (actionId === 'cafe_bgm') {
      window.CoupleMusic?.selectTrack?.('lofi_cafe');
      bridge.showToast('🎵 감성 로파이 카페 BGM을 틀었어요');
      return;
    }

    if (actionId === 'open_boardgames') {
      window.CoupleArcade?.open?.();
      return;
    }

    if (actionId === 'roll_dice') {
      const nearestBc = me.u <= 0.5 ? 'bc_table_l' : 'bc_table_r';
      const rollNow = () => {
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        const txt = `🎲 ${names[meRole]}님의 주사위: [${d1}] + [${d2}] = 합계 ${d1 + d2}!${d1 === d2 ? ' (더블 잭팟!! 🎉)' : ''}`;
        activeDiceBanner = { text: txt, expiresAt: Date.now() + 7500 };
        bridge.playSfx('switch');
        bridge.spawnParticles(me.u <= 0.5 ? 0.252 : 0.748, 0.635, ['🎲', '✨'], 8, 0.05);
        bridge.sendSpeechBubble(txt, false, false);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'dice', text: txt });
      };
      if (me.pose !== 'sit_chair') {
        seatAtHotspotAndEquip(nearestBc, '', rollNow);
      } else {
        rollNow();
      }
      return;
    }

    if (actionId === 'mission_card') {
      const m = BOARD_MISSIONS[Math.floor(Math.random() * BOARD_MISSIONS.length)];
      bridge.playSfx('love');
      bridge.sendSpeechBubble(m, false, false);
      return;
    }

    if (actionId === 'order_snack') {
      const nearestBc = me.u <= 0.5 ? 'bc_table_l' : 'bc_table_r';
      seatAtHotspotAndEquip(nearestBc, 'popcorn', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v, ['🥤', '🧀', '🍿'], 7, 0.05);
        bridge.sendSpeechBubble('🥤 치즈 나초랑 팝콘·에이드 테이블로 가져왔어! 보드게임 하면서 먹자 ♥', false, true);
        bridge.boostLove(6);
      });
      return;
    }

    // Plaza Bird Feeding (walk gently toward central plaza doves first!)
    if (actionId === 'feed_plaza_birds') {
      const seedU = Math.max(0.36, Math.min(0.64, me.u));
      const seedV = Math.max(0.46, Math.min(0.62, me.v));
      walkToAndPerform(seedU, seedV, 1, () => {
        tossPlazaBirdseed(seedU + 0.02, seedV - 0.01, true);
        bridge.boostLove(5);
      });
      return;
    }

    // Sunset Ocean Beach Actions (Real Marshmallow Roasting Skewers & Coconut Drink!)
    if (actionId === 'beach_wade') {
      const wu = meRole === 'girl' ? 0.36 : 0.44;
      const wv = 0.42;
      bridge.walkToFloorPoint(wu, wv);
      bridge.playSfx('bubble');
      bridge.spawnParticles(wu, wv, ['🌊', '🐚', '💦', '💗'], 10, 0.07);
      bridge.sendSpeechBubble('🌊 노을빛 바닷물이 발목에 찰랑거려! 엄청 시원하고 예쁘다 ♥', false, true);
      bridge.boostLove(9);
      return;
    }
    if (actionId === 'beach_bonfire') {
      seatAtHotspotAndEquip('beach_bonfire', 'marshmallow', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.682, 0.66, ['🔥', '🍡', '✨', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🔥 모닥불 마주 앉아 꼬치에 마시멜로 노릇노릇 구워 먹자 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }
    if (actionId === 'beach_coconut') {
      bridge.setHeldProp?.(meRole, 'cocktail', 60000, bothProps);
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['🥥', '🍹', '🌺', '🌅'], 9, 0.06);
      bridge.sendSpeechBubble('🥥 선셋 비치에서 마시는 달콤한 코코넛 스무디 최고야 ♥', false, true);
      bridge.boostLove(8);
      return;
    }

    // Starlit Outdoor Onsen Ryokan Actions
    if (actionId === 'toggle_onsen_bath') {
      const next = !onsenBathing[meRole];
      const enterOrExitBath = () => {
        const both = Boolean(handInHand || !bridge.isPartnerOnline());
        onsenBathing[meRole] = next;
        if (both) onsenBathing[meRole === 'girl' ? 'boy' : 'girl'] = next;
        bridge.setHeldProp?.(meRole, '', 0, both);
        bridge.playSfx(next ? 'bubble' : 'switch');
        if (next) {
          bridge.spawnParticles(0.245, 0.65, ['♨️', '🌸', '🍶', '💗'], 12, 0.09);
          bridge.sendSpeechBubble('♨️ 밤벚꽃 내리는 따뜻한 노천탕이라니.. 머리 수건 올리고 힐링 중 ♥', false, true);
          bridge.boostLove(12);
        }
        bridge.sendPacket({ kind: 'venue_fx', fx: 'onsen_bath', role: meRole, both, active: next });
        renderVenueActionBarUI();
      };
      if (next) walkToAndPerform(0.315, 0.685, -1, enterOrExitBath);
      else enterOrExitBath();
      return;
    }
    if (actionId === 'onsen_matcha') {
      onsenMatchaUntil = Date.now() + 90000;
      onsenBathing[meRole] = false;
      if (bothProps) onsenBathing[meRole === 'girl' ? 'boy' : 'girl'] = false;
      seatAtHotspotAndEquip('onsen_tatami', 'matcha', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.888, 0.55, ['🍵', '🍡', '🌸', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🍵 온천 끝내고 다다미 방에 마주 앉아 먹는 따뜻한 말차랑 삼색당고 꿀맛이야 ♥', false, true);
        bridge.boostLove(10);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'onsen_matcha' });
      });
      return;
    }

    // Starlit Fairy-Light Glamping & Campfire Actions
    if (actionId === 'camp_marshmallow') {
      seatAtHotspotAndEquip('camp_firepit', 'marshmallow', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.575, 0.69, ['🔥', '🍫', '✨', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🔥 타닥타닥 장작불 앞에 마주 앉아 스모어 마시멜로 구워 먹자 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }
    if (actionId === 'camp_bbq_party') {
      walkToAndPerform(0.635, 0.555, 1, () => {
        campBbqUntil = Date.now() + 90000;
        bridge.setHeldProp?.(meRole, 'champagne', 55000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.655, 0.50, ['🥩', '🌽', '🍢', '🥂'], 11, 0.08);
        bridge.sendSpeechBubble('🍖 글램핑 바비큐 등심이랑 버터 옥수수 다 익었어! 건배 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'camp_bbq' });
      });
      return;
    }
    if (actionId === 'camp_meteor_shower') {
      walkToAndPerform(0.810, 0.555, 1, () => {
        triggerMeteorShowerBurst(true);
        bridge.sendSpeechBubble('🌠 천체망원경 너머로 별똥별 유성우가 쏟아지고 있어! 빨리 소원 빌자 ♥', false, true);
        bridge.boostLove(14);
      });
      return;
    }

    // ========================================================================
    // NEW V14 VENUE 1: ROOFTOP STARLIGHT OUTDOOR CINEMA (cinema)
    // ========================================================================
    if (actionId === 'cinema_watch') {
      seatAtHotspotAndEquip('cinema_beanbags', 'popcorn', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.42, 0.72, ['🎬', '🍿', '✨', '💗'], 10, 0.08);
        bridge.sendSpeechBubble('🛋️ 폭신한 커플 빈백에 나란히 앉아 팝콘 먹으며 야외 영화 감상 중 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }
    if (actionId === 'cinema_popcorn') {
      walkToAndPerform(0.236, 0.585, -1, () => {
        bridge.setHeldProp?.(meRole, 'popcorn', 65000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.18, 0.52, ['🍿', '🥤', '✨'], 9, 0.06);
        bridge.sendSpeechBubble('🍿 갓 튀긴 달콤 고소 카라멜 팝콘이랑 시원한 콜라 받아왔어! ♥', false, true);
        bridge.boostLove(7);
      });
      return;
    }
    if (actionId === 'cinema_change_film') {
      if (window.CoupleYouTube?.isProjected?.()) {
        window.CoupleYouTube.setProjectedMode(false, false, true);
      }
      cinemaChannel = (cinemaChannel + 1) % CINEMA_FILMS.length;
      const film = CINEMA_FILMS[cinemaChannel];
      bridge.playSfx('switch');
      bridge.spawnParticles(0.57, 0.36, ['🎬', '🎞️', '✨'], 9, 0.10);
      bridge.showToast(`🎬 루프탑 스크린 무드 필름 전환: [${film.title}]`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cinema_film', channel: cinemaChannel });
      return;
    }
    if (actionId === 'cinema_youtube') {
      window.CoupleYouTube?.open?.({ projectToScreen: true, unfold: true });
      window.CoupleYouTube?.setProjectedMode?.(true, false, true);
      bridge.playSfx('switch');
      bridge.showToast('🎬 대형 스크린과 플로팅 창에 유튜브가 동시에 연동됩니다! ([➖ 접기]로 창을 접어둘 수도 있어요)');
      return;
    }
    if (actionId === 'cinema_wine') {
      seatAtHotspotAndEquip('cinema_wine', 'champagne', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.812, 0.72, ['🍷', '🕯️', '✨', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🍷 야경 보이는 루프탑 캔들 테이블에서 와인 한 잔 건배 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }

    // ========================================================================
    // NEW V14 VENUE 2: WISH-LANTERN NIGHT MARKET & FESTIVAL (nightmarket)
    // ========================================================================
    if (actionId === 'nm_release_lantern') {
      const destU = meRole === 'girl' ? 0.752 : 0.812;
      const destV = meRole === 'girl' ? 0.486 : 0.502;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.pendingSpot = null;
          partner.targetU = pRole === 'girl' ? 0.752 : 0.812;
          partner.targetV = pRole === 'girl' ? 0.486 : 0.502;
          partner.facing = 1;
        }
      }
      bridge.setHeldProp?.(meRole, 'lantern', 18000, bothProps);
      walkToAndPerform(destU, destV, 1, () => {
        const wishes = [
          `${names.girl} ♥ ${names.boy} 영원히 사랑하자`,
          '올해 우리 소원 모두 이루어지길 ✨',
          '매일매일 오늘처럼 행복하자 ♥'
        ];
        const w = wishes[Math.floor(Math.random() * wishes.length)];
        setTimeout(() => {
          releaseSkyWishLantern(w, true);
          if (bothProps) setTimeout(() => releaseSkyWishLantern('소원 성취 ♥', true), 420);
          bridge.setHeldProp?.(meRole, '', 0, bothProps);
        }, 520);
        bridge.sendSpeechBubble(`🏮 밤하늘로 우리 소원 풍등을 띄워 보냈어! "${w}" ♥`, false, true);
        bridge.boostLove(14);
      });
      return;
    }
    if (actionId === 'nm_tanghulu') {
      walkToAndPerform(0.215, 0.665, -1, () => {
        bridge.setHeldProp?.(meRole, 'tanghulu', 65000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.18, 0.58, ['🍓', '🐙', '✨', '💗'], 9, 0.06);
        bridge.sendSpeechBubble('🍓 바삭 달콤한 생딸기 탕후루랑 따끈한 타코야끼 샀어! 들고 구경하자 ♥', false, true);
        bridge.boostLove(8);
      });
      return;
    }
    if (actionId === 'nm_cotton_candy') {
      walkToAndPerform(0.395, 0.585, -1, () => {
        bridge.setHeldProp?.(meRole, 'crepe', 65000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.37, 0.52, ['🍭', '☁️', '💗'], 8, 0.05);
        bridge.sendSpeechBubble('🍭 파스텔 구름 솜사탕 너무 귀엽고 달콤해 ♥', false, true);
        bridge.boostLove(7);
      });
      return;
    }
    if (actionId === 'nm_prize_game') {
      walkToAndPerform(0.568, 0.508, -1, () => {
        me.hopVel = 0.0048;
        bridge.setHeldProp?.(meRole, 'plushie', 75000, false);
        bridge.playSfx('love');
        bridge.spawnParticles(0.55, 0.42, ['🧸', '🎯', '🎉', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🧸 명중!! 야시장 경품 게임에서 왕곰돌이 인형 뽑았어! 선물할게 ♥', false, true);
        bridge.boostLove(12);
      });
      return;
    }
    if (actionId === 'nm_pocha_feast') {
      const targetTbl = me.v < 0.78 ? 'nm_table_upper' : 'nm_table_lower';
      seatAtHotspotAndEquip(targetTbl, 'champagne', () => {
        nmTableFoodUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.84, 0.76, ['🍢', '🐙', '🍓', '🥂'], 10, 0.08);
        bridge.sendSpeechBubble('🍢 밤바람 솔솔 부는 야시장 테이블에 마주 앉아 야식 타임 최고야 ♥', false, true);
        bridge.boostLove(10);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'nm_feast' });
      });
      return;
    }

    // ========================================================================
    // NEW V14 VENUE 3: SUNSET PRIVATE YACHT CRUISE (yacht)
    // ========================================================================
    if (actionId === 'yacht_titanic') {
      const bowU = meRole === 'girl' ? 0.165 : 0.194;
      const bowV = meRole === 'girl' ? 0.400 : 0.412;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.pendingSpot = null;
          partner.targetU = pRole === 'girl' ? 0.165 : 0.194;
          partner.targetV = pRole === 'girl' ? 0.400 : 0.412;
          partner.facing = -1;
        }
      }
      walkToAndPerform(bowU, bowV, -1, () => {
        yachtTitanicUntil = Date.now() + 14000;
        spawnYachtDolphinLeap(150, false);
        spawnYachtDolphinLeap(480, true);
        bridge.playSfx('love');
        bridge.spawnParticles(0.17, 0.37, ['💞', '🌅', '🕊️', '✨'], 14, 0.09);
        bridge.sendSpeechBubble('💞 요트 뱃머리에서 노을 바닷바람 맞으며 타이타닉 포즈!! 영화 속 주인공 같아 ♥', false, true);
        bridge.boostLove(15);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'yacht_titanic' });
      });
      return;
    }
    if (actionId === 'yacht_helm_drive') {
      seatAtHotspotAndEquip('yacht_helm', '', () => {
        yachtHelmBoostUntil = Date.now() + 10000;
        bridge.playSfx('dress');
        bridge.spawnParticles(0.51, 0.45, ['☸️', '🌊', '💨', '✨'], 10, 0.07);
        bridge.sendSpeechBubble('☸️ 캡틴 조타석 탑승! 황금빛 선셋 바다로 전속력 출항합니다~!! 🛥️💨', false, true);
        bridge.boostLove(10);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'yacht_helm' });
      });
      return;
    }
    if (actionId === 'yacht_sunbed_lie') {
      handleVenueSleepToggle();
      bridge.playSfx('love');
      bridge.sendSpeechBubble('🛋️ 요트 앞쪽 썬베드에 누워 노을 구름 보니까 천국이 따로 없네 ♥', false, true);
      bridge.boostLove(10);
      return;
    }
    if (actionId === 'yacht_dolphins') {
      spawnYachtDolphinLeap(0, false);
      spawnYachtDolphinLeap(280, true);
      spawnYachtDolphinLeap(560, false);
      bridge.playSfx('bubble');
      bridge.spawnParticles(0.32, 0.68, ['🐬', '💦', '✨', '💗'], 12, 0.12);
      bridge.sendSpeechBubble('🐬 우와아!! 요트 옆으로 돌고래 떼가 점프하면서 같이 달리고 있어!! ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'yacht_dolphins' });
      return;
    }
    if (actionId === 'yacht_champagne') {
      seatAtHotspotAndEquip('yacht_lounge', 'champagne', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.722, 0.60, ['🥂', '🍍', '🍓', '🌅', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🥂 프라이빗 선셋 요트 위에서 샴페인 건배! 평생 잊지 못할 데이트야 ♥', false, true);
        bridge.boostLove(13);
      });
      return;
    }

    // ========================================================================
    // NEW V21 VENUES (10 STUDIO DATE PLACES: BOTANICAL ~ UNDERWATER DOME)
    // ========================================================================

    // 1. BOTANICAL CONSERVATORY (botanical)
    if (actionId === 'bot_herb_tea') {
      seatAtHotspotAndEquip('bot_teatable', 'cocoa', () => {
        botTableTeaUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.802, 0.72, ['🫖', '🌸', '🍰', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🫖 햇살 가득한 유리온실 수국 정원에서 향긋한 캐모마일 허브티 타임 ♥', false, true);
        bridge.boostLove(10);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'bot_tea' });
      });
      return;
    }
    if (actionId === 'bot_butterflies') {
      botButterflyCallUntil = Date.now() + 11000;
      me.hopVel = 0.0042;
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v - 0.06, ['🦋', '✨', '🌸', '💗'], 12, 0.09);
      bridge.sendSpeechBubble('🦋 우와!! 온실 속 빛나는 파스텔 나비들이 우리 주변으로 날아왔어 ♥', false, true);
      bridge.boostLove(11);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'bot_butterflies' });
      return;
    }
    if (actionId === 'bot_bouquet') {
      bridge.setHeldProp?.(meRole, 'bouquet', 70000, bothProps);
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['💐', '🌺', '✨', '💗'], 11, 0.07);
      bridge.sendSpeechBubble('💐 온실에서 제일 예쁘게 핀 수국이랑 장미 꽃다발이야! 선물할게 ♥', false, true);
      bridge.boostLove(12);
      return;
    }
    if (actionId === 'bot_fountain_wish') {
      walkToAndPerform(0.555, 0.575, 1, () => {
        bridge.playSfx('bubble');
        bridge.spawnParticles(0.605, 0.48, ['🌸', '💦', '✨', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('⛲ 크리스탈 온실 분수대에 꽃잎을 띄우며 우리 소원 빌었어 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }

    // 2. STARLIGHT CLOUD OBSERVATORY (observatory)
    if (actionId === 'obs_draw_constellation') {
      walkToAndPerform(0.345, 0.565, -1, () => {
        obsConstellationStartedAt = Date.now();
        obsConstellationUntil = Date.now() + 16000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.56, 0.18, ['✨', '🌟', '💫', '💗'], 14, 0.12);
        bridge.sendSpeechBubble(`🔭 망원경으로 밤하늘 별들을 이어서 [${names.girl} ♥ ${names.boy}] 하트 별자리를 완성했어!! ♥`, false, true);
        bridge.boostLove(15);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'obs_constellation' });
      });
      return;
    }
    if (actionId === 'obs_armillary_spin') {
      walkToAndPerform(0.562, 0.555, -1, () => {
        obsArmillaryUntil = Date.now() + 14000;
        triggerMeteorShowerBurst(true);
        bridge.sendSpeechBubble('🪐 천구의 황금 혼천의가 회전하면서 별빛 공명이 시작됐어! 너무 신비롭다 ✨', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'obs_armillary' });
      });
      return;
    }
    if (actionId === 'obs_starlight_tea') {
      seatAtHotspotAndEquip('obs_sofa', 'champagne', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.848, 0.58, ['🥂', '🌌', '✨', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🥂 구름 바다 위 천문대 테라스 소파에 나란히 앉아 별빛 건배 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }

    // 3. AURORA ALPINE SKI RESORT (ski)
    if (actionId === 'ski_snowboard_toggle') {
      const next = !skiSnowboard[meRole];
      skiGondolaRide[meRole] = false;
      skiSnowboard[meRole] = next;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        skiGondolaRide[pRole] = false;
        skiSnowboard[pRole] = next;
      }
      if (next) boostUntil[meRole] = Date.now() + 6000;
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v, ['🏂', '❄️', '💨', '✨'], 10, 0.07);
      bridge.showToast(next ? '🏂 커플 스노보드 장착! 설원 위를 1.8배 속도로 시원하게 활강합니다!' : '🚶 스노보드를 벗고 도보 이동으로 전환했어요');
      if (next) bridge.sendSpeechBubble('🏂 커플 스노보드 장착 완료!! 오로라 설원 위를 같이 슝슝 달려보자 💨', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'ski_snowboard', role: meRole, both: bothProps, active: next });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'ski_gondola_ride') {
      const next = !skiGondolaRide[meRole];
      const toggleGondola = () => {
        skiGondolaRide[meRole] = next;
        if (bothProps) skiGondolaRide[meRole === 'girl' ? 'boy' : 'girl'] = next;
        bridge.playSfx(next ? 'love' : 'switch');
        if (next) {
          skiAuroraBoostUntil = Date.now() + 16000;
          bridge.spawnParticles(0.81, 0.46, ['🚠', '🌌', '❄️', '💗'], 12, 0.09);
          bridge.sendSpeechBubble('🚠 알파인 설산 곤돌라 탑승!! 오로라 밤하늘 아래서 둘이 올라가니까 너무 로맨틱해 ♥', false, true);
          bridge.boostLove(14);
        } else {
          bridge.showToast('🚠 곤돌라 승강장에 안전하게 하차했어요');
        }
        bridge.sendPacket({ kind: 'venue_fx', fx: 'ski_gondola', role: meRole, both: bothProps, active: next });
        renderVenueActionBarUI();
      };
      if (next) walkToAndPerform(0.745, 0.655, 1, toggleGondola);
      else toggleGondola();
      return;
    }
    if (actionId === 'ski_aurora_flare') {
      skiAuroraBoostUntil = Date.now() + 18000;
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.16, ['🌌', '✨', '💫', '💚'], 16, 0.28);
      bridge.sendSpeechBubble('🌌 우와아!! 설산 밤하늘 가득 에메랄드랑 보랏빛 오로라가 물결치고 있어!! ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'ski_aurora' });
      return;
    }
    if (actionId === 'ski_lodge_cocoa') {
      skiGondolaRide[meRole] = false;
      skiSnowboard[meRole] = false;
      seatAtHotspotAndEquip('ski_firepit', 'cocoa', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.175, 0.57, ['🔥', '☕', '❄️', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('☕ 스키 타고 나서 산장 모닥불 앞에 앉아 마시는 마시멜로 핫초코 최고다 ♥', false, true);
        bridge.boostLove(10);
        renderVenueActionBarUI();
      });
      return;
    }

    // 4. FIREPLACE CHALET BOOK CAFE (chalet)
    if (actionId === 'chalet_fire_cocoa') {
      seatAtHotspotAndEquip('chalet_sofa', 'cocoa', () => {
        chaletTeaUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.555, 0.42, ['🔥', '☕', '📖', '💗'], 10, 0.08);
        bridge.sendSpeechBubble('🔥 창밖엔 눈 내리고 벽난로는 따뜻하고.. 나란히 코코아 마시니까 천국이야 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'chalet_tea' });
      });
      return;
    }
    if (actionId === 'chalet_play_piano') {
      walkToAndPerform(0.802, 0.548, 1, () => {
        chaletPianoUntil = Date.now() + 18000;
        window.CoupleMusic?.selectTrack?.('classic_nocturne');
        bridge.playSfx('love');
        bridge.spawnParticles(0.822, 0.44, ['🎹', '🎵', '✨', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🎹 눈 내리는 겨울 산장에서 너를 위한 쇼팽 녹턴 피아노 연주 중 ♥', false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'chalet_piano' });
      });
      return;
    }
    if (actionId === 'chalet_read_together') {
      seatAtHotspotAndEquip('chalet_table', 'cocoa', () => {
        chaletTeaUntil = Date.now() + 90000;
        bridge.setActivity?.('study');
        bridge.playSfx('switch');
        bridge.sendSpeechBubble('📖 따뜻한 산장 원목 테이블에 마주 앉아 조용히 책 읽고 도란도란 이야기하자 ♥', false, true);
        bridge.boostLove(9);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'chalet_tea' });
      });
      return;
    }

    // 5. SKYLIGHT IMPRESSIONIST ART MUSEUM (artmuseum)
    if (actionId === 'art_open_sketchpad') {
      walkToAndPerform(0.705, 0.695, 1, () => {
        window.CoupleDoodle?.openSketchpad?.();
        bridge.playSfx('switch');
        bridge.showToast('🎨 커플 이젤 앞에 섰어요! 함께 도화지에 명화를 그려 보관함에 남겨보세요 ♥');
      });
      return;
    }
    if (actionId === 'art_screen_doodle') {
      window.CoupleDoodle?.setScreenPenMode?.(true);
      bridge.playSfx('switch');
      return;
    }
    if (actionId === 'art_cycle_lighting') {
      artLightMode = (artLightMode + 1) % 3;
      const modeNames = ['☀️ 유리천장 자연 채광', '💡 골든 도슨트 스포트라이트', '🌌 별이 빛나는 밤 무드 조명'];
      bridge.playSfx('switch');
      bridge.showToast(`🖼️ 미술관 전시 조명 전환: [${modeNames[artLightMode]}]`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'art_light', mode: artLightMode });
      return;
    }
    if (actionId === 'art_sit_appreciate') {
      seatAtHotspotAndEquip('art_bench', '', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.262, 0.58, ['🖼️', '✨', '💗'], 9, 0.07);
        bridge.sendSpeechBubble('🛋️ 벨벳 벤치에 나란히 앉아 명화를 보고 있으니까 마음이 차분해진다 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }

    // 6. SUNLIT CAT & PUPPY PET CAFE (catcafe)
    if (actionId === 'pet_give_churu') {
      catChuruUntil = Date.now() + 9500;
      catChuruTarget = { u: me.u, v: me.v };
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['🐟', '🐾', '🐱', '💗'], 12, 0.08);
      bridge.sendSpeechBubble('🐟 츄르 간식 봉지 뜯자마자 고양이들이랑 포메 강아지가 다 몰려왔어!! 심장 아파 ♥', false, true);
      bridge.boostLove(13);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cat_churu', u: me.u, v: me.v });
      return;
    }
    if (actionId === 'pet_feather_toy') {
      walkToAndPerform(0.525, 0.505, -1, () => {
        catChuruUntil = Date.now() + 8500;
        catChuruTarget = { u: 0.525, v: 0.525 };
        me.hopVel = 0.0040;
        bridge.playSfx('love');
        bridge.spawnParticles(0.525, 0.44, ['🪶', '🐾', '✨', '💗'], 11, 0.08);
        bridge.sendSpeechBubble('🪶 캣타워 앞에서 깃털 낚싯대 흔들었더니 아기냥이들이 폴짝폴짝 뛰어놀아 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cat_churu', u: 0.525, v: 0.525 });
      });
      return;
    }
    if (actionId === 'pet_paw_latte') {
      const targetTbl = me.u <= 0.5 ? 'cat_table_l' : 'cat_table_r';
      seatAtHotspotAndEquip(targetTbl, 'cocoa', () => {
        catLatteUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v, ['☕', '🐾', '🍰', '💗'], 10, 0.06);
        bridge.sendSpeechBubble('☕ 말랑말랑 고양이 발바닥 마시멜로가 올라간 라떼 시켰어! 좌식 쿠션에 앉자 ♥', false, true);
        bridge.boostLove(10);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cat_latte' });
      });
      return;
    }

    // 7. RETRO NEON ARCADE & COSMIC BOWLING (arcadehall)
    if (actionId === 'arc_open_minigames') {
      window.CoupleArcade?.open?.();
      return;
    }
    if (actionId === 'arc_waterballoon') {
      window.CoupleArcade?.open?.('waterballoon');
      return;
    }
    if (actionId === 'arc_bowl_strike') {
      walkToAndPerform(0.715, 0.575, 1, () => {
        arcBowlingStartedAt = performance.now();
        me.hopVel = 0.0044;
        bridge.playSfx('dress');
        setTimeout(() => {
          bridge.playSfx('love');
          bridge.spawnParticles(0.87, 0.16, ['🎳', '⚡', '🎉', '💗'], 12, 0.08);
        }, 900);
        bridge.sendSpeechBubble('🎳 간다앗~ 코스믹 볼링 풀파워 스핀 투구!! 시원하게 퍼펙트 스트라이크!! 🎉', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'arc_bowling' });
      });
      return;
    }
    if (actionId === 'arc_claw_crane') {
      walkToAndPerform(0.515, 0.505, -1, () => {
        arcClawStartedAt = performance.now();
        bridge.playSfx('switch');
        setTimeout(() => {
          me.hopVel = 0.0048;
          bridge.setHeldProp?.(meRole, 'plushie', 75000, false);
          bridge.playSfx('love');
          bridge.spawnParticles(0.52, 0.34, ['🧸', '🎉', '✨', '💗'], 12, 0.08);
          bridge.sendSpeechBubble('🧸 대박!! UFO 인형뽑기 한 번에 핑크 리본 곰돌이 뽑았어!! 너 줄게 ♥', false, true);
          bridge.boostLove(13);
        }, 1050);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'arc_claw' });
      });
      return;
    }
    if (actionId === 'arc_ddr_dance') {
      const du = meRole === 'girl' ? 0.125 : 0.185;
      const dv = meRole === 'girl' ? 0.612 : 0.655;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.targetU = pRole === 'girl' ? 0.125 : 0.185;
          partner.targetV = pRole === 'girl' ? 0.612 : 0.655;
        }
      }
      walkToAndPerform(du, dv, -1, () => {
        arcDanceUntil = Date.now() + 12000;
        me.hopVel = 0.0052;
        window.CoupleMusic?.selectTrack?.('city_pop');
        bridge.playSfx('love');
        bridge.spawnParticles(0.145, 0.62, ['💃', '🎵', '⚡', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('💃 펌프 리듬 댄스 스테이지 스타트!! 스텝 밟으며 풀콤보 가자~!! 🎵', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'arc_dance' });
      });
      return;
    }

    // 8. SKY DOME FINE-DINING RESTAURANT (skyrestaurant)
    if (actionId === 'sky_steak_course') {
      const tbl = me.v < 0.64 ? 'sky_table_top' : 'sky_table_bot';
      seatAtHotspotAndEquip(tbl, 'champagne', () => {
        skyCourseUntil = Date.now() + 95000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.71, 0.44, ['🥩', '🍷', '🕯️', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🥩 반짝이는 스카이라인 야경 보며 안심 스테이크 코스 디너! 분위기 최고야 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'sky_course' });
      });
      return;
    }
    if (actionId === 'sky_champagne_toast') {
      const tbl = me.v < 0.64 ? 'sky_table_top' : 'sky_table_bot';
      seatAtHotspotAndEquip(tbl, 'champagne', () => {
        skyCourseUntil = Date.now() + 95000;
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v - 0.05, ['🥂', '✨', '🌃', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🥂 우리가 함께한 소중한 날들을 위해 빈티지 샴페인 건배 ♥', false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'sky_course' });
      });
      return;
    }
    if (actionId === 'sky_piano_serenade') {
      walkToAndPerform(0.185, 0.535, 1, () => {
        skyPianoUntil = Date.now() + 18000;
        window.CoupleMusic?.selectTrack?.('ghibli_waltz');
        bridge.playSfx('love');
        bridge.spawnParticles(0.245, 0.42, ['🎹', '🎶', '🌹', '💗'], 13, 0.09);
        bridge.sendSpeechBubble('🎹 화이트 그랜드 피아노에서 오직 한 사람만을 위한 세레나데를 연주할게 ♥', false, true);
        bridge.boostLove(15);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'sky_piano' });
      });
      return;
    }
    if (actionId === 'sky_propose_bouquet') {
      bridge.setHeldProp?.(meRole, 'bouquet', 75000, bothProps);
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['💐', '💍', '✨', '💗'], 13, 0.08);
      bridge.sendSpeechBubble('💐 오늘 데이트 너무 행복했어! 스카이 레스토랑 기념 장미 꽃다발 받아줘 ♥', false, true);
      bridge.boostLove(14);
      return;
    }

    // 9. SANTORINI BLUE-DOME CLIFF VILLAGE (santorini)
    if (actionId === 'san_ring_bell') {
      walkToAndPerform(0.544, 0.548, -1, () => {
        sanBellStartedAt = performance.now();
        me.hopVel = 0.0044;
        bridge.playSfx('love');
        bridge.spawnParticles(0.544, 0.39, ['🔔', '🕊️', '🌅', '💗'], 14, 0.10);
        bridge.sendSpeechBubble('🔔 땡그랑~!! 산토리니 절벽 사랑의 종을 함께 울렸어! 영원히 행복해진대 ♥', false, true);
        bridge.boostLove(15);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'san_bell' });
      });
      return;
    }
    if (actionId === 'san_gelato_cart') {
      walkToAndPerform(0.805, 0.648, 1, () => {
        bridge.setHeldProp?.(meRole, 'gelato', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.86, 0.55, ['🍨', '🍋', '🍓', '💗'], 10, 0.06);
        bridge.sendSpeechBubble('🍨 산토리니 카트에서 피스타치오랑 딸기·레몬 3단 수제 젤라또 샀어! 상큼해 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }
    if (actionId === 'san_sunset_toast') {
      seatAtHotspotAndEquip('san_table', 'champagne', () => {
        sanTableToastUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.802, 0.77, ['🥂', '🌅', '🌺', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🌅 황금빛으로 물드는 에게해 수평선을 보면서 노을 와인 한 잔 ♥', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'san_toast' });
      });
      return;
    }
    if (actionId === 'san_bougainvillea') {
      walkToAndPerform(0.245, 0.655, -1, () => {
        bridge.setHeldProp?.(meRole, 'bouquet', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.21, 0.52, ['🌺', '💐', '✨', '💗'], 11, 0.08);
        bridge.sendSpeechBubble('🌺 산토리니 하얀 담벼락에 핀 분홍 부겐빌레아 꽃아치 아래서 기념사진 찍자 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }

    // 10. UNDERWATER CRYSTAL GLASS DOME LOUNGE (underwatercafe)
    if (actionId === 'uw_summon_dolphins') {
      initUnderwaterDomeLife();
      uwDomeCreatures.forEach((mc, idx) => {
        if (idx < 3) {
          mc.u = 0.22 + idx * 0.26;
          mc.baseV = 0.14 + idx * 0.05;
        }
      });
      bridge.playSfx('bubble');
      bridge.spawnParticles(0.50, 0.24, ['🐬', '🐢', '🫧', '💗'], 14, 0.16);
      bridge.sendSpeechBubble('🐬 머리 위 유리돔 바로 너머로 돌고래랑 만타가오리, 바다거북이가 인사하러 왔어!! ♥', false, true);
      bridge.boostLove(13);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'uw_dolphins' });
      return;
    }
    if (actionId === 'uw_pearl_dessert') {
      seatAtHotspotAndEquip('uw_table', 'cocktail', () => {
        uwDessertUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.825, 0.74, ['🧁', '🫧', '🍹', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🧁 해저 유리돔 크리스탈 테이블에 진주 마카롱이랑 오션 블루 에이드 세팅 완료 ♥', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'uw_dessert' });
      });
      return;
    }
    if (actionId === 'uw_shell_relax') {
      seatAtHotspotAndEquip('uw_shell_sofa', 'cocktail', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.205, 0.54, ['🐚', '🫧', '✨', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🐚 인어공주 진주 조개 소파에 나란히 앉아 물결 그림자 보니까 너무 몽환적이야 ♥', false, true);
        bridge.boostLove(12);
      });
      return;
    }
    if (actionId === 'uw_biolum_glow') {
      uwBiolumMode = (uwBiolumMode + 1) % 2;
      bridge.playSfx('switch');
      bridge.spawnParticles(0.50, 0.35, ['🪼', '🫧', '✨'], 12, 0.18);
      bridge.showToast(uwBiolumMode === 1 ? '🪼 심해 바이올렛 발광 해파리 무드조명 ON!' : '🫧 에메랄드 산호초 자연 채광 모드로 전환했어요');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'uw_biolum', mode: uwBiolumMode });
      return;
    }

    // ========================================================================
    // NEW V23 VENUES (10 MORE STUDIO DATE MAPS -> 37 TOTAL MAPS!)
    // ========================================================================

    // 1. ALPINE SHEEP RANCH (ranch)
    if (actionId === 'ranch_feed_sheep') {
      ranchHayUntil = Date.now() + 9500;
      ranchHayTarget = { u: Math.max(0.28, Math.min(0.72, me.u)), v: Math.max(0.62, Math.min(0.84, me.v)) };
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['🐑', '🌾', '🌼', '💗'], 12, 0.08);
      bridge.sendSpeechBubble('🐑 아기양들아 이리 와~ 신선한 건초 주니까 복슬복슬 다 몰려왔어!! 너무 귀여워 ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'ranch_hay', u: ranchHayTarget.u, v: ranchHayTarget.v });
      return;
    }
    if (actionId === 'ranch_milk_icecream') {
      walkToAndPerform(0.798, 0.725, 1, () => {
        bridge.setHeldProp?.(meRole, 'gelato', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.84, 0.63, ['🍦', '🥛', '✨', '💗'], 10, 0.06);
        bridge.sendSpeechBubble('🍦 대관령 목장 갓 짠 우유로 만든 유기농 소프트 아이스크림! 엄청 고소하고 달콤해 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }
    if (actionId === 'ranch_cheese_picnic') {
      seatAtHotspotAndEquip('ranch_table', 'crepe', () => {
        ranchTableUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.722, 0.66, ['🧀', '🥐', '🥛', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🧀 푸른 초원 풍차 보이는 테이블에서 수제 목장 치즈랑 크루아상 피크닉 최고야 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'ranch_table' });
      });
      return;
    }
    if (actionId === 'ranch_meadow_breeze') {
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.42, ['🌼', '🍃', '☁️', '✨'], 16, 0.34);
      bridge.sendSpeechBubble('🌼 알프스 초원 들꽃 바람이 솔솔 불어와! 가슴이 뻥 뚫리는 기분이야 ♥', false, true);
      bridge.boostLove(9);
      return;
    }

    // 2. FIREFLY BAMBOO GROVE & TEA PAVILION (bamboo)
    if (actionId === 'bamboo_tea_ceremony') {
      seatAtHotspotAndEquip('bamboo_pavilion', 'matcha', () => {
        bambooTeaUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.812, 0.61, ['🍵', '🍡', '🎋', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🍵 대나무숲 바람 소리 들으면서 정자에 마주 앉아 따뜻한 첫물 말차 한 잔 ♥', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'bamboo_tea' });
      });
      return;
    }
    if (actionId === 'bamboo_firefly_call') {
      bambooFireflyBoostUntil = Date.now() + 14000;
      bridge.playSfx('love');
      bridge.spawnParticles(0.48, 0.45, ['✨', '🎋', '💫', '💚'], 15, 0.24);
      bridge.sendSpeechBubble('✨ 우와아!! 대나무숲 가득 황금빛 반딧불이들이 별처럼 반짝이며 춤추고 있어 ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'bamboo_fireflies' });
      return;
    }
    if (actionId === 'bamboo_feed_koi') {
      walkToAndPerform(0.485, 0.635, -1, () => {
        bambooKoiFeedUntil = Date.now() + 9000;
        bridge.playSfx('bubble');
        bridge.spawnParticles(0.485, 0.56, ['🐟', '🫧', '✨', '💗'], 10, 0.06);
        bridge.sendSpeechBubble('🐟 옥빛 시냇물에 먹이를 뿌렸더니 황금 비단잉어들이 쪼르르 헤엄쳐 왔어 ♥', false, true);
        bridge.boostLove(9);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'bamboo_koi' });
      });
      return;
    }
    if (actionId === 'bamboo_windchime') {
      bambooChimeStartedAt = performance.now();
      bridge.playSfx('love');
      bridge.spawnParticles(0.638, 0.35, ['🎐', '🎵', '🍃', '✨'], 10, 0.07);
      bridge.sendSpeechBubble('🎐 청아한 대나무 풍경 종소리가 숲속에 울려 퍼져.. 마음이 너무 평화로워 ♥', false, true);
      bridge.boostLove(10);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'bamboo_chime' });
      return;
    }

    // 3. AURORA GLASS IGLOO GLAMPING (igloo)
    if (actionId === 'igloo_dome_lie') {
      iglooAuroraBoostUntil = Date.now() + 16000;
      handleVenueSleepToggle();
      bridge.playSfx('love');
      bridge.spawnParticles(0.245, 0.54, ['🌌', '🛏️', '❄️', '💗'], 12, 0.09);
      bridge.sendSpeechBubble('🛌 따뜻한 투명 유리 이글루 침대에 누워 머리 위 오로라를 보니까 꿈만 같아 ♥', false, true);
      bridge.boostLove(15);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'igloo_aurora' });
      return;
    }
    if (actionId === 'igloo_roast_smores') {
      seatAtHotspotAndEquip('igloo_campfire', 'marshmallow', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.808, 0.76, ['🔥', '🍫', '❄️', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🔥 눈 덮인 북유럽 설원 모닥불 앞에서 노릇노릇 초코 스모어 구워 먹자 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }
    if (actionId === 'igloo_aurora_burst') {
      iglooAuroraBoostUntil = Date.now() + 18000;
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.16, ['🌌', '💚', '💜', '✨'], 16, 0.28);
      bridge.sendSpeechBubble('🌌 밤하늘 전체에 에메랄드랑 핑크빛 오로라 커튼이 쏟아지고 있어!! 소원 빌자 ♥', false, true);
      bridge.boostLove(13);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'igloo_aurora' });
      return;
    }
    if (actionId === 'igloo_sleigh_bell') {
      seatAtHotspotAndEquip('igloo_sleigh', 'cocoa', () => {
        iglooBellStartedAt = performance.now();
        bridge.playSfx('love');
        bridge.spawnParticles(0.825, 0.58, ['🛷', '🔔', '❄️', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🛷 딸랑딸랑~ 루돌프 원목 썰매에 나란히 앉아 따뜻한 핫초코 한 잔 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'igloo_bell' });
      });
      return;
    }

    // 4. CHRISTMAS SANTA MARKET VILLAGE (santa)
    if (actionId === 'santa_open_gift') {
      walkToAndPerform(0.565, 0.725, -1, () => {
        santaGiftStartedAt = performance.now();
        me.hopVel = 0.0048;
        const gifts = ['plushie', 'bouquet', 'lantern'];
        const pick = gifts[Math.floor(Math.random() * gifts.length)];
        bridge.setHeldProp?.(meRole, pick, 75000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.580, 0.64, ['🎁', '🎄', '🎉', '💗'], 14, 0.09);
        bridge.sendSpeechBubble('🎁 짜잔!! 크리스마스 트리 아래 깜짝 산타 선물상자를 열었어! 메리 크리스마스 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'santa_gift' });
      });
      return;
    }
    if (actionId === 'santa_tree_lights') {
      santaTreeMode = (santaTreeMode + 1) % 3;
      const mNames = ['🌟 웜골드 클래식 트리', '🍬 캔디케인 레드&그린', '🌈 레인보우 스타라이트'];
      bridge.playSfx('switch');
      bridge.spawnParticles(0.580, 0.36, ['🎄', '✨', '🌟'], 12, 0.14);
      bridge.showToast(`🎄 대형 크리스마스 트리 조명 전환: [${mNames[santaTreeMode]}]`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'santa_tree', mode: santaTreeMode });
      return;
    }
    if (actionId === 'santa_mulled_wine') {
      walkToAndPerform(0.365, 0.735, -1, () => {
        santaWineUntil = Date.now() + 90000;
        bridge.setHeldProp?.(meRole, 'cocoa', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.24, 0.62, ['🍷', '🍪', '❄️', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🍷 크리스마스 마켓 오두막에서 시나몬 향 솔솔 나는 따뜻한 뱅쇼랑 진저브레드 쿠키 샀어 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }
    if (actionId === 'santa_sleigh_photo') {
      seatAtHotspotAndEquip('santa_sleigh', 'plushie', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.835, 0.70, ['🎅', '🛷', '❄️', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🎅 산타 할아버지 빨간 벨벳 썰매에 둘이 나란히 탑승!! 사진 찍자 ♥', false, true);
        bridge.boostLove(11);
      });
      return;
    }

    // 5. FLOWER PERFUME & COUPLE RING ATELIER (perfume)
    if (actionId === 'perfume_blend_scent') {
      walkToAndPerform(0.275, 0.775, -1, () => {
        perfumeAuraIdx = (perfumeAuraIdx + 1) % 4;
        perfumeAuraUntil = Date.now() + 60000;
        const scentNames = ['🌹 다마스크 로즈 & 피오니', '💜 프렌치 라벤더 & 화이트머스크', '🍋 시트러스 네롤리 & 베르가못', '🌿 포레스트 화이트티 & 자스민'];
        bridge.setHeldProp?.(meRole, 'perfume', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(me.u, me.v - 0.04, ['🧴', '🌸', '✨', '💗'], 13, 0.08);
        bridge.sendSpeechBubble(`🧴 우리 둘만의 시그니처 커플 향수 [${scentNames[perfumeAuraIdx]}] 조향 완성! 향기 너무 좋다 ♥`, false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'perfume_aura', idx: perfumeAuraIdx });
      });
      return;
    }
    if (actionId === 'perfume_craft_ring') {
      seatAtHotspotAndEquip('perfume_workbench', '', () => {
        perfumeRingStartedAt = performance.now();
        bridge.playSfx('love');
        bridge.spawnParticles(0.88, 0.78, ['💍', '💎', '✨', '💗'], 15, 0.09);
        bridge.sendSpeechBubble(`💍 [${names.girl} ♥ ${names.boy}] 이니셜을 새긴 세상에 하나뿐인 순은 커플링 완성!! 네 손가락에 끼워줄게 ♥`, false, true);
        bridge.boostLove(16);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'perfume_ring' });
      });
      return;
    }
    if (actionId === 'perfume_rose_shower') {
      bridge.setHeldProp?.(meRole, 'bouquet', 65000, bothProps);
      bridge.playSfx('love');
      bridge.spawnParticles(0.54, 0.38, ['🌹', '🌸', '✨', '💗'], 16, 0.26);
      bridge.sendSpeechBubble('🌹 아치형 창문 너머 프렌치 장미 정원에서 향긋한 꽃잎 바람이 불어와 ♥', false, true);
      bridge.boostLove(10);
      return;
    }
    if (actionId === 'perfume_sofa_rest') {
      seatAtHotspotAndEquip('perfume_sofa', 'perfume', () => {
        bridge.playSfx('love');
        bridge.sendSpeechBubble('🛋️ 햇살 드는 로즈 벨벳 소파에 앉아 우리가 만든 향수 시향해 보자 ♥', false, true);
        bridge.boostLove(9);
      });
      return;
    }

    // 6. NEON COIN KARAOKE & VINYL LOUNGE (karaoke)
    if (actionId === 'karaoke_duet_stage') {
      const micU = meRole === 'girl' ? 0.752 : 0.838;
      const micV = meRole === 'girl' ? 0.722 : 0.752;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.pendingSpot = null;
          partner.targetU = pRole === 'girl' ? 0.752 : 0.838;
          partner.targetV = pRole === 'girl' ? 0.722 : 0.752;
          partner.facing = -1;
        }
      }
      walkToAndPerform(micU, micV, -1, () => {
        karaokeDuetUntil = Date.now() + 18000;
        karaokeScoreBannerUntil = Date.now() + 8500;
        me.hopVel = 0.0046;
        bridge.playSfx('love');
        bridge.spawnParticles(0.795, 0.56, ['🎤', '🎵', '💯', '🎉', '💗'], 16, 0.12);
        bridge.sendSpeechBubble('🎤 스탠드 마이크 잡고 커플 듀엣곡 열창~!! 빠밤! 💯 100점 팡파르 터졌다!! 🎉♥', false, true);
        bridge.boostLove(15);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'karaoke_duet' });
      });
      return;
    }
    if (actionId === 'karaoke_youtube') {
      window.CoupleYouTube?.open?.({ projectToScreen: true, unfold: true });
      window.CoupleYouTube?.setProjectedMode?.(true, false, true);
      bridge.playSfx('switch');
      bridge.showToast('🎤 노래방 모니터에 유튜브 실시간 화면이 연동됐어요! 좋아하는 노래방 반주(TJ/KY)나 MV 링크를 틀어보세요!');
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'karaoke_tambourine') {
      bridge.setHeldProp?.(meRole, 'tambourine', 70000, bothProps);
      me.hopVel = 0.0044;
      bridge.playSfx('dress');
      bridge.spawnParticles(me.u, me.v - 0.04, ['🪘', '🎶', '✨', '💗'], 11, 0.07);
      bridge.sendSpeechBubble('🪘 찰랑찰랑~!! 황금 탬버린 흔들며 흥 폭발 백업 댄서 출동!! 🎶', false, true);
      bridge.boostLove(11);
      return;
    }
    if (actionId === 'karaoke_disco_mode') {
      karaokeDiscoMode = (karaokeDiscoMode + 1) % 3;
      const dNames = ['💗 파스텔 네온 미러볼', '🌈 피버 클럽 레인보우 레이저', '🌟 로맨틱 발라드 스포트라이트'];
      bridge.playSfx('switch');
      bridge.spawnParticles(0.50, 0.16, ['🪩', '✨', '💫'], 12, 0.14);
      bridge.showToast(`🪩 노래방 미러볼 조명 모드: [${dNames[karaokeDiscoMode]}]`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'karaoke_disco', mode: karaokeDiscoMode });
      return;
    }

    // 7. HANGANG NIGHT RAMYUN & PICNIC PARK (hangang)
    if (actionId === 'hangang_cook_ramyun') {
      walkToAndPerform(0.335, 0.685, -1, () => {
        hangangRamyunUntil = Date.now() + 95000;
        bridge.setHeldProp?.(meRole, 'ramyun', 75000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.24, 0.58, ['🍜', '🥢', '🔥', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🍜 한강 즉석 라면 조리기에서 계란 탁 넣은 보글보글 한강라면 완성!! 밤바람 맞으며 호로록 먹자 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'hangang_ramyun' });
      });
      return;
    }
    if (actionId === 'hangang_picnic_mat') {
      seatAtHotspotAndEquip('hangang_picnic', 'ramyun', () => {
        hangangRamyunUntil = Date.now() + 95000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.822, 0.78, ['🧺', '🍜', '🍗', '🥂', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🧺 한강 야경 보이는 체크 돗자리에 마주 앉아 뜨끈한 한강라면이랑 치맥 피크닉 최고다 ♥', false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'hangang_ramyun' });
      });
      return;
    }
    if (actionId === 'hangang_toggle_fountain') {
      hangangFountainOn = !hangangFountainOn;
      bridge.playSfx('bubble');
      bridge.spawnParticles(0.665, 0.34, ['🌈', '💦', '✨'], 12, 0.14);
      bridge.showToast(hangangFountainOn ? '🌈 반포 달빛무지개분수 음악분수 라이트쇼가 시작됐어요!' : '🌙 한강 잔잔한 달빛 야경 모드로 전환했어요');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'hangang_fountain', active: hangangFountainOn });
      return;
    }

    // 8. STARLIGHT MAGIC ACADEMY CASTLE HALL (witchcastle)
    if (actionId === 'witch_cast_patronus') {
      witchPatronusStartedAt = performance.now();
      bridge.setHeldProp?.(meRole, 'wand', 75000, bothProps);
      me.hopVel = 0.0046;
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.52, ['✨', '🪄', '💙', '🌟', '💗'], 16, 0.18);
      bridge.sendSpeechBubble('🪄 익스펙토 패트로눔~!! 지팡이 끝에서 은빛 하트 수호 마법이 마법성 홀을 날아다녀!! ✨♥', false, true);
      bridge.boostLove(15);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'witch_patronus' });
      return;
    }
    if (actionId === 'witch_fortune_orb') {
      walkToAndPerform(0.855, 0.825, 1, () => {
        const fortunes = [
          `🔮 [수정구슬 예언] ${names.girl} ♥ ${names.boy} 두 사람의 운명 궁합 999%!! 평생 함께할 소울메이트 ✨`,
          '🔮 [별빛 타로 점괘] 이번 주 두 사람에게 달콤한 행운과 깜짝 선물이 찾아옵니다 ♥',
          '🔮 [대마법사의 축복] 오늘 서로 안아주고 사랑한다고 말하면 소원이 100% 이루어져요 ✨'
        ];
        const txt = fortunes[Math.floor(Math.random() * fortunes.length)];
        witchOrbBanner = { text: txt, expiresAt: Date.now() + 8500 };
        bridge.playSfx('love');
        bridge.spawnParticles(0.92, 0.75, ['🔮', '✨', '💜', '🌟'], 12, 0.07);
        bridge.sendSpeechBubble(txt, false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'witch_orb', text: txt });
      });
      return;
    }
    if (actionId === 'witch_levitate_books') {
      witchBooksBoostUntil = Date.now() + 14000;
      bridge.setHeldProp?.(meRole, 'wand', 70000, bothProps);
      bridge.playSfx('switch');
      bridge.spawnParticles(0.50, 0.22, ['🕯️', '📖', '✨', '🌟'], 14, 0.24);
      bridge.sendSpeechBubble('🕯️ 윙가르디움 레비오우사! 천장 위 수백 개 촛불과 마법서들이 황금빛으로 춤추고 있어 ✨', false, true);
      bridge.boostLove(11);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'witch_books' });
      return;
    }
    if (actionId === 'witch_butterbeer') {
      seatAtHotspotAndEquip('witch_bench', 'cocoa', () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.855, 0.70, ['🍺', '✨', '💛', '💗'], 10, 0.07);
        bridge.sendSpeechBubble('🍺 크림 거품 가득 올라간 달콤한 마법학교 버터비어 한 잔 건배 ♥', false, true);
        bridge.boostLove(10);
      });
      return;
    }

    // 9. MALDIVES OVERWATER BUNGALOW & HAMMOCK (maldives)
    if (actionId === 'maldives_hammock_chill') {
      seatAtHotspotAndEquip('maldives_hammock', 'cocktail', () => {
        maldivesFeedUntil = Date.now() + 10000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.768, 0.62, ['🏝️', '🌊', '🐠', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🏝️ 에메랄드빛 바다 위 그물 해먹에 둘이 나란히 앉으니까 지상낙원이 따로 없네 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'maldives_feed' });
      });
      return;
    }
    if (actionId === 'maldives_daybed_sleep') {
      handleVenueSleepToggle();
      bridge.playSfx('love');
      bridge.sendSpeechBubble('🛌 수상 방갈로 흰 커튼 살랑이는 데이베드에 누워 파도 소리 들으며 힐링하자 ♥', false, true);
      bridge.boostLove(12);
      return;
    }
    if (actionId === 'maldives_feed_lagoon') {
      maldivesFeedUntil = Date.now() + 11000;
      bridge.playSfx('bubble');
      bridge.spawnParticles(0.78, 0.78, ['🐠', '🐢', '🫧', '💗'], 12, 0.10);
      bridge.sendSpeechBubble('🐠 우와!! 해먹 바로 아래 투명한 산호초 바다에 바다거북이랑 니모 열대어들이 모였어 ♥', false, true);
      bridge.boostLove(11);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'maldives_feed' });
      return;
    }
    if (actionId === 'maldives_tropical_tray') {
      walkToAndPerform(0.535, 0.635, 1, () => {
        maldivesTrayUntil = Date.now() + 90000;
        bridge.setHeldProp?.(meRole, 'cocktail', 70000, bothProps);
        bridge.playSfx('love');
        bridge.spawnParticles(0.578, 0.56, ['🍹', '🥭', '🌺', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🍹 몰디브 선셋 라군에서 마시는 망고·패션후르츠 칵테일 너무 상큼해 ♥', false, true);
        bridge.boostLove(11);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'maldives_tray' });
      });
      return;
    }

    // 10. ROYAL STARLIGHT CRUISE DECK (cruise)
    if (actionId === 'cruise_horn_fireworks') {
      cruiseHornStartedAt = performance.now();
      triggerLaunchFireworks(true);
      bridge.playSfx('love');
      bridge.spawnParticles(0.555, 0.45, ['🚢', '🎆', '🌊', '💗'], 14, 0.14);
      bridge.sendSpeechBubble('🚢 부우우웅~!! 로열 스타라이트 크루즈 출항 뱃고동과 함께 밤바다 불꽃축포 발사!! 🎆♥', false, true);
      bridge.boostLove(15);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cruise_horn' });
      return;
    }
    if (actionId === 'cruise_moonlight_waltz') {
      const wu = meRole === 'girl' ? 0.465 : 0.525;
      const wv = 0.695;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.pendingSpot = null;
          partner.targetU = pRole === 'girl' ? 0.465 : 0.525;
          partner.targetV = wv;
          partner.facing = pRole === 'girl' ? 1 : -1;
        }
      }
      walkToAndPerform(wu, wv, meRole === 'girl' ? 1 : -1, () => {
        cruiseWaltzUntil = Date.now() + 16000;
        window.CoupleMusic?.selectTrack?.('ghibli_waltz');
        spinJumps[meRole] = performance.now();
        bridge.playSfx('love');
        bridge.spawnParticles(0.495, 0.66, ['💃', '🎶', '🌟', '💗'], 13, 0.09);
        bridge.sendSpeechBubble('💃 별빛 쏟아지는 크루즈 선상 갑판 위에서 우리 둘만의 문라이트 왈츠 춤추자 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cruise_waltz' });
      });
      return;
    }
    if (actionId === 'cruise_champagne_bar') {
      seatAtHotspotAndEquip('cruise_table', 'champagne', () => {
        cruiseTableUntil = Date.now() + 95000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.798, 0.70, ['🥂', '🕯️', '🚢', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🥂 별빛 바다 위 크루즈 선상 캔들라이트 테이블에서 로맨틱 샴페인 디너 건배 ♥', false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cruise_table' });
      });
      return;
    }
    if (actionId === 'cruise_lounger_sleep') {
      handleVenueSleepToggle();
      bridge.playSfx('love');
      bridge.sendSpeechBubble('🏖️ 크루즈 오션뷰 썬베드에 나란히 누워 밤바다 별구경 하니까 너무 행복해 ♥', false, true);
      bridge.boostLove(11);
      return;
    }

    // ========================================================================
    // v25: UNIVERSAL BOAT PROGRAM (5 MAPS) + 6 NEW VENUE COUPLE PROGRAMS!
    // ========================================================================
    if (actionId === 'boat_toggle') {
      const cfg = BOAT_CONFIGS[currentVenue];
      if (!cfg) return;
      if (isRoleInCoupleBoat(meRole)) {
        toggleCoupleBoat(false);
      } else {
        walkToAndPerform(cfg.dockU, cfg.dockV, cfg.spawnU >= cfg.dockU ? 1 : -1, () => toggleCoupleBoat(true));
      }
      return;
    }

    // 11. VENICE CANAL TOWN (venice)
    if (actionId === 'venice_wish_bell') {
      const ringBell = () => {
        veniceBellStartedAt = performance.now();
        bridge.playSfx('love');
        bridge.spawnParticles(0.534, 0.462, ['🔔', '✨', '💛', '💗'], 14, 0.09);
        bridge.sendSpeechBubble('🔔 뎅~ 뎅~!! 베네치아 탄식의 다리 아래서 소원의 종을 울렸어! 우리 사랑 영원하자 ♥', false, true);
        bridge.boostLove(14);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'venice_bell' });
      };
      if (isRoleInCoupleBoat(meRole)) {
        coupleBoat.targetU = 0.534;
        coupleBoat.targetV = 0.535;
        syncCoupleBoatState(true);
        ringBell();
      } else {
        ringBell();
      }
      return;
    }
    if (actionId === 'venice_serenade') {
      veniceSerenadeUntil = Date.now() + 18000;
      window.CoupleMusic?.selectTrack?.('ghibli_waltz');
      bridge.playSfx('love');
      bridge.spawnParticles(0.48, 0.58, ['🪗', '🎶', '🌅', '💗'], 12, 0.12);
      bridge.sendSpeechBubble('🪗 오 솔레 미오~♪ 노을 지는 베네치아 운하 위에서 듣는 아코디언 세레나데 너무 로맨틱해 ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'venice_serenade' });
      return;
    }
    if (actionId === 'venice_gelato') {
      if (isRoleInCoupleBoat(meRole)) toggleCoupleBoat(false);
      seatAtHotspotAndEquip('venice_bistro', 'icecream', () => {
        veniceGelatoUntil = Date.now() + 90000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.862, 0.68, ['🍨', '🍰', '🕯️', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🍨 촛불 켜진 운하 노을 테라스에서 피스타치오 젤라또랑 티라미수 한 입씩 먹자 ♥', false, true);
        bridge.boostLove(12);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'venice_gelato' });
      });
      return;
    }

    // 12. STARLIGHT FIREFLY FISHING LAKE & ROWBOAT (fishing)
    if (actionId === 'fishing_cast_or_hook') {
      triggerFishingCastOrHook();
      return;
    }
    if (actionId === 'fishing_grill_feast') {
      if (isRoleInCoupleBoat(meRole)) toggleCoupleBoat(false);
      walkToAndPerform(0.215, 0.635, -1, () => {
        fishingGrillUntil = Date.now() + 95000;
        bridge.playSfx('love');
        bridge.spawnParticles(0.16, 0.55, ['🐟', '🔥', '🍲', '💗'], 12, 0.08);
        bridge.sendSpeechBubble('🐟 우리가 직접 낚은 물고기로 노릇노릇 숯불 소금구이 완성!! 냄새 장난 아니다 ♥', false, true);
        bridge.boostLove(13);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'fishing_grill' });
      });
      return;
    }
    if (actionId === 'fishing_fireflies') {
      fishingFireflyBoostUntil = Date.now() + 16000;
      bridge.playSfx('love');
      bridge.spawnParticles(0.68, 0.58, ['✨', '💛', '🪷', '💗'], 15, 0.18);
      bridge.sendSpeechBubble('✨ 우와!! 연꽃 피어난 호수 위로 황금빛 반딧불이 수백 마리가 날아오르고 있어 ♥', false, true);
      bridge.boostLove(11);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'fishing_fireflies' });
      return;
    }

    // 13. RAINBOW OCEAN-VIEW GO-KART RACING CIRCUIT (kart)
    if (actionId === 'kart_mount_toggle') {
      const next = !kartMounted[meRole];
      kartMounted[meRole] = next;
      if (bothProps) kartMounted[meRole === 'girl' ? 'boy' : 'girl'] = next;
      bridge.playSfx('switch');
      bridge.showToast(next ? '🏎️ 레이싱 고카트에 탑승했어요! 서킷을 질주해보세요!' : '👟 카트에서 내려 서킷 산책 모드로 전환했어요');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'kart_mount', role: meRole, both: bothProps, active: next });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'kart_turbo_drift') {
      kartMounted[meRole] = true;
      boostUntil[meRole] = Date.now() + 4500;
      bridge.playSfx('portal');
      bridge.spawnParticles(me.u, me.v, ['⚡', '🔥', '💨'], 9, 0.06);
      bridge.sendSpeechBubble('🏎️💨 풀악셀 부스터 드리프트 발동!! 누가 더 빠른지 내기하자!! 🔥', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'boost', role: meRole });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'kart_start_race') {
      kartMounted.girl = true;
      kartMounted.boy = true;
      const chars = bridge.getCharacters();
      if (chars.girl) { chars.girl.u = 0.34; chars.girl.v = 0.69; chars.girl.targetU = 0.34; chars.girl.targetV = 0.69; chars.girl.facing = -1; chars.girl.pose = 'idle'; }
      if (chars.boy)  { chars.boy.u  = 0.39; chars.boy.v  = 0.74; chars.boy.targetU  = 0.39; chars.boy.targetV  = 0.74; chars.boy.facing  = -1; chars.boy.pose  = 'idle'; }
      bridge.publishMyCharacter?.(true);

      kartRace.active = true;
      kartRace.lap = 1;
      kartRace.cpIndex = 0;
      kartRace.aiWpIndex = 0;
      kartRace.startedAt = Date.now();
      kartRace.countdownUntil = Date.now() + 2100;
      bridge.playSfx('portal');
      bridge.spawnParticles(0.35, 0.68, ['🏁', '🏎️', '⚡', '✨'], 12, 0.08);
      bridge.sendSpeechBubble('🏁 3바퀴 타임어택 카트 레이스 스타트!! 시계방향(왼쪽 코너 ➔ 위쪽 ➔ 오른쪽 ➔ 결승선)으로 달리자! 🏎️💨', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'kart_race_start' });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'kart_podium_ceremony') {
      kartRace.active = false;
      kartMounted[meRole] = false;
      if (bothProps) kartMounted[meRole === 'girl' ? 'boy' : 'girl'] = false;
      const chars = bridge.getCharacters();
      if (chars[meRole]) {
        chars[meRole].u = 0.672; chars[meRole].v = 0.548;
        chars[meRole].targetU = 0.672; chars[meRole].targetV = 0.548;
        chars[meRole].pose = 'idle';
      }
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        if (chars[pRole]) {
          chars[pRole].u = 0.645; chars[pRole].v = 0.562;
          chars[pRole].targetU = 0.645; chars[pRole].targetV = 0.562;
          chars[pRole].pose = 'idle';
        }
      }
      bridge.publishMyCharacter?.(true);
      bridge.setHeldProp?.(meRole, 'champagne', 65000, bothProps);
      triggerLaunchFireworks(true);
      bridge.playSfx('love');
      bridge.boostLove(14);
      bridge.sendSpeechBubble('🏆 시상대 1등 포디움 등극!! 우승 축하 샴페인 세리머니 팡팡~!! 🥂🎆', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'kart_mount', role: meRole, both: bothProps, active: false });
      renderVenueActionBarUI();
      return;
    }

    // 14. PANORAMIC CRYSTAL FJORD CABLE-CAR & GLASS SKYWALK (cablecar)
    if (actionId === 'cablecar_ride_toggle') {
      const next = !cableCarRide[meRole];
      const applyCable = () => {
        cableCarRide[meRole] = next;
        if (bothProps) cableCarRide[meRole === 'girl' ? 'boy' : 'girl'] = next;
        bridge.playSfx(next ? 'love' : 'switch');
        if (next) {
          bridge.boostLove(14);
          bridge.spawnParticles(0.36, 0.36, ['🚡', '✨', '🏔️', '💗'], 12, 0.08);
          bridge.sendSpeechBubble('🚡 우와!! 바닥까지 투명한 크리스탈 케이블카 타고 피오르드 협곡 하늘 위로 올라간다 ♥', false, true);
        } else {
          bridge.showToast('🚡 케이블카 전망대 승강장에 내렸어요');
        }
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cablecar_ride', role: meRole, both: bothProps, active: next });
        renderVenueActionBarUI();
      };
      if (next) walkToAndPerform(0.205, 0.625, 1, applyCable);
      else applyCable();
      return;
    }
    if (actionId === 'cablecar_lock_padlock') {
      if (cableCarRide[meRole]) cableCarRide[meRole] = false;
      walkToAndPerform(0.395, 0.735, 1, () => {
        const label = `${names.girl} ♥ ${names.boy}`;
        couplePadlocks.push({ label, ts: Date.now() });
        if (couplePadlocks.length > 14) couplePadlocks.shift();
        try { localStorage.setItem('couple_skywalk_padlocks_v25', JSON.stringify(couplePadlocks)); } catch (_) {}
        cablePadlockKeyArcAt = performance.now();
        bridge.playSfx('love');
        bridge.boostLove(15);
        bridge.spawnParticles(0.422, 0.648, ['🔐', '💖', '🗝️', '✨'], 14, 0.08);
        bridge.sendSpeechBubble(`🔐 하트 난간에 [${label}] 영원한 사랑의 자물쇠를 채우고 열쇠는 협곡 너머로 던졌어 ♥`, false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cablecar_padlock', label });
        renderVenueActionBarUI();
      });
      return;
    }
    if (actionId === 'cablecar_skywalk') {
      if (cableCarRide[meRole]) cableCarRide[meRole] = false;
      const su = meRole === 'girl' ? 0.745 : 0.795;
      const sv = 0.652;
      if (bothProps) {
        const pRole = meRole === 'girl' ? 'boy' : 'girl';
        const partner = bridge.getCharacters()[pRole];
        if (partner?.inRoom) {
          partner.pose = 'walk';
          partner.targetU = pRole === 'girl' ? 0.745 : 0.795;
          partner.targetV = sv;
          partner.facing = 1;
        }
      }
      walkToAndPerform(su, sv, 1, () => {
        bridge.playSfx('love');
        bridge.spawnParticles(0.77, 0.65, ['🌉', '✨', '💨', '💗'], 11, 0.07);
        bridge.sendSpeechBubble('🌉 발아래가 뻥 뚫린 투명 유리 스카이워크 위야!! 아찔한데 손 꼭 잡으니까 든든해 ♥', false, true);
        bridge.boostLove(12);
      });
      return;
    }

    // 15. 4-STEP CO-OP COOKING & ANNIVERSARY CAKE BAKING STUDIO (cooking)
    if (actionId === 'cooking_next_step' || actionId === 'cooking_oven_bake' || actionId === 'cooking_taste_cake') {
      let targetStage = cookingStage + 1;
      if (actionId === 'cooking_oven_bake') targetStage = 2;
      if (actionId === 'cooking_taste_cake') targetStage = 4;
      if (targetStage > 4) targetStage = 1;

      const applyCookStage = (st) => {
        cookingStage = st;
        if (st === 2) cookingBakeStartedAt = performance.now();
        bridge.playSfx('love');
        bridge.boostLove(11);
        const lines = {
          1: '🥣 [쿠킹 1/4단계] 마블 아일랜드에서 부드러운 생크림 반죽을 휘핑하고 생딸기를 손질했어! ♥',
          2: '🔥 [쿠킹 2/4단계] 프라이팬 불꽃 플람베 & 벽돌 화덕 오븐에서 케이크 시트가 노릇노릇 구워지는 중!!',
          3: '🎂 [쿠킹 3/4단계] 새하얀 생크림 아이싱 위에 하트 생딸기를 듬뿍 올려 2단 기념일 케이크 완성!! ✨',
          4: '🍽️ [쿠킹 4/4단계] 우리가 직접 만든 2단 하트 딸기케이크와 파스타 시식 타임! 너무 맛있다 ♥'
        };
        bridge.spawnParticles(st === 4 ? 0.84 : 0.32, st === 4 ? 0.64 : 0.55, ['👩‍🍳', '🎂', '🍓', '✨', '💗'], 13, 0.09);
        bridge.sendSpeechBubble(lines[st], false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'cooking_step', stage: st });
        renderVenueActionBarUI();
      };

      if (targetStage === 4) {
        seatAtHotspotAndEquip('cooking_table', 'cake', () => applyCookStage(4));
      } else if (targetStage === 2) {
        walkToAndPerform(0.545, 0.625, 1, () => applyCookStage(2));
      } else {
        walkToAndPerform(0.465, 0.685, -1, () => applyCookStage(targetStage));
      }
      return;
    }
    if (actionId === 'cooking_reset') {
      cookingStage = 0;
      bridge.playSfx('switch');
      bridge.showToast('🔄 쿠킹 아일랜드를 깔끔하게 정리했어요! 새 요리를 시작해보세요');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cooking_step', stage: 0 });
      renderVenueActionBarUI();
      return;
    }

    // 16. 4-STEP SPINNING POTTER'S WHEEL & MUSIC-BOX CERAMIC ATELIER (pottery)
    if (actionId === 'pottery_next_step' || actionId === 'pottery_fire_kiln') {
      let targetStage = actionId === 'pottery_fire_kiln' ? 4 : (potteryStage + 1);
      if (targetStage > 4) targetStage = 1;

      const applyPotStage = (st) => {
        potteryStage = st;
        if (st === 4) potteryKilnStartedAt = performance.now();
        bridge.playSfx('love');
        bridge.boostLove(11);
        const lines = {
          1: '🧱 [도자기 1/4단계] 회전 물레 한가운데 촉촉한 백자 점토를 나란히 올렸어!',
          2: '🌀 [도자기 2/4단계] 빙글빙글 도는 물레 위에서 손끝으로 빚어 커플 머그컵 모양 성형 성공!! ♥',
          3: '🎨 [도자기 3/4단계] 로즈핑크 & 셀라돈 하늘색 유약을 바르고 우리 커플 하트 무늬를 그려 넣었어!',
          4: '🔥 [도자기 4/4단계] 1250°C 벽돌 가마에서 반짝반짝 영롱한 세상에 하나뿐인 커플 도자기 완성!! ✨🏺'
        };
        bridge.spawnParticles(st <= 2 ? 0.27 : (st === 3 ? 0.80 : 0.72), 0.58, ['🏺', '✨', '🎨', '💗'], 13, 0.09);
        bridge.sendSpeechBubble(lines[st], false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'pottery_step', stage: st });
        renderVenueActionBarUI();
      };

      if (targetStage <= 2) {
        seatAtHotspotAndEquip('pottery_wheels', '', () => applyPotStage(targetStage));
      } else if (targetStage === 3) {
        seatAtHotspotAndEquip('pottery_paint_table', '', () => applyPotStage(3));
      } else {
        walkToAndPerform(0.615, 0.635, 1, () => applyPotStage(4));
      }
      return;
    }
    if (actionId === 'pottery_musicbox') {
      potteryMusicBoxUntil = Date.now() + 20000;
      window.CoupleMusic?.selectTrack?.('ghibli_waltz');
      bridge.playSfx('love');
      bridge.spawnParticles(0.805, 0.64, ['🎶', '🏺', '✨', '💗'], 12, 0.08);
      bridge.sendSpeechBubble('🎶 태엽을 감으니까 도자기 오르골에서 맑고 영롱한 왈츠 멜로디가 흘러나와 ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pottery_musicbox' });
      return;
    }
    if (actionId === 'pottery_reset') {
      potteryStage = 0;
      bridge.playSfx('switch');
      bridge.showToast('🔄 물레 작업대를 정리했어요! 새 커플 도자기를 빚어보세요');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pottery_step', stage: 0 });
      renderVenueActionBarUI();
      return;
    }

    // 17. AAA GRAND CHRISTMAS TREE SANCTUARY (xmastree)
    if (actionId === 'xmas_lighting_ceremony') {
      const startCeremony = () => {
        xmasLightingStartedAt = performance.now();
        window.CoupleMusic?.selectTrack?.('xmas_carol');
        bridge.playSfx('love');
        bridge.boostLove(18);
        bridge.sendSpeechBubble('✨ 3.. 2.. 1.. 메리 크리스마스!! 우리 둘만의 자이언트 소원트리 그랜드 점등식 시작!! 🎄🌟♥', false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_lighting' });
        setTimeout(() => {
          if (currentVenue === 'xmastree') {
            spawnFireworkBurst(0.24, 0.15);
            spawnFireworkBurst(0.76, 0.15);
            setTimeout(() => {
              if (currentVenue === 'xmastree') spawnFireworkBurst(0.50, 0.08);
            }, 320);
          }
        }, 3250);
        renderVenueActionBarUI();
      };
      if (isRoleInXmasSleigh(meRole)) {
        startCeremony();
      } else {
        walkToAndPerform(meRole === 'girl' ? 0.46 : 0.54, 0.845, meRole === 'girl' ? 1 : -1, startCeremony);
      }
      return;
    }
    if (actionId === 'xmas_decorate_mode') {
      if (!xmasDecorateMode) {
        xmasDecorateMode = true;
        const curBrush = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
        bridge.playSfx('switch');
        bridge.showToast(`🎀 트리 꾸미기 ON! [${curBrush.name}] — 대형 트리의 원하는 나뭇가지를 클릭해 직접 달아보세요!`);
      } else {
        xmasBrushIdx = (xmasBrushIdx + 1) % XMAS_ORNAMENT_TYPES.length;
        const curBrush = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
        playXmasHandbellNote(784 + xmasBrushIdx * 55);
        bridge.showToast(`🎨 오너먼트 변경 ➔ [${curBrush.name}]! 트리 나뭇가지를 클릭하면 바로 달립니다!`);
      }
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'xmas_sleigh_toggle') {
      xmasDecorateMode = false;
      toggleXmasSleighRide();
      return;
    }
    if (actionId === 'xmas_carol_bells') {
      xmasDecorateMode = false;
      if (isRoleInXmasSleigh(meRole)) toggleXmasSleighRide(false);
      walkToAndPerform(0.225, 0.775, -1, () => {
        bridge.setHeldProp?.(meRole, 'handbell', 65000, bothProps);
        window.CoupleMusic?.selectTrack?.('xmas_carol');
        xmasCarolTimers.forEach(clearTimeout);
        xmasCarolTimers = [];
        // Jingle Bells 11-Note Live Bell Chime Sequence: A5-A5-A5 — A5-A5-A5 — A5-C6-F5-G5-A5!
        const seq = [
          [2, 0], [2, 240], [2, 480],
          [2, 920], [2, 1160], [2, 1400],
          [2, 1840], [4, 2080], [0, 2320], [1, 2560], [2, 2820]
        ];
        seq.forEach(([bIdx, delay]) => {
          xmasCarolTimers.push(setTimeout(() => {
            if (currentVenue === 'xmastree') ringXmasPavilionBell(bIdx, false);
          }, delay));
        });
        bridge.boostLove(14);
        bridge.sendSpeechBubble('🔔 징글벨~ 징글벨~♪ 황금 캐롤 종각 아래서 우리 둘이 크리스마스 핸드벨 합주!! 🎶♥', false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_carol_seq' });
      });
      return;
    }
    if (actionId === 'xmas_secret_gift') {
      xmasDecorateMode = false;
      if (isRoleInXmasSleigh(meRole)) toggleXmasSleighRide(false);
      walkToAndPerform(meRole === 'girl' ? 0.46 : 0.54, 0.825, meRole === 'girl' ? 1 : -1, () => {
        const g = XMAS_SECRET_GIFTS[Math.floor(Math.random() * XMAS_SECRET_GIFTS.length)];
        xmasGiftBanner = { title: `${g.icon} ${g.title}`, text: g.msg, expiresAt: Date.now() + 9000, bornAt: performance.now() };
        bridge.setHeldProp?.(meRole, 'xmasgift', 65000, bothProps);
        bridge.playSfx('love');
        bridge.boostLove(15);
        bridge.spawnParticles(0.500, 0.720, ['🎁', g.icon, '✨', '🎀', '💗'], 16, 0.11);
        bridge.sendSpeechBubble(`🎁 크리스마스 이브 선물 개봉!! [${g.icon} ${g.title}] — ${g.msg}`, false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_gift', title: `${g.icon} ${g.title}`, text: g.msg });
        renderVenueActionBarUI();
      });
      return;
    }
    if (actionId === 'xmas_light_palette') {
      xmasPaletteIdx = (xmasPaletteIdx + 1) % XMAS_LIGHT_PALETTES.length;
      const pMeta = XMAS_LIGHT_PALETTES[xmasPaletteIdx];
      playXmasHandbellNote(932.33);
      bridge.spawnParticles(0.500, 0.36, ['🎄', '✨', '🌟'], 12, 0.14);
      bridge.showToast(`🎄 대형 트리 일루미네이션 테마: [${pMeta.name}] 적용!`);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_palette', idx: xmasPaletteIdx });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'xmas_cocoa_toast') {
      xmasSnowglobeFlurryUntil = Date.now() + 18000;
      seatAtHotspotAndEquip('xmas_snowglobe_dome', 'cocoa', () => {
        bridge.playSfx('love');
        bridge.boostLove(13);
        bridge.spawnParticles(0.832, 0.65, ['🔮', '☕', '❄️', '💗'], 13, 0.08);
        bridge.sendSpeechBubble('🔮 눈꽃이 흩날리는 크리스탈 스노우글로브 안에서 따뜻한 마시멜로 핫초코 한 잔씩 최고다 ♥', false, true);
        bridge.sendPacket({ kind: 'venue_fx', fx: 'xmas_snowglobe' });
      });
      return;
    }
  }

  function triggerMeteorShowerBurst(broadcast = true) {
    const now = performance.now();
    for (let i = 0; i < 9; i++) {
      campShootingStars.push({
        u0: 0.32 + (i * 0.075) % 0.62,
        v0: 0.02 + (i % 3) * 0.045,
        du: -(0.22 + (i % 3) * 0.05),
        dv: 0.12 + (i % 2) * 0.05,
        bornAt: now + i * 140,
        duration: 950
      });
    }
    bridge?.playSfx?.('love');
    bridge?.spawnParticles?.(0.65, 0.18, ['🌠', '✨', '💫', '💛'], 14, 0.25);
    if (broadcast) {
      bridge?.showToast?.('🌠 은하수 밤하늘에 별똥별 유성우가 쏟아집니다! 소원을 빌어보세요 ♥');
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'camp_meteors' });
    }
  }

  // ==========================================================================
  // VENUE SWITCHING (SMOOTH 60FPS PORTAL VEIL & DIRECTIONAL SPAWN), CAMERA & UI
  // ==========================================================================
  function showRpgAreaCrest(def) {
    const crest = document.getElementById('rpg-area-crest');
    const regEl = document.getElementById('rpg-crest-region');
    const ttlEl = document.getElementById('rpg-crest-title');
    if (!crest || !regEl || !ttlEl) return;

    const node = WORLD_MAP_NODES[def.id];
    const reg = WORLD_MAP_REGIONS[node?.region || 'town']?.label || def.tag;
    regEl.textContent = reg;
    ttlEl.textContent = `${def.icon} ${def.name}`;
    crest.classList.remove('hidden', 'is-fading');
    clearTimeout(areaCrestTimer);
    areaCrestTimer = setTimeout(() => {
      crest.classList.add('is-fading');
      setTimeout(() => crest.classList.add('hidden'), 340);
    }, 1850);
  }

  function performImmediateVenueSwap(venueId, fromRemote, moveBoth, prevVenue) {
    currentVenue = venueId;
    const def = getDef(venueId);

    activeThemeRide.girl = { type: '', until: 0 };
    activeThemeRide.boy  = { type: '', until: 0 };
    tankDive.girl.active = false; tankDive.girl.ridingIdx = -1;
    tankDive.boy.active  = false; tankDive.boy.ridingIdx  = -1;
    hotelJacuzzi.girl = false;
    hotelJacuzzi.boy  = false;
    onsenBathing.girl = false;
    onsenBathing.boy  = false;
    skiSnowboard.girl = false;
    skiSnowboard.boy  = false;
    skiGondolaRide.girl = false;
    skiGondolaRide.boy  = false;
    cableCarRide.girl = false;
    cableCarRide.boy  = false;
    coupleBoat.active = false;
    coupleBoat.venue = '';
    coupleBoat.girl = false;
    coupleBoat.boy = false;
    coupleBoat.wakes = [];
    fishingProg.phase = 'idle';
    kartRace.active = false;
    xmasSleigh.active = false;
    xmasSleigh.girl = false;
    xmasSleigh.boy = false;
    xmasDecorateMode = false;
    xmasCarolTimers.forEach(clearTimeout);
    xmasCarolTimers = [];
    if (venueId === 'xmastree') {
      window.CoupleMusic?.selectTrack?.('xmas_carol');
    }
    if (venueId === 'kart') {
      kartMounted.girl = true;
      kartMounted.boy = true;
    }
    poolSlides.girl = 0;
    poolSlides.boy  = 0;
    pendingVenueTasks.girl = null;
    pendingVenueTasks.boy  = null;
    portalPushState.spotId = '';
    portalPushState.charge = 0;
    yachtTitanicUntil = 0;
    yachtHelmBoostUntil = 0;
    minimapHoverInfo = '';

    ambientMotifs.length = 0;
    iceTrails.length = 0;
    starGame.active = false;

    if (def.img) getImg(def.img);
    document.body.dataset.venue = venueId;
    if (typeof document !== 'undefined') {
      document.title = venueId === 'home'
        ? '우리만의 방 · 실시간 커플 아지트'
        : `${def.icon} ${def.shortName} · 우리만의 방`;
    }

    const chars = bridge?.getCharacters?.();
    const myRole = bridge?.getMyRole?.();

    if (chars && myRole) {
      if (venueId === 'home') {
        targetZoom = 1.0;
        camZoom = 1.0;
        handInHand = false;
        const applyHomeSpawn = (r, u, v, targetU, targetV) => {
          chars[r].inRoom = true;
          chars[r].pendingSpot = null;
          chars[r].u = u; chars[r].v = v;
          chars[r].targetU = targetU; chars[r].targetV = targetV;
          chars[r].pose = Math.hypot(targetU - u, targetV - v) > 0.01 ? 'walk' : 'idle';
          chars[r].facing = targetU >= u ? 1 : -1;
        };
        // Step smoothly out from the middle doorway into our room!
        if (moveBoth || fromRemote) {
          applyHomeSpawn('girl', 0.542, 0.492, 0.468, 0.575);
          applyHomeSpawn('boy',  0.568, 0.488, 0.542, 0.532);
        } else {
          applyHomeSpawn(myRole, 0.555, 0.490, myRole === 'girl' ? 0.468 : 0.542, myRole === 'girl' ? 0.575 : 0.532);
        }
        bridge?.spawnParticles?.(0.54, 0.51, ['✨', '🏠'], 6, 0.05);
      } else {
        targetZoom = cameraFollow ? (def.defaultZoom || 1.38) : 1.0;
        // Gentle zoom-settle effect on arrival!
        camZoom = cameraFollow ? Math.min(1.82, targetZoom * 1.05) : 1.0;

        // Directional Portal Arrival: spawn at the connected return portal and take 3 smooth steps inward!
        const arrivalPortal = prevVenue
          ? (def.hotspots || []).find(h => h.portalTo === prevVenue && h.isEdgePortal)
          : null;

        const applyVenueSpawn = (r) => {
          const defaultSp = r === 'girl' ? def.spawnGirl : def.spawnBoy;
          const sideOff = r === 'girl' ? -0.024 : 0.024;
          let startPt = defaultSp;
          let walkInPt = defaultSp;

          if (arrivalPortal) {
            startPt = clampVenuePoint(arrivalPortal.hitU + sideOff * 0.5, arrivalPortal.hitV, venueId);
            const inU = arrivalPortal.inwardU ?? (arrivalPortal.hitU < 0.3 ? arrivalPortal.hitU + 0.075 : (arrivalPortal.hitU > 0.7 ? arrivalPortal.hitU - 0.075 : arrivalPortal.hitU));
            const inV = arrivalPortal.inwardV ?? (arrivalPortal.hitV > 0.8 ? arrivalPortal.hitV - 0.065 : arrivalPortal.hitV);
            walkInPt = clampVenuePoint(inU + sideOff, inV, venueId);
          }

          chars[r].inRoom = true;
          chars[r].pendingSpot = null;
          chars[r].u = startPt.u;
          chars[r].v = startPt.v;
          chars[r].targetU = walkInPt.u;
          chars[r].targetV = walkInPt.v;
          const willWalk = Math.hypot(walkInPt.u - startPt.u, walkInPt.v - startPt.v) > 0.012;
          chars[r].pose = willWalk ? 'walk' : 'idle';
          if (willWalk) chars[r].facing = walkInPt.u >= startPt.u ? 1 : -1;
        };

        if (moveBoth || fromRemote) {
          applyVenueSpawn('girl');
          applyVenueSpawn('boy');
        } else {
          applyVenueSpawn(myRole);
        }
        camU = chars[myRole].u;
        camV = chars[myRole].v;
        bridge?.spawnParticles?.(chars[myRole].u, chars[myRole].v, ['✨', '🌀'], 7, 0.05);
      }
      bridge?.onVenueChanged?.(venueId, prevVenue);
    }

    renderVenueActionBarUI();
    renderWorldMapCards();
    renderMapleWorldMapUI();
    showRpgAreaCrest(def);

    if (!fromRemote && bridge) {
      const names = bridge.getNames();
      bridge.sendPacket({
        kind: 'venue_travel',
        venueId,
        moveBoth,
        actor: myRole,
        actorName: names?.[myRole] || ''
      });
      bridge.publishMyCharacter?.(true);
      bridge.bumpMeta?.();
    }
  }

  function switchToVenue(venueId, fromRemote = false, moveBoth = travelTogether) {
    if (!VENUE_DEFS[venueId]) return;
    const dlg = document.getElementById('worldmap-dialog');
    if (dlg?.open) dlg.close();

    if (venueId === currentVenue) return;
    if (isTransitioningVenue) return;

    const prevVenue = currentVenue;
    const prevDef = getDef(prevVenue);
    const destDef = getDef(venueId);
    const overlay = document.getElementById('venue-transition-overlay');

    // Close modal & play crisp crystalline portal chime immediately
    if (!fromRemote) bridge?.playSfx?.('portal');

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!overlay || prefersReduced) {
      performImmediateVenueSwap(venueId, fromRemote, moveBoth, prevVenue);
      return;
    }

    isTransitioningVenue = true;
    const regTag = document.getElementById('vt-region-tag');
    const ttlEl = document.getElementById('vt-venue-title');
    const subEl = document.getElementById('vt-route-sub');
    const destNode = WORLD_MAP_NODES[venueId];
    if (regTag) regTag.textContent = WORLD_MAP_REGIONS[destNode?.region || 'town']?.label || destDef.tag;
    if (ttlEl) ttlEl.textContent = `${destDef.icon} ${destDef.name}`;
    if (subEl) subEl.textContent = `${prevDef.icon} ${prevDef.shortName}  ➔  ${destDef.icon} ${destDef.shortName}`;

    overlay.classList.add('is-active');

    // Pre-decode destination HD map texture while the 185ms portal veil closes -> zero white flash!
    const bgImg = destDef.img ? getImg(destDef.img) : null;
    const decodePromise = (bgImg && typeof bgImg.decode === 'function' && !isImgReady(bgImg))
      ? Promise.race([bgImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 230))])
      : Promise.resolve();
    const minVeilPromise = new Promise(r => setTimeout(r, 185));

    Promise.all([decodePromise, minVeilPromise]).then(() => {
      performImmediateVenueSwap(venueId, fromRemote, moveBoth, prevVenue);
      requestAnimationFrame(() => {
        overlay.classList.remove('is-active');
        setTimeout(() => {
          isTransitioningVenue = false;
        }, 190);
      });
    });
  }

  function walkToPortalAndWarp(spot) {
    if (!spot?.portalTo) return;
    const myRole = bridge?.getMyRole?.();
    const chars = bridge?.getCharacters?.();
    const me = myRole ? chars?.[myRole] : null;
    if (!me || !myRole) {
      switchToVenue(spot.portalTo, false, travelTogether);
      return;
    }

    const destPt = clampVenuePoint(spot.hitU, spot.hitV);
    const dist = Math.hypot(me.u - destPt.u, me.v - destPt.v);
    if (dist <= 0.062) {
      me.hopVel = 0.0042;
      bridge?.spawnParticles?.(me.u, me.v, ['🌀', '✨'], 6, 0.04);
      switchToVenue(spot.portalTo, false, travelTogether);
      return;
    }

    const targetDef = getDef(spot.portalTo);
    bridge?.showToast?.(`🚪 [${targetDef.shortName}] 포털로 이동 중... (포털 더블클릭 시 즉시 워프!)`);
    walkToAndPerform(destPt.u, destPt.v, destPt.u >= me.u ? 1 : -1, () => {
      me.hopVel = 0.0042;
      bridge?.spawnParticles?.(me.u, me.v, ['🌀', '✨'], 6, 0.04);
      switchToVenue(spot.portalTo, false, travelTogether);
    });
  }

  function findNearbyVenueInteractable(u, v, maxDist = 0.115) {
    if (currentVenue === 'home') return null;
    const myRole = bridge?.getMyRole?.();
    if (currentVenue === 'aquarium' && myRole && tankDive[myRole]?.active) return null;
    if (myRole && (isRoleInCoupleBoat(myRole) || isRoleInXmasSleigh(myRole) || (currentVenue === 'cablecar' && cableCarRide[myRole]))) return null;
    const def = getDef();
    let best = null, bestScore = Infinity;
    (def.hotspots || []).forEach(sp => {
      const d = Math.hypot(u - sp.hitU, v - sp.hitV);
      const reach = Math.max(maxDist, (sp.hitR || 0.06) * 1.35);
      if (d <= reach) {
        // Slightly prioritize portals when standing right inside a portal ring
        const score = sp.portalTo ? d * 0.92 : d;
        if (score < bestScore) {
          bestScore = score;
          best = sp;
        }
      }
    });
    return best;
  }

  function tryEnterNearbyPortal() {
    if (currentVenue === 'home') return false;
    const myRole = bridge?.getMyRole?.();
    const me = myRole ? bridge?.getCharacters?.()?.[myRole] : null;
    if (!me || !me.inRoom) return false;

    const spot = findNearbyVenueInteractable(me.u, me.v, 0.115);
    if (!spot) return false;
    if (spot.portalTo) {
      me.hopVel = 0.0042;
      switchToVenue(spot.portalTo, false, travelTogether);
      return true;
    }
    return window.CoupleVenues.handleHotspotClick(spot);
  }

  function handleStageDoubleClick(u, v) {
    if (currentVenue === 'home') return false;
    const sp = window.CoupleVenues.findVenueHotspotAt(u, v);
    if (sp && sp.portalTo) {
      pendingVenueTasks[bridge?.getMyRole?.()] = null;
      switchToVenue(sp.portalTo, false, travelTogether);
      return true;
    }
    return false;
  }

  function computeVenueRect(vw, vh, leftReserve, rightReserve, topReserve, botReserve, focusChar, outRect) {
    const def = getDef();
    if (!def.isWide) return false;

    const availW = Math.max(320, vw - leftReserve - rightReserve);
    const availH = Math.max(240, vh - topReserve - botReserve);
    const aspect = 16 / 9;

    let baseW = availW;
    let baseH = baseW / aspect;
    if (baseH < availH * 0.88) {
      baseH = Math.min(availH, availW / 1.35);
      baseW = baseH * aspect;
    }
    if (baseW > availW && camZoom <= 1.04) {
      baseW = availW;
      baseH = baseW / aspect;
    }

    const z = cameraFollow ? camZoom : 1.0;
    const w = baseW * z;
    const h = baseH * z;

    const cx = leftReserve + availW * 0.5;
    const cy = topReserve + availH * 0.5;

    const myRole = bridge?.getMyRole?.();
    const ridePos = myRole ? getCharacterRideOverrideUV(myRole) : null;
    const focusPt = ridePos || focusChar;

    if (focusPt) {
      camU += (focusPt.u - camU) * 0.11;
      camV += (focusPt.v - camV) * 0.11;
    }

    let rx = cx - camU * w;
    let ry = cy - camV * h;

    if (w <= availW) {
      rx = leftReserve + (availW - w) * 0.5;
    } else {
      const minX = leftReserve + availW - w - 16;
      const maxX = leftReserve + 16;
      rx = Math.max(minX, Math.min(maxX, rx));
    }

    if (h <= availH) {
      ry = topReserve + (availH - h) * 0.5;
    } else {
      const minY = topReserve + availH - h - 10;
      const maxY = topReserve + 10;
      ry = Math.max(minY, Math.min(maxY, ry));
    }

    outRect.x = rx;
    outRect.y = ry;
    outRect.w = w;
    outRect.h = h;
    return true;
  }

  function renderVenueActionBarUI() {
    const hudBtnLbl = document.getElementById('hud-venue-label');
    const def = getDef();
    if (hudBtnLbl) hudBtnLbl.textContent = `${def.icon} ${def.shortName}`;

    const bar = document.getElementById('venue-action-bar');
    if (!bar) return;

    if (currentVenue === 'home') {
      bar.classList.add('hidden');
      bar.textContent = '';
      return;
    }

    bar.classList.remove('hidden');
    bar.textContent = '';
    const myRole = bridge?.getMyRole?.() || 'girl';

    const handBtn = document.createElement('button');
    handBtn.type = 'button';
    handBtn.className = 'venue-bar-chip' + (handInHand ? ' active-rose' : '');
    handBtn.textContent = handInHand ? '👫 손잡기 ON' : '👫 손잡기';
    handBtn.addEventListener('click', () => {
      handInHand = !handInHand;
      bridge.playSfx(handInHand ? 'love' : 'switch');
      bridge.sendPacket({ kind: 'venue_hand', active: handInHand });
      bridge.bumpMeta?.();
      renderVenueActionBarUI();
    });
    bar.appendChild(handBtn);

    // Contextual In-Venue Real-Time Play-Battle Chip (Water-Gun / Snowball / Pillow Fight / Pop-Hammer / Bubble Gun!)
    if (window.CoupleBattle) {
      const bTheme = window.CoupleBattle.getThemeForVenue(currentVenue);
      const bActive = window.CoupleBattle.isActive();
      const battleBtn = document.createElement('button');
      battleBtn.type = 'button';
      battleBtn.className = 'venue-bar-chip is-battle-chip' + (bActive ? ' active-battle' : '');
      battleBtn.textContent = bActive ? `⚔️ ${bTheme.name} 종료` : bTheme.shortBtn;
      battleBtn.title = '단축키 B로 언제든 대결을 시작/종료할 수 있어요!';
      battleBtn.addEventListener('click', () => window.CoupleBattle.toggleBattle());
      bar.appendChild(battleBtn);

      if (bActive) {
        const fireChip = document.createElement('button');
        fireChip.type = 'button';
        fireChip.className = 'venue-bar-chip is-battle-fire-chip';
        fireChip.textContent = bTheme.fireLabel;
        fireChip.addEventListener('click', () => window.CoupleBattle.fireMyWeaponAt());
        bar.appendChild(fireChip);
      }
    }

    (def.quickActions || []).forEach(qa => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isDiveBtn = qa.id === 'toggle_tank_dive' && tankDive[myRole]?.active;
      const isBoatBtn = qa.id === 'boat_toggle' && isRoleInCoupleBoat(myRole);
      const isBoostBtn = (qa.id === 'skate_boost' || qa.id === 'sprint_boost' || qa.id === 'kart_turbo_drift') && Date.now() < (boostUntil[myRole] || 0);
      const isYtProjBtn = (qa.id === 'cinema_youtube' || qa.id === 'karaoke_youtube') && window.CoupleYouTube?.isProjected?.();
      const isBoardBtn = qa.id === 'ski_snowboard_toggle' && skiSnowboard[myRole];
      const isGondolaBtn = qa.id === 'ski_gondola_ride' && skiGondolaRide[myRole];
      const isCableBtn = qa.id === 'cablecar_ride_toggle' && cableCarRide[myRole];
      const isXmasSleighBtn = qa.id === 'xmas_sleigh_toggle' && isRoleInXmasSleigh(myRole);
      const isXmasDecoBtn = qa.id === 'xmas_decorate_mode' && xmasDecorateMode;
      const isKartMountBtn = qa.id === 'kart_mount_toggle' && kartMounted[myRole];
      const isKartRaceBtn = qa.id === 'kart_start_race' && kartRace.active;
      const isFishBiteBtn = qa.id === 'fishing_cast_or_hook' && (fishingProg.phase === 'bite' || fishingProg.phase === 'waiting');

      const activeChip = isDiveBtn || isBoatBtn || isBoostBtn || isYtProjBtn || isBoardBtn || isGondolaBtn || isCableBtn || isXmasSleighBtn || isXmasDecoBtn || isKartMountBtn || isKartRaceBtn || isFishBiteBtn;
      btn.className = 'venue-bar-chip' + (activeChip ? ' active-rose' : '');

      let lbl = qa.label;
      if (isDiveBtn) lbl = '🪜 수조 밖으로 나오기';
      else if (qa.id === 'boat_toggle' && BOAT_CONFIGS[currentVenue]) lbl = isBoatBtn ? BOAT_CONFIGS[currentVenue].btnOff : BOAT_CONFIGS[currentVenue].btnOn;
      else if (isGondolaBtn) lbl = '🚠 곤돌라 하차하기';
      else if (isCableBtn) lbl = '🚡 케이블카 하차하기';
      else if (isXmasSleighBtn) lbl = '🛷 눈꽃 광장 착륙하기';
      else if (qa.id === 'xmas_decorate_mode' && xmasDecorateMode) {
        const cb = XMAS_ORNAMENT_TYPES[xmasBrushIdx % XMAS_ORNAMENT_TYPES.length];
        lbl = `🎀 꾸미기: ${cb.name}`;
      } else if (qa.id === 'kart_mount_toggle') lbl = kartMounted[myRole] ? '👟 카트에서 내리기' : '🏎️ 커플 카트 탑승!';
      else if (qa.id === 'kart_start_race' && kartRace.active) lbl = `🏁 LAP ${kartRace.lap}/${kartRace.totalLaps} 주행 중!`;
      else if (qa.id === 'fishing_cast_or_hook') {
        if (fishingProg.phase === 'bite') lbl = '❗ 입질!! 지금 당기기!';
        else if (fishingProg.phase === 'waiting') lbl = '🌊 입질 기다리는 중...';
        else lbl = fishingProg.totalCaught > 0 ? `🎣 찌 낚시 (도감 ${fishingProg.dexSet.size}/12)` : '🎣 찌 낚시 캐스팅!';
      } else if (qa.id === 'cooking_next_step') {
        const ckLabels = ['👩‍🍳 1단계: 반죽·손질!', '🔥 2단계: 플람베·오븐!', '🎂 3단계: 케이크 데코!', '🍽️ 4단계: 테이블 시식!', '👩‍🍳 새 요리 다시 만들기'];
        lbl = ckLabels[Math.min(4, cookingStage)];
      } else if (qa.id === 'pottery_next_step') {
        const ptLabels = ['🏺 1단계: 점토 올리기!', '🌀 2단계: 회전물레 성형!', '🎨 3단계: 하트 유약칠!', '🔥 4단계: 벽돌가마 소성!', '🏺 새 도자기 빚기'];
        lbl = ptLabels[Math.min(4, potteryStage)];
      }

      btn.textContent = lbl;
      btn.addEventListener('click', () => runVenueAction(qa.id));
      bar.appendChild(btn);
    });

    const retBtn = document.createElement('button');
    retBtn.type = 'button';
    retBtn.className = 'venue-bar-chip is-return';
    if (currentVenue === 'plaza') {
      retBtn.textContent = '🏠 우리 방';
      retBtn.addEventListener('click', () => switchToVenue('home', false, travelTogether));
    } else {
      retBtn.textContent = '⛲ 광장';
      retBtn.addEventListener('click', () => switchToVenue('plaza', false, travelTogether));
    }
    bar.appendChild(retBtn);
  }

  function renderWorldMapCards() {
    const grid = document.getElementById('worldmap-cards-grid');
    if (!grid) return;
    grid.textContent = '';

    Object.values(VENUE_DEFS).forEach(v => {
      const node = WORLD_MAP_NODES[v.id];
      if (worldMapRegionFilter !== 'all' && node?.region !== worldMapRegionFilter) return;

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
      tag.textContent = WORLD_MAP_REGIONS[node?.region || 'town']?.label || v.tag;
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

  function updateWorldMapInspector(venueId) {
    const def = getDef(venueId);
    const node = WORLD_MAP_NODES[venueId] || WORLD_MAP_NODES.plaza;
    const regInfo = WORLD_MAP_REGIONS[node.region] || WORLD_MAP_REGIONS.town;

    const imgEl = document.getElementById('wm-insp-img');
    const regEl = document.getElementById('wm-insp-region');
    const hereEl = document.getElementById('wm-insp-here-badge');
    const ttlEl = document.getElementById('wm-insp-title');
    const dscEl = document.getElementById('wm-insp-desc');
    const routeEl = document.getElementById('wm-insp-route');
    const actsEl = document.getElementById('wm-insp-activities');
    const nbEl = document.getElementById('wm-insp-neighbors');
    const btnEl = document.getElementById('wm-insp-travel-btn');

    if (imgEl) {
      imgEl.src = def.img || def.thumb;
      imgEl.alt = def.name;
    }
    if (regEl) regEl.textContent = regInfo.label;
    if (hereEl) hereEl.classList.toggle('hidden', venueId !== currentVenue);
    if (ttlEl) ttlEl.textContent = `${def.icon} ${def.name}`;
    if (dscEl) dscEl.textContent = def.desc;

    if (routeEl) {
      if (venueId === currentVenue) {
        routeEl.textContent = `📍 현재 우리가 머물고 있는 장소예요!`;
      } else {
        const path = findShortestWorldPath(currentVenue, venueId);
        routeEl.textContent = path.map(id => `${getDef(id).icon} ${getDef(id).shortName}`).join('  ➔  ');
      }
    }

    if (actsEl) {
      actsEl.textContent = '';
      const qas = def.quickActions || [
        { label: '🛏️ 침대 휴식' },
        { label: '🎮 실시간 TV 미니게임' },
        { label: '🎵 컴퓨터 뮤직·ASMR' },
        { label: '🎨 커플 도화지 낙서' }
      ];
      qas.slice(0, 4).forEach(qa => {
        const tag = document.createElement('span');
        tag.className = 'wm-act-tag';
        tag.textContent = qa.label;
        actsEl.appendChild(tag);
      });
    }

    if (nbEl) {
      nbEl.textContent = '';
      (node.neighbors || []).forEach(nid => {
        const nDef = getDef(nid);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'wm-neighbor-chip';
        chip.textContent = `${nDef.icon} ${nDef.shortName}`;
        chip.title = '클릭 시 경로 확인 · 더블클릭 시 즉시 이동';
        chip.addEventListener('click', () => {
          selectedMapVenue = nid;
          renderMapleWorldMapUI();
        });
        chip.addEventListener('dblclick', () => {
          switchToVenue(nid, false, travelTogether);
        });
        nbEl.appendChild(chip);
      });
    }

    if (btnEl) {
      const isHere = venueId === currentVenue;
      btnEl.disabled = isHere;
      btnEl.textContent = isHere ? '📍 현재 머무는 장소입니다' : `⚡ [${def.shortName}] 바로 이동하기`;
      btnEl.onclick = () => {
        if (!isHere) switchToVenue(venueId, false, travelTogether);
      };
    }
  }

  function renderMapleWorldMapUI() {
    const svg = document.getElementById('maple-routes-svg');
    const nodesLayer = document.getElementById('maple-nodes-layer');
    if (!svg || !nodesLayer) return;

    if (!VENUE_DEFS[selectedMapVenue]) selectedMapVenue = currentVenue;
    const W = 1000, H = 562.5;
    const ns = 'http://www.w3.org/2000/svg';

    svg.textContent = '';
    const drawnEdges = new Set();
    const makeCurvePathD = (a, b) => {
      const x1 = a.u * W, y1 = a.v * H;
      const x2 = b.u * W, y2 = b.v * H;
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5 - Math.min(24, Math.hypot(x2 - x1, y2 - y1) * 0.12);
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };

    // 1. Base Dotted Continent Roads
    Object.values(WORLD_MAP_NODES).forEach(node => {
      (node.neighbors || []).forEach(nbId => {
        const nb = WORLD_MAP_NODES[nbId];
        if (!nb) return;
        const edgeKey = node.id < nbId ? `${node.id}|${nbId}` : `${nbId}|${node.id}`;
        if (drawnEdges.has(edgeKey)) return;
        drawnEdges.add(edgeKey);

        const p = document.createElementNS(ns, 'path');
        p.setAttribute('class', 'maple-route-base');
        p.setAttribute('d', makeCurvePathD(node, nb));
        svg.appendChild(p);
      });
    });

    // 2. Highlighted Shortest Travel Route from Current Venue -> Selected Node!
    if (selectedMapVenue && selectedMapVenue !== currentVenue) {
      const activePath = findShortestWorldPath(currentVenue, selectedMapVenue);
      for (let i = 0; i < activePath.length - 1; i++) {
        const a = WORLD_MAP_NODES[activePath[i]];
        const b = WORLD_MAP_NODES[activePath[i + 1]];
        if (!a || !b) continue;
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('class', 'maple-route-active');
        p.setAttribute('d', makeCurvePathD(a, b));
        svg.appendChild(p);
      }
    }

    // 3. Interactive MapleStory Node Gems + Live Couple Avatar Pins!
    nodesLayer.textContent = '';
    const chars = bridge?.getCharacters?.();

    Object.values(WORLD_MAP_NODES).forEach(node => {
      const def = getDef(node.id);
      const pin = document.createElement('button');
      pin.type = 'button';
      const isCur = currentVenue === node.id;
      const isSel = selectedMapVenue === node.id;
      const isDimmed = worldMapRegionFilter !== 'all' && node.region !== worldMapRegionFilter;

      pin.className = 'maple-node-pin'
        + (node.isHub ? ' is-hub' : '')
        + (isCur ? ' is-current' : '')
        + (isSel ? ' is-selected' : '')
        + (isDimmed ? ' is-dimmed' : '');
      pin.dataset.region = node.region;
      pin.style.left = `${(node.u * 100).toFixed(2)}%`;
      pin.style.top = `${(node.v * 100).toFixed(2)}%`;
      pin.title = `${def.icon} ${def.name} (클릭: 경로·정보 / 더블클릭: 즉시 이동!)`;

      const gem = document.createElement('span');
      gem.className = 'maple-gem';
      gem.textContent = def.icon;

      if (isCur) {
        const avWrap = document.createElement('span');
        avWrap.className = 'maple-node-avatars';
        if (chars?.girl?.inRoom !== false) {
          const gIm = document.createElement('img');
          gIm.src = 'assets/avatar_girl.png';
          gIm.className = 'is-girl';
          gIm.alt = '';
          avWrap.appendChild(gIm);
        }
        if (chars?.boy?.inRoom !== false) {
          const bIm = document.createElement('img');
          bIm.src = 'assets/avatar_boy.png';
          bIm.className = 'is-boy';
          bIm.alt = '';
          avWrap.appendChild(bIm);
        }
        gem.appendChild(avWrap);
      }

      const lbl = document.createElement('span');
      lbl.className = 'maple-node-label';
      lbl.textContent = def.shortName;

      pin.append(gem, lbl);

      pin.addEventListener('click', () => {
        selectedMapVenue = node.id;
        bridge?.playSfx?.('switch');
        renderMapleWorldMapUI();
      });
      pin.addEventListener('dblclick', e => {
        e.preventDefault();
        switchToVenue(node.id, false, travelTogether);
      });

      nodesLayer.appendChild(pin);
    });

    updateWorldMapInspector(selectedMapVenue);
  }

  function setWorldMapViewMode(mode) {
    worldMapViewMode = mode === 'cards' ? 'cards' : 'maple';
    document.getElementById('wm-view-maple-btn')?.classList.toggle('active', worldMapViewMode === 'maple');
    document.getElementById('wm-view-cards-btn')?.classList.toggle('active', worldMapViewMode === 'cards');
    document.getElementById('wm-maple-pane')?.classList.toggle('hidden', worldMapViewMode !== 'maple');
    document.getElementById('worldmap-cards-grid')?.classList.toggle('hidden', worldMapViewMode !== 'cards');
    if (worldMapViewMode === 'maple') renderMapleWorldMapUI();
    else renderWorldMapCards();
  }

  function openWorldMapDialog() {
    const dlg = document.getElementById('worldmap-dialog');
    if (dlg?.open) {
      dlg.close();
      return;
    }
    preloadVenueImages();
    selectedMapVenue = currentVenue;
    const tog = document.getElementById('worldmap-together-check');
    if (tog) tog.checked = travelTogether;
    setWorldMapViewMode(worldMapViewMode);
    renderWorldMapCards();
    renderMapleWorldMapUI();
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
      pCtx.beginPath(); pCtx.roundRect(cx, cy, cellW, cellH, 10); pCtx.clip();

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
      document.getElementById('wm-view-maple-btn')?.addEventListener('click', () => {
        bridge?.playSfx?.('switch');
        setWorldMapViewMode('maple');
      });
      document.getElementById('wm-view-cards-btn')?.addEventListener('click', () => {
        bridge?.playSfx?.('switch');
        setWorldMapViewMode('cards');
      });
      document.querySelectorAll('[data-wm-region]').forEach(btn => {
        btn.addEventListener('click', () => {
          worldMapRegionFilter = btn.dataset.wmRegion || 'all';
          document.querySelectorAll('[data-wm-region]').forEach(b => b.classList.toggle('active', b === btn));
          bridge?.playSfx?.('switch');
          renderMapleWorldMapUI();
          renderWorldMapCards();
        });
      });

      window.addEventListener('keydown', e => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const wmDlg = document.getElementById('worldmap-dialog');
        if (wmDlg?.open && (e.code === 'KeyG' || e.code === 'Tab')) {
          e.preventDefault();
          wmDlg.close();
          return;
        }
        if (document.querySelector('dialog[open]')) return;
        if (e.key === 'Shift') {
          shiftHeld = true;
        } else if (e.code === 'Space') {
          e.preventDefault();
          triggerCharacterJump();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          cycleMinimapMode();
        }
      });
      window.addEventListener('keyup', e => {
        if (e.key === 'Shift') shiftHeld = false;
      });

      const canvas = document.getElementById('room-canvas');
      // Capture-phase Functional Minimap v3 Hit-Testing, Double-Click Flash Teleport & 1-Click Quick Switch!
      canvas?.addEventListener('pointerdown', e => {
        if (e.button !== 0 || !lastMinimapLayout) return;
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        if (!isPtInRect(sx, sy, lastMinimapLayout.box)) return;

        e.stopImmediatePropagation();
        e.preventDefault();

        if (isPtInRect(sx, sy, lastMinimapLayout.btnSizeRect)) {
          cycleMinimapMode();
          return;
        }
        if (isPtInRect(sx, sy, lastMinimapLayout.btnWorldRect)) {
          openWorldMapDialog();
          return;
        }
        if (isPtInRect(sx, sy, lastMinimapLayout.btnPartnerRect)) {
          warpBesidePartner(false);
          return;
        }
        // Check 1-Click Neighbor Venue Quick-Switch Pills!
        for (const cr of (lastMinimapLayout.quickChipRects || [])) {
          if (isPtInRect(sx, sy, cr)) {
            switchToVenue(cr.venueId, false, travelTogether);
            return;
          }
        }
        if (!lastMinimapLayout.isCollapsed && isPtInRect(sx, sy, lastMinimapLayout.mapRect)) {
          minimapDragging = true;
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          steerFromMinimapPoint(sx, sy, true, false);
        }
      }, { capture: true });

      canvas?.addEventListener('dblclick', e => {
        if (!lastMinimapLayout) return;
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        if (!isPtInRect(sx, sy, lastMinimapLayout.box)) return;

        e.stopImmediatePropagation();
        e.preventDefault();

        if (isPtInRect(sx, sy, lastMinimapLayout.btnPartnerRect)) {
          warpBesidePartner(true);
          return;
        }
        if (!lastMinimapLayout.isCollapsed && isPtInRect(sx, sy, lastMinimapLayout.mapRect)) {
          steerFromMinimapPoint(sx, sy, true, true);
        }
      }, { capture: true });

      canvas?.addEventListener('pointermove', e => {
        if (!lastMinimapLayout) {
          minimapHoverInfo = '';
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (minimapDragging) {
          e.stopImmediatePropagation();
          e.preventDefault();
          steerFromMinimapPoint(sx, sy, false, false);
          return;
        }

        if (isPtInRect(sx, sy, lastMinimapLayout.box)) {
          let hitQuick = null;
          for (const cr of (lastMinimapLayout.quickChipRects || [])) {
            if (isPtInRect(sx, sy, cr)) { hitQuick = cr; break; }
          }
          if (hitQuick) {
            const qDef = getDef(hitQuick.venueId);
            minimapHoverInfo = `⚡ 클릭하여 [${qDef.icon} ${qDef.name}] 즉시 이동!`;
          } else if (isPtInRect(sx, sy, lastMinimapLayout.btnPartnerRect)) {
            minimapHoverInfo = '💘 연인에게 이동 (더블클릭: 즉시 순간이동!)';
          } else if (isPtInRect(sx, sy, lastMinimapLayout.btnWorldRect)) {
            minimapHoverInfo = '🗺️ 메이플 대륙 월드맵 열기 (단축키 G / Tab)';
          } else if (isPtInRect(sx, sy, lastMinimapLayout.btnSizeRect)) {
            minimapHoverInfo = '⤢ 미니맵 크기 전환 (단축키 M)';
          } else if (!lastMinimapLayout.isCollapsed && isPtInRect(sx, sy, lastMinimapLayout.mapRect)) {
            const mr = lastMinimapLayout.mapRect;
            const hu = (sx - mr.x) / Math.max(1, mr.w);
            const hv = (sy - mr.y) / Math.max(1, mr.h);
            const sp = findMinimapHotspotNear(hu, hv);
            minimapHoverInfo = sp
              ? (sp.portalTo ? `${sp.label} (클릭 즉시 이동!)` : `${sp.label}`)
              : '📍 클릭: 이동 · 더블클릭: ⚡즉시 순간이동!';
          } else {
            minimapHoverInfo = '';
          }
        } else if (minimapHoverInfo) {
          minimapHoverInfo = '';
        }
      }, { capture: true });

      const stopMinimapDrag = e => {
        if (!minimapDragging) return;
        minimapDragging = false;
        try { canvas?.releasePointerCapture?.(e.pointerId); } catch (_) {}
      };
      canvas?.addEventListener('pointerup', stopMinimapDrag, { capture: true });
      canvas?.addEventListener('pointercancel', stopMinimapDrag, { capture: true });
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
    refreshActionBar: renderVenueActionBarUI,
    getProjectableScreenQuad(roomRect) {
      if (!roomRect) return null;
      const quad = currentVenue === 'cinema'
        ? CINEMA_SCREEN_QUAD
        : (currentVenue === 'karaoke' ? KARAOKE_SCREEN_QUAD : null);
      if (!quad) return null;
      return quad.map(pt => ({
        x: roomRect.x + pt.u * roomRect.w,
        y: roomRect.y + pt.v * roomRect.h
      }));
    },
    isHandInHand: () => handInHand && currentVenue !== 'home',
    isRoleSpeedBoosted,
    getMovementSpeedForRole,
    getCharacterRideOverrideUV,
    isRoleDivingInTank: (role) => Boolean(currentVenue === 'aquarium' && tankDive[role]?.active),
    isRoleInCoupleBoat,
    isRoleInXmasSleigh,
    isPointInBoatWater,
    getBackgroundHoverHint,
    isPointInPoolWater,
    getPoolTubeType: (role) => poolTubes[role] || 0,
    steerUnderwaterDiver,

    disembarkRide(role) {
      if (isRoleInXmasSleigh(role)) {
        toggleXmasSleighRide(false);
        return true;
      }
      if (isRoleInCoupleBoat(role)) {
        toggleCoupleBoat(false);
        return true;
      }
      if (currentVenue === 'cablecar' && cableCarRide[role]) {
        cableCarRide[role] = false;
        bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'cablecar_ride', role, both: false, active: false });
        renderVenueActionBarUI();
        return true;
      }
      if (currentVenue === 'hotel' && hotelJacuzzi[role]) {
        hotelJacuzzi[role] = false;
        bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'hotel_jacuzzi', role, both: false, active: false });
        renderVenueActionBarUI();
        return true;
      }
      if (currentVenue === 'onsen' && onsenBathing[role]) {
        onsenBathing[role] = false;
        bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'onsen_bath', role, both: false, active: false });
        renderVenueActionBarUI();
        return true;
      }
      if (currentVenue === 'ski' && skiGondolaRide[role]) {
        skiGondolaRide[role] = false;
        bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'ski_gondola', role, both: false, active: false });
        renderVenueActionBarUI();
        return true;
      }
      const rType = getThemeRideActiveType(role);
      if (!rType) return false;
      activeThemeRide[role] = { type: '', until: 0 };
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'theme_ride', rideType: '', role, both: false, until: 0 });
      return true;
    },
    drawEquippedIceSkates,
    handleStageBackgroundClick,
    handleStageDoubleClick,
    tryEnterNearbyPortal,
    findNearbyVenueInteractable,
    triggerCharacterJump,
    warpBesidePartner,
    cycleMinimapMode,
    handleVenueSleepToggle,
    drawHomePortalAndMinimap,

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
      const myRole = bridge?.getMyRole?.();
      if (currentVenue === 'aquarium' && myRole && tankDive[myRole]?.active) return null;
      if (myRole && (isRoleInCoupleBoat(myRole) || isRoleInXmasSleigh(myRole) || (currentVenue === 'cablecar' && cableCarRide[myRole]))) return null;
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
        walkToPortalAndWarp(spot);
        return true;
      }
      if (Array.isArray(spot.seats)) {
        // Equip contextual prop automatically when clicking special bonfire / cinema / champagne hotspots!
        let autoProp = '';
        if (spot.id === 'beach_bonfire' || spot.id === 'camp_firepit') autoProp = 'marshmallow';
        else if (spot.id === 'cinema_beanbags') autoProp = 'popcorn';
        else if (spot.id === 'cinema_wine' || spot.id === 'yacht_lounge' || spot.id === 'hotel_dining') autoProp = 'champagne';
        seatAtHotspotAndEquip(spot.id, autoProp);
        return true;
      }
      if (spot.action) {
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
        } else if (pkt.fx === 'tank_dive_sync' && pkt.role && pkt.dive) {
          initAquariumLife();
          Object.assign(tankDive[pkt.role], pkt.dive);
          if (tankDive[pkt.role].active && tankDive[pkt.role].ridingIdx >= 0 && bigCreatures[tankDive[pkt.role].ridingIdx]) {
            const bc = bigCreatures[tankDive[pkt.role].ridingIdx];
            bc.u = pkt.dive.u;
            bc.v = pkt.dive.v + 0.022;
          }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'zoo_feed') {
          feedZooHabitat(pkt.zone, pkt.u, pkt.v, false);
        } else if (pkt.fx === 'hotel_jacuzzi') {
          hotelJacuzzi[pkt.role] = Boolean(pkt.active);
          if (pkt.both) {
            hotelJacuzzi.girl = Boolean(pkt.active);
            hotelJacuzzi.boy = Boolean(pkt.active);
          }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'hotel_champagne') {
          hotelPlatterUntil = Date.now() + 90000;
        } else if (pkt.fx === 'hotel_roses') {
          bridge?.spawnParticles?.(0.50, 0.35, ['🌹', '💗', '✨'], 18, 0.36);
        } else if (pkt.fx === 'pool_tube' && pkt.role) {
          poolTubes[pkt.role] = pkt.tube || 0;
        } else if (pkt.fx === 'pool_slide' && pkt.role) {
          poolSlides[pkt.role] = performance.now();
        } else if (pkt.fx === 'pool_splash') {
          poolSplashArcs.push({ u0: pkt.u0, v0: pkt.v0, u1: pkt.u1, v1: pkt.v1, bornAt: performance.now() });
        } else if (pkt.fx === 'lake_crumb') {
          feedLakeDucksAt(pkt.u, pkt.v, false);
        } else if (pkt.fx === 'jelly_color') {
          jellyColorIdx = pkt.idx || 0;
        } else if (pkt.fx === 'fish_heart_show') {
          fishHeartUntil = Date.now() + 10000;
        } else if (pkt.fx === 'theme_ride') {
          activeThemeRide[pkt.role] = { type: pkt.rideType || '', until: pkt.until || 0 };
          if (pkt.both) {
            activeThemeRide.girl = { type: pkt.rideType || '', until: pkt.until || 0 };
            activeThemeRide.boy  = { type: pkt.rideType || '', until: pkt.until || 0 };
          }
        } else if (pkt.fx === 'balloon_stack' && pkt.role) {
          balloonStacks[pkt.role] = Array.isArray(pkt.stack) ? pkt.stack : [];
        } else if (pkt.fx === 'petal_breeze') {
          bridge?.spawnParticles?.(0.50, 0.35, ['🌸', '🌸', '✨'], 18, 0.35);
        } else if (pkt.fx === 'cafe_order' && pkt.ord) {
          cafeTableOrders.push(pkt.ord);
        } else if (pkt.fx === 'dice' && pkt.text) {
          activeDiceBanner = { text: pkt.text, expiresAt: Date.now() + 7500 };
        } else if (pkt.fx === 'plaza_seed') {
          tossPlazaBirdseed(pkt.u, pkt.v, false);
        } else if (pkt.fx === 'onsen_bath') {
          onsenBathing[pkt.role] = Boolean(pkt.active);
          if (pkt.both) {
            onsenBathing.girl = Boolean(pkt.active);
            onsenBathing.boy = Boolean(pkt.active);
          }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'onsen_matcha') {
          onsenMatchaUntil = Date.now() + 90000;
        } else if (pkt.fx === 'camp_bbq') {
          campBbqUntil = Date.now() + 90000;
        } else if (pkt.fx === 'camp_meteors') {
          triggerMeteorShowerBurst(false);
        } else if (pkt.fx === 'cinema_film') {
          cinemaChannel = Number(pkt.channel || 0) % CINEMA_FILMS.length;
        } else if (pkt.fx === 'sky_lantern') {
          releaseSkyWishLantern(pkt.label || '소원 성취 ♥', false);
        } else if (pkt.fx === 'nm_feast') {
          nmTableFoodUntil = Date.now() + 90000;
        } else if (pkt.fx === 'yacht_titanic') {
          yachtTitanicUntil = Date.now() + 14000;
          spawnYachtDolphinLeap(150, false);
        } else if (pkt.fx === 'yacht_helm') {
          yachtHelmBoostUntil = Date.now() + 10000;
        } else if (pkt.fx === 'yacht_dolphins') {
          spawnYachtDolphinLeap(0, false);
          spawnYachtDolphinLeap(280, true);
          spawnYachtDolphinLeap(560, false);
        } else if (pkt.fx === 'bot_tea') {
          botTableTeaUntil = Date.now() + 90000;
        } else if (pkt.fx === 'bot_butterflies') {
          botButterflyCallUntil = Date.now() + 11000;
        } else if (pkt.fx === 'obs_constellation') {
          obsConstellationStartedAt = Date.now();
          obsConstellationUntil = Date.now() + 16000;
        } else if (pkt.fx === 'obs_armillary') {
          obsArmillaryUntil = Date.now() + 14000;
        } else if (pkt.fx === 'ski_snowboard' && pkt.role) {
          skiSnowboard[pkt.role] = Boolean(pkt.active);
          if (pkt.both) { skiSnowboard.girl = Boolean(pkt.active); skiSnowboard.boy = Boolean(pkt.active); }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'ski_gondola' && pkt.role) {
          skiGondolaRide[pkt.role] = Boolean(pkt.active);
          if (pkt.both) { skiGondolaRide.girl = Boolean(pkt.active); skiGondolaRide.boy = Boolean(pkt.active); }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'ski_aurora') {
          skiAuroraBoostUntil = Date.now() + 18000;
        } else if (pkt.fx === 'chalet_tea') {
          chaletTeaUntil = Date.now() + 90000;
        } else if (pkt.fx === 'chalet_piano') {
          chaletPianoUntil = Date.now() + 18000;
        } else if (pkt.fx === 'art_light') {
          artLightMode = Number(pkt.mode || 0) % 3;
        } else if (pkt.fx === 'cat_churu') {
          catChuruUntil = Date.now() + 9500;
          catChuruTarget = { u: pkt.u ?? 0.5, v: pkt.v ?? 0.66 };
        } else if (pkt.fx === 'cat_latte') {
          catLatteUntil = Date.now() + 90000;
        } else if (pkt.fx === 'arc_bowling') {
          arcBowlingStartedAt = performance.now();
        } else if (pkt.fx === 'arc_claw') {
          arcClawStartedAt = performance.now();
        } else if (pkt.fx === 'arc_dance') {
          arcDanceUntil = Date.now() + 12000;
        } else if (pkt.fx === 'sky_course') {
          skyCourseUntil = Date.now() + 95000;
        } else if (pkt.fx === 'sky_piano') {
          skyPianoUntil = Date.now() + 18000;
        } else if (pkt.fx === 'san_bell') {
          sanBellStartedAt = performance.now();
        } else if (pkt.fx === 'san_toast') {
          sanTableToastUntil = Date.now() + 90000;
        } else if (pkt.fx === 'uw_dolphins') {
          initUnderwaterDomeLife();
          uwDomeCreatures.forEach((mc, idx) => {
            if (idx < 3) { mc.u = 0.22 + idx * 0.26; mc.baseV = 0.14 + idx * 0.05; }
          });
        } else if (pkt.fx === 'uw_dessert') {
          uwDessertUntil = Date.now() + 90000;
        } else if (pkt.fx === 'uw_biolum') {
          uwBiolumMode = Number(pkt.mode || 0) % 2;
        } else if (pkt.fx === 'ranch_hay') {
          ranchHayUntil = Date.now() + 9500;
          ranchHayTarget = { u: pkt.u ?? 0.5, v: pkt.v ?? 0.68 };
        } else if (pkt.fx === 'ranch_table') {
          ranchTableUntil = Date.now() + 90000;
        } else if (pkt.fx === 'bamboo_tea') {
          bambooTeaUntil = Date.now() + 90000;
        } else if (pkt.fx === 'bamboo_fireflies') {
          bambooFireflyBoostUntil = Date.now() + 14000;
        } else if (pkt.fx === 'bamboo_koi') {
          bambooKoiFeedUntil = Date.now() + 9000;
        } else if (pkt.fx === 'bamboo_chime') {
          bambooChimeStartedAt = performance.now();
        } else if (pkt.fx === 'igloo_aurora') {
          iglooAuroraBoostUntil = Date.now() + 18000;
        } else if (pkt.fx === 'igloo_bell') {
          iglooBellStartedAt = performance.now();
        } else if (pkt.fx === 'santa_gift') {
          santaGiftStartedAt = performance.now();
        } else if (pkt.fx === 'santa_tree') {
          santaTreeMode = Number(pkt.mode || 0) % 3;
        } else if (pkt.fx === 'perfume_aura') {
          perfumeAuraIdx = Number(pkt.idx || 0) % 4;
          perfumeAuraUntil = Date.now() + 60000;
        } else if (pkt.fx === 'perfume_ring') {
          perfumeRingStartedAt = performance.now();
        } else if (pkt.fx === 'karaoke_duet') {
          karaokeDuetUntil = Date.now() + 18000;
          karaokeScoreBannerUntil = Date.now() + 8500;
        } else if (pkt.fx === 'karaoke_disco') {
          karaokeDiscoMode = Number(pkt.mode || 0) % 3;
        } else if (pkt.fx === 'hangang_ramyun') {
          hangangRamyunUntil = Date.now() + 95000;
        } else if (pkt.fx === 'hangang_fountain') {
          hangangFountainOn = Boolean(pkt.active);
        } else if (pkt.fx === 'witch_patronus') {
          witchPatronusStartedAt = performance.now();
        } else if (pkt.fx === 'witch_orb') {
          witchOrbBanner = { text: pkt.text || '', expiresAt: Date.now() + 8500 };
        } else if (pkt.fx === 'witch_books') {
          witchBooksBoostUntil = Date.now() + 14000;
        } else if (pkt.fx === 'maldives_feed') {
          maldivesFeedUntil = Date.now() + 11000;
        } else if (pkt.fx === 'maldives_tray') {
          maldivesTrayUntil = Date.now() + 90000;
        } else if (pkt.fx === 'cruise_horn') {
          cruiseHornStartedAt = performance.now();
        } else if (pkt.fx === 'cruise_waltz') {
          cruiseWaltzUntil = Date.now() + 16000;
        } else if (pkt.fx === 'cruise_table') {
          cruiseTableUntil = Date.now() + 95000;
        } else if (pkt.fx === 'boat_sync' && pkt.boat) {
          Object.assign(coupleBoat, pkt.boat);
          renderVenueActionBarUI();
        } else if (pkt.fx === 'venice_bell') {
          veniceBellStartedAt = performance.now();
        } else if (pkt.fx === 'venice_serenade') {
          veniceSerenadeUntil = Date.now() + 18000;
        } else if (pkt.fx === 'venice_gelato') {
          veniceGelatoUntil = Date.now() + 90000;
        } else if (pkt.fx === 'fishing_cast') {
          fishingProg.angler = pkt.angler || 'girl';
          fishingProg.phase = 'waiting';
          fishingProg.bobberU = pkt.bobberU ?? 0.65;
          fishingProg.bobberV = pkt.bobberV ?? 0.61;
          fishingProg.nextPhaseAt = Date.now() + (pkt.waitMs || 2200);
          renderVenueActionBarUI();
        } else if (pkt.fx === 'fishing_catch') {
          const caught = FISH_SPECIES.find(f => f.id === pkt.fishId) || FISH_SPECIES[0];
          fishingProg.angler = pkt.angler || 'girl';
          fishingProg.phase = 'caught';
          fishingProg.lastCatch = caught;
          fishingProg.catchStartedAt = Date.now();
          fishingProg.nextPhaseAt = Date.now() + 3400;
          fishingProg.bobberU = pkt.bobberU ?? fishingProg.bobberU;
          fishingProg.bobberV = pkt.bobberV ?? fishingProg.bobberV;
          fishingProg.totalCaught = Math.max(fishingProg.totalCaught + 1, pkt.totalCaught || 1);
          fishingProg.dexSet.add(caught.id);
          renderVenueActionBarUI();
        } else if (pkt.fx === 'fishing_grill') {
          fishingGrillUntil = Date.now() + 95000;
        } else if (pkt.fx === 'fishing_fireflies') {
          fishingFireflyBoostUntil = Date.now() + 16000;
        } else if (pkt.fx === 'kart_mount' && pkt.role) {
          kartMounted[pkt.role] = Boolean(pkt.active);
          if (pkt.both) { kartMounted.girl = Boolean(pkt.active); kartMounted.boy = Boolean(pkt.active); }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'kart_race_start') {
          kartMounted.girl = true;
          kartMounted.boy = true;
          kartRace.active = true;
          kartRace.lap = 1;
          kartRace.cpIndex = 0;
          kartRace.startedAt = Date.now();
          kartRace.countdownUntil = Date.now() + 2100;
          renderVenueActionBarUI();
        } else if (pkt.fx === 'kart_race_finish') {
          kartRace.active = false;
          kartRace.lastFinishSec = pkt.sec || '';
          kartRace.finishBannerUntil = Date.now() + 9500;
          renderVenueActionBarUI();
        } else if (pkt.fx === 'cablecar_ride' && pkt.role) {
          cableCarRide[pkt.role] = Boolean(pkt.active);
          if (pkt.both) { cableCarRide.girl = Boolean(pkt.active); cableCarRide.boy = Boolean(pkt.active); }
          renderVenueActionBarUI();
        } else if (pkt.fx === 'cablecar_padlock' && pkt.label) {
          couplePadlocks.push({ label: pkt.label, ts: Date.now() });
          if (couplePadlocks.length > 14) couplePadlocks.shift();
          try { localStorage.setItem('couple_skywalk_padlocks_v25', JSON.stringify(couplePadlocks)); } catch (_) {}
          cablePadlockKeyArcAt = performance.now();
        } else if (pkt.fx === 'cooking_step') {
          cookingStage = Number(pkt.stage || 0);
          if (cookingStage === 2) cookingBakeStartedAt = performance.now();
          renderVenueActionBarUI();
        } else if (pkt.fx === 'pottery_step') {
          potteryStage = Number(pkt.stage || 0);
          if (potteryStage === 4) potteryKilnStartedAt = performance.now();
          renderVenueActionBarUI();
        } else if (pkt.fx === 'pottery_musicbox') {
          potteryMusicBoxUntil = Date.now() + 20000;
        } else if (pkt.fx === 'xmas_lighting') {
          xmasLightingStartedAt = performance.now();
          window.CoupleMusic?.selectTrack?.('xmas_carol');
          setTimeout(() => {
            if (currentVenue === 'xmastree') {
              spawnFireworkBurst(0.24, 0.15);
              spawnFireworkBurst(0.76, 0.15);
            }
          }, 3250);
        } else if (pkt.fx === 'xmas_palette') {
          xmasPaletteIdx = Number(pkt.idx || 0) % XMAS_LIGHT_PALETTES.length;
        } else if (pkt.fx === 'xmas_ornament_add' && pkt.orn) {
          const ovIdx = xmasOrnaments.findIndex(o => Math.hypot(o.u - pkt.orn.u, o.v - pkt.orn.v) < 0.022);
          if (ovIdx >= 0) xmasOrnaments.splice(ovIdx, 1);
          xmasOrnaments.push(pkt.orn);
          if (xmasOrnaments.length > 36) xmasOrnaments.shift();
          try { localStorage.setItem('couple_xmastree_ornaments_v26', JSON.stringify(xmasOrnaments)); } catch (_) {}
          playXmasHandbellNote(880);
        } else if (pkt.fx === 'xmas_sleigh_sync' && pkt.sleigh) {
          Object.assign(xmasSleigh, pkt.sleigh);
          renderVenueActionBarUI();
        } else if (pkt.fx === 'xmas_bell_ring') {
          ringXmasPavilionBell(Number(pkt.idx || 0), false);
        } else if (pkt.fx === 'xmas_carol_seq') {
          window.CoupleMusic?.selectTrack?.('xmas_carol');
          const seq = [[2, 0], [2, 240], [2, 480], [2, 920], [2, 1160], [2, 1400], [2, 1840], [4, 2080], [0, 2320], [1, 2560], [2, 2820]];
          seq.forEach(([bIdx, delay]) => {
            setTimeout(() => { if (currentVenue === 'xmastree') ringXmasPavilionBell(bIdx, false); }, delay);
          });
        } else if (pkt.fx === 'xmas_gift') {
          xmasGiftBanner = { title: pkt.title || '🎁 시크릿 선물', text: pkt.text || '', expiresAt: Date.now() + 9000, bornAt: performance.now() };
        } else if (pkt.fx === 'xmas_snowglobe') {
          xmasSnowglobeFlurryUntil = Date.now() + 18000;
        }
      }
    }
  };
})();
