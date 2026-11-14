export type AnimationPreset = 'envelope' | 'fade' | 'float';
export type TemplateLayout = 'romantic' | 'garden' | 'editorial' | 'soft' | 'modern' | 'golden';

export interface TemplateConfig {
  theme: {
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
  };
  content: {
    title: string;
    hosts: string;
    eventDate: string;
    eventTime: string;
    venue: string;
    address: string;
  };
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