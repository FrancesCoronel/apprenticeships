#!/usr/bin/env node
/**
 * Tells IndexNow search engines (Bing, Yandex, Naver, Seznam, Yep) which pages
 * changed, so new and edited listings get recrawled in minutes instead of
 * waiting for the sitemap. Bing's index also feeds DuckDuckGo, Copilot and
 * ChatGPT search. Google doesn't use IndexNow; it reads the sitemap.
 *
 * The key is public by design: search engines check that
 * https://apprenticeships.me/<key>.txt holds it, which proves the site sent the ping.
 *
 * Usage:
 *   node scripts/indexnow.mjs content/apprenticeships/acme.md / /resources
 *   node scripts/indexnow.mjs content/apprenticeships/acme.md --dry-run
 * Listing files become their page URLs; anything starting with "/" is used as is.
 * Waits for the key file and first page to go live, since the push lands before
 * Vercel finishes deploying.
 */

import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://apprenticeships.me";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const LIVE_TIMEOUT_MS = 10 * 60 * 1000;
const LIVE_POLL_MS = 20 * 1000;

// The key is the name of the one hex .txt file in public/ (read from there, so
// it isn't written out twice and secret scanners don't mistake it for an API key)
const publicDir = path.join(import.meta.dirname, "..", "public");
const keyFile = fs.readdirSync(publicDir).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) throw new Error("IndexNow key file missing from public/");
const KEY = keyFile.replace(/\.txt$/, "");

/** Turns a changed file or site path into the page URL it shows on, or null. */
function urlFor(item) {
  if (item.startsWith("/")) return SITE_URL + (item === "/" ? "" : item);
  const match = /^content\/apprenticeships\/([^/]+)\.md$/.exec(item);
  return match ? `${SITE_URL}/${match[1]}` : null;
}

async function waitUntilLive(url) {
  const deadline = Date.now() + LIVE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { method: "HEAD", redirect: "follow" });
      if (res.ok) return;
      console.log(`  ${url} returned ${res.status}, waiting for deploy…`);
    } catch (err) {
      console.log(`  ${url} not reachable (${err.message}), waiting for deploy…`);
    }
    await new Promise((resolve) => setTimeout(resolve, LIVE_POLL_MS));
  }
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const urlList = [...new Set(args.filter((a) => a !== "--dry-run").map(urlFor).filter(Boolean))];
const payload = { host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList };

if (urlList.length === 0) {
  console.log("No page URLs to submit.");
} else {
  console.log(`Submitting ${urlList.length} URL(s):\n  ${urlList.join("\n  ")}`);
  if (!dryRun) {
    // A removed listing 404s for good, which IndexNow also wants to hear about,
    // so only wait on the key file and the first page, then send either way.
    await waitUntilLive(payload.keyLocation);
    await waitUntilLive(urlList[0]);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    // 200 = accepted, 202 = accepted while the key is checked
    if (res.status !== 200 && res.status !== 202) {
      console.error(`IndexNow answered ${res.status}: ${await res.text()}`);
      process.exit(1);
    }
    console.log(`IndexNow answered ${res.status}.`);
  }
}
