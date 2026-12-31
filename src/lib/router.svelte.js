import { tick } from 'svelte';

/** The address bar as state. Links are plain links; a click on one of ours changes the page without a reload. */
function read() {
  let path = location.pathname;
  try {
    path = decodeURIComponent(path);
  } catch {
    // A malformed address: as it stands it names no page.
  }
  return { path, query: Object.fromEntries(new URLSearchParams(location.search)) };
}

export const route = $state(read());

function update() {
  Object.assign(route, read());
}

/** Keeps something with this step of the history, for Back and reload: how far down the page is, how many rows show. */
export const remember = (what) => history.replaceState({ ...history.state, ...what }, '');
let saving;
function save() {
  clearTimeout(saving);
  remember({ y: Math.round(scrollY) });
}

let settle;
/**
 * Scrolls to where this page was left, else to the part its address names, else to the top. Lists and maps come later
 * than the page, so it aims again whenever the page grows, until the reader does something or ten seconds have passed.
 */
function arrive() {
  settle?.();
  const y = history.state?.y;
  const part = y === undefined && location.hash.slice(1);
  if (!y && !part) return scrollTo(0, 0);
  const growing = new ResizeObserver(() => (part ? document.getElementById(part)?.scrollIntoView() : scrollTo(0, y)));
  const events = new AbortController();
  // The browser's own holding of the place, against what loads above it, would add to this.
  const { style } = document.documentElement;
  style.overflowAnchor = 'none';
  const end = () => {
    style.overflowAnchor = '';
    growing.disconnect();
    events.abort();
    if (settle === end) settle = undefined;
  };
  settle = end;
  growing.observe(document.body);
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, end, { signal: events.signal, passive: true });
  setTimeout(end, 10_000);
}

/** Puts the focus on the page's heading, once drawn, so that it is read out and Tab goes on from there. */
async function announce() {
  await tick();
  const heading = document.querySelector('h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/** Opens an address. With `replace` the page stays where it is and Back skips the address it had. `focus: false` leaves the focus alone. */
export function go(href, { replace = false, focus = !replace } = {}) {
  const same = new URL(href, location.href).href === location.href;
  save();
  if (replace) history.replaceState({ y: history.state.y }, '', href);
  else history[same ? 'replaceState' : 'pushState']({}, '', href);
  update();
  if (!replace) arrive();
  if (focus) announce();
}

export function withQuery(path, query) {
  const text = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
  return text ? `${path}?${text}` : path;
}

export const regionLink = (code) => `/region/${encodeURIComponent(code)}`;
export const currencyLink = (c) => `/currency/${c.code || c.key}`;
export const waterLink = (key) => `/water/${key}`;
/** The page of whatever a search found. */
export const linkTo = (item) => ({ region: () => regionLink(item.code), currency: () => currencyLink(item), water: () => waterLink(item.key) })[item.type]();

export function start() {
  history.scrollRestoration = 'manual';
  arrive();
  addEventListener('popstate', () => {
    clearTimeout(saving);
    const before = route.path;
    update();
    arrive();
    if (route.path !== before) announce();
  });
  addEventListener('scroll', () => {
    clearTimeout(saving);
    if (!settle) saving = setTimeout(save, 100);
  });
  addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.origin !== location.origin || link.target || link.getAttribute('href').startsWith('#')) return;
    event.preventDefault();
    go(link.href);
  });
}
