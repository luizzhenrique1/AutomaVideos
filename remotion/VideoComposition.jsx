import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Video,
} from 'remotion';
import { loadFont } from '@remotion/google-fonts/Montserrat';

// Load Montserrat
const { fontFamily } = loadFont();

export const VideoComposition = ({
  bgPath,
  audioPath,
  musicPath,
  timestampsData,
  imageKeywords,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Effects removed to prevent lag


  // Group words into phrases (e.g. 4 words per phrase)
  const phrases = useMemo(() => {
    if (!timestampsData) return [];
    const chunks = [];
    for (let i = 0; i < timestampsData.length; i += 3) {
      chunks.push({
        words: timestampsData.slice(i, i + 3),
        start: timestampsData[i].start,
        end: timestampsData[Math.min(i + 2, timestampsData.length - 1)].end,
      });
    }
    return chunks;
  }, [timestampsData]);

  // Find the active phrase
  const currentTime = frame / fps;
  const activePhraseIndex = phrases.findIndex(
    (p) => currentTime >= p.start && currentTime <= p.end + 0.5 // small tail
  );

  const activePhrase = activePhraseIndex !== -1 ? phrases[activePhraseIndex] : null;

  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {/* Background Video */}
      {bgPath && (
        <AbsoluteFill>
          <Video
            src={staticFile(bgPath)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              // Effects removed for performance
              transform: 'scale(1.05)',
            }}
            muted
            loop
          />
          {/* Subtle Vignette for better contrast */}
          <AbsoluteFill style={{
            background: 'radial-gradient(circle, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)',
            pointerEvents: 'none',
          }} />
        </AbsoluteFill>
      )}

      {/* Dynamic Illustrations every 4 seconds */}
      {imageKeywords && imageKeywords.length > 0 && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-start',
            alignItems: 'center',
            paddingTop: '200px',
          }}
        >
          {imageKeywords.map((keyword, index) => {
            const interval = 4;
            const startFrame = index * interval * fps;
            const endFrame = (index + 1) * interval * fps;
            const isVisible = frame >= startFrame && frame < endFrame;
            
            if (!isVisible) return null;

            // Punch Zoom effect on the image itself
            const punch = spring({
              fps,
              frame: frame - startFrame,
              config: { stiffness: 200, damping: 10 },
            });

            const opacity = interpolate(
              frame,
              [startFrame, startFrame + 15, endFrame - 15, endFrame],
              [0, 1, 1, 0]
            );

            return (
              <React.Fragment key={index}>
                {frame === startFrame && (
                  <Audio src={staticFile('audio/Cinematic Whoosh.mp3')} volume={0.5} />
                )}
                {frame === startFrame && (
                  <Audio src={staticFile('audio/Shutter Click.mp3')} volume={0.4} />
                )}

                <Img
                  src={staticFile(`image${index}.png`)}
                  style={{
                    width: '520px',
                    height: '520px',
                    borderRadius: '40px',
                    border: '14px solid white',
                    boxShadow: '0 40px 80px rgba(0,0,0,0.7)',
                    opacity,
                    transform: `scale(${interpolate(punch, [0, 1], [0.6, 1])}) rotate(${interpolate(punch, [0, 1], [-5, 0])}deg)`,
                  }}
                />
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Main Audio Tracks */}
      {audioPath && <Audio src={staticFile(audioPath)} />}
      {musicPath && <Audio src={staticFile(musicPath)} volume={0.08} />}

      {/* Progress Bar at the bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: '15px',
          backgroundColor: '#FFEB3B',
          width: `${(frame / useVideoConfig().durationInFrames) * 100}%`,
          boxShadow: '0 0 20px rgba(255, 235, 59, 0.6)',
          zIndex: 100,
        }}
      />

      {/* Subtitles (CapCut Style) */}
      {activePhrase && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'flex-end',
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            padding: '0 60px 480px 60px',
            gap: '20px',
          }}
        >
          {activePhrase.words.map((item, i) => {
            const isActive = currentTime >= item.start && currentTime <= item.end;
            
            const wordStartFrame = Math.round((item.start - 0.1) * fps);
            const scale = spring({
              fps,
              frame: frame - wordStartFrame,
              config: { damping: 8, stiffness: 180 }, 
            });

            const showSfx = frame === wordStartFrame;
            const color = isActive ? '#FFEB3B' : 'white'; 
            const wordScale = frame >= wordStartFrame ? scale : 0;
            const showRedCircle = (item.word.length > 7 || i % 4 === 0) && isActive;

            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  transform: `scale(${wordScale})`,
                  opacity: frame >= wordStartFrame ? 1 : 0,
                  position: 'relative',
                }}
              >
                {showSfx && i === 0 && (
                  <Audio src={staticFile('audio/Mouse Click.mp3')} volume={0.3} />
                )}

                {showRedCircle && (
                  <Img
                    src={staticFile('redcircle.png')}
                    style={{
                      position: 'absolute',
                      width: '160%',
                      height: '160%',
                      top: '-30%',
                      left: '-30%',
                      zIndex: -1,
                      opacity: 0.8,
                      transform: `scale(${interpolate(frame - wordStartFrame, [0, 5], [0, 1], {extrapolateRight: 'clamp'})}) rotate(${(i * 45) % 360}deg)`,
                    }}
                  />
                )}

                {/* Dynamic Emoji above word */}
                {item.emoji && isActive && (
                  <div
                    style={{
                      fontSize: '100px',
                      marginBottom: '-30px',
                      transform: `scale(${spring({ fps, frame: frame - wordStartFrame, config: { damping: 8, stiffness: 200 } })})`,
                    }}
                  >
                    {item.emoji}
                  </div>
                )}
                <div
                  style={{
                    fontFamily,
                    fontSize: '95px',
                    color,
                    textTransform: 'uppercase',
                    WebkitTextStroke: '6px #000000',
                    filter: 'drop-shadow(0 5px 12px rgba(0,0,0,0.9))',
                    fontWeight: '900',
                    textAlign: 'center',
                    letterSpacing: '-2px',
                  }}
                >
                  {item.word}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
