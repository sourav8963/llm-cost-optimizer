/**
 * Public origin of the site, used for share links and Open Graph image URLs.
 * Order: explicit NEXT_PUBLIC_APP_URL, then Vercel's production domain, then the
 * deployment URL, then localhost for local development.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) return `https://${vercelProd}`;
  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
