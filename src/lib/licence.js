/** The address of a licence's own text, for those a picture or a recording is under; nothing for the public domain. */
export function licenceLink(name) {
  const [, kind, version, country] = /^CC (BY(?:-NC)?(?:-SA)?) (\d\.\d)(?: ([a-z]{2}))?$/.exec(name) ?? [];
  if (kind) return `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/${country ? `${country}/` : ''}`;
  if (name === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/';
  if (name === 'GFDL') return 'https://www.gnu.org/licenses/old-licenses/fdl-1.2.html';
}

/** A recording's credit, "author, licence", as text with its licence linked. */
export function credited(text) {
  const at = text.lastIndexOf(', ') + 2;
  const url = licenceLink(text.slice(at));
  return url ? [text.slice(0, at), [text.slice(at), url]] : [text];
}
