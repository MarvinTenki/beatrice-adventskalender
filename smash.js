// Weihnachtskugel zerschlagen – Öffnungs-Szene für jedes Türchen.
// Ablauf: Hammer nehmen → 6 Schläge (Risse werden mehr) → Kugel zerplatzt → Konfetti → Türchen öffnet sich.

const HITS = 6;
const PAL = {
  gold: { a: '#F4E4B8', b: '#C9A45E', c: '#7E5E26', band: '#A3242F', stitch: '#F3E3BC', num: '#7A1E2A' },
  cc: { a: '#E77A70', b: '#A3242F', c: '#561321', band: '#C7A464', stitch: '#F3E3BC', num: '#7A1E2A' },
  drop: { a: '#93B394', b: '#3F6450', c: '#17291F', band: '#C7A464', stitch: '#F3E3BC', num: '#2E4A3B' }
};

// Geometrie (CSS-Pixel in der 340×370-Bühne)
const SVG_SCALE = 0.85;              // Kugel-SVG 200×236 → 170×200,6 px
const SVG_POS = [35, 46];            // linke obere Ecke des Kugel-SVG
const BALL = { cx: 100, cy: 134, r: 96 };   // im SVG
const ORIGIN = [176, 106];           // Einschlagstelle im SVG (rechts oben)
const IMPACT = [197, 132];           // Einschlagstelle in der Bühne

const LINES = [
  'Knack! Noch 5 Schläge.',
  'Da sind die ersten Risse – noch 4!',
  'Sie wackelt schon … noch 3!',
  'Gleich ist es so weit – noch 2!',
  'Ein letzter, kräftiger Schlag!'
];

function rng(seed) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function crack(r, x, y, ang, len, seg = 9) {
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const pts = [[x, y]];
  let a = ang;
  for (let s = 0; s < len; s += seg) {
    a += (r() - 0.5) * 0.85;
    const step = seg * (0.7 + r() * 0.6);
    x += Math.cos(a) * step; y += Math.sin(a) * step;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    pts.push([x, y]);
  }
  return { d, pts, a };
}

function hole(r, x, y, rad) {
  const n = 7 + Math.floor(r() * 3);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5;
    const rr = rad * (0.55 + r() * 0.6);
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)} `;
  }
  return d + 'Z';
}

// Risse für Stufe 1–5, deterministisch pro Türchen
function buildCracks(day) {
  const r = rng(day * 7 + 3);
  const [ox, oy] = ORIGIN;
  const toCenter = Math.atan2(BALL.cy - oy, BALL.cx - ox);
  const levels = [];
  const all = [];
  const spec = [
    { main: 3, len: 22, branch: 0, holes: 0, star: true },
    { main: 2, len: 48, branch: 2, holes: 0 },
    { main: 3, len: 78, branch: 2, holes: 1 },
    { main: 3, len: 108, branch: 3, holes: 2 },
    { main: 4, len: 150, branch: 4, holes: 3, ring: true }
  ];
  spec.forEach((sp, li) => {
    const paths = [], holes = [];
    if (sp.star) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + r() * 0.4, l = 5 + r() * 7;
        paths.push(`M${ox} ${oy} L${(ox + Math.cos(a) * l).toFixed(1)} ${(oy + Math.sin(a) * l).toFixed(1)}`);
      }
    }
    for (let i = 0; i < sp.main; i++) {
      const a = toCenter + (r() - 0.5) * 2.4;
      const c = crack(r, ox + (r() - 0.5) * 4, oy + (r() - 0.5) * 4, a, sp.len * (0.75 + r() * 0.5));
      paths.push(c.d); all.push(c);
    }
    for (let i = 0; i < sp.branch && all.length; i++) {
      const base = all[Math.floor(r() * all.length)];
      const p = base.pts[1 + Math.floor(r() * (base.pts.length - 1))];
      const c = crack(r, p[0], p[1], base.a + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.7), 18 + r() * 30 + li * 8, 7);
      paths.push(c.d); all.push(c);
    }
    if (sp.ring) {
      let d = '';
      const rad = 30 + r() * 6;
      for (let i = 0; i <= 14; i++) {
        const a = toCenter - 1.5 + (i / 14) * 3;
        const rr = rad + (r() - 0.5) * 7;
        d += `${i ? 'L' : 'M'}${(ox + Math.cos(a) * rr).toFixed(1)} ${(oy + Math.sin(a) * rr).toFixed(1)} `;
      }
      paths.push(d);
    }
    for (let i = 0; i < sp.holes; i++) {
      const c = all[Math.floor(r() * all.length)];
      const p = c.pts[Math.min(c.pts.length - 1, 1 + Math.floor(r() * 3))];
      holes.push(hole(r, p[0], p[1], 5 + li * 1.6 + r() * 4));
    }
    if (li === 4) holes.push(hole(r, ox - 4, oy + 2, 13));
    levels.push({ paths, holes });
  });
  return levels;
}

function ballSvg(day, type, uid) {
  const p = PAL[type] || PAL.cc;
  const { cx, cy, r } = BALL;
  const levels = buildCracks(day);
  const crackG = levels.map((lv, i) => `
    <g class="crk" data-l="${i + 1}">
      ${lv.holes.map((h) => `<path class="hole" d="${h}"/>`).join('')}
      ${lv.paths.map((d) => `<path class="cs" d="${d}" pathLength="1"/><path class="cl" d="${d}" pathLength="1"/>`).join('')}
    </g>`).join('');
  const stars = [[44, 92], [150, 70], [62, 186], [146, 196], [100, 62], [30, 150], [172, 160]]
    .map(([x, y], i) => `<path d="M${x} ${y - 5}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="${i % 2 ? p.stitch : p.band}" opacity=".85"/>`).join('');
  return `<svg class="ball-svg" viewBox="0 0 200 236" aria-hidden="true">
    <defs>
      <radialGradient id="bg-${uid}" cx="36%" cy="30%" r="78%">
        <stop offset="0" stop-color="${p.a}"/><stop offset=".55" stop-color="${p.b}"/><stop offset="1" stop-color="${p.c}"/>
      </radialGradient>
      <linearGradient id="cap-${uid}" x1="0" x2="1">
        <stop offset="0" stop-color="#8F6F35"/><stop offset=".45" stop-color="#F0DDAE"/><stop offset="1" stop-color="#9B7A3A"/>
      </linearGradient>
      <clipPath id="clip-${uid}"><circle cx="${cx}" cy="${cy}" r="${r - 0.5}"/></clipPath>
    </defs>
    <g class="cap">
      <circle cx="100" cy="10" r="7" fill="none" stroke="#B89252" stroke-width="3"/>
      <rect x="80" y="16" width="40" height="26" rx="5" fill="url(#cap-${uid})"/>
      <path d="M86 18v22M93 18v22M100 18v22M107 18v22M114 18v22" stroke="#8F6F35" stroke-width="1.4" opacity=".55"/>
    </g>
    <g class="body">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bg-${uid})"/>
      <g clip-path="url(#clip-${uid})">
        <path d="M0 116 Q100 150 200 116 L200 150 Q100 184 0 150 Z" fill="${p.band}"/>
        <path d="M0 121 Q100 155 200 121 M0 145 Q100 179 200 145" fill="none" stroke="${p.stitch}" stroke-width="1.6" stroke-dasharray="5 4" opacity=".9"/>
        ${stars}
        <circle cx="${cx}" cy="${cy + 8}" r="31" fill="#FBF8F2"/>
        <circle cx="${cx}" cy="${cy + 8}" r="25.5" fill="none" stroke="${type === 'gold' ? '#C7A464' : p.band}" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="ball-num" fill="${p.num}">${day}</text>
        <ellipse cx="62" cy="84" rx="20" ry="33" transform="rotate(32 62 84)" fill="#fff" opacity=".32"/>
        <circle cx="44" cy="118" r="5" fill="#fff" opacity=".22"/>
        ${crackG}
      </g>
      <circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
    </g>
  </svg>`;
}

const hammerSvg = (uid) => `<svg class="hammer-svg" viewBox="0 0 80 170" aria-hidden="true">
  <defs>
    <linearGradient id="hm-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F2EFE8"/><stop offset=".45" stop-color="#B4AFA5"/><stop offset="1" stop-color="#6E6A62"/>
    </linearGradient>
    <linearGradient id="hw-${uid}" x1="0" x2="1">
      <stop offset="0" stop-color="#C79468"/><stop offset=".5" stop-color="#A87449"/><stop offset="1" stop-color="#7C5233"/>
    </linearGradient>
  </defs>
  <rect x="35" y="34" width="10" height="132" rx="4.5" fill="url(#hw-${uid})"/>
  <rect x="33" y="116" width="14" height="48" rx="6" fill="#A3242F"/>
  <path d="M33 124l14-6M33 134l14-6M33 144l14-6M33 154l14-6M33 164l14-6" stroke="#F3E3BC" stroke-width="1.6" stroke-dasharray="3 2"/>
  <rect x="6" y="8" width="68" height="32" rx="7" fill="url(#hm-${uid})"/>
  <rect x="3" y="5" width="10" height="38" rx="3.5" fill="#8E8A82"/>
  <rect x="67" y="5" width="10" height="38" rx="3.5" fill="#8E8A82"/>
  <rect x="32" y="8" width="16" height="32" fill="#C7A464"/>
  <path d="M32 11h16M32 37h16" stroke="#8F6F35" stroke-width="1.2" stroke-dasharray="2 2"/>
  <path d="M50 12c6-6 14-5 17-1-5 1-10 4-17 1zM50 12c-2 8 1 14 6 16 0-6-1-11-6-16z" fill="#5E7A5F"/>
  <circle cx="49" cy="12" r="3" fill="#A3242F"/><circle cx="54" cy="9" r="2.6" fill="#C7473F"/>
</svg>`;

export function smashScene(host, { day, type, sfx, burst, sparkle, reduced, onBreak, onDone }) {
  const uid = `${day}-${Math.random().toString(36).slice(2, 7)}`;
  const p = PAL[type] || PAL.cc;
  const el = document.createElement('div');
  el.className = `smash t-${type}`;
  el.setAttribute('data-sfx', '1');
  let flakes = '';
  for (let i = 0; i < 28; i++) {
    flakes += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--t:${(8 + Math.random() * 9).toFixed(1)}s;--d:-${(Math.random() * 14).toFixed(1)}s;--x:${(Math.random() * 40 - 20).toFixed(0)}px"></i>`;
  }
  el.innerHTML = `
    <div class="snow" aria-hidden="true">${flakes}</div>
    <div class="smash-head">
      <p class="smash-kicker">Türchen ${day}</p>
      <p class="smash-title">Nimm den Hammer und zerschlage diese Weihnachtskugel!</p>
    </div>
    <div class="smash-zone">
      <div class="ball-wrap">
        <span class="string"></span>
        <button class="ball" aria-label="Weihnachtskugel zerschlagen">${ballSvg(day, type, uid)}</button>
      </div>
      <span class="impact" aria-hidden="true"></span>
      <button class="hammer" aria-label="Hammer nehmen"><span class="hammer-in">${hammerSvg(uid)}</span></button>
    </div>
    <div class="smash-meter" aria-hidden="true">${'<i></i>'.repeat(HITS)}</div>
    <p class="smash-hint" aria-live="polite">Tippe auf den Hammer!</p>
    <span class="smash-flash" aria-hidden="true"></span>`;
  host.appendChild(el);

  const zone = el.querySelector('.smash-zone');
  const wrap = el.querySelector('.ball-wrap');
  const ballSvgEl = el.querySelector('.ball-svg');
  const hammer = el.querySelector('.hammer');
  const hint = el.querySelector('.smash-hint');
  const impact = el.querySelector('.impact');
  const dots = [...el.querySelectorAll('.smash-meter i')];
  const fit = () => zone.style.setProperty('--z', Math.min(1.12, (innerWidth - 16) / 340, (innerHeight - 260) / 370).toFixed(3));
  fit(); addEventListener('resize', fit);

  let armed = false, hits = 0, busy = false, pending = 0, broken = false;
  const vibrate = (v) => { try { navigator.vibrate?.(v); } catch { /* egal */ } };
  const anim = (node, kf, opts) => (reduced || !node.animate ? null : node.animate(kf, opts));
  const zonePoint = ([x, y]) => {
    const b = zone.getBoundingClientRect(), z = b.width / 340;
    return [b.left + x * z, b.top + y * z];
  };

  function setHint(t) { hint.textContent = t; hint.classList.remove('pop'); void hint.offsetWidth; hint.classList.add('pop'); }

  function arm() {
    if (armed) return;
    armed = true;
    el.classList.add('armed');
    sfx.grab?.();
    vibrate(12);
    setHint('Jetzt draufhauen – tippe auf die Kugel!');
  }

  function nudge() {
    sfx.locked?.();
    setHint('Erst den Hammer nehmen – er liegt unter der Kugel.');
    anim(hammer.firstElementChild, [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }], { duration: 480 });
  }

  function chips(n, spread = 1) {
    const [ix, iy] = IMPACT;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      c.className = 'chip';
      const s = 5 + Math.random() * 9 * spread;
      c.style.cssText = `left:${ix}px;top:${iy}px;width:${s}px;height:${s}px;background:${Math.random() < 0.7 ? p.b : p.band}`;
      zone.appendChild(c);
      const dx = 20 + Math.random() * 90 * spread, dy = -30 - Math.random() * 60;
      const a = anim(c, [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.6}px,${dy}px) rotate(${180 + Math.random() * 200}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px,${dy + 220}px) rotate(${400 + Math.random() * 300}deg)`, opacity: 0 }
      ], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.3,.6,.6,1)' });
      if (a) a.onfinish = () => c.remove(); else c.remove();
    }
  }

  function strike() {
    if (broken) return;
    if (busy) { pending = Math.min(1, pending + 1); return; }
    busy = true;
    sfx.swing?.();
    const dur = reduced ? 160 : 400;
    anim(hammer, [
      { transform: 'rotate(6deg)', easing: 'cubic-bezier(.3,0,.5,1)' },
      { transform: 'rotate(18deg)', offset: 0.28, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { transform: 'rotate(-31deg)', offset: 0.52, easing: 'cubic-bezier(.2,.8,.4,1)' },
      { transform: 'rotate(-22deg)', offset: 0.64 },
      { transform: 'rotate(6deg)' }
    ], { duration: dur });
    setTimeout(onImpact, dur * 0.52);
    setTimeout(() => {
      busy = false;
      if (pending && !broken) { pending--; strike(); }
    }, dur * 0.52 + (reduced ? 60 : 150));
  }

  function onImpact() {
    if (!el.isConnected) return;
    hits++;
    dots[hits - 1]?.classList.add('on');
    const [sx, sy] = zonePoint(IMPACT);
    if (hits >= HITS) return shatter(sx, sy);
    sfx.hit?.(hits);
    vibrate(14 + hits * 5);
    ballSvgEl.querySelector(`.crk[data-l="${hits}"]`)?.classList.add('show');
    el.classList.add(`lv${hits}`);
    impact.classList.remove('go'); void impact.offsetWidth; impact.classList.add('go');
    sparkle(sx, sy);
    chips(hits >= 3 ? hits - 1 : 1);
    anim(wrap, [
      { transform: 'rotate(0)' }, { transform: `rotate(${-4 - hits * 1.2}deg)`, offset: 0.18 },
      { transform: `rotate(${2.5 + hits * 0.5}deg)`, offset: 0.45 }, { transform: 'rotate(-1.2deg)', offset: 0.72 }, { transform: 'rotate(0)' }
    ], { duration: 760, easing: 'ease-out' });
    anim(ballSvgEl, [{ transform: 'scale(1)' }, { transform: 'scale(.955,.975)', offset: 0.2 }, { transform: 'scale(1.015)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 300 });
    if (hits >= 3) anim(zone, [{ translate: '0 0' }, { translate: `${-3 - hits}px 2px` }, { translate: `${2 + hits}px -2px` }, { translate: '0 0' }], { duration: 220 });
    setHint(LINES[hits - 1]);
  }

  function shatter(sx, sy) {
    broken = true;
    el.classList.add('broken');
    sfx.shatter?.();
    vibrate([40, 30, 90]);
    const [bx, by] = zonePoint([SVG_POS[0] + BALL.cx * SVG_SCALE, SVG_POS[1] + BALL.cy * SVG_SCALE]);
    burst(bx, by);
    setTimeout(() => burst(bx - 40, by + 20), reduced ? 0 : 160);
    setTimeout(() => burst(bx + 40, by - 10), reduced ? 0 : 320);
    sparkle(sx, sy);
    shards();
    setHint('Zerschlagen!');
    onBreak && onBreak();
    setTimeout(() => {
      if (!el.isConnected) return;
      el.classList.add('out');
      onDone && onDone();
      setTimeout(() => { removeEventListener('resize', fit); el.remove(); }, reduced ? 0 : 520);
    }, reduced ? 200 : 1150);
  }

  function shards() {
    if (reduced) return;
    const ccx = SVG_POS[0] + BALL.cx * SVG_SCALE, ccy = SVG_POS[1] + BALL.cy * SVG_SCALE, R = BALL.r * SVG_SCALE;
    const cols = [p.a, p.b, p.b, p.c, p.band, '#FBF8F2'];
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * R * 0.85;
      const x = ccx + Math.cos(a) * d, y = ccy + Math.sin(a) * d;
      const s = 14 + Math.random() * 26;
      const sh = document.createElement('i');
      sh.className = 'shard';
      const nP = 3 + (Math.random() < 0.5 ? 1 : 0);
      const pts = Array.from({ length: nP }, (_, k) => {
        const aa = (k / nP) * Math.PI * 2 + Math.random() * 0.9, rr = 30 + Math.random() * 20;
        return `${(50 + Math.cos(aa) * rr).toFixed(0)}% ${(50 + Math.sin(aa) * rr).toFixed(0)}%`;
      }).join(',');
      const c = cols[i % cols.length];
      sh.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;clip-path:polygon(${pts});background:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,0) 45%),${c}`;
      zone.appendChild(sh);
      const v = 140 + Math.random() * 220, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 90;
      const rot = (Math.random() - 0.5) * 900;
      const an = sh.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.55}px,${dy * 0.55}px) rotate(${rot * 0.4}deg) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${dx}px,${dy + 420}px) rotate(${rot}deg) scale(.8)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.25,.6,.55,1)' });
      an.onfinish = () => sh.remove();
    }
  }

  // Bedienung: Tippen (schnell, ohne Verzögerung) und Tastatur
  el.addEventListener('pointerdown', (e) => {
    if (broken || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (!armed) {
      if (e.target.closest('.hammer, .smash-hint')) arm();
      else if (e.target.closest('.ball')) nudge();
      return;
    }
    e.preventDefault();
    strike();
  });
  el.addEventListener('click', (e) => {
    if (e.detail !== 0 || broken) return; // nur Tastatur-Klicks
    if (e.target.closest('.hammer')) { if (!armed) arm(); else strike(); }
    else if (e.target.closest('.ball')) armed ? strike() : nudge();
  });
  hammer.focus({ preventScroll: true });
  return el;
}
