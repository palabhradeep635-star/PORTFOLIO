import React from 'react';
import { Optical404Experience } from './Optical404Experience';

export interface NotFoundPageProps {
  attemptedPath?: string;
  onGoHome: () => void;
  onGoBack: () => void;
  onExploreProjects: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  attemptedPath,
  onGoHome,
  onGoBack,
  onExploreProjects
}) => {
  return (
    <Optical404Experience
      attemptedPath={attemptedPath}
      onGoHome={onGoHome}
      onGoBack={onGoBack}
      onExploreProjects={onExploreProjects}
    />
  );
};
