// Run with Node.js from the project root. Static frame layout only.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';

const path = 'refs/masters/A/v004';
const source = readFileSync(path + '/astra_idle_A_v004.png');
const hash = b => createHash('sha256').update(b).digest('hex');
if (hash(source) !== '2f1bece538b06f6e8d3cdc70e2cddb2253c721e23693d852edd5e01c3356f5ca') {
  throw Error('The approved source changed. Remeasure it and version the layout before exporting.');
}
const root = path + '/canvas/v001';
const size = 1254;
const mid = [(618.5 + 934) / 2, (1245 + 1237) / 2]; // Source indices
const height = mid[1] - 73; // Main hair crown, excludes horns and forelock
const encode = (args, input) => {
  const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', ...args], {input, maxBuffer: 32 << 20});
  if (r.error || r.status !== 0) throw r.error || Error(r.stderr.toString());
  return r.stdout;
};
const rgba = encode(['-i','pipe:0','-frames:v','1','-f','rawvideo','-pix_fmt','rgba','pipe:1'], source);
if (rgba.length !== size * size * 4) throw Error('Invalid source geometry');

// Integrate each output pixel over the corresponding original texels.
// Source index i denotes the center of texel [i, i+1). P is continuous.
function spans(n, anchor, src, scale) {
  return Array.from({length:n}, (_, j) => {
    const lo = (j - anchor) / scale + src + 0.5;
    const hi = lo + 1 / scale;
    const cells = [];
    for (let i = Math.max(0, Math.floor(lo)); i < Math.min(size, hi); ++i) {
      cells.push([i, (Math.min(i + 1, hi) - Math.max(i, lo)) * scale]);
    }
    return cells;
  });
}
function render(factor) {
  const w = 2048*factor, h = 1536*factor;
  const scale = 1000 * factor / height;
  const xs = spans(w, 896*factor, mid[0], scale);
  const ys = spans(h, 1344*factor, mid[1], scale);
  const data = Buffer.alloc(w*h*4);
  for (let y = 0; y < h; ++y) {
    if (!ys[y].length) continue;
    for (let x = 0; x < w; ++x) {
      if (!xs[x].length) continue;
      let a=0, r=0, g=0, b=0;
      for (const [v, wy] of ys[y]) for (const [u, wx] of xs[x]) {
        const pos = (size*v + u)*4;
        const weight = rgba[pos+3]*wx*wy;
        a += weight;
        r += weight*rgba[pos];
        g += weight*rgba[pos+1];
        b += weight*rgba[pos+2];
      }
      const dst = 4*(y*w+x);
      // Store straight RGBA. No alpha threshold or color key on the drawing.
      data[dst+3] = Math.round(a);
      if (data[dst+3]) {
        data[dst] = Math.round(r/a);
        data[dst+1] = Math.round(g/a);
        data[dst+2] = Math.round(b/a);
      }
    }
  }
  const dims = w+'x'+h;
  const png = encode(['-f','rawvideo','-video_size',dims,'-pix_fmt','rgba','-i','pipe:0',
    '-frames:v','1','-vf','setsar=1/1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
    '-color_primaries','bt709','-color_trc','iec61966-2-1','-colorspace','rgb',
    '-color_range','pc','-f','image2pipe','pipe:1'], data);
  // This FFmpeg build omits the sRGB tag even with color_trc set.
  // The approved illustration is treated as sRGB. Only add metadata.
  let tagged = png;
  for (let p = 8; p < png.length; p += 12 + png.readUInt32BE(p)) {
    const kind = png.toString('ascii', p+4, p+8);
    if (kind === 'sRGB') break;
    if (kind === 'IDAT') {
      const chunk = Buffer.alloc(13);
      chunk.writeUInt32BE(1, 0);
      chunk.write('sRGB', 4);
      chunk.writeUInt32BE(crc32(chunk.subarray(4,9)), 9);
      tagged = Buffer.concat([png.subarray(0,33), chunk, png.subarray(33)]);
      break;
    }
  }
  return [root + '/astra_idle_A_v004_'+dims+'.png', tagged];
}
const layouts = [render(1), render(0.5)];
mkdirSync(root, {recursive:true});
for (const [file, png] of layouts) {
  if (existsSync(file) && !readFileSync(file).equals(png)) throw Error('Version already exists: '+file);
}
for (const [file, png] of layouts) {
  if (!existsSync(file)) writeFileSync(file, png, {flag:'wx'});
  console.log(file, hash(png));
}
