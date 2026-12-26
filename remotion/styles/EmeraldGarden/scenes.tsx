import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Branch, Wreath } from '../../shared/Foliage';
import { DrawLine, GoldText, KenBurns, Reveal } from '../../shared/primitives';
import type { InviteVideoProps } from '../../types';

const CREAM = '#fde7c8';
const emeraldBg = (bg: string) => `radial-gradient(ellipse at 30% 20%, ${bg}, #061f1b 90%)`;

export function CoverScene(p: InviteVideoProps) {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [4, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const serif = { fontFamily: `"${p.serifFont}", serif`, letterSpacing: 6, textTransform: 'uppercase' as const, textAlign: 'center' as const };
  return (
    <AbsoluteFill style={{ background: emeraldBg(p.background) }}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 170 }}>
        <div style={{ position: 'relative', width: 760, height: 760 }}>
          <Wreath size={760} stroke={p.accent} delay={26} />
          <Reveal delay={46} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <GoldText accent={p.accent} style={{ fontFamily: `"${p.scriptFont}", cursive`, fontSize: 280, lineHeight: 1 }}>{p.monogram}</GoldText>
          </Reveal>
        </div>
        <Reveal delay={70}><div style={{ ...serif, color: p.accent, fontSize: 30, marginTop: 60 }}>{p.title}</div></Reveal>
        <Reveal delay={82}><GoldText accent={p.accent} style={{ fontFamily: `"${p.scriptFont}", cursive`, fontSize: 150, marginTop: 20, textAlign: 'center', padding: '0 40px', lineHeight: 1.1 }}>{p.hosts}</GoldText></Reveal>
        <Reveal delay={96}><div style={{ ...serif, color: p.accent, fontSize: 28, marginTop: 40 }}>{p.message}</div></Reveal>
        <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <DrawLine delay={104} length={720} color={p.accent} thickness={2} />
          <Reveal delay={110}><div style={{ ...serif, color: p.accent, fontSize: 44 }}>{p.dateLabel}</div></Reveal>
          <DrawLine delay={114} length={720} color={p.accent} thickness={2} />
        </div>
        <Reveal delay={126}><div style={{ ...serif, color: p.accent, fontSize: 28, marginTop: 36, opacity: 0.85, lineHeight: 1.6 }}>{p.venue}<br />{p.address}</div></Reveal>
      </AbsoluteFill>
      {/* cream panels split apart to reveal the cover */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', background: CREAM, transform: `translateX(${-split * 100}%)`, overflow: 'hidden' }}><Branch width={540} height={900} stroke="#d9a05b" seed={5} delay={-200} /></div>
        <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', background: CREAM, transform: `translateX(${split * 100}%)`, overflow: 'hidden' }}><div style={{ position: 'absolute', bottom: 0, right: 0, transform: 'scaleX(-1)' }}><Branch width={540} height={900} stroke="#d9a05b" seed={9} delay={-200} /></div></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function DetailScene(p: InviteVideoProps) {
  const rows = p.timeline.length ? p.timeline : [{ time: '', label: '' }];
  const step = Math.min(34, Math.floor(150 / rows.length));
  const gold = '#b97f3e';
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #e9d3b4 0%, ${CREAM} 14%, ${CREAM} 100%)` }}>
      <div style={{ position: 'absolute', top: 0, right: 0 }}><Branch width={520} height={760} stroke={gold} delay={4} seed={11} /></div>
      <div style={{ position: 'absolute', bottom: 0, right: 0, transform: 'scaleY(-1)' }}><Branch width={520} height={760} stroke={gold} delay={20} seed={21} /></div>
      <AbsoluteFill style={{ padding: '260px 110px' }}>
        <Reveal delay={6}><GoldText accent={gold} style={{ fontFamily: `"${p.scriptFont}", cursive`, fontSize: 190 }}>Details</GoldText></Reveal>
        <div style={{ marginTop: 90 }}>
          {rows.map((row, i) => (
            <div key={i}>
              <Reveal delay={30 + i * step}>
                <div style={{ fontFamily: `"${p.serifFont}", serif`, color: gold, letterSpacing: 4, textTransform: 'uppercase' }}>
                  <div style={{ fontSize: 34 }}>{row.time}</div><div style={{ fontSize: 44, marginTop: 8 }}>{row.label}</div>
                </div>
              </Reveal>
              {i < rows.length - 1 && <DrawLine vertical delay={44 + i * step} length={Math.min(190, 760 / rows.length)} color={gold} thickness={3} style={{ marginTop: 30, marginBottom: 30 }} />}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function PhotoScene(p: InviteVideoProps) {
  return (
    <AbsoluteFill style={{ background: emeraldBg(p.background) }}>
      <AbsoluteFill style={{ height: '78%', overflow: 'hidden' }}><KenBurns src={p.photoUrl} fallback={`linear-gradient(160deg, #6f8f84, ${p.background})`} /></AbsoluteFill>
      <svg width="0" height="0"><filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="4" seed="3" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="120" /></filter></svg>
      <div style={{ position: 'absolute', left: -80, right: -80, bottom: -80, height: 760, background: emeraldBg(p.background), filter: 'url(#brush)' }} />
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150 }}>
        <Reveal delay={30}><div style={{ fontFamily: `"${p.serifFont}", serif`, color: p.accent, fontSize: 34, letterSpacing: 6, textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.6, padding: '0 90px' }}>We hope to see you on<br />our special day</div></Reveal>
        <Reveal delay={46}><GoldText accent={p.accent} style={{ fontFamily: `"${p.scriptFont}", cursive`, fontSize: 150, marginTop: 30, textAlign: 'center', lineHeight: 1.1, padding: '0 40px' }}>{p.hosts}</GoldText></Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
