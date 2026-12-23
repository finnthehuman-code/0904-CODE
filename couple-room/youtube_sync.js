/* ==========================================================================
   Couple Room Real-Time YouTube Watch Party Engine v20 (youtube_sync.js)
   - Official YouTube IFrame Player API + WebSocket (MQTT WSS) Timestamp Sync
   - Simultaneous Dual-Screen Engine:
     1) 🪟 Always-Visible Floating Window (#yt-watch-panel):
        - Plays primary audio & interactive controls
        - 8-Direction (4-Corner Diagonal + 4-Edge) 1:1 Free Drag-Resize
        - 1-Click Foldable Mini-Pill Mode (➖ 접기 ↔ ▢ 펼치기, double-click header
          to fold/unfold while keeping audio & 3D world screen playing!)
     2) 🎬 Simultaneous Live 3D In-World Screen Sync (#yt-world-screen-stage):
        - Muted borderless companion YT.Player mapped via exact 8-DOF 2D
          projective homography (CSS matrix3d) directly onto the Rooftop Cinema
          Giant Screen & Home Room Isometric Wall TV simultaneously!
   - Broken Lofi stream (jfKfPfyJRdk) removed & auto-healed to verified embeds
   ========================================================================== */

(() => {
  'use strict';

  const DEFAULT_VIDEO_ID = '5yx6BWlEVcY';
  const DEFAULT_VIDEO_TITLE = '🎷 재즈 카페';
  const BROKEN_VIDEO_IDS = new Set(['jfKfPfyJRdk']);

  // All 5 presets verified HTTP 200 + playabilityStatus=OK + playableInEmbed=true
  const PRESETS = [
    { id: '5yx6BWlEVcY', label: '🎷 재즈 카페' },
    { id: 'HSOtku1j600', label: '🎹 감성 피아노' },
    { id: 'L_LUpnjgPso', label: '🔥 불멍 4K' },
    { id: 'mPZkdNFkNps', label: '🌧️ 창밖 빗소리' },
    { id: 'tpiyEe_CqB4', label: '🐱 힐링 동물' }
  ];

  const SIZE_PRESETS = [
    { key: 'mini',   width: 280, height: 158, label: '미니 (280×158)',   btnText: '⤢ 미니',   hideControls: true },
    { key: 'normal', width: 400, height: 225, label: '기본 (400×225)',   btnText: '⤢ 기본',   hideControls: false },
    { key: 'wide',   width: 576, height: 324, label: '와이드 (576×324)', btnText: '⤢ 와이드', hideControls: false },
    { key: 'cinema', width: 768, height: 432, label: '시네마 (768×432)', btnText: '⤢ 시네마', hideControls: true }
  ];

  const STORAGE_KEY = 'couple_yt_panel_v20';
  const MIN_PANEL_W = 240;
  const MAX_PANEL_W = 1120;
  const MIN_VIDEO_H = 135;
  const MAX_VIDEO_H = 780;
  const PROJ_LOGICAL_W = 640;
  const PROJ_LOGICAL_H = 360;

  let bridge = null;
  let player = null;
  let playerReady = false;
  let worldPlayer = null;
  let worldPlayerReady = false;
  let worldStageVisible = false;

  let apiReady = false;
  let apiLoading = false;
  let suppressOutboundUntil = 0;
  let isPanelOpen = false;
  let windowFolded = false;
  let controlsCollapsed = false;
  let screenSyncEnabled = true;
  let currentProjectableAvailable = false;
  let sizePresetIdx = 1;
  let savedExpandedWidth = 400;
  let customVideoHeight = 225;
  let lastMatrixKey = '';
  let driftSyncTimer = null;

  const thumbCache = new Map();

  let roomYtState = {
    active: false,
    videoId: DEFAULT_VIDEO_ID,
    title: DEFAULT_VIDEO_TITLE,
    playing: false,
    currentTime: 0,
    updatedAt: 0,
    updatedBy: ''
  };

  function sanitizeVideoId(vid) {
    const clean = String(vid || '').trim();
    if (!clean || BROKEN_VIDEO_IDS.has(clean)) return DEFAULT_VIDEO_ID;
    return clean;
  }

  function sanitizeTitle(vid, title) {
    if (!vid || BROKEN_VIDEO_IDS.has(vid) || title === '☕ 로파이 라디오') {
      return DEFAULT_VIDEO_TITLE;
    }
    return title || 'YouTube 같이 보기';
  }

  function loadPanelPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('couple_yt_panel_v19');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function savePanelPrefs(panel) {
    if (!panel) return;
    try {
      const rect = panel.getBoundingClientRect();
      const prefs = {
        width: Math.round(windowFolded ? savedExpandedWidth : (rect.width || savedExpandedWidth)),
        videoHeight: Math.round(customVideoHeight),
        left: panel.style.left && panel.style.left !== 'auto' ? Math.round(rect.left) : null,
        top: panel.style.top && panel.style.top !== 'auto' ? Math.round(rect.top) : null,
        controlsCollapsed,
        screenSyncEnabled,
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
    if (frame && !windowFolded) {
      frame.style.height = `${clampedH}px`;
    }
    return clampedH;
  }

  function clampPanelToViewport() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel || panel.classList.contains('hidden')) return;

    if (!windowFolded) {
      const maxW = getMaxAllowedWidth();
      const curW = panel.offsetWidth || savedExpandedWidth || 400;
      if (curW > maxW) {
        savedExpandedWidth = maxW;
        panel.style.width = `${maxW}px`;
      }
      if (customVideoHeight > getMaxAllowedVideoHeight()) {
        applyVideoHeight(panel, getMaxAllowedVideoHeight());
      }
    }

    if (panel.style.left && panel.style.left !== 'auto') {
      const rect = panel.getBoundingClientRect();
      const bw = rect.width || (windowFolded ? 276 : savedExpandedWidth);
      const bh = rect.height || 46;
      const maxLeft = Math.max(6, window.innerWidth - bw - 6);
      const maxTop = Math.max(6, window.innerHeight - bh - 6);
      const clampedL = Math.max(6, Math.min(maxLeft, rect.left));
      const clampedT = Math.max(6, Math.min(maxTop, rect.top));
      panel.style.left = `${Math.round(clampedL)}px`;
      panel.style.top = `${Math.round(clampedT)}px`;
    }
  }

  function applyWindowFolded(folded, showFeedback = false) {
    const panel = document.getElementById('yt-watch-panel');
    const frame = document.getElementById('yt-video-frame') || panel?.querySelector('.yt-video-frame');
    if (!panel) return;

    if (folded && !windowFolded) {
      savedExpandedWidth = Math.max(MIN_PANEL_W, Math.round(panel.offsetWidth || savedExpandedWidth || 400));
    }

    windowFolded = Boolean(folded);
    panel.classList.toggle('is-window-folded', windowFolded);

    if (!windowFolded) {
      const restoreW = Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), savedExpandedWidth || 400));
      panel.style.width = `${restoreW}px`;
      if (frame) frame.style.height = `${customVideoHeight}px`;
    }

    clampPanelToViewport();
    updatePanelUI();
    if (showFeedback) {
      bridge?.showToast?.(windowFolded
        ? (currentProjectableAvailable && screenSyncEnabled
            ? '➖ 유튜브 창을 접어두었어요 · 공간 속 스크린 영상과 소리는 계속 재생됩니다!'
            : '➖ 유튜브 창을 미니 바 형태로 접어두었어요 · [▢ 펼치기]로 언제든 다시 열 수 있어요!')
        : '▢ 유튜브 창을 다시 펼쳤어요!');
    }
  }

  function applyControlsCollapsed(collapsed, persist = true) {
    controlsCollapsed = Boolean(collapsed);
    const panel = document.getElementById('yt-watch-panel');
    const btn = document.getElementById('yt-toggle-controls-btn');
    if (panel) panel.classList.toggle('is-controls-collapsed', controlsCollapsed);
    if (btn) {
      btn.textContent = controlsCollapsed ? '🔍 링크' : '🔼 링크접기';
      btn.setAttribute('aria-expanded', controlsCollapsed ? 'false' : 'true');
      btn.title = controlsCollapsed ? '유튜브 링크 입력창 및 추천 채널 펼치기' : '링크 입력창만 접고 영상 화면 깔끔하게 보기';
    }
    if (persist && panel) savePanelPrefs(panel);
  }

  function applySizeAndPresetUI(widthPx, videoHeightPx, presetIndex = -1, persist = true) {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    if (windowFolded) applyWindowFolded(false, false);

    const clampedW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), widthPx)));
    savedExpandedWidth = clampedW;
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
    if (typeof prefs.screenSyncEnabled === 'boolean') {
      screenSyncEnabled = prefs.screenSyncEnabled;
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

  function setProjectedMode(enabled, showFeedback = false, persist = true) {
    screenSyncEnabled = Boolean(enabled);
    lastMatrixKey = '';
    if (!screenSyncEnabled) {
      hideWorldScreenStage(true);
    } else if (isPanelOpen && currentProjectableAvailable) {
      ensureWorldPlayerMounted();
      syncWorldPlayerWithPrimary(true);
    }
    updatePanelUI();
    const panel = document.getElementById('yt-watch-panel');
    if (persist && panel) savePanelPrefs(panel);
    if (showFeedback) {
      bridge?.showToast?.(screenSyncEnabled
        ? '🎬 공간 스크린 실시간 영상 연동을 켰어요! (플로팅 창과 스크린에 동시에 표시됩니다)'
        : '🪟 공간 스크린 연동을 끄고 플로팅 창에서만 재생합니다.');
    }
    bridge?.onStateChanged?.(roomYtState);
  }

  function hideWorldScreenStage(pauseMirror = true) {
    const stage = document.getElementById('yt-world-screen-stage');
    if (stage && !stage.classList.contains('hidden')) {
      stage.classList.add('hidden');
    }
    if (worldStageVisible) {
      worldStageVisible = false;
      lastMatrixKey = '';
    }
    if (pauseMirror && worldPlayer && worldPlayerReady) {
      try { worldPlayer.pauseVideo?.(); } catch (_) {}
    }
  }

  function syncProjectedScreenQuad(quadScreenPts) {
    const canProjectNow = Boolean(quadScreenPts && quadScreenPts.length === 4);
    if (canProjectNow !== currentProjectableAvailable) {
      currentProjectableAvailable = canProjectNow;
      updatePanelUI();
    }

    const stage = document.getElementById('yt-world-screen-stage');
    const shouldShowWorldScreen = Boolean(isPanelOpen && roomYtState.active && screenSyncEnabled && canProjectNow);

    if (!stage || !shouldShowWorldScreen) {
      hideWorldScreenStage(true);
      return;
    }

    if (!worldStageVisible || stage.classList.contains('hidden')) {
      stage.classList.remove('hidden');
      stage.style.width = `${PROJ_LOGICAL_W}px`;
      stage.style.height = `${PROJ_LOGICAL_H}px`;
      worldStageVisible = true;
      lastMatrixKey = '';
      ensureWorldPlayerMounted();
      syncWorldPlayerWithPrimary(true);
    }

    const [q0, q1, q2, q3] = quadScreenPts;
    const key = `${q0.x.toFixed(1)},${q0.y.toFixed(1)}|${q1.x.toFixed(1)},${q1.y.toFixed(1)}|${q2.x.toFixed(1)},${q2.y.toFixed(1)}|${q3.x.toFixed(1)},${q3.y.toFixed(1)}`;
    if (key === lastMatrixKey) return;
    lastMatrixKey = key;

    const m3d = computeQuadMatrix3d(PROJ_LOGICAL_W, PROJ_LOGICAL_H, q0, q1, q2, q3);
    if (m3d) {
      stage.style.transform = m3d;
    }
  }

  function getThumbnailImage(videoId = roomYtState.videoId) {
    const vid = sanitizeVideoId(videoId);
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
      if (worldStageVisible) ensureWorldPlayerMounted();
      return;
    }
    if (apiLoading) return;
    apiLoading = true;

    const prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCb === 'function') prevCb();
      apiReady = true;
      ensurePlayerMounted();
      if (worldStageVisible) ensureWorldPlayerMounted();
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
      errLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(sanitizeVideoId(roomYtState.videoId))}`;
    }
    errBox.classList.remove('hidden');
  }

  function getPlayingConst() {
    return window.YT?.PlayerState?.PLAYING ?? 1;
  }

  function getPausedConst() {
    return window.YT?.PlayerState?.PAUSED ?? 2;
  }

  function ensurePlayerMounted() {
    if (!apiReady || player || !document.getElementById('yt-player-mount')) return;
    const initVid = sanitizeVideoId(roomYtState.videoId);
    roomYtState.videoId = initVid;

    try {
      player = new window.YT.Player('yt-player-mount', {
        width: '100%',
        height: '100%',
        videoId: initVid,
        playerVars: {
          autoplay: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin && window.location.origin !== 'null' ? window.location.origin : undefined
        },
        events: {
          onReady: () => {
            playerReady = true;
            const iframe = player?.getIframe?.();
            if (iframe && !iframe.getAttribute('title')) {
              iframe.setAttribute('title', '유튜브 실시간 같이 보기 플레이어');
            }
            setErrorNotice(null);
            applyRoomStateToPlayer(true);
          },
          onStateChange: e => {
            const st = e.data;
            if (st === getPlayingConst()) {
              setErrorNotice(null);
              syncWorldPlayerWithPrimary(false);
              if (Date.now() >= suppressOutboundUntil) broadcastLocalPlayerState(true);
            } else if (st === getPausedConst()) {
              syncWorldPlayerWithPrimary(false);
              if (Date.now() >= suppressOutboundUntil) broadcastLocalPlayerState(false);
            }
          },
          onError: e => {
            const errCode = Number(e.data);
            if ([100, 101, 150, 153].includes(errCode)) {
              setErrorNotice(errCode);
            }
          }
        }
      });
    } catch (_) {}
  }

  function ensureWorldPlayerMounted() {
    if (!apiReady || worldPlayer || !document.getElementById('yt-world-screen-mount')) return;
    const initVid = sanitizeVideoId(roomYtState.videoId);

    try {
      worldPlayer = new window.YT.Player('yt-world-screen-mount', {
        width: '100%',
        height: '100%',
        videoId: initVid,
        playerVars: {
          autoplay: 0,
          mute: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin && window.location.origin !== 'null' ? window.location.origin : undefined
        },
        events: {
          onReady: () => {
            worldPlayerReady = true;
            try { worldPlayer.mute?.(); } catch (_) {}
            const iframe = worldPlayer?.getIframe?.();
            if (iframe) {
              iframe.setAttribute('tabindex', '-1');
              iframe.setAttribute('aria-hidden', 'true');
              iframe.setAttribute('title', '공간 내 스크린 연동 화면');
            }
            syncWorldPlayerWithPrimary(true);
          },
          onStateChange: () => {
            try { worldPlayer?.mute?.(); } catch (_) {}
          }
        }
      });
    } catch (_) {}
  }

  function getAuthoritativePlaybackTime() {
    if (player && playerReady && typeof player.getCurrentTime === 'function') {
      try {
        const t = Number(player.getCurrentTime());
        if (Number.isFinite(t) && t >= 0) return t;
      } catch (_) {}
    }
    return getEstimatedRemoteTime();
  }

  function isPrimaryCurrentlyPlaying() {
    if (player && playerReady && typeof player.getPlayerState === 'function') {
      try {
        const st = player.getPlayerState();
        if (st === getPlayingConst()) return true;
        if (st === getPausedConst()) return false;
      } catch (_) {}
    }
    return Boolean(roomYtState.playing);
  }

  function syncWorldPlayerWithPrimary(forceSeek = false) {
    if (!worldPlayer || !worldPlayerReady) return;
    if (!worldStageVisible || !isPanelOpen || !screenSyncEnabled) {
      try { worldPlayer.pauseVideo?.(); } catch (_) {}
      return;
    }

    try {
      worldPlayer.mute?.();
      const targetVid = sanitizeVideoId(roomYtState.videoId);
      const curData = typeof worldPlayer.getVideoData === 'function' ? worldPlayer.getVideoData() : null;
      const loadedId = curData?.video_id || '';
      const targetTime = getAuthoritativePlaybackTime();
      const shouldPlay = isPrimaryCurrentlyPlaying();

      if (loadedId !== targetVid) {
        if (shouldPlay) {
          worldPlayer.loadVideoById?.({ videoId: targetVid, startSeconds: targetTime });
        } else {
          worldPlayer.cueVideoById?.({ videoId: targetVid, startSeconds: targetTime });
        }
        return;
      }

      const mirrorTime = typeof worldPlayer.getCurrentTime === 'function' ? (Number(worldPlayer.getCurrentTime()) || 0) : 0;
      if (forceSeek || Math.abs(mirrorTime - targetTime) > 1.15) {
        worldPlayer.seekTo?.(targetTime, true);
      }

      const mState = typeof worldPlayer.getPlayerState === 'function' ? worldPlayer.getPlayerState() : -1;
      if (shouldPlay && mState !== getPlayingConst()) {
        worldPlayer.playVideo?.();
      } else if (!shouldPlay && mState === getPlayingConst()) {
        worldPlayer.pauseVideo?.();
      }
    } catch (_) {}
  }

  function startDriftSyncLoop() {
    if (driftSyncTimer) return;
    driftSyncTimer = setInterval(() => {
      if (!isPanelOpen || !worldStageVisible || !worldPlayerReady || document.hidden) return;
      syncWorldPlayerWithPrimary(false);
    }, 2400);
  }

  function stopDriftSyncLoop() {
    if (driftSyncTimer) {
      clearInterval(driftSyncTimer);
      driftSyncTimer = null;
    }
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
    roomYtState.videoId = sanitizeVideoId(roomYtState.videoId);
    roomYtState.title = sanitizeTitle(roomYtState.videoId, roomYtState.title);
    getThumbnailImage(roomYtState.videoId);
    updatePanelUI();

    if (player && playerReady && typeof player.loadVideoById === 'function') {
      suppressOutboundUntil = Date.now() + 1150;
      try {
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
        } else {
          const localTime = typeof player.getCurrentTime === 'function' ? (player.getCurrentTime() || 0) : 0;
          if (forceSeek || Math.abs(localTime - targetTime) > 1.8) {
            player.seekTo?.(targetTime, true);
          }

          const pState = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
          if (roomYtState.playing && pState !== getPlayingConst()) {
            player.playVideo?.();
          } else if (!roomYtState.playing && pState === getPlayingConst()) {
            player.pauseVideo?.();
          }
        }
      } catch (_) {}
    }

    syncWorldPlayerWithPrimary(forceSeek);
  }

  function broadcastLocalPlayerState(playingOverride = null) {
    if (!player || !playerReady) return;
    let curTime = 0;
    let vData = null;
    let isPl = false;
    try {
      curTime = typeof player.getCurrentTime === 'function' ? (player.getCurrentTime() || 0) : 0;
      vData = typeof player.getVideoData === 'function' ? player.getVideoData() : null;
      isPl = playingOverride !== null
        ? Boolean(playingOverride)
        : (typeof player.getPlayerState === 'function' && player.getPlayerState() === getPlayingConst());
    } catch (_) {
      isPl = Boolean(playingOverride);
    }

    roomYtState.active = true;
    roomYtState.videoId = sanitizeVideoId(roomYtState.videoId);
    roomYtState.playing = isPl;
    roomYtState.currentTime = Number((Number(curTime) || 0).toFixed(2));
    roomYtState.updatedAt = Date.now();
    if (vData?.title) roomYtState.title = vData.title;
    roomYtState.updatedBy = bridge?.getMyName?.() || '';

    updatePanelUI();
    syncWorldPlayerWithPrimary(false);
    bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState } });
    bridge?.syncMeta?.();
    bridge?.onStateChanged?.(roomYtState);
  }

  function selectVideo(videoId, label = '') {
    const cleanId = sanitizeVideoId(videoId);
    if (!cleanId) return;
    setErrorNotice(null);
    getThumbnailImage(cleanId);
    roomYtState = {
      active: true,
      videoId: cleanId,
      title: sanitizeTitle(cleanId, label || 'YouTube 같이 보기'),
      playing: true,
      currentTime: 0,
      updatedAt: Date.now(),
      updatedBy: bridge?.getMyName?.() || ''
    };
    openPanel({ unfold: false });
    if (player && playerReady && typeof player.loadVideoById === 'function') {
      suppressOutboundUntil = Date.now() + 1100;
      try { player.loadVideoById({ videoId: cleanId, startSeconds: 0 }); } catch (_) {}
    }
    syncWorldPlayerWithPrimary(true);
    updatePanelUI();
    bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
    bridge?.syncMeta?.();
    bridge?.onStateChanged?.(roomYtState);
  }

  function updatePanelUI() {
    const activeMirror = Boolean(isPanelOpen && screenSyncEnabled && currentProjectableAvailable);
    const statusEl = document.getElementById('yt-sync-status-label');
    if (statusEl) {
      if (windowFolded) {
        statusEl.textContent = roomYtState.playing
          ? (activeMirror ? '🟢 스크린 상영 중' : '🟢 재생 중')
          : '⏸ 접힘';
      } else {
        statusEl.textContent = roomYtState.playing
          ? (activeMirror ? '🟢 화면 동시연동' : '🟢 동시 재생')
          : (activeMirror ? '🎬 화면 연동 대기' : '⏸ 대기');
      }
    }

    document.querySelectorAll('[data-yt-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ytPreset === roomYtState.videoId);
    });

    const dot = document.getElementById('yt-playing-dot');
    if (dot) dot.classList.toggle('hidden', !(roomYtState.active && roomYtState.playing));

    const foldBtn = document.getElementById('yt-fold-window-btn');
    if (foldBtn) {
      foldBtn.textContent = windowFolded ? '▢ 펼치기' : '➖ 접기';
      foldBtn.setAttribute('aria-expanded', windowFolded ? 'false' : 'true');
      foldBtn.classList.toggle('is-folded-pill', windowFolded);
      foldBtn.title = windowFolded
        ? '유튜브 플로팅 영상 창 다시 펼치기'
        : '유튜브 창을 작게 접어두기 (소리와 공간 스크린 연동은 계속 유지됩니다!)';
    }

    const projBtn = document.getElementById('yt-project-toggle-btn');
    if (projBtn) {
      projBtn.classList.toggle('hidden', !currentProjectableAvailable || windowFolded);
      projBtn.classList.toggle('is-active-proj', screenSyncEnabled);
      projBtn.setAttribute('aria-pressed', screenSyncEnabled ? 'true' : 'false');
      projBtn.textContent = screenSyncEnabled ? '🎬 화면연동 ON' : '🎬 화면연동 OFF';
      projBtn.title = screenSyncEnabled
        ? '현재 공간 스크린과 플로팅 창에서 동시에 유튜브가 연동됩니다 (클릭 시 스크린 연동 끄기)'
        : '현재 공간의 대형 스크린 / 벽걸이 TV에도 유튜브 영상을 함께 띄우기';
    }
  }

  function openPanel(opts = {}) {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    isPanelOpen = true;
    roomYtState.active = true;
    roomYtState.videoId = sanitizeVideoId(roomYtState.videoId);
    roomYtState.title = sanitizeTitle(roomYtState.videoId, roomYtState.title);
    getThumbnailImage(roomYtState.videoId);

    if (typeof opts.projectToScreen === 'boolean') {
      screenSyncEnabled = opts.projectToScreen;
    } else if (opts.autoProjectInCinema) {
      screenSyncEnabled = true;
    }

    if (opts.unfold !== false && windowFolded && opts.keepFolded !== true) {
      applyWindowFolded(false, false);
    }

    panel.classList.remove('hidden');
    panel.classList.remove('is-screen-projected'); // Always keep video visible inside floating window too!
    clampPanelToViewport();

    loadYouTubeIframeAPI();
    ensurePlayerMounted();
    if (screenSyncEnabled && currentProjectableAvailable) {
      ensureWorldPlayerMounted();
      syncWorldPlayerWithPrimary(true);
    }
    startDriftSyncLoop();
    updatePanelUI();
    bridge?.onStateChanged?.(roomYtState);
  }

  function closePanel(stopForRoom = false) {
    const panel = document.getElementById('yt-watch-panel');
    if (panel) {
      panel.classList.add('hidden');
    }
    hideWorldScreenStage(true);
    stopDriftSyncLoop();
    isPanelOpen = false;

    if (player && playerReady && typeof player.pauseVideo === 'function') {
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
    const bw = panel.offsetWidth || (windowFolded ? 276 : 360);
    const bh = panel.offsetHeight || 46;
    const maxLeft = Math.max(6, window.innerWidth - bw - 6);
    const maxTop = Math.max(6, window.innerHeight - bh - 6);
    const clampedL = Math.round(Math.max(6, Math.min(left, maxLeft)));
    const clampedT = Math.round(Math.max(6, Math.min(top, maxTop)));
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
    panel.style.left = `${clampedL}px`;
    panel.style.top = `${clampedT}px`;
  }

  function setupDraggableAndResizablePanel() {
    const panel = document.getElementById('yt-watch-panel');
    const handle = document.getElementById('yt-drag-handle');
    const gripBtn = document.getElementById('yt-grip-move-btn');
    if (!panel || !handle) return;

    // 1. Modern Web Guidance Compliant Header Dragging + Double-Click Header to Fold/Unfold!
    let offsetX = 0, offsetY = 0;

    handle.addEventListener('pointerdown', event => {
      const control = event.target.closest('button, input, select, textarea, a');
      if (event.button !== 0 || (control && control !== gripBtn)) return;

      const rect = panel.getBoundingClientRect();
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

    handle.addEventListener('dblclick', event => {
      if (event.target.closest('button, input, select, textarea, a')) return;
      applyWindowFolded(!windowFolded, true);
    });

    gripBtn?.addEventListener('keydown', e => {
      const step = e.shiftKey ? 40 : 18;
      let dx = 0, dy = 0, dirName = '';
      if (e.key === 'ArrowLeft')  { dx = -step; dirName = '왼쪽'; }
      if (e.key === 'ArrowRight') { dx = step;  dirName = '오른쪽'; }
      if (e.key === 'ArrowUp')    { dy = -step; dirName = '위쪽'; }
      if (e.key === 'ArrowDown')  { dy = step;  dirName = '아래쪽'; }
      if (!dx && !dy) return;
      e.preventDefault();
      const rect = panel.getBoundingClientRect();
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
        if (e.button !== 0 || windowFolded) return;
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

        if (dir.includes('e')) {
          const maxRightW = window.innerWidth - startLeft - 6;
          nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxRightW, startW + dx)));
        } else if (dir.includes('w')) {
          const maxLeftW = anchorRight - 6;
          nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxLeftW, startW - dx)));
          nextLeft = Math.round(anchorRight - nextW);
        }

        if (dir.includes('s')) {
          const maxBottomVideoH = window.innerHeight - startTop - chromeH - 6;
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(MAX_VIDEO_H, maxBottomVideoH, startVideoH + dy)));
        } else if (dir.includes('n')) {
          const maxTopVideoH = anchorBottom - chromeH - 6;
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(MAX_VIDEO_H, maxTopVideoH, startVideoH - dy)));
          nextTop = Math.round(anchorBottom - chromeH - nextVideoH);
        }

        if (e.shiftKey && dir.length === 2) {
          nextVideoH = Math.round(Math.max(MIN_VIDEO_H, Math.min(getMaxAllowedVideoHeight(chromeH), nextW * (9 / 16))));
          if (dir.includes('n')) nextTop = Math.round(anchorBottom - chromeH - nextVideoH);
        }

        savedExpandedWidth = nextW;
        panel.style.width = `${nextW}px`;
        panel.style.left = `${nextLeft}px`;
        panel.style.top = `${nextTop}px`;
        applyVideoHeight(panel, nextVideoH);

        const sizeBtn = document.getElementById('yt-pip-toggle-btn');
        if (sizeBtn) sizeBtn.textContent = `⤢ ${nextW}×${nextVideoH}`;
      });

      resizer.addEventListener('dblclick', e => {
        if (windowFolded) return;
        e.preventDefault();
        e.stopPropagation();
        const curW = panel.offsetWidth || savedExpandedWidth || 400;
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

    window.addEventListener('resize', clampPanelToViewport, { passive: true });
  }

  window.CoupleYouTube = {
    PRESETS,
    init(bridgeConfig) {
      bridge = bridgeConfig;
      roomYtState.videoId = sanitizeVideoId(roomYtState.videoId);
      roomYtState.title = sanitizeTitle(roomYtState.videoId, roomYtState.title);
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
        if (BROKEN_VIDEO_IDS.has(vid)) {
          bridge?.showToast?.('종료된 스트림 링크예요. 다른 유튜브 링크나 추천 채널을 선택해 주세요!');
          return;
        }
        if (inp) inp.value = '';
        selectVideo(vid, '유튜브 공유 영상');
      });

      document.getElementById('yt-fold-window-btn')?.addEventListener('click', () => {
        applyWindowFolded(!windowFolded, true);
      });

      document.getElementById('yt-project-toggle-btn')?.addEventListener('click', () => {
        setProjectedMode(!screenSyncEnabled, true, true);
      });

      document.getElementById('yt-resync-btn')?.addEventListener('click', () => {
        broadcastLocalPlayerState(null);
        roomYtState.active = true;
        syncWorldPlayerWithPrimary(true);
        bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
        bridge?.showToast?.('📺 연인 화면 및 공간 스크린 재생 위치를 동기화했어요!');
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
    fold: applyWindowFolded,
    isFolded: () => windowFolded,
    setProjectedMode,
    syncProjectedScreenQuad,
    getThumbnailImage,
    toggle(opts = {}) {
      if (isPanelOpen) {
        if (windowFolded) applyWindowFolded(false, true);
        else closePanel(false);
      } else {
        openPanel(opts);
      }
    },
    isActive() {
      return Boolean(roomYtState.active && (isPanelOpen || roomYtState.playing));
    },
    isProjected() {
      return Boolean(isPanelOpen && roomYtState.active && screenSyncEnabled && currentProjectableAvailable);
    },
    getSnapshot() {
      return {
        ...roomYtState,
        isPanelOpen,
        windowFolded,
        projected: Boolean(isPanelOpen && roomYtState.active && screenSyncEnabled && currentProjectableAvailable),
        estimatedTime: getAuthoritativePlaybackTime()
      };
    },
    serializeMeta() {
      return {
        ...roomYtState,
        videoId: sanitizeVideoId(roomYtState.videoId),
        title: sanitizeTitle(roomYtState.videoId, roomYtState.title)
      };
    },
    applyRemoteMeta(meta) {
      if (!meta || !meta.videoId) return;
      if ((meta.updatedAt || 0) <= (roomYtState.updatedAt || 0) && roomYtState.updatedAt !== 0) return;
      const cleanId = sanitizeVideoId(meta.videoId);
      roomYtState = {
        ...roomYtState,
        ...meta,
        videoId: cleanId,
        title: sanitizeTitle(cleanId, meta.title)
      };
      getThumbnailImage(roomYtState.videoId);
      updatePanelUI();
      if (isPanelOpen) applyRoomStateToPlayer(false);
      bridge?.onStateChanged?.(roomYtState);
    },
    onPacket(pkt) {
      if (!pkt || pkt.kind !== 'yt_sync' || !pkt.state) return;
      const cleanId = sanitizeVideoId(pkt.state.videoId);
      roomYtState = {
        ...roomYtState,
        ...pkt.state,
        videoId: cleanId,
        title: sanitizeTitle(cleanId, pkt.state.title)
      };
      getThumbnailImage(roomYtState.videoId);
      if (!roomYtState.active) {
        if (isPanelOpen) closePanel(false);
        return;
      }
      if (pkt.invite && !isPanelOpen) {
        openPanel({ keepFolded: false });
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
