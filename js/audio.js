// Audio engine: plucked-string synthesis (Karplus-Strong) with the Web Audio API.
// No sample files are needed, so the app works offline.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  let ctx = null;
  let master = null;
  let volume = 0.8;
  const bufferCache = new Map();
  const activeVoices = new Set();
  const timers = new Set();

  /** Create (or resume) the audio context. Browsers require a user click first. */
  function ensure() {
    if (!ctx) {
      // iPhone: play sound even when the ring/silent switch is on silent.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); // keeps chords from clipping
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /** Render one plucked note into a buffer (cached per MIDI note). */
  function pluckBuffer(midi) {
    if (bufferCache.has(midi)) return bufferCache.get(midi);
    const sr = ctx.sampleRate;
    const freq = midiToFreq(midi);
    const dur = Math.max(1.5, 4.2 - (midi - 40) * 0.06);
    const len = Math.floor(sr * dur);
    const data = new Float32Array(len);

    // The averaging filter adds half a sample of delay, so subtract it here.
    const period = sr / freq - 0.5;
    const P = Math.floor(period);
    const frac = period - P;
    const loopGain = Math.pow(10, -3 / (dur * 0.85 * freq)); // about -60 dB at the end

    // Excitation: a burst of low-passed noise, with its DC offset removed.
    const brightness = Math.min(0.85, 0.35 + (midi - 40) * 0.012);
    let lp = 0;
    let sum = 0;
    const exLen = Math.min(P + 2, len);
    for (let i = 0; i < exLen; i++) {
      lp += brightness * (Math.random() * 2 - 1 - lp);
      data[i] = lp;
      sum += lp;
    }
    const mean = sum / exLen;
    for (let i = 0; i < exLen; i++) data[i] -= mean;

    // Feedback loop: fractional delay line + two-point average (string damping).
    for (let n = P + 2; n < len; n++) {
      const a = data[n - P];
      const b = data[n - P - 1];
      const c = data[n - P - 2];
      const d0 = (1 - frac) * a + frac * b;
      const d1 = (1 - frac) * b + frac * c;
      data[n] = loopGain * 0.5 * (d0 + d1);
    }

    // Normalise and fade out the tail to avoid clicks.
    let peak = 0;
    for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(data[i]));
    const scale = peak > 0 ? 0.7 / peak : 1;
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < len; i++) {
      const f = i > len - fade ? (len - i) / fade : 1;
      data[i] *= scale * f;
    }

    const buffer = ctx.createBuffer(1, len, sr);
    buffer.copyToChannel(data, 0);
    bufferCache.set(midi, buffer);
    return buffer;
  }

  const now = () => ensure().currentTime + 0.03;

  /** Play one note. `when` is an AudioContext time (defaults to now). */
  function playNote(midi, when, opts = {}) {
    ensure();
    const t = when ?? now();
    const src = ctx.createBufferSource();
    src.buffer = pluckBuffer(midi);
    const gain = ctx.createGain();
    const level = opts.gain ?? 0.55;
    gain.gain.value = level;
    if (opts.duration) {
      gain.gain.setValueAtTime(level, t + opts.duration);
      gain.gain.linearRampToValueAtTime(0, t + opts.duration + 0.12);
    }
    src.connect(gain);
    gain.connect(master);
    src.start(t);
    const voice = { src, gain };
    activeVoices.add(voice);
    src.onended = () => activeVoices.delete(voice);
    return voice;
  }

  /** Strum several notes, low to high. */
  function playChord(midis, when, opts = {}) {
    const t = when ?? now();
    const strum = opts.strum ?? 0.035;
    const gain = opts.gain ?? 0.5 / Math.sqrt(Math.max(1, midis.length / 2));
    midis.forEach((m, i) => playNote(m, t + i * strum, { gain, duration: opts.duration }));
  }

  /** Run a callback at an AudioContext time (for visuals in sync with sound). */
  function at(time, fn) {
    const delay = Math.max(0, (time - ctx.currentTime) * 1000);
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, delay);
    timers.add(id);
  }

  /**
   * Play a sequence of steps. Each step is a MIDI number or an array of
   * MIDI numbers (a chord). Calls onStep(index) in sync, then onDone().
   */
  function playSequence(steps, opts = {}) {
    stopAll();
    const stepTime = opts.stepTime ?? 0.38;
    const t0 = now();
    steps.forEach((step, i) => {
      const t = t0 + i * stepTime;
      if (Array.isArray(step)) playChord(step, t, { duration: opts.chordDuration });
      else playNote(step, t, { duration: opts.noteDuration ?? stepTime * 2.2 });
      if (opts.onStep) at(t, () => opts.onStep(i));
    });
    const lastLen = opts.tail ?? 0.6;
    if (opts.onDone) at(t0 + (steps.length - 1) * stepTime + lastLen, opts.onDone);
  }

  /**
   * Metronome click. level: 'accent' (first beat), 'beat' or 'sub' (subdivision).
   */
  function click(when, level = 'beat') {
    ensure();
    const t = when ?? now();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freq = { accent: 1760, beat: 1175, sub: 880 }[level] || 1175;
    const peak = { accent: 0.6, beat: 0.42, sub: 0.18 }[level] || 0.42;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  // ---- Synthesized drums (for the rhythm clock) -------------------------

  let noise = null;
  function noiseBuffer() {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return noise;
  }

  function envelope(t, peak, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(master);
    return g;
  }

  function noiseHit(t, filterType, freq, peak, decay) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    src.connect(f);
    f.connect(envelope(t, peak, decay));
    src.start(t);
    src.stop(t + decay + 0.02);
  }

  function toneHit(t, type, f0, f1, peak, decay) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1) osc.frequency.exponentialRampToValueAtTime(f1, t + decay * 0.6);
    osc.connect(envelope(t, peak, decay));
    osc.start(t);
    osc.stop(t + decay + 0.02);
  }

  /** Play a drum sound: 'kick', 'snare', 'hat' or 'clave'. */
  function drum(name, when, accent = false) {
    ensure();
    const t = when ?? now();
    const a = accent ? 1 : 0.75;
    if (name === 'kick') {
      toneHit(t, 'sine', 140, 45, 0.9 * a, 0.32);
    } else if (name === 'snare') {
      noiseHit(t, 'highpass', 1200, 0.45 * a, 0.16);
      toneHit(t, 'triangle', 190, 150, 0.25 * a, 0.09);
    } else if (name === 'hat') {
      noiseHit(t, 'highpass', 7000, 0.22 * a, 0.045);
    } else if (name === 'clave') {
      toneHit(t, 'sine', 2300, null, 0.45 * a, 0.07);
    } else if (name === 'tom') {
      toneHit(t, 'sine', 220, 130, 0.7 * a, 0.3);
    } else if (name === 'cowbell') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 900;
      bp.Q.value = 2;
      bp.connect(envelope(t, 0.35 * a, 0.22));
      for (const f of [540, 800]) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.value = f;
        osc.connect(bp);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    } else if (name === 'shaker') {
      noiseHit(t, 'bandpass', 5000, 0.2 * a, 0.07);
    }
  }

  // ---- Drone ---------------------------------------------------------------

  const drones = new Set();

  /**
   * A soft, sustained note (root + octave) to sing or play against.
   * Returns a function that fades it out.
   */
  function drone(midi) {
    ensure();
    const t = now();
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.6);
    lp.connect(g);
    g.connect(master);
    const oscs = [[f, 'sawtooth', 0.5], [f * 1.003, 'sawtooth', 0.5], [f / 2, 'triangle', 1]].map(([freq, type, level]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      og.gain.value = level;
      o.connect(og);
      og.connect(lp);
      o.start(t);
      return o;
    });
    function stop() {
      if (!drones.has(stop)) return;
      drones.delete(stop);
      const t1 = ctx.currentTime;
      g.gain.cancelScheduledValues(t1);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t1);
      g.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.3);
      oscs.forEach((o) => o.stop(t1 + 0.35));
    }
    drones.add(stop);
    return stop;
  }

  /** Stop every sound and pending visual callback. */
  function stopAll() {
    timers.forEach(clearTimeout);
    timers.clear();
    [...drones].forEach((stop) => stop());
    if (!ctx) return;
    const t = ctx.currentTime;
    activeVoices.forEach(({ src, gain }) => {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.05);
      try { src.stop(t + 0.06); } catch (e) { /* not started yet */ }
    });
    activeVoices.clear();
  }

  function setVolume(v) {
    volume = v;
    if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  }

  S.audio = {
    ensure, playNote, playChord, playSequence, click, drum, drone, stopAll, setVolume,
    now: () => now(),
    time: () => (ctx ? ctx.currentTime : 0),
  };
})(window.Scales);
