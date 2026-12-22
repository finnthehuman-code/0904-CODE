/* ==========================================================================
   Couple Room Pure Real-Time 2-Player Multiplayer TV Arcade (arcade.js v2)
   100% Live Multiplayer Only (Zero AI Bots!) — 6 Real-Time Couple Games:
   1. 오목 (15x15 Gomoku)
   2. 피카츄 배구 (2P Physics Spike Volleyball)
   3. 쿼리도 (9x9 Strategic Maze & Wall Board Game)
   4. 에어하키 (2P Mouse/Touch Neon Air Hockey)
   5. 알까기 (2P Slingshot Physics Stone Flicking)
   6. 커플 텔레파시 (2P Simultaneous Couple Balance Match)
   ========================================================================== */

(() => {
  'use strict';

  const GAME_TITLES = {
    gomoku: '오목',
    volleyball: '피카츄 커플 배구',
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

  // Shared AAA Arcade Juice Engine (Hit Sparks, Victory Confetti, Impact Shake & Avatar Cache)
  const arcadeFx = {
    sparks: [],
    confetti: [],
    shake: 0,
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

  function spawnArcadeSparks(x, y, color = '#facc15', count = 10, speed = 3.6) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.55 + Math.random() * 0.75);
      arcadeFx.sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 2.4,
        color,
        life: 1.0
      });
    }
  }

  function triggerArcadeShake(mag = 5) {
    arcadeFx.shake = Math.max(arcadeFx.shake, mag);
  }

  function triggerVictoryCelebration() {
    bridge?.playSfx?.('win');
    const cw = canvas?.clientWidth || 560;
    const colors = ['#ff4d6d', '#38bdf8', '#facc15', '#34d399', '#c084fc', '#fb923c'];
    arcadeFx.confetti.length = 0;
    for (let i = 0; i < 46; i++) {
      arcadeFx.confetti.push({
        x: cw * (0.1 + Math.random() * 0.8),
        y: -10 - Math.random() * 70,
        vx: (Math.random() - 0.5) * 3.4,
        vy: 2.0 + Math.random() * 2.8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        w: 6 + Math.random() * 5,
        h: 3.5 + Math.random() * 3,
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function stepAndDrawArcadeFxOverlay() {
    if (!ctx || !canvas) return;
    if (arcadeFx.shake > 0.1) arcadeFx.shake *= 0.82;
    else arcadeFx.shake = 0;
    if (arcadeFx.goalFlash > 0.01) arcadeFx.goalFlash *= 0.88;
    else arcadeFx.goalFlash = 0;

    for (let i = arcadeFx.sparks.length - 1; i >= 0; i--) {
      const sp = arcadeFx.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.90;
      sp.vy *= 0.90;
      sp.life -= 0.055;
      if (sp.life <= 0) {
        arcadeFx.sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const ch = canvas.clientHeight || 410;
    for (let i = arcadeFx.confetti.length - 1; i >= 0; i--) {
      const cf = arcadeFx.confetti[i];
      cf.x += cf.vx + Math.sin(cf.rot) * 0.4;
      cf.y += cf.vy;
      cf.rot += cf.vRot;
      cf.life -= 0.0075;
      if (cf.life <= 0 || cf.y > ch + 20) {
        arcadeFx.confetti.splice(i, 1);
        continue;
      }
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

  // ==========================================================================
  // 1. GOMOKU (15x15 실시간 오목)
  // ==========================================================================
  const GM_SIZE = 15;
  let gm = {
    board: Array.from({ length: GM_SIZE }, () => Array(GM_SIZE).fill(null)),
    turn: 'girl',
    lastMove: null,
    winner: null,
    winLine: null
  };

  function resetGomoku(broadcast = false) {
    gm.board = Array.from({ length: GM_SIZE }, () => Array(GM_SIZE).fill(null));
    gm.turn = 'girl';
    gm.lastMove = null;
    gm.winner = null;
    gm.winLine = null;
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'gomoku', act: 'reset' });
  }

  function checkGomokuWin(r, c, role) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (const [dr, dc] of dirs) {
      const line = [[r, c]];
      for (let s = 1; s < 5; s++) {
        const nr = r + dr * s, nc = c + dc * s;
        if (nr >= 0 && nr < GM_SIZE && nc >= 0 && nc < GM_SIZE && gm.board[nr][nc] === role) line.push([nr, nc]);
        else break;
      }
      for (let s = 1; s < 5; s++) {
        const nr = r - dr * s, nc = c - dc * s;
        if (nr >= 0 && nr < GM_SIZE && nc >= 0 && nc < GM_SIZE && gm.board[nr][nc] === role) line.unshift([nr, nc]);
        else break;
      }
      if (line.length >= 5) return line;
    }
    return null;
  }

  function placeGomokuStone(r, c, role, fromRemote = false) {
    if (gm.winner || r < 0 || r >= GM_SIZE || c < 0 || c >= GM_SIZE) return false;
    if (gm.board[r][c] !== null) return false;

    gm.board[r][c] = role;
    gm.lastMove = { r, c, role };
    bridge?.playSfx('switch');

    const winLine = checkGomokuWin(r, c, role);
    const L = gmLayout();
    spawnArcadeSparks(L.ox + c * L.cell, L.oy + r * L.cell, role === 'girl' ? '#ff4d6d' : '#38bdf8', 7, 2.2);
    if (winLine) {
      gm.winner = role;
      gm.winLine = winLine;
      scores[role]++;
      triggerVictoryCelebration();
      if (!fromRemote) bridge?.onWin?.('오목', role);
    } else {
      gm.turn = role === 'girl' ? 'boy' : 'girl';
    }

    updateHeaderUI();
    if (!fromRemote) sendNet({ g: 'gomoku', act: 'move', r, c, role });
    return true;
  }

  function gmLayout() {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 410;
    const side = Math.min(w - 28, h - 20);
    const pad = 22;
    const cell = (side - pad * 2) / (GM_SIZE - 1);
    const ox = (w - side) * 0.5 + pad;
    const oy = (h - side) * 0.5 + pad;
    return { w, h, side, ox, oy, cell, boardX: (w - side) * 0.5, boardY: (h - side) * 0.5 };
  }

  function drawGomoku() {
    const L = gmLayout();
    ctx.clearRect(0, 0, L.w, L.h);

    const bg = ctx.createLinearGradient(L.boardX, L.boardY, L.boardX + L.side, L.boardY + L.side);
    bg.addColorStop(0, '#edd09d');
    bg.addColorStop(0.5, '#dfb374');
    bg.addColorStop(1, '#c99755');
    ctx.fillStyle = '#5c3a1e';
    ctx.beginPath();
    ctx.roundRect(L.boardX - 3, L.boardY - 3, L.side + 6, L.side + 6, 18);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 16);
    ctx.fill();

    // Subtle natural wood-grain striations
    ctx.strokeStyle = 'rgba(120, 72, 28, 0.08)';
    ctx.lineWidth = 1.2;
    for (let g = 1; g < 12; g++) {
      const gy = L.boardY + (L.side / 12) * g;
      ctx.beginPath();
      ctx.moveTo(L.boardX + 8, gy);
      ctx.quadraticCurveTo(L.boardX + L.side * 0.5, gy + ((g % 2 === 0) ? 4 : -4), L.boardX + L.side - 8, gy);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(72, 45, 18, 0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i < GM_SIZE; i++) {
      const p = i * L.cell;
      ctx.beginPath(); ctx.moveTo(L.ox, L.oy + p); ctx.lineTo(L.ox + (GM_SIZE - 1) * L.cell, L.oy + p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L.ox + p, L.oy); ctx.lineTo(L.ox + p, L.oy + (GM_SIZE - 1) * L.cell); ctx.stroke();
    }

    ctx.fillStyle = '#4a2e12';
    [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(([sr, sc]) => {
      ctx.beginPath(); ctx.arc(L.ox + sc * L.cell, L.oy + sr * L.cell, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    if (!gm.winner && gm.turn === myRole() && hoverPos.x >= 0) {
      const hc = Math.round((hoverPos.x - L.ox) / L.cell);
      const hr = Math.round((hoverPos.y - L.oy) / L.cell);
      if (hr >= 0 && hr < GM_SIZE && hc >= 0 && hc < GM_SIZE && gm.board[hr][hc] === null) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = myRole() === 'girl' ? '#1e293b' : '#ffffff';
        ctx.beginPath(); ctx.arc(L.ox + hc * L.cell, L.oy + hr * L.cell, L.cell * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    for (let r = 0; r < GM_SIZE; r++) {
      for (let c = 0; c < GM_SIZE; c++) {
        const owner = gm.board[r][c];
        if (!owner) continue;
        const sx = L.ox + c * L.cell, sy = L.oy + r * L.cell, rad = L.cell * 0.43;

        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.arc(sx + 1.4, sy + 2, rad, 0, Math.PI * 2); ctx.fill();

        const sg = ctx.createRadialGradient(sx - rad * 0.3, sy - rad * 0.3, rad * 0.1, sx, sy, rad);
        if (owner === 'girl') { sg.addColorStop(0, '#475569'); sg.addColorStop(1, '#0f172a'); }
        else { sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#cbd5e1'); }
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = owner === 'girl' ? 'rgba(255,77,109,0.75)' : 'rgba(49,130,246,0.7)';
        ctx.lineWidth = 1.5; ctx.stroke();

        if (gm.lastMove && gm.lastMove.r === r && gm.lastMove.c === c) {
          ctx.fillStyle = owner === 'girl' ? '#ff4d6d' : '#3182f6';
          ctx.beginPath(); ctx.arc(sx, sy, 3.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    if (gm.winLine && gm.winLine.length >= 2) {
      const [r0, c0] = gm.winLine[0];
      const [r1, c1] = gm.winLine[gm.winLine.length - 1];
      const pulse = 0.75 + Math.sin(performance.now() * 0.01) * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 * pulse).toFixed(2)})`;
      ctx.lineWidth = 11;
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
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(L.ox + wc * L.cell, L.oy + wr * L.cell, L.cell * 0.48, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // ==========================================================================
  // 2. QUORIDOR (9x9 실시간 쿼리도)
  // ==========================================================================
  const Q_SIZE = 9;
  let qr = {
    pawns: { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } },
    wallsLeft: { girl: 10, boy: 10 },
    hWalls: new Set(),
    vWalls: new Set(),
    turn: 'girl',
    mode: 'move',
    winner: null
  };

  function resetQuoridor(broadcast = false) {
    qr.pawns = { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } };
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

  function hasPathToGoal(startR, startC, goalRow, hSet, vSet) {
    const vis = Array.from({ length: Q_SIZE }, () => Array(Q_SIZE).fill(false));
    const q = [[startR, startC]];
    vis[startR][startC] = true;
    while (q.length > 0) {
      const [r, c] = q.shift();
      if (r === goalRow) return true;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < Q_SIZE && nc >= 0 && nc < Q_SIZE && !vis[nr][nc] && !isStepBlocked(r, c, nr, nc, hSet, vSet)) {
          vis[nr][nc] = true;
          q.push([nr, nc]);
        }
      }
    }
    return false;
  }

  function canPlaceQuoridorWall(orient, wr, wc, role) {
    if (wr < 0 || wr > 7 || wc < 0 || wc > 7 || qr.wallsLeft[role] <= 0) return false;
    const key = `${wr},${wc}`;
    if (orient === 'h') {
      if (qr.hWalls.has(key) || qr.vWalls.has(key) || qr.hWalls.has(`${wr},${wc - 1}`) || qr.hWalls.has(`${wr},${wc + 1}`)) return false;
      const testH = new Set(qr.hWalls); testH.add(key);
      return hasPathToGoal(qr.pawns.girl.r, qr.pawns.girl.c, 8, testH, qr.vWalls) &&
             hasPathToGoal(qr.pawns.boy.r, qr.pawns.boy.c, 0, testH, qr.vWalls);
    } else {
      if (qr.vWalls.has(key) || qr.hWalls.has(key) || qr.vWalls.has(`${wr - 1},${wc}`) || qr.vWalls.has(`${wr + 1},${wc}`)) return false;
      const testV = new Set(qr.vWalls); testV.add(key);
      return hasPathToGoal(qr.pawns.girl.r, qr.pawns.girl.c, 8, qr.hWalls, testV) &&
             hasPathToGoal(qr.pawns.boy.r, qr.pawns.boy.c, 0, qr.hWalls, testV);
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
      bridge?.playSfx('switch');
    }

    renderSubControls();
    updateHeaderUI();
    if (!fromRemote) sendNet({ g: 'quoridor', act: 'step', data: action });
    return true;
  }

  function qrLayout() {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 410;
    const side = Math.min(w - 28, h - 20);
    const pad = 16;
    const inner = side - pad * 2;
    const gap = Math.max(6, Math.round(inner * 0.022));
    const tile = (inner - gap * (Q_SIZE - 1)) / Q_SIZE;
    const ox = (w - side) * 0.5 + pad;
    const oy = (h - side) * 0.5 + pad;
    return { w, h, side, ox, oy, tile, gap, step: tile + gap, boardX: (w - side) * 0.5, boardY: (h - side) * 0.5 };
  }

  function drawQuoridor() {
    const L = qrLayout();
    ctx.clearRect(0, 0, L.w, L.h);

    ctx.fillStyle = '#2b211b';
    ctx.beginPath(); ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 18); ctx.fill();

    ctx.fillStyle = 'rgba(49, 130, 246, 0.25)';
    ctx.fillRect(L.ox - 4, L.oy - 6, L.side - 24, 4);
    ctx.fillStyle = 'rgba(255, 77, 109, 0.26)';
    ctx.fillRect(L.ox - 4, L.oy + Q_SIZE * L.tile + (Q_SIZE - 1) * L.gap + 2, L.side - 24, 4);

    const validMoves = (!qr.winner && qr.turn === myRole() && qr.mode === 'move')
      ? getValidQuoridorPawnMoves(myRole())
      : [];

    for (let r = 0; r < Q_SIZE; r++) {
      for (let c = 0; c < Q_SIZE; c++) {
        const tx = L.ox + c * L.step, ty = L.oy + r * L.step;
        const isValid = validMoves.some(m => m.r === r && m.c === c);
        ctx.fillStyle = isValid ? '#5c4b32' : '#43342b';
        ctx.beginPath(); ctx.roundRect(tx, ty, L.tile, L.tile, 6); ctx.fill();
        if (isValid) {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
          ctx.beginPath(); ctx.arc(tx + L.tile * 0.5, ty + L.tile * 0.5, L.tile * 0.16, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    const drawWallBar = (orient, wr, wc, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      if (orient === 'h') ctx.roundRect(L.ox + wc * L.step, L.oy + wr * L.step + L.tile + 0.5, L.tile * 2 + L.gap, L.gap - 1, 3);
      else ctx.roundRect(L.ox + wc * L.step + L.tile + 0.5, L.oy + wr * L.step, L.gap - 1, L.tile * 2 + L.gap, 3);
      ctx.fill();
    };

    qr.hWalls.forEach(k => { const [wr, wc] = k.split(',').map(Number); drawWallBar('h', wr, wc, '#f59e0b'); });
    qr.vWalls.forEach(k => { const [wr, wc] = k.split(',').map(Number); drawWallBar('v', wr, wc, '#f59e0b'); });

    if (!qr.winner && qr.turn === myRole() && (qr.mode === 'wall_h' || qr.mode === 'wall_v') && hoverPos.x >= 0) {
      const orient = qr.mode === 'wall_h' ? 'h' : 'v';
      const wc = Math.max(0, Math.min(7, Math.floor((hoverPos.x - L.ox) / L.step)));
      const wr = Math.max(0, Math.min(7, Math.floor((hoverPos.y - L.oy) / L.step)));
      drawWallBar(orient, wr, wc, canPlaceQuoridorWall(orient, wr, wc, myRole()) ? 'rgba(52, 211, 153, 0.85)' : 'rgba(239, 68, 68, 0.78)');
    }

    const names = getNames();
    ['girl', 'boy'].forEach(role => {
      const p = qr.pawns[role];
      const cx = L.ox + p.c * L.step + L.tile * 0.5;
      const cy = L.oy + p.r * L.step + L.tile * 0.5;
      const rad = L.tile * 0.40;
      const avImg = getAvatarImg(role);
      const isTurn = !qr.winner && qr.turn === role;
      ctx.save();
      if (isTurn) {
        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.10;
        ctx.strokeStyle = role === 'girl' ? 'rgba(255, 77, 109, 0.65)' : 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, (rad + 3.5) * pulse, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath(); ctx.arc(cx, cy + 2, rad, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#3182f6';
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();

      if (avImg) {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, rad - 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(avImg, cx - rad + 2, cy - rad + 2, (rad - 2) * 2, (rad - 2) * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 10.5px "Pretendard Variable", Pretendard, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((names[role] || '').slice(0, 2), cx, cy + 0.5);
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  }

  // ==========================================================================
  // 3. PIKACHU COUPLE VOLLEYBALL (실시간 2P 물리 스파이크 배구)
  // ==========================================================================
  const VB_W = 600, VB_H = 360, VB_GROUND = 318, VB_NET_X = 300, VB_NET_TOP = 196, VB_WIN_PTS = 7;
  let vb = {
    p1: { x: 130, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 },
    p2: { x: 470, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 },
    ball: { x: 140, y: 110, vx: 0, vy: 0, rot: 0, smashed: false, trail: [] },
    pts: { girl: 0, boy: 0 },
    roundFreeze: 40,
    winner: null
  };

  const keys = { left: false, right: false, up: false, down: false, spike: false };
  const remoteKeys = { left: false, right: false, up: false, down: false, spike: false };

  function resetVolleyball(broadcast = false) {
    vb.pts = { girl: 0, boy: 0 };
    vb.winner = null;
    resetVolleyballRally('girl');
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'volleyball', act: 'reset' });
  }

  function resetVolleyballRally(server) {
    vb.p1 = { x: 130, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 };
    vb.p2 = { x: 470, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 };
    vb.ball = { x: server === 'girl' ? 130 : 470, y: 115, vx: 0, vy: 0, rot: 0, smashed: false, trail: [] };
    vb.roundFreeze = 40;
  }

  function stepVolleyballPhysics() {
    if (vb.winner) return;

    // Girl role is authoritative physics host; Boy streams real-time key inputs & runs 60fps dead-reckoning interpolation!
    if (myRole() !== 'girl') {
      syncTick++;
      if (syncTick % 2 === 0) sendNet({ g: 'volleyball', act: 'inp', k: keys }, true);

      // 60fps client-side velocity dead-reckoning between 20Hz host snapshots
      const b = vb.ball;
      if (vb.roundFreeze <= 0) {
        b.x = Math.max(22, Math.min(VB_W - 22, b.x + (b.vx || 0)));
        b.y = Math.min(VB_GROUND - 20, b.y + (b.vy || 0));
        b.vy = (b.vy || 0) + 0.34;
        b.rot += (b.vx || 0) * 0.04;
        vb.p1.x = Math.max(36, Math.min(VB_NET_X - 30, vb.p1.x + (vb.p1.vx || 0) * 0.85));
        vb.p2.x = Math.max(VB_NET_X + 30, Math.min(VB_W - 36, vb.p2.x + (vb.p2.vx || 0) * 0.85));
      }
      if (b.smashed) { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 7) b.trail.shift(); }
      else if (b.trail.length) b.trail.shift();
      return;
    }

    if (vb.roundFreeze > 0) {
      vb.roundFreeze--;
      return;
    }

    const stepPlayer = (p, inp, minX, maxX) => {
      if (inp.left) p.vx = -5.5;
      else if (inp.right) p.vx = 5.5;
      else p.vx *= 0.72;

      if (inp.up && p.y >= VB_GROUND - 1) { p.vy = -10.6; bridge?.playSfx('move'); }
      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx));
      p.y += p.vy;
      if (p.y < VB_GROUND) p.vy += 0.48;
      else { p.y = VB_GROUND; p.vy = 0; }
      if (p.spikeTimer > 0) p.spikeTimer--;
      if (inp.spike && p.spikeTimer === 0) p.spikeTimer = 14;
    };

    stepPlayer(vb.p1, keys, 36, VB_NET_X - 30);
    stepPlayer(vb.p2, remoteKeys, VB_NET_X + 30, VB_W - 36);

    const b = vb.ball;
    b.x += b.vx; b.y += b.vy; b.vy += 0.34; b.rot += b.vx * 0.04;
    if (b.smashed) { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 7) b.trail.shift(); }
    else if (b.trail.length) b.trail.shift();

    const br = 22;
    if (b.x < br) { b.x = br; b.vx = Math.abs(b.vx) * 0.92; }
    if (b.x > VB_W - br) { b.x = VB_W - br; b.vx = -Math.abs(b.vx) * 0.92; }
    if (b.y < br) { b.y = br; b.vy = Math.abs(b.vy) * 0.85; }

    if (b.y + br > VB_NET_TOP && Math.abs(b.x - VB_NET_X) < br + 5) {
      if (b.y < VB_NET_TOP + 10) { b.y = VB_NET_TOP - br; b.vy = -Math.abs(b.vy) * 0.78 - 2; }
      else {
        b.vx = b.x < VB_NET_X ? -Math.abs(b.vx) * 0.85 - 2 : Math.abs(b.vx) * 0.85 + 2;
        b.x = b.x < VB_NET_X ? VB_NET_X - br - 6 : VB_NET_X + br + 6;
      }
      b.smashed = false;
    }

    const collidePlayer = (p, inp, isLeft) => {
      const dx = b.x - p.x, dy = b.y - (p.y - 44);
      const dist = Math.hypot(dx, dy);
      const minD = br + 27;
      if (dist < minD && dist > 0.01) {
        const nx = dx / dist, ny = dy / dist;
        b.x = p.x + nx * (minD + 2);
        b.y = (p.y - 44) + ny * (minD + 2);
        if (inp.spike || p.spikeTimer > 0) {
          const dirSign = isLeft ? 1 : -1;
          b.vx = dirSign * ((inp.left || inp.right) ? 11.8 : 9.4);
          b.vy = inp.down ? 7.5 : (inp.up ? -9.5 : 2.2);
          b.smashed = true;
          p.spikeTimer = 12;
          triggerArcadeShake(6);
          bridge?.playSfx('hit');
          bridge?.playSfx('kiss');
        } else {
          b.vx = nx * 6.2 + p.vx * 0.35;
          b.vy = -8.8;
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
      triggerArcadeShake(5);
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
          p1: [Math.round(vb.p1.x), Math.round(vb.p1.y), vb.p1.spikeTimer, Number(vb.p1.vx.toFixed(1))],
          p2: [Math.round(vb.p2.x), Math.round(vb.p2.y), vb.p2.spikeTimer, Number(vb.p2.vx.toFixed(1))],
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

  function drawVolleyball() {
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 410;
    ctx.clearRect(0, 0, cw, ch);
    const scale = Math.min(cw / VB_W, ch / VB_H);
    const sxOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    const syOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    ctx.save();
    ctx.translate((cw - VB_W * scale) * 0.5 + sxOff, (ch - VB_H * scale) * 0.5 + syOff);
    ctx.scale(scale, scale);

    // Tropical Beach Sky, Sun & Animated Turquoise Ocean Horizon
    const sky = ctx.createLinearGradient(0, 0, 0, VB_GROUND - 36);
    sky.addColorStop(0, '#7dd3fc');
    sky.addColorStop(0.7, '#e0f2fe');
    sky.addColorStop(1, '#fef9c3');
    ctx.fillStyle = sky;
    ctx.beginPath(); ctx.roundRect(0, 0, VB_W, VB_H, 16); ctx.fill();

    ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.beginPath(); ctx.arc(518, 62, 26, 0, Math.PI * 2); ctx.fill();

    // Ocean band & gentle surf foam line
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, VB_GROUND - 36, VB_W, 24);
    const waveShift = Math.sin(performance.now() * 0.003) * 12;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let wx = 0; wx <= VB_W; wx += 24) {
      const wy = VB_GROUND - 14 + Math.sin(wx * 0.04 + waveShift * 0.2) * 2;
      if (wx === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Warm Golden Beach Court Sand + Crisp White Court Lines
    const sand = ctx.createLinearGradient(0, VB_GROUND - 14, 0, VB_H);
    sand.addColorStop(0, '#fde68a');
    sand.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sand;
    ctx.fillRect(0, VB_GROUND - 12, VB_W, VB_H - VB_GROUND + 12);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, VB_GROUND - 4, VB_W - 44, 18);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.font = '900 56px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${vb.pts.girl}`, 150, 106);
    ctx.fillText(`${vb.pts.boy}`, 450, 106);

    // Woven Beach Volleyball Net Mesh + Top White Tape + Red/White Antenna
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    for (let ny = VB_NET_TOP + 8; ny < VB_GROUND - 6; ny += 10) {
      ctx.beginPath(); ctx.moveTo(VB_NET_X - 5, ny); ctx.lineTo(VB_NET_X + 5, ny); ctx.stroke();
    }
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(VB_NET_X - 3, VB_NET_TOP + 4, 6, VB_GROUND - VB_NET_TOP, 3); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(VB_NET_X - 5, VB_NET_TOP - 2, 10, 12, 3); ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(VB_NET_X, VB_NET_TOP - 16); ctx.lineTo(VB_NET_X, VB_NET_TOP); ctx.stroke();

    const drawVBPlayer = (p, role, facingRight) => {
      const shScale = Math.max(0.55, 1 - (VB_GROUND - p.y) / 170);
      ctx.fillStyle = 'rgba(15,23,42,0.20)';
      ctx.beginPath(); ctx.ellipse(p.x, VB_GROUND + 2, 24 * shScale, 7 * shScale, 0, 0, Math.PI * 2); ctx.fill();
      const pose = p.y < VB_GROUND - 8 ? 'lifted' : (Math.abs(p.vx) > 0.8 ? 'walk1' : 'idle');
      const img = bridge?.getCharImg?.(role, pose);
      if (img && img.complete && img.naturalWidth) {
        const h = 84, w = h * (img.naturalWidth / img.naturalHeight);
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.spikeTimer > 0) ctx.rotate(facingRight ? 0.25 : -0.25);
        ctx.scale(pose === 'walk1' ? (facingRight ? -1 : 1) : 1, 1);
        ctx.drawImage(img, -w * 0.5, -h, w, h);
        ctx.restore();
      }
    };
    drawVBPlayer(vb.p1, 'girl', true);
    drawVBPlayer(vb.p2, 'boy', false);

    // Ball shadow on sand
    const b = vb.ball;
    const bShadow = Math.max(0.35, 1 - (VB_GROUND - b.y) / 280);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(b.x, VB_GROUND + 3, 18 * bShadow, 5 * bShadow, 0, 0, Math.PI * 2); ctx.fill();

    // Fiery Spike Trail
    b.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / b.trail.length;
      ctx.fillStyle = `rgba(251, 113, 133, ${ratio * 0.46})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 19 * ratio, 0, Math.PI * 2); ctx.fill();
    });

    // 3D Cel-Shaded Spiral-Seam Beach Volleyball!
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.smashed) {
      ctx.strokeStyle = 'rgba(255, 77, 109, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.rotate(b.rot);
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = b.smashed ? '#fff1f2' : '#ffffff';
    ctx.fillRect(-22, -22, 44, 44);

    ctx.fillStyle = b.smashed ? '#fb7185' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, -0.4, 1.55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = b.smashed ? '#e11d48' : '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, 1.75, 3.65);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-9, -6, 18, -0.6, 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, 6, 18, 2.4, 4.3); ctx.stroke();

    // Specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-7, -8, 6, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ==========================================================================
  // 4. NEON AIR HOCKEY (신작! 실시간 2P 마우스/터치 네온 에어하키)
  // ==========================================================================
  const AH_W = 600, AH_H = 350, AH_GOAL_H = 124, AH_WIN = 7;
  let ah = {
    girl: { x: 95, y: 175, vx: 0, vy: 0 },
    boy:  { x: 505, y: 175, vx: 0, vy: 0 },
    puck: { x: 300, y: 175, vx: 0, vy: 0 },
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
    ah.puck = { x: 300 + dir * 45, y: 175, vx: 0, vy: 0 };
    ah.trail = [];
    ah.girl = { x: 95, y: 175, vx: 0, vy: 0 };
    ah.boy = { x: 505, y: 175, vx: 0, vy: 0 };
  }

  function ahScreenToTable(sx, sy) {
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 410;
    const sc = Math.min(cw / AH_W, ch / AH_H);
    const ox = (cw - AH_W * sc) * 0.5, oy = (ch - AH_H * sc) * 0.5;
    return { x: (sx - ox) / sc, y: (sy - oy) / sc };
  }

  function updateMyAirHockeyMallet(tx, ty) {
    const r = myRole();
    const m = ah[r];
    const minX = r === 'girl' ? 28 : AH_W * 0.5 + 24;
    const maxX = r === 'girl' ? AH_W * 0.5 - 24 : AH_W - 28;
    const nx = Math.max(minX, Math.min(maxX, tx));
    const ny = Math.max(28, Math.min(AH_H - 28, ty));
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
    if (ah.winner) return;
    const p = ah.puck;

    // Boy client runs 60fps puck dead-reckoning & comet trail between 20Hz host snapshots
    if (myRole() !== 'girl') {
      p.x = Math.max(22, Math.min(AH_W - 22, p.x + (p.vx || 0)));
      p.y = Math.max(22, Math.min(AH_H - 22, p.y + (p.vy || 0)));
      p.vx = (p.vx || 0) * 0.992;
      p.vy = (p.vy || 0) * 0.992;
      if (Math.hypot(p.vx || 0, p.vy || 0) > 1.8) {
        ah.trail.push({ x: p.x, y: p.y });
        if (ah.trail.length > 9) ah.trail.shift();
      } else if (ah.trail.length) ah.trail.shift();
      return;
    }

    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.992;
    p.vy *= 0.992;
    if (Math.hypot(p.vx, p.vy) > 1.8) {
      ah.trail.push({ x: p.x, y: p.y });
      if (ah.trail.length > 9) ah.trail.shift();
    } else if (ah.trail.length) {
      ah.trail.shift();
    }

    const pr = 15, mr = 25;
    const goalTop = (AH_H - AH_GOAL_H) * 0.5;
    const goalBot = goalTop + AH_GOAL_H;

    // Top & bottom cushions
    if (p.y < pr + 10) { p.y = pr + 10; p.vy = Math.abs(p.vy) * 0.94; }
    if (p.y > AH_H - pr - 10) { p.y = AH_H - pr - 10; p.vy = -Math.abs(p.vy) * 0.94; }

    // Left & right walls / Goals!
    if (p.x < pr + 10) {
      if (p.y > goalTop && p.y < goalBot) {
        ah.pts.boy++;
        arcadeFx.goalFlash = 1.0;
        arcadeFx.goalFlashColor = '#38bdf8';
        triggerArcadeShake(6);
        if (ah.pts.boy >= AH_WIN) {
          ah.winner = 'boy';
          scores.boy++;
          triggerVictoryCelebration();
          bridge?.onWin?.('네온 에어하키', 'boy');
        } else {
          bridge?.playSfx('love');
          resetAirHockeyPuck(-1);
        }
        updateHeaderUI();
      } else {
        p.x = pr + 10; p.vx = Math.abs(p.vx) * 0.94;
      }
    } else if (p.x > AH_W - pr - 10) {
      if (p.y > goalTop && p.y < goalBot) {
        ah.pts.girl++;
        arcadeFx.goalFlash = 1.0;
        arcadeFx.goalFlashColor = '#ff4d6d';
        triggerArcadeShake(6);
        if (ah.pts.girl >= AH_WIN) {
          ah.winner = 'girl';
          scores.girl++;
          triggerVictoryCelebration();
          bridge?.onWin?.('네온 에어하키', 'girl');
        } else {
          bridge?.playSfx('love');
          resetAirHockeyPuck(1);
        }
        updateHeaderUI();
      } else {
        p.x = AH_W - pr - 10; p.vx = -Math.abs(p.vx) * 0.94;
      }
    }

    // Mallet collisions
    ['girl', 'boy'].forEach(role => {
      const m = ah[role];
      const dx = p.x - m.x, dy = p.y - m.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pr + mr && dist > 0.01) {
        const nx = dx / dist, ny = dy / dist;
        p.x = m.x + nx * (pr + mr + 2);
        p.y = m.y + ny * (pr + mr + 2);
        const speed = Math.min(15.5, Math.max(5.5, Math.hypot(p.vx, p.vy) * 0.85 + Math.hypot(m.vx, m.vy) * 0.7));
        p.vx = nx * speed + m.vx * 0.35;
        p.vy = ny * speed + m.vy * 0.35;
        bridge?.playSfx('hit');
      }
      m.vx *= 0.6;
      m.vy *= 0.6;
    });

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
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 410;
    ctx.clearRect(0, 0, cw, ch);
    const sc = Math.min(cw / AH_W, ch / AH_H);
    const sxOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    const syOff = arcadeFx.shake ? (Math.random() - 0.5) * arcadeFx.shake : 0;
    ctx.save();
    ctx.translate((cw - AH_W * sc) * 0.5 + sxOff, (ch - AH_H * sc) * 0.5 + syOff);
    ctx.scale(sc, sc);

    // Dark Cyber-Neon Rink + Air-Hole Dot Matrix Grid
    ctx.fillStyle = '#090f1f';
    ctx.beginPath(); ctx.roundRect(0, 0, AH_W, AH_H, 22); ctx.fill();

    if (arcadeFx.goalFlash > 0.02) {
      ctx.save();
      ctx.globalAlpha = arcadeFx.goalFlash * 0.25;
      ctx.fillStyle = arcadeFx.goalFlashColor;
      ctx.beginPath(); ctx.roundRect(8, 8, AH_W - 16, AH_H - 16, 16); ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(148, 163, 184, 0.10)';
    for (let gx = 32; gx < AH_W - 24; gx += 28) {
      for (let gy = 28; gy < AH_H - 24; gy += 28) {
        ctx.fillRect(gx, gy, 1.6, 1.6);
      }
    }

    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(8, 8, AH_W - 16, AH_H - 16, 16); ctx.stroke();

    // Center line & dual face-off circles
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(AH_W * 0.5, 10); ctx.lineTo(AH_W * 0.5, AH_H - 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(AH_W * 0.5, AH_H * 0.5, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(AH_W * 0.5, AH_H * 0.5, 6, 0, Math.PI * 2); ctx.stroke();

    // Goal slots + Goal creases
    const gTop = (AH_H - AH_GOAL_H) * 0.5;
    ctx.strokeStyle = 'rgba(255, 77, 109, 0.40)';
    ctx.beginPath(); ctx.arc(10, AH_H * 0.5, AH_GOAL_H * 0.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.40)';
    ctx.beginPath(); ctx.arc(AH_W - 10, AH_H * 0.5, AH_GOAL_H * 0.5, Math.PI * 0.5, -Math.PI * 0.5); ctx.stroke();

    ctx.fillStyle = '#ff4d6d'; ctx.fillRect(4, gTop, 8, AH_GOAL_H);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(AH_W - 12, gTop, 8, AH_GOAL_H);

    // Scores
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.font = '900 54px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${ah.pts.girl}`, 155, AH_H * 0.5);
    ctx.fillText(`${ah.pts.boy}`, 445, AH_H * 0.5);

    // Puck Comet Motion Trail
    ah.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / ah.trail.length;
      ctx.fillStyle = `rgba(250, 204, 21, ${(ratio * 0.36).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 14 * ratio, 0, Math.PI * 2); ctx.fill();
    });

    // 3D Neon Mallets
    const drawMallet = (m, color, glowRgba) => {
      ctx.fillStyle = glowRgba;
      ctx.beginPath(); ctx.arc(m.x, m.y, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(m.x, m.y, 25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.beginPath(); ctx.arc(m.x, m.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(m.x - 2, m.y - 2, 5, 0, Math.PI * 2); ctx.fill();
    };
    drawMallet(ah.girl, '#ff4d6d', 'rgba(255, 77, 109, 0.24)');
    drawMallet(ah.boy, '#3182f6', 'rgba(49, 130, 246, 0.24)');

    // Glowing Neon Puck
    ctx.fillStyle = 'rgba(250, 204, 21, 0.26)';
    ctx.beginPath(); ctx.arc(ah.puck.x, ah.puck.y, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(ah.puck.x, ah.puck.y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 5. ALKKAGI (신작! 실시간 2P 슬링샷 물리 커플 알까기)
  // ==========================================================================
  const AK_SIDE = 360;
  let ak = {
    stones: [],
    turn: 'girl',
    moving: false,
    dragIdx: -1,
    dragCur: { x: 0, y: 0 },
    winner: null
  };

  function makeInitialAlkkagiStones() {
    const xs = [66, 123, 180, 237, 294];
    const list = [];
    xs.forEach((x, i) => list.push({ id: 'g' + i, role: 'girl', x, y: 62, vx: 0, vy: 0, alive: true }));
    xs.forEach((x, i) => list.push({ id: 'b' + i, role: 'boy',  x, y: 298, vx: 0, vy: 0, alive: true }));
    return list;
  }

  function resetAlkkagi(broadcast = false) {
    ak.stones = makeInitialAlkkagiStones();
    ak.turn = 'girl';
    ak.moving = false;
    ak.dragIdx = -1;
    ak.winner = null;
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'alkkagi', act: 'reset' });
  }
  ak.stones = makeInitialAlkkagiStones();

  function akScreenToBoard(sx, sy) {
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 410;
    const sc = Math.min((cw - 24) / AK_SIDE, (ch - 20) / AK_SIDE);
    const ox = (cw - AK_SIDE * sc) * 0.5, oy = (ch - AK_SIDE * sc) * 0.5;
    return { x: (sx - ox) / sc, y: (sy - oy) / sc, sc, ox, oy };
  }

  function stepAlkkagiPhysics() {
    if (!ak.moving) return;
    const R = 15;
    let anyMoving = false;

    for (const s of ak.stones) {
      if (!s.alive) continue;
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.962;
      s.vy *= 0.962;
      if (Math.hypot(s.vx, s.vy) < 0.08) {
        s.vx = 0; s.vy = 0;
      } else {
        anyMoving = true;
      }
      if (s.x < -4 || s.x > AK_SIDE + 4 || s.y < -4 || s.y > AK_SIDE + 4) {
        s.alive = false;
        s.vx = 0; s.vy = 0;
        bridge?.playSfx('door');
      }
    }

    // Pairwise elastic circle collisions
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
            a.vx -= imp * nx * 0.95; a.vy -= imp * ny * 0.95;
            b.vx += imp * nx * 0.95; b.vy += imp * ny * 0.95;
            if (imp > 3.5) triggerArcadeShake(4);
            bridge?.playSfx('hit');
          }
        }
      }
    }

    if (!anyMoving) {
      ak.moving = false;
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
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 410;
    ctx.clearRect(0, 0, cw, ch);
    const sc = Math.min((cw - 24) / AK_SIDE, (ch - 20) / AK_SIDE);
    ctx.save();
    ctx.translate((cw - AK_SIDE * sc) * 0.5, (ch - AK_SIDE * sc) * 0.5);
    ctx.scale(sc, sc);

    // Table drop zone & wood board
    ctx.fillStyle = '#dab07a';
    ctx.beginPath(); ctx.roundRect(0, 0, AK_SIDE, AK_SIDE, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(72,45,18,0.4)'; ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      const p = i * (AK_SIDE / 9);
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(AK_SIDE, p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, AK_SIDE); ctx.stroke();
    }

    // Slingshot trajectory dots & color-coded power ring gauge
    if (ak.dragIdx >= 0 && ak.stones[ak.dragIdx]) {
      const st = ak.stones[ak.dragIdx];
      const dx = st.x - ak.dragCur.x, dy = st.y - ak.dragCur.y;
      const pull = Math.min(85, Math.hypot(dx, dy));
      if (pull > 6) {
        const ang = Math.atan2(dy, dx);
        const pct = pull / 85;
        const pCol = pct > 0.75 ? '#ef4444' : (pct > 0.4 ? '#f59e0b' : '#10b981');
        ctx.save();
        ctx.strokeStyle = pCol;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 21, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pct);
        ctx.stroke();

        for (let d = 1; d <= 6; d++) {
          const dist = d * (pull * 0.24);
          const tx = st.x + Math.cos(ang) * dist;
          const ty = st.y + Math.sin(ang) * dist;
          ctx.fillStyle = pCol;
          ctx.globalAlpha = 1 - d * 0.12;
          ctx.beginPath();
          ctx.arc(tx, ty, 3.6 - d * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Glossy 3D Agate & Pearl Stones
    ak.stones.forEach(s => {
      if (!s.alive) return;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath(); ctx.arc(s.x + 1.6, s.y + 2.2, 15, 0, Math.PI * 2); ctx.fill();
      const sg = ctx.createRadialGradient(s.x - 5, s.y - 5, 2, s.x, s.y, 15);
      if (s.role === 'girl') { sg.addColorStop(0, '#475569'); sg.addColorStop(1, '#0f172a'); }
      else { sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#cbd5e1'); }
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(s.x, s.y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = s.role === 'girl' ? '#ff4d6d' : '#3182f6';
      ctx.lineWidth = (!ak.winner && !ak.moving && s.role === ak.turn) ? 2.8 : 1.8;
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  // ==========================================================================
  // 6. COUPLE TELEPATHY (신작! 실시간 동시 선택 커플 밸런스 텔레파시)
  // ==========================================================================
  const TELEPATHY_QUESTIONS = [
    { q: '주말 데이트 여행지를 고른다면?', a: '🌊 탁 트인 바다 여행', b: '🌲 조용한 숲속 감성 숙소' },
    { q: '야식 메뉴 텔레파시!', a: '🍗 바삭한 치킨', b: '🍜 매콤한 떡볶이·라면' },
    { q: '더 선호하는 데이트 시간대는?', a: '☀️ 햇살 좋은 낮 카페·산책', b: '🌙 반짝이는 밤 야경·드라이브' },
    { q: '기념일 선물 스타일은?', a: '🎁 몰래 준비한 깜짝 서프라이즈', b: '🛍️ 같이 가서 갖고 싶은 거 사주기' },
    { q: '비 오는 날 우리 데이트는?', a: '🏠 방에서 팝콘 먹으며 넷플릭스', b: '☔ 우산 하나 같이 쓰고 맛집 투어' },
    { q: '사진 촬영 스타일은?', a: '📸 인생샷 건질 때까지 100장!', b: '👀 눈으로 담고 편하게 수다 떨기' },
    { q: '중국집 데이트 세기의 난제!', a: '🥢 윤기 좌르르 짜장면', b: '🌶️ 얼큰 시원한 짬뽕' }
  ];

  let tp = {
    round: 0,
    totalRounds: 5,
    deckIndices: [0, 1, 2, 3, 4],
    picks: { girl: null, boy: null }, // 'A' | 'B'
    matches: 0,
    revealed: false,
    finished: false
  };

  function resetTelepathy(broadcast = false) {
    const indices = TELEPATHY_QUESTIONS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 5);
    tp = { round: 0, totalRounds: 5, deckIndices: indices, picks: { girl: null, boy: null }, matches: 0, revealed: false, finished: false };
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
      if (matched) {
        tp.matches++;
        const cw = canvas?.clientWidth || 560;
        spawnArcadeSparks(cw * 0.5, 185, '#ff4d6d', 16, 4.2);
        bridge?.playSfx('love');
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
      }, 1900);
    }
    renderSubControls();
    updateHeaderUI();
  }

  function drawTelepathy() {
    const w = canvas.clientWidth || 560, h = canvas.clientHeight || 410;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fff1f2');
    grad.addColorStop(1, '#eff6ff');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(10, 8, w - 20, h - 16, 18); ctx.fill();

    const names = getNames();
    ctx.textAlign = 'center';

    if (tp.finished) {
      const pct = tp.matches * 20;
      ctx.fillStyle = '#ff4d6d';
      ctx.font = '900 44px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(`💘 텔레파시 ${pct}%!`, w * 0.5, h * 0.40);
      ctx.fillStyle = '#1e293b';
      ctx.font = '700 16px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(`5문제 중 ${tp.matches}문제가 완벽하게 통했어요! ([새 게임]으로 다시 도전)`, w * 0.5, h * 0.56);
      return;
    }

    const qObj = TELEPATHY_QUESTIONS[tp.deckIndices[tp.round] % TELEPATHY_QUESTIONS.length];

    ctx.fillStyle = '#64748b';
    ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(`ROUND ${tp.round + 1} / ${tp.totalRounds} · 통할 확률 테스트`, w * 0.5, 46);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 20px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(qObj.q, w * 0.5, 86);

    // Two big choice cards
    const cardW = Math.min(220, (w - 64) * 0.48), cardH = 140;
    const y0 = 118;
    const xA = w * 0.5 - cardW - 10, xB = w * 0.5 + 10;

    const drawOptionCard = (x, label, code) => {
      const myPicked = tp.picks[myRole()] === code;
      ctx.fillStyle = myPicked ? '#ffffff' : 'rgba(255,255,255,0.82)';
      ctx.strokeStyle = myPicked ? '#ff4d6d' : 'rgba(148,163,184,0.4)';
      ctx.lineWidth = myPicked ? 3 : 1.5;
      ctx.beginPath(); ctx.roundRect(x, y0, cardW, cardH, 16); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 15.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(label, x + cardW * 0.5, y0 + cardH * 0.45);

      if (tp.revealed) {
        const who = [];
        if (tp.picks.girl === code) who.push(`💗 ${names.girl}`);
        if (tp.picks.boy === code) who.push(`💙 ${names.boy}`);
        ctx.fillStyle = '#ff4d6d';
        ctx.font = '800 13px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText(who.join(' · ') || '-', x + cardW * 0.5, y0 + cardH * 0.78);
      } else if (myPicked) {
        ctx.fillStyle = '#ff4d6d';
        ctx.font = '700 12px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText('내 선택 완료 ✓', x + cardW * 0.5, y0 + cardH * 0.78);
      }
    };

    drawOptionCard(xA, qObj.a, 'A');
    drawOptionCard(xB, qObj.b, 'B');

    // Bottom live sync status
    ctx.font = '700 13.5px "Pretendard Variable", Pretendard, sans-serif';
    if (tp.revealed) {
      const ok = tp.picks.girl === tp.picks.boy;
      ctx.fillStyle = ok ? '#e11d48' : '#475569';
      ctx.fillText(ok ? '🎉 찌릿! 두 사람 완벽하게 통했어요!! ♥' : '😆 아깝다! 서로 다른 걸 골랐어요!', w * 0.5, y0 + cardH + 38);
    } else {
      const gTxt = tp.picks.girl ? `${names.girl} 선택완료 ✓` : `${names.girl} 고민 중...`;
      const bTxt = tp.picks.boy ? `${names.boy} 선택완료 ✓` : `${names.boy} 고민 중...`;
      ctx.fillStyle = '#475569';
      ctx.fillText(`${gTxt}   |   ${bTxt}`, w * 0.5, y0 + cardH + 38);
    }
  }

  // ==========================================================================
  // FULL STATE SNAPSHOT FOR INSTANT LATE-JOIN SYNC (ZERO AI, 100% MULTIPLAYER)
  // ==========================================================================
  function exportFullState() {
    return {
      currentGame,
      scores,
      gm,
      qr: { pawns: qr.pawns, wallsLeft: qr.wallsLeft, hWalls: [...qr.hWalls], vWalls: [...qr.vWalls], turn: qr.turn, winner: qr.winner },
      ak: { stones: ak.stones, turn: ak.turn, winner: ak.winner },
      tp
    };
  }

  function importFullState(snap) {
    if (!snap) return;
    if (snap.scores) scores = snap.scores;
    if (snap.gm) gm = snap.gm;
    if (snap.qr) {
      qr.pawns = snap.qr.pawns;
      qr.wallsLeft = snap.qr.wallsLeft;
      qr.hWalls = new Set(snap.qr.hWalls || []);
      qr.vWalls = new Set(snap.qr.vWalls || []);
      qr.turn = snap.qr.turn;
      qr.winner = snap.qr.winner;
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
        ? `🎉 ${names[gm.winner]}님의 오목 승리! [새 게임]으로 재대결하세요`
        : `${gm.turn === 'girl' ? '⚫ 흑돌' : '⚪ 백돌'} · ${gm.turn === myRole() ? '내 차례입니다 (바둑판 클릭)' : `${names[gm.turn]}님이 둘 차례입니다...`}`;
    } else if (currentGame === 'quoridor') {
      statusBannerEl.textContent = qr.winner
        ? `🎉 ${names[qr.winner]}님이 반대편 끝줄에 도달해 승리!`
        : `${qr.turn === myRole() ? '내 차례 (말 이동 또는 벽 설치)' : `${names[qr.turn]}님의 차례...`} · 남은 벽 [${names.girl} ${qr.wallsLeft.girl} : ${qr.wallsLeft.boy} ${names.boy}]`;
    } else if (currentGame === 'volleyball') {
      statusBannerEl.textContent = vb.winner
        ? `🏆 ${names[vb.winner]}님이 7점 선취 배구 승리!`
        : '실시간 2인 대전 · 방향키(또는 아래 버튼) 이동/점프 + Space 스파이크! (7점 내기)';
    } else if (currentGame === 'airhockey') {
      statusBannerEl.textContent = ah.winner
        ? `🏆 ${names[ah.winner]}님이 7골 선취 에어하키 승리!`
        : `내 진영(${myRole() === 'girl' ? '왼쪽 핑크' : '오른쪽 블루'})에서 마우스/터치로 채를 움직여 퍽을 쳐내세요! (7점 내기)`;
    } else if (currentGame === 'alkkagi') {
      statusBannerEl.textContent = ak.winner
        ? `🎉 ${names[ak.winner]}님의 알까기 승리!`
        : `${ak.turn === myRole() ? '내 차례! 내 바둑돌을 마우스로 뒤로 당겼다 놓아 상대 돌을 날리세요' : `${names[ak.turn]}님이 조준하고 있어요...`}`;
    } else if (currentGame === 'telepathy') {
      statusBannerEl.textContent = '두 사람이 동시에 하나씩 골라 얼마나 마음이 통하는지 실시간으로 확인하세요!';
    }
  }

  function renderSubControls() {
    if (!subControlsEl) return;
    subControlsEl.textContent = '';

    if (currentGame === 'quoridor') {
      [
        { id: 'move', label: '말 이동하기' },
        { id: 'wall_h', label: '가로 벽 놓기' },
        { id: 'wall_v', label: '세로 벽 놓기' }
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
    } else if (currentGame === 'telepathy' && !tp.finished) {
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

  function handlePointerDown(sx, sy, pointerId) {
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
    } else if (currentGame === 'airhockey') {
      const pt = ahScreenToTable(sx, sy);
      updateMyAirHockeyMallet(pt.x, pt.y);
    } else if (currentGame === 'alkkagi') {
      if (ak.winner || ak.moving || ak.turn !== myRole()) return;
      const pt = akScreenToBoard(sx, sy);
      const idx = ak.stones.findIndex(s => s.alive && s.role === myRole() && Math.hypot(s.x - pt.x, s.y - pt.y) <= 22);
      if (idx >= 0) {
        ak.dragIdx = idx;
        ak.dragCur = { x: pt.x, y: pt.y };
        try { canvas.setPointerCapture(pointerId); } catch (_) {}
      }
    } else if (currentGame === 'telepathy' && !tp.finished) {
      const w = canvas.clientWidth || 560;
      const cardW = Math.min(220, (w - 64) * 0.48);
      const xA = w * 0.5 - cardW - 10, xB = w * 0.5 + 10;
      if (sy >= 118 && sy <= 258) {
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
      const pull = Math.min(85, Math.hypot(dx, dy));
      const idx = ak.dragIdx;
      ak.dragIdx = -1;
      if (pull > 8) {
        const ang = Math.atan2(dy, dx);
        const pwr = pull * 0.21;
        const vx = Number((Math.cos(ang) * pwr).toFixed(3));
        const vy = Number((Math.sin(ang) * pwr).toFixed(3));
        st.vx = vx; st.vy = vy;
        ak.moving = true;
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
    if (isOpen && canvas && ctx) {
      if (currentGame === 'volleyball') { stepVolleyballPhysics(); drawVolleyball(); }
      else if (currentGame === 'airhockey') { stepAirHockeyPhysics(); drawAirHockey(); }
      else if (currentGame === 'alkkagi') { stepAlkkagiPhysics(); drawAlkkagi(); }
      else if (currentGame === 'gomoku') drawGomoku();
      else if (currentGame === 'quoridor') drawQuoridor();
      else if (currentGame === 'telepathy') drawTelepathy();
      stepAndDrawArcadeFxOverlay();
    }
    requestAnimationFrame(loop);
  }

  window.CoupleArcade = {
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
        if (currentGame === 'gomoku') resetGomoku(true);
        else if (currentGame === 'quoridor') resetQuoridor(true);
        else if (currentGame === 'volleyball') resetVolleyball(true);
        else if (currentGame === 'airhockey') resetAirHockey(true);
        else if (currentGame === 'alkkagi') resetAlkkagi(true);
        else if (currentGame === 'telepathy') resetTelepathy(true);
      });

      document.getElementById('arcade-invite-btn')?.addEventListener('click', () => {
        const names = getNames();
        sendNet({ g: currentGame, act: 'invite', from: myRole() });
        bridge?.showToast?.(`🎮 ${names[oppRole()]}님 화면에 [${GAME_TITLES[currentGame]}] 실시간 참여 알림을 띄웠어요!`);
      });

      canvas.addEventListener('pointerdown', e => {
        const r = canvas.getBoundingClientRect();
        handlePointerDown(e.clientX - r.left, e.clientY - r.top, e.pointerId);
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
        if (currentGame !== 'volleyball') return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = true; e.preventDefault(); }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = true; e.preventDefault(); }
        if (e.key === ' ' || e.key === 'Enter') { keys.spike = true; e.preventDefault(); }
      });

      window.addEventListener('keyup', e => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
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
      keys.left = keys.right = keys.up = keys.down = keys.spike = false;
    },

    getActiveGame() { return currentGame; },

    selectGame(gameKey, broadcast = false) {
      currentGame = GAME_TITLES[gameKey] ? gameKey : 'gomoku';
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
          vb.p1.x += (s.p1[0] - vb.p1.x) * 0.55; vb.p1.y = s.p1[1]; vb.p1.spikeTimer = s.p1[2]; vb.p1.vx = s.p1[3] || 0;
          vb.p2.x += (s.p2[0] - vb.p2.x) * 0.55; vb.p2.y = s.p2[1]; vb.p2.spikeTimer = s.p2[2]; vb.p2.vx = s.p2[3] || 0;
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
          bridge?.playSfx('kiss');
        }
      } else if (pkt.g === 'telepathy') {
        if (pkt.act === 'reset') {
          tp = { round: 0, totalRounds: 5, deckIndices: pkt.deck || [0, 1, 2, 3, 4], picks: { girl: null, boy: null }, matches: 0, revealed: false, finished: false };
          renderSubControls(); updateHeaderUI();
        } else if (pkt.act === 'pick') {
          pickTelepathyOption(pkt.choice, pkt.role, true);
        }
      }
    }
  };
})();
