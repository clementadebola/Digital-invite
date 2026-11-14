import { create } from 'zustand';
import { getTemplate } from '@/lib/templates';
import type { AnimationPreset, TemplateConfig } from '@/lib/types';

interface EditorStore {
  templateId: string;
  config: TemplateConfig;
  setTemplate: (id: string) => void;
  loadInvite: (templateId: string, config: TemplateConfig) => void;
  updateTheme: (key: keyof TemplateConfig['theme'], value: string) => void;
  updateContent: (key: keyof TemplateConfig['content'], value: string) => void;
  updateAnimation: (key: 'duration', value: number) => void;
  setAnimationPreset: (preset: AnimationPreset) => void;
}

const starter = getTemplate('wedding-atelier');

export const useEditorStore = create<EditorStore>((set) => ({
  templateId: starter.id,
  config: starter.config,
  setTemplate: (id) => {
    const template = getTemplate(id);
    set({ templateId: template.id, config: template.config });
  },
  loadInvite: (templateId, config) => set({ templateId, config }),
  updateTheme: (key, value) => set((state) => ({ config: { ...state.config, theme: { ...state.config.theme, [key]: value } } })),
  updateContent: (key, value) => set((state) => ({ config: { ...state.config, content: { ...state.config.content, [key]: value } } })),
  updateAnimation: (key, value) => set((state) => ({ config: { ...state.config, animation: { ...state.config.animation, [key]: value } } })),
  setAnimationPreset: (preset) => set((state) => ({ config: { ...state.config, animation: { ...state.config.animation, preset } } })),
}));