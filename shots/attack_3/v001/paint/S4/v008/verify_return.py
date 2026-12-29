"""Verify both halves of the 0052–0071 comparison against independent PNGs."""
from check import cv, np, subprocess, json, here, review, composite, decode, rows, doc, save
from seam import VERSIONS, png

def audit():
    assert here.name == doc.name == 'v008' and review.name == 's04_t01_v006'
    src = str(review / 'return.mp4')
    streams = json.loads(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', src]))['streams']
    assert len(streams) == 1
    meta = streams[0]
    assert (meta['width'], meta['height']) == (1920, 734)
    assert meta['avg_frame_rate'] == '6/1' and int(meta['nb_frames']) == 20
    rgb = subprocess.check_output([
        'ffmpeg', '-nostdin', '-loglevel', 'error', '-i', src,
        '-vf', 'scale=960:367:in_color_matrix=bt709:flags=area',
        '-fps_mode', 'passthrough', '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'])
    seq = np.frombuffer(rgb, np.uint8).reshape(20, 367, 960, 3)
    out = []
    roi = np.s_[50:355, 53:395]
    for side, v in enumerate(VERSIONS):
        target = []
        for n in range(52, 72):
            crop = decode(png(v, n).read_bytes())[156:1428, 156:1820]
            target.append(cv.resize(composite(crop), (480, 367), interpolation=cv.INTER_AREA)[roi])
        for j, actual in enumerate(seq[:, :, side*480:(side+1)*480]):
            region = actual[roi]
            diffs = [cv.norm(region, w, cv.NORM_L1) / region.size for w in target]
            best = int(np.argmin(diffs))
            assert diffs[j] - diffs[best] < .018, (v, j+52, best+52, diffs[j], diffs[best])
            out.append(dict(version=v, index=j, expected=j+52, closest=best+52, mae=round(float(diffs[j]), 5)))
    seam = rows(doc / 'seam.csv')
    for w in (1024, 2048):
        tail = [r for r in seam if int(r['width']) == w and int(r['frame']) >= 53]
        assert [int(r['frame']) for r in tail] == list(range(53, 72))
        for key in ('v007_rgb_mae', 'rgb_mae'):
            assert 0 < float(tail[-1][key]) < float(tail[0][key]), (w, key)
    save('return.csv', out)
    print('20 x 2 frames verified, nearest matches', sum(r['closest'] == r['expected'] for r in out))

if __name__ == '__main__':
    audit()
