// Musik & Klänge – alles live im Browser erzeugt (Web Audio), keine Audiodateien.
// Spieluhr-Arrangements gemeinfreier Weihnachtslieder: Jingle Bells (1857), We Wish You a Merry Christmas,
// Stille Nacht (1818), Morgen kommt der Weihnachtsmann, Deck the Halls, O Tannenbaum (Volksweise),
// Leise rieselt der Schnee (Ebel, †1905), Kling, Glöckchen (19. Jh.), Lasst uns froh und munter sein (Volksweise).

const NOTE = (n) => {
  const m = n.match(/^([A-G])(#|b)?(\d)$/);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, ((+m[3] + 1) * 12 + base - 69) / 12);
};
const CHORDS = {
  C: ['C3', 'E4', 'G4'], F: ['F2', 'A3', 'C4'], G: ['G2', 'B3', 'D4'],
  D: ['D3', 'F#4', 'A4'], E: ['E3', 'G#4', 'B4'], Am: ['A2', 'C4', 'E4'], Em: ['E3', 'G4', 'B4']
};

const twice = (str) => `${str} ${str}`;

function parse(song) {
  const mel = []; let t = 0;
  for (const tok of song.mel.trim().split(/\s+/)) {
    const [n, d] = tok.split(':');
    if (n !== 'r') mel.push({ t, f: NOTE(n) * song.oct, d: +d });
    t += +d;
  }
  const acc = []; let c = 0;
  for (const tok of song.chords.trim().split(/\s+/)) {
    const [name, d] = tok.split(':');
    if (name !== 'r') {
      const ch = CHORDS[name].map(NOTE);
      for (let k = 0; k < Math.floor(+d); k++) {
        acc.push(k === 0 ? { t: c, f: ch[0], kind: 'bass' } : { t: c + k, f: ch[1 + ((k - 1) % 2)], kind: 'harp' });
      }
    }
    c += +d;
  }
  const bells = [];
  if (song.bells) for (let b = 0; b < t; b += 0.5) bells.push({ t: b, accent: b % 1 === 0 });
  return { ...song, events: mel, acc, bells, len: Math.max(t, c) };
}

const SONGS = [
  {
    name: 'Jingle Bells', bpm: 112, oct: 1, bells: true,
    mel: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4
          F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
          E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4
          F5:1 F5:1 F5:1 F5:1 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 G5:1 G5:1 F5:1 D5:1 C5:4`,
    chords: 'C:4 C:4 C:4 C:4 F:4 C:4 D:4 G:4 C:4 C:4 C:4 C:4 F:4 C:4 G:4 C:4'
  },
  {
    name: 'We Wish You a Merry Christmas', bpm: 132, oct: 2,
    mel: twice(`G4:1 C5:1 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4:1 A4:1 A4:1 D5:1 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:1 G4:1 G4:1
          E5:1 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:1 A4:1 G4:0.5 G4:0.5 A4:1 D5:1 B4:1 C5:3`),
    chords: twice('r:1 C:3 F:3 D:3 G:3 E:3 Am:3 G:3 C:3')
  },
  {
    name: 'Stille Nacht', bpm: 84, oct: 2,
    mel: `G4:1.5 A4:0.5 G4:1 E4:3 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
          A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3
          D5:2 D5:1 F5:1.5 D5:0.5 B4:1 C5:3 E5:3 C5:1.5 G4:0.5 E4:1 G4:1.5 F4:0.5 D4:1 C4:6`,
    chords: 'C:3 C:3 C:3 C:3 G:3 G:3 C:3 C:3 F:3 F:3 C:3 C:3 F:3 F:3 C:3 C:3 G:3 G:3 C:3 C:3 C:3 G:3 C:6'
  },
  {
    name: 'Morgen kommt der Weihnachtsmann', bpm: 104, oct: 2, bells: true,
    mel: `C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2
          G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2
          C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2`,
    chords: `C:4 F:2 C:2 F:2 C:2 G:2 C:2 C:2 F:2 C:2 G:2 C:2 F:2 C:2 G:2 C:4 F:2 C:2 F:2 C:2 G:2 C:2`
  },
  {
    name: 'Deck the Halls', bpm: 120, oct: 2,
    mel: `G4:1.5 F4:0.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4:1 B3:1 C4:2
          G4:1.5 F4:0.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4:1 B3:1 C4:2
          G4:1.5 F4:0.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 E4:1 D4:1 C4:2`,
    chords: `C:4 C:4 G:4 C:4 C:4 C:4 G:4 C:4 C:4 C:4 F:4 G:2 C:2`
  },
  {
    name: 'O Tannenbaum', bpm: 96, oct: 2,
    mel: twice(`C4:0.5 F4:0.75 F4:0.25 F4:1.5 G4:0.5 A4:0.75 A4:0.25 A4:1.5 A4:0.5 G4:0.5 A4:0.5 Bb4:1 E4:1 G4:1 F4:1 r:0.5
          C5:0.5 C5:0.5 A4:0.5 D5:1.5 C5:0.5 C5:0.75 Bb4:0.25 Bb4:1.5 Bb4:0.5 Bb4:0.5 G4:0.5 C5:1.5 Bb4:0.5 Bb4:0.75 A4:0.25 A4:1 r:0.5
          C4:0.5 F4:0.75 F4:0.25 F4:1.5 G4:0.5 A4:0.75 A4:0.25 A4:1.5 A4:0.5 G4:0.5 A4:0.5 Bb4:1 E4:1 G4:1 F4:2`),
    chords: twice('r:0.5 F:3 F:3 C:3 C:1 F:2 F:3 C:3 C:3 F:3 F:3 F:3 C:3 C:1 F:2')
  },
  {
    name: 'Leise rieselt der Schnee', bpm: 100, oct: 2,
    mel: twice(`B4:2 B4:1 A4:1 B4:1 A4:1 G4:5 r:1 G4:2 E4:1 G4:1 F#4:1 E4:1 D4:5 r:1
          A4:1 G#4:1 A4:1 C5:1 B4:1 A4:1 G4:5 r:1 A4:1.5 E4:0.5 E4:1 F#4:1 E4:1 F#4:1 G4:5 r:1`),
    chords: twice('G:3 D:3 G:6 C:6 G:6 D:3 D:3 Em:6 Am:3 D:3 G:6')
  },
  {
    name: 'Kling, Glöckchen', bpm: 100, oct: 2, bells: true,
    mel: twice(`G4:1 E4:0.5 F4:0.5 G4:0.25 A4:0.25 G4:0.25 A4:0.25 G4:1 F4:1 D4:0.5 G4:0.5 E4:2
          D4:0.5 D4:0.5 E4:0.5 C4:0.5 E4:1 D4:1 F4:0.5 F4:0.5 G4:0.5 D4:0.5 F4:1 E4:1
          D4:0.5 D4:0.5 E4:0.5 F#4:0.5 G4:1 D4:1 E4:0.5 A4:0.5 G4:0.5 F#4:0.5 A4:1 G4:1
          G4:1 E4:0.5 F4:0.5 G4:0.25 A4:0.25 G4:0.25 A4:0.25 G4:1 F4:1 D4:0.5 G4:0.5 C4:2`),
    chords: twice('C:2 C:2 G:2 C:2 G:1 C:1 C:1 G:1 G:2 G:1 C:1 G:1 D:1 G:2 Am:1 D:1 D:1 G:1 C:2 C:2 G:2 C:2')
  },
  {
    name: 'Lasst uns froh und munter sein', bpm: 128, oct: 2, bells: true,
    mel: twice(`G4:1 G4:1 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1 E4:1 E4:2 F4:1 F4:1 F4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:1 D4:1 D4:2
          C4:1 D4:1 E4:1 F4:1 G4:0.5 A4:0.5 G4:0.5 A4:0.5 G4:2 C5:1 G4:1 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1 D4:1 G4:2
          C5:1 G4:1 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1 D4:1 C4:2`),
    chords: twice('C:4 C:4 G:4 G:4 C:4 C:4 C:4 G:2 C:2 C:4 G:2 C:2')
  }
].map(parse);
export const SONG_NAMES = SONGS.map((s) => s.name);

let ctx = null, master, musicBus, sfxBus, verbSend, noise;
let musicNodes = [], queue = [], listeners = [], announceTimer = null;
function nextIndex() {
  if (!queue.length) {
    queue = SONGS.map((_, i) => i).sort(() => Math.random() - 0.5);
    if (queue[0] === songIdx && queue.length > 1) queue.push(queue.shift());
  }
  return queue.shift();
}
function emit() { listeners.forEach((f) => { try { f({ title: cur ? cur.name : '', playing }); } catch { /* egal */ } }); }
let enabled = true, unlocked = false, playing = false, timer = null;
let cur, songIdx = 0, songStart = 0, iMel = 0, iAcc = 0, iBell = 0;

function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* egal */ }
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = 0.9;
  master.connect(comp).connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.65; sfxBus.connect(master);
  // kleiner Hall
  const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const verb = ctx.createConvolver(); verb.buffer = ir;
  verbSend = ctx.createGain(); verbSend.gain.value = 0.32;
  verbSend.connect(verb).connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

// ---------- Instrumente ----------
function env(g, t, peak, decay, attack = 0.004) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
function tone(f, t, { type = 'sine', peak = 0.2, decay = 0.8, bus = sfxBus, verb = true, attack, glideTo } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + Math.min(0.2, decay));
  env(g, t, peak, decay, attack);
  o.connect(g).connect(bus);
  if (verb) g.connect(verbSend);
  o.start(t); o.stop(t + decay + 0.1);
  if (bus === musicBus) { musicNodes.push({ o, end: t + decay + 0.1 }); if (musicNodes.length > 400) musicNodes = musicNodes.filter((n) => n.end > ctx.currentTime); }
}
function musicBox(f, t, dur, bus = musicBus, vol = 0.22) {
  const decay = Math.max(0.7, Math.min(2.2, dur + 0.9));
  tone(f, t, { peak: vol, decay, bus });
  tone(f * 2.006, t, { peak: vol * 0.22, decay: decay * 0.6, bus });
  tone(f * 3.99, t, { peak: vol * 0.07, decay: 0.18, bus, verb: false });
}
function harp(f, t) { tone(f, t, { type: 'triangle', peak: 0.05, decay: 0.9, bus: musicBus }); }
function bass(f, t) {
  tone(f, t, { peak: 0.13, decay: 1.2, bus: musicBus, verb: false });
  tone(f * 2, t, { type: 'triangle', peak: 0.03, decay: 0.6, bus: musicBus, verb: false });
}
function shaker(t, vol = 0.035, bus = musicBus, decay = 0.07) {
  const s = ctx.createBufferSource(); s.buffer = noise;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
  const g = ctx.createGain(); env(g, t, vol, decay, 0.002);
  s.connect(hp).connect(g).connect(bus); s.start(t, Math.random() * 1.5); s.stop(t + decay + 0.05);
  if (bus === musicBus) musicNodes.push({ o: s, end: t + decay + 0.05 });
}


// gefiltertes Rauschen für Schlag-, Knack- und Splitter-Geräusche
function hiss(t, { type = 'highpass', freq = 3000, q = 0.7, peak = 0.2, decay = 0.08, attack = 0.002, sweepTo, verb = false } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noise;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay);
  const g = ctx.createGain(); env(g, t, peak, decay, attack);
  s.connect(f).connect(g).connect(sfxBus);
  if (verb) g.connect(verbSend);
  s.start(t, Math.random() * 1.4); s.stop(t + attack + decay + 0.05);
}
// Glas: unharmonische Teiltöne wie bei einer dünnen Christbaumkugel
function glass(f, t, peak = 0.05, decay = 0.3) {
  [[1, 1, 1], [2.76, 0.55, 0.7], [5.4, 0.3, 0.45], [8.93, 0.15, 0.3]].forEach(([m, v, d]) =>
    tone(f * m, t, { peak: peak * v, decay: decay * d, attack: 0.002 }));
}

// ---------- Musik-Planer ----------
function startSong(at) {
  cur = SONGS[songIdx]; songStart = at; iMel = 0; iAcc = 0; iBell = 0;
  clearTimeout(announceTimer);
  announceTimer = setTimeout(emit, Math.max(0, (at - ctx.currentTime) * 1000));
}
function tick() {
  if (!ctx || !playing) return;
  const spb = 60 / cur.bpm, horizon = ctx.currentTime + 0.7;
  while (iMel < cur.events.length && songStart + cur.events[iMel].t * spb < horizon) {
    const e = cur.events[iMel++]; musicBox(e.f, songStart + e.t * spb, e.d * spb);
  }
  while (iAcc < cur.acc.length && songStart + cur.acc[iAcc].t * spb < horizon) {
    const e = cur.acc[iAcc++]; (e.kind === 'bass' ? bass : harp)(e.f, songStart + e.t * spb);
  }
  while (iBell < cur.bells.length && songStart + cur.bells[iBell].t * spb < horizon) {
    const e = cur.bells[iBell++]; shaker(songStart + e.t * spb, e.accent ? 0.04 : 0.022);
  }
  const end = songStart + cur.len * spb + 2.8;
  if (end < horizon) { songIdx = nextIndex(); startSong(end); }
}
function startMusic() {
  if (!ctx || playing || !enabled) return;
  playing = true;
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setTargetAtTime(0.42, ctx.currentTime, 0.6);
  songIdx = nextIndex();
  startSong(ctx.currentTime + 0.25);
  timer = setInterval(tick, 120); tick();
}
function stopMusic() {
  playing = false; clearInterval(timer); clearTimeout(announceTimer);
  if (ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.08); }
  emit();
}
function silenceScheduled() {
  const t = ctx.currentTime;
  musicNodes.forEach((n) => { if (n.end > t) { try { n.o.stop(t + 0.05); } catch { /* schon gestoppt */ } } });
  musicNodes = [];
}

// ---------- Effekte ----------
const now = () => ctx.currentTime + 0.01;
const ok = () => ctx && unlocked && enabled;
export const sfx = {
  tap() { if (!ok()) return; const t = now(); tone(660, t, { peak: 0.09, decay: 0.12, glideTo: 990, verb: false }); tone(1320, t + 0.03, { peak: 0.03, decay: 0.1 }); },
  locked() { if (!ok()) return; const t = now(); tone(330, t, { type: 'triangle', peak: 0.12, decay: 0.16, verb: false }); tone(262, t + 0.13, { type: 'triangle', peak: 0.12, decay: 0.22, verb: false }); },
  door() { if (!ok()) return; const t = now(); tone(392, t, { type: 'triangle', peak: 0.08, decay: 0.25 }); musicBox(784, t + 0.05, 0.3, sfxBus, 0.14); },
  open() {
    if (!ok()) return; const t = now();
    ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, i) => musicBox(NOTE(n), t + i * 0.07, 0.4, sfxBus, 0.16));
    for (let i = 0; i < 9; i++) shaker(t + 0.3 + i * 0.05, 0.05 - i * 0.004, sfxBus, 0.12);
  },
  mood() { if (!ok()) return; const t = now(); musicBox(NOTE('G6'), t, 0.3, sfxBus, 0.15); musicBox(NOTE('C7'), t + 0.14, 0.6, sfxBus, 0.15); },
  levelUp() {
    if (!ok()) return; const t = now();
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(NOTE(n), t + i * 0.1, { type: 'triangle', peak: 0.12, decay: 0.35 }));
    ['C5', 'E5', 'G5', 'C6'].forEach((n) => tone(NOTE(n), t + 0.45, { type: 'triangle', peak: 0.07, decay: 1.2 }));
  },
  copy() { if (!ok()) return; const t = now(); musicBox(NOTE('E7'), t, 0.2, sfxBus, 0.12); musicBox(NOTE('B6'), t + 0.08, 0.4, sfxBus, 0.12); shaker(t, 0.06, sfxBus, 0.15); },
  close() { if (!ok()) return; const t = now(); tone(660, t, { peak: 0.07, decay: 0.12, glideTo: 440, verb: false }); },
  success() { if (!ok()) return; const t = now(); ['G5', 'C6', 'E6', 'G6'].forEach((n, i) => musicBox(NOTE(n), t + i * 0.09, 0.5, sfxBus, 0.14)); },
  // Hammer aufheben: Schwung nach oben, Holz und ein kleines Metall-Klingen
  grab() {
    if (!ok()) return; const t = now();
    hiss(t, { type: 'bandpass', freq: 420, sweepTo: 2600, q: 1.3, peak: 0.13, decay: 0.24, attack: 0.07 });
    tone(190, t + 0.24, { type: 'triangle', peak: 0.13, decay: 0.08, verb: false });
    tone(1860, t + 0.25, { peak: 0.05, decay: 0.3 }); tone(2790, t + 0.25, { peak: 0.03, decay: 0.2 }); tone(4170, t + 0.26, { peak: 0.015, decay: 0.12 });
  },
  // Ausholen
  swing() { if (!ok()) return; const t = now(); hiss(t + 0.08, { type: 'bandpass', freq: 700, sweepTo: 3400, q: 1.1, peak: 0.09, decay: 0.12, attack: 0.05 }); },
  // Schlag auf die Kugel – wird mit jedem Schlag splittriger
  hit(n = 1) {
    if (!ok()) return; const t = now();
    tone(160, t, { peak: 0.32, decay: 0.16, glideTo: 55, verb: false, attack: 0.002 });
    hiss(t, { type: 'lowpass', freq: 900, peak: 0.12, decay: 0.06 });
    glass(1650 + n * 85 + Math.random() * 60, t, 0.055, 0.38);
    hiss(t + 0.004, { type: 'highpass', freq: 3600, peak: 0.12 + n * 0.025, decay: 0.045 });
    for (let i = 0; i < n + 1; i++) hiss(t + 0.02 + i * 0.016 + Math.random() * 0.01, { type: 'bandpass', freq: 2400 + Math.random() * 4200, q: 3, peak: 0.06 + n * 0.008, decay: 0.022 });
    for (let i = 0; i < Math.max(0, n - 2) * 2; i++) glass(3000 + Math.random() * 3500, t + 0.05 + Math.random() * 0.3, 0.02, 0.1 + Math.random() * 0.1);
  },
  // Kugel zerplatzt: Knall, Glasregen, Klirren
  shatter() {
    if (!ok()) return; const t = now();
    tone(120, t, { peak: 0.36, decay: 0.45, glideTo: 40, verb: false, attack: 0.002 });
    hiss(t, { type: 'highpass', freq: 1700, peak: 0.3, decay: 0.32, verb: true });
    hiss(t, { type: 'bandpass', freq: 5200, q: 0.8, peak: 0.2, decay: 0.6, verb: true });
    glass(1900, t, 0.07, 0.5);
    for (let i = 0; i < 30; i++) {
      const at = t + 0.02 + Math.pow(Math.random(), 1.7) * 1.15;
      glass(2200 + Math.random() * 5200, at, 0.018 + Math.random() * 0.03, 0.06 + Math.random() * 0.22);
      if (i % 3 === 0) hiss(at, { type: 'bandpass', freq: 3000 + Math.random() * 5000, q: 2.5, peak: 0.05, decay: 0.03 });
    }
  }
};

export const audio = {
  get enabled() { return enabled; },
  get unlocked() { return unlocked; },
  setEnabled(v) {
    enabled = v;
    if (!ctx) return;
    if (v) { ctx.resume().then(() => startMusic()); } else { stopMusic(); }
  },
  // muss in einem Tipp/Klick aufgerufen werden (Browser-Regel)
  unlock() {
    init();
    if (!ctx) return false;
    if (ctx.state !== 'running') ctx.resume();
    // iOS: kurzer stiller Ton entsperrt die Ausgabe
    const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    unlocked = true;
    if (enabled) startMusic();
    emit();
    return true;
  },
  get title() { return cur ? cur.name : ''; },
  get playing() { return playing; },
  onChange(f) { listeners.push(f); },
  // nächstes Lied (zufällig)
  next() {
    if (!ctx || !playing) return;
    silenceScheduled();
    songIdx = nextIndex();
    startSong(ctx.currentTime + 0.35);
  },
  // Versuch, ohne Tipp zu starten (klappt z. B. bei installierten Apps auf Android)
  tryAutoStart() {
    if (!enabled) return;
    init();
    if (!ctx) return;
    ctx.resume().then(() => {
      if (ctx.state === 'running' && !unlocked) { unlocked = true; startMusic(); emit(); }
    }).catch(() => {});
  },
  pause() { if (ctx && ctx.state === 'running') ctx.suspend(); },
  resume() { if (ctx && unlocked && enabled) ctx.resume(); }
};
