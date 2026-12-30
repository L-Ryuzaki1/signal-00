const SoundEngine = {
  tracks: {},
  failedTracks: {},
  currentLoop: null,
  initialized: false,
  ctx: null,
  synthOsc: null,
  synthGain: null,
  heartTimer: null,

  showStatus(text, isError = false) {
    let el = document.getElementById("audio-status-box");
    if (!el) {
      el = document.createElement("div");
      el.id = "audio-status-box";
      el.style.cssText = "position:fixed; top:56px; right:26px; font-size:12px; padding:6px 10px; border-radius:4px; background:rgba(0,0,0,0.8); z-index:99999; pointer-events:none; font-family:monospace;";
      document.body.appendChild(el);
    }
    el.style.color = isError ? "#f87171" : "#4ade80";
    el.textContent = "AUDIO: " + text;
  },

  init() {
    if (this.initialized) return;
    this.initialized = true;

    // Резервный Web Audio синтезатор (сработает, если MP3-файл не найден)
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();

      this.synthOsc = this.ctx.createOscillator();
      this.synthGain = this.ctx.createGain();
      this.synthOsc.type = "sine";
      this.synthOsc.frequency.value = 65;
      this.synthGain.gain.value = 0.0001;
      this.synthOsc.connect(this.synthGain);
      this.synthGain.connect(this.ctx.destination);
      this.synthOsc.start();
    } catch (e) {}

    const list = [
      { key: "kitchen", name: "kitchen", loop: true,  vol: 0.5 },
      { key: "car",     name: "car",     loop: true,  vol: 0.7 },
      { key: "rooftop", name: "rooftop", loop: true,  vol: 0.6 },
      { key: "panic",   name: "panic",   loop: true,  vol: 0.9 },
      { key: "crash",   name: "crash",   loop: false, vol: 1.0 },
      { key: "click",   name: "click",   loop: false, vol: 0.4 }
    ];

    list.forEach(item => {
      this.loadWithFallback(item.key, item.name, ["mp3", "wav", "ogg", "m4a"], item.loop, item.vol);
    });
  },

  loadWithFallback(key, baseName, exts, loop, vol) {
    if (exts.length === 0) {
      this.failedTracks[key] = true;
      if (key === "kitchen") {
        this.showStatus(`не найден ${baseName}.mp3 (играет синтезатор)`, true);
      }
      return;
    }

    const currentExt = exts[0];
    const fileName = `${baseName}.${currentExt}`;
    const audio = new Audio();
    audio.src = fileName;
    audio.loop = loop;
    audio.volume = vol;

    audio.addEventListener("canplaythrough", () => {
      this.tracks[key] = audio;
      if (key === "kitchen" && this.currentLoop === audio) {
        this.showStatus(`играет ${fileName}`);
      }
    }, { once: true });

    audio.addEventListener("error", () => {
      // Пробуем следующее расширение из списка
      this.loadWithFallback(key, baseName, exts.slice(1), loop, vol);
    }, { once: true });

    this.tracks[key] = audio;
  },

  playSynthHeartbeat() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 85 : 68, now + offset);
      osc.frequency.exponentialRampToValueAtTime(30, now + offset + 0.15);
      gain.gain.setValueAtTime(0.32, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    });
  },

  playClick() {
    const click = this.tracks.click;
    if (click && !this.failedTracks.click) {
      click.currentTime = 0;
      click.play().catch(() => {});
      return;
    }
    if (!this.ctx) return;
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

  stopAll() {
    if (this.heartTimer) {
      clearInterval(this.heartTimer);
      this.heartTimer = null;
    }
    if (this.synthGain && this.ctx) {
      this.synthGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
    Object.values(this.tracks).forEach(audio => {
      if (audio && audio.loop) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
    this.currentLoop = null;
  },

  playLoop(name, fallbackFreq = 65) {
    if (this.heartTimer) {
      clearInterval(this.heartTimer);
      this.heartTimer = null;
    }

    const next = this.tracks[name];
    if (!next || this.failedTracks[name]) {
      if (this.synthOsc && this.synthGain && this.ctx) {
        this.synthOsc.frequency.setTargetAtTime(fallbackFreq, this.ctx.currentTime, 0.2);
        this.synthGain.gain.setTargetAtTime(0.07, this.ctx.currentTime, 0.2);
        if (name === "panic") {
          this.heartTimer = setInterval(() => this.playSynthHeartbeat(), 480);
        }
      }
      return;
    }

    if (this.synthGain && this.ctx) {
      this.synthGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
    }

    if (this.currentLoop === next) return;
    this.stopAll();
    this.currentLoop = next;

    next.play()
      .then(() => this.showStatus(`играет ${next.src.split("/").pop()}`))
      .catch(err => this.showStatus(`ошибка браузера: ${err.message}`, true));
  },

  setSceneMode(mode) {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();

    if (mode === "kitchen") this.playLoop("kitchen", 65);
    if (mode === "car")     this.playLoop("car", 48);
    if (mode === "rooftop") this.playLoop("rooftop", 110);
    if (mode === "silence") {
      this.stopAll();
      this.showStatus("тишина");
    }
    if (mode === "panic")   this.playLoop("panic", 90);
    if (mode === "floor") {
      const crash = this.tracks.crash;
      if (crash && !this.failedTracks.crash) {
        crash.currentTime = 0;
        crash.play().catch(() => {});
      }
      this.playLoop("panic", 80);
    }
  }
};

