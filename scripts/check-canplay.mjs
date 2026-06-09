import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto('about:blank');
const result = await page.evaluate(() => {
  const v = document.createElement('video');
  const a = document.createElement('audio');
  return {
    videoHls: v.canPlayType('application/vnd.apple.mpegurl'),
    videoHlsAlt: v.canPlayType('application/x-mpegURL'),
    audioHls: a.canPlayType('application/vnd.apple.mpegurl'),
    audioHlsAlt: a.canPlayType('application/x-mpegURL'),
    mse: 'MediaSource' in window,
    aacMp4: 'MediaSource' in window && MediaSource.isTypeSupported('audio/mp4; codecs="mp4a.40.2"'),
    aacAac: 'MediaSource' in window && MediaSource.isTypeSupported('audio/aac'),
    flac: 'MediaSource' in window && MediaSource.isTypeSupported('audio/mp4; codecs="flac"'),
    ua: navigator.userAgent,
  };
});
await browser.close();
console.log(JSON.stringify(result, null, 2));
