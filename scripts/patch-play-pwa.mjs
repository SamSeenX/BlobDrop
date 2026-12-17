import fs from 'fs';
import { resolve } from 'path';

const playDir = resolve(process.cwd(), 'dist', 'play');

const manifestPath = resolve(playDir, 'manifest.webmanifest');
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  manifest.id = '/play/';
  manifest.start_url = '/play/';
  manifest.scope = '/play/';
  if (Array.isArray(manifest.icons)) {
    manifest.icons = manifest.icons.map((icon) => ({
      ...icon,
      src: icon.src.startsWith('/') ? `/play${icon.src}` : icon.src
    }));
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

const swPath = resolve(playDir, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw
    .replace("'blobdrop-v1.18.0'", "'blobdrop-play-v1.24.0'")
    .replace(/['"]\/(['"])/g, "'/play/$1")
    .replace(/['"]\/(index\.html|manifest\.webmanifest|icon\.svg|icon-192\.png|icon-512\.png|apple-touch-icon\.png|assets\/[^'"]+)['"]/g, "'/play/$1'");
  fs.writeFileSync(swPath, sw);
}
