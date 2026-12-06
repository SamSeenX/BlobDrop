const attrs = 'viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const SVG_ICONS = {
  moon: `<svg ${attrs}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  sun: `<svg ${attrs}><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>`,
  download: `<svg ${attrs}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  trophy: `<svg ${attrs}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  restart: `<svg ${attrs}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  pause: `<svg ${attrs}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  play: `<svg ${attrs}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,
  soundOn: `<svg ${attrs}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg ${attrs}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 2c.5 4.2-3 6.2-3 10a4 4 0 0 0 8 0c0-2.5-1.5-4.3-2.3-5.8.2 2-1.1 3.3-2.2 3.3 1.4-2.1 1-5-.5-7.5zM8.5 14a3.5 3.5 0 0 0 7 0c0-1.1-.5-2-1-2.8 0 1-.6 1.8-1.5 1.8-.9 0-1.4-.9-1.1-2-1.8 1-3.4 2-3.4 3z"/></svg>`,
  buster: `<svg ${attrs}><circle cx="11" cy="13" r="7"/><path d="M16 8l3-3M19 3l2 2M15 4v2M20 9h2"/></svg>`,
  shakeGlyph: `<svg ${attrs}><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M2 8l-1.5 4L2 16M22 8l1.5 4L22 16"/></svg>`,
  rainbow: `<svg ${attrs}><path d="m12 3 2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/></svg>`,
  shake: `<svg class="shake-pie-svg" viewBox="0 0 36 36" aria-hidden="true">
    <circle class="shake-pie-track" cx="18" cy="18" r="16"/>
    <circle id="shakePieArc" class="shake-pie-fill" cx="18" cy="18" r="8" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
    <g class="shake-glyph" transform="translate(9,9) scale(0.75)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6" y="3" width="12" height="18" rx="2.5"/>
      <path d="M2 8l-1.5 4L2 16M22 8l1.5 4L22 16"/>
    </g>
  </svg>`
};
