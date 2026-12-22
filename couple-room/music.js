/* ==========================================================================
   Couple Room Shared PC Music & Nature ASMR Studio (music.js v2)
   - 10 Rich Multi-Genre BGM Channels (Lo-Fi, Jazz, Acoustic, Ghibli Waltz,
     City-Pop, Music Box, Fireplace R&B, Classical Nocturne, Bossa Nova, 8-Bit)
   - 6 Layerable Procedural Nature ASMR Channels (Rain, Stream/Water, Ocean Waves,
     Campfire, Forest Breeze & Birds, Cozy Study Typing)
   - Play BGM solo, ASMR solo, or Mix BGM + ASMR simultaneously in real-time sync!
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
      perc: 'lofi',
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
      perc: 'brush',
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
      title: '설레는 한강 산책 어쿠스틱',
      subtitle: 'Bright Acoustic Pluck & Bell Melody',
      colorA: '#10b981',
      colorB: '#3b82f6',
      bpm: 92,
      wave: 'triangle',
      perc: 'lofi',
      arp: true,
      chords: [
        [55, 59, 62, 67], // G
        [54, 57, 62, 66], // D/F#
        [52, 55, 59, 64], // Em7
        [48, 52, 55, 62]  // Cadd9
      ],
      melody: [74, 71, 67, null, 74, 76, 74, null, 71, 74, 76, 79, 74, null, null, null]
    },
    {
      id: 'ghibli_waltz',
      title: '동화 속 회전목마 피아노 왈츠',
      subtitle: '3/4 Nostalgic Cinema Waltz & Celesta',
      colorA: '#f43f5e',
      colorB: '#fb923c',
      bpm: 106,
      meter: 3, // 12-step 3/4 waltz!
      wave: 'sine',
      perc: 'none',
      arp: true,
      chords: [
        [55, 58, 62, 67], // Gm
        [51, 55, 58, 63], // EbMaj7
        [53, 57, 60, 65], // F
        [50, 54, 57, 62]  // D7
      ],
      melody: [74, null, 77, 79, null, 77, 75, null, 74, 72, null, 70]
    },
    {
      id: 'city_pop',
      title: '여름밤 해안도로 시티팝',
      subtitle: '80s Sunset Synth Pad & Groovy Bass',
      colorA: '#ec4899',
      colorB: '#06b6d4',
      bpm: 104,
      wave: 'triangle',
      perc: 'pop',
      chords: [
        [53, 57, 60, 64], // Fmaj7
        [52, 56, 59, 62], // E7
        [57, 60, 64, 67], // Am7
        [55, 58, 62, 65]  // Gm7
      ],
      melody: [76, null, 74, 72, null, 76, 79, null, 81, 79, null, 76, 74, null, 72, null]
    },
    {
      id: 'rainy_lullaby',
      title: '별빛 오르골 자장가',
      subtitle: 'Crystal Music Box & Dreamy Lullaby',
      colorA: '#0ea5e9',
      colorB: '#312e81',
      bpm: 62,
      wave: 'sine',
      perc: 'none',
      arp: true,
      chords: [
        [60, 64, 67, 71], // Cmaj7 high
        [57, 60, 64, 69], // Am7
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 65]  // G7
      ],
      melody: [79, null, 76, null, 72, 74, 76, null, 77, null, 74, null, 71, 72, 74, null]
    },
    {
      id: 'fireplace_rnb',
      title: '벽난로 앞 겨울 R&B 소울',
      subtitle: 'Cozy Neo-Soul Chords & Mellow Groove',
      colorA: '#b45309',
      colorB: '#7c2d12',
      bpm: 72,
      wave: 'sine',
      perc: 'lofi',
      chords: [
        [51, 55, 58, 62], // Ebmaj7
        [48, 51, 55, 58], // Cm7
        [53, 56, 60, 63], // Fm7
        [46, 50, 53, 56]  // Bb7
      ],
      melody: [70, null, 74, 75, null, 70, 67, null, 68, 70, 72, null, 70, null, null, null]
    },
    {
      id: 'classic_nocturne',
      title: '달빛 쇼팽풍 피아노 녹턴',
      subtitle: 'Romantic Classical Arpeggio & Solo Piano',
      colorA: '#334155',
      colorB: '#6366f1',
      bpm: 60,
      wave: 'sine',
      perc: 'none',
      arp: true,
      chords: [
        [48, 55, 60, 63], // Cm
        [44, 51, 56, 60], // Ab
        [41, 48, 53, 56], // Fm
        [43, 50, 55, 59]  // G7
      ],
      melody: [72, null, 75, null, 74, 72, 68, null, 68, 72, 70, null, 67, null, null, null]
    },
    {
      id: 'bossa_terrace',
      title: '일요일 브런치 보사노바',
      subtitle: 'Sunny Terrace Bossa Rhythm & Soft Flute',
      colorA: '#059669',
      colorB: '#eab308',
      bpm: 88,
      wave: 'sine',
      perc: 'brush',
      arp: true,
      chords: [
        [50, 54, 57, 61], // Dmaj7
        [49, 52, 57, 61], // A/C#
        [47, 50, 54, 57], // Bm7
        [52, 55, 59, 62]  // Em7
      ],
      melody: [73, null, 71, 69, null, 66, 69, null, 71, null, 69, 67, 66, null, null, null]
    },
    {
      id: 'arcade_pop',
      title: '통통 튀는 레트로 오락실',
      subtitle: '8-Bit Chiptune Duet (미니게임 추천!)',
      colorA: '#f59e0b',
      colorB: '#ef4444',
      bpm: 116,
      wave: 'square',
      perc: 'pop',
      chords: [
        [48, 55, 60, 64], // C
        [55, 59, 62, 67], // G
        [57, 60, 64, 69], // Am
        [53, 57, 60, 65]  // F
      ],
      melody: [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 84, 79, 77, 76, 74, 72]
    }
  ];

  const ASMR_PRESETS = [
    { id: 'none',   icon: '🔇', title: 'ASMR 끄기',      subtitle: '자연 환경음 없음' },
    { id: 'rain',   icon: '🌧️', title: '창밖 빗소리',    subtitle: '촉촉한 빗방울과 지붕 빗소리' },
    { id: 'stream', icon: '💧', title: '시냇물·물소리',  subtitle: '졸졸 흐르는 맑은 계곡 물소리' },
    { id: 'waves',  icon: '🌊', title: '밤바다 파도',    subtitle: '밀려오고 부서지는 해변 파도' },
    { id: 'fire',   icon: '🔥', title: '장작 모닥불',    subtitle: '타닥타닥 포근한 벽난로 불멍' },
    { id: 'forest', icon: '🌲', title: '숲속 바람·새',   subtitle: '나뭇잎 바람과 청아한 산새' },
    { id: 'study',  icon: '⌨️', title: '서재·타건음',    subtitle: '공부 집중용 도서관·키보드 소리' }
  ];

  let ctx = null;
  let bgmGain = null;
  let asmrMasterGain = null;
  let noiseBuffer = null;
  let activeAsmrCleanup = null;
  let activeAsmrRunningId = 'none';

  let stepTimer = null;
  let stepIndex = 0;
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

  let bgmWarmFilter = null;
  let masterComp = null;

  function ensureAudioContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      // Studio Mastering Bus: Warmth Low-Pass + Stereo Tape-Echo Ambience + Gentle Dynamics Compressor
      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -18;
      masterComp.knee.value = 24;
      masterComp.ratio.value = 3.0;
      masterComp.attack.value = 0.008;
      masterComp.release.value = 0.22;
      masterComp.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.0001;

      bgmWarmFilter = ctx.createBiquadFilter();
      bgmWarmFilter.type = 'lowpass';
      bgmWarmFilter.frequency.value = 3800;
      bgmWarmFilter.Q.value = 0.58;

      bgmGain.connect(bgmWarmFilter);
      bgmWarmFilter.connect(masterComp);

      // Subtle stereo acoustic space send (0% CPU buffer allocation, lush musical tail!)
      if (typeof ctx.createDelay === 'function' && typeof ctx.createChannelMerger === 'function') {
        const delayL = ctx.createDelay(1.0);
        const delayR = ctx.createDelay(1.0);
        delayL.delayTime.value = 0.21;
        delayR.delayTime.value = 0.33;

        const echoLP = ctx.createBiquadFilter();
        echoLP.type = 'lowpass';
        echoLP.frequency.value = 1650;

        const fbGain = ctx.createGain();
        fbGain.gain.value = 0.26;

        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.22;

        const merger = ctx.createChannelMerger(2);

        bgmWarmFilter.connect(echoLP);
        echoLP.connect(delayL);
        echoLP.connect(delayR);
        delayL.connect(fbGain);
        fbGain.connect(echoLP);

        delayL.connect(merger, 0, 0);
        delayR.connect(merger, 0, 1);
        merger.connect(wetGain);
        wetGain.connect(masterComp);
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

  function getPinkNoiseBuffer() {
    if (noiseBuffer && ctx) return noiseBuffer;
    const bufSize = ctx.sampleRate * 4;
    noiseBuffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      b3 = white * 0.1848;
      data[i] = (b0 + b1 + b2 + b3) * 0.11;
    }
    return noiseBuffer;
  }

  function updateGains() {
    const bgmTarget = (localMuted || !roomMusicState.playing)
      ? 0.0001
      : Math.max(0.0001, localVolume * 0.28);
    if (bgmGain && ctx) {
      bgmGain.gain.setTargetAtTime(bgmTarget, ctx.currentTime, 0.07);
    }
    const asmrTarget = (localMuted || roomMusicState.asmrId === 'none')
      ? 0.0001
      : Math.max(0.0001, asmrVolume * 0.55);
    if (asmrMasterGain && ctx) {
      asmrMasterGain.gain.setTargetAtTime(asmrTarget, ctx.currentTime, 0.12);
    }
    if (customAudio) {
      customAudio.muted = localMuted || !roomMusicState.playing;
      customAudio.volume = Math.max(0, Math.min(1, localVolume));
    }
  }

  // ==========================================================================
  // PROCEDURAL NATURE ASMR ENGINE (6 Distinct High-Realism Soundscapes)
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
    const pBuf = getPinkNoiseBuffer();

    const makeLoopNoise = () => {
      const src = ctx.createBufferSource();
      src.buffer = pBuf;
      src.loop = true;
      nodes.push(src);
      return src;
    };

    if (targetId === 'rain') {
      // 1. Continuous soft rain sheet + windowpane patter
      const src1 = makeLoopNoise();
      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = 1050;
      bp1.Q.value = 0.65;
      const g1 = ctx.createGain();
      g1.gain.value = 0.72;
      src1.connect(bp1); bp1.connect(g1); g1.connect(asmrMasterGain);
      src1.start();

      // 2. Individual raindrop patters
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted) return;
        if (Math.random() > 0.68) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f = 900 + Math.random() * 1400;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.65, now + 0.035);
        g.gain.setValueAtTime(0.035 + Math.random() * 0.04, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g); g.connect(asmrMasterGain);
        osc.start(now); osc.stop(now + 0.055);
      }, 95);
      timers.push(iv);

    } else if (targetId === 'stream') {
      // Babbling Brook / Flowing Stream Water: Dual LFO-modulated bandpass water currents + water droplet plinks!
      const srcA = makeLoopNoise();
      const bpA = ctx.createBiquadFilter();
      bpA.type = 'bandpass';
      bpA.frequency.value = 580;
      bpA.Q.value = 2.2;
      const lfoA = ctx.createOscillator();
      const lfoAGain = ctx.createGain();
      lfoA.frequency.value = 0.37;
      lfoAGain.gain.value = 210;
      lfoA.connect(lfoAGain); lfoAGain.connect(bpA.frequency);
      const gA = ctx.createGain();
      gA.gain.value = 0.62;
      srcA.connect(bpA); bpA.connect(gA); gA.connect(asmrMasterGain);
      srcA.start(); lfoA.start();
      nodes.push(lfoA);

      const srcB = makeLoopNoise();
      const bpB = ctx.createBiquadFilter();
      bpB.type = 'bandpass';
      bpB.frequency.value = 1380;
      bpB.Q.value = 3.1;
      const lfoB = ctx.createOscillator();
      const lfoBGain = ctx.createGain();
      lfoB.frequency.value = 0.61;
      lfoBGain.gain.value = 380;
      lfoB.connect(lfoBGain); lfoBGain.connect(bpB.frequency);
      const gB = ctx.createGain();
      gB.gain.value = 0.36;
      srcB.connect(bpB); bpB.connect(gB); gB.connect(asmrMasterGain);
      srcB.start(); lfoB.start();
      nodes.push(lfoB);

      // Pure crystal water bubble droplets (rising pitch bend)
      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted) return;
        if (Math.random() > 0.55) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const baseF = 520 + Math.random() * 680;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.exponentialRampToValueAtTime(baseF * 1.65, now + 0.055);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.045 + Math.random() * 0.04, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        osc.connect(g); g.connect(asmrMasterGain);
        osc.start(now); osc.stop(now + 0.085);
      }, 130);
      timers.push(iv);

    } else if (targetId === 'waves') {
      // Ocean Surf Swell (~7.8s wave period modulating filter cutoff & gain)
      const src = makeLoopNoise();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.45;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.13; // 7.7 sec ocean wave cycle

      const lfoToFreq = ctx.createGain();
      lfoToFreq.gain.value = 420;
      lfo.connect(lfoToFreq);
      lfoToFreq.connect(lp.frequency);

      const lfoToAmp = ctx.createGain();
      lfoToAmp.gain.value = 0.34;
      lfo.connect(lfoToAmp);
      lfoToAmp.connect(waveGain.gain);

      src.connect(lp); lp.connect(waveGain); waveGain.connect(asmrMasterGain);
      src.start(); lfo.start();
      nodes.push(lfo);

    } else if (targetId === 'fire') {
      // Warm fireplace low rumble + stochastic wood crackle snaps
      const src = makeLoopNoise();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 210;
      const g = ctx.createGain();
      g.gain.value = 0.85;
      src.connect(lp); lp.connect(g); g.connect(asmrMasterGain);
      src.start();

      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted) return;
        if (Math.random() > 0.62) return;
        const now = ctx.currentTime;
        const len = Math.floor(ctx.sampleRate * 0.018);
        const b = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const s = ctx.createBufferSource();
        s.buffer = b;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2400;
        bp.Q.value = 1.4;
        const cg = ctx.createGain();
        cg.gain.value = 0.14 + Math.random() * 0.18;
        s.connect(bp); bp.connect(cg); cg.connect(asmrMasterGain);
        s.start(now);
      }, 110);
      timers.push(iv);

    } else if (targetId === 'forest') {
      // Gentle breeze through leaves + occasional soft bird chirps
      const src = makeLoopNoise();
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 1.1;
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoG.gain.value = 240;
      lfo.connect(lfoG); lfoG.connect(bp.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.42;
      src.connect(bp); bp.connect(g); g.connect(asmrMasterGain);
      src.start(); lfo.start();
      nodes.push(lfo);

      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted) return;
        if (Math.random() > 0.34) return;
        const now = ctx.currentTime;
        const f1 = 2200 + Math.random() * 900;
        [0, 0.11].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const cg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f1 * (idx === 1 ? 1.18 : 1), now + offset);
          osc.frequency.exponentialRampToValueAtTime(f1 * 1.32, now + offset + 0.07);
          cg.gain.setValueAtTime(0.0001, now + offset);
          cg.gain.linearRampToValueAtTime(0.045, now + offset + 0.015);
          cg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.085);
          osc.connect(cg); cg.connect(asmrMasterGain);
          osc.start(now + offset);
          osc.stop(now + offset + 0.095);
        });
      }, 1400);
      timers.push(iv);

    } else if (targetId === 'study') {
      // Warm cozy library air + soft mechanical keyboard thocks
      const src = makeLoopNoise();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      const g = ctx.createGain();
      g.gain.value = 0.35;
      src.connect(lp); lp.connect(g); g.connect(asmrMasterGain);
      src.start();

      const iv = setInterval(() => {
        if (!ctx || ctx.state !== 'running' || localMuted) return;
        if (Math.random() > 0.65) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const kg = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190 + Math.random() * 70, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.028);
        kg.gain.setValueAtTime(0.11 + Math.random() * 0.06, now);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);
        osc.connect(kg); kg.connect(asmrMasterGain);
        osc.start(now); osc.stop(now + 0.04);
      }, 165);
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
  // BGM POLYPHONIC SEQUENCER
  // ==========================================================================
  function playNote(freq, dur, gainVal, type = 'sine', cutoff = 1800) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(bgmGain);

    osc.start(now);
    osc.stop(now + dur + 0.035);

    // Subtle warm unison shimmer on acoustic/lofi notes (skips 8-bit square & sub-bass)
    if (type !== 'square' && freq >= 180 && dur >= 0.24) {
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 1.0026, now); // +4.5 cents warm chorus
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(gainVal * 0.26, now + 0.022);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.92);
      osc2.connect(flt);
      flt.connect(g2);
      g2.connect(bgmGain);
      osc2.start(now);
      osc2.stop(now + dur + 0.035);
    }
  }

  function playBrushTick(accent = false) {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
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
    g.gain.setValueAtTime(accent ? 0.072 : 0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    src.connect(hp);
    hp.connect(g);
    g.connect(bgmGain);
    src.start(now);
  }

  function playSoftKick() {
    if (!ctx || !bgmGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    g.gain.setValueAtTime(0.21, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(g);
    g.connect(bgmGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function stopSequencer() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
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

    const stepsPerBar = track.meter === 3 ? 3 : 4;
    const totalSteps = stepsPerBar * 4;
    const eighthMs = Math.round((60 / track.bpm) * 500);
    stepIndex = 0;

    const tick = () => {
      if (!roomMusicState.playing || localMuted) {
        stepIndex = (stepIndex + 1) % totalSteps;
        return;
      }
      if (!ctx || ctx.state !== 'running') {
        waitingForGesture = true;
        return;
      }
      waitingForGesture = false;

      const chordIdx = Math.floor(stepIndex / stepsPerBar) % track.chords.length;
      const chord = track.chords[chordIdx];
      const subStep = stepIndex % stepsPerBar;

      const is8Bit = track.wave === 'square';
      const chordGain = is8Bit ? 0.045 : 0.125;
      const melGain = is8Bit ? 0.065 : 0.155;
      const cutoff = is8Bit ? 2400 : 1550;

      if (subStep === 0) {
        chord.forEach((m, idx) => {
          setTimeout(() => {
            playNote(midiToFreq(m), (eighthMs * (stepsPerBar - 0.2)) / 1000, chordGain, is8Bit ? 'triangle' : track.wave, cutoff);
          }, idx * 18);
        });
        playNote(midiToFreq(chord[0] - 12), (eighthMs * 2.8) / 1000, 0.17, 'sine', 420);
      } else if (track.arp) {
        const arpNote = chord[subStep % chord.length];
        playNote(midiToFreq(arpNote + (track.meter === 3 ? 12 : 0)), (eighthMs * 1.4) / 1000, 0.085, 'triangle', 1750);
      }

      const melMidi = track.melody[stepIndex % track.melody.length];
      if (melMidi) {
        const swingDelay = (stepIndex % 2 === 1 && !is8Bit && track.meter !== 3) ? 26 : 0;
        setTimeout(() => {
          playNote(midiToFreq(melMidi), (eighthMs * 1.85) / 1000, melGain, track.wave, is8Bit ? 3000 : 2250);
        }, swingDelay);
      }

      if (track.perc === 'lofi' || track.perc === 'pop') {
        if (subStep === 0) playSoftKick();
        else if (subStep === 2) playBrushTick(true);
        else playBrushTick(false);
      } else if (track.perc === 'brush') {
        playBrushTick(subStep === 0 || subStep === 2);
      }

      stepIndex = (stepIndex + 1) % totalSteps;
    };

    tick();
    stepTimer = setInterval(tick, eighthMs);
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
