// Turns the raw art into small phone-camera files in public/art.
import { mkdirSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

mkdirSync('public/art', { recursive: true });
for (const file of readdirSync('art/raw').filter((name) => !name.startsWith('_'))) {
  const name = file.replace(/\.\w+$/, '');
  const print = name.startsWith('sekien');
  const image = sharp(`art/raw/${file}`);
  if (!print) image.resize(480, 640, { fit: 'cover' }).sharpen({ sigma: 0.8 });
  await image.webp({ quality: print ? 82 : 74 }).toFile(`public/art/${name}.webp`);
}
