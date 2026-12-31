/**
 * Which place each point of the sea belongs to on a browsing map, worked out in the browser from the map's own drawing.
 *
 * The map holds the borders of the sea zones as lines, not as shapes. So it is drawn once more, small and out of sight,
 * each region in a colour of its own, and the regions spread over the sea at one speed until a zone's border or other
 * land stops them, or 200 nautical miles from the coast, since the maps draw no border round some zones. A point in a
 * zone with one island state gets that state; a zone shared by several regions is shared by the nearest; the high seas
 * get none. An inset is a map of its own, and its frame a wall.
 */
const WIDTH = 900;
/** The borders hold scraps along the coasts, which can shut an islet in. This many points long, a line is no scrap. */
const BORDER = 9;

/** The box an inset takes on its map, and how many of the map's units one of its own is. */
function insetBox(inset) {
  const [x, y, width, height] = ['x', 'y', 'width', 'height'].map((name) => inset[name].baseVal.value);
  return { x, y, width, height, scale: width / inset.viewBox.baseVal.width };
}
const within = (one, x, y) => x >= one.x && y >= one.y && x < one.x + one.width && y < one.y + one.height;

/** The scale of a path's own units, and the inset it is drawn in. */
function drawnAt(path) {
  const inset = path.closest('svg svg');
  const scale = Number(/^scale\(([\d.]+)\)$/.exec(path.closest('[transform]')?.getAttribute('transform') ?? 'scale(1)')?.[1]);
  return inset ? { inset: insetBox(inset), scale: scale * insetBox(inset).scale } : { inset: null, scale };
}

/** Makes each ring a path of its own, where the file draws all of a region's rings as one. */
export function partRings(svg) {
  for (const path of svg.querySelectorAll('.wifrings [data-code]')) {
    const [first, ...others] = path.getAttribute('d').match(/m[^zm]+z/gi);
    path.setAttribute('d', first);
    for (const d of others) {
      const ring = path.cloneNode();
      ring.setAttribute('d', d);
      path.after(ring);
    }
  }
}

/**
 * `reach`: 200 nautical miles in the map's own units, then in each inset's; null where the scale is not known. A release
 * that gives the map's alone says nothing of the insets, and their sea is then nobody's.
 */
export async function zones(svg, codes, reach) {
  const [mapReach, ...insetReach] = [reach].flat();
  if (!svg.querySelector('g[stroke="#9fb8c4"], g[stroke="#c04a38"]')) return null; // no sea on this map
  const box = svg.viewBox.baseVal;
  const w = WIDTH;
  const h = Math.round((w * box.height) / box.width);
  const ids = new Map(codes.map((code, i) => [code, i + 1]));

  const flat = svg.cloneNode(true);
  flat.removeAttribute('style');
  flat.setAttribute('width', w);
  flat.setAttribute('height', h);
  for (const g of flat.querySelectorAll('.wifrings, .rh, .mk, .ol, .hg, use, path[id], g[fill="#ffffff"]')) g.remove();
  const lines = [];
  for (const g of flat.querySelectorAll('[fill], [stroke]')) {
    // The walls are the zones' lines and land by its fill. A coast's line would shut an islet in.
    if (['#9fb8c4', '#c04a38'].includes(g.getAttribute('stroke'))) {
      g.setAttribute('fill', 'none');
      g.setAttribute('stroke', '#0f0');
      g.setAttribute('stroke-linecap', 'square');
      lines.push(g);
    } else {
      const land = g.hasAttribute('fill') && g.getAttribute('fill') !== 'none';
      if (land) g.setAttribute('fill', '#000');
      g.setAttribute('stroke', land && !g.querySelector('.rg') ? '#000' : 'none');
    }
    for (const name of ['fill-opacity', 'stroke-opacity', 'stroke-dasharray']) g.removeAttribute(name);
  }
  for (const g of flat.querySelectorAll('.wifq, .wifhost, .wifinset')) {
    g.setAttribute('fill', 'none');
    g.setAttribute('stroke', 'none');
  }
  // An inset's ground hides what the map draws under it: white, for the inset's own sea, with a wall for its edge.
  for (const ground of flat.querySelectorAll('.wifinset > rect:first-child')) ground.setAttribute('style', 'fill:#fff;stroke:#0f0;stroke-width:3px;vector-effect:non-scaling-stroke');
  // Over the land, so that no coast breaks a line where they meet, and the scraps under the borders.
  for (const g of lines) {
    const scraps = g.cloneNode(false);
    scraps.setAttribute('stroke', '#f00');
    for (const line of g.querySelectorAll('path')) if ((line.getTotalLength() * drawnAt(line).scale * w) / box.width < BORDER) scraps.append(line);
    g.parentNode.append(scraps);
  }
  for (const g of lines) g.parentNode.append(g);
  for (const path of flat.querySelectorAll('path')) {
    path.setAttribute('shape-rendering', 'crispEdges');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    if (path.getAttribute('stroke') === 'none') path.removeAttribute('stroke');
    const id = path.classList.contains('rg') && ids.get(path.dataset.code);
    // Eight steps apart: a half-clear pixel comes back a step or two off.
    const colour = `rgb(${(id >> 5) * 8 + 4},${(id & 31) * 8 + 4},255)`;
    path.setAttribute('style', id ? `fill:${colour};stroke:${colour};stroke-width:1.5px` : 'stroke-width:3px');
  }

  /** The point of the small drawing where a point of an outline lies, or -1 outside it. */
  const pointOf = (path, x, y) => {
    const { inset, scale } = drawnAt(path);
    const [atX, atY] = [(inset?.x ?? 0) + x * scale, (inset?.y ?? 0) + y * scale];
    if (!within(box, atX, atY) || (inset && !within(inset, atX, atY))) return -1;
    return Math.floor(((atY - box.y) / box.height) * h) * w + Math.floor(((atX - box.x) / box.width) * w);
  };
  // Where each piece of land starts, for the islets too thin to leave a pixel in the drawing.
  const starts = [];
  for (const path of svg.querySelectorAll('path.rg:not(.hg)')) {
    const id = ids.get(path.dataset.code);
    const [, x, y] = /^m\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/i.exec(path.getAttribute('d')) ?? [];
    const point = pointOf(path, x, y);
    if (id && point >= 0) starts.push([point, id]);
  }

  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(flat)], { type: 'image/svg+xml' }));
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(image, 0, 0, w, h);
  const pixels = pen.getImageData(0, 0, w, h).data;

  const WALL = 65535;
  const LAND = 65534; // of nobody on this map
  const SCRAP = 65533;
  const place = new Uint16Array(w * h);
  const queue = new Uint32Array(w * h);
  const coast = new Uint32Array(w * h); // the point of land each point of the sea was reached from
  const unit = w / box.width;
  const insets = [...svg.querySelectorAll('.wifinset > svg')].map(insetBox);
  /** How far the land at a point may spread. */
  const far = (i) => {
    const on = insets.findIndex((one) => within(one, box.x + ((i % w) + 0.5) / unit, box.y + (Math.floor(i / w) + 0.5) / unit));
    return (on < 0 ? (mapReach ?? Infinity) : (insetReach[on] ?? 0) * insets[on].scale) * 1.1 * unit;
  };
  let end = 0;
  for (let i = 0; i < place.length; i++) {
    if (pixels[i * 4 + 3] < 128 || (pixels[i * 4] & pixels[i * 4 + 1] & pixels[i * 4 + 2]) === 255) continue;
    const id = pixels[i * 4 + 2] > 250 ? ((pixels[i * 4] >> 3) << 5) | (pixels[i * 4 + 1] >> 3) : 0;
    place[i] = id && id <= codes.length ? id : pixels[i * 4 + 1] > 128 ? WALL : pixels[i * 4] > 128 ? SCRAP : LAND;
    if (place[i] < SCRAP) queue[end++] = i;
  }
  for (const [i, id] of starts) {
    // Beside land that did leave a pixel, a start could lie across a border from it.
    if ([-w - 1, -w, 1 - w, -1, 0, 1, w - 1, w, w + 1].some((step) => place[i + step] === id)) continue;
    // Two pieces of land can start at one point. Queued twice, it would run the queue over its end on a map that is all sea.
    const queued = place[i] && place[i] < SCRAP;
    place[i] = id;
    if (!queued) queue[end++] = i;
  }
  for (let at = 0; at < end; at++) coast[queue[at]] = queue[at];
  let next = 0;
  const spread = () => {
    for (; next < end; next++) {
      const i = queue[next];
      const x = i % w;
      const from = coast[i];
      const limit = far(from);
      for (const n of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (n < 0 || n >= place.length || place[n]) continue;
        if (Math.hypot((n % w) - (from % w), Math.floor(n / w) - Math.floor(from / w)) > limit) continue;
        place[n] = place[i];
        coast[n] = from;
        queue[end++] = n;
      }
    }
  };
  spread();

  /**
   * Spreads on, and of the seas gained, in the queue from `from` on, keeps those that touch no land of nobody's: off the
   * coast of a country that is only drawn as a neighbour, the sea is its own.
   */
  const gained = new Uint8Array(w * h);
  const gain = (from) => {
    spread();
    const sea = queue.subarray(from, end);
    for (const i of sea) gained[i] = 1;
    for (const start of sea) {
      if (!gained[start]) continue;
      gained[start] = 0;
      const one = [start];
      let abroad = false;
      for (let at = 0; at < one.length; at++) {
        const i = one[at];
        for (const n of [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
          abroad ||= place[n] === LAND;
          if (gained[n]) (gained[n] = 0), one.push(n);
        }
      }
      if (abroad) for (const i of one) place[i] = 0;
    }
  };
  // Once every sea inside the borders is given out, the scraps shut nothing in any more.
  for (let i = 0; i < place.length; i++) if (place[i] === SCRAP) place[i] = 0;
  next = 0;
  gain(end);
  // An islet with no outline on this map has a ring all the same: a sea left over there is the ring's.
  for (const ring of svg.querySelectorAll('.wifrings [data-code]')) {
    const all = ring.getAttribute('d').match(/-?[\d.]+/g).map(Number);
    const [x, y] = [0, 1].map((axis) => all.filter((_, i) => i % 2 === axis)).map((one) => (Math.min(...one) + Math.max(...one)) / 2);
    const [i, id] = [pointOf(ring, x, y), ids.get(ring.dataset.code)];
    if (!id || i < 0 || place[i]) continue;
    next = end = 0;
    queue[end++] = coast[i] = i;
    place[i] = id;
    gain(0);
  }
  if (!mapReach) {
    // Without a scale, a sea that runs to the map's edge is the open ocean and nobody's.
    end = 0;
    const open = (i) => {
      if (!place[i] || place[i] >= LAND || coast[i] === i) return;
      place[i] = 0;
      queue[end++] = i;
    };
    for (let x = 0; x < w; x++) (open(x), open((h - 1) * w + x));
    for (let y = 0; y < h; y++) (open(y * w), open(y * w + w - 1));
    for (let at = 0; at < end; at++) {
      const i = queue[at];
      if (i % w) open(i - 1);
      if (i % w < w - 1) open(i + 1);
      if (i >= w) open(i - w);
      if (i < (h - 1) * w) open(i + w);
    }
  }
  /** The code at a point given in the map's own units, or ''. */
  return (x, y) => {
    const px = Math.floor(((x - box.x) / box.width) * w);
    const py = Math.floor(((y - box.y) / box.height) * h);
    if (px < 0 || py < 0 || px >= w || py >= h) return '';
    return codes[place[py * w + px] - 1] ?? '';
  };
}
