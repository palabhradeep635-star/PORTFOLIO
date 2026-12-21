import React, { useMemo } from 'react';
import { FallbackLayout } from './FallbackLayout';
import { resolveOpticalCodeFromPathname } from './OpticalGlassStage';

export interface Optical404ExperienceProps {
  attemptedPath?: string;
  onGoHome: () => void;
  onGoBack: () => void;
  onExploreProjects: () => void;
}

export const Optical404Experience: React.FC<Optical404ExperienceProps> = ({
  attemptedPath,
  onGoHome,
  onGoBack,
  onExploreProjects
}) => {
  const detectedCode = useMemo(() => {
    const p =
      attemptedPath ||
      (typeof window !== 'undefined' ? window.location.pathname : '/404');
    return resolveOpticalCodeFromPathname(p);
  }, [attemptedPath]);

  return (
    <FallbackLayout
      variant="not-found"
      opticalCode={detectedCode}
      theme="dark"
      codeIdentifier={`${detectedCode} · OPTICAL RECOVERY`}
      eyebrow="Optical Recovery"
      heading="This path doesn’t exist."
      message=""
      onBrandClick={onGoHome}
      actions={[
        {
          label: 'Return to Portfolio',
          onClick: onGoHome,
          variant: 'primary'
        },
        {
          label: 'Go Back',
          onClick: onGoBack,
          variant: 'secondary'
        },
        {
          label: 'Explore Work',
          onClick: onExploreProjects,
          variant: 'ghost'
        }
      ]}
    />
  );
};
