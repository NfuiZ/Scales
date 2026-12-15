// Precise timing loop for the rhythm clock and the lesson exercises.
// Sounds are scheduled slightly ahead on the audio clock (not with timers),
// so the beat stays steady even when the page is busy.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const LOOKAHEAD = 0.12; // seconds scheduled in advance
  const TICK_MS = 25; // how often we check
  const running = new Set();

  /**
   * Create a loop.
   *   steps():        number of steps in one cycle (a bar)
   *   stepDuration(): seconds per step (read every step, so tempo can change live)
   *   onStep(step, time): schedule the sound(s) for this step at audio time `time`
   */
  S.createLoop = function ({ steps, stepDuration, onStep }) {
    let timer = null;
    let nextTime = 0;
    let step = 0;
    let queue = []; // recently scheduled { step, time, dur }, for visuals

    function tick() {
      const ctx = S.audio.ensure();
      while (nextTime < ctx.currentTime + LOOKAHEAD) {
        const dur = stepDuration();
        onStep(step, nextTime);
        queue.push({ step, time: nextTime, dur });
        if (queue.length > 64) queue = queue.slice(-32);
        nextTime += dur;
        step = (step + 1) % steps();
      }
    }

    const loop = {
      get running() { return timer !== null; },

      start() {
        if (timer) return;
        const ctx = S.audio.ensure();
        nextTime = ctx.currentTime + 0.08;
        step = 0;
        queue = [];
        tick();
        timer = setInterval(tick, TICK_MS);
        running.add(loop);
      },

      stop() {
        clearInterval(timer);
        timer = null;
        queue = [];
        running.delete(loop);
      },

      /** Restart from step 0 (e.g. after changing the pattern). */
      restart() {
        if (!timer) return;
        loop.stop();
        loop.start();
      },

      /**
       * Where the loop is now, as a fractional step (e.g. 2.5 = halfway
       * through step 2), or null if nothing is playing yet.
       */
      position() {
        const t = S.audio.time();
        let cur = null;
        for (const q of queue) if (q.time <= t) cur = q;
        if (!cur) return null;
        return cur.step + Math.min(1, (t - cur.time) / cur.dur);
      },

      /** Fraction of the bar (0..1), or null. */
      fraction() {
        const pos = loop.position();
        return pos == null ? null : Math.min(0.99999, pos / steps());
      },
    };
    return loop;
  };

  /**
   * Create a bar loop, for rhythms whose rings have different step counts
   * (polyrhythms). Time is cut into bars; for each slice of time we ask the
   * view which hits fall inside it, so edits are heard almost at once.
   *   barDuration():                       seconds per bar (read at each new bar)
   *   onWindow(from, to, barStart, barDur): schedule every hit with from <= time < to
   */
  S.createBarLoop = function ({ barDuration, onWindow }) {
    let timer = null;
    let bars = []; // { start, dur } for the current and recent bars
    let until = 0; // everything before this time is scheduled

    function tick() {
      const end = S.audio.ensure().currentTime + LOOKAHEAD;
      for (;;) {
        const bar = bars[bars.length - 1];
        const barEnd = bar.start + bar.dur;
        const segEnd = Math.min(end, barEnd);
        if (segEnd > until) {
          onWindow(until, segEnd, bar.start, bar.dur);
          until = segEnd;
        }
        if (end < barEnd) break;
        bars.push({ start: barEnd, dur: barDuration() });
        if (bars.length > 8) bars = bars.slice(-4);
      }
    }

    const loop = {
      get running() { return timer !== null; },

      start() {
        if (timer) return;
        const t0 = S.audio.ensure().currentTime + 0.08;
        bars = [{ start: t0, dur: barDuration() }];
        until = t0 - 1e-6;
        tick();
        timer = setInterval(tick, TICK_MS);
        running.add(loop);
      },

      stop() {
        clearInterval(timer);
        timer = null;
        bars = [];
        running.delete(loop);
      },

      restart() {
        if (!timer) return;
        loop.stop();
        loop.start();
      },

      /** Fraction of the current bar (0..1), or null when not playing yet. */
      fraction() {
        const t = S.audio.time();
        for (let i = bars.length - 1; i >= 0; i--) {
          const b = bars[i];
          if (t >= b.start) return Math.min(0.99999, (t - b.start) / b.dur);
        }
        return null;
      },
    };
    return loop;
  };

  /** Stop every running loop (used when leaving a screen). */
  S.stopAllLoops = function () {
    [...running].forEach((l) => l.stop());
  };
})(window.Scales);
