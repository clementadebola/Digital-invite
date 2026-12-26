import type { CSSProperties } from 'react';
import type { TemplateConfig } from '@/lib/types';

export type ShutProps = { config: TemplateConfig; phase: 'closed' | 'opening' | 'open'; at?: number };

/** Holds every animation at one moment, so a video can step through an opening. */
export const frozen = (at?: number) => (at === undefined ? {} : { '--at': `${at}s`, '--play': 'paused' }) as CSSProperties;
