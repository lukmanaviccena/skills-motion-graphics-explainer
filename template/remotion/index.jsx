import React from 'react';
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame, spring, delayRender, continueRender, cancelRender} from 'remotion';
import data from './timing.json';
import {fps, frames} from './settings.json';

const F = 'Poppins,Arial,sans-serif';
if (typeof document !== 'undefined') {
  const h = delayRender('font');
  Promise.all([['SemiBold', 600], ['Bold', 700], ['ExtraBold', 800]].map(async ([f, w]) => {
    const face = new FontFace('Poppins', `url(${staticFile(`fonts/Poppins-${f}.ttf`)})`, {weight: w});
    document.fonts.add(await face.load());
  })).then(() => continueRender(h)).catch(cancelRender);
}
const ink = '#14213d', paper = '#fff6e1', panelBg = '#fffdf4', blue = '#2438a8', pop = '#ff673e', yellow = '#ffd057', muted = '#5a6a8a';
const demoDur = data.demoDur ?? 1.22;
const cue = (key, fallback) => data.cues?.[key] ?? fallback;
const start = [0, cue(6.26, 5.507), cue(14.34, 12.471), cue(18.24, 15.693), cue(23.94, 20.822),
  cue(31.26, 26.976), cue(38.36, 32.933), cue(42.1, 36.181), cue(51.66, 44.325), cue(59.84, 52.625)];
const A = {
  drop: cue(16.5, 14.271), effect: cue(26.5, 22.837), repair: cue(28.3, 24.457),
  reduction: cue(30.32, 26.274), profile: cue(33.14, 28.524), selectAll: cue(39.74, 34.175),
  slider: cue(45.96, 39.628), preview: cue(47.06, 40.474), ok: cue(50.98, 43.857),
  switchAt: cue(56, data.demo[0] + demoDur),
};
const events = [...start.slice(0, 3), A.drop, start[3], start[4], A.effect, A.repair, A.reduction,
  start[5], A.profile, start[6], A.selectAll, start[7], A.slider, A.preview, A.ok, start[8], start[9]];
if (events.some((v, i) => !Number.isFinite(v) || (i > 0 && v <= events[i - 1])))
  throw Error('Periksa urutan adegan dan klik di assets/timing.json');
if (data.demo.length && (data.demo.length !== 2 || !data.demo.every(Number.isFinite) ||
    !Number.isFinite(demoDur) || demoDur <= 0 || !Number.isFinite(A.switchAt) || data.demo[0] < start[8] ||
    data.demo[0] + demoDur > A.switchAt || A.switchAt > data.demo[1] || data.demo[1] + demoDur > start[9]))
  throw Error('Periksa demo, demoDur dan cues 56/59.84 di assets/timing.json');
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - (1 - clamp(x)) ** 3;
const lerp = (a, b, q) => a + (b - a) * q;
const move = (t, t0, t1, [x1, y1], [x2, y2]) => { const q = ease((t - t0) / (t1 - t0)); return [lerp(x1, x2, q), lerp(y1, y2, q)]; };
const press = (t, at) => t < at ? 1 : 1 - 0.07 * Math.sin(Math.PI * clamp(spring({fps, frame: (t - at) * fps, config: {damping: 14, stiffness: 220}})));

const Title = ({x = 0, y = 0, size = 48, color = ink, children, mid = false, weight = 800}) =>
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={mid ? 'middle' : 'start'}>{children}</text>;

const gapStart = 65, gapEnd = 77;
function Waveform({t, w = 1250, h = 290, p = null, gap = false, dim = false}) {
  return <g>
    {data.peaks.map((v, i) => {
      const inGap = i >= gapStart && i < gapEnd;
      const z = Math.max(4, Math.min(1, v * 1.6 + 0.13 * (0.85 + 0.35 * Math.cos(i * 1.83 + t * 6))) * h);
      return <rect key={i} x={w * (i / data.peaks.length - 0.5)} y={-z / 2} width={w * 0.8 / data.peaks.length} height={z} rx={3}
        opacity={dim && !inGap ? 0.45 : 1}
        fill={gap && inGap ? pop : (p !== null && i / data.peaks.length < p ? pop : v > 0.02 ? blue : '#bc8b61')} />;
    })}
    {p !== null && <path d={`M${w * (p - 0.5)} ${-h * 0.58}v${h * 1.16}`} stroke={ink} strokeWidth="4" />}
  </g>;
}
const gapX = w => [w * (gapStart / data.peaks.length - 0.5), w * (gapEnd / data.peaks.length - 0.5)];

function Cursor({x, y, age = 9}) {
  return <g transform={`translate(${x} ${y})`}>
    {age >= 0 && age < 0.6 && <circle r={44 * clamp(age * 2)} fill="none" stroke={pop} strokeWidth={6} opacity={1 - clamp(age * 2)} />}
    <path d="M0 0L13 74L28 53L50 88L65 78L44 46L70 43Z" stroke={ink} strokeWidth="6" fill={yellow} />
  </g>;
}

function Mic({t, x, y, scale = 1}) {
  return <g transform={`translate(${x} ${y + 10 * Math.sin(t * 2)}) scale(${scale}) rotate(${8 + 3 * Math.sin(t)})`}>
    <circle r="333" fill={blue} />
    {Array.from({length: 36}, (_, i) => <path key={i} d={`M0 -347v-${18 + 19 * Math.sin(t * 4 + i) ** 2}`} transform={`rotate(${10 * i})`} stroke={ink} strokeWidth="5" />)}
    <path d="M-169 -54V0a169 169 0 0 0 338 0v-54M0 169V258M-106 258H106" stroke={yellow} strokeWidth="34" strokeLinecap="round" fill="none" />
    <rect x="-116" y="-248" width="232" height="366" rx="116" fill={paper} stroke={ink} strokeWidth="12" />
    {[-165, -127, -89, -51].map(yy => <path key={yy} d={`M-72 ${yy}H72`} stroke={ink} strokeWidth="18" strokeLinecap="round" />)}
    <circle cy="39" r="29" fill={pop} />
  </g>;
}

function Panel({x, y, w, h, title, children}) {
  return <g>
    <rect x={x + 16} y={y + 17} width={w} height={h} rx="32" fill={ink} />
    <rect x={x} y={y} width={w} height={h} rx="32" fill={panelBg} stroke={ink} strokeWidth="7" />
    <Title x={x + 44} y={y + 66} size={40}>{title}</Title>
    <circle cx={x + w - 52} cy={y + 52} r="17" fill={pop} /><circle cx={x + w - 104} cy={y + 52} r="17" fill={yellow} />
    {children}
  </g>;
}

function Ruler({x, y, w}) {
  return <g>{Array.from({length: 13}, (_, i) => <g key={i}>
    <path d={`M${x + w * i / 12} ${y}v18`} stroke={muted} strokeWidth="3" />
    <Title mid x={x + w * i / 12} y={y - 10} size={24} color={muted} weight={600}>{i * 5}s</Title>
  </g>)}</g>;
}

function MenuRow({x, y, w, label, active, done, t, at}) {
  const s = press(t, at);
  return <g transform={`translate(${x + w / 2} ${y + 43}) scale(${s}) translate(${-w / 2} -43)`}>
    <rect width={w} height="86" rx="17" fill={active ? blue : panelBg} stroke={ink} strokeWidth="5" opacity={active || done ? 1 : 0.55} />
    <Title mid x={w / 2} y={58} size={44} color={active ? paper : ink}>{label}</Title>
  </g>;
}

function Button({x, y, w, label, active, t, at}) {
  const s = press(t, at);
  return <g transform={`translate(${x + w / 2} ${y + 50}) scale(${s}) translate(${-w / 2} -50)`}>
    <rect width={w} height="100" rx="17" fill={active ? pop : blue} />
    <Title mid x={w / 2} y={66} size={44} color={paper}>{label}</Title>
  </g>;
}

function Subtitle({row, t}) {
  return <div style={{position: 'absolute', bottom: 0, height: 170, width: '100%', background: ink, color: paper, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 700}}>
    {row.map(([at, w], i) => <span key={i} style={{color: t >= at && (!row[i + 1] || t < row[i + 1][0]) ? yellow : paper}}>{w}</span>)}
  </div>;
}

function Scene({n, t, u}) {
  const head = ['', '', 'Masukkan rekaman', 'Cari jeda tanpa ucapan', 'Blok desis saja, lalu buka efek', 'Ambil profil desis dulu', 'Pilih seluruh rekaman', 'Dengarkan dulu, baru terapkan', 'Dengarkan bedanya', 'Jangan berlebihan'][n];
  const heading = head ? <Title mid x={960} y={205} size={66}>{head}</Title> : null;

  if (n === 0) {
    const [gx1, gx2] = gapX(860); const cx = 1315, cy = 565;
    const [px, py] = move(t, 1.2, 3.4, [1620, 760], [cx + (gx1 + gx2) / 2, cy + 30]);
    const zoom = ease((t - 2.8) / 0.7);
    return <g>
      <Mic t={t} x={430} y={480} scale={0.92} />
      <Title mid x={430} y={875} size={58} color={blue}>Rekaman berdesis?</Title>
      <Panel x={820} y={290} w={990} h={520} title="Rekaman.wav">
        <Ruler x={880} y={440} w={860} />
        <g transform={`translate(${cx} ${cy})`}>
          <rect x={gx1} y={-125} width={gx2 - gx1} height="250" fill={pop} opacity="0.28" />
          <Waveform t={t} w={860} h={230} gap />
          <rect x={gx1} y={-125} width={gx2 - gx1} height="250" fill="none" stroke={pop} strokeWidth="6" />
        </g>
        <g opacity={zoom}>
          <rect x={cx + gx1 - 130} y={cy + 150} width="330" height="86" rx="16" fill={ink} />
          <Title mid x={cx + gx1 + 35} y={cy + 206} size={38} color={yellow}>desis di jeda</Title>
        </g>
      </Panel>
      <Cursor x={px} y={py} age={t - 4.1} />
    </g>;
  }
  if (n === 1) {
    const shrink = ease(u / 0.8);
    return <g>
      <g opacity={ease((u - 0.55) / 0.25)}>
      <Title x={110} y={330} size={88}>Kurangi desis</Title>
      <Title x={114} y={430} size={56} color={blue}>Cukup pakai Audacity</Title>
      <Title x={114} y={505} size={42} color={muted} weight={600}>Tanpa membeli mikrofon baru</Title>
      </g>
      <Mic t={t} x={lerp(430, 330, shrink)} y={lerp(480, 710, shrink)} scale={lerp(0.92, 0.38, shrink)} />
      <Panel x={820} y={290} w={990} h={520} title="Audacity — Rekaman.wav">
        <Ruler x={880} y={440} w={860} />
        <g transform="translate(1315 565)"><Waveform t={t} w={860} h={230} gap /></g>
        <Title mid x={1315} y={770} size={36} color={muted} weight={600}>rekaman yang sama</Title>
      </Panel>
    </g>;
  }
  if (n === 2) {
    const inside = t >= A.drop, appear = ease((t - A.drop) / 0.6);
    const [fx, fy] = move(t, start[2] + 0.2, A.drop, [850, 420], [1050, 495]);
    return <g>{heading}
      <Mic t={t} x={215} y={540} scale={0.3} />
      <Panel x={380} y={270} w={1340} h={560} title="Audacity">
        {!inside && <Title mid x={1050} y={720} size={44} color={muted} weight={600}>Seret berkas rekaman ke sini</Title>}
        {inside && <g opacity={appear}>
          <Ruler x={470} y={450} w={1160} />
          <g transform="translate(1050 600)"><Waveform t={t} w={1160} h={260} /></g>
          <Title x={470} y={790} size={36} color={muted} weight={600}>Rekaman.wav — satu track</Title>
        </g>}
      </Panel>
      {!inside && <g transform={`translate(${fx} ${fy})`}>
        <rect x="-220" y="-60" width="440" height="120" rx="21" fill={blue} />
        <Title mid y={16} size={46} color={paper}>Rekaman.wav</Title>
        <Cursor x={150} y={30} age={t - A.drop} />
      </g>}
    </g>;
  }
  if (n === 3) {
    const [gx1, gx2] = gapX(1280); const cx = 1020, cy = 590;
    const [px, py] = move(u, 0.5, 3.5, [1560, 800], [cx + (gx1 + gx2) / 2, cy + 40]);
    const label = ease((u - 2.7) / 0.6);
    return <g>{heading}
      <Mic t={t} x={205} y={540} scale={0.28} />
      <Panel x={330} y={270} w={1410} h={560} title="Rekaman.wav">
        <Ruler x={380} y={440} w={1280} />
        <g transform={`translate(${cx} ${cy})`}>
          <rect x={gx1} y={-165} width={gx2 - gx1} height="330" fill={pop} opacity="0.25" />
          <Waveform t={t} w={1280} h={300} gap dim />
          <rect x={gx1} y={-165} width={gx2 - gx1} height="330" fill="none" stroke={pop} strokeWidth="7" />
        </g>
        <g opacity={label}>
          <rect x={cx + gx1 - 105} y={cy - 265} width="320" height="84" rx="16" fill={pop} />
          <Title mid x={cx + gx1 + 55} y={cy - 210} size={42} color={paper}>Desis saja</Title>
        </g>
        <Title mid x={cx} y={800} size={36} color={muted} weight={600}>jeda tanpa suara kamu — bukan bagian ucapan</Title>
      </Panel>
      <Cursor x={px} y={py} age={9} />
    </g>;
  }
  if (n === 4) {
    const [gx1, gx2] = gapX(1180); const cx = 960, cy = 400;
    const drag = ease(u / 0.9);
    const rows = [['Effect', A.effect, 560], ['Noise Removal and Repair', A.repair, 664], ['Noise Reduction', A.reduction, 768]];
    let px, py, age = 9;
    if (t < A.effect - 0.83) { [px, py] = [cx + lerp(gx1, gx2, drag), cy + 55]; }
    else if (t < A.repair - 0.35) { [px, py] = move(t, A.effect - 0.83, A.effect - 0.2, [cx + gx2, cy + 55], [1180, 600]); age = t - A.effect; }
    else if (t < A.reduction - 0.35) { [px, py] = move(t, A.repair - 0.35, A.repair - 0.05, [1180, 600], [1180, 704]); age = t - A.repair; }
    else { [px, py] = move(t, A.reduction - 0.35, A.reduction - 0.05, [1180, 704], [1180, 808]); age = t - A.reduction; }
    return <g>{heading}
      <Panel x={300} y={245} w={1320} h={250} title="Rekaman.wav">
        <g transform={`translate(${cx} ${cy})`}>
          <rect x={gx1} y={-62} width={(gx2 - gx1) * drag} height="124" fill={pop} opacity="0.4" />
          <Waveform t={t} w={1180} h={110} gap />
          {drag > 0.95 && <rect x={gx1} y={-62} width={gx2 - gx1} height="124" fill="none" stroke={pop} strokeWidth="6" />}
        </g>
        <Title x={1110} y={330} size={32} color={pop}>area desis terpilih</Title>
      </Panel>
      {rows.map(([label, at, y], i) => <MenuRow key={label} x={520} y={y} w={880} label={label} t={t} at={at}
        active={t >= at && (i === 2 || t < rows[i + 1][1])} done={t >= at} />)}
      <Cursor x={px} y={py} age={age} />
    </g>;
  }
  if (n === 5) {
    const done = t >= A.profile + 0.25;
    const [px, py] = move(t, start[5], A.profile - 0.15, [1420, 330], [1150, 660]);
    const [gx1, gx2] = gapX(760);
    return <g>{heading}
      <Panel x={430} y={270} w={1060} h={580} title="Noise Reduction">
        <Title x={500} y={400} size={40} color={muted} weight={600}>Langkah 1 — dari contoh desis saja</Title>
        <g transform="translate(960 500)">
          <rect x={gx1} y={-55} width={gx2 - gx1} height="110" fill={pop} opacity="0.4" />
          <Waveform t={t} w={760} h={100} gap />
        </g>
        <Button x={590} y={610} w={740} label={done ? 'Profil tersimpan' : 'Get Noise Profile'} active={done} t={t} at={A.profile} />
        {done && <Title mid x={960} y={790} size={42} color={blue}>Audacity sudah mengenali pola desisnya</Title>}
        {!done && <Title mid x={960} y={790} size={38} color={muted} weight={600}>supaya Audacity tahu suara yang dihilangkan</Title>}
      </Panel>
      <Cursor x={px} y={py} age={t - A.profile} />
    </g>;
  }
  if (n === 6) {
    const all = ease((t - A.selectAll) / 0.55);
    const [gx1, gx2] = gapX(1280); const cx = 1020, cy = 590;
    const selX = lerp(gx1, -640, all), selW = lerp(gx2 - gx1, 1280, all);
    return <g>{heading}
      <Mic t={t} x={205} y={540} scale={0.28} />
      <Panel x={330} y={270} w={1410} h={560} title="Rekaman.wav">
        <Ruler x={380} y={440} w={1280} />
        <g transform={`translate(${cx} ${cy})`}>
          <rect x={selX} y={-165} width={selW} height="330" fill={pop} opacity="0.32" />
          <Waveform t={t} w={1280} h={300} gap />
          <rect x={selX} y={-165} width={selW} height="330" fill="none" stroke={pop} strokeWidth="7" />
        </g>
        {t >= A.selectAll - 0.5 && <g transform={`translate(1450 350) scale(${press(t, A.selectAll)})`}>
          <rect x="-190" y="-52" width="150" height="84" rx="14" fill={ink} /><Title mid x={-115} y={8} size={42} color={paper}>Ctrl</Title>
          <Title mid x={-18} y={8} size={42}>+</Title>
          <rect x="8" y="-52" width="84" height="84" rx="14" fill={t >= A.selectAll ? pop : ink} /><Title mid x={50} y={8} size={42} color={paper}>A</Title>
        </g>}
        <Title mid x={cx} y={800} size={36} color={muted} weight={600}>{all > 0.95 ? 'seluruh rekaman terpilih' : 'seleksi kecil: contoh desis'}</Title>
      </Panel>
    </g>;
  }
  if (n === 7) {
    const s = clamp(1 + (t - A.slider) / 1.43);
    const db = Math.round(lerp(6, 12, s));
    const knobX = lerp(620, 1010, s);
    let px, py, age = 9;
    if (t < A.preview - 0.35) { [px, py] = [knobX, 470]; }
    else if (t < A.ok - 0.4) { [px, py] = move(t, A.preview - 0.35, A.preview - 0.05, [knobX, 470], [760, 690]); age = t - A.preview; }
    else { [px, py] = move(t, A.ok - 0.4, A.ok - 0.08, [760, 690], [1160, 690]); age = t - A.ok; }
    return <g>{heading}
      <Panel x={360} y={260} w={1200} h={600} title="Noise Reduction">
        <Title x={450} y={390} size={40} color={muted} weight={600}>Noise reduction (dB)</Title>
        <path d="M560 480H1120" stroke={ink} strokeWidth="14" strokeLinecap="round" />
        <path d={`M560 480H${knobX}`} stroke={pop} strokeWidth="14" strokeLinecap="round" />
        <circle cx={knobX} cy="480" r="34" fill={pop} stroke={ink} strokeWidth="6" />
        <Title x={1180} y={500} size={76} color={blue}>{db} dB</Title>
        <Title x={1184} y={552} size={34} color={muted} weight={600}>nilai contoh</Title>
        <Button x={480} y={640} w={420} label="Preview" active={t >= A.preview && t < A.ok} t={t} at={A.preview} />
        <Button x={1020} y={640} w={420} label="OK" active={t >= A.ok} t={t} at={A.ok} />
        <Title mid x={960} y={825} size={34} color={muted} weight={600}>Preview dulu — kalau sesuai, baru OK</Title>
      </Panel>
      <Cursor x={px} y={py} age={age} />
    </g>;
  }
  if (n === 8) {
    if (!data.demo.length) return null;
    const after = t >= A.switchAt;
    const d = data.demo[after ? 1 : 0];
    const p = t < d ? 0 : clamp((t - d) / demoDur);
    return <g>{heading}
      <Panel x={300} y={270} w={1320} h={560} title="Rekaman.wav">
        <Title x={390} y={458} size={84} color={after ? blue : pop}>{after ? 'Sesudah' : 'Sebelum'}</Title>
        <Title x={1040} y={458} size={38} color={muted} weight={600}>{after ? 'setelah Noise Reduction' : 'tanpa reduksi'}</Title>
        <g transform="translate(960 632)"><Waveform t={t} w={1180} h={240} p={p} /></g>
        <Title mid x={960} y={800} size={34} color={muted} weight={600}>skala waveform sama untuk keduanya</Title>
      </Panel>
    </g>;
  }
  // Penutup: indikator terlalu jauh lalu kembali, pengingat ditahan
  const up = ease((u - 1.575) / 2.0), down = ease((u - 4.575) / 1.2);
  const db = Math.round(lerp(lerp(12, 26, up), 12, down));
  const knobX = lerp(300, 1230, (db - 6) / 24);
  const remind = ease((u - 0.775) / 0.7);
  return <g>{heading}
    <Mic t={t} x={1610} y={470} scale={0.5} />
    <Title x={180} y={380} size={42} color={muted} weight={600}>Pengurangan noise</Title>
    <rect x="940" y="430" width="290" height="70" fill={pop} opacity="0.25" />
    <path d="M300 465H1230" stroke={ink} strokeWidth="16" strokeLinecap="round" />
    <path d={`M300 465H${knobX}`} stroke={db > 16 ? pop : blue} strokeWidth="16" strokeLinecap="round" />
    <circle cx={knobX} cy="465" r="38" fill={db > 16 ? pop : blue} stroke={ink} strokeWidth="6" />
    <Title x={180} y={585} size={72} color={db > 16 ? pop : blue}>{db} dB</Title>
    <Title x={520} y={585} size={42} color={muted} weight={600}>{db > 16 ? 'terlalu tinggi: suara seperti robot' : 'kembali ke nilai contoh'}</Title>
    <g opacity={remind}>
      <rect x="180" y="660" width="1240" height="150" rx="24" fill={ink} />
      <Title mid x={800} y={755} size={58} color={yellow}>Dengarkan dulu sebelum klik OK</Title>
    </g>
  </g>;
}

function Film() {
  const frame = useCurrentFrame(), t = frame / fps;
  const n = start.findLastIndex(s => t >= s), u = t - start[n];
  const line = data.lines.findLast(r => r[0][0] <= t);
  const inDemo = data.demo.some(d => t >= d && t < d + demoDur);
  const row = inDemo || !line || data.demo.some(d => line[0][0] < d && t >= d + demoDur) ? [] : line;
  return <AbsoluteFill style={{background: paper, fontFamily: F}}>
    <svg width="1920" height="1080">
      <rect width={1920 * frame / frames} height="14" fill={pop} />
      <Title x={110} y={105} size={38} color={muted}>AUDACITY</Title>
      {n <= 8 && <g>
        <rect x="1450" y="58" width="360" height="62" rx="31" fill="none" stroke={muted} strokeWidth="4" />
        <Title mid x={1630} y={100} size={32} color={muted} weight={600}>Simulasi antarmuka</Title>
      </g>}
      <path d="M110 140H1810" stroke={ink} strokeWidth="4" />
      <Scene n={n} t={t} u={u} />
    </svg>
    <Subtitle row={row} t={t} />
  </AbsoluteFill>;
}
registerRoot(() => <Composition id="Studio" component={Film} width={1920} height={1080} fps={fps} durationInFrames={frames} />);
