import type { CSSProperties, ReactNode } from 'react';
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

/** Fade + rise in, starting at `delay` frames. */
export function Reveal({ delay = 0, y = 40, children, style }: { delay?: number; y?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 28 });
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * y}px)`, ...style }}>{children}</div>;
}

/** A line that draws itself along one axis. */
export function DrawLine({ delay = 0, length, vertical, color, thickness = 3, duration = 24, style }: { delay?: number; length: number; vertical?: boolean; color: string; thickness?: number; duration?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return <div style={{ background: color, width: vertical ? thickness : length * p, height: vertical ? length * p : thickness, ...style }} />;
}

/** Slow zoom/pan photo (Ken Burns) that fills its parent. */
export function KenBurns({ src, fallback, from = 1.04, to = 1.18 }: { src: string; fallback: string; from?: number; to?: number }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1]);
  const scale = from + (to - from) * t;
  const style: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${(t - 0.5) * -40}px)` };
  return src ? <Img src={src} style={style} /> : <div style={{ ...style, background: fallback }} />;
}

/** SVG path that draws on via stroke-dashoffset. */
export function DrawPath({ d, delay = 0, duration = 60, stroke, width = 3, fill = 'none' }: { d: string; delay?: number; duration?: number; stroke: string; width?: number; fill?: string }) {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={stroke} strokeWidth={width} fill={fill} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Gold foil text with an optional shimmer sweep. */
export function GoldText({ children, accent, style, shimmer }: { children: ReactNode; accent: string; style?: CSSProperties; shimmer?: boolean }) {
  const frame = useCurrentFrame();
  const pos = shimmer ? interpolate(frame % 120, [0, 120], [-50, 150]) : 50;
  return <div style={{ backgroundImage: `linear-gradient(110deg, ${accent} 0%, #fff3cf ${pos}%, ${accent} ${pos + 25}%, ${accent} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', ...style }}>{children}</div>;
}
