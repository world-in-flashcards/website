/** Text with the web addresses in it made links, in the form `Linked` takes. */
export const linked = (text) =>
  text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:)\]])/).filter(Boolean).map((part) => (/^https?:\/\//.test(part) ? [part, part] : part));
