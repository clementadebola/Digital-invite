import { create } from 'zustand';
import { getTemplate } from '@/lib/templates';
import type { AnimationPreset, TemplateConfig } from '@/lib/types';

interface EditorStore {
  templateId: string;
  config: TemplateConfig;
  setTemplate: (id: string) => void;
  /** Changes the design and its colours but keeps whatever the host has typed. */
  swapDesign: (id: string) => void;
  patchTheme: (change: Partial<TemplateConfig['theme']>) => void;
  loadInvite: (templateId: string, config: TemplateConfig) => void;
  updateTheme: (key: keyof TemplateConfig['theme'], value: string) => void;
  updateContent: <K extends keyof TemplateConfig['content']>(key: K, value: TemplateConfig['content'][K]) => void;
  updateAnimation: (key: 'duration', value: number) => void;
  setAnimationPreset: (preset: AnimationPreset) => void;
}

const starter = getTemplate('alaari');

export const useEditorStore = create<EditorStore>((set) => ({
  templateId: starter.id,
  config: starter.config,
  setTemplate: (id) => {
    const template = getTemplate(id);
    set({ templateId: template.id, config: template.config });
  },
  swapDesign: (id) => set((state) => {
    const template = getTemplate(id);
    const untouched = JSON.stringify(state.config.content) === JSON.stringify(getTemplate(state.templateId).config.content);
    return { templateId: template.id, config: untouched ? { ...template.config, animation: state.config.animation } : { ...state.config, theme: template.config.theme } };
  }),
  patchTheme: (change) => set((state) => ({ config: { ...state.config, theme: { ...state.config.theme, ...change } } })),
  loadInvite: (templateId, config) => set({ templateId, config }),
  updateTheme: (key, value) => set((state) => ({ config: { ...state.config, theme: { ...state.config.theme, [key]: value } } })),
  updateContent: (key, value) => set((state) => ({ config: { ...state.config, content: { ...state.config.content, [key]: value } } })),
  updateAnimation: (key, value) => set((state) => ({ config: { ...state.config, animation: { ...state.config.animation, [key]: value } } })),
  setAnimationPreset: (preset) => set((state) => ({ config: { ...state.config, animation: { ...state.config.animation, preset } } })),
}));