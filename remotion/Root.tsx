import { Composition } from 'remotion';
import { starterTemplates } from '@/lib/templates';
import { Invite } from './Invite';
import { CLOTH_FPS, ClothCard, clothFrames, ClothVideo } from './styles/Cloth/ClothVideo';
import { defaultScenes, FPS, HEIGHT, totalFrames, WIDTH, type InviteVideoProps } from './types';

export const sampleProps: InviteVideoProps = {
  style: 'emerald', hosts: 'Leonardo + Maria', title: 'With our friends and family', monogram: 'LM',
  dateLabel: 'September 21, 2027', venue: 'The White Church', address: 'Street of Wedding, Block ABC',
  message: 'Honour us with your presence',
  timeline: [{ time: '7:00 PM', label: 'Arrival of guests' }, { time: '7:30 PM', label: 'Arrival of bride & groom' }, { time: '8:00 PM', label: 'Dinner' }, { time: '11:00 PM', label: 'Event ends' }],
  photoUrl: '', primary: '#d9a05b', background: '#0f3d36', accent: '#d9a05b',
  scriptFont: 'Great Vibes', serifFont: 'Cinzel', scenes: defaultScenes, transition: 'fade',
};

const cloth = { templateId: starterTemplates[0].id, config: starterTemplates[0].config };

export const Root: React.FC = () => (
  <>
  <Composition
    id="Invite" component={Invite} width={WIDTH} height={HEIGHT} fps={FPS}
    durationInFrames={totalFrames(defaultScenes)} defaultProps={sampleProps}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props.scenes) })}
  />
  <Composition
    id="ClothVideo" component={ClothVideo} width={WIDTH} height={HEIGHT} fps={CLOTH_FPS}
    durationInFrames={clothFrames(cloth.templateId, cloth.config)} defaultProps={cloth}
    calculateMetadata={({ props }) => ({ durationInFrames: clothFrames(props.templateId, props.config) })}
  />
  {/* 5 x 7 in card: 1080 wide as a picture, 1500 (300 dpi) for print */}
  <Composition
    id="ClothCard" component={ClothCard} width={1080} height={1512} fps={CLOTH_FPS} durationInFrames={1} defaultProps={{ ...cloth, width: 1080 }}
    calculateMetadata={({ props }) => ({ width: props.width, height: Math.round(props.width * 1.4) })}
  />
  </>
);
