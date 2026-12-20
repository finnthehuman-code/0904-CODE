/* ==========================================================================
   Couple Room Real-Time TV Arcade Console (arcade.js)
   1. 오목 (15x15 Gomoku)
   2. 피카츄 커플 배구 (Real-Time 60fps Chibi Physics Spike Volleyball)
   3. 쿼리도 (Official 9x9 Quoridor with BFS Pathfinding & Wall Placement)
   Supports Live Cross-Device Multiplayer (WSS MQTT + BroadcastChannel) + Smart AI
   ========================================================================== */

(() => {
  'use strict';

  let bridge = null; // { getMyRole, getNames, isPartnerOnline, sendPacket, getCharImg, playSfx, showToast, onWin }
  let currentGame = 'gomoku'; // 'gomoku' | 'volleyball' | 'quoridor'
  let isOpen = false;
  let forceAiMode = false;
  let scores = { girl: 0, boy: 0 };

  let canvas = null;
  let ctx = null;
  let statusBannerEl = null;
  let scoreGirlEl = null;
  let scoreBoyEl = null;
  let modeBadgeEl = null;
  let subControlsEl = null;
  let hoverPos = { x: -1, y: -1 };

  // ==========================================================================
  // GAME 1: GOMOKU (15x15 오목)
  // ==========================================================================
  const GM_SIZE = 15;
  let gm = {
    board: Array.from({ length: GM_SIZE }, () => Array(GM_SIZE).fill(null)),
    turn: 'girl', // girl = Black, boy = White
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
    if (winLine) {
      gm.winner = role;
      gm.winLine = winLine;
      scores[role]++;
      bridge?.playSfx('love');
      if (!fromRemote) bridge?.onWin?.('오목', role);
    } else {
      gm.turn = role === 'girl' ? 'boy' : 'girl';
    }

    updateHeaderUI();
    if (!fromRemote) {
      sendNet({ g: 'gomoku', act: 'move', r, c, role });
      if (!gm.winner && shouldUseAI() && gm.turn !== myRole()) {
        setTimeout(runGomokuAI, 420);
      }
    }
    return true;
  }

  function evalLineScore(count, openEnds) {
    if (count >= 5) return 100000;
    if (count === 4 && openEnds === 2) return 15000;
    if (count === 4 && openEnds === 1) return 3200;
    if (count === 3 && openEnds === 2) return 2400;
    if (count === 3 && openEnds === 1) return 300;
    if (count === 2 && openEnds === 2) return 180;
    if (count === 2 && openEnds === 1) return 35;
    return count * 8;
  }

  function scoreGomokuCell(r, c, role) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    let total = 0;
    for (const [dr, dc] of dirs) {
      let count = 1, openEnds = 0;
      for (let s = 1; s < 5; s++) {
        const nr = r + dr * s, nc = c + dc * s;
        if (nr < 0 || nr >= GM_SIZE || nc < 0 || nc >= GM_SIZE) break;
        if (gm.board[nr][nc] === role) count++;
        else { if (gm.board[nr][nc] === null) openEnds++; break; }
      }
      for (let s = 1; s < 5; s++) {
        const nr = r - dr * s, nc = c - dc * s;
        if (nr < 0 || nr >= GM_SIZE || nc < 0 || nc >= GM_SIZE) break;
        if (gm.board[nr][nc] === role) count++;
        else { if (gm.board[nr][nc] === null) openEnds++; break; }
      }
      total += evalLineScore(count, openEnds);
    }
    return total;
  }

  function runGomokuAI() {
    if (!isOpen || currentGame !== 'gomoku' || gm.winner) return;
    const aiRole = myRole() === 'girl' ? 'boy' : 'girl';
    if (gm.turn !== aiRole) return;
    const humanRole = myRole();

    let bestScore = -1;
    let bestMoves = [];
    let anyStone = false;

    for (let r = 0; r < GM_SIZE; r++) {
      for (let c = 0; c < GM_SIZE; c++) {
        if (gm.board[r][c] !== null) { anyStone = true; continue; }
        const centerBias = 14 - (Math.abs(r - 7) + Math.abs(c - 7));
        const atk = scoreGomokuCell(r, c, aiRole) * 1.08;
        const def = scoreGomokuCell(r, c, humanRole);
        const s = atk + def + centerBias;
        if (s > bestScore + 1) {
          bestScore = s;
          bestMoves = [[r, c]];
        } else if (Math.abs(s - bestScore) <= 1) {
          bestMoves.push([r, c]);
        }
      }
    }

    if (!anyStone) {
      placeGomokuStone(7, 7, aiRole, false);
      return;
    }
    if (bestMoves.length) {
      const [br, bc] = bestMoves[Math.floor(Math.random() * bestMoves.length)];
      placeGomokuStone(br, bc, aiRole, false);
    }
  }

  function gmLayout() {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 420;
    const side = Math.min(w - 28, h - 24);
    const pad = 22;
    const gridSpan = side - pad * 2;
    const cell = gridSpan / (GM_SIZE - 1);
    const ox = (w - side) * 0.5 + pad;
    const oy = (h - side) * 0.5 + pad;
    return { w, h, side, ox, oy, cell, boardX: (w - side) * 0.5, boardY: (h - side) * 0.5 };
  }

  function drawGomoku() {
    const L = gmLayout();
    ctx.clearRect(0, 0, L.w, L.h);

    // Warm wood board
    const bg = ctx.createLinearGradient(L.boardX, L.boardY, L.boardX + L.side, L.boardY + L.side);
    bg.addColorStop(0, '#eac48e');
    bg.addColorStop(1, '#d6a467');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 16);
    ctx.fill();

    ctx.strokeStyle = 'rgba(72, 45, 18, 0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i < GM_SIZE; i++) {
      const p = i * L.cell;
      ctx.beginPath();
      ctx.moveTo(L.ox, L.oy + p);
      ctx.lineTo(L.ox + (GM_SIZE - 1) * L.cell, L.oy + p);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(L.ox + p, L.oy);
      ctx.lineTo(L.ox + p, L.oy + (GM_SIZE - 1) * L.cell);
      ctx.stroke();
    }

    // Star points (화점)
    ctx.fillStyle = '#4a2e12';
    [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(([sr, sc]) => {
      ctx.beginPath();
      ctx.arc(L.ox + sc * L.cell, L.oy + sr * L.cell, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hover preview stone
    if (!gm.winner && gm.turn === myRole() && hoverPos.x >= 0) {
      const hc = Math.round((hoverPos.x - L.ox) / L.cell);
      const hr = Math.round((hoverPos.y - L.oy) / L.cell);
      if (hr >= 0 && hr < GM_SIZE && hc >= 0 && hc < GM_SIZE && gm.board[hr][hc] === null) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = myRole() === 'girl' ? '#1e293b' : '#ffffff';
        ctx.beginPath();
        ctx.arc(L.ox + hc * L.cell, L.oy + hr * L.cell, L.cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Stones
    for (let r = 0; r < GM_SIZE; r++) {
      for (let c = 0; c < GM_SIZE; c++) {
        const owner = gm.board[r][c];
        if (!owner) continue;
        const sx = L.ox + c * L.cell;
        const sy = L.oy + r * L.cell;
        const rad = L.cell * 0.43;

        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.arc(sx + 1.4, sy + 2, rad, 0, Math.PI * 2);
        ctx.fill();

        const sg = ctx.createRadialGradient(sx - rad * 0.3, sy - rad * 0.3, rad * 0.1, sx, sy, rad);
        if (owner === 'girl') {
          sg.addColorStop(0, '#475569');
          sg.addColorStop(1, '#0f172a');
        } else {
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(1, '#cbd5e1');
        }
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = owner === 'girl' ? 'rgba(255,77,109,0.7)' : 'rgba(49,130,246,0.65)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (gm.lastMove && gm.lastMove.r === r && gm.lastMove.c === c) {
          ctx.fillStyle = owner === 'girl' ? '#ff4d6d' : '#3182f6';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Winning 5-in-a-row highlight line
    if (gm.winLine && gm.winLine.length >= 2) {
      const [r0, c0] = gm.winLine[0];
      const [r1, c1] = gm.winLine[gm.winLine.length - 1];
      ctx.save();
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(L.ox + c0 * L.cell, L.oy + r0 * L.cell);
      ctx.lineTo(L.ox + c1 * L.cell, L.oy + r1 * L.cell);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ==========================================================================
  // GAME 2: QUORIDOR (9x9 쿼리도)
  // ==========================================================================
  const Q_SIZE = 9;
  let qr = {
    pawns: { girl: { r: 0, c: 4 }, boy: { r: 8, c: 4 } },
    wallsLeft: { girl: 10, boy: 10 },
    hWalls: new Set(), // "r,c" blocks between row r and r+1 across cols c and c+1 (0 <= r,c <= 7)
    vWalls: new Set(), // "r,c" blocks between col c and c+1 across rows r and r+1 (0 <= r,c <= 7)
    turn: 'girl',
    mode: 'move', // 'move' | 'wall_h' | 'wall_v'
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
    if (r2 === r1 + 1 && c2 === c1) {
      return hSet.has(`${r1},${c1}`) || (c1 > 0 && hSet.has(`${r1},${c1 - 1}`));
    }
    if (r2 === r1 - 1 && c2 === c1) {
      return hSet.has(`${r2},${c1}`) || (c1 > 0 && hSet.has(`${r2},${c1 - 1}`));
    }
    if (c2 === c1 + 1 && r2 === r1) {
      return vSet.has(`${r1},${c1}`) || (r1 > 0 && vSet.has(`${r1 - 1},${c1}`));
    }
    if (c2 === c1 - 1 && r2 === r1) {
      return vSet.has(`${r1},${c2}`) || (r1 > 0 && vSet.has(`${r1 - 1},${c2}`));
    }
    return true;
  }

  function getValidQuoridorPawnMoves(role) {
    const me = qr.pawns[role];
    const opp = qr.pawns[role === 'girl' ? 'boy' : 'girl'];
    const moves = [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (const [dr, dc] of dirs) {
      const nr = me.r + dr, nc = me.c + dc;
      if (isStepBlocked(me.r, me.c, nr, nc)) continue;
      if (nr === opp.r && nc === opp.c) {
        // Face-to-face jump!
        const jr = nr + dr, jc = nc + dc;
        if (!isStepBlocked(nr, nc, jr, jc)) {
          moves.push({ r: jr, c: jc });
        } else {
          // Diagonal sidestep jump around opponent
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

  function bfsQuoridorShortestPath(startR, startC, goalRow, hSet, vSet) {
    const dist = Array.from({ length: Q_SIZE }, () => Array(Q_SIZE).fill(-1));
    const parent = Array.from({ length: Q_SIZE }, () => Array(Q_SIZE).fill(null));
    const q = [[startR, startC]];
    dist[startR][startC] = 0;

    while (q.length > 0) {
      const [r, c] = q.shift();
      if (r === goalRow) {
        let cur = [r, c];
        let firstStep = cur;
        while (parent[cur[0]][cur[1]]) {
          const p = parent[cur[0]][cur[1]];
          if (p[0] === startR && p[1] === startC) { firstStep = cur; break; }
          cur = p;
        }
        return { dist: dist[r][c], nextR: firstStep[0], nextC: firstStep[1] };
      }
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= Q_SIZE || nc < 0 || nc >= Q_SIZE) continue;
        if (dist[nr][nc] !== -1) continue;
        if (isStepBlocked(r, c, nr, nc, hSet, vSet)) continue;
        dist[nr][nc] = dist[r][c] + 1;
        parent[nr][nc] = [r, c];
        q.push([nr, nc]);
      }
    }
    return null;
  }

  function canPlaceQuoridorWall(orient, wr, wc, role) {
    if (wr < 0 || wr > 7 || wc < 0 || wc > 7) return false;
    if (qr.wallsLeft[role] <= 0) return false;
    const key = `${wr},${wc}`;

    if (orient === 'h') {
      if (qr.hWalls.has(key) || qr.vWalls.has(key)) return false;
      if (qr.hWalls.has(`${wr},${wc - 1}`) || qr.hWalls.has(`${wr},${wc + 1}`)) return false;
      const testH = new Set(qr.hWalls);
      testH.add(key);
      return Boolean(
        bfsQuoridorShortestPath(qr.pawns.girl.r, qr.pawns.girl.c, 8, testH, qr.vWalls) &&
        bfsQuoridorShortestPath(qr.pawns.boy.r, qr.pawns.boy.c, 0, testH, qr.vWalls)
      );
    } else {
      if (qr.vWalls.has(key) || qr.hWalls.has(key)) return false;
      if (qr.vWalls.has(`${wr - 1},${wc}`) || qr.vWalls.has(`${wr + 1},${wc}`)) return false;
      const testV = new Set(qr.vWalls);
      testV.add(key);
      return Boolean(
        bfsQuoridorShortestPath(qr.pawns.girl.r, qr.pawns.girl.c, 8, qr.hWalls, testV) &&
        bfsQuoridorShortestPath(qr.pawns.boy.r, qr.pawns.boy.c, 0, qr.hWalls, testV)
      );
    }
  }

  function applyQuoridorAction(action, fromRemote = false) {
    if (qr.winner) return false;
    const role = action.role;

    if (action.kind === 'move') {
      qr.pawns[role] = { r: action.r, c: action.c };
      bridge?.playSfx('move');
      const goalRow = role === 'girl' ? 8 : 0;
      if (action.r === goalRow) {
        qr.winner = role;
        scores[role]++;
        bridge?.playSfx('love');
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

    if (!fromRemote) {
      sendNet({ g: 'quoridor', act: 'step', data: action });
      if (!qr.winner && shouldUseAI() && qr.turn !== myRole()) {
        setTimeout(runQuoridorAI, 460);
      }
    }
    return true;
  }

  function runQuoridorAI() {
    if (!isOpen || currentGame !== 'quoridor' || qr.winner) return;
    const ai = myRole() === 'girl' ? 'boy' : 'girl';
    const human = myRole();
    if (qr.turn !== ai) return;

    const aiGoal = ai === 'girl' ? 8 : 0;
    const huGoal = human === 'girl' ? 8 : 0;
    const aiPath = bfsQuoridorShortestPath(qr.pawns[ai].r, qr.pawns[ai].c, aiGoal, qr.hWalls, qr.vWalls);
    const huPath = bfsQuoridorShortestPath(qr.pawns[human].r, qr.pawns[human].c, huGoal, qr.hWalls, qr.vWalls);

    // Consider placing a tactical blocking wall if human is ahead or close to winning
    if (qr.wallsLeft[ai] > 0 && huPath && aiPath && (huPath.dist <= aiPath.dist || huPath.dist <= 3) && Math.random() < 0.68) {
      let bestGain = 0;
      let bestWall = null;
      const hr = qr.pawns[human].r, hc = qr.pawns[human].c;

      for (let wr = Math.max(0, hr - 2); wr <= Math.min(7, hr + 1); wr++) {
        for (let wc = Math.max(0, hc - 2); wc <= Math.min(7, hc + 1); wc++) {
          for (const orient of ['h', 'v']) {
            if (!canPlaceQuoridorWall(orient, wr, wc, ai)) continue;
            const testH = new Set(qr.hWalls), testV = new Set(qr.vWalls);
            if (orient === 'h') testH.add(`${wr},${wc}`); else testV.add(`${wr},${wc}`);
            const nHu = bfsQuoridorShortestPath(hr, hc, huGoal, testH, testV);
            const nAi = bfsQuoridorShortestPath(qr.pawns[ai].r, qr.pawns[ai].c, aiGoal, testH, testV);
            if (!nHu || !nAi) continue;
            const gain = (nHu.dist - huPath.dist) - (nAi.dist - aiPath.dist);
            if (gain > bestGain) {
              bestGain = gain;
              bestWall = { orient, r: wr, c: wc };
            }
          }
        }
      }
      if (bestWall && bestGain >= 1) {
        applyQuoridorAction({ kind: 'wall', role: ai, ...bestWall }, false);
        return;
      }
    }

    // Move pawn along shortest path (with jump awareness)
    const validMoves = getValidQuoridorPawnMoves(ai);
    if (!validMoves.length) return;
    let bestM = validMoves[0];
    let bestD = Infinity;
    for (const m of validMoves) {
      const p = bfsQuoridorShortestPath(m.r, m.c, aiGoal, qr.hWalls, qr.vWalls);
      const d = p ? p.dist : 999;
      if (d < bestD) { bestD = d; bestM = m; }
    }
    applyQuoridorAction({ kind: 'move', role: ai, r: bestM.r, c: bestM.c }, false);
  }

  function qrLayout() {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 420;
    const side = Math.min(w - 28, h - 24);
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
    ctx.beginPath();
    ctx.roundRect(L.boardX, L.boardY, L.side, L.side, 18);
    ctx.fill();

    // Goal row tint strips
    ctx.fillStyle = 'rgba(49, 130, 246, 0.22)';
    ctx.fillRect(L.ox - 4, L.oy - 6, L.side - 24, 4);
    ctx.fillStyle = 'rgba(255, 77, 109, 0.24)';
    ctx.fillRect(L.ox - 4, L.oy + Q_SIZE * L.tile + (Q_SIZE - 1) * L.gap + 2, L.side - 24, 4);

    const validMoves = (!qr.winner && qr.turn === myRole() && qr.mode === 'move')
      ? getValidQuoridorPawnMoves(myRole())
      : [];

    for (let r = 0; r < Q_SIZE; r++) {
      for (let c = 0; c < Q_SIZE; c++) {
        const tx = L.ox + c * L.step;
        const ty = L.oy + r * L.step;
        const isValidDest = validMoves.some(m => m.r === r && m.c === c);

        ctx.fillStyle = isValidDest ? '#5c4b32' : '#43342b';
        ctx.beginPath();
        ctx.roundRect(tx, ty, L.tile, L.tile, 6);
        ctx.fill();

        if (isValidDest) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
          ctx.beginPath();
          ctx.arc(tx + L.tile * 0.5, ty + L.tile * 0.5, L.tile * 0.16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Placed Horizontal & Vertical Wooden Walls
    const drawWallBar = (orient, wr, wc, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      if (orient === 'h') {
        const wx = L.ox + wc * L.step;
        const wy = L.oy + wr * L.step + L.tile + 0.5;
        ctx.roundRect(wx, wy, L.tile * 2 + L.gap, L.gap - 1, 3);
      } else {
        const wx = L.ox + wc * L.step + L.tile + 0.5;
        const wy = L.oy + wr * L.step;
        ctx.roundRect(wx, wy, L.gap - 1, L.tile * 2 + L.gap, 3);
      }
      ctx.fill();
    };

    qr.hWalls.forEach(k => {
      const [wr, wc] = k.split(',').map(Number);
      drawWallBar('h', wr, wc, '#f59e0b');
    });
    qr.vWalls.forEach(k => {
      const [wr, wc] = k.split(',').map(Number);
      drawWallBar('v', wr, wc, '#f59e0b');
    });

    // Hover preview for Wall placement
    if (!qr.winner && qr.turn === myRole() && (qr.mode === 'wall_h' || qr.mode === 'wall_v') && hoverPos.x >= 0) {
      const orient = qr.mode === 'wall_h' ? 'h' : 'v';
      const wc = Math.max(0, Math.min(7, Math.floor((hoverPos.x - L.ox) / L.step)));
      const wr = Math.max(0, Math.min(7, Math.floor((hoverPos.y - L.oy) / L.step)));
      const ok = canPlaceQuoridorWall(orient, wr, wc, myRole());
      drawWallBar(orient, wr, wc, ok ? 'rgba(52, 211, 153, 0.85)' : 'rgba(239, 68, 68, 0.78)');
    }

    // Draw Girl & Boy Pawns
    ['girl', 'boy'].forEach(role => {
      const p = qr.pawns[role];
      const cx = L.ox + p.c * L.step + L.tile * 0.5;
      const cy = L.oy + p.r * L.step + L.tile * 0.5;
      const rad = L.tile * 0.36;

      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy + 2.5, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = role === 'girl' ? '#ff4d6d' : '#3182f6';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10.5px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const nm = (bridge?.getNames?.()?.[role] || (role === 'girl' ? '여' : '남')).slice(0, 2);
      ctx.fillText(nm, cx, cy + 0.5);
      ctx.restore();
    });
  }

  // ==========================================================================
  // GAME 3: PIKACHU COUPLE VOLLEYBALL (피카츄 배구 스타일 실시간 물리 배구!)
  // ==========================================================================
  const VB_W = 600;
  const VB_H = 360;
  const VB_GROUND = 318;
  const VB_NET_X = 300;
  const VB_NET_TOP = 196;
  const VB_WIN_PTS = 7;

  let vb = {
    p1: { x: 130, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 }, // Girl (Left)
    p2: { x: 470, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 }, // Boy (Right)
    ball: { x: 140, y: 110, vx: 0, vy: 0, rot: 0, smashed: false, trail: [] },
    pts: { girl: 0, boy: 0 },
    roundFreeze: 45,
    serving: 'girl',
    winner: null
  };

  const keys = { left: false, right: false, up: false, down: false, spike: false };
  const remoteKeys = { left: false, right: false, up: false, down: false, spike: false };
  let vbSyncTick = 0;

  function resetVolleyball(broadcast = false) {
    vb.pts = { girl: 0, boy: 0 };
    vb.winner = null;
    resetVolleyballRally('girl');
    updateHeaderUI();
    if (broadcast) sendNet({ g: 'volleyball', act: 'reset' });
  }

  function resetVolleyballRally(server) {
    vb.serving = server;
    vb.p1 = { x: 130, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 };
    vb.p2 = { x: 470, y: VB_GROUND, vx: 0, vy: 0, spikeTimer: 0 };
    vb.ball = {
      x: server === 'girl' ? 130 : 470,
      y: 115,
      vx: 0,
      vy: 0,
      rot: 0,
      smashed: false,
      trail: []
    };
    vb.roundFreeze = 42;
  }

  function computeAIKeysForRole(role) {
    const me = role === 'girl' ? vb.p1 : vb.p2;
    const isLeft = role === 'girl';
    const b = vb.ball;

    // Predict ball landing X
    let simX = b.x, simY = b.y, simVx = b.vx, simVy = b.vy;
    for (let i = 0; i < 55; i++) {
      simX += simVx;
      simY += simVy;
      simVy += 0.36;
      if (simX < 24) { simX = 24; simVx = -simVx; }
      if (simX > VB_W - 24) { simX = VB_W - 24; simVx = -simVx; }
      if (simY >= VB_GROUND - 45) break;
    }

    const homeX = isLeft ? 140 : 460;
    const onMySide = isLeft ? (simX < VB_NET_X + 10) : (simX > VB_NET_X - 10);
    const targetX = onMySide
      ? (isLeft ? Math.max(42, Math.min(VB_NET_X - 34, simX - 8)) : Math.max(VB_NET_X + 34, Math.min(VB_W - 42, simX + 8)))
      : homeX;

    const out = { left: false, right: false, up: false, down: false, spike: false };
    if (me.x < targetX - 10) out.right = true;
    else if (me.x > targetX + 10) out.left = true;

    const distBall = Math.hypot(b.x - me.x, b.y - (me.y - 46));
    if (onMySide && b.y < 235 && Math.abs(b.x - me.x) < 62 && me.y >= VB_GROUND - 1) {
      out.up = true;
    }
    if (distBall < 64 && me.y < VB_GROUND - 18) {
      out.spike = true;
      if (isLeft) out.right = true; else out.left = true;
    }
    return out;
  }

  function stepVolleyballPhysics() {
    if (vb.winner) return;

    const amHost = shouldUseAI() || myRole() === 'girl';
    if (!amHost) {
      // Send my real-time input stream to host
      vbSyncTick++;
      if (vbSyncTick % 2 === 0) {
        sendNet({ g: 'volleyball', act: 'inp', k: keys });
      }
      return;
    }

    if (vb.roundFreeze > 0) {
      vb.roundFreeze--;
      return;
    }

    const gInput = myRole() === 'girl' ? keys : (shouldUseAI() ? computeAIKeysForRole('girl') : remoteKeys);
    const bInput = myRole() === 'boy' ? keys : (shouldUseAI() ? computeAIKeysForRole('boy') : remoteKeys);

    const stepPlayer = (p, inp, minX, maxX) => {
      const moveSpd = 5.4;
      if (inp.left) p.vx = -moveSpd;
      else if (inp.right) p.vx = moveSpd;
      else p.vx *= 0.72;

      if (inp.up && p.y >= VB_GROUND - 1) {
        p.vy = -10.6;
        bridge?.playSfx('move');
      }
      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx));
      p.y += p.vy;
      if (p.y < VB_GROUND) {
        p.vy += 0.48;
      } else {
        p.y = VB_GROUND;
        p.vy = 0;
      }
      if (p.spikeTimer > 0) p.spikeTimer--;
      if (inp.spike && p.spikeTimer === 0) p.spikeTimer = 14;
    };

    stepPlayer(vb.p1, gInput, 36, VB_NET_X - 30);
    stepPlayer(vb.p2, bInput, VB_NET_X + 30, VB_W - 36);

    // Ball physics
    const b = vb.ball;
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.34;
    b.rot += b.vx * 0.04;

    if (b.smashed) {
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 7) b.trail.shift();
    } else if (b.trail.length) {
      b.trail.shift();
    }

    // Side & ceiling walls
    const br = 22;
    if (b.x < br) { b.x = br; b.vx = Math.abs(b.vx) * 0.92; }
    if (b.x > VB_W - br) { b.x = VB_W - br; b.vx = -Math.abs(b.vx) * 0.92; }
    if (b.y < br) { b.y = br; b.vy = Math.abs(b.vy) * 0.85; }

    // Center Net collision
    if (b.y + br > VB_NET_TOP && Math.abs(b.x - VB_NET_X) < br + 5) {
      if (b.y < VB_NET_TOP + 10) {
        b.y = VB_NET_TOP - br;
        b.vy = -Math.abs(b.vy) * 0.78 - 2;
      } else {
        b.vx = b.x < VB_NET_X ? -Math.abs(b.vx) * 0.85 - 2 : Math.abs(b.vx) * 0.85 + 2;
        b.x = b.x < VB_NET_X ? VB_NET_X - br - 6 : VB_NET_X + br + 6;
      }
      b.smashed = false;
    }

    // Player head/body hit & Power Spike!
    const collidePlayer = (p, inp, isLeft) => {
      const hitX = p.x;
      const hitY = p.y - 44;
      const dx = b.x - hitX;
      const dy = b.y - hitY;
      const dist = Math.hypot(dx, dy);
      const minD = br + 27;

      if (dist < minD && dist > 0.01) {
        const nx = dx / dist, ny = dy / dist;
        b.x = hitX + nx * (minD + 2);
        b.y = hitY + ny * (minD + 2);

        if (inp.spike || p.spikeTimer > 0) {
          // Pikachu Power Spike!
          const dirSign = isLeft ? 1 : -1;
          b.vx = dirSign * ((inp.left || inp.right) ? 11.8 : 9.4);
          b.vy = inp.down ? 7.5 : (inp.up ? -9.5 : 2.2);
          b.smashed = true;
          p.spikeTimer = 12;
          bridge?.playSfx('kiss');
        } else {
          b.vx = nx * 6.2 + p.vx * 0.35;
          b.vy = -8.8;
          b.smashed = false;
          bridge?.playSfx('bubble');
        }
      }
    };

    collidePlayer(vb.p1, gInput, true);
    collidePlayer(vb.p2, bInput, false);

    // Floor touch = Point scored!
    if (b.y + br >= VB_GROUND) {
      const scorer = b.x < VB_NET_X ? 'boy' : 'girl';
      vb.pts[scorer]++;
      b.smashed = false;
      bridge?.playSfx('love');

      if (vb.pts[scorer] >= VB_WIN_PTS) {
        vb.winner = scorer;
        scores[scorer]++;
        bridge?.onWin?.('피카츄 커플 배구', scorer);
      } else {
        resetVolleyballRally(scorer);
      }
      updateHeaderUI();
    }

    if (!shouldUseAI()) {
      vbSyncTick++;
      if (vbSyncTick % 2 === 0) {
        sendNet({
          g: 'volleyball',
          act: 'state',
          s: {
            p1: [Math.round(vb.p1.x), Math.round(vb.p1.y), vb.p1.spikeTimer],
            p2: [Math.round(vb.p2.x), Math.round(vb.p2.y), vb.p2.spikeTimer],
            b: [Math.round(vb.ball.x), Math.round(vb.ball.y), Number(vb.ball.rot.toFixed(2)), vb.ball.smashed ? 1 : 0],
            pts: vb.pts,
            win: vb.winner
          }
        });
      }
    }
  }

  function drawVolleyball() {
    const cw = canvas.clientWidth || 560;
    const ch = canvas.clientHeight || 420;
    ctx.clearRect(0, 0, cw, ch);

    const scale = Math.min(cw / VB_W, ch / VB_H);
    const ox = (cw - VB_W * scale) * 0.5;
    const oy = (ch - VB_H * scale) * 0.5;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // Sunny beach sky + warm court
    const sky = ctx.createLinearGradient(0, 0, 0, VB_GROUND);
    sky.addColorStop(0, '#bae6fd');
    sky.addColorStop(1, '#f0f9ff');
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.roundRect(0, 0, VB_W, VB_H, 16);
    ctx.fill();

    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    [[110, 62, 34], [136, 58, 26], [450, 74, 30], [478, 70, 24]].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sand / Court floor
    const sand = ctx.createLinearGradient(0, VB_GROUND - 14, 0, VB_H);
    sand.addColorStop(0, '#fde68a');
    sand.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sand;
    ctx.fillRect(0, VB_GROUND - 6, VB_W, VB_H - VB_GROUND + 6);

    // Big translucent court score numbers
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.font = '900 54px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${vb.pts.girl}`, 150, 108);
    ctx.fillText(`${vb.pts.boy}`, 450, 108);

    // Net pole & mesh
    ctx.fillStyle = '#475569';
    ctx.roundRect(VB_NET_X - 4, VB_NET_TOP, 8, VB_GROUND - VB_NET_TOP + 2, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(VB_NET_X - 5, VB_NET_TOP, 10, 10);

    // Player shadows & chibi sprites
    const drawVBPlayer = (p, role, facingRight) => {
      ctx.fillStyle = 'rgba(15,23,42,0.18)';
      ctx.beginPath();
      ctx.ellipse(p.x, VB_GROUND + 2, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      const pose = p.y < VB_GROUND - 8 ? 'lifted' : (Math.abs(p.vx) > 0.8 ? 'walk1' : 'idle');
      const img = bridge?.getCharImg?.(role, pose);
      if (img && img.complete && img.naturalWidth) {
        const h = 84;
        const w = h * (img.naturalWidth / img.naturalHeight);
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.spikeTimer > 0) {
          ctx.rotate(facingRight ? 0.25 : -0.25);
        }
        // walk1 faces left natively
        const flip = pose === 'walk1' ? (facingRight ? -1 : 1) : 1;
        ctx.scale(flip, 1);
        ctx.drawImage(img, -w * 0.5, -h, w, h);
        ctx.restore();
      }
    };

    drawVBPlayer(vb.p1, 'girl', true);
    drawVBPlayer(vb.p2, 'boy', false);

    // Ball shadow
    const b = vb.ball;
    const shScale = Math.max(0.35, 1 - (VB_GROUND - b.y) / 340);
    ctx.fillStyle = 'rgba(15,23,42,0.20)';
    ctx.beginPath();
    ctx.ellipse(b.x, VB_GROUND + 2, 20 * shScale, 6 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fiery spike trail
    b.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / b.trail.length;
      ctx.fillStyle = `rgba(255, 77, 109, ${ratio * 0.42})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 18 * ratio, 0, Math.PI * 2);
      ctx.fill();
    });

    // Beach Volleyball
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    const bg = ctx.createRadialGradient(-6, -6, 3, 0, 0, 22);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.55, b.smashed ? '#ff4d6d' : '#facc15');
    bg.addColorStop(1, b.smashed ? '#be123c' : '#eab308');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Volleyball seam arcs
    ctx.beginPath();
    ctx.arc(0, 0, 14, -0.6, 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 14, 2.1, 4.0);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ==========================================================================
  // SHARED INPUT, NETWORKING & LOOP
  // ==========================================================================
  function myRole() {
    return bridge?.getMyRole?.() || 'girl';
  }

  function shouldUseAI() {
    return forceAiMode || !bridge?.isPartnerOnline?.();
  }

  function sendNet(payload) {
    bridge?.sendPacket?.(payload);
  }

  function updateHeaderUI() {
    if (!statusBannerEl) return;
    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
    if (scoreGirlEl) scoreGirlEl.textContent = `${names.girl} ${scores.girl}`;
    if (scoreBoyEl) scoreBoyEl.textContent = `${scores.boy} ${names.boy}`;

    if (modeBadgeEl) {
      modeBadgeEl.textContent = shouldUseAI()
        ? 'AI 연인 대결 모드 (클릭해 전환)'
        : '실시간 연인 대전 연결됨 ♥';
      modeBadgeEl.classList.toggle('is-live', !shouldUseAI());
    }

    if (currentGame === 'gomoku') {
      if (gm.winner) {
        statusBannerEl.textContent = `🎉 ${names[gm.winner]}님의 오목 승리! [새 게임]으로 다시 대결해보세요`;
      } else {
        const who = gm.turn === myRole() ? '내 차례입니다 · 바둑판에 돌을 놓으세요' : `${names[gm.turn]}님의 차례입니다...`;
        statusBannerEl.textContent = `${gm.turn === 'girl' ? '⚫ 흑돌' : '⚪ 백돌'} · ${who}`;
      }
    } else if (currentGame === 'quoridor') {
      if (qr.winner) {
        statusBannerEl.textContent = `🎉 ${names[qr.winner]}님이 반대편 골인 라인에 도착해 승리했어요!`;
      } else {
        const turnMsg = qr.turn === myRole() ? '내 차례 (말 이동 또는 벽 설치)' : `${names[qr.turn]}님의 차례...`;
        statusBannerEl.textContent = `${turnMsg} · 남은 벽 [${names.girl} ${qr.wallsLeft.girl} : ${qr.wallsLeft.boy} ${names.boy}]`;
      }
    } else if (currentGame === 'volleyball') {
      if (vb.winner) {
        statusBannerEl.textContent = `🏆 ${names[vb.winner]}님이 7점 선취로 커플 배구 승리!`;
      } else {
        statusBannerEl.textContent = `방향키(또는 아래 버튼) 이동/점프 + Space 파워 스파이크! (7점 선취승)`;
      }
    }
  }

  function renderSubControls() {
    if (!subControlsEl) return;
    subControlsEl.textContent = '';

    if (currentGame === 'quoridor') {
      const modes = [
        { id: 'move', label: '말 이동하기' },
        { id: 'wall_h', label: '가로 벽 놓기' },
        { id: 'wall_v', label: '세로 벽 놓기' }
      ];
      modes.forEach(m => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arcade-sub-btn' + (qr.mode === m.id ? ' active' : '');
        btn.textContent = m.label;
        btn.addEventListener('click', () => {
          qr.mode = m.id;
          renderSubControls();
        });
        subControlsEl.appendChild(btn);
      });
    } else if (currentGame === 'volleyball') {
      const touchDefs = [
        { k: 'left', label: '◀ 왼쪽' },
        { k: 'right', label: '오른쪽 ▶' },
        { k: 'up', label: '▲ 점프' },
        { k: 'spike', label: '⚡ 스파이크!' }
      ];
      touchDefs.forEach(td => {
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
    }
  }

  function handleCanvasClick(sx, sy) {
    if (currentGame === 'gomoku') {
      if (gm.winner || gm.turn !== myRole()) return;
      const L = gmLayout();
      const c = Math.round((sx - L.ox) / L.cell);
      const r = Math.round((sy - L.oy) / L.cell);
      placeGomokuStone(r, c, myRole(), false);
    } else if (currentGame === 'quoridor') {
      if (qr.winner || qr.turn !== myRole()) return;
      const L = qrLayout();
      if (qr.mode === 'move') {
        const c = Math.floor((sx - L.ox) / L.step);
        const r = Math.floor((sy - L.oy) / L.step);
        const valid = getValidQuoridorPawnMoves(myRole());
        if (valid.some(m => m.r === r && m.c === c)) {
          applyQuoridorAction({ kind: 'move', role: myRole(), r, c }, false);
        }
      } else {
        const orient = qr.mode === 'wall_h' ? 'h' : 'v';
        const wc = Math.max(0, Math.min(7, Math.floor((sx - L.ox) / L.step)));
        const wr = Math.max(0, Math.min(7, Math.floor((sy - L.oy) / L.step)));
        if (canPlaceQuoridorWall(orient, wr, wc, myRole())) {
          applyQuoridorAction({ kind: 'wall', role: myRole(), orient, r: wr, c: wc }, false);
        } else {
          bridge?.showToast?.('목표 경로를 완전히 막거나 겹치는 벽은 놓을 수 없어요');
        }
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
      if (currentGame === 'volleyball') {
        stepVolleyballPhysics();
        drawVolleyball();
      } else if (currentGame === 'gomoku') {
        drawGomoku();
      } else if (currentGame === 'quoridor') {
        drawQuoridor();
      }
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
      modeBadgeEl = document.getElementById('arcade-mode-btn');
      subControlsEl = document.getElementById('arcade-sub-controls');

      document.querySelectorAll('[data-arcade-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
          this.selectGame(tab.dataset.arcadeTab, true);
        });
      });

      document.getElementById('arcade-reset-btn')?.addEventListener('click', () => {
        bridge?.playSfx('switch');
        if (currentGame === 'gomoku') resetGomoku(true);
        else if (currentGame === 'quoridor') resetQuoridor(true);
        else if (currentGame === 'volleyball') resetVolleyball(true);
      });

      document.getElementById('arcade-invite-btn')?.addEventListener('click', () => {
        const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
        const titleMap = { gomoku: '오목', volleyball: '피카츄 커플 배구', quoridor: '쿼리도' };
        sendNet({ g: currentGame, act: 'invite', from: myRole() });
        bridge?.showToast?.(`${names[myRole() === 'girl' ? 'boy' : 'girl']}님에게 [${titleMap[currentGame]}] 대결 초대를 보냈어요!`);
      });

      modeBadgeEl?.addEventListener('click', () => {
        forceAiMode = !forceAiMode;
        updateHeaderUI();
      });

      canvas.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        hoverPos.x = e.clientX - r.left;
        hoverPos.y = e.clientY - r.top;
      });
      canvas.addEventListener('pointerleave', () => {
        hoverPos.x = -1;
        hoverPos.y = -1;
      });
      canvas.addEventListener('pointerdown', e => {
        const r = canvas.getBoundingClientRect();
        handleCanvasClick(e.clientX - r.left, e.clientY - r.top);
      });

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

      window.addEventListener('resize', () => {
        if (isOpen) resizeArcadeCanvas();
      });

      requestAnimationFrame(loop);
    },

    open(gameKey) {
      isOpen = true;
      if (gameKey) this.selectGame(gameKey, false);
      const dlg = document.getElementById('arcade-dialog');
      if (dlg && !dlg.open) dlg.showModal();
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

    getActiveGame() {
      return currentGame;
    },

    selectGame(gameKey, broadcast = false) {
      currentGame = ['gomoku', 'volleyball', 'quoridor'].includes(gameKey) ? gameKey : 'gomoku';
      document.querySelectorAll('[data-arcade-tab]').forEach(t => {
        t.classList.toggle('active', t.dataset.arcadeTab === currentGame);
      });
      setTimeout(resizeArcadeCanvas, 15);
      renderSubControls();
      updateHeaderUI();
      if (broadcast) sendNet({ g: currentGame, act: 'switch_tab' });

      if (shouldUseAI()) {
        if (currentGame === 'gomoku' && !gm.winner && gm.turn !== myRole()) setTimeout(runGomokuAI, 400);
        if (currentGame === 'quoridor' && !qr.winner && qr.turn !== myRole()) setTimeout(runQuoridorAI, 400);
      }
    },

    onPacket(pkt) {
      if (!pkt) return;
      if (pkt.act === 'invite') {
        const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
        const titleMap = { gomoku: '오목', volleyball: '피카츄 커플 배구', quoridor: '쿼리도' };
        bridge?.showToast?.(`🎮 ${names[pkt.from] || '연인'}님이 TV [${titleMap[pkt.g] || '미니게임'}]에 초대했어요! TV를 눌러 참여하세요`);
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
          vb.p1.x = s.p1[0]; vb.p1.y = s.p1[1]; vb.p1.spikeTimer = s.p1[2];
          vb.p2.x = s.p2[0]; vb.p2.y = s.p2[1]; vb.p2.spikeTimer = s.p2[2];
          vb.ball.x = s.b[0]; vb.ball.y = s.b[1]; vb.ball.rot = s.b[2]; vb.ball.smashed = Boolean(s.b[3]);
          vb.pts = s.pts;
          vb.winner = s.win;
          updateHeaderUI();
        }
      }
    }
  };
})();
