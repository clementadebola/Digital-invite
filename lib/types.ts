export type AnimationPreset = 'envelope' | 'fade' | 'float';
/** Each layout is named after the cloth it is drawn from. lace, agbada, coral, gate, paper, glow, lock and veil are sculpted (see lib/relief.ts). */
export type TemplateLayout = 'asooke' | 'beads' | 'uli' | 'arewa' | 'adire' | 'danfo' | 'kente' | 'remembrance' | 'bogolan' | 'lace' | 'agbada' | 'coral' | 'gate' | 'paper' | 'glow' | 'lock' | 'veil' | 'video';

export type VideoStyle = 'emerald' | 'blush' | 'midnight' | 'minimal';
export type SceneId = 'cover' | 'details' | 'photo';
export type SceneTransition = 'fade' | 'slide' | 'wipe';
export interface TimelineItem { time: string; label: string }
export interface AsoEbi { colors: string[]; note: string }
export interface GiftAccount { bank: string; accountName: string; accountNumber: string }
export interface SceneConfig { id: SceneId; enabled: boolean; seconds: number }
export interface VideoConfig { style: VideoStyle; scenes: SceneConfig[]; transition: SceneTransition }

export type SealShape = 'wax' | 'badge' | 'beads';
export type SealEmblem = 'initials' | 'heart' | 'hibiscus' | 'crown' | 'drum' | 'cowrie' | 'note' | 'star';
/** Anything left out follows the design. */
export interface SealStyle { shape?: SealShape; wax?: string; emblem?: SealEmblem }

export interface TemplateConfig {
  theme: {
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
    accentColor?: string;
    scriptFont?: string;
    serifFont?: string;
    seal?: SealStyle;
  };
  content: {
    title: string;
    hosts: string;
    eventDate: string;
    eventTime: string;
    venue: string;
    address: string;
    message?: string;
    monogram?: string;
    timeline?: TimelineItem[];
    photoUrl?: string;
    greeting?: string;
    asoEbi?: AsoEbi;
    gift?: GiftAccount;
    rsvpContacts?: string;
  };
  video?: VideoConfig;
  animation: {
    duration: number;
    preset: AnimationPreset;
  };
}

export interface InvitationData {
  id?: string;
  templateId: string;
  slug: string;
  config: TemplateConfig;
}