import React from 'react';
import { FallbackLayout } from './FallbackLayout';
import { PROFILE } from '../../constants';

export interface MaintenancePageProps {
  onRefresh?: () => void;
}

/**
 * Planned Maintenance view (503 / Service unavailable optical glass study).
 */
export const MaintenancePage: React.FC<MaintenancePageProps> = ({ onRefresh }) => {
  return (
    <FallbackLayout
      variant="maintenance"
      opticalCode="503"
      theme="dark"
      codeIdentifier="503 · SERVICE UNAVAILABLE"
      eyebrow="Scheduled calibration"
      heading="Taking a moment to recalibrate."
      message=""
      actions={[
        {
          label: 'Try again',
          onClick: onRefresh || (() => window.location.reload()),
          variant: 'primary'
        },
        {
          label: 'Email Abhradeep',
          href: `mailto:${PROFILE.email}`,
          variant: 'secondary'
        },
        {
          label: 'GitHub',
          href: PROFILE.actualGithub,
          variant: 'ghost',
          external: true
        }
      ]}
    />
  );
};
