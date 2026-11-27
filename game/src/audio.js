// All sound is synthesised with WebAudio: no audio files, no network.
// One clear job: tiny bleeps, gobbles and jingles the game asks for, plus a
// light plucky music loop. Everything is behind a mute flag (M key).
const NOTES = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 };

export function makeAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  // The turkey's own voice: a quick gobble-gobble.
  function gobble() {
    tone(520, 0.07, 'square', 0.10, 0, 300);
    tone(480, 0.07, 'square', 0.10, 0.09, 280);
    tone(620, 0.09, 'square', 0.10, 0.18, 340);
    tone(560, 0.08, 'square', 0.08, 0.27, 300);
  }

  const api = {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) api.stopMusic();
      return muted;
    },
    unlock() {
      ensure();
    },
    jump() {
      tone(300, 0.16, 'sine', 0.16, 0, 620);
    },
    slide() {
      noise(0.12, 0.10, 900);
    },
    dash() {
      noise(0.22, 0.14, 2400);
      tone(700, 0.2, 'sawtooth', 0.05, 0, 1400);
    },
    coin() {
      tone(NOTES.E5, 0.09, 'sine', 0.16);
      tone(NOTES.G5, 0.14, 'sine', 0.16, 0.08);
    },
    feather() {
      [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C5 * 2].forEach((f, i) => tone(f, 0.12, 'triangle', 0.14, i * 0.07));
    },
    thud() {
      noise(0.18, 0.22, 500);
      tone(140, 0.18, 'sine', 0.22, 0, 60);
    },
    smash() {
      noise(0.14, 0.2, 1200);
      tone(220, 0.12, 'square', 0.12, 0, 90);
    },
    farmerYell() {
      tone(180, 0.28, 'sawtooth', 0.16, 0, 90);
      tone(150, 0.22, 'sawtooth', 0.12, 0.12, 240);
    },
    hide() {
      tone(500, 0.1, 'triangle', 0.1, 0, 900);
    },
    knife() {
      tone(1200, 0.18, 'sine', 0.08, 0, 300);
    },
    caught() {
      [NOTES.G4, NOTES.E4, NOTES.C4, NOTES.C4 / 2].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, i * 0.22));
    },
    escaped() {
      [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.C5, NOTES.E5, NOTES.G5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.11));
    },
    click() {
      tone(660, 0.06, 'sine', 0.12);
    },
    startMusic() {
      if (musicTimer !== null || muted) return;
      ensure();
      const line = [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.E4, NOTES.A4, NOTES.G4, NOTES.E4, NOTES.D4];
      musicTimer = window.setInterval(() => {
        if (muted) return;
        const f = line[musicStep % line.length];
        tone(f, 0.22, 'triangle', 0.045);
        if (musicStep % 4 === 0) tone(f / 2, 0.4, 'sine', 0.05);
        musicStep += 1;
      }, 260);
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    gobble,
  };
  return api;
}
