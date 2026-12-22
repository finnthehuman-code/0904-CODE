/* ==========================================================================
   Couple Room Dual Real-Time Doodle Engine (doodle.js)
   1) Ephemeral Screen Pen (화면 위 일시적 펜 낙서):
      - Draw directly over the live isometric room & characters in UV space
      - Real-time stroke streaming across partners + smooth auto-fade (~4.5s)
   2) Persistent Shared Couple Sketchpad & Doodle Gallery (커플 도화지):
      - Dedicated shared multi-paper canvas (White / Cream Grid / Blush / Chalk)
      - Pen, Highlighter, True Ink-Only Eraser, Undo, PNG Download
      - Auto-persisted canvas + "📌 낙서 남기기" Couple Doodle Album
   ========================================================================== */

(() => {
  'use strict';

  const SKETCH_W = 800;
  const SKETCH_H = 480;

  const EPHEMERAL_HOLD_MS = 4400;
  const EPHEMERAL_FADE_MS = 1350;

  let bridge = null;

  // ==========================================================================
  // SYSTEM 1: EPHEMERAL LIVE SCREEN PEN (화면 위 일시적 펜 낙서)
  // ==========================================================================
  let ephemCanvas = null;
  let ephemCtx = null;
  let screenPenActive = false;
  let ephemColor = '#ff4d6d';
  let ephemWidth = 5.5;
  let ephemGlow = true;

  // Map<strokeId, { id, role, color, width, glow, pts: [{u,v}], startedAt, finishedAt }>
  const ephemStrokes = new Map();
  let currentEphemStroke = null;
  let pendingEphemPts = [];
  let lastEphemFlushAt = 0;
  let ephemCanvasHadPixels = false;

  function resizeEphemCanvas() {
    if (!ephemCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    ephemCanvas.width = Math.round(vw * dpr);
    ephemCanvas.height = Math.round(vh * dpr);
    ephemCtx = ephemCanvas.getContext('2d');
    ephemCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ephemCanvasHadPixels = true;
  }

  function setScreenPenMode(active) {
    screenPenActive = Boolean(active);
    document.body.classList.toggle('screen-pen-mode', screenPenActive);
    document.getElementById('screen-pen-toolbar')?.classList.toggle('hidden', !screenPenActive);
    const sidePenBtn = document.getElementById('toggle-screen-pen-btn');
    if (sidePenBtn) {
      sidePenBtn.classList.toggle('is-active-pen', screenPenActive);
      sidePenBtn.setAttribute('aria-pressed', screenPenActive ? 'true' : 'false');
    }
    const compPenBtn = document.getElementById('composer-screen-pen-btn');
    if (compPenBtn) {
      compPenBtn.classList.toggle('is-active-pen', screenPenActive);
      compPenBtn.setAttribute('aria-pressed', screenPenActive ? 'true' : 'false');
    }

    const sideLabel = document.getElementById('screen-pen-side-label');
    if (sideLabel) sideLabel.textContent = screenPenActive ? '화면 펜 켜짐' : '화면 펜 낙서';

    if (!screenPenActive && currentEphemStroke) {
      finishLocalEphemStroke();
    }
  }

  function flushPendingEphemPts(force = false) {
    if (!currentEphemStroke || !pendingEphemPts.length) return;
    const now = performance.now();
    if (!force && now - lastEphemFlushAt < 50) return;
    lastEphemFlushAt = now;
    const batch = pendingEphemPts.splice(0, pendingEphemPts.length);
    bridge?.sendPacket?.({
      kind: 'ephem_pts',
      id: currentEphemStroke.id,
      pts: batch
    }, true);
  }

  function finishLocalEphemStroke() {
    if (!currentEphemStroke) return;
    flushPendingEphemPts(true);
    currentEphemStroke.finishedAt = Date.now();
    bridge?.sendPacket?.({
      kind: 'ephem_end',
      id: currentEphemStroke.id
    }, false);
    currentEphemStroke = null;
  }

  function clearAllEphemStrokes(broadcast = true) {
    ephemStrokes.clear();
    currentEphemStroke = null;
    pendingEphemPts = [];
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'ephem_clear' }, false);
      bridge?.playSfx?.('switch');
    }
  }

  function drawSmoothUvStroke(ctx2d, stroke, alpha) {
    const pts = stroke.pts;
    if (!pts || !pts.length || !bridge?.uvToScreen) return;

    ctx2d.save();
    ctx2d.globalAlpha = alpha;
    ctx2d.lineCap = 'round';
    ctx2d.lineJoin = 'round';
    ctx2d.strokeStyle = stroke.color;
    ctx2d.fillStyle = stroke.color;
    ctx2d.lineWidth = stroke.width;

    if (stroke.glow) {
      ctx2d.shadowColor = stroke.color;
      ctx2d.shadowBlur = stroke.width * 2.1;
    }

    const screenPts = pts.map(p => bridge.uvToScreen(p.u, p.v));
    if (screenPts.length === 1) {
      ctx2d.beginPath();
      ctx2d.arc(screenPts[0].x, screenPts[0].y, stroke.width * 0.55, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
      return;
    }

    ctx2d.beginPath();
    ctx2d.moveTo(screenPts[0].x, screenPts[0].y);
    for (let i = 1; i < screenPts.length - 1; i++) {
      const midX = (screenPts[i].x + screenPts[i + 1].x) * 0.5;
      const midY = (screenPts[i].y + screenPts[i + 1].y) * 0.5;
      ctx2d.quadraticCurveTo(screenPts[i].x, screenPts[i].y, midX, midY);
    }
    const last = screenPts[screenPts.length - 1];
    ctx2d.lineTo(last.x, last.y);
    ctx2d.stroke();
    ctx2d.restore();
  }

  function renderEphemeralFrame() {
    if (!ephemCtx || !ephemCanvas) return;
    if (!ephemStrokes.size) {
      if (ephemCanvasHadPixels) {
        ephemCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        ephemCanvasHadPixels = false;
      }
      return;
    }
    ephemCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ephemCanvasHadPixels = true;
    const now = Date.now();

    for (const [id, st] of ephemStrokes.entries()) {
      // Safety auto-finish if remote stroke hung without end packet for >14s
      if (!st.finishedAt && now - st.startedAt > 14000) {
        st.finishedAt = now - EPHEMERAL_HOLD_MS;
      }

      let alpha = 1;
      if (st.finishedAt > 0) {
        const elapsed = now - st.finishedAt;
        if (elapsed > EPHEMERAL_HOLD_MS + EPHEMERAL_FADE_MS) {
          ephemStrokes.delete(id);
          continue;
        }
        if (elapsed > EPHEMERAL_HOLD_MS) {
          const t = (elapsed - EPHEMERAL_HOLD_MS) / EPHEMERAL_FADE_MS;
          alpha = Math.max(0, 1 - t * t);
        }
      }
      drawSmoothUvStroke(ephemCtx, st, alpha);
    }
  }

  function bindEphemeralEvents() {
    ephemCanvas = document.getElementById('ephemeral-doodle-canvas');
    if (!ephemCanvas) return;
    resizeEphemCanvas();

    ephemCanvas.addEventListener('pointerdown', e => {
      if (!screenPenActive || e.button === 2) return;
      e.preventDefault();
      e.stopPropagation();

      const rect = ephemCanvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const uv = bridge.screenToUv(sx, sy);
      const pt = { u: Number(uv.u.toFixed(4)), v: Number(uv.v.toFixed(4)) };

      const id = `ep_${bridge.getMyRole()}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const stroke = {
        id,
        role: bridge.getMyRole(),
        color: ephemColor,
        width: ephemWidth,
        glow: ephemGlow,
        pts: [pt],
        startedAt: Date.now(),
        finishedAt: 0
      };
      ephemStrokes.set(id, stroke);
      currentEphemStroke = stroke;
      pendingEphemPts = [];
      lastEphemFlushAt = performance.now();

      try { ephemCanvas.setPointerCapture(e.pointerId); } catch (_) {}

      bridge?.sendPacket?.({
        kind: 'ephem_start',
        stroke: {
          id,
          role: stroke.role,
          color: stroke.color,
          width: stroke.width,
          glow: stroke.glow,
          pt
        }
      }, false);
    });

    ephemCanvas.addEventListener('pointermove', e => {
      if (!screenPenActive || !currentEphemStroke) return;
      e.preventDefault();
      const rect = ephemCanvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const uv = bridge.screenToUv(sx, sy);
      const pt = { u: Number(uv.u.toFixed(4)), v: Number(uv.v.toFixed(4)) };

      const pts = currentEphemStroke.pts;
      const prev = pts[pts.length - 1];
      if (prev && Math.hypot(pt.u - prev.u, pt.v - prev.v) < 0.0025) return;

      pts.push(pt);
      pendingEphemPts.push(pt);
      flushPendingEphemPts(false);
    });

    const endHandler = e => {
      if (!currentEphemStroke) return;
      try { ephemCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      finishLocalEphemStroke();
    };
    ephemCanvas.addEventListener('pointerup', endHandler);
    ephemCanvas.addEventListener('pointercancel', endHandler);

    // Toolbar controls
    document.getElementById('toggle-screen-pen-btn')?.addEventListener('click', () => {
      bridge?.playSfx?.('switch');
      setScreenPenMode(!screenPenActive);
      if (screenPenActive) {
        bridge?.showToast?.('🪄 화면 펜 모드 ON · 방 화면 위에 그리면 연인에게 실시간으로 보이고 잠시 후 사라져요!');
      }
    });

    document.getElementById('composer-screen-pen-btn')?.addEventListener('click', () => {
      bridge?.playSfx?.('switch');
      setScreenPenMode(!screenPenActive);
      if (screenPenActive) {
        bridge?.showToast?.('🪄 화면 펜 모드 ON · 화면 어디든 자유롭게 낙서해보세요!');
      }
    });

    document.getElementById('screen-pen-close-btn')?.addEventListener('click', () => {
      bridge?.playSfx?.('switch');
      setScreenPenMode(false);
    });

    document.getElementById('screen-pen-clear-btn')?.addEventListener('click', () => {
      clearAllEphemStrokes(true);
    });

    document.querySelectorAll('[data-ephem-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        ephemColor = btn.dataset.ephemColor;
        document.querySelectorAll('[data-ephem-color]').forEach(b => b.classList.toggle('active', b === btn));
        bridge?.playSfx?.('switch');
      });
    });

    document.querySelectorAll('[data-ephem-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        ephemWidth = Number(btn.dataset.ephemSize) || 5.5;
        ephemGlow = ephemWidth >= 9;
        document.querySelectorAll('[data-ephem-size]').forEach(b => b.classList.toggle('active', b === btn));
        bridge?.playSfx?.('switch');
      });
    });
  }

  // ==========================================================================
  // SYSTEM 2: PERSISTENT SHARED SKETCHPAD & DOODLE GALLERY (커플 도화지)
  // ==========================================================================
  let sketchCanvas = null;
  let sketchCtx = null;
  const inkLayer = document.createElement('canvas');
  inkLayer.width = SKETCH_W;
  inkLayer.height = SKETCH_H;
  const inkCtx = inkLayer.getContext('2d');

  let sketchTool = 'pen'; // 'pen' | 'marker' | 'eraser'
  let sketchColor = '#191f28';
  let sketchSize = 5;

  let boardState = {
    paperTheme: 'grid', // 'white' | 'grid' | 'pink' | 'chalk'
    strokes: [],        // [{ id, role, tool, color, size, pts: [[x,y], ...] }]
    savedDoodles: [],   // [{ id, title, authorRole, authorName, createdAt, paperTheme, strokes }]
    updatedAt: 0
  };

  let activeLocalStroke = null;
  let pendingSketchPts = [];
  let lastSketchFlushAt = 0;
  let partnerCursor = { active: false, role: 'boy', x: 0, y: 0, expiresAt: 0 };

  function storageKey() {
    const code = bridge?.getRoomCode?.() || 'couple-home';
    return `couple_sketchpad_v1_${code}`;
  }

  function loadLocalSketchData() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey()) || 'null');
      if (raw && typeof raw === 'object') {
        boardState.paperTheme = raw.paperTheme || 'grid';
        boardState.strokes = Array.isArray(raw.strokes) ? raw.strokes : [];
        boardState.savedDoodles = Array.isArray(raw.savedDoodles) ? raw.savedDoodles : [];
        boardState.updatedAt = Number(raw.updatedAt || 0);
      } else {
        boardState = { paperTheme: 'grid', strokes: [], savedDoodles: [], updatedAt: 0 };
      }
    } catch (_) {
      boardState = { paperTheme: 'grid', strokes: [], savedDoodles: [], updatedAt: 0 };
    }
    updateSketchBadgeUI();
  }

  function saveLocalSketchData() {
    localStorage.setItem(storageKey(), JSON.stringify({
      paperTheme: boardState.paperTheme,
      strokes: boardState.strokes.slice(-220),
      savedDoodles: boardState.savedDoodles.slice(0, 12),
      updatedAt: boardState.updatedAt
    }));
    updateSketchBadgeUI();
  }

  function updateSketchBadgeUI() {
    const badge = document.getElementById('sketchpad-badge');
    if (!badge) return;
    const count = boardState.savedDoodles.length + (boardState.strokes.length > 0 ? 1 : 0);
    badge.textContent = String(boardState.savedDoodles.length || '●');
    badge.classList.toggle('hidden', count === 0);
  }

  function drawPaperBackground(targetCtx, w, h, theme) {
    targetCtx.save();
    if (theme === 'chalk') {
      targetCtx.fillStyle = '#152033';
      targetCtx.fillRect(0, 0, w, h);
      targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      targetCtx.lineWidth = 1;
      for (let x = 28; x < w; x += 28) {
        targetCtx.beginPath(); targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); targetCtx.stroke();
      }
      for (let y = 28; y < h; y += 28) {
        targetCtx.beginPath(); targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); targetCtx.stroke();
      }
    } else if (theme === 'pink') {
      targetCtx.fillStyle = '#fff3f6';
      targetCtx.fillRect(0, 0, w, h);
      targetCtx.fillStyle = 'rgba(255, 77, 109, 0.16)';
      for (let x = 22; x < w; x += 24) {
        for (let y = 22; y < h; y += 24) {
          targetCtx.beginPath();
          targetCtx.arc(x, y, 1.2, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }
    } else if (theme === 'grid') {
      targetCtx.fillStyle = '#fffdf7';
      targetCtx.fillRect(0, 0, w, h);
      targetCtx.strokeStyle = 'rgba(148, 163, 184, 0.20)';
      targetCtx.lineWidth = 1;
      for (let x = 24; x < w; x += 24) {
        targetCtx.beginPath(); targetCtx.moveTo(x, 0); targetCtx.lineTo(x, h); targetCtx.stroke();
      }
      for (let y = 24; y < h; y += 24) {
        targetCtx.beginPath(); targetCtx.moveTo(0, y); targetCtx.lineTo(w, y); targetCtx.stroke();
      }
    } else {
      targetCtx.fillStyle = '#ffffff';
      targetCtx.fillRect(0, 0, w, h);
    }
    targetCtx.restore();
  }

  function drawSingleSketchStroke(targetCtx, st) {
    const pts = st.pts;
    if (!pts || !pts.length) return;

    targetCtx.save();
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    if (st.tool === 'eraser') {
      targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.strokeStyle = 'rgba(0,0,0,1)';
      targetCtx.fillStyle = 'rgba(0,0,0,1)';
      targetCtx.lineWidth = (st.size || 8) * 2.4;
    } else if (st.tool === 'marker') {
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = 0.36;
      targetCtx.strokeStyle = st.color || '#facc15';
      targetCtx.fillStyle = st.color || '#facc15';
      targetCtx.lineWidth = (st.size || 6) * 2.3;
    } else {
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = 1;
      targetCtx.strokeStyle = st.color || '#191f28';
      targetCtx.fillStyle = st.color || '#191f28';
      targetCtx.lineWidth = st.size || 5;
    }

    if (pts.length === 1) {
      targetCtx.beginPath();
      targetCtx.arc(pts[0][0], pts[0][1], targetCtx.lineWidth * 0.5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
      return;
    }

    targetCtx.beginPath();
    targetCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      targetCtx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    targetCtx.lineTo(last[0], last[1]);
    targetCtx.stroke();
    targetCtx.restore();
  }

  function renderBoardToCanvas(targetCanvas, theme, strokes) {
    if (!targetCanvas) return;
    const tCtx = targetCanvas.getContext('2d');
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    const scaleX = w / SKETCH_W;
    const scaleY = h / SKETCH_H;

    inkCtx.clearRect(0, 0, SKETCH_W, SKETCH_H);
    strokes.forEach(st => drawSingleSketchStroke(inkCtx, st));

    tCtx.save();
    tCtx.setTransform(1, 0, 0, 1, 0, 0);
    tCtx.clearRect(0, 0, w, h);
    tCtx.scale(scaleX, scaleY);
    drawPaperBackground(tCtx, SKETCH_W, SKETCH_H, theme);
    tCtx.drawImage(inkLayer, 0, 0);
    tCtx.restore();
  }

  function redrawSketchpad() {
    if (!sketchCanvas) return;
    renderBoardToCanvas(sketchCanvas, boardState.paperTheme, boardState.strokes);

    document.querySelectorAll('[data-paper-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.paperTheme === boardState.paperTheme);
    });
    document.querySelectorAll('[data-sketch-tool]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sketchTool === sketchTool);
    });
  }

  function renderSavedDoodlesGallery() {
    const grid = document.getElementById('saved-doodles-grid');
    const countEl = document.getElementById('saved-doodles-count');
    if (countEl) countEl.textContent = `${boardState.savedDoodles.length}장 보관됨`;
    if (!grid) return;

    grid.textContent = '';
    if (!boardState.savedDoodles.length) {
      const empty = document.createElement('p');
      empty.className = 'helper-caption';
      empty.style.padding = '12px 4px';
      empty.textContent = '아직 앨범에 남긴 도화지 낙서가 없어요. 위에 그림이나 손글씨를 그리고 [📌 낙서 남기기]를 눌러보세요!';
      grid.appendChild(empty);
      return;
    }

    boardState.savedDoodles.forEach(item => {
      const card = document.createElement('div');
      card.className = 'saved-doodle-card';

      const thumb = document.createElement('canvas');
      thumb.width = 240;
      thumb.height = 144;
      thumb.className = 'saved-doodle-thumb';
      renderBoardToCanvas(thumb, item.paperTheme || 'white', item.strokes || []);
      thumb.title = '클릭하면 도화지로 불러옵니다';
      thumb.addEventListener('click', () => loadSavedDoodleToBoard(item));

      const meta = document.createElement('div');
      meta.className = 'saved-doodle-meta';
      const titleStrong = document.createElement('strong');
      titleStrong.textContent = item.title || '무제 낙서';
      const subSpan = document.createElement('span');
      const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
      subSpan.textContent = `by ${names[item.authorRole] || item.authorName || '연인'} · ${item.createdAt || ''}`;
      meta.append(titleStrong, subSpan);

      const actRow = document.createElement('div');
      actRow.className = 'saved-doodle-actions';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'text-chip-btn';
      loadBtn.textContent = '도화지에 열기';
      loadBtn.addEventListener('click', () => loadSavedDoodleToBoard(item));

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'text-chip-btn';
      dlBtn.textContent = '저장 ↓';
      dlBtn.addEventListener('click', () => downloadDoodleItemAsPng(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'del-mini-btn';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        boardState.savedDoodles = boardState.savedDoodles.filter(d => d.id !== item.id);
        boardState.updatedAt = Date.now();
        saveLocalSketchData();
        renderSavedDoodlesGallery();
        bridge?.sendPacket?.({ kind: 'sketch_gallery_sync', savedDoodles: boardState.savedDoodles, updatedAt: boardState.updatedAt });
        bridge?.syncMeta?.();
      });

      actRow.append(loadBtn, dlBtn, delBtn);
      card.append(thumb, meta, actRow);
      grid.appendChild(card);
    });
  }

  function loadSavedDoodleToBoard(item) {
    boardState.paperTheme = item.paperTheme || 'grid';
    boardState.strokes = JSON.parse(JSON.stringify(item.strokes || []));
    boardState.updatedAt = Date.now();
    saveLocalSketchData();
    redrawSketchpad();
    bridge?.sendPacket?.({
      kind: 'sketch_replace',
      paperTheme: boardState.paperTheme,
      strokes: boardState.strokes,
      updatedAt: boardState.updatedAt
    });
    bridge?.syncMeta?.();
    bridge?.playSfx?.('switch');
    bridge?.showToast?.(`🎨 [${item.title || '보관된 낙서'}]를 도화지에 불러왔어요!`);
  }

  function downloadDoodleItemAsPng(item) {
    const exp = document.createElement('canvas');
    exp.width = 1200;
    exp.height = 720;
    renderBoardToCanvas(exp, item.paperTheme || boardState.paperTheme, item.strokes || boardState.strokes);
    const a = document.createElement('a');
    a.href = exp.toDataURL('image/png');
    a.download = `couple-doodle-${Date.now()}.png`;
    a.click();
  }

  function getSketchCoords(e) {
    const rect = sketchCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * SKETCH_W;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * SKETCH_H;
    return [
      Math.max(0, Math.min(SKETCH_W, Math.round(x * 2) / 2)),
      Math.max(0, Math.min(SKETCH_H, Math.round(y * 2) / 2))
    ];
  }

  function flushPendingSketchPts(force = false) {
    if (!activeLocalStroke || !pendingSketchPts.length) return;
    const now = performance.now();
    if (!force && now - lastSketchFlushAt < 50) return;
    lastSketchFlushAt = now;
    const batch = pendingSketchPts.splice(0, pendingSketchPts.length);
    const tip = batch[batch.length - 1];
    bridge?.sendPacket?.({
      kind: 'sketch_pts',
      id: activeLocalStroke.id,
      role: activeLocalStroke.role,
      pts: batch,
      tip
    }, true);
  }

  function updatePartnerCursorDOM() {
    const curEl = document.getElementById('sketch-partner-cursor');
    if (!curEl || !sketchCanvas) return;
    if (!partnerCursor.active || Date.now() > partnerCursor.expiresAt) {
      curEl.classList.add('hidden');
      return;
    }
    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
    curEl.textContent = `✏️ ${names[partnerCursor.role] || '연인'}`;
    curEl.style.left = `${(partnerCursor.x / SKETCH_W) * 100}%`;
    curEl.style.top = `${(partnerCursor.y / SKETCH_H) * 100}%`;
    curEl.classList.remove('hidden');
  }

  function bindSketchpadEvents() {
    sketchCanvas = document.getElementById('sketchpad-canvas');
    if (!sketchCanvas) return;

    // Setup Retina internal resolution (1200x720 for ultra-crisp lines!)
    sketchCanvas.width = 1200;
    sketchCanvas.height = 720;
    sketchCtx = sketchCanvas.getContext('2d');

    sketchCanvas.addEventListener('pointerdown', e => {
      if (e.button === 2) return;
      e.preventDefault();
      const pt = getSketchCoords(e);
      const id = `sk_${bridge.getMyRole()}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const stroke = {
        id,
        role: bridge.getMyRole(),
        tool: sketchTool,
        color: sketchColor,
        size: sketchSize,
        pts: [pt]
      };
      boardState.strokes.push(stroke);
      if (boardState.strokes.length > 220) boardState.strokes.shift();
      activeLocalStroke = stroke;
      pendingSketchPts = [];
      lastSketchFlushAt = performance.now();

      try { sketchCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      redrawSketchpad();

      bridge?.sendPacket?.({
        kind: 'sketch_start',
        stroke: {
          id,
          role: stroke.role,
          tool: stroke.tool,
          color: stroke.color,
          size: stroke.size,
          pt
        }
      }, false);
    });

    sketchCanvas.addEventListener('pointermove', e => {
      if (!activeLocalStroke) return;
      e.preventDefault();
      const pt = getSketchCoords(e);
      const pts = activeLocalStroke.pts;
      const prev = pts[pts.length - 1];
      if (prev && Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 2.2) return;

      pts.push(pt);
      pendingSketchPts.push(pt);
      redrawSketchpad();
      flushPendingSketchPts(false);
    });

    const finishSketchStroke = e => {
      if (!activeLocalStroke) return;
      try { sketchCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      flushPendingSketchPts(true);
      activeLocalStroke = null;
      boardState.updatedAt = Date.now();
      saveLocalSketchData();
      bridge?.sendPacket?.({ kind: 'sketch_end', updatedAt: boardState.updatedAt }, false);
      bridge?.syncMeta?.();
    };
    sketchCanvas.addEventListener('pointerup', finishSketchStroke);
    sketchCanvas.addEventListener('pointercancel', finishSketchStroke);

    // Tool buttons
    document.querySelectorAll('[data-sketch-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        sketchTool = btn.dataset.sketchTool;
        redrawSketchpad();
        bridge?.playSfx?.('switch');
      });
    });

    // Color swatches + custom color input
    document.querySelectorAll('[data-sketch-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        sketchColor = btn.dataset.sketchColor;
        if (sketchTool === 'eraser') sketchTool = 'pen';
        document.querySelectorAll('[data-sketch-color]').forEach(b => b.classList.toggle('active', b === btn));
        redrawSketchpad();
        bridge?.playSfx?.('switch');
      });
    });

    document.getElementById('sketch-custom-color')?.addEventListener('input', e => {
      sketchColor = e.target.value;
      if (sketchTool === 'eraser') sketchTool = 'pen';
      document.querySelectorAll('[data-sketch-color]').forEach(b => b.classList.remove('active'));
      redrawSketchpad();
    });

    // Brush size pills
    document.querySelectorAll('[data-sketch-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        sketchSize = Number(btn.dataset.sketchSize) || 5;
        document.querySelectorAll('[data-sketch-size]').forEach(b => b.classList.toggle('active', b === btn));
        bridge?.playSfx?.('switch');
      });
    });

    // Paper background themes
    document.querySelectorAll('[data-paper-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        boardState.paperTheme = btn.dataset.paperTheme;
        // Auto-switch black ink to white ink if user picks dark chalkboard while using black ink
        if (boardState.paperTheme === 'chalk' && sketchColor === '#191f28') {
          sketchColor = '#ffffff';
          document.querySelectorAll('[data-sketch-color]').forEach(b => b.classList.toggle('active', b.dataset.sketchColor === '#ffffff'));
        } else if (boardState.paperTheme !== 'chalk' && sketchColor === '#ffffff') {
          sketchColor = '#191f28';
          document.querySelectorAll('[data-sketch-color]').forEach(b => b.classList.toggle('active', b.dataset.sketchColor === '#191f28'));
        }
        boardState.updatedAt = Date.now();
        saveLocalSketchData();
        redrawSketchpad();
        bridge?.sendPacket?.({ kind: 'sketch_paper', paperTheme: boardState.paperTheme, updatedAt: boardState.updatedAt });
        bridge?.syncMeta?.();
        bridge?.playSfx?.('switch');
      });
    });

    // Undo My Last Stroke
    document.getElementById('sketch-undo-btn')?.addEventListener('click', () => {
      const myRole = bridge?.getMyRole?.();
      let idx = -1;
      for (let i = boardState.strokes.length - 1; i >= 0; i--) {
        if (boardState.strokes[i].role === myRole) { idx = i; break; }
      }
      if (idx === -1 && boardState.strokes.length > 0) idx = boardState.strokes.length - 1;
      if (idx === -1) return;

      const removed = boardState.strokes.splice(idx, 1)[0];
      boardState.updatedAt = Date.now();
      saveLocalSketchData();
      redrawSketchpad();
      bridge?.sendPacket?.({ kind: 'sketch_undo', strokeId: removed.id, updatedAt: boardState.updatedAt });
      bridge?.syncMeta?.();
      bridge?.playSfx?.('switch');
    });

    // Clear Board
    document.getElementById('sketch-clear-btn')?.addEventListener('click', () => {
      if (!boardState.strokes.length) return;
      boardState.strokes = [];
      boardState.updatedAt = Date.now();
      saveLocalSketchData();
      redrawSketchpad();
      bridge?.sendPacket?.({ kind: 'sketch_replace', paperTheme: boardState.paperTheme, strokes: [], updatedAt: boardState.updatedAt });
      bridge?.syncMeta?.();
      bridge?.playSfx?.('switch');
      bridge?.showToast?.('새 도화지를 펼쳤어요!');
    });

    // Download PNG
    document.getElementById('sketch-download-btn')?.addEventListener('click', () => {
      downloadDoodleItemAsPng({ paperTheme: boardState.paperTheme, strokes: boardState.strokes });
      bridge?.showToast?.('💾 도화지 그림을 PNG 이미지로 저장했어요!');
    });

    // Leave Doodle in Album ("📌 낙서 남기기")
    document.getElementById('sketch-save-album-form')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!boardState.strokes.length) {
        bridge?.showToast?.('먼저 도화지에 그림이나 손글씨를 그려주세요!');
        return;
      }
      const inp = document.getElementById('sketch-caption-input');
      const myRole = bridge?.getMyRole?.() || 'girl';
      const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
      const now = new Date();
      const dateLbl = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const title = (inp?.value.trim()) || `${names[myRole]}의 도화지 낙서 ♥`;

      const entry = {
        id: `sd_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        title,
        authorRole: myRole,
        authorName: names[myRole],
        createdAt: dateLbl,
        paperTheme: boardState.paperTheme,
        strokes: JSON.parse(JSON.stringify(boardState.strokes))
      };

      boardState.savedDoodles.unshift(entry);
      if (boardState.savedDoodles.length > 12) boardState.savedDoodles.length = 12;
      boardState.updatedAt = Date.now();
      if (inp) inp.value = '';

      saveLocalSketchData();
      renderSavedDoodlesGallery();
      bridge?.playSfx?.('love');
      bridge?.showToast?.('📌 커플 도화지 보관함에 낙서를 남겼어요!');
      bridge?.onDoodleLeft?.(title);
      bridge?.sendPacket?.({
        kind: 'sketch_gallery_sync',
        savedDoodles: boardState.savedDoodles,
        newTitle: title,
        authorName: names[myRole],
        updatedAt: boardState.updatedAt
      });
      bridge?.syncMeta?.();
    });

    // Open buttons
    document.getElementById('open-sketchpad-side-btn')?.addEventListener('click', openSketchpad);
    document.getElementById('composer-sketchpad-btn')?.addEventListener('click', openSketchpad);
  }

  function openSketchpad() {
    if (screenPenActive) setScreenPenMode(false);
    const dlg = document.getElementById('sketchpad-dialog');
    if (!dlg) return;
    redrawSketchpad();
    renderSavedDoodlesGallery();
    if (!dlg.open) dlg.showModal();
  }

  // ==========================================================================
  // PUBLIC API
  // ==========================================================================
  window.CoupleDoodle = {
    init(bridgeConfig) {
      bridge = bridgeConfig;
      loadLocalSketchData();
      bindEphemeralEvents();
      bindSketchpadEvents();
    },

    onResize() {
      resizeEphemCanvas();
    },

    renderEphemeralFrame() {
      renderEphemeralFrame();
      if (partnerCursor.active && document.getElementById('sketchpad-dialog')?.open) {
        updatePartnerCursorDOM();
      }
    },

    isScreenPenActive() {
      return screenPenActive;
    },

    setScreenPenMode,
    openSketchpad,

    reloadForRoom() {
      clearAllEphemStrokes(false);
      loadLocalSketchData();
      if (document.getElementById('sketchpad-dialog')?.open) {
        redrawSketchpad();
        renderSavedDoodlesGallery();
      }
    },

    serializeMeta() {
      return {
        paperTheme: boardState.paperTheme,
        strokes: boardState.strokes.slice(-180),
        savedDoodles: boardState.savedDoodles.slice(0, 10),
        updatedAt: boardState.updatedAt
      };
    },

    applyRemoteMeta(meta) {
      if (!meta || typeof meta !== 'object') return;
      if ((meta.updatedAt || 0) <= boardState.updatedAt && boardState.updatedAt !== 0) return;
      boardState.paperTheme = meta.paperTheme || boardState.paperTheme;
      if (Array.isArray(meta.strokes)) boardState.strokes = meta.strokes;
      if (Array.isArray(meta.savedDoodles)) boardState.savedDoodles = meta.savedDoodles;
      boardState.updatedAt = meta.updatedAt || Date.now();
      saveLocalSketchData();
      if (document.getElementById('sketchpad-dialog')?.open) {
        redrawSketchpad();
        renderSavedDoodlesGallery();
      }
    },

    onPacket(pkt) {
      if (!pkt) return;

      // 1. Ephemeral Live Screen Pen Packets
      if (pkt.kind === 'ephem_start' && pkt.stroke) {
        const s = pkt.stroke;
        ephemStrokes.set(s.id, {
          id: s.id,
          role: s.role,
          color: s.color,
          width: s.width,
          glow: s.glow,
          pts: [s.pt],
          startedAt: Date.now(),
          finishedAt: 0
        });
      } else if (pkt.kind === 'ephem_pts' && pkt.id && Array.isArray(pkt.pts)) {
        const st = ephemStrokes.get(pkt.id);
        if (st) st.pts.push(...pkt.pts);
      } else if (pkt.kind === 'ephem_end' && pkt.id) {
        const st = ephemStrokes.get(pkt.id);
        if (st) st.finishedAt = Date.now();
      } else if (pkt.kind === 'ephem_clear') {
        ephemStrokes.clear();
      }

      // 2. Persistent Shared Sketchpad Packets
      else if (pkt.kind === 'sketch_start' && pkt.stroke) {
        const s = pkt.stroke;
        boardState.strokes.push({
          id: s.id,
          role: s.role,
          tool: s.tool,
          color: s.color,
          size: s.size,
          pts: [s.pt]
        });
        partnerCursor = { active: true, role: s.role, x: s.pt[0], y: s.pt[1], expiresAt: Date.now() + 2500 };
        if (document.getElementById('sketchpad-dialog')?.open) {
          redrawSketchpad();
          updatePartnerCursorDOM();
        }
      } else if (pkt.kind === 'sketch_pts' && pkt.id && Array.isArray(pkt.pts)) {
        const st = boardState.strokes.find(x => x.id === pkt.id);
        if (st) {
          st.pts.push(...pkt.pts);
          if (pkt.tip) {
            partnerCursor = { active: true, role: pkt.role || st.role, x: pkt.tip[0], y: pkt.tip[1], expiresAt: Date.now() + 2200 };
          }
          if (document.getElementById('sketchpad-dialog')?.open) {
            redrawSketchpad();
            updatePartnerCursorDOM();
          }
        }
      } else if (pkt.kind === 'sketch_end') {
        boardState.updatedAt = pkt.updatedAt || Date.now();
        saveLocalSketchData();
      } else if (pkt.kind === 'sketch_paper') {
        boardState.paperTheme = pkt.paperTheme || 'grid';
        boardState.updatedAt = pkt.updatedAt || Date.now();
        saveLocalSketchData();
        if (document.getElementById('sketchpad-dialog')?.open) redrawSketchpad();
      } else if (pkt.kind === 'sketch_undo' && pkt.strokeId) {
        boardState.strokes = boardState.strokes.filter(x => x.id !== pkt.strokeId);
        boardState.updatedAt = pkt.updatedAt || Date.now();
        saveLocalSketchData();
        if (document.getElementById('sketchpad-dialog')?.open) redrawSketchpad();
      } else if (pkt.kind === 'sketch_replace') {
        boardState.paperTheme = pkt.paperTheme || boardState.paperTheme;
        boardState.strokes = Array.isArray(pkt.strokes) ? pkt.strokes : [];
        boardState.updatedAt = pkt.updatedAt || Date.now();
        saveLocalSketchData();
        if (document.getElementById('sketchpad-dialog')?.open) redrawSketchpad();
      } else if (pkt.kind === 'sketch_gallery_sync' && Array.isArray(pkt.savedDoodles)) {
        boardState.savedDoodles = pkt.savedDoodles;
        boardState.updatedAt = pkt.updatedAt || Date.now();
        saveLocalSketchData();
        if (document.getElementById('sketchpad-dialog')?.open) renderSavedDoodlesGallery();
        if (pkt.newTitle) {
          bridge?.playSfx?.('love');
          bridge?.showToast?.(`🎨 ${pkt.authorName || '연인'}님이 커플 도화지에 새 낙서를 남겼어요: "${pkt.newTitle}"`);
        }
      }
    }
  };
})();
