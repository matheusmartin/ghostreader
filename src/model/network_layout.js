// Network: who or what connects to whom. Fiction and True story: the cast map
// (main character in the centre, the cast on a ring around, relations as
// labelled links). Ideas and How-to: a concept map.
//
// Layout: one or two centre nodes in the middle; the other nodes on an ellipse,
// in the order given, clockwise from the left of the top arc. On a phone the
// ring leaves out the far left and right, so every link is long enough to carry
// its label. Overlapping nodes are pushed apart along the ring; labels go where
// they touch the fewest nodes, labels and lines. app/charts/network.jsx draws
// it. A link starts and ends outside the name and the note under it, so it
// never crosses its own note.

import { clamp, overlaps, outOf, textWidth } from './svg_text.js';

/**
 * @import { Box } from './svg_text.js'
 * @import { NetworkChart } from './format.js'
 */

/**
 * @typedef {object} NetworkNode
 * @property {string} name
 * @property {string} [note]
 * @property {string} [tag]
 * @property {boolean} centre
 * @property {boolean} key
 * @property {number} w
 * @property {number} h
 * @property {number} x Centre of the pill.
 * @property {number} y
 * @property {number} angle
 * @property {number} reach 1 on the ring; less when the node is staggered
 *     inwards to make room.
 */

/** @typedef {[x: number, y: number]} Point */

/**
 * @typedef {object} Link
 * @property {string} d The path.
 * @property {(t: number) => Point} at The point at part `t` (0 to 1) of the
 *     way, where a label can go.
 * @property {string} [label]
 * @property {boolean} arrow
 * @property {boolean} key
 * @property {boolean} [spoke] True if one end is a centre node.
 * @property {Point[]} pts
 */

/**
 * @typedef {{ nodes: NetworkNode[]; a0: number; a1: number }} Arc A part of the
 *     ring, from one angle to another.
 */

/**
 * @typedef {object} NetworkLayout
 * @property {number} width
 * @property {number} height
 * @property {string} label What the chart shows, for a screen reader.
 * @property {(NetworkNode & { pill: Box })[]} nodes
 * @property {Pick<Link, 'd' | 'arrow' | 'key'>[]} links
 * @property {{ box: Box; text: string }[]} labels
 * @property {number} overlap The collisions that the layout could not avoid.
 */

const FS = 12;
export const TAG_FS = 7.5;
const LABEL_FS = 10.5;
const NOTE_FS = 10;
const NOTE_H = 12;

/**
 * Where a link towards (tx, ty) leaves a node: at the edge of the pill, or past
 * the note under it.
 * @param {Pick<NetworkNode, 'x' | 'y' | 'w' | 'h' | 'note'>} n
 * @param {number} tx
 * @param {number} ty
 * @returns {[number, number]}
 */
export function linkEnd(n, tx, ty) {
  const dx = tx - n.x;
  const dy = ty - n.y;
  if (dx === 0 && dy === 0) return [n.x, n.y];
  /**
   * How far along the line it leaves a box around (n.x, n.y): 0 = the middle, 1
   * = (tx, ty).
   * @type {(halfW: number, up: number, down: number) => number}
   */
  const leaves = (halfW, up, down) =>
    Math.min(
      dx === 0 ? Infinity : halfW / Math.abs(dx),
      dy === 0 ? Infinity : (dy < 0 ? up : down) / Math.abs(dy),
    );
  let t = leaves(n.w / 2, n.h / 2, n.h / 2);
  if (n.note) {
    t = Math.max(
      t,
      leaves(textWidth(n.note, NOTE_FS) / 2 + 3, n.h / 2, n.h / 2 + NOTE_H + 1),
    );
  }
  return [n.x + dx * t, n.y + dy * t];
}

/**
 * @param {NetworkChart} c
 * @param {number} width
 * @returns {NetworkLayout}
 */
export function networkLayout(c, width) {
  const phone = width < 480;
  const W = width;
  const H = phone ? Math.round(W * 1.45) : Math.round(W * 0.66);
  const pillH = phone ? 24 : 26;
  const centreH = phone ? 30 : 32;

  /**
   * @type {(name: string, centre: boolean, key: boolean, note?: string, tag?:
   *     string) => NetworkNode}
   */
  const mk = (name, centre, key, note, tag) => {
    const fs = centre ? 14 : FS;
    const w = Math.min(
      W * 0.46,
      textWidth(name, fs, true) + 22 + (tag ? tagWidth(tag) + 4 : 0),
    );
    return {
      name,
      note,
      tag,
      centre,
      key,
      w: Math.max(w, 48),
      h: centre ? centreH : pillH,
      x: 0,
      y: 0,
      angle: 0,
      reach: 1,
    };
  };

  const centre = c.centre.map((n, i) => mk(n, true, i === 0));
  const ring = c.nodes.map((n) => mk(n.name, false, false, n.note, n.tag));
  const byName = new Map([...centre, ...ring].map((n) => [n.name, n]));

  // Centre nodes.
  const cx = W / 2;
  const cy = H / 2;
  const gap = centre.length === 2 ? centreH / 2 + 22 : 0;
  centre.forEach((n, i) => {
    n.x = cx;
    n.y = centre.length === 2 ? cy + (i === 0 ? -gap : gap) : cy;
  });

  // The ring: an ellipse almost as wide as the chart; a pill near the edge is
  // moved inside.
  /**
   * @param {NetworkNode} n
   * @returns {number}
   */
  const boxH = (n) => n.h + (n.note ? NOTE_H : 0);
  const maxH = Math.max(pillH, ...ring.map(boxH));
  const rx = W / 2 - (phone ? 14 : 70);
  const ry = H / 2 - maxH / 2 - 2;
  const side = ((phone ? 18 : 8) * Math.PI) / 180;
  const topCount = Math.ceil(ring.length / 2);
  /** @type {Arc[]} */
  const arcs = [
    { nodes: ring.slice(0, topCount), a0: -Math.PI + side, a1: -side },
    { nodes: ring.slice(topCount), a0: side, a1: Math.PI - side },
  ];
  /** @type {(n: NetworkNode, a: number) => void} */
  const put = (n, a) => {
    n.angle = a;
    n.x = clamp(cx + rx * n.reach * Math.cos(a), n.w / 2 + 2, W - n.w / 2 - 2);
    n.y = cy + ry * n.reach * Math.sin(a) - (n.note ? NOTE_H / 2 : 0);
  };
  /** @type {(n: NetworkNode) => Box} */
  const box = (n) => ({
    x: n.x - n.w / 2,
    y: n.y - n.h / 2,
    w: n.w,
    h: boxH(n),
  });
  /** @type {(n: NetworkNode) => Box} */
  const pill = (n) => ({ x: n.x - n.w / 2, y: n.y - n.h / 2, w: n.w, h: n.h });

  // Spacing walk: each node takes the first angle where it clears the one
  // before; the room left over is shared out, so nodes spread evenly where the
  // ring is short of room and where it is not.
  const STEP = Math.PI / 720;
  /**
   * Spacing walk with a gap of `pad` px: each node takes the first angle where
   * it clears the two before it. Returns the angles of the nodes.
   * @type {(arc: Arc, pad: number) => number[]}
   */
  const walk = (arc, pad) => {
    /** @type {number[]} */
    const pos = [];
    arc.nodes.forEach((n, i) => {
      let a = i === 0 ? arc.a0 : pos[i - 1] + STEP;
      put(n, a);
      const before = arc.nodes.slice(Math.max(0, i - 2), i);
      while (
        a < arc.a1 + Math.PI &&
        before.some((b) => overlaps(box(b), box(n), pad))
      ) {
        put(n, (a += STEP));
      }
      pos.push(a);
    });
    return pos;
  };
  /**
   * The widest even gap that still fits the arc, then the nodes centred in it.
   * @type {(arc: Arc) => boolean}
   */
  const spread = (arc) => {
    /**
     * @param {number} pad
     * @returns {number[] | null}
     */
    const fits = (pad) => {
      const pos = walk(arc, pad);
      return pos[pos.length - 1] <= arc.a1 ? pos : null;
    };
    let best = fits(8);
    if (!best) return false;
    let lo = 8;
    let hi = W;
    for (let it = 0; it < 18; it++) {
      const mid = (lo + hi) / 2;
      const pos = fits(mid);
      if (pos) {
        lo = mid;
        best = pos;
      } else hi = mid;
    }
    const shift = (arc.a1 - best[best.length - 1] - (best[0] - arc.a0)) / 2;
    arc.nodes.forEach((n, i) => put(n, best[i] + shift));
    return true;
  };
  for (const arc of arcs) {
    if (arc.nodes.length === 0 || spread(arc)) continue;
    // Not enough room: every second node moves inwards, so neighbours sit at
    // different heights.
    arc.nodes.forEach((n, i) => {
      n.reach = i % 2 === 1 ? 0.74 : 1;
    });
    if (spread(arc)) continue;
    // Still too many: squeeze them in (the screen check reports the overlap).
    const pos = walk(arc, 4);
    const last = pos[pos.length - 1];
    arc.nodes.forEach((n, i) =>
      put(
        n,
        arc.a0 + ((pos[i] - arc.a0) * (arc.a1 - arc.a0)) / (last - arc.a0 || 1),
      ),
    );
  }
  let overlap = 0;
  const all = [...centre, ...ring];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      if (overlaps(box(all[i]), box(all[j]), 2)) overlap++;
    }
  }

  // Links.
  /** @type {Link[]} */
  const links = [];
  for (const l of c.links) {
    const a = byName.get(l.from);
    const b = byName.get(l.to);
    if (!a || !b) continue;
    const curved = !a.centre && !b.centre;
    if (curved) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const toC = Math.hypot(cx - mx, cy - my) || 1;
      // A slight bend towards the centre: enough to clear the pills, not enough
      // to cross the spokes.
      const bulge = clamp(Math.hypot(b.x - a.x, b.y - a.y) * 0.18, 8, 26);
      const qx = mx + ((cx - mx) / toC) * bulge;
      const qy = my + ((cy - my) / toC) * bulge;
      const [x1, y1] = linkEnd(a, qx, qy);
      const [x2, y2] = linkEnd(b, qx, qy);
      /** @type {Link['at']} */
      const at = (t) => [
        (1 - t) ** 2 * x1 + 2 * (1 - t) * t * qx + t ** 2 * x2,
        (1 - t) ** 2 * y1 + 2 * (1 - t) * t * qy + t ** 2 * y2,
      ];
      links.push({
        d: `M ${r(x1)} ${r(y1)} Q ${r(qx)} ${r(qy)} ${r(x2)} ${r(y2)}`,
        at,
        label: l.label,
        arrow: !!l.arrow,
        key: false,
        pts: sample(at),
      });
    } else {
      const [x1, y1] = linkEnd(a, b.x, b.y);
      const [x2, y2] = linkEnd(b, a.x, a.y);
      // Labels sit nearer the ring end, where spokes are further apart: measure
      // from the centre.
      const fromCentre =
        a.centre && !b.centre ? 1 : !a.centre && b.centre ? -1 : 0;
      /** @type {Link['at']} */
      const base = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
      /** @type {Link['at']} */
      const at = fromCentre === -1 ? (t) => base(1 - t) : base;
      links.push({
        d: `M ${r(x1)} ${r(y1)} L ${r(x2)} ${r(y2)}`,
        at,
        label: l.label,
        arrow: !!l.arrow,
        key: a.key || b.key,
        spoke: fromCentre !== 0,
        pts: sample(base),
      });
    }
  }

  // Label pills where they collide least.
  const pills = all.map(box);
  /** @type {Box[]} */
  const placed = [];
  const labels = [];
  let crowded = 0;
  for (const ln of links) {
    if (!ln.label) continue;
    const lw = textWidth(ln.label, LABEL_FS) + 12;
    /** @type {Box} */
    let best = { x: 0, y: 0, w: lw, h: 16 };
    let bestScore = Infinity;
    const ts = ln.spoke
      ? [0.6, 0.68, 0.52, 0.76, 0.44, 0.36]
      : [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];
    for (const t of ts) {
      for (const off of [0, 16, -16, 28, -28]) {
        // On the line, or just beside it (along the normal) when the line is
        // short or crowded.
        const [px0, py0] = ln.at(Math.max(0, t - 0.02));
        const [px1, py1] = ln.at(Math.min(1, t + 0.02));
        const len = Math.hypot(px1 - px0, py1 - py0) || 1;
        const [x0, y0] = ln.at(t);
        const x = x0 + (-(py1 - py0) / len) * off;
        const y = y0 + ((px1 - px0) / len) * off;
        const cand = { x: x - lw / 2, y: y - 8, w: lw, h: 16 };
        let score = Math.abs(t - ts[0]) + Math.abs(off) / 20;
        score += 10 * pills.filter((p) => overlaps(cand, p, 1)).length;
        score += 10 * placed.filter((p) => overlaps(cand, p, 2)).length;
        score +=
          3 *
          links.filter(
            (o) =>
              o !== ln &&
              o.pts.some(
                ([px, py]) =>
                  px > cand.x &&
                  px < cand.x + cand.w &&
                  py > cand.y &&
                  py < cand.y + cand.h,
              ),
          ).length;
        if (outOf(cand, W, H)) score += 20;
        if (score < bestScore) {
          bestScore = score;
          best = cand;
        }
      }
    }
    // Only a label on a name or on another label is a fault; lying across a
    // line is fine.
    if (bestScore >= 10) crowded++;
    placed.push(best);
    labels.push({ box: best, text: ln.label });
  }

  return {
    width: W,
    height: H,
    label: describe(c),
    nodes: all.map((n) => ({ ...n, pill: pill(n) })),
    links: links.map(({ d, arrow, key }) => ({ d, arrow, key })),
    labels,
    overlap: overlap + crowded,
  };
}

/**
 * The width of the tag in a pill.
 * @param {string} [t]
 * @returns {number}
 */
export function tagWidth(t) {
  return t ? textWidth(t.toUpperCase(), TAG_FS, true) + 10 : 0;
}

/**
 * @param {number} v
 * @returns {number}
 */
function r(v) {
  return Math.round(v * 10) / 10;
}
/** @type {(at: Link['at']) => Point[]} */
const sample = (at) => Array.from({ length: 31 }, (_, i) => at(i / 30));

/**
 * @param {NetworkChart} c
 * @returns {string}
 */
function describe(c) {
  const rel = c.links
    .map((l) => `${l.from} and ${l.to}${l.label ? `: ${l.label}` : ''}`)
    .join('; ');
  return `${c.centre.join(' and ')} at the centre, with ${c.nodes.map((n) => n.name).join(', ')}. ${rel}`;
}
