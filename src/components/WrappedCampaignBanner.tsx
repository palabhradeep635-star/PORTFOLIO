import React from 'react';
import {
  WRAPPED_2026_CONFIG,
  isWrappedCampaignBannerActive
} from '../features/wrapped/2026/wrapped.config';

interface WrappedCampaignBannerProps {
  onLaunchWrapped: () => void;
}

export const WrappedCampaignBanner: React.FC<WrappedCampaignBannerProps> = ({
  onLaunchWrapped
}) => {
  // Visibility strictly governed by the Asia/Kolkata Dec 5, 2026 – Jan 5, 2027 campaign window
  if (!isWrappedCampaignBannerActive()) {
    return null;
  }

  return (
    <section
      aria-label="2026 Career Wrapped Campaign"
      className="wrapped-editorial-strip wrapped-campaign-banner"
    >
      <div className="wrapped-editorial-strip__inner">
        <div className="wrapped-editorial-strip__copy">
          <div className="wrapped-editorial-strip__eyebrow">
            <span className="wrapped-editorial-strip__rule" aria-hidden="true" />
            <span>2026 Annual Dossier</span>
          </div>

          <span className="wrapped-editorial-strip__divider" aria-hidden="true" />

          <p className="wrapped-editorial-strip__headline">
            <strong>Abhradeep’s 2026 Wrapped</strong>{' '}
            <em>— Interactive Year in Review</em>
          </p>
        </div>

        <div className="wrapped-editorial-strip__action">
          <a
            href={WRAPPED_2026_CONFIG.route}
            onClick={(e) => {
              e.preventDefault();
              onLaunchWrapped();
            }}
            aria-label="Launch 2026 Wrapped"
            className="apple-wrapped-glass-btn"
          >
            <span className="apple-wrapped-glass-btn__grain" aria-hidden="true" />
            <span className="apple-wrapped-glass-btn__content">
              <span className="apple-wrapped-glass-btn__emblem" aria-hidden="true">
                <picture className="inline-flex shrink-0">
                  <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
                  <img
                    src="/APPLOGOV4.png"
                    alt=""
                    width={18}
                    height={18}
                    decoding="async"
                    className="apple-wrapped-glass-btn__emblem-img"
                  />
                </picture>
              </span>
              <span className="apple-wrapped-glass-btn__lockup">
                <span className="apple-wrapped-glass-btn__year">2026</span>
                <span className="apple-wrapped-glass-btn__word">WRAPPED</span>
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};
