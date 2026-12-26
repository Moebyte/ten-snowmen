// ===== 原创 SVG 视觉素材库（零系统 Emoji：16 枚UI图标 · 10 只彩围巾瓷雪人 · 10 枚人物浮雕头像 · 25 件道具插画）=====
import { CLUES } from '../systems/constants.js';

// ===== 1. 精致线条 UI 图标 =====
export const UI_ICONS = {
  guests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="16.5" cy="9" r="2.5"/><path d="M16.5 14c2.4 0 4.2 1.7 4.2 4.3"/></svg>',
  clues: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M9 6V4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4.5V6"/><path d="M4 11h16"/><circle cx="12" cy="11" r="1.4" fill="currentColor"/></svg>',
  deductions: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.8 4.8"/><path d="M8.5 10.5h4M10.5 8.5v4"/></svg>',
  timeline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 2"/></svg>',
  rhyme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5h9.5a2 2 0 0 1 2 2V19.5H6z"/><path d="M6 19.5a2 2 0 0 0 2-2V4.5"/><path d="M9.5 9h5M9.5 13h4.2"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 4v5h7V4"/><rect x="8" y="13" width="8" height="6" rx="1"/></svg>',
  present: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v6c0 4.5 3.4 7.7 8 8 4.6-.3 8-3.5 8-8V7l-8-4z"/><path d="m9 12 2 2 4-4"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-10.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  chevronUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
};

// ===== 2. 十只彩围巾白瓷雪人（完好 vs 碎裂）=====
const SCARF_COLORS = [
  '#c94a4a', // 1 周子昂 - 绛红
  '#5d87b8', // 2 孙秀兰 - 雾蓝
  '#4c9173', // 3 陈振邦 - 军青
  '#d49a45', // 4 孙福生 - 琥珀
  '#8e63a8', // 5 严素贞 - 灰紫
  '#8f2d38', // 6 傅明远 - 法袍绯
  '#3f8f9e', // 7 陆承安 - 冰青
  '#a87648', // 8 赵铁山 - 焦褐
  '#637080', // 9 顾骁 - 铁灰
  '#7ea8cc', // 10 许微澜 - 海蓝
];

export function renderSnowmanSvg(index = 0, intact = true, size = 22) {
  const color = SCARF_COLORS[((index % 10) + 10) % 10];
  if (!intact) {
    return `<svg class="sm-svg gone" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M9 26l4-5 3 2 4-4 3 7z" fill="currentColor" opacity="0.26"/>
      <path d="M12 18l3-5 4 3-2 4z" fill="currentColor" opacity="0.2"/>
      <path d="M8 25l8-14 8 14" stroke="${color}" stroke-width="1.4" stroke-dasharray="2 2" fill="none" opacity="0.5"/>
    </svg>`;
  }
  return `<svg class="sm-svg intact" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <ellipse cx="16" cy="27.2" rx="8.5" ry="2.2" fill="#000" opacity="0.18"/>
    <circle cx="16" cy="21" r="7.2" fill="#f7f3eb" stroke="#b9b0a1" stroke-width="0.9"/>
    <circle cx="16" cy="11.2" r="4.8" fill="#faf7f1" stroke="#b9b0a1" stroke-width="0.9"/>
    <path d="M13.5 19.6a4.5 4.5 0 0 1-1.3-3.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.9"/>
    <path d="M11.6 15.1h8.8" stroke="${color}" stroke-width="2.9" stroke-linecap="round"/>
    <path d="M19.2 15.5l1.6 5.2" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="14.3" cy="10.6" r="0.85" fill="#23201e"/>
    <circle cx="17.7" cy="10.6" r="0.85" fill="#23201e"/>
    <path d="M16 11.7l2 .6-2 .5z" fill="#c96b38"/>
    <circle cx="16" cy="20.4" r="0.7" fill="#3a332e"/>
    <circle cx="16" cy="23.4" r="0.7" fill="#3a332e"/>
  </svg>`;
}

// ===== 3. 十位宾客复古浮雕徽章头像 =====
const GUEST_PORTRAIT_META = {
  zhou: { bg: '#2c2228', accent: '#c94a4a', glyph: '<path d="M17 20h14v3.5l-2.8 1.5H24l-2-1.8-2 1.8h-2.2L15 23.5V20z" fill="#181214" opacity="0.92"/><path d="M16 33l8-4 8 4v8H16z" fill="#c94a4a" opacity="0.85"/>' },
  sun_wife: { bg: '#222b36', accent: '#7da1c4', glyph: '<path d="M18 14c2-3 10-3 12 0" stroke="#473c36" stroke-width="2.2" fill="none"/><path d="M16 34l8 5 8-5v8H16z" fill="#e6dfd1" opacity="0.9"/>' },
  chen: { bg: '#202924', accent: '#629c82', glyph: '<path d="M14 33l10-3 10 3v10H14z" fill="#465c50"/><path d="M24 30v12M18 33l3 4M30 33l-3 4" stroke="#d4b982" stroke-width="1.2"/>' },
  sun_man: { bg: '#29261f', accent: '#c99a54', glyph: '<path d="M15 33h18v10H15z" fill="#3a3d42"/><path d="M20 33l4 3 4-3-4 2z" fill="#c99a54"/><path d="M24 36v7" stroke="#c99a54" stroke-width="1.1"/>' },
  yan: { bg: '#2a2230', accent: '#9d7cb3', glyph: '<circle cx="24" cy="10" r="3.6" fill="#4d4852"/><path d="M15 33h18v10H15z" fill="#2c2432"/><path d="M24 34v6M21.5 36.5h5" stroke="#d8cadf" stroke-width="1.4"/>' },
  fu: { bg: '#2e1e21', accent: '#b8424d', glyph: '<circle cx="20.5" cy="21" r="2.9" stroke="#e2c992" stroke-width="1.1" fill="none"/><circle cx="27.5" cy="21" r="2.9" stroke="#e2c992" stroke-width="1.1" fill="none"/><path d="M23.4 21h1.2" stroke="#e2c992" stroke-width="1"/><path d="M13 33l11-2 11 2v10H13z" fill="#6f222a"/>' },
  lu: { bg: '#1e2c30', accent: '#56a6b5', glyph: '<path d="M16 33h16v10H16z" fill="#dce5e7" opacity="0.9"/><path d="M19 31c0 5 10 5 10 0" stroke="#364a52" stroke-width="1.6" fill="none"/><circle cx="24" cy="39" r="2" fill="#56a6b5"/>' },
  zhao: { bg: '#2a241d', accent: '#b58454', glyph: '<path d="M12 16h24l-2-3h-20z" fill="#2f261e"/><path d="M16 13c1-4 15-4 16 0" fill="#3a2f25"/><path d="M14 33l10 4 10-4v10H14z" fill="#5c4732"/>' },
  gu: { bg: '#20262e', accent: '#8393a6', glyph: '<path d="M28 16l2.5 3" stroke="#8a3d3d" stroke-width="1.2" stroke-linecap="round"/><path d="M14 33l5-3h10l5 3v10H14z" fill="#3a4552"/><path d="M19 30v13M29 30v13" stroke="#75879c" stroke-width="1"/>' },
  xu: { bg: '#1d2936', accent: '#e2a24f', glyph: '<path d="M14 33c3-2 17-2 20 0v10H14z" fill="#3a5268"/><path d="M18 32c4 2.5 8 2.5 12 0" stroke="#e2a24f" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="24" cy="39.2" r="2" fill="#dfe6ee"/>' },
};

export function resolvePortraitUrl(guestId) {
  if (typeof window !== 'undefined' && window.__PORTRAIT_ASSETS__ && window.__PORTRAIT_ASSETS__[guestId]) {
    return window.__PORTRAIT_ASSETS__[guestId];
  }
  return `assets/portraits/${guestId}.jpg`;
}

function escAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderGuestPortraitHtml(guestId, status = 'alive', altName = '') {
  const m = GUEST_PORTRAIT_META[guestId] || GUEST_PORTRAIT_META.xu;
  const isDead = status === 'dead' || status === 'faked';
  const isExposed = status === 'exposed';
  const ring = isExposed ? '#e2a24f' : isDead ? '#a64444' : m.accent;
  const url = resolvePortraitUrl(guestId);
  const safeAlt = escAttr(altName || guestId);
  const overlay = isDead
    ? '<svg class="portrait-mark" viewBox="0 0 56 56" aria-hidden="true"><path d="M10 46 46 10" stroke="#c94a4a" stroke-width="3" stroke-linecap="round" opacity="0.9"/></svg>'
    : isExposed
      ? '<span class="portrait-badge" aria-hidden="true">!</span>'
      : '';
  return `<button type="button" class="portrait-frame status-${escAttr(status)}" style="--portrait-ring:${ring}" data-zoom-src="${escAttr(url)}" data-zoom-caption="${safeAlt}" aria-label="放大查看 ${safeAlt} 头像">
    <img class="portrait-img" src="${escAttr(url)}" alt="${safeAlt}" loading="lazy" />
    ${overlay}
  </button>`;
}

export function renderGuestPortraitSvg(guestId, status = 'alive') {
  const m = GUEST_PORTRAIT_META[guestId] || GUEST_PORTRAIT_META.xu;
  const isDead = status === 'dead' || status === 'faked';
  const isExposed = status === 'exposed';
  const ring = isExposed ? '#e2a24f' : isDead ? '#a64444' : m.accent;
  const skin = isDead ? '#b3aba0' : '#d8c3ab';
  const filterStyle = isDead ? 'style="filter:grayscale(0.75) opacity(0.78)"' : '';
  const mark = isDead
    ? '<path d="M9 39 39 9" stroke="#c94a4a" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>'
    : isExposed
      ? '<circle cx="39" cy="9" r="5" fill="#e2a24f"/><path d="M39 6.5v3.2M39 11.4v.4" stroke="#18120c" stroke-width="1.4" stroke-linecap="round"/>'
      : '';
  return `<svg class="portrait-svg" width="44" height="44" viewBox="0 0 48 48" ${filterStyle} aria-hidden="true">
    <defs><clipPath id="pc-${guestId}"><circle cx="24" cy="24" r="21"/></clipPath></defs>
    <circle cx="24" cy="24" r="22" fill="${m.bg}" stroke="${ring}" stroke-width="1.8"/>
    <g clip-path="url(#pc-${guestId})">
      <circle cx="24" cy="20" r="8.2" fill="${skin}"/>
      <rect x="21" y="27" width="6" height="6" fill="${skin}"/>
      <path d="M16 18c0-6 4-9 8-9s8 3 8 9c-2-2.8-5-4-8-4s-6 1.2-8 4z" fill="#2b2625" opacity="0.82"/>
      ${m.glyph}
    </g>
    ${mark}
  </svg>`;
}

// ===== 4. 全部 25 件证物专属复古档案插画 =====
function clueFrame(bg, border, inner) {
  return `<svg class="clue-svg" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="2" y="2" width="44" height="44" rx="10" fill="${bg}" stroke="${border}" stroke-width="1.3"/>
    ${inner}
  </svg>`;
}

const CLUE_ART_MAP = {
  [CLUES.INVITATION]: () => clueFrame('#2b241c', '#d8a556',
    '<rect x="9" y="13" width="30" height="22" rx="2" fill="#efe3c9" stroke="#9e7438" stroke-width="1.2"/><path d="M9 14l15 11 15-11" stroke="#9e7438" stroke-width="1.2" fill="none"/><circle cx="24" cy="25" r="4.2" fill="#a83b3b"/><circle cx="24" cy="25" r="2.2" fill="#c94f4f"/>'
  ),
  [CLUES.STORM_FORECAST]: () => clueFrame('#1d2734', '#6b91b5',
    '<path d="M14 27a6 6 0 0 1 1-11.9 7.5 7.5 0 0 1 14-1.5A5.5 5.5 0 0 1 34 27z" fill="#6b8ba8"/><path d="M18 32l-2 4M24 32l-2 5M30 32l-2 4M35 30l-1.5 3" stroke="#dce9f5" stroke-width="2" stroke-linecap="round"/><path d="M11 12h4" stroke="#e2a24f" stroke-width="2.2" stroke-linecap="round"/>'
  ),
  [CLUES.RHYME]: () => clueFrame('#2a221c', '#b89460',
    '<rect x="11" y="9" width="26" height="30" rx="1.5" fill="#e9dcc2" stroke="#7d5e37" stroke-width="1.4"/><path d="M16 16h16M16 21h14M16 26h16M16 31h10" stroke="#4a3723" stroke-width="1.6" stroke-linecap="round"/><circle cx="32" cy="31" r="2.2" fill="#b34040"/>'
  ),
  [CLUES.MRS_WEN_LETTER]: () => clueFrame('#1d2a2d', '#5ba0ad',
    '<rect x="11" y="10" width="26" height="28" rx="2" fill="#e8f0f2" stroke="#4c7d87" stroke-width="1.2"/><path d="M24 14v8M20 18h8" stroke="#b54444" stroke-width="2.2" stroke-linecap="round"/><path d="M16 27h16M16 31h12" stroke="#495f66" stroke-width="1.5" stroke-linecap="round"/>'
  ),
  [CLUES.BUTLER_LETTER]: () => clueFrame('#252420', '#9e9784',
    '<rect x="10" y="9" width="28" height="30" rx="1.5" fill="#e8e6de" stroke="#6e6b60" stroke-width="1.2"/><path d="M15 15h18M15 20h18M15 25h15M15 30h9" stroke="#363532" stroke-width="1.4" stroke-dasharray="3 2"/><rect x="27" y="29" width="6" height="4" rx="0.6" fill="none" stroke="#9e5a44" stroke-width="1.1"/>'
  ),
  [CLUES.CASSETTE_RELAY]: () => clueFrame('#1e2228', '#8f9aa8',
    '<rect x="8" y="14" width="32" height="20" rx="2.5" fill="#2c323b" stroke="#95a2b2" stroke-width="1.3"/><rect x="12" y="18" width="24" height="9" rx="1" fill="#171b21"/><circle cx="18" cy="22.5" r="3" fill="#cfd6de"/><circle cx="30" cy="22.5" r="3" fill="#cfd6de"/><circle cx="18" cy="22.5" r="1.2" fill="#232830"/><circle cx="30" cy="22.5" r="1.2" fill="#232830"/><path d="M14 31h20" stroke="#e2a24f" stroke-width="1.5" stroke-linecap="round"/>'
  ),
  [CLUES.SIN_LIST]: () => clueFrame('#2b1e21', '#b85b64',
    '<rect x="11" y="9" width="26" height="30" rx="2" fill="#e9dedc" stroke="#854348" stroke-width="1.2"/><path d="M16 15h2M21 15h11M16 20h2M21 20h11M16 25h2M21 25h9M16 30h2M21 30h11" stroke="#3b2628" stroke-width="1.6" stroke-linecap="round"/><path d="M15 15l2 0M15 20l2 0" stroke="#b83b44" stroke-width="2"/>'
  ),
  [CLUES.CYANIDE_RESIDUE]: () => clueFrame('#1d242e', '#9eb8cf',
    '<path d="M14 13h20l-2 23H16z" fill="#2a3542" stroke="#c3d4e3" stroke-width="1.4"/><path d="M15.4 24h17.2L31.4 35H16.6z" fill="#b87d39" opacity="0.72"/><circle cx="20" cy="31" r="1.3" fill="#fff"/><circle cx="24.5" cy="32.5" r="1.1" fill="#fff"/><circle cx="28" cy="30.5" r="1.2" fill="#fff"/><circle cx="10" cy="36" r="1.1" fill="#eef4f8"/>'
  ),
  [CLUES.MILK_GLASS]: () => clueFrame('#20262e', '#a9bfd1',
    '<path d="M16 11h16l-2 26H18z" fill="#2a343f" stroke="#bfd1df" stroke-width="1.4"/><path d="M17.2 21h13.6L29.6 36H18.4z" fill="#e9e6dc" opacity="0.9"/><path d="M18 33h12" stroke="#c9bfab" stroke-width="2.2" stroke-linecap="round"/>'
  ),
  [CLUES.FROZEN_CABLEWAY]: () => clueFrame('#1c2a36', '#7ba9cf',
    '<path d="M8 14L40 22" stroke="#c7dfef" stroke-width="2.4"/><path d="M24 18v7" stroke="#6d8191" stroke-width="1.6"/><path d="M17 25h14l2 10H15z" fill="#9eb9cc" stroke="#e3f1fc" stroke-width="1.2"/><circle cx="24" cy="36.5" r="2" fill="#d9eefc"/>'
  ),
  [CLUES.CUT_PHONE_WIRE]: () => clueFrame('#2a221c', '#d48d4e',
    '<path d="M8 29c5-10 9-12 14-12" stroke="#c97b3a" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M40 19c-5 10-9 12-14 12" stroke="#c97b3a" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M21 15l6 18" stroke="#f0c47a" stroke-width="1.4" stroke-dasharray="2 2"/>'
  ),
  [CLUES.MISSING_SEDATIVE]: () => clueFrame('#1d2429', '#7aa1b0',
    '<rect x="9" y="18" width="30" height="19" rx="3" fill="#241f1c" stroke="#9e8770" stroke-width="1.4"/><path d="M19 18v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" stroke="#9e8770" stroke-width="1.6" fill="none"/><path d="M20 27h8M24 23v8" stroke="#d95c5c" stroke-width="2.1" stroke-linecap="round"/><rect x="21" y="18" width="6" height="3" fill="#e2a24f"/>'
  ),
  [CLUES.WOODSHED_AXE]: () => clueFrame('#2a1f1b', '#c46c50',
    '<path d="M12 37 33 13" stroke="#b08052" stroke-width="3.2" stroke-linecap="round"/><path d="M25 11l10 3-4 10c-3.5-1-6-3-7-6z" fill="#c7d0d6" stroke="#6c7780" stroke-width="1"/><path d="M31 15l4-1-4 10" stroke="#a63d3d" stroke-width="1.5" fill="none"/>'
  ),
  [CLUES.IRON_DOORSTOP]: () => clueFrame('#222429', '#8a919c',
    '<path d="M12 34h24l-5-17H17z" fill="#4f5661" stroke="#aeb7c4" stroke-width="1.3"/><path d="M15 24c4-3 14-3 18 0" stroke="#e4ded3" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="14" r="2.5" fill="#707885"/>'
  ),
  [CLUES.MISSING_GUN]: () => clueFrame('#232024', '#b08b63',
    '<path d="M11 21h23l2 4h-12l-3 11h-6l2-10h-6z" fill="#3a4047" stroke="#c3cbd4" stroke-width="1.2"/><circle cx="20" cy="23" r="3" fill="#1e2226" stroke="#9aa4b0" stroke-width="1"/><path d="M11 19v-2M32 21v-2" stroke="#c3cbd4" stroke-width="1.2"/>'
  ),
  [CLUES.WINTER_BEE_SYRINGE]: () => clueFrame('#242029', '#d4a359',
    '<path d="M10 34 25 19l4 4L14 38z" fill="#dce8ed" stroke="#7c9aa8" stroke-width="1.2"/><path d="M27 21l8-8" stroke="#c5d4db" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="34" cy="31" rx="5.5" ry="3.5" fill="#e2a83b"/><path d="M32 28v6M36 28v6" stroke="#241c10" stroke-width="1.4"/><path d="M33 27l-3-4M35 27l2-4" stroke="#eef4f8" stroke-width="1.2" opacity="0.8"/>'
  ),
  [CLUES.RED_PASTE]: () => clueFrame('#331b1f', '#e05858',
    '<circle cx="24" cy="25" r="11.5" fill="#6b1f27" stroke="#e2a24f" stroke-width="1.6"/><circle cx="24" cy="25" r="8" fill="#b8323d"/><circle cx="21" cy="22" r="2.2" fill="#e06670" opacity="0.7"/><path d="M30 14c4 2 6 5 6 8" stroke="#d95c5c" stroke-width="2" fill="none" stroke-linecap="round"/>'
  ),
  [CLUES.ELASTIC_CORD]: () => clueFrame('#2a1d20', '#c75a63',
    '<path d="M10 29c4-14 10 10 15-8s9 10 13-4" stroke="#b83b48" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M10 29c4-14 10 10 15-8s9 10 13-4" stroke="#181214" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>'
  ),
  [CLUES.ONCOLOGY_REPORT]: () => clueFrame('#1d2738', '#e2a24f',
    '<path d="M12 9h24v28l-4-2-4 3-4-2-4 3-4-2-4 2z" fill="#c7dcf0" stroke="#4f749c" stroke-width="1.2"/><path d="M17 15h14M17 20h10M17 25h14" stroke="#2c435e" stroke-width="1.5" stroke-linecap="round"/><path d="M24 29l5-5" stroke="#c94a4a" stroke-width="2" stroke-linecap="round"/><circle cx="31" cy="14" r="2" fill="#c94a4a"/>'
  ),
  [CLUES.WAX_SCRAP]: () => clueFrame('#2c2419', '#d6aa4f',
    '<path d="M17 27c0-6 5-12 7-14 2 2 7 8 7 14a7 7 0 0 1-14 0z" fill="#d4a23b" stroke="#f0cd78" stroke-width="1.2"/><circle cx="22" cy="25" r="2" fill="#fff0b8" opacity="0.6"/><path d="M14 35h20" stroke="#7d6741" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  [CLUES.STAIRWELL_PACT]: () => clueFrame('#1d212b', '#a8906a',
    '<path d="M10 36h8v-6h8v-6h8v-6h4" stroke="#b09e82" stroke-width="2.2" fill="none"/><circle cx="19" cy="18" r="2.8" fill="#d8cbb6"/><circle cx="26" cy="15" r="2.8" fill="#9ea8b8"/>'
  ),
  [CLUES.WET_HEMP_STRIP]: () => clueFrame('#1c262b', '#6ea3a8',
    '<path d="M18 9c-2 8 3 12 0 20s2 8 1 10" stroke="#9e8760" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M26 9c2 9-3 12 0 20s-2 8-1 10" stroke="#7d6a49" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="36" r="1.6" fill="#9fd9e0"/><circle cx="30" cy="31" r="1.2" fill="#9fd9e0"/>'
  ),
  [CLUES.STETHOSCOPE_NOTE]: () => clueFrame('#2b201b', '#e2a24f',
    '<path d="M14 12v10a7 7 0 0 0 14 0V12" stroke="#ced9e0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M21 29v5a4 4 0 0 0 8 0v-2" stroke="#ced9e0" stroke-width="1.8" fill="none"/><circle cx="29" cy="30" r="2.8" fill="#526470" stroke="#ced9e0" stroke-width="1"/><rect x="29" y="13" width="11" height="10" rx="1" fill="#f0e4ca" stroke="#9e7438" stroke-width="1.1"/><path d="M31 17h7M31 20h5" stroke="#4f3b26" stroke-width="1"/>'
  ),
  [CLUES.RETURNED_GUN]: () => clueFrame('#241f22', '#c97856',
    '<rect x="9" y="13" width="30" height="22" rx="2" fill="#3a2f29" stroke="#917767" stroke-width="1.3"/><path d="M14 22h16l1.5 3h-8l-2 7h-4l1-6h-4.5z" fill="#c7ced6"/><path d="M34 15v5M32 17h4" stroke="#e2a24f" stroke-width="1.5" stroke-linecap="round"/>'
  ),
  [CLUES.CONFESSION_BOTTLE]: () => clueFrame('#2b221a', '#e2a24f',
    '<path d="M21 10h6v5l5 6v14a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V21l5-6z" fill="#a8c9d4" opacity="0.35" stroke="#d5e9f0" stroke-width="1.3"/><rect x="20" y="21" width="8" height="13" rx="1" fill="#efe2c4"/><path d="M21.5 24h5M21.5 27h5M21.5 30h3.5" stroke="#4a3723" stroke-width="1"/><rect x="20" y="9" width="8" height="3.2" rx="0.8" fill="#d4a23b"/>'
  ),
};

export function renderClueArtSvg(clueName) {
  const fn = CLUE_ART_MAP[clueName];
  if (fn) return fn();
  return clueFrame('#202630', '#968261',
    '<circle cx="24" cy="24" r="10" fill="none" stroke="#e2a24f" stroke-width="1.6"/><path d="M24 19v6M24 28.5v.6" stroke="#e2a24f" stroke-width="2" stroke-linecap="round"/>'
  );
}

// ===== 5. 六幅场景插画映射与资源解析 =====
const SCENE_KEY_BY_NODE = {
  ch1_open: 'cover_manor',
  ch1_vignettes: 'cover_manor',
  ch1_station: 'cover_manor',
  ch1_cableway: 'cover_manor',
  ch2_arrival: 'cover_manor',
  ch2_lobby_hub: 'mantel_snowmen',
  ch2_spot_mantel: 'mantel_snowmen',
  ch2_spot_elders: 'mantel_snowmen',
  ch2_spot_doc_yan: 'mantel_snowmen',
  ch2_spot_butler: 'banquet_cassette',
  ch2_spot_room: 'cover_manor',
  ch2_spot_gu_zhao: 'mantel_snowmen',
  ch2_spot_dining_prep: 'banquet_cassette',
  ch2_dressing: 'mantel_snowmen',
  ch3_banquet: 'banquet_cassette',
  ch3_tape_plays: 'banquet_cassette',
  ch3_relay_inspect: 'banquet_cassette',
  ch4_defenses_hub: 'banquet_cassette',
  ch4_zhou_death: 'mantel_snowmen',
  ch4_debate_1: 'banquet_cassette',
  ch4_debate_1b: 'banquet_cassette',
  ch5_first_night: 'cover_manor',
  ch5_midnight_hallway: 'blackout_study',
  ch5_dawn_scream: 'cover_manor',
  ch5_breakfast_tension: 'hotspring_pavilion',
  ch6_search_hub: 'cover_manor',
  ch6_spot_pavilion: 'hotspring_pavilion',
  ch6_spot_prayer_room: 'hotspring_pavilion',
  ch7_chen_death: 'hotspring_pavilion',
  ch7_court_convenes: 'mantel_snowmen',
  ch7_debate_2a: 'mantel_snowmen',
  ch7_debate_2b: 'mantel_snowmen',
  ch7_debate_2c: 'mantel_snowmen',
  ch8_fourth_death: 'cover_manor',
  ch8_escape_check: 'dawn_cliff',
  ch8_baggage_search: 'banquet_cassette',
  ch8_interrogate_hub: 'mantel_snowmen',
  ch9_yan_tea: 'banquet_cassette',
  ch9_yan_soliloquy: 'banquet_cassette',
  ch9_fifth_death: 'mantel_snowmen',
  ch9_debate_3a: 'mantel_snowmen',
  ch9_debate_3b: 'mantel_snowmen',
  ch10_eve_hub: 'blackout_study',
  ch10_spot_studio: 'blackout_study',
  ch10_spot_fu_room: 'blackout_study',
  ch10_spot_corridor: 'blackout_study',
  ch10_spot_gu_zhao: 'banquet_cassette',
  ch10_spot_xu_memory: 'dawn_cliff',
  ch10_spot_lu_tea_talk: 'banquet_cassette',
  ch11_hallway_scare: 'blackout_study',
  ch11_blackout_chaos: 'blackout_study',
  ch11_study_scene: 'blackout_study',
  ch4_fork: 'blackout_study',
  ch11_wrong_accuse: 'blackout_study',
  ch12_gun_returns: 'blackout_study',
  ch12_lu_vanishes: 'dawn_cliff',
  ch12_long_night: 'mantel_snowmen',
  ch12_midnight_confessions: 'mantel_snowmen',
  ch13_bear_clock: 'hotspring_pavilion',
  ch13_cliff_duel: 'dawn_cliff',
  ch13_last_snowman: 'mantel_snowmen',
  ch14_epilogue_police: 'banquet_cassette',
  ch14_bottle_found: 'mantel_snowmen',
  act7_manuscript: 'mantel_snowmen',
  ch15_if_confront: 'blackout_study',
  ch15_battle_r1: 'blackout_study',
  ch15_r1_break: 'blackout_study',
  ch15_battle_r2: 'blackout_study',
  ch15_r2_break: 'blackout_study',
  ch15_battle_r3: 'blackout_study',
  ch16_if_verdict: 'blackout_study',
  ch16_rebuttal: 'blackout_study',
  ch16_if_dawn_epilogue: 'dawn_cliff',
  ch16_if_gray_epilogue: 'hotspring_pavilion',
  end_classic_rhyme: 'mantel_snowmen',
  end_if_dawn: 'dawn_cliff',
  end_if_gray: 'hotspring_pavilion',
  end_be_scapegoat: 'blackout_study',
  end_be_blizzard: 'cover_manor',
};

export function getSceneImageKey(nodeId, chapter = 1) {
  if (SCENE_KEY_BY_NODE[nodeId]) return SCENE_KEY_BY_NODE[nodeId];
  if (chapter <= 1) return 'cover_manor';
  if (chapter <= 4) return 'banquet_cassette';
  if (chapter <= 7) return 'hotspring_pavilion';
  if (chapter <= 12) return 'blackout_study';
  if (chapter >= 16) return 'dawn_cliff';
  return 'mantel_snowmen';
}

export function resolveAssetUrl(key) {
  if (typeof window !== 'undefined' && window.__SCENE_ASSETS__ && window.__SCENE_ASSETS__[key]) {
    return window.__SCENE_ASSETS__[key];
  }
  return `assets/scenes/${key}.jpg`;
}
