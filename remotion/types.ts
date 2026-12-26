import type { SceneConfig, SceneTransition, TimelineItem, VideoStyle } from '@/lib/types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TRANSITION_FRAMES = 18;

export type InviteVideoProps = {
  style: VideoStyle;
  hosts: string;
  title: string;
  monogram: string;
  dateLabel: string;
  venue: string;
  address: string;
  message: string;
  timeline: TimelineItem[];
  photoUrl: string;
  primary: string;
  background: string;
  accent: string;
  scriptFont: string;
  serifFont: string;
  scenes: SceneConfig[];
  transition: SceneTransition;
};

export const defaultScenes: SceneConfig[] = [
  { id: 'cover', enabled: true, seconds: 9 },
  { id: 'details', enabled: true, seconds: 9 },
  { id: 'photo', enabled: true, seconds: 8 },
];

/** Total frames: scene lengths minus the overlap each transition consumes. */
export function totalFrames(scenes: SceneConfig[]): number {
  const on = scenes.filter((s) => s.enabled);
  const sum = on.reduce((n, s) => n + Math.round(s.seconds * FPS), 0);
  return Math.max(FPS, sum - Math.max(0, on.length - 1) * TRANSITION_FRAMES);
}
