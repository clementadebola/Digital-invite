import type { ClothColors } from '@/components/patterns/Cloth';
import type { SealShape, SealStyle, TemplateLayout } from '@/lib/types';
import { contrast, legible, luminance, mix } from '@/lib/color';

/** Designs sculpted by scripts/relief-art.mjs instead of drawn as flat cloth. */
export type ReliefLayout = 'lace' | 'agbada' | 'coral' | 'gate' | 'paper' | SceneLayout;
/** The designs that open like a short film: light along a pressed envelope, a key in a lock, a curtain of lights. */
export type SceneLayout = 'glow' | 'lock' | 'veil';
export type ReliefPiece = 'wall' | 'top' | 'foot' | 'ring';
type Paint = 'ground' | 'thread' | 'second' | 'light' | 'mesh';
type Design = {
  /** How the closed invitation comes apart. */
  opening: 'flap' | 'doors' | 'curtain' | 'gate' | SceneLayout;
  /** The inside is printed on this instead of the invitation's own cloth. Pale is a tint of the cloth. */
  inside?: 'cream' | 'pale';
  /** There is no seal on the closed face. */
  unsealed?: boolean;
  /** Seconds from the tap until the closed face is gone, when it takes longer than the usual opening. */
  length?: number;
  /** Artwork used only by the closed face or the cover. */
  extra?: string[];
  shape: SealShape;
  /** The repeat of the wall in artwork pixels. */
  tile: [number, number];
  /** Which of the invitation's colours each part of a piece takes. */
  paint: Record<ReliefPiece, Paint[]>;
};

export const reliefDesigns: Record<ReliefLayout, Design> = {
  lace: { opening: 'flap', shape: 'wax', tile: [360, 360], paint: { wall: ['mesh', 'thread'], top: ['second', 'thread', 'light'], foot: ['second', 'thread', 'light'], ring: ['second'] } },
  agbada: { opening: 'doors', shape: 'badge', tile: [300, 300], paint: { wall: ['thread', 'second'], top: ['thread', 'second'], foot: ['thread', 'second'], ring: ['thread'] } },
  coral: { opening: 'curtain', shape: 'beads', tile: [240, 336], paint: { wall: ['thread', 'second'], top: ['thread', 'second', 'light'], foot: ['thread', 'second', 'light'], ring: ['thread'] } },
  paper: { opening: 'flap', shape: 'wax', tile: [520, 520], paint: { wall: ['ground'], top: [], foot: [], ring: [] } },
  gate: { opening: 'gate', shape: 'wax', inside: 'cream', tile: [340, 340], paint: { wall: ['thread', 'second'], top: ['thread', 'second'], foot: ['thread', 'second'], ring: ['thread'] } },
  glow: { opening: 'glow', length: 5.2, shape: 'wax', tile: [420, 420], extra: ['glow-face-a'], paint: { wall: ['ground'], top: ['mesh', 'thread'], foot: ['mesh', 'thread'], ring: [] } },
  lock: { opening: 'lock', length: 6.7, unsealed: true, shape: 'wax', tile: [300, 300], extra: ['lock-plate-a', 'lock-key-a'], paint: { wall: ['mesh'], top: ['thread', 'light', 'light'], foot: ['thread'], ring: [] } },
  veil: { opening: 'veil', length: 2.1, unsealed: true, inside: 'pale', shape: 'wax', tile: [240, 240], extra: ['veil-side-a', 'veil-side-c'], paint: { wall: ['light'], top: ['mesh', 'thread', 'light'], foot: ['mesh', 'thread', 'light'], ring: [] } },
};

const scenes: TemplateLayout[] = ['glow', 'lock', 'veil'];
export const isScene = (layout: TemplateLayout): layout is SceneLayout => scenes.includes(layout);
/** Printed on smooth card, not woven cloth. */
export const onCard = (layout: ReliefLayout) => layout === 'paper' || isScene(layout);

export const isRelief = (layout: TemplateLayout): layout is ReliefLayout => layout in reliefDesigns;

/** Files live in public/; a video render serves them from its own folder. */
export function reliefFile(name: string): string {
  const base = typeof window === 'undefined' ? '' : ((window as { remotion_staticBase?: string }).remotion_staticBase ?? '');
  return `${base}/relief/${name}.webp`;
}

export function reliefParts(layout: ReliefLayout, piece: ReliefPiece, [ground, thread, second, light]: ClothColors) {
  const colors: Record<Paint, string> = { ground, thread, second, light, mesh: mix(ground, second, 0.32) };
  return reliefDesigns[layout].paint[piece].map((paint, index) => ({ file: `${layout}-${piece}-${'abc'[index]}`, color: colors[paint] }));
}

const sealArt: Record<SealShape, string> = { wax: 'lace-seal', badge: 'agbada-seal', beads: 'coral-seal' };

/** The seal's shape, colours and lettering, with the design filling in whatever the host has not chosen. */
export function sealFor(layout: ReliefLayout, [ground, thread, second]: ClothColors, style: SealStyle = {}) {
  const shape = style.shape ?? reliefDesigns[layout].shape;
  const wax = style.wax ?? { lace: second, agbada: ground, coral: second, gate: thread, paper: thread, glow: thread, lock: thread, veil: thread }[layout];
  const dark = luminance(wax) < 0.25;
  // Trim that would vanish into the wax is lifted or deepened away from it.
  const trim = contrast(thread, wax) >= 1.5 ? thread : mix(wax, dark ? '#ffffff' : '#2a0f1c', 0.5);
  const paint = { wax: [wax], badge: [trim, contrast(second, wax) >= 1.5 ? second : trim, wax], beads: [thread, wax] }[shape];
  return {
    shape, wax, emblem: style.emblem ?? 'initials',
    parts: paint.map((color, index) => ({ file: `${sealArt[shape]}-${'abc'[index]}`, color })),
    ink: shape === 'badge' ? legible(trim, wax) : mix(wax, dark ? '#ffffff' : '#1c1016', 0.72),
  };
}

/** Colours for the inside of the card, which some designs print on cream. */
export const insideColors = (layout: ReliefLayout, colors: ClothColors): ClothColors => {
  const { inside } = reliefDesigns[layout];
  return inside ? [inside === 'cream' ? '#fffaf2' : mix(colors[0], '#ffffff', 0.86), colors[1], colors[0], colors[3]] : colors;
};

/** Every file a design can use, so a video render can wait for them. */
export const reliefFiles = (layout: ReliefLayout, style?: SealStyle) => [onCard(layout) ? 'paper-grain' : 'weave', ...(reliefDesigns[layout].extra ?? []),
  ...(['wall', 'top', 'foot', 'ring'] as const).flatMap((piece) => reliefDesigns[layout].paint[piece].map((_, index) => `${layout}-${piece}-${'abc'[index]}`)),
  ...sealFor(layout, ['#000000', '#000000', '#000000', '#000000'], style).parts.map(({ file }) => file)];

/** The names: bright thread on dark cloth, a deep shade of the second thread on pale cloth. */
export function namesOn([ground, thread, second]: ClothColors): string {
  return luminance(ground) > 0.25 ? legible(mix(second, '#2a0f1c', 0.6), ground) : legible(thread, ground);
}

/** The one strong colour for big type on a plain paper design: the wax if it stands out, otherwise plain light or dark. */
export const popOn = (wax: string, ground: string): string => (contrast(wax, ground) >= 3 ? wax : legible(mix(ground, luminance(ground) > 0.25 ? '#000000' : '#ffffff', 0.8), ground));

/** Envelope colours, each with the wax that goes with it. */
export const papers: { name: string; paper: string; wax: string }[] = [
  { name: 'Ivory', paper: '#f1efe2', wax: '#c8452f' }, { name: 'Lime', paper: '#e9efb4', wax: '#dd5128' }, { name: 'Blush', paper: '#f5d0d0', wax: '#8e1236' }, { name: 'Fuchsia', paper: '#f0459f', wax: '#0d3f32' },
  { name: 'Red', paper: '#cf2a24', wax: '#f3cf9f' }, { name: 'Oxblood', paper: '#6b1226', wax: '#d9a441' }, { name: 'Clay', paper: '#c25c3a', wax: '#f6ead8' }, { name: 'Mango', paper: '#f5b32e', wax: '#7a1f3d' },
  { name: 'Sage', paper: '#c3cfae', wax: '#3c5138' }, { name: 'Emerald', paper: '#2f9a63', wax: '#26282c' }, { name: 'Forest', paper: '#124c3c', wax: '#e8b7b0' }, { name: 'Sky', paper: '#b9d0ee', wax: '#22356b' },
  { name: 'Cobalt', paper: '#2c48c7', wax: '#f4f0e4' }, { name: 'Midnight', paper: '#1d1f52', wax: '#dfe0ee' }, { name: 'Lilac', paper: '#d4c6ef', wax: '#4b2a78' }, { name: 'Charcoal', paper: '#2a2a2e', wax: '#d8452f' },
];
