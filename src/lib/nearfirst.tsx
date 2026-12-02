// SEO from nearfirst (nearfirst.in): page titles, meta descriptions and schema that the agency applies
// in nearfirst override this site's own ones, page by page. Nothing applied = the site's own SEO stays.
// If nearfirst is slow or down, pages fall back to their own SEO after 1.5 s; results are cached 5 min.
import type { Metadata } from 'next';

const ENDPOINT = 'https://nearfirst.in/api/public/seo/GxuL--3To-j6K1uiPv05Z4jz';
type Seo = { title: string | null; description: string | null; jsonLd: object[] };
const EMPTY: Seo = { title: null, description: null, jsonLd: [] };

export async function getSeo(path: string): Promise<Seo> {
  try {
    const r = await fetch(`${ENDPOINT}?path=${encodeURIComponent(path)}`, {
      headers: { 'x-nearfirst-client': 'nextjs' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(1500),
    });
    if (r.ok) return { ...EMPTY, ...(await r.json()) };
  } catch {}
  return EMPTY;
}

/** Wrap a page's metadata: nearfirst's title/description win when the agency has applied one. */
export async function withNearfirst(path: string, own: Metadata): Promise<Metadata> {
  const s = await getSeo(path);
  return {
    ...own,
    ...(s.title ? { title: { absolute: s.title } } : {}),
    ...(s.description ? { description: s.description } : {}),
  };
}

/** Extra structured data applied in nearfirst for this page (e.g. LocalBusiness on the homepage). */
export async function NearfirstJsonLd({ path }: { path: string }) {
  const s = await getSeo(path);
  return (
    <>
      {s.jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j).replace(/</g, '\\u003c') }} />
      ))}
    </>
  );
}
