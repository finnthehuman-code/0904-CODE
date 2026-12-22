/* ==========================================================================
   Couple Room Real-Time YouTube Watch Party Engine v13 (youtube_sync.js)
   - Official YouTube IFrame Player API + WebSocket (MQTT WSS) Timestamp Sync
   - Freely Draggable & Multi-Corner/Edge Resizable Floating Cinema Window
   - 4 Quick Size Presets (Mini 260 / Normal 396 / Wide 560 / Cinema 760)
   - Collapsible URL Search Bar + Iframe Pointer Shield + Keyboard Arrow Move
   ========================================================================== */

(() => {
  'use strict';

  const PRESETS = [
    { id: 'jfKfPfyJRdk', label: '☕ 로파이 라디오 Live' },
    { id: '5yx6BWlEVcY', label: '🎷 칠합 재즈 카페' },
    { id: 'L_LUpnjgPso', label: '🔥 벽난로 불멍 4K' },
    { id: 'HSOtku1j600', label: '🎹 지브리 감성 피아노' },
    { id: 'tpiyEe_CqB4', label: '🐱 힐링 고양이·강아지' }
  ];

  const SIZE_PRESETS = [
    { key: 'mini',   width: 264, label: '미니 (264px)',   btnText: '↕ 미니',   hideControls: true },
    { key: 'normal', width: 396, label: '기본 (396px)',   btnText: '↕ 기본',   hideControls: false },
    { key: 'wide',   width: 560, label: '와이드 (560px)', btnText: '↕ 와이드', hideControls: false },
    { key: 'cinema', width: 760, label: '시네마 (760px)', btnText: '↕ 시네마', hideControls: true }
  ];

  const STORAGE_KEY = 'couple_yt_panel_v13';
  const MIN_PANEL_W = 240;
  const MAX_PANEL_W = 960;

  let bridge = null;
  let player = null;
  let apiReady = false;
  let apiLoading = false;
  let suppressOutboundUntil = 0;
  let isPanelOpen = false;
  let sizePresetIdx = 1; // 'normal'
  let controlsCollapsed = false;

  let roomYtState = {
    active: false,
    videoId: 'jfKfPfyJRdk',
    title: '☕ 로파이 라디오 Live',
    playing: false,
    currentTime: 0,
    updatedAt: 0,
    updatedBy: ''
  };

  function loadPanelPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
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
        width: Math.round(rect.width),
        left: panel.style.left ? Math.round(rect.left) : null,
        top: panel.style.top ? Math.round(rect.top) : null,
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
    const maxByHeight = Math.floor((window.innerHeight - 130) * (16 / 9));
    return Math.max(MIN_PANEL_W, Math.min(MAX_PANEL_W, window.innerWidth - 20, maxByHeight));
  }

  function clampPanelToViewport() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel || panel.classList.contains('hidden')) return;

    const maxW = getMaxAllowedWidth();
    const curW = panel.offsetWidth || 396;
    if (curW > maxW) {
      panel.style.width = `${maxW}px`;
    }

    if (panel.style.left && panel.style.left !== 'auto') {
      const rect = panel.getBoundingClientRect();
      const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
      const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
      const clampedL = Math.max(8, Math.min(maxLeft, rect.left));
      const clampedT = Math.max(8, Math.min(maxTop, rect.top));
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
      btn.textContent = controlsCollapsed ? '🔍 주소창' : '🔼 주소창';
      btn.title = controlsCollapsed ? '유튜브 링크 입력창 펼치기' : '영상만 깔끔하게 보도록 링크 입력창 접기';
    }
    if (persist && panel) savePanelPrefs(panel);
  }

  function applyWidthAndPresetUI(widthPx, presetIndex = -1, persist = true) {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    const clampedW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), widthPx)));
    panel.classList.remove('is-pip');
    panel.style.width = `${clampedW}px`;

    const sizeBtn = document.getElementById('yt-pip-toggle-btn');
    if (presetIndex >= 0 && SIZE_PRESETS[presetIndex]) {
      sizePresetIdx = presetIndex;
      if (sizeBtn) sizeBtn.textContent = SIZE_PRESETS[presetIndex].btnText;
    } else if (sizeBtn) {
      sizeBtn.textContent = `↕ ${clampedW}px`;
    }

    clampPanelToViewport();
    if (persist) savePanelPrefs(panel);
  }

  function restoreSavedPanelGeometry() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    const prefs = loadPanelPrefs();
    if (!prefs) return;

    if (typeof prefs.sizePresetIdx === 'number' && SIZE_PRESETS[prefs.sizePresetIdx]) {
      sizePresetIdx = prefs.sizePresetIdx;
    }
    if (typeof prefs.controlsCollapsed === 'boolean') {
      applyControlsCollapsed(prefs.controlsCollapsed, false);
    }
    if (typeof prefs.width === 'number' && prefs.width >= MIN_PANEL_W) {
      applyWidthAndPresetUI(prefs.width, -1, false);
    }
    if (typeof prefs.left === 'number' && typeof prefs.top === 'number') {
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.left = `${prefs.left}px`;
      panel.style.top = `${prefs.top}px`;
    }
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

    updatePanelUI();
    bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState } });
    bridge?.syncMeta?.();
    bridge?.onStateChanged?.(roomYtState);
  }

  function selectVideo(videoId, label = '') {
    if (!videoId) return;
    setErrorNotice(null);
    roomYtState = {
      active: true,
      videoId,
      title: label || 'YouTube 같이 보기',
      playing: true,
      currentTime: 0,
      updatedAt: Date.now(),
      updatedBy: bridge?.getMyName?.() || ''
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
        ? `🟢 동시 재생 중${roomYtState.updatedBy ? ` · ${roomYtState.updatedBy}` : ''}`
        : '⏸ 일시정지 동기화됨';
    }
    document.querySelectorAll('[data-yt-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ytPreset === roomYtState.videoId);
    });
    const dot = document.getElementById('yt-playing-dot');
    if (dot) dot.classList.toggle('hidden', !(roomYtState.active && roomYtState.playing));
  }

  function openPanel() {
    const panel = document.getElementById('yt-watch-panel');
    if (!panel) return;
    isPanelOpen = true;
    roomYtState.active = true;
    panel.classList.remove('hidden');
    clampPanelToViewport();
    loadYouTubeIframeAPI();
    ensurePlayerMounted();
    updatePanelUI();
    bridge?.onStateChanged?.(roomYtState);
  }

  function closePanel(stopForRoom = false) {
    const panel = document.getElementById('yt-watch-panel');
    if (panel) panel.classList.add('hidden');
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
    const maxLeft = Math.max(8, window.innerWidth - panel.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - panel.offsetHeight - 8);
    const clampedL = Math.round(Math.max(8, Math.min(left, maxLeft)));
    const clampedT = Math.round(Math.max(8, Math.min(top, maxTop)));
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

    // 1. Modern Web Guidance Compliant Dragging (pointer offset + capture + lostpointercapture + keyboard arrows)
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

    // Keyboard arrow movement on dedicated accessible grip button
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

    // 2. Multi-Corner & Bottom-Edge Free Resize Handles (↙ SW, ↘ SE, ↓ S)
    document.querySelectorAll('[data-yt-resize]').forEach(resizer => {
      let startX = 0, startY = 0, startW = 396, anchorRight = 0, startLeft = 0, startTop = 0;
      const dir = resizer.dataset.ytResize; // 'sw' | 'se' | 's'

      resizer.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = panel.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        startW = rect.width;
        startLeft = rect.left;
        startTop = rect.top;
        anchorRight = rect.right;
        movePanelTo(panel, startLeft, startTop);
        panel.classList.add('is-interacting');
        try { resizer.setPointerCapture(e.pointerId); } catch (_) {}
      });

      resizer.addEventListener('pointermove', e => {
        if (!resizer.hasPointerCapture?.(e.pointerId)) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let candidateW = startW;

        if (dir === 'sw') {
          candidateW = Math.max(startW - dx, startW + dy * (16 / 9));
          const maxLeftBound = anchorRight - 8;
          const nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxLeftBound, candidateW)));
          panel.style.width = `${nextW}px`;
          panel.style.left = `${Math.round(anchorRight - nextW)}px`;
        } else if (dir === 'se') {
          candidateW = Math.max(startW + dx, startW + dy * (16 / 9));
          const maxRightBound = window.innerWidth - startLeft - 8;
          const nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxRightBound, candidateW)));
          panel.style.width = `${nextW}px`;
        } else if (dir === 's') {
          candidateW = startW + dy * (16 / 9);
          const maxRightBound = window.innerWidth - startLeft - 8;
          const nextW = Math.round(Math.max(MIN_PANEL_W, Math.min(getMaxAllowedWidth(), maxRightBound, candidateW)));
          panel.style.width = `${nextW}px`;
        }

        const sizeBtn = document.getElementById('yt-pip-toggle-btn');
        if (sizeBtn) sizeBtn.textContent = `↕ ${Math.round(panel.offsetWidth)}px`;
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
          bridge?.showToast?.('유효한 유튜브 영상 링크(watch?v= 또는 youtu.be/)를 붙여넣어 주세요!');
          return;
        }
        if (inp) inp.value = '';
        selectVideo(vid, '유튜브 공유 영상');
      });

      document.getElementById('yt-resync-btn')?.addEventListener('click', () => {
        broadcastLocalPlayerState(null);
        bridge?.showToast?.('📺 연인과 유튜브 재생 위치를 실시간 동기화했어요!');
      });

      document.getElementById('yt-invite-partner-btn')?.addEventListener('click', () => {
        roomYtState.active = true;
        bridge?.sendPacket?.({ kind: 'yt_sync', state: { ...roomYtState }, invite: true });
        bridge?.showToast?.('📺 연인 화면에 유튜브 같이 보기 알림을 보냈어요!');
      });

      document.getElementById('yt-toggle-controls-btn')?.addEventListener('click', () => {
        applyControlsCollapsed(!controlsCollapsed, true);
      });

      document.getElementById('yt-pip-toggle-btn')?.addEventListener('click', () => {
        const nextIdx = (sizePresetIdx + 1) % SIZE_PRESETS.length;
        const preset = SIZE_PRESETS[nextIdx];
        applyControlsCollapsed(preset.hideControls, false);
        applyWidthAndPresetUI(preset.width, nextIdx, true);
        bridge?.showToast?.(`📺 유튜브 창 크기: ${preset.label} (모서리를 드래그해 자유 조절도 가능해요!)`);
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
    toggle() {
      if (isPanelOpen) closePanel(false);
      else openPanel();
    },
    isActive() {
      return Boolean(roomYtState.active && (isPanelOpen || roomYtState.playing));
    },
    getSnapshot() {
      return { ...roomYtState, isPanelOpen };
    },
    serializeMeta() {
      return { ...roomYtState };
    },
    applyRemoteMeta(meta) {
      if (!meta || !meta.videoId) return;
      if ((meta.updatedAt || 0) <= (roomYtState.updatedAt || 0) && roomYtState.updatedAt !== 0) return;
      roomYtState = { ...roomYtState, ...meta };
      updatePanelUI();
      if (isPanelOpen) applyRoomStateToPlayer(false);
      bridge?.onStateChanged?.(roomYtState);
    },
    onPacket(pkt) {
      if (!pkt || pkt.kind !== 'yt_sync' || !pkt.state) return;
      roomYtState = { ...roomYtState, ...pkt.state };
      if (!roomYtState.active) {
        if (isPanelOpen) closePanel(false);
        return;
      }
      if (pkt.invite && !isPanelOpen) {
        openPanel();
        bridge?.showToast?.(`📺 ${roomYtState.updatedBy || '연인'}님이 유튜브 영상을 함께 보자고 틀었어요!`);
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
