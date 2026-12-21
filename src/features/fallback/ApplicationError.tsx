import React from 'react';
import { FallbackLayout } from './FallbackLayout';
import { PROFILE } from '../../constants';

export interface ApplicationErrorProps {
  scope?: 'app' | 'wrapped' | 'section';
  isChunkLoadError?: boolean;
  errorReference?: string;
  devDiagnostics?: string | null;
  onRetry: () => void;
  onReturnHome: () => void;
}

export const ApplicationError: React.FC<ApplicationErrorProps> = ({
  scope = 'app',
  isChunkLoadError = false,
  errorReference,
  devDiagnostics,
  onRetry,
  onReturnHome
}) => {
  const isWrapped = scope === 'wrapped';

  const reportHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    isWrapped
      ? 'Portfolio Issue Report — 2026 Career Wrapped'
      : 'Portfolio Issue Report — Runtime Recovery'
  )}&body=${encodeURIComponent(
    `Hi Abhradeep,\n\nI encountered a runtime issue while browsing your portfolio.\nReference: ${
      errorReference || 'UI-RECOVERY'
    }\nPath: ${typeof window !== 'undefined' ? window.location.pathname : '/'}\n\nDetails:\n`
  )}`;

  const opticalCode = isChunkLoadError ? '502' : '500';

  return (
    <FallbackLayout
      variant="error"
      opticalCode={opticalCode}
      theme="dark"
      codeIdentifier={
        isChunkLoadError
          ? '502 · SYNC HANDSHAKE'
          : `500 · ${errorReference || 'RUNTIME'}`
      }
      eyebrow={isWrapped ? '2026 Career Wrapped' : 'Optical Recovery'}
      heading="Something slipped out of alignment."
      message=""
      onBrandClick={onReturnHome}
      diagnostics={devDiagnostics}
      actions={[
        {
          label: 'Try again',
          onClick: onRetry,
          variant: 'primary'
        },
        {
          label: 'Return home',
          onClick: onReturnHome,
          variant: 'secondary'
        },
        {
          label: 'Report issue',
          href: reportHref,
          variant: 'ghost'
        }
      ]}
    />
  );
};
