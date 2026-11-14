import type { AnimationPreset, TemplateConfig, TemplateLayout } from '@/lib/types';

export interface InvitationTemplate {
  id: string;
  title: string;
  eventType: string;
  description: string;
  gradient: string;
  layout: TemplateLayout;
  preview: { overline: string; title: string; detail: string };
  config: TemplateConfig;
}

const config = (title: string, hosts: string, date: string, time: string, venue: string, address: string, accent: string, background: string, preset: AnimationPreset): TemplateConfig => ({
  theme: { primaryColor: accent, backgroundColor: background, fontFamily: 'Georgia, serif' },
  content: { title, hosts, eventDate: date, eventTime: time, venue, address },
  animation: { duration: 0.8, preset },
});

export const starterTemplates: InvitationTemplate[] = [
  { id: 'wedding-atelier', title: 'The Atelier', eventType: 'Wedding', description: 'Painterly florals and modern romance', gradient: 'linear-gradient(145deg, #806b82, #b58f9b 54%, #d5b9a9)', layout: 'romantic', preview: { overline: 'Together with their families', title: 'A day to remember', detail: 'Avery & Morgan - June 14' }, config: config('Together with their families', 'Avery & Morgan', '2027-06-14', '16:30', 'The Glasshouse', 'Hudson Valley, New York', '#ead0c0', '#4c3d4c', 'envelope') },
  { id: 'birthday-garden', title: 'Garden Party', eventType: 'Birthday', description: 'A joyful toast under the sun', gradient: 'linear-gradient(145deg, #426c5c, #72987b 58%, #c0b078)', layout: 'garden', preview: { overline: 'One more trip around the sun', title: 'Come celebrate', detail: 'Sunday brunch - 2:00 pm' }, config: config('One more trip around the sun', 'Jordan Lee', '2027-08-09', '14:00', 'The Conservatory', 'Brooklyn, New York', '#e8d8a6', '#294438', 'float') },
  { id: 'corporate-evening', title: 'After Hours', eventType: 'Corporate', description: 'A polished invitation to connect', gradient: 'linear-gradient(145deg, #192c47, #375b6d 57%, #b07859)', layout: 'editorial', preview: { overline: 'An evening with Northstar', title: 'Ideas after hours', detail: 'A night to connect - 6:30 pm' }, config: config('An evening with Northstar', 'Northstar Studio', '2026-10-22', '18:30', 'The Foundry', 'Manhattan, New York', '#d2ad82', '#17263a', 'fade') },
  { id: 'baby-shower', title: 'Little Wonder', eventType: 'Baby shower', description: 'A sweet welcome for someone new', gradient: 'linear-gradient(145deg, #8b9c9e, #b4c7c0 55%, #e1c7b3)', layout: 'soft', preview: { overline: 'A little one is on the way', title: 'Join the shower', detail: 'A little love, a lot of joy' }, config: config('A little one is on the way', 'The Parkers', '2027-09-06', '11:00', 'Willow House', 'Brooklyn, New York', '#fff1dc', '#617a78', 'envelope') },
  { id: 'graduation-day', title: 'The Next Chapter', eventType: 'Graduation', description: 'Celebrate every late night and leap', gradient: 'linear-gradient(145deg, #363c70, #6972a2 55%, #d0a86d)', layout: 'modern', preview: { overline: 'A milestone worth celebrating', title: 'The next chapter', detail: 'Class of 2026 - You are invited' }, config: config('A milestone worth celebrating', 'Taylor Morgan', '2027-05-30', '16:00', 'The Alumni House', 'Cambridge, Massachusetts', '#e1c384', '#282d58', 'fade') },
  { id: 'anniversary-evening', title: 'Golden Hour', eventType: 'Anniversary', description: 'An evening for the years and stories', gradient: 'linear-gradient(145deg, #775c40, #a77e55 55%, #d6ba8c)', layout: 'golden', preview: { overline: 'Twenty-five years, still choosing you', title: 'An evening together', detail: 'Dinner, dancing, and old stories' }, config: config('Twenty-five years, still choosing you', 'Chris & Robin', '2027-11-07', '18:00', 'Maison Rose', 'New York, New York', '#f0d9a8', '#59432f', 'envelope') },
];

export function getTemplate(id: string): InvitationTemplate {
  return starterTemplates.find((template) => template.id === id) ?? starterTemplates[0];
}