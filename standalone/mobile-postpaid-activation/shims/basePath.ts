// `src/lib/basePath.ts` for the standalone file. An application route becomes a link into this file (`<file>#/path`, which also opens in a new window); the packaged images are inlined data URIs; the data
// the application reads from /config, /mock-data and /news is served from the bundle (shims/data.ts).
import { FILE_BASE } from './location';
import { assetUrl } from './data';

export const APP_BASE_PATH = '/';

export function appPath(path = '/'): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  const asset = assetUrl(path);
  if (asset) return asset;
  const p = `/${path.replace(/^\/+/, '')}`;
  return /^\/(config|mock-data|news)\//.test(p) ? p : `${FILE_BASE}#${p}`;
}
