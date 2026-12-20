/* ==========================================================================
   Couple Room Engine v4 — Multi-Frame Stride Walk, Dedicated 2-Person Skinship
   Illustrations, 4-Theme Couple Wardrobe & Realtime WSS Multiplayer Sync
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Constants, Wardrobe Metadata & Isometric Room Geometry (809x711)
  // --------------------------------------------------------------------------
  const KMA_AUTH_KEY = '2WHPjj_CTyOhz44_wl8j4A';

  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  const ROOM_NATIVE_W = 809;
  const ROOM_NATIVE_H = 711;

  const OUTFIT_KEYS = ['daily', 'pajama', 'hoodie', 'date'];
  const OUTFIT_META = {
    daily:  { chip: '데일리룩',   title: '데일리 시그니처' },
    pajama: { chip: '체크 파자마', title: '포근 체크 파자마' },
    hoodie: { chip: '커플 후드',   title: '스트릿 커플 후드' },
    date:   { chip: '데이트 코트', title: '로맨틱 데이트 코트' }
  };

  const ACC_META = {
    none: '없음',
    ribbon: '리본 핀',
    cat: '고양이 귀',
    flower: '벚꽃 핀',
    crown: '미니 왕관',
    glasses: '동글 안경'
  };

  const COMBINED_INTERACTIONS = new Set(['hug', 'kiss', 'pat', 'shower']);

  // Walkable wooden floor polygon (verified pixel-accurate)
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

  // Desk chair backrest occlusion polygon (wraps around seated character)
  const CHAIR_BACKREST_POLY = [
    { u: 0.362, v: 0.432 },
    { u: 0.406, v: 0.406 },
    { u: 0.406, v: 0.516 },
    { u: 0.354, v: 0.534 }
  ];

  const TV_SCREEN_POLY = [
    { u: 0.703, v: 0.404 },
    { u: 0.797, v: 0.465 },
    { u: 0.797, v: 0.540 },
    { u: 0.703, v: 0.478 }
  ];

  // Middle wooden sliding door (세면실 / 출입 중문) — Black right closet door & wooden table sitting disabled
  const MIDDLE_DOOR_WALK = { u: 0.560, v: 0.484 };

  const HOTSPOTS = [
    {
      id: 'gaming_chair',
      label: '책상 의자에 앉기',
      hitU: 0.356, hitV: 0.495, hitR: 0.058,
      walkU: 0.374, walkV: 0.546,
      seatU: 0.352, seatV: 0.546,
      pose: 'sit_chair', facing: -1
    },
    {
      id: 'bed_1',
      label: '침대 왼쪽 베개에 눕기',
      hitU: 0.472, hitV: 0.735, hitR: 0.072,
      walkU: 0.455, walkV: 0.725,
      seatU: 0.526, seatV: 0.714,
      pose: 'sleep_1', facing: 1
    },
    {
      id: 'bed_2',
      label: '침대 오른쪽 베개에 눕기',
      hitU: 0.590, hitV: 0.755, hitR: 0.086,
      walkU: 0.555, walkV: 0.688,
      seatU: 0.588, seatV: 0.754,
      pose: 'sleep_2', facing: 1
    },
    {
      id: 'middle_door',
      label: '중문 (외출 / 세면실)',
      hitU: 0.560, hitV: 0.385, hitR: 0.068,
      walkU: MIDDLE_DOOR_WALK.u, walkV: MIDDLE_DOOR_WALK.v,
      seatU: 0.562, seatV: 0.472
    },
    {
      id: 'fridge',
      label: '냉장고 포스트잇 메모',
      hitU: 0.472, hitV: 0.380, hitR: 0.048
    },
    {
      id: 'floor_lamp',
      label: '스탠드 무드등 켜기/끄기',
      hitU: 0.648, hitV: 0.415, hitR: 0.044
    },
    {
      id: 'tv_switch',
      label: 'TV & 스위치 켜기/끄기',
      hitU: 0.750, hitV: 0.475, hitR: 0.052
    }
  ];

  // --------------------------------------------------------------------------
  // 2. State Management (Room-Scoped Persistence + URL Bootstrap)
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

  function validOutfit(v) {
    return OUTFIT_META[v] ? v : 'daily';
  }

  function validAcc(v) {
    return ACC_META[v] ? v : 'none';
  }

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

  state = {
    roomCode: initialRoom,
    myRole: (explicitUrlRole || savedTabRole || savedLocalRole) === 'boy' ? 'boy' : 'girl',
    roleLockedByUser: hasExplicitRole,
    metaUpdatedAt: initialMetaTs,

    soundEnabled: localStorage.getItem('couple_sound') !== 'off',
    aiCompanion: localStorage.getItem('couple_ai_companion') !== 'off',
    lighting: localStorage.getItem('couple_lighting') || 'day',
    lampOn: true,
    tvOn: false,
    loveScore: 45,

    names: {
      girl: bootstrapGirlName,
      boy: bootstrapBoyName
    },
    annivDate: bootstrapAnniv,

    wardrobeScope: 'couple', // 'couple' | 'mine'
    outfits: {
      girl: bootstrapOutfitGirl,
      boy: bootstrapOutfitBoy
    },
    accessories: {
      girl: bootstrapAccGirl,
      boy: bootstrapAccBoy
    },

    characters: {
      girl: {
        role: 'girl',
        u: 0.475, v: 0.608,
        targetU: 0.475, targetV: 0.608,
        facing: 1,
        pose: 'idle', // 'idle' | 'walk' | 'sit_chair' | 'sleep_1' | 'sleep_2' | 'bath' | 'out'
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
        lastActiveAt: 0,
        sessionId: ''
      },
      boy: {
        role: 'boy',
        u: 0.575, v: 0.585,
        targetU: 0.575, targetV: 0.585,
        facing: -1,
        pose: 'idle',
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
        lastActiveAt: 0,
        sessionId: ''
      }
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
    localStorage.setItem(roomKey('meta_ts'), String(state.metaUpdatedAt));
  }

  let audioCtx = null;
  function playSfx(kind) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      const tone = (freq, endFreq, dur, gainVal, type = 'sine', delay = 0) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + delay);
        if (endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + delay + dur);
        }
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(gainVal, now + delay + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      if (kind === 'move') tone(520, 680, 0.06, 0.04, 'sine');
      else if (kind === 'bubble') {
        tone(580, 880, 0.09, 0.06, 'sine');
        tone(880, 1120, 0.08, 0.038, 'sine', 0.055);
      } else if (kind === 'love') {
        tone(523.25, 523.25, 0.17, 0.055, 'triangle', 0);
        tone(659.25, 659.25, 0.17, 0.055, 'triangle', 0.065);
        tone(783.99, 1046.5, 0.26, 0.065, 'sine', 0.13);
      } else if (kind === 'kiss') {
        tone(740, 1320, 0.12, 0.065, 'sine', 0);
        tone(980, 1480, 0.14, 0.05, 'triangle', 0.085);
      } else if (kind === 'dress') {
        tone(587.33, 659.25, 0.11, 0.05, 'triangle', 0);
        tone(783.99, 880.0, 0.11, 0.05, 'triangle', 0.06);
        tone(1174.66, 1318.5, 0.18, 0.055, 'sine', 0.12);
      } else if (kind === 'door') {
        tone(340, 260, 0.12, 0.055, 'triangle', 0);
        tone(440, 520, 0.14, 0.048, 'sine', 0.11);
      } else if (kind === 'switch') {
        tone(700, 920, 0.05, 0.038, 'sine');
      }
    } catch (_) {}
  }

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
  // 6. Canvas & Multi-Outfit Pose/Interaction Sprite Registry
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

  function charSpriteUrl(role, outfit, poseKey) {
    const o = validOutfit(outfit);
    if (o === 'daily') {
      if (poseKey === 'idle') return `assets/char_${role}.png`;
      if (poseKey === 'sit') return `assets/char_${role}_sit.png`;
      if (poseKey === 'sleep') return `assets/char_${role}_sleep.png`;
      return `assets/${role}_daily_${poseKey}.png`; // walk1, walk2
    }
    return `assets/${role}_${o}_${poseKey}.png`;
  }

  function coupleSpriteUrl(outfit, type) {
    const o = validOutfit(outfit);
    return `assets/couple_${o}_${type}.png`;
  }

  function getCharSprite(role, outfit, poseKey) {
    const primary = loadImg(charSpriteUrl(role, outfit, poseKey));
    if (isReady(primary)) return primary;

    // Zero-flicker fallback chain while loading a new outfit
    if (poseKey === 'walk1' || poseKey === 'walk2') {
      const sameOutfitIdle = loadImg(charSpriteUrl(role, outfit, 'idle'));
      if (isReady(sameOutfitIdle)) return sameOutfitIdle;
    }
    const dailySamePose = loadImg(charSpriteUrl(role, 'daily', poseKey));
    if (isReady(dailySamePose)) return dailySamePose;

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
    ['girl', 'boy'].forEach(role => {
      ['idle', 'walk1', 'walk2', 'sit', 'sleep'].forEach(pose => {
        loadImg(charSpriteUrl(role, o, pose));
      });
    });
    ['hug', 'kiss', 'pat', 'shower'].forEach(type => {
      loadImg(coupleSpriteUrl(o, type));
    });
  }

  const roomImg = loadImg('assets/room_iso.png');
  preloadOutfitAssets('daily');
  preloadOutfitAssets(state.outfits.girl);
  preloadOutfitAssets(state.outfits.boy);

  // Warm-preload remaining wardrobe sets right after initial render so wardrobe switching is instant
  setTimeout(() => {
    OUTFIT_KEYS.forEach(preloadOutfitAssets);
  }, 450);

  const roomRect = { x: 0, y: 0, w: 809, h: 711, scale: 1 };

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const topReserve = vw <= 920 ? 64 : 68;
    const botReserve = vw <= 560 ? 132 : 146;
    const availW = vw - 16;
    const availH = Math.max(240, vh - topReserve - botReserve);

    const fitScale = Math.min(availW / ROOM_NATIVE_W, availH / ROOM_NATIVE_H) * 1.03;
    roomRect.scale = fitScale;
    roomRect.w = ROOM_NATIVE_W * fitScale;
    roomRect.h = ROOM_NATIVE_H * fitScale;
    roomRect.x = (vw - roomRect.w) * 0.5;
    roomRect.y = topReserve + (availH - roomRect.h) * 0.5;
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
    state.clickRipples.push({
      u, v,
      color,
      bornAt: performance.now(),
      duration: 620
    });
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
        life: 0,
        maxLife: 1.0 + Math.random() * 0.65
      });
    }
  }

  function spawnFloatingBadge(u, v, text) {
    state.floatingBadges.push({
      u, v: v - 0.17,
      text,
      bornAt: performance.now(),
      duration: 1500
    });
  }

  // --------------------------------------------------------------------------
  // 8. Character Commands, Furniture Actions, Wardrobe & Couple Interactions
  // --------------------------------------------------------------------------
  function getMe() {
    return state.characters[state.myRole];
  }

  function getPartnerRole() {
    return state.myRole === 'girl' ? 'boy' : 'girl';
  }

  function getPartner() {
    return state.characters[getPartnerRole()];
  }

  function isPartnerLiveOnline() {
    const p = getPartner();
    return Boolean(p.sessionId && p.sessionId !== clientSessionId && (Date.now() - p.lastActiveAt < 25000));
  }

  function dismissGuideOnce() {
    if (state.hasMovedOnce) return;
    state.hasMovedOnce = true;
    const guide = document.getElementById('control-guide-toast');
    if (guide) guide.classList.add('fade-out');
  }

  function hideContextMenus() {
    document.getElementById('partner-context-menu')?.classList.add('hidden');
    document.getElementById('door-context-menu')?.classList.add('hidden');
  }

  function cancelCombinedInteractionIfMine() {
    if (state.activeInteraction && COMBINED_INTERACTIONS.has(state.activeInteraction.type)) {
      state.activeInteraction = null;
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

    const dest = clampToFloor(rawU, rawV);
    me.pose = 'walk';
    me.pendingSpot = null;
    me.pendingCoupleAction = null;
    me.targetU = dest.u;
    me.targetV = dest.v;
    if (Math.abs(dest.u - me.u) > 0.004) {
      me.facing = dest.u >= me.u ? 1 : -1;
    }

    spawnClickRipple(dest.u, dest.v, '#10b981');
    playSfx('move');
    publishMyCharacter(true);
    updateDockActiveStates();
  }

  function openDoorMenuAt(sx, sy) {
    hideContextMenus();
    const menu = document.getElementById('door-context-menu');
    if (!menu) return;
    const clampedX = Math.max(140, Math.min(window.innerWidth - 140, sx));
    const clampedY = Math.max(110, sy - 12);
    menu.style.left = `${clampedX}px`;
    menu.style.top = `${clampedY}px`;
    menu.classList.remove('hidden');
    playSfx('switch');
  }

  function commandGoToHotspot(spot, sx = 0, sy = 0) {
    const me = getMe();
    dismissGuideOnce();
    hideContextMenus();

    if (spot.id === 'fridge') {
      openFridgeDialog();
      return;
    }
    if (spot.id === 'floor_lamp') {
      state.lampOn = !state.lampOn;
      playSfx('switch');
      showToast(state.lampOn ? '스탠드 무드등을 켰어요' : '스탠드 무드등을 껐어요');
      bumpAndPublishMeta();
      return;
    }
    if (spot.id === 'tv_switch') {
      state.tvOn = !state.tvOn;
      playSfx('switch');
      showToast(state.tvOn ? '닌텐도 스위치 & TV를 켰어요' : 'TV를 껐어요');
      bumpAndPublishMeta();
      return;
    }
    if (spot.id === 'middle_door') {
      if (!me.inRoom) {
        enterRoom();
      } else if (sx && sy) {
        openDoorMenuAt(sx, sy);
      } else {
        startWalkToExitDoor();
      }
      return;
    }

    cancelCombinedInteractionIfMine();

    if (!me.inRoom) {
      enterRoom();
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
    spawnClickRipple(spot.hitU, spot.hitV, '#3182f6');
    playSfx('move');
    publishMyCharacter(true);
  }

  function toggleSitChair() {
    const me = getMe();
    hideContextMenus();
    if (!me.inRoom) enterRoom();

    if (me.pose === 'sit_chair') {
      const standPt = clampToFloor(0.425, 0.568);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }

    const chairSpot = HOTSPOTS.find(h => h.id === 'gaming_chair');
    commandGoToHotspot(chairSpot);
  }

  function toggleLieOnBed() {
    const me = getMe();
    const partner = getPartner();
    hideContextMenus();
    if (!me.inRoom) enterRoom();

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
    commandGoToHotspot(chosen);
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
    me.pendingSpot = {
      id: 'washroom',
      seatU: 0.562,
      seatV: 0.476,
      pose: 'bath',
      facing: -1
    };
    me.targetU = MIDDLE_DOOR_WALK.u;
    me.targetV = MIDDLE_DOOR_WALK.v;
    me.facing = MIDDLE_DOOR_WALK.u >= me.u ? 1 : -1;
    spawnClickRipple(MIDDLE_DOOR_WALK.u, MIDDLE_DOOR_WALK.v, '#38bdf8');
    playSfx('move');
    publishMyCharacter(true);
  }

  function toggleDoorEnterExit() {
    const me = getMe();
    if (!me.inRoom) {
      enterRoom();
    } else {
      startWalkToExitDoor();
    }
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

  // Wardrobe & Styling Actions
  function updateOutfitChipUI() {
    const chip = document.getElementById('current-outfit-chip');
    if (!chip) return;
    const myOutfit = validOutfit(state.outfits[state.myRole]);
    chip.textContent = OUTFIT_META[myOutfit].chip;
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
    preloadOutfitAssets('pajama');
    preloadOutfitAssets('hoodie');
    preloadOutfitAssets('date');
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

    // Update active interaction outfit immediately if one is playing
    if (state.activeInteraction) {
      state.activeInteraction.outfit = outfit;
    }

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

    if (acc !== 'none') {
      showToast(`✨ [${ACC_META[acc]}] 포인트를 착용했어요`);
    }
    publishMyCharacter(true);
    bumpAndPublishMeta();
  }

  // Natural Couple Skinship / Dedicated 2-Person Interactions
  function getFloorMeetingPointForPartner(partner) {
    if (partner.pose.startsWith('sleep')) {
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

    if (!me.inRoom) {
      enterRoom();
    }

    if (!partner.inRoom) {
      playSfx('love');
      spawnParticles(me.u, me.v, ['💌', '💗'], 9);
      sendSpeechBubble('얼른 방으로 돌아와 보고 싶어 ♥', false, true);
      showToast('연인이 외출 중이라 그리움 메시지를 보냈어요');
      return;
    }

    // If actor is currently sitting/lying down, stand up onto nearby floor to approach partner naturally
    if (me.pose.startsWith('sleep') || me.pose === 'sit_chair') {
      const wakePt = me.pose === 'sit_chair' ? { u: 0.418, v: 0.564 } : { u: 0.486, v: 0.692 };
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

    // Ensure clean floor anchor for the 2-person couple illustration
    const actorFloor = (actor.pose.startsWith('sleep') || actor.pose === 'sit_chair')
      ? getFloorMeetingPointForPartner(actor)
      : { u: actor.u, v: actor.v };
    const targetFloor = (target.pose.startsWith('sleep') || target.pose === 'sit_chair')
      ? getFloorMeetingPointForPartner(target)
      : { u: target.u, v: target.v };

    const anchor = clampToFloor(
      (actorFloor.u + targetFloor.u) * 0.5,
      (actorFloor.v + targetFloor.v) * 0.5
    );

    // If partner is offline/companion and was sitting/sleeping, gently stand them together for a natural embrace
    if (COMBINED_INTERACTIONS.has(type) && !isPartnerLiveOnline()) {
      if (target.pose.startsWith('sleep') || target.pose === 'sit_chair') {
        target.pose = 'idle';
        target.u = clampToFloor(anchor.u + 0.032, anchor.v).u;
        target.v = anchor.v;
        target.targetU = target.u;
        target.targetV = target.v;
      }
    }

    if (!actor.pose.startsWith('sleep') && actor.pose !== 'sit_chair') {
      actor.facing = target.u >= actor.u ? 1 : -1;
    }
    if (!target.pose.startsWith('sleep') && target.pose !== 'sit_chair') {
      target.facing = actor.u >= target.u ? 1 : -1;
    }

    const outfit = validOutfit(state.outfits[actorRole] || state.outfits.girl);
    preloadOutfitAssets(outfit);

    const interactionId = `${actorRole}_${type}_${now}_${Math.random().toString(36).slice(2, 5)}`;
    let duration = 3100;
    let loveDelta = 10;
    let logText = '';

    if (type === 'hug') {
      duration = 3400;
      loveDelta = 12;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v, '꼬옥 안아주기 ♥');
      spawnParticles(anchor.u, anchor.v, ['💗', '💕', '✨'], 12, 0.07);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님을 따뜻하게 안아줬어요 ♥`;
    } else if (type === 'kiss') {
      duration = 3100;
      loveDelta = 15;
      playSfx('kiss');
      spawnFloatingBadge(anchor.u, anchor.v, '달콤하게 쪽! ♥');
      spawnParticles(anchor.u, anchor.v, ['❤️', '💖', '💕', '✨'], 14, 0.08);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님에게 달콤하게 뽀뽀했어요 ♥`;
    } else if (type === 'pat') {
      duration = 3000;
      loveDelta = 10;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v, '다정하게 쓰담쓰담 ✨');
      spawnParticles(anchor.u, anchor.v, ['✨', '💛', '💗'], 11, 0.06);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님의 머리를 다정하게 쓰다듬어줬어요`;
    } else if (type === 'shower') {
      duration = 3400;
      loveDelta = 15;
      playSfx('love');
      spawnFloatingBadge(anchor.u, anchor.v - 0.02, '우리 둘이 하트포즈 ♥');
      spawnParticles(anchor.u, anchor.v, ['❤️', '💖', '💗', '✨', '🌸'], 18, 0.12);
      logText = `${state.names[actorRole]}님과 ${state.names[targetRole]}님이 함께 큰 하트 포즈를 만들었어요 ♥`;
    } else if (type === 'poke') {
      duration = 1300;
      loveDelta = 5;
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
          const me = getMe();
          const spot = me.pose === 'sleep_1' ? bed2 : bed1;
          partner.pose = 'walk';
          partner.pendingSpot = spot;
          partner.targetU = spot.walkU;
          partner.targetV = spot.walkV;
        } else if (userMsg.includes('옷') || userMsg.includes('파자마') || userMsg.includes('커플룩')) {
          reply = '우리 커플룩 맞춰 입으니까 너무 귀엽다 ♥';
        } else if (userMsg.includes('보고') || userMsg.includes('사랑')) {
          reply = '나도 너무 보고 싶고 사랑해 ♥';
        } else if (userMsg.includes('밥')) {
          reply = '맛있는 거 꼭 챙겨 먹자!';
        } else if (userMsg.includes('뭐해')) {
          reply = '방에서 네 생각 하고 있었지 ♥';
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
        playSfx('bubble');
        renderSpeechBubbleDOM(partnerRole);
      }
    }, 1450);
  }

  // --------------------------------------------------------------------------
  // 9. Overhead Speech Bubbles & Chat Composer
  // --------------------------------------------------------------------------
  function sendSpeechBubble(text, pinned = false, silentSystem = false) {
    const clean = text.trim();
    if (!clean) return;
    const me = getMe();

    const msgId = `${state.myRole}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    me.bubbleText = clean;
    me.bubblePinned = pinned;
    me.bubbleExpiresAt = pinned ? (Date.now() + 86400000 * 3) : (Date.now() + 8500);
    me.bubbleId = msgId;
    me.typingUntil = 0;
    if (!me.pose.startsWith('sleep')) me.hopVel = 0.0028;

    playSfx('bubble');
    if (isPureEmoji(clean)) {
      spawnParticles(me.u, me.v, [clean], 7, 0.06);
      state.loveScore = Math.min(100, state.loveScore + 4);
      updateLoveMeterUI();
    }

    renderSpeechBubbleDOM(state.myRole);
    publishMyCharacter(true);
    publishRealtimeEvent({
      kind: 'chat',
      id: msgId,
      role: state.myRole,
      text: clean,
      pinned,
      expiresAt: me.bubbleExpiresAt
    });

    if (!silentSystem) {
      addTimelineEntry(state.myRole, clean);
      maybeTriggerAICompanionReply('chat', clean);
    }
  }

  function renderSpeechBubbleDOM(role) {
    const ch = state.characters[role];
    const bubbleEl = document.getElementById(`bubble-${role}`);
    const textEl = document.getElementById(`bubble-text-${role}`);
    const pinEl = document.getElementById(`pin-tag-${role}`);
    if (!bubbleEl || !textEl || !pinEl) return;

    const now = Date.now();
    if (!ch.inRoom || !ch.bubbleText || (!ch.bubblePinned && now > ch.bubbleExpiresAt)) {
      bubbleEl.classList.add('hidden');
      return;
    }

    textEl.textContent = ch.bubbleText;
    pinEl.classList.toggle('hidden', !ch.bubblePinned);
    bubbleEl.classList.toggle('emoji-only', !ch.bubblePinned && isPureEmoji(ch.bubbleText));

    if (bubbleEl.dataset.lastId !== ch.bubbleId) {
      bubbleEl.dataset.lastId = ch.bubbleId;
      bubbleEl.classList.remove('hidden');
      bubbleEl.style.animation = 'none';
      void bubbleEl.offsetWidth;
      bubbleEl.style.animation = '';
    } else {
      bubbleEl.classList.remove('hidden');
    }
  }

  function addTimelineEntry(role, text, skipPublish = false) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry = {
      id: 'tl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      role,
      authorName: state.names[role],
      text,
      time: timeStr
    };
    state.timeline.unshift(entry);
    if (state.timeline.length > 50) state.timeline.length = 50;
    renderTimelineList();
    if (!skipPublish) bumpAndPublishMeta();
  }

  // --------------------------------------------------------------------------
  // 10. Pointer / Mouse / Touch Input on Isometric Room Canvas (LoL Controls)
  // --------------------------------------------------------------------------
  function findHotspotAt(u, v) {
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

  function isPointOnPartner(sx, sy) {
    const partner = getPartner();
    if (!partner.inRoom) return false;
    const pos = uvToScreen(partner.u, partner.v);
    const charH = roomRect.h * 0.215;
    const charW = charH * 0.48;
    if (partner.pose.startsWith('sleep')) {
      const slpW = roomRect.w * 0.225;
      return Math.hypot(sx - pos.x, sy - pos.y) < slpW * 0.42;
    }
    return (
      sx >= pos.x - charW * 0.65 &&
      sx <= pos.x + charW * 0.65 &&
      sy >= pos.y - charH * 1.02 &&
      sy <= pos.y + 10
    );
  }

  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);

    if (isPointOnPartner(sx, sy)) {
      openPartnerMenuAt(sx, sy);
      return;
    }
    const spot = findHotspotAt(u, v);
    if (spot && spot.pose) {
      commandGoToHotspot(spot, sx, sy);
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

    if (isPointOnPartner(sx, sy)) {
      openPartnerMenuAt(sx, sy);
      return;
    }

    const spot = findHotspotAt(u, v);
    if (spot) {
      commandGoToHotspot(spot, sx, sy);
      return;
    }

    commandMoveToFloor(u, v);
  });

  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { u, v } = screenToUv(sx, sy);

    const hintEl = document.getElementById('furniture-hint');
    if (isPointOnPartner(sx, sy)) {
      state.hoveredPartner = true;
      state.hoveredHotspot = null;
      if (hintEl) {
        hintEl.textContent = `${state.names[getPartnerRole()]}님과 스킨십하기`;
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
      hintEl.textContent = spot.label;
      hintEl.style.left = `${sx}px`;
      hintEl.style.top = `${sy}px`;
      hintEl.classList.remove('hidden');
    } else if (hintEl) {
      hintEl.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredHotspot = null;
    state.hoveredPartner = false;
    document.getElementById('furniture-hint')?.classList.add('hidden');
  });

  function openPartnerMenuAt(sx, sy) {
    hideContextMenus();
    const menu = document.getElementById('partner-context-menu');
    if (!menu) return;
    const clampedX = Math.max(150, Math.min(window.innerWidth - 150, sx));
    const clampedY = Math.max(120, sy - 20);
    menu.style.left = `${clampedX}px`;
    menu.style.top = `${clampedY}px`;
    menu.classList.remove('hidden');
    playSfx('switch');
  }

  // --------------------------------------------------------------------------
  // 11. 60fps Game Loop (Multi-Frame Walking, Dedicated Couple Poses & Outfits)
  // --------------------------------------------------------------------------
  let lastFrameTime = performance.now();
  let bedHeartTimer = 0;
  let walkStreamTimer = 0;

  function updatePhysics(dt, nowMs) {
    const dtSec = Math.min(0.05, dt / 1000);

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      if (!ch.inRoom) return;

      if (ch.hopOffset > 0 || ch.hopVel !== 0) {
        ch.hopOffset += ch.hopVel * (dt / 16.67);
        ch.hopVel -= 0.00038 * (dt / 16.67);
        if (ch.hopOffset <= 0) {
          ch.hopOffset = 0;
          ch.hopVel = 0;
        }
      }

      if (ch.pose === 'walk') {
        const du = ch.targetU - ch.u;
        const dv = ch.targetV - ch.v;
        const dist = Math.hypot(du, dv);
        const speed = 0.245;

        if (dist <= speed * dtSec || dist < 0.003) {
          ch.u = ch.targetU;
          ch.v = ch.targetV;
          ch.walkPhase = 0;

          if (ch.pendingSpot) {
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
        } else {
          const prevStepIdx = Math.floor(ch.walkPhase / Math.PI);
          ch.u += (du / dist) * speed * dtSec;
          ch.v += (dv / dist) * speed * dtSec;
          ch.walkPhase += dtSec * 16.5; // ~5.2 crisp footsteps per second
          const nextStepIdx = Math.floor(ch.walkPhase / Math.PI);

          if (Math.abs(du) > 0.002) ch.facing = du >= 0 ? 1 : -1;

          // Emit a subtle soft non-emoji floor dust ripple on each foot plant
          if (nextStepIdx !== prevStepIdx) {
            spawnStepDust(ch.u, ch.v);
          }

          if (role === state.myRole) {
            walkStreamTimer += dt;
            if (walkStreamTimer >= 120) {
              walkStreamTimer = 0;
              publishMyCharacter(false);
            }
          }
        }
      }
    });

    // Ambient Zzz or Co-sleeping Hearts when lying on the bed
    bedHeartTimer += dtSec;
    if (bedHeartTimer > 1.55) {
      bedHeartTimer = 0;
      const g = state.characters.girl;
      const b = state.characters.boy;
      const gSleep = g.inRoom && g.pose.startsWith('sleep');
      const bSleep = b.inRoom && b.pose.startsWith('sleep');
      if (gSleep && bSleep) {
        spawnParticles(0.51, 0.72, ['💗', '💤'], 2, 0.04);
      } else if (gSleep) {
        spawnParticles(0.47, 0.71, ['💤'], 1, 0.01);
      } else if (bSleep) {
        spawnParticles(0.53, 0.75, ['💤'], 1, 0.01);
      }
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
      if (p.life >= p.maxLife) state.particles.splice(i, 1);
    }

    state.clickRipples = state.clickRipples.filter(r => nowMs - r.bornAt < r.duration);
    state.stepDusts = state.stepDusts.filter(d => nowMs - d.bornAt < d.duration);
    state.floatingBadges = state.floatingBadges.filter(b => nowMs - b.bornAt < b.duration);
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

  // Vector Head Accessories (matching anime dark-brown ink outline #382a2c)
  function drawHeadAccessory(acc, poseMode, w, h) {
    if (!acc || acc === 'none') return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ink = '#382a2c';
    const isSide = poseMode !== 'idle'; // walk & sit sprites face 3/4 left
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

      // Left wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.75, -s * 1.05, s * 0.15);
      ctx.quadraticCurveTo(-s * 0.95, s * 0.85, 0, 0);
      ctx.fill();
      ctx.stroke();

      // Right wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 1.15, -s * 0.75, s * 1.05, s * 0.15);
      ctx.quadraticCurveTo(s * 0.95, s * 0.85, 0, 0);
      ctx.fill();
      ctx.stroke();

      // Center knot
      ctx.fillStyle = '#ff758f';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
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
        ctx.fill();
        ctx.stroke();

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
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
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
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(0, -chH * 0.34, cw * 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (acc === 'glasses') {
      const ey = -h * 0.678;
      const lensR = Math.max(5.5, w * 0.105);
      const gap = w * 0.145;
      const cx = isSide ? -w * 0.055 : 0;
      ctx.strokeStyle = '#2b2d42';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.75;

      ctx.beginPath();
      ctx.arc(cx - gap, ey, lensR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + gap, ey, lensR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bridge
      ctx.beginPath();
      ctx.moveTo(cx - gap + lensR, ey);
      ctx.quadraticCurveTo(cx, ey - 2.2, cx + gap - lensR, ey);
      ctx.stroke();
    }

    ctx.restore();
  }

  function isCombinedInteractionActive() {
    const inter = state.activeInteraction;
    if (!inter || !COMBINED_INTERACTIONS.has(inter.type)) return false;
    if (!state.characters.girl.inRoom || !state.characters.boy.inRoom) return false;
    return Boolean(getCoupleSprite(inter.outfit, inter.type));
  }

  function drawCombinedCoupleInteraction(inter, nowMs) {
    const sprite = getCoupleSprite(inter.outfit, inter.type);
    if (!sprite) return;

    const pos = uvToScreen(inter.u, inter.v);
    const elapsedMs = Math.max(0, Date.now() - inter.startedAt);
    const progress = Math.min(1, elapsedMs / inter.duration);

    // Smooth elastic pop-in & gentle affectionate sway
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
    // Overhead arm-heart sprite is slightly taller because arms arch above heads
    const heightFactor = inter.type === 'shower' ? 0.246 : 0.224;
    const baseH = roomRect.h * heightFactor * depthScale;
    const baseW = baseH * (sprite.naturalWidth / sprite.naturalHeight);

    ctx.save();
    // Warm soft floor contact shadow
    ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.36)' : 'rgba(25, 31, 40, 0.17)';
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y - 2, baseW * 0.38, baseW * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle pulsing rose aura ring on the wooden floor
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

  function drawCharacter(ch, nowMs) {
    if (!ch.inRoom) return;
    const outfit = validOutfit(state.outfits[ch.role]);
    const acc = validAcc(state.accessories[ch.role]);
    const pos = uvToScreen(ch.u, ch.v);

    // 1. Dedicated Isometric Sleeping Sprite on Bed (Outfit-aware!)
    if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
      const sleepImg = getCharSprite(ch.role, outfit, 'sleep');
      if (!sleepImg) return;

      const breathe = 1 + Math.sin(nowMs * 0.0028 + (ch.role === 'boy' ? 1.2 : 0)) * 0.012;
      const slpW = roomRect.w * 0.225;
      const slpH = slpW * (sleepImg.naturalHeight / sleepImg.naturalWidth);

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.save();
      ctx.rotate(-0.46);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
      ctx.beginPath();
      ctx.ellipse(0, slpH * 0.06, slpW * 0.44, slpH * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.scale(1, breathe);
      ctx.drawImage(sleepImg, -slpW * 0.5, -slpH * 0.5, slpW, slpH);
      ctx.restore();
      return;
    }

    // 2. Dedicated 3/4 Isometric Sitting Sprite in Desk Chair (Outfit-aware!)
    if (ch.pose === 'sit_chair') {
      const sitImg = getCharSprite(ch.role, outfit, 'sit');
      if (!sitImg) return;

      const sitH = roomRect.h * 0.215;
      const sitW = sitH * (sitImg.naturalWidth / sitImg.naturalHeight);
      const breathe = 1 + Math.sin(nowMs * 0.0032) * 0.008;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.scale(1, breathe);
      ctx.drawImage(sitImg, -sitW * 0.5, -sitH, sitW, sitH);
      drawHeadAccessory(acc, 'sit', sitW, sitH);
      ctx.restore();
      return;
    }

    // 3. Standing Idle & Multi-Frame Real Stride Walking (walk1 <-> walk2)
    let poseKey = 'idle';
    if (ch.pose === 'walk') {
      const stepIdx = Math.floor(ch.walkPhase / Math.PI) % 2;
      poseKey = stepIdx === 0 ? 'walk1' : 'walk2';
    }

    const sprite = getCharSprite(ch.role, outfit, poseKey);
    if (!sprite) return;

    const depthScale = 0.88 + ch.v * 0.22;
    const baseH = roomRect.h * 0.215 * depthScale;
    const baseW = baseH * (sprite.naturalWidth / sprite.naturalHeight);

    let pokeOffsetX = 0;
    const inter = state.activeInteraction;
    if (inter && inter.type === 'poke' && inter.actor === ch.role) {
      const elapsed = (Date.now() - inter.startedAt) / inter.duration;
      const other = state.characters[ch.role === 'girl' ? 'boy' : 'girl'];
      const dirToOther = other.u >= ch.u ? 1 : -1;
      pokeOffsetX = dirToOther * roomRect.w * 0.022 * Math.sin(Math.min(1, elapsed * 2) * Math.PI);
    }

    const hopPx = ch.hopOffset * roomRect.h;
    const strideSin = ch.pose === 'walk' ? Math.abs(Math.sin(ch.walkPhase)) : 0;
    const walkBob = ch.pose === 'walk' ? strideSin * (baseH * 0.032) : 0;
    const totalLift = walkBob + hopPx;

    ctx.save();
    // Floor contact shadow
    ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.34)' : 'rgba(25, 31, 40, 0.16)';
    ctx.beginPath();
    const shadowScale = Math.max(0.68, 1 - totalLift / (baseH * 0.55));
    ctx.ellipse(pos.x + pokeOffsetX, pos.y - 2, baseW * 0.36 * shadowScale, baseW * 0.135 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active player subtle indicator ring
    if (ch.role === state.myRole) {
      ctx.strokeStyle = ch.role === 'girl' ? 'rgba(255, 77, 109, 0.46)' : 'rgba(49, 130, 246, 0.46)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pos.x + pokeOffsetX, pos.y - 2, baseW * 0.41, baseW * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const idleWave = Math.sin(nowMs * 0.0034 + (ch.role === 'boy' ? 1.4 : 0));
    const scaleY = ch.pose === 'walk'
      ? (1 + (strideSin - 0.5) * 0.016)
      : (1 + idleWave * 0.010);
    const scaleMagX = ch.pose === 'walk'
      ? (1 - (strideSin - 0.5) * 0.012)
      : (1 - idleWave * 0.006);

    // Note: All walk1/walk2 sprites natively face LEFT (ch.facing === -1).
    // Front idle sprites stay unflipped so shirt buttons & left-chest heart embroidery remain true!
    const flipX = ch.pose === 'walk'
      ? (ch.facing === -1 ? 1 : -1)
      : 1;
    const walkLean = ch.pose === 'walk' ? (ch.facing * 0.022) : 0;

    ctx.translate(pos.x + pokeOffsetX, pos.y - totalLift);
    ctx.rotate(walkLean);
    ctx.scale(flipX * scaleMagX, scaleY);

    ctx.drawImage(sprite, -baseW * 0.5, -baseH, baseW, baseH);
    drawHeadAccessory(acc, ch.pose === 'walk' ? 'walk' : 'idle', baseW, baseH);
    ctx.restore();
  }

  function drawRoomLightingAndGadgets(nowMs) {
    if (state.tvOn) {
      ctx.save();
      tracePolyPath(TV_SCREEN_POLY);
      const pulse = 0.78 + Math.sin(nowMs * 0.004) * 0.12;
      const tvCenter = uvToScreen(0.750, 0.472);
      const grad = ctx.createLinearGradient(tvCenter.x - 30, tvCenter.y - 30, tvCenter.x + 30, tvCenter.y + 30);
      grad.addColorStop(0, `rgba(56, 189, 248, ${pulse})`);
      grad.addColorStop(0.5, `rgba(129, 140, 248, ${pulse})`);
      grad.addColorStop(1, `rgba(244, 114, 182, ${pulse})`);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    const someoneAtPC = !isCombinedInteractionActive() && (
      (state.characters.girl.inRoom && state.characters.girl.pose === 'sit_chair') ||
      (state.characters.boy.inRoom && state.characters.boy.pose === 'sit_chair')
    );
    if (someoneAtPC || state.lighting === 'night') {
      const pcPos = uvToScreen(0.312, 0.382);
      const rad = roomRect.w * 0.13;
      const g = ctx.createRadialGradient(pcPos.x, pcPos.y, 4, pcPos.x, pcPos.y, rad);
      g.addColorStop(0, 'rgba(96, 165, 250, 0.28)');
      g.addColorStop(1, 'rgba(96, 165, 250, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pcPos.x, pcPos.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.lighting === 'sunset') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(255, 224, 196, 0.28)';
      ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();
    } else if (state.lighting === 'night') {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 20, 38, 0.34)';
      ctx.fillRect(roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();
    }

    if (state.lampOn && (state.lighting === 'night' || state.lighting === 'sunset')) {
      const lampPos = uvToScreen(0.638, 0.425);
      const rad = roomRect.w * 0.24;
      const lg = ctx.createRadialGradient(lampPos.x, lampPos.y, 4, lampPos.x, lampPos.y + rad * 0.3, rad);
      lg.addColorStop(0, 'rgba(255, 214, 130, 0.44)');
      lg.addColorStop(0.5, 'rgba(255, 196, 100, 0.16)');
      lg.addColorStop(1, 'rgba(255, 196, 100, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lampPos.x, lampPos.y + rad * 0.2, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspotHoverRing(nowMs) {
    if (!state.hoveredHotspot) return;
    const sp = state.hoveredHotspot;
    const p = uvToScreen(sp.hitU, sp.hitV);
    const pulse = 1 + Math.sin(nowMs * 0.008) * 0.08;
    const rx = roomRect.w * 0.036 * pulse;
    const ry = rx * 0.55;
    ctx.save();
    ctx.strokeStyle = 'rgba(49, 130, 246, 0.75)';
    ctx.fillStyle = 'rgba(49, 130, 246, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawStepDustsAndRipples(nowMs) {
    state.stepDusts.forEach(d => {
      const t = Math.min(1, (nowMs - d.bornAt) / d.duration);
      const pos = uvToScreen(d.u, d.v);
      const r = 3 + t * 8;
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - t) * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - t * 4, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    state.clickRipples.forEach(r => {
      const t = Math.min(1, (nowMs - r.bornAt) / r.duration);
      const pos = uvToScreen(r.u, r.v);
      const maxRx = roomRect.w * 0.038;
      const rx = 4 + maxRx * t;
      const ry = rx * 0.52;
      const alpha = 1 - t;

      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const arrowDist = (1 - t) * 14 + 3;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y - 2);
      ctx.lineTo(pos.x - 4, pos.y - arrowDist - 5);
      ctx.lineTo(pos.x + 4, pos.y - arrowDist - 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  function drawParticlesAndBadges(nowMs) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    state.particles.forEach(p => {
      const ratio = p.life / p.maxLife;
      const alpha = ratio < 0.2 ? ratio / 0.2 : (1 - (ratio - 0.2) / 0.8);
      const pos = uvToScreen(p.u, p.v);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = `${Math.round(p.size)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.fillText(p.emoji, pos.x, pos.y);
    });
    ctx.restore();

    state.floatingBadges.forEach(b => {
      const t = Math.min(1, (nowMs - b.bornAt) / b.duration);
      const pos = uvToScreen(b.u, b.v - t * 0.055);
      const alpha = t < 0.74 ? 1 : (1 - (t - 0.74) / 0.26);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
      const padX = 13;
      const textW = ctx.measureText(b.text).width;
      const boxW = textW + padX * 2;
      const boxH = 28;
      ctx.fillStyle = 'rgba(255, 77, 109, 0.94)';
      ctx.beginPath();
      ctx.roundRect(pos.x - boxW * 0.5, pos.y - boxH * 0.5, boxW, boxH, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, pos.x, pos.y + 0.5);
      ctx.restore();
    });
  }

  function syncCharacterDOMOverlays() {
    const now = Date.now();
    const poseLabels = {
      idle: '',
      walk: '',
      sit_chair: '· 착석',
      sleep_1: '· 침대',
      sleep_2: '· 침대',
      bath: '· 세면실',
      out: '· 외출 중'
    };

    const combinedActive = isCombinedInteractionActive();
    const inter = state.activeInteraction;

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      const hudEl = document.getElementById(`char-hud-${role}`);
      const typingEl = document.getElementById(`typing-${role}`);
      const poseEl = document.getElementById(`pose-badge-${role}`);
      const presenceDot = document.getElementById(`presence-${role}`);

      if (presenceDot) {
        if (!ch.inRoom) {
          presenceDot.dataset.status = 'out';
        } else if (role === state.myRole || (ch.sessionId && now - ch.lastActiveAt < 25000)) {
          presenceDot.dataset.status = 'online';
        } else {
          presenceDot.dataset.status = 'away';
        }
      }

      if (!hudEl) return;
      if (!ch.inRoom) {
        hudEl.classList.add('hidden');
        return;
      }
      hudEl.classList.remove('hidden');

      let headX = 0;
      let headY = 0;
      let footOffset = 0;

      if (combinedActive && inter) {
        // Align each person's name tag & speech bubble neatly over their own side in the 2-person illustration!
        const cPos = uvToScreen(inter.u, inter.v);
        const depthScale = 0.88 + inter.v * 0.22;
        const heightFactor = inter.type === 'shower' ? 0.246 : 0.224;
        const cH = roomRect.h * heightFactor * depthScale;
        const boyOnLeft = (inter.outfit === 'daily' && inter.type !== 'shower');
        const sideSign = role === 'girl' ? (boyOnLeft ? 1 : -1) : (boyOnLeft ? -1 : 1);

        headX = cPos.x + sideSign * (cH * 0.22);
        headY = cPos.y - cH;
        footOffset = cH + 6;
      } else {
        const depthScale = 0.88 + ch.v * 0.22;
        const baseH = roomRect.h * 0.215 * depthScale;
        const pos = uvToScreen(ch.u, ch.v);

        headX = pos.x;
        headY = pos.y - baseH - ch.hopOffset * roomRect.h;
        footOffset = baseH + 4;

        if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
          const slpW = roomRect.w * 0.225;
          const slpH = slpW * 0.70;
          headX = pos.x - slpW * 0.26;
          headY = pos.y - slpH * 0.18;
          footOffset = slpH * 0.56;
        } else if (ch.pose === 'sit_chair') {
          const sitH = roomRect.h * 0.215;
          headY = pos.y - sitH;
          footOffset = sitH + 2;
        }
      }

      const safeX = Math.max(115, Math.min(window.innerWidth - 115, headX));
      const safeY = Math.max(92, headY);

      hudEl.style.transform = `translate3d(${Math.round(safeX)}px, ${Math.round(safeY)}px, 0)`;
      hudEl.style.setProperty('--foot-offset', `${Math.round(footOffset)}px`);

      if (poseEl) {
        const lbl = combinedActive ? '' : (poseLabels[ch.pose] || '');
        poseEl.textContent = lbl;
        poseEl.classList.toggle('hidden', !lbl);
      }

      const isTyping = now < ch.typingUntil;
      if (typingEl) typingEl.classList.toggle('hidden', !isTyping);

      renderSpeechBubbleDOM(role);
    });
  }

  function renderFrame(nowMs) {
    const dt = nowMs - lastFrameTime;
    lastFrameTime = nowMs;

    updatePhysics(dt, nowMs);

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (isReady(roomImg)) {
      ctx.save();
      ctx.shadowColor = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.09)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 14;
      ctx.drawImage(roomImg, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();
    }

    drawHotspotHoverRing(nowMs);
    drawStepDustsAndRipples(nowMs);

    if (isCombinedInteractionActive()) {
      drawCombinedCoupleInteraction(state.activeInteraction, nowMs);
    } else {
      const ordered = [state.characters.girl, state.characters.boy].sort((a, b) => a.v - b.v);
      ordered.forEach(ch => drawCharacter(ch, nowMs));

      if ((state.characters.girl.inRoom && state.characters.girl.pose === 'sit_chair') ||
          (state.characters.boy.inRoom && state.characters.boy.pose === 'sit_chair')) {
        drawClippedRoomOverlay(CHAIR_BACKREST_POLY);
      }
    }

    drawRoomLightingAndGadgets(nowMs);
    drawParticlesAndBadges(nowMs);
    syncCharacterDOMOverlays();

    requestAnimationFrame(renderFrame);
  }

  // --------------------------------------------------------------------------
  // 12. Real-Time Weather (User's KMA API Key + Open-Meteo Hybrid)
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
    try {
      data = await tryFetch(kmaUrl, 3200);
    } catch (_) {
      data = await tryFetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(kmaUrl)}`, 4500);
    }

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
  // 13. Couple Date Calendar, D-Day & Fridge Sticky Notes UI
  // --------------------------------------------------------------------------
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
    if (isPartnerLiveOnline()) {
      el.textContent = '지금 함께 접속 중 ♥';
    } else if (state.netConnected) {
      el.textContent = '실시간 방 연결됨';
    } else {
      el.textContent = '실시간 연결 중...';
    }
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
    updateSyncStatusBadge();
  }

  function updateLoveMeterUI() {
    const pct = Math.max(0, Math.min(100, Math.round(state.loveScore)));
    document.getElementById('love-bar-fill').style.width = `${pct}%`;
    document.getElementById('love-count-text').textContent = `${pct}%`;
  }

  function updateDockActiveStates() {
    const me = getMe();
    document.getElementById('act-chair-btn')?.classList.toggle('is-active', me.pose === 'sit_chair');
    document.getElementById('act-bed-btn')?.classList.toggle('is-active', me.pose === 'sleep_1' || me.pose === 'sleep_2');

    const doorBtn = document.getElementById('act-door-btn');
    const doorLbl = document.getElementById('door-btn-label');
    if (doorBtn && doorLbl) {
      if (!me.inRoom) {
        doorBtn.classList.add('is-active');
        doorLbl.textContent = '방 입장';
      } else {
        doorBtn.classList.remove('is-active');
        doorLbl.textContent = '외출';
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
    for (let d = 1; d <= lastDate; d++) {
      appendCell(year, month, d, false);
    }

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
        delBtn.title = '일정 삭제';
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
      empty.textContent = '아직 기록이 없어요. 말풍선을 보내거나 안아주기·옷장 코디를 해보세요!';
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

  function openFridgeDialog() {
    renderStickyNotes();
    document.getElementById('fridge-dialog').showModal();
  }

  // --------------------------------------------------------------------------
  // 14. Bulletproof Realtime Multiplayer Engine (MQTT over WSS + BroadcastChannel)
  // --------------------------------------------------------------------------
  let mqttClient = null;
  let brokerIdx = 0;
  let bcChannel = null;
  let lastHandledEventId = '';
  let handshakeTimer = null;

  function topicBase(code = state.roomCode) {
    return `coupleroom/v4/${code}`;
  }

  function serializeChar(ch) {
    return {
      role: ch.role,
      u: Number(ch.u.toFixed(4)),
      v: Number(ch.v.toFixed(4)),
      targetU: Number(ch.targetU.toFixed(4)),
      targetV: Number(ch.targetV.toFixed(4)),
      facing: ch.facing,
      pose: ch.pose,
      inRoom: ch.inRoom,
      outfit: state.outfits[ch.role],
      accessory: state.accessories[ch.role],
      bubbleText: ch.bubbleText || '',
      bubblePinned: Boolean(ch.bubblePinned),
      bubbleExpiresAt: ch.bubbleExpiresAt || 0,
      bubbleId: ch.bubbleId || '',
      typingUntil: ch.typingUntil || 0,
      lastActiveAt: Date.now(),
      sessionId: clientSessionId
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
      tvOn: state.tvOn,
      loveScore: state.loveScore,
      dateEvents: state.dateEvents,
      stickyNotes: state.stickyNotes,
      timeline: state.timeline.slice(0, 40)
    };
  }

  function publishMyCharacter(retain = true) {
    const me = getMe();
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

  function publishRealtimeEvent(evPayload) {
    evPayload.senderSession = clientSessionId;
    lastHandledEventId = evPayload.id || '';

    if (bcChannel) {
      try { bcChannel.postMessage({ type: 'event', payload: evPayload }); } catch (_) {}
    }
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(`${topicBase()}/event`, JSON.stringify(evPayload), {
        qos: 1,
        retain: false
      });
    }
  }

  function applyRemoteMeta(data) {
    if (!data || typeof data !== 'object') return;
    const incomingTs = Number(data.metaUpdatedAt || 0);
    if (incomingTs < state.metaUpdatedAt && data.updatedBy !== clientSessionId) {
      return;
    }

    state.metaUpdatedAt = Math.max(state.metaUpdatedAt, incomingTs);
    if (data.names) {
      if (data.names.girl) state.names.girl = data.names.girl;
      if (data.names.boy) state.names.boy = data.names.boy;
    }
    if (data.annivDate) state.annivDate = data.annivDate;
    if (data.outfits) {
      if (data.outfits.girl) {
        state.outfits.girl = validOutfit(data.outfits.girl);
        preloadOutfitAssets(state.outfits.girl);
      }
      if (data.outfits.boy) {
        state.outfits.boy = validOutfit(data.outfits.boy);
        preloadOutfitAssets(state.outfits.boy);
      }
    }
    if (data.accessories) {
      if (data.accessories.girl) state.accessories.girl = validAcc(data.accessories.girl);
      if (data.accessories.boy) state.accessories.boy = validAcc(data.accessories.boy);
    }
    if (typeof data.lampOn === 'boolean') state.lampOn = data.lampOn;
    if (typeof data.tvOn === 'boolean') state.tvOn = data.tvOn;
    if (typeof data.loveScore === 'number') {
      state.loveScore = data.loveScore;
      updateLoveMeterUI();
    }
    if (data.lighting && data.lighting !== state.lighting) {
      applyLightingMode(data.lighting, false);
    }
    if (Array.isArray(data.dateEvents)) state.dateEvents = data.dateEvents;
    if (Array.isArray(data.stickyNotes)) {
      state.stickyNotes = data.stickyNotes;
      renderStickyNotes();
    }
    if (Array.isArray(data.timeline) && data.timeline.length) {
      state.timeline = data.timeline;
      renderTimelineList();
    }

    persistLocalMeta();
    updateTopHudTexts();

    const wDlg = document.getElementById('wardrobe-dialog');
    if (wDlg && wDlg.open) syncWardrobeModalUI();

    const dlg = document.getElementById('profile-dialog');
    if (dlg && dlg.open) {
      const gIn = document.getElementById('input-name-girl');
      const bIn = document.getElementById('input-name-boy');
      const aIn = document.getElementById('input-anniv-date');
      if (document.activeElement !== gIn) gIn.value = state.names.girl;
      if (document.activeElement !== bIn) bIn.value = state.names.boy;
      if (document.activeElement !== aIn) aIn.value = state.annivDate;
    }
    const calDlg = document.getElementById('calendar-dialog');
    if (calDlg && calDlg.open) renderCalendarModal();
  }

  function applyRemoteCharacter(role, remote) {
    if (!remote || (role !== 'girl' && role !== 'boy')) return;

    // Auto-assign opposite role if user opened bare URL and sees this role actively controlled by partner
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
        me.inRoom = remote.inRoom !== false;
        if (remote.outfit) {
          state.outfits[role] = validOutfit(remote.outfit);
          preloadOutfitAssets(state.outfits[role]);
        }
        if (remote.accessory) state.accessories[role] = validAcc(remote.accessory);
        if (remote.bubblePinned && remote.bubbleText) {
          me.bubbleText = remote.bubbleText;
          me.bubblePinned = true;
          me.bubbleExpiresAt = remote.bubbleExpiresAt || (Date.now() + 86400000);
          me.bubbleId = remote.bubbleId || 'restored';
        }
        updateOutfitChipUI();
        updateDockActiveStates();
      }
      return;
    }

    const p = state.characters[role];
    const prevBubbleId = p.bubbleId;
    p.inRoom = remote.inRoom !== false;
    if (remote.facing) p.facing = remote.facing;
    if (remote.outfit) {
      state.outfits[role] = validOutfit(remote.outfit);
      preloadOutfitAssets(state.outfits[role]);
    }
    if (remote.accessory) {
      state.accessories[role] = validAcc(remote.accessory);
    }

    p.bubbleText = remote.bubbleText || '';
    p.bubblePinned = Boolean(remote.bubblePinned);
    p.bubbleExpiresAt = remote.bubbleExpiresAt || 0;
    p.bubbleId = remote.bubbleId || '';
    p.typingUntil = remote.typingUntil || 0;
    p.lastActiveAt = remote.lastActiveAt || 0;
    p.sessionId = remote.sessionId || '';

    if (p.bubbleId && p.bubbleId !== prevBubbleId && p.bubbleText && (p.bubblePinned || Date.now() < p.bubbleExpiresAt)) {
      playSfx('bubble');
    }

    const rTargetU = typeof remote.targetU === 'number' ? remote.targetU : (remote.u ?? p.u);
    const rTargetV = typeof remote.targetV === 'number' ? remote.targetV : (remote.v ?? p.v);
    const rPose = remote.pose === 'sit_gaming' ? 'sit_chair' : (remote.pose || 'idle');

    if (rPose === 'sit_chair' || rPose.startsWith('sleep_') || rPose === 'bath' || rPose === 'out') {
      p.u = remote.u ?? rTargetU;
      p.v = remote.v ?? rTargetV;
      p.targetU = p.u;
      p.targetV = p.v;
      p.pose = rPose;
    } else if (Math.hypot(rTargetU - p.u, rTargetV - p.v) > 0.006) {
      if (!state.initialSyncComplete || Math.hypot((remote.u ?? rTargetU) - p.u, (remote.v ?? rTargetV) - p.v) > 0.42) {
        p.u = remote.u ?? rTargetU;
        p.v = remote.v ?? rTargetV;
      }
      p.targetU = rTargetU;
      p.targetV = rTargetV;
      p.pose = Math.hypot(rTargetU - p.u, rTargetV - p.v) > 0.006 ? 'walk' : 'idle';
    } else {
      p.pose = rPose;
    }

    renderSpeechBubbleDOM(role);
    updateSyncStatusBadge();
  }

  function applyRemoteEvent(ev) {
    if (!ev || ev.senderSession === clientSessionId) return;
    if (ev.id && ev.id === lastHandledEventId) return;
    if (ev.id) lastHandledEventId = ev.id;

    if (ev.kind === 'interaction') {
      if (typeof ev.loveScore === 'number') {
        state.loveScore = ev.loveScore;
        updateLoveMeterUI();
      }
      if (ev.outfit && ev.actor) {
        state.outfits[ev.actor] = validOutfit(ev.outfit);
      }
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
      const wDlg = document.getElementById('wardrobe-dialog');
      if (wDlg && wDlg.open) syncWardrobeModalUI();
    } else if (ev.kind === 'chat' && ev.role && ev.role !== state.myRole) {
      const p = state.characters[ev.role];
      p.bubbleText = ev.text;
      p.bubblePinned = Boolean(ev.pinned);
      p.bubbleExpiresAt = ev.expiresAt || (Date.now() + 8500);
      p.bubbleId = ev.id;
      p.typingUntil = 0;
      if (!p.pose.startsWith('sleep')) p.hopVel = 0.0028;
      if (isPureEmoji(ev.text)) spawnParticles(p.u, p.v, [ev.text], 7, 0.06);
      playSfx('bubble');
      renderSpeechBubbleDOM(ev.role);
    }
  }

  function connectRealtimeRoom(code) {
    state.initialSyncComplete = false;
    clearTimeout(handshakeTimer);

    document.getElementById('display-room-code').textContent = code.toUpperCase();
    document.getElementById('custom-room-input').value = code;

    if (bcChannel) {
      try { bcChannel.close(); } catch (_) {}
    }
    if ('BroadcastChannel' in window) {
      bcChannel = new BroadcastChannel('coupleroom_v4_' + code);
      bcChannel.onmessage = e => {
        const msg = e.data;
        if (!msg) return;
        if (msg.type === 'meta') applyRemoteMeta(msg.payload);
        else if (msg.type === 'char') applyRemoteCharacter(msg.role, msg.payload);
        else if (msg.type === 'event') applyRemoteEvent(msg.payload);
        else if (msg.type === 'who_is_here') {
          publishMyCharacter(false);
          if (state.metaUpdatedAt > 0) {
            bcChannel.postMessage({ type: 'meta', payload: serializeMeta() });
          }
        }
      };
      bcChannel.postMessage({ type: 'who_is_here' });
    }

    if (mqttClient) {
      try { mqttClient.end(true); } catch (_) {}
      mqttClient = null;
    }

    if (typeof window.mqtt === 'undefined') {
      console.warn('MQTT library missing');
      return;
    }

    const brokerUrl = MQTT_BROKERS[brokerIdx % MQTT_BROKERS.length];
    mqttClient = window.mqtt.connect(brokerUrl, {
      clientId: `cr4_${clientSessionId}_${Math.random().toString(36).slice(2, 6)}`,
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 2500,
      keepalive: 30
    });

    mqttClient.on('connect', () => {
      state.netConnected = true;
      updateSyncStatusBadge();
      const base = topicBase(code);
      mqttClient.subscribe([
        `${base}/meta`,
        `${base}/char/girl`,
        `${base}/char/boy`,
        `${base}/event`
      ], { qos: 1 }, () => {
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
        const str = new TextDecoder().decode(buf);
        if (!str) return;
        data = JSON.parse(str);
      } catch (_) {
        return;
      }

      if (topic.endsWith('/meta')) {
        applyRemoteMeta(data);
      } else if (topic.endsWith('/char/girl')) {
        applyRemoteCharacter('girl', data);
      } else if (topic.endsWith('/char/boy')) {
        applyRemoteCharacter('boy', data);
      } else if (topic.endsWith('/event')) {
        applyRemoteEvent(data);
      }
    });

    mqttClient.on('error', () => {
      state.netConnected = false;
      updateSyncStatusBadge();
      brokerIdx++;
    });

    mqttClient.on('offline', () => {
      state.netConnected = false;
      updateSyncStatusBadge();
    });
  }

  setInterval(() => {
    if (document.visibilityState === 'visible' && state.initialSyncComplete) {
      publishMyCharacter(true);
    }
    updateSyncStatusBadge();
  }, 9000);

  // --------------------------------------------------------------------------
  // 15. UI Event Bindings & Instant Profile / Wardrobe Auto-Save
  // --------------------------------------------------------------------------
  function applyLightingMode(mode, shouldSync = true) {
    state.lighting = mode;
    localStorage.setItem('couple_lighting', mode);
    document.body.dataset.lighting = mode;
    const iconMap = { day: '☀️', sunset: '🌅', night: '🌙' };
    const labelMap = { day: '낮 햇살', sunset: '노을 감성', night: '무드등 밤' };
    document.getElementById('lighting-icon').textContent = iconMap[mode] || '☀️';
    document.getElementById('lighting-label').textContent = labelMap[mode] || '낮 햇살';
    if (shouldSync) bumpAndPublishMeta();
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
    // Wardrobe Triggers & Controls
    document.getElementById('act-wardrobe-btn')?.addEventListener('click', openWardrobeDialog);
    document.getElementById('open-wardrobe-side-btn')?.addEventListener('click', openWardrobeDialog);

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

    document.getElementById('toggle-lighting-btn').addEventListener('click', () => {
      const order = ['day', 'sunset', 'night'];
      const next = order[(order.indexOf(state.lighting) + 1) % order.length];
      playSfx('switch');
      applyLightingMode(next, true);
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

    // Chat Composer & Typing Indicator
    const chatInput = document.getElementById('chat-input');
    const pinCheck = document.getElementById('pin-bubble-check');
    let lastTypingBroadcast = 0;

    chatInput.addEventListener('input', () => {
      const now = Date.now();
      const me = getMe();
      me.typingUntil = chatInput.value.trim() ? now + 2600 : 0;
      if (now - lastTypingBroadcast > 900) {
        lastTypingBroadcast = now;
        publishMyCharacter(false);
      }
    });

    document.getElementById('chat-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      sendSpeechBubble(val, pinCheck.checked);
      chatInput.value = '';
    });

    document.querySelectorAll('.emoji-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.emoji, false));
    });
    document.querySelectorAll('.phrase-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.phrase, false));
    });

    // Dock Furniture, Middle Door & Couple Action Buttons
    document.getElementById('act-chair-btn').addEventListener('click', toggleSitChair);
    document.getElementById('act-bed-btn').addEventListener('click', toggleLieOnBed);
    document.getElementById('act-door-btn').addEventListener('click', toggleDoorEnterExit);

    document.getElementById('door-menu-exit-btn').addEventListener('click', startWalkToExitDoor);
    document.getElementById('door-menu-wash-btn').addEventListener('click', startWalkToWashroom);

    document.querySelectorAll('[data-couple]').forEach(btn => {
      btn.addEventListener('click', () => requestCoupleInteraction(btn.dataset.couple));
    });

    document.querySelectorAll('[data-couple-action]').forEach(btn => {
      btn.addEventListener('click', () => requestCoupleInteraction(btn.dataset.coupleAction));
    });

    // Calendar Controls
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

    // Fridge Sticky Notes Form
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
      if (e.key === 'Enter' && document.activeElement === document.body) {
        const anyDialogOpen = document.querySelector('dialog[open]');
        if (!anyDialogOpen) {
          e.preventDefault();
          chatInput.focus();
        }
      } else if (e.key === 'Escape') {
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
  updateLoveMeterUI();
  renderStickyNotes();
  renderTimelineList();
  initWeatherWithGeo();
  connectRealtimeRoom(state.roomCode);
  requestAnimationFrame(renderFrame);
})();
