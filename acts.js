// What the coach does when nobody is training: the gestures behind the jokes.
const W2 = [[93, 138], [107, 138]], at = (H, o) => ({ p: [100, 82], t: 0, H, F: W2, ...o }), S2 = [[106, 138], [110, 138]];
export const ACT = {
  idle: { front: 1, spr: 3.4, pose: [at([[80, 78], [120, 78]]), at([[79, 77], [121, 77]], { p: [100, 83.4] })] },
  joy: { front: 1, spr: .8, pose: [at([[57, 24], [143, 24]], { p: [100, 87] }), at([[59, -4], [141, -4]], { p: [100, 66], F: [[84, 118], [116, 118]] })] },
  shrug: { front: 1, spr: 2.6, pose: [at([[76, 66], [124, 66]]), at([[62, 40], [138, 40]], { p: [100, 81] })] },
  proud: { front: 1, spr: 2.4, pose: [at([[82, 76], [118, 76]]), at([[82, 76], [142, 12]])] },
  tea: { front: 1, spr: 5, hold: 'tea', reach: [10, 27], pose: [at([[58, 30], [82, 66]], { t: -2 }), at([[56, 2], [82, 74]], { t: 3 })] }, // the higher the pour, the better the host
  belgha: { front: 1, spr: .55, hold: 'belgha', pose: [at([[70, 6], [120, 76]], { t: 3 }), at([[56, 28], [120, 78]], { t: -4, p: [100, 84] })] }, // everyone's mother has done this
  haggle: { front: 1, spr: 1.5, pose: [at([[66, 44], [122, 70]], { t: 4 }), at([[80, 68], [134, 42]], { t: -4 })] }, // no, no, final price
  nap: { spr: 5, prop: 'pouf', pose: [{ p: [78, 113], t: 8, H: [[104, 104], [104, 104]], F: S2 }, { p: [78, 113], t: 20, H: [[107, 106], [107, 106]], F: S2 }] },
};
for (const k in ACT) ACT[k].key = k;
// [gesture, mood, seconds] for each joke when the coach is poked
export const POKES = [['shrug', 'smug', 1.9], ['joy', 'shock', 1.7], ['belgha', 'shock', 2.4], ['tea', 'joy', 4.4], ['haggle', 'smug', 3.2], ['nap', 'zzz', 3.6]];
