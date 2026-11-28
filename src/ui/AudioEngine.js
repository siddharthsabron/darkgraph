/**
 * Procedural Web Audio API soundscape for DER KNOTEN // 08.11.1971.
 * Zero external audio assets; muted by default and lazy-initialized on user gesture.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.disposed = false;

    this.masterGain = null;
    this.compressor = null;
    this.droneGain = null;
    this.droneNodes = [];
    this.activeVoices = new Set();
    this._noiseBuffer = null;
  }

  /**
   * Lazily initializes the AudioContext and continuous dark-cinema sub-drone.
   */
  _ensureContext() {
    if (this.disposed) return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      typeof window !== 'undefined' &&
      (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-18, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.02, ctx.currentTime);
    compressor.release.setValueAtTime(0.25, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0, ctx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    this.compressor = compressor;
    this.masterGain = masterGain;

    this._buildSubDrone(ctx, masterGain);
    this._noiseBuffer = this._createNoiseBuffer(ctx, 3.0);

    return ctx;
  }

  _createNoiseBuffer(ctx, durationSeconds) {
    const length = Math.floor(ctx.sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Slightly warm pink-ish filtered noise approximation
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    return buffer;
  }

  _buildSubDrone(ctx, destination) {
    const now = ctx.currentTime;

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.32, now);
    droneGain.connect(destination);
    this.droneGain = droneGain;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(165, now);
    droneFilter.Q.setValueAtTime(1.8, now);
    droneFilter.connect(droneGain);

    // 55 Hz fundamental sub-oscillator
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(55.0, now);
    const osc1Gain = ctx.createGain();
    osc1Gain.gain.setValueAtTime(0.28, now);
    osc1.connect(osc1Gain);
    osc1Gain.connect(droneFilter);

    // Detuned 55.28 Hz oscillator for slow eerie beating
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(55.28, now);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.34, now);
    osc2.connect(osc2Gain);
    osc2Gain.connect(droneFilter);

    // Soft filtered fifth at 82.4 Hz
    const oscFifth = ctx.createOscillator();
    oscFifth.type = 'sine';
    oscFifth.frequency.setValueAtTime(82.4, now);
    const fifthFilter = ctx.createBiquadFilter();
    fifthFilter.type = 'lowpass';
    fifthFilter.frequency.setValueAtTime(180, now);
    fifthFilter.Q.setValueAtTime(2.6, now);
    const fifthGain = ctx.createGain();
    fifthGain.gain.setValueAtTime(0.22, now);
    oscFifth.connect(fifthFilter);
    fifthFilter.connect(fifthGain);
    fifthGain.connect(droneGain);

    // Slow LFO sweeping both the main drone filter and the fifth harmonic filter
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.065, now);

    const lfoDepthMain = ctx.createGain();
    lfoDepthMain.gain.setValueAtTime(65, now);
    lfo.connect(lfoDepthMain);
    lfoDepthMain.connect(droneFilter.frequency);

    const lfoDepthFifth = ctx.createGain();
    lfoDepthFifth.gain.setValueAtTime(85, now);
    lfo.connect(lfoDepthFifth);
    lfoDepthFifth.connect(fifthFilter.frequency);

    osc1.start(now);
    osc2.start(now);
    oscFifth.start(now);
    lfo.start(now);

    this.droneNodes = [
      osc1,
      osc2,
      oscFifth,
      lfo,
      osc1Gain,
      osc2Gain,
      fifthGain,
      droneFilter,
      fifthFilter,
      lfoDepthMain,
      lfoDepthFifth,
      droneGain
    ];
  }

  /**
   * Enables or mutes the procedural soundscape.
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.disposed) return;

    if (this.enabled) {
      const ctx = this._ensureContext();
      if (!ctx || !this.masterGain) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.45, now + 0.85);
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 0.35);
    }
  }

  /**
   * Plays a subtle glass/clockwork harmonic ping.
   * @param {'node'|'chapter'|'filter'|'motif'} type
   */
  playChime(type = 'node') {
    if (!this.enabled || this.disposed || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const presets = {
      node: [
        { freq: 440.0, gain: 0.085, dur: 1.3, delay: 0.0, wave: 'sine' },
        { freq: 880.0, gain: 0.032, dur: 0.9, delay: 0.012, wave: 'triangle' },
        { freq: 1318.5, gain: 0.016, dur: 0.65, delay: 0.025, wave: 'sine' }
      ],
      chapter: [
        { freq: 220.0, gain: 0.095, dur: 2.0, delay: 0.0, wave: 'sine' },
        { freq: 329.63, gain: 0.065, dur: 1.8, delay: 0.04, wave: 'sine' },
        { freq: 659.25, gain: 0.028, dur: 1.3, delay: 0.08, wave: 'triangle' }
      ],
      filter: [
        { freq: 587.33, gain: 0.048, dur: 0.55, delay: 0.0, wave: 'sine' },
        { freq: 1174.66, gain: 0.018, dur: 0.4, delay: 0.01, wave: 'sine' }
      ],
      motif: [
        { freq: 392.0, gain: 0.065, dur: 1.6, delay: 0.0, wave: 'sine' },
        { freq: 587.33, gain: 0.055, dur: 1.5, delay: 0.09, wave: 'sine' },
        { freq: 783.99, gain: 0.024, dur: 1.2, delay: 0.17, wave: 'triangle' }
      ]
    };

    const voices = presets[type] || presets.node;
    for (const v of voices) {
      this._triggerTone(v.freq, v.gain, v.dur, now + v.delay, v.wave);
    }
  }

  _triggerTone(freq, peakGain, duration, startTime, wave = 'sine') {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 3.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(220, freq * 1.1),
      startTime + duration
    );

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    const stopAt = startTime + duration + 0.05;
    osc.start(startTime);
    osc.stop(stopAt);

    const entry = { osc, gain, filter };
    this.activeVoices.add(entry);
    osc.onended = () => {
      this.activeVoices.delete(entry);
      try {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
    };
  }

  /**
   * 6-second golden-dust tension-to-release sweep resolving into a serene open-fifth chord.
   */
  playDissolve() {
    if (!this.enabled || this.disposed || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    // Subtle drone dip as knot fractures and clears
    if (this.droneGain) {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
      this.droneGain.gain.linearRampToValueAtTime(0.14, now + 3.2);
      this.droneGain.gain.linearRampToValueAtTime(0.24, now + 6.4);
    }

    // 1. Golden-dust filtered noise swell (0 -> 6s)
    if (this._noiseBuffer) {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this._noiseBuffer;
      noiseSrc.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.setValueAtTime(2.2, now);
      bandpass.frequency.setValueAtTime(180, now);
      bandpass.frequency.exponentialRampToValueAtTime(2400, now + 3.4);
      bandpass.frequency.exponentialRampToValueAtTime(520, now + 6.2);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.linearRampToValueAtTime(0.16, now + 2.4);
      noiseGain.gain.linearRampToValueAtTime(0.08, now + 4.4);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.3);

      noiseSrc.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      noiseSrc.start(now);
      noiseSrc.stop(now + 6.35);
    }

    // 2. Tension rise (dissonant minor-second shimmer fading before resolution)
    const tensionFreqs = [110.0, 116.54, 233.08];
    for (const freq of tensionFreqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.03, now + 3.2);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, now);
      lp.frequency.exponentialRampToValueAtTime(950, now + 2.6);
      lp.frequency.exponentialRampToValueAtTime(180, now + 4.2);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.1);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 4.2);
    }

    // 3. Serene open-fifth resolution chord (A2, E3, A3, E4) blooming at 3.2s..6.8s
    const resolveChord = [
      { freq: 110.0, gain: 0.08 },
      { freq: 164.81, gain: 0.065 },
      { freq: 220.0, gain: 0.055 },
      { freq: 329.63, gain: 0.04 }
    ];
    for (const note of resolveChord) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + 2.8);

      g.gain.setValueAtTime(0.0001, now + 2.8);
      g.gain.linearRampToValueAtTime(note.gain, now + 4.3);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 7.2);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + 2.8);
      osc.stop(now + 7.3);
    }
  }

  /**
   * Resonant reverse swell pulling the timeline back into the knot.
   */
  playRestore() {
    if (!this.enabled || this.disposed || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    if (this.droneGain) {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
      this.droneGain.gain.linearRampToValueAtTime(0.32, now + 2.4);
    }

    if (this._noiseBuffer) {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this._noiseBuffer;
      noiseSrc.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(3.2, now);
      lp.frequency.setValueAtTime(1600, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 2.3);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.15, now + 1.85);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);

      noiseSrc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      noiseSrc.start(now);
      noiseSrc.stop(now + 2.5);
    }

    // Converging resonant tones pulling down into 55 Hz / 82.4 Hz
    const pullNotes = [
      { start: 329.63, end: 164.81, gain: 0.05 },
      { start: 220.0, end: 110.0, gain: 0.065 },
      { start: 110.0, end: 55.0, gain: 0.075 }
    ];
    for (const n of pullNotes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.start, now);
      osc.frequency.exponentialRampToValueAtTime(n.end, now + 2.2);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(n.gain, now + 1.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    }
  }

  /**
   * Releases all Web Audio resources.
   */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;

    for (const entry of this.activeVoices) {
      try {
        entry.osc.stop();
        entry.osc.disconnect();
      } catch {
        // Ignore
      }
    }
    this.activeVoices.clear();

    for (const node of this.droneNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {
        // Ignore
      }
    }
    this.droneNodes = [];

    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
