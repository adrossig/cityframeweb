// Renders scripts/share-image.html into the 1200 × 630 link-preview image.
//
//   node scripts/build-share-image.js
//
// Uses the local Google Chrome (headless) and macOS `sips`, so it runs on the
// owner's Mac only; the JPEG is committed. Not deployed (.vercelignore).
// Bump OUTPUT's version when the image changes: /assets is cached as immutable.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const OUTPUT = path.join(ROOT, 'assets', 'share-shoot-day-v2.jpg');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// The full plan screenshot; the phone runs off the bottom edge of the image.
function planScreen() {
  const file = fs
    .readdirSync(path.join(ROOT, 'assets', 'app'))
    .find(name => /^plan-1170-[0-9a-f]{8}\.webp$/.test(name));
  if (!file) throw new Error('no plan-1170 image: run node scripts/build-screens.js');
  return '../assets/app/' + file;
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-share-'));
  const html = path.join(__dirname, '.share-image.render.html');
  fs.writeFileSync(html, fs.readFileSync(path.join(__dirname, 'share-image.html'), 'utf8').replace("__PLAN_TOP__", planScreen()));
  const png = path.join(tmp, 'share.png');

  // Headless Chrome sometimes stays alive after writing the file, so wait for
  // the PNG and then stop it.
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=3000',
    `--user-data-dir=${path.join(tmp, 'profile')}`,
    `--screenshot=${png}`,
    'file://' + html
  ], { stdio: 'ignore' });
  const started = Date.now();
  while (!fs.existsSync(png) || fs.statSync(png).size === 0) {
    if (Date.now() - started > 30000) {
      chrome.kill('SIGKILL');
      throw new Error('Chrome did not write the screenshot');
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  await new Promise(resolve => setTimeout(resolve, 500));
  chrome.kill('SIGKILL');
  fs.unlinkSync(html);

  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '86', png, '--out', OUTPUT], { stdio: 'ignore' });
  const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', OUTPUT]).toString();
  console.log(path.relative(ROOT, OUTPUT), size.match(/\d+/g).slice(-2).join('×'), Math.round(fs.statSync(OUTPUT).size / 1024) + ' KB');
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
