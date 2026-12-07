/**
 * Compare the renderer document while allowing only hash-router fragments to vary.
 * Origin, credentials, pathname and query must remain identical to the trusted URL.
 * @param {string|URL} actual Incoming renderer URL.
 * @param {string|URL} expected Exact application document URL.
 * @returns {boolean} Whether both URLs identify the same trusted document.
 * @example isRendererDocument('file:///app/index.html#/home','file:///app/index.html');
 */
export function isRendererDocument(actual, expected) {
  try {
    const left = new URL(actual);
    const right = new URL(expected);
    left.hash = '';
    right.hash = '';
    return left.href === right.href;
  } catch { return false; }
}
