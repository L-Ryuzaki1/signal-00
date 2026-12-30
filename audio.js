const SoundEngine = {
  tracks: {},
  currentKey: null,
  initialized: false,
  ctx: null,

  init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    } catch (e) {}

    const config = {
      kitchen: { loop: true,  vol: 0.55 },
      car:     { loop: true,  vol: 0.70 },
      rooftop: { loop: true,  vol: 0.65 },
      panic:   { loop: true,  vol: 0.90 },
      crash:   { loop: false, vol: 1.00 },
      click:   { loop: false, vol: 0.45 }
    };

    for (const [key, cfg] of Object.entries(config)) {
      const audio = new Audio(`./sounds/${key}.ogg`);
      audio.loop = cfg.loop;
      audio.volume = cfg.vol;
      this.tracks[key] = audio;
    }

  },

  playClick() {
    if (!this.initialized) this.init();
    const click = this.tracks.click;
    if (click) {
      click.currentTime = 0;
      click.play().catch(() => this.playSynthClick());
    } else {
      this.playSynthClick();
    }
  },

  playSynthClick() {
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(420, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  },

  stopAll(exceptKey = null) {
    for (const [key, audio] of Object.entries(this.tracks)) {
      if (key !== exceptKey && audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }
    if (!exceptKey) {
      this.currentKey = null;
    }
  },

  playTrack(key) {
    if (this.currentKey === key) return;
    const next = this.tracks[key];
    if (!next) return;

    this.stopAll(key);
    this.currentKey = key;
    next.currentTime = 0;
    next.play().catch(() => {});
  },

  setSceneMode(mode) {
    if (!this.initialized) this.init();

    if (mode === "silence") {
      this.stopAll();
      return;
    }

    if (mode === "floor") {
      const crash = this.tracks.crash;
      if (crash) {
        crash.currentTime = 0;
        crash.play().catch(() => {});
      }
      this.playTrack("panic");
      return;
    }

    this.playTrack(mode);
  }
};

