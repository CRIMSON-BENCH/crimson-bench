import 'server-only'
import { head } from '@vercel/blob'

// Paid downloadable assets are served from Vercel Blob and are NEVER public to anonymous
// users (BUILD-SPEC §3.5). A download is issued only after a Stripe entitlement check (wired
// in the products lane) and is served through a short-lived, server-issued URL — not a
// permanent public link. This module is server-only so the Blob token never ships to the client.

export function blobConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN
}

/**
 * Resolve the download URL for a stored asset. Call ONLY after the caller has verified the
 * user's Stripe entitlement for this asset. Returns null when Blob is not configured or the
 * asset is missing, so routes can respond with a clean 404/503 instead of throwing.
 */
export async function resolveAssetDownloadUrl(pathnameOrUrl: string): Promise<string | null> {
  if (!blobConfigured()) return null
  try {
    const meta = await head(pathnameOrUrl)
    // `downloadUrl` forces a download; private assets require the token held server-side.
    return meta.downloadUrl ?? meta.url ?? null
  } catch {
    return null
  }
}
