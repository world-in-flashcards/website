/** The files whose bytes are not the same in two places; one that cannot be read there counts as different. */
export function differing(files, here, there) {
  return files.filter((file) => {
    try {
      return !here(file).equals(there(file));
    } catch {
      return true;
    }
  });
}
