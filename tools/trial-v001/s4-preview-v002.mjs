// Run from the Astra root. Preserve earlier previews by choosing a fresh output.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { parseArgs } from 'node:util';

const shot = 'shots/attack_3/v001';
const { values: { selection, output } } = parseArgs({ options: {
  selection: { type: 'string', default: shot + '/pick/attack_3_v011_key_selection.csv' },
  output: { type: 'string', default: shot + '/review/s04_pose_v002' },
} });
if (!selection.trim() || !output.trim()) throw Error('Expected non-empty paths');
const keys = ['K04', 'K05', 'K06', 'K07', 'K08', 'K09', 'K10', 'K11', 'K12', 'K13'];
const previous = shot + '/pick/attack_3_v010_key_selection.csv';
const ticks = [7, 8, 9, 10, 12, 13, 14, 15, 16, 18];

// The project CSV has one physical line per candidate, possibly quoted by PowerShell.
function fields(line) {
  const input = line + ',';
  const field = /(?:"((?:[^"]|"")*)"|([^",]*)),/y;
  const cells = [];
  while (field.lastIndex < input.length) {
    const match = field.exec(input);
    if (!match) throw Error('Malformed selection CSV row: ' + line);
    cells.push(match[1] === undefined ? match[2] : match[1].replaceAll('""', '"'));
  }
  return cells;
}

function readSelection(path) {
  const [header, ...lines] = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const columns = fields(header);
  const required = ['key', 'tick', 'version', 'art_1024', 'art_2048'];
  if (!required.every(k => columns.includes(k)) || new Set(columns).size !== columns.length) {
    throw Error('Invalid selection header: ' + header);
  }
  const selected = new Map();
  for (const line of lines.filter(s => s.trim())) {
    const cells = fields(line);
    if (cells.length !== columns.length) throw Error('Wrong column count: ' + line);
    const row = Object.fromEntries(columns.map((k, i) => [k, cells[i]]));
    if (!keys.includes(row.key)) continue;
    if (selected.has(row.key)) throw Error('Duplicate selection: ' + row.key);
    selected.set(row.key, row);
  }
  return selected;
}

function readPng(path, width) {
  const png = readFileSync(path);
  if (png.toString('ascii', 1, 4) !== 'PNG' || png.readUInt32BE(16) !== width ||
      png.readUInt32BE(20) !== width*3/4 || png[24] !== 8 || png[25] !== 6) {
    throw Error(`Expected ${width}x${width*3/4} RGBA8 PNG: ${path}`);
  }
  return png;
}

const startS4 = keys.indexOf('K09');
const revised = new Set(['K10', 'K11', 'K12']);

function loadFrame(selected, i, version) {
  const key = keys[i];
  const row = selected.get(key);
  if (!row || row.tick !== String(ticks[i]) || !/^v\d{3,}$/.test(row.version)) {
    throw Error(`Expected ${key} at tick ${ticks[i]} with a version`);
  }
  if (revised.has(key) && (row.version !== version ||
      dirname(row.art_2048).replaceAll('\\', '/') !== `${shot}/keys/candidates/${key}/${version}/canvas/v001`)) {
    throw Error(`Expected ${key} ${version} canvas v001`);
  }
  if (key === 'K09' && row.version !== 'v007') throw Error('K09 must use v007');
  const idle = key === 'K13';
  if (idle && (row.version !== 'v004' ||
      dirname(row.art_2048).replaceAll('\\', '/') !== 'refs/masters/A/v004/canvas/v001')) {
    throw Error('K13 must use the approved idle A v004 canvas');
  }
  const stem = idle ? 'astra_idle_A_v004_' : `astra_attack_3_${key}_${row.version}_`;
  if (basename(row.art_1024) !== stem + '1024x768.png' ||
      basename(row.art_2048) !== stem + '2048x1536.png' ||
      dirname(row.art_1024) !== dirname(row.art_2048)) {
    throw Error('Inconsistent artwork pair for ' + key + ' ' + row.version);
  }
  const master = readPng(row.art_2048, 2048);
  if (idle && !master.equals(readFileSync(shot + '/keys/K13.png'))) {
    throw Error('K13 frame slot differs from idle A v004');
  }
  return readPng(row.art_1024, 1024);
}

const selected = readSelection(selection);
const baseline = readSelection(previous);
const frames = keys.map((key, i) => {
  if (!revised.has(key)) {
    const current = selected.get(key);
    const prior = baseline.get(key);
    if (!current || !prior || ['tick', 'version', 'art_1024', 'art_2048'].some(k => current[k] !== prior[k])) {
      throw Error('The two S4 cuts must share ' + key);
    }
  }
  return loadFrame(selected, i, 'v002');
});

const hold = (i, n) => Array(n).fill(i);
const slow = cut => cut.flatMap(i => [i, i]);
// Include K09 as the lead-in to S4. Tick 19 is the second exposure of K13.
const run = keys.flatMap((_, i) => hold(i, (ticks[i+1] ?? 20) - ticks[i]));
const normal = run.filter(i => i >= startS4);
const half = slow(normal);
const poses = ['右肩蓄力', '肩肘前送', '伸臂内旋', '斜向切入', '顺势下压',
               '沉肩随挥', '起身转肩', '垂臂回转', '自然归位', '回待机 A'];
const mint = '9FE6D8';
const ink = 'EDF3FC';
const titleFont = "fontfile='C\\:/Windows/Fonts/msyhbd.ttc'";

// Both review cuts use four two-second passes and five one-second holds.
// Padding is for inspection only. The three independent clips keep the exact timing.
function presentation(comparing) {
  const sequence = [];
  const labels = [];
  const active = keys.map(() => []);
  const firstKey = comparing ? startS4 : 0;
  const width = comparing ? 2048 : 1408;
  const height = comparing ? 896 : 792;

  function title(text, x, y, size, color, when) {
    const enable = when ? `:enable='${when}'` : '';
    labels.push(`drawtext=${titleFont}:text='${text}':x=${x}:y=${y}:fontsize=${size}:fontcolor=0x${color}${enable}`);
  }

  function chapter(text, cut) {
    const start = sequence.length;
    sequence.push(...cut);
    const when = `between(n,${start},${sequence.length-1})`;
    if (comparing) title(text, '(w-tw)/2', 18, 26, ink, when);
    else title(text, 'w-tw-34', 34, 23, mint, when);
    for (let i = firstKey; i < keys.length; ++i) {
      const first = cut.indexOf(i);
      if (first >= 0) active[i].push(`between(n,${start+first},${start+cut.lastIndexOf(i)})`);
    }
  }

  if (comparing) {
    labels.push('drawbox=x=0:y=0:w=iw:h=64:color=0x101827:t=fill');
    title('v001    /    初版', '512-tw/2', 18, 27, 'FFDA9E');
    title('v002    /    本版', '1536-tw/2', 18, 27, mint);
  } else {
    title('ASTRA   /   S4', 34, 32, 23, mint);
    title('单手斜劈', 34, 70, 27, ink);
  }
  const timed = comparing ? normal : run;
  for (const [name, cut] of [['常速', timed], ['半速', slow(timed)]]) {
    for (let pass = 1; pass <= 2; ++pass) {
      chapter(`${name}    ${pass} / 2`, [...hold(firstKey, 18), ...cut, ...hold(keys.length-1, 30-cut.length)]);
    }
  }
  chapter('逐张检查', keys.slice(startS4).flatMap((_, i) => hold(startS4+i, 24)));

  const top = comparing ? 832 : 716;
  const bar = comparing ? 288 : 132;
  labels.push(`drawbox=x=0:y=${top}:w=iw:h=${height-top}:color=0x101827:t=fill`);
  for (let i = firstKey; i < keys.length; ++i) {
    const x = Math.round(width*(i-firstKey+0.5)/(keys.length-firstKey));
    const when = active[i].join('+');
    const box = `drawbox=x=${x-bar/2}:y=${top}:w=${bar}`;
    labels.push(`${box}:h=${height-top}:color=0x264653:t=fill:enable='${when}'`);
    labels.push(`${box}:h=5:color=0x${mint}:t=fill:enable='${when}'`);
    const number = keys[i].replace('K','0');
    if (comparing) {
      title(number, x+'-tw/2', top+17, 30, mint);
    } else {
      title(number, x+'-tw/2', top+13, 21, mint);
      title(poses[i], x+'-tw/2', top+41, 20, ink);
    }
  }
  return { width, height, sequence, labels };
}

function execute(program, args, input) {
  const result = spawnSync(program, args, { input, maxBuffer: 32 << 20 });
  if (result.error || result.status) throw result.error || Error(result.stderr.toString());
  return result.stdout;
}

// Pair each original RGBA drawing only once. Both sides always receive the same
// exposure, without inheriting compression or frame padding from an earlier MP4.
function pairFrames() {
  const pairs = [];
  for (let i = startS4; i < keys.length; ++i) {
    const key = keys[i];
    if (revised.has(key)) loadFrame(baseline, i, 'v001');
    pairs[i] = execute('ffmpeg', ['-v', 'error', '-nostdin',
      '-i', baseline.get(key).art_1024, '-i', selected.get(key).art_1024,
      '-filter_complex', '[0:v][1:v]hstack=inputs=2,format=rgba', '-frames:v', '1',
      '-c:v', 'png', '-f', 'image2pipe', 'pipe:1']);
  }
  return pairs;
}

const clips = {
  normal: { sequence: normal },
  half: { sequence: half },
  run: { sequence: run },
  review: presentation(false),
  compare: presentation(true),
};
for (const name of Object.keys(clips)) {
  const dest = `${output}/${name}.mp4`;
  if (existsSync(dest)) throw Error('Keep the existing preview, choose a new version: ' + dest);
}
const pairs = pairFrames();
mkdirSync(output, { recursive: true });
for (const [name, clip] of Object.entries(clips)) {
  const dest = `${output}/${name}.mp4`;
  const { width = 1024, height = 768, sequence, labels = [] } = clip;
  const source = name === 'compare' ? pairs : frames;
  const filter = [
    `color=c=0x293247:s=${width}x${height}:r=24,format=rgb24[bg];[bg][0:v]overlay=x=(W-w)/2:y=(H-h)/2:format=rgb:shortest=1`,
    ...labels,
    'setsar=1,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  ];
  execute('ffmpeg', ['-v', 'error', '-n', '-nostdin', '-f', 'image2pipe', '-framerate', '24',
    '-c:v', 'png', '-i', 'pipe:0', '-filter_complex', filter.join(','), '-an',
    '-c:v', 'libx264', '-crf', '9', '-threads', '4', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', dest],
    Buffer.concat(sequence.map(i => source[i])));
  const { streams } = JSON.parse(execute('ffprobe', ['-v', 'error', '-count_frames',
    '-show_entries', 'stream=codec_type,width,height,avg_frame_rate,nb_read_frames,duration',
    '-of', 'json', dest]));
  const v = streams[0];
  if (streams.length !== 1 || v.codec_type !== 'video' || v.width !== width ||
      v.height !== height || v.avg_frame_rate !== '24/1' || Number(v.nb_read_frames) !== sequence.length ||
      Math.abs(Number(v.duration) - sequence.length/24) > 0.000001) {
    throw Error('Unexpected render: ' + JSON.stringify(streams));
  }
  console.log(dest, width+'x'+height, v.nb_read_frames+' frames', v.duration+' s');
}
