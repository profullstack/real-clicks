// The footers of the front page, in the fleet order for a Moshpit site: the page's own site footer,
// the Profullstack webring row (@profullstack/footer, server-rendered because the ring verifier never
// runs script), then the pit.world footer last. They refresh in the background, so a footer release
// reaches the page with no deploy; a failed fetch keeps the last good copy.
import { footerHtml, footerHtmlSync } from '@profullstack/footer';

const OPTIONS = { site: 'https://real.clicks.pit.world/', since: 2026, tagline: 'Active humans only, never bot volume' };
const PIT_SNIPPET = 'https://pit.world/snippets/footer.html?site=real.clicks.pit.world';

let ring = footerHtmlSync(OPTIONS);
let pit = '';

export async function refreshFooters(fetchImpl = fetch) {
  try {
    const next = await footerHtml(OPTIONS);
    if (next.includes('/ring/profullstack')) ring = next;
  } catch {
    /* keep the last good copy */
  }
  try {
    const r = await fetchImpl(PIT_SNIPPET, { signal: AbortSignal.timeout(4000) });
    const html = r.ok ? (await r.text()).trim() : '';
    if (html.includes('data-pit-footer') && html.length < 64_000) pit = html;
  } catch {
    /* keep the last good copy */
  }
}

/** Refresh now, then every half hour. Resolves after the first refresh. */
export function startFooterRefresh(everyMs = 30 * 60_000) {
  setInterval(refreshFooters, everyMs).unref();
  return refreshFooters();
}

export const withFooters = (page) => page.replace('<!--FOOTERS-->', () => `${ring}\n${pit}`);
