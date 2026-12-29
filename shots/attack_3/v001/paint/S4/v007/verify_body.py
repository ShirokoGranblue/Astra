"""Verify every frame of the v006/v007 upper-body comparison against the PNGs."""
from check import cv, np, subprocess, json, here, review, composite, decode, doc, save
from seam import VERSIONS, png, track

def body():
    assert here.name == doc.name == 'v007' and review.name == 's04_t01_v005'
    f = str(review / 'body.mp4')
    streams = json.loads(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', f]))['streams']
    assert len(streams) == 1
    meta = streams[0]
    assert (meta['width'], meta['height']) == (1920, 840)
    assert meta['avg_frame_rate'] == '12/1' and int(meta['nb_frames']) == 72
    assert abs(float(meta['duration']) - 6) < 1e-5
    # body.mjs crops 720:630:560:334 and enlarges each side to 960x840.
    # Bring both sides back to the master grid without changing the cadence.
    w, h, x, y = 720, 630, 560, 334
    stream = subprocess.check_output([
        'ffmpeg', '-nostdin', '-loglevel', 'error', '-i', f,
        '-vf', f'scale={2*w}:{h}:in_color_matrix=bt709:flags=area',
        '-fps_mode', 'passthrough', '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'])
    seq = np.frombuffer(stream, np.uint8).reshape(72, h, 2*w, 3)
    out = []
    # Keep the frame number and both version labels outside the comparison.
    roi = np.s_[82:614, 18:702]
    for side, v in enumerate(VERSIONS):
        ref = []
        for n in range(72):
            crop = decode(png(v, n).read_bytes())[y:y+h, x:x+w]
            ref.append(composite(crop))
        candidates = [r[roi] for r in ref]
        for n, actual in enumerate(seq[:, :, side*w:(side+1)*w]):
            region = actual[roi]
            diffs = [cv.norm(region, image, cv.NORM_L1) / region.size for image in candidates]
            best = int(np.argmin(diffs))
            assert diffs[n] - diffs[best] < .015, (v, n, best, diffs[n], diffs[best])
            rec = track(v, n)
            # Keep the same 2048-space window on both sides at each frame.
            # The shared collar follows the lift, so the first frames are
            # sampled on the torso as well as the last ones.
            cx, cy = (round(c) for c in rec['collar'])
            u, t = cx-x, cy-y
            im = ref[n][t-8:t+156, u-100:u+88]
            assert im.shape == (164, 188, 3), (v, n, cx, cy)
            gray = cv.cvtColor(im, cv.COLOR_BGR2GRAY)
            grad = cv.magnitude(cv.Sobel(gray, cv.CV_32F, 1, 0), cv.Sobel(gray, cv.CV_32F, 0, 1))
            def pair(k):
                return ' '.join(f'{value:.2f}' for value in rec[k])
            out.append(dict(version=v, frame=f'{n:04}', closest=best, mae=round(float(diffs[n]), 4),
                            method=rec['source'], collar=pair('collar'), jewel=pair('chest'),
                            buckle=pair('buckle'), opaque_samples=len(rec['audit']['parts']),
                            strong_edges=int((grad > 230).sum())))
    print('Correct nearest body frames', sum(int(r['frame']) == r['closest'] for r in out), 'of', len(out))
    save('body.csv', out)
    for v in VERSIONS:
        print(v, [r['strong_edges'] for r in out if r['version'] == v and int(r['frame']) >= 60])

if __name__ == '__main__':
    body()
