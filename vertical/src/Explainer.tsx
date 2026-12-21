import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill, Audio, Sequence, staticFile, delayRender, continueRender, cancelRender, Easing} from 'remotion';
import {VIDEO, type Step} from './data';
import {T, STEP_SPANS, PHRASES} from './timing';

const fontFace = `
@font-face { font-family: 'PoppinsLocal'; src: url(${staticFile('fonts/Poppins-Bold.ttf')}) format('truetype'); font-weight: 700; }
@font-face { font-family: 'PoppinsLocal'; src: url(${staticFile('fonts/Poppins-ExtraBold.ttf')}) format('truetype'); font-weight: 800; }
@font-face { font-family: 'PoppinsLocal'; src: url(${staticFile('fonts/Poppins-SemiBold.ttf')}) format('truetype'); font-weight: 600; }
`;
const F = "'PoppinsLocal', 'Segoe UI', system-ui, sans-serif";
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Icon: React.FC<{kind: string; size?: number; color?: string}> = ({kind, size = 64, color = '#fff'}) => {
  const p: Record<string, React.ReactNode> = {
    pencil: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
    mic: (<g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 19v3" /></g>),
    caption: (<g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M6 12h4M13 12h5M6 15.5h7" /></g>),
    film: (<g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M10 9.5v5l4.5-2.5Z" fill={color} stroke="none" /></g>),
    check: <path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />,
    bookmark: <path d="M6 3h12v18l-6-4.5L6 21Z" fill={color} />,
    play: <path d="M8 5v14l11-7Z" fill={color} />,
    spark: <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z" fill={color} />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24">{p[kind] ?? p.spark}</svg>;
};

const Waveform: React.FC<{t: number; color: string}> = ({t, color}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 6, height: 110}}>
    {Array.from({length: 20}).map((_, i) => {
      const h = 26 + 78 * Math.abs(Math.sin(t * 5 + i * 0.85)) * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7)));
      return <div key={i} style={{width: 11, height: h, borderRadius: 6, background: color, opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 3 + i))}} />;
    })}
  </div>
);

type Span = Step & {n: number; start: number; end: number};

const StepPhone: React.FC<{t: number; step: Span}> = ({t, step}) => {
  const {phone, color, start, end} = step;
  if (phone.kind === 'type') {
    const text = phone.text ?? '';
    const chars = Math.floor(interpolate(t, [start + (end-start)*0.12, end - (end-start)*0.12], [0, text.length], clamp));
    return (<>
      <Icon kind={step.icon} size={110} color={color} />
      <div style={{width: '100%', background: 'rgba(255,255,255,.08)', border: `3px solid ${color}80`, borderRadius: 28, padding: 34, minHeight: 300}}>
        <div style={{fontFamily: F, fontWeight: 600, fontSize: 42, color: '#e0f2fe', lineHeight: 1.45}}>
          {text.slice(0, chars)}<span style={{opacity: Math.sin(t * 10) > 0 ? 1 : 0, color}}>|</span>
        </div>
      </div>
      {phone.label && <div style={{fontFamily: F, fontWeight: 700, fontSize: 38, color: '#bae6fd'}}>{phone.label}</div>}
    </>);
  }
  if (phone.kind === 'mic') {
    return (<>
      <div style={{width: 200, height: 200, borderRadius: '50%', background: `${color}2e`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.05 * Math.sin(t * 6)})`}}>
        <Icon kind="mic" size={112} color={color} />
      </div>
      <Waveform t={t} color={color} />
      {phone.label && <div style={{fontFamily: F, fontWeight: 700, fontSize: 40, color: '#ddd6fe'}}>{phone.label}</div>}
    </>);
  }
  if (phone.kind === 'chips') {
    const chips = phone.chips ?? [];
    const span = (end - start) / (chips.length + 1);
    return (<>
      <Waveform t={t} color={color} />
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center'}}>
        {chips.map((w, i) => {
          const on = t >= start + (i + 1) * span;
          return <div key={i} style={{fontFamily: F, fontWeight: 800, fontSize: 44, padding: '12px 26px', borderRadius: 18, background: on ? color : 'rgba(255,255,255,.1)', color: on ? '#1c1403' : '#94a3b8', transform: `scale(${on ? 1.08 : 1})`}}>{w}</div>;
        })}
      </div>
      {phone.label && <div style={{fontFamily: F, fontWeight: 700, fontSize: 38, color: '#fde68a'}}>{phone.label}</div>}
    </>);
  }
  if (phone.kind === 'render') {
    const tracks = phone.tracks ?? [];
    const pct = Math.round(interpolate(t, [start + (end-start)*0.3, end - (end-start)*0.08], [0, 100], clamp));
    const colors = ['#38bdf8', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];
    return (<>
      <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 18}}>
        {tracks.map((label, i) => (
          <div key={label} style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{fontFamily: F, fontWeight: 700, fontSize: 30, color: '#a7f3d0', width: 150}}>{label}</div>
            <div style={{flex: 1, height: 44, borderRadius: 12, background: 'rgba(255,255,255,.08)', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${interpolate(t, [start + (end-start)*0.55*i/tracks.length, end - (end-start)*0.1], [8, 100], clamp)}%`, background: colors[i % colors.length], borderRadius: 12}} />
            </div>
          </div>
        ))}
      </div>
      <div style={{width: '100%'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F, fontWeight: 800, fontSize: 42, color: '#fff', marginBottom: 14}}>
          <span>RENDER</span><span style={{color}}>{pct}%</span>
        </div>
        <div style={{height: 34, borderRadius: 999, background: 'rgba(255,255,255,.12)', overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#34d399,#38bdf8)'}} />
        </div>
      </div>
    </>);
  }
  return (<>
    <div style={{width: 200, height: 200, borderRadius: '50%', background: `${color}2e`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.05 * Math.sin(t * 5)})`}}>
      <Icon kind={step.icon} size={112} color={color} />
    </div>
    {phone.label && <div style={{fontFamily: F, fontWeight: 700, fontSize: 40, color: '#e2e8f0', textAlign: 'center'}}>{phone.label}</div>}
  </>);
};

const PhoneContent: React.FC<{t: number; frame: number; fps: number}> = ({t, frame, fps}) => {
  const sceneIn = (start: number) => interpolate(t, [start, start + 0.45], [0, 1], clamp);
  const slide = (start: number) => interpolate(t, [start, start + 0.45], [70, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const wrap = (start: number, end: number, node: React.ReactNode) =>
    t >= start - 0.05 && t < end ? (
      <div style={{position: 'absolute', inset: 0, opacity: sceneIn(start), transform: `translateX(${slide(start)}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, padding: 44}}>{node}</div>
    ) : null;

  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {wrap(T.hook, T.steps[0], (<>
        <div style={{width: 190, height: 190, borderRadius: '50%', background: 'linear-gradient(135deg,#f472b6,#fb923c)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.06 * Math.sin(t * 4)})`, boxShadow: '0 24px 60px rgba(244,114,182,.45)'}}>
          <Icon kind="play" size={96} />
        </div>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 54, color: '#fff', textAlign: 'center', lineHeight: 1.15}}>{VIDEO.phoneTitle[0]}<br />{VIDEO.phoneTitle[1]}</div>
        <div style={{background: '#fbbf24', color: '#1c1403', fontFamily: F, fontWeight: 800, fontSize: 40, padding: '14px 34px', borderRadius: 999}}>{VIDEO.badge}</div>
        <Waveform t={t} color="#38bdf8" />
      </>))}
      {STEP_SPANS.map((s) => (
        <React.Fragment key={s.n}>{wrap(s.start, s.end, <StepPhone t={t} step={s} />)}</React.Fragment>
      ))}
      {wrap(T.result, T.cta, (<>
        <div style={{position: 'relative'}}>
          {Array.from({length: 20}).map((_, i) => {
            const a = (i / 26) * Math.PI * 2;
            const d = interpolate(t, [T.result + 0.2, T.result + 1.4], [40, 300], clamp);
            return <div key={i} style={{position: 'absolute', left: Math.cos(a) * d, top: Math.sin(a) * d, width: 18, height: 18, borderRadius: i % 2 ? '50%' : 4, background: ['#fbbf24', '#38bdf8', '#f472b6', '#34d399'][i % 4], opacity: interpolate(t, [T.result + 0.2, T.result + 1.8], [1, 0.25], clamp)}} />;
          })}
          <div style={{width: 230, height: 230, borderRadius: '50%', background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({frame: frame - T.result * fps, fps, config: {damping: 11, stiffness: 160}})})`, boxShadow: '0 26px 70px rgba(34,197,94,.5)'}}>
            <Icon kind="check" size={140} />
          </div>
        </div>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 76, color: '#fff'}}>{VIDEO.result.phoneTitle}</div>
        <div style={{fontFamily: F, fontWeight: 600, fontSize: 40, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.35}}>{VIDEO.result.phoneSub[0]}<br />{VIDEO.result.phoneSub[1]}</div>
      </>))}
      {wrap(T.cta, 9999, (<>
        <div style={{transform: `translateY(${Math.sin(t * 4) * 14}px)`}}><Icon kind="bookmark" size={170} color="#fbbf24" /></div>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 64, color: '#fff', textAlign: 'center', lineHeight: 1.2}}>{VIDEO.cta.phoneLines[0]}<br />{VIDEO.cta.phoneLines[1]}</div>
        <div style={{fontSize: 84, color: '#38bdf8', transform: `translateY(${Math.abs(Math.sin(t * 4)) * 22}px)`}}>↓</div>
      </>))}
    </div>
  );
};

export const Explainer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const [handle] = React.useState(() => delayRender('font'));
  React.useEffect(() => {
    Promise.all([600, 700, 800].map(weight => document.fonts.load(`${weight} 90px PoppinsLocal`)))
      .then(faces => {
        if (faces.some(face => !face.length)) throw new Error('Poppins lokal tidak termuat');
        continueRender(handle);
      }).catch(cancelRender);
  }, [handle]);

  const activeStep = STEP_SPANS.findIndex((s) => t >= s.start && t < s.end);
  const doneCount = STEP_SPANS.filter((s) => t >= s.end).length;
  const hookScale = spring({frame, fps, config: {damping: 12, stiffness: 150}});
  const phoneZoom = interpolate(t, [0, T.steps[0], T.steps[Math.min(2, T.steps.length - 1)], T.result, T.cta + 2], [0.94, 1, 1.045, 1, 1.03], clamp);
  const headerStep = activeStep >= 0 ? STEP_SPANS[activeStep] : null;
  const phrase = PHRASES.find((ph, i) => t >= ph[0].s && t < Math.min(ph[ph.length - 1].e + 0.22, PHRASES[i+1]?.[0].s ?? Infinity));

  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg,#0b1026 0%,#131a3a 45%,#1e1145 100%)', fontFamily: F, overflow: 'hidden'}}>
      <style>{fontFace}</style>
      <div style={{position: 'absolute', width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle,rgba(56,189,248,.34),transparent 65%)', left: -260 + Math.sin(t * 0.7) * 60, top: -180}} />
      <div style={{position: 'absolute', width: 820, height: 820, borderRadius: '50%', background: 'radial-gradient(circle,rgba(244,114,182,.3),transparent 65%)', right: -320, bottom: 60 + Math.cos(t * 0.6) * 60}} />
      <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920">
        {Array.from({length: 12}).map((_, r) => Array.from({length: 7}).map((_, c) => (
          <circle key={`${r}-${c}`} cx={90 + c * 150} cy={110 + r * 155} r="5" fill="rgba(255,255,255,.13)" />
        )))}
      </svg>

      <Audio src={staticFile('voice.mp3')} volume={1} />
      <Audio src={staticFile('sfx/music.wav')} loop volume={(f) => interpolate(f, [0, 24, durationInFrames - 36, durationInFrames - 1], [0, 0.1, 0.1, 0], clamp)} />
      {T.steps.map((s) => (
        <Sequence key={`pop${s}`} from={Math.round(s * fps)} durationInFrames={20}><Audio src={staticFile('sfx/pop.wav')} volume={0.55} /></Sequence>
      ))}
      {[...T.steps, T.result, T.cta].map((s) => (
        <Sequence key={`who${s}`} from={Math.max(0, Math.round(s * fps) - 4)} durationInFrames={24}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} /></Sequence>
      ))}
      {STEP_SPANS.map((s) => (
        <Sequence key={`ding${s.n}`} from={Math.round(s.end * fps)} durationInFrames={24}><Audio src={staticFile('sfx/ding-benar.wav')} volume={0.4} /></Sequence>
      ))}

      <div style={{position: 'absolute', top: 56, left: 64, right: 64}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
          <div style={{fontWeight: 800, fontSize: 34, color: '#e2e8f0', letterSpacing: 2}}>{VIDEO.topLabel}</div>
          <div style={{fontWeight: 800, fontSize: 34, color: '#fbbf24'}}>{t < T.steps[0] ? 'MULAI' : t >= T.result ? 'SELESAI ✓' : `LANGKAH ${activeStep + 1}/${STEP_SPANS.length}`}</div>
        </div>
        <div style={{height: 16, borderRadius: 999, background: 'rgba(255,255,255,.14)', overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${(frame / (durationInFrames - 1)) * 100}%`, background: 'linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6,#fbbf24)', borderRadius: 999}} />
        </div>
      </div>

      <div style={{position: 'absolute', top: 168, left: 56, right: 56, textAlign: 'center', height: 250}}>
        {t < T.steps[0] ? (
          <div style={{transform: `scale(${hookScale})`}}>
            <div style={{fontWeight: 800, fontSize: 96, color: '#fff', lineHeight: 1.08}}>{VIDEO.hookLines[0]}<br /><span style={{color: '#fbbf24'}}>{VIDEO.hookLines[1]}</span></div>
            <div style={{fontWeight: 700, fontSize: 46, color: '#bae6fd', marginTop: 16}}>{VIDEO.hookSub}</div>
          </div>
        ) : headerStep ? (
          <div key={headerStep.n} style={{transform: `scale(${spring({frame: frame - headerStep.start * fps, fps, config: {damping: 13, stiffness: 170}})})`}}>
            <div style={{display: 'inline-block', background: headerStep.color, color: '#0b1026', fontWeight: 800, fontSize: 36, padding: '10px 30px', borderRadius: 999, marginBottom: 18}}>LANGKAH {headerStep.n}</div>
            <div style={{fontWeight: 800, fontSize: 82, color: '#fff', lineHeight: 1.1}}>{headerStep.title}</div>
            <div style={{fontWeight: 600, fontSize: 42, color: '#cbd5e1', marginTop: 10}}>{headerStep.sub}</div>
          </div>
        ) : (
          <div style={{transform: `scale(${spring({frame: frame - (t >= T.cta ? T.cta : T.result) * fps, fps, config: {damping: 12, stiffness: 160}})})`}}>
            <div style={{fontWeight: 800, fontSize: 88, color: '#fff', lineHeight: 1.12}}>
              {t >= T.cta
                ? <>{VIDEO.cta.headerLines[0]}<br /><span style={{color: '#fbbf24'}}>{VIDEO.cta.headerLines[1]}</span></>
                : <>{VIDEO.result.headerLines[0]}<br /><span style={{color: '#4ade80'}}>{VIDEO.result.headerLines[1]}</span></>}
            </div>
          </div>
        )}
      </div>

      <div style={{position: 'absolute', top: 452, left: '50%', transform: `translateX(-50%) scale(${phoneZoom})`, width: 580, height: 880, borderRadius: 72, background: '#0f172a', border: '10px solid #334155', boxShadow: '0 40px 110px rgba(0,0,0,.55)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', top: 22, left: '50%', transform: 'translateX(-50%)', width: 170, height: 34, borderRadius: 999, background: '#020617', zIndex: 5}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#172554,#1e1b4b 60%,#111827)'}} />
        <PhoneContent t={t} frame={frame} fps={fps} />
      </div>

      <div style={{position: 'absolute', top: 1392, left: 48, right: 48, display: 'flex', gap: 18}}>
        {STEP_SPANS.map((s, i) => {
          const appeared = t >= s.start;
          const isActive = i === activeStep;
          const isDone = t >= s.end;
          const pop = appeared ? spring({frame: frame - s.start * fps, fps, config: {damping: 12, stiffness: 180}}) : 0;
          return (
            <React.Fragment key={s.n}>
              <div style={{flex: 1, opacity: appeared ? 1 : 0.28, transform: `scale(${appeared ? 0.9 + 0.1 * pop : 0.9}) translateY(${isActive ? -14 : 0}px)`, background: isActive ? s.color : 'rgba(255,255,255,.09)', border: `4px solid ${isActive || isDone ? s.color : 'rgba(255,255,255,.18)'}`, borderRadius: 30, padding: '20px 8px 16px', textAlign: 'center', position: 'relative'}}>
                {isDone && (
                  <div style={{position: 'absolute', top: -20, right: -12, width: 54, height: 54, borderRadius: '50%', background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #0b1026'}}>
                    <Icon kind="check" size={32} />
                  </div>
                )}
                <div style={{display: 'flex', justifyContent: 'center'}}><Icon kind={s.icon} size={56} color={isActive ? '#0b1026' : s.color} /></div>
                <div style={{fontWeight: 800, fontSize: STEP_SPANS.length === 5 ? 23 : 30, color: isActive ? '#0b1026' : '#fff', marginTop: 8}}>{s.n}. {s.card}</div>
              </div>
              {i < STEP_SPANS.length - 1 && <div style={{alignSelf: 'center', fontSize: 40, color: doneCount > i ? '#4ade80' : 'rgba(255,255,255,.35)', fontWeight: 800}}>›</div>}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{position: 'absolute', bottom: 112, left: 48, right: 48, display: 'flex', justifyContent: 'center'}}>
        {phrase && (
          <div style={{background: 'rgba(2,6,23,.82)', borderRadius: 30, padding: '24px 36px', textAlign: 'center', maxWidth: 960}}>
            {phrase.map((w, i) => {
              const active = t >= w.s && t < Math.min(w.e + 0.08, phrase[i+1]?.s ?? Infinity);
              const spoken = t > w.e;
              return (
                <span key={i} style={{fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: active ? '#fbbf24' : spoken ? '#fff' : '#94a3b8', transform: active ? 'scale(1.07)' : 'scale(1)', display: 'inline-block', marginRight: 14}}>{w.w}</span>
              );
            })}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
