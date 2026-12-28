// Every sound is made on the spot: no files. Notes come from one gentle scale,
// so whatever the player does stays in tune.
let ac, out, muted = false;
const SCALE = [0, 2, 4, 7, 9];
export const note = i => 261.63 * 2 ** ((SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
export function wake() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); out.gain.value = muted ? 0 : 0.5; ac.onstatechange = follow; follow(); } catch { ac = null; } }
  // An iPhone calls it interrupted after a phone call or another app.
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
}
export function mute(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : 0.5, ac.currentTime, 0.02); follow(); }
function tone(f, { type = 'sine', len = 0.3, vol = 0.3, at = 0, slide = 1, attack = 0.005 } = {}) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
function noise({ len = 0.2, vol = 0.3, at = 0, freq = 1200, q = 0.8 } = {}) {
  if (!ac) return; const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(out); s.start(ac.currentTime + at);
}
export const sound = {
  pluck: (i, vol = 0.32) => { tone(note(i), { type: 'triangle', len: 0.55, vol }); tone(note(i) * 2, { len: 0.25, vol: vol * 0.35 }); },
  dull: () => { tone(110, { type: 'triangle', len: 0.22, vol: 0.4, slide: 0.7 }); noise({ len: 0.08, vol: 0.2, freq: 300 }); },
  off: () => tone(330, { type: 'sine', len: 0.14, vol: 0.18, slide: 0.6 }),
  tick: () => tone(1500, { type: 'square', len: 0.025, vol: 0.03 }),
  press: () => { noise({ len: 0.05, vol: 0.25, freq: 900 }); tone(180, { len: 0.08, vol: 0.25, slide: 0.7 }); },
  thud: () => { tone(90, { type: 'sine', len: 0.4, vol: 0.7, slide: 0.5 }); noise({ len: 0.18, vol: 0.35, freq: 500 }); [0, 2, 4].forEach((n, i) => sound.pluckAt(n + 5, 0.08 + i * 0.07)); },
  pluckAt: (i, at, vol = 0.22) => tone(note(i), { type: 'triangle', len: 0.6, vol, at }),
  rumble: k => noise({ len: 0.16, vol: 0.12 + 0.3 * k, freq: 160 + 300 * k }),
  beat: (i, clean) => { tone(note(i), { type: 'triangle', len: 0.12, vol: 0.24 * clean + 0.03 }); if (clean < 0.7) noise({ len: 0.07, vol: 0.16 * (1 - clean), freq: 700 }); },
  stars: n => { for (let i = 0; i < n; i++) { sound.pluckAt(5 + i * 2, 0.25 + i * 0.28, 0.34); sound.pluckAt(7 + i * 2, 0.29 + i * 0.28, 0.2); } if (n === 3) [5, 7, 9, 10].forEach((k, i) => sound.pluckAt(k, 1.15 + i * 0.05, 0.22)); },
  fail: () => { tone(220, { type: 'triangle', len: 0.3, vol: 0.28 }); tone(196, { type: 'triangle', len: 0.45, vol: 0.28, at: 0.18 }); },
  beep: () => tone(880, { type: 'square', len: 0.16, vol: 0.06 }),
  whoosh: () => noise({ len: 0.9, vol: 0.3, freq: 420, q: 0.4 }),
};

// ---- music ----
// Slow chords and a few loose notes, made on the spot. It never repeats, and it stays behind the other sounds.
// The speaker of a phone hardly plays anything below 300 Hz, so every chord also has notes an octave higher.
const CHORDS = [[0, 2, 4], [-3, 1, 3], [-2, 0, 5], [-5, 0, 2]], BAR = 6.5; let wanted = false, timer = 0, bar = 0;
function pad(i, len, vol) { const t = ac.currentTime + 0.05, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 1800; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.25); g.gain.linearRampToValueAtTime(0.0001, t + len); f.connect(g); g.connect(out); for (const [k, v] of [[1, 1], [2, 0.7]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.value = note(i) * k; a.gain.value = v; o.connect(a); a.connect(f); o.start(t); o.stop(t + len + 0.1); } }
function play() { if (muted || document.hidden) return; const c = CHORDS[bar++ % 4]; for (const i of c) pad(i, BAR + 2, 0.048); for (let k = 0; k < 6; k++) if (!k || Math.random() < 0.6) tone(note(c[Math.random() * 3 | 0] + 5), { type: 'triangle', len: 1.8, vol: 0.095, at: 0.2 + k * 1.05 + Math.random() * 0.2, attack: 0.03 }); }
// The music starts as soon as there is sound, so at the first tap, and again after a phone call or another app.
function follow() { clearInterval(timer); timer = 0; if (wanted && ac?.state === 'running') { play(); timer = setInterval(play, BAR * 1000); } }
export function music(on) { wanted = on; follow(); }
