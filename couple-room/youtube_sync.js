/* ==========================================================================
   Couple Room Real-Time YouTube Watch Party Engine (youtube_sync.js)
   - Official YouTube IFrame Player API + WebSocket (MQTT WSS) Timestamp Sync
   - Non-blocking Draggable & Minimizable PIP Floating Cinema Window
   - Supports any YouTube URL (watch?v=, youtu.be/, shorts/, live/) + Curated Presets
   - Graceful Embed-Restriction Fallback (Error 101 / 150)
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

  let bridge = null;
  let player = null;
  let apiReady = false;
  let apiLoading = false;
  let suppressOutboundUntil = 0;
  let isPanelOpen = false;
  let isPipMode = false;

  let roomYtState = {
    active: false,
    videoId: 'jfKfPfyJRdk',
    title: '☕ 로파이 라디오 Live',
    playing: false,
    currentTime: 0,
    updatedAt: 0,
    updatedBy: ''
  };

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
          // 101 or 150 means uploader disabled external playback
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
        ? `🟢 실시간 동시 재생 중${roomYtState.updatedBy ? ` · ${roomYtState.updatedBy}` : ''}`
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

  function setupDraggablePanel() {
    const panel = document.getElementById('yt-watch-panel');
    const handle = document.getElementById('yt-drag-handle');
    if (!panel || !handle) return;

    let dragging = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    handle.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = panel.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.left = `${origLeft}px`;
      panel.style.top = `${origTop}px`;
      handle.setPointerCapture?.(e.pointerId);
    });

    handle.addEventListener('pointermove', e => {
      if (!dragging) return;
      const nx = Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, origLeft + (e.clientX - startX)));
      const ny = Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, origTop + (e.clientY - startY)));
      panel.style.left = `${nx}px`;
      panel.style.top = `${ny}px`;
    });

    const endDrag = () => { dragging = false; };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
  }

  window.CoupleYouTube = {
    PRESETS,
    init(bridgeConfig) {
      bridge = bridgeConfig;

      // Render curated preset chips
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

      document.getElementById('yt-pip-toggle-btn')?.addEventListener('click', () => {
        const panel = document.getElementById('yt-watch-panel');
        if (!panel) return;
        isPipMode = !isPipMode;
        panel.classList.toggle('is-pip', isPipMode);
        const btn = document.getElementById('yt-pip-toggle-btn');
        if (btn) btn.textContent = isPipMode ? '🗖 크게' : '🗕 미니';
      });

      document.getElementById('yt-close-btn')?.addEventListener('click', () => {
        closePanel(true);
      });

      setupDraggablePanel();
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
