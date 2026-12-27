import React from 'react';

export type EdgeGlowStyle = 'rainbow' | 'violet' | 'cyan' | 'off';

interface EdgeGlowFrameProps {
  active: boolean;
  styleMode: EdgeGlowStyle;
  intensity?: 'normal' | 'bright';
}

export const EdgeGlowFrame: React.FC<EdgeGlowFrameProps> = ({
  active,
  styleMode,
  intensity = 'normal',
}) => {
  if (!active || styleMode === 'off') return null;

  const modeClass =
    styleMode === 'violet'
      ? 'imran-edge-violet'
      : styleMode === 'cyan'
        ? 'imran-edge-cyan'
        : 'imran-edge-rainbow';

  const shadowColor =
    styleMode === 'violet'
      ? 'inset 0 0 28px rgba(139, 92, 246, 0.55), inset 0 0 72px rgba(236, 72, 153, 0.28)'
      : styleMode === 'cyan'
        ? 'inset 0 0 28px rgba(6, 182, 212, 0.55), inset 0 0 72px rgba(56, 189, 248, 0.28)'
        : 'inset 0 0 26px rgba(168, 85, 247, 0.5), inset 0 0 68px rgba(6, 182, 212, 0.28), inset 0 0 96px rgba(236, 72, 153, 0.22)';

  return (
    <>
      <div
        aria-hidden="true"
        className="imran-edge-glow-soft"
        style={{
          boxShadow: shadowColor,
          opacity: intensity === 'bright' ? 1 : 0.72,
        }}
      />
      <div
        aria-hidden="true"
        className={`imran-edge-glow-ring ${modeClass}`}
        style={{
          padding: intensity === 'bright' ? '5px' : '3.5px',
          opacity: intensity === 'bright' ? 1 : 0.85,
        }}
      />
    </>
  );
};
