/* A quiet generated pad. Off until the visitor turns it on; nothing is downloaded. */
const Sound = {
  on: false, ctx: null,
  toggle() {
    this.on = !this.on;
    if (this.on && !this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return this.on = false;
      const c = this.ctx = new A(); this.out = c.createGain(); this.out.gain.value = 0; this.lp = c.createBiquadFilter(); this.lp.frequency.value = 700; this.lp.connect(this.out).connect(c.destination);
      this.osc = [110, 164.81, 220, 277.18, 329.63].map((f, i) => {
        const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.value = .10; l.frequency.value = .04 + i * .023; lg.gain.value = .06; l.connect(lg).connect(g.gain); o.connect(g).connect(this.lp); o.start(); l.start(); return o;
      });
    }
    this.ctx?.resume(); this.out?.gain.setTargetAtTime(this.on ? .35 : 0, this.ctx.currentTime, .6); return this.on;
  },
  /* Follows the scene: restless answers detune the pad, night makes it darker. */
  mood(turb, night) { if (!this.ctx) return; const t = this.ctx.currentTime; this.osc.forEach((o, i) => o.detune.setTargetAtTime((i % 2 ? 1 : -1) * turb * 45, t, .5)); this.lp.frequency.setTargetAtTime(night ? 420 : 700, t, .8); },
};
