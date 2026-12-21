import React from 'react';

export type ByteMascotVariant =
  | 'offline'
  | 'not-found'
  | 'error'
  | 'maintenance'
  | 'api-failure'
  | 'webgl-fallback'
  | 'slow-connection'
  | 'reconnected';

export interface ByteMascotProps {
  variant: ByteMascotVariant;
  size?: 'lg' | 'md' | 'sm';
  preferSvg?: boolean;
  className?: string;
}

const VARIANT_META: Record<
  ByteMascotVariant,
  { code: string; accent: string; secondary: string; label: string }
> = {
  offline: {
    code: 'NET · OFFLINE',
    accent: '#ff4f2e',
    secondary: '#70cebc',
    label: 'Optical liquid-glass lens in offline standby state'
  },
  'not-found': {
    code: 'HTTP · 404',
    accent: '#ff4f2e',
    secondary: '#9284c6',
    label: 'Optical liquid-glass prism refracting 404 route'
  },
  error: {
    code: 'SYS · RECOVERY',
    accent: '#ff6746',
    secondary: '#d68470',
    label: 'Optical liquid-glass recovery lens'
  },
  maintenance: {
    code: 'HTTP · 503',
    accent: '#f59e0b',
    secondary: '#70cebc',
    label: 'Optical liquid-glass calibration prism'
  },
  'api-failure': {
    code: 'KV · CACHED',
    accent: '#f59e0b',
    secondary: '#9284c6',
    label: 'Optical liquid-glass telemetry cache lens'
  },
  'webgl-fallback': {
    code: '2D · OPTICAL',
    accent: '#70cebc',
    secondary: '#ff6746',
    label: 'Optical liquid-glass static canvas lens'
  },
  'slow-connection': {
    code: 'LATENCY · SYNC',
    accent: '#f59e0b',
    secondary: '#70cebc',
    label: 'Optical liquid-glass synchronization ring'
  },
  reconnected: {
    code: 'NET · ONLINE',
    accent: '#4ab986',
    secondary: '#70cebc',
    label: 'Optical liquid-glass signal restored'
  }
};

/**
 * Apple-inspired floating 3D optical-glass prism & lens sculpture featuring the original
 * uploaded /APPLOGOV4.png emblem, specular caustic rings, and translucent glass refraction.
 * Replaces generic robot illustrations across all recovery and fallback states.
 */
export const ByteMascot: React.FC<ByteMascotProps> = ({
  variant,
  size = 'lg',
  className = ''
}) => {
  const meta = VARIANT_META[variant] || VARIANT_META['not-found'];
  const sizeClass =
    size === 'sm' ? 'byte-stage-sm' : size === 'md' ? 'byte-stage-md' : 'byte-stage-lg';

  return (
    <div
      className={`byte-stage ${sizeClass} byte-variant-${variant} ${className}`}
      role="img"
      aria-label={meta.label}
    >
      <div className="optical-glass-sculpture">
        {/* Ambient Caustic Refraction Aura */}
        <div
          className="optical-glass-aura"
          style={
            {
              '--optical-accent': meta.accent,
              '--optical-secondary': meta.secondary
            } as React.CSSProperties
          }
          aria-hidden="true"
        />

        {/* Outer Refracting Torus Ring */}
        <div className="optical-glass-ring is-outer" aria-hidden="true" />
        <div className="optical-glass-ring is-inner" aria-hidden="true" />

        {/* Central Translucent Optical-Glass Prism Housing Original AP Logo */}
        <div className="optical-glass-prism">
          <div className="optical-glass-specular" aria-hidden="true" />
          <picture className="inline-flex shrink-0">
            <source srcSet="/APPLOGOV4-96.webp 96w, /APPLOGOV4-192.webp 192w" sizes="64px" type="image/webp" />
            <img
              src="/APPLOGOV4.png"
              alt="Abhradeep Pal AP Emblem"
              width={size === 'sm' ? 22 : size === 'md' ? 38 : 54}
              height={size === 'sm' ? 22 : size === 'md' ? 38 : 54}
              decoding="async"
              className="optical-glass-ap-logo"
            />
          </picture>
          {size !== 'sm' && (
            <span className="optical-glass-badge-code">{meta.code}</span>
          )}
        </div>
      </div>
      <div className="byte-floor-shadow" aria-hidden="true" />
    </div>
  );
};
