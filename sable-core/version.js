// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
/** The version in an extension's manifest.json, or '' when it cannot be read.
 *  `url`: new URL('…/manifest.json', import.meta.url), made by the extension, since only it knows where it is. */
export async function readVersion(url, fetch = globalThis.fetch) {
  try {
    const response = await fetch(String(url), { cache: 'no-cache' });
    return response.ok ? String((await response.json())?.version ?? '') : '';
  } catch { return ''; }
}
