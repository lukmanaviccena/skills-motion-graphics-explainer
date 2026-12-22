import argparse
import json
import math
from pathlib import Path


def captions(words):
    rows, timed = [], []
    last = 0
    for word in words:
        text = word.word.strip()
        start, end = round(word.start, 3), round(word.end, 3)
        if not text or not math.isfinite(start) or not math.isfinite(end) or start < last or end < start:
            raise ValueError(f'Periksa timestamp {start}, {end}: {text!r}')
        if not rows or len(rows[-1]) >= 5 or start - last > .45 or rows[-1][-1][1].endswith(('.', '?', '!')):
            rows.append([])
        rows[-1].append([start, text])
        timed.append({'w': text, 's': start, 'e': end})
        last = end
    if not rows:
        raise ValueError('Tidak ada kata terdeteksi')
    return {'lines': rows, 'voiceEnd': last, 'words': timed}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('voice', type=Path)
    parser.add_argument('model', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--lang', default='id')
    parser.add_argument('--vertical', action='store_true')
    args = parser.parse_args()
    if not args.voice.is_file() or not args.model.is_dir() or args.output.exists():
        parser.error('Periksa file suara, direktori model lokal dan nama output baru')
    from faster_whisper import WhisperModel
    model = WhisperModel(str(args.model.resolve()), device='cpu', compute_type='int8', cpu_threads=1, num_workers=1, local_files_only=True)
    segments, _ = model.transcribe(str(args.voice), language=args.lang, word_timestamps=True, beam_size=1)
    result = captions(w for segment in segments for w in segment.words or [])
    with args.output.open('x', encoding='utf-8') as f:
        json.dump(result['words'] if args.vertical else result, f, ensure_ascii=False)
    print(' '.join(f"{w['w']}@{w['s']:.2f}" for w in result['words']))
