import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, Sequence, useCurrentFrame } from 'remotion';
import Cloth, { type ClothColors } from '@/components/patterns/Cloth';
import ReliefShut from '@/components/templates/ReliefShut';
import { isRelief, isScene, namesOn, popOn, reliefDesigns, reliefFile, reliefFiles, sealFor } from '@/lib/relief';
import { fringe } from '@/components/templates/fringe';
import InviteCard from '@/components/templates/InviteCard';
import Monogram, { initials } from '@/components/templates/Monogram';
import { legible, luminance, readableOn } from '@/lib/color';
import { clock, longDate } from '@/lib/format';
import { clothColors, getTemplate } from '@/lib/templates';
import type { TemplateConfig, TemplateLayout } from '@/lib/types';
import { fontVariables, useClothFonts } from '../../shared/clothFonts';

export type ClothVideoProps = { templateId: string; config: TemplateConfig };
export const CLOTH_FPS = 30;
const WIPE = 24;
const COVER = 9 * CLOTH_FPS;
const CLOSING = 6 * CLOTH_FPS;
const STOP = 36;

const stops = (config: TemplateConfig) => (config.content.timeline ?? []).filter((item) => item.label).slice(0, 6);
const scheduleFrames = (config: TemplateConfig) => { const count = stops(config).length; return count ? 90 + count * STOP + 45 : 0; };
/** Openings that take longer than the rest push the whole film back. */
const leadFrames = (templateId: string) => { const { layout } = getTemplate(templateId); return isRelief(layout) ? Math.round(Math.max(0, (reliefDesigns[layout].length ?? 0) - 1.9) * CLOTH_FPS) : 0; };
export const clothFrames = (templateId: string, config: TemplateConfig) => leadFrames(templateId) + COVER + scheduleFrames(config) + CLOSING;

/** Sculpted artwork is painted through CSS, which a render does not wait for by itself. */
function useReliefArt(layout: TemplateLayout, theme: TemplateConfig['theme']) {
  const files = isRelief(layout) ? reliefFiles(layout, theme.seal).join() : '';
  const [handle] = useState(() => delayRender('Loading artwork'));
  useEffect(() => {
    Promise.all(files.split(',').filter(Boolean).map((file) => { const image = new Image(); image.src = reliefFile(file); return image.decode(); })).then(() => continueRender(handle), cancelRender);
  }, [files, handle]);
}

/** The film-like designs set small lines in their own faces, whatever the host picks for the names. */
const faces = (layout: TemplateLayout, chosen: string) => (isScene(layout) ? `${chosen}, var(--font-imperial), var(--font-marcellus)` : chosen);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const soft = Easing.bezier(0.22, 1, 0.36, 1);
const glide = Easing.bezier(0.65, 0, 0.35, 1);

/** Text comes out of a blur, the way the reference brings in each line. */
function Line({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + 24], [0, 1], { ...clamp, easing: soft });
  return <div style={{ opacity: t, filter: t < 1 ? `blur(${(1 - t) * 12}px)` : undefined, transform: `translateY(${(1 - t) * 22}px)`, ...style }}>{children}</div>;
}

function Rule({ at, color, width = 780 }: { at: number; color: string; width?: number }) {
  const t = interpolate(useCurrentFrame(), [at, at + 26], [0, 1], { ...clamp, easing: glide });
  return <div style={{ width, height: 3, background: color, transform: `scaleX(${t})` }} />;
}

/** Strips of cloth roll down one after another and carry the next scene in behind them. */
function Unroll({ children, kind, colors }: { children: ReactNode; kind: TemplateLayout; colors: ClothColors }) {
  const frame = useCurrentFrame();
  const strips = 5;
  // Once every strip is down, draw the scene whole so no seams are left.
  if (frame > 4 * 2.2 + WIPE) return <AbsoluteFill>{children}</AbsoluteFill>;
  return <AbsoluteFill>
    {Array.from({ length: strips }, (_, i) => {
      const start = [2, 0, 4, 1, 3][i] * 2.2;
      const top = interpolate(frame, [start, start + WIPE], [-120, 100], { ...clamp, easing: glide });
      const edge = 100 / strips;
      return <AbsoluteFill key={i} style={{ clipPath: `inset(0 ${100 - edge * (i + 1) - 0.05}% 0 ${edge * i}%)` }}>
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${Math.max(0, 100 - (top + 20))}% 0)` }}>{children}</AbsoluteFill>
        <div style={{ position: 'absolute', left: 0, right: 0, height: '20%', top: `${top}%`, boxShadow: '0 20px 40px rgb(0 0 0 / 35%)' }}><Cloth kind={kind} colors={colors} scale={2.2} /></div>
      </AbsoluteFill>;
    })}
  </AbsoluteFill>;
}

/** A sculpted invitation opens in the film the way it does on a phone. */
function Opening({ layout, config }: { layout: TemplateLayout; config: TemplateConfig }) {
  const at = (useCurrentFrame() - 24) / CLOTH_FPS;
  if (!isRelief(layout) || at > Math.max(3.2, reliefDesigns[layout].length ?? 0)) return null;
  return <AbsoluteFill style={{ containerType: 'size' }}><ReliefShut layout={layout} config={config} phase="opening" at={at} /></AbsoluteFill>;
}

function Doors({ kind, colors, letters }: { kind: TemplateLayout; colors: ClothColors; letters: string }) {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [36, 72], [0, 100], { ...clamp, easing: glide });
  const seal = interpolate(frame, [15, 33], [1, 0], clamp);
  if (open >= 100) return null;
  const door = (side: 'left' | 'right') => <div style={{ position: 'absolute', top: 0, bottom: 0, width: '50.1%', [side]: 0, overflow: 'hidden', transform: `translateX(${side === 'left' ? -open : open}%)`, boxShadow: '0 0 60px rgb(0 0 0 / 55%)' }}>
    <Cloth kind={kind} colors={colors} scale={2.2} />
    <div style={{ position: 'absolute', top: 0, bottom: 0, [side === 'left' ? 'right' : 'left']: 0, width: 26, background: colors[1], boxShadow: '0 0 18px rgb(0 0 0 / 40%)' }} />
  </div>;
  return <AbsoluteFill>
    {door('right')}{door('left')}
    <AbsoluteFill style={{ display: 'grid', placeItems: 'center', opacity: seal }}>
      <div style={{ display: 'grid', placeItems: 'center', width: 330, height: 330, transform: `scale(${1 + (1 - seal) * 0.12})`, borderRadius: '48% 52% 50% 50% / 52% 48% 53% 47%', background: `radial-gradient(circle at 36% 30%, color-mix(in srgb, ${colors[0]} 66%, #fff), ${colors[0]} 46%, color-mix(in srgb, ${colors[0]} 66%, #000))`, boxShadow: '0 22px 46px rgb(0 0 0 / 50%), inset 0 0 0 26px rgb(0 0 0 / 14%)', color: legible(colors[1], colors[0]), fontFamily: 'var(--font-ojuju)', fontWeight: 700, fontSize: 120 }}>{letters}</div>
    </AbsoluteFill>
  </AbsoluteFill>;
}

const ground = (color: string) => `radial-gradient(ellipse at 50% 28%, color-mix(in srgb, ${color} 84%, #fff), ${color} 52%, color-mix(in srgb, ${color} ${luminance(color) > 0.5 ? 93 : 72}%, #000))`;

/** Plain paper takes the colour of its wax once it is open, as it does on a phone. */
function opened(layout: TemplateLayout, config: TemplateConfig): TemplateConfig {
  if (layout !== 'paper') return config;
  const { wax } = sealFor(layout, clothColors(layout, config.theme), config.theme.seal);
  const pop = popOn(config.theme.backgroundColor, wax);
  return { ...config, theme: { ...config.theme, backgroundColor: wax, primaryColor: pop, accentColor: pop } };
}

export function ClothVideo({ templateId, config: sealed }: ClothVideoProps) {
  const { layout } = getTemplate(templateId);
  const config = opened(layout, sealed);
  const { content, theme } = config;
  const colors = clothColors(layout, theme);
  const ink = readableOn(colors[0]);
  const bright = layout === 'paper' ? colors[1] : isScene(layout) ? namesOn(colors) : legible(colors[1], colors[0]);
  const letters = initials(content);
  const timeline = stops(config);
  const schedule = scheduleFrames(config);
  const place = [content.venue, content.address].filter(Boolean);
  useClothFonts(faces(layout, theme.fontFamily), JSON.stringify(content) + letters);
  useReliefArt(layout, theme);
  const lead = leadFrames(templateId);
  const frame = useCurrentFrame() - lead;

  const nameSize = Math.min(theme.fontFamily.includes('imperial') ? 190 : 124, 1500 / Math.max(...content.hosts.split(/\s+/).map((word) => word.length), 8), 2700 / Math.max(content.hosts.length, 14));
  const shine = interpolate(((frame % 150) + 150) % 150, [0, 150], [130, -30]);
  // Longhands only: updating the `background` shorthand every frame would reset the text clip.
  const names: CSSProperties = { fontFamily: theme.fontFamily, fontSize: nameSize, fontWeight: theme.fontFamily.includes('ojuju') || theme.fontFamily.includes('ruqaa') ? 600 : 400, lineHeight: 1.15, padding: '0.08em 0.12em', textWrap: 'balance', backgroundImage: `linear-gradient(105deg, ${bright} 38%, color-mix(in srgb, ${bright} ${luminance(colors[0]) > 0.5 ? 78 : 45}%, #fff) 50%, ${bright} 62%)`, backgroundPosition: `${shine}% 0`, backgroundSize: '300% 100%', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
  const column: CSSProperties = { alignItems: 'center', justifyContent: 'center', padding: '0 90px', textAlign: 'center', color: ink, fontFamily: 'var(--font-body)', fontSize: 38, lineHeight: 1.45 };
  const veil = <AbsoluteFill style={{ opacity: 0.13, maskImage: 'radial-gradient(ellipse at 50% 45%, transparent 35%, #000 90%)' }}><Cloth kind={layout} colors={colors} scale={2.4} /></AbsoluteFill>;

  const closing = <AbsoluteFill style={{ background: ground(colors[0]) }}>
    {veil}
    {content.photoUrl ? <div style={{ position: 'absolute', inset: '0 0 38%', overflow: 'hidden', clipPath: fringe }}><Zoom src={content.photoUrl} /></div> : null}
    <AbsoluteFill style={{ ...column, justifyContent: content.photoUrl ? 'flex-end' : 'center', paddingBottom: content.photoUrl ? 100 : 0, gap: 16 }}>
      {content.photoUrl ? null : <Line at={20} style={{ marginBottom: 40 }}><Monogram templateId={templateId} config={config} size={420} /></Line>}
      <Line at={34}>We hope to see you there</Line>
      <Line at={50} style={names}>{content.hosts}</Line>
      <Line at={70} style={{ fontWeight: 600 }}>{longDate(content.eventDate)}</Line>
    </AbsoluteFill>
  </AbsoluteFill>;

  return <AbsoluteFill style={{ ...fontVariables, '--thread': colors[1], '--ground': colors[0], '--face': theme.fontFamily, '--names-on-ground': bright, background: colors[0] } as CSSProperties}>
    <AbsoluteFill style={{ background: ground(colors[0]) }}>
      {veil}
      <Sequence from={lead}><AbsoluteFill style={column}>
        <Monogram templateId={templateId} config={config} size={560} drawn={interpolate(frame, [48, 96], [0, 1], { ...clamp, easing: glide })}><Line at={62}>{letters}</Line></Monogram>
        <Line at={88} style={{ marginTop: 76, fontSize: 36, fontWeight: 600 }}>{content.greeting}</Line>
        <Line at={98} style={{ marginTop: 6 }}>{content.title}</Line>
        <Line at={112} style={{ marginTop: 12, ...names }}>{content.hosts}</Line>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 20, marginTop: 34 }}>
          <Rule at={140} color={bright} />
          <Line at={156} style={{ fontSize: 42, fontWeight: 700 }}>{longDate(content.eventDate)}{content.eventTime ? `, ${clock(content.eventTime)}` : ''}</Line>
          <Rule at={140} color={bright} />
        </div>
        <Line at={178} style={{ marginTop: 30 }}>{place.map((line) => <div key={line}>{line}</div>)}</Line>
      </AbsoluteFill></Sequence>
    </AbsoluteFill>
    {isRelief(layout) ? <Opening layout={layout} config={sealed} /> : <Doors kind={layout} colors={colors} letters={letters} />}

    {schedule ? <Sequence from={lead + COVER}><Unroll kind={layout} colors={colors}>
      <AbsoluteFill style={{ background: '#fffaf1', color: '#24121c', fontFamily: 'var(--font-body)' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 190, borderLeft: `10px solid ${colors[1]}` }}><Cloth kind={layout} colors={colors} scale={2} /></div>
        <AbsoluteFill style={{ justifyContent: 'center', padding: '0 270px 0 100px' }}>
          <Line at={26} style={{ marginBottom: 70, color: legible(colors[0], '#fffaf1'), fontFamily: theme.fontFamily, fontSize: theme.fontFamily.includes('imperial') ? 140 : 96, lineHeight: 1.05, fontWeight: 600 }}>Order of the day</Line>
          {timeline.map((item, index) => <div key={index}>
            <Line at={44 + index * STOP}><div style={{ fontSize: 34, opacity: 0.75 }}>{item.time}</div><div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.25 }}>{item.label}</div></Line>
            {index < timeline.length - 1 ? <Thread at={56 + index * STOP} color={colors[0]} height={timeline.length > 4 ? 60 : 110} /> : null}
          </div>)}
        </AbsoluteFill>
      </AbsoluteFill>
    </Unroll></Sequence> : null}

    <Sequence from={lead + COVER + schedule}><Unroll kind={layout} colors={colors}>{closing}</Unroll></Sequence>
  </AbsoluteFill>;
}

function Thread({ at, color, height }: { at: number; color: string; height: number }) {
  const t = interpolate(useCurrentFrame(), [at, at + 24], [0, 1], { ...clamp, easing: glide });
  return <div style={{ width: 4, height, margin: '24px 0 24px 4px', background: color, transform: `scaleY(${t})`, transformOrigin: 'top' }} />;
}

function Zoom({ src }: { src: string }) {
  const scale = interpolate(useCurrentFrame(), [0, CLOSING], [1, 1.12], clamp);
  return <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }} />;
}

/** The card on its own, for a picture or a printer. */
export function ClothCard({ templateId, config, width }: ClothVideoProps & { width: number }) {
  useClothFonts(faces(getTemplate(templateId).layout, config.theme.fontFamily), JSON.stringify(config.content));
  useReliefArt(getTemplate(templateId).layout, config.theme);
  return <AbsoluteFill style={{ ...fontVariables, '--u': `${width / 84}px` } as CSSProperties}><InviteCard templateId={templateId} config={config} clothScale={(0.42 * width) / 360} /></AbsoluteFill>;
}
