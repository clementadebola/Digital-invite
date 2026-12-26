import type { ClothColors } from '@/components/patterns/Cloth';
import type { AnimationPreset, SealStyle, TemplateConfig, TemplateLayout } from '@/lib/types';

export interface InvitationTemplate {
  id: string;
  title: string;
  eventType: string;
  description: string;
  layout: TemplateLayout;
  config: TemplateConfig;
  /** Shown only on the sample page. Hosts add their own. */
  samplePhoto?: string;
}

type Sample = {
  id: string; title: string; eventType: string; description: string; layout: TemplateLayout;
  ground: string; thread: string; second: string; font: string; preset?: AnimationPreset; seal?: SealStyle; samplePhoto?: string;
  content: TemplateConfig['content'];
};

const make = ({ ground, thread, second, font, preset = 'envelope', seal, content, ...rest }: Sample): InvitationTemplate => ({
  ...rest,
  config: {
    theme: { primaryColor: thread, backgroundColor: ground, accentColor: second, fontFamily: font, ...(seal ? { seal } : {}) },
    content,
    animation: { duration: 0.8, preset },
  },
});

export const starterTemplates: InvitationTemplate[] = [
  make({
    id: 'ivory', title: 'Ivory', eventType: 'Wedding', layout: 'paper',
    description: 'Plain ivory paper, red wax', ground: '#f1efe2', thread: '#c8452f', second: '#c8452f', font: 'var(--font-fraunces), Georgia, serif',
    content: {
      greeting: 'You are invited', title: 'The wedding of', hosts: 'Tara & Kelechi', eventDate: '2027-08-14', eventTime: '14:00', venue: 'The Boathouse', address: 'Victoria Island, Lagos',
      message: 'Good food, a short ceremony, and a dance floor by the water.',
      timeline: [{ time: '2:00 PM', label: 'Ceremony' }, { time: '3:00 PM', label: 'Drinks on the deck' }, { time: '5:00 PM', label: 'Dinner' }, { time: '7:30 PM', label: 'Dancing' }],
    },
  }),
  make({
    id: 'fuchsia', title: 'Fuchsia', eventType: 'Birthday', layout: 'paper',
    description: 'Hot pink envelope, forest green wax', ground: '#f0459f', thread: '#0d3f32', second: '#0d3f32', font: 'var(--font-ojuju), system-ui, sans-serif', seal: { emblem: 'star' },
    content: {
      greeting: 'Clear your Saturday', title: 'It is a big one', hosts: 'Zainab is 30', eventDate: '2027-02-27', eventTime: '19:00', venue: 'The Courtyard', address: 'Wuse 2, Abuja',
      message: 'Dinner first, then we move the tables. Bring your best shoes and a story about me.',
      timeline: [{ time: '7:00 PM', label: 'Doors and cocktails' }, { time: '8:30 PM', label: 'Dinner' }, { time: '10:00 PM', label: 'DJ till late' }],
    },
  }),
  make({
    id: 'palm', title: 'Palm', eventType: 'Concert', layout: 'paper',
    description: 'Emerald and charcoal, for a night of music', ground: '#2f9a63', thread: '#26282c', second: '#e9efb4', font: 'var(--font-ojuju), system-ui, sans-serif', seal: { emblem: 'note' },
    content: {
      greeting: 'One night only', title: 'Live in Lagos', hosts: 'Palm Sound', eventDate: '2027-12-29', eventTime: '20:00', venue: 'The Amphitheatre', address: 'Lekki, Lagos',
      message: 'Six bands, one stage, open air. Come early for the good spots.',
      timeline: [{ time: '6:00 PM', label: 'Gates and food stalls' }, { time: '8:00 PM', label: 'First band' }, { time: '11:00 PM', label: 'Headline set' }],
    },
  }),
  make({
    id: 'midnight', title: 'Midnight', eventType: 'Corporate', layout: 'paper',
    description: 'Deep navy with a pearl seal', ground: '#1d1f52', thread: '#dfe0ee', second: '#dfe0ee', font: 'var(--font-fraunces), Georgia, serif',
    content: {
      greeting: 'Black tie', title: 'An evening with', hosts: 'The Meridian Fund', eventDate: '2027-10-08', eventTime: '18:30', venue: 'The Gallery', address: 'Westlands, Nairobi',
      message: 'A dinner for the founders, partners and friends who built this year with us.',
      timeline: [{ time: '6:30 PM', label: 'Champagne reception' }, { time: '7:30 PM', label: 'Dinner' }, { time: '9:00 PM', label: 'Awards' }],
    },
  }),
  make({
    id: 'ember', title: 'Ember', eventType: 'Wedding', layout: 'glow', samplePhoto: '/people/couple-olive.jpg',
    description: 'Pressed plum card that lights up', ground: '#4a3040', thread: '#dca184', second: '#8d6478', font: 'var(--font-marcellus), Georgia, serif', seal: { emblem: 'hibiscus' },
    content: {
      greeting: 'You are invited', title: 'The wedding of', hosts: 'Amara & Tunde', eventDate: '2027-11-20', eventTime: '16:00', venue: 'The Orangery', address: 'Ikoyi, Lagos',
      message: 'An evening wedding, a long table, and the people we love most around it.',
      timeline: [{ time: '4:00 PM', label: 'Ceremony' }, { time: '5:30 PM', label: 'Cocktails in the garden' }, { time: '7:00 PM', label: 'Dinner' }, { time: '9:00 PM', label: 'First dance' }],
    },
  }),
  make({
    id: 'keyhole', title: 'Keyhole', eventType: 'Wedding', layout: 'lock', samplePhoto: '/people/couple-green.jpg',
    description: 'A gold lock, a key and a chandelier', ground: '#f7e8e4', thread: '#c98f45', second: '#d99a92', font: 'var(--font-imperial), cursive',
    content: {
      greeting: 'Together with their families', title: 'The wedding of', hosts: 'Simi & Jide', eventDate: '2027-05-29', eventTime: '14:00', venue: 'The Grand Ballroom', address: 'Maitama, Abuja',
      message: 'You have held a key to our lives for years. Come and unlock this one with us.',
      timeline: [{ time: '2:00 PM', label: 'Ceremony' }, { time: '3:30 PM', label: 'Champagne and photographs' }, { time: '5:00 PM', label: 'Reception' }, { time: '8:00 PM', label: 'Dancing' }],
    },
  }),
  make({
    id: 'crossover', title: 'Crossover', eventType: 'New Year’s Eve', layout: 'veil',
    description: 'A curtain of lights over a palm garden', ground: '#2c3278', thread: '#c79a3c', second: '#9aa3ea', font: 'var(--font-imperial), cursive',
    content: {
      greeting: 'Save the date', title: 'Dinner, music and the countdown', hosts: 'Crossover Night', eventDate: '2027-12-31', eventTime: '20:00', venue: 'The Palm Garden', address: 'Lekki, Lagos',
      message: 'Dress up, bring the people you want beside you at midnight, and leave the old year at the door.',
      timeline: [{ time: '8:00 PM', label: 'Dinner under the palms' }, { time: '10:00 PM', label: 'Live band' }, { time: '11:55 PM', label: 'The countdown' }, { time: '12:05 AM', label: 'Fireworks and dancing' }],
    },
  }),
  make({
    id: 'adunni', title: 'Àdùnní', eventType: 'White wedding', layout: 'lace',
    description: 'Cord lace, pearls and white hibiscus', ground: '#ecd9c8', thread: '#fff6ee', second: '#bd9152', font: 'var(--font-imperial), cursive',
    content: {
      greeting: 'Together with their families', title: 'The wedding of', hosts: 'Ifeoluwa & Damilare', eventDate: '2027-09-18', eventTime: '11:00', venue: 'St. Michael’s Chapel', address: 'Ikoyi, Lagos',
      message: 'We prayed for this day, and we cannot picture it without you.',
      timeline: [{ time: '11:00 AM', label: 'Church service' }, { time: '1:00 PM', label: 'Family photographs' }, { time: '2:30 PM', label: 'Reception' }, { time: '7:00 PM', label: 'After party' }],
      asoEbi: { colors: ['#ecd9c8', '#bd9152'], note: 'Champagne lace with a bronze gele or fila.' },
    },
  }),
  make({
    id: 'oge', title: 'Oge', eventType: 'Wedding', layout: 'gate',
    description: 'Red gatefold tied with a cord bow', ground: '#b80f1c', thread: '#d9a441', second: '#e23a3f', font: 'var(--font-marcellus), Georgia, serif',
    content: {
      greeting: 'You are warmly invited', title: 'The wedding of', hosts: 'Chioma & Tobenna', eventDate: '2027-12-18', eventTime: '12:00', venue: 'The Glass House', address: 'Enugu',
      message: 'We are tying the knot. Come and help us pull it tight.',
      timeline: [{ time: '12:00 PM', label: 'Wedding ceremony' }, { time: '2:00 PM', label: 'Lunch' }, { time: '4:00 PM', label: 'Cake, speeches and dancing' }],
      asoEbi: { colors: ['#b80f1c', '#d9a441'], note: 'Red lace or george, with gold gele or cap.' },
    },
  }),
  make({
    id: 'agbada', title: 'Agbádá', eventType: 'Traditional wedding', layout: 'agbada',
    description: 'Gold hand embroidery on deep teal', ground: '#0d4a52', thread: '#e0b04a', second: '#f3e2b0', font: 'var(--font-marcellus), Georgia, serif',
    content: {
      greeting: 'Ẹ káàbọ̀', title: 'Traditional wedding of', hosts: 'Morayo & Adeleke', eventDate: '2027-11-06', eventTime: '12:00', venue: 'The Civic Hall', address: 'Abeokuta, Ogun',
      message: 'Two families, one table. Wear your widest sleeves and come hungry.',
      timeline: [{ time: '12:00 PM', label: 'Arrival of the families' }, { time: '1:00 PM', label: 'Engagement ceremony' }, { time: '3:00 PM', label: 'Lunch and live band' }],
      asoEbi: { colors: ['#0d4a52', '#e0b04a'], note: 'Teal agbada or iro and buba, with gold accents.' },
    },
  }),
  make({
    id: 'ivie', title: 'Ivie', eventType: 'Traditional wedding', layout: 'coral',
    description: 'A curtain of coral beads and cowries', ground: '#4a0f22', thread: '#e2563a', second: '#e3b04b', font: 'var(--font-lora), Georgia, serif',
    content: {
      greeting: 'With joy in our hearts', title: 'Traditional wedding of', hosts: 'Isoken & Osagie', eventDate: '2027-04-24', eventTime: '13:00', venue: 'The Family Compound', address: 'Benin City, Edo',
      message: 'She will be wearing her coral. Come and see her wear it well.',
      timeline: [{ time: '1:00 PM', label: 'Reception of the in-laws' }, { time: '2:30 PM', label: 'Presentation of the bride' }, { time: '4:00 PM', label: 'Food, music and dancing' }],
      asoEbi: { colors: ['#4a0f22', '#e2563a'], note: 'Wine velvet for family. Coral for friends.' },
    },
  }),
  make({
    id: 'alaari', title: 'Àlàárì', eventType: 'Traditional wedding', layout: 'asooke',
    description: 'Crimson aso-oke, woven in strips', ground: '#8e1236', thread: '#f2b632', second: '#d9486a', font: 'var(--font-ojuju), system-ui, sans-serif',
    content: {
      greeting: 'Ẹ káàbọ̀', title: 'Traditional engagement of', hosts: 'Temitope & Olaoluwa', eventDate: '2027-04-10', eventTime: '10:00', venue: 'Magnolia Hall', address: 'Ikeja, Lagos',
      message: 'Our families are joining hands. Come and eat, dance and pray with us.',
      timeline: [{ time: '10:00 AM', label: 'Engagement ceremony' }, { time: '12:30 PM', label: 'Lunch and family photographs' }, { time: '2:00 PM', label: 'Reception and dancing' }],
      asoEbi: { colors: ['#8e1236', '#f2b632'], note: 'Crimson lace with gold gele or fila.' },
    },
  }),
  make({
    id: 'iyun', title: 'Iyùn', eventType: 'White wedding', layout: 'beads',
    description: 'Strung coral over soft white', ground: '#e8573f', thread: '#ffd9c7', second: '#ffb03b', font: 'var(--font-imperial), cursive',
    content: {
      greeting: 'Together with their families', title: 'The wedding of', hosts: 'Osaretin & Efosa', eventDate: '2027-06-12', eventTime: '11:00', venue: 'St. Matthew’s Church', address: 'Benin City, Edo',
      message: 'We would love to see your face in the pews and on the dance floor.',
      timeline: [{ time: '11:00 AM', label: 'Church service' }, { time: '1:30 PM', label: 'Cocktails on the lawn' }, { time: '3:00 PM', label: 'Reception' }],
      asoEbi: { colors: ['#e8573f', '#ffffff'], note: 'Friends of the couple: coral and white.' },
    },
  }),
  make({
    id: 'nkwu', title: 'Nkwụ', eventType: 'Traditional wedding', layout: 'uli',
    description: 'Uli brush lines for a wine-carrying', ground: '#c9542b', thread: '#2b1410', second: '#ffe3c2', font: 'var(--font-marcellus), Georgia, serif',
    content: {
      greeting: 'Nnọọ', title: 'Igba Nkwụ of', hosts: 'Adaeze & Chinedu', eventDate: '2027-12-11', eventTime: '12:00', venue: 'The Okafor Compound', address: 'Nnewi, Anambra',
      message: 'Come and watch Adaeze find her husband in the crowd.',
      timeline: [{ time: '12:00 PM', label: 'Arrival of the in-laws' }, { time: '1:30 PM', label: 'Wine carrying' }, { time: '3:00 PM', label: 'Food, music and spraying' }],
      asoEbi: { colors: ['#c9542b', '#2b1410'], note: 'George and coral beads. Isiagu for the men.' },
    },
  }),
  make({
    id: 'zaria', title: 'Zaria', eventType: 'Fatiha', layout: 'arewa',
    description: 'Northern embroidery in green thread', ground: '#0c5b46', thread: '#f0dca0', second: '#4fa583', font: 'var(--font-ruqaa), Georgia, serif',
    content: {
      greeting: 'Barka da zuwa', title: 'The wedding fatiha of', hosts: 'Aisha & Abdulrahman', eventDate: '2027-02-20', eventTime: '11:00', venue: 'Central Mosque', address: 'Zaria, Kaduna',
      message: 'We ask for your presence and your prayers.',
      timeline: [{ time: '11:00 AM', label: 'Wedding fatiha' }, { time: '1:00 PM', label: 'Walima' }],
    },
  }),
  make({
    id: 'adire', title: 'Àdìrẹ', eventType: 'Naming ceremony', layout: 'adire',
    description: 'Tied and dyed indigo rings', ground: '#1f2f86', thread: '#a9baff', second: '#dbe5ff', font: 'var(--font-lora), Georgia, serif',
    content: {
      greeting: 'A child is born', title: 'Naming ceremony of', hosts: 'Baby Adebayo', eventDate: '2027-03-27', eventTime: '08:00', venue: 'The Adebayo Residence', address: 'Bodija, Ibadan',
      message: 'Honey for sweetness, water for peace. Come and call our baby by name.',
      timeline: [{ time: '8:00 AM', label: 'Naming and prayers' }, { time: '9:30 AM', label: 'Breakfast' }],
    },
  }),
  make({
    id: 'danfo', title: 'Danfo', eventType: 'Birthday', layout: 'danfo',
    description: 'Lagos yellow, loud on purpose', ground: '#ffc31f', thread: '#17130f', second: '#e2352b', font: 'var(--font-danfo), Impact, sans-serif',
    content: {
      greeting: 'Enter with your change', title: 'Owambe for', hosts: 'Kunle at 40', eventDate: '2027-07-24', eventTime: '16:00', venue: 'The Rooftop', address: 'Yaba, Lagos',
      message: 'No dulling. Food is plenty, the DJ is ready, and nobody is going home early.',
      timeline: [{ time: '4:00 PM', label: 'Small chops and arrivals' }, { time: '6:00 PM', label: 'Cake' }, { time: '7:00 PM', label: 'Dance floor opens' }],
    },
  }),
  make({
    id: 'kente', title: 'Kente', eventType: 'Graduation', layout: 'kente',
    description: 'Stepped blocks for a big finish', ground: '#14110f', thread: '#f0a81c', second: '#1f8a4c', font: 'var(--font-ojuju), system-ui, sans-serif',
    content: {
      greeting: 'Akwaaba', title: 'Graduation party for', hosts: 'Ama Boateng', eventDate: '2027-08-28', eventTime: '15:00', venue: 'Garden Court', address: 'East Legon, Accra',
      message: 'Four years, many all-nighters, one very proud family.',
      timeline: [{ time: '3:00 PM', label: 'Drinks and photographs' }, { time: '4:30 PM', label: 'Toasts and dinner' }],
    },
  }),
  make({
    id: 'evergreen', title: 'Evergreen', eventType: 'Celebration of life', layout: 'remembrance',
    description: 'Quiet palm fronds, room for a tribute', ground: '#3d2a55', thread: '#c9b8e6', second: '#77609a', font: 'var(--font-lora), Georgia, serif', preset: 'fade',
    content: {
      greeting: 'With gratitude to God', title: 'Celebrating the life of', hosts: 'Mama Grace Effiong', eventDate: '2027-05-15', eventTime: '10:00', venue: 'Trinity Church', address: 'Calabar, Cross River',
      message: 'A mother, a teacher, a neighbour to everyone. Join us as we give thanks.',
      timeline: [{ time: '10:00 AM', label: 'Thanksgiving service' }, { time: '12:30 PM', label: 'Reception for guests' }],
    },
  }),
  make({
    id: 'bogolan', title: 'Bògòlan', eventType: 'Corporate', layout: 'bogolan',
    description: 'Mud-cloth marks, straight to business', ground: '#231c19', thread: '#f4ede4', second: '#e0703a', font: 'var(--font-ojuju), system-ui, sans-serif',
    content: {
      greeting: 'You are invited', title: 'End of year dinner', hosts: 'Baobab Partners', eventDate: '2027-10-14', eventTime: '18:30', venue: 'The Terrace', address: 'Victoria Island, Lagos',
      message: 'One table, the whole team, and the people who made the year work.',
      timeline: [{ time: '6:30 PM', label: 'Arrivals' }, { time: '7:30 PM', label: 'Dinner' }, { time: '9:00 PM', label: 'Awards' }],
    },
  }),
];

/** Drafts saved before the cloth collection keep opening, on the closest new design. */
const renamed: Record<string, string> = {
  'wedding-atelier': 'iyun', 'birthday-garden': 'danfo', 'corporate-evening': 'bogolan',
  'baby-shower': 'adire', 'graduation-day': 'kente', 'anniversary-evening': 'alaari',
};

export function getTemplate(id: string): InvitationTemplate {
  const current = renamed[id] ?? id;
  return starterTemplates.find((template) => template.id === current) ?? starterTemplates.find(({ id: known }) => known === 'alaari')!;
}

const lightThread: Partial<Record<TemplateLayout, string>> = { lock: '#fff4dc', veil: '#eef0ff', lace: '#ffffff', gate: '#f9ecd4', coral: '#fbeedd', danfo: '#fff6da', adire: '#eef2ff', remembrance: '#efe8f8' };

/** The invitation's own colours, in the order the cloth patterns expect them. */
export function clothColors(layout: TemplateLayout, theme: TemplateConfig['theme']): ClothColors {
  return [theme.backgroundColor, theme.primaryColor, theme.accentColor ?? theme.primaryColor, lightThread[layout] ?? '#fff3dc'];
}
