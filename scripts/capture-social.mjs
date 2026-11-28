import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'social-assets');
const TMP_VIDEO_DIR = path.join(OUT_DIR, '.tmp-video');
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
const MAX_PNG_BYTES = 4.8 * 1024 * 1024;
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function isServerUp(url) {
  try {
    const res = await fetch(url);
    return res.ok;
  } catch {
    return false;
  }
}

async function ensurePreviewServer() {
  if (await isServerUp(BASE_URL)) {
    return { started: false, stop: async () => {} };
  }

  const proc = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (await isServerUp(BASE_URL)) {
      return {
        started: true,
        stop: async () => {
          proc.kill('SIGTERM');
          await sleep(300);
        }
      };
    }
    await sleep(250);
  }

  proc.kill('SIGTERM');
  throw new Error(`Timed out waiting for Vite preview server at ${BASE_URL}`);
}

async function saveSizedPng(page, filePath) {
  await page.screenshot({ path: filePath, type: 'png' });
  const stat = await fs.stat(filePath);
  if (stat.size <= MAX_PNG_BYTES) {
    return stat.size;
  }
  // Downscale cleanly to 1920x1080 via macOS sips if Retina 2x PNG exceeds 4.8 MB
  execFileSync('sips', ['-z', '1080', '1920', filePath], { stdio: 'ignore' });
  const resized = await fs.stat(filePath);
  return resized.size;
}

function formatBytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB (${bytes.toLocaleString()} B)`;
}

function findFfmpeg() {
  try {
    const sys = execFileSync('which', ['ffmpeg'], { encoding: 'utf8' }).trim();
    if (sys) return sys;
  } catch {
    // Ignore missing system ffmpeg
  }
  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.rm(TMP_VIDEO_DIR, { recursive: true, force: true });

  const server = await ensurePreviewServer();
  let browser = null;

  try {
    browser = await chromium.launch({
      headless: false,
      executablePath: CHROME_PATH,
      args: [
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--window-size=1920,1080',
        '--hide-scrollbars'
      ]
    });

    // -----------------------------------------------------------------------
    // Part A: 4 Crisp 1080p (2x Retina) PNG Screenshots
    // -----------------------------------------------------------------------
    const shotContext = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 2
    });
    const page = await shotContext.newPage();
    page.on('crash', () => console.error('[capture] Page crashed!'));
    browser.on('disconnected', () => console.error('[capture] Browser disconnected!'));

    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });

    // 1. 01-full-knot.png
    await page.goto(`${BASE_URL}/?mode=lore`, { waitUntil: 'networkidle' });
    await page.waitForSelector('canvas');
    await sleep(2400);
    const closeBtn = page.locator('.hud-drawer.is-open .hud-drawer__close');
    if (await closeBtn.count()) {
      await closeBtn.click();
      await sleep(300);
    }
    const s1 = await saveSizedPng(page, path.join(OUT_DIR, '01-full-knot.png'));
    console.log(`Captured 01-full-knot.png — ${formatBytes(s1)}`);

    // 2. 02-trace-pulse.png
    await page.goto(`${BASE_URL}/?mode=lore&node=charlotte_elisabeth`, {
      waitUntil: 'networkidle'
    });
    await page.waitForSelector('.hud-drawer.is-open .pulse-btn');
    await sleep(1600);
    await page.click('.pulse-btn');
    await sleep(650);
    const s2 = await saveSizedPng(page, path.join(OUT_DIR, '02-trace-pulse.png'));
    console.log(`Captured 02-trace-pulse.png — ${formatBytes(s2)}`);

    // 3. 03-golden-dust.png (mid-dissolution ~2.5s in)
    await page.goto(`${BASE_URL}/?mode=lore`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.hero-btn');
    await sleep(1800);
    await page.click('.hero-btn');
    await sleep(2500);
    const s3 = await saveSizedPng(page, path.join(OUT_DIR, '03-golden-dust.png'));
    console.log(`Captured 03-golden-dust.png — ${formatBytes(s3)}`);

    // 4. 04-origin-restored.png (healed Origin timeline after 6s collapse)
    await page.waitForSelector('.hud-epilogue.is-visible', { timeout: 10000 });
    await sleep(1200);
    const s4 = await saveSizedPng(page, path.join(OUT_DIR, '04-origin-restored.png'));
    console.log(`Captured 04-origin-restored.png — ${formatBytes(s4)}`);

    await shotContext.close();

    // -----------------------------------------------------------------------
    // Part B: 12–15s Demo Video (Full Knot -> Intervene -> Collapse -> Origin)
    // -----------------------------------------------------------------------
    await fs.mkdir(TMP_VIDEO_DIR, { recursive: true });
    const vidContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      recordVideo: {
        dir: TMP_VIDEO_DIR,
        size: { width: 1280, height: 720 }
      }
    });
    const vidPage = await vidContext.newPage();
    await vidPage.goto(`${BASE_URL}/?mode=lore`, { waitUntil: 'networkidle' });
    await vidPage.waitForSelector('.hero-btn');
    await sleep(2200); // 2.2s full Knot
    await vidPage.click('.hero-btn');
    await vidPage.waitForSelector('.hud-epilogue.is-visible', { timeout: 10000 });
    await sleep(4000); // Hold 4.0s on restored Origin timeline (~12.5s total)

    const recordedPath = await vidPage.video().path();
    await vidContext.close();

    const webmDest = path.join(OUT_DIR, 'intervene-demo.webm');
    await fs.rename(recordedPath, webmDest);
    await fs.rm(TMP_VIDEO_DIR, { recursive: true, force: true });

    const webmStat = await fs.stat(webmDest);
    console.log(`Recorded intervene-demo.webm — ${formatBytes(webmStat.size)}`);

    const ffmpegBin = findFfmpeg();
    if (ffmpegBin) {
      const mp4Dest = path.join(OUT_DIR, 'intervene-demo.mp4');
      execFileSync(
        ffmpegBin,
        [
          '-y',
          '-i',
          webmDest,
          '-c:v',
          'libx264',
          '-profile:v',
          'high',
          '-pix_fmt',
          'yuv420p',
          '-r',
          '30',
          '-movflags',
          '+faststart',
          mp4Dest
        ],
        { stdio: 'inherit' }
      );
      const mp4Stat = await fs.stat(mp4Dest);
      console.log(`Converted intervene-demo.mp4 — ${formatBytes(mp4Stat.size)}`);
    } else {
      console.log(
        '\n[system ffmpeg not installed] Kept social-assets/intervene-demo.webm.\n' +
          'Run this command when ffmpeg is available (e.g. brew install ffmpeg) to convert to X MP4 spec:\n' +
          'ffmpeg -y -i social-assets/intervene-demo.webm -c:v libx264 -profile:v high -pix_fmt yuv420p -r 30 -movflags +faststart social-assets/intervene-demo.mp4'
      );
    }

    if (errors.length > 0) {
      console.error('Runtime console/page errors detected:', errors);
      process.exitCode = 1;
    } else {
      console.log('Capture finished with 0 console/page errors.');
    }
  } finally {
    if (browser) await browser.close();
    await server.stop();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
