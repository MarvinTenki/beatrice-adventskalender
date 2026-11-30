// Kleine, gestickt wirkende Motive – passend zum Weihnachtsstrumpf.
const C = {
  linen: '#F3EDE1', paper: '#FBF8F2', pine: '#2E4A3B', pineD: '#1E3328', needle: '#5E7A5F',
  cone: '#8B6A52', coneD: '#5E4535', berry: '#A3242F', wine: '#7A1E2A', gold: '#C7A464',
  goldL: '#E8D7AE', ink: '#2B2722', edge: '#E3D8C4', ginger: '#B57A45'
};
const stitch = (d, color = C.paper, w = 1.6) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="2.4 2.4" stroke-linecap="round"/>`;

const svg = (inner) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

export const ICONS = {
  ornament: svg(`
    <path d="M32 15c-5-8-12-5-8-.5M32 15c5-8 12-5 8-.5" fill="none" stroke="${C.wine}" stroke-width="3" stroke-linecap="round"/>
    <rect x="27" y="14" width="10" height="7" rx="1.6" fill="${C.cone}"/>
    <circle cx="32" cy="39" r="18" fill="${C.gold}"/>
    <path d="M14.5 39h35" stroke="${C.wine}" stroke-width="4.5"/>
    ${stitch('M17 31.5h30M17 46.5h30')}
    <circle cx="25" cy="32" r="3" fill="${C.goldL}" opacity=".7"/>`),

  ornamentRed: svg(`
    <path d="M32 15c-5-8-12-5-8-.5M32 15c5-8 12-5 8-.5" fill="none" stroke="${C.wine}" stroke-width="3" stroke-linecap="round"/>
    <rect x="27" y="14" width="10" height="7" rx="1.6" fill="${C.gold}"/>
    <circle cx="32" cy="39" r="18" fill="${C.berry}"/>
    <path d="M14.5 39h35" stroke="${C.gold}" stroke-width="4"/>
    <path d="M18 31l4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4" fill="none" stroke="${C.paper}" stroke-width="1.8"/>
    ${stitch('M19 47h26')}`),

  gift: svg(`
    <path d="M32 20c-4-9-15-9-12-2 2 4 12 2 12 2zM32 20c4-9 15-9 12-2-2 4-12 2-12 2z" fill="none" stroke="${C.wine}" stroke-width="3"/>
    <rect x="12" y="27" width="40" height="28" rx="3" fill="${C.berry}"/>
    <rect x="9" y="20" width="46" height="9" rx="2" fill="${C.wine}"/>
    <rect x="29" y="20" width="6" height="35" fill="${C.paper}"/>
    ${stitch('M15 31h11M38 31h11M15 51h11M38 51h11', C.goldL)}`),

  gingerbread: svg(`
    <g fill="${C.ginger}"><circle cx="32" cy="16" r="9"/>
    <path d="M23 26h18l10 6-3 5.5-9-4v8l7 13-5.5 3L32 45l-8.5 12.5-5.5-3 7-13v-8l-9 4-3-5.5z"/></g>
    <g fill="${C.paper}"><circle cx="28.8" cy="14.5" r="1.4"/><circle cx="35.2" cy="14.5" r="1.4"/>
    <circle cx="32" cy="31" r="1.7"/><circle cx="32" cy="37.5" r="1.7"/></g>
    <path d="M28 19q4 3 8 0" stroke="${C.paper}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${stitch('M19.5 31.5l3 1.5M44.5 31.5l-3 1.5')}`),

  candycane: svg(`
    <path d="M38 56V23a8 8 0 0 0-16 0v4" fill="none" stroke="${C.edge}" stroke-width="10" stroke-linecap="round"/>
    <path d="M38 56V23a8 8 0 0 0-16 0v4" fill="none" stroke="${C.paper}" stroke-width="8" stroke-linecap="round"/>
    <path d="M38 56V23a8 8 0 0 0-16 0v4" fill="none" stroke="${C.berry}" stroke-width="8" stroke-dasharray="4.5 4.5"/>
    <path d="M43 12l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="${C.gold}"/>`),

  mitten: svg(`
    <path d="M21 49V23a10.5 10.5 0 0 1 21 0v8l6.5-4.2a4.2 4.2 0 0 1 4.6 7L43 43v6z" fill="${C.berry}"/>
    <rect x="18.5" y="47" width="26" height="10" rx="2.5" fill="${C.paper}" stroke="${C.edge}" stroke-width="1.5"/>
    <g fill="${C.paper}"><circle cx="27" cy="25" r="2.2"/><circle cx="35" cy="31" r="2.2"/><circle cx="27" cy="37" r="2.2"/><circle cx="36" cy="41" r="1.6"/></g>
    ${stitch('M22 52h19', C.berry, 1.3)}`),

  cone: svg(`
    <path d="M32 16V8" stroke="${C.needle}" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 11l-7-4M32 11l7-4" stroke="${C.needle}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="32" cy="37" rx="14" ry="20" fill="${C.cone}"/>
    <g fill="none" stroke="${C.coneD}" stroke-width="2" stroke-linecap="round">
    <path d="M21 25q5.5 5 11 0q5.5 5 11 0"/><path d="M18.5 33q6.75 5 13.5 0q6.75 5 13.5 0"/>
    <path d="M19 41q6.5 5 13 0q6.5 5 13 0"/><path d="M22.5 49q4.75 4 9.5 0q4.75 4 9.5 0"/></g>`),

  star: svg(`
    <path d="M32 7l7.3 15.2 16.5 2.2-12.1 11.5 3 16.4L32 44.4l-14.7 7.9 3-16.4L8.2 24.4l16.5-2.2z" fill="${C.gold}"/>
    ${stitch('M32 15l5 10.4 11.2 1.5-8.2 7.8 2 11.1L32 40.4l-10 5.4 2-11.1-8.2-7.8 11.2-1.5z', C.paper, 1.4)}`),

  tree: svg(`
    <path d="M32 5L14 31h8L10 50h44L42 31h8z" fill="${C.pine}"/>
    <rect x="28" y="50" width="8" height="8" rx="1" fill="${C.cone}"/>
    ${stitch('M20 41q12 5 24-3M23 25q9 4 18-2', C.goldL, 1.4)}
    <g fill="${C.gold}"><circle cx="31" cy="20" r="2.2"/><circle cx="38" cy="38" r="2.2"/><circle cx="22" cy="45" r="2.2"/></g>
    <g fill="${C.berry}"><circle cx="36" cy="28" r="2.2"/><circle cx="26" cy="35" r="2.2"/><circle cx="44" cy="46" r="2.2"/></g>
    <path d="M32 2l1.2 2.6 2.8.4-2 2 .5 2.8L32 8.5 29.5 9.8l.5-2.8-2-2 2.8-.4z" fill="${C.gold}"/>`),

  sweater: svg(`
    <path d="M22 11h20l13 8-5.5 12.5-5.5-3V57H20V28.5l-5.5 3L9 19z" fill="${C.pine}"/>
    <path d="M25.5 11q6.5 7 13 0" fill="none" stroke="${C.pineD}" stroke-width="3.5"/>
    ${stitch('M20 35h24M20 51h24')}
    <g fill="${C.berry}"><path d="M25 43l3.2-3.2 3.2 3.2-3.2 3.2zM32.6 43l3.2-3.2 3.2 3.2-3.2 3.2z"/></g>
    <g fill="${C.paper}"><circle cx="24" cy="25" r="1.3"/><circle cx="32" cy="22" r="1.3"/><circle cx="40" cy="25" r="1.3"/></g>`),

  pajama: svg(`
    <path d="M22 11h20l13 8-5.5 12.5-5.5-3V57H20V28.5l-5.5 3L9 19z" fill="${C.berry}"/>
    <path d="M25 11l7 9 7-9" fill="${C.wine}"/>
    ${stitch('M32 21v34', C.paper, 1.4)}
    <g fill="${C.paper}"><circle cx="35" cy="27" r="1.6"/><circle cx="35" cy="35" r="1.6"/><circle cx="35" cy="43" r="1.6"/><circle cx="35" cy="51" r="1.6"/></g>
    <path d="M23 40l2-2 2 2 2-2" fill="none" stroke="${C.goldL}" stroke-width="1.5"/>`),

  dress: svg(`
    <path d="M26 7h12l-1.5 12 4.5 6-4 4 14.5 27h-39L27 29l-4-4 4.5-6z" fill="${C.wine}"/>
    <path d="M23 25h18" stroke="${C.gold}" stroke-width="3"/>
    ${stitch('M17 52q15 4.5 30 0', C.goldL)}
    <g fill="${C.goldL}"><circle cx="30" cy="40" r="1.2"/><circle cx="36" cy="45" r="1.2"/><circle cx="26" cy="47" r="1.2"/></g>`),

  wreath: svg(`
    <circle cx="32" cy="35" r="16" fill="none" stroke="${C.pine}" stroke-width="10"/>
    <circle cx="32" cy="35" r="16" fill="none" stroke="${C.needle}" stroke-width="3" stroke-dasharray="3 5"/>
    <g fill="${C.berry}"><circle cx="19.5" cy="28" r="2.6"/><circle cx="46" cy="40" r="2.6"/><circle cx="25" cy="48.5" r="2.6"/><circle cx="42" cy="25" r="2"/></g>
    <path d="M32 19l-9.5-6v11zM32 19l9.5-6v11z" fill="${C.berry}"/>
    <path d="M30 20l-4 10M34 20l4 10" stroke="${C.wine}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="19" r="3.2" fill="${C.wine}"/>`),

  fireplace: svg(`
    <rect x="7" y="13" width="50" height="8" rx="2" fill="${C.cone}"/>
    <rect x="11" y="21" width="42" height="36" fill="#B5876A"/>
    ${stitch('M11 30h10M43 30h10M11 40h7M46 40h7M11 50h7M46 50h7', '#8B6A52', 1.4)}
    <path d="M20 57V41a12 12 0 0 1 24 0v16z" fill="${C.ink}"/>
    <path d="M32 55c-6 0-8-5-5-10 1 3 3 3 3 3-1-5 2-9 5-10-1 4 4.5 6 4.5 11 0 4-3.3 6-7.5 6z" fill="#E59A3B"/>
    <path d="M32 55c-2.6 0-3.6-2.2-2.2-4.4.5 1.4 1.3 1.4 1.3 1.4-.4-2.2.9-4 2.2-4.4-.4 1.8 2 2.6 2 4.8 0 1.8-1.5 2.6-3.3 2.6z" fill="#F6D27A"/>
    <path d="M17 9l2 4M47 9l-2 4" stroke="${C.needle}" stroke-width="2.5" stroke-linecap="round"/>`),

  pillow: svg(`
    <path d="M13 15q19 4.5 38 0q-4.5 17 0 34q-19-4.5-38 0q4.5-17 0-34z" fill="${C.berry}"/>
    ${stitch('M17.5 19.5q14.5 3.2 29 0q-3.4 12.5 0 25q-14.5-3.2-29 0q3.4-12.5 0-25z')}
    <path d="M32 24.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z" fill="${C.gold}"/>
    <g fill="${C.wine}"><circle cx="13" cy="15" r="2.4"/><circle cx="51" cy="15" r="2.4"/><circle cx="13" cy="49" r="2.4"/><circle cx="51" cy="49" r="2.4"/></g>`),

  bag: svg(`
    <path d="M22 26a10 10 0 0 1 20 0" fill="none" stroke="${C.ink}" stroke-width="3.2"/>
    <rect x="11" y="25" width="42" height="30" rx="6" fill="${C.ink}"/>
    ${stitch('M15 30h34M15 50h34', '#7d7468', 1.3)}
    <rect x="28" y="33" width="8" height="6" rx="1.2" fill="${C.gold}"/>
    <path d="M46 9a8 8 0 0 0-8 8M54 9a8 8 0 0 1 0 0" fill="none"/>
    <path d="M44 6l1 2.6 2.6 1-2.6 1L44 13.2l-1-2.6-2.6-1 2.6-1z" fill="${C.gold}"/>`),

  paw: svg(`
    <g fill="${C.cone}"><ellipse cx="32" cy="43" rx="11.5" ry="9.5"/><ellipse cx="17.5" cy="30" rx="4.6" ry="6.2" transform="rotate(-18 17.5 30)"/>
    <ellipse cx="26" cy="21" rx="4.6" ry="6.4"/><ellipse cx="38" cy="21" rx="4.6" ry="6.4"/><ellipse cx="46.5" cy="30" rx="4.6" ry="6.2" transform="rotate(18 46.5 30)"/></g>
    ${stitch('M25 43q7 5.5 14 0')}
    <path d="M50 50l-4 4M46 50l4 4" stroke="${C.berry}" stroke-width="2.4" stroke-linecap="round"/>`),

  lights: svg(`
    <path d="M6 18q26 18 52 0" fill="none" stroke="${C.pine}" stroke-width="2.4"/>
    <g><path d="M13 24l3-1 2 7-5 1.6z" fill="${C.gold}"/><path d="M25 28.5h3.2l.6 7.4h-4.4z" fill="${C.berry}"/>
    <path d="M37 28.5h3.2l.4 7.4h-4.4z" fill="${C.needle}"/><path d="M48 23.5l3 1-2 6.8-4.8-1.6z" fill="${C.gold}"/></g>
    <path d="M10 44q22 14 44 0" fill="none" stroke="${C.pine}" stroke-width="2.4"/>
    <g><path d="M19 48.5l3 .2-.2 7-4.6-.4z" fill="${C.berry}"/><path d="M31 51h3.4v7H31z" fill="${C.gold}"/><path d="M43 48.5l3-.2 1.6 6.8-4.6.4z" fill="${C.needle}"/></g>`),

  bell: svg(`
    <path d="M32 9a3 3 0 0 1 3 3v2.2c8 1.6 12 8 12 17v9l5 6H12l5-6v-9c0-9 4-15.4 12-17V12a3 3 0 0 1 3-3z" fill="${C.gold}"/>
    ${stitch('M18.5 40h27', C.wine, 1.5)}
    <circle cx="32" cy="51.5" r="4.5" fill="${C.wine}"/>
    <path d="M22 13c-4-5 0-8 3-5M42 13c4-5 0-8-3-5" fill="none" stroke="${C.berry}" stroke-width="2.6" stroke-linecap="round"/>`),

  // kleiner Zweig als Deko auf verschlossenen Türchen
  sprig: svg(`
    <path d="M10 54C22 40 34 30 54 12" fill="none" stroke="${C.coneD}" stroke-width="2.2" stroke-linecap="round"/>
    <g stroke="${C.needle}" stroke-width="1.6" stroke-linecap="round">
    <path d="M22 41l-8-3M22 41l-4-8M22 41l-9 2M34 30l-8-4M34 30l-3-9M34 30l-10 0M46 20l-7-5M46 20l-1-9M46 20l-9 1"/></g>
    <ellipse cx="30" cy="38" rx="4" ry="5.5" transform="rotate(-30 30 38)" fill="${C.cone}"/>`)
};

export const DECOR = ['sprig', 'cone', 'star', 'sprig', 'ornamentRed', 'cone'];
