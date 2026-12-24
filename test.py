import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path

from check import faststart
from render import fingerprint, settings, window

assert window('preview', [120, 130], 24, 5760) == (2880, 3120)
assert window('still', [2.5], 24, 5760) == (60, 61)
for action, times in [('render', [0, 5]), ('preview', [2, 1]), ('preview', [0, 241]), ('still', [240])]:
    try:
        window(action, times, 24, 5760)
    except SystemExit:
        continue
    raise AssertionError(times)

root = Path(__file__).resolve().parent
manifest = (root / 'ASET.md').read_text(encoding='utf8')
for file in (root / 'vertical/public/sfx').iterdir():
    assert f'vertical/public/sfx/{file.name} | {hashlib.sha256(file.read_bytes()).hexdigest()}' in manifest, file
for name in ('project.sh', 'render.sh'):
    subprocess.run(['bash', '-n', root / name], check=True)
for block in re.findall(r'```bash\n(.*?)```', (root / 'SKILL.md').read_text(encoding='utf8'), re.S):
    subprocess.run(['bash', '-n'], input=block.encode(), check=True)

config = dict(slug='uji', engine='compare', width=1280, height=720, format='landscape', duration=240,
              fps=24, segmentSeconds=30, workers=1, normalize=True, language='id', revision='r01')
for duration, fps, count in [(15, 30, 450), (240, 24, 5760), (601.25, 24, 14430)]:
    *_, frames, step = settings(dict(config, duration=duration, fps=fps))
    assert frames == count and step == 30 * fps
    assert sum(min(step, frames - i) for i in range(0, frames, step)) == frames
for invalid in [dict(duration=0), dict(fps=31), dict(fps=23), dict(workers=2), dict(revision='../'), dict(segmentSeconds=0), dict(width=720)]:
    try:
        settings(config | invalid)
    except SystemExit:
        continue
    raise AssertionError(invalid)

with tempfile.TemporaryDirectory() as temp:
    src = Path(temp)
    p = src / 'movie.mp4'
    p.write_bytes(b'\0\0\0\x08ftyp\0\0\0\x08moov')
    assert faststart(p)
    key = fingerprint(src, config)
    assert key != fingerprint(src, config | dict(fps=30))
    p.write_bytes(b'\0\0\0\x08mdat\0\0\0\x08moov')
    assert not faststart(p) and key != fingerprint(src, config)

sample = json.loads((root / 'template/remotion/timing.json').read_text(encoding='utf8'))
assert all(0 <= t < 60 for row in sample['lines'] for t, _ in row)
print('OK: shell, konfigurasi, rentang frame, FastStart, cache, timing')
