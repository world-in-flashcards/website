/** The address bar as state. Links are plain links; a click on one of ours changes the page without a reload. */
const read = () => ({ path: decodeURIComponent(location.pathname), query: Object.fromEntries(new URLSearchParams(location.search)) });

export const route = $state(read());

function update() {
  Object.assign(route, read());
}

export function go(href, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState']({}, '', href);
  const before = route.path;
  update();
  if (route.path !== before) scrollTo(0, 0);
}

export function withQuery(path, query) {
  const text = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
  return text ? `${path}?${text}` : path;
}

export const regionLink = (code) => `/region/${encodeURIComponent(code)}`;
export const currencyLink = (c) => `/currency/${c.code || c.key}`;

export function start() {
  addEventListener('popstate', update);
  addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.origin !== location.origin || link.target || link.getAttribute('href').startsWith('#')) return;
    event.preventDefault();
    go(link.href);
  });
}
