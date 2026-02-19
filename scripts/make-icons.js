const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Use the image the user placed at scripts/icon.png as the source
const src = path.join(__dirname, 'icon.png');
const outDir = path.join(__dirname, '..', 'icons');

const tasks = [
  { out: 'icon-192.png', size: 192 },
  { out: 'icon-512.png', size: 512 },
  { out: 'desktop-icon.png', size: 256 },
  { out: 'app-icon-192.png', size: 192 },
  { out: 'app-icon-512.png', size: 512 },
];

async function ensureOutDir() {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
}

async function main() {
  if (!fs.existsSync(src)) {
    console.error('Source image not found at', src);
    console.error('Please place the image at scripts/icon.png or icons/source-icon.png');
    process.exit(2);
  }

  await ensureOutDir();

  for (const t of tasks) {
    const outPath = path.join(outDir, t.out);
    try {
      await sharp(src)
        .resize(t.size, t.size, { fit: 'cover' })
        .png({ quality: 90 })
        .toFile(outPath);
      console.log('Wrote', outPath);
    } catch (err) {
      console.error('Failed to write', outPath, err.message || err);
    }
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
