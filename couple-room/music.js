/* ==========================================================================
   Couple Room Shared PC Music Studio (music.js)
   Polyphonic Web Audio Lo-Fi / Jazz / Acoustic / Rainy Music-Box / 8-Bit Synth
   + Custom Stream URL Support + Real-Time Cross-Device Sync & Local Mute
   ========================================================================== */

(() => {
  'use strict';

  const TRACKS = [
    {
      id: 'lofi_cafe',
      title: '포근한 오후 로파이 카페',
      subtitle: 'Warm Rhodes Piano & Soft Brush Beat',
      colorA: '#6366f1',
      colorB: '#ec4899',
      bpm: 76,
      wave: 'sine',
      rain: false,
      // Rich seventh chords (MIDI notes) + sweet pentatonic melody
      chords: [
        [53, 57, 60, 64], // Fmaj7
        [52, 55, 59, 62], // Em7
        [50, 53, 57, 60], // Dm7
        [48, 52, 55, 59]  // Cmaj7
      ],
      melody: [72, null, 76, 74, 72, null, 69, null, 69, 72, 74, null, 72, null, 67, null]
    },
    {
      id: 'midnight_jazz',
      title: '새벽 감성 커플 재즈바',
      subtitle: 'Velvet Electric Piano & Walking Bass',
      colorA: '#1e1b4b',
      colorB: '#7c3aed',
      bpm: 66,
      wave: 'triangle',
      rain: false,
      chords: [
        [46, 53, 57, 60], // Bbmaj7
        [45, 52, 55, 60], // Am7
        [43, 50, 53, 58], // Gm7
        [48, 52, 55, 58]  // C7
      ],
      melody: [69, null, 72, null, 67, 69, null, 64, 65, null, 69, 67, 65, null, null, null]
    },
    {
      id: 'spring_date',
      title: '설레는 산책 어쿠스틱',
      subtitle: 'Bright Acoustic Pluck & Bell Melody',
      colorA: '#10b981',
      colorB: '#3b82f6',
      bpm: 92,
      wave: 'triangle',
      rain: false,
      chords: [
        [55, 59, 62, 67], // G
        [54, 57, 62, 66], // D/F#
        [52, 55, 59, 64], // Em7
        [48, 52, 55, 62]  // Cadd9
      ],
      melody: [74, 71, 67, null, 74, 76, 74, null, 71, 74, 76, 79, 74, null, null, null]
    },
    {
      id: 'rainy_lullaby',
      title: '빗소리와 오르골 자장가',
      subtitle: 'Cozy Rain Ambience & Crystal Music Box',
      colorA: '#0ea5e9',
      colorB: '#312e81',
      bpm: 62,
      wave: 'sine',
      rain: true,
      chords: [
        [60, 64, 67, 71], // Cmaj7 high
        [57, 60, 64, 69], // Am7
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 65]  // G7
      ],
      melody: [79, null, 76, null, 72, 74, 76, null, 77, null, 74, null, 71, 72, 74, null]
    },
    {
      id: 'arcade_pop',
      title: '통통 튀는 레트로 게임방',
      subtitle: '8-Bit Chiptune Duet (미니게임 추천!)',
      colorA: '#f59e0b',
      colorB: '#ef4444',
      bpm: 116,
      wave: 'square',
      rain: false,
      chords: [
        [48, 55, 60, 64], // C
        [55, 59, 62, 67], // G
        [57, 60, 64, 69], // Am
        [53, 57, 60, 65]  // F
      ],
      melody: [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 84, 79, 77, 76, 74, 72]
    }
  ];

  let ctx = null;
  let masterGain = null;
  let rainNode = null;
  let rainGain = null;
  let stepTimer = null;
  let stepIndex = 0;
  let customAudio = null;

  let roomMusicState = {
    playing: false,
    trackId: 'lofi_cafe',
    customUrl: '',
    updatedBy: ''
  };

  let localMuted = localStorage.getItem('couple_bgm_muted') === '1';
  let localVolume = Number(localStorage.getItem('couple_bgm_vol') ?? '0.55');
  if (Number.isNaN(localVolume) || localVolume < 0 || localVolume > 1) localVolume = 0.55;

  let waitingForGesture = false;
  let onStateChangeCb = null;

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureAudioContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = localMuted ? 0.0001 : localVolume * 0.28;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running';
  }

  function updateMasterGain() {
    const effective = localMuted || !roomMusicState.playing ? 0.0001 : Math.max(0.0001, localVolume * 0.28);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(effective, ctx.currentTime, 0.06);
    }
    if (customAudio) {
      customAudio.muted = localMuted || !roomMusicState.playing;
      customAudio.volume = Math.max(0, Math.min(1, localVolume));
    }
  }

  function startRainAmbience(enable) {
    if (!ctx || !masterGain) return;
    if (!enable) {
      if (rainGain) {
        try { rainGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15); } catch (_) {}
      }
      return;
    }
    if (!rainNode) {
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.35;
      }
      rainNode = ctx.createBufferSource();
      rainNode.buffer = buf;
      rainNode.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.7;

      rainGain = ctx.createGain();
      rainGain.gain.value = 0.0001;

      rainNode.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(masterGain);
      rainNode.start();
    }
    rainGain.gain.setTargetAtTime(0.24, ctx.currentTime, 0.25);
  }

  function playNote(freq, dur, gainVal, type = 'sine', cutoff = 1800) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(masterGain);

    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function playBrushTick(accent = false) {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = accent ? 2600 : 4800;

    const g = ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.075 : 0.038, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  function playSoftKick() {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function stopSequencer() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    startRainAmbience(false);
    if (customAudio) {
      try { customAudio.pause(); } catch (_) {}
    }
  }

  function startSequencer() {
    stopSequencer();
    if (!roomMusicState.playing) return;

    if (roomMusicState.trackId === 'custom' && roomMusicState.customUrl) {
      if (!customAudio || customAudio.src !== roomMusicState.customUrl) {
        if (customAudio) {
          try { customAudio.pause(); } catch (_) {}
        }
        customAudio = new Audio(roomMusicState.customUrl);
        customAudio.crossOrigin = 'anonymous';
        customAudio.loop = true;
      }
      updateMasterGain();
      customAudio.play().then(() => {
        waitingForGesture = false;
        notifyUI();
      }).catch(() => {
        waitingForGesture = true;
        notifyUI();
      });
      return;
    }

    const running = ensureAudioContext();
    if (!running) {
      waitingForGesture = true;
    } else {
      waitingForGesture = false;
    }

    const track = TRACKS.find(t => t.id === roomMusicState.trackId) || TRACKS[0];
    updateMasterGain();
    startRainAmbience(Boolean(track.rain));

    const eighthMs = Math.round((60 / track.bpm) * 500);
    stepIndex = 0;

    const tick = () => {
      if (!roomMusicState.playing || localMuted) {
        stepIndex = (stepIndex + 1) % 16;
        return;
      }
      if (!ctx || ctx.state !== 'running') {
        waitingForGesture = true;
        return;
      }
      waitingForGesture = false;

      const chordIdx = Math.floor(stepIndex / 4) % track.chords.length;
      const chord = track.chords[chordIdx];
      const subStep = stepIndex % 4;

      const is8Bit = track.wave === 'square';
      const chordGain = is8Bit ? 0.045 : 0.13;
      const melGain = is8Bit ? 0.065 : 0.16;
      const cutoff = is8Bit ? 2400 : 1450;

      // Chord & Bass hit on beat 1 of each bar
      if (subStep === 0) {
        chord.forEach((m, idx) => {
          setTimeout(() => {
            playNote(midiToFreq(m), (eighthMs * 3.8) / 1000, chordGain, track.wave === 'square' ? 'triangle' : track.wave, cutoff);
          }, idx * 18); // lush subtle harp/Rhodes strum
        });
        // Warm bass root an octave down
        playNote(midiToFreq(chord[0] - 12), (eighthMs * 3.2) / 1000, 0.18, 'sine', 420);
      } else if (subStep === 2 && track.id === 'spring_date') {
        // Gentle arpeggio pluck on off-beat
        playNote(midiToFreq(chord[2]), (eighthMs * 1.6) / 1000, 0.09, 'triangle', 1700);
      }

      // Melody note
      const melMidi = track.melody[stepIndex % track.melody.length];
      if (melMidi) {
        const swingDelay = (stepIndex % 2 === 1 && !is8Bit) ? 28 : 0;
        setTimeout(() => {
          playNote(midiToFreq(melMidi), (eighthMs * 1.85) / 1000, melGain, track.wave, is8Bit ? 3000 : 2200);
        }, swingDelay);
      }

      // Gentle percussion for Lo-Fi / Pop / Arcade
      if (!track.rain) {
        if (subStep === 0) playSoftKick();
        else if (subStep === 2) playBrushTick(true);
        else playBrushTick(false);
      }

      stepIndex = (stepIndex + 1) % 16;
    };

    tick();
    stepTimer = setInterval(tick, eighthMs);
  }

  // Unlock audio automatically on first user click anywhere if partner turned music on remotely
  function handleUserGestureUnlock() {
    if (!roomMusicState.playing) return;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (waitingForGesture) {
          waitingForGesture = false;
          notifyUI();
        }
      }).catch(() => {});
    } else if (waitingForGesture) {
      startSequencer();
    }
  }

  window.addEventListener('pointerdown', handleUserGestureUnlock, { passive: true });
  window.addEventListener('keydown', handleUserGestureUnlock, { passive: true });

  function getCurrentTrackMeta() {
    if (roomMusicState.trackId === 'custom') {
      return {
        id: 'custom',
        title: '커스텀 오디오 스트림',
        subtitle: roomMusicState.customUrl || '직접 입력한 음악 링크',
        colorA: '#3b82f6',
        colorB: '#10b981'
      };
    }
    return TRACKS.find(t => t.id === roomMusicState.trackId) || TRACKS[0];
  }

  function notifyUI() {
    if (typeof onStateChangeCb === 'function') {
      onStateChangeCb(getSnapshot());
    }
  }

  function getSnapshot() {
    return {
      playing: roomMusicState.playing,
      trackId: roomMusicState.trackId,
      customUrl: roomMusicState.customUrl,
      localMuted,
      localVolume,
      waitingForGesture,
      track: getCurrentTrackMeta(),
      tracks: TRACKS
    };
  }

  window.CoupleMusic = {
    TRACKS,
    onChange(fn) {
      onStateChangeCb = fn;
      notifyUI();
    },
    getSnapshot,
    isPlaying() {
      return Boolean(roomMusicState.playing);
    },
    isAudibleLocally() {
      return Boolean(roomMusicState.playing && !localMuted && !waitingForGesture);
    },
    setRoomMusic(nextState, fromRemote = false) {
      if (!nextState || typeof nextState !== 'object') return;
      const changed =
        Boolean(nextState.playing) !== roomMusicState.playing ||
        (nextState.trackId && nextState.trackId !== roomMusicState.trackId) ||
        (nextState.customUrl !== undefined && nextState.customUrl !== roomMusicState.customUrl);

      roomMusicState.playing = Boolean(nextState.playing);
      if (nextState.trackId) roomMusicState.trackId = nextState.trackId;
      if (nextState.customUrl !== undefined) roomMusicState.customUrl = nextState.customUrl;
      if (nextState.updatedBy) roomMusicState.updatedBy = nextState.updatedBy;

      if (changed || !fromRemote) {
        if (roomMusicState.playing) startSequencer();
        else stopSequencer();
      }
      notifyUI();
    },
    togglePlay() {
      ensureAudioContext();
      roomMusicState.playing = !roomMusicState.playing;
      if (roomMusicState.playing) startSequencer();
      else stopSequencer();
      notifyUI();
      return { ...roomMusicState };
    },
    selectTrack(trackId, customUrl = '') {
      ensureAudioContext();
      roomMusicState.trackId = trackId;
      if (trackId === 'custom') roomMusicState.customUrl = customUrl;
      roomMusicState.playing = true;
      startSequencer();
      notifyUI();
      return { ...roomMusicState };
    },
    toggleLocalMute() {
      localMuted = !localMuted;
      localStorage.setItem('couple_bgm_muted', localMuted ? '1' : '0');
      if (!localMuted) ensureAudioContext();
      updateMasterGain();
      notifyUI();
      return localMuted;
    },
    setLocalVolume(v) {
      localVolume = Math.max(0, Math.min(1, Number(v)));
      localStorage.setItem('couple_bgm_vol', String(localVolume));
      if (localVolume > 0 && localMuted) {
        localMuted = false;
        localStorage.setItem('couple_bgm_muted', '0');
      }
      ensureAudioContext();
      updateMasterGain();
      notifyUI();
    },
    serialize() {
      return {
        playing: roomMusicState.playing,
        trackId: roomMusicState.trackId,
        customUrl: roomMusicState.customUrl
      };
    }
  };
})();
