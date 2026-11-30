import { ICONS, DECOR } from './icons.js?v=7';
import { audio, sfx } from './audio.js?v=7';

const YEAR = 2026, MONTH = 11; // Dezember
const ORDER = [7, 15, 2, 21, 11, 4, 18, 9, 24, 13, 1, 20, 5, 16, 10, 23, 3, 12, 19, 8, 22, 14, 6, 17];
const params = new URLSearchParams(location.search);
const PREVIEW = params.has('vorschau');
const app = document.getElementById('app');
const te = new TextEncoder(), td = new TextDecoder();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Speicher (robust, falls blockiert) ----------
function makeStore(kind) {
  let s = null;
  try { s = window[kind]; s.setItem('__t', '1'); s.removeItem('__t'); } catch { s = null; }
  const mem = {};
  return {
    get: (k) => { try { return s ? s.getItem(k) : (mem[k] ?? null); } catch { return mem[k] ?? null; } },
    set: (k, v) => { try { s ? s.setItem(k, v) : (mem[k] = v); } catch { mem[k] = v; } },
    del: (k) => { try { s ? s.removeItem(k) : delete mem[k]; } catch { delete mem[k]; } }
  };
}
const keyStore = makeStore('localStorage');
const openStore = PREVIEW ? makeStore('sessionStorage') : keyStore;
const K_KEY = 'bea-advent-key', K_OPEN = 'bea-advent-opened', K_SOUND = 'bea-advent-sound', K_HINT = 'bea-advent-soundhint';
let opened = new Set(JSON.parse(openStore.get(K_OPEN) || '[]'));
const saveOpened = () => openStore.set(K_OPEN, JSON.stringify([...opened]));

// ---------- Ton ----------
audio.setEnabled(keyStore.get(K_SOUND) !== 'off');
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 6v12l8.5-6z" fill="currentColor"/><rect x="15.5" y="6" width="3" height="12" rx="1" fill="currentColor"/></svg>';
const radio = document.createElement('div');
radio.className = 'radio';
radio.setAttribute('role', 'region');
radio.setAttribute('aria-label', 'Weihnachtsradio');
radio.innerHTML = `
  <button class="radio-toggle" data-sfx="1"></button>
  <div class="radio-info">
    <span class="radio-label">Weihnachtsradio <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>
    <span class="radio-title"><span class="radio-marquee"></span></span>
  </div>
  <button class="radio-next" data-sfx="1" aria-label="Nächstes Lied">${ICON_NEXT}</button>`;
const rToggle = radio.querySelector('.radio-toggle'), rTitle = radio.querySelector('.radio-marquee');
function paintRadio() {
  const playing = audio.enabled && audio.unlocked && audio.playing;
  radio.classList.toggle('on', playing);
  radio.classList.toggle('off', !audio.enabled);
  radio.classList.toggle('waiting', audio.enabled && !audio.unlocked);
  rToggle.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  rToggle.setAttribute('aria-label', playing ? 'Musik pausieren' : 'Musik abspielen');
  const text = !audio.enabled ? 'Radio ist aus – tippen zum Einschalten' : !audio.unlocked ? 'Einmal tippen – dann läuft Musik ♪' : (audio.title ? `Jetzt läuft: ${audio.title}` : 'Gleich geht’s los …');
  if (rTitle.textContent !== text) {
    rTitle.textContent = text;
    rTitle.classList.remove('scroll');
    requestAnimationFrame(() => {
      const box = rTitle.parentElement;
      const over = rTitle.scrollWidth - box.clientWidth;
      if (over > 4) { rTitle.style.setProperty('--shift', `-${over + 16}px`); rTitle.classList.add('scroll'); }
    });
  }
}
rToggle.addEventListener('click', () => {
  if (justUnlocked) { justUnlocked = false; setTimeout(paintRadio, 60); return; }
  if (!audio.unlocked) audio.unlock();
  const turnOn = !(audio.enabled && audio.playing);
  audio.setEnabled(turnOn);
  keyStore.set(K_SOUND, turnOn ? 'on' : 'off');
  if (turnOn) sfx.tap();
  setTimeout(paintRadio, 60);
});
radio.querySelector('.radio-next').addEventListener('click', () => {
  if (justUnlocked) { justUnlocked = false; setTimeout(paintRadio, 60); return; }
  if (!audio.enabled) { audio.setEnabled(true); keyStore.set(K_SOUND, 'on'); }
  if (!audio.unlocked) audio.unlock(); else audio.next();
  sfx.tap();
  setTimeout(paintRadio, 60);
});
audio.onChange(paintRadio);
document.body.appendChild(radio);
paintRadio();
audio.tryAutoStart();

// Jeder Tipp: Funkeln + (falls nötig) Ton entsperren + Klick-Ton
let justUnlocked = false;
document.addEventListener('pointerdown', (e) => {
  if (!audio.unlocked && audio.unlock()) {
    justUnlocked = true; setTimeout(() => { justUnlocked = false; }, 800);
    paintRadio();
    if (audio.enabled && !keyStore.get(K_HINT)) {
      keyStore.set(K_HINT, '1');
      setTimeout(() => toast('♪ Das Weihnachtsradio läuft – oben links kannst du es steuern.'), 900);
    }
  }
  sparkle(e.clientX, e.clientY);
  const el = e.target.closest('button, a, input, .door');
  if (el && !el.closest('[data-sfx]')) sfx.tap();
}, { capture: true, passive: true });

// ---------- Datum ----------
function now() {
  const d = params.get('datum');
  if (PREVIEW && d) { const t = new Date(d + 'T12:00:00'); if (!isNaN(t)) return t; }
  return new Date();
}
const unlockDate = (day) => new Date(YEAR, MONTH, day);
const isUnlocked = (day) => (PREVIEW && !params.get('datum')) || now() >= unlockDate(day);
function todayDay() {
  const n = now();
  return n.getFullYear() === YEAR && n.getMonth() === MONTH && n.getDate() <= 24 ? n.getDate() : null;
}
const fmtDate = (day) => `${day}. Dezember`;
const LOADING = ['Retikuliere Splines …', 'Backe Lebkuchen …', 'Wickle Geschenke ein …', 'Poliere Weihnachtskugeln …', 'Füttere die Rentiere …', 'Stricke Pullover …'];
const loadingLine = () => LOADING[Math.floor(Math.random() * LOADING.length)];

// ---------- Krypto ----------
const b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64e = (u8) => btoa(String.fromCharCode(...u8));
const norm = (s) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '');
let enc = null, doors = {}, KEY = null, intro = null;

async function deriveRaw(pass) {
  const base = await crypto.subtle.importKey('raw', te.encode(norm(pass)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: b64d(enc.salt), iterations: enc.iterations, hash: 'SHA-256' }, base, 256);
  return new Uint8Array(bits);
}
async function decrypt(key, box) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(box.iv) }, key, b64d(box.ct));
  return JSON.parse(td.decode(pt));
}
const photoCache = {};
async function photoUrl(src) {
  if (photoCache[src]) return photoCache[src];
  const buf = new Uint8Array(await fetch(src).then((r) => r.arrayBuffer()));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, KEY, buf.slice(12));
  return (photoCache[src] = URL.createObjectURL(new Blob([pt], { type: 'image/jpeg' })));
}
async function tryRaw(raw) {
  try {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    await decrypt(key, enc.check);
    return key;
  } catch { return null; }
}
async function unlockWith(key) {
  KEY = key;
  try { intro = enc.intro ? await decrypt(key, enc.intro) : null; } catch { intro = null; }
  const entries = await Promise.all(Object.entries(enc.doors).map(async ([day, box]) => [day, await decrypt(key, box)]));
  doors = Object.fromEntries(entries.map(([d, v]) => [+d, v]));
}

// ---------- Start ----------
async function boot() {
  app.innerHTML = `<div class="loading"><span class="spin">${ICONS.ornamentRed}</span>${loadingLine()}</div>`;
  if (!window.crypto?.subtle) {
    app.innerHTML = '<div class="gate"><h1>Hoppla</h1><p>Bitte öffne den Kalender über die normale https-Adresse.</p></div>';
    return;
  }
  try {
    enc = await fetch('doors.enc.json', { cache: 'no-cache' }).then((r) => r.json());
  } catch {
    app.innerHTML = '<div class="gate"><h1>Kein Netz?</h1><p>Der Kalender konnte nicht geladen werden. Versuch es gleich nochmal.</p></div>';
    return;
  }
  const hash = new URLSearchParams(location.hash.slice(1));
  let key = null;
  if (hash.get('zw')) {
    const raw = await deriveRaw(hash.get('zw'));
    key = await tryRaw(raw);
    if (key) keyStore.set(K_KEY, JSON.stringify({ salt: enc.salt, k: b64e(raw) }));
  }
  if (!key) {
    try {
      const saved = JSON.parse(keyStore.get(K_KEY) || 'null');
      if (saved && saved.salt === enc.salt) key = await tryRaw(b64d(saved.k));
    } catch { /* ignorieren */ }
  }
  if (!key) return renderGate();
  await unlockWith(key);
  renderMain();
  afterUnlock();
}

function renderGate() {
  app.innerHTML = `
    <section class="gate">
      <div class="orn">${ICONS.ornamentRed}</div>
      <p class="hello">Sul Sul!</p>
      <h1>Hier wohnt Beatrices Adventskalender</h1>
      <p>Wie lautet das Zauberwort?<br><small>Es steht auf deiner Startkarte im Strumpf.</small></p>
      <form>
        <input name="zw" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Zauberwort" aria-label="Zauberwort" required>
        <button class="btn" type="submit">Öffnen</button>
      </form>
      <p class="err" aria-live="assertive"></p>
    </section>`;
  const form = app.querySelector('form'), err = app.querySelector('.err'), btn = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true; btn.textContent = loadingLine(); err.textContent = '';
    const raw = await deriveRaw(form.zw.value);
    const key = await tryRaw(raw);
    if (!key) {
      btn.disabled = false; btn.textContent = 'Öffnen';
      err.textContent = 'Hmm, das war nicht ganz richtig. Nochmal?';
      sfx.locked();
      return;
    }
    sfx.success();
    keyStore.set(K_KEY, JSON.stringify({ salt: enc.salt, k: b64e(raw) }));
    await unlockWith(key);
    renderMain();
    afterUnlock();
  });
}

// ---------- Hauptansicht ----------
function branch() {
  const needles = (x, y, dir, len = 13, n = 7, spread = 110) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = ((dir - spread / 2 + (i * spread) / (n - 1)) * Math.PI) / 180;
      s += `M${x} ${y}l${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len).toFixed(1)}`;
    }
    return s;
  };
  const twigs = [[34, 17, 44, 32, 70], [82, 19, 96, 36, 100], [128, 24, 120, 8, -80], [170, 30, 186, 46, 80],
    [214, 28, 226, 12, -60], [262, 22, 270, 40, 95], [306, 18, 300, 4, -100], [348, 16, 360, 32, 70], [390, 20, 404, 8, -40]];
  let twigPath = '', needlePath = '';
  for (const [x, y, ex, ey, dir] of twigs) {
    twigPath += `M${x} ${y}Q${(x + ex) / 2 + 3} ${(y + ey) / 2} ${ex} ${ey}`;
    needlePath += needles(ex, ey, dir) + needles((x + ex) / 2, (y + ey) / 2, dir + (dir > 0 ? -55 : 55), 10, 5, 80);
  }
  const hang = (x, top, len, icon, size) =>
    `<path d="M${x} ${top}v${len}" stroke="#8B6A52" stroke-width="1" stroke-dasharray="2 2"/>` +
    ICONS[icon].replace('<svg ', `<svg x="${x - size / 2}" y="${top + len - 4}" width="${size}" height="${size}" `);
  const cone = (x, y, s) => ICONS.cone.replace('<svg ', `<svg x="${x - s / 2}" y="${y}" width="${s}" height="${s}" `);
  return `<svg class="branch" viewBox="0 0 420 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M-10 20C60 10 120 34 190 30S330 6 430 22" fill="none" stroke="#3B342C" stroke-width="2.6" stroke-linecap="round"/>
    <path d="${twigPath}" fill="none" stroke="#3B342C" stroke-width="1.6" stroke-linecap="round"/>
    <path d="${needlePath}" fill="none" stroke="#4E6B52" stroke-width="1.3" stroke-linecap="round"/>
    ${cone(98, 34, 22)}${cone(272, 38, 20)}${cone(362, 30, 18)}
    ${hang(58, 18, 34, 'ornamentRed', 30)}${hang(150, 27, 50, 'gingerbread', 30)}
    ${hang(236, 27, 26, 'candycane', 26)}${hang(326, 15, 52, 'gift', 28)}
  </svg>`;
}

const lockSvg = `<svg class="lock" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="5.2" width="8" height="6" rx="1.4" fill="#2E4A3B"/><path d="M4 5.4V4a2 2 0 0 1 4 0v1.4" fill="none" stroke="#2E4A3B" stroke-width="1.4"/></svg>`;

function renderMain() {
  app.innerHTML = `
    ${PREVIEW ? `<div class="preview-banner">Vorschau${params.get('datum') ? ' für den ' + params.get('datum') : ''} – nichts wird gespeichert</div>` : ''}
    <header class="hero">
      <button class="reset-btn" aria-label="Zurücksetzen"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 8a5.2 5.2 0 1 1-1.6-3.75" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12.4 1.6v3.3H9.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Reset</button>
      ${branch()}
      <p class="hello">Sul Sul,</p>
      <h1>Beatrice!</h1>
      <p class="sub">Dein Sims-Adventskalender 2026</p>
      <div class="need">
        <p class="need-title">Bedürfnisse</p>
        <div class="need-row"><span class="need-label">Beschenkt</span><div class="need-bar"><span data-need="gift"></span></div></div>
        <div class="need-row"><span class="need-label">Festtagslaune</span><div class="need-bar"><span data-need="mood"></span></div></div>
        <div class="need-row"><span class="need-label">Geduld</span><div class="need-bar"><span data-need="patience"></span></div></div>
        <p class="need-text"></p>
        <div class="aspiration"><span class="asp-ico">${ICONS.star}</span><span><b>Bestrebung: Adventsmeisterin</b><small class="asp-text"></small></span></div>
      </div>
    </header>
    <div class="status"></div>
    <section class="grid" aria-label="24 Türchen"></section>
    <div class="install" hidden></div>
    <footer class="foot"><span class="bye">Dag Dag – bis morgen!</span>Mit Liebe gebastelt von Marvin</footer>`;
  renderGrid();
  renderInstallHint();
  app.querySelector('.reset-btn').addEventListener('click', resetSheet);
}

function resetSheet() {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="Zurücksetzen">
    <h3>Zurücksetzen</h3>
    <p>Nur nötig, wenn etwas nicht richtig funktioniert.</p>
    <button class="btn" data-r="intro">Begrüßung noch einmal zeigen</button>
    <button class="btn ghost" data-r="all">Alles zurücksetzen<small>Türchen wieder zu, Zauberwort neu eingeben</small></button>
    <button class="btn ghost" data-r="cancel">Abbrechen</button></div>`;
  document.body.appendChild(bg);
  requestAnimationFrame(() => bg.classList.add('show'));
  const close = () => { bg.classList.remove('show'); setTimeout(() => bg.remove(), 250); };
  bg.addEventListener('click', (e) => {
    const r = e.target.closest('[data-r]')?.dataset.r;
    if (e.target === bg || r === 'cancel') return close();
    if (r === 'intro') {
      openStore.del(K_INTRO); keyStore.del(K_INTRO);
      close();
      if (intro) setTimeout(() => showIntro(() => {}), 260);
    }
    if (r === 'all') {
      [keyStore, openStore].forEach((st) => [K_KEY, K_OPEN, K_INTRO, K_SOUND, K_HINT].forEach((k) => st.del(k)));
      location.replace(location.pathname + (PREVIEW ? '?vorschau' : ''));
    }
  });
}

function renderGrid() {
  const grid = app.querySelector('.grid');
  if (!grid) return;
  const today = todayDay();
  grid.innerHTML = ORDER.map((day) => {
    const d = doors[day] || {};
    const isOpen = opened.has(day), unlocked = isUnlocked(day);
    const cls = ['door', day === 24 && 'big', day === 1 && 'wide', d.type === 'gold' && 'gold', isOpen ? 'open' : (unlocked ? 'ready' : 'locked'),
      day === today && !isOpen && 'today'].filter(Boolean).join(' ');
    const label = isOpen ? `Türchen ${day}: ${d.title}` : unlocked ? `Türchen ${day} öffnen` : `Türchen ${day}, öffnet am ${fmtDate(day)}`;
    const inner = isOpen
      ? `<span class="icon">${ICONS[d.icon] || ICONS.gift}</span><span class="n">${day}</span>`
      : `<span class="n">${day}</span><span class="deco">${ICONS[DECOR[day % DECOR.length]]}</span>${unlocked ? '' : lockSvg}`;
    return `<button class="${cls}" data-day="${day}" data-sfx="1" aria-label="${esc(label)}">${inner}</button>`;
  }).join('');
  grid.querySelectorAll('.door').forEach((b) => b.addEventListener('click', () => onDoor(+b.dataset.day, b)));
  updateStatus();
}

function updateStatus() {
  const count = opened.size;
  const n0 = now();
  const dayNo = n0 < unlockDate(1) ? 0 : (todayDay() ?? 24);
  const levels = { gift: Math.max(4, (count / 24) * 100), mood: Math.max(8, (dayNo / 24) * 100), patience: Math.max(8, 100 - (dayNo / 24) * 92) };
  requestAnimationFrame(() => app.querySelectorAll('[data-need]').forEach((b) => {
    const v = levels[b.dataset.need];
    b.style.width = `${v}%`;
    b.classList.toggle('low', b.dataset.need === 'patience' && v < 30);
  }));
  const stage = Math.min(4, Math.floor(count / 6) + 1);
  const asp = app.querySelector('.asp-text');
  if (asp) asp.textContent = count === 24 ? 'Geschafft – alle 4 Stufen erreicht!' : `Stufe ${stage} von 4 · noch ${6 - (count % 6)} ${6 - (count % 6) === 1 ? 'Türchen' : 'Türchen'} bis zur nächsten Stufe`;
  const nt = app.querySelector('.need-text');
  if (nt) nt.textContent = count === 0 ? 'Noch kein Türchen geöffnet' : count === 24 ? 'Alle 24 Türchen geöffnet!' : `${count} von 24 Türchen geöffnet`;

  const st = app.querySelector('.status');
  if (!st) return;
  const n = now(), today = todayDay();
  let icon = 'star', main = '', small = '';
  if (n < unlockDate(1)) {
    const days = Math.ceil((unlockDate(1) - n) / 864e5);
    icon = 'cone';
    main = days <= 1 ? 'Morgen geht’s los!' : `Noch ${days} Tage, dann geht Türchen 1 auf.`;
    small = 'Bis dahin bleiben alle Türchen zu – Vorfreude zählt auch.';
  } else if (today) {
    const missed = Array.from({ length: today - 1 }, (_, i) => i + 1).filter((d) => !opened.has(d)).length;
    if (!opened.has(today)) {
      icon = 'gift'; main = `Heute ist Türchen ${today} dran!`;
      small = 'Tippe drauf – oder such den passenden Anhänger im Strumpf.';
    } else if (today === 24) {
      icon = 'tree'; main = 'Frohe Weihnachten, Beatrice!'; small = 'Alle Türchen bleiben für dich offen.';
    } else {
      icon = 'star'; main = `Türchen ${today} ist offen.`; small = `Morgen wartet Nummer ${today + 1} auf dich.`;
    }
    if (missed) small += ` Du hast noch ${missed} ${missed === 1 ? 'älteres Türchen' : 'ältere Türchen'} zu.`;
  } else {
    icon = 'tree'; main = 'Frohe Weihnachten!'; small = 'Alle Türchen bleiben für dich offen.';
  }
  st.innerHTML = `<span class="ico">${ICONS[icon]}</span><span>${main}<small>${small}</small></span>`;
}

function renderInstallHint() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const box = app.querySelector('.install');
  if (!box || standalone) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  box.innerHTML = ios
    ? '<b>Tipp:</b> Tippe in Safari auf <b>Teilen</b> und dann auf <b>„Zum Home-Bildschirm“</b> – dann hast du den Kalender als App.'
    : '<b>Tipp:</b> Öffne das Browser-Menü (⋮) und wähle <b>„App installieren“</b> bzw. <b>„Zum Startbildschirm hinzufügen“</b> – dann hast du den Kalender als App.';
  box.hidden = false;
}

// ---------- Türchen öffnen ----------
function onDoor(day, el) {
  if (!isUnlocked(day)) {
    el?.classList.remove('shake'); void el?.offsetWidth; el?.classList.add('shake');
    sfx.locked();
    toast(`Pssst … Türchen ${day} geht erst am ${fmtDate(day)} auf.`);
    return;
  }
  sfx.door();
  showDoor(day, !opened.has(day));
}

function cardHtml(day, d) {
  let i = 0;
  const p = (html) => html.replace(/^<(\w+)/, (m, tag) => `<${tag} style="--i:${i++}"`);
  const parts = [];
  const price = d.type === 'gold' ? 'Geschenk' : d.type === 'drop' ? '0 Moola' : 'Gratis';
  parts.push(p(`<span class="price-tag">${price}</span>`));
  parts.push(p(`<div class="card-icon">${ICONS[d.icon] || ICONS.gift}</div>`));
  parts.push(p(`<p class="kicker">Türchen ${day} · ${esc(d.kicker || '')}</p>`));
  parts.push(p(`<h2>${esc(d.title)}</h2>`));
  if (d.photos?.length) {
    const rot = [-7, 6, -3, 4];
    parts.push(p(`<div class="collage" aria-label="${esc(d.photosTitle || 'Fotos')}">
      ${d.photosTitle ? `<p class="collage-title">${esc(d.photosTitle)}</p>` : ''}
      <div class="polaroids n${d.photos.length}">${d.photos.map((ph, k) => `
        <figure class="polaroid" style="--r:${rot[k % rot.length]}deg;--k:${k}" data-src="${esc(ph.src)}" data-cap="${esc(ph.caption || '')}">
          <span class="tape"></span><span class="ph"><img alt="${esc(ph.caption || 'Foto')}"></span>
          <figcaption>${esc(ph.caption || '')}</figcaption>
        </figure>`).join('')}</div></div>`));
  }
  if (d.meta) parts.push(p(`<p class="meta">${esc(d.meta)}</p>`));
  if (d.amount) parts.push(p(`<p class="amount">${esc(d.amount)}</p>`));
  if (d.text) parts.push(p(`<p class="lead">${esc(d.text)}</p>`));
  if (d.quote) {
    const qt = d.quote.text.startsWith('„') ? d.quote.text : `„${d.quote.text}“`;
    parts.push(p(`<blockquote class="wisdom"><span class="wisdom-label">Weisheit des Tages</span><p>${esc(qt)}</p><cite>${esc(d.quote.by)}</cite></blockquote>`));
  }
  if (d.type === 'gold') {
    parts.push(d.code
      ? p(`<div class="code"><span>${esc(d.code)}</span><button class="btn gold" data-copy="${esc(d.code)}" data-sfx="1">Kopieren</button></div>`)
      : p(`<div class="code pending"><span>Der Code ist noch auf dem Weg – Marvin trägt ihn rechtzeitig ein.</span></div>`));
  }
  if (d.steps?.length) parts.push(p(`<ol class="steps">${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`));
  const acts = [];
  if (d.link) acts.push(`<a class="btn ${d.type === 'gold' ? 'gold' : ''}" href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.linkLabel || 'Öffnen')}</a>`);
  acts.push('<button class="btn ghost" data-close data-sfx="1">Zurück zum Kalender</button>');
  parts.push(p(`<div class="actions">${acts.join('')}</div>`));
  if (d.note) parts.push(p(`<p class="note">${esc(d.note)}</p>`));
  return `<article class="card ${d.type}">${parts.join('')}</article>`;
}

const bowSvg = `<svg class="bow" viewBox="0 0 70 34" aria-hidden="true"><path d="M35 17C26 2 6 2 9 14c2 8 26 3 26 3zM35 17c9-15 29-15 26-3-2 8-26 3-26 3z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="35" cy="17" r="5" fill="currentColor"/></svg>`;

function showDoor(day, animate) {
  const d = doors[day];
  if (!d) return;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', `Türchen ${day}`);
  ov.innerHTML = `
    <button class="close-x" aria-label="Schließen" data-close data-sfx="1">×</button>
    <div class="stage ${animate ? 'anim' : ''}">
      ${cardHtml(day, d)}
      ${animate ? `<button class="leaf ${d.type === 'gold' ? 'gold' : ''}" data-sfx="1" aria-label="Türchen ${day} aufmachen">
        <span class="ribbon"></span><span class="ribbon-h"></span><span class="bowwrap">${bowSvg}</span>
        <span class="n">${day}</span><span class="knob"></span><span class="hint">Zum Öffnen tippen</span></button>` : ''}
    </div>`;
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => ov.classList.add('show'));
  ov.querySelectorAll('.polaroid').forEach(async (f) => {
    try { const url = await photoUrl(f.dataset.src); const img = f.querySelector('img'); img.onload = () => f.classList.add('loaded'); img.src = url; } catch { f.classList.add('failed'); }
  });

  const close = () => {
    sfx.close();
    ov.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => ov.remove(), 260);
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', (e) => {
    if (e.target === ov || e.target.closest('[data-close]')) return close();
    const c = e.target.closest('[data-copy]');
    if (c) copy(c.dataset.copy);
    const f = e.target.closest('.polaroid.loaded');
    if (f) lightbox(f.querySelector('img').src, f.dataset.cap);
  });

  if (!animate) return;
  const stage = ov.querySelector('.stage'), leaf = ov.querySelector('.leaf');
  leaf.focus({ preventScroll: true });
  leaf.addEventListener('click', () => {
    if (stage.classList.contains('swing')) return;
    stage.classList.add('swing');
    sfx.open();
    const before = Math.floor(opened.size / 6);
    opened.add(day); saveOpened(); renderGrid();
    const levelUp = Math.floor(opened.size / 6) > before;
    setTimeout(() => {
      const r = stage.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 90);
    }, reduced ? 0 : 380);
    setTimeout(() => stage.classList.add('revealed'), reduced ? 0 : 520);
    setTimeout(() => { moodlet(d); sfx.mood(); }, reduced ? 200 : 1300);
    if (levelUp) setTimeout(() => sfx.levelUp(), reduced ? 400 : 5500);
    if (levelUp) setTimeout(() => toast(opened.size === 24 ? 'Bestrebung abgeschlossen: Adventsmeisterin!' : `Bestrebung: Stufe ${Math.floor(opened.size / 6) + 1} freigeschaltet!`), reduced ? 400 : 5600);
  }, { once: true });
}

function lightbox(src, cap) {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `<figure><img src="${src}" alt=""><figcaption>${esc(cap)}</figcaption></figure>`;
  lb.addEventListener('click', () => { lb.classList.remove('show'); setTimeout(() => lb.remove(), 250); });
  document.body.appendChild(lb);
  requestAnimationFrame(() => lb.classList.add('show'));
}

async function copy(text) {
  sfx.copy();
  try { await navigator.clipboard.writeText(text); toast('Code kopiert!'); }
  catch {
    const span = document.querySelector('.code span');
    if (span) { const r = document.createRange(); r.selectNodeContents(span); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    toast('Code markiert – jetzt kopieren.');
  }
}

// ---------- Moodlet, Toast, Konfetti ----------
let moodTimer, toastTimer;
function moodlet(d) {
  const m = document.getElementById('moodlet');
  const mood = d.moodlet || { name: 'Beschenkt', effect: '+1 Glücklich' };
  m.innerHTML = `<span class="ico">${ICONS[d.icon] || ICONS.gift}</span><span><b>Neues Gefühl: ${esc(mood.name)}</b><small>${esc(mood.effect)}</small></span>`;
  m.classList.add('show');
  clearTimeout(moodTimer);
  moodTimer = setTimeout(() => m.classList.remove('show'), 4200);
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

const cv = document.getElementById('confetti');
const ctx = cv.getContext('2d');
let parts = [], raf = 0;
function burst(x, y) {
  if (reduced) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ['#C7A464', '#E8D7AE', '#A3242F', '#7A1E2A', '#5E7A5F', '#2E4A3B'];
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
    const r = Math.random();
    parts.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      s: 4 + Math.random() * 6, shape: r < 0.35 ? 'star' : r < 0.75 ? 'rect' : 'needle',
      c: colors[(Math.random() * colors.length) | 0], life: 0, max: 80 + Math.random() * 60
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function sparkle(x, y) {
  if (reduced || !Number.isFinite(x)) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== innerWidth * dpr) { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ['#C7A464', '#E8D7AE', '#A3242F', '#5E7A5F'];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + Math.random() * 0.4, sp = 1.6 + Math.random() * 2.6;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      s: 2.2 + Math.random() * 2.6, shape: i % 3 ? 'star' : 'rect', c: colors[i % colors.length], life: 0, max: 26 + Math.random() * 16, g: 0.06 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function star(s) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? s * 0.45 : s, a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
}
function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life < p.max && p.y < innerHeight + 40);
  for (const p of parts) {
    p.life++; p.vy += p.g ?? 0.2; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, (p.max - p.life) / 25);
    ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
    if (p.shape === 'star') star(p.s);
    else if (p.shape === 'rect') ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
    else { ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(p.s, 0); ctx.stroke(); }
    ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(tick) : 0;
  if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
}

// ---------- Begrüßung (nur beim ersten Öffnen) ----------
const K_INTRO = 'bea-advent-intro';
function afterUnlock() {
  const force = params.has('intro');
  if (intro && (force || !openStore.get(K_INTRO))) showIntro(() => handleDeepLink());
  else handleDeepLink();
}
const heartSvg = `<svg viewBox="0 0 120 108" aria-hidden="true">
  <path d="M60 104C30 82 4 62 4 34 4 16 18 4 34 4c11 0 20 6 26 15C66 10 75 4 86 4c16 0 30 12 30 30 0 28-26 48-56 70z" fill="#A3242F"/>
  <path d="M60 94C34 75 13 58 13 35 13 22 23 13 34 13c10 0 18 6 22 15l4 8 4-8c4-9 12-15 22-15 11 0 21 9 21 22 0 23-21 40-47 59z" fill="none" stroke="#F3EDE1" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
  <circle cx="38" cy="32" r="7" fill="#C7473F" opacity=".7"/></svg>`;
function showIntro(done) {
  const lines = intro.lines || [];
  const el = document.createElement('div');
  el.className = 'intro';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Begrüßung');
  let flakes = '';
  for (let i = 0; i < 46; i++) {
    flakes += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 5).toFixed(1)}px;--t:${(7 + Math.random() * 9).toFixed(1)}s;--d:-${(Math.random() * 14).toFixed(1)}s;--x:${(Math.random() * 40 - 20).toFixed(0)}px"></i>`;
  }
  el.innerHTML = `
    <div class="snow" aria-hidden="true">${flakes}</div>
    <div class="intro-inner">
      <div class="intro-heart">${heartSvg}</div>
      ${lines.map((l, i) => `<p class="intro-line ${i === 0 ? 'first' : ''}">${esc(l)}</p>`).join('')}
      <p class="intro-line sign">${esc(intro.signature || '')}</p>
      <button class="btn gold intro-go" data-sfx="1">Zu deinem Kalender</button>
      <p class="intro-skip">Tippen, um alles zu sehen</p>
    </div>`;
  document.body.appendChild(el);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => el.classList.add('show'));
  const items = [...el.querySelectorAll('.intro-line')];
  const btn = el.querySelector('.intro-go');
  let i = 0, timer = null, finished = false;
  const step = () => {
    if (i < items.length) {
      items[i].classList.add('in');
      if (i === 0) sfx.mood();
      i++;
      timer = setTimeout(step, reduced ? 200 : (i === 1 ? 1600 : 2200));
    } else finish();
  };
  const finish = () => {
    if (finished) return;
    finished = true; clearTimeout(timer);
    items.forEach((it) => it.classList.add('in'));
    el.classList.add('done');
    setTimeout(() => btn.classList.add('in'), reduced ? 0 : 500);
  };
  timer = setTimeout(step, reduced ? 100 : 1400);
  el.addEventListener('click', (e) => {
    if (e.target.closest('.intro-go')) {
      openStore.set(K_INTRO, '1');
      sfx.success();
      el.classList.add('leave');
      document.body.style.overflow = '';
      setTimeout(() => { el.remove(); burst(innerWidth / 2, innerHeight / 3); done && done(); }, reduced ? 0 : 700);
      return;
    }
    if (!finished) finish();
  });
}

// ---------- Hilfen ----------
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function handleDeepLink() {
  const t = +params.get('tuer');
  const clean = new URL(location.href);
  clean.hash = '';
  clean.searchParams.delete('tuer');
  history.replaceState(null, '', clean.pathname + clean.search);
  if (t >= 1 && t <= 24) setTimeout(() => onDoor(t, app.querySelector(`.door[data-day="${t}"]`)), 350);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { audio.pause(); return; }
  audio.resume();
  if (Object.keys(doors).length) renderGrid();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

boot();
