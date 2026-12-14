/* ============================================================
   PANGGUNG — latar + tokoh dalam koordinat gambar latar.
   Latar dipilih menurut bentuk area gambar:
     - lebih tinggi dari lebar  -> latar potret HP  ('tall')
     - lebih lebar              -> latar lanskap iPad ('wide')
   Tokoh, properti, dan bibir sarang ikut skala yang sama,
   jadi letaknya tidak bergeser di ukuran layar mana pun.
   ============================================================ */

import { h } from './kit.js';
import { charSrc, actorName } from './character-art.js';
import { SCENE_RATIO, sceneName, sceneryUrl } from './scene.js';
import { STAGING, focusY, toWide } from '../data/staging.js';

export const shapeFor = (w, hgt) => (w / Math.max(1, hgt) < 0.95 ? 'tall' : 'wide');

function actorEl(a, i, color) {
  const name = actorName(a.who, a.pose, { sticky: a.sticky });
  if (!name) return null;
  const img = h('img', { class: 'world-actor__img', src: charSrc(name, color), alt: '', draggable: 'false' });
  const wrap = h('div', {
    class: `world-actor anim-${a.anim || 'breathe'}${a.flip ? ' is-flipped' : ''}`,
    style: {
      left: a.x + '%',
      top: a.y + '%',
      height: a.h + '%',
      '--d': `${-(a.delay ?? i * 0.37).toFixed(2)}s`,
      '--enter': `${(0.08 + i * 0.07).toFixed(2)}s`,
      zIndex: String(Math.round(a.y * 10)),
    },
    'data-who': a.who,
  }, h('div', { class: 'world-actor__in' }, h('div', { class: 'world-actor__flip' }, img)));
  return wrap;
}

function frontEl(f, shape, bgSrc) {
  const p = shape === 'wide' && f.wide && typeof f.wide === 'object' ? { ...f, ...f.wide } : f;
  if (f.kind === 'bgclip') {
    return h('img', {
      class: 'world-clip', src: bgSrc, alt: '', draggable: 'false',
      style: { clipPath: shape === 'wide' ? f.wide : f.tall, WebkitClipPath: shape === 'wide' ? f.wide : f.tall, zIndex: '900' },
    });
  }
  if (f.kind === 'zzz') {
    return h('div', { class: 'world-zzz', style: { left: p.x + '%', top: p.y + '%', zIndex: '950' }, 'aria-hidden': 'true' },
      h('i', null, 'z'), h('i', null, 'z'), h('i', null, 'Z'));
  }
  if (f.kind === 'water') {
    return h('div', {
      class: 'world-water',
      style: { left: p.x + '%', top: p.y + '%', width: p.w + '%', height: p.h + '%', zIndex: '920' },
      'aria-hidden': 'true',
    });
  }
  if (f.kind === 'shine') {
    return h('div', { class: 'world-shine', style: { left: p.x + '%', top: p.y + '%', height: p.h + '%', zIndex: '940' }, 'aria-hidden': 'true' });
  }
  return null;
}

/* Bangun panggung untuk satu halaman. Kembalikan { el, relayout } */
export function buildStage(page, { color, onActor } = {}) {
  const stage = STAGING[page.n] || { actors: [] };
  const scene = page.scene === 'gathering' && page.variant === 'after' ? 'clearing' : page.scene;
  const name = sceneName(page.scene, page.variant);
  const root = h('div', { class: 'world-host' });
  let shape = null;
  let world = null;

  function build(nextShape) {
    shape = nextShape;
    const src = sceneryUrl(name, shape);
    world = h('div', { class: `world world--${shape}`, 'data-scene': name },
      h('img', { class: 'world-bg', src, alt: '', draggable: 'false' }),
    );
    (stage.actors || []).forEach((raw, i) => {
      const a = shape === 'wide' ? toWide(raw) : raw;
      const el = actorEl(a, i, color);
      if (!el) return;
      if (onActor) el.addEventListener('click', (e) => onActor(raw, el, e));
      world.appendChild(el);
    });
    (stage.front || []).forEach((f) => {
      const el = frontEl(f, shape, src);
      if (el) world.appendChild(el);
    });
    root.replaceChildren(world);
  }

  function relayout() {
    const W = root.clientWidth;
    const H = root.clientHeight;
    if (!W || !H) return;
    const next = shapeFor(W, H);
    if (next !== shape) build(next);
    const ratio = SCENE_RATIO[shape];
    const ww = Math.max(W, H * ratio);
    const wh = ww / ratio;
    const fy = stage.fy?.[shape] ?? focusY(scene, shape);
    const fx = stage.fx?.[shape] ?? 0.5;
    Object.assign(world.style, {
      width: ww + 'px',
      height: wh + 'px',
      left: (W - ww) * fx + 'px',
      top: (H - wh) * fy + 'px',
    });
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => relayout()) : null;
  ro?.observe(root);
  requestAnimationFrame(relayout);

  return {
    el: root,
    relayout,
    destroy() { ro?.disconnect(); },
  };
}
