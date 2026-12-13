// Resolves links to redirected paths (static/_redirects 301/302 rules) to their final target,
// so machine-readable outputs (llms.txt, llms-full.txt, Markdown twins) never point agents at a redirect.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://microcks.io';

// Parse `from to status` lines; keep only real redirects (3xx), not 200 rewrites.
export function loadRedirects(file = path.join(ROOT, 'static', '_redirects')) {
  return fs.readFileSync(file, 'utf8').split('\n')
    .map(l => l.trim().split(/\s+/))
    .filter(p => p.length >= 3 && !p[0].startsWith('#') && /^30\d$/.test(p[2]))
    .map(([from, to]) => {
      const names = [];
      const pattern = from.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/:([a-z]+)/gi, (_, n) => (names.push(n), '([^/]+)'))
        .replace(/\*$/, () => (names.push('splat'), '(.*)'));
      return {re: new RegExp(`^${pattern}$`), names, to};
    });
}

// Returns the final URL for a same-origin URL that matches a redirect rule, or the URL unchanged.
export function resolveUrl(url, rules) {
  if (!url.startsWith(`${SITE}/`)) return url;
  const [, pathname, suffix = ''] = url.slice(SITE.length).match(/^([^?#]*)(.*)$/);
  for (const {re, names, to} of rules) {
    const m = pathname.match(re);
    if (!m) continue;
    const target = names.reduce((t, n, i) => t.replace(`:${n}`, m[i + 1]), to);
    return `${target.startsWith('/') ? SITE + target : target}${suffix}`;
  }
  return url;
}

// Rewrites Markdown link targets `](https://microcks.io/...)` that hit a redirect.
export function resolveLinks(markdown, rules) {
  return markdown.replace(/\]\((https:\/\/microcks\.io\/[^)\s]*)/g, (_, u) => `](${resolveUrl(u, rules)}`);
}
