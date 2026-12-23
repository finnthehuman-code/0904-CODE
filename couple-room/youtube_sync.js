/* ==========================================================================
   Couple Room Real-Time YouTube Watch Party Engine v19 (youtube_sync.js)
   - Official YouTube IFrame Player API + WebSocket (MQTT WSS) Timestamp Sync
   - Dual Display Engine:
     1) 🎬 True 3D Perspective In-World Screen Projection (CSS matrix3d Homography
        directly onto Rooftop Cinema Truss Screen & Home Room Isometric Wall TV!)
     2) 🪟 Freely Draggable & 8-Direction (4-Corner Diagonal + 4-Edge) 2D Resizable
        Floating Window (1:1 X/Y diagonal cursor tracking + double-click 16:9 snap!)
   ========================================================================== */

(() => {
  'use strict';

  const PRESETS = [
    { id: 'jfKfPfyJRdk', label: '☕ 로파이 라디오' },
    { id: '5yx6BWlEVcY', label: '🎷 재즈 카페' },
    { id: 'L_LUpnjgPso', label: '🔥 불멍 4K' },
    { id: 'HSOtku1j600', label: '🎹 지브리 피아노' },
    { id: 'tpiyEe_CqB4', label: '🐱 힐링 동물' }
  ];

  const SIZE_PRESETS = [
    { key: 'mini',   width: 264, height: 149, label: '미니 (264×149)',   btnText: '⤢ 미니',   hideControls: true },
    { key: 'normal', width: 400, height: 225, label: '기본 (400×225)',   btnText: '⤢ 기본',   hideControls: false },
    { key: 'wide',   width: 576, height: 324, label: '와이드 (576×324)', btnText: '⤢ 와이드', hideControls: false },
    { key: 'cinema', width: 768, height: 432, label: '시네마 (768×432)', btnText: '⤢ 시네마', hideControls: true }
  ];

  const STORAGE_KEY = 'couple_yt_panel_v19';
  const MIN_PANEL_W = 240;
  const MAX_PANEL_W = 1120;
  const MIN_VIDEO_H = 135;
  const MAX_VIDEO_H = 780;
  const PROJ_LOGICAL_W = 640;
  const PROJ_LOGICAL_H = 360;

  let bridge = null;
  let player = null;
  let apiReady = false;
  let apiLoading = false;
  let suppressOutboundUntil = 0;
  let isPanelOpen = false;
  let sizePresetIdx = 1;
  let controlsCollapsed = false;
  let projectedMode = false;
  let currentProjectableAvailable = false;
  let customVideoHeight = 225;
  let lastMatrixKey = '';

  const thumbCache = new Map();

  let roomYtState = {
    active: false,
    videoId: 'jfKfPfyJRdk',
    title: '☕ 로파이 라디오',
    playing: false,
    currentTime: 0,
    updatedAt: 0,
    updatedBy: '',
    projected: false
  };

  function loadPanelPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('couple_yt_panel_v13');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function savePanelPrefs(panel) {
    if (!panel || panel.classList.contains('is-screen-projected')) return;
    try {
      const rect = panel.getBoundingClientRect();
      const prefs = {
        width: Math.round(rect.width),
        videoHeight: Math.round(customVideoHeight),
        left: panel.style.left && panel.style.left !== 'auto' ? Math.round(rect.left) : null,
        top: panel.style.top && panel.style.top !== 'auto' ? Math.round(rect.top) : null,
        controlsCollapsed,
        sizePresetIdx
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function announceA11y(msg) {
    const live = document.getElementById('yt-a11y-live');
    if (!live) return;
    live.textContent = msg;
    setTimeout(() => {
      if (live.textContent === msg) live.textContent = '';
    }, 1200);
  }

  function getMaxAllowedWidth() {
    return Math.max(MIN_PANEL_W, Math.min(MAX_PANEL_W, window.innerWidth - 16));
  }

  function getMaxAllowedVideoHeight(chromeH = 86) {
    return Math.max(MIN_VIDEO_H, Math.min(MAX_VIDEO_H, window.innerHeight - chromeH - 16));
  }

  function applyVideoHeight(panel, heightPx) {
    const frame = document.getElementById('yt-video-frame') || panel?.querySelector('.yt-video-frame');
    const clampedH = Math.round(Math.max(MIN_VIDEO_H, Math.min(getMaxAllowedVideoHeight(), heightPx)));
    customVideoHeight = clampedH;
    if (panel) panel.style.setProperty('--yt-video-h', `${clampedH}px`);
    if (frame && !panel?.classList.contains('is-screen-projected')) {
      frame.style.height = `${clampedH}px`;
    }
    return clampedH;
  }

  function clampPanelToViewport() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel || panel.classList.contains('hidden') || panel.classList.contains('is-screen-projected')) return;

    const maxW = getMaxAllowedWidth();
    const curW = panel.offsetWidth || 400;
    if (curW > maxW) {
      panel.style.width = `${maxW}px`;
    }
    if (customVideoHeight > getMaxAllowedVideoHeight()) {
      applyVideoHeight(panel, getMaxAllowedVideoHeight());
    }

    if (panel.style.left && panel.style.left !== 'auto') {
      const rect = panel.getBoundingClientRect();
      const maxLeft = Math.max(6, window.innerWidth - rect.width - 6);
      const maxTop = Math.max(6, window.innerHeight - rect.height - 6);
      const clampedL = Math.max(6, Math.min(maxLeft, rect.left));
      const clampedT = Math.max(6, Math.min(maxTop, rect.top));
      panel.style.left = `${Math.round(clampedL)}px`;
      panel.style.top = `${Math.round(clampedT)}px`;
    }
  }

  function applyControlsCollapsed(collapsed, persist = true) {
    controlsCollapsed = Boolean(collapsed);
    const panel = document.getElementById('yt-watch-panel');
    const btn = document.getElementById('yt-toggle-controls-btn');
    if (panel) panel.classList.toggle('is-controls-collapsed', controlsCollapsed);
    if (btn) {
      btn.textContent = controlsCollapsed ? '🔍 링크' : '🔼 접기';
      btn.setAttribute('aria-expanded', controlsCollapsed ? 'false' : 'true');
      btn.title = controlsCollapsed ? '유튜브 링크 입력 및 추천 채널 펼치기' : '링크 입력창 접고 영상만 깔끔하게 보기';
    }
    if (persist && panel) savePanelPrefs(panel);
  }

  function applySizeAndPresetUI(widthPx, videoHeightPx, presetIndex = -1, persist = true) {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    const clampedW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), widthPx)));
    panel.classList.remove('is-pip');
    panel.style.width = `${clampedW}px`;
    const nextH = applyVideoHeight(panel, videoHeightPx || Math.round(clampedW * (9 / 16)));

    const sizeBtn = document.getElementById('yt-pip-toggle-btn');
    if (presetIndex >= 0 && SIZE_PRESETS[presetIndex]) {
      sizePresetIdx = presetIndex;
      if (sizeBtn) sizeBtn.textContent = SIZE_PRESETS[presetIndex].btnText;
    } else if (sizeBtn) {
      sizeBtn.textContent = `⤢ ${clampedW}×${nextH}`;
    }

    clampPanelToViewport();
    if (persist) savePanelPrefs(panel);
  }

  function restoreSavedPanelGeometry() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    const prefs = loadPanelPrefs();
    if (!prefs) {
      applySizeAndPresetUI(400, 225, 1, false);
      return;
    }

    if (typeof prefs.sizePresetIdx === 'number' && SIZE_PRESETS[prefs.sizePresetIdx]) {
      sizePresetIdx = prefs.sizePresetIdx;
    }
    if (typeof prefs.controlsCollapsed === 'boolean') {
      applyControlsCollapsed(prefs.controlsCollapsed, false);
    }
    const initW = (typeof prefs.width === 'number' && prefs.width >= MIN_PANEL_W) ? prefs.width : 400;
    const initH = (typeof prefs.videoHeight === 'number' && prefs.videoHeight >= MIN_VIDEO_H)
      ? prefs.videoHeight
      : Math.round(initW * (9 / 16));
    applySizeAndPresetUI(initW, initH, -1, false);

    if (typeof prefs.left === 'number' && typeof prefs.top === 'number') {
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.left = `${prefs.left}px`;
      panel.style.top = `${prefs.top}px`;
    }
  }

  // Exact 8-DOF 2D Projective Homography -> CSS matrix3d(16) mapping [0..w]x[0..h] onto [q0, q1, q2, q3]
  function computeQuadMatrix3d(w, h, q0, q1, q2, q3) {
    const x0 = q0.x, y0 = q0.y;
    const x1 = q1.x, y1 = q1.y;
    const x2 = q2.x, y2 = q2.y;
    const x3 = q3.x, y3 = q3.y;

    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-6) return '';

    const g = (dx3 * dy2 - dx2 * dy3) / det;
    const hp = (dx1 * dy3 - dx3 * dy1) / det;
    const a = x1 - x0 + g * x1;
    const b = x3 - x0 + hp * x3;
    const c = x0;
    const d = y1 - y0 + g * y1;
    const e = y3 - y0 + hp * y3;
    const f = y0;

    return `matrix3d(${(a / w).toFixed(7)}, ${(d / w).toFixed(7)}, 0, ${(g / w).toFixed(9)}, ` +
           `${(b / h).toFixed(7)}, ${(e / h).toFixed(7)}, 0, ${(hp / h).toFixed(9)}, ` +
           `0, 0, 1, 0, ` +
           `${c.toFixed(2)}, ${f.toFixed(2)}, 0, 1)`;
  }

  function setProjectedMode(enabled, showFeedback = false, broadcast = false) {
    const panel = document.getElementById('yt-watch-panel');
    const frame = document.getElementById('yt-video-frame') || panel?.querySelector('.yt-video-frame');
    projectedMode = Boolean(enabled);
    roomYtState.projected = projectedMode;
    lastMatrixKey = '';

    if (!projectedMode && panel) {
      panel.classList.remove('is-screen-projected');
      if (frame) {
        frame.style.transform = '';
        frame.style.width = '';
        frame.style.height = `${customVideoHeight}px`;
      }
      clampPanelToViewport();
    } else if (projectedMode) {
      // Collapse URL bar automatically when projecting onto big cinema screen so viewport stays ultra-clean!
      applyControlsCollapsed(true, false);
    }

    updatePanelUI();
    if (showFeedback) {
      bridge?.showToast?.(projectedMode
        ? '🎬 유튜브 영상을 공간 속 스크린에 직접 영사합니다! ([🪟 자유 창]으로 언제든 분리 가능)'
        : '🪟 자유 이동 창 모드 · 네 모서리를 대각선으로 드래그해 원하는 크기로 늘려보세요!');
    }
    if (broadcast) {
      bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState } });
      bridge?.syncMeta?.();
    }
    bridge?.onStateChanged?.(roomYtState);
  }

  function syncProjectedScreenQuad(quadScreenPts) {
    const panel = document.getElementById('yt-watch-panel');
    const frame = document.getElementById('yt-video-frame') || panel?.querySelector('.yt-video-frame');
    const canProjectNow = Boolean(quadScreenPts && quadScreenPts.length === 4);

    if (canProjectNow !== currentProjectableAvailable) {
      currentProjectableAvailable = canProjectNow;
      updatePanelUI();
    }

    if (!panel || !frame || !isPanelOpen) return;

    const activeProjection = Boolean(projectedMode && canProjectNow);
    if (!activeProjection) {
      if (panel.classList.contains('is-screen-projected')) {
        panel.classList.remove('is-screen-projected');
        frame.style.transform = '';
        frame.style.width = '';
        frame.style.height = `${customVideoHeight}px`;
        lastMatrixKey = '';
        clampPanelToViewport();
      }
      return;
    }

    if (!panel.classList.contains('is-screen-projected')) {
      panel.classList.add('is-screen-projected');
      frame.style.width = `${PROJ_LOGICAL_W}px`;
      frame.style.height = `${PROJ_LOGICAL_H}px`;
      lastMatrixKey = '';
    }

    const [q0, q1, q2, q3] = quadScreenPts;
    const key = `${q0.x.toFixed(1)},${q0.y.toFixed(1)}|${q1.x.toFixed(1)},${q1.y.toFixed(1)}|${q2.x.toFixed(1)},${q2.y.toFixed(1)}|${q3.x.toFixed(1)},${q3.y.toFixed(1)}`;
    if (key === lastMatrixKey) return;
    lastMatrixKey = key;

    const m3d = computeQuadMatrix3d(PROJ_LOGICAL_W, PROJ_LOGICAL_H, q0, q1, q2, q3);
    if (m3d) {
      frame.style.transform = m3d;
    }
  }

  function getThumbnailImage(videoId = roomYtState.videoId) {
    const vid = videoId || 'jfKfPfyJRdk';
    if (!thumbCache.has(vid) && typeof Image !== 'undefined') {
      const im = new Image();
      im.decoding = 'async';
      im.src = `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`;
      thumbCache.set(vid, im);
    }
    const img = thumbCache.get(vid);
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }

  function parseYouTubeVideoId(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    try {
      const u = new URL(s.startsWith('http') ? s : `https://${s}`);
      if (u.hostname.includes('youtu.be')) {
        const seg = u.pathname.split('/').filter(Boolean)[0] || '';
        if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
      }
      const vParam = u.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const parts = u.pathname.split('/').filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        if (['embed', 'shorts', 'live', 'v'].includes(parts[i]) && parts[i + 1]) {
          const cand = parts[i + 1].slice(0, 11);
          if (/^[a-zA-Z0-9_-]{11}$/.test(cand)) return cand;
        }
      }
    } catch (_) {}

    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function loadYouTubeIframeAPI() {
    if (window.YT && window.YT.Player) {
      apiReady = true;
      ensurePlayerMounted();
      return;
    }
    if (apiLoading) return;
    apiLoading = true;

    const prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCb === 'function') prevCb();
      apiReady = true;
      ensurePlayerMounted();
    };

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }

  function setErrorNotice(code) {
    const errBox = document.getElementById('yt-error-overlay');
    const errLink = document.getElementById('yt-error-open-link');
    if (!errBox) return;
    if (!code) {
      errBox.classList.add('hidden');
      return;
    }
    if (errLink) {
      errLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(roomYtState.videoId)}`;
    }
    errBox.classList.remove('hidden');
  }

  function ensurePlayerMounted() {
    if (!apiReady || player || !document.getElementById('yt-player-mount')) return;

    player = new window.YT.Player('yt-player-mount', {
      width: '100%',
      height: '100%',
      videoId: roomYtState.videoId || 'jfKfPfyJRdk',
      playerVars: {
        autoplay: 0,
        playsinline: 1,
        rel: 0,
        modestbranding: 1,
        origin: window.location.origin && window.location.origin !== 'null' ? window.location.origin : undefined
      },
      events: {
        onReady: () => {
          const iframe = player?.getIframe?.();
          if (iframe && !iframe.getAttribute('title')) {
            iframe.setAttribute('title', '유튜브 실시간 같이 보기 플레이어');
          }
          setErrorNotice(null);
          applyRoomStateToPlayer(true);
        },
        onStateChange: e => {
          if (Date.now() < suppressOutboundUntil) return;
          const st = e.data;
          if (st === window.YT.PlayerState.PLAYING) {
            setErrorNotice(null);
            broadcastLocalPlayerState(true);
          } else if (st === window.YT.PlayerState.PAUSED) {
            broadcastLocalPlayerState(false);
          }
        },
        onError: e => {
          if ([100, 101, 150, 153].includes(Number(e.data))) {
            setErrorNotice(e.data);
          }
        }
      }
    });
  }

  function getEstimatedRemoteTime() {
    let t = Number(roomYtState.currentTime) || 0;
    if (roomYtState.playing && roomYtState.updatedAt > 0) {
      const elapsedSec = Math.max(0, (Date.now() - roomYtState.updatedAt) / 1000);
      if (elapsedSec < 3600) t += elapsedSec;
    }
    return Math.max(0, t);
  }

  function applyRoomStateToPlayer(forceSeek = false) {
    getThumbnailImage(roomYtState.videoId);
    updatePanelUI();
    if (!player || typeof player.loadVideoById !== 'function') return;

    suppressOutboundUntil = Date.now() + 1150;
    const curData = typeof player.getVideoData === 'function' ? player.getVideoData() : null;
    const loadedId = curData?.video_id || '';
    const targetTime = getEstimatedRemoteTime();

    if (loadedId !== roomYtState.videoId) {
      setErrorNotice(null);
      if (roomYtState.playing) {
        player.loadVideoById({ videoId: roomYtState.videoId, startSeconds: targetTime });
      } else {
        player.cueVideoById({ videoId: roomYtState.videoId, startSeconds: targetTime });
      }
      return;
    }

    const localTime = typeof player.getCurrentTime === 'function' ? (player.getCurrentTime() || 0) : 0;
    if (forceSeek || Math.abs(localTime - targetTime) > 1.8) {
      try { player.seekTo(targetTime, true); } catch (_) {}
    }

    const pState = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
    if (roomYtState.playing && pState !== window.YT.PlayerState.PLAYING) {
      try { player.playVideo(); } catch (_) {}
    } else if (!roomYtState.playing && pState === window.YT.PlayerState.PLAYING) {
      try { player.pauseVideo(); } catch (_) {}
    }
  }

  function broadcastLocalPlayerState(playingOverride = null) {
    if (!player) return;
    const curTime = typeof player.getCurrentTime === 'function' ? (player.getCurrentTime() || 0) : 0;
    const vData = typeof player.getVideoData === 'function' ? player.getVideoData() : null;
    const isPl = playingOverride !== null
      ? Boolean(playingOverride)
      : (typeof player.getPlayerState === 'function' && player.getPlayerState() === window.YT.PlayerState.PLAYING);

    roomYtState.active = true;
    roomYtState.playing = isPl;
    roomYtState.currentTime = Number(curTime.toFixed(2));
    roomYtState.updatedAt = Date.now();
    if (vData?.title) roomYtState.title = vData.title;
    roomYtState.updatedBy = bridge?.getMyName?.() || '';
    roomYtState.projected = projectedMode;

    updatePanelUI();
    bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState } });
    bridge?.syncMeta?.();
    bridge?.onStateChanged?.(roomYtState);
  }

  function selectVideo(videoId, label = '') {
    if (!videoId) return;
    setErrorNotice(null);
    getThumbnailImage(videoId);
    roomYtState = {
      active: true,
      videoId,
      title: label || 'YouTube 같이 보기',
      playing: true,
      currentTime: 0,
      updatedAt: Date.now(),
      updatedBy: bridge?.getMyName?.() || '',
      projected: projectedMode
    };
    openPanel();
    if (player && typeof player.loadVideoById === 'function') {
      suppressOutboundUntil = Date.now() + 1100;
      player.loadVideoById({ videoId, startSeconds: 0 });
    }
    updatePanelUI();
    bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
    bridge?.syncMeta?.();
    bridge?.onStateChanged?.(roomYtState);
  }

  function updatePanelUI() {
    const statusEl = document.getElementById('yt-sync-status-label');
    if (statusEl) {
      statusEl.textContent = roomYtState.playing
        ? `🟢 ${projectedMode && currentProjectableAvailable ? '스크린 상영' : '동시 재생'}`
        : '⏸ 대기';
    }
    document.querySelectorAll('[data-yt-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ytPreset === roomYtState.videoId);
    });
    const dot = document.getElementById('yt-playing-dot');
    if (dot) dot.classList.toggle('hidden', !(roomYtState.active && roomYtState.playing));

    const projBtn = document.getElementById('yt-project-toggle-btn');
    if (projBtn) {
      projBtn.classList.toggle('hidden', !currentProjectableAvailable);
      const activeProj = projectedMode && currentProjectableAvailable;
      projBtn.classList.toggle('is-active-proj', activeProj);
      projBtn.setAttribute('aria-pressed', activeProj ? 'true' : 'false');
      projBtn.textContent = activeProj ? '🪟 자유 창' : '🎬 스크린 영사';
      projBtn.title = activeProj
        ? '스크린에서 분리하여 대각선으로 크기 조절이 가능한 자유 창으로 보기'
        : '현재 공간의 대형 스크린 / 벽걸이 TV 화면 안에 직접 유튜브 띄우기!';
    }

    const sizeBtn = document.getElementById('yt-pip-toggle-btn');
    if (sizeBtn) {
      sizeBtn.classList.toggle('hidden', Boolean(projectedMode && currentProjectableAvailable));
    }
  }

  function openPanel(opts = {}) {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    const wasOpen = isPanelOpen;
    isPanelOpen = true;
    roomYtState.active = true;
    getThumbnailImage(roomYtState.videoId);

    const venue = bridge?.getCurrentVenue?.() || 'home';
    if (typeof opts.projectToScreen === 'boolean') {
      projectedMode = opts.projectToScreen;
    } else if (venue === 'cinema' && opts.fromCinema !== false && !wasOpen) {
      projectedMode = true;
    }
    if (opts.autoProjectInCinema && venue === 'cinema') {
      projectedMode = true;
    }
    roomYtState.projected = projectedMode;

    panel.classList.remove('hidden');
    if (projectedMode && (venue === 'cinema' || venue === 'home')) {
      applyControlsCollapsed(Boolean(opts.collapseControls ?? false), false);
    } else {
      clampPanelToViewport();
    }
    loadYouTubeIframeAPI();
    ensurePlayerMounted();
    updatePanelUI();
    bridge?.onStateChanged?.(roomYtState);
  }

  function closePanel(stopForRoom = false) {
    const panel = document.getElementById('yt-watch-panel');
    const frame = document.getElementById('yt-video-frame') || panel?.querySelector('.yt-video-frame');
    if (panel) {
      panel.classList.add('hidden');
      panel.classList.remove('is-screen-projected');
    }
    if (frame) {
      frame.style.transform = '';
      frame.style.width = '';
      frame.style.height = `${customVideoHeight}px`;
    }
    lastMatrixKey = '';
    isPanelOpen = false;
    if (player && typeof player.pauseVideo === 'function') {
      suppressOutboundUntil = Date.now() + 900;
      try { player.pauseVideo(); } catch (_) {}
    }
    if (stopForRoom) {
      roomYtState.active = false;
      roomYtState.playing = false;
      roomYtState.updatedAt = Date.now();
      bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState } });
      bridge?.syncMeta?.();
    }
    updatePanelUI();
    bridge?.onStateChanged?.(roomYtState);
  }

  function movePanelTo(panel, left, top) {
    const isProj = panel.classList.contains('is-screen-projected');
    const targetBox = isProj ? (panel.querySelector('.yt-remote-shell') || panel) : panel;
    const bw = targetBox.offsetWidth || 340;
    const bh = targetBox.offsetHeight || 48;
    const maxLeft = Math.max(6, window.innerWidth - bw - 6);
    const maxTop = Math.max(6, window.innerHeight - bh - 6);
    const clampedL = Math.round(Math.max(6, Math.min(left, maxLeft)));
    const clampedT = Math.round(Math.max(6, Math.min(top, maxTop)));
    if (isProj) {
      panel.style.setProperty('--yt-remote-right', 'auto');
      panel.style.setProperty('--yt-remote-left', `${clampedL}px`);
      panel.style.setProperty('--yt-remote-top', `${clampedT}px`);
    } else {
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.left = `${clampedL}px`;
      panel.style.top = `${clampedT}px`;
    }
  }

  function setupDraggableAndResizablePanel() {
    const panel = document.getElementById('yt-watch-panel');
    const handle = document.getElementById('yt-drag-handle');
    const gripBtn = document.getElementById('yt-grip-move-btn');
    if (!panel || !handle) return;

    // 1. Modern Web Guidance Compliant Header Dragging (pointer offset + capture + keyboard arrows)
    let offsetX = 0, offsetY = 0;

    handle.addEventListener('pointerdown', event => {
      const control = event.target.closest('button, input, select, textarea, a');
      if (event.button !== 0 || (control && control !== gripBtn)) return;

      const dragBox = panel.classList.contains('is-screen-projected')
        ? (panel.querySelector('.yt-remote-shell') || panel)
        : panel;
      const rect = dragBox.getBoundingClientRect();
      offsetX = event.clientX - rect.left;
      offsetY = event.clientY - rect.top;
      movePanelTo(panel, rect.left, rect.top);
      panel.classList.add('is-interacting');
      handle.classList.add('dragging');
      try { handle.setPointerCapture(event.pointerId); } catch (_) {}
    });

    handle.addEventListener('pointermove', event => {
      if (!handle.hasPointerCapture?.(event.pointerId)) return;
      movePanelTo(panel, event.clientX - offsetX, event.clientY - offsetY);
    });

    const endHeaderDrag = () => {
      if (!handle.classList.contains('dragging')) return;
      handle.classList.remove('dragging');
      panel.classList.remove('is-interacting');
      savePanelPrefs(panel);
    };
    handle.addEventListener('lostpointercapture', endHeaderDrag);
    handle.addEventListener('pointerup', endHeaderDrag);
    handle.addEventListener('pointercancel', endHeaderDrag);

    gripBtn?.addEventListener('keydown', e => {
      const step = e.shiftKey ? 40 : 18;
      let dx = 0, dy = 0, dirName = '';
      if (e.key === 'ArrowLeft')  { dx = -step; dirName = '왼쪽'; }
      if (e.key === 'ArrowRight') { dx = step;  dirName = '오른쪽'; }
      if (e.key === 'ArrowUp')    { dy = -step; dirName = '위쪽'; }
      if (e.key === 'ArrowDown')  { dy = step;  dirName = '아래쪽'; }
      if (!dx && !dy) return;
      e.preventDefault();
      const dragBox = panel.classList.contains('is-screen-projected')
        ? (panel.querySelector('.yt-remote-shell') || panel)
        : panel;
      const rect = dragBox.getBoundingClientRect();
      movePanelTo(panel, rect.left + dx, rect.top + dy);
      savePanelPrefs(panel);
      announceA11y(`유튜브 창을 ${dirName}으로 이동했습니다.`);
    });

    // 2. Full 8-Direction Free Resize Handles (4 Diagonal Corners: nw, ne, sw, se + 4 Edges: n, s, e, w)
    document.querySelectorAll('[data-yt-resize]').forEach(resizer => {
      let startX = 0, startY = 0, startW = 400, startVideoH = 225, chromeH = 48;
      let anchorRight = 0, anchorBottom = 0, startLeft = 0, startTop = 0;
      const dir = resizer.dataset.ytResize;

      resizer.addEventListener('pointerdown', e => {
        if (e.button !== 0 || panel.classList.contains('is-screen-projected')) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = panel.getBoundingClientRect();
        const frame = document.getElementById('yt-video-frame') || panel.querySelector('.yt-video-frame');
        const fRect = frame ? frame.getBoundingClientRect() : { height: customVideoHeight };

        startX = e.clientX;
        startY = e.clientY;
        startW = rect.width;
        startVideoH = fRect.height || customVideoHeight;
        chromeH = Math.max(36, rect.height - startVideoH);
        startLeft = rect.left;
        startTop = rect.top;
        anchorRight = rect.right;
        anchorBottom = rect.bottom;

        movePanelTo(panel, startLeft, startTop);
        panel.classList.add('is-interacting');
        try { resizer.setPointerCapture(e.pointerId); } catch (_) {}
      });

      resizer.addEventListener('pointermove', e => {
        if (!resizer.hasPointerCapture?.(e.pointerId)) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let nextW = startW;
        let nextLeft = startLeft;
        let nextVideoH = startVideoH;
        let nextTop = startTop;

        // Horizontal axis (East / West components of diagonal or edge drag)
        if (dir.includes('e')) {
          const maxRightW = window.innerWidth - startLeft - 6;
          nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxRightW, startW + dx)));
        } else if (dir.includes('w')) {
          const maxLeftW = anchorRight - 6;
          nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxLeftW, startW - dx)));
          nextLeft = Math.round(anchorRight - nextW);
        }

        // Vertical axis (South / North components of diagonal or edge drag)
        if (dir.includes('s')) {
          const maxBottomVideoH = window.innerHeight - startTop - chromeH - 6;
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(MAX_VIDEO_H, maxBottomVideoH, startVideoH + dy)));
        } else if (dir.includes('n')) {
          const maxTopVideoH = anchorBottom - chromeH - 6;
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(MAX_VIDEO_H, maxTopVideoH, startVideoH - dy)));
          nextTop = Math.round(anchorBottom - chromeH - nextVideoH);
        }

        // Optional Shift-key 16:9 aspect lock during diagonal corner drag
        if (e.shiftKey && dir.length === 2) {
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(getMaxAllowedVideoHeight(chromeH), nextW * (9 / 16))));
          if (dir.includes('n')) nextTop = Math.round(anchorBottom - chromeH - nextVideoH);
        }

        panel.style.width = `${nextW}px`;
        panel.style.left = `${nextLeft}px`;
        panel.style.top = `${nextTop}px`;
        applyVideoHeight(panel, nextVideoH);

        const sizeBtn = document.getElementById('yt-pip-toggle-btn');
        if (sizeBtn) sizeBtn.textContent = `⤢ ${nextW}×${nextVideoH}`;
      });

      // Double-click any corner handle to snap cleanly to 16:9 widescreen!
      resizer.addEventListener('dblclick', e => {
        if (panel.classList.contains('is-screen-projected')) return;
        e.preventDefault();
        e.stopPropagation();
        const curW = panel.offsetWidth || 400;
        const h16x9 = Math.round(curW * (9 / 16));
        applySizeAndPresetUI(curW, h16x9, -1, true);
        bridge?.showToast?.('📐 유튜브 창을 16:9 와이드 비율로 맞췄어요!');
      });

      const finishResize = () => {
        if (!panel.classList.contains('is-interacting')) return;
        panel.classList.remove('is-interacting');
        clampPanelToViewport();
        savePanelPrefs(panel);
      };
      resizer.addEventListener('lostpointercapture', finishResize);
      resizer.addEventListener('pointerup', finishResize);
      resizer.addEventListener('pointercancel', finishResize);
    });

    window.addEventListener('resize', clampPanelToViewport);
  }

  window.CoupleYouTube = {
    PRESETS,
    init(bridgeConfig) {
      bridge = bridgeConfig;
      getThumbnailImage(roomYtState.videoId);

      const presetWrap = document.getElementById('yt-preset-chips');
      if (presetWrap) {
        presetWrap.textContent = '';
        PRESETS.forEach(p => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'quick-chip';
          btn.dataset.ytPreset = p.id;
          btn.textContent = p.label;
          btn.addEventListener('click', () => selectVideo(p.id, p.label));
          presetWrap.appendChild(btn);
        });
      }

      document.getElementById('yt-url-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('yt-url-input');
        const raw = inp?.value.trim() || '';
        const vid = parseYouTubeVideoId(raw);
        if (!vid) {
          bridge?.showToast?.('유효한 유튜브 링크(watch?v= 또는 youtu.be/)를 붙여넣어 주세요!');
          return;
        }
        if (inp) inp.value = '';
        selectVideo(vid, '유튜브 공유 영상');
      });

      document.getElementById('yt-project-toggle-btn')?.addEventListener('click', () => {
        setProjectedMode(!projectedMode, true, true);
      });

      document.getElementById('yt-resync-btn')?.addEventListener('click', () => {
        broadcastLocalPlayerState(null);
        roomYtState.active = true;
        bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
        bridge?.showToast?.('📺 연인 화면과 유튜브 재생 위치·창을 동기화했어요!');
      });

      document.getElementById('yt-invite-partner-btn')?.addEventListener('click', () => {
        roomYtState.active = true;
        bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
        bridge?.showToast?.('📺 연인 화면에도 유튜브 영상을 띄웠어요!');
      });

      document.getElementById('yt-toggle-controls-btn')?.addEventListener('click', () => {
        applyControlsCollapsed(!controlsCollapsed, true);
      });

      document.getElementById('yt-pip-toggle-btn')?.addEventListener('click', () => {
        if (projectedMode && currentProjectableAvailable) {
          setProjectedMode(false, true, false);
          return;
        }
        const nextIdx = (sizePresetIdx + 1) % SIZE_PRESETS.length;
        const preset = SIZE_PRESETS[nextIdx];
        applyControlsCollapsed(preset.hideControls, false);
        applySizeAndPresetUI(preset.width, preset.height, nextIdx, true);
        bridge?.showToast?.(`📺 유튜브 창: ${preset.label} (네 모서리 대각선 드래그로 자유 조절!)`);
      });

      document.getElementById('yt-close-btn')?.addEventListener('click', () => {
        closePanel(true);
      });

      restoreSavedPanelGeometry();
      setupDraggableAndResizablePanel();
      updatePanelUI();
    },

    open: openPanel,
    close: closePanel,
    setProjectedMode,
    syncProjectedScreenQuad,
    getThumbnailImage,
    toggle(opts = {}) {
      if (isPanelOpen) closePanel(false);
      else openPanel(opts);
    },
    isActive() {
      return Boolean(roomYtState.active && (isPanelOpen || roomYtState.playing));
    },
    isProjected() {
      return Boolean(isPanelOpen && projectedMode && currentProjectableAvailable);
    },
    getSnapshot() {
      return {
        ...roomYtState,
        isPanelOpen,
        projected: Boolean(isPanelOpen && projectedMode && currentProjectableAvailable),
        estimatedTime: getEstimatedRemoteTime()
      };
    },
    serializeMeta() {
      return { ...roomYtState };
    },
    applyRemoteMeta(meta) {
      if (!meta || !meta.videoId) return;
      if ((meta.updatedAt || 0) <= (roomYtState.updatedAt || 0) && roomYtState.updatedAt !== 0) return;
      roomYtState = { ...roomYtState, ...meta };
      if (typeof meta.projected === 'boolean') projectedMode = meta.projected;
      getThumbnailImage(roomYtState.videoId);
      updatePanelUI();
      if (isPanelOpen) applyRoomStateToPlayer(false);
      bridge?.onStateChanged?.(roomYtState);
    },
    onPacket(pkt) {
      if (!pkt || pkt.kind !== 'yt_sync' || !pkt.state) return;
      roomYtState = { ...roomYtState, ...pkt.state };
      if (typeof pkt.state.projected === 'boolean') projectedMode = pkt.state.projected;
      getThumbnailImage(roomYtState.videoId);
      if (!roomYtState.active) {
        if (isPanelOpen) closePanel(false);
        return;
      }
      if (pkt.invite && !isPanelOpen) {
        openPanel({ projectToScreen: projectedMode });
        bridge?.showToast?.(`📺 ${roomYtState.updatedBy || '연인'}님이 유튜브 영상을 함께 틀었어요!`);
      }
      if (isPanelOpen) {
        applyRoomStateToPlayer(true);
      } else {
        updatePanelUI();
      }
      bridge?.onStateChanged?.(roomYtState);
    }
  };
})();
