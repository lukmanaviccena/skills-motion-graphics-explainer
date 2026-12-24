import argparse
import json
import math
import subprocess
from fractions import Fraction
from pathlib import Path


def probe(path, count=False):
    cmd = ['ffprobe', '-v', 'error', '-threads', '1', '-show_streams', '-of', 'json']
    if count:
        cmd.append('-count_frames')
    return json.loads(subprocess.check_output([*cmd, path.resolve()]))['streams']


def faststart(path):
    with path.open('rb') as f:
        while len(header := f.read(8)) == 8:
            size = int.from_bytes(header[:4], 'big')
            if header[4:] in (b'moov', b'mdat'):
                return header[4:] == b'moov'
            if size == 1:
                size = int.from_bytes(f.read(8), 'big') - 8
            if size < 8 or size > path.stat().st_size:
                break
            f.seek(size - 8, 1)
    return False


def inspect(path, size, fps, frames, preserve, folder, silent=False, excerpt=False):
    streams = probe(path, True)
    expected = ['video'] if silent else ['video', 'audio']
    if [s['codec_type'] for s in streams] != expected:
        raise SystemExit(f'{path}: stream harus {expected}')
    video = streams[0]
    drift = 0 if silent else abs(float(video['duration']) - float(streams[1]['duration']))
    checks = {
        'video': video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p',
        'bt709': all(video.get(k) == 'bt709' for k in ('color_space', 'color_transfer', 'color_primaries')),
        'size': f"{video['width']}x{video['height']}" == size,
        'fps': Fraction(video['avg_frame_rate']) == fps,
        'frames': int(video['nb_read_frames']) == frames,
        'audio': silent or (streams[1]['codec_name'] == 'aac' and streams[1]['sample_rate'] == '48000' and streams[1]['channels'] == 2),
        'sync': drift <= 1 / fps + 1e-6 and all(abs(float(s['start_time'])) <= 1 / fps and abs(float(s['duration']) * fps - frames) <= 1.0001 for s in streams),
        'faststart': faststart(path),
    }
    ff = ['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-xerror', '-threads', '1', '-filter_threads', '1', '-i', path.resolve()]
    log = subprocess.run([*ff, '-vf', 'scale=320:-2,freezedetect=n=-50dB:d=3,blackdetect=d=0.25:pix_th=0.06',
                          *([] if silent else ['-af', 'loudnorm=I=-14:TP=-1.5:print_format=json']), '-f', 'null', '-'],
                         stderr=subprocess.PIPE, text=True, errors='replace', check=True).stderr
    events = [s.strip() for s in log.splitlines() if 'lavfi.freezedetect.' in s or 'black_start:' in s]
    loud = {'input_i': None, 'input_tp': None}
    digest = None
    if not silent:
        loud = json.loads(log[log.rindex('{'):log.rindex('}') + 1])
        level, peak = float(loud['input_i']), float(loud['input_tp'])
        checks['audible'] = excerpt or math.isfinite(level) and level > -65 and math.isfinite(peak)
        checks['loudness'] = excerpt or preserve or (abs(level + 14) <= 1 and peak <= -1.5)
        digest = subprocess.check_output([*ff, '-v', 'error', '-map', '0:a:0', '-c', 'copy', '-f', 'hash', '-']).decode().strip()
    if folder:
        step = max(1, frames // 12)
        subprocess.run([*ff, '-v', 'error', '-n', '-vf', f'select=not(mod(n\\,{step})),scale=240:-2,tile=4x3',
                        '-frames:v', '1', '-threads', '1', folder / (path.stem + '.jpg')], check=True)
    return dict(file=path.name, bytes=path.stat().st_size, size=size, frames=int(video['nb_read_frames']), fps=fps,
                drift=drift, lufs=loud['input_i'], dBTP=loud['input_tp'], audio=digest, review=events,
                errors=[k for k, ok in checks.items() if not ok])


def main():
    p = argparse.ArgumentParser()
    p.add_argument('files', nargs='+', type=Path)
    p.add_argument('--size', default='1920x1080')
    p.add_argument('--seconds', required=True, type=Fraction)
    p.add_argument('--fps', type=int, default=30)
    mode = p.add_mutually_exclusive_group()
    for flag in ('--preserve', '--visual-only', '--excerpt'):
        mode.add_argument(flag, action='store_true')
    p.add_argument('--report', type=Path)
    a = p.parse_args()
    frames = int(a.seconds * a.fps + Fraction(1, 2))
    if not 1 <= a.fps <= 30 or frames < 1:
        p.error('Durasi atau FPS salah')
    if a.report:
        a.report.mkdir(parents=True)
    rows = []
    for path in a.files:
        row = inspect(path, a.size, a.fps, frames, a.preserve, a.report, a.visual_only, a.excerpt)
        if rows and rows[0]['audio'] != row['audio']:
            row['errors'].append('audio compare')
        print(json.dumps(row))
        rows.append(row)
    if a.report:
        (a.report / 'qa.json').write_text(json.dumps(rows, indent=2), encoding='utf8')
        lines = ['# Pemeriksaan video', 'Visual tanpa audio.' if a.visual_only else 'Potongan preview, bukan QA level master.' if a.excerpt else 'Level master dipertahankan.' if a.preserve else 'Target -14 ±1 LUFS, maksimum -1,5 dBTP.']
        for r in rows:
            lines.extend(['', '## ' + r['file'], f"{r['size']}, {r['frames']} frame, {r['fps']} fps, {r['bytes']} byte." + ('' if a.visual_only else f" Selisih {r['drift']:.4f} s. {r['lufs']} LUFS, {r['dBTP']} dBTP."),
                          'Gagal: ' + (', '.join(r['errors']) or 'tidak ada'), *['- Tinjau: ' + s for s in r['review']]])
        (a.report / 'qa.md').write_text('\n'.join(lines) + '\n', encoding='utf8')
    if any(r['errors'] for r in rows):
        raise SystemExit('QA gagal. Lihat errors.')


if __name__ == '__main__':
    main()
