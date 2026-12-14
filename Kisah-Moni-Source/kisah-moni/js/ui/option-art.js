import { frame, imageLayer, sleepingMoni } from './character-art.js';

export function optionArt(kind, color) {
  const layer = (pose, x = 3, y = 2, w = 94, h = 96) => imageLayer('moni-' + pose, x, y, w, h, color);
  const art = {
    helpBird: () => layer('carry-nest', 0, 2, 77, 96) + imageLayer('yellow-bird', 74, 12, 25, 34),
    bigBabi: () => imageLayer('pak-babi-hutan-grumble', 2, 2, 96, 96),
    shinyTail: () => imageLayer('kak-rara-proud', 0, 4, 91, 93) + '<path d="m87 18 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#eaaa29"/>',
    helpCici: () => layer('hug', 0, 5, 69, 90) + imageLayer('cici-kancil-happy', 56, 29, 44, 63),
    hide: () => layer('think', 20, 2, 72, 92) + '<path d="M2 94Q9 40 46 34q4 33-23 48 19-25 48-20-9 29-43 34Z" fill="#658657"/>',
  };
  return kind === 'sleep' ? sleepingMoni(color) : frame(art[kind]());
}
