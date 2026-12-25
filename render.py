import argparse
import hashlib
import json
import math
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from fractions import Fraction
from pathlib import Path

from check import probe

ROOT = Path(__file__).resolve().parent
ENGINES = ('canvas', 'remotion', 'hyperframes')
FF = ['ffmpeg', '-hide_banner', '-nostdin', '-nostats', '-n', '-threads', '1', '-filter_threads', '1']


def require(ok, reason):
    if not ok:
        raise SystemExit(reason)


def settings(c):
    vertical = c['engine'] == 'vertical'
    require(c['engine'] in (*ENGINES, 'vertical', 'compare') and c['workers'] == 1, 'Engine atau worker tidak valid')
    require(re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', c['slug']) and re.fullmatch('r[0-9]+', c['revision']), 'Slug atau revisi salah')
    require(c['format'] == ('vertical' if vertical else 'landscape'), 'Format tidak sesuai mode')
    require(type(c['normalize']) is bool and re.fullmatch(r'[a-z]{2,3}(-[A-Za-z]{2,4})?', c['language']), 'Periksa normalize dan language')
    w, h, fps, step = (c[k] for k in ('width', 'height', 'fps', 'segmentSeconds'))
    require(all(type(i) is int for i in (w, h, fps, step)) and 1 <= fps <= 30 and 1 <= step <= 60, 'FPS 1–30, segmen 1–60 detik')
    require(((h, w) if vertical else (w, h)) in [(1280, 720), (1920, 1080)], 'Gunakan 720p atau 1080p')
    if c['engine'] in ('hyperframes', 'compare'):
        require(fps in (24, 25, 30), 'HyperFrames: gunakan 24, 25 atau 30 fps')
    require(type(c['duration']) in (int, float) and 0 < c['duration'] < math.inf, 'Durasi tidak valid')
    frames = math.floor(c['duration'] * fps + .5)
    require(frames > 0, 'Durasi kurang dari satu frame')
    return w, h, fps, frames, step * fps


def resources():
    require(shutil.disk_usage(ROOT).free >= 5 * 1024**3, 'Disk tersisa kurang dari 5 GiB')
    if not Path('/proc/meminfo').exists():
        return None
    mem = {k: int(v) // 1024 for k, v in re.findall(r'^(\w+):\s+(\d+)', Path('/proc/meminfo').read_text(), re.M)}
    available = mem['MemAvailable']
    require(not mem['SwapTotal'] or mem['SwapFree'] >= 150, 'Swap tersisa kurang dari 150 MiB')
    base = Path('/sys/fs/cgroup')
    if (base / 'memory.swap.max').exists():
        limit = (base / 'memory.swap.max').read_text().strip()
        if limit.isdigit() and int(limit):
            require(int(limit) - int((base / 'memory.swap.current').read_text()) >= 150 * 1024**2, 'Swap cgroup kurang dari 150 MiB')
    for limit, used in [('memory.max', 'memory.current'), ('memory/memory.limit_in_bytes', 'memory/memory.usage_in_bytes')]:
        if (base / limit).exists():
            cap = (base / limit).read_text().strip()
            if cap.isdigit():
                available = min(available, (int(cap) - int((base / used).read_text())) // 1024**2)
    require(available >= 100, 'RAM kritis, pekerjaan dihentikan')
    return available


def digest(path):
    with path.open('rb') as f:
        h = hashlib.sha256()
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
        return h.hexdigest()


def fingerprint(src, profile):
    key = hashlib.sha256(json.dumps(profile, sort_keys=True).encode())
    for folder, dirs, files in os.walk(src):
        dirs[:] = sorted(set(dirs) - {'node_modules', '.cache', '.hyperframes', '.git'})
        for name in sorted(files):
            path = Path(folder) / name
            key.update(str(path.relative_to(src)).encode() + b'\0' + digest(path).encode())
    return key.hexdigest()


def segment_ok(path, width, height, fps, count):
    streams = probe(path, True)
    v = streams[0]
    return (len(streams) == 1 and v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p' and
            (v['width'], v['height']) == (width, height) and Fraction(v['avg_frame_rate']) == fps and
            int(v['nb_read_frames']) == count and abs(float(v['duration']) * fps - count) < .05)


def wait_ram():
    start = time.monotonic()
    time.sleep(30)
    stats['waitSeconds'] += time.monotonic() - start

def run(cmd, cwd=ROOT, log=None):
    for retry in range(4):
        ram = resources()
        if ram is None:
            break
        stats['minMiB'] = min(stats['minMiB'], ram)
        if ram >= stats['thresholdMiB']:
            break
        require(retry < 3, f"RAM efektif {ram} MiB, perlu {stats['thresholdMiB']} MiB. Tunda dan lanjutkan dari checkpoint nanti.")
        wait_ram()
    with subprocess.Popen(list(map(str, cmd)), cwd=cwd, stderr=log, start_new_session=os.name == 'posix') as proc:
        try:
            while proc.poll() is None:
                try:
                    proc.wait(timeout=1)
                except subprocess.TimeoutExpired:
                    ram = resources()
                    if ram is not None:
                        stats['minMiB'] = min(stats['minMiB'], ram)
            require(proc.returncode == 0, f'{cmd[0]} gagal ({proc.returncode})')
        except BaseException:
            if proc.poll() is None:
                if os.name == 'posix':
                    os.killpg(proc.pid, signal.SIGKILL)
                else:
                    proc.kill()
            raise


def prepare(src, engine, frames, fps):
    if engine != 'vertical':
        data = json.loads(Path('assets/timing.json').read_text(encoding='utf8'))
        times = [at for row in data['lines'] for at, word in row]
        require(times == sorted(times) and all(0 <= t < frames / fps for t in times), 'Periksa assets/timing.json: waktu caption di luar durasi atau tidak urut')
        if engine == 'remotion':
            shutil.copyfile('assets/timing.json', src / 'timing.json')
        else:
            (src / 'timing.js').write_text('const data=' + json.dumps(data, allow_nan=False) + ';', encoding='utf8')
    if engine in ('remotion', 'vertical'):
        dest = src / 'src' if engine == 'vertical' else src
        (dest / 'settings.json').write_text(json.dumps(dict(frames=frames, fps=fps)))


def remotion_bundle(src, work, profile):
    key = fingerprint(src, profile)
    folder = work / ('bundle-' + key)
    stamp = folder.with_suffix('.sha256')
    if folder.exists():
        require(not folder.is_symlink() and (folder / 'index.html').is_file() and stamp.is_file() and
                fingerprint(folder, key) == stamp.read_text(), f'Arsipkan cache bundle rusak beserta .sha256: {folder}')
        return folder, True
    with tempfile.TemporaryDirectory(dir=work) as stage:
        output = Path(stage) / 'bundle'
        run(['node', '-e', """
const fromCLI = require('node:module').createRequire(require.resolve('@remotion/cli'));
const {bundle} = fromCLI('@remotion/bundler');
bundle({entryPoint:require('node:path').resolve('index.jsx'),outDir:process.argv[1],enableCaching:false})
  .catch(err=>{console.error(err);process.exitCode=1});
""", output], src)
        require((output / 'index.html').is_file() and fingerprint(src, profile) == key, 'Periksa bundle atau perubahan source')
        stamp.write_text(fingerprint(output, key))
        output.rename(folder)
    return folder, False

def visual(engine, src, tmp, out, w, h, fps, frames, start, end, bundle=None):
    if engine == 'canvas':
        run(['node', 'render.mjs', w, h, fps, frames, start, end, out], src)
    elif engine == 'hyperframes':
        stage = tmp / 'hf'
        shutil.copytree(src, stage)
        index = stage / 'index.html'
        html = index.read_text(encoding='utf8')
        html = html.replace('%%CLIP%%', str(frames / fps))
        for name, value in [('WIDTH', w), ('HEIGHT', h), ('SCALE', w / 1920), ('SECONDS', frames / fps)]:
            html = html.replace('%%' + name + '%%', str(value))
        index.write_text(html, encoding='utf8')
        cli = Path(os.environ['P']) / 'tools/hf/node_modules/.bin/hyperframes'
        command = ['node', cli.parent.parent / 'hyperframes/bin/hyperframes.mjs'] if os.name == 'nt' else [cli]
        run([*command, 'render', stage, '--start', start / fps, '--end', end / fps, '--workers', 1,
             '--fps', fps, '--low-memory-mode', '--no-browser-gpu', '--output', out])
    else:
        vertical = engine == 'vertical'
        entry = ['src/index.ts', 'TutorialExplainer'] if vertical else [bundle, 'Studio']
        cli = ['node', src / 'node_modules/@remotion/cli/remotion-cli.js'] if os.name == 'nt' else [src / 'node_modules/.bin/remotion']
        run([*cli, 'render', *entry, out,
             '--concurrency=1', '--gl=swangle', '--codec=h264', '--muted', '--color-space=bt709', '--x264-preset=veryfast',
             '--crf=17', f'--scale={max(w, h) / 1920}', f'--frames={start}-{end - 1}',
             '--browser-executable=' + os.environ['REMOTION_BROWSER_PATH']], src)


def audio(master, target, normalize):
    cmd = [*FF, '-i', master, '-vn']
    if normalize:
        af = 'aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=11'
        with tempfile.TemporaryFile() as log:
            run([*cmd, '-af', af + ':print_format=json', '-f', 'null', '-'], log=log)
            log.seek(0)
            raw = log.read().decode(errors='replace')
        measured = json.loads(raw[raw.rindex('{'):raw.rindex('}') + 1])
        require(all(math.isfinite(float(measured[k])) for k in ('input_i','input_tp','target_offset')), 'Master senyap atau terlalu pendek')
        af += ':linear=true:offset=' + measured['target_offset']
        for key in ('i', 'tp', 'lra', 'thresh'):
            af += f':measured_{key}=' + measured['input_' + key]
        cmd += ['-af', af]
    run([*cmd, '-v', 'error', '-ar', 48000, '-ac', 2, '-c:a', 'aac', '-b:a', '192k', target])


def window(action, times, fps, frames):
    if action == 'still':
        require(len(times) == 1 and 0 <= times[0] < frames / fps, 'Gunakan still DETIK dalam timeline')
        start = min(frames - 1, math.floor(times[0] * fps + 1e-9))
        return start, start + 1
    if not times:
        return 0, frames
    require(action == 'preview' and len(times) == 2 and 0 <= times[0] < times[1] <= frames / fps + 1e-6,
            'Gunakan preview AWAL AKHIR dalam detik, akhir eksklusif')
    start, end = (math.floor(t * fps + .5) for t in times)
    require(end - start >= fps, 'Preview parsial minimal satu detik')
    return start, end


def main():
    os.chdir(ROOT)
    p = argparse.ArgumentParser()
    p.add_argument('action', choices=['preview', 'render', 'check', 'still'])
    p.add_argument('times', nargs='*', type=float)
    a = p.parse_args()
    c = json.loads(Path('project.json').read_text(encoding='utf8'))
    w, h, fps, frames, step = settings(c)
    engines = ENGINES if c['engine'] == 'compare' else [c['engine']]
    first, stop = window(a.action, a.times, fps, frames)
    count = stop - first
    still = a.action == 'still'
    preview = still or a.action == 'preview'
    silent = c.get('audio', 'master') == 'none'
    require(c.get('audio', 'master') in ('master', 'none'), 'audio: master atau none')
    if preview:
        w, h = (640, 360) if w > h else (360, 640)
    out = ROOT / ('previews' if preview else 'exports') / c['revision']
    if a.times:
        out /= f'{a.action}-{first}-{stop}'
    out.mkdir(parents=True, exist_ok=True)
    files = [out / (e + ('.png' if still else '.mp4')) for e in engines]
    if a.action != 'check':
        require(not any(f.exists() for f in files), 'Ekspor sudah ada. Naikkan revision atau pilih check.')
    start_time = time.monotonic()
    ram = resources()
    stats.update(waitSeconds=0, initialMiB=ram, minMiB=ram, engines={}, thresholdMiB=512 if preview else 1024)
    if preview and ram is not None and ram < 1024:
        for _ in range(3):
            wait_ram()
            ram = resources()
            stats['minMiB'] = min(stats['minMiB'], ram)
            if ram >= 1024:
                break
        require(ram >= 1024 or (count <= 10 * fps and len(engines) == 1), 'RAM rendah. Uji satu engine maksimal 10 detik.')
    report = out / time.strftime('qa-%Y%m%d-%H%M%S')
    qa = [sys.executable, 'check.py', '--size', f'{w}x{h}', '--seconds', f'{count}/{fps}', '--fps', fps, '--report', report]
    if silent:
        qa.append('--visual-only')
    elif a.times:
        qa.append('--excerpt')
    elif not c['normalize']:
        qa.append('--preserve')
    if a.action == 'check':
        run([*qa, *files])
        return
    master = ROOT / 'assets/master.wav'
    if not silent and not still:
        require(master.is_file(), 'Sediakan assets/master.wav atau pilih audio: none')
        stats['masterSHA256'] = digest(master)
        stats['normalize'] = c['normalize'] and not a.times
        streams = probe(master)
        require(len(streams) == 1 and streams[0]['codec_type'] == 'audio' and abs(float(streams[0]['duration']) * fps - frames) <= 1.0001, 'Sesuaikan durasi master.wav dan project.json (maksimal satu frame)')
    work = ROOT / 'work'
    work.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=work) as td:
        temp = Path(td)
        staged = [temp / f.name for f in files]
        lists = []
        for engine in engines:
            src = ROOT / 'src' / engine
            prepare(src, engine, frames, fps)
            browser = os.environ['HYPERFRAMES_BROWSER_PATH' if engine == 'hyperframes' else 'REMOTION_BROWSER_PATH']
            runtime = Path(os.environ['P'])
            locks = [runtime / d / 'package-lock.json' for d in ('templates/remotion', 'tools/hf')]
            profile = [w, h, fps, frames, step, digest(Path(__file__)), digest(Path(browser)),
                       [digest(p) for p in locks if p.exists()], c.get('runtimeVersion'), c['language']]
            cache = work / engine / fingerprint(src, profile)
            cache.mkdir(parents=True, exist_ok=True)
            listing = temp / (engine + '.txt')
            lists.append(listing)
            began = time.monotonic()
            waited = stats['waitSeconds']
            rendered = 0
            bundle = reused_bundle = None
            bundle_seconds = visual_seconds = 0
            with listing.open('w', encoding='utf8') as f:
                for start in range(first, stop, step):
                    end = min(stop, start + step)
                    path = cache / f'{start}-{end}.mp4'
                    stamp = path.with_suffix('.sha256')
                    if not (stamp.exists() and path.exists() and digest(path) == stamp.read_text()):
                        with tempfile.TemporaryDirectory(dir=work) as part:
                            tmp = Path(part)
                            video = tmp / 'part.mp4'
                            print(engine, start, end, flush=True)
                            if engine == 'remotion' and bundle is None:
                                clock = time.monotonic() - stats['waitSeconds']
                                bundle, reused_bundle = remotion_bundle(src, work, profile[2:4] + profile[5:])
                                bundle_seconds = time.monotonic() - stats['waitSeconds'] - clock
                            clock = time.monotonic() - stats['waitSeconds']
                            visual(engine, src, tmp, video, w, h, fps, frames, start, end, bundle)
                            visual_seconds += time.monotonic() - stats['waitSeconds'] - clock
                            require(segment_ok(video, w, h, fps, end - start), f'Segmen gagal: {engine} {start}:{end}')
                            video.replace(path)
                            stamp.write_text(digest(path))
                            rendered += end - start
                    f.write(f"file '../{path.relative_to(work).as_posix()}'\n")
            elapsed = time.monotonic() - began
            wait = stats['waitSeconds'] - waited
            stats['engines'][engine] = dict(rendered=rendered, reused=count - rendered, seconds=elapsed,
                waitSeconds=wait, visualEncodeSeconds=visual_seconds, renderFPS=rendered / (elapsed - wait) if rendered else None)
            if engine == 'remotion':
                stats['engines'][engine].update(bundleSeconds=bundle_seconds, bundleReused=reused_bundle)
        sound = temp / 'master.m4a'
        if still:
            for listing, file in zip(lists, staged):
                run([*FF, '-v', 'error', '-f', 'concat', '-safe', 0, '-i', listing, '-frames:v', 1, '-threads', 1, file])
            for file, dest in zip(staged, files):
                os.link(file, dest)
            print(out)
            return
        if not silent:
            if a.times:
                run([*FF, '-v', 'error', '-ss', first / fps, '-i', master, '-t', count / fps, '-ar', 48000, '-ac', 2, '-c:a', 'aac', '-b:a', '192k', sound])
            else:
                audio(master, sound, c['normalize'])
        mapping = ['-map', '0:v:0'] if silent else ['-i', sound, '-map', '0:v:0', '-map', '1:a:0']
        for listing, file in zip(lists, staged):
            run([*FF, '-v', 'error', '-f', 'concat', '-safe', 0, '-i', listing, *mapping,
                 '-c', 'copy', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-movflags', '+faststart', file])
        qa_start = time.monotonic() - stats['waitSeconds']
        run([*qa, *staged])
        stats['qaSeconds'] = time.monotonic() - stats['waitSeconds'] - qa_start
        stats['seconds'] = time.monotonic() - start_time
        if sys.platform == 'linux':
            import resource
            stats['maxChildRssMiB'] = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss / 1024
        (report / 'benchmark.json').write_text(json.dumps(stats, indent=2))
        with (report / 'qa.md').open('a', encoding='utf8') as md:
            print(f"\n## Benchmark\nTotal {stats['seconds']:.2f} s, termasuk tunggu RAM {stats['waitSeconds']:.2f} s. Minimum RAM tersedia: {stats['minMiB'] if stats['minMiB'] is not None else 'tidak diukur'} (MiB).", file=md)
            for name, rec in stats['engines'].items():
                speed = 'cache' if not rec['rendered'] else f"{rec['renderFPS']:.2f} fps"
                if name == 'remotion':
                    print(f"- Bundle Remotion (buat atau verifikasi): {rec['bundleSeconds']:.2f} s. Render + encode: {rec['visualEncodeSeconds']:.2f} s.", file=md)
                print(f"- {name}: {rec['seconds']:.2f} s, {speed}, {rec['reused']} frame dipakai ulang.", file=md)
        for file, dest in zip(staged, files):
            os.link(file, dest)
        print(out, stats)


if __name__ == '__main__':
    stats = {}
    if os.name == 'posix':
        import fcntl
        lock = Path(os.environ['P']) / 'projects/.motion.lock'
        with lock.open('a') as handle:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
            signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
            main()
    else:
        main()
