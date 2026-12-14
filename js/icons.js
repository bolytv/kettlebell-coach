// Schlichte Linien-Icons (Inline-SVG, Farbe über currentColor).
const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;

export const ICON = {
  kettlebell: svg('<path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/><path d="M6.5 13.5a5.5 5.5 0 1 1 11 0c0 2.3-1 4.2-2.3 5.5H8.8c-1.3-1.3-2.3-3.2-2.3-5.5z"/>'),
  pause: svg('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>'),
  flame: svg('<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7.5 10 6 12.5 6 15a6 6 0 0 0 6 6z"/>'),
  check: svg('<circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/>'),
};
