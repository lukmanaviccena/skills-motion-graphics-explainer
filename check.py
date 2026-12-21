import argparse
import json
import subprocess
from fractions import Fraction
from pathlib import Path

parser = argparse.ArgumentParser(description='Periksa MP4 final dan bandingkan audio jika ada beberapa versi.')
parser.add_argument('files', nargs='+', type=Path)
parser.add_argument('--size', default='1920x1080')
parser.add_argument('--fps', type=int, default=30)
parser.add_argument('--seconds', type=Fraction, required=True)
args = parser.parse_args()
if args.fps <= 0 or args.seconds <= 0:
    parser.error('Durasi dan FPS harus positif')
expected = int(args.seconds * args.fps + Fraction(1, 2))
reference = None
for path in args.files:
    file = str(path.resolve(strict=True))
    info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file]))
    video, = (s for s in info['streams'] if s['codec_type'] == 'video')
    audio, = (s for s in info['streams'] if s['codec_type'] == 'audio')
    checks = {
        'codec': (video['codec_name'], audio['codec_name']) == ('h264', 'aac'),
        'resolusi': f"{video['width']}x{video['height']}" == args.size,
        'fps': Fraction(video['avg_frame_rate']) == args.fps,
        'frame': int(video['nb_frames']) == expected,
        'durasi': all(abs(Fraction(s['duration']) - args.seconds) <= Fraction(1, args.fps) for s in (video, audio)),
    }
    for field, ok in checks.items():
        if not ok:
            raise SystemExit(f'{path}: {field} tidak sesuai brief')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', file, '-f', 'null', '-'], check=True)
    digest = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', file, '-map', '0:a:0', '-c', 'copy', '-f', 'hash', '-'])
    if reference is not None and reference != digest:
        raise SystemExit(f'{path}: audio berbeda dari versi pertama')
    reference = digest
    print(f'{path}: {expected} frame, decode OK, {digest.decode().strip()}')
