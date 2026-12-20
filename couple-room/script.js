/* ==========================================================================
   Couple Room Engine — LoL Click-to-Move, Realtime Bubbles, KMA Weather & Firebase
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Constants, Coordinates & Isometric Room Geometry (Normalized 0..1 on 809x711)
  // --------------------------------------------------------------------------
  const KMA_AUTH_KEY = '2WHPjj_CTyOhz44_wl8j4A';

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAsSq73zXeT8K7LDGjEzeE73dElgX6ig-Tc',
    authDomain: 'finn-code.firebaseapp.com',
    projectId: 'finn-code',
    storageBucket: 'finn-code.firebasestorage.app',
    messagingSenderId: '144640970098',
    appId: '1:144640970098:web:644cc1895f9483fec421eb',
    measurementId: 'G-1SFK5060BM'
  };

  const ROOM_NATIVE_W = 809;
  const ROOM_NATIVE_H = 711;

  // Walkable wooden floor polygon (verified pixel-accurate)
  const FLOOR_POLY = [
    { u: 0.5147, v: 0.4572 },
    { u: 0.5894, v: 0.5074 },
    { u: 0.5926, v: 0.5528 },
    { u: 0.7176, v: 0.6322 },
    { u: 0.7849, v: 0.6532 },
    { u: 0.9100, v: 0.6880 },
    { u: 0.8489, v: 0.7456 },
    { u: 0.7923, v: 0.7180 },
    { u: 0.6428, v: 0.6322 },
    { u: 0.4324, v: 0.7423 },
    { u: 0.3758, v: 0.7618 },
    { u: 0.3363, v: 0.6937 },
    { u: 0.2616, v: 0.6208 },
    { u: 0.3203, v: 0.5803 },
    { u: 0.4143, v: 0.5236 },
    { u: 0.4378, v: 0.5025 }
  ];

  // Occlusion Polygons (overdrawn from room_iso.png so characters sit inside chair & tuck under blanket!)
  const CHAIR_BACKREST_POLY = [
    { u: 0.362, v: 0.432 },
    { u: 0.406, v: 0.406 },
    { u: 0.406, v: 0.516 },
    { u: 0.354, v: 0.534 }
  ];

  const BED_BLANKET_POLY = [
    { u: 0.474, v: 0.734 },
    { u: 0.643, v: 0.634 },
    { u: 0.790, v: 0.732 },
    { u: 0.790, v: 0.840 },
    { u: 0.576, v: 0.900 },
    { u: 0.576, v: 0.808 }
  ];

  const BED_HEADBOARD_POLY = [
    { u: 0.362, v: 0.766 },
    { u: 0.510, v: 0.862 },
    { u: 0.790, v: 0.752 },
    { u: 0.790, v: 0.845 },
    { u: 0.510, v: 0.968 },
    { u: 0.362, v: 0.862 }
  ];

  const TV_SCREEN_POLY = [
    { u: 0.703, v: 0.404 },
    { u: 0.797, v: 0.465 },
    { u: 0.797, v: 0.540 },
    { u: 0.703, v: 0.478 }
  ];

  // Furniture Hotspots & Anchors
  const HOTSPOTS = [
    {
      id: 'gaming_chair',
      label: '🪑 게이밍 의자에 앉기',
      hitU: 0.356, hitV: 0.495, hitR: 0.055,
      walkU: 0.372, walkV: 0.548,
      seatU: 0.346, seatV: 0.508,
      pose: 'sit_gaming', facing: -1
    },
    {
      id: 'study_chair',
      label: '🪑 원목 테이블에 앉기',
      hitU: 0.276, hitV: 0.685, hitR: 0.058,
      walkU: 0.336, walkV: 0.682,
      seatU: 0.288, seatV: 0.704,
      pose: 'sit_study', facing: -1
    },
    {
      id: 'bed_1',
      label: '🛏️ 왼쪽 베개에 눕기',
      hitU: 0.470, hitV: 0.745, hitR: 0.068,
      walkU: 0.452, walkV: 0.728,
      seatU: 0.448, seatV: 0.766,
      pose: 'sleep_1', facing: 1
    },
    {
      id: 'bed_2',
      label: '🛏️ 오른쪽 베개에 눕기',
      hitU: 0.585, hitV: 0.765, hitR: 0.082,
      walkU: 0.548, walkV: 0.692,
      seatU: 0.502, seatV: 0.798,
      pose: 'sleep_2', facing: 1
    },
    {
      id: 'front_door',
      label: '🚪 현관문 (외출 / 입장)',
      hitU: 0.895, hitV: 0.555, hitR: 0.068,
      walkU: 0.892, walkV: 0.678
    },
    {
      id: 'bath_door',
      label: '🚿 세면실 다녀오기',
      hitU: 0.562, hitV: 0.390, hitR: 0.052,
      walkU: 0.565, walkV: 0.486,
      seatU: 0.568, seatV: 0.468,
      pose: 'bath', facing: 1
    },
    {
      id: 'fridge',
      label: '📌 냉장고 포스트잇 메모',
      hitU: 0.472, hitV: 0.380, hitR: 0.048
    },
    {
      id: 'floor_lamp',
      label: '💡 스탠드 무드등 켜기/끄기',
      hitU: 0.648, hitV: 0.415, hitR: 0.044
    },
    {
      id: 'tv_switch',
      label: '🎮 TV & 스위치 켜기/끄기',
      hitU: 0.750, hitV: 0.475, hitR: 0.052
    }
  ];

  // --------------------------------------------------------------------------
  // 2. State Management
  // --------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  const initialRoom = (urlParams.get('room') || localStorage.getItem('couple_room_code') || 'couple-home')
    .trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'couple-home';

  const savedRole = urlParams.get('role') || localStorage.getItem('couple_my_role') || 'girl';
  const clientSessionId = 'sess_' + Math.random().toString(36).slice(2, 10);

  const state = {
    roomCode: initialRoom,
    myRole: savedRole === 'boy' ? 'boy' : 'girl',
    soundEnabled: localStorage.getItem('couple_sound') !== 'off',
    aiCompanion: localStorage.getItem('couple_ai_companion') !== 'off',
    lighting: localStorage.getItem('couple_lighting') || 'day', // 'day' | 'sunset' | 'night'
    lampOn: true,
    tvOn: false,
    loveScore: 45,
    names: {
      girl: localStorage.getItem('couple_name_girl') || '유진',
      boy: localStorage.getItem('couple_name_boy') || '민준'
    },
    annivDate: localStorage.getItem('couple_anniv_date') || getOffsetDateString(-100),

    characters: {
      girl: {
        role: 'girl',
        u: 0.475, v: 0.605,
        targetU: 0.475, targetV: 0.605,
        facing: 1, // 1 = right/front-right, -1 = left/front-left
        pose: 'idle', // 'idle' | 'walk' | 'sit_gaming' | 'sit_study' | 'sleep_1' | 'sleep_2' | 'bath' | 'out'
        inRoom: true,
        walkPhase: 0,
        pendingSpot: null,
        pendingCoupleAction: null,
        bubbleText: '',
        bubblePinned: false,
        bubbleExpiresAt: 0,
        bubbleId: '',
        typingUntil: 0,
        blushUntil: 0,
        hopOffset: 0,
        hopVel: 0,
        leanAngle: 0,
        lastActiveAt: Date.now(),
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
        bubbleText: '오늘 하루도 고생 많았어 ♥',
        bubblePinned: false,
        bubbleExpiresAt: Date.now() + 9000,
        bubbleId: 'init_welcome',
        typingUntil: 0,
        blushUntil: 0,
        hopOffset: 0,
        hopVel: 0,
        leanAngle: 0,
        lastActiveAt: 0,
        sessionId: ''
      }
    },

    // Active synchronized couple interaction animation
    activeInteraction: null, // { id, type, actor, startedAt, duration, centerU, centerV }

    // Visual effects on canvas
    clickRipples: [], // LoL-style ground movement indicators
    particles: [],    // Hearts, sparkles, dust puffs, Zzz, soap bubbles
    floatingBadges: [], // "쪽! 💋", "꼬옥 🫂", "콕! 👉"

    // Shared Couple Data (Synced with Firestore)
    dateEvents: JSON.parse(localStorage.getItem('couple_date_events') || 'null') || getDefaultDateEvents(),
    stickyNotes: JSON.parse(localStorage.getItem('couple_sticky_notes') || 'null') || [
      { id: 'n1', text: '냉장고에 좋아하는 간식 넣어뒀어! 챙겨 먹기 💕', author: 'girl', color: '#FFF3BF', createdAt: '오늘' },
      { id: 'n2', text: '이번 주말 데이트 따뜻하게 입고 만나자 🧣', author: 'boy', color: '#D0EBFF', createdAt: '오늘' }
    ],
    timeline: JSON.parse(localStorage.getItem('couple_timeline') || '[]'),

    // Calendar UI state
    calCursor: new Date(),
    calSelectedDate: formatDateStr(new Date()),
    selectedDateCat: '🍽️ 맛집',
    selectedStickyColor: '#FFF3BF',

    // Hover state
    hoveredHotspot: null,
    hoveredPartner: false,
    hasMovedOnce: false
  };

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

      if (kind === 'move') {
        tone(520, 680, 0.065, 0.045, 'sine');
      } else if (kind === 'bubble') {
        tone(580, 880, 0.09, 0.065, 'sine');
        tone(880, 1120, 0.08, 0.04, 'sine', 0.055);
      } else if (kind === 'love') {
        tone(523.25, 523.25, 0.18, 0.06, 'triangle', 0);
        tone(659.25, 659.25, 0.18, 0.06, 'triangle', 0.07);
        tone(783.99, 1046.5, 0.28, 0.07, 'sine', 0.14);
      } else if (kind === 'kiss') {
        tone(740, 1320, 0.12, 0.07, 'sine', 0);
        tone(980, 1480, 0.14, 0.05, 'triangle', 0.09);
      } else if (kind === 'door') {
        tone(340, 260, 0.12, 0.06, 'triangle', 0);
        tone(440, 520, 0.14, 0.05, 'sine', 0.11);
      } else if (kind === 'switch') {
        tone(700, 920, 0.05, 0.04, 'sine');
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
    }, 2700);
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
  // 5. Isometric Geometry Math (Point-in-Polygon & Closest Floor Clamping)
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
  // 6. Canvas & Asset Loading
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('room-canvas');
  const ctx = canvas.getContext('2d');

  const images = {
    room: new Image(),
    girl: new Image(),
    boy: new Image()
  };
  let assetsReady = 0;
  function onAssetLoad() { assetsReady++; }
  images.room.onload = onAssetLoad;
  images.girl.onload = onAssetLoad;
  images.boy.onload = onAssetLoad;
  images.room.src = 'assets/room_iso.png';
  images.girl.src = 'assets/char_girl.png';
  images.boy.src = 'assets/char_boy.png';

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
  // 7. Particles, LoL Click Ripples & Visual FX
  // --------------------------------------------------------------------------
  function spawnClickRipple(u, v, color = '#10b981') {
    state.clickRipples.push({
      u, v,
      color,
      bornAt: performance.now(),
      duration: 620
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
        size: 15 + Math.random() * 11,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.7
      });
    }
  }

  function spawnFloatingBadge(u, v, text) {
    state.floatingBadges.push({
      u, v: v - 0.16,
      text,
      bornAt: performance.now(),
      duration: 1450
    });
  }

  // --------------------------------------------------------------------------
  // 8. Character Commands, Furniture Actions & Couple Interactions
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
    return Boolean(p.sessionId && p.sessionId !== clientSessionId && (Date.now() - p.lastActiveAt < 28000));
  }

  function dismissGuideOnce() {
    if (state.hasMovedOnce) return;
    state.hasMovedOnce = true;
    const guide = document.getElementById('control-guide-toast');
    if (guide) guide.classList.add('fade-out');
  }

  function hidePartnerMenu() {
    const menu = document.getElementById('partner-context-menu');
    if (menu) menu.classList.add('hidden');
  }

  function commandMoveToFloor(rawU, rawV) {
    const me = getMe();
    dismissGuideOnce();
    hidePartnerMenu();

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
    syncMyCharacterToFirebase();
    updateDockActiveStates();
  }

  function commandGoToHotspot(spot) {
    const me = getMe();
    dismissGuideOnce();
    hidePartnerMenu();

    if (spot.id === 'fridge') {
      openFridgeDialog();
      return;
    }
    if (spot.id === 'floor_lamp') {
      state.lampOn = !state.lampOn;
      playSfx('switch');
      showToast(state.lampOn ? '💡 스탠드 무드등을 켰어요' : '💡 스탠드 무드등을 껐어요');
      syncRoomStateToFirebase();
      return;
    }
    if (spot.id === 'tv_switch') {
      state.tvOn = !state.tvOn;
      playSfx('switch');
      showToast(state.tvOn ? '🎮 닌텐도 스위치 & TV를 켰어요!' : '📺 TV를 껐어요');
      syncRoomStateToFirebase();
      return;
    }
    if (spot.id === 'front_door') {
      toggleDoorEnterExit();
      return;
    }

    if (!me.inRoom) {
      enterRoom();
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
    syncMyCharacterToFirebase();
  }

  function toggleSitChair() {
    const me = getMe();
    const partner = getPartner();
    if (!me.inRoom) enterRoom();

    if (me.pose === 'sit_gaming' || me.pose === 'sit_study') {
      // Stand up onto nearby floor
      const standPt = clampToFloor(me.u + 0.05, me.v + 0.04);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }

    const gamingSpot = HOTSPOTS.find(h => h.id === 'gaming_chair');
    const studySpot = HOTSPOTS.find(h => h.id === 'study_chair');
    const chosen = partner.pose === 'sit_gaming' ? studySpot : gamingSpot;
    commandGoToHotspot(chosen);
  }

  function toggleLieOnBed() {
    const me = getMe();
    const partner = getPartner();
    if (!me.inRoom) enterRoom();

    if (me.pose === 'sleep_1' || me.pose === 'sleep_2') {
      const standPt = clampToFloor(0.49, 0.65);
      commandMoveToFloor(standPt.u, standPt.v);
      return;
    }

    const bed1 = HOTSPOTS.find(h => h.id === 'bed_1');
    const bed2 = HOTSPOTS.find(h => h.id === 'bed_2');
    // Default girl -> pillow 1, boy -> pillow 2 unless occupied
    let chosen = state.myRole === 'girl' ? bed1 : bed2;
    if (partner.pose === chosen.pose) {
      chosen = chosen === bed1 ? bed2 : bed1;
    }
    commandGoToHotspot(chosen);
  }

  function toggleDoorEnterExit() {
    const me = getMe();
    if (!me.inRoom) {
      enterRoom();
    } else {
      // Walk to front door then exit
      const doorSpot = HOTSPOTS.find(h => h.id === 'front_door');
      me.pose = 'walk';
      me.pendingCoupleAction = null;
      me.pendingSpot = { id: 'exit_now' };
      me.targetU = doorSpot.walkU;
      me.targetV = doorSpot.walkV;
      me.facing = 1;
      spawnClickRipple(doorSpot.walkU, doorSpot.walkV, '#f59e0b');
      playSfx('move');
      syncMyCharacterToFirebase();
    }
  }

  function enterRoom() {
    const me = getMe();
    me.inRoom = true;
    me.u = 0.895;
    me.v = 0.678;
    me.targetU = 0.745;
    me.targetV = 0.635;
    me.pose = 'walk';
    me.facing = -1;
    me.pendingSpot = null;
    playSfx('door');
    sendSpeechBubble('다녀왔어! 🏠💗', false, true);
    addTimelineEntry(state.myRole, `${state.names[state.myRole]}님이 방으로 들어왔어요 🏠`);
    updateDockActiveStates();
    syncMyCharacterToFirebase();
  }

  function completeExitRoom() {
    const me = getMe();
    me.inRoom = false;
    me.pose = 'out';
    me.pendingSpot = null;
    playSfx('door');
    showToast('🚪 외출 중 상태로 전환되었어요. 언제든 다시 들어올 수 있어요!');
    addTimelineEntry(state.myRole, `${state.names[state.myRole]}님이 잠시 외출했어요 🚪`);
    updateDockActiveStates();
    syncMyCharacterToFirebase();
  }

  // Couple Skinship / Interactions
  function requestCoupleInteraction(type) {
    const me = getMe();
    const partner = getPartner();
    hidePartnerMenu();
    dismissGuideOnce();

    if (!me.inRoom) {
      enterRoom();
    }

    if (!partner.inRoom) {
      playSfx('love');
      spawnParticles(me.u, me.v, ['💌', '💗', '🥺'], 10);
      sendSpeechBubble('얼른 방으로 돌아와 보고 싶어 💌', false, true);
      showToast('연인이 외출 중이라 그리움 하트 메시지를 보냈어요 💌');
      return;
    }

    if (type === 'shower') {
      executeCoupleInteraction('shower', state.myRole, true);
      return;
    }

    const dist = Math.hypot(partner.u - me.u, partner.v - me.v);
    if (dist <= 0.085) {
      executeCoupleInteraction(type, state.myRole, true);
    } else {
      // Walk right next to partner first!
      const approachOffset = me.u <= partner.u ? -0.052 : 0.052;
      const dest = clampToFloor(partner.u + approachOffset, partner.v + 0.008);
      me.pose = 'walk';
      me.pendingSpot = null;
      me.pendingCoupleAction = type;
      me.targetU = dest.u;
      me.targetV = dest.v;
      me.facing = partner.u >= me.u ? 1 : -1;
      spawnClickRipple(partner.u, partner.v, '#ff4d6d');
      playSfx('move');
      syncMyCharacterToFirebase();
    }
  }

  function executeCoupleInteraction(type, actorRole, broadcast = false) {
    const actor = state.characters[actorRole];
    const targetRole = actorRole === 'girl' ? 'boy' : 'girl';
    const target = state.characters[targetRole];
    const now = Date.now();
    const midU = (actor.u + target.u) * 0.5;
    const midV = (actor.v + target.v) * 0.5;

    // Face each other if not sleeping
    if (!actor.pose.startsWith('sleep')) {
      actor.facing = target.u >= actor.u ? 1 : -1;
    }
    if (!target.pose.startsWith('sleep')) {
      target.facing = actor.u >= target.u ? 1 : -1;
    }

    const interactionId = `${actorRole}_${type}_${now}`;
    let duration = 2600;
    let loveDelta = 8;
    let logText = '';

    if (type === 'hug') {
      duration = 3200;
      loveDelta = 12;
      actor.blushUntil = now + 3800;
      target.blushUntil = now + 3800;
      playSfx('love');
      spawnFloatingBadge(midU, midV, '🫂 꼬옥 안아주기!');
      spawnParticles(midU, midV, ['💗', '💕', '🫂', '✨'], 14, 0.07);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님을 따뜻하게 안아줬어요 🫂`;
    } else if (type === 'kiss') {
      duration = 2400;
      loveDelta = 15;
      actor.blushUntil = now + 4200;
      target.blushUntil = now + 4200;
      target.hopVel = 0.0042;
      playSfx('kiss');
      spawnFloatingBadge(midU, midV, '쪽! 💋');
      spawnParticles(midU, midV, ['💋', '❤️', '💖', '🥰'], 16, 0.08);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님에게 달콤하게 뽀뽀했어요 💋`;
    } else if (type === 'pat') {
      duration = 2500;
      loveDelta = 9;
      target.blushUntil = now + 3200;
      playSfx('love');
      spawnFloatingBadge(target.u, target.v - 0.02, '👋 쓰담쓰담 ✨');
      spawnParticles(target.u, target.v, ['✨', '🥰', '🎵', '💛'], 11, 0.06);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님의 머리를 쓰다듬어줬어요 👋`;
    } else if (type === 'poke') {
      duration = 1400;
      loveDelta = 5;
      target.hopVel = 0.0055;
      playSfx('bubble');
      spawnFloatingBadge(target.u, target.v - 0.02, '콕! 👉');
      spawnParticles(target.u, target.v, ['❗', '😆', '💫'], 8, 0.05);
      logText = `${state.names[actorRole]}님이 ${state.names[targetRole]}님의 볼을 콕 찔렀어요 👉`;
    } else if (type === 'shower') {
      duration = 2800;
      loveDelta = 15;
      actor.blushUntil = now + 3500;
      target.blushUntil = now + 3500;
      actor.hopVel = 0.004;
      target.hopVel = 0.004;
      playSfx('love');
      spawnFloatingBadge(midU, midV - 0.03, '💝 사랑해 하트 폭죽!');
      spawnParticles(actor.u, actor.v, ['❤️', '💖', '💝', '✨', '🌸'], 16, 0.14);
      spawnParticles(target.u, target.v, ['💗', '💕', '💘', '✨'], 16, 0.14);
      logText = `${state.names[actorRole]}님이 방 가득 하트 폭죽을 터뜨렸어요 💝`;
    }

    state.activeInteraction = {
      id: interactionId,
      type,
      actor: actorRole,
      startedAt: now,
      duration
    };

    state.loveScore = Math.min(100, state.loveScore + loveDelta);
    updateLoveMeterUI();

    if (broadcast) {
      addTimelineEntry(actorRole, logText);
      broadcastInteractionToFirebase({ id: interactionId, type, actor: actorRole, at: now });
      maybeTriggerAICompanionReply(type);
    }
  }

  // Solo / Offline Cute Partner Auto-Reaction
  function maybeTriggerAICompanionReply(triggerKind, userMsg = '') {
    if (!state.aiCompanion || isPartnerLiveOnline()) return;
    const partnerRole = getPartnerRole();
    const partner = getPartner();
    if (!partner.inRoom) return;

    setTimeout(() => {
      if (isPartnerLiveOnline()) return;
      let reply = '';
      if (triggerKind === 'hug') {
        const pool = ['품이 너무 따뜻해 🫂💗', '헤헤 충전 완료! 🥰', '더 꽉 안아줘 ♥'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'kiss') {
        const pool = ['심장 터지겠어.. 😳💋', '나도 쪽! 😘♥', '헤헤 부끄럽잖아 🥰'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'pat') {
        const pool = ['기분 좋아졌어 ✨🥰', '칭찬해줘서 고마워 💛', '헤헤 더 쓰다듬어줘 🐾'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'poke') {
        const pool = ['앗 간지러워! 😆', '왜 찔러~ 이리 와! 👉💕', '깜짝이야 ㅎㅎ 👀'];
        reply = pool[Math.floor(Math.random() * pool.length)];
      } else if (triggerKind === 'chat') {
        if (userMsg.includes('눕자') || userMsg.includes('자자')) {
          reply = '좋아! 침대로 갈게 🛏️💤';
          const bed1 = HOTSPOTS.find(h => h.id === 'bed_1');
          const bed2 = HOTSPOTS.find(h => h.id === 'bed_2');
          const me = getMe();
          const spot = me.pose === 'sleep_1' ? bed2 : bed1;
          partner.pose = 'walk';
          partner.pendingSpot = spot;
          partner.targetU = spot.walkU;
          partner.targetV = spot.walkV;
        } else if (userMsg.includes('보고') || userMsg.includes('사랑')) {
          reply = '나도 너무 보고 싶고 사랑해 ♥';
        } else if (userMsg.includes('밥')) {
          reply = '맛있는 거 꼭 챙겨 먹자! 🍚💛';
        } else if (userMsg.includes('뭐해')) {
          reply = '방에서 네 생각 하고 있었지 🥰';
        } else {
          const pool = ['응응! 듣고 있어 💗', '맞아맞아 🥰', '우리 오늘도 행복하자 ♥', '😘💕'];
          reply = pool[Math.floor(Math.random() * pool.length)];
        }
      }

      if (reply) {
        partner.bubbleText = reply;
        partner.bubblePinned = false;
        partner.bubbleExpiresAt = Date.now() + 7500;
        partner.blushUntil = Date.now() + 3000;
        playSfx('bubble');
        renderSpeechBubbleDOM(partnerRole);
      }
    }, 1500);
  }

  // --------------------------------------------------------------------------
  // 9. Overhead Speech Bubbles & Chat Composer
  // --------------------------------------------------------------------------
  function sendSpeechBubble(text, pinned = false, silentSystem = false) {
    const clean = text.trim();
    if (!clean) return;
    const me = getMe();

    const msgId = `${state.myRole}_${Date.now()}`;
    me.bubbleText = clean;
    me.bubblePinned = pinned;
    me.bubbleExpiresAt = pinned ? (Date.now() + 86400000) : (Date.now() + 8500);
    me.bubbleId = msgId;
    me.typingUntil = 0;
    me.hopVel = 0.0028;

    playSfx('bubble');
    if (isPureEmoji(clean)) {
      spawnParticles(me.u, me.v, [clean], 7, 0.06);
      state.loveScore = Math.min(100, state.loveScore + 4);
      updateLoveMeterUI();
    }

    renderSpeechBubbleDOM(state.myRole);

    if (!silentSystem) {
      addTimelineEntry(state.myRole, clean);
      maybeTriggerAICompanionReply('chat', clean);
    }
    syncMyCharacterToFirebase();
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

    // Retrigger pop animation cleanly on new bubble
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

  function addTimelineEntry(role, text) {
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
    if (state.timeline.length > 60) state.timeline.length = 60;
    localStorage.setItem('couple_timeline', JSON.stringify(state.timeline));
    renderTimelineList();
    syncRoomStateToFirebase();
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
    const charW = charH * 0.45;
    if (partner.pose.startsWith('sleep')) {
      return Math.hypot(sx - pos.x, sy - pos.y) < charW * 1.1;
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
      commandGoToHotspot(spot);
      return;
    }
    commandMoveToFloor(u, v);
  });

  canvas.addEventListener('pointerdown', e => {
    if (e.button === 2) return; // handled by contextmenu for LoL right-click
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
      commandGoToHotspot(spot);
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
        hintEl.textContent = `💗 ${state.names[getPartnerRole()]}님과 상호작용`;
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
    const hintEl = document.getElementById('furniture-hint');
    if (hintEl) hintEl.classList.add('hidden');
  });

  function openPartnerMenuAt(sx, sy) {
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
  // 11. 60fps Game Loop (Movement Physics, Occlusion Clipping, Lighting & HUD Sync)
  // --------------------------------------------------------------------------
  let lastFrameTime = performance.now();
  let bedHeartTimer = 0;

  function updatePhysics(dt, nowMs) {
    const dtSec = Math.min(0.05, dt / 1000);

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      if (!ch.inRoom) return;

      // Hop physics
      if (ch.hopOffset > 0 || ch.hopVel !== 0) {
        ch.hopOffset += ch.hopVel * (dt / 16.67);
        ch.hopVel -= 0.00038 * (dt / 16.67);
        if (ch.hopOffset <= 0) {
          ch.hopOffset = 0;
          ch.hopVel = 0;
        }
      }

      // Movement toward target
      if (ch.pose === 'walk') {
        const du = ch.targetU - ch.u;
        const dv = ch.targetV - ch.v;
        const dist = Math.hypot(du, dv);
        const speed = 0.24; // normalized room units per sec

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
                spawnParticles(ch.u, ch.v, ['🫧', '🚿', '✨'], 9, 0.05);
                sendSpeechBubble('뽀득뽀득 씻는 중 🫧', false, true);
              }
              updateDockActiveStates();
              syncMyCharacterToFirebase();
            }
          } else if (ch.pendingCoupleAction && role === state.myRole) {
            const act = ch.pendingCoupleAction;
            ch.pendingCoupleAction = null;
            ch.pose = 'idle';
            executeCoupleInteraction(act, state.myRole, true);
            syncMyCharacterToFirebase();
          } else {
            ch.pose = 'idle';
            if (role === state.myRole) {
              updateDockActiveStates();
              syncMyCharacterToFirebase();
            }
          }
        } else {
          ch.u += (du / dist) * speed * dtSec;
          ch.v += (dv / dist) * speed * dtSec;
          ch.walkPhase += dtSec * 14;
          if (Math.abs(du) > 0.002) ch.facing = du >= 0 ? 1 : -1;
          if (Math.random() < 0.16) {
            state.particles.push({
              u: ch.u,
              v: ch.v + 0.005,
              vu: (Math.random() - 0.5) * 0.015,
              vv: -0.012,
              emoji: '☁️',
              size: 9,
              life: 0,
              maxLife: 0.45
            });
          }
        }
      }
    });

    // Ambient Zzz or Co-sleeping Hearts when lying on the bed
    bedHeartTimer += dtSec;
    if (bedHeartTimer > 1.35) {
      bedHeartTimer = 0;
      const g = state.characters.girl;
      const b = state.characters.boy;
      const gSleep = g.inRoom && g.pose.startsWith('sleep');
      const bSleep = b.inRoom && b.pose.startsWith('sleep');
      if (gSleep && bSleep) {
        spawnParticles((g.u + b.u) * 0.5, (g.v + b.v) * 0.5 + 0.03, ['💗', '💤', '💕'], 2, 0.03);
      } else if (gSleep) {
        spawnParticles(g.u - 0.02, g.v + 0.02, ['💤'], 1, 0.01);
      } else if (bSleep) {
        spawnParticles(b.u - 0.02, b.v + 0.02, ['💤'], 1, 0.01);
      }
    }

    // Expire active couple interaction
    if (state.activeInteraction && Date.now() - state.activeInteraction.startedAt > state.activeInteraction.duration) {
      state.activeInteraction = null;
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dtSec;
      p.u += p.vu * dtSec;
      p.v += p.vv * dtSec;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
      }
    }

    // Clean expired click ripples & floating badges
    state.clickRipples = state.clickRipples.filter(r => nowMs - r.bornAt < r.duration);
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
    if (!images.room.complete) return;
    ctx.save();
    tracePolyPath(poly);
    ctx.clip();
    ctx.drawImage(images.room, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
    ctx.restore();
  }

  function drawCharacter(ch, nowMs) {
    if (!ch.inRoom) return;
    const sprite = ch.role === 'girl' ? images.girl : images.boy;
    if (!sprite.complete || !sprite.naturalWidth) return;

    // Isometric depth perspective scale (back wall slightly smaller, front slightly larger)
    const depthScale = 0.88 + ch.v * 0.22;
    const baseH = roomRect.h * 0.215 * depthScale;
    const baseW = baseH * (sprite.naturalWidth / sprite.naturalHeight);

    // Couple interaction proximity offset & tilt
    let interOffsetX = 0;
    let interTilt = 0;
    const inter = state.activeInteraction;
    if (inter) {
      const elapsed = (Date.now() - inter.startedAt) / inter.duration;
      const env = Math.sin(Math.min(1, elapsed) * Math.PI);
      const other = state.characters[ch.role === 'girl' ? 'boy' : 'girl'];
      const dirToOther = other.u >= ch.u ? 1 : -1;
      if (inter.type === 'hug') {
        interOffsetX = dirToOther * roomRect.w * 0.016 * env;
        interTilt = dirToOther * 0.12 * env + Math.sin(nowMs * 0.008) * 0.04;
      } else if (inter.type === 'kiss' && inter.actor === ch.role) {
        interOffsetX = dirToOther * roomRect.w * 0.018 * env;
        interTilt = dirToOther * 0.19 * env;
      } else if (inter.type === 'poke' && inter.actor === ch.role) {
        interOffsetX = dirToOther * roomRect.w * 0.022 * Math.sin(Math.min(1, elapsed * 2) * Math.PI);
      }
    }

    const pos = uvToScreen(ch.u, ch.v);
    const hopPx = ch.hopOffset * roomRect.h;

    // Sleeping on Bed Pose (Rotated onto Pillow 1 or Pillow 2, tucked under Blanket Occlusion!)
    if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
      ctx.save();
      const breathe = 1 + Math.sin(nowMs * 0.003) * 0.015;
      ctx.translate(pos.x, pos.y);
      ctx.rotate(-1.15); // head rests on pillow (bottom-left), body extends up-right under blanket!
      ctx.scale(0.88, 0.88 * breathe);
      const cropRatio = 0.54;
      ctx.drawImage(
        sprite,
        0, 0, sprite.naturalWidth, sprite.naturalHeight * cropRatio,
        -baseW * 0.5, -baseH * 0.34, baseW, baseH * cropRatio
      );

      if (Date.now() < ch.blushUntil) {
        ctx.fillStyle = 'rgba(255, 90, 120, 0.30)';
        ctx.beginPath();
        ctx.arc(-baseW * 0.16, -baseH * 0.02, baseW * 0.09, 0, Math.PI * 2);
        ctx.arc(baseW * 0.16, -baseH * 0.02, baseW * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Ground elliptical shadow
    const walkBob = ch.pose === 'walk' ? Math.abs(Math.sin(ch.walkPhase)) * (baseH * 0.055) : 0;
    const sitSink = (ch.pose === 'sit_gaming' || ch.pose === 'sit_study') ? baseH * 0.12 : 0;
    const totalLift = walkBob + hopPx;

    ctx.save();
    ctx.fillStyle = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.34)' : 'rgba(25, 31, 40, 0.16)';
    ctx.beginPath();
    const shadowScale = Math.max(0.65, 1 - totalLift / (baseH * 0.5));
    ctx.ellipse(pos.x + interOffsetX, pos.y - 2, baseW * 0.36 * shadowScale, baseW * 0.14 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Highlight ring under my active character
    if (ch.role === state.myRole) {
      ctx.strokeStyle = ch.role === 'girl' ? 'rgba(255, 77, 109, 0.45)' : 'rgba(49, 130, 246, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pos.x + interOffsetX, pos.y - 2, baseW * 0.41, baseW * 0.17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Warm embrace ring during Hug
    if (inter && inter.type === 'hug') {
      ctx.strokeStyle = 'rgba(255, 77, 109, 0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(pos.x + interOffsetX, pos.y - 2, baseW * 0.52, baseW * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Breathing & walking squash/stretch
    const idleWave = Math.sin(nowMs * 0.0034 + (ch.role === 'boy' ? 1.4 : 0));
    const breatheY = ch.pose === 'walk' ? 1 : (1 + idleWave * 0.011);
    const breatheX = ch.pose === 'walk' ? 1 : (1 - idleWave * 0.007);
    const walkSway = ch.pose === 'walk' ? Math.sin(ch.walkPhase) * 0.055 : 0;

    ctx.translate(pos.x + interOffsetX, pos.y - totalLift + sitSink);
    ctx.rotate(walkSway + interTilt);
    ctx.scale(ch.facing * breatheX, breatheY);

    const drawH = (ch.pose === 'sit_gaming' || ch.pose === 'sit_study') ? baseH * 0.92 : baseH;
    ctx.drawImage(sprite, -baseW * 0.5, -drawH, baseW, drawH);

    // Rosy cheek blush overlay when happy/kissed/hugged
    if (Date.now() < ch.blushUntil) {
      ctx.fillStyle = 'rgba(255, 77, 109, 0.26)';
      ctx.beginPath();
      ctx.arc(-baseW * 0.17, -drawH * 0.63, baseW * 0.085, 0, Math.PI * 2);
      ctx.arc(baseW * 0.17, -drawH * 0.63, baseW * 0.085, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawRoomLightingAndGadgets(nowMs) {
    // 1. TV / Nintendo Switch Animated Screen Glow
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

    // 2. PC Triple Monitors Subtle Active Glow when someone sits at Gaming Chair or Night Mode
    const someoneAtPC = (state.characters.girl.inRoom && state.characters.girl.pose === 'sit_gaming') ||
                        (state.characters.boy.inRoom && state.characters.boy.pose === 'sit_gaming');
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

    // 3. Ambient Sunset / Night Room Wash + Warm Standing Lamp Cone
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

  function drawLoLClickRipples(nowMs) {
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

      // LoL-style inward chevron pulse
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
    // Emoji particles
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

    // Floating Couple Action Badges ("쪽! 💋", "꼬옥 🫂")
    state.floatingBadges.forEach(b => {
      const t = Math.min(1, (nowMs - b.bornAt) / b.duration);
      const pos = uvToScreen(b.u, b.v - t * 0.055);
      const alpha = t < 0.72 ? 1 : (1 - (t - 0.72) / 0.28);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '800 13.5px "Pretendard Variable", Pretendard, sans-serif';
      const padX = 12;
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
      sit_gaming: '· 💻 책상',
      sit_study: '· 📖 테이블',
      sleep_1: '· 💤 침대',
      sleep_2: '· 💤 침대',
      bath: '· 🫧 세면실',
      out: '· 🚪 외출 중'
    };

    ['girl', 'boy'].forEach(role => {
      const ch = state.characters[role];
      const hudEl = document.getElementById(`char-hud-${role}`);
      const typingEl = document.getElementById(`typing-${role}`);
      const poseEl = document.getElementById(`pose-badge-${role}`);
      const presenceDot = document.getElementById(`presence-${role}`);

      if (presenceDot) {
        if (!ch.inRoom) {
          presenceDot.dataset.status = 'out';
        } else if (role === state.myRole || (ch.sessionId && now - ch.lastActiveAt < 28000)) {
          presenceDot.dataset.status = 'online';
        } else {
          presenceDot.dataset.status = 'online';
        }
      }

      if (!hudEl) return;
      if (!ch.inRoom) {
        hudEl.classList.add('hidden');
        return;
      }
      hudEl.classList.remove('hidden');

      const depthScale = 0.88 + ch.v * 0.22;
      const baseH = roomRect.h * 0.215 * depthScale;
      const pos = uvToScreen(ch.u, ch.v);

      let headX = pos.x;
      let headY = pos.y - baseH - ch.hopOffset * roomRect.h;
      let footOffset = baseH + 4;

      if (ch.pose === 'sleep_1' || ch.pose === 'sleep_2') {
        headX = pos.x - baseH * 0.16;
        headY = pos.y - baseH * 0.28;
        footOffset = baseH * 0.34;
      } else if (ch.pose === 'sit_gaming' || ch.pose === 'sit_study') {
        headY = pos.y - baseH * 0.84;
        footOffset = baseH * 0.86;
      }

      // Clamp X so overhead speech bubbles never get cut off at screen edges
      const safeX = Math.max(115, Math.min(window.innerWidth - 115, headX));
      const safeY = Math.max(92, headY);

      hudEl.style.transform = `translate3d(${Math.round(safeX)}px, ${Math.round(safeY)}px, 0)`;
      hudEl.style.setProperty('--foot-offset', `${Math.round(footOffset)}px`);

      if (poseEl) {
        const lbl = poseLabels[ch.pose] || '';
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

    // 1. Draw Isometric Room Base
    if (images.room.complete && images.room.naturalWidth) {
      ctx.save();
      ctx.shadowColor = state.lighting === 'night' ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.09)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 14;
      ctx.drawImage(images.room, roomRect.x, roomRect.y, roomRect.w, roomRect.h);
      ctx.restore();
    }

    // 2. Furniture Hotspot Hover & LoL Click-to-Move Indicators
    drawHotspotHoverRing(nowMs);
    drawLoLClickRipples(nowMs);

    // 3. Depth-Sorted Characters (Y-sorting by isometric v coordinate)
    const ordered = [state.characters.girl, state.characters.boy].sort((a, b) => a.v - b.v);
    ordered.forEach(ch => drawCharacter(ch, nowMs));

    // 4. Foreground Occlusion Passes:
    //    - If someone is seated in Gaming Chair, draw chair backrest in front of them!
    if ((state.characters.girl.inRoom && state.characters.girl.pose === 'sit_gaming') ||
        (state.characters.boy.inRoom && state.characters.boy.pose === 'sit_gaming')) {
      drawClippedRoomOverlay(CHAIR_BACKREST_POLY);
    }

    //    - If someone is lying on the Bed, tuck them under the room's own Blue Checkered Blanket!
    if ((state.characters.girl.inRoom && state.characters.girl.pose.startsWith('sleep')) ||
        (state.characters.boy.inRoom && state.characters.boy.pose.startsWith('sleep'))) {
      drawClippedRoomOverlay(BED_BLANKET_POLY);
      drawClippedRoomOverlay(BED_HEADBOARD_POLY);
    }

    // 5. Dynamic Lighting (Lamp, TV/Switch, PC Monitor Glow, Sunset/Night Atmosphere)
    drawRoomLightingAndGadgets(nowMs);

    // 6. Floating Emoji Particles & Skinship Pop Badges
    drawParticlesAndBadges(nowMs);

    // 7. Crisp DOM Speech Bubbles & Name Tags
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
    if (desc.includes('비') || desc.includes('소나기')) {
      return '우산 하나 같이 쓰고 아늑한 실내 카페·전시 데이트 어때요? ☔';
    }
    if (desc.includes('눈')) {
      return '눈 내리는 날! 손 꼭 잡고 따뜻한 국물 요리 데이트 추천 ❄️';
    }
    if (temp <= 5) {
      return '공기가 꽤 쌀쌀해요 · 목도리 챙기고 따뜻한 실내 데이트 추천 🧣';
    }
    if (temp <= 15) {
      return '선선하고 쾌적해요 · 가벼운 아우터 입고 산책 데이트하기 좋아요 ☕';
    }
    if (temp <= 26) {
      return '데이트하기 완벽한 날씨! 한강이나 공원 산책 어때요? 🌿';
    }
    return '조금 더운 날이에요 · 시원한 쇼핑몰이나 영화관 데이트 추천 🍧';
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

    // Update Top HUD Pill
    document.getElementById('hud-weather-emoji').textContent = emoji;
    document.getElementById('hud-weather-temp').textContent = `${temp}°`;
    document.getElementById('hud-weather-desc').textContent = `${locName} · ${desc}`;
    document.getElementById('hud-weather-tip').textContent = tip;

    // Update Weather Modal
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
        iconSpan.textContent = `${w.emoji} ${w.desc}${pop >= 20 ? ` · 💧${pop}%` : ''}`;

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
    const diff = Math.floor((today - start) / 86400000) + 1;
    return diff;
  }

  function updateTopHudTexts() {
    // Couple names & D-Day
    document.getElementById('hud-couple-names').textContent = `${state.names.girl} ♥ ${state.names.boy}`;
    document.getElementById('name-label-girl').textContent = state.names.girl;
    document.getElementById('name-label-boy').textContent = state.names.boy;
    document.getElementById('card-name-girl').textContent = state.names.girl;
    document.getElementById('card-name-boy').textContent = state.names.boy;

    const dday = computeDdayCount();
    document.getElementById('hud-dday').textContent = dday >= 1 ? `♥ D+${dday}` : `♥ D${dday - 1}`;

    // Avatar ring highlight & composer chip
    document.getElementById('hud-avatar-girl-wrap').classList.toggle('is-mine', state.myRole === 'girl');
    document.getElementById('hud-avatar-boy-wrap').classList.toggle('is-mine', state.myRole === 'boy');
    document.getElementById('composer-role-img').src = state.myRole === 'girl' ? 'assets/avatar_girl.png' : 'assets/avatar_boy.png';
    document.getElementById('composer-role-name').textContent = state.names[state.myRole];

    // Today date & Next upcoming date event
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
  }

  function updateLoveMeterUI() {
    const pct = Math.max(0, Math.min(100, Math.round(state.loveScore)));
    document.getElementById('love-bar-fill').style.width = `${pct}%`;
    document.getElementById('love-count-text').textContent = `${pct}%`;
  }

  function updateDockActiveStates() {
    const me = getMe();
    document.getElementById('act-chair-btn').classList.toggle('is-active', me.pose === 'sit_gaming' || me.pose === 'sit_study');
    document.getElementById('act-bed-btn').classList.toggle('is-active', me.pose === 'sleep_1' || me.pose === 'sleep_2');

    const doorBtn = document.getElementById('act-door-btn');
    const doorEmoji = document.getElementById('door-btn-emoji');
    const doorLbl = document.getElementById('door-btn-label');
    if (!me.inRoom) {
      doorBtn.classList.add('is-active');
      doorEmoji.textContent = '🏠';
      doorLbl.textContent = '방 들어오기';
    } else {
      doorBtn.classList.remove('is-active');
      doorEmoji.textContent = '🚪';
      doorLbl.textContent = '외출하기';
    }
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

    // Selected day schedule list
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
          localStorage.setItem('couple_date_events', JSON.stringify(state.dateEvents));
          renderCalendarModal();
          updateTopHudTexts();
          syncRoomStateToFirebase();
        });

        card.append(info, delBtn);
        listEl.appendChild(card);
      });
    }

    // Anniversary Milestones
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
        localStorage.setItem('couple_sticky_notes', JSON.stringify(state.stickyNotes));
        renderStickyNotes();
        syncRoomStateToFirebase();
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
      empty.textContent = '아직 기록이 없어요. 말풍선을 보내거나 안아주기를 해보세요!';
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
  // 14. Firebase Firestore Realtime Multiplayer Sync
  // --------------------------------------------------------------------------
  let db = null;
  let roomUnsubscribe = null;
  let lastHandledInteractionId = '';
  let syncThrottleTimer = null;

  function initFirebase() {
    if (typeof firebase === 'undefined') return;
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = firebase.firestore();
      subscribeToCoupleRoom(state.roomCode);
    } catch (err) {
      console.warn('Firebase init fallback to local mode:', err);
    }
  }

  function serializeChar(ch) {
    return {
      u: Number(ch.u.toFixed(4)),
      v: Number(ch.v.toFixed(4)),
      targetU: Number(ch.targetU.toFixed(4)),
      targetV: Number(ch.targetV.toFixed(4)),
      facing: ch.facing,
      pose: ch.pose,
      inRoom: ch.inRoom,
      bubbleText: ch.bubbleText || '',
      bubblePinned: Boolean(ch.bubblePinned),
      bubbleExpiresAt: ch.bubbleExpiresAt || 0,
      bubbleId: ch.bubbleId || '',
      typingUntil: ch.typingUntil || 0,
      lastActiveAt: Date.now(),
      sessionId: clientSessionId
    };
  }

  function syncMyCharacterToFirebase() {
    if (!db) return;
    clearTimeout(syncThrottleTimer);
    syncThrottleTimer = setTimeout(() => {
      const me = getMe();
      me.lastActiveAt = Date.now();
      me.sessionId = clientSessionId;
      db.collection('couple_rooms').doc(state.roomCode).set({
        [state.myRole]: serializeChar(me),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true }).catch(() => {});
    }, 65);
  }

  function syncRoomStateToFirebase() {
    if (!db) return;
    db.collection('couple_rooms').doc(state.roomCode).set({
      names: state.names,
      annivDate: state.annivDate,
      lighting: state.lighting,
      lampOn: state.lampOn,
      tvOn: state.tvOn,
      loveScore: state.loveScore,
      dateEvents: state.dateEvents,
      stickyNotes: state.stickyNotes,
      timeline: state.timeline.slice(0, 40),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true }).catch(() => {});
  }

  function broadcastInteractionToFirebase(payload) {
    if (!db) return;
    lastHandledInteractionId = payload.id;
    db.collection('couple_rooms').doc(state.roomCode).set({
      lastInteraction: payload,
      loveScore: state.loveScore,
      timeline: state.timeline.slice(0, 40)
    }, { merge: true }).catch(() => {});
  }

  function subscribeToCoupleRoom(code) {
    if (!db) return;
    if (roomUnsubscribe) roomUnsubscribe();

    document.getElementById('display-room-code').textContent = code.toUpperCase();
    document.getElementById('custom-room-input').value = code;

    const docRef = db.collection('couple_rooms').doc(code);
    roomUnsubscribe = docRef.onSnapshot(snap => {
      if (!snap.exists) {
        syncMyCharacterToFirebase();
        syncRoomStateToFirebase();
        return;
      }
      const data = snap.data();
      if (!data) return;

      // Sync shared room props
      if (data.names) {
        state.names.girl = data.names.girl || state.names.girl;
        state.names.boy = data.names.boy || state.names.boy;
      }
      if (data.annivDate) state.annivDate = data.annivDate;
      if (typeof data.lampOn === 'boolean') state.lampOn = data.lampOn;
      if (typeof data.tvOn === 'boolean') state.tvOn = data.tvOn;
      if (typeof data.loveScore === 'number') {
        state.loveScore = data.loveScore;
        updateLoveMeterUI();
      }
      if (data.lighting && data.lighting !== state.lighting) {
        applyLightingMode(data.lighting, false);
      }
      if (Array.isArray(data.dateEvents)) {
        state.dateEvents = data.dateEvents;
        localStorage.setItem('couple_date_events', JSON.stringify(state.dateEvents));
      }
      if (Array.isArray(data.stickyNotes)) {
        state.stickyNotes = data.stickyNotes;
        localStorage.setItem('couple_sticky_notes', JSON.stringify(state.stickyNotes));
        renderStickyNotes();
      }
      if (Array.isArray(data.timeline) && data.timeline.length) {
        state.timeline = data.timeline;
        renderTimelineList();
      }

      // Sync partner character smoothly!
      const partnerRole = getPartnerRole();
      const remotePartner = data[partnerRole];
      if (remotePartner) {
        const p = state.characters[partnerRole];
        const prevBubbleId = p.bubbleId;
        p.inRoom = remotePartner.inRoom !== false;
        p.facing = remotePartner.facing || p.facing;
        p.bubbleText = remotePartner.bubbleText || '';
        p.bubblePinned = Boolean(remotePartner.bubblePinned);
        p.bubbleExpiresAt = remotePartner.bubbleExpiresAt || 0;
        p.bubbleId = remotePartner.bubbleId || '';
        p.typingUntil = remotePartner.typingUntil || 0;
        p.lastActiveAt = remotePartner.lastActiveAt || 0;
        p.sessionId = remotePartner.sessionId || '';

        if (p.bubbleId && p.bubbleId !== prevBubbleId && p.bubbleText) {
          playSfx('bubble');
        }

        const rTargetU = remotePartner.targetU ?? remotePartner.u ?? p.u;
        const rTargetV = remotePartner.targetV ?? remotePartner.v ?? p.v;
        const rPose = remotePartner.pose || 'idle';

        if (rPose.startsWith('sit_') || rPose.startsWith('sleep_') || rPose === 'bath' || rPose === 'out') {
          p.u = remotePartner.u ?? rTargetU;
          p.v = remotePartner.v ?? rTargetV;
          p.targetU = p.u;
          p.targetV = p.v;
          p.pose = rPose;
        } else if (Math.hypot(rTargetU - p.u, rTargetV - p.v) > 0.008) {
          p.targetU = rTargetU;
          p.targetV = rTargetV;
          p.pose = 'walk';
        } else {
          p.pose = rPose;
        }
        renderSpeechBubbleDOM(partnerRole);
      }

      // Check incoming couple interaction from partner!
      if (data.lastInteraction && data.lastInteraction.id !== lastHandledInteractionId) {
        lastHandledInteractionId = data.lastInteraction.id;
        if (Date.now() - (data.lastInteraction.at || 0) < 8000 && data.lastInteraction.actor !== state.myRole) {
          executeCoupleInteraction(data.lastInteraction.type, data.lastInteraction.actor, false);
        }
      }

      const syncLabel = document.getElementById('hud-sync-label');
      if (syncLabel) {
        syncLabel.textContent = isPartnerLiveOnline() ? '🟢 함께 접속 중' : '실시간 방 연결됨';
      }
      updateTopHudTexts();
    });

    // Heartbeat every 15s while tab visible so partner sees our live online dot
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncMyCharacterToFirebase();
      }
    }, 15000);
  }

  // --------------------------------------------------------------------------
  // 15. UI Event Bindings
  // --------------------------------------------------------------------------
  function applyLightingMode(mode, shouldSync = true) {
    state.lighting = mode;
    localStorage.setItem('couple_lighting', mode);
    document.body.dataset.lighting = mode;
    const iconMap = { day: '☀️', sunset: '🌅', night: '🌙' };
    const labelMap = { day: '낮 햇살', sunset: '노을 감성', night: '무드등 밤' };
    document.getElementById('lighting-icon').textContent = iconMap[mode] || '☀️';
    document.getElementById('lighting-label').textContent = labelMap[mode] || '낮 햇살';
    if (shouldSync) syncRoomStateToFirebase();
  }

  function buildShareUrl() {
    const partnerSuggested = getPartnerRole();
    const url = new URL(window.location.href);
    url.searchParams.set('room', state.roomCode);
    url.searchParams.set('role', partnerSuggested);
    return url.toString();
  }

  async function copyInviteLink() {
    const link = buildShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      showToast(`💌 초대 링크가 복사되었어요! 연인(${state.names[getPartnerRole()]})에게 보내보세요`);
    } catch (_) {
      prompt('아래 커플 방 초대 링크를 복사해 연인에게 보내주세요:', link);
    }
  }

  function setMyRole(role) {
    state.myRole = role === 'boy' ? 'boy' : 'girl';
    localStorage.setItem('couple_my_role', state.myRole);
    document.getElementById('pick-role-girl').classList.toggle('active', state.myRole === 'girl');
    document.getElementById('pick-role-boy').classList.toggle('active', state.myRole === 'boy');
    updateTopHudTexts();
    updateDockActiveStates();
    syncMyCharacterToFirebase();
  }

  function bindEvents() {
    // Top HUD Dialog Openers
    document.getElementById('open-profile-btn').addEventListener('click', () => {
      document.getElementById('input-name-girl').value = state.names.girl;
      document.getElementById('input-name-boy').value = state.names.boy;
      document.getElementById('input-anniv-date').value = state.annivDate;
      document.getElementById('ai-companion-toggle').checked = state.aiCompanion;
      document.getElementById('pick-role-girl').classList.toggle('active', state.myRole === 'girl');
      document.getElementById('pick-role-boy').classList.toggle('active', state.myRole === 'boy');
      document.getElementById('profile-dialog').showModal();
    });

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
      showToast('🌤️ 최신 기상청 날씨를 불러오고 있어요...');
      initWeatherWithGeo();
    });

    // Side Micro Controls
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
      showToast(state.soundEnabled ? '🔊 효과음이 켜졌어요' : '🔇 효과음이 꺼졌어요');
    });

    // Role Switcher
    document.getElementById('quick-role-btn').addEventListener('click', () => {
      const next = state.myRole === 'girl' ? 'boy' : 'girl';
      setMyRole(next);
      playSfx('switch');
      showToast(`✨ 이제 [${state.names[next]}] 캐릭터를 조작합니다`);
    });

    document.querySelectorAll('[data-select-role]').forEach(btn => {
      btn.addEventListener('click', () => setMyRole(btn.dataset.selectRole));
    });

    // Room Code Change / Random Secret Room
    const switchRoom = newCode => {
      const cleaned = newCode.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
      if (!cleaned) return;
      state.roomCode = cleaned;
      localStorage.setItem('couple_room_code', cleaned);
      const url = new URL(window.location.href);
      url.searchParams.set('room', cleaned);
      window.history.replaceState({}, '', url.toString());
      subscribeToCoupleRoom(cleaned);
      showToast(`🔑 [${cleaned.toUpperCase()}] 커플 방으로 연결되었어요!`);
    };

    document.getElementById('apply-room-code-btn').addEventListener('click', () => {
      switchRoom(document.getElementById('custom-room-input').value);
    });

    document.getElementById('random-room-code-btn').addEventListener('click', () => {
      const code = 'love-' + Math.random().toString(36).slice(2, 7);
      switchRoom(code);
    });

    document.getElementById('save-profile-btn').addEventListener('click', () => {
      state.names.girl = document.getElementById('input-name-girl').value.trim() || '유진';
      state.names.boy = document.getElementById('input-name-boy').value.trim() || '민준';
      state.annivDate = document.getElementById('input-anniv-date').value || state.annivDate;
      state.aiCompanion = document.getElementById('ai-companion-toggle').checked;

      localStorage.setItem('couple_name_girl', state.names.girl);
      localStorage.setItem('couple_name_boy', state.names.boy);
      localStorage.setItem('couple_anniv_date', state.annivDate);
      localStorage.setItem('couple_ai_companion', state.aiCompanion ? 'on' : 'off');

      updateTopHudTexts();
      syncRoomStateToFirebase();
      closeTopLayer(document.getElementById('profile-dialog'));
      showToast('💗 커플 프로필이 저장되었어요');
    });

    // Chat Composer & Typing Indicator
    const chatInput = document.getElementById('chat-input');
    const pinCheck = document.getElementById('pin-bubble-check');
    let lastTypingBroadcast = 0;

    chatInput.addEventListener('input', () => {
      const now = Date.now();
      const me = getMe();
      me.typingUntil = chatInput.value.trim() ? now + 2600 : 0;
      if (now - lastTypingBroadcast > 1100) {
        lastTypingBroadcast = now;
        syncMyCharacterToFirebase();
      }
    });

    document.getElementById('chat-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      sendSpeechBubble(val, pinCheck.checked);
      chatInput.value = '';
    });

    // Quick Emoji & Phrase Strip
    document.querySelectorAll('.emoji-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.emoji, false));
    });
    document.querySelectorAll('.phrase-chip').forEach(btn => {
      btn.addEventListener('click', () => sendSpeechBubble(btn.dataset.phrase, false));
    });

    // Dock Furniture & Couple Action Buttons
    document.getElementById('act-chair-btn').addEventListener('click', toggleSitChair);
    document.getElementById('act-bed-btn').addEventListener('click', toggleLieOnBed);
    document.getElementById('act-door-btn').addEventListener('click', toggleDoorEnterExit);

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
      localStorage.setItem('couple_date_events', JSON.stringify(state.dateEvents));
      titleIn.value = '';
      placeIn.value = '';
      renderCalendarModal();
      updateTopHudTexts();
      syncRoomStateToFirebase();
      showToast('📅 새 데이트 일정이 함께 등록되었어요!');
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
      localStorage.setItem('couple_sticky_notes', JSON.stringify(state.stickyNotes));
      inp.value = '';
      renderStickyNotes();
      addTimelineEntry(state.myRole, `📌 냉장고에 메모를 붙였어요: "${txt}"`);
      showToast('📌 냉장고에 새 포스트잇을 붙였어요!');
    });

    // Keyboard shortcut: Enter focuses chat input when no dialog is open
    window.addEventListener('keydown', e => {
      if (e.key === 'Enter' && document.activeElement === document.body) {
        const anyDialogOpen = document.querySelector('dialog[open]');
        if (!anyDialogOpen) {
          e.preventDefault();
          chatInput.focus();
        }
      } else if (e.key === 'Escape') {
        hidePartnerMenu();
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
  setMyRole(state.myRole);
  updateLoveMeterUI();
  renderStickyNotes();
  renderTimelineList();
  initWeatherWithGeo();
  initFirebase();
  requestAnimationFrame(renderFrame);
})();
