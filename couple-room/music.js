/* ==========================================================================
   Couple Room Shared PC Music & Binaural Stereo Nature ASMR Studio (music.js v20)
   - Hardware-Clocked Lookahead Polyphonic Sequencer (0.00ms main-thread jitter!)
   - 7 Studio Multi-Harmonic Instrument Engines (Fender Rhodes, Felt Grand Piano,
     Velvet Jazz EP + Upright Walking Bass + Vibrato Flute, Plucked Acoustic Guitar,
     Swiss Crystal Music Box, 80s Stereo Chorus Synth, Retro Console Chiptune)
   - 6 True-Stereo Decorrelated Organic ASMR Soundscapes (3D Rain Canopy & Distant
     Thunder, Mountain Brook, Dual-Phase Ocean Surf & Foam, Crackling Hearth Fire,
     Forest Canopy & Melodic Songbirds, Cozy Library PBT Mechanical Typing & Pages)
   - Zero Per-Tick AudioBuffer Allocations & Automatic AudioNode Graph Cleanup!
   ========================================================================== */

(() => {
  'use strict';

  const TRACKS = [
    {
      id: 'lofi_cafe',
      title: '포근한 오후 로파이 카페',
      subtitle: 'Warm Fender Rhodes, Vinyl Air & Soft Boom-Bap',
      colorA: '#6366f1',
      colorB: '#ec4899',
      bpm: 76,
      inst: 'rhodes',
      perc: 'lofi',
      arp: true,
      chords: [
        [53, 57, 60, 64, 67], // Fmaj9
        [52, 55, 59, 62, 67], // Em7(11)
        [50, 53, 57, 60, 64], // Dm9
        [48, 52, 55, 59, 62]  // Cmaj9
      ],
      melody: [
        72, null, 76, 74,  72, null, 69, null,  69, 72, 74, 76,  72, null, 67, null,
        72, null, 79, 76,  74, null, 72, 69,    67, 69, 72, 74,  71, null, 67, null
      ]
    },
    {
      id: 'midnight_jazz',
      title: '새벽 감성 커플 재즈바',
      subtitle: 'Velvet Jazz EP, Upright Walking Bass & Vibrato Lead',
      colorA: '#1e1b4b',
      colorB: '#7c3aed',
      bpm: 68,
      inst: 'jazz_ep',
      perc: 'brush',
      arp: false,
      chords: [
        [46, 53, 57, 60, 65], // Bbmaj9
        [45, 52, 55, 60, 64], // Am7
        [43, 50, 53, 58, 62], // Gm9
        [48, 52, 55, 58, 62]  // C9
      ],
      melody: [
        69, null, 72, null,  67, 69, null, 64,   65, null, 69, 67,  65, null, null, null,
        72, null, 74, 72,    69, null, 67, 65,   67, 69, 70, null,  69, null, 65, null
      ]
    },
    {
      id: 'spring_date',
      title: '설레는 한강 산책 어쿠스틱',
      subtitle: 'Fingerstyle Acoustic Guitar & Glockenspiel Bell',
      colorA: '#10b981',
      colorB: '#3b82f6',
      bpm: 92,
      inst: 'acoustic_guitar',
      perc: 'lofi',
      arp: true,
      chords: [
        [55, 59, 62, 67], // G
        [54, 57, 62, 66], // D/F#
        [52, 55, 59, 64], // Em7
        [48, 52, 55, 62]  // Cadd9
      ],
      melody: [
        74, 71, 67, null,  74, 76, 74, null,  71, 74, 76, 79,  74, null, null, null,
        79, 76, 74, 71,    72, 74, 71, 67,    69, 71, 74, 76,  74, null, 71, null
      ]
    },
    {
      id: 'ghibli_waltz',
      title: '동화 속 회전목마 피아노 왈츠',
      subtitle: '3/4 Studio Felt Grand Piano & Celesta Waltz',
      colorA: '#f43f5e',
      colorB: '#fb923c',
      bpm: 108,
      meter: 3, // 3/4 waltz (6 eighth-steps per bar, 24 steps per 4-bar phrase)
      inst: 'grand_piano',
      perc: 'none',
      arp: true,
      chords: [
        [55, 58, 62, 67], // Gm
        [51, 55, 58, 63], // Ebmaj7
        [53, 57, 60, 65], // F6
        [50, 54, 57, 62]  // D7
      ],
      melody: [
        74, null, 77, 79, null, 77,   75, null, 74, 70, null, null,
        72, null, 75, 77, null, 75,   74, null, 72, 74, null, null
      ]
    },
    {
      id: 'city_pop',
      title: '여름밤 해안도로 시티팝',
      subtitle: '80s Stereo Juno Chorus Synth & Sunset Groove',
      colorA: '#ec4899',
      colorB: '#06b6d4',
      bpm: 104,
      inst: 'city_synth',
      perc: 'pop',
      arp: true,
      chords: [
        [53, 57, 60, 64, 67], // Fmaj9
        [52, 56, 59, 62, 68], // E7#9
        [57, 60, 64, 67, 71], // Am9
        [55, 58, 62, 65, 69]  // Gm9
      ],
      melody: [
        76, null, 74, 72,  null, 76, 79, null,  81, 79, null, 76,  74, null, 72, null,
        76, 79, 81, null,  84, 81, 79, 76,      77, 76, 74, 72,    74, null, null, null
      ]
    },
    {
      id: 'rainy_lullaby',
      title: '별빛 오르골 자장가',
      subtitle: 'Swiss Crystal Music Box & Dreamy Overtones',
      colorA: '#0ea5e9',
      colorB: '#312e81',
      bpm: 64,
      inst: 'music_box',
      perc: 'none',
      arp: true,
      chords: [
        [60, 64, 67, 71], // Cmaj7
        [57, 60, 64, 69], // Am7
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 67]  // G6
      ],
      melody: [
        79, null, 76, null,  72, 74, 76, null,  77, null, 74, null,  71, 72, 74, null,
        81, null, 79, 76,    74, null, 72, null, 72, 74, 76, 74,     72, null, null, null
      ]
    },
    {
      id: 'fireplace_rnb',
      title: '벽난로 앞 겨울 R&B 소울',
      subtitle: 'Velvet Neo-Soul Rhodes & Warm Sub Groove',
      colorA: '#b45309',
      colorB: '#7c2d12',
      bpm: 72,
      inst: 'rhodes',
      perc: 'lofi',
      arp: true,
      chords: [
        [51, 55, 58, 62, 65], // Ebmaj9
        [48, 51, 55, 58, 62], // Cm9
        [53, 56, 60, 63, 67], // Fm9
        [46, 50, 53, 56, 60]  // Bb9
      ],
      melody: [
        70, null, 74, 75,  null, 70, 67, null,  68, 70, 72, null,  70, null, null, null,
        75, null, 77, 75,  74, 70, null, 67,    68, 72, 70, 68,    67, null, null, null
      ]
    },
    {
      id: 'classic_nocturne',
      title: '달빛 쇼팽풍 피아노 녹턴',
      subtitle: 'Expressive Felt Grand Piano Arpeggio & Cantabile',
      colorA: '#334155',
      colorB: '#6366f1',
      bpm: 60,
      inst: 'grand_piano',
      perc: 'none',
      arp: true,
      chords: [
        [48, 55, 60, 63, 67], // Cm
        [44, 51, 56, 60, 63], // Abmaj7
        [41, 48, 53, 56, 60], // Fm7
        [43, 50, 55, 59, 62]  // G7
      ],
      melody: [
        72, null, 75, null,  74, 72, 68, null,  68, 72, 70, null,  67, null, null, null,
        75, null, 79, 77,    75, 74, 72, null,  68, 70, 72, 74,    72, null, null, null
      ]
    },
    {
      id: 'bossa_terrace',
      title: '일요일 브런치 보사노바',
      subtitle: 'Rio Terrace Nylon Pluck, Bossa Rim & Soft Flute',
      colorA: '#059669',
      colorB: '#eab308',
      bpm: 88,
      inst: 'jazz_ep',
      perc: 'bossa',
      arp: true,
      chords: [
        [50, 54, 57, 61, 64], // Dmaj9
        [49, 52, 57, 61, 64], // A/C#
        [47, 50, 54, 57, 61], // Bm9
        [52, 55, 59, 62, 66]  // Em9
      ],
      melody: [
        73, null, 71, 69,  null, 66, 69, null,  71, null, 69, 67,  66, null, null, null,
        74, null, 73, 71,  69, null, 73, 74,    71, 69, 67, 66,    69, null, null, null
      ]
    },
    {
      id: 'arcade_pop',
      title: '통통 튀는 레트로 오락실',
      subtitle: 'Crisp 8-Bit Console Duet (TV 미니게임 추천!)',
      colorA: '#f59e0b',
      colorB: '#ef4444',
      bpm: 118,
      inst: 'chiptune',
      perc: 'pop',
      arp: false,
      chords: [
        [48, 55, 60, 64], // C
        [55, 59, 62, 67], // G
        [57, 60, 64, 69], // Am
        [53, 57, 60, 65]  // F
      ],
      melody: [
        72, 76, 79, 76,  74, 77, 81, 77,  76, 79, 84, 79,  77, 76, 74, 72,
        79, 76, 72, 76,  81, 77, 74, 77,  84, 83, 81, 79,  77, 76, 74, 72
      ]
    },
    {
      id: 'xmas_carol',
      title: '🎄 크리스마스 이브 캐롤 오르골',
      subtitle: '3/4 Swiss Crystal Music Box & Holiday Celesta Waltz',
      colorA: '#dc2626',
      colorB: '#15803d',
      bpm: 114,
      meter: 3,
      inst: 'music_box',
      perc: 'none',
      arp: true,
      chords: [
        [53, 57, 60, 65], // Fmaj7
        [50, 53, 57, 62], // Dm7
        [55, 58, 62, 67], // Gm7
        [48, 55, 58, 64]  // C7
      ],
      melody: [
        77, null, 77, 79, 77, 76,   74, null, 74, null, 74, null,
        79, null, 79, 81, 79, 77,   76, null, 72, 72, 74, 76
      ]
    }
  ];

  const ASMR_PRESETS = [
    { id: 'none',   icon: '🔇', title: 'ASMR 끄기',      subtitle: '자연 환경음 없음' },
    { id: 'rain',   icon: '🌧️', title: '창밖 빗소리',    subtitle: '입체 스테레오 빗방울과 은은한 원거리 천둥' },
    { id: 'stream', icon: '💧', title: '시냇물·물소리',  subtitle: '좌우로 흐르는 맑은 계곡 물결과 물방울' },
    { id: 'waves',  icon: '🌊', title: '밤바다 파도',    subtitle: '밀려오는 깊은 너울과 부서지는 하얀 포말' },
    { id: 'fire',   icon: '🔥', title: '장작 모닥불',    subtitle: '따스한 온기와 타닥타닥 마른 장작 불멍' },
    { id: 'forest', icon: '🌲', title: '숲속 바람·새',   subtitle: '살랑이는 나뭇잎 바람과 청아한 산새 지저귐' },
    { id: 'study',  icon: '⌨️', title: '서재·타건음',    subtitle: '윤활 도각도각 키보드 타건과 책장 넘기는 소리' }
  ];

  let ctx = null;
  let bgmGain = null;
  let bgmWarmFilter = null;
  let reverbSendGain = null;
  let asmrMasterGain = null;
  let masterComp = null;

  // Pre-baked Zero-GC Stereo Seamless Noise & Micro-Grain Impulse Buffers
  let stereoPinkBuffer = null;
  let stereoBrownBuffer = null;
  let impulseCache = null;

  let activeAsmrCleanup = null;
  let activeAsmrRunningId = 'none';

  // Sample-Accurate Lookahead Sequencer State
  let lookaheadTimer = null;
  let stepIndex = 0;
  let nextStepAudioTime = 0;
  let customAudio = null;

  let roomMusicState = {
    playing: false,
    trackId: 'lofi_cafe',
    customUrl: '',
    asmrId: 'none',
    updatedBy: ''
  };

  let localMuted = localStorage.getItem('couple_bgm_muted') === '1';
  let localVolume = Number(localStorage.getItem('couple_bgm_vol') ?? '0.55');
  if (Number.isNaN(localVolume) || localVolume < 0 || localVolume > 1) localVolume = 0.55;

  let asmrVolume = Number(localStorage.getItem('couple_asmr_vol') ?? '0.62');
  if (Number.isNaN(asmrVolume) || asmrVolume < 0 || asmrVolume > 1) asmrVolume = 0.62;

  let waitingForGesture = false;
  let onStateChangeCb = null;

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function connectWithPan(sourceNode, destNode, pan = 0) {
    if (ctx && typeof ctx.createStereoPanner === 'function' && Math.abs(pan) > 0.01) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      sourceNode.connect(panner);
      panner.connect(destNode);
      return panner;
    }
    sourceNode.connect(destNode);
    return destNode;
  }

  function ensureAudioContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      // Studio Mastering Bus: Gentle Glue Compressor
      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -16;
      masterComp.knee.value = 22;
      masterComp.ratio.value = 2.8;
      masterComp.attack.value = 0.010;
      masterComp.release.value = 0.24;
      masterComp.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.0001;

      bgmWarmFilter = ctx.createBiquadFilter();
      bgmWarmFilter.type = 'lowpass';
      bgmWarmFilter.frequency.value = 5400;
      bgmWarmFilter.Q.value = 0.52;

      bgmGain.connect(bgmWarmFilter);
      bgmWarmFilter.connect(masterComp);

      // Lush True-Stereo Algorithmic Hall / Room Ambience Network (4 prime delay taps, zero buffer stall!)
      if (typeof ctx.createDelay === 'function' && typeof ctx.createChannelMerger === 'function') {
        reverbSendGain = ctx.createGain();
        reverbSendGain.gain.value = 0.28;

        const preLP = ctx.createBiquadFilter();
        preLP.type = 'lowpass';
        preLP.frequency.value = 2250;

        const preHP = ctx.createBiquadFilter();
        preHP.type = 'highpass';
        preHP.frequency.value = 180;

        const dL1 = ctx.createDelay(1.0); dL1.delayTime.value = 0.167;
        const dR1 = ctx.createDelay(1.0); dR1.delayTime.value = 0.239;
        const dL2 = ctx.createDelay(1.0); dL2.delayTime.value = 0.313;
        const dR2 = ctx.createDelay(1.0); dR2.delayTime.value = 0.397;

        const fb1 = ctx.createGain(); fb1.gain.value = 0.27;
        const fb2 = ctx.createGain(); fb2.gain.value = 0.23;
        const merger = ctx.createChannelMerger(2);
        const wetOut = ctx.createGain(); wetOut.gain.value = 0.24;

        bgmWarmFilter.connect(reverbSendGain);
        reverbSendGain.connect(preHP);
        preHP.connect(preLP);

        preLP.connect(dL1);
        preLP.connect(dR1);
        dL1.connect(dR2);
        dR1.connect(dL2);

        dR2.connect(fb1); fb1.connect(preLP);
        dL2.connect(fb2); fb2.connect(preLP);

        dL1.connect(merger, 0, 0);
        dL2.connect(merger, 0, 0);
        dR1.connect(merger, 0, 1);
        dR2.connect(merger, 0, 1);

        merger.connect(wetOut);
        wetOut.connect(masterComp);
      }

      asmrMasterGain = ctx.createGain();
      asmrMasterGain.gain.value = 0.0001;
      asmrMasterGain.connect(masterComp);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running';
  }

  // Generate 2-Channel Decorrelated Seamless-Loop Stereo Pink & Brown Noise Buffers (Zero loop click!)
  function getStereoPinkBuffer() {
    if (stereoPinkBuffer && ctx) return stereoPinkBuffer;
    const sr = ctx.sampleRate;
    const secs = 5;
    const len = sr * secs;
    const fadeSamples = Math.min(Math.floor(sr * 0.2), Math.floor(len * 0.1));
    const chCount = 2;
    stereoPinkBuffer = ctx.createBuffer(chCount, len, sr);

    for (let ch = 0; ch < chCount; ch++) {
      const data = stereoPinkBuffer.getChannelData(ch);
      if (data.length !== len) continue;
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      const tail = new Float32Array(fadeSamples);
      for (let i = 0; i < len + fadeSamples; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.036;
        b6 = white * 0.115926;
        if (i < fadeSamples) tail[i] = sample;
        if (i >= fadeSamples) data[i - fadeSamples] = sample;
      }
      // Seamless cosine crossfade at loop boundary
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const w = 0.5 - 0.5 * Math.cos(t * Math.PI);
        const idx = len - fadeSamples + i;
        data[idx] = data[idx] * (1 - w) + tail[i] * w;
      }
    }
    return stereoPinkBuffer;
  }

  function getStereoBrownBuffer() {
    if (stereoBrownBuffer && ctx) return stereoBrownBuffer;
    const sr = ctx.sampleRate;
    const len = sr * 5;
    const fadeSamples = Math.min(Math.floor(sr * 0.2), Math.floor(len * 0.1));
    stereoBrownBuffer = ctx.createBuffer(2, len, sr);

    for (let ch = 0; ch < 2; ch++) {
      const data = stereoBrownBuffer.getChannelData(ch);
      if (data.length !== len) continue;
      let last = 0;
      const tail = new Float32Array(fadeSamples);
      for (let i = 0; i < len + fadeSamples; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.022 * white) / 1.022;
        const sample = last * 2.4;
        if (i < fadeSamples) tail[i] = sample;
        if (i >= fadeSamples) data[i - fadeSamples] = sample;
      }
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const w = 0.5 - 0.5 * Math.cos(t * Math.PI);
        const idx = len - fadeSamples + i;
        data[idx] = data[idx] * (1 - w) + tail[i] * w;
      }
    }
    return stereoBrownBuffer;
  }

  // Pre-baked Micro-Grain Acoustic Impulses (Eliminates all per-interval createBuffer GC churn!)
  function getImpulseBuffers() {
    if (impulseCache && ctx) return impulseCache;
    const sr = ctx.sampleRate;

    const makeGrain = (durSec, decayPow) => {
      const len = Math.max(32, Math.floor(sr * durSec));
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decayPow);
        d[i] = (Math.random() * 2 - 1) * env;
      }
      return buf;
    };

    impulseCache = {
      droplet: makeGrain(0.026, 2.8),
      crackle: makeGrain(0.016, 3.2),
      brush:   makeGrain(0.055, 1.9),
      shaker:  makeGrain(0.032, 2.4),
      page:    makeGrain(0.180, 1.35),
      keyTick: makeGrain(0.012, 3.6)
    };
    return impulseCache;
  }

  function updateGains() {
    const bgmTarget = (localMuted || !roomMusicState.playing)
      ? 0.0001
      : Math.max(0.0001, localVolume * 0.32);
    if (bgmGain && ctx) {
      bgmGain.gain.setTargetAtTime(bgmTarget, ctx.currentTime, 0.065);
    }
    const asmrTarget = (localMuted || roomMusicState.asmrId === 'none')
      ? 0.0001
      : Math.max(0.0001, asmrVolume * 0.58);
    if (asmrMasterGain && ctx) {
      asmrMasterGain.gain.setTargetAtTime(asmrTarget, ctx.currentTime, 0.11);
    }
    if (customAudio) {
      customAudio.muted = localMuted || !roomMusicState.playing;
      customAudio.volume = Math.max(0, Math.min(1, localVolume));
    }
  }

  function autoCleanupVoice(stopNode, rootGain) {
    if (!stopNode || !rootGain) return;
    try {
      stopNode.onended = () => {
        try { rootGain.disconnect(); } catch (_) {}
      };
    } catch (_) {}
  }

  // ==========================================================================
  // BINAURAL STEREO ORGANIC NATURE ASMR ENGINE (6 High-Realism Soundscapes)
  // ==========================================================================
  function stopAsmrEngine() {
    if (typeof activeAsmrCleanup === 'function') {
      try { activeAsmrCleanup(); } catch (_) {}
    }
    activeAsmrCleanup = null;
    activeAsmrRunningId = 'none';
  }

  function syncAsmrEngine() {
    const targetId = roomMusicState.asmrId || 'none';
    if (targetId === 'none') {
      stopAsmrEngine();
      updateGains();
      return;
    }

    const running = ensureAudioContext();
    if (!running) {
      waitingForGesture = true;
      return;
    }
    waitingForGesture = false;

    if (activeAsmrRunningId === targetId && activeAsmrCleanup) {
      updateGains();
      return;
    }

    stopAsmrEngine();
    activeAsmrRunningId = targetId;
    updateGains();

    const nodes = [];
    const timers = [];
    const pinkBuf = getStereoPinkBuffer();
    const brownBuf = getStereoBrownBuffer();
    const grains = getImpulseBuffers();

    const makeLoopSource = (buf) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      nodes.push(src);
      return src;
    };

    if (targetId === 'rain') {
      // Layer 1: Warm Distant Roof & Foliage Rain Bed (Stereo Brown/Pink Blend)
      const bed = makeLoopSource(brownBuf);
      const bedLP = ctx.createBiquadFilter();
      bedLP.type = 'lowpass';
      bedLP.frequency.value = 640;
      const bedG = ctx.createGain();
      bedG.gain.value = 0.52;
      bed.connect(bedLP); bedLP.connect(bedG); bedG.connect(asmrMasterGain);
      bed.start();

      // Layer 2: Crisp Stereo Windowpane Rain Sheet with Gentle Breeze LFO
      const sheet = makeLoopSource(pinkBuf);
      const sheetBP = ctx.createBiquadFilter();
      sheetBP.type = 'bandpass';
      sheetBP.frequency.value = 1450;
      sheetBP.Q.value = 0.68;
      const breezeLfo = ctx.createOscillator();
      const breezeG = ctx.createGain();
      breezeLfo.frequency.value = 0.11;
      breezeG.gain.value = 260;
      breezeLfo.connect(breezeG); breezeG.connect(sheetBP.frequency);
      const sheetG = ctx.createGain();
      sheetG.gain.value = 0.64;
      sheet.connect(sheetBP); sheetBP.connect(sheetG); sheetG.connect(asmrMasterGain);
      sheet.start(); breezeLfo.start();
      nodes.push(breezeLfo);

      // Layer 3: Organic Spatial Water-Droplet Patters (Filtered micro-noise grain, zero electronic sine beeps!)
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted || document.hidden) return;
        if (Math.random() > 0.72) return;
        const now = ctx.currentTime;
        const s = ctx.createBufferSource();
        s.buffer = grains.droplet;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 2400;
        bp.Q.value = 3.6 + Math.random() * 2.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08 + Math.random() * 0.10, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        s.connect(bp); bp.connect(g);
        const outNode = connectWithPan(g, asmrMasterGain, (Math.random() * 1.7) - 0.85);
        autoCleanupVoice(s, outNode);
        s.start(now);

        // Rare gentle distant warm thunder rumble (~every 18-25s)
        if (Math.random() < 0.009) {
          const th = ctx.createBufferSource();
          th.buffer = brownBuf;
          const thLP = ctx.createBiquadFilter();
          thLP.type = 'lowpass';
          thLP.frequency.value = 88;
          const thG = ctx.createGain();
          thG.gain.setValueAtTime(0.0001, now);
          thG.gain.linearRampToValueAtTime(0.32, now + 0.85);
          thG.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          th.connect(thLP); thLP.connect(thG); thG.connect(asmrMasterGain);
          autoCleanupVoice(th, thG);
          th.start(now);
          th.stop(now + 3.5);
        }
      }, 75);
      timers.push(iv);

    } else if (targetId === 'stream') {
      // Stereo Left & Right Phase-Independent Mountain Brook Currents
      const configs = [
        { freq: 540, q: 2.1, lfoF: 0.33, lfoDepth: 190, gain: 0.56, pan: -0.45 },
        { freq: 1180, q: 2.8, lfoF: 0.53, lfoDepth: 320, gain: 0.38, pan: 0.45 },
        { freq: 2150, q: 3.4, lfoF: 0.79, lfoDepth: 420, gain: 0.20, pan: 0.0 }
      ];
      configs.forEach(cfg => {
        const src = makeLoopSource(pinkBuf);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = cfg.freq;
        bp.Q.value = cfg.q;
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        lfo.frequency.value = cfg.lfoF;
        lg.gain.value = cfg.lfoDepth;
        lfo.connect(lg); lg.connect(bp.frequency);
        const g = ctx.createGain();
        g.gain.value = cfg.gain;
        src.connect(bp); bp.connect(g);
        connectWithPan(g, asmrMasterGain, cfg.pan);
        src.start(); lfo.start();
        nodes.push(lfo);
      });

      // Natural Resonant Water-Bubble Plinks (Formant-filtered splash + rising meniscus bubble)
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted || document.hidden) return;
        if (Math.random() > 0.58) return;
        const now = ctx.currentTime;
        const pan = (Math.random() * 1.5) - 0.75;

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const baseF = 480 + Math.random() * 620;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.exponentialRampToValueAtTime(baseF * 1.52, now + 0.048);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.032 + Math.random() * 0.028, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
        osc.connect(g);
        const outNode = connectWithPan(g, asmrMasterGain, pan);
        autoCleanupVoice(osc, outNode);
        osc.start(now);
        osc.stop(now + 0.068);
      }, 115);
      timers.push(iv);

    } else if (targetId === 'waves') {
      // Phase 1: Deep Rolling Ocean Swell (~9.0s period)
      const swell = makeLoopSource(brownBuf);
      const swellLP = ctx.createBiquadFilter();
      swellLP.type = 'lowpass';
      swellLP.frequency.value = 390;
      const swellG = ctx.createGain();
      swellG.gain.value = 0.48;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11; // ~9.1s wave cycle
      const lfoToF = ctx.createGain(); lfoToF.gain.value = 310;
      const lfoToA = ctx.createGain(); lfoToA.gain.value = 0.34;
      lfo.connect(lfoToF); lfoToF.connect(swellLP.frequency);
      lfo.connect(lfoToA); lfoToA.connect(swellG.gain);

      swell.connect(swellLP); swellLP.connect(swellG); swellG.connect(asmrMasterGain);
      swell.start(); lfo.start();
      nodes.push(lfo);

      // Phase 2: Cresting White-Foam Shoreline Wash (Sizzling high shimmer as wave breaks & recedes)
      const foam = makeLoopSource(pinkBuf);
      const foamBP = ctx.createBiquadFilter();
      foamBP.type = 'bandpass';
      foamBP.frequency.value = 1150;
      foamBP.Q.value = 0.75;
      const foamG = ctx.createGain();
      foamG.gain.value = 0.22;

      const foamLfo = ctx.createOscillator();
      foamLfo.type = 'sine';
      foamLfo.frequency.value = 0.11;
      const foamLfoG = ctx.createGain();
      foamLfoG.gain.value = 0.20;
      foamLfo.connect(foamLfoG); foamLfoG.connect(foamG.gain);

      foam.connect(foamBP); foamBP.connect(foamG); foamG.connect(asmrMasterGain);
      foam.start();
      foamLfo.start(ctx.currentTime + 1.25); // 1.25s crest lag after deep swell!
      nodes.push(foamLfo);

    } else if (targetId === 'fire') {
      // Layer 1: Warm Hearth Convection Rumble (Stereo Brown Noise)
      const hearth = makeLoopSource(brownBuf);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 195;
      const g = ctx.createGain();
      g.gain.value = 0.72;
      hearth.connect(lp); lp.connect(g); g.connect(asmrMasterGain);
      hearth.start();

      // Layer 2: Soft Flame Licks (Mid-low warmth)
      const flame = makeLoopSource(pinkBuf);
      const fBP = ctx.createBiquadFilter();
      fBP.type = 'bandpass';
      fBP.frequency.value = 420;
      fBP.Q.value = 1.4;
      const fg = ctx.createGain();
      fg.gain.value = 0.18;
      flame.connect(fBP); fBP.connect(fg); fg.connect(asmrMasterGain);
      flame.start();

      // Layer 3: Zero-GC Two-Stage Dry Wood Snap + Warm Ember Pop
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted || document.hidden) return;
        if (Math.random() > 0.60) return;
        const now = ctx.currentTime;
        const pan = (Math.random() * 0.9) - 0.45;

        const s = ctx.createBufferSource();
        s.buffer = grains.crackle;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        const isPop = Math.random() < 0.32;
        bp.frequency.value = isPop ? (620 + Math.random() * 520) : (2200 + Math.random() * 2600);
        bp.Q.value = isPop ? 2.4 : 1.5;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime((isPop ? 0.22 : 0.15) + Math.random() * 0.14, now);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        s.connect(bp); bp.connect(cg);
        const outNode = connectWithPan(cg, asmrMasterGain, pan);
        autoCleanupVoice(s, outNode);
        s.start(now);
      }, 95);
      timers.push(iv);

    } else if (targetId === 'forest') {
      // Stereo Swaying Leaf Canopy Breeze (Left & Right phase-offset wind swells)
      [-0.55, 0.55].forEach((pan, idx) => {
        const wind = makeLoopSource(pinkBuf);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 720 + idx * 160;
        bp.Q.value = 1.05;
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        lfo.frequency.value = idx === 0 ? 0.14 : 0.19;
        lg.gain.value = 260;
        lfo.connect(lg); lg.connect(bp.frequency);
        const g = ctx.createGain();
        g.gain.value = 0.28;
        wind.connect(bp); bp.connect(g);
        connectWithPan(g, asmrMasterGain, pan);
        wind.start(); lfo.start();
        nodes.push(lfo);
      });

      // Melodic 3-Note Natural Songbird Syrinx Phrases panned across trees
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted || document.hidden) return;
        if (Math.random() > 0.38) return;
        const now = ctx.currentTime;
        const baseF = 2100 + Math.random() * 950;
        const pan = (Math.random() * 1.5) - 0.75;
        const ratios = Math.random() < 0.5 ? [1, 1.22, 1.48] : [1.25, 1.0, 1.34];

        ratios.forEach((ratio, idx) => {
          const t0 = now + idx * 0.115;
          const osc = ctx.createOscillator();
          const cg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseF * ratio * 0.94, t0);
          osc.frequency.exponentialRampToValueAtTime(baseF * ratio * 1.08, t0 + 0.055);
          osc.frequency.exponentialRampToValueAtTime(baseF * ratio * 0.98, t0 + 0.095);
          cg.gain.setValueAtTime(0.0001, t0);
          cg.gain.linearRampToValueAtTime(0.036, t0 + 0.016);
          cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.10);
          osc.connect(cg);
          const outNode = connectWithPan(cg, asmrMasterGain, pan);
          autoCleanupVoice(osc, outNode);
          osc.start(t0);
          osc.stop(t0 + 0.11);
        });
      }, 1550);
      timers.push(iv);

    } else if (targetId === 'study') {
      // Cozy Quiet Library Air Tone
      const air = makeLoopSource(brownBuf);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      const g = ctx.createGain();
      g.gain.value = 0.24;
      air.connect(lp); lp.connect(g); g.connect(asmrMasterGain);
      air.start();

      // Natural Human Cadence Lubed PBT Mechanical Keyboard Typing + Soft Book Page Turns!
      let burstRemaining = 5;
      let pauseTicks = 0;
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted || document.hidden) return;
        const now = ctx.currentTime;

        if (pauseTicks > 0) {
          pauseTicks--;
          // Occasional soft paper page turn during thinking pause
          if (pauseTicks === 2 && Math.random() < 0.24) {
            const pg = ctx.createBufferSource();
            pg.buffer = grains.page;
            const pBP = ctx.createBiquadFilter();
            pBP.type = 'bandpass';
            pBP.frequency.value = 2400;
            pBP.Q.value = 0.9;
            const pG = ctx.createGain();
            pG.gain.setValueAtTime(0.0001, now);
            pG.gain.linearRampToValueAtTime(0.075, now + 0.05);
            pG.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            pg.connect(pBP); pBP.connect(pG);
            const outP = connectWithPan(pG, asmrMasterGain, 0.25);
            autoCleanupVoice(pg, outP);
            pg.start(now);
          }
          return;
        }

        if (Math.random() > 0.78) return;

        // 1) Deep dampened PBT keycap bottom-out "thock"
        const pan = (Math.random() * 0.36) - 0.18;
        const isSpacebar = burstRemaining === 1 && Math.random() < 0.55;
        const thock = ctx.createOscillator();
        const tg = ctx.createGain();
        thock.type = 'sine';
        const f0 = isSpacebar ? 138 : (175 + Math.random() * 48);
        thock.frequency.setValueAtTime(f0, now);
        thock.frequency.exponentialRampToValueAtTime(isSpacebar ? 58 : 72, now + 0.026);
        tg.gain.setValueAtTime(0.095 + Math.random() * 0.04, now);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

        // 2) Subtle tactile switch stem micro-click
        const tick = ctx.createBufferSource();
        tick.buffer = grains.keyTick;
        const kBP = ctx.createBiquadFilter();
        kBP.type = 'bandpass';
        kBP.frequency.value = isSpacebar ? 1450 : (2100 + Math.random() * 700);
        kBP.Q.value = 1.8;
        const kg = ctx.createGain();
        kg.gain.setValueAtTime(0.055 + Math.random() * 0.03, now);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

        const mix = ctx.createGain();
        thock.connect(tg); tg.connect(mix);
        tick.connect(kBP); kBP.connect(kg); kg.connect(mix);
        const outNode = connectWithPan(mix, asmrMasterGain, pan);
        autoCleanupVoice(thock, outNode);

        thock.start(now);
        thock.stop(now + 0.038);
        tick.start(now);

        burstRemaining--;
        if (burstRemaining <= 0) {
          burstRemaining = 3 + Math.floor(Math.random() * 7);
          pauseTicks = 3 + Math.floor(Math.random() * 7);
        }
      }, 125);
      timers.push(iv);
    }

    activeAsmrCleanup = () => {
      timers.forEach(t => clearInterval(t));
      nodes.forEach(n => {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
    };
  }

  // ==========================================================================
  // STUDIO MULTI-HARMONIC INSTRUMENT SYNTHESIS & HARDWARE-CLOCKED SEQUENCER
  // ==========================================================================
  function playInstrumentVoice(freq, t0, dur, gainVal, inst = 'rhodes', role = 'chord', pan = 0) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const t = Math.max(ctx.currentTime, t0);

    // 1. Sub / Upright Acoustic Bass Voice
    if (role === 'bass') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = inst === 'chiptune' ? 'triangle' : (inst === 'city_synth' ? 'sawtooth' : 'triangle');
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      sub.frequency.setValueAtTime(freq, t);

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(inst === 'city_synth' ? 680 : 390, t);
      flt.frequency.exponentialRampToValueAtTime(210, t + Math.min(dur, 0.35));

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const subG = ctx.createGain();
      subG.gain.value = 0.55;
      osc.connect(flt);
      sub.connect(subG); subG.connect(flt);
      flt.connect(g);
      g.connect(bgmGain);

      autoCleanupVoice(osc, g);
      osc.start(t); sub.start(t);
      osc.stop(t + dur + 0.03); sub.stop(t + dur + 0.03);
      return;
    }

    // 2. Retro 8-Bit Chiptune Console Voice
    if (inst === 'chiptune') {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = role === 'melody' ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(role === 'melody' ? 3200 : 2200, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(flt); flt.connect(g);
      const out = connectWithPan(g, bgmGain, pan);
      autoCleanupVoice(osc, out);
      osc.start(t);
      osc.stop(t + dur + 0.025);
      return;
    }

    // 3. Multi-Harmonic Acoustic & Electric Studio Instruments
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    const voiceOut = ctx.createGain();
    voiceOut.gain.setValueAtTime(0.0001, t);

    const oscMain = ctx.createOscillator();
    const oscSecond = ctx.createOscillator();
    const secGain = ctx.createGain();

    if (inst === 'rhodes') {
      // Warm Fender Rhodes: pure fundamental + bell tine overtone (3x freq, rapid 85ms decay)
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, t);
      oscSecond.type = 'sine';
      oscSecond.frequency.setValueAtTime(freq * (role === 'melody' ? 2 : 3), t);

      secGain.gain.setValueAtTime(role === 'melody' ? 0.22 : 0.12, t);
      secGain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

      flt.frequency.setValueAtTime(role === 'melody' ? 2800 : 1950, t);
      flt.frequency.exponentialRampToValueAtTime(1150, t + dur);

      voiceOut.gain.linearRampToValueAtTime(gainVal, t + 0.012);
      voiceOut.gain.exponentialRampToValueAtTime(gainVal * 0.42, t + Math.min(dur * 0.35, 0.22));
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    } else if (inst === 'grand_piano') {
      // Studio Felt Grand Piano: triangle string + detuned sine unison + dynamic velocity filter bloom
      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, t);
      oscSecond.type = 'sine';
      oscSecond.frequency.setValueAtTime(freq * 2.0012, t);

      secGain.gain.setValueAtTime(role === 'melody' ? 0.24 : 0.14, t);
      secGain.gain.exponentialRampToValueAtTime(0.002, t + Math.min(dur * 0.55, 0.38));

      const peakCut = role === 'melody' ? 3600 : 2300;
      flt.frequency.setValueAtTime(peakCut, t);
      flt.frequency.exponentialRampToValueAtTime(820, t + dur);

      voiceOut.gain.linearRampToValueAtTime(gainVal, t + 0.010);
      voiceOut.gain.exponentialRampToValueAtTime(gainVal * 0.46, t + Math.min(dur * 0.32, 0.24));
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);

    } else if (inst === 'acoustic_guitar') {
      // Plucked Fingerstyle Guitar + Glockenspiel Bell Shimmer on Melody
      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, t);
      oscSecond.type = 'sine';
      oscSecond.frequency.setValueAtTime(role === 'melody' ? freq * 2 : freq * 1.0025, t);

      secGain.gain.setValueAtTime(role === 'melody' ? 0.26 : 0.22, t);
      secGain.gain.exponentialRampToValueAtTime(0.002, t + (role === 'melody' ? 0.26 : dur * 0.8));

      flt.frequency.setValueAtTime(4100, t);
      flt.frequency.exponentialRampToValueAtTime(1050, t + 0.16);

      voiceOut.gain.linearRampToValueAtTime(gainVal, t + 0.007);
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    } else if (inst === 'music_box') {
      // Swiss Crystal Music Box: pure chime + 2x & 4.01x metallic bell partials
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, t);
      oscSecond.type = 'sine';
      oscSecond.frequency.setValueAtTime(freq * 4.01, t);

      secGain.gain.setValueAtTime(0.14, t);
      secGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);

      flt.frequency.setValueAtTime(5200, t);
      voiceOut.gain.linearRampToValueAtTime(gainVal, t + 0.006);
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.14);

    } else if (inst === 'city_synth') {
      // 80s Juno Stereo Detuned Chorus Pad / Lead
      oscMain.type = 'sawtooth';
      oscMain.frequency.setValueAtTime(freq * 0.9965, t);
      oscSecond.type = 'triangle';
      oscSecond.frequency.setValueAtTime(freq * 1.0035, t);
      secGain.gain.setValueAtTime(0.75, t);

      flt.Q.value = 1.6;
      flt.frequency.setValueAtTime(role === 'melody' ? 3200 : 1850, t);
      flt.frequency.exponentialRampToValueAtTime(role === 'melody' ? 1400 : 950, t + dur);

      voiceOut.gain.linearRampToValueAtTime(gainVal * 0.68, t + (role === 'melody' ? 0.015 : 0.035));
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    } else {
      // 'jazz_ep': Velvet Wurlitzer Chords + Breathy Vibrato Flute/Vibraphone Lead
      oscMain.type = role === 'melody' ? 'sine' : 'triangle';
      oscMain.frequency.setValueAtTime(freq, t);
      oscSecond.type = 'sine';
      oscSecond.frequency.setValueAtTime(freq * 2, t);
      secGain.gain.setValueAtTime(role === 'melody' ? 0.18 : 0.12, t);
      secGain.gain.exponentialRampToValueAtTime(0.01, t + dur * 0.7);

      if (role === 'melody' && dur > 0.25) {
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        vib.frequency.value = 5.1;
        vibG.gain.setValueAtTime(0.001, t);
        vibG.gain.linearRampToValueAtTime(freq * 0.0065, t + 0.18);
        vib.connect(vibG); vibG.connect(oscMain.frequency);
        vib.start(t); vib.stop(t + dur + 0.05);
      }

      flt.frequency.setValueAtTime(role === 'melody' ? 2400 : 1650, t);
      voiceOut.gain.linearRampToValueAtTime(gainVal, t + (role === 'melody' ? 0.024 : 0.014));
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }

    oscMain.connect(flt);
    oscSecond.connect(secGain);
    secGain.connect(flt);
    flt.connect(voiceOut);

    const out = connectWithPan(voiceOut, bgmGain, pan);
    autoCleanupVoice(oscMain, out);

    const stopAt = t + dur + 0.16;
    oscMain.start(t);
    oscSecond.start(t);
    oscMain.stop(stopAt);
    oscSecond.stop(stopAt);
  }

  function scheduleStudioKick(t0, punchy = false) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const t = Math.max(ctx.currentTime, t0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punchy ? 132 : 112, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.105);
    g.gain.setValueAtTime(punchy ? 0.22 : 0.19, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.135);
    osc.connect(g); g.connect(bgmGain);
    autoCleanupVoice(osc, g);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  function scheduleRimSnare(t0, softRim = false) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const t = Math.max(ctx.currentTime, t0);
    const grains = getImpulseBuffers();

    // Crisp filtered snare/rim noise transient
    const src = ctx.createBufferSource();
    src.buffer = grains.brush;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = softRim ? 1850 : 2450;
    bp.Q.value = softRim ? 2.4 : 1.1;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(softRim ? 0.055 : 0.075, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + (softRim ? 0.036 : 0.055));

    // Warm wooden body tone
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(softRim ? 360 : 195, t);
    body.frequency.exponentialRampToValueAtTime(125, t + 0.032);
    bg.gain.setValueAtTime(softRim ? 0.05 : 0.065, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

    const mix = ctx.createGain();
    src.connect(bp); bp.connect(ng); ng.connect(mix);
    body.connect(bg); bg.connect(mix);
    mix.connect(bgmGain);
    autoCleanupVoice(body, mix);

    src.start(t);
    body.start(t);
    body.stop(t + 0.045);
  }

  function scheduleHiHatBrush(t0, accent = false) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const t = Math.max(ctx.currentTime, t0);
    const grains = getImpulseBuffers();
    const src = ctx.createBufferSource();
    src.buffer = accent ? grains.brush : grains.shaker;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = accent ? 3400 : 5600;

    const g = ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.052 : 0.026, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (accent ? 0.048 : 0.028));

    src.connect(hp); hp.connect(g);
    const out = connectWithPan(g, bgmGain, accent ? -0.14 : 0.14);
    autoCleanupVoice(src, out);
    src.start(t);
  }

  function scheduleSequencerStep(track, step, stepTime, eighthSec) {
    if (localMuted || !roomMusicState.playing) return;

    const stepsPerBar = track.meter === 3 ? 6 : 4;
    const chordIdx = Math.floor(step / stepsPerBar) % track.chords.length;
    const chord = track.chords[chordIdx];
    const subStep = step % stepsPerBar;
    const inst = track.inst || 'rhodes';
    const is8Bit = inst === 'chiptune';

    const chordGain = is8Bit ? 0.045 : (inst === 'city_synth' ? 0.085 : 0.105);
    const melGain = is8Bit ? 0.068 : 0.158;

    // 1. Expressive Rolled Chords + Walking / Groove Bass
    if (subStep === 0) {
      const chordDur = eighthSec * (stepsPerBar - 0.12);
      chord.forEach((m, idx) => {
        const strumOffset = is8Bit ? 0 : idx * 0.019;
        const notePan = -0.22 + (idx / Math.max(1, chord.length - 1)) * 0.44;
        playInstrumentVoice(midiToFreq(m), stepTime + strumOffset, chordDur, chordGain, inst, 'chord', notePan);
      });
      // Root Bass on downbeat
      const bassRoot = chord[0] >= 52 ? chord[0] - 12 : chord[0];
      playInstrumentVoice(midiToFreq(bassRoot), stepTime, eighthSec * 2.4, 0.175, inst, 'bass', 0);
    } else if (subStep === 2 && track.meter !== 3 && (inst === 'jazz_ep' || inst === 'city_synth' || inst === 'rhodes')) {
      // Walking / Syncopated Fifth Bass on beat 3!
      const fifthMidi = (chord[0] >= 52 ? chord[0] - 12 : chord[0]) + 7;
      playInstrumentVoice(midiToFreq(fifthMidi), stepTime, eighthSec * 1.85, 0.13, inst, 'bass', 0);
    }

    // 2. Delicate Stereo Arpeggio Accompaniment
    if (track.arp && subStep > 0) {
      const arpMidi = chord[subStep % chord.length] + (track.meter === 3 && subStep >= 3 ? 12 : 0);
      const arpPan = (subStep % 2 === 0) ? -0.28 : 0.28;
      playInstrumentVoice(midiToFreq(arpMidi), stepTime, eighthSec * 1.45, 0.072, inst, 'chord', arpPan);
    }

    // 3. Lead Cantabile Melody with Natural Swing Micro-Timing
    const melMidi = track.melody[step % track.melody.length];
    if (melMidi) {
      const swingSec = (step % 2 === 1 && !is8Bit && track.meter !== 3 && track.perc !== 'pop') ? (eighthSec * 0.11) : 0;
      playInstrumentVoice(midiToFreq(melMidi), stepTime + swingSec, eighthSec * 1.92, melGain, inst, 'melody', 0.08);
    }

    // 4. Studio Drum & Brush Percussion Groove
    if (track.perc === 'lofi') {
      if (subStep === 0) scheduleStudioKick(stepTime, false);
      else if (subStep === 2) scheduleRimSnare(stepTime, false);
      scheduleHiHatBrush(stepTime + (subStep % 2 === 1 ? eighthSec * 0.09 : 0), subStep === 2);
    } else if (track.perc === 'pop') {
      if (subStep === 0) scheduleStudioKick(stepTime, true);
      else if (subStep === 2) scheduleRimSnare(stepTime, false);
      scheduleHiHatBrush(stepTime, subStep % 2 === 0);
    } else if (track.perc === 'brush') {
      scheduleHiHatBrush(stepTime + (subStep % 2 === 1 ? eighthSec * 0.12 : 0), subStep === 0 || subStep === 2);
    } else if (track.perc === 'bossa') {
      if (subStep === 0) scheduleStudioKick(stepTime, false);
      if (subStep === 1 || subStep === 3) scheduleRimSnare(stepTime, true);
      scheduleHiHatBrush(stepTime, subStep === 2);
    }
  }

  function stopSequencer() {
    if (lookaheadTimer) {
      clearInterval(lookaheadTimer);
      lookaheadTimer = null;
    }
    if (customAudio) {
      try { customAudio.pause(); } catch (_) {}
    }
    updateGains();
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
      updateGains();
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
    waitingForGesture = !running;

    const track = TRACKS.find(t => t.id === roomMusicState.trackId) || TRACKS[0];
    updateGains();

    const eighthSec = (60 / track.bpm) * 0.5;
    const totalSteps = Math.max(track.melody.length, (track.meter === 3 ? 6 : 4) * track.chords.length);
    stepIndex = 0;
    nextStepAudioTime = ctx ? (ctx.currentTime + 0.025) : 0;

    const LOOKAHEAD_WINDOW_SEC = 0.12;
    const schedulerTick = () => {
      if (!roomMusicState.playing) return;
      if (!ctx || ctx.state !== 'running') {
        waitingForGesture = true;
        return;
      }
      waitingForGesture = false;

      // Smoothly resync clock after tab backgrounding without firing a burst of queued notes!
      if (nextStepAudioTime < ctx.currentTime - 0.16) {
        nextStepAudioTime = ctx.currentTime + 0.02;
      }

      let guard = 0;
      while (nextStepAudioTime < ctx.currentTime + LOOKAHEAD_WINDOW_SEC && guard < 8) {
        scheduleSequencerStep(track, stepIndex, nextStepAudioTime, eighthSec);
        nextStepAudioTime += eighthSec;
        stepIndex = (stepIndex + 1) % totalSteps;
        guard++;
      }
    };

    schedulerTick();
    lookaheadTimer = setInterval(schedulerTick, 28);
  }

  function handleUserGestureUnlock() {
    const anyActive = roomMusicState.playing || roomMusicState.asmrId !== 'none';
    if (!anyActive) return;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (waitingForGesture) {
          waitingForGesture = false;
          if (roomMusicState.playing) startSequencer();
          if (roomMusicState.asmrId !== 'none') syncAsmrEngine();
          notifyUI();
        }
      }).catch(() => {});
    } else if (waitingForGesture) {
      if (roomMusicState.playing) startSequencer();
      if (roomMusicState.asmrId !== 'none') syncAsmrEngine();
      notifyUI();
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

  function getCurrentAsmrMeta() {
    return ASMR_PRESETS.find(a => a.id === roomMusicState.asmrId) || ASMR_PRESETS[0];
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
      asmrId: roomMusicState.asmrId,
      asmr: getCurrentAsmrMeta(),
      asmrPresets: ASMR_PRESETS,
      asmrVolume,
      localMuted,
      localVolume,
      waitingForGesture,
      track: getCurrentTrackMeta(),
      tracks: TRACKS
    };
  }

  window.CoupleMusic = {
    TRACKS,
    ASMR_PRESETS,
    onChange(fn) {
      onStateChangeCb = fn;
      notifyUI();
    },
    getSnapshot,
    isPlaying() {
      return Boolean(roomMusicState.playing || roomMusicState.asmrId !== 'none');
    },
    isBgmPlaying() {
      return Boolean(roomMusicState.playing);
    },
    isAudibleLocally() {
      return Boolean((roomMusicState.playing || roomMusicState.asmrId !== 'none') && !localMuted && !waitingForGesture);
    },
    setRoomMusic(nextState, fromRemote = false) {
      if (!nextState || typeof nextState !== 'object') return;
      const bgmChanged =
        Boolean(nextState.playing) !== roomMusicState.playing ||
        (nextState.trackId && nextState.trackId !== roomMusicState.trackId) ||
        (nextState.customUrl !== undefined && nextState.customUrl !== roomMusicState.customUrl);
      const asmrChanged =
        nextState.asmrId !== undefined && nextState.asmrId !== roomMusicState.asmrId;

      roomMusicState.playing = Boolean(nextState.playing);
      if (nextState.trackId) roomMusicState.trackId = nextState.trackId;
      if (nextState.customUrl !== undefined) roomMusicState.customUrl = nextState.customUrl;
      if (nextState.asmrId !== undefined) roomMusicState.asmrId = nextState.asmrId || 'none';
      if (nextState.updatedBy) roomMusicState.updatedBy = nextState.updatedBy;

      if (bgmChanged || !fromRemote) {
        if (roomMusicState.playing) startSequencer();
        else stopSequencer();
      }
      if (asmrChanged || !fromRemote) {
        syncAsmrEngine();
      }
      notifyUI();
    },
    togglePlay() {
      ensureAudioContext();
      roomMusicState.playing = !roomMusicState.playing;
      if (roomMusicState.playing) startSequencer();
      else stopSequencer();
      syncAsmrEngine();
      notifyUI();
      return { ...roomMusicState };
    },
    selectTrack(trackId, customUrl = '') {
      ensureAudioContext();
      roomMusicState.trackId = trackId;
      if (trackId === 'custom') roomMusicState.customUrl = customUrl;
      roomMusicState.playing = true;
      startSequencer();
      syncAsmrEngine();
      notifyUI();
      return { ...roomMusicState };
    },
    nextTrack() {
      ensureAudioContext();
      const idx = TRACKS.findIndex(t => t.id === roomMusicState.trackId);
      const next = TRACKS[(idx + 1 + TRACKS.length) % TRACKS.length];
      roomMusicState.trackId = next.id;
      roomMusicState.playing = true;
      startSequencer();
      syncAsmrEngine();
      notifyUI();
      return { ...roomMusicState };
    },
    prevTrack() {
      ensureAudioContext();
      const idx = TRACKS.findIndex(t => t.id === roomMusicState.trackId);
      const prev = TRACKS[(idx - 1 + TRACKS.length) % TRACKS.length];
      roomMusicState.trackId = prev.id;
      roomMusicState.playing = true;
      startSequencer();
      syncAsmrEngine();
      notifyUI();
      return { ...roomMusicState };
    },
    selectAsmr(asmrId) {
      ensureAudioContext();
      roomMusicState.asmrId = (roomMusicState.asmrId === asmrId && asmrId !== 'none') ? 'none' : (asmrId || 'none');
      syncAsmrEngine();
      updateGains();
      notifyUI();
      return { ...roomMusicState };
    },
    toggleLocalMute() {
      localMuted = !localMuted;
      localStorage.setItem('couple_bgm_muted', localMuted ? '1' : '0');
      if (!localMuted) {
        ensureAudioContext();
        if (roomMusicState.asmrId !== 'none') syncAsmrEngine();
      }
      updateGains();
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
      updateGains();
      notifyUI();
    },
    setAsmrVolume(v) {
      asmrVolume = Math.max(0, Math.min(1, Number(v)));
      localStorage.setItem('couple_asmr_vol', String(asmrVolume));
      if (asmrVolume > 0 && localMuted) {
        localMuted = false;
        localStorage.setItem('couple_bgm_muted', '0');
      }
      ensureAudioContext();
      updateGains();
      notifyUI();
    },
    serialize() {
      return {
        playing: roomMusicState.playing,
        trackId: roomMusicState.trackId,
        customUrl: roomMusicState.customUrl,
        asmrId: roomMusicState.asmrId
      };
    }
  };
})();
