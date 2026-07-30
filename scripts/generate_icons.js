import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function generateIcons() {
  const svgPath = path.join(process.cwd(), 'public', 'favicon.svg');
  const svgBuffer = fs.readFileSync(svgPath);

  const targets = [
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
    { name: 'favicon.png', size: 512 },
    { name: 'preview-banner.png', size: 1200, height: 630 }
  ];

  for (const t of targets) {
    const outPath = path.join(process.cwd(), 'public', t.name);
    if (t.height) {
      // preview banner
      await sharp(svgBuffer)
        .resize(t.size, t.height, { fit: 'contain', background: { r: 21, g: 22, b: 25, alpha: 1 } })
        .png()
        .toFile(outPath);
    } else {
      await sharp(svgBuffer)
        .resize(t.size, t.size)
        .png()
        .toFile(outPath);
    }
    console.log(`Generated ${t.name}`);
  }
}

generateIcons().catch(console.error);
