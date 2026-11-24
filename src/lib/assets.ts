/**
 * Resolve a path from the `public/` folder so it works on any host,
 * including GitHub Pages project sites served from "/<repo>/".
 *
 *   asset('/assets/images/a.jpg')   -> "<BASE_URL>assets/images/a.jpg"
 *   asset('assets/images/a.jpg')    -> same
 *   asset('https://…')              -> unchanged
 */
export function asset(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  const base = import.meta.env.BASE_URL || '/';
  const clean = path.replace(/^\.?\//, '');
  return base.endsWith('/') ? base + clean : base + '/' + clean;
}
