/* ==========================================================================
   Couple In-World Real-Time Play-Battle Engine (battle.js v22)
   - Live Open-World & Home-Room Action Mini-Battles (2P Real-Time PvP + Solo Practice):
     1. 🔫 워터건 물총 서바이벌 (수영장 · 오션뷰 해변 · 요트 · 노천온천 · 해저돔 · 아쿠아리움)
     2. ⛄ 스키장 눈싸움 대결 (오로라 스키장 [스노보드 활강 연동!] · 스케이트장 · 산장 북카페)
     3. 🪶 푹신푹신 베개싸움 (호캉스 호텔 스위트 · 우리 방 · 별빛 글램핑)
     4. 🧸 뿅망치 & 물풍선 대결 (레트로 오락실 · 놀이동산 · 보드게임카페 · 루프탑 시네마)
     5. 🫧 하트 버블건 대결 (보타니컬 온실 · 호수공원 · 산토리니 · 동물원 · 펫카페 · 카페 · 미술관)
     6. 🌟 별빛 스펀지다트 대결 (중앙 광장 · 소원풍등 야시장 · 별빛 천문대 · 스카이 레스토랑)
   ========================================================================== */

(() => {
  'use strict';

  const MAX_HP = 5;

  const BATTLE_THEMES = {
    watergun: {
      id: 'watergun',
      icon: '🔫',
      name: '워터건 물총 서바이벌',
      shortBtn: '🔫 물총 대결!',
      fireLabel: '💦 물총 발사!',
      megaName: '🌊 하이드로 워터캐논!',
      koTitle: '🌊 흠뻑 젖음 KO!!',
      accent: '#0ea5e9',
      accentSoft: 'rgba(14, 165, 233, 0.22)',
      projSpeed: 0.78,
      cooldownMs: 310,
      rangeSec: 1.05,
      arcH: 0.010,
      hitRadius: 0.052,
      meleeRange: 0,
      startLine: '🔫 워터건 물총 서바이벌 시작!! 시원하게 물줄기 받아라~!! 💦'
    },
    snowball: {
      id: 'snowball',
      icon: '⛄',
      name: '설원 눈싸움 대결',
      shortBtn: '⛄ 눈싸움 대결!',
      fireLabel: '❄️ 눈덩이 투척!',
      megaName: '⛄ 왕눈덩이 강타!',
      koTitle: '⛄ 눈사람 변신 KO!!',
      accent: '#38bdf8',
      accentSoft: 'rgba(56, 189, 248, 0.22)',
      projSpeed: 0.64,
      cooldownMs: 370,
      rangeSec: 1.18,
      arcH: 0.068,
      hitRadius: 0.054,
      meleeRange: 0,
      startLine: '⛄ 눈싸움 대결 시작!! 동글동글 눈덩이 피할 수 있으면 피해봐~! ❄️'
    },
    pillow: {
      id: 'pillow',
      icon: '🪶',
      name: '푹신푹신 베개싸움',
      shortBtn: '🪶 베개싸움!',
      fireLabel: '🪶 베개 스윙·투척!',
      megaName: '👑 호텔 킹베개 스매시!',
      koTitle: '🪶 깃털 눈보라 KO!!',
      accent: '#f43f5e',
      accentSoft: 'rgba(244, 63, 94, 0.22)',
      projSpeed: 0.56,
      cooldownMs: 400,
      rangeSec: 0.98,
      arcH: 0.040,
      hitRadius: 0.060,
      meleeRange: 0.098,
      startLine: '🪶 푹신푹신 커플 베개싸움 시작!! 깃털 날릴 준비 됐지?! ♥'
    },
    toyhammer: {
      id: 'toyhammer',
      icon: '🧸',
      name: '뿅망치 & 물풍선 대결',
      shortBtn: '🧸 뿅망치·물풍선!',
      fireLabel: '🎈 물풍선·뿅망치!',
      megaName: '💥 왕물풍선 폭탄!',
      koTitle: '💫 납작 뿅망치 KO!!',
      accent: '#a855f7',
      accentSoft: 'rgba(168, 85, 247, 0.22)',
      projSpeed: 0.58,
      cooldownMs: 380,
      rangeSec: 1.08,
      arcH: 0.078,
      hitRadius: 0.058,
      meleeRange: 0.096,
      startLine: '🧸 삐약삐약 뿅망치 & 물풍선 스플래시 대결 스타트!! 🎈'
    },
    bubblegun: {
      id: 'bubblegun',
      icon: '🫧',
      name: '하트 버블건 대결',
      shortBtn: '🫧 버블건 대결!',
      fireLabel: '🫧 비눗방울 발사!',
      megaName: '💖 왕하트 버블탄!',
      koTitle: '🫧 왕비눗방울 갇힘 KO!!',
      accent: '#ec4899',
      accentSoft: 'rgba(236, 72, 153, 0.22)',
      projSpeed: 0.52,
      cooldownMs: 340,
      rangeSec: 1.25,
      arcH: 0.022,
      hitRadius: 0.056,
      meleeRange: 0,
      startLine: '🫧 몽글몽글 하트 버블건 대결 시작! 비눗방울에 가둬버릴 거야 ♥'
    },
    starblaster: {
      id: 'starblaster',
      icon: '🌟',
      name: '별빛 스펀지다트 대결',
      shortBtn: '🌟 별빛총 대결!',
      fireLabel: '🌟 별빛탄 발사!',
      megaName: '🌠 슈퍼 유성우탄!',
      koTitle: '🌟 별빛 폭죽 KO!!',
      accent: '#f59e0b',
      accentSoft: 'rgba(245, 158, 11, 0.22)',
      projSpeed: 0.72,
      cooldownMs: 320,
      rangeSec: 1.08,
      arcH: 0.018,
      hitRadius: 0.052,
      meleeRange: 0,
      startLine: '🌟 반짝반짝 별빛 스펀지다트 서바이벌 시작!! ✨'
    }
  };

  const VENUE_TO_THEME = {
    pool: 'watergun',
    beach: 'watergun',
    yacht: 'watergun',
    onsen: 'watergun',
    aquarium: 'watergun',
    underwatercafe: 'watergun',
    maldives: 'watergun',
    cruise: 'watergun',
    venice: 'watergun',
    fishing: 'watergun',

    ski: 'snowball',
    rink: 'snowball',
    chalet: 'snowball',
    igloo: 'snowball',
    santa: 'snowball',
    xmastree: 'snowball',
    cablecar: 'snowball',

    hotel: 'pillow',
    home: 'pillow',
    camping: 'pillow',

    arcadehall: 'toyhammer',
    amusement: 'toyhammer',
    boardcafe: 'toyhammer',
    cinema: 'toyhammer',
    karaoke: 'toyhammer',
    kart: 'toyhammer',

    botanical: 'bubblegun',
    park: 'bubblegun',
    santorini: 'bubblegun',
    zoo: 'bubblegun',
    catcafe: 'bubblegun',
    cafe: 'bubblegun',
    artmuseum: 'bubblegun',
    ranch: 'bubblegun',
    bamboo: 'bubblegun',
    perfume: 'bubblegun',
    cooking: 'bubblegun',
    pottery: 'bubblegun',

    plaza: 'starblaster',
    nightmarket: 'starblaster',
    observatory: 'starblaster',
    skyrestaurant: 'starblaster',
    hangang: 'starblaster',
    witchcastle: 'starblaster'
  };

  const ITEM_TYPES = [
    { kind: 'rapid',  label: '⚡ 연사 부스터!', color: '#facc15' },
    { kind: 'mega',   label: '💥 왕특수탄 x3!', color: '#f43f5e' },
    { kind: 'heal',   label: '💖 하트 +1 회복!', color: '#4ade80' },
    { kind: 'shield', label: '🛡️ 버블 보호막!', color: '#38bdf8' }
  ];

  let bridge = null;

  const state = {
    active: false,
    venueId: 'home',
    themeId: 'pillow',
    leftClickShoot: false, // false = Left-click move (+ click partner / Right-click / X / HUD btn shoot); true = Left-click instant shoot (WASD move)
    aimU: 0.5,
    aimV: 0.6,
    hasPointerAim: false,
    round: 1,
    koRole: '',
    koUntil: 0,
    nextResetAt: 0,
    hp: { girl: MAX_HP, boy: MAX_HP },
    wins: { girl: 0, boy: 0 },
    streak: { girl: 0, boy: 0 },
    lastShotAt: { girl: 0, boy: 0 },
    recoilUntil: { girl: 0, boy: 0 },
    aimAngle: { girl: 0, boy: Math.PI },
    invulnUntil: { girl: 0, boy: 0 },
    soakedUntil: { girl: 0, boy: 0 },
    frostUntil: { girl: 0, boy: 0 },
    dizzyUntil: { girl: 0, boy: 0 },
    squishUntil: { girl: 0, boy: 0 },
    rapidUntil: { girl: 0, boy: 0 },
    megaShots: { girl: 0, boy: 0 },
    shield: { girl: false, boy: false },
    shotCounter: { girl: 0, boy: 0 },
    projectiles: [],   // { id, owner, themeId, u, v, vu, vv, age, maxAge, arcH, mega, phase }
    feathers: [],      // { u, v, vu, vv, lift, vLift, rot, vRot, pink, alpha }
    groundMarks: [],   // { kind, u, v, r, color, bornAt, dur }
    shockwaves: [],    // { u, v, color, bornAt, dur, maxR }
    callouts: [],      // { u, v, text, color, bornAt, dur }
    items: [],         // { id, kind, u, v, bornAt }
    nextItemSpawnAt: 0,
    aiNextActAt: 0,
    aiNextMoveAt: 0
  };

  function getThemeForVenue(venueId) {
    const tid = VENUE_TO_THEME[venueId] || 'starblaster';
    return BATTLE_THEMES[tid] || BATTLE_THEMES.starblaster;
  }

  function getCurVenueId() {
    return bridge?.getCurrentVenue?.() || 'home';
  }

  function getCurTheme() {
    return BATTLE_THEMES[state.themeId] || getThemeForVenue(getCurVenueId());
  }

  function getWalkBounds(venueId) {
    if (venueId === 'home') {
      return { minU: 0.27, maxU: 0.77, minV: 0.46, maxV: 0.76 };
    }
    const def = bridge?.getVenueDef?.(venueId);
    if (def?.bounds) return def.bounds;
    return { minU: 0.14, maxU: 0.86, minV: 0.48, maxV: 0.90 };
  }

  function clampFloor(u, v) {
    if (bridge?.clampPoint) return bridge.clampPoint(u, v);
    const b = getWalkBounds(getCurVenueId());
    return {
      u: Math.max(b.minU, Math.min(b.maxU, u)),
      v: Math.max(b.minV, Math.min(b.maxV, v))
    };
  }

  function spawnCallout(u, v, text, color = '#ffffff', dur = 1150) {
    state.callouts.push({ u, v, text, color, bornAt: performance.now(), dur });
    if (state.callouts.length > 18) state.callouts.shift();
  }

  function spawnShockwave(u, v, color = '#38bdf8', maxR = 46, dur = 420) {
    state.shockwaves.push({ u, v, color, bornAt: performance.now(), dur, maxR });
    if (state.shockwaves.length > 16) state.shockwaves.shift();
  }

  function spawnFeathersBurst(u, v, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 0.04 + Math.random() * 0.11;
      state.feathers.push({
        u,
        v,
        vu: Math.cos(ang) * spd,
        vv: Math.sin(ang) * spd * 0.65,
        lift: 0.04 + Math.random() * 0.05,
        vLift: 0.06 + Math.random() * 0.09,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5.5,
        pink: i % 3 === 0,
        bornAt: performance.now(),
        dur: 2100 + Math.random() * 900
      });
    }
    if (state.feathers.length > 70) state.feathers.splice(0, state.feathers.length - 70);
  }

  function spawnGroundMark(kind, u, v, color, r = 18, dur = 3600) {
    state.groundMarks.push({ kind, u, v, r, color, bornAt: performance.now(), dur });
    if (state.groundMarks.length > 26) state.groundMarks.shift();
  }

  function resetRoundHP() {
    state.hp.girl = MAX_HP;
    state.hp.boy = MAX_HP;
    state.koRole = '';
    state.koUntil = 0;
    state.nextResetAt = 0;
    state.invulnUntil.girl = Date.now() + 600;
    state.invulnUntil.boy = Date.now() + 600;
    state.soakedUntil.girl = 0; state.soakedUntil.boy = 0;
    state.frostUntil.girl = 0;  state.frostUntil.boy = 0;
    state.dizzyUntil.girl = 0;  state.dizzyUntil.boy = 0;
    state.squishUntil.girl = 0; state.squishUntil.boy = 0;
    state.projectiles.length = 0;
    syncBattleHudDOM();
  }

  function startBattle(overrideThemeId = '', broadcast = true) {
    const venueId = getCurVenueId();
    const theme = BATTLE_THEMES[overrideThemeId] || getThemeForVenue(venueId);

    state.active = true;
    state.venueId = venueId;
    state.themeId = theme.id;
    state.round = 1;
    state.wins.girl = 0;
    state.wins.boy = 0;
    state.streak.girl = 0;
    state.streak.boy = 0;
    state.rapidUntil.girl = 0; state.rapidUntil.boy = 0;
    state.megaShots.girl = 0;  state.megaShots.boy = 0;
    state.shield.girl = false; state.shield.boy = false;
    state.shotCounter.girl = 0; state.shotCounter.boy = 0;
    state.items.length = 0;
    state.feathers.length = 0;
    state.groundMarks.length = 0;
    state.nextItemSpawnAt = Date.now() + 3800;
    resetRoundHP();

    // Wake both characters up so they are ready to run & dodge!
    const chars = bridge?.getCharacters?.();
    if (chars) {
      ['girl', 'boy'].forEach(r => {
        const ch = chars[r];
        if (!ch) return;
        bridge?.wakeCharacterForBattle?.(r);
        ch.hopVel = 0.0046;
      });
      // Separate slightly if standing on exact same tile
      if (chars.girl?.inRoom && chars.boy?.inRoom && Math.hypot(chars.girl.u - chars.boy.u, chars.girl.v - chars.boy.v) < 0.07) {
        const pL = clampFloor(chars.girl.u - 0.08, chars.girl.v);
        const pR = clampFloor(chars.boy.u + 0.08, chars.boy.v);
        chars.girl.targetU = pL.u; chars.girl.targetV = pL.v; chars.girl.pose = 'walk'; chars.girl.facing = 1;
        chars.boy.targetU = pR.u;  chars.boy.targetV = pR.v;  chars.boy.pose = 'walk';  chars.boy.facing = -1;
      }
    }

    bridge?.playSfx?.('love');
    const myRole = bridge?.getMyRole?.() || 'girl';
    const me = chars?.[myRole];
    if (me) {
      spawnShockwave(me.u, me.v, theme.accent, 64, 520);
      spawnCallout(me.u, me.v - 0.08, `${theme.icon} ${theme.name} START!`, '#fef08a', 1500);
    }

    if (broadcast) {
      bridge?.sendSpeechBubble?.(theme.startLine, false, true);
      bridge?.showToast?.(`${theme.icon} [${theme.name}] 시작! (연인 클릭 · 우클릭 · X키 · 발사 버튼으로 공격, Space 점프 회피!)`);
      bridge?.sendPacket?.({
        kind: 'battle_start',
        venueId,
        themeId: theme.id
      }, false);
    }

    syncBattleHudDOM();
    bridge?.onBattleStateChanged?.(true, theme);
  }

  function stopBattle(broadcast = true, silent = false) {
    if (!state.active) return;
    const theme = getCurTheme();
    state.active = false;
    state.leftClickShoot = false;
    state.koRole = '';
    state.koUntil = 0;
    state.projectiles.length = 0;
    state.items.length = 0;

    if (!silent) {
      bridge?.playSfx?.('switch');
      bridge?.showToast?.(`${theme.icon} [${theme.name}] 대결을 종료했어요 (최종 스코어 ${state.wins.girl} : ${state.wins.boy})`);
    }
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'battle_stop' }, false);
    }
    syncBattleHudDOM();
    bridge?.onBattleStateChanged?.(false, theme);
  }

  function toggleBattle(overrideThemeId = '') {
    if (state.active) stopBattle(true, false);
    else startBattle(overrideThemeId, true);
  }

  function toggleLeftClickShootMode() {
    if (!state.active) return;
    state.leftClickShoot = !state.leftClickShoot;
    bridge?.playSfx?.('switch');
    bridge?.showToast?.(state.leftClickShoot
      ? '🎯 [좌클릭 즉시 발사 모드] ON! 마우스 좌클릭으로 조준 발사하고 WASD로 회피하세요!'
      : '🖱️ [기본 조작 모드] 좌클릭: 이동(연인 클릭 시 공격) · 우클릭/X키/버튼: 발사!');
    syncBattleHudDOM();
  }

  function getRolePos(role) {
    const ov = bridge?.getRideOverride?.(role);
    if (ov) return { u: ov.u, v: ov.v };
    const ch = bridge?.getCharacters?.()?.[role];
    return ch ? { u: ch.u, v: ch.v } : { u: 0.5, v: 0.65 };
  }

  function fireAction(role, targetU, targetV, isRemote = false, forcedOpts = null) {
    if (!state.active) return false;
    const now = Date.now();
    if (state.koRole && now < state.koUntil) return false;

    const chars = bridge?.getCharacters?.();
    const actor = chars?.[role];
    if (!actor || !actor.inRoom) return false;

    const theme = getCurTheme();
    const rapid = now < (state.rapidUntil[role] || 0);
    const cd = rapid ? theme.cooldownMs * 0.54 : theme.cooldownMs;
    if (!isRemote && now - (state.lastShotAt[role] || 0) < cd) return false;
    state.lastShotAt[role] = now;

    // Wake up from chair/bed if seated
    if (actor.pose.startsWith('sleep') || actor.pose.startsWith('sit')) {
      actor.pose = 'idle';
    }

    const origin = getRolePos(role);
    const oppRole = role === 'girl' ? 'boy' : 'girl';
    const oppPos = getRolePos(oppRole);

    let aimU = typeof targetU === 'number' ? targetU : oppPos.u;
    let aimV = typeof targetV === 'number' ? targetV : oppPos.v;
    let du = aimU - origin.u;
    let dv = aimV - origin.v;
    let dist = Math.hypot(du, dv);
    if (dist < 0.008) {
      du = (actor.facing || 1) * 0.1;
      dv = 0;
      dist = Math.abs(du);
    }

    const dirU = du / dist;
    const dirV = dv / dist;
    actor.facing = dirU >= 0 ? 1 : -1;
    state.aimAngle[role] = Math.atan2(dirV, dirU);
    state.recoilUntil[role] = performance.now() + 190;

    state.shotCounter[role] = (state.shotCounter[role] || 0) + 1;
    let isMega = false;
    if (forcedOpts && typeof forcedOpts.mega === 'boolean') {
      isMega = forcedOpts.mega;
    } else if (state.megaShots[role] > 0) {
      state.megaShots[role]--;
      isMega = true;
    } else if (state.shotCounter[role] % 4 === 0) {
      isMega = true;
    }

    const projId = forcedOpts?.id || (`bp_${role}_${now}_${Math.random().toString(36).slice(2, 5)}`);

    // Check Close-Range Melee Bonk for Pillow Fight & Toy Pop-Hammer!
    const oppDist = Math.hypot(oppPos.u - origin.u, oppPos.v - origin.v);
    const useMelee = forcedOpts?.melee ?? (theme.meleeRange > 0 && oppDist <= theme.meleeRange && Math.hypot(aimU - oppPos.u, aimV - oppPos.v) < 0.16);

    if (useMelee) {
      const midU = (origin.u + oppPos.u) * 0.5;
      const midV = (origin.v + oppPos.v) * 0.5;
      spawnShockwave(midU, midV, theme.accent, isMega ? 72 : 52, 360);
      if (theme.id === 'pillow') {
        spawnFeathersBurst(midU, midV, isMega ? 16 : 10);
        spawnCallout(midU, midV - 0.06, isMega ? '👑 킹베개 풀스윙!!' : '🪶 폭신 스매시!', '#fda4af', 900);
      } else {
        spawnCallout(midU, midV - 0.06, isMega ? '💥 왕뿅망치 강타!!' : '🧸 삐약! 뿅망치!', '#fde047', 900);
      }
      bridge?.playSfx?.('jump');

      if (!isRemote) {
        bridge?.sendPacket?.({
          kind: 'battle_fire',
          id: projId,
          role,
          u: Number(origin.u.toFixed(4)),
          v: Number(origin.v.toFixed(4)),
          aimU: Number(aimU.toFixed(4)),
          aimV: Number(aimV.toFixed(4)),
          mega: isMega,
          melee: true
        }, true);
        tryApplyHitOnRole(oppRole, role, isMega ? 2 : 1, dirU, dirV, isMega);
      }
      return true;
    }

    const speed = theme.projSpeed * (rapid ? 1.18 : 1.0) * (isMega ? 1.06 : 1.0);
    state.projectiles.push({
      id: projId,
      owner: role,
      themeId: theme.id,
      u: origin.u + dirU * 0.026,
      v: origin.v + dirV * 0.018,
      vu: dirU * speed,
      vv: dirV * speed * 0.82,
      age: 0,
      maxAge: theme.rangeSec,
      arcH: theme.arcH * (isMega ? 1.25 : 1.0),
      mega: isMega,
      phase: Math.random() * Math.PI * 2
    });
    if (state.projectiles.length > 36) state.projectiles.shift();

    if (theme.id === 'watergun' || theme.id === 'bubblegun') bridge?.playSfx?.('bubble');
    else bridge?.playSfx?.('jump');

    if (isMega && !isRemote) {
      spawnCallout(origin.u, origin.v - 0.08, theme.megaName, '#fef08a', 950);
    }

    if (!isRemote) {
      bridge?.sendPacket?.({
        kind: 'battle_fire',
        id: projId,
        role,
        u: Number(origin.u.toFixed(4)),
        v: Number(origin.v.toFixed(4)),
        aimU: Number(aimU.toFixed(4)),
        aimV: Number(aimV.toFixed(4)),
        mega: isMega,
        melee: false
      }, true);
    }
    return true;
  }

  function fireMyWeaponAt(targetU, targetV) {
    if (!state.active) return false;
    const myRole = bridge?.getMyRole?.() || 'girl';
    const oppRole = myRole === 'girl' ? 'boy' : 'girl';
    let tu = targetU;
    let tv = targetV;
    if (typeof tu !== 'number' || typeof tv !== 'number') {
      if (state.hasPointerAim) {
        tu = state.aimU;
        tv = state.aimV;
      } else {
        const opp = getRolePos(oppRole);
        tu = opp.u;
        tv = opp.v;
      }
    }
    return fireAction(myRole, tu, tv, false);
  }

  function tryApplyHitOnRole(victimRole, attackerRole, dmg, dirU, dirV, isMega, fromPacket = false) {
    if (!state.active) return false;
    const now = Date.now();
    if (state.koRole && now < state.koUntil) return false;

    const chars = bridge?.getCharacters?.();
    const victim = chars?.[victimRole];
    if (!victim || !victim.inRoom) return false;

    if (!fromPacket) {
      if (now < (state.invulnUntil[victimRole] || 0)) return false;

      // Mid-Air Jump Dodge Check! (Spacebar jump clears low/medium throws!)
      if ((victim.hopOffset || 0) > 0.021 && !isMega) {
        spawnCallout(victim.u, victim.v - 0.09, '✨ 점프 회피!!', '#4ade80', 950);
        bridge?.playSfx?.('switch');
        return false;
      }

      // Bubble Shield Block Check!
      if (state.shield[victimRole]) {
        state.shield[victimRole] = false;
        state.invulnUntil[victimRole] = now + 450;
        spawnShockwave(victim.u, victim.v, '#38bdf8', 58, 400);
        spawnCallout(victim.u, victim.v - 0.08, '🛡️ 보호막 방어!!', '#7dd3fc', 1050);
        bridge?.playSfx?.('bubble');
        bridge?.sendPacket?.({
          kind: 'battle_shield_break',
          victim: victimRole
        }, true);
        syncBattleHudDOM();
        return true;
      }
    }

    state.invulnUntil[victimRole] = now + 420;
    state.hp[victimRole] = Math.max(0, (state.hp[victimRole] ?? MAX_HP) - dmg);
    state.streak[attackerRole] = (state.streak[attackerRole] || 0) + 1;
    state.streak[victimRole] = 0;

    const theme = getCurTheme();

    // Playful Knockback + Hop + Themed Status Effect!
    const kb = isMega ? 0.046 : 0.028;
    const pushed = clampFloor(victim.u + dirU * kb, victim.v + dirV * kb * 0.65);
    victim.u = pushed.u;
    victim.v = pushed.v;
    victim.targetU = pushed.u;
    victim.targetV = pushed.v;
    victim.hopVel = isMega ? 0.0054 : 0.0038;
    victim._landSquash = 0.85;

    if (theme.id === 'watergun') {
      state.soakedUntil[victimRole] = now + 2800;
      spawnGroundMark('puddle', victim.u, victim.v, 'rgba(56, 189, 248, 0.42)', isMega ? 26 : 18);
      bridge?.spawnParticles?.(victim.u, victim.v, ['💦', '🌊', '🫧'], isMega ? 12 : 8, 0.07);
    } else if (theme.id === 'snowball') {
      state.frostUntil[victimRole] = now + 3200;
      spawnGroundMark('snow', victim.u, victim.v, 'rgba(241, 245, 249, 0.78)', isMega ? 24 : 17);
      bridge?.spawnParticles?.(victim.u, victim.v, ['❄️', '⛄', '✨'], isMega ? 12 : 8, 0.07);
    } else if (theme.id === 'pillow') {
      state.dizzyUntil[victimRole] = now + 2500;
      spawnFeathersBurst(victim.u, victim.v, isMega ? 18 : 12);
      bridge?.spawnParticles?.(victim.u, victim.v, ['✨', '💗'], 7, 0.06);
    } else if (theme.id === 'toyhammer') {
      state.squishUntil[victimRole] = now + 1500;
      state.dizzyUntil[victimRole] = now + 2000;
      bridge?.spawnParticles?.(victim.u, victim.v, ['💫', '🎈', '💦'], 10, 0.07);
    } else if (theme.id === 'bubblegun') {
      state.soakedUntil[victimRole] = now + 2400;
      bridge?.spawnParticles?.(victim.u, victim.v, ['🫧', '🌸', '💗'], 10, 0.07);
    } else {
      state.dizzyUntil[victimRole] = now + 1800;
      bridge?.spawnParticles?.(victim.u, victim.v, ['🌟', '✨', '🎉'], 10, 0.07);
    }

    spawnShockwave(victim.u, victim.v, theme.accent, isMega ? 66 : 46, 380);

    const combo = state.streak[attackerRole];
    const hitMsg = combo >= 3
      ? `🔥 ${combo}연속 명중!! (-${dmg})`
      : (isMega ? `💥 특수탄 직격! (-${dmg})` : `${theme.icon} 명중! (-${dmg})`);
    spawnCallout(victim.u, victim.v - 0.08, hitMsg, isMega ? '#fef08a' : '#ffffff', 1050);
    bridge?.playSfx?.(state.hp[victimRole] <= 0 ? 'love' : 'kiss');

    if (!fromPacket) {
      bridge?.sendPacket?.({
        kind: 'battle_hit',
        victim: victimRole,
        attacker: attackerRole,
        dmg,
        hpGirl: state.hp.girl,
        hpBoy: state.hp.boy,
        u: Number(victim.u.toFixed(4)),
        v: Number(victim.v.toFixed(4)),
        dirU: Number(dirU.toFixed(3)),
        dirV: Number(dirV.toFixed(3)),
        mega: Boolean(isMega)
      }, true);
    }

    if (state.hp[victimRole] <= 0) {
      triggerRoundKO(victimRole, attackerRole, fromPacket);
    } else {
      syncBattleHudDOM();
    }
    return true;
  }

  function triggerRoundKO(loserRole, winnerRole, fromPacket = false) {
    const now = Date.now();
    const theme = getCurTheme();
    state.koRole = loserRole;
    state.koUntil = now + 3500;
    state.nextResetAt = now + 3650;
    state.wins[winnerRole] = (state.wins[winnerRole] || 0) + 1;

    const chars = bridge?.getCharacters?.();
    const loser = chars?.[loserRole];
    const winner = chars?.[winnerRole];
    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };

    if (winner?.inRoom) winner.hopVel = 0.0065;
    if (loser?.inRoom) {
      spawnShockwave(loser.u, loser.v, '#fde047', 92, 650);
      if (theme.id === 'pillow') spawnFeathersBurst(loser.u, loser.v, 28);
      spawnCallout(loser.u, loser.v - 0.10, theme.koTitle, '#fef08a', 2400);
    }
    if (winner?.inRoom) {
      spawnCallout(winner.u, winner.v - 0.10, `🏆 ${names[winnerRole]} 라운드 승리!!`, '#4ade80', 2400);
      bridge?.spawnParticles?.(winner.u, winner.v, ['🏆', '🎉', '💗', '✨'], 14, 0.10);
    }

    bridge?.boostLove?.(10);
    if (!fromPacket) {
      bridge?.showToast?.(`🏆 [${theme.name}] ${names[winnerRole]}님 라운드 승리! (${state.wins.girl} : ${state.wins.boy}) · 잠시 후 다음 라운드 시작!`);
    }
    syncBattleHudDOM();
  }

  function spawnMapPowerUp(broadcast = true) {
    if (state.items.length >= 2) return;
    const b = getWalkBounds(getCurVenueId());
    const padU = (b.maxU - b.minU) * 0.14;
    const padV = (b.maxV - b.minV) * 0.14;
    const rawU = b.minU + padU + Math.random() * Math.max(0.08, (b.maxU - b.minU - padU * 2));
    const rawV = b.minV + padV + Math.random() * Math.max(0.08, (b.maxV - b.minV - padV * 2));
    const pt = clampFloor(rawU, rawV);
    const pick = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
    const item = {
      id: `bi_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      kind: pick.kind,
      u: Number(pt.u.toFixed(4)),
      v: Number(pt.v.toFixed(4)),
      bornAt: Date.now()
    };
    state.items.push(item);
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'battle_item_spawn', item }, true);
    }
  }

  function applyPowerUpPickup(role, item, broadcast = true) {
    const meta = ITEM_TYPES.find(t => t.kind === item.kind) || ITEM_TYPES[0];
    if (item.kind === 'rapid') {
      state.rapidUntil[role] = Date.now() + 6500;
    } else if (item.kind === 'mega') {
      state.megaShots[role] = 3;
    } else if (item.kind === 'heal') {
      state.hp[role] = Math.min(MAX_HP, (state.hp[role] || 1) + 1);
    } else if (item.kind === 'shield') {
      state.shield[role] = true;
    }
    const pos = getRolePos(role);
    spawnShockwave(pos.u, pos.v, meta.color, 54, 420);
    spawnCallout(pos.u, pos.v - 0.08, meta.label, meta.color, 1200);
    bridge?.playSfx?.('dress');
    syncBattleHudDOM();

    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'battle_item_pick', id: item.id, role, itemKind: item.kind }, true);
    }
  }

  // ==========================================================================
  // 60FPS PHYSICS STEP (PROJECTILES, FEATHERS, ITEMS & SOLO COMPANION AI)
  // ==========================================================================
  function update(dtSec, nowMs) {
    if (!state.active) return;

    const now = Date.now();
    if (state.nextResetAt > 0 && now >= state.nextResetAt) {
      state.round++;
      resetRoundHP();
    }

    const myRole = bridge?.getMyRole?.() || 'girl';
    const oppRole = myRole === 'girl' ? 'boy' : 'girl';
    const partnerOnline = Boolean(bridge?.isPartnerOnline?.());

    // 1. Spawn Power-Up Capsules periodically (Host = 'girl' or solo player)
    if ((!partnerOnline || myRole === 'girl') && now >= state.nextItemSpawnAt && !state.koRole) {
      state.nextItemSpawnAt = now + 5800;
      spawnMapPowerUp(true);
    }
    state.items = state.items.filter(it => now - it.bornAt < 15000);

    // Check Item Pickups
    const chars = bridge?.getCharacters?.();
    if (chars && !state.koRole) {
      const checkRoles = partnerOnline ? [myRole] : ['girl', 'boy'];
      for (const r of checkRoles) {
        const ch = chars[r];
        if (!ch || !ch.inRoom) continue;
        const rPos = getRolePos(r);
        for (let i = state.items.length - 1; i >= 0; i--) {
          const it = state.items[i];
          if (Math.hypot(rPos.u - it.u, rPos.v - it.v) < 0.056) {
            state.items.splice(i, 1);
            applyPowerUpPickup(r, it, true);
            break;
          }
        }
      }
    }

    // 2. Advance Projectiles & Hit Detection
    const curTheme = getCurTheme();
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.age += dtSec;
      p.u += p.vu * dtSec;
      p.v += p.vv * dtSec;

      if (p.themeId === 'bubblegun') {
        p.u += Math.sin(nowMs * 0.012 + p.phase) * 0.045 * dtSec;
        p.v += Math.cos(nowMs * 0.010 + p.phase) * 0.035 * dtSec;
      }

      const victimRole = p.owner === 'girl' ? 'boy' : 'girl';
      const canAuthorHit = (p.owner === myRole) || (!partnerOnline);
      const vPos = getRolePos(victimRole);
      const hitR = (BATTLE_THEMES[p.themeId]?.hitRadius || curTheme.hitRadius) * (p.mega ? 1.32 : 1.0);

      if (Math.hypot(p.u - vPos.u, p.v - vPos.v) <= hitR) {
        const spd = Math.hypot(p.vu, p.vv) || 1;
        state.projectiles.splice(i, 1);
        if (canAuthorHit) {
          tryApplyHitOnRole(victimRole, p.owner, p.mega ? 2 : 1, p.vu / spd, p.vv / spd, p.mega, false);
        }
        continue;
      }

      if (p.age >= p.maxAge || p.u < -0.05 || p.u > 1.05 || p.v < 0.05 || p.v > 1.02) {
        // Landing splash / snow puff / feather on max range
        if (p.themeId === 'watergun' || p.themeId === 'toyhammer') {
          spawnGroundMark('puddle', p.u, p.v, 'rgba(56, 189, 248, 0.30)', p.mega ? 20 : 12, 2200);
          if (p.themeId === 'toyhammer') spawnShockwave(p.u, p.v, '#c084fc', p.mega ? 48 : 32, 300);
        } else if (p.themeId === 'snowball') {
          spawnGroundMark('snow', p.u, p.v, 'rgba(248, 250, 252, 0.65)', p.mega ? 18 : 11, 2400);
        } else if (p.themeId === 'pillow') {
          spawnFeathersBurst(p.u, p.v, 4);
        }
        state.projectiles.splice(i, 1);
      }
    }

    // 3. Drifting Goose Feathers Physics
    for (let i = state.feathers.length - 1; i >= 0; i--) {
      const f = state.feathers[i];
      if (nowMs - f.bornAt >= f.dur) {
        state.feathers.splice(i, 1);
        continue;
      }
      f.u += (f.vu + Math.sin(nowMs * 0.006 + f.rot) * 0.025) * dtSec;
      f.v += f.vv * dtSec;
      f.vu *= Math.pow(0.92, dtSec * 60);
      f.vv *= Math.pow(0.92, dtSec * 60);
      f.lift = Math.max(0, f.lift + f.vLift * dtSec);
      f.vLift -= 0.16 * dtSec;
      f.rot += f.vRot * dtSec;
    }

    state.groundMarks = state.groundMarks.filter(m => nowMs - m.bornAt < m.dur);
    state.shockwaves = state.shockwaves.filter(s => nowMs - s.bornAt < s.dur);
    state.callouts = state.callouts.filter(c => nowMs - c.bornAt < c.dur);

    // 4. Reactive Companion Partner Practice Play-Back (ONLY when Partner is Offline!)
    if (!partnerOnline && !state.koRole && chars?.[oppRole]?.inRoom) {
      const bot = chars[oppRole];
      const mePos = getRolePos(myRole);

      if (now >= state.aiNextMoveAt) {
        state.aiNextMoveAt = now + 950 + Math.random() * 650;
        let dest = null;
        if (state.items.length && Math.random() < 0.55) {
          dest = { u: state.items[0].u, v: state.items[0].v };
        } else {
          const ang = Math.random() * Math.PI * 2;
          const dist = 0.14 + Math.random() * 0.16;
          dest = clampFloor(mePos.u + Math.cos(ang) * dist, mePos.v + Math.sin(ang) * dist * 0.7);
        }
        bot.targetU = dest.u;
        bot.targetV = dest.v;
        bot.pose = 'walk';
        bot.facing = dest.u >= bot.u ? 1 : -1;
        // Occasional playful jump dodge when projectile approaches!
        const incoming = state.projectiles.some(pr => pr.owner === myRole && Math.hypot(pr.u - bot.u, pr.v - bot.v) < 0.16);
        if (incoming && bot.hopOffset <= 0.005 && Math.random() < 0.65) {
          bot.hopVel = 0.0054;
        }
      }

      if (now >= state.aiNextActAt) {
        state.aiNextActAt = now + 1250 + Math.random() * 750;
        const spreadU = (Math.random() - 0.5) * 0.065;
        const spreadV = (Math.random() - 0.5) * 0.055;
        fireAction(oppRole, mePos.u + spreadU, mePos.v + spreadV, false);
      }
    }
  }

  // ==========================================================================
  // STUDIO CEL-SHADED WEAPON PROPS, KO TRANSFORMATIONS, PROJECTILES & HUD
  // ==========================================================================
  function drawEquippedWeaponInHand(ctx, themeId, s, recoil, nowMs) {
    ctx.save();
    ctx.translate(-recoil * 4.5, -recoil * 1.5);
    ctx.rotate(-recoil * 0.24);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (themeId === 'watergun') {
      // Sleek Neon Super-Soaker Water Blaster (Tank + Barrel + Trigger)
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      // Grip
      ctx.beginPath();
      ctx.roundRect(-2 * s, 0, 4.5 * s, 7.5 * s, 1.8 * s);
      ctx.fill(); ctx.stroke();
      // Main white/cyan blaster body pointing outward (-X)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-14 * s, -4.5 * s, 16 * s, 6.2 * s, 2.5 * s);
      ctx.fill(); ctx.stroke();
      // Pressurized translucent aqua tank on top
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(-8 * s, -9.2 * s, 11.5 * s, 5.4 * s, 2.6 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(-6 * s, -7.8 * s, 6.5 * s, 1.4 * s);
      // Orange nozzle tip
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.roundRect(-17.2 * s, -3.6 * s, 3.6 * s, 4.4 * s, 1.2 * s);
      ctx.fill(); ctx.stroke();
    } else if (themeId === 'snowball') {
      // Plump Packed Cel-Shaded Snowball ready to throw!
      const r = 5.6 * s;
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#e0f2fe');
      g.addColorStop(1, '#bae6fd');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.arc(-4 * s, -2 * s, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (themeId === 'pillow') {
      // Fluffy Pastel Hotel Goose-Down Pillow with Curved Corners & Heart Stitch!
      ctx.rotate(-0.35 + Math.sin(nowMs * 0.008) * 0.08);
      const pw = 14.5 * s, ph = 10.5 * s;
      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#be123c';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-pw * 0.55, -ph * 0.55);
      ctx.quadraticCurveTo(0, -ph * 0.38, pw * 0.55, -ph * 0.55);
      ctx.quadraticCurveTo(pw * 0.40, 0, pw * 0.55, ph * 0.55);
      ctx.quadraticCurveTo(0, ph * 0.38, -pw * 0.55, ph * 0.55);
      ctx.quadraticCurveTo(-pw * 0.40, 0, -pw * 0.55, -ph * 0.55);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(0, 0, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    } else if (themeId === 'toyhammer') {
      // Iconic Yellow-Pink Squeaky Pop-Hammer (뿅망치!)
      ctx.rotate(-0.45 - recoil * 0.65);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-1.8 * s, -4 * s, 3.6 * s, 13 * s, 1.5 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(-9.5 * s, -12 * s, 19 * s, 9.2 * s, 3.6 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.ellipse(-9.5 * s, -7.4 * s, 2.2 * s, 4.4 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(9.5 * s, -7.4 * s, 2.2 * s, 4.4 * s, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (themeId === 'bubblegun') {
      // Pastel Pink Heart Bubble Blaster
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#831843';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-2 * s, 0, 4.2 * s, 7 * s, 1.8 * s);
      ctx.roundRect(-12 * s, -4.5 * s, 13 * s, 5.8 * s, 2.8 * s);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(-13.5 * s, -1.8 * s, 3.2 * s, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Golden Starlight Blaster
      ctx.fillStyle = '#6366f1';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-2 * s, 0, 4.2 * s, 7 * s, 1.8 * s);
      ctx.roundRect(-13 * s, -4.5 * s, 14 * s, 5.8 * s, 2.5 * s);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(-13.5 * s, -1.6 * s, 3.0 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function drawCharacterWeaponAndStatus(ctx, ch, bodyW, bodyH, nowMs, localFlipX = 1) {
    if (!state.active || !ch) return;
    const role = ch.role;
    const now = Date.now();
    const s = Math.max(0.84, bodyH / 122);
    const isKO = state.koRole === role && now < state.koUntil;

    // 1. KO Transformation Overlays (Drawn in Character Local Space!)
    if (isKO && state.themeId === 'snowball') {
      // Adorable 2-Tier Chibi Snowman Body Wrapping Character up to their Cute Face!
      ctx.save();
      if (localFlipX < 0) ctx.scale(-1, 1);
      const botR = bodyW * 0.44;
      const midR = bodyW * 0.34;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, -botR * 0.85, botR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -botR * 1.95, midR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cozy crimson scarf & buttons
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-midR * 0.88, -botR * 2.55, midR * 1.76, 6.5 * s, 3);
      ctx.roundRect(midR * 0.25, -botR * 2.45, 5.5 * s, 13 * s, 2.5);
      ctx.fill(); ctx.stroke();
      // Cute twig arms
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-midR * 0.9, -botR * 2.0); ctx.lineTo(-midR * 1.55, -botR * 2.45);
      ctx.moveTo(midR * 0.9, -botR * 2.0);  ctx.lineTo(midR * 1.55, -botR * 2.45);
      ctx.stroke();
      ctx.restore();
    } else if (isKO && state.themeId === 'bubblegun') {
      // Giant Iridescent Translucent Soap Bubble Enclosing Loser!
      ctx.save();
      const br = Math.max(bodyW, bodyH) * 0.58;
      const bg = ctx.createRadialGradient(-br * 0.3, -bodyH * 0.5 - br * 0.3, 4, 0, -bodyH * 0.5, br);
      bg.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      bg.addColorStop(0.65, 'rgba(244, 114, 182, 0.22)');
      bg.addColorStop(1, 'rgba(56, 189, 248, 0.44)');
      ctx.fillStyle = bg;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -bodyH * 0.50 + Math.sin(nowMs * 0.008) * 4, br, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 2. Bubble Shield Aura
    if (state.shield[role]) {
      ctx.save();
      const sr = Math.max(bodyW * 0.58, bodyH * 0.54);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.14)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, -bodyH * 0.50, sr, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 3. Frosty Snow-Cap on Head (after snowball hit!)
    if (!isKO && now < (state.frostUntil[role] || 0)) {
      ctx.save();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, -bodyH * 0.96, bodyW * 0.26, bodyH * 0.075, 0, Math.PI, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 4. Dripping Soaked Water Droplets (after watergun hit or KO!)
    if (now < (state.soakedUntil[role] || 0) || (isKO && state.themeId === 'watergun')) {
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      for (let d = 0; d < 4; d++) {
        const ph = ((nowMs * 0.0032 + d * 0.25) % 1);
        const dx = (d - 1.5) * bodyW * 0.22;
        const dy = -bodyH * 0.72 + ph * bodyH * 0.55;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. Orbiting Golden Dizzy Stars (after pillow / hammer hit or KO!)
    if (now < (state.dizzyUntil[role] || 0) || (isKO && (state.themeId === 'pillow' || state.themeId === 'toyhammer'))) {
      ctx.save();
      for (let k = 0; k < 3; k++) {
        const ang = nowMs * 0.007 + (k * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * bodyW * 0.34;
        const sy = -bodyH * 1.03 + Math.sin(ang) * 5;
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : '#fb7185';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Equipped Battle Weapon in Outward Hand (with Recoil Kick!)
    if (!isKO) {
      const recRem = Math.max(0, (state.recoilUntil[role] || 0) - nowMs);
      const recoil = Math.min(1, recRem / 190);
      const dirLocal = (!ch.pose.startsWith('sit') && ch.pose !== 'walk' && localFlipX === 1)
        ? (ch.facing === 1 ? -1 : 1) // wait: in weapon local space, -X is barrel tip! Let's orient cleanly:
        : 1;
      ctx.save();
      // When localFlipX === -1, screen +X is local -X. When localFlipX === 1 and ch.facing === 1 (idle front), mirror so -X points right!
      if (localFlipX === 1 && ch.pose !== 'walk' && ch.facing === 1) {
        ctx.scale(-1, 1);
      }
      const handX = -bodyW * 0.30;
      const handY = -bodyH * 0.40 + Math.sin(nowMs * 0.006) * 1.8;
      ctx.translate(handX, handY);
      void dirLocal;
      drawEquippedWeaponInHand(ctx, state.themeId, s, recoil, nowMs);
      ctx.restore();
    }
  }

  function drawVenueBattleSupplyProp(ctx, roomRect, nowMs, venueId) {
    // Subtle interactive Battle Supply Rack in Pool, Ski Resort & Hotel even when battle is idle!
    if (state.active) return;
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const pulse = 0.65 + Math.sin(nowMs * 0.005) * 0.35;

    if (venueId === 'pool') {
      const p = uv2s(0.355, 0.865);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      drawEquippedWeaponInHand(ctx, 'watergun', 1.15, 0, nowMs);
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(10, -12, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (venueId === 'ski') {
      const p = uv2s(0.365, 0.745);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath(); ctx.ellipse(0, 5, 22, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      [[-8, 1, 7.5], [8, 1, 7.5], [0, -7, 7.2]].forEach(([sx, sy, sr]) => {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    } else if (venueId === 'hotel') {
      const p = uv2s(0.515, 0.595);
      ctx.save();
      ctx.translate(p.x, p.y);
      drawEquippedWeaponInHand(ctx, 'pillow', 1.12, 0, nowMs);
      ctx.restore();
    }
  }

  function drawUnderCharacters(ctx, roomRect, nowMs) {
    const venueId = getCurVenueId();
    drawVenueBattleSupplyProp(ctx, roomRect, nowMs, venueId);
    if (!state.active) return;

    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    ctx.save();

    // 1. Splash Puddles & Snow Splats on Floor
    state.groundMarks.forEach(m => {
      const t = (nowMs - m.bornAt) / m.dur;
      const alpha = Math.max(0, 1 - t);
      const p = uv2s(m.u, m.v);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, m.r, m.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 2. Glowing Map Power-Up Capsules!
    state.items.forEach(it => {
      const meta = ITEM_TYPES.find(t => t.kind === it.kind) || ITEM_TYPES[0];
      const p = uv2s(it.u, it.v);
      const bob = Math.sin(nowMs * 0.006 + it.u * 10) * 5;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 15, 6, 0, 0, Math.PI * 2); ctx.fill();

      const g = ctx.createRadialGradient(p.x, p.y - 10 + bob, 2, p.x, p.y - 10 + bob, 24);
      g.addColorStop(0, meta.color);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y - 10 + bob, 24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 10 + bob, 12.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Cel-shaded inner emblem (lightning / star / heart / shield)
      ctx.fillStyle = meta.color;
      if (it.kind === 'heal') {
        ctx.beginPath();
        ctx.arc(p.x - 3, p.y - 12 + bob, 3.2, 0, Math.PI * 2);
        ctx.arc(p.x + 3, p.y - 12 + bob, 3.2, 0, Math.PI * 2);
        ctx.moveTo(p.x - 6, p.y - 11 + bob);
        ctx.lineTo(p.x, p.y - 5 + bob);
        ctx.lineTo(p.x + 6, p.y - 11 + bob);
        ctx.fill();
      } else if (it.kind === 'rapid') {
        ctx.beginPath();
        ctx.moveTo(p.x + 2, p.y - 17 + bob);
        ctx.lineTo(p.x - 4, p.y - 9 + bob);
        ctx.lineTo(p.x + 1, p.y - 9 + bob);
        ctx.lineTo(p.x - 2, p.y - 3 + bob);
        ctx.lineTo(p.x + 5, p.y - 11 + bob);
        ctx.lineTo(p.x, p.y - 11 + bob);
        ctx.closePath();
        ctx.fill();
      } else if (it.kind === 'shield') {
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y - 10 + bob, 6.2, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y - 10 + bob, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    // 3. Projectile Ground Shadows (crucial 2.5D depth cue for jump-dodging arcing snowballs!)
    state.projectiles.forEach(pr => {
      const gp = uv2s(pr.u, pr.v);
      const r = pr.mega ? 11 : 7.5;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(gp.x, gp.y + 3, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Tactical Aim Line when Left-Click Shoot Mode is ON!
    if (state.leftClickShoot && state.hasPointerAim && !state.koRole) {
      const myRole = bridge?.getMyRole?.() || 'girl';
      const meP = uv2s(getRolePos(myRole).u, getRolePos(myRole).v);
      const aimP = uv2s(state.aimU, state.aimV);
      const theme = getCurTheme();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(meP.x, meP.y - roomRect.h * 0.08);
      ctx.lineTo(aimP.x, aimP.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(aimP.x, aimP.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawOverCharacters(ctx, roomRect, nowMs) {
    if (!state.active) return;
    const uv2s = (u, v) => ({ x: roomRect.x + u * roomRect.w, y: roomRect.y + v * roomRect.h });
    const chars = bridge?.getCharacters?.();
    const theme = getCurTheme();

    ctx.save();

    // 1. 2.5D Flying Projectiles (Water Jets, Arcing Snowballs, Spinning Pillows, Water Balloons, Heart Bubbles, Star Darts!)
    state.projectiles.forEach(pr => {
      const t = Math.min(1, pr.age / Math.max(0.01, pr.maxAge));
      const arcPx = Math.sin(t * Math.PI) * pr.arcH * roomRect.h;
      const baseLiftPx = roomRect.h * 0.078;
      const gp = uv2s(pr.u, pr.v);
      const px = gp.x;
      const py = gp.y - baseLiftPx - arcPx;
      const r = (pr.mega ? 14 : 9.2) * Math.max(0.82, roomRect.h / 720);
      const ang = Math.atan2(pr.vv, pr.vu);

      ctx.save();
      ctx.translate(px, py);

      if (pr.themeId === 'watergun') {
        ctx.rotate(ang);
        // Pressurized Water-Jet Stream + Foam Head!
        const len = r * (pr.mega ? 3.8 : 2.9);
        const wg = ctx.createLinearGradient(-len, 0, r, 0);
        wg.addColorStop(0, 'rgba(56, 189, 248, 0)');
        wg.addColorStop(0.55, 'rgba(14, 165, 233, 0.85)');
        wg.addColorStop(1, '#e0f2fe');
        ctx.strokeStyle = wg;
        ctx.lineWidth = r * 1.15;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
      } else if (pr.themeId === 'snowball') {
        // 3D Shaded Snowball + Frost Trail
        const sg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
        sg.addColorStop(0, '#ffffff');
        sg.addColorStop(0.7, '#e0f2fe');
        sg.addColorStop(1, '#7dd3fc');
        ctx.fillStyle = sg;
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (pr.themeId === 'pillow') {
        // Spinning Fluffy Hotel Pillow!
        ctx.rotate(nowMs * 0.016 + pr.phase);
        const pw = r * 1.75, ph = r * 1.28;
        ctx.fillStyle = pr.mega ? '#fef08a' : '#fff1f2';
        ctx.strokeStyle = pr.mega ? '#ca8a04' : '#e11d48';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 5);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
      } else if (pr.themeId === 'toyhammer') {
        // Bouncing Glossy Carnival Water-Balloon!
        ctx.rotate(nowMs * 0.012);
        const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
        bg.addColorStop(0, '#f5d0fe');
        bg.addColorStop(0.6, '#c084fc');
        bg.addColorStop(1, '#7e22ce');
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (pr.themeId === 'bubblegun') {
        // Shimmering Iridescent Soap Bubble!
        const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.1);
        bg.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        bg.addColorStop(0.55, 'rgba(244, 114, 182, 0.38)');
        bg.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        // Glowing Star Foam Dart!
        ctx.rotate(nowMs * 0.015);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5;
          const rad = k % 2 === 0 ? r * 1.15 : r * 0.48;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });

    // 2. Fluttering Goose Feathers in the Air (Pillow Fight!)
    state.feathers.forEach(f => {
      const ageT = (nowMs - f.bornAt) / f.dur;
      const gp = uv2s(f.u, f.v);
      const fy = gp.y - f.lift * roomRect.h;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - ageT);
      ctx.translate(gp.x, fy);
      ctx.rotate(f.rot);
      ctx.fillStyle = f.pink ? '#fbcfe8' : '#ffffff';
      ctx.strokeStyle = f.pink ? '#f472b6' : '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // 3. Expanding Hit Shockwave Rings
    state.shockwaves.forEach(sw => {
      const t = (nowMs - sw.bornAt) / sw.dur;
      const p = uv2s(sw.u, sw.v);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.lineWidth = 3 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(p.x, p.y - roomRect.h * 0.07, 6 + t * sw.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 4. Overhead 5-Pip RPG Battle HP Bars above Girl & Boy!
    if (chars) {
      ['girl', 'boy'].forEach(role => {
        const ch = chars[role];
        if (!ch || !ch.inRoom) return;
        const pos = getRolePos(role);
        const sp = uv2s(pos.u, pos.v);
        const barW = 58;
        const barH = 8;
        const bx = sp.x - barW * 0.5;
        const by = sp.y - roomRect.h * (ch.animalForm ? 0.145 : 0.235) - (ch.hopOffset || 0) * roomRect.h;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - 3, by - 2, barW + 6, barH + 4, 6);
        ctx.fill(); ctx.stroke();

        const hp = state.hp[role] ?? MAX_HP;
        const segW = (barW - 8) / MAX_HP;
        for (let sIdx = 0; sIdx < MAX_HP; sIdx++) {
          ctx.fillStyle = sIdx < hp
            ? (role === 'girl' ? '#fb7185' : '#38bdf8')
            : 'rgba(255, 255, 255, 0.14)';
          ctx.beginPath();
          ctx.roundRect(bx + sIdx * (segW + 2), by, segW, barH, 2.5);
          ctx.fill();
        }
      });
    }

    // 5. Floating Hit / Dodge / KO Callout Badges
    state.callouts.forEach(c => {
      const t = (nowMs - c.bornAt) / c.dur;
      const p = uv2s(c.u, c.v);
      const cy = p.y - roomRect.h * 0.12 - t * 28;
      const alpha = t < 0.72 ? 1 : (1 - (t - 0.72) / 0.28);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '900 12.5px "Pretendard Variable", Pretendard, sans-serif';
      const tw = ctx.measureText(c.text).width;
      const bw = tw + 18, bh = 23;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(p.x - bw * 0.5, cy - bh * 0.5, bw, bh, 99);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, p.x, cy + 0.5);
      ctx.restore();
    });

    ctx.restore();
  }

  // ==========================================================================
  // FLOATING BATTLE HUD DOM SYNC & CONTROLS
  // ==========================================================================
  function syncBattleHudDOM() {
    const hud = document.getElementById('venue-battle-hud');
    const dockBtn = document.getElementById('act-battle-btn');
    const dockLbl = document.getElementById('battle-dock-label');
    const touchFireBtn = document.getElementById('touch-battle-fire-btn');

    const curVenue = getCurVenueId();
    const previewTheme = state.active ? getCurTheme() : getThemeForVenue(curVenue);

    if (dockBtn) {
      dockBtn.classList.toggle('is-active', state.active);
      dockBtn.title = `${previewTheme.icon} ${previewTheme.name} 시작/종료 (단축키 B)`;
    }
    if (dockLbl) {
      const shortMap = {
        watergun: '물총대결',
        snowball: '눈싸움',
        pillow: '베개싸움',
        toyhammer: '뿅망치',
        bubblegun: '버블건',
        starblaster: '별빛총'
      };
      dockLbl.textContent = state.active ? '대결중!' : (shortMap[previewTheme.id] || '미니대결');
    }
    if (touchFireBtn) {
      touchFireBtn.classList.toggle('hidden', !state.active);
      if (state.active) touchFireBtn.innerHTML = `${previewTheme.icon}<span>발사!</span>`;
    }

    if (!hud) return;
    hud.classList.toggle('hidden', !state.active);
    if (!state.active) return;

    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
    const ttlEl = document.getElementById('vbh-title');
    const scoreEl = document.getElementById('vbh-score');
    const hpGirlEl = document.getElementById('vbh-hp-girl');
    const hpBoyEl = document.getElementById('vbh-hp-boy');
    const fireBtn = document.getElementById('vbh-fire-btn');
    const modeBtn = document.getElementById('vbh-aimmode-btn');

    if (ttlEl) ttlEl.textContent = `${previewTheme.icon} ${previewTheme.name}`;
    if (scoreEl) scoreEl.textContent = `🏆 ${names.girl} ${state.wins.girl} : ${state.wins.boy} ${names.boy}`;
    if (hpGirlEl) hpGirlEl.textContent = `${names.girl} ${'❤️'.repeat(state.hp.girl)}${'🖤'.repeat(MAX_HP - state.hp.girl)}`;
    if (hpBoyEl)  hpBoyEl.textContent  = `${'❤️'.repeat(state.hp.boy)}${'🖤'.repeat(MAX_HP - state.hp.boy)} ${names.boy}`;
    if (fireBtn)  fireBtn.textContent  = `${previewTheme.fireLabel} [X]`;
    if (modeBtn) {
      modeBtn.textContent = state.leftClickShoot ? '🎯 좌클릭=발사 (WASD 이동)' : '🖱️ 우클릭·연인클릭=발사';
      modeBtn.classList.toggle('is-aim-lock', state.leftClickShoot);
    }
  }

  // ==========================================================================
  // PUBLIC API
  // ==========================================================================
  window.CoupleBattle = {
    init(bridgeConfig) {
      bridge = bridgeConfig;

      document.getElementById('act-battle-btn')?.addEventListener('click', () => toggleBattle());
      document.getElementById('bed-menu-pillow-btn')?.addEventListener('click', () => {
        bridge?.hideMenus?.();
        if (!state.active || state.themeId !== 'pillow') startBattle('pillow', true);
        else fireMyWeaponAt();
      });
      document.getElementById('vbh-fire-btn')?.addEventListener('click', () => fireMyWeaponAt());
      document.getElementById('vbh-aimmode-btn')?.addEventListener('click', toggleLeftClickShootMode);
      document.getElementById('vbh-stop-btn')?.addEventListener('click', () => stopBattle(true, false));
      document.getElementById('touch-battle-fire-btn')?.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        fireMyWeaponAt();
      });

      window.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const activeEl = document.activeElement;
        const tag = activeEl?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl?.isContentEditable || document.querySelector('dialog[open]')) {
          return;
        }
        if (e.code === 'KeyB' && !e.repeat) {
          e.preventDefault();
          toggleBattle();
        } else if ((e.code === 'KeyX' || e.code === 'KeyZ') && state.active) {
          e.preventDefault();
          fireMyWeaponAt();
        }
      });

      syncBattleHudDOM();
    },

    isActive: () => state.active,
    isLeftClickShoot: () => state.active && state.leftClickShoot,
    getThemeForVenue,
    getCurrentTheme: getCurTheme,
    isSquished: role => state.active && Date.now() < (state.squishUntil[role] || 0),

    startBattle,
    stopBattle,
    toggleBattle,
    fireMyWeaponAt,
    syncHud: syncBattleHudDOM,

    setAimUV(u, v) {
      state.aimU = u;
      state.aimV = v;
      state.hasPointerAim = true;
    },

    handleStagePointerDown(u, v, button, isOnPartner) {
      if (!state.active) return false;
      // Right-click anywhere fires toward (u, v)!
      if (button === 2) {
        fireMyWeaponAt(u, v);
        return true;
      }
      // Left-click on partner OR anywhere in Left-Click-Shoot mode fires toward (u, v)!
      if (button === 0 && (state.leftClickShoot || isOnPartner)) {
        fireMyWeaponAt(u, v);
        return true;
      }
      return false;
    },

    onVenueChanged(newVenueId) {
      if (state.active) {
        stopBattle(false, true);
      }
      state.venueId = newVenueId;
      syncBattleHudDOM();
    },

    update,
    drawUnderCharacters,
    drawOverCharacters,
    drawCharacterWeaponAndStatus,

    onPacket(pkt) {
      if (!pkt || typeof pkt !== 'object') return;
      if (pkt.kind === 'battle_start') {
        if (!state.active || state.themeId !== pkt.themeId) {
          startBattle(pkt.themeId || '', false);
          const theme = getCurTheme();
          bridge?.showToast?.(`⚔️ 연인이 [${theme.icon} ${theme.name}] 대결을 시작했어요! (우클릭·X키·연인 클릭으로 공격!)`);
        }
      } else if (pkt.kind === 'battle_stop') {
        stopBattle(false, false);
      } else if (pkt.kind === 'battle_fire' && pkt.role) {
        if (!state.active) startBattle('', false);
        fireAction(pkt.role, pkt.aimU, pkt.aimV, true, {
          id: pkt.id,
          mega: Boolean(pkt.mega),
          melee: Boolean(pkt.melee)
        });
      } else if (pkt.kind === 'battle_hit' && pkt.victim) {
        if (!state.active) return;
        state.hp.girl = typeof pkt.hpGirl === 'number' ? Math.max(1, pkt.hpGirl + (pkt.victim === 'girl' ? pkt.dmg : 0)) : state.hp.girl;
        state.hp.boy  = typeof pkt.hpBoy === 'number'  ? Math.max(1, pkt.hpBoy  + (pkt.victim === 'boy'  ? pkt.dmg : 0)) : state.hp.boy;
        tryApplyHitOnRole(pkt.victim, pkt.attacker || 'girl', pkt.dmg || 1, pkt.dirU || 0, pkt.dirV || 0, Boolean(pkt.mega), true);
        if (typeof pkt.hpGirl === 'number') state.hp.girl = pkt.hpGirl;
        if (typeof pkt.hpBoy === 'number')  state.hp.boy  = pkt.hpBoy;
        syncBattleHudDOM();
      } else if (pkt.kind === 'battle_shield_break' && pkt.victim) {
        state.shield[pkt.victim] = false;
        const pos = getRolePos(pkt.victim);
        spawnShockwave(pos.u, pos.v, '#38bdf8', 58, 400);
        spawnCallout(pos.u, pos.v - 0.08, '🛡️ 보호막 방어!!', '#7dd3fc', 1050);
        syncBattleHudDOM();
      } else if (pkt.kind === 'battle_item_spawn' && pkt.item) {
        if (!state.items.some(x => x.id === pkt.item.id)) {
          state.items.push({ ...pkt.item, bornAt: Date.now() });
        }
      } else if (pkt.kind === 'battle_item_pick' && pkt.role) {
        state.items = state.items.filter(x => x.id !== pkt.id);
        applyPowerUpPickup(pkt.role, { id: pkt.id, kind: pkt.itemKind || 'rapid' }, false);
      }
    }
  };
})();
