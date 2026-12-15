import { POSES } from '../data/poses.js';
import { IMAGES } from '../data/images.js';

const line = (a, b, cls = '') =>
  a && b ? `<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` : '';

function kettlebell([x, y]) {
  // Körper der Kettlebell + Griff darüber
  return `<g class="kb">
    <path class="kb-handle" d="M ${x - 7} ${y - 6} L ${x - 7} ${y - 14} Q ${x} ${y - 21} ${x + 7} ${y - 14} L ${x + 7} ${y - 6}"/>
    <circle cx="${x}" cy="${y + 1}" r="10.5"/>
  </g>`;
}

// Rucksack: abgerundetes Rechteck, um die Mitte gedreht (pk = [x, y, Winkel]).
function backpack([x, y, deg = 0]) {
  return `<g class="pack" transform="rotate(${deg} ${x} ${y})"><rect x="${x - 9}" y="${y - 12}" width="18" height="24" rx="5"/></g>`;
}

/** SVG-Strichfigur für eine Pose. */
export function poseSvg(poseId) {
  const p = POSES[poseId];
  if (!p) return '';
  const torso = p.spine
    ? `<path d="M ${p.hp[0]} ${p.hp[1]} Q ${p.spine[0]} ${p.spine[1]} ${p.s[0]} ${p.s[1]}"/>`
    : line(p.hp, p.s);
  const dx = p.h[0] - p.s[0];
  const dy = p.h[1] - p.s[1];
  const len = Math.hypot(dx, dy) || 1;
  const neckEnd = [p.h[0] - (dx / len) * 12, p.h[1] - (dy / len) * 12];
  return `<svg class="figure" viewBox="0 -14 200 224" aria-hidden="true">
    <line class="ground" x1="0" y1="206" x2="200" y2="206"/>
    ${p.wall !== undefined ? `<line class="wall" x1="${p.wall}" y1="-6" x2="${p.wall}" y2="206"/>` : ''}
    <g class="limbs back">${line(p.hp, p.k2)}${line(p.k2, p.f2)}${line(p.s, p.e2)}${line(p.e2, p.w2)}</g>
    <g class="limbs">
      ${torso}
      ${line(p.s, neckEnd)}
      ${line(p.hp, p.k)}${line(p.k, p.f)}
      ${p.kb ? kettlebell(p.kb) : ''}
      ${p.pk ? backpack(p.pk) : ''}
      ${line(p.s, p.e)}${line(p.e, p.w)}
    </g>
    <circle class="head" cx="${p.h[0]}" cy="${p.h[1]}" r="12"/>
  </svg>`;
}

// Bild-Schlüssel: Stufen-Übungen haben je Stufe eigene Bilder (ex.img, siehe exAt in js/workout.js).
const imgKey = (ex) => ex.img || ex.id;
const hasImages = (ex) => Object.hasOwn(IMAGES, imgKey(ex));

/** Anzahl der Positionen (Bilder) einer Übung. */
export const frameCount = (ex) => (hasImages(ex) ? IMAGES[imgKey(ex)] : ex.poses.length);

/** Einzelnes Bild (echtes KI-Bild falls vorhanden, sonst Strichfigur). */
export function frameHtml(ex, i) {
  if (hasImages(ex)) {
    return `<img src="img/exercises/${imgKey(ex)}-${i + 1}.webp" alt="${ex.name} – Position ${i + 1}" data-pose="${ex.poses[i] || ''}" loading="lazy" decoding="async">`;
  }
  return poseSvg(ex.poses[i]);
}

// Bild lädt nicht (z. B. offline und nicht im Cache): Strichfigur statt kaputtem Bild zeigen.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.pose) return;
  img.closest('.visual')?.classList.remove('photo');
  img.outerHTML = poseSvg(img.dataset.pose);
}, true);

/**
 * Animierte Darstellung: wechselt zwischen allen Positionen.
 * Die Animation wird über startVisuals() im DOM gestartet.
 */
export function visualHtml(ex, { size = 'md', animate = true } = {}) {
  const n = frameCount(ex);
  const frames = Array.from({ length: n }, (_, i) =>
    `<div class="frame${i === 0 ? ' on' : ''}">${frameHtml(ex, i)}</div>`).join('');
  const photo = hasImages(ex) ? ' photo' : '';
  const placeholder = photo ? '' : '<span class="ph-badge">Platzhalter</span>';
  return `<div class="visual ${size}${photo}" ${animate && n > 1 ? 'data-animate' : ''}>${frames}${placeholder}</div>`;
}

/** Statischer Bildstreifen aller Positionen (für die Übungs-Detailseite). */
export function filmstripHtml(ex) {
  const n = frameCount(ex);
  const photo = hasImages(ex) ? ' photo' : '';
  return `<div class="filmstrip">${Array.from({ length: n }, (_, i) =>
    `<figure><div class="visual sm${photo}">${frameHtml(ex, i)}</div><figcaption>${i + 1}</figcaption></figure>`).join('')}</div>`;
}

let timer = null;
export function startVisuals(root = document) {
  clearInterval(timer);
  timer = setInterval(() => {
    root.querySelectorAll('.visual[data-animate]').forEach((v) => {
      const frames = v.querySelectorAll('.frame');
      const cur = [...frames].findIndex((f) => f.classList.contains('on'));
      frames[cur]?.classList.remove('on');
      frames[(cur + 1) % frames.length]?.classList.add('on');
    });
  }, 1100);
}
