import { Composition, getInputProps } from 'remotion';
import { VideoComposition } from './VideoComposition';

export const RemotionRoot = () => {
  const props = getInputProps();
  const durationInFrames = props.durationInFrames || 600; // Default 20s at 30fps

  return (
    <>
      <Composition
        id="MainVideo"
        component={VideoComposition}
        durationInFrames={durationInFrames}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={props}
      />
    </>
  );
};
