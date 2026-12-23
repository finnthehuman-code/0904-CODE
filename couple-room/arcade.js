/* ==========================================================================
   Couple Room Pure Real-Time 2-Player Multiplayer TV Arcade (arcade.js v21)
   100% Live Couple Multiplayer Only (Zero AI Bots!) — 7 Studio-Grade Games:
   1. ⚫ 오목 (Master Kaya Wood Goban, Crosshairs, Drop Physics, Threat Radar, Undo)
   2. 🏐 피카츄 배구 (Sunset Beach Stadium, Diving Save, Landing Reticle, Elastic Net)
   3. 🎈 물풍선 배틀 (Nexon Crazy-Arcade Style 2P Arena, Gift Boxes, Items, Bubble Trap!)
   4. 🧱 쿼리도 (Royal Walnut & Brass Board, Wall Racks, Smooth Pawn Glide, BFS HUD)
   5. 🏒 에어하키 (4x Sub-Stepped Cyber Arena, Reactive LED Rails, Corner Deflectors)
   6. 🎯 알까기 (8x Sub-Stepped Rigid Physics, Ghost-Ball Raycast Aim, Edge Tumble)
   7. 💘 텔레파시 (24-Question TV Couple Quiz Stage, Heart Gauge, Soulmate Certificate)
   ========================================================================== */

(() => {
  'use strict';

  const GAME_TITLES = {
    gomoku: '오목',
    volleyball: '피카츄 커플 배구',
    waterballoon: '크레이지 물풍선 배틀',
    quoridor: '쿼리도',
    airhockey: '네온 에어하키',
    alkkagi: '커플 알까기',
    telepathy: '커플 텔레파시'
  };

  let bridge = null;
  let currentGame = 'gomoku';
  let isOpen = false;
  let scores = { girl: 0, boy: 0 };

  let canvas = null;
  let ctx = null;
  let statusBannerEl = null;
  let scoreGirlEl = null;
  let scoreBoyEl = null;
  let liveBadgeEl = null;
  let subControlsEl = null;
  let hoverPos = { x: -1, y: -1 };
  let syncTick = 0;
  let victoryRematchRect = null;

  // ==========================================================================
  // SHARED AAA ARCADE JUICE ENGINE (Hit-Stop, Shockwave Rings, Popups, Confetti)
  // ==========================================================================
  const arcadeFx = {
    sparks: [],
    rings: [],
    popups: [],
    confetti: [],
    shake: 0,
    hitStopUntil: 0,
    goalFlash: 0,
    goalFlashColor: '#ff4d6d'
  };

  const avatarImgs = { girl: null, boy: null };
  function getAvatarImg(role) {
    if (!avatarImgs[role] && typeof Image !== 'undefined') {
      const img = new Image();
      img.src = role === 'boy' ? 'assets/avatar_boy.png' : 'assets/avatar_girl.png';
      avatarImgs[role] = img;
    }
    const im = avatarImgs[role];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  function spawnArcadeSparks(x, y, color = '#facc15', count = 12, speed = 3.8) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.55 + Math.random() * 0.8);
      arcadeFx.sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.3 + Math.random() * 2.5,
        color,
        life: 1.0
      });
    }
  }

  function spawnShockwaveRing(x, y, color = '#38bdf8', maxR = 46) {
    arcadeFx.rings.push({ x, y, r: 6, maxR, color, life: 1.0 });
  }

  function spawnArcadePopup(x, y, text, color = '#fef08a') {
    arcadeFx.popups.push({ x, y, text, color, life: 1.0 });
  }

  function triggerArcadeShake(mag = 5, hitStopMs = 0) {
    arcadeFx.shake = Math.max(arcadeFx.shake, mag);
    if (hitStopMs > 0) {
      arcadeFx.hitStopUntil = Math.max(arcadeFx.hitStopUntil, performance.now() + hitStopMs);
    }
  }

  function triggerVictoryCelebration() {
    bridge?.playSfx?.('win');
    const cw = canvas?.clientWidth || 620;
    const colors = ['#ff4d6d', '#38bdf8', '#facc15', '#34d399', '#c084fc', '#fb923c'];
    arcadeFx.confetti.length = 0;
    for (let i = 0; i < 56; i++) {
      arcadeFx.confetti.push({
        x: cw * (0.08 + Math.random() * 0.84),
        y: -10 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 3.6,
        vy: 2.1 + Math.random() * 3.0,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        w: 6.5 + Math.random() * 5,
        h: 3.5 + Math.random() * 3,
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function drawVictoryOverlayCard(winnerRole, subtitleText = '') {
    if (!winnerRole || !ctx || !canvas) {
      victoryRematchRect = null;
      return;
    }
    const cw = canvas.clientWidth || 620;
    const ch = canvas.clientHeight || 450;
    const names = getNames();
    const winName = winnerRole === 'both' ? `${names.girl} ♥ ${names.boy}` : (names[winnerRole] || '승리');
    const accent = winnerRole === 'boy' ? '#38bdf8' : '#ff4d6d';

    const cardW = Math.min(340, cw - 36);
    const cardH = 122;
    const cx = (cw - cardW) * 0.5;
    const cy = ch - cardH - 16;

    ctx.save();
    ctx.fillStyle = 'rgba(9, 15, 31, 0.88)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, cardH, 18);
    ctx.fill();
    ctx.stroke();

    // Inner gold top shimmer
    ctx.fillStyle = '#fde047';
    ctx.font = '900 12px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 MATCH VICTORY 🏆', cw * 0.5, cy + 23);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(`${winName} 승리!`, cw * 0.5, cy + 49);

    if (subtitleText) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 12px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(subtitleText, cw * 0.5, cy + 68);
    }

    // Clickable Rematch Pill inside Canvas
    const btnW = 152, btnH = 32;
    const bx = (cw - btnW) * 0.5;
    const by = cy + cardH - btnH - 11;
    victoryRematchRect = { x: bx, y: by, w: btnW, h: btnH };

    const bg = ctx.createLinearGradient(bx, by, bx + btnW, by + btnH);
    bg.addColorStop(0, '#2563eb');
    bg.addColorStop(1, '#ec4899');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(bx, by, btnW, btnH, 99);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12.5px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔄 바로 재대결하기', cw * 0.5, by + btnH * 0.5 + 0.5);
    ctx.restore();
  }

  function stepAndDrawArcadeFxOverlay() {
    if (!ctx || !canvas) return;
    if (arcadeFx.shake > 0.1) arcadeFx.shake *= 0.82;
    else arcadeFx.shake = 0;
    if (arcadeFx.goalFlash > 0.01) arcadeFx.goalFlash *= 0.88;
    else arcadeFx.goalFlash = 0;

    for (let i = arcadeFx.rings.length - 1; i >= 0; i--) {
      const rg = arcadeFx.rings[i];
      rg.r += (rg.maxR - rg.r) * 0.22;
      rg.life -= 0.06;
      if (rg.life <= 0) { arcadeFx.rings.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = rg.life * 0.85;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2.6 * rg.life;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = arcadeFx.sparks.length - 1; i >= 0; i--) {
      const sp = arcadeFx.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.90;
      sp.vy *= 0.90;
      sp.life -= 0.052;
      if (sp.life <= 0) { arcadeFx.sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = arcadeFx.popups.length - 1; i >= 0; i--) {
      const pp = arcadeFx.popups[i];
      pp.y -= 0.85;
      pp.life -= 0.022;
      if (pp.life <= 0) { arcadeFx.popups.splice(i, 1); continue; }
      const popScale = pp.life > 0.82 ? (0.85 + ((1 - pp.life) / 0.18) * 0.22) : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.life * 1.4);
      ctx.translate(pp.x, pp.y);
      ctx.scale(popScale, popScale);
      ctx.font = '900 13.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = 'rgba(9, 15, 31, 0.92)';
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    }

    const ch = canvas.clientHeight || 450;
    for (let i = arcadeFx.confetti.length - 1; i >= 0; i--) {
      const cf = arcadeFx.confetti[i];
      cf.x += cf.vx + Math.sin(cf.rot) * 0.45;
      cf.y += cf.vy;
      cf.rot += cf.vRot;
      cf.life -= 0.007;
      if (cf.life <= 0 || cf.y > ch + 20) { arcadeFx.confetti.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, cf.life * 1.4);
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
      ctx.restore();
    }
  }

  function myRole() { return bridge?.getMyRole?.() || 'girl'; }
  function oppRole() { return myRole() === 'girl' ? 'boy' : 'girl'; }
  function getNames() { return bridge?.getNames?.() || { girl: '예솔', boy: '용관' }; }
  function isPartnerLive() { return Boolean(bridge?.isPartnerOnline?.()); }
  function sendNet(payload, highFreq = false) { bridge?.sendPacket?.(payload, highFreq); }

  function resetActiveGame(broadcast = true) {
    victoryRematchRect = null;
    if (currentGame === 'gomoku') resetGomoku(broadcast);
    else if (currentGame === 'quoridor') resetQuoridor(broadcast);
    else if (currentGame === 'volleyball') resetVolleyball(broadcast);
    else if (currentGame === 'waterballoon') resetWaterBalloon(broadcast);
    else if (currentGame === 'airhockey') resetAirHockey(broadcast);
    else if (currentGame === 'alkkagi') resetAlkkagi(broadcast);
    else if (currentGame === 'telepathy') resetTelepathy(broadcast);
  }

  // ==========================================================================
  // 1. GOMOKU (15x15 마스터 비자나무 오목 — 착수 탄성·크로스헤어·위협 감지·무르기)
  // ==========================================================================
  const GM_SIZE = 15;
  let gm = {
    board: Array.from({ length: GM_SIZE }, () => Array(GM_SIZE).fill(null)),
    history: [],
    placedAt: {},
    turn: 'girl',
    lastMove: null,
    winner: null,
    winLine: null
  };

  function resetGomoku(broadcast = false) {
    gm.board = Array.from({ length: GM_SIZE }, () => Array(GM_SIZE).fill(null));
    gm.history = [];
    gm.placedAt = {};
    gm.turn = 'girl';
    gm.lastMove = null;
    gm.winner = null;
    gm.winLine = null;
    renderSubControls();
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'gomoku', act: 'reset' });
  }

  function undoGomokuMove(broadcast = false) {
    if (gm.winner || !gm.history.length) return;
    const last = gm.history.pop();
    gm.board[last.r][last.c] = null;
    delete gm.placedAt[`${last.r},${last.c}`];
    gm.turn = last.role;
    gm.lastMove = gm.history.length ? gm.history[gm.history.length - 1] : null;
    bridge?.playSfx?.('switch');
    updateHeaderUI();
    renderSubControls();
    if (broadcast) sendNet({ g: 'gomoku', act: 'undo' });
  }

  function checkGomokuLineInfo(r, c, role) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    let maxRun = 1;
    let hasOpenThree = false;
    let winLine = null;

    for (const [dr, dc] of dirs) {
      const line = [[r, c]];
      let openEnds = 0;
      for (let s = 1; s < 5; s++) {
        const nr = r + dr * s, nc = c + dc * s;
        if (nr >= 0 && nr < GM_SIZE && nc >= 0 && nc < GM_SIZE) {
          if (gm.board[nr][nc] === role) line.push([nr, nc]);
          else { if (gm.board[nr][nc] === null) openEnds++; break; }
        } else break;
      }
      for (let s = 1; s < 5; s++) {
        const nr = r - dr * s, nc = c - dc * s;
        if (nr >= 0 && nr < GM_SIZE && nc >= 0 && nc < GM_SIZE) {
          if (gm.board[nr][nc] === role) line.unshift([nr, nc]);
          else { if (gm.board[nr][nc] === null) openEnds++; break; }
        } else break;
      }
      if (line.length >= 5 && !winLine) winLine = line;
      if (line.length > maxRun) maxRun = line.length;
      if (line.length === 3 && openEnds === 2) hasOpenThree = true;
    }
    return { winLine, maxRun, hasOpenThree };
  }

  function placeGomokuStone(r, c, role, fromRemote = false) {
    if (gm.winner || r < 0 || r >= GM_SIZE || c < 0 || c >= GM_SIZE) return false;
    if (gm.board[r][c] !== null) return false;

    gm.board[r][c] = role;
    const moveObj = { r, c, role, num: gm.history.length + 1 };
    gm.history.push(moveObj);
    gm.lastMove = moveObj;
    gm.placedAt[`${r},${c}`] = performance.now();
    bridge?.playSfx('coin');

    const info = checkGomokuLineInfo(r, c, role);
    const L = gmLayout();
    const sx = L.ox + c * L.cell, sy = L.oy + r * L.cell;
    spawnArcadeSparks(sx, sy, role === 'girl' ? '#ff4d6d' : '#38bdf8', 9, 2.5);
    spawnShockwaveRing(sx, sy, role === 'girl' ? '#ff4d6d' : '#38bdf8', L.cell * 1.15);

    if (info.winLine) {
      gm.winner = role;
      gm.winLine = info.winLine;
      scores[role]++;
      triggerArcadeShake(6, 35);
      spawnArcadePopup(sx, sy - 14, '✨ 오목 완성!!', '#fde047');
      triggerVictoryCelebration();
      if (!fromRemote) bridge?.onWin?.('오목', role);
    } else {
      if (info.maxRun === 4) {
        spawnArcadePopup(sx, sy - 14, '⚠️ 4목 경고!!', '#fb7185');
      } else if (info.hasOpenThree) {
        spawnArcadePopup(sx, sy - 14, '⚡ 열린 3!', '#fde047');
      }
      gm.turn = role === 'girl' ? 'boy' : 'girl';
    }

    renderSubControls();
    updateHeaderUI();
    if (!fromRemote) sendNet({ g: 'gomoku', act: 'move', r, c, role });
    return true;
  }

  function gmLayout() {
    const w = canvas.clientWidth || 620;
    const h = canvas.clientHeight || 450;
    const side = Math.min(w - 32, h - 18);
    const pad = 26;
    const cell = (side - pad * 2) / (GM_SIZE - 1);
    const boardX = (w - side) * 0.5;
    const boardY = (h - side) * 0.5;
    return { w, h, side, ox: boardX + pad, oy: boardY + pad, cell, boardX, boardY };
  }

  function drawGomoku() {
    const L = gmLayout();
    const now = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);

    // Studio Dark Felt Backdrop + Side Player Portrait Cards when space permits
    const felt = ctx.createRadialGradient(L.w * 0.5, L.h * 0.5, 40, L.w * 0.5, L.h * 0.5, L.w * 0.65);
    felt.addColorStop(0, '#1e293b');
    felt.addColorStop(1, '#090f1f');
    ctx.fillStyle = felt;
    ctx.fillRect(0, 0, L.w, L.h);

    if (L.boardX >= 76) {
      const names = getNames();
      [['girl', L.boardX * 0.5, '⚫ 흑돌'], ['boy', L.w - L.boardX * 0.5, '⚪ 백돌']].forEach(([role, cx, stoneLbl]) => {
        const active = !gm.winner && gm.turn === role;
        const av = getAvatarImg(role);
        const cnt = gm.history.filter(m => m.role === role).length;
        ctx.save();
        ctx.fillStyle = active ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.05)';
        ctx.strokeStyle = active ? (role === 'girl' ? '#ff4d6d' : '#38bdf8') : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = active ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(cx - 34, L.h * 0.5 - 66, 68, 132, 16);
        ctx.fill();
        ctx.stroke();

        if (av) {
          ctx.save();
          ctx.beginPath(); ctx.arc(cx, L.h * 0.5 - 26, 20, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(av, cx - 20, L.h * 0.5 - 46, 40, 40);
          ctx.restore();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 11.5px "Pretendard Variable", Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((names[role] || '').slice(0, 4), cx, L.h * 0.5 + 12);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 10.5px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText(stoneLbl, cx, L.h * 0.5 + 30);
        ctx.fillStyle = active ? '#fde047' : '#cbd5e1';
        ctx.fillText(`${cnt}수`, cx, L.h * 0.5 + 48);
        ctx.restore();
      });
    }

    // 3D Beveled Japanese Kaya Wood Goban
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.roundRect(L.boardX + 3, L.boardY + 6, L.side, L.side, 18); ctx.fill();

    ctx.fillStyle = '#5c3419';
    ctx.beginPath(); ctx.roundRect(L.boardX - 4, L.boardY - 4, L.side + 8, L.side + 8, 18); ctx.fill();

    const bg = ctx.createLinearGradient(L.boardX, L.boardY, L.boardX + L.side, L.boardY + L.side);
    bg.addColorStop(0, '#f2d5a0');
    bg.addColorStop(0.5, '#e2b778');
    bg.addColorStop(1, '#c99755');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 15); ctx.fill();

    // Organic Kaya wood grain curves
    ctx.strokeStyle = 'rgba(120, 68, 22, 0.09)';
    ctx.lineWidth = 1.2;
    for (let g = 1; g < 14; g++) {
      const gy = L.boardY + (L.side / 14) * g;
      ctx.beginPath();
      ctx.moveTo(L.boardX + 8, gy);
      ctx.quadraticCurveTo(L.boardX + L.side * 0.5, gy + ((g % 2 === 0) ? 5 : -5), L.boardX + L.side - 8, gy);
      ctx.stroke();
    }

    // Coordinate Labels (A-O) & Crisp Engraved Grid
    ctx.fillStyle = 'rgba(72, 42, 14, 0.56)';
    ctx.font = '700 8.5px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letters = 'ABCDEFGHIJKLMNO';
    const span = (GM_SIZE - 1) * L.cell;

    ctx.strokeStyle = 'rgba(64, 38, 14, 0.62)';
    ctx.lineWidth = 1.05;
    for (let i = 0; i < GM_SIZE; i++) {
      const p = i * L.cell;
      ctx.beginPath(); ctx.moveTo(L.ox, L.oy + p); ctx.lineTo(L.ox + span, L.oy + p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L.ox + p, L.oy); ctx.lineTo(L.ox + p, L.oy + span); ctx.stroke();
      ctx.fillText(letters[i], L.ox + p, L.boardY + 10);
      ctx.fillText(String(i + 1), L.boardX + 10, L.oy + p);
    }

    // 5 Star Hoshi Points
    ctx.fillStyle = '#3f240c';
    [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(([sr, sc]) => {
      ctx.beginPath(); ctx.arc(L.ox + sc * L.cell, L.oy + sr * L.cell, 3.3, 0, Math.PI * 2); ctx.fill();
    });

    // Precision Hover Crosshairs & Ghost Stone
    if (!gm.winner && gm.turn === myRole() && hoverPos.x >= 0) {
      const hc = Math.round((hoverPos.x - L.ox) / L.cell);
      const hr = Math.round((hoverPos.y - L.oy) / L.cell);
      if (hr >= 0 && hr < GM_SIZE && hc >= 0 && hc < GM_SIZE && gm.board[hr][hc] === null) {
        const hx = L.ox + hc * L.cell, hy = L.oy + hr * L.cell;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = myRole() === 'girl' ? 'rgba(255, 77, 109, 0.45)' : 'rgba(49, 130, 246, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(L.ox, hy); ctx.lineTo(L.ox + span, hy);
        ctx.moveTo(hx, L.oy); ctx.lineTo(hx, L.oy + span);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.46;
        ctx.fillStyle = myRole() === 'girl' ? '#0f172a' : '#ffffff';
        ctx.beginPath(); ctx.arc(hx, hy, L.cell * 0.43, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 3D Obsidian & Pearl Shell Stones with Spring Drop-In Bounce
    const totalMoves = gm.history.length;
    for (let r = 0; r < GM_SIZE; r++) {
      for (let c = 0; c < GM_SIZE; c++) {
        const owner = gm.board[r][c];
        if (!owner) continue;
        const tPlaced = gm.placedAt[`${r},${c}`] || 0;
        const age = now - tPlaced;
        const dropScale = age < 180 ? (1.22 - 0.22 * (age / 180)) : 1.0;

        const sx = L.ox + c * L.cell;
        const sy = L.oy + r * L.cell;
        const rad = L.cell * 0.44 * dropScale;

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath(); ctx.arc(sx + 1.6, sy + 2.4, rad, 0, Math.PI * 2); ctx.fill();

        const sg = ctx.createRadialGradient(sx - rad * 0.32, sy - rad * 0.34, rad * 0.08, sx, sy, rad);
        if (owner === 'girl') {
          sg.addColorStop(0, '#64748b');
          sg.addColorStop(0.45, '#1e293b');
          sg.addColorStop(1, '#020617');
        } else {
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(0.65, '#f1f5f9');
          sg.addColorStop(1, '#94a3b8');
        }
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();

        // Top glass specular glint
        ctx.fillStyle = owner === 'girl' ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.ellipse(sx - rad * 0.28, sy - rad * 0.30, rad * 0.24, rad * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();

        const isLast = gm.lastMove && gm.lastMove.r === r && gm.lastMove.c === c;
        if (isLast) {
          ctx.strokeStyle = owner === 'girl' ? '#ff4d6d' : '#38bdf8';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.fillStyle = owner === 'girl' ? '#ff4d6d' : '#2563eb';
          ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
        } else if (totalMoves >= 2) {
          const prev = gm.history[totalMoves - 2];
          if (prev && prev.r === r && prev.c === c) {
            ctx.fillStyle = owner === 'girl' ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.55)';
            ctx.font = '800 8.5px "Pretendard Variable", Pretendard, sans-serif';
            ctx.fillText(String(prev.num), sx, sy + 0.5);
          }
        }
        ctx.restore();
      }
    }

    if (gm.winLine && gm.winLine.length >= 2) {
      const [r0, c0] = gm.winLine[0];
      const [r1, c1] = gm.winLine[gm.winLine.length - 1];
      const pulse = 0.75 + Math.sin(now * 0.01) * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.62 * pulse).toFixed(2)})`;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(L.ox + c0 * L.cell, L.oy + r0 * L.cell);
      ctx.lineTo(L.ox + c1 * L.cell, L.oy + r1 * L.cell);
      ctx.stroke();

      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      gm.winLine.forEach(([wr, wc]) => {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(L.ox + wc * L.cell, L.oy + wr * L.cell, L.cell * 0.49, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (gm.winner) {
      drawVictoryOverlayCard(gm.winner, `${gm.history.length}수 만에 멋진 5연속 오목 완성!`);
    }
  }

  // ==========================================================================
  // 2. PIKACHU COUPLE VOLLEYBALL (선셋 비치 스타디움 · 슬라이딩 다이빙 · 낙하 예측)
  // ==========================================================================
  const VB_W = 620, VB_H = 370, VB_GROUND = 326, VB_NET_X = 310, VB_NET_TOP = 200, VB_WIN_PTS = 7;
  let vb = {
    p1: { x: 135, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0, diveTimer: 0, diveDir: 1 },
    p2: { x: 485, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0, diveTimer: 0, diveDir: -1 },
    ball: { x: 140, y: 110, vx: 0, vy: 0, rot: 0, smashed: false, trail: [] },
    netBend: 0,
    pts: { girl: 0, boy: 0 },
    roundFreeze: 38,
    winner: null
  };

  const keys = { left: false, right: false, up: false, down: false, spike: false, dive: false };
  const remoteKeys = { left: false, right: false, up: false, down: false, spike: false, dive: false };

  function resetVolleyball(broadcast = false) {
    vb.pts = { girl: 0, boy: 0 };
    vb.winner = null;
    resetVolleyballRally('girl');
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'volleyball', act: 'reset' });
  }

  function resetVolleyballRally(server) {
    vb.p1 = { x: 135, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0, diveTimer: 0, diveDir: 1 };
    vb.p2 = { x: 485, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0, diveTimer: 0, diveDir: -1 };
    vb.ball = { x: server === 'girl' ? 135 : 485, y: 112, vx: 0, vy: 0, rot: 0, smashed: false, trail: [] };
    vb.netBend = 0;
    vb.roundFreeze = 38;
  }

  function predictBallLandingX(ball) {
    if (ball.vy < -3.5) return null;
    const g = 0.34;
    const dy = (VB_GROUND - 21) - ball.y;
    if (dy <= 0) return ball.x;
    const disc = ball.vy * ball.vy + 2 * g * dy;
    if (disc < 0) return null;
    const frames = (-ball.vy + Math.sqrt(disc)) / g;
    if (frames > 95) return null;
    let lx = ball.x + ball.vx * frames;
    if (lx < 22) lx = 44 - lx;
    if (lx > VB_W - 22) lx = (VB_W - 22) * 2 - lx;
    return Math.max(24, Math.min(VB_W - 24, lx));
  }

  function stepVolleyballPhysics() {
    if (vb.winner) return;
    vb.netBend *= 0.84;

    if (myRole() !== 'girl') {
      syncTick++;
      if (syncTick % 2 === 0) sendNet({ g: 'volleyball', act: 'inp', k: keys }, true);

      const b = vb.ball;
      if (vb.roundFreeze <= 0) {
        b.x = Math.max(22, Math.min(VB_W - 22, b.x + (b.vx || 0)));
        b.y = Math.min(VB_GROUND - 20, b.y + (b.vy || 0));
        b.vy = (b.vy || 0) + 0.34;
        b.rot += (b.vx || 0) * 0.04;
        vb.p1.x = Math.max(36, Math.min(VB_NET_X - 30, vb.p1.x + (vb.p1.vx || 0) * 0.85));
        vb.p2.x = Math.max(VB_NET_X + 30, Math.min(VB_W - 36, vb.p2.x + (vb.p2.vx || 0) * 0.85));
      }
      if (b.smashed) { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 9) b.trail.shift(); }
      else if (b.trail.length) b.trail.shift();
      return;
    }

    if (vb.roundFreeze > 0) {
      vb.roundFreeze--;
      return;
    }

    const stepPlayer = (p, inp, minX, maxX, defaultDir) => {
      if (p.diveTimer > 0) {
        p.diveTimer--;
        p.vx *= 0.92;
      } else {
        const wantDive = (inp.dive || (inp.down && (inp.left || inp.right))) && p.y >= VB_GROUND - 2;
        if (wantDive) {
          const dDir = inp.left ? -1 : (inp.right ? 1 : defaultDir);
          p.diveDir = dDir;
          p.diveTimer = 17;
          p.vx = dDir * 9.4;
          p.vy = -3.4;
          bridge?.playSfx?.('move');
        } else {
          if (inp.left) p.vx = -5.7;
          else if (inp.right) p.vx = 5.7;
          else p.vx *= 0.72;

          if (inp.up && p.y >= VB_GROUND - 1) {
            p.vy = -10.8;
            bridge?.playSfx('jump');
          }
        }
      }

      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx));
      p.y += p.vy;
      if (p.y < VB_GROUND) p.vy += 0.48;
      else { p.y = VB_GROUND; p.vy = 0; }
      if (p.spikeTimer > 0) p.spikeTimer--;
      if (inp.spike && p.spikeTimer === 0) p.spikeTimer = 14;
    };

    stepPlayer(vb.p1, keys, 36, VB_NET_X - 30, 1);
    stepPlayer(vb.p2, remoteKeys, VB_NET_X + 30, VB_W - 36, -1);

    const b = vb.ball;
    b.x += b.vx; b.y += b.vy; b.vy += 0.34; b.rot += b.vx * 0.045;
    if (b.smashed) { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 9) b.trail.shift(); }
    else if (b.trail.length) b.trail.shift();

    const br = 22;
    if (b.x < br) { b.x = br; b.vx = Math.abs(b.vx) * 0.92; }
    if (b.x > VB_W - br) { b.x = VB_W - br; b.vx = -Math.abs(b.vx) * 0.92; }
    if (b.y < br) { b.y = br; b.vy = Math.abs(b.vy) * 0.85; }

    if (b.y + br > VB_NET_TOP && Math.abs(b.x - VB_NET_X) < br + 5) {
      vb.netBend = (b.vx >= 0 ? 1 : -1) * Math.min(12, Math.abs(b.vx) * 1.1 + 4);
      if (b.y < VB_NET_TOP + 11) { b.y = VB_NET_TOP - br; b.vy = -Math.abs(b.vy) * 0.78 - 2; }
      else {
        b.vx = b.x < VB_NET_X ? -Math.abs(b.vx) * 0.85 - 2 : Math.abs(b.vx) * 0.85 + 2;
        b.x = b.x < VB_NET_X ? VB_NET_X - br - 6 : VB_NET_X + br + 6;
      }
      b.smashed = false;
    }

    const collidePlayer = (p, inp, isLeft) => {
      const hitCenterY = p.diveTimer > 0 ? (p.y - 26) : (p.y - 45);
      const dx = b.x - p.x, dy = b.y - hitCenterY;
      const dist = Math.hypot(dx, dy);
      const minD = br + (p.diveTimer > 0 ? 31 : 27);
      if (dist < minD && dist > 0.01) {
        const nx = dx / dist, ny = dy / dist;
        b.x = p.x + nx * (minD + 2);
        b.y = hitCenterY + ny * (minD + 2);
        if ((inp.spike || p.spikeTimer > 0) && p.diveTimer === 0) {
          const dirSign = isLeft ? 1 : -1;
          b.vx = dirSign * ((inp.left || inp.right) ? 12.2 : 9.6);
          b.vy = inp.down ? 7.8 : (inp.up ? -9.6 : 2.1);
          b.smashed = true;
          p.spikeTimer = 12;
          triggerArcadeShake(7, 28);
          bridge?.playSfx('hit');
          bridge?.playSfx('kiss');
        } else {
          b.vx = nx * 6.2 + p.vx * 0.36;
          b.vy = p.diveTimer > 0 ? -10.2 : -9.0;
          b.smashed = false;
          bridge?.playSfx('hit');
        }
      }
    };

    collidePlayer(vb.p1, keys, true);
    collidePlayer(vb.p2, remoteKeys, false);

    if (b.y + br >= VB_GROUND) {
      const scorer = b.x < VB_NET_X ? 'boy' : 'girl';
      vb.pts[scorer]++;
      b.smashed = false;
      triggerArcadeShake(6, 25);
      if (vb.pts[scorer] >= VB_WIN_PTS) {
        vb.winner = scorer;
        scores[scorer]++;
        triggerVictoryCelebration();
        bridge?.onWin?.('피카츄 커플 배구', scorer);
      } else {
        bridge?.playSfx('love');
        resetVolleyballRally(scorer);
      }
      updateHeaderUI();
    }

    syncTick++;
    if (syncTick % 3 === 0) {
      sendNet({
        g: 'volleyball',
        act: 'state',
        s: {
          p1: [Math.round(vb.p1.x), Math.round(vb.p1.y), vb.p1.spikeTimer, Number(vb.p1.vx.toFixed(1)), vb.p1.diveTimer, vb.p1.diveDir],
          p2: [Math.round(vb.p2.x), Math.round(vb.p2.y), vb.p2.spikeTimer, Number(vb.p2.vx.toFixed(1)), vb.p2.diveTimer, vb.p2.diveDir],
          b: [
            Math.round(vb.ball.x),
            Math.round(vb.ball.y),
            Number(vb.ball.rot.toFixed(2)),
            vb.ball.smashed ? 1 : 0,
            Number(vb.ball.vx.toFixed(2)),
            Number(vb.ball.vy.toFixed(2))
          ],
          rf: vb.roundFreeze,
          pts: vb.pts,
          win: vb.winner
        }
      }, true);
    }
  }

  function drawPalmTree(x, y, flip = 1, nowMs = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    const sway = Math.sin(nowMs * 0.002) * 0.05;
    ctx.rotate(sway);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -45, 22, -88);
    ctx.stroke();

    ctx.fillStyle = '#15803d';
    [-1.2, -0.55, 0.1, 0.75, 1.35].forEach(ang => {
      ctx.save();
      ctx.translate(22, -88);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(18, 0, 20, 5.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawVolleyball() {
    const cw = canvas.clientWidth || 620, ch = canvas.clientHeight || 450;
    const nowMs = performance.now();
    ctx.clearRect(0, 0, cw, ch);
    const scale = Math.min(cw / VB_W, ch / VB_H);
    const sxOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    const syOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;

    ctx.save();
    ctx.translate((cw - VB_W * scale) * 0.5 + sxOff, (ch - VB_H * scale) * 0.5 + syOff);
    ctx.scale(scale, scale);

    // Sunset Tropical Beach Stadium Sky & Sun
    const sky = ctx.createLinearGradient(0, 0, 0, VB_GROUND - 38);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.58, '#bae6fd');
    sky.addColorStop(1, '#fef08a');
    ctx.fillStyle = sky;
    ctx.beginPath(); ctx.roundRect(0, 0, VB_W, VB_H, 18); ctx.fill();

    ctx.fillStyle = 'rgba(254, 249, 195, 0.86)';
    ctx.beginPath(); ctx.arc(526, 62, 28, 0, Math.PI * 2); ctx.fill();

    // Drifting Fluffy Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let c = 0; c < 3; c++) {
      const cx = ((110 + c * 210 + nowMs * 0.012) % (VB_W + 80)) - 40;
      const cy = 48 + (c % 2) * 26;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.arc(cx + 15, cy - 4, 20, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Turquoise Ocean Horizon + Swaying Palm Trees
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, VB_GROUND - 38, VB_W, 25);
    const waveShift = Math.sin(nowMs * 0.003) * 14;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let wx = 0; wx <= VB_W; wx += 22) {
      const wy = VB_GROUND - 15 + Math.sin(wx * 0.04 + waveShift * 0.2) * 2.2;
      if (wx === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    drawPalmTree(22, VB_GROUND - 10, 1, nowMs);
    drawPalmTree(VB_W - 22, VB_GROUND - 10, -1, nowMs + 900);

    // Golden Beach Court Sand
    const sand = ctx.createLinearGradient(0, VB_GROUND - 14, 0, VB_H);
    sand.addColorStop(0, '#fde68a');
    sand.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sand;
    ctx.fillRect(0, VB_GROUND - 12, VB_W, VB_H - VB_GROUND + 12);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(24, VB_GROUND - 3, VB_W - 48, 18);

    // Stadium Scoreboard Jumbotron
    const sbW = 168, sbH = 44;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(VB_NET_X - sbW * 0.5, 16, sbW, sbH, 13); ctx.fill(); ctx.stroke();

    ctx.font = '900 24px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff758f'; ctx.fillText(`${vb.pts.girl}`, VB_NET_X - 42, 46);
    ctx.fillStyle = '#94a3b8'; ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif'; ctx.fillText(':', VB_NET_X, 43);
    ctx.font = '900 24px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillStyle = '#7dd3fc'; ctx.fillText(`${vb.pts.boy}`, VB_NET_X + 42, 46);

    if (!vb.winner && (vb.pts.girl === VB_WIN_PTS - 1 || vb.pts.boy === VB_WIN_PTS - 1)) {
      ctx.fillStyle = '#e11d48';
      ctx.font = '900 11px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText('🔥 MATCH POINT!', VB_NET_X, 74);
    }

    // Ball Landing Target Predictor on Sand!
    const landX = predictBallLandingX(vb.ball);
    if (landX !== null && !vb.winner && vb.roundFreeze <= 0) {
      const pulse = 0.7 + Math.sin(nowMs * 0.016) * 0.3;
      ctx.save();
      ctx.strokeStyle = `rgba(225, 29, 72, ${(0.65 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(landX, VB_GROUND + 3, 18 * pulse, 5.5 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Elastic Bending Beach Volleyball Net
    const bend = vb.netBend || 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.2;
    for (let ny = VB_NET_TOP + 8; ny < VB_GROUND - 6; ny += 10) {
      const ratio = 1 - Math.abs((ny - (VB_NET_TOP + 45)) / 70);
      const bx = VB_NET_X + bend * Math.max(0, ratio);
      ctx.beginPath(); ctx.moveTo(bx - 5, ny); ctx.lineTo(bx + 5, ny); ctx.stroke();
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(VB_NET_X, VB_GROUND);
    ctx.quadraticCurveTo(VB_NET_X + bend, (VB_NET_TOP + VB_GROUND) * 0.5, VB_NET_X + bend * 0.4, VB_NET_TOP);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(VB_NET_X + bend * 0.4 - 5, VB_NET_TOP - 3, 10, 13, 3); ctx.fill();

    const drawVBPlayer = (p, role, facingRight) => {
      const shScale = Math.max(0.52, 1 - (VB_GROUND - p.y) / 170);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath(); ctx.ellipse(p.x, VB_GROUND + 3, 25 * shScale, 7 * shScale, 0, 0, Math.PI * 2); ctx.fill();

      const isDiving = (p.diveTimer || 0) > 0;
      const pose = (isDiving || p.y < VB_GROUND - 8) ? 'lifted' : (Math.abs(p.vx) > 0.8 ? 'walk1' : 'idle');
      const img = bridge?.getCharImg?.(role, pose);
      if (img && img.complete && img.naturalWidth) {
        const h = 86, w = h * (img.naturalWidth / img.naturalHeight);
        ctx.save();
        ctx.translate(p.x, p.y);
        if (isDiving) {
          ctx.translate(0, -24);
          ctx.rotate((p.diveDir || (facingRight ? 1 : -1)) * 1.12);
          ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
        } else {
          if (p.spikeTimer > 0) ctx.rotate(facingRight ? 0.28 : -0.28);
          ctx.scale(pose === 'walk1' ? (facingRight ? -1 : 1) : 1, 1);
          ctx.drawImage(img, -w * 0.5, -h, w, h);
        }
        ctx.restore();
      }
    };
    drawVBPlayer(vb.p1, 'girl', true);
    drawVBPlayer(vb.p2, 'boy', false);

    // Ball Shadow, Fiery Smash Ribbon & 3D Spiral Beach Volleyball
    const b = vb.ball;
    const bShadow = Math.max(0.32, 1 - (VB_GROUND - b.y) / 290);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath(); ctx.ellipse(b.x, VB_GROUND + 3, 19 * bShadow, 5.5 * bShadow, 0, 0, Math.PI * 2); ctx.fill();

    b.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / b.trail.length;
      ctx.fillStyle = idx % 2 === 0 ? `rgba(251, 113, 133, ${ratio * 0.50})` : `rgba(250, 204, 21, ${ratio * 0.42})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 20 * ratio, 0, Math.PI * 2); ctx.fill();
    });

    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.smashed) {
      ctx.strokeStyle = 'rgba(255, 77, 109, 0.78)';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.rotate(b.rot);
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-22, -22, 44, 44);
    ctx.fillStyle = b.smashed ? '#fb7185' : '#facc15';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 22, -0.4, 1.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.smashed ? '#e11d48' : '#38bdf8';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 22, 1.75, 3.65); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-9, -6, 18, -0.6, 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, 6, 18, 2.4, 4.3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath(); ctx.ellipse(-7, -8, 6.5, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.restore();

    if (vb.winner) {
      drawVictoryOverlayCard(vb.winner, `스코어 ${vb.pts.girl} : ${vb.pts.boy} · 비치발리볼 챔피언!`);
    }
  }

  // ==========================================================================
  // 3. CRAZY WATER-BALLOON BATTLE (넥슨 크레이지아케이드 감성 실시간 2인 물풍선 배틀!)
  // ==========================================================================
  const WB_COLS = 11, WB_ROWS = 9, WB_TILE = 38;
  // Grid values: 0 = empty, 1 = solid pillar, 2 = breakable gift box, 3 = item_balloon, 4 = item_range, 5 = item_speed
  let wb = {
    grid: [],
    p: {
      girl: { x: 1.5, y: 1.5, maxB: 1, range: 2, spd: 3.3, trappedUntil: 0, dir: 1 },
      boy:  { x: 9.5, y: 7.5, maxB: 1, range: 2, spd: 3.3, trappedUntil: 0, dir: -1 }
    },
    bombs: [],   // { c, r, owner, range, bornAt }
    streams: [], // { c, r, bornAt }
    winner: null
  };
  const wbKeys = { left: false, right: false, up: false, down: false };
  const wbRemoteKeys = { left: false, right: false, up: false, down: false };

  function makeWaterBalloonGrid(seed = 101) {
    let s = seed >>> 0;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const g = Array.from({ length: WB_ROWS }, () => Array(WB_COLS).fill(0));
    for (let r = 0; r < WB_ROWS; r++) {
      for (let c = 0; c < WB_COLS; c++) {
        // Safe spawn corners for Girl (top-left) and Boy (bottom-right)
        if ((r <= 2 && c <= 2) || (r >= WB_ROWS - 3 && c >= WB_COLS - 3)) continue;
        if (r % 2 === 1 && c % 2 === 1) {
          g[r][c] = 1; // Solid pastel town cottage block
        } else if (rand() < 0.68) {
          g[r][c] = 2; // Breakable ribbon gift box
        }
      }
    }
    return g;
  }

  function resetWaterBalloon(broadcast = false, seed = Math.floor(Math.random() * 90000) + 1000) {
    wb.grid = makeWaterBalloonGrid(seed);
    wb.p = {
      girl: { x: 1.5, y: 1.5, maxB: 2, range: 2, spd: 3.5, trappedUntil: 0, dir: 1 },
      boy:  { x: 9.5, y: 7.5, maxB: 2, range: 2, spd: 3.5, trappedUntil: 0, dir: -1 }
    };
    wb.bombs = [];
    wb.streams = [];
    wb.winner = null;
    renderSubControls();
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'waterballoon', act: 'reset', seed });
  }
  wb.grid = makeWaterBalloonGrid(2026);

  function plantWaterBalloon(role, fromRemote = false) {
    if (wb.winner) return;
    const pl = wb.p[role];
    const now = Date.now();
    if (!pl || pl.trappedUntil > now) return;
    const c = Math.max(0, Math.min(WB_COLS - 1, Math.floor(pl.x)));
    const r = Math.max(0, Math.min(WB_ROWS - 1, Math.floor(pl.y)));
    if (wb.grid[r][c] === 1 || wb.grid[r][c] === 2) return;
    if (wb.bombs.some(b => b.c === c && b.r === r)) return;
    const activeOwned = wb.bombs.filter(b => b.owner === role).length;
    if (activeOwned >= pl.maxB) return;

    wb.bombs.push({ c, r, owner: role, range: pl.range, bornAt: now });
    bridge?.playSfx?.('bubble');
    if (!fromRemote) sendNet({ g: 'waterballoon', act: 'plant', role, c, r, range: pl.range });
  }

  function detonateWaterBombAt(idx, now) {
    const b = wb.bombs[idx];
    if (!b) return;
    wb.bombs.splice(idx, 1);
    bridge?.playSfx?.('hit');
    triggerArcadeShake(5, 22);

    const blastCells = [[b.c, b.r]];
    const chainCoords = [];

    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let step = 1; step <= b.range; step++) {
        const nc = b.c + dc * step, nr = b.r + dr * step;
        if (nc < 0 || nc >= WB_COLS || nr < 0 || nr >= WB_ROWS) break;
        const cell = wb.grid[nr][nc];
        if (cell === 1) break;
        blastCells.push([nc, nr]);
        if (cell === 2) {
          // Break gift box -> 58% chance to drop a power-up!
          const roll = ((nc * 17 + nr * 31 + (now % 97)) % 100);
          wb.grid[nr][nc] = roll < 20 ? 3 : (roll < 40 ? 4 : (roll < 58 ? 5 : 0));
          break;
        }
        if (cell >= 3) {
          wb.grid[nr][nc] = 0;
        }
        if (wb.bombs.some(ob => ob.c === nc && ob.r === nr)) {
          chainCoords.push([nc, nr]);
          break;
        }
      }
    }

    blastCells.forEach(([sc, sr]) => {
      wb.streams.push({ c: sc, r: sr, bornAt: now });
      ['girl', 'boy'].forEach(role => {
        const pl = wb.p[role];
        if (Math.floor(pl.x) === sc && Math.floor(pl.y) === sr && pl.trappedUntil <= now) {
          pl.trappedUntil = now + 4500;
          bridge?.playSfx?.('bubble');
        }
      });
    });

    chainCoords.forEach(([cc, cr]) => {
      const ci = wb.bombs.findIndex(ob => ob.c === cc && ob.r === cr);
      if (ci >= 0) detonateWaterBombAt(ci, now);
    });
  }

  function stepWaterBalloonPhysics() {
    if (wb.winner) return;
    const now = Date.now();
    const dt = 1 / 60;

    wb.streams = wb.streams.filter(st => now - st.bornAt < 420);

    if (myRole() !== 'girl') {
      syncTick++;
      if (syncTick % 2 === 0) sendNet({ g: 'waterballoon', act: 'inp', k: wbKeys }, true);
      // Local bomb timer visual cleanup if host packet slightly delayed
      for (let i = wb.bombs.length - 1; i >= 0; i--) {
        if (now - wb.bombs[i].bornAt >= 2150) detonateWaterBombAt(i, now);
      }
      return;
    }

    // Authoritative simulation on Girl host
    for (let i = wb.bombs.length - 1; i >= 0; i--) {
      if (now - wb.bombs[i].bornAt >= 2100) detonateWaterBombAt(i, now);
    }

    const moveAvatar = (role, inp) => {
      const pl = wb.p[role];
      if (pl.trappedUntil > 0 && now >= pl.trappedUntil) {
        pl.trappedUntil = 0; // Bubble popped safely after 4.5s!
      }
      const isTrapped = pl.trappedUntil > now;
      const spd = (isTrapped ? 0.95 : pl.spd) * dt;
      const dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      const dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
      if (!dx && !dy) return;
      if (dx !== 0) pl.dir = dx > 0 ? 1 : -1;

      const curC = Math.floor(pl.x), curR = Math.floor(pl.y);
      const canEnter = (tx, ty) => {
        const rad = 0.30;
        for (const [ox, oy] of [[-rad, -rad], [rad, -rad], [-rad, rad], [rad, rad]]) {
          const c = Math.floor(tx + ox), r = Math.floor(ty + oy);
          if (c < 0 || c >= WB_COLS || r < 0 || r >= WB_ROWS) return false;
          if (wb.grid[r][c] === 1 || wb.grid[r][c] === 2) return false;
          if (!(c === curC && r === curR) && wb.bombs.some(b => b.c === c && b.r === r)) return false;
        }
        return true;
      };

      const len = Math.hypot(dx, dy) || 1;
      const nx = pl.x + (dx / len) * spd;
      const ny = pl.y + (dy / len) * spd;
      if (canEnter(nx, pl.y)) pl.x = nx;
      if (canEnter(pl.x, ny)) pl.y = ny;

      if (!isTrapped) {
        const ic = Math.floor(pl.x), ir = Math.floor(pl.y);
        const item = wb.grid[ir]?.[ic] || 0;
        if (item >= 3) {
          wb.grid[ir][ic] = 0;
          if (item === 3) pl.maxB = Math.min(5, pl.maxB + 1);
          else if (item === 4) pl.range = Math.min(5, pl.range + 1);
          else if (item === 5) pl.spd = Math.min(5.2, pl.spd + 0.45);
          bridge?.playSfx?.('coin');
        }
      }
    };

    moveAvatar('girl', wbKeys);
    moveAvatar('boy', wbRemoteKeys);

    // Check Bubble-Pop Tag Victory!
    const g = wb.p.girl, b = wb.p.boy;
    const gTrap = g.trappedUntil > now;
    const bTrap = b.trappedUntil > now;
    const touchDist = Math.hypot(g.x - b.x, g.y - b.y);

    if (touchDist < 0.82 && (gTrap !== bTrap)) {
      const victor = gTrap ? 'boy' : 'girl';
      wb.winner = victor;
      scores[victor]++;
      triggerArcadeShake(8, 35);
      triggerVictoryCelebration();
      bridge?.onWin?.('크레이지 물풍선 배틀', victor);
      updateHeaderUI();
    } else if (gTrap && bTrap && Math.min(g.trappedUntil, b.trappedUntil) - now < 200) {
      g.trappedUntil = 0;
      b.trappedUntil = 0;
    }

    syncTick++;
    if (syncTick % 3 === 0) {
      sendNet({
        g: 'waterballoon',
        act: 'state',
        s: {
          grid: wb.grid,
          g: [Number(g.x.toFixed(2)), Number(g.y.toFixed(2)), g.maxB, g.range, Number(g.spd.toFixed(2)), g.trappedUntil, g.dir],
          b: [Number(b.x.toFixed(2)), Number(b.y.toFixed(2)), b.maxB, b.range, Number(b.spd.toFixed(2)), b.trappedUntil, b.dir],
          bombs: wb.bombs,
          win: wb.winner
        }
      }, true);
    }
  }

  function drawWaterBalloon() {
    const cw = canvas.clientWidth || 620, ch = canvas.clientHeight || 450;
    const nowMs = performance.now();
    const now = Date.now();
    ctx.clearRect(0, 0, cw, ch);

    const arenaW = WB_COLS * WB_TILE;
    const arenaH = WB_ROWS * WB_TILE;
    const sc = Math.min((cw - 20) / arenaW, (ch - 16) / arenaH);
    const sxOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    const syOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;

    ctx.save();
    ctx.translate((cw - arenaW * sc) * 0.5 + sxOff, (ch - arenaH * sc) * 0.5 + syOff);
    ctx.scale(sc, sc);

    // Outer Town Border
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(-8, -8, arenaW + 16, arenaH + 16, 16); ctx.fill();

    // Pastel Village Grass & Cobble Checkerboard + Blocks + Items
    for (let r = 0; r < WB_ROWS; r++) {
      for (let c = 0; c < WB_COLS; c++) {
        const tx = c * WB_TILE, ty = r * WB_TILE;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#dcfce7' : '#bbf7d0';
        ctx.fillRect(tx, ty, WB_TILE, WB_TILE);

        const val = wb.grid[r]?.[c] || 0;
        if (val === 1) {
          // Solid Cute Town Hedge/House Pillar
          ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
          ctx.beginPath(); ctx.roundRect(tx + 3, ty + 5, WB_TILE - 6, WB_TILE - 6, 9); ctx.fill();
          ctx.fillStyle = '#3b82f6';
          ctx.strokeStyle = '#1e3a8a';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(tx + 3, ty + 2, WB_TILE - 6, WB_TILE - 7, 9); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#93c5fd';
          ctx.beginPath(); ctx.roundRect(tx + 6, ty + 5, WB_TILE - 12, 9, 4); ctx.fill();
        } else if (val === 2) {
          // Breakable Pastel Ribbon Gift Box!
          const isPink = (r * 3 + c) % 2 === 0;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
          ctx.beginPath(); ctx.roundRect(tx + 4, ty + 6, WB_TILE - 8, WB_TILE - 8, 7); ctx.fill();
          ctx.fillStyle = isPink ? '#fda4af' : '#fde047';
          ctx.strokeStyle = isPink ? '#be123c' : '#b45309';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(tx + 4, ty + 3, WB_TILE - 8, WB_TILE - 8, 7); ctx.fill(); ctx.stroke();
          // Cross ribbon
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(tx + WB_TILE * 0.5 - 2.5, ty + 4, 5, WB_TILE - 10);
          ctx.fillRect(tx + 5, ty + WB_TILE * 0.5 - 2.5, WB_TILE - 10, 5);
        } else if (val >= 3) {
          // Bobbing Power-Up Capsule (3: 🎈Balloon, 4: 💧Stream, 5: 👟Speed)
          const bob = Math.sin(nowMs * 0.007 + c + r) * 2.6;
          const cx = tx + WB_TILE * 0.5, cy = ty + WB_TILE * 0.5 + bob;
          ctx.fillStyle = val === 3 ? '#38bdf8' : (val === 4 ? '#818cf8' : '#34d399');
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 11px "Pretendard Variable", Pretendard, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(val === 3 ? '+풍' : (val === 4 ? '+물' : '+속'), cx, cy + 0.5);
        }
      }
    }

    // Active Turquoise Water Explosion Streams!
    wb.streams.forEach(st => {
      const age = (now - st.bornAt) / 420;
      const alpha = Math.max(0, 1 - age);
      const tx = st.c * WB_TILE, ty = st.r * WB_TILE;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(tx + 2, ty + 2, WB_TILE - 4, WB_TILE - 4, 8); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.roundRect(tx + 7, ty + 7, WB_TILE - 14, WB_TILE - 14, 6); ctx.fill();
      ctx.restore();
    });

    // Pulsing Cel-Shaded Water Balloons!
    wb.bombs.forEach(bm => {
      const cx = (bm.c + 0.5) * WB_TILE;
      const cy = (bm.r + 0.5) * WB_TILE;
      const pulse = 1 + Math.sin(nowMs * 0.018 + bm.bornAt) * 0.11;
      const r = 14.5 * pulse;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 12, r * 0.85, 5, 0, 0, Math.PI * 2); ctx.fill();

      const bg = ctx.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, r);
      bg.addColorStop(0, '#bae6fd');
      bg.addColorStop(0.55, '#0ea5e9');
      bg.addColorStop(1, '#0369a1');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.beginPath(); ctx.ellipse(cx - r * 0.32, cy - r * 0.32, 4.2, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Girl & Boy Players (+ Wobbling Translucent Water-Bubble Trap!)
    ['girl', 'boy'].forEach(role => {
      const pl = wb.p[role];
      const px = pl.x * WB_TILE;
      const py = pl.y * WB_TILE;
      const trapped = pl.trappedUntil > now;
      const av = bridge?.getCharImg?.(role, trapped ? 'emote_cry' : 'idle');

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath(); ctx.ellipse(px, py + 13, 13, 4.8, 0, 0, Math.PI * 2); ctx.fill();

      if (av && av.complete && av.naturalWidth) {
        const h = 44, w = h * (av.naturalWidth / av.naturalHeight);
        const bob = trapped ? Math.sin(nowMs * 0.015) * 3 : 0;
        ctx.drawImage(av, px - w * 0.5, py - h + 13 + bob, w, h);
      } else {
        ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#3182f6';
        ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
      }

      if (trapped) {
        const wob = 1 + Math.sin(nowMs * 0.02) * 0.07;
        ctx.save();
        ctx.translate(px, py - 5);
        ctx.scale(wob, 2 - wob);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath(); ctx.ellipse(-7, -8, 5.5, 2.8, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.restore();

    if (wb.winner) {
      drawVictoryOverlayCard(wb.winner, '물방울 터뜨리기 성공! 크레이지 물풍선 승리!');
    }
  }

  // ==========================================================================
  // 4. QUORIDOR (9x9 로열 월넛 & 브라스 쿼리도 — 벽 보관함·스무스 이동·BFS 최단거리)
  // ==========================================================================
  const Q_SIZE = 9;
  let qr = {
    pawns: { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } },
    animPawns: { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } },
    wallsLeft: { girl: 10, boy: 10 },
    hWalls: new Set(),
    vWalls: new Set(),
    turn: 'girl',
    mode: 'move',
    winner: null
  };

  function resetQuoridor(broadcast = false) {
    qr.pawns = { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } };
    qr.animPawns = { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } };
    qr.wallsLeft = { girl: 10, boy: 10 };
    qr.hWalls = new Set();
    qr.vWalls = new Set();
    qr.turn = 'girl';
    qr.mode = 'move';
    qr.winner = null;
    renderSubControls();
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'quoridor', act: 'reset' });
  }

  function isStepBlocked(r1, c1, r2, c2, hSet = qr.hWalls, vSet = qr.vWalls) {
    if (r2 < 0 || r2 >= Q_SIZE || c2 < 0 || c2 >= Q_SIZE) return true;
    if (r2 === r1 + 1 && c2 === c1) return hSet.has(`${r1},${c1}`) || (c1 > 0 && hSet.has(`${r1},${c1 - 1}`));
    if (r2 === r1 - 1 && c2 === c1) return hSet.has(`${r2},${c1}`) || (c1 > 0 && hSet.has(`${r2},${c1 - 1}`));
    if (c2 === c1 + 1 && r2 === r1) return vSet.has(`${r1},${c1}`) || (r1 > 0 && vSet.has(`${r1 - 1},${c1}`));
    if (c2 === c1 - 1 && r2 === r1) return vSet.has(`${r1},${c2}`) || (r1 > 0 && vSet.has(`${r1 - 1},${c2}`));
    return true;
  }

  function getValidQuoridorPawnMoves(role) {
    const me = qr.pawns[role];
    const opp = qr.pawns[role === 'girl' ? 'boy' : 'girl'];
    const moves = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = me.r + dr, nc = me.c + dc;
      if (isStepBlocked(me.r, me.c, nr, nc)) continue;
      if (nr === opp.r && nc === opp.c) {
        const jr = nr + dr, jc = nc + dc;
        if (!isStepBlocked(nr, nc, jr, jc)) {
          moves.push({ r: jr, c: jc });
        } else {
          const sideDirs = dr !== 0 ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
          for (const [sdr, sdc] of sideDirs) {
            const sr = nr + sdr, sc = nc + sdc;
            if (!isStepBlocked(nr, nc, sr, sc)) moves.push({ r: sr, c: sc });
          }
        }
      } else {
        moves.push({ r: nr, c: nc });
      }
    }
    return moves;
  }

  function bfsDistanceToGoal(startR, startC, goalRow, hSet = qr.hWalls, vSet = qr.vWalls) {
    const dist = Array.from({ length: Q_SIZE }, () => Array(Q_SIZE).fill(-1));
    const q = [[startR, startC]];
    dist[startR][startC] = 0;
    while (q.length > 0) {
      const [r, c] = q.shift();
      if (r === goalRow) return dist[r][c];
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < Q_SIZE && nc >= 0 && nc < Q_SIZE && dist[nr][nc] === -1 && !isStepBlocked(r, c, nr, nc, hSet, vSet)) {
          dist[nr][nc] = dist[r][c] + 1;
          q.push([nr, nc]);
        }
      }
    }
    return -1;
  }

  function canPlaceQuoridorWall(orient, wr, wc, role) {
    if (wr < 0 || wr > 7 || wc < 0 || wc > 7 || qr.wallsLeft[role] <= 0) return false;
    const key = `${wr},${wc}`;
    if (orient === 'h') {
      if (qr.hWalls.has(key) || qr.vWalls.has(key) || qr.hWalls.has(`${wr},${wc - 1}`) || qr.hWalls.has(`${wr},${wc + 1}`)) return false;
      const testH = new Set(qr.hWalls); testH.add(key);
      return bfsDistanceToGoal(qr.pawns.girl.r, qr.pawns.girl.c, 8, testH, qr.vWalls) >= 0 &&
             bfsDistanceToGoal(qr.pawns.boy.r, qr.pawns.boy.c, 0, testH, qr.vWalls) >= 0;
    } else {
      if (qr.vWalls.has(key) || qr.hWalls.has(key) || qr.vWalls.has(`${wr - 1},${wc}`) || qr.vWalls.has(`${wr + 1},${wc}`)) return false;
      const testV = new Set(qr.vWalls); testV.add(key);
      return bfsDistanceToGoal(qr.pawns.girl.r, qr.pawns.girl.c, 8, qr.hWalls, testV) >= 0 &&
             bfsDistanceToGoal(qr.pawns.boy.r, qr.pawns.boy.c, 0, qr.hWalls, testV) >= 0;
    }
  }

  function applyQuoridorAction(action, fromRemote = false) {
    if (qr.winner) return false;
    const role = action.role;

    if (action.kind === 'move') {
      qr.pawns[role] = { r: action.r, c: action.c };
      bridge?.playSfx('move');
      if (action.r === (role === 'girl' ? 8 : 0)) {
        qr.winner = role;
        scores[role]++;
        triggerVictoryCelebration();
        if (!fromRemote) bridge?.onWin?.('쿼리도', role);
      } else {
        qr.turn = role === 'girl' ? 'boy' : 'girl';
      }
    } else if (action.kind === 'wall') {
      if (action.orient === 'h') qr.hWalls.add(`${action.r},${action.c}`);
      else qr.vWalls.add(`${action.r},${action.c}`);
      qr.wallsLeft[role] = Math.max(0, qr.wallsLeft[role] - 1);
      qr.turn = role === 'girl' ? 'boy' : 'girl';
      if (role === myRole()) qr.mode = 'move';
      bridge?.playSfx('coin');
    }

    renderSubControls();
    updateHeaderUI();
    if (!fromRemote) sendNet({ g: 'quoridor', act: 'step', data: action });
    return true;
  }

  function qrLayout() {
    const w = canvas.clientWidth || 620;
    const h = canvas.clientHeight || 450;
    const side = Math.min(w - 32, h - 38);
    const pad = 16;
    const inner = side - pad * 2;
    const gap = Math.max(6, Math.round(inner * 0.023));
    const tile = (inner - gap * (Q_SIZE - 1)) / Q_SIZE;
    const boardX = (w - side) * 0.5;
    const boardY = (h - side) * 0.5;
    return { w, h, side, ox: boardX + pad, oy: boardY + pad, tile, gap, step: tile + gap, boardX, boardY };
  }

  function drawQuoridor() {
    const L = qrLayout();
    ctx.clearRect(0, 0, L.w, L.h);

    // Smooth pawn interpolation
    ['girl', 'boy'].forEach(role => {
      qr.animPawns[role].r += (qr.pawns[role].r - qr.animPawns[role].r) * 0.28;
      qr.animPawns[role].c += (qr.pawns[role].c - qr.animPawns[role].c) * 0.28;
    });

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, L.w, L.h);

    // Carved Walnut Board Frame
    ctx.fillStyle = '#1f1612';
    ctx.beginPath(); ctx.roundRect(L.boardX - 4, L.boardY - 4, L.side + 8, L.side + 8, 20); ctx.fill();
    ctx.fillStyle = '#2d201a';
    ctx.beginPath(); ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 17); ctx.fill();

    // Visual Remaining-Wall Brass Storage Racks (Top for Girl, Bottom for Boy)
    for (let i = 0; i < 10; i++) {
      const rx = L.ox + i * ((L.side - 32) / 10) + 4;
      ctx.fillStyle = i < qr.wallsLeft.girl ? '#fb7185' : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(rx, L.boardY - 12, ((L.side - 32) / 10) - 6, 6, 3); ctx.fill();
      ctx.fillStyle = i < qr.wallsLeft.boy ? '#38bdf8' : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(rx, L.boardY + L.side + 6, ((L.side - 32) / 10) - 6, 6, 3); ctx.fill();
    }

    // Glowing End-Zone Goal Bars
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(L.ox - 2, L.oy - 6, L.side - 28, 4);
    ctx.fillStyle = 'rgba(255, 77, 109, 0.38)';
    ctx.fillRect(L.ox - 2, L.oy + Q_SIZE * L.tile + (Q_SIZE - 1) * L.gap + 2, L.side - 28, 4);

    const validMoves = (!qr.winner && qr.turn === myRole() && qr.mode === 'move')
      ? getValidQuoridorPawnMoves(myRole())
      : [];

    for (let r = 0; r < Q_SIZE; r++) {
      for (let c = 0; c < Q_SIZE; c++) {
        const tx = L.ox + c * L.step, ty = L.oy + r * L.step;
        const isValid = validMoves.some(m => m.r === r && m.c === c);
        const tg = ctx.createLinearGradient(tx, ty, tx, ty + L.tile);
        if (isValid) {
          tg.addColorStop(0, '#6d5738'); tg.addColorStop(1, '#524028');
        } else {
          tg.addColorStop(0, '#4a392f'); tg.addColorStop(1, '#3b2d25');
        }
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.roundRect(tx, ty, L.tile, L.tile, 6); ctx.fill();

        if (isValid) {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = 'rgba(52, 211, 153, 0.45)';
          ctx.beginPath(); ctx.arc(tx + L.tile * 0.5, ty + L.tile * 0.5, L.tile * 0.17, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    const drawWallBar = (orient, wr, wc, color, highlight = '#fef08a') => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = highlight;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (orient === 'h') ctx.roundRect(L.ox + wc * L.step, L.oy + wr * L.step + L.tile + 0.5, L.tile * 2 + L.gap, L.gap - 1, 3);
      else ctx.roundRect(L.ox + wc * L.step + L.tile + 0.5, L.oy + wr * L.step, L.gap - 1, L.tile * 2 + L.gap, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    qr.hWalls.forEach(k => { const [wr, wc] = k.split(',').map(Number); drawWallBar('h', wr, wc, '#f59e0b'); });
    qr.vWalls.forEach(k => { const [wr, wc] = k.split(',').map(Number); drawWallBar('v', wr, wc, '#f59e0b'); });

    if (!qr.winner && qr.turn === myRole() && (qr.mode === 'wall_h' || qr.mode === 'wall_v') && hoverPos.x >= 0) {
      const orient = qr.mode === 'wall_h' ? 'h' : 'v';
      const wc = Math.max(0, Math.min(7, Math.floor((hoverPos.x - L.ox) / L.step)));
      const wr = Math.max(0, Math.min(7, Math.floor((hoverPos.y - L.oy) / L.step)));
      const ok = canPlaceQuoridorWall(orient, wr, wc, myRole());
      drawWallBar(orient, wr, wc, ok ? 'rgba(52, 211, 153, 0.88)' : 'rgba(239, 68, 68, 0.80)', '#ffffff');
    }

    ['girl', 'boy'].forEach(role => {
      const p = qr.animPawns[role];
      const cx = L.ox + p.c * L.step + L.tile * 0.5;
      const cy = L.oy + p.r * L.step + L.tile * 0.5;
      const rad = L.tile * 0.41;
      const avImg = getAvatarImg(role);
      const isTurn = !qr.winner && qr.turn === role;
      ctx.save();
      if (isTurn) {
        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.10;
        ctx.strokeStyle = role === 'girl' ? 'rgba(255, 77, 109, 0.75)' : 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(cx, cy, (rad + 4) * pulse, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.arc(cx, cy + 2.5, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#3182f6';
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();

      if (avImg) {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, rad - 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(avImg, cx - rad + 2, cy - rad + 2, (rad - 2) * 2, (rad - 2) * 2);
        ctx.restore();
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    if (qr.winner) {
      drawVictoryOverlayCard(qr.winner, '전략적인 미로 돌파로 반대편 골인 성공!');
    }
  }

  // ==========================================================================
  // 5. NEON AIR HOCKEY (4x 서브스텝 연속 충돌 · 반응형 네온 레일 · 코너 디플렉터)
  // ==========================================================================
  const AH_W = 620, AH_H = 360, AH_GOAL_H = 128, AH_WIN = 7;
  let ah = {
    girl: { x: 98, y: 180, vx: 0, vy: 0 },
    boy:  { x: 522, y: 180, vx: 0, vy: 0 },
    puck: { x: 310, y: 180, vx: 0, vy: 0 },
    railFlashes: [], // { x, y, color, life }
    trail: [],
    pts:  { girl: 0, boy: 0 },
    winner: null
  };

  function resetAirHockey(broadcast = false) {
    ah.pts = { girl: 0, boy: 0 };
    ah.winner = null;
    resetAirHockeyPuck(0);
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'airhockey', act: 'reset' });
  }

  function resetAirHockeyPuck(dir = 0) {
    ah.puck = { x: 310 + dir * 48, y: 180, vx: 0, vy: 0 };
    ah.trail = [];
    ah.girl = { x: 98, y: 180, vx: 0, vy: 0 };
    ah.boy = { x: 522, y: 180, vx: 0, vy: 0 };
  }

  function ahLayout() {
    const cw = canvas.clientWidth || 620, ch = canvas.clientHeight || 450;
    const sc = Math.min((cw - 16) / AH_W, (ch - 14) / AH_H);
    const ox = (cw - AH_W * sc) * 0.5, oy = (ch - AH_H * sc) * 0.5;
    return { cw, ch, sc, ox, oy };
  }

  function ahScreenToTable(sx, sy) {
    const L = ahLayout();
    return { x: (sx - L.ox) / L.sc, y: (sy - L.oy) / L.sc };
  }

  function updateMyAirHockeyMallet(tx, ty) {
    const r = myRole();
    const m = ah[r];
    const minX = r === 'girl' ? 30 : AH_W * 0.5 + 26;
    const maxX = r === 'girl' ? AH_W * 0.5 - 26 : AH_W - 30;
    const nx = Math.max(minX, Math.min(maxX, tx));
    const ny = Math.max(30, Math.min(AH_H - 30, ty));
    m.vx = nx - m.x;
    m.vy = ny - m.y;
    m.x = nx;
    m.y = ny;

    if (r === 'boy') {
      syncTick++;
      if (syncTick % 2 === 0) {
        sendNet({ g: 'airhockey', act: 'mallet', x: Math.round(m.x), y: Math.round(m.y), vx: Number(m.vx.toFixed(1)), vy: Number(m.vy.toFixed(1)) }, true);
      }
    }
  }

  function stepAirHockeyPhysics() {
    for (let i = ah.railFlashes.length - 1; i >= 0; i--) {
      ah.railFlashes[i].life -= 0.08;
      if (ah.railFlashes[i].life <= 0) ah.railFlashes.splice(i, 1);
    }
    if (ah.winner) return;
    const p = ah.puck;

    if (myRole() !== 'girl') {
      p.x = Math.max(24, Math.min(AH_W - 24, p.x + (p.vx || 0)));
      p.y = Math.max(24, Math.min(AH_H - 24, p.y + (p.vy || 0)));
      p.vx = (p.vx || 0) * 0.993;
      p.vy = (p.vy || 0) * 0.993;
      if (Math.hypot(p.vx || 0, p.vy || 0) > 1.6) {
        ah.trail.push({ x: p.x, y: p.y });
        if (ah.trail.length > 11) ah.trail.shift();
      } else if (ah.trail.length) ah.trail.shift();
      return;
    }

    const pr = 15.5, mr = 26;
    const goalTop = (AH_H - AH_GOAL_H) * 0.5;
    const goalBot = goalTop + AH_GOAL_H;
    const SUBSTEPS = 4;
    let scored = false;

    for (let sub = 0; sub < SUBSTEPS; sub++) {
      p.x += p.vx / SUBSTEPS;
      p.y += p.vy / SUBSTEPS;

      // Top & Bottom Neon Rails
      if (p.y < pr + 10) {
        p.y = pr + 10; p.vy = Math.abs(p.vy) * 0.95;
        ah.railFlashes.push({ x: p.x, y: 10, color: '#38bdf8', life: 1 });
      } else if (p.y > AH_H - pr - 10) {
        p.y = AH_H - pr - 10; p.vy = -Math.abs(p.vy) * 0.95;
        ah.railFlashes.push({ x: p.x, y: AH_H - 10, color: '#38bdf8', life: 1 });
      }

      // Corner Bevel Anti-Stuck Push
      [[10, 10], [AH_W - 10, 10], [10, AH_H - 10], [AH_W - 10, AH_H - 10]].forEach(([cx, cy]) => {
        const cd = Math.hypot(p.x - cx, p.y - cy);
        if (cd < pr + 16 && cd > 0.01) {
          const nx = (p.x - cx) / cd, ny = (p.y - cy) / cd;
          p.x = cx + nx * (pr + 16);
          p.y = cy + ny * (pr + 16);
          p.vx += nx * 1.4;
          p.vy += ny * 1.4;
        }
      });

      // Goals & Side Walls
      if (p.x < pr + 10) {
        if (p.y > goalTop && p.y < goalBot) {
          ah.pts.boy++;
          arcadeFx.goalFlash = 1.0;
          arcadeFx.goalFlashColor = '#38bdf8';
          triggerArcadeShake(7, 30);
          scored = true;
          if (ah.pts.boy >= AH_WIN) {
            ah.winner = 'boy'; scores.boy++; triggerVictoryCelebration(); bridge?.onWin?.('네온 에어하키', 'boy');
          } else {
            bridge?.playSfx('love'); resetAirHockeyPuck(-1);
          }
          updateHeaderUI();
          break;
        } else {
          p.x = pr + 10; p.vx = Math.abs(p.vx) * 0.95;
          ah.railFlashes.push({ x: 10, y: p.y, color: '#ff4d6d', life: 1 });
        }
      } else if (p.x > AH_W - pr - 10) {
        if (p.y > goalTop && p.y < goalBot) {
          ah.pts.girl++;
          arcadeFx.goalFlash = 1.0;
          arcadeFx.goalFlashColor = '#ff4d6d';
          triggerArcadeShake(7, 30);
          scored = true;
          if (ah.pts.girl >= AH_WIN) {
            ah.winner = 'girl'; scores.girl++; triggerVictoryCelebration(); bridge?.onWin?.('네온 에어하키', 'girl');
          } else {
            bridge?.playSfx('love'); resetAirHockeyPuck(1);
          }
          updateHeaderUI();
          break;
        } else {
          p.x = AH_W - pr - 10; p.vx = -Math.abs(p.vx) * 0.95;
          ah.railFlashes.push({ x: AH_W - 10, y: p.y, color: '#38bdf8', life: 1 });
        }
      }

      // Mallet Collisions
      ['girl', 'boy'].forEach(role => {
        const m = ah[role];
        const dx = p.x - m.x, dy = p.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pr + mr && dist > 0.01) {
          const nx = dx / dist, ny = dy / dist;
          p.x = m.x + nx * (pr + mr + 1.5);
          p.y = m.y + ny * (pr + mr + 1.5);
          const speed = Math.min(16.8, Math.max(5.8, Math.hypot(p.vx, p.vy) * 0.88 + Math.hypot(m.vx, m.vy) * 0.75));
          p.vx = nx * speed + m.vx * 0.35;
          p.vy = ny * speed + m.vy * 0.35;
          bridge?.playSfx('hit');
        }
      });
    }

    if (!scored) {
      p.vx *= 0.993;
      p.vy *= 0.993;
      ah.girl.vx *= 0.6; ah.girl.vy *= 0.6;
      ah.boy.vx *= 0.6;  ah.boy.vy *= 0.6;
      if (Math.hypot(p.vx, p.vy) > 1.6) {
        ah.trail.push({ x: p.x, y: p.y });
        if (ah.trail.length > 11) ah.trail.shift();
      } else if (ah.trail.length) ah.trail.shift();
    }

    syncTick++;
    if (syncTick % 3 === 0) {
      sendNet({
        g: 'airhockey',
        act: 'state',
        s: {
          gx: Math.round(ah.girl.x), gy: Math.round(ah.girl.y),
          px: Math.round(p.x), py: Math.round(p.y),
          pvx: Number(p.vx.toFixed(2)), pvy: Number(p.vy.toFixed(2)),
          pts: ah.pts, win: ah.winner
        }
      }, true);
    }
  }

  function drawAirHockey() {
    const L = ahLayout();
    ctx.clearRect(0, 0, L.cw, L.ch);
    const sxOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    const syOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;

    ctx.save();
    ctx.translate(L.ox + sxOff, L.oy + syOff);
    ctx.scale(L.sc, L.sc);

    const rinkBg = ctx.createRadialGradient(AH_W * 0.5, AH_H * 0.5, 30, AH_W * 0.5, AH_H * 0.5, AH_W * 0.62);
    rinkBg.addColorStop(0, '#111c34');
    rinkBg.addColorStop(1, '#060b17');
    ctx.fillStyle = rinkBg;
    ctx.beginPath(); ctx.roundRect(0, 0, AH_W, AH_H, 24); ctx.fill();

    if (arcadeFx.goalFlash > 0.02) {
      ctx.save();
      ctx.globalAlpha = arcadeFx.goalFlash * 0.28;
      ctx.fillStyle = arcadeFx.goalFlashColor;
      ctx.beginPath(); ctx.roundRect(8, 8, AH_W - 16, AH_H - 16, 18); ctx.fill();
      ctx.restore();
    }

    // Precision Air-Jet Micro-Perforations
    ctx.fillStyle = 'rgba(148, 163, 184, 0.11)';
    for (let gx = 32; gx < AH_W - 24; gx += 26) {
      for (let gy = 28; gy < AH_H - 24; gy += 26) {
        ctx.fillRect(gx, gy, 1.6, 1.6);
      }
    }

    // Dual-Color Neon Border Rails (Left Rose, Right Cyan)
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = '#ff4d6d';
    ctx.beginPath(); ctx.roundRect(8, 8, AH_W * 0.5 - 8, AH_H - 16, [18, 0, 0, 18]); ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath(); ctx.roundRect(AH_W * 0.5, 8, AH_W * 0.5 - 8, AH_H - 16, [0, 18, 18, 0]); ctx.stroke();

    // Reactive Wall Impact Flashes
    ah.railFlashes.forEach(rf => {
      ctx.save();
      ctx.globalAlpha = rf.life;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(rf.x, rf.y, 16 * rf.life, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Center Ice & Goal Creases
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(AH_W * 0.5, 10); ctx.lineTo(AH_W * 0.5, AH_H - 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(AH_W * 0.5, AH_H * 0.5, 50, 0, Math.PI * 2); ctx.stroke();

    const gTop = (AH_H - AH_GOAL_H) * 0.5;
    ctx.strokeStyle = 'rgba(255, 77, 109, 0.45)';
    ctx.beginPath(); ctx.arc(10, AH_H * 0.5, AH_GOAL_H * 0.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath(); ctx.arc(AH_W - 10, AH_H * 0.5, AH_GOAL_H * 0.5, Math.PI * 0.5, -Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#ff4d6d'; ctx.fillRect(3, gTop, 8, AH_GOAL_H);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(AH_W - 11, gTop, 8, AH_GOAL_H);

    // Center Ice Digital Scores
    ctx.fillStyle = 'rgba(255, 77, 109, 0.20)';
    ctx.font = '900 58px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${ah.pts.girl}`, 160, AH_H * 0.5);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fillText(`${ah.pts.boy}`, AH_W - 160, AH_H * 0.5);

    // Plasma Puck Trail
    const pSpd = Math.hypot(ah.puck.vx, ah.puck.vy);
    ah.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / ah.trail.length;
      ctx.fillStyle = pSpd > 10 ? `rgba(244, 63, 94, ${(ratio * 0.45).toFixed(2)})` : `rgba(250, 204, 21, ${(ratio * 0.38).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 15 * ratio, 0, Math.PI * 2); ctx.fill();
    });

    // 3D Glowing Mallets with Player Avatar Emblem
    const drawMallet = (m, role, color, glowRgba) => {
      const av = getAvatarImg(role);
      ctx.fillStyle = glowRgba;
      ctx.beginPath(); ctx.arc(m.x, m.y, 35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(m.x, m.y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.stroke();

      if (av) {
        ctx.save();
        ctx.beginPath(); ctx.arc(m.x, m.y, 14, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(av, m.x - 14, m.y - 14, 28, 28);
        ctx.restore();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(m.x, m.y, 8, 0, Math.PI * 2); ctx.fill();
      }
    };
    drawMallet(ah.girl, 'girl', '#ff4d6d', 'rgba(255, 77, 109, 0.26)');
    drawMallet(ah.boy, 'boy', '#3182f6', 'rgba(49, 130, 246, 0.26)');

    // Glowing Golden-Neon Puck
    ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
    ctx.beginPath(); ctx.arc(ah.puck.x, ah.puck.y, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(ah.puck.x, ah.puck.y, 15.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.restore();

    if (ah.winner) {
      drawVictoryOverlayCard(ah.winner, `스코어 ${ah.pts.girl} : ${ah.pts.boy} · 네온 에어하키 승리!`);
    }
  }

  // ==========================================================================
  // 6. ALKKAGI (8x 서브스텝 강체 물리 · 당구 고스트볼 조준선 · 낙하 회전 연출)
  // ==========================================================================
  const AK_SIDE = 370;
  let ak = {
    stones: [],
    falling: [], // { x, y, vx, vy, role, scale }
    turn: 'girl',
    moving: false,
    comboOutCount: 0,
    dragIdx: -1,
    dragCur: { x: 0, y: 0 },
    winner: null
  };

  function makeInitialAlkkagiStones() {
    const xs = [65, 125, 185, 245, 305];
    const list = [];
    xs.forEach((x, i) => list.push({ id: 'g' + i, role: 'girl', x, y: 64,  vx: 0, vy: 0, alive: true }));
    xs.forEach((x, i) => list.push({ id: 'b' + i, role: 'boy',  x, y: 306, vx: 0, vy: 0, alive: true }));
    return list;
  }

  function resetAlkkagi(broadcast = false) {
    ak.stones = makeInitialAlkkagiStones();
    ak.falling = [];
    ak.turn = 'girl';
    ak.moving = false;
    ak.comboOutCount = 0;
    ak.dragIdx = -1;
    ak.winner = null;
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'alkkagi', act: 'reset' });
  }
  ak.stones = makeInitialAlkkagiStones();

  function akLayout() {
    const cw = canvas.clientWidth || 620, ch = canvas.clientHeight || 450;
    const sc = Math.min((cw - 36) / AK_SIDE, (ch - 32) / AK_SIDE);
    const ox = (cw - AK_SIDE * sc) * 0.5, oy = (ch - AK_SIDE * sc) * 0.5;
    return { cw, ch, sc, ox, oy };
  }

  function akScreenToBoard(sx, sy) {
    const L = akLayout();
    return { x: (sx - L.ox) / L.sc, y: (sy - L.oy) / L.sc, sc: L.sc, ox: L.ox, oy: L.oy };
  }

  function computeAlkkagiGhostHit(shooterIdx, dirX, dirY) {
    const st = ak.stones[shooterIdx];
    if (!st) return null;
    const R2 = 30.5; // 2 * R
    let bestT = 280;
    let hitStone = null;

    ak.stones.forEach((other, idx) => {
      if (idx === shooterIdx || !other.alive) return;
      const ocx = other.x - st.x, ocy = other.y - st.y;
      const proj = ocx * dirX + ocy * dirY;
      if (proj <= 0) return;
      const perpSq = (ocx * ocx + ocy * ocy) - proj * proj;
      if (perpSq >= R2 * R2) return;
      const t = proj - Math.sqrt(R2 * R2 - perpSq);
      if (t > 0 && t < bestT) {
        bestT = t;
        hitStone = other;
      }
    });

    return {
      endX: st.x + dirX * bestT,
      endY: st.y + dirY * bestT,
      hitStone
    };
  }

  function stepAlkkagiPhysics() {
    for (let i = ak.falling.length - 1; i >= 0; i--) {
      const f = ak.falling[i];
      f.x += f.vx; f.y += f.vy; f.scale -= 0.045;
      if (f.scale <= 0.1) ak.falling.splice(i, 1);
    }

    if (!ak.moving) return;
    const R = 15.2;
    const SUB = 6;
    let anyMoving = false;
    const L = akLayout();

    for (let step = 0; step < SUB; step++) {
      for (const s of ak.stones) {
        if (!s.alive) continue;
        s.x += s.vx / SUB;
        s.y += s.vy / SUB;
        if (s.x < -3 || s.x > AK_SIDE + 3 || s.y < -3 || s.y > AK_SIDE + 3) {
          s.alive = false;
          ak.falling.push({ x: s.x, y: s.y, vx: s.vx * 0.35, vy: s.vy * 0.35, role: s.role, scale: 1.0 });
          if (s.role !== ak.turn) ak.comboOutCount++;
          const sx = L.ox + s.x * L.sc, sy = L.oy + s.y * L.sc;
          spawnArcadeSparks(sx, sy, s.role === 'girl' ? '#ff4d6d' : '#38bdf8', 12, 3.5);
          spawnArcadePopup(sx, sy - 10, ak.comboOutCount >= 2 ? '🔥 일타쌍피!!' : '💥 OUT!', '#fde047');
          s.vx = 0; s.vy = 0;
          triggerArcadeShake(5, 22);
          bridge?.playSfx('door');
        }
      }

      for (let i = 0; i < ak.stones.length; i++) {
        const a = ak.stones[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < ak.stones.length; j++) {
          const b = ak.stones[j];
          if (!b.alive) continue;
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < R * 2 && dist > 0.001) {
            const nx = dx / dist, ny = dy / dist;
            const overlap = (R * 2 - dist) * 0.5;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;

            const dvx = a.vx - b.vx, dvy = a.vy - b.vy;
            const imp = dvx * nx + dvy * ny;
            if (imp > 0) {
              a.vx -= imp * nx * 0.96; a.vy -= imp * ny * 0.96;
              b.vx += imp * nx * 0.96; b.vy += imp * ny * 0.96;
              const mx = L.ox + ((a.x + b.x) * 0.5) * L.sc;
              const my = L.oy + ((a.y + b.y) * 0.5) * L.sc;
              spawnShockwaveRing(mx, my, '#fef08a', 28);
              if (imp > 3.2) triggerArcadeShake(4.5, 18);
              bridge?.playSfx('hit');
            }
          }
        }
      }
    }

    for (const s of ak.stones) {
      if (!s.alive) continue;
      s.vx *= 0.960;
      s.vy *= 0.960;
      if (Math.hypot(s.vx, s.vy) < 0.085) {
        s.vx = 0; s.vy = 0;
      } else {
        anyMoving = true;
      }
    }

    if (!anyMoving) {
      ak.moving = false;
      ak.comboOutCount = 0;
      const gAlive = ak.stones.filter(s => s.role === 'girl' && s.alive).length;
      const bAlive = ak.stones.filter(s => s.role === 'boy' && s.alive).length;
      if (gAlive === 0 || bAlive === 0) {
        ak.winner = gAlive > 0 ? 'girl' : 'boy';
        scores[ak.winner]++;
        triggerVictoryCelebration();
        if (ak.turn === myRole()) bridge?.onWin?.('커플 알까기', ak.winner);
      } else {
        ak.turn = ak.turn === 'girl' ? 'boy' : 'girl';
      }
      updateHeaderUI();
    }
  }

  function drawAlkkagi() {
    const L = akLayout();
    ctx.clearRect(0, 0, L.cw, L.ch);

    // Velvet Mat Table Backdrop
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, L.cw, L.ch);

    ctx.save();
    ctx.translate(L.ox, L.oy);
    ctx.scale(L.sc, L.sc);

    // Remaining Stones Pip Counters Above & Below Board
    const gAlive = ak.stones.filter(s => s.role === 'girl' && s.alive).length;
    const bAlive = ak.stones.filter(s => s.role === 'boy' && s.alive).length;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < gAlive ? '#ff4d6d' : 'rgba(255,255,255,0.14)';
      ctx.beginPath(); ctx.arc(22 + i * 16, -11, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < bAlive ? '#38bdf8' : 'rgba(255,255,255,0.14)';
      ctx.beginPath(); ctx.arc(AK_SIDE - 22 - i * 16, AK_SIDE + 11, 5, 0, Math.PI * 2); ctx.fill();
    }

    // 3D Raised Wooden Board Shadow & Bevel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.50)';
    ctx.beginPath(); ctx.roundRect(4, 8, AK_SIDE, AK_SIDE, 14); ctx.fill();
    ctx.fillStyle = '#5c3419';
    ctx.beginPath(); ctx.roundRect(-3, -3, AK_SIDE + 6, AK_SIDE + 6, 15); ctx.fill();

    const wood = ctx.createLinearGradient(0, 0, AK_SIDE, AK_SIDE);
    wood.addColorStop(0, '#eecfa0');
    wood.addColorStop(1, '#cfa063');
    ctx.fillStyle = wood;
    ctx.beginPath(); ctx.roundRect(0, 0, AK_SIDE, AK_SIDE, 12); ctx.fill();

    ctx.strokeStyle = 'rgba(72, 45, 18, 0.42)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      const p = i * (AK_SIDE / 9);
      ctx.beginPath(); ctx.moveTo(14, p); ctx.lineTo(AK_SIDE - 14, p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p, 14); ctx.lineTo(p, AK_SIDE - 14); ctx.stroke();
    }

    // Tumbling Knocked-Out Stones Falling onto Velvet Table
    ak.falling.forEach(f => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.scale);
      ctx.translate(f.x, f.y);
      ctx.scale(f.scale, f.scale);
      ctx.fillStyle = f.role === 'girl' ? '#1e293b' : '#f8fafc';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Billiards-Style Ghost-Ball Raycast Aiming & Power Gauge!
    if (ak.dragIdx >= 0 && ak.stones[ak.dragIdx]) {
      const st = ak.stones[ak.dragIdx];
      const dx = st.x - ak.dragCur.x, dy = st.y - ak.dragCur.y;
      const pull = Math.min(90, Math.hypot(dx, dy));
      if (pull > 6) {
        const ang = Math.atan2(dy, dx);
        const dirX = Math.cos(ang), dirY = Math.sin(ang);
        const pct = pull / 90;
        const pCol = pct > 0.75 ? '#ef4444' : (pct > 0.4 ? '#f59e0b' : '#10b981');

        const ray = computeAlkkagiGhostHit(ak.dragIdx, dirX, dirY);
        ctx.save();
        // Pullback slingshot tether
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - dirX * pull * 0.65, st.y - dirY * pull * 0.65);
        ctx.stroke();

        // Forward dotted laser ray + Ghost collision circle + Deflection vector
        if (ray) {
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = pCol;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(ray.endX, ray.endY);
          ctx.stroke();
          ctx.setLineDash([]);

          if (ray.hitStone) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(ray.endX, ray.endY, 15.2, 0, Math.PI * 2); ctx.stroke();

            const impAng = Math.atan2(ray.hitStone.y - ray.endY, ray.hitStone.x - ray.endX);
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(ray.hitStone.x, ray.hitStone.y);
            ctx.lineTo(ray.hitStone.x + Math.cos(impAng) * 34, ray.hitStone.y + Math.sin(impAng) * 34);
            ctx.stroke();
          }
        }

        // Power ring & % text
        ctx.strokeStyle = pCol;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 22, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pct);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 10.5px "Pretendard Variable", Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(pct * 100)}%`, st.x, st.y - 26);
        ctx.restore();
      }
    }

    // Glossy 3D Agate & Pearl Stones
    ak.stones.forEach(s => {
      if (!s.alive) return;
      const myTurnStone = !ak.winner && !ak.moving && s.role === ak.turn;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.arc(s.x + 1.8, s.y + 2.5, 15.2, 0, Math.PI * 2); ctx.fill();

      const sg = ctx.createRadialGradient(s.x - 5, s.y - 5, 2, s.x, s.y, 15.2);
      if (s.role === 'girl') { sg.addColorStop(0, '#64748b'); sg.addColorStop(0.5, '#1e293b'); sg.addColorStop(1, '#020617'); }
      else { sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.7, '#e2e8f0'); sg.addColorStop(1, '#94a3b8'); }
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(s.x, s.y, 15.2, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = s.role === 'girl' ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(s.x - 4.5, s.y - 5, 4, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = s.role === 'girl' ? '#ff4d6d' : '#38bdf8';
      ctx.lineWidth = myTurnStone ? 2.8 : 1.6;
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();

    if (ak.winner) {
      drawVictoryOverlayCard(ak.winner, `남은 돌 ${ak.winner === 'girl' ? gAlive : bAlive}개로 알까기 완승!`);
    }
  }

  // ==========================================================================
  // 7. COUPLE TELEPATHY (24문항 TV 연애 퀴즈쇼 스테이지 · 하트 게이지 · 소울메이트 인증서)
  // ==========================================================================
  const TELEPATHY_QUESTIONS = [
    { q: '주말 데이트 여행지를 고른다면?', a: '🌊 탁 트인 에메랄드 바다', b: '🌲 조용한 숲속 감성 숙소' },
    { q: '야식 메뉴 텔레파시!', a: '🍗 바삭한 황금올리브 치킨', b: '🍜 매콤달콤 떡볶이·라면' },
    { q: '더 설레는 데이트 시간대는?', a: '☀️ 햇살 좋은 낮 카페·산책', b: '🌙 반짝이는 밤 야경·드라이브' },
    { q: '기념일 선물 스타일은?', a: '🎁 몰래 준비한 깜짝 서프라이즈', b: '🛍️ 같이 가서 갖고 싶은 거 사주기' },
    { q: '비 오는 날 우리 데이트는?', a: '🏠 방에서 팝콘 먹으며 영화 정주행', b: '☔ 우산 하나 같이 쓰고 맛집 투어' },
    { q: '사진 촬영 스타일은?', a: '📸 인생샷 건질 때까지 정성껏!', b: '👀 눈으로 담고 편하게 수다 떨기' },
    { q: '중국집 데이트 세기의 난제!', a: '🥢 윤기 좌르르 짜장면', b: '🌶️ 얼큰 시원한 해물짬뽕' },
    { q: '놀이공원 첫 놀이기구는?', a: '🎢 심장 쫄깃 스릴 바이킹·롤코', b: '🎠 감성 가득 회전목마·대관람차' },
    { q: '카페에서 시키는 우리의 시그니처는?', a: '☕ 깔끔한 아이스 아메리카노', b: '🍓 달콤한 라떼·생과일 음료' },
    { q: '겨울 데이트 로망은?', a: '♨️ 눈 내리는 따뜻한 노천 온천', b: '🎿 설원 위 신나는 스키·스케이트' },
    { q: '영화관 좌석 취향은?', a: '🍿 몰입감 최고 정중앙 명당', b: '🛋️ 둘만의 오붓한 맨 뒷자리·커플석' },
    { q: '휴가 스타일 텔레파시!', a: '📋 분 단위 알찬 핫플 정복형', b: '🛌 늦잠 자고 발길 닿는 대로 힐링형' },
    { q: '고기 데이트 최애 메뉴는?', a: '🥓 노릇노릇 삼겹살·목살', b: '🥩 육즙 가득 소고기 스테이크' },
    { q: '디저트 배는 따로 있지!', a: '🍰 부드러운 생딸기 케이크', b: '🍨 시원 달콤 빙수·젤라또' },
    { q: '연락 스타일 취향은?', a: '💬 소소한 일상 실시간 카톡 공유', b: '📞 자기 전 목소리 듣는 밤 통화' },
    { q: '커플 아이템을 맞춘다면?', a: '👟 은은하게 예쁜 커플 운동화·반지', b: '🧥 누가 봐도 커플! 시밀러 후드·코트' },
    { q: '강아지파 vs 고양이파 텔레파시!', a: '🐶 꼬리 흔드는 애교 만점 강아지', b: '🐱 새침하고 말랑한 개냥이' },
    { q: '노래방 데이트 우리 텐션은?', a: '🎤 감성 발라드·듀엣곡 부르기', b: '🕺 신나는 댄스·떼창곡으로 스트레스 격파' },
    { q: '아침 브런치 vs 밤 루프탑 와인!', a: '🥞 햇살 테라스 팬케이크 브런치', b: '🍷 도심 야경 루프탑 와인·치즈' },
    { q: '붕어빵 먹을 때 어디부터?', a: '🐟 바삭 달콤 머리부터 한 입!', b: '尾巴 고소한 꼬리부터 한 입!' },
    { q: '탕수육 소스 텔레파시!', a: '🥣 끝까지 바삭하게 찍먹!', b: '🍯 촉촉하게 배어들도록 부먹!' },
    { q: '여름 더위 이기는 법!', a: '🏊 시원한 리조트 수영장·물놀이', b: '❄️ 에어컨 빵빵한 백화점·미술관' },
    { q: '서로에게 더 심쿵하는 순간은?', a: '🥰 다정하게 챙겨주고 머리 쓰다듬을 때', b: '😆 장난치며 같이 배꼽 잡고 웃을 때' },
    { q: '10년 뒤 우리가 살고 싶은 집은?', a: '🏙️ 야경이 한눈에 보이는 고층 펜트하우스', b: '🏡 마당과 테라스가 있는 아늑한 정원 주택' }
  ];

  let tp = {
    round: 0,
    totalRounds: 5,
    deckIndices: [0, 1, 2, 3, 4],
    historyMatches: [],
    picks: { girl: null, boy: null },
    matches: 0,
    revealed: false,
    finished: false
  };

  function resetTelepathy(broadcast = false) {
    const indices = TELEPATHY_QUESTIONS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 5);
    tp = { round: 0, totalRounds: 5, deckIndices: indices, historyMatches: [], picks: { girl: null, boy: null }, matches: 0, revealed: false, finished: false };
    renderSubControls();
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'telepathy', act: 'reset', deck: indices });
  }

  function pickTelepathyOption(choice, role, fromRemote = false) {
    if (tp.finished || tp.revealed || tp.picks[role]) return;
    tp.picks[role] = choice;
    bridge?.playSfx('switch');

    if (!fromRemote) sendNet({ g: 'telepathy', act: 'pick', role, choice });

    if (tp.picks.girl && tp.picks.boy) {
      tp.revealed = true;
      const matched = tp.picks.girl === tp.picks.boy;
      tp.historyMatches.push(matched);
      const cw = canvas?.clientWidth || 620;
      if (matched) {
        tp.matches++;
        spawnArcadeSparks(cw * 0.5, 195, '#ff4d6d', 20, 4.6);
        spawnShockwaveRing(cw * 0.5, 195, '#ff4d6d', 80);
        spawnArcadePopup(cw * 0.5, 155, '💘 찌릿!! 완벽 일치!', '#fde047');
        bridge?.playSfx('love');
      } else {
        spawnArcadePopup(cw * 0.5, 155, '😆 엇갈렸다!', '#93c5fd');
      }
      setTimeout(() => {
        if (tp.round + 1 >= tp.totalRounds) {
          tp.finished = true;
          if (tp.matches >= 4) {
            scores.girl++; scores.boy++;
            triggerVictoryCelebration();
            if (myRole() === 'girl') bridge?.onWin?.(`커플 텔레파시 (${tp.matches * 20}% 일치!)`, 'girl');
          }
        } else {
          tp.round++;
          tp.picks = { girl: null, boy: null };
          tp.revealed = false;
        }
        renderSubControls();
        updateHeaderUI();
      }, 1850);
    }
    renderSubControls();
    updateHeaderUI();
  }

  function drawTelepathy() {
    const w = canvas.clientWidth || 620, h = canvas.clientHeight || 450;
    ctx.clearRect(0, 0, w, h);

    // Velvet TV Couple Quiz Show Stage Backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, w * 0.7);
    bg.addColorStop(0, '#2e1035');
    bg.addColorStop(0.6, '#171532');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 5-Round Heart Gauge Bar at Top
    for (let i = 0; i < tp.totalRounds; i++) {
      const hx = w * 0.5 + (i - 2) * 32;
      const hy = 30;
      const stateVal = i < tp.historyMatches.length ? (tp.historyMatches[i] ? 'match' : 'miss') : (i === tp.round && !tp.finished ? 'cur' : 'wait');
      ctx.fillStyle = stateVal === 'match' ? '#ff4d6d' : (stateVal === 'miss' ? '#475569' : (stateVal === 'cur' ? '#fde047' : 'rgba(255,255,255,0.16)'));
      ctx.beginPath(); ctx.arc(hx, hy, stateVal === 'cur' ? 8.5 : 7, 0, Math.PI * 2); ctx.fill();
    }

    const names = getNames();
    ctx.textAlign = 'center';

    if (tp.finished) {
      const pct = tp.matches * 20;
      const grade = pct === 100 ? '👑 천생연분 소울메이트 (100%)'
        : pct === 80 ? '💖 눈빛만 봐도 통하는 커플 (80%)'
        : pct === 60 ? '🥰 알콩달콩 찰떡 케미 (60%)'
        : '😆 서로 알아가는 반전 매력 커플!';

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 117, 143, 0.55)';
      ctx.lineWidth = 2;
      const cwCard = Math.min(430, w - 40);
      ctx.beginPath(); ctx.roundRect((w - cwCard) * 0.5, 62, cwCard, 195, 22); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText('COUPLE TELEPATHY CERTIFICATE', w * 0.5, 92);

      ctx.fillStyle = '#ff758f';
      ctx.font = '900 44px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(`💘 ${pct}%`, w * 0.5, 146);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 17px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(grade, w * 0.5, 184);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 13px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(`${names.girl} ♥ ${names.boy} · 5문제 중 ${tp.matches}문제 일치!`, w * 0.5, 218);

      drawVictoryOverlayCard('both', '아래 버튼으로 새로운 질문 5개에 다시 도전해보세요!');
      return;
    }

    const qObj = TELEPATHY_QUESTIONS[tp.deckIndices[tp.round] % TELEPATHY_QUESTIONS.length];

    ctx.fillStyle = '#f9a8d4';
    ctx.font = '800 12.5px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(`ROUND ${tp.round + 1} / ${tp.totalRounds} · 실시간 커플 밸런스 텔레파시`, w * 0.5, 66);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(qObj.q, w * 0.5, 102);

    const cardW = Math.min(242, (w - 56) * 0.48), cardH = 162;
    const y0 = 132;
    const xA = w * 0.5 - cardW - 10, xB = w * 0.5 + 10;

    const drawOptionCard = (x, label, code) => {
      const myPicked = tp.picks[myRole()] === code;
      const bothHere = tp.revealed && tp.picks.girl === code && tp.picks.boy === code;

      const cg = ctx.createLinearGradient(x, y0, x, y0 + cardH);
      if (bothHere) {
        cg.addColorStop(0, 'rgba(244, 63, 94, 0.36)');
        cg.addColorStop(1, 'rgba(190, 24, 93, 0.26)');
      } else if (myPicked) {
        cg.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
        cg.addColorStop(1, 'rgba(30, 41, 59, 0.85)');
      } else {
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
        cg.addColorStop(1, 'rgba(15, 23, 42, 0.75)');
      }
      ctx.fillStyle = cg;
      ctx.strokeStyle = bothHere ? '#fde047' : (myPicked ? '#38bdf8' : 'rgba(255, 255, 255, 0.20)');
      ctx.lineWidth = (bothHere || myPicked) ? 2.8 : 1.4;
      ctx.beginPath(); ctx.roundRect(x, y0, cardW, cardH, 18); ctx.fill(); ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = '900 13px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(`CHOICE ${code}`, x + cardW * 0.5, y0 + 28);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(label, x + cardW * 0.5, y0 + cardH * 0.48);

      if (tp.revealed) {
        const choosers = ['girl', 'boy'].filter(r => tp.picks[r] === code);
        choosers.forEach((r, idx) => {
          const av = getAvatarImg(r);
          const ax = x + cardW * 0.5 + (choosers.length === 2 ? (idx === 0 ? -24 : 24) : 0);
          const ay = y0 + cardH - 32;
          if (av) {
            ctx.save();
            ctx.beginPath(); ctx.arc(ax, ay, 16, 0, Math.PI * 2); ctx.clip();
            ctx.drawImage(av, ax - 16, ay - 16, 32, 32);
            ctx.restore();
          }
          ctx.strokeStyle = r === 'girl' ? '#ff4d6d' : '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(ax, ay, 16, 0, Math.PI * 2); ctx.stroke();
        });
      } else if (myPicked) {
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '800 12.5px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText('✓ 내 선택 완료 (연인 대기 중)', x + cardW * 0.5, y0 + cardH * 0.80);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = '700 12px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText('클릭하여 선택', x + cardW * 0.5, y0 + cardH * 0.80);
      }
    };

    drawOptionCard(xA, qObj.a, 'A');
    drawOptionCard(xB, qObj.b, 'B');

    ctx.font = '800 13.5px "Pretendard Variable", Pretendard, sans-serif';
    if (tp.revealed) {
      const ok = tp.picks.girl === tp.picks.boy;
      ctx.fillStyle = ok ? '#fde047' : '#cbd5e1';
      ctx.fillText(ok ? '🎉 찌릿! 두 사람 완벽하게 통했어요!! ♥' : '😆 아깝다! 서로 다른 선택지를 골랐어요!', w * 0.5, y0 + cardH + 38);
    } else {
      const gTxt = tp.picks.girl ? `💗 ${names.girl} 선택완료 ✓` : `💗 ${names.girl} 고민 중...`;
      const bTxt = tp.picks.boy ? `💙 ${names.boy} 선택완료 ✓` : `💙 ${names.boy} 고민 중...`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`${gTxt}    |    ${bTxt}`, w * 0.5, y0 + cardH + 38);
    }
  }

  // ==========================================================================
  // FULL STATE SNAPSHOT FOR INSTANT LATE-JOIN SYNC (100% PURE 2P MULTIPLAYER)
  // ==========================================================================
  function exportFullState() {
    return {
      currentGame,
      scores,
      gm: { board: gm.board, history: gm.history, turn: gm.turn, lastMove: gm.lastMove, winner: gm.winner, winLine: gm.winLine },
      qr: { pawns: qr.pawns, wallsLeft: qr.wallsLeft, hWalls: [...qr.hWalls], vWalls: [...qr.vWalls], turn: qr.turn, winner: qr.winner },
      wb: { grid: wb.grid, p: wb.p, bombs: wb.bombs, winner: wb.winner },
      ak: { stones: ak.stones, turn: ak.turn, winner: ak.winner },
      tp
    };
  }

  function importFullState(snap) {
    if (!snap) return;
    if (snap.scores) scores = snap.scores;
    if (snap.gm) {
      gm.board = snap.gm.board;
      gm.history = snap.gm.history || [];
      gm.turn = snap.gm.turn;
      gm.lastMove = snap.gm.lastMove;
      gm.winner = snap.gm.winner;
      gm.winLine = snap.gm.winLine;
    }
    if (snap.qr) {
      qr.pawns = snap.qr.pawns;
      qr.animPawns = { girl: { ...snap.qr.pawns.girl }, boy: { ...snap.qr.pawns.boy } };
      qr.wallsLeft = snap.qr.wallsLeft;
      qr.hWalls = new Set(snap.qr.hWalls || []);
      qr.vWalls = new Set(snap.qr.vWalls || []);
      qr.turn = snap.qr.turn;
      qr.winner = snap.qr.winner;
    }
    if (snap.wb) {
      wb.grid = snap.wb.grid || wb.grid;
      wb.p = snap.wb.p || wb.p;
      wb.bombs = snap.wb.bombs || [];
      wb.winner = snap.wb.winner || null;
    }
    if (snap.ak) {
      ak.stones = snap.ak.stones;
      ak.turn = snap.ak.turn;
      ak.winner = snap.ak.winner;
    }
    if (snap.tp) tp = snap.tp;
    if (snap.currentGame && snap.currentGame !== currentGame) {
      currentGame = snap.currentGame;
      document.querySelectorAll('[data-arcade-tab]').forEach(t => {
        t.classList.toggle('active', t.dataset.arcadeTab === currentGame);
      });
    }
    renderSubControls();
    updateHeaderUI();
  }

  function updateHeaderUI() {
    if (!statusBannerEl) return;
    const names = getNames();
    if (scoreGirlEl) scoreGirlEl.textContent = `${names.girl} ${scores.girl}`;
    if (scoreBoyEl) scoreBoyEl.textContent = `${scores.boy} ${names.boy}`;

    if (liveBadgeEl) {
      const online = isPartnerLive();
      liveBadgeEl.textContent = online ? '🟢 실시간 2인 멀티 연결됨' : '🟡 연인 접속 대기 중';
      liveBadgeEl.classList.toggle('is-live', online);
    }

    if (currentGame === 'gomoku') {
      statusBannerEl.textContent = gm.winner
        ? `🎉 ${names[gm.winner]}님의 오목 승리! 화면의 [바로 재대결하기] 또는 [새 게임]을 눌러보세요`
        : `${gm.turn === 'girl' ? '⚫ 흑돌' : '⚪ 백돌'} · ${gm.turn === myRole() ? '내 차례입니다 (십자 가이드라인에 맞춰 클릭!)' : `${names[gm.turn]}님이 다음 수를 고민 중...`}`;
    } else if (currentGame === 'quoridor') {
      const dG = Math.max(0, bfsDistanceToGoal(qr.pawns.girl.r, qr.pawns.girl.c, 8));
      const dB = Math.max(0, bfsDistanceToGoal(qr.pawns.boy.r, qr.pawns.boy.c, 0));
      statusBannerEl.textContent = qr.winner
        ? `🎉 ${names[qr.winner]}님이 반대편 골인 라인에 도달해 승리!`
        : `${qr.turn === myRole() ? '내 차례 (말 이동 또는 벽 설치 · R키 회전)' : `${names[qr.turn]}님의 차례...`} · 최단거리 [${names.girl} ${dG}칸 : ${dB}칸 ${names.boy}]`;
    } else if (currentGame === 'volleyball') {
      statusBannerEl.textContent = vb.winner
        ? `🏆 ${names[vb.winner]}님이 7점 선취 비치발리볼 승리!`
        : '방향키(WASD) 이동/점프 · [↓ + 좌우] 슬라이딩 리시브 · [Space] 파워 스파이크! (7점 선취)';
    } else if (currentGame === 'waterballoon') {
      statusBannerEl.textContent = wb.winner
        ? `🏆 ${names[wb.winner]}님이 물방울 터뜨리기 승리!`
        : '방향키(WASD) 이동 + [Space] 물풍선 설치! 선물상자를 깨서 아이템을 먹고 물방울에 갇힌 상대를 터치하세요!';
    } else if (currentGame === 'airhockey') {
      statusBannerEl.textContent = ah.winner
        ? `🏆 ${names[ah.winner]}님이 7골 선취 네온 에어하키 승리!`
        : `내 코트(${myRole() === 'girl' ? '왼쪽 핑크' : '오른쪽 블루'})에서 마우스·터치로 채를 움직여 골을 넣으세요! (7점 선취)`;
    } else if (currentGame === 'alkkagi') {
      statusBannerEl.textContent = ak.winner
        ? `🎉 ${names[ak.winner]}님의 알까기 완승!`
        : `${ak.turn === myRole() ? '내 차례! 내 바둑돌을 뒤로 당겨 당구 조준선을 맞추고 튕기세요!' : `${names[ak.turn]}님이 각도를 재고 있어요...`}`;
    } else if (currentGame === 'telepathy') {
      statusBannerEl.textContent = '24가지 커플 밸런스 질문! 두 사람이 동시에 골라 얼마나 마음이 통하는지 확인하세요 ♥';
    }
  }

  function renderSubControls() {
    if (!subControlsEl) return;
    subControlsEl.textContent = '';

    if (currentGame === 'gomoku') {
      if (!gm.winner && gm.history.length > 0) {
        const undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'arcade-sub-btn';
        undoBtn.textContent = '↩ 한 수 무르기';
        undoBtn.addEventListener('click', () => undoGomokuMove(true));
        subControlsEl.appendChild(undoBtn);
      }
    } else if (currentGame === 'quoridor') {
      [
        { id: 'move', label: '♟️ 말 이동하기' },
        { id: 'wall_h', label: '━ 가로 벽 놓기' },
        { id: 'wall_v', label: '┃ 세로 벽 놓기' }
      ].forEach(m => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arcade-sub-btn' + (qr.mode === m.id ? ' active' : '');
        btn.textContent = m.label;
        btn.addEventListener('click', () => { qr.mode = m.id; renderSubControls(); });
        subControlsEl.appendChild(btn);
      });
    } else if (currentGame === 'volleyball') {
      [
        { k: 'left', label: '◀ 왼쪽' },
        { k: 'right', label: '오른쪽 ▶' },
        { k: 'up', label: '▲ 점프' },
        { k: 'dive', label: '💨 슬라이딩' },
        { k: 'spike', label: '⚡ 스파이크!' }
      ].forEach(td => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arcade-sub-btn' + (td.k === 'spike' ? ' spike-btn' : '');
        btn.textContent = td.label;
        const setK = val => { keys[td.k] = val; };
        btn.addEventListener('pointerdown', e => { e.preventDefault(); setK(true); });
        btn.addEventListener('pointerup', () => setK(false));
        btn.addEventListener('pointerleave', () => setK(false));
        btn.addEventListener('pointercancel', () => setK(false));
        subControlsEl.appendChild(btn);
      });
    } else if (currentGame === 'waterballoon') {
      [
        { k: 'left', label: '◀' },
        { k: 'up', label: '▲' },
        { k: 'down', label: '▼' },
        { k: 'right', label: '▶' }
      ].forEach(td => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arcade-sub-btn';
        btn.textContent = td.label;
        const setK = val => { wbKeys[td.k] = val; };
        btn.addEventListener('pointerdown', e => { e.preventDefault(); setK(true); });
        btn.addEventListener('pointerup', () => setK(false));
        btn.addEventListener('pointerleave', () => setK(false));
        btn.addEventListener('pointercancel', () => setK(false));
        subControlsEl.appendChild(btn);
      });
      const bombBtn = document.createElement('button');
      bombBtn.type = 'button';
      bombBtn.className = 'arcade-sub-btn spike-btn';
      bombBtn.textContent = '🎈 물풍선 놓기 (Space)';
      bombBtn.addEventListener('pointerdown', e => { e.preventDefault(); plantWaterBalloon(myRole(), false); });
      subControlsEl.appendChild(bombBtn);
    } else if (currentGame === 'telepathy') {
      if (tp.finished) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'arcade-sub-btn spike-btn';
        shareBtn.textContent = '💬 커플톡에 결과 자랑하기';
        shareBtn.addEventListener('click', () => {
          bridge?.shareResult?.(`💘 우리 커플 텔레파시 결과: ${tp.matches * 20}% 일치 (${tp.matches}/${tp.totalRounds}문제 성공)!`);
        });
        subControlsEl.appendChild(shareBtn);
      } else {
        const qObj = TELEPATHY_QUESTIONS[tp.deckIndices[tp.round] % TELEPATHY_QUESTIONS.length];
        [['A', qObj.a], ['B', qObj.b]].forEach(([code, lbl]) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arcade-sub-btn' + (tp.picks[myRole()] === code ? ' active' : '');
          btn.textContent = lbl;
          btn.addEventListener('click', () => pickTelepathyOption(code, myRole(), false));
          subControlsEl.appendChild(btn);
        });
      }
    }
  }

  function handlePointerDown(sx, sy, pointerId) {
    // Check Canvas Victory Rematch Button First!
    if (victoryRematchRect &&
        sx >= victoryRematchRect.x && sx <= victoryRematchRect.x + victoryRematchRect.w &&
        sy >= victoryRematchRect.y && sy <= victoryRematchRect.y + victoryRematchRect.h) {
      bridge?.playSfx?.('switch');
      resetActiveGame(true);
      return;
    }

    if (currentGame === 'gomoku') {
      if (gm.winner || gm.turn !== myRole()) return;
      const L = gmLayout();
      placeGomokuStone(Math.round((sy - L.oy) / L.cell), Math.round((sx - L.ox) / L.cell), myRole(), false);
    } else if (currentGame === 'quoridor') {
      if (qr.winner || qr.turn !== myRole()) return;
      const L = qrLayout();
      if (qr.mode === 'move') {
        const c = Math.floor((sx - L.ox) / L.step), r = Math.floor((sy - L.oy) / L.step);
        if (getValidQuoridorPawnMoves(myRole()).some(m => m.r === r && m.c === c)) {
          applyQuoridorAction({ kind: 'move', role: myRole(), r, c }, false);
        }
      } else {
        const orient = qr.mode === 'wall_h' ? 'h' : 'v';
        const wc = Math.max(0, Math.min(7, Math.floor((sx - L.ox) / L.step)));
        const wr = Math.max(0, Math.min(7, Math.floor((sy - L.oy) / L.step)));
        if (canPlaceQuoridorWall(orient, wr, wc, myRole())) {
          applyQuoridorAction({ kind: 'wall', role: myRole(), orient, r: wr, c: wc }, false);
        } else {
          bridge?.showToast?.('경로를 완전히 막거나 겹치는 벽은 놓을 수 없어요');
        }
      }
    } else if (currentGame === 'waterballoon') {
      plantWaterBalloon(myRole(), false);
    } else if (currentGame === 'airhockey') {
      const pt = ahScreenToTable(sx, sy);
      updateMyAirHockeyMallet(pt.x, pt.y);
    } else if (currentGame === 'alkkagi') {
      if (ak.winner || ak.moving || ak.turn !== myRole()) return;
      const pt = akScreenToBoard(sx, sy);
      const idx = ak.stones.findIndex(s => s.alive && s.role === myRole() && Math.hypot(s.x - pt.x, s.y - pt.y) <= 23);
      if (idx >= 0) {
        ak.dragIdx = idx;
        ak.dragCur = { x: pt.x, y: pt.y };
        try { canvas.setPointerCapture(pointerId); } catch (_) {}
      }
    } else if (currentGame === 'telepathy' && !tp.finished) {
      const w = canvas.clientWidth || 620;
      const cardW = Math.min(242, (w - 56) * 0.48);
      const xA = w * 0.5 - cardW - 10, xB = w * 0.5 + 10;
      if (sy >= 132 && sy <= 294) {
        if (sx >= xA && sx <= xA + cardW) pickTelepathyOption('A', myRole(), false);
        else if (sx >= xB && sx <= xB + cardW) pickTelepathyOption('B', myRole(), false);
      }
    }
  }

  function handlePointerMove(sx, sy) {
    hoverPos.x = sx;
    hoverPos.y = sy;
    if (currentGame === 'airhockey') {
      const pt = ahScreenToTable(sx, sy);
      updateMyAirHockeyMallet(pt.x, pt.y);
    } else if (currentGame === 'alkkagi' && ak.dragIdx >= 0) {
      const pt = akScreenToBoard(sx, sy);
      ak.dragCur = { x: pt.x, y: pt.y };
    }
  }

  function handlePointerUp(pointerId) {
    if (currentGame === 'alkkagi' && ak.dragIdx >= 0) {
      try { canvas.releasePointerCapture(pointerId); } catch (_) {}
      const st = ak.stones[ak.dragIdx];
      const dx = st.x - ak.dragCur.x, dy = st.y - ak.dragCur.y;
      const pull = Math.min(90, Math.hypot(dx, dy));
      const idx = ak.dragIdx;
      ak.dragIdx = -1;
      if (pull > 8) {
        const ang = Math.atan2(dy, dx);
        const pwr = pull * 0.215;
        const vx = Number((Math.cos(ang) * pwr).toFixed(3));
        const vy = Number((Math.sin(ang) * pwr).toFixed(3));
        st.vx = vx; st.vy = vy;
        ak.moving = true;
        ak.comboOutCount = 0;
        bridge?.playSfx('kiss');
        sendNet({ g: 'alkkagi', act: 'flick', idx, vx, vy });
      }
    }
  }

  function resizeArcadeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loop() {
    if (isOpen && canvas && ctx && !document.hidden) {
      const inHitStop = performance.now() < arcadeFx.hitStopUntil;
      if (currentGame === 'volleyball') { if (!inHitStop) stepVolleyballPhysics(); drawVolleyball(); }
      else if (currentGame === 'waterballoon') { if (!inHitStop) stepWaterBalloonPhysics(); drawWaterBalloon(); }
      else if (currentGame === 'airhockey') { if (!inHitStop) stepAirHockeyPhysics(); drawAirHockey(); }
      else if (currentGame === 'alkkagi') { if (!inHitStop) stepAlkkagiPhysics(); drawAlkkagi(); }
      else if (currentGame === 'gomoku') drawGomoku();
      else if (currentGame === 'quoridor') drawQuoridor();
      else if (currentGame === 'telepathy') drawTelepathy();
      stepAndDrawArcadeFxOverlay();
    }
    requestAnimationFrame(loop);
  }

  window.CoupleArcade = {
    GAME_TITLES,
    init(bridgeConfig) {
      bridge = bridgeConfig;
      canvas = document.getElementById('arcade-canvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      statusBannerEl = document.getElementById('arcade-status-banner');
      scoreGirlEl = document.getElementById('arcade-score-girl');
      scoreBoyEl = document.getElementById('arcade-score-boy');
      liveBadgeEl = document.getElementById('arcade-live-badge');
      subControlsEl = document.getElementById('arcade-sub-controls');

      document.querySelectorAll('[data-arcade-tab]').forEach(tab => {
        tab.addEventListener('click', () => this.selectGame(tab.dataset.arcadeTab, true));
      });

      document.getElementById('arcade-reset-btn')?.addEventListener('click', () => {
        bridge?.playSfx('switch');
        resetActiveGame(true);
      });

      document.getElementById('arcade-invite-btn')?.addEventListener('click', () => {
        const names = getNames();
        sendNet({ g: currentGame, act: 'invite', from: myRole() });
        bridge?.showToast?.(`🎮 ${names[oppRole()]}님 화면에 [${GAME_TITLES[currentGame]}] 실시간 대전 초대를 보냈어요!`);
      });

      canvas.addEventListener('pointerdown', e => {
        if (e.button === 2 && currentGame === 'quoridor') {
          e.preventDefault();
          qr.mode = qr.mode === 'wall_h' ? 'wall_v' : 'wall_h';
          renderSubControls();
          return;
        }
        const r = canvas.getBoundingClientRect();
        handlePointerDown(e.clientX - r.left, e.clientY - r.top, e.pointerId);
      });
      canvas.addEventListener('contextmenu', e => {
        if (currentGame === 'quoridor') e.preventDefault();
      });
      canvas.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        handlePointerMove(e.clientX - r.left, e.clientY - r.top);
      });
      canvas.addEventListener('pointerup', e => handlePointerUp(e.pointerId));
      canvas.addEventListener('pointerleave', () => { hoverPos.x = -1; hoverPos.y = -1; });

      window.addEventListener('keydown', e => {
        if (!isOpen) return;
        if (currentGame === 'quoridor' && (e.key === 'r' || e.key === 'R')) {
          qr.mode = qr.mode === 'wall_h' ? 'wall_v' : 'wall_h';
          renderSubControls();
          return;
        }
        if (currentGame === 'waterballoon') {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { wbKeys.left = true; e.preventDefault(); }
          if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { wbKeys.right = true; e.preventDefault(); }
          if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { wbKeys.up = true; e.preventDefault(); }
          if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { wbKeys.down = true; e.preventDefault(); }
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            plantWaterBalloon(myRole(), false);
          }
          return;
        }
        if (currentGame !== 'volleyball') return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = true; e.preventDefault(); }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = true; e.preventDefault(); }
        if (e.key === ' ' || e.key === 'Enter') { keys.spike = true; e.preventDefault(); }
      });

      window.addEventListener('keyup', e => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = false; wbKeys.left = false; }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = false; wbKeys.right = false; }
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = false; wbKeys.up = false; }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = false; wbKeys.down = false; }
        if (e.key === ' ' || e.key === 'Enter') keys.spike = false;
      });

      window.addEventListener('resize', () => { if (isOpen) resizeArcadeCanvas(); });
      setInterval(() => { if (isOpen) updateHeaderUI(); }, 3000);

      requestAnimationFrame(loop);
    },

    open(gameKey) {
      isOpen = true;
      if (gameKey) this.selectGame(gameKey, false);
      const dlg = document.getElementById('arcade-dialog');
      if (dlg && !dlg.open) dlg.showModal();
      sendNet({ act: 'sync_req' });
      setTimeout(() => {
        resizeArcadeCanvas();
        renderSubControls();
        updateHeaderUI();
      }, 30);
    },

    notifyClosed() {
      isOpen = false;
      keys.left = keys.right = keys.up = keys.down = keys.spike = keys.dive = false;
      wbKeys.left = wbKeys.right = wbKeys.up = wbKeys.down = false;
    },

    getActiveGame() { return currentGame; },

    selectGame(gameKey, broadcast = false) {
      currentGame = GAME_TITLES[gameKey] ? gameKey : 'gomoku';
      victoryRematchRect = null;
      document.querySelectorAll('[data-arcade-tab]').forEach(t => {
        t.classList.toggle('active', t.dataset.arcadeTab === currentGame);
      });
      setTimeout(resizeArcadeCanvas, 15);
      renderSubControls();
      updateHeaderUI();
      if (broadcast) sendNet({ g: currentGame, act: 'switch_tab' });
    },

    onPacket(pkt) {
      if (!pkt) return;
      if (pkt.act === 'sync_req' && isOpen) {
        sendNet({ act: 'sync_full', snap: exportFullState() });
        return;
      }
      if (pkt.act === 'sync_full' && pkt.snap) {
        importFullState(pkt.snap);
        return;
      }
      if (pkt.act === 'invite') {
        bridge?.onGameInvite?.(pkt.g, pkt.from);
        return;
      }
      if (pkt.act === 'switch_tab' && isOpen) {
        this.selectGame(pkt.g, false);
        return;
      }

      if (pkt.g === 'gomoku') {
        if (pkt.act === 'reset') resetGomoku(false);
        else if (pkt.act === 'undo') undoGomokuMove(false);
        else if (pkt.act === 'move') placeGomokuStone(pkt.r, pkt.c, pkt.role, true);
      } else if (pkt.g === 'quoridor') {
        if (pkt.act === 'reset') resetQuoridor(false);
        else if (pkt.act === 'step' && pkt.data) applyQuoridorAction(pkt.data, true);
      } else if (pkt.g === 'volleyball') {
        if (pkt.act === 'reset') resetVolleyball(false);
        else if (pkt.act === 'inp' && pkt.k) Object.assign(remoteKeys, pkt.k);
        else if (pkt.act === 'state' && pkt.s && myRole() !== 'girl') {
          const s = pkt.s;
          const prevWin = vb.winner;
          vb.p1.x += (s.p1[0] - vb.p1.x) * 0.55; vb.p1.y = s.p1[1]; vb.p1.spikeTimer = s.p1[2]; vb.p1.vx = s.p1[3] || 0; vb.p1.diveTimer = s.p1[4] || 0; vb.p1.diveDir = s.p1[5] || 1;
          vb.p2.x += (s.p2[0] - vb.p2.x) * 0.55; vb.p2.y = s.p2[1]; vb.p2.spikeTimer = s.p2[2]; vb.p2.vx = s.p2[3] || 0; vb.p2.diveTimer = s.p2[4] || 0; vb.p2.diveDir = s.p2[5] || -1;
          const bDist = Math.hypot(s.b[0] - vb.ball.x, s.b[1] - vb.ball.y);
          if (bDist > 90) {
            vb.ball.x = s.b[0]; vb.ball.y = s.b[1];
          } else {
            vb.ball.x += (s.b[0] - vb.ball.x) * 0.58;
            vb.ball.y += (s.b[1] - vb.ball.y) * 0.58;
          }
          vb.ball.rot = s.b[2];
          vb.ball.smashed = Boolean(s.b[3]);
          vb.ball.vx = s.b[4] || 0;
          vb.ball.vy = s.b[5] || 0;
          if (typeof s.rf === 'number') vb.roundFreeze = s.rf;
          vb.pts = s.pts;
          vb.winner = s.win;
          if (s.win && !prevWin) {
            scores[s.win]++;
            triggerVictoryCelebration();
          }
          updateHeaderUI();
        }
      } else if (pkt.g === 'waterballoon') {
        if (pkt.act === 'reset') resetWaterBalloon(false, pkt.seed || 2026);
        else if (pkt.act === 'inp' && pkt.k) Object.assign(wbRemoteKeys, pkt.k);
        else if (pkt.act === 'plant') plantWaterBalloon(pkt.role, true);
        else if (pkt.act === 'state' && pkt.s && myRole() !== 'girl') {
          const s = pkt.s;
          const prevWin = wb.winner;
          if (s.grid) wb.grid = s.grid;
          wb.p.girl.x += (s.g[0] - wb.p.girl.x) * 0.58; wb.p.girl.y += (s.g[1] - wb.p.girl.y) * 0.58;
          wb.p.girl.maxB = s.g[2]; wb.p.girl.range = s.g[3]; wb.p.girl.spd = s.g[4]; wb.p.girl.trappedUntil = s.g[5]; wb.p.girl.dir = s.g[6];
          wb.p.boy.x += (s.b[0] - wb.p.boy.x) * 0.58; wb.p.boy.y += (s.b[1] - wb.p.boy.y) * 0.58;
          wb.p.boy.maxB = s.b[2]; wb.p.boy.range = s.b[3]; wb.p.boy.spd = s.b[4]; wb.p.boy.trappedUntil = s.b[5]; wb.p.boy.dir = s.b[6];
          if (Array.isArray(s.bombs)) wb.bombs = s.bombs;
          wb.winner = s.win;
          if (s.win && !prevWin) {
            scores[s.win]++;
            triggerVictoryCelebration();
          }
          updateHeaderUI();
        }
      } else if (pkt.g === 'airhockey') {
        if (pkt.act === 'reset') resetAirHockey(false);
        else if (pkt.act === 'mallet' && myRole() === 'girl') {
          ah.boy.x = pkt.x; ah.boy.y = pkt.y; ah.boy.vx = pkt.vx; ah.boy.vy = pkt.vy;
        } else if (pkt.act === 'state' && pkt.s && myRole() !== 'girl') {
          const prevWin = ah.winner;
          ah.girl.x += (pkt.s.gx - ah.girl.x) * 0.56;
          ah.girl.y += (pkt.s.gy - ah.girl.y) * 0.56;
          const pDist = Math.hypot(pkt.s.px - ah.puck.x, pkt.s.py - ah.puck.y);
          if (pDist > 95) {
            ah.puck.x = pkt.s.px; ah.puck.y = pkt.s.py;
          } else {
            ah.puck.x += (pkt.s.px - ah.puck.x) * 0.58;
            ah.puck.y += (pkt.s.py - ah.puck.y) * 0.58;
          }
          ah.puck.vx = pkt.s.pvx || 0;
          ah.puck.vy = pkt.s.pvy || 0;
          ah.pts = pkt.s.pts;
          ah.winner = pkt.s.win;
          if (pkt.s.win && !prevWin) {
            scores[pkt.s.win]++;
            triggerVictoryCelebration();
          }
          updateHeaderUI();
        }
      } else if (pkt.g === 'alkkagi') {
        if (pkt.act === 'reset') resetAlkkagi(false);
        else if (pkt.act === 'flick' && ak.stones[pkt.idx]) {
          ak.stones[pkt.idx].vx = pkt.vx;
          ak.stones[pkt.idx].vy = pkt.vy;
          ak.moving = true;
          ak.comboOutCount = 0;
          bridge?.playSfx('kiss');
        }
      } else if (pkt.g === 'telepathy') {
        if (pkt.act === 'reset') {
          tp = { round: 0, totalRounds: 5, deckIndices: pkt.deck || [0, 1, 2, 3, 4], historyMatches: [], picks: { girl: null, boy: null }, matches: 0, revealed: false, finished: false };
          renderSubControls(); updateHeaderUI();
        } else if (pkt.act === 'pick') {
          pickTelepathyOption(pkt.choice, pkt.role, true);
        }
      }
    }
  };
})();
