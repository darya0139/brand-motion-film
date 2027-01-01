"""Brand motion film.
  make.py check                       what is installed
  make.py new <job>                   a new job folder with an example film.json
  make.py look <job> <second> ...     full-size pictures of chosen seconds, in out/look
  make.py build <job> [--draft]       the film and a contact sheet, in out"""
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent
NPM, NPX = ('npm.cmd', 'npx.cmd') if os.name == 'nt' else ('npm', 'npx')
SUB, OPEN = 8, 6                      # motion blur: 8 small steps per frame, the first 6 are blended
# Where something moves fast, in seconds. The trips to the products (5.2 s on) are added by pieces().
FAST = ((.1, .62), (1.08, 1.72), (1.98, 2.36), (3.16, 5.0), (5.26, 7.45), (7.74, 8.72), (9.1, 9.46), (10.26, 11.05))


def run(*a, **k):
    r = subprocess.run([str(x) for x in a], **k)
    if r.returncode:
        sys.exit(f'failed: {" ".join(str(x) for x in a)[:300]}')
    return r


def check():
    bad = 0
    for n in ('ffmpeg', 'ffprobe', 'node', 'npx'):
        ok = shutil.which(n)
        print(f'{"ok     " if ok else "MISSING"} {n} {ok or ""}')
        bad += not ok
    for m in ('numpy', 'scipy'):
        ok = not subprocess.run([sys.executable, '-c', f'import {m}'], capture_output=True).returncode
        print(f'{"ok     " if ok else "MISSING"} Python package {m}')
        bad += not ok
    return bad


def load(job):
    d, err = json.loads((job / 'film.json').read_text('utf-8-sig')), []
    need = lambda ok, m: ok or err.append(m)
    color = lambda c, w: need(re.fullmatch(r'#[0-9a-fA-F]{6}', str(c)), f'{w}: colours look like #e9a23b, not {c}')
    pic = lambda p, w: p and need((job / 'public' / p).is_file(), f'{w}: public/{p} is missing')
    for k in ('dir', 'format', 'accent', 'background', 'brand', 'title', 'lines', 'button', 'products', 'stops', 'chips', 'claims'):
        need(k in d, f'"{k}" is missing')
    if err:
        sys.exit('film.json:\n  ' + '\n  '.join(err))
    need(d['dir'] in ('rtl', 'ltr'), 'dir is rtl or ltr')
    need(d['format'] in ('wide', 'tall'), 'format is wide or tall')
    color(d['accent'], 'accent'); color(d['background'], 'background')
    b = d['brand']
    need(b.get('name') and b.get('tagline'), 'brand needs a name and a tagline')
    pic(b.get('logo'), 'logo')
    if b.get('person'):
        need(all(b['person'].get(k) for k in ('name', 'role', 'photo')), 'person needs name, role and photo')
        pic(b['person'].get('photo'), 'person')
    need(all(d['title'].get(k) for k in ('first', 'from', 'to')), 'title needs first, from and to')
    need(1 <= len(d['lines']) <= 3, 'lines: 1 to 3')
    need(len(d['chips']) == 3, 'chips: exactly 3')
    need(len(d['claims']) == 2, 'claims: exactly 2')
    need(5 <= len(d['products']) <= 24, 'products: 5 to 24')
    names = [p.get('name') for p in d['products']]
    need(len(set(names)) == len(names), 'two products have the same name')
    for p in d['products']:
        need(p.get('name') and p.get('kind'), 'every product needs a name and a kind')
        color(p.get('color'), p.get('name')); pic(p.get('image'), p.get('name'))
    need(len(d['stops']) <= 6, 'stops: at most 6')
    for s in d['stops']:
        n, m = s.get('product'), s.get('demo', {})
        need(n in names, f'stop "{n}" is not in products')
        need(s.get('line'), f'stop "{n}" needs a line')
        ok = {'chat': lambda: m.get('ask') and 1 <= len(m.get('answer', [])) <= 2, 'list': lambda: 1 <= len(m.get('points', [])) <= 3,
              'number': lambda: isinstance(m.get('value'), (int, float)) and m.get('label'), 'wave': lambda: True}.get(m.get('type'))
        need(ok and ok(), f'stop "{n}": the demo is not filled in, see references/film-json.md')
    if err:
        sys.exit('film.json:\n  ' + '\n  '.join(err))
    return d


def prepare(job, d, say):
    """Installs Remotion once, draws the product tiles when they changed, and bundles the film."""
    for p in ('work', 'out', 'public'):
        (job / p).mkdir(exist_ok=True)
    if not (job / 'node_modules').is_dir():
        say('installing Remotion, only the first time')
        run(NPM, 'install', '--no-audit', '--no-fund', '--loglevel=error', cwd=job)
    pics = [d['brand'].get('logo'), (d['brand'].get('person') or {}).get('photo'), *(p.get('image') for p in d['products'])]
    code = b''.join(p.read_bytes() for p in sorted((job / 'src').glob('*.ts*')))
    data = b''.join((job / 'public' / p).read_bytes() for p in pics if p)
    tiles = hashlib.sha1(json.dumps([d['products'], d['background']]).encode() + (job / 'src' / 'util.tsx').read_bytes() + (job / 'src' / 'Root.tsx').read_bytes() + data).hexdigest()
    art, old = job / 'public' / 'art', job / 'work' / 'pictures.mark'
    if not art.is_dir() or not old.is_file() or old.read_text() != tiles:
        shutil.rmtree(art, ignore_errors=True)
        art.mkdir()
        run(NPX, 'remotion', 'bundle', 'src/index.ts', '--out-dir', 'work/bundle', '--log=error', cwd=job)
        for comp, name in (('Tiles', '{:02d}.jpg'), ('Wall', 'wall{}.jpg')):
            tmp = job / 'work' / comp
            shutil.rmtree(tmp, ignore_errors=True)
            run(NPX, 'remotion', 'render', 'work/bundle', comp, f'work/{comp}', '--sequence', '--image-format=jpeg', '--jpeg-quality=92', '--muted', '--log=error', cwd=job)
            made = sorted(tmp.iterdir(), key=lambda p: int(re.findall(r'\d+', p.stem)[-1]))
            for i, p in enumerate(made):
                shutil.move(p, art / name.format(i))
        old.write_text(tiles)
        say('product pictures ready')
    run(NPX, 'remotion', 'bundle', 'src/index.ts', '--out-dir', 'work/bundle', '--log=error', cwd=job)
    return hashlib.sha1(json.dumps(d).encode() + code + data).hexdigest()


def pieces(stops, draft):
    """[first frame, last frame, blurred]: short pieces, so a power cut costs little."""
    extra, total = 1.8 * stops, round((12.8 + 1.8 * stops) * 60)
    if draft:
        return [[a, min(total, a + 600) - 1, False] for a in range(0, total, 600)]
    fast = [(a, b) if b <= 5.2 else (a + extra, b + extra) for a, b in FAST] + [(5.2 + 1.8 * i, 5.98 + 1.8 * i) for i in range(stops)]
    runs = []
    for n in range(total):
        quick = any(a * 60 <= n < b * 60 for a, b in fast)
        if runs and runs[-1][2] == quick and n - runs[-1][0] < (120 if quick else 400):
            runs[-1][1] = n
        else:
            runs.append([n, n, quick])
    return runs


def build(job, draft):
    d, t0 = load(job), time.time()
    say = lambda x: print(f'[{time.time() - t0:5.0f} s] {x}', flush=True)
    mark = prepare(job, d, say)
    work, out = job / 'work', job / 'out'
    parts = work / ('draft' if draft else 'final')
    if not (parts / 'mark').is_file() or (parts / 'mark').read_text() != mark:
        shutil.rmtree(parts, ignore_errors=True)
        parts.mkdir()
        (parts / 'mark').write_text(mark)
    sec = 12.8 + 1.8 * len(d['stops'])
    plan, names = pieces(len(d['stops']), draft), []
    cores = max(1, min(8, (os.cpu_count() or 4) // 2))
    for a, b, quick in plan:
        f = parts / f'{a:05d}.mp4'
        names.append(f.name)
        if f.is_file():
            continue
        raw, tmp = parts / 'raw.mp4', parts / 'tmp.mp4'
        comp, span = ('Blur', f'{a * SUB}-{b * SUB + OPEN - 1}') if quick else ('Film', f'{a}-{b}')
        for how in (['--gl=angle', f'--concurrency={cores}'], ['--gl=angle', f'--concurrency={max(1, cores // 2)}'], ['--concurrency=2']):
            r = subprocess.run([NPX, 'remotion', 'render', 'work/bundle', comp, str(raw), f'--frames={span}', '--muted', '--log=error', '--crf=12', '--jpeg-quality=95', *how, *(['--scale=0.5'] if draft else [])], cwd=job)
            if not r.returncode:
                break
        else:
            sys.exit(f'frames {a}-{b} failed')
        blend = ['-vf', f"tmix=frames={OPEN},select='eq(mod(n,{SUB}),{OPEN - 1})',setpts=N/60/TB"] if quick else []
        run('ffmpeg', '-v', 'error', '-y', '-i', raw, *blend, '-r', '60', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', tmp)
        raw.unlink()
        tmp.rename(f)
        say(f'{b + 1} of {plan[-1][1] + 1} frames')
    (parts / 'list.txt').write_text(''.join(f"file '{n}'\n" for n in names))
    run(sys.executable, HERE / 'sound.py', job / 'film.json', work / 'sound.wav')
    film = out / ('draft.mp4' if draft else 'film.mp4')
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', parts / 'list.txt', '-i', work / 'sound.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', film)
    sheet = out / f'{film.stem}-sheet.jpg'
    tall = d['format'] == 'tall'
    cols = 12 if tall else 6
    run('ffmpeg', '-v', 'error', '-y', '-i', film, '-vf', f'fps=2,scale={200 if tall else 400}:-2,tile={cols}x{-int(-sec * 2 // cols)}', '-frames:v', '1', sheet)
    print(run('ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,nb_read_packets:format=duration', '-of', 'csv=p=0', film, capture_output=True, text=True).stdout)
    say(f'done: {film} and {sheet.name}')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a or a[0] == 'check':
        sys.exit(1 if check() else 0)
    if len(a) < 2:
        sys.exit(__doc__)
    job = pathlib.Path(a[1]).resolve()
    if a[0] == 'new':
        if job.exists() and any(job.iterdir()):
            sys.exit(f'{job} is not empty')
        shutil.copytree(HERE.parent / 'template', job, dirs_exist_ok=True)
        (job / 'public').mkdir(exist_ok=True)
        print(f'created {job}\nput the logo and product pictures in public, then fill in film.json')
    elif a[0] == 'look':
        d = load(job)
        prepare(job, d, print)
        (job / 'out' / 'look').mkdir(exist_ok=True)
        for s in a[2:]:
            run(NPX, 'remotion', 'still', 'work/bundle', 'Film', f'out/look/{s}.jpg', f'--frame={round(float(s) * 60)}', '--image-format=jpeg', '--log=error', cwd=job)
        print(job / 'out' / 'look')
    elif a[0] == 'build':
        build(job, '--draft' in sys.argv)
    else:
        sys.exit(__doc__)


main()
