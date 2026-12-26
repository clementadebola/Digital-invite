import { AbsoluteFill } from 'remotion';
import { linearTiming, TransitionSeries, type TransitionPresentation } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { CoverScene, DetailScene, PhotoScene } from './styles/EmeraldGarden/scenes';
import { useGoogleFonts } from './shared/fonts';
import { FPS, TRANSITION_FRAMES, type InviteVideoProps } from './types';

const sceneFor = { cover: CoverScene, details: DetailScene, photo: PhotoScene };

/** One composition for every style; all styles share the Emerald Garden scenes until the others land. */
export const Invite: React.FC<InviteVideoProps> = (props) => {
  useGoogleFonts([props.scriptFont, props.serifFont]);
  const on = props.scenes.filter((s) => s.enabled);
  const presentation = (props.transition === 'slide' ? slide() : props.transition === 'wipe' ? wipe() : fade()) as unknown as TransitionPresentation<Record<string, unknown>>;
  const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <TransitionSeries>
        {on.flatMap((scene, i) => {
          const Scene = sceneFor[scene.id];
          const nodes = [
            <TransitionSeries.Sequence key={scene.id} durationInFrames={Math.round(scene.seconds * FPS)}><Scene {...props} /></TransitionSeries.Sequence>,
          ];
          if (i < on.length - 1) nodes.push(<TransitionSeries.Transition key={`t${i}`} presentation={presentation} timing={timing} />);
          return nodes;
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
