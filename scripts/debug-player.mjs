import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const URL = process.env.URL ?? 'http://localhost:3000/listen';
const DURATION_MS = Number(process.env.DURATION_MS ?? 25_000);
const OUT = process.env.OUT ?? '/tmp/player-debug.log';

const events = [];
const t0 = Date.now();
const log = (line) => events.push(`[${(Date.now() - t0).toString().padStart(6, ' ')}ms] ${line}`);

const browser = await chromium.launch({
  headless: false,
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.newContext();
const page = await ctx.newPage();

// Capture EVERY console message — we'll filter post-hoc
page.on('console', (msg) => {
  log(`console.${msg.type()} ${msg.text()}`);
});
page.on('pageerror', (err) => log(`pageerror ${err.message}`));
page.on('requestfailed', (req) =>
  log(`requestfailed ${req.url()} ${req.failure()?.errorText}`),
);

let segmentCount = 0;
let playlistCount = 0;
page.on('response', (res) => {
  const url = res.url();
  if (/\.m3u8($|\?)/.test(url)) {
    playlistCount++;
    if (playlistCount % 20 === 0) log(`response.m3u8 #${playlistCount}`);
  } else if (/aac_hifi.*\.ts/.test(url)) {
    segmentCount++;
    log(`response.seg #${segmentCount} status=${res.status()} ${url.split('/').pop()}`);
  }
});

log(`navigate ${URL}`);
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('button[aria-label="Play"]', { timeout: 10_000 });
log('clicking play');
await page.click('button[aria-label="Play"]');

const sampler = setInterval(async () => {
  try {
    const state = await page.evaluate(() => {
      const v = document.querySelector('video');
      if (!v) return null;
      const b = v.buffered;
      const s = v.seekable;
      return {
        paused: v.paused,
        t: +v.currentTime.toFixed(2),
        bufStart: b.length ? +b.start(0).toFixed(2) : null,
        bufEnd: b.length ? +b.end(b.length - 1).toFixed(2) : null,
        seekEnd: s.length ? +s.end(s.length - 1).toFixed(2) : null,
        rs: v.readyState,
        ns: v.networkState,
        errorCode: v.error?.code ?? null,
      };
    });
    if (state) log(`videostate ${JSON.stringify(state)}`);
  } catch {}
}, 1000);

await new Promise((r) => setTimeout(r, DURATION_MS));
clearInterval(sampler);
await browser.close();

writeFileSync(OUT, events.join('\n'));
console.log(`wrote ${events.length} lines to ${OUT}`);
console.log(`segments=${segmentCount} playlists=${playlistCount}`);
