import { getCurationMutedPubkeys } from "../services/curation.ts";

/** Hex pubkeys from gateway `.env` (synced from gittr `PUBLISHER_BLOCKLIST` on deploy). */
function getSyncMutedFromEnv(): Set<string> {
  const raw = Deno.env.get("GITTR_SYNC_MUTED_PUBKEYS")?.trim();
  if (!raw) return new Set();
  const out = new Set<string>();
  for (const part of raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean)) {
    if (/^[0-9a-f]{64}$/i.test(part)) {
      out.add(part.toLowerCase());
    }
  }
  return out;
}

/** Upstream curation mute list + gittr operator sync (until kind 10000 includes the same `p` tags). */
export function getPagesDirectoryMutedPubkeys(): Set<string> {
  const muted = getCurationMutedPubkeys();
  for (const pk of getSyncMutedFromEnv()) {
    muted.add(pk);
  }
  return muted;
}

/**
 * True when this publisher must not be served at all.
 * The mute list used to hide a site from the directory only. The gateway still
 * fetched that site's blobs and streamed them on *.pages.gittr.space, which is
 * how a blossom upload ban left an abusive site online.
 */
export function isPagesPubkeyMuted(pubkey: string | undefined | null): boolean {
  if (!pubkey || !/^[0-9a-f]{64}$/i.test(pubkey)) return false;
  return getPagesDirectoryMutedPubkeys().has(pubkey.toLowerCase());
}
