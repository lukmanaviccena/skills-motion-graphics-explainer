import hashlib
import json
import re
import subprocess
import tempfile
import wave
from speech import samples
from pathlib import Path

from check import faststart
from render import checkpoint, child_rss, resources, fingerprint, remotion_bundle, settings, window, visual
from unittest.mock import patch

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
    with patch('render.sys.platform', 'linux'), patch.dict('sys.modules', resource=None), patch('render.memory_sample', side_effect=PermissionError):
        assert child_rss() is None and resources() is None
    part, stamp = src/'segment.mp4', src/'segment.sha256'
    assert not checkpoint(part, stamp)
    part.write_bytes(b'keep')
    for bad in (None, b'broken'):
        if bad:
            stamp.write_bytes(bad)
        try:
            checkpoint(part, stamp)
        except SystemExit as exc:
            assert 'checkpoint rusak' in str(exc) and part.read_bytes() == b'keep'
        else:
            raise AssertionError('Checkpoint tidak lengkap atau berubah')
    stamp.write_text(hashlib.sha256(b'keep').hexdigest())
    assert checkpoint(part, stamp)
    source = src / 'remotion'
    source.mkdir()
    key = fingerprint(source, config)
    cache = src / ('bundle-' + key)
    cache.mkdir()
    (cache/'index.html').write_text('demo')
    cache.with_suffix('.sha256').write_text(fingerprint(cache, key))
    assert remotion_bundle(source, src, config) == (cache, True)
    (cache/'index.html').write_text('changed')
    try:
        remotion_bundle(source, src, config)
    except SystemExit as exc:
        assert 'cache bundle rusak' in str(exc)
    else:
        raise AssertionError('Bundle berubah harus ditolak')
    stage = src / 'hf'
    with patch.dict('os.environ', P=str(src)), patch('render.run') as run:
        visual('hyperframes', root/'template/hyperframes', src, src/'part.mp4', 1280, 720, 24, 1440, 720, 1440)
        cmd = run.call_args.args[0]
        assert cmd[cmd.index('--start')+1] == 30 and cmd[cmd.index('--end')+1] == 60
        html = (stage/'index.html').read_text(encoding='utf8')
        assert html.count('data-duration="60.0"') == 3 and '%%' not in html
        assert (stage/'film.js').read_bytes() == (root/'template/hyperframes/film.js').read_bytes()
        subprocess.run(['node', '--check', stage/'film.js'], check=True)
    voice = src / 'test.wav'
    with wave.open(str(voice), 'wb') as wav:
        wav.setparams((2, 2, 48000, 0, 'NONE', ''))
        wav.writeframes(bytes(4800 * 4))
    pcm = samples(voice)
    assert pcm.shape == (1600,) and pcm.dtype.name == 'float32' and not pcm.any()
    p = src / 'movie.mp4'
    p.write_bytes(b'\0\0\0\x08ftyp\0\0\0\x08moov')
    assert faststart(p)
    key = fingerprint(src, config)
    assert key != fingerprint(src, config | dict(fps=30))
    p.write_bytes(b'\0\0\0\x08mdat\0\0\0\x08moov')
    assert not faststart(p) and key != fingerprint(src, config)

sample = json.loads((root / 'template/remotion/timing.json').read_text(encoding='utf8'))
assert len(sample['lines']) == 40 and all(2 <= len(row) <= 5 for row in sample['lines'])
words = [t for row in sample['lines'] for t, _ in row]
assert len(words) == 148 and words == sorted(words) and 0 <= words[0] < words[-1] < 60
assert sample['demo'][1] + sample['demoDur'] <= sample['cues']['59.84'] == 52.625
assert not any(d <= t < d + sample['demoDur'] for d in sample['demo'] for t in words)
subprocess.run(['node', '--check', root / 'template/canvas/render.mjs'], check=True)
subprocess.run(['node', '-e', """
const vm=require('node:vm'), assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(process.argv[1],'utf8');
const data={demo:[48.179,51.508],demoDur:1.479,cues:{56:49.748,59.84:54.334},lines:[]};
const ctx={measureText:()=>({width:100})}, labels=[];
const scope={data,ctx,lime:1,paper:2,txt:s=>labels.push(s)};
vm.runInNewContext(source+'; subtitles(49.6);subtitles(49.7);subtitles(52.95);',scope);
assert.deepEqual(labels,[]);
data.lines=[[[53,'Lanjut']]];
vm.runInNewContext('subtitles(53.1)',scope);
assert.deepEqual(labels,['Lanjut']);
assert.equal(vm.runInNewContext('starts[10]',scope),54.334);
assert.equal(vm.runInNewContext('switchAt',scope),49.748);
data.demoDur=2;
assert.throws(()=>vm.runInNewContext(source,{data}),/demoDur/);
""", root / 'template/canvas/scenes.js'], check=True)
subprocess.run(['node', '-e', """
const vm=require('node:vm'), assert=require('node:assert/strict'), fs=require('node:fs');
const src=fs.readFileSync(process.argv[1], 'utf8');
const timing=src.slice(src.indexOf('const demoDur'), src.indexOf('const clamp'));
const data=JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const read=()=>vm.runInNewContext(timing+'; A', {data});
assert.equal(read().switchAt, 49.56);
data.cues[45.96]=39.5;
assert.equal(read().slider, 39.5);
data.cues[47.06]=39;
assert.throws(read, /urutan/);
data.cues[47.06]=40.474;
data.cues[56]=51.5;
assert.throws(read, /demoDur/);
""", root / 'template/remotion/index.jsx', root / 'template/remotion/timing.json'], check=True)
print('OK: PCM Whisper, demo Canvas/Remotion, shell, konfigurasi, rentang frame, FastStart, cache, timing')
