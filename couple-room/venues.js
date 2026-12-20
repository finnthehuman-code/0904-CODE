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

  const FERRIS_HUB = { u: 0.171, v: 0.136 };
  const CAROUSEL_STAGE = { u: 0.500, v: 0.454, rxU: 0.088, ryV: 0.024 };
  const VIKING_PIVOT = { u: 0.152, v: 0.505 };
  const TEACUP_STAGE = { u: 0.742, v: 0.648, rxU: 0.064, ryV: 0.022 };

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
      desc: '물줄기가 솟구치는 분수대와 비둘기·파랑새 광장! 12곳의 데이트 명소로 이어지는 오픈월드 허브',
      tag: '오픈월드 광장 허브',
      img: 'assets/venue_plaza.jpg',
      isWide: true,
      defaultZoom: 1.46,
      charScale: 0.195,
      spawnGirl: { u: 0.46, v: 0.63 },
      spawnBoy:  { u: 0.54, v: 0.63 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.20, maxV: 0.94 },
      hotspots: [
        { id: 'portal_rink',      label: '⛸️ 겨울 스케이트장으로 입장',          hitU: 0.135, hitV: 0.355, hitR: 0.066, portalTo: 'rink',      badge: '⛸️ 스케이트장' },
        { id: 'portal_beach',     label: '🏖️ 노을빛 오션뷰 해변으로 이동',       hitU: 0.135, hitV: 0.505, hitR: 0.066, portalTo: 'beach',     badge: '🏖️ 노을 해변' },
        { id: 'portal_camping',   label: '⛺ 별빛 감성 글램핑 캠핑장 입장',      hitU: 0.145, hitV: 0.805, hitR: 0.068, portalTo: 'camping',   badge: '⛺ 별빛 글램핑' },
        { id: 'portal_amusement', label: '🎡 별빛 놀이동산으로 입장',            hitU: 0.195, hitV: 0.215, hitR: 0.068, portalTo: 'amusement', badge: '🎡 놀이동산' },
        { id: 'portal_zoo',       label: '🦁 사파리 & 힐링 동물원 입장',         hitU: 0.355, hitV: 0.230, hitR: 0.066, portalTo: 'zoo',       badge: '🦁 사파리 동물원' },
        { id: 'portal_park',      label: '🌳 벚꽃 호수공원으로 산책 가기',       hitU: 0.515, hitV: 0.190, hitR: 0.066, portalTo: 'park',      badge: '🌳 호수공원' },
        { id: 'portal_pool',      label: '🏊 트로피컬 리조트 수영장 입장',       hitU: 0.680, hitV: 0.205, hitR: 0.068, portalTo: 'pool',      badge: '🏊 리조트 수영장' },
        { id: 'portal_hotel',     label: '🏨 스카이뷰 호캉스 호텔 스위트 입장',   hitU: 0.825, hitV: 0.195, hitR: 0.068, portalTo: 'hotel',     badge: '🏨 스카이뷰 호텔' },
        { id: 'portal_aquarium',  label: '🐠 심해 아쿠아리움으로 입장',          hitU: 0.835, hitV: 0.335, hitR: 0.068, portalTo: 'aquarium',  badge: '🐠 아쿠아리움' },
        { id: 'portal_onsen',     label: '♨️ 별빛 노천 온천 료칸으로 입장',      hitU: 0.845, hitV: 0.465, hitR: 0.068, portalTo: 'onsen',     badge: '♨️ 노천 온천' },
        { id: 'portal_cafe',      label: '☕ 감성 테라스 카페로 들어가기',        hitU: 0.845, hitV: 0.615, hitR: 0.068, portalTo: 'cafe',      badge: '☕ 감성 카페' },
        { id: 'portal_boardcafe', label: '🎲 보드게임 카페로 들어가기',           hitU: 0.855, hitV: 0.785, hitR: 0.070, portalTo: 'boardcafe', badge: '🎲 보드게임 카페' },
        { id: 'portal_home',      label: '🏠 우리 방으로 돌아가기',              hitU: 0.500, hitV: 0.915, hitR: 0.075, portalTo: 'home',      badge: '🏠 우리 방 귀가' },
        { id: 'plaza_fountain',   label: '🪙 분수대에 행운의 동전 던지기',       hitU: 0.500, hitV: 0.435, hitR: 0.088, walkU: 0.500, walkV: 0.555, action: 'wish_coin' },
        { id: 'plaza_crepe',      label: '🍓 핑크 푸드트럭 딸기 크레페',         hitU: 0.145, hitV: 0.650, hitR: 0.072, walkU: 0.215, walkV: 0.690, action: 'crepe' },
        { id: 'plaza_photo',      label: '📸 LOVE 하트 포토존 인생네컷',         hitU: 0.662, hitV: 0.320, hitR: 0.068, walkU: 0.662, walkV: 0.385, action: 'photobooth' },
        { id: 'plaza_bench_l',    label: '🪑 광장 왼쪽 나무 벤치 앉기',          hitU: 0.342, hitV: 0.365, hitR: 0.055, seats: [{ u: 0.326, v: 0.376, pose: 'sit_chair' }, { u: 0.360, v: 0.366, pose: 'sit_chair' }] },
        { id: 'plaza_bench_r',    label: '🪑 광장 오른쪽 벤치 앉기',             hitU: 0.678, hitV: 0.585, hitR: 0.055, seats: [{ u: 0.662, v: 0.582, pose: 'sit_chair' }, { u: 0.695, v: 0.598, pose: 'sit_chair' }] }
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
        { id: 'aqua_dive_ladder', label: '🤿 잠수경 끼고 수조 속으로 다이빙 입수!', hitU: 0.145, hitV: 0.655, hitR: 0.070, action: 'toggle_tank_dive' },
        { id: 'aqua_bench_l',     label: '🪑 왼쪽 수조 관람 벤치 앉기',             hitU: 0.400, hitV: 0.668, hitR: 0.068, seats: [{ u: 0.368, v: 0.675, pose: 'sit_chair' }, { u: 0.432, v: 0.665, pose: 'sit_chair' }] },
        { id: 'aqua_bench_r',     label: '🪑 오른쪽 수조 관람 벤치 앉기',           hitU: 0.740, hitV: 0.625, hitR: 0.065, seats: [{ u: 0.712, v: 0.630, pose: 'sit_chair' }, { u: 0.766, v: 0.624, pose: 'sit_chair' }] }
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
        { id: 'amuse_wheel',    label: '🎡 별빛 대관람차 하트 캐빈 탑승하기!',   hitU: 0.175, hitV: 0.340, hitR: 0.105, walkU: 0.210, walkV: 0.515, action: 'ferris_ride' },
        { id: 'amuse_viking',   label: '🏴‍☠️ 스릴 만점 바이킹 함선 탑승하기!',   hitU: 0.152, hitV: 0.655, hitR: 0.095, walkU: 0.250, walkV: 0.735, action: 'viking_ride' },
        { id: 'amuse_carousel', label: '🎠 황금 오르골 회전목마 탑승하기!',      hitU: 0.500, hitV: 0.415, hitR: 0.110, walkU: 0.500, walkV: 0.560, action: 'carousel_ride' },
        { id: 'amuse_teacup',   label: '☕ 딸기 포슬린 회전찻잔 탑승하기!',      hitU: 0.742, hitV: 0.648, hitR: 0.092, walkU: 0.660, walkV: 0.695, action: 'teacup_ride' },
        { id: 'amuse_balloon',  label: '🎈 로맨틱 하늘 열기구 탑승하기!',        hitU: 0.760, hitV: 0.180, hitR: 0.095, walkU: 0.760, walkV: 0.520, action: 'sky_balloon_ride' },
        { id: 'amuse_churro',   label: '🎈 손풍선 달기 (부유 점프!) & 츄러스',   hitU: 0.835, hitV: 0.390, hitR: 0.080, walkU: 0.795, walkV: 0.520, action: 'balloon_churro' },
        { id: 'amuse_bench',    label: '🪑 가로등 나무 벤치 앉기',               hitU: 0.875, hitV: 0.790, hitR: 0.065, seats: [{ u: 0.855, v: 0.782, pose: 'sit_chair' }, { u: 0.895, v: 0.805, pose: 'sit_chair' }] }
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
        { id: 'zoo_bench_tl', label: '🪑 사바나 전망 나무 벤치 앉기', hitU: 0.175, hitV: 0.628, hitR: 0.062, seats: [{ u: 0.150, v: 0.642, pose: 'sit_chair' }, { u: 0.202, v: 0.648, pose: 'sit_chair' }] },
        { id: 'zoo_bench_bl', label: '🪑 꽃밭 산책로 벤치 앉기',      hitU: 0.190, hitV: 0.838, hitR: 0.065, seats: [{ u: 0.165, v: 0.835, pose: 'sit_chair' }, { u: 0.218, v: 0.850, pose: 'sit_chair' }] },
        { id: 'zoo_bench_r',  label: '🪑 폭포 라군 전망 벤치 앉기',   hitU: 0.772, hitV: 0.818, hitR: 0.068, seats: [{ u: 0.742, v: 0.816, pose: 'sit_chair' }, { u: 0.802, v: 0.826, pose: 'sit_chair' }] }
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
      spawnGirl: { u: 0.43, v: 0.76 },
      spawnBoy:  { u: 0.53, v: 0.76 },
      bounds: { minU: 0.12, maxU: 0.84, minV: 0.61, maxV: 0.94 },
      hotspots: [
        { id: 'hotel_jacuzzi', label: '🛁 야경 장미꽃잎 자쿠지 스파 입욕하기!', hitU: 0.208, hitV: 0.545, hitR: 0.105, action: 'toggle_jacuzzi' },
        { id: 'hotel_bed',     label: '🛏️ 킹사이즈 호텔 침대에 앉기',          hitU: 0.625, hitV: 0.510, hitR: 0.112, seats: [{ u: 0.585, v: 0.525, pose: 'sit_bed_1' }, { u: 0.662, v: 0.540, pose: 'sit_bed_2' }] },
        { id: 'hotel_dining',  label: '🥂 캔들라이트 라운지 체어 착석',         hitU: 0.895, hitV: 0.745, hitR: 0.095, seats: [{ u: 0.935, v: 0.678, pose: 'sit_chair' }, { u: 0.908, v: 0.865, pose: 'sit_chair' }] }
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
      spawnGirl: { u: 0.44, v: 0.87 },
      spawnBoy:  { u: 0.56, v: 0.87 },
      bounds: { minU: 0.08, maxU: 0.92, minV: 0.44, maxV: 0.94 },
      hotspots: [
        { id: 'pool_slide',   label: '🛝 핑크 워터슬라이드 타고 풍덩 입수!', hitU: 0.695, hitV: 0.475, hitR: 0.082, action: 'pool_waterslide' },
        { id: 'pool_sunbeds', label: '🏖️ 파라솔 스트라이프 썬베드 휴식',     hitU: 0.155, hitV: 0.555, hitR: 0.085, seats: [{ u: 0.178, v: 0.525, pose: 'sit_bed_1' }, { u: 0.122, v: 0.592, pose: 'sit_bed_2' }] },
        { id: 'pool_tikibar', label: '🍹 트로피컬 티키바 생과일 칵테일 주문', hitU: 0.848, hitV: 0.545, hitR: 0.085, walkU: 0.815, walkV: 0.625, action: 'pool_cocktail' }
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
      desc: '오리 가족이 헤엄치는 반짝이는 호수에 먹이를 던져주고, 벚꽃 산책로를 손잡고 걸어요',
      tag: '오리 호수 & 넓은 산책로',
      img: 'assets/venue_park.jpg',
      isWide: true,
      defaultZoom: 1.50,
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
        { id: 'bc_shelf',   label: '📚 보드게임 골라 바로 시작하기',     hitU: 0.385, hitV: 0.350, hitR: 0.085, walkU: 0.400, walkV: 0.510, action: 'open_boardgames' },
        { id: 'bc_counter', label: '🥤 에이드 & 나초 스낵 주문',          hitU: 0.645, hitV: 0.415, hitR: 0.070, walkU: 0.635, walkV: 0.515, action: 'order_snack' },
        { id: 'bc_table_l', label: '🪑 왼쪽 보드게임 테이블 마주 앉기',   hitU: 0.252, hitV: 0.645, hitR: 0.088, seats: [{ u: 0.155, v: 0.652, pose: 'sit_chair' }, { u: 0.345, v: 0.665, pose: 'sit_chair' }] },
        { id: 'bc_table_r', label: '🪑 오른쪽 보드게임 테이블 마주 앉기', hitU: 0.748, hitV: 0.645, hitR: 0.088, seats: [{ u: 0.652, v: 0.665, pose: 'sit_chair' }, { u: 0.842, v: 0.652, pose: 'sit_chair' }] }
      ],
      quickActions: [
        { id: 'open_boardgames', label: '🎮 6종 보드·미니게임' },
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
      spawnGirl: { u: 0.43, v: 0.74 },
      spawnBoy:  { u: 0.52, v: 0.74 },
      bounds: { minU: 0.06, maxU: 0.94, minV: 0.34, maxV: 0.93 },
      hotspots: [
        { id: 'beach_sunbeds', label: '🏖️ 파라솔 스트라이프 해변 썬베드 휴식', hitU: 0.205, hitV: 0.705, hitR: 0.095, seats: [{ u: 0.155, v: 0.735, pose: 'sit_bed_1' }, { u: 0.252, v: 0.678, pose: 'sit_bed_2' }] },
        { id: 'beach_bonfire', label: '🔥 해변 통나무 모닥불 불멍 & 마시멜로', hitU: 0.680, hitV: 0.675, hitR: 0.095, seats: [{ u: 0.625, v: 0.635, pose: 'sit_chair' }, { u: 0.748, v: 0.635, pose: 'sit_chair' }] },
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
        { id: 'onsen_bath',   label: '♨️ 천연 암석 노천 온천탕 입욕하기!', hitU: 0.245, hitV: 0.665, hitR: 0.115, action: 'toggle_onsen_bath' },
        { id: 'onsen_bench',  label: '🪣 편백나무 노천탕 벤치에 걸터앉기', hitU: 0.355, hitV: 0.785, hitR: 0.075, seats: [{ u: 0.325, v: 0.785, pose: 'sit_chair' }, { u: 0.388, v: 0.758, pose: 'sit_chair' }] },
        { id: 'onsen_tatami', label: '🍵 료칸 다다미 다실 방석에 마주 앉기', hitU: 0.885, hitV: 0.575, hitR: 0.095, seats: [{ u: 0.842, v: 0.558, pose: 'sit_bed_1' }, { u: 0.932, v: 0.598, pose: 'sit_bed_2' }] }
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
      spawnGirl: { u: 0.44, v: 0.76 },
      spawnBoy:  { u: 0.53, v: 0.78 },
      bounds: { minU: 0.14, maxU: 0.92, minV: 0.46, maxV: 0.93 },
      hotspots: [
        { id: 'camp_dome',      label: '⛺ 포근한 돔 글램핑 텐트 러그에 앉기', hitU: 0.258, hitV: 0.515, hitR: 0.095, seats: [{ u: 0.232, v: 0.508, pose: 'sit_bed_1' }, { u: 0.285, v: 0.518, pose: 'sit_bed_2' }] },
        { id: 'camp_firepit',   label: '🔥 모닥불 캠핑 체어에 앉아 불멍하기',  hitU: 0.580, hitV: 0.685, hitR: 0.105, seats: [{ u: 0.520, v: 0.640, pose: 'sit_chair' }, { u: 0.662, v: 0.688, pose: 'sit_chair' }] },
        { id: 'camp_bbq',       label: '🍖 캠핑 바비큐 테이블 요리 파티!',     hitU: 0.655, hitV: 0.512, hitR: 0.078, walkU: 0.635, walkV: 0.555, action: 'camp_bbq_party' },
        { id: 'camp_telescope', label: '🔭 천체망원경으로 은하수 유성우 관측!', hitU: 0.845, hitV: 0.475, hitR: 0.088, walkU: 0.810, walkV: 0.555, action: 'camp_meteor_shower' }
      ],
      quickActions: [
        { id: 'camp_marshmallow',   label: '🔥 불멍 & 마시멜로' },
        { id: 'camp_bbq_party',     label: '🍖 바비큐 파티' },
        { id: 'camp_meteor_shower', label: '🌠 은하수 유성우!' },
        { id: 'photobooth',         label: '📸 글램핑 인생네컷' }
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

  // Lake Park Ducks & Swan Couple
  let parkDucks = { u: 0.68, v: 0.16, targetU: 0.56, targetV: 0.15, dir: -1 };
  let parkSwans = { u: 0.82, v: 0.12, targetU: 0.72, targetV: 0.13, dir: -1 };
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
    Object.values(VENUE_DEFS).forEach(v => { if (v.img) getImg(v.img); });
    [
      'assets/fish_whaleshark.png', 'assets/fish_mantaray.png', 'assets/fish_turtle.png',
      'assets/fish_jellyfish.png', 'assets/fish_clown.png', 'assets/fish_tang.png',
      'assets/fish_dolphin.png', 'assets/fish_shark.png', 'assets/fish_penguin.png',
      'assets/fish_seahorse.png', 'assets/fish_octopus.png', 'assets/fish_angelfish.png',
      'assets/ride_horse_white.png', 'assets/ride_horse_pink.png', 'assets/ride_ferris_cabin.png',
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
      flying: false, flyTimer: 0, vu: 0, vv: 0,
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
    let minV = def.bounds.minV;
    // In Zoo, the stone promenade curves gently down on the right side in front of the wooden fence
    if (id === 'zoo') {
      minV = Math.max(0.63, 0.63 + Math.max(0, u - 0.40) * 0.24);
    }
    return {
      u: Math.max(def.bounds.minU, Math.min(def.bounds.maxU, u)),
      v: Math.max(minV, Math.min(def.bounds.maxV, v))
    };
  }

  function getThemeRideActiveType(role) {
    const r = activeThemeRide[role];
    if (!r || !r.type || Date.now() >= r.until) return '';
    return r.type;
  }

  // Returns { u, v, ride, label } when a character is rendered INSIDE a theme-park ride OR underwater inside the Aquarium tank!
  function getCharacterRideOverrideUV(role) {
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

    if (currentVenue !== 'amusement') return null;
    const rType = getThemeRideActiveType(role);
    if (!rType) return null;

    if (rType === 'ferris') {
      const R_u = 0.084;
      const R_v = 0.084 * (16 / 9);
      return {
        u: FERRIS_HUB.u + Math.cos(ferrisAngle) * R_u,
        v: FERRIS_HUB.v + Math.sin(ferrisAngle) * R_v + 0.035,
        ride: 'ferris',
        label: '· 🎡 대관람차 탑승'
      };
    }
    if (rType === 'carousel') {
      const horseIdx = role === 'girl' ? 0 : 1;
      const theta = carouselAngle + horseIdx * (Math.PI / 3);
      return {
        u: CAROUSEL_STAGE.u + Math.cos(theta) * CAROUSEL_STAGE.rxU,
        v: CAROUSEL_STAGE.v + Math.sin(theta) * CAROUSEL_STAGE.ryV - 0.03 + Math.sin(carouselAngle * 3 + horseIdx * 1.4) * 0.016,
        ride: 'carousel',
        label: '· 🎠 회전목마 탑승'
      };
    }
    if (rType === 'viking') {
      const armU = 0.095;
      const armV = 0.145;
      return {
        u: VIKING_PIVOT.u - Math.sin(vikingAngle) * armU,
        v: VIKING_PIVOT.v + Math.cos(vikingAngle) * armV,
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
  function ensureAmbientMotifs() {
    const needed = (currentVenue === 'park' || currentVenue === 'onsen' || currentVenue === 'rink' || currentVenue === 'aquarium') ? 26 : 0;
    while (ambientMotifs.length < needed) {
      ambientMotifs.push({
        u: Math.random(),
        v: Math.random(),
        speedV: (0.024 + Math.random() * 0.034) * (currentVenue === 'aquarium' ? -1 : 1),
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
    vikingAngle = Math.sin(wallSec * 1.85) * 0.72; // Thrilling ±41° pendulum!
    teacupAngle = (wallSec * 1.35) % (Math.PI * 2);
    skyBalloonPos.u = 0.58 + Math.sin(wallSec * 0.16) * 0.24;
    skyBalloonPos.v = 0.13 + Math.cos(wallSec * 0.34) * 0.022;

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
        jl.u = jl.baseU + Math.sin(wallSec * 0.55 + jl.phase) * 0.032;
        jl.v = 0.28 + Math.cos(wallSec * 0.72 + jl.phase) * 0.13;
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

    // 2. Safari & Healing Zoo Living Animals Simulation!
    if (currentVenue === 'zoo') {
      const now = Date.now();
      const g = zooState.giraffe;
      if (now < g.feedUntil) {
        g.u += (0.19 - g.u) * 2.2 * dtSec;
        g.v += (0.52 - g.v) * 2.2 * dtSec;
      } else {
        g.u += g.dir * 0.018 * dtSec;
        g.v += (0.46 - g.v) * 1.2 * dtSec;
        if (g.u > 0.25) g.dir = -1;
        if (g.u < 0.11) g.dir = 1;
      }

      const el = zooState.elephant;
      if (now < el.feedUntil) {
        el.u += (0.29 - el.u) * 2.2 * dtSec;
        el.v += (0.53 - el.v) * 2.2 * dtSec;
      } else {
        el.u += el.dir * 0.022 * dtSec;
        el.v += (0.48 - el.v) * 1.2 * dtSec;
        if (el.u > 0.34) el.dir = -1;
        if (el.u < 0.23) el.dir = 1;
      }

      zooState.penguins.forEach((pg, idx) => {
        pg.u += pg.dir * (0.025 + idx * 0.005) * dtSec;
        if (pg.u > 0.815) pg.dir = -1;
        if (pg.u < 0.725) pg.dir = 1;
        if (pg.hop > 0) pg.hop = Math.max(0, pg.hop - dtSec * 2.8);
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
              dv.flyTimer = 2.6;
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

    // 4. Lake Park Illustrated Swan Couple & Mallard Duck Family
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
      lakeRipples = lakeRipples.filter(r => nowMs - r.bornAt < 1600);
    }

    // 4B. Camping Milky Way Ambient Shooting Stars
    if (currentVenue === 'camping') {
      if (Math.random() < dtSec * 0.32 && campShootingStars.length < 8) {
        campShootingStars.push({
          u0: 0.38 + Math.random() * 0.46,
          v0: 0.03 + Math.random() * 0.14,
          du: -(0.16 + Math.random() * 0.14),
          dv: 0.09 + Math.random() * 0.08,
          bornAt: nowMs,
          duration: 850 + Math.random() * 450
        });
      }
      campShootingStars = campShootingStars.filter(s => nowMs - s.bornAt < s.duration);
    }

    // 5. Ice Rink Blade Trails & Star Relay
    if (currentVenue === 'rink' && chars) {
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom) return;
        const prev = lastTrailPos[role];
        const dist = Math.hypot(ch.u - prev.u, ch.v - prev.v);
        if (dist > 0.008 && dist < 0.15) {
          const boosted = isRoleSpeedBoosted(role);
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
  // STUDIO-GRADE ILLUSTRATED RIDE & ECOSYSTEM RENDERERS
  // ==========================================================================
  function drawRiderPortraitInBox(ctx, role, cx, cy, targetH) {
    const ch = bridge?.getCharacters?.()?.[role];
    const rImg = ch?.animalForm
      ? bridge?.getAnimalImg?.(role, 'idle')
      : bridge?.getCharImg?.(role, 'emote_love');
    if (!isImgReady(rImg)) return;
    const dh = ch?.animalForm ? targetH * 0.80 : targetH;
    const dw = dh * (rImg.naturalWidth / rImg.naturalHeight);
    ctx.drawImage(rImg, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
  }

  function drawRotatingFerrisWheel(ctx, roomRect, nowMs) {
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const hub = uv2s(FERRIS_HUB.u, FERRIS_HUB.v);
    const groundL = uv2s(FERRIS_HUB.u - 0.058, 0.345);
    const groundR = uv2s(FERRIS_HUB.u + 0.058, 0.345);
    const R = roomRect.w * 0.084;
    const cabImg = getImg('assets/ride_ferris_cabin.png');
    const numCabins = 8;

    ctx.save();

    // Warm twilight wheel aura
    const glow = ctx.createRadialGradient(hub.x, hub.y, R * 0.1, hub.x, hub.y, R * 1.32);
    glow.addColorStop(0, 'rgba(244, 114, 182, 0.28)');
    glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.12)');
    glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R * 1.32, 0, Math.PI * 2); ctx.fill();

    // Rear Victorian A-Frame Support Tower Anchored to Boarding Deck!
    ctx.fillStyle = 'rgba(74, 50, 58, 0.24)';
    ctx.beginPath();
    ctx.ellipse((groundL.x + groundR.x) * 0.5, groundL.y + 4, roomRect.w * 0.072, roomRect.h * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#523640';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(4.5, roomRect.w * 0.0048);
    ctx.beginPath();
    ctx.moveTo(groundL.x + 7, groundL.y - 4); ctx.lineTo(hub.x, hub.y);
    ctx.moveTo(groundR.x - 7, groundR.y - 4); ctx.lineTo(hub.x, hub.y);
    ctx.stroke();

    // Counter-Rotating Inner Star Filigree Ring (adds real mechanical depth!)
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R * 0.44, 0, Math.PI * 2); ctx.stroke();
    for (let s = 0; s < 8; s++) {
      const sa = -ferrisAngle * 1.5 + (s * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(hub.x + Math.cos(sa) * R * 0.18, hub.y + Math.sin(sa) * R * 0.18);
      ctx.lineTo(hub.x + Math.cos(sa + 0.38) * R * 0.44, hub.y + Math.sin(sa + 0.38) * R * 0.44);
      ctx.stroke();
    }

    // Ornate Double Victorian Truss Rim
    ctx.strokeStyle = '#5c3d46';
    ctx.lineWidth = Math.max(4.2, roomRect.w * 0.0052);
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = Math.max(2.4, roomRect.w * 0.003);
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = Math.max(1.8, roomRect.w * 0.0022);
    ctx.beginPath(); ctx.arc(hub.x, hub.y, R * 0.72, 0, Math.PI * 2); ctx.stroke();

    // Truss cross-bracing + 16 spokes + sequential chasing rainbow-gold Edison bulbs
    const ledPalette = ['#fef08a', '#f9a8d4', '#7dd3fc', '#c4b5fd'];
    for (let i = 0; i < 16; i++) {
      const a1 = ferrisAngle + (i * Math.PI * 2) / 16;
      const a2 = ferrisAngle + ((i + 1) * Math.PI * 2) / 16;
      const ox = hub.x + Math.cos(a1) * R, oy = hub.y + Math.sin(a1) * R;
      const ix = hub.x + Math.cos(a2) * (R * 0.72), iy = hub.y + Math.sin(a2) * (R * 0.72);

      ctx.strokeStyle = 'rgba(253, 230, 138, 0.58)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(ox, oy); ctx.lineTo(ix, iy);
      ctx.moveTo(hub.x, hub.y); ctx.lineTo(ox, oy);
      ctx.stroke();

      const chaseIdx = (i + Math.floor(nowMs * 0.006)) % 4;
      const pulse = (Math.sin(nowMs * 0.008 - i * 0.55) + 1) * 0.5;
      ctx.fillStyle = ledPalette[chaseIdx];
      ctx.beginPath();
      ctx.arc(ox, oy, 2.3 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8 Real Illustrated Heart Gondola Cabins with Gravity-Damped Pendulum Physics!
    const cabW = Math.max(28, roomRect.w * 0.036);
    const cabH = isImgReady(cabImg) ? cabW * (cabImg.naturalHeight / cabImg.naturalWidth) : cabW * 1.15;
    const girlRiding = getThemeRideActiveType('girl') === 'ferris';
    const boyRiding = getThemeRideActiveType('boy') === 'ferris';

    for (let i = 0; i < numCabins; i++) {
      const a = ferrisAngle + (i * Math.PI * 2) / numCabins;
      const px = hub.x + Math.cos(a) * R;
      const py = hub.y + Math.sin(a) * R;
      const tilt = Math.sin(nowMs * 0.0026 + i * 1.1) * 0.055;
      const isVip = i === 0 && (girlRiding || boyRiding);

      if (isImgReady(cabImg)) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);

        // Cabin hanger bracket
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, cabH * 0.14); ctx.stroke();

        const cy = cabH * 0.44;
        if (isVip) {
          ctx.save();
          ctx.fillStyle = '#fff1f5';
          ctx.beginPath();
          ctx.roundRect(-cabW * 0.36, cy - cabH * 0.25, cabW * 0.72, cabH * 0.38, 5);
          ctx.fill();
          ctx.clip();
          if (girlRiding) {
            drawRiderPortraitInBox(ctx, 'girl', -(boyRiding ? cabW * 0.16 : 0), cy - cabH * 0.02, cabH * 0.62);
          }
          if (boyRiding) {
            drawRiderPortraitInBox(ctx, 'boy', (girlRiding ? cabW * 0.16 : 0), cy - cabH * 0.02, cabH * 0.62);
          }
          ctx.restore();
        }

        ctx.drawImage(cabImg, -cabW * 0.5, cy - cabH * 0.48, cabW, cabH);

        if (isVip) {
          ctx.font = `${Math.round(cabW * 0.38)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('💗', 0, cy - cabH * 0.56);
        }
        ctx.restore();
      }
    }

    // Front Victorian A-Frame Legs & Central Golden Hub Medallion
    ctx.strokeStyle = '#4a3238';
    ctx.lineWidth = Math.max(5.5, roomRect.w * 0.0058);
    ctx.beginPath();
    ctx.moveTo(groundL.x, groundL.y); ctx.lineTo(hub.x, hub.y);
    ctx.moveTo(groundR.x, groundR.y); ctx.lineTo(hub.x, hub.y);
    ctx.stroke();
    ctx.strokeStyle = '#f4a4b8';
    ctx.lineWidth = Math.max(2.6, roomRect.w * 0.0028);
    ctx.beginPath();
    ctx.moveTo(groundL.x, groundL.y); ctx.lineTo(hub.x, hub.y);
    ctx.moveTo(groundR.x, groundR.y); ctx.lineTo(hub.x, hub.y);
    ctx.stroke();

    ctx.fillStyle = '#f4a4b8';
    ctx.strokeStyle = '#4a3540';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, Math.max(8, roomRect.w * 0.010), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(hub.x, hub.y, Math.max(3.5, roomRect.w * 0.0042), 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawAnimatedCarousel(ctx, roomRect) {
    const horseWhite = getImg('assets/ride_horse_white.png');
    const horsePink = getImg('assets/ride_horse_pink.png');
    if (!isImgReady(horseWhite) && !isImgReady(horsePink)) return;

    const nowMs = performance.now();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const center = uv2s(CAROUSEL_STAGE.u, CAROUSEL_STAGE.v);
    const rx = roomRect.w * CAROUSEL_STAGE.rxU;
    const ry = roomRect.h * CAROUSEL_STAGE.ryV;
    const roofBottomY = roomRect.y + 0.295 * roomRect.h;

    ctx.save();
    // 1. Rotating Golden Carousel Turntable Deck Rim & Canopy Twinkle Bulbs!
    for (let b = 0; b < 10; b++) {
      const ba = carouselAngle + (b * Math.PI * 2) / 10;
      const bx = center.x + Math.cos(ba) * rx * 1.15;
      const by = center.y + Math.sin(ba) * ry * 1.18 + 6;
      const tw = (Math.sin(nowMs * 0.009 + b) + 1) * 0.5;
      ctx.fillStyle = tw > 0.4 ? '#fef08a' : '#f9a8d4';
      ctx.beginPath(); ctx.arc(bx, by, 2.0 + tw * 1.2, 0, Math.PI * 2); ctx.fill();
    }
    for (let c = 0; c < 9; c++) {
      const cu = 0.405 + c * 0.0235;
      const cp = uv2s(cu, 0.294 + Math.sin((c / 8) * Math.PI) * 0.008);
      const tw = (Math.sin(nowMs * 0.007 + c * 0.9) + 1) * 0.5;
      ctx.fillStyle = tw > 0.45 ? '#fde047' : '#fbcfe8';
      ctx.beginPath(); ctx.arc(cp.x, cp.y, 2.1 + tw * 1.2, 0, Math.PI * 2); ctx.fill();
    }

    const horses = [];
    for (let k = 0; k < 6; k++) {
      const theta = carouselAngle + (k * Math.PI * 2) / 6;
      const bobPhase = carouselAngle * 3 + k * 1.4;
      horses.push({
        idx: k,
        theta,
        depth: Math.sin(theta),
        x: center.x + Math.cos(theta) * rx,
        floorY: center.y + Math.sin(theta) * ry,
        bob: Math.sin(bobPhase) * (roomRect.h * 0.017),
        pitch: Math.cos(bobPhase) * 0.065
      });
    }
    horses.sort((a, b) => a.depth - b.depth);

    const riders = {
      0: getThemeRideActiveType('girl') === 'carousel' ? 'girl' : '',
      1: getThemeRideActiveType('boy') === 'carousel' ? 'boy' : ''
    };

    const pillarLeft = roomRect.x + 0.465 * roomRect.w;
    const pillarRight = roomRect.x + 0.535 * roomRect.w;

    horses.forEach(h => {
      const scale = 0.84 + (h.depth + 1) * 0.13;
      const hy = h.floorY - roomRect.h * 0.052 + h.bob;
      const sprite = (h.idx % 2 === 0 ? horseWhite : horsePink) || horseWhite;
      const hw = roomRect.w * 0.064 * scale;
      const hh = hw * (sprite.naturalHeight / sprite.naturalWidth);

      ctx.save();
      if (h.depth < -0.15) {
        ctx.beginPath();
        ctx.rect(0, 0, pillarLeft, window.innerHeight);
        ctx.rect(pillarRight, 0, window.innerWidth - pillarRight, window.innerHeight);
        ctx.clip();
      }

      // Spiraling Golden Brass Pole connecting pavilion ceiling & floor!
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = Math.max(2.2, 3.0 * scale);
      ctx.beginPath(); ctx.moveTo(h.x, roofBottomY); ctx.lineTo(h.x, h.floorY + 3); ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = Math.max(1.0, 1.3 * scale);
      ctx.beginPath(); ctx.moveTo(h.x - 0.8, roofBottomY); ctx.lineTo(h.x - 0.8, h.floorY + 3); ctx.stroke();

      // Warm floor shadow on wooden carousel deck
      ctx.fillStyle = 'rgba(120, 53, 15, 0.20)';
      ctx.beginPath(); ctx.ellipse(h.x, h.floorY + 3, hw * 0.34, hw * 0.10, 0, 0, Math.PI * 2); ctx.fill();

      // Tangent direction: front half (sin(theta) > 0) moves LEFT (flip=1), back half moves RIGHT (flip=-1)!
      const flip = h.depth >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(h.x, hy);
      ctx.scale(flip, 1);
      ctx.rotate(h.pitch);
      ctx.drawImage(sprite, -hw * 0.5, -hh * 0.5, hw, hh);
      ctx.restore();

      // Draw riding character seated naturally in 3/4 side-saddle (`sit`) facing horse travel direction!
      const riderRole = riders[h.idx];
      if (riderRole) {
        const ch = bridge?.getCharacters?.()?.[riderRole];
        const rImg = ch?.animalForm
          ? bridge?.getAnimalImg?.(riderRole, 'idle')
          : bridge?.getCharImg?.(riderRole, 'sit');
        if (isImgReady(rImg)) {
          const rh = roomRect.h * (ch?.animalForm ? 0.088 : 0.138) * scale;
          const rw = rh * (rImg.naturalWidth / rImg.naturalHeight);
          ctx.save();
          ctx.translate(h.x + flip * hw * 0.04, hy + hh * 0.10);
          ctx.scale(flip, 1);
          ctx.rotate(h.pitch * 0.7);
          ctx.drawImage(rImg, -rw * 0.5, -rh * 0.90, rw, rh);
          ctx.restore();
        }
      }

      ctx.restore();
    });

    // Floating Waltz Music Notes around Carousel Pavilion!
    ctx.font = `${Math.round(roomRect.h * 0.022)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = 'center';
    for (let m = 0; m < 2; m++) {
      const mp = ((nowMs * 0.00045 + m * 0.5) % 1);
      const mx = center.x + (m === 0 ? -rx * 0.95 : rx * 0.95) + Math.sin(mp * 6) * 8;
      const my = roofBottomY + 18 - mp * 28;
      ctx.globalAlpha = Math.sin(mp * Math.PI) * 0.85;
      ctx.fillText(m === 0 ? '🎵' : '🎶', mx, my);
    }
    ctx.restore();
  }

  function drawSwingingVikingRide(ctx, roomRect) {
    const shipImg = getImg('assets/ride_viking_ship.png');
    if (!isImgReady(shipImg)) return;

    const nowMs = performance.now();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const pivot = uv2s(VIKING_PIVOT.u, VIKING_PIVOT.v);
    const baseL = uv2s(VIKING_PIVOT.u - 0.068, 0.728);
    const baseR = uv2s(VIKING_PIVOT.u + 0.068, 0.728);
    const armLen = roomRect.h * 0.155;

    ctx.save();

    // High-Speed Pendulum Wind-Whoosh Slipstream Arcs!
    const swingIntensity = Math.min(1, Math.abs(Math.cos(Date.now() / 1000 * 1.85)));
    if (swingIntensity > 0.35) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(swingIntensity * 0.32).toFixed(2)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, armLen * 1.04, Math.PI * 0.5 - vikingAngle - 0.28, Math.PI * 0.5 - vikingAngle + 0.28);
      ctx.stroke();
    }

    // Back A-frame support beam & warm wooden boarding deck
    ctx.fillStyle = 'rgba(30, 20, 35, 0.20)';
    ctx.beginPath();
    ctx.ellipse((baseL.x + baseR.x) * 0.5, baseL.y + 4, roomRect.w * 0.082, roomRect.h * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4a3238';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(6, roomRect.w * 0.0065);
    ctx.beginPath();
    ctx.moveTo(baseL.x + 8, baseL.y - 6); ctx.lineTo(pivot.x, pivot.y);
    ctx.moveTo(baseR.x - 8, baseR.y - 6); ctx.lineTo(pivot.x, pivot.y);
    ctx.stroke();

    // Rotating Pendulum Arm + Illustrated Wooden Dragon Viking Ship!
    ctx.save();
    ctx.translate(pivot.x, pivot.y);
    ctx.rotate(vikingAngle);

    const shipW = roomRect.w * 0.145;
    const shipH = shipW * (shipImg.naturalHeight / shipImg.naturalWidth);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = Math.max(3, roomRect.w * 0.0032);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-shipW * 0.22, armLen);
    ctx.moveTo(0, 0); ctx.lineTo(shipW * 0.22, armLen);
    ctx.stroke();

    const girlViking = getThemeRideActiveType('girl') === 'viking';
    const boyViking = getThemeRideActiveType('boy') === 'viking';
    if (girlViking) {
      drawRiderPortraitInBox(ctx, 'girl', -shipW * 0.06, armLen - shipH * 0.18, shipH * 0.68);
    }
    if (boyViking) {
      drawRiderPortraitInBox(ctx, 'boy', shipW * 0.10, armLen - shipH * 0.20, shipH * 0.68);
    }

    ctx.drawImage(shipImg, -shipW * 0.5, armLen - shipH * 0.52, shipW, shipH);
    ctx.restore();

    // Front A-frame cel-shaded rose-timber legs + Glowing Carnival String Bulbs!
    ctx.strokeStyle = '#4a3238';
    ctx.lineWidth = Math.max(7, roomRect.w * 0.0075);
    ctx.beginPath();
    ctx.moveTo(baseL.x, baseL.y); ctx.lineTo(pivot.x, pivot.y);
    ctx.moveTo(baseR.x, baseR.y); ctx.lineTo(pivot.x, pivot.y);
    ctx.stroke();

    ctx.strokeStyle = '#d98a9c';
    ctx.lineWidth = Math.max(4, roomRect.w * 0.0044);
    ctx.beginPath();
    ctx.moveTo(baseL.x, baseL.y); ctx.lineTo(pivot.x, pivot.y);
    ctx.moveTo(baseR.x, baseR.y); ctx.lineTo(pivot.x, pivot.y);
    ctx.stroke();

    for (let b = 1; b <= 4; b++) {
      const t = b / 5;
      const pulse = (Math.sin(nowMs * 0.008 + b) + 1) * 0.5;
      ctx.fillStyle = pulse > 0.45 ? '#fef08a' : '#f9a8d4';
      ctx.beginPath();
      ctx.arc(baseL.x + (pivot.x - baseL.x) * t, baseL.y + (pivot.y - baseL.y) * t, 2.2, 0, Math.PI * 2);
      ctx.arc(baseR.x + (pivot.x - baseR.x) * t, baseR.y + (pivot.y - baseR.y) * t, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#4a3238';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(pivot.x, pivot.y, Math.max(6, roomRect.w * 0.007), 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawSpinningTeacupsRide(ctx, roomRect) {
    const cupImg = getImg('assets/ride_teacup.png');
    if (!isImgReady(cupImg)) return;

    const nowMs = performance.now();
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const center = uv2s(TEACUP_STAGE.u, TEACUP_STAGE.v);
    const rx = roomRect.w * TEACUP_STAGE.rxU;
    const ry = roomRect.h * TEACUP_STAGE.ryV;

    ctx.save();
    // Ornamental pastel turntable platform with rotating golden floral spokes!
    ctx.fillStyle = 'rgba(253, 242, 248, 0.82)';
    ctx.strokeStyle = '#d98a9c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y + 6, rx * 1.52, ry * 1.76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 6; s++) {
      const sa = teacupAngle + (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y + 6);
      ctx.lineTo(center.x + Math.cos(sa) * rx * 1.45, center.y + 6 + Math.sin(sa) * ry * 1.65);
      ctx.stroke();
    }

    const items = [0, 1, 2].map(i => {
      const th = teacupAngle + (i * Math.PI * 2) / 3;
      const selfSpin = -teacupAngle * 2.6 + i * 2.1;
      return {
        kind: 'cup',
        idx: i,
        depth: Math.sin(th),
        x: center.x + Math.cos(th) * rx,
        y: center.y + Math.sin(th) * ry,
        wobble: Math.sin(selfSpin) * 0.085,
        spinSquash: 0.94 + Math.cos(selfSpin) * 0.06
      };
    });
    // Center Golden Porcelain Teapot Hub (sorted cleanly by depth among the 3 orbiting cups!)
    items.push({ kind: 'teapot', depth: 0, x: center.x, y: center.y + 2 });
    items.sort((a, b) => a.depth - b.depth);

    const girlCup = getThemeRideActiveType('girl') === 'teacup';
    const boyCup = getThemeRideActiveType('boy') === 'teacup';

    items.forEach(c => {
      if (c.kind === 'teapot') {
        const pr = Math.max(11, roomRect.w * 0.014);
        ctx.save();
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(c.x, c.y - pr * 0.3, pr, pr * 0.82, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(c.x, c.y - pr * 1.08, pr * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let st = 0; st < 2; st++) {
          const ph = ((nowMs * 0.0014 + st * 0.5) % 1);
          ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ph) * 0.55).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(c.x + Math.sin(ph * 6) * 4, c.y - pr * 1.5 - ph * 16, 2.5 + ph * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      const sc = 0.90 + (c.depth + 1) * 0.10;
      const cw = roomRect.w * 0.064 * sc;
      const ch = cw * (cupImg.naturalHeight / cupImg.naturalWidth);

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.wobble);
      ctx.scale(c.spinSquash, 1);

      // Individual spinning saucer shadow
      ctx.fillStyle = 'rgba(157, 23, 77, 0.16)';
      ctx.beginPath(); ctx.ellipse(0, 4, cw * 0.44, cw * 0.14, 0, 0, Math.PI * 2); ctx.fill();

      ctx.drawImage(cupImg, -cw * 0.5, -ch * 0.65, cw, ch);

      if (c.idx === 0 && (girlCup || boyCup)) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, -ch * 0.48, cw * 0.36, ch * 0.38, 0, 0, Math.PI * 2);
        ctx.clip();
        if (girlCup) drawRiderPortraitInBox(ctx, 'girl', boyCup ? -cw * 0.12 : 0, -ch * 0.38, ch * 0.78);
        if (boyCup)  drawRiderPortraitInBox(ctx, 'boy',  girlCup ? cw * 0.12 : 0, -ch * 0.38, ch * 0.78);
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawSkyHotAirBalloon(ctx, roomRect) {
    const balImg = getImg('assets/ride_sky_balloon.png');
    if (!isImgReady(balImg)) return;

    const nowMs = performance.now();
    const p = { x: roomRect.x + skyBalloonPos.u * roomRect.w, y: roomRect.y + skyBalloonPos.v * roomRect.h };
    const girlBal = getThemeRideActiveType('girl') === 'balloon';
    const boyBal = getThemeRideActiveType('boy') === 'balloon';
    const bw = roomRect.w * ((girlBal || boyBal) ? 0.088 : 0.066);
    const bh = bw * (balImg.naturalHeight / balImg.naturalWidth);

    ctx.save();
    // Drifting soft pastel sky clouds in parallax around the balloon!
    for (let cl = 0; cl < 2; cl++) {
      const cu = ((nowMs * 0.000018 * (cl + 1) + cl * 0.45) % 1.1) - 0.05;
      const cx = roomRect.x + cu * roomRect.w;
      const cy = roomRect.y + (0.10 + cl * 0.055) * roomRect.h;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, roomRect.w * 0.045, roomRect.h * 0.014, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 14, cy - 4, roomRect.w * 0.030, roomRect.h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(nowMs * 0.0014) * 0.04);

    // Periodic Warm Golden Burner Flame Glow illuminating balloon throat!
    const burnerPulse = Math.max(0, Math.sin(nowMs * 0.0032));
    if (burnerPulse > 0.25) {
      const fg = ctx.createRadialGradient(0, bh * 0.16, 2, 0, bh * 0.08, bw * 0.48);
      fg.addColorStop(0, `rgba(254, 240, 138, ${(burnerPulse * 0.65).toFixed(2)})`);
      fg.addColorStop(0.5, `rgba(251, 146, 60, ${(burnerPulse * 0.30).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, bh * 0.08, bw * 0.48, 0, Math.PI * 2); ctx.fill();
    }

    if (girlBal || boyBal) {
      const basketY = bh * 0.34;
      if (girlBal) drawRiderPortraitInBox(ctx, 'girl', boyBal ? -bw * 0.08 : 0, basketY, bh * 0.25);
      if (boyBal)  drawRiderPortraitInBox(ctx, 'boy',  girlBal ? bw * 0.08 : 0, basketY, bh * 0.25);
    }

    ctx.drawImage(balImg, -bw * 0.5, -bh * 0.5, bw, bh);
    ctx.restore();
  }

  // Draw Cute Anime Dive Mask (잠수경) & J-Snorkel Tube on Diving Character!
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
      const swimSquash = 1 + Math.sin(nowMs * 0.0032 + bc.phase) * 0.032;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(facingFlip * swimSquash, 1 / swimSquash);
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

    // 4. Pulsing Bioluminescent Jellyfish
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

        const g = ctx.createRadialGradient(p.x, p.y - dh * 0.15, 2, p.x, p.y, dw * 0.95);
        g.addColorStop(0, glowCol);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y - dh * 0.1, dw * 0.95, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(sx, sy);
        ctx.globalAlpha = 0.92;
        ctx.drawImage(jImg, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      });
    }

    // 5. 27 Schooling Clownfish, Butterflyfish & Royal Angelfish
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
      const stride = Math.sin(nowMs * 0.0042);
      const stepBob = Math.abs(stride) * 3.2;
      const gaitShear = isFed ? 0 : stride * 0.042;
      const neckDip = isFed ? (-0.12 + Math.sin(nowMs * 0.012) * 0.035) : (Math.sin(nowMs * 0.0022) * 0.032);

      ctx.fillStyle = 'rgba(92, 64, 28, 0.22)';
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y - 2, gw * 0.34, gw * 0.11, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(gp.x, gp.y - stepBob);
      ctx.scale(flip, 1);
      ctx.transform(1, 0, gaitShear, 1, 0, 0);
      ctx.rotate(neckDip);
      ctx.drawImage(girImg, -gw * 0.5, -gh, gw, gh);
      ctx.restore();

      if (isFed) {
        ctx.font = `${Math.round(roomRect.h * 0.028)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('🌿💛', gp.x + (g.dir === 1 ? 18 : -18), gp.y - gh - 6 + Math.sin(nowMs * 0.008) * 3);
      }
    }

    const eleImg = getImg('assets/zoo_elephant.png');
    if (isImgReady(eleImg)) {
      const el = zooState.elephant;
      const ep = uv2s(el.u, el.v);
      const eh = roomRect.h * 0.150;
      const ew = eh * (eleImg.naturalWidth / eleImg.naturalHeight);
      const flip = el.dir === 1 ? -1 : 1;
      const stride = Math.sin(nowMs * 0.0052);
      const stepBob = Math.abs(stride) * 3.8;
      const earSquash = 1 + Math.sin(nowMs * 0.008) * 0.025;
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
        ctx.font = `${Math.round(roomRect.h * 0.025)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('🎋💗', pp.x, pp.y - ph - 8 - happyHop);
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
        const dipWave = Math.sin(nowMs * 0.0024 + fl.phase);
        const sway = dipWave > 0.65 ? -0.18 : dipWave * 0.045;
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
        const waddle = Math.sin(nowMs * 0.011 + idx * 2) * 0.095;
        const autoHop = Math.max(0, Math.sin(nowMs * 0.0035 + idx * 2.4) - 0.72) * 28;
        const hopPx = Math.sin(pg.hop * Math.PI) * 18 + autoHop;

        ctx.fillStyle = 'rgba(30, 58, 78, 0.20)';
        ctx.beginPath(); ctx.ellipse(pp.x, pp.y - 2, pw * 0.36, pw * 0.12, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(pp.x, pp.y - hopPx);
        ctx.scale(pg.dir === 1 ? -1 : 1, 1);
        ctx.rotate(waddle);
        ctx.drawImage(pgImg, -pw * 0.5, -ph, pw, ph);
        ctx.restore();
      });
    }

    // Tossed Zoo Snacks!
    if (zooState.treats.length) {
      ctx.font = `${Math.round(roomRect.h * 0.032)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      zooState.treats.forEach(tr => {
        const tp = uv2s(tr.u, tr.v);
        ctx.fillText(tr.icon, tp.x, tp.y);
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
      ctx.font = `${Math.round(roomRect.h * 0.036)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🥩🥂🍓', tp.x, tp.y);
    }

    drawBannerPill(ctx, jacCenter.x, jacCenter.y - roomRect.h * 0.085, '🛁 야경 자쿠지 스파', 'rgba(15, 23, 42, 0.78)', 11);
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

    const slideLbl = uv2s(0.705, 0.375);
    drawBannerPill(ctx, slideLbl.x, slideLbl.y + Math.sin(nowMs * 0.004) * 2.5, '🛝 워터슬라이드', 'rgba(236, 72, 153, 0.88)', 11);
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

    // Cute tiny beach crab scurrying near shoreline!
    const crabU = 0.39 + Math.sin(nowMs * 0.0012) * 0.045;
    const crabP = uv2s(crabU, 0.515);
    ctx.font = `${Math.round(roomRect.h * 0.024)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('🦀', crabP.x, crabP.y);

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

    // Floating Wooden Hinoki Tray with Sake/Matcha bobbing on the hot-spring water!
    if (onsenBathing.girl || onsenBathing.boy) {
      const trayP = uv2s(bothBathing ? 0.245 : 0.248, 0.695);
      const tbob = Math.sin(nowMs * 0.0034) * 2.2;
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(trayP.x, trayP.y + tbob, roomRect.w * 0.019, roomRect.h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `${Math.round(roomRect.h * 0.022)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🍶', trayP.x, trayP.y - 2 + tbob);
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
      ctx.font = `${Math.round(roomRect.h * 0.032)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🍵🍡', mp.x, mp.y);
    }

    const bathLbl = uv2s(0.242, 0.535);
    drawBannerPill(ctx, bathLbl.x, bathLbl.y + Math.sin(nowMs * 0.004) * 2, '♨️ 별빛 노천 온천탕', 'rgba(15, 23, 42, 0.80)', 11);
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
      const bp = uv2s(0.655, 0.482);
      ctx.font = `${Math.round(roomRect.h * 0.032)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🥩🌽🍢', bp.x, bp.y);
    }

    const scopeLbl = uv2s(0.848, 0.355);
    drawBannerPill(ctx, scopeLbl.x, scopeLbl.y + Math.sin(nowMs * 0.004) * 2, '🔭 은하수 전망대', 'rgba(30, 41, 59, 0.84)', 11);
    ctx.restore();
  }

  function drawVenueWorldUnderCharacters(ctx, roomRect, nowMs) {
    const def = getDef();
    const bgImg = getImg(def.img);

    if (isImgReady(bgImg)) {
      // Lightweight zero-blur drop frame (eliminates expensive 32px Gaussian blur over 1.4M pixels!)
      ctx.fillStyle = 'rgba(8, 12, 24, 0.24)';
      ctx.fillRect(roomRect.x + 4, roomRect.y + 8, roomRect.w, roomRect.h);
      ctx.drawImage(bgImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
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
        const lift = dv.flying ? (24 + Math.sin(dv.wingPhase * 0.5) * 7) : Math.abs(Math.sin(dv.hopPhase)) * (dv.pecking ? 0.5 : 2.0);
        let spr = dIdle;
        if (dv.flying) {
          spr = Math.sin(dv.wingPhase) >= 0 ? dFly1 : dFly2;
        } else if (dv.pecking) {
          spr = (Math.sin(nowMs * 0.011 + dv.phase) > -0.2 && isImgReady(dPeck)) ? dPeck : dIdle;
        }

        const bw = roomRect.w * (dv.flying ? 0.036 : 0.030);
        const bh = isImgReady(spr) ? bw * (spr.naturalHeight / spr.naturalWidth) : bw;
        // Raw bird sprites natively face 3/4 LEFT: flipX = -1 when moving/facing RIGHT (dv.dir === 1)
        const flipX = dv.dir === 1 ? -1 : 1;

        // Realistic ground shadow that shrinks & softens when flying upward
        const shScale = dv.flying ? 0.62 : 1.0;
        ctx.fillStyle = dv.flying ? 'rgba(15, 23, 42, 0.14)' : 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y + 1, bw * 0.34 * shScale, bw * 0.12 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isImgReady(spr)) {
          ctx.save();
          ctx.translate(dp.x, dp.y - lift);
          ctx.scale(flipX, 1);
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
        const bob = Math.sin(nowMs * 0.004 + sp.hitU * 8) * 3.5;
        drawBannerPill(ctx, p.x, p.y + bob, sp.badge, 'rgba(15, 23, 42, 0.84)', 12);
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
      const diveEntry = uv2s(0.145, 0.650);
      drawBannerPill(
        ctx,
        diveEntry.x,
        diveEntry.y + Math.sin(nowMs * 0.004) * 3,
        '🤿 수조 다이빙 입수',
        'rgba(2, 132, 199, 0.88)',
        11.5
      );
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

        ctx.save();
        ctx.translate(sp.x, sp.y + sBob);
        ctx.scale(parkSwans.dir === 1 ? -1 : 1, 1);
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

      if (isImgReady(duckImg)) {
        const dw = roomRect.w * 0.046;
        const dh = dw * (duckImg.naturalHeight / duckImg.naturalWidth);
        const dBob = Math.sin(nowMs * 0.0042 + 1.1) * 1.8;
        ctx.save();
        ctx.translate(dp.x, dp.y + dBob);
        ctx.scale(parkDucks.dir === 1 ? -1 : 1, 1);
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

  function drawEquippedIceSkates(ctx, baseW, baseH, boosted, nowMs) {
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
          ctx.strokeStyle = 'rgba(255, 77, 109, 0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(gp.x, gp.y - roomRect.h * 0.072);
          ctx.quadraticCurveTo(mx, my + 8, bp.x, bp.y - roomRect.h * 0.072);
          ctx.stroke();
          ctx.font = `${Math.round(14 + Math.sin(nowMs * 0.008) * 1.6)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💗', mx, my - 3);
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

    // 3. Snowflakes & Cherry Blossom Petals
    if (currentVenue === 'rink' || currentVenue === 'park' || currentVenue === 'onsen') {
      ctx.save();
      ambientMotifs.forEach(m => {
        const p = uv2s(m.u, m.v);
        if (currentVenue === 'rink') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
          ctx.beginPath(); ctx.arc(p.x, p.y, m.size * 0.45, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(nowMs * 0.002 + m.phase);
          ctx.fillStyle = 'rgba(255, 183, 206, 0.88)';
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

  function cycleMinimapMode() {
    if (minimapMode === 'normal') minimapMode = 'expanded';
    else if (minimapMode === 'expanded') minimapMode = 'collapsed';
    else minimapMode = 'normal';
    try { localStorage.setItem('couple_minimap_mode', minimapMode); } catch (_) {}
    bridge?.playSfx?.('switch');
    const modeNames = { normal: '기본 미니맵', expanded: '전술 확대 미니맵 (포털·놀이기구 클릭 이동!)', collapsed: '미니맵 접기' };
    bridge?.showToast?.(`🗺️ ${modeNames[minimapMode]} (단축키 M)`);
  }

  function warpBesidePartner() {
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
    const dest = clampVenuePoint(pPos.u + (myRole === 'girl' ? -0.038 : 0.038), pPos.v);
    camU = dest.u;
    camV = dest.v;
    bridge.walkToFloorPoint(dest.u, dest.v);
    bridge.playSfx('love');
    bridge.spawnParticles(dest.u, dest.v, ['💘', '✨'], 6, 0.04);
    bridge.showToast('💘 연인 위치로 바로 이동합니다!');
  }

  function drawMiniMapRadar(ctx, roomRect, chars, myRole) {
    const def = getDef();
    if (!def.isWide || window.innerWidth < 680) {
      lastMinimapLayout = null;
      return;
    }

    const isExpanded = minimapMode === 'expanded';
    const isCollapsed = minimapMode === 'collapsed';
    const mw = isCollapsed ? 168 : (isExpanded ? 286 : 186);
    const headerH = 26;
    const mapH = isCollapsed ? 0 : (isExpanded ? 162 : 105);
    const totalH = headerH + mapH;
    const rightOffset = window.innerWidth > 920 ? 128 : 14;
    const mx = Math.max(12, window.innerWidth - mw - rightOffset);
    const my = 78;

    const btnSizeW = 24, btnMapW = 34, btnPartnerW = 44;
    const btnY = my + 3, btnH = 20;
    const btnSizeRect    = { x: mx + mw - 4 - btnSizeW, y: btnY, w: btnSizeW, h: btnH };
    const btnWorldRect   = { x: btnSizeRect.x - 3 - btnMapW, y: btnY, w: btnMapW, h: btnH };
    const btnPartnerRect = { x: btnWorldRect.x - 3 - btnPartnerW, y: btnY, w: btnPartnerW, h: btnH };
    const mapRect        = { x: mx, y: my + headerH, w: mw, h: mapH };

    lastMinimapLayout = {
      box: { x: mx, y: my, w: mw, h: totalH },
      mapRect,
      btnSizeRect,
      btnWorldRect,
      btnPartnerRect,
      isCollapsed,
      isExpanded
    };

    ctx.save();

    // Outer Rounded Glass Card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = isExpanded ? 'rgba(56, 189, 248, 0.55)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, totalH, 12);
    ctx.fill();
    ctx.stroke();

    // Header Bar & Interactive Micro Buttons ([💘연인] [🗺️맵] [±])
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
    drawMiniBtn(btnPartnerRect, '💘연인', 'rgba(244, 63, 94, 0.82)');
    drawMiniBtn(btnWorldRect, '🗺️맵', 'rgba(59, 130, 246, 0.78)');
    drawMiniBtn(btnSizeRect, isCollapsed ? '▼' : (isExpanded ? '🗕' : '⤢'), 'rgba(255, 255, 255, 0.16)');

    if (!isCollapsed) {
      // Clip Map Body cleanly inside bottom rounded corners!
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(mapRect.x + 1.5, mapRect.y, mapRect.w - 3, mapRect.h - 1.5, [0, 0, 10, 10]);
      ctx.clip();

      // 1. Real Venue Map Thumbnail Background!
      const bgImg = getImg(def.img);
      if (isImgReady(bgImg)) {
        ctx.globalAlpha = 0.86;
        ctx.drawImage(bgImg, mapRect.x, mapRect.y, mapRect.w, mapRect.h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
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

      // 3. Hotspot & Portal Pins on Minimap!
      (def.hotspots || []).forEach(sp => {
        const px = mapRect.x + sp.hitU * mapRect.w;
        const py = mapRect.y + sp.hitV * mapRect.h;
        const isPortal = Boolean(sp.portalTo);
        ctx.fillStyle = isPortal ? '#fbbf24' : (sp.action ? '#38bdf8' : 'rgba(255, 255, 255, 0.72)');
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, isExpanded ? (isPortal ? 4.2 : 3.4) : (isPortal ? 3.0 : 2.2), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (isExpanded && sp.badge) {
          ctx.font = '700 8.5px "Pretendard Variable", Pretendard, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          const tw = ctx.measureText(sp.badge).width + 6;
          ctx.fillRect(px - tw * 0.5, py - 14, tw, 10);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(sp.badge, px, py - 9);
        }
      });

      // 4. Camera Viewport Frame
      const vLeft = Math.max(0, Math.min(1, -roomRect.x / Math.max(1, roomRect.w)));
      const vTop = Math.max(0, Math.min(1, -roomRect.y / Math.max(1, roomRect.h)));
      const vW = Math.min(1 - vLeft, window.innerWidth / Math.max(1, roomRect.w));
      const vH = Math.min(1 - vTop, window.innerHeight / Math.max(1, roomRect.h));
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(mapRect.x + vLeft * mapRect.w, mapRect.y + vTop * mapRect.h, vW * mapRect.w, vH * mapRect.h);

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

      // Bottom subtle click-to-move guide bar in expanded mode
      if (isExpanded) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
        ctx.fillRect(mapRect.x, mapRect.y + mapRect.h - 15, mapRect.w, 15);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 9px "Pretendard Variable", Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('미니맵 클릭·드래그로 즉시 이동 · 노란 점 클릭 시 포털 이동 (M: 크기)', mapRect.x + mapRect.w * 0.5, mapRect.y + mapRect.h - 7.5);
      }

      ctx.restore();
    }

    // Hover Tooltip below Minimap!
    if (minimapHoverInfo && !isCollapsed) {
      drawBannerPill(ctx, mx + mw * 0.5, my + totalH + 16, minimapHoverInfo, 'rgba(15, 23, 42, 0.92)', 10.5);
    }

    ctx.restore();
  }

  function isPtInRect(x, y, r) {
    return Boolean(r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  }

  function findMinimapHotspotNear(u, v) {
    const def = getDef();
    let best = null, bestD = Infinity;
    const hitRadius = minimapMode === 'expanded' ? 0.052 : 0.036;
    (def.hotspots || []).forEach(sp => {
      const d = Math.hypot(u - sp.hitU, v - sp.hitV);
      if (d <= hitRadius && d < bestD) { bestD = d; best = sp; }
    });
    return best;
  }

  function steerFromMinimapPoint(sx, sy, allowHotspotTrigger) {
    if (!lastMinimapLayout || lastMinimapLayout.isCollapsed) return;
    const mr = lastMinimapLayout.mapRect;
    const u = Math.max(0.02, Math.min(0.98, (sx - mr.x) / Math.max(1, mr.w)));
    const v = Math.max(0.02, Math.min(0.98, (sy - mr.y) / Math.max(1, mr.h)));

    if (allowHotspotTrigger) {
      const sp = findMinimapHotspotNear(u, v);
      if (sp) {
        if (sp.portalTo && minimapMode === 'expanded') {
          switchToVenue(sp.portalTo, false, travelTogether);
          return;
        }
        if (window.CoupleVenues.handleHotspotClick(sp)) {
          camU = sp.hitU;
          camV = sp.hitV;
          return;
        }
      }
    }

    const clamped = clampVenuePoint(u, v);
    camU = clamped.u;
    camV = clamped.v;
    bridge?.walkToFloorPoint?.(clamped.u, clamped.v);
  }

  function isRoleSpeedBoosted(role) {
    if (role === bridge?.getMyRole?.() && shiftHeld) return true;
    return Date.now() < (boostUntil[role] || 0);
  }

  function getMovementSpeedForRole(role) {
    const boosted = isRoleSpeedBoosted(role);
    let base = 0.245;
    if (currentVenue === 'rink') base = boosted ? 0.64 : 0.39;
    else if (currentVenue !== 'home') base = boosted ? 0.41 : 0.255;
    else base = boosted ? 0.35 : 0.245;

    const ch = bridge?.getCharacters?.()?.[role];
    const mountMult = bridge?.getMountSpeedMult?.(ch?.mountId) || 1.0;
    const animalMult = (!ch?.mountId && ch?.animalForm) ? (role === 'boy' ? 1.22 : 1.16) : 1.0;
    return Math.min(0.76, base * Math.max(mountMult, animalMult));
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

  let diveKeySyncTimer = 0;
  function steerUnderwaterDiver(nx, ny, dtSec, dtMs) {
    if (currentVenue !== 'aquarium') return false;
    const myRole = bridge?.getMyRole?.();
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

  function handleStageBackgroundClick(u, v) {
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

  function runVenueAction(actionId) {
    const meRole = bridge.getMyRole();
    const me = bridge.getCharacters()[meRole];
    const names = bridge.getNames();

    if (actionId === 'open_worldmap') { openWorldMapDialog(); return; }
    if (actionId === 'photobooth') { openPhotoBoothDialog(); return; }

    if (actionId === 'toggle_tank_dive') { toggleSnorkelTankDive(); return; }
    if (actionId === 'ride_sea_animal') { cycleRideableSeaCreature(); return; }

    if (actionId === 'zoo_feed_savanna') { feedZooHabitat('savanna'); return; }
    if (actionId === 'zoo_feed_panda')   { feedZooHabitat('panda'); return; }
    if (actionId === 'zoo_feed_lagoon')  { feedZooHabitat('lagoon'); return; }

    // Hotel Suite Actions
    if (actionId === 'toggle_jacuzzi') {
      const next = !hotelJacuzzi[meRole];
      const both = Boolean(handInHand || !bridge.isPartnerOnline());
      hotelJacuzzi[meRole] = next;
      if (both) hotelJacuzzi[meRole === 'girl' ? 'boy' : 'girl'] = next;
      bridge.playSfx(next ? 'bubble' : 'switch');
      if (next) {
        bridge.spawnParticles(0.21, 0.52, ['🛁', '🌹', '🫧', '💗'], 10, 0.08);
        bridge.sendSpeechBubble('🛁 따뜻한 야경 장미 스파 최고다.. 피로가 사르르 녹아 ♥', false, true);
        bridge.boostLove(10);
      }
      bridge.sendPacket({ kind: 'venue_fx', fx: 'hotel_jacuzzi', role: meRole, both, active: next });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'hotel_bed_sleep') {
      const spot = meRole === 'girl'
        ? { id: 'hotel_sleep_g', walkU: 0.585, walkV: 0.56, seatU: 0.585, seatV: 0.505, pose: 'sleep_1', facing: 1 }
        : { id: 'hotel_sleep_b', walkU: 0.655, walkV: 0.58, seatU: 0.655, seatV: 0.525, pose: 'sleep_2', facing: -1 };
      hotelJacuzzi[meRole] = false;
      bridge.walkToCustomSeat(spot);
      bridge.sendSpeechBubble('🛌 호텔 침구 진짜 폭신폭신해.. 이리 와서 같이 눕자 ♥', false, true);
      return;
    }
    if (actionId === 'hotel_champagne') {
      hotelPlatterUntil = Date.now() + 90000;
      bridge.setActivity('eat');
      bridge.playSfx('love');
      bridge.spawnParticles(0.85, 0.68, ['🥂', '✨', '🥩', '💗'], 11, 0.08);
      bridge.sendSpeechBubble('🥂 도심 야경 보면서 샴페인 건배! 우리 호캉스 너무 행복해 ♥', false, true);
      bridge.boostLove(12);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'hotel_champagne' });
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
      poolSlides[meRole] = performance.now();
      bridge.playSfx('love');
      bridge.sendSpeechBubble('🛝 꺄아아~!! 워터슬라이드 내려간다 풍덩!! 💦', false, true);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_slide', role: meRole });
      setTimeout(() => {
        bridge.walkToFloorPoint(meRole === 'girl' ? 0.54 : 0.59, 0.58);
        bridge.playSfx('bubble');
        bridge.spawnParticles(0.62, 0.55, ['💦', '🌊', '🫧', '✨'], 14, 0.08);
      }, 700);
      return;
    }
    if (actionId === 'pool_splash') {
      const pRole = meRole === 'girl' ? 'boy' : 'girl';
      const partner = bridge.getCharacters()[pRole];
      poolSplashArcs.push({ u0: me.u, v0: me.v - 0.05, u1: partner.u, v1: partner.v - 0.05, bornAt: performance.now() });
      bridge.playSfx('bubble');
      bridge.spawnParticles(partner.u, partner.v, ['💦', '😆', '💗'], 9, 0.06);
      bridge.sendSpeechBubble('💦 에잇 시원한 물장구 받아라~!! ㅎㅎ', false, true);
      bridge.boostLove(8);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'pool_splash', u0: me.u, v0: me.v - 0.05, u1: partner.u, v1: partner.v - 0.05 });
      return;
    }
    if (actionId === 'pool_cocktail') {
      const drinks = ['🍹 시원한 파인애플 피나콜라다 건배!', '🥭 달콤한 생망고 스무디 최고야 ♥', '🥥 야자수 코코넛 & 블루하와이 칵테일!'];
      bridge.setActivity('rest');
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['🍹', '🍍', '🌺'], 8, 0.05);
      bridge.sendSpeechBubble(drinks[Math.floor(Math.random() * drinks.length)], false, true);
      bridge.boostLove(7);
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
      return;
    }

    if (actionId === 'crepe') {
      const items = ['🍓 생딸기 생크림 크레페 냠냠!', '☁️ 폭신폭신 구름 솜사탕 달콤해 ♥', '🧇 따뜻한 버터 와플 같이 먹자!'];
      bridge.setActivity('eat');
      bridge.sendSpeechBubble(items[Math.floor(Math.random() * items.length)], false, true);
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
      bridge.sendSpeechBubble('☕ 스케이트 타고 마시는 따뜻한 마시멜로 핫초코 최고야 ♥', false, true);
      bridge.boostLove(6);
      return;
    }

    if (actionId === 'feed_tank_center') {
      for (let i = 0; i < 4; i++) {
        dropAquariumFood(0.32 + i * 0.11, 0.18 + (i % 2) * 0.05, true);
      }
      bridge.showToast('🍤 수조에 새우 먹이를 뿌렸어요! 물고기와 바다거북이 모여듭니다');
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

    if (actionId === 'ferris_ride') {
      boardThemeParkRide('ferris', 17000, '🎡 대관람차 하트 캐빈 탑승!! 하늘 위로 올라간다 ♥', false, true);
      return;
    }
    if (actionId === 'carousel_ride') {
      boardThemeParkRide('carousel', 15000, '🎠 황금 회전목마 탑승! 오르골 왈츠에 맞춰 빙글빙글 ✨', true, false);
      return;
    }
    if (actionId === 'viking_ride') {
      boardThemeParkRide('viking', 15000, '🏴‍☠️ 꺄아아아!! 바이킹 최고 높이까지 올라간다!! 💨', false, false);
      return;
    }
    if (actionId === 'teacup_ride') {
      boardThemeParkRide('teacup', 14000, '☕ 딸기 회전찻잔 안에서 빙글빙글~ 어지럽고 재밌다 ♥', false, false);
      return;
    }
    if (actionId === 'sky_balloon_ride') {
      boardThemeParkRide('balloon', 17000, '🎈 별빛 열기구 타고 놀이동산 밤하늘 산책 중 ♥', false, true);
      return;
    }

    if (actionId === 'fireworks') {
      triggerLaunchFireworks(true);
      bridge.boostLove(10);
      return;
    }

    if (actionId === 'balloon_churro') {
      const palette = ['#ff8fab', '#7dd3fc', '#fde047', '#c4b5fd', '#86efac'];
      const cur = balloonStacks[meRole] || [];
      if (cur.length >= 3) cur.length = 0;
      cur.push(palette[Math.floor(Math.random() * palette.length)]);
      balloonStacks[meRole] = cur;
      me.hopVel = 0.004 + cur.length * 0.0022;
      bridge.playSfx('bubble');
      bridge.sendPacket({ kind: 'venue_fx', fx: 'balloon_stack', role: meRole, stack: cur });
      bridge.showToast(cur.length === 3
        ? '🎈🎈🎈 풍선 3개 완성! 이제 [Space키]를 누르면 둥실 높이 떠올라요!'
        : `🎈 손에 풍선 ${cur.length}개를 달았어요! (3개 모으면 무중력 점프!)`);
      return;
    }

    if (actionId === 'feed_ducks') {
      feedLakeDucksAt(0.60 + Math.random() * 0.18, 0.15 + Math.random() * 0.06, true);
      bridge.showToast('🦆 호수에 빵조각을 던졌어요! 오리 가족이 헤엄쳐 옵니다');
      return;
    }

    if (actionId === 'picnic_basket') {
      bridge.setActivity('eat');
      bridge.spawnParticles(me.u, me.v, ['🥪', '🍓', '🧃'], 8, 0.06);
      bridge.sendSpeechBubble('🧺 벚꽃 호수 보면서 수제 샌드위치랑 딸기 피크닉 타임 ♥', false, true);
      bridge.boostLove(8);
      return;
    }

    if (actionId === 'petal_breeze') {
      bridge.playSfx('love');
      bridge.spawnParticles(0.50, 0.35, ['🌸', '🌸', '✨', '💗'], 18, 0.35);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'petal_breeze' });
      bridge.showToast('🌸 분홍빛 벚꽃잎 바람이 산책로 가득 흩날려요');
      return;
    }

    if (actionId === 'order_cafe') {
      const pick = CAFE_MENUS[Math.floor(Math.random() * CAFE_MENUS.length)];
      const ord = { u: Math.max(0.16, Math.min(0.84, me.u + 0.04)), v: me.v - 0.02, icon: pick.icon, expiresAt: Date.now() + 90000 };
      cafeTableOrders.push(ord);
      bridge.setActivity('rest');
      bridge.sendSpeechBubble(`${pick.icon} [${pick.name}] 주문 완료! 같이 먹자 ♥`, false, true);
      bridge.boostLove(8);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'cafe_order', ord });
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
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const txt = `🎲 ${names[meRole]}님의 주사위: [${d1}] + [${d2}] = 합계 ${d1 + d2}!${d1 === d2 ? ' (더블 잭팟!! 🎉)' : ''}`;
      activeDiceBanner = { text: txt, expiresAt: Date.now() + 7500 };
      bridge.playSfx('switch');
      bridge.spawnParticles(me.u, me.v, ['🎲', '✨'], 7, 0.06);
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
      bridge.sendSpeechBubble('🥤 치즈 나초랑 자몽 에이드 시켰어! 보드게임 하면서 먹자 ♥', false, true);
      bridge.boostLove(6);
      return;
    }

    // Plaza Bird Feeding
    if (actionId === 'feed_plaza_birds') {
      tossPlazaBirdseed(Math.max(0.28, Math.min(0.72, me.u + 0.03)), Math.max(0.36, Math.min(0.68, me.v + 0.02)), true);
      bridge.boostLove(5);
      return;
    }

    // Sunset Ocean Beach Actions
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
      const seat = meRole === 'girl'
        ? { id: 'beach_log_g', walkU: 0.625, walkV: 0.66, seatU: 0.625, seatV: 0.635, pose: 'sit_chair', facing: 1 }
        : { id: 'beach_log_b', walkU: 0.748, walkV: 0.66, seatU: 0.748, seatV: 0.635, pose: 'sit_chair', facing: -1 };
      bridge.walkToCustomSeat(seat);
      bridge.playSfx('love');
      bridge.spawnParticles(0.682, 0.66, ['🔥', '🍡', '✨', '💗'], 10, 0.07);
      bridge.sendSpeechBubble('🔥 파도 소리 들으면서 모닥불 마시멜로 구워 먹자 ♥', false, true);
      bridge.boostLove(10);
      return;
    }
    if (actionId === 'beach_coconut') {
      bridge.setActivity('rest');
      bridge.playSfx('love');
      bridge.spawnParticles(me.u, me.v, ['🥥', '🍹', '🌺', '🌅'], 9, 0.06);
      bridge.sendSpeechBubble('🥥 선셋 비치에서 마시는 달콤한 코코넛 스무디 최고야 ♥', false, true);
      bridge.boostLove(8);
      return;
    }

    // Starlit Outdoor Onsen Ryokan Actions
    if (actionId === 'toggle_onsen_bath') {
      const next = !onsenBathing[meRole];
      const both = Boolean(handInHand || !bridge.isPartnerOnline());
      onsenBathing[meRole] = next;
      if (both) onsenBathing[meRole === 'girl' ? 'boy' : 'girl'] = next;
      bridge.playSfx(next ? 'bubble' : 'switch');
      if (next) {
        bridge.spawnParticles(0.245, 0.65, ['♨️', '🌸', '🍶', '💗'], 12, 0.09);
        bridge.sendSpeechBubble('♨️ 밤벚꽃 내리는 따뜻한 노천탕이라니.. 머리 수건 올리고 힐링 중 ♥', false, true);
        bridge.boostLove(12);
      }
      bridge.sendPacket({ kind: 'venue_fx', fx: 'onsen_bath', role: meRole, both, active: next });
      renderVenueActionBarUI();
      return;
    }
    if (actionId === 'onsen_matcha') {
      onsenMatchaUntil = Date.now() + 90000;
      onsenBathing[meRole] = false;
      const seat = meRole === 'girl'
        ? { id: 'onsen_tea_g', walkU: 0.842, walkV: 0.59, seatU: 0.842, seatV: 0.558, pose: 'sit_bed_1', facing: 1 }
        : { id: 'onsen_tea_b', walkU: 0.932, walkV: 0.63, seatU: 0.932, seatV: 0.598, pose: 'sit_bed_2', facing: -1 };
      bridge.walkToCustomSeat(seat);
      bridge.playSfx('love');
      bridge.spawnParticles(0.888, 0.55, ['🍵', '🍡', '🌸', '💗'], 10, 0.07);
      bridge.sendSpeechBubble('🍵 온천 끝내고 다다미 방에서 먹는 따뜻한 말차랑 삼색당고 꿀맛이야 ♥', false, true);
      bridge.boostLove(10);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'onsen_matcha' });
      return;
    }

    // Starlit Fairy-Light Glamping & Campfire Actions
    if (actionId === 'camp_marshmallow') {
      const seat = meRole === 'girl'
        ? { id: 'camp_ch_g', walkU: 0.520, walkV: 0.67, seatU: 0.520, seatV: 0.640, pose: 'sit_chair', facing: 1 }
        : { id: 'camp_ch_b', walkU: 0.662, walkV: 0.72, seatU: 0.662, seatV: 0.688, pose: 'sit_chair', facing: -1 };
      bridge.walkToCustomSeat(seat);
      bridge.playSfx('love');
      bridge.spawnParticles(0.575, 0.69, ['🔥', '🍫', '✨', '💗'], 11, 0.07);
      bridge.sendSpeechBubble('🔥 타닥타닥 장작불 불멍하면서 스모어 마시멜로 구워 먹자 ♥', false, true);
      bridge.boostLove(10);
      return;
    }
    if (actionId === 'camp_bbq_party') {
      campBbqUntil = Date.now() + 90000;
      bridge.setActivity('eat');
      bridge.playSfx('love');
      bridge.spawnParticles(0.655, 0.50, ['🥩', '🌽', '🍢', '🥂'], 11, 0.08);
      bridge.sendSpeechBubble('🍖 글램핑 바비큐 등심이랑 버터 옥수수 다 익었어! 많이 먹어 ♥', false, true);
      bridge.boostLove(11);
      bridge.sendPacket({ kind: 'venue_fx', fx: 'camp_bbq' });
      return;
    }
    if (actionId === 'camp_meteor_shower') {
      triggerMeteorShowerBurst(true);
      bridge.sendSpeechBubble('🌠 우와!! 하늘에 별똥별 유성우가 쏟아지고 있어! 빨리 소원 빌자 ♥', false, true);
      bridge.boostLove(14);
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
  // VENUE SWITCHING, CAMERA & UI
  // ==========================================================================
  function switchToVenue(venueId, fromRemote = false, moveBoth = travelTogether) {
    if (!VENUE_DEFS[venueId]) return;
    const prevVenue = currentVenue;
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
    poolSlides.girl = 0;
    poolSlides.boy  = 0;
    minimapHoverInfo = '';

    ambientMotifs.length = 0;
    iceTrails.length = 0;
    starGame.active = false;

    if (def.img) getImg(def.img);
    document.body.dataset.venue = venueId;

    const chars = bridge?.getCharacters?.();
    const myRole = bridge?.getMyRole?.();

    if (chars && myRole) {
      if (venueId === 'home') {
        targetZoom = 1.0;
        camZoom = 1.0;
        handInHand = false;
        const applyHomeSpawn = (r, u, v) => {
          chars[r].inRoom = true;
          chars[r].pose = 'idle';
          chars[r].pendingSpot = null;
          chars[r].u = u; chars[r].v = v;
          chars[r].targetU = u; chars[r].targetV = v;
        };
        if (moveBoth || fromRemote) {
          applyHomeSpawn('girl', 0.458, 0.568);
          applyHomeSpawn('boy', 0.538, 0.515);
        } else {
          applyHomeSpawn(myRole, myRole === 'girl' ? 0.458 : 0.538, myRole === 'girl' ? 0.568 : 0.515);
        }
      } else {
        targetZoom = cameraFollow ? (def.defaultZoom || 1.38) : 1.0;
        const applyVenueSpawn = (r) => {
          const sp = r === 'girl' ? def.spawnGirl : def.spawnBoy;
          chars[r].inRoom = true;
          chars[r].pose = 'idle';
          chars[r].pendingSpot = null;
          chars[r].u = sp.u; chars[r].v = sp.v;
          chars[r].targetU = sp.u; chars[r].targetV = sp.v;
        };
        if (moveBoth || fromRemote) {
          applyVenueSpawn('girl');
          applyVenueSpawn('boy');
        } else {
          applyVenueSpawn(myRole);
        }
        camU = chars[myRole].u;
        camV = chars[myRole].v;
      }
      bridge?.onVenueChanged?.(venueId, prevVenue);
    }

    renderVenueActionBarUI();
    renderWorldMapCards();

    if (!fromRemote && bridge) {
      const names = bridge.getNames();
      bridge.playSfx('door');
      bridge.showToast(`${def.icon} [${def.name}](으)로 이동했어요!`);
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

    const dlg = document.getElementById('worldmap-dialog');
    if (dlg?.open) dlg.close();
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

    const locChip = document.createElement('button');
    locChip.type = 'button';
    locChip.className = 'venue-bar-chip is-venue-title';
    locChip.textContent = `${def.icon} ${def.shortName} ▾`;
    locChip.addEventListener('click', openWorldMapDialog);
    bar.appendChild(locChip);

    const handBtn = document.createElement('button');
    handBtn.type = 'button';
    handBtn.className = 'venue-bar-chip' + (handInHand ? ' active-rose' : '');
    handBtn.textContent = handInHand ? '👫 손잡기 ON' : '👫 손잡고 이동';
    handBtn.addEventListener('click', () => {
      handInHand = !handInHand;
      bridge.playSfx(handInHand ? 'love' : 'switch');
      bridge.sendPacket({ kind: 'venue_hand', active: handInHand });
      bridge.bumpMeta?.();
      renderVenueActionBarUI();
    });
    bar.appendChild(handBtn);

    (def.quickActions || []).forEach(qa => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isDiveBtn = qa.id === 'toggle_tank_dive' && tankDive[myRole]?.active;
      const isBoostBtn = (qa.id === 'skate_boost' || qa.id === 'sprint_boost') && Date.now() < (boostUntil[myRole] || 0);
      btn.className = 'venue-bar-chip' + ((isDiveBtn || isBoostBtn) ? ' active-rose' : '');
      btn.textContent = isDiveBtn ? '🪜 수조 밖으로 나오기' : qa.label;
      btn.addEventListener('click', () => runVenueAction(qa.id));
      bar.appendChild(btn);
    });

    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'venue-bar-chip';
    camBtn.textContent = cameraFollow ? '🔭 한눈에' : '🎥 추적';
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

      window.addEventListener('keydown', e => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) return;
        if (e.key === 'Shift') {
          shiftHeld = true;
        } else if (e.code === 'Space') {
          e.preventDefault();
          triggerCharacterJump();
        } else if ((e.key === 'm' || e.key === 'M') && currentVenue !== 'home') {
          e.preventDefault();
          cycleMinimapMode();
        }
      });
      window.addEventListener('keyup', e => {
        if (e.key === 'Shift') shiftHeld = false;
      });

      const canvas = document.getElementById('room-canvas');
      // Capture-phase Smart Minimap v2 Hit-Testing & Drag-Steering (intercepts before stage floor clicks!)
      canvas?.addEventListener('pointerdown', e => {
        if (e.button !== 0 || currentVenue === 'home' || !lastMinimapLayout) return;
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
          warpBesidePartner();
          return;
        }
        if (!lastMinimapLayout.isCollapsed && isPtInRect(sx, sy, lastMinimapLayout.mapRect)) {
          minimapDragging = true;
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          steerFromMinimapPoint(sx, sy, true);
        }
      }, { capture: true });

      canvas?.addEventListener('pointermove', e => {
        if (currentVenue === 'home' || !lastMinimapLayout) {
          minimapHoverInfo = '';
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (minimapDragging) {
          e.stopImmediatePropagation();
          e.preventDefault();
          steerFromMinimapPoint(sx, sy, false);
          return;
        }

        if (isPtInRect(sx, sy, lastMinimapLayout.box)) {
          if (isPtInRect(sx, sy, lastMinimapLayout.btnPartnerRect)) {
            minimapHoverInfo = '💘 연인 옆으로 즉시 이동';
          } else if (isPtInRect(sx, sy, lastMinimapLayout.btnWorldRect)) {
            minimapHoverInfo = '🗺️ 전체 데이트 월드맵 열기';
          } else if (isPtInRect(sx, sy, lastMinimapLayout.btnSizeRect)) {
            minimapHoverInfo = '⤢ 미니맵 크기 전환 (단축키 M)';
          } else if (!lastMinimapLayout.isCollapsed && isPtInRect(sx, sy, lastMinimapLayout.mapRect)) {
            const mr = lastMinimapLayout.mapRect;
            const hu = (sx - mr.x) / Math.max(1, mr.w);
            const hv = (sy - mr.y) / Math.max(1, mr.h);
            const sp = findMinimapHotspotNear(hu, hv);
            minimapHoverInfo = sp ? `${sp.label} (클릭)` : '📍 클릭·드래그하여 이 위치로 이동';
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
    isHandInHand: () => handInHand && currentVenue !== 'home',
    isRoleSpeedBoosted,
    getMovementSpeedForRole,
    getCharacterRideOverrideUV,
    isRoleDivingInTank: (role) => Boolean(currentVenue === 'aquarium' && tankDive[role]?.active),
    isPointInPoolWater,
    getPoolTubeType: (role) => poolTubes[role] || 0,
    steerUnderwaterDiver,

    disembarkRide(role) {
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
      const rType = getThemeRideActiveType(role);
      if (!rType) return false;
      activeThemeRide[role] = { type: '', until: 0 };
      bridge?.sendPacket?.({ kind: 'venue_fx', fx: 'theme_ride', rideType: '', role, both: false, until: 0 });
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
      const myRole = bridge?.getMyRole?.();
      if (currentVenue === 'aquarium' && myRole && tankDive[myRole]?.active) return null;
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
        }
      }
    }
  };
})();
