/**
 * Which place each point of the sea belongs to on a browsing map, worked out in the browser from the map's own drawing.
 *
 * The map holds the borders of the sea zones as lines, not as shapes. So it is drawn once more, small and out of sight,
 * each region in a colour of its own, and the regions spread over the sea at one speed until a zone's border or other
 * land stops them, or 200 nautical miles from the coast, since the maps draw no border round some zones. A point in a zone with one island state gets that state; a zone shared by several regions is
 * shared by the nearest; the high seas get none.
 */
const WIDTH = 900;

/** `reach`: 200 nautical miles in the map's own units, or null where the map's scale is not known. */
export async function zones(svg, codes, reach) {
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
      g.setAttribute('stroke', '#000');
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
  for (const g of lines) g.parentNode.append(g); // over the land, so that no coast breaks a line where they meet
  for (const path of flat.querySelectorAll('path')) {
    path.setAttribute('shape-rendering', 'crispEdges');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    if (path.getAttribute('stroke') === 'none') path.removeAttribute('stroke');
    const id = path.classList.contains('rg') && ids.get(path.dataset.code);
    // Eight steps apart: a half-clear pixel comes back a step or two off.
    const colour = `rgb(${(id >> 5) * 8 + 4},${(id & 31) * 8 + 4},255)`;
    path.setAttribute('style', id ? `fill:${colour};stroke:${colour};stroke-width:1.5px` : 'stroke-width:3px');
  }

  // Where each piece of land starts, for the islets too thin to leave a pixel in the drawing.
  const starts = [];
  for (const path of svg.querySelectorAll('path.rg:not(.hg)')) {
    const id = ids.get(path.dataset.code);
    const [, x, y] = /^m\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/i.exec(path.getAttribute('d')) ?? [];
    const scale = Number(/^scale\(([\d.]+)\)$/.exec(path.closest('[transform]')?.getAttribute('transform') ?? 'scale(1)')?.[1]);
    const px = Math.floor(((x * scale - box.x) / box.width) * w);
    const py = Math.floor(((y * scale - box.y) / box.height) * h);
    if (id && px >= 0 && py >= 0 && px < w && py < h) starts.push([py * w + px, id]);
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
  const place = new Uint16Array(w * h);
  const queue = new Uint32Array(w * h);
  const coast = new Uint32Array(w * h); // the point of land each point of the sea was reached from
  const far = ((reach ?? Infinity) * 1.1 * w) / box.width;
  let end = 0;
  for (const [i, id] of starts) if (!place[i]) queue[end++] = ((place[i] = id), i);
  for (let i = 0; i < place.length; i++) {
    if (place[i] || pixels[i * 4 + 3] < 128) continue;
    const id = pixels[i * 4 + 2] > 250 ? ((pixels[i * 4] >> 3) << 5) | (pixels[i * 4 + 1] >> 3) : 0;
    place[i] = id && id <= codes.length ? id : WALL;
    if (place[i] !== WALL) queue[end++] = i;
  }
  for (let at = 0; at < end; at++) coast[queue[at]] = queue[at];
  for (let at = 0; at < end; at++) {
    const i = queue[at];
    const x = i % w;
    for (const next of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (next < 0 || next >= place.length || place[next]) continue;
      const from = coast[i];
      if (Math.hypot((next % w) - (from % w), Math.floor(next / w) - Math.floor(from / w)) > far) continue;
      place[next] = place[i];
      coast[next] = from;
      queue[end++] = next;
    }
  }
  if (!reach) {
    // Without a scale, a sea that runs to the map's edge is the open ocean and nobody's.
    end = 0;
    const open = (i) => {
      if (!place[i] || place[i] === WALL || coast[i] === i) return;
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
