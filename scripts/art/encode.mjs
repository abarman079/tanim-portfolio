// Optional. Run after rendering each of the four square raw files in tmp.
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

for (const [i, name] of ['signal', 'perception', 'identity', 'connection'].entries()) {
  const data = await readFile('tmp/image' + i + '.raw');
  const width = Math.sqrt(data.length / 4);
  if (width < 1440) throw Error('Expected a full size render for ' + name);
  const form = sharp(data, { raw: { width, height: width, channels: 4 } });
  for (const w of [480, 640, 896, 1440]) {
    await form
      .clone()
      .resize(w)
      .webp({ quality: w <= 640 ? 84 : 89, effort: 5 })
      .toFile('public/art/' + name + '-' + w + '.webp');
  }
}
