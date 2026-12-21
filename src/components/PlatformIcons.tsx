import React from 'react';

export interface IconProps {
  size?: number | string;
  className?: string;
  colored?: boolean;
  title?: string;
}

const BrandLogoImage: React.FC<{
  src: string;
  alt: string;
  size?: number | string;
  className?: string;
}> = ({ src, alt, size = 18, className = '' }) => {
  const pxSize = typeof size === 'number' ? `${size}px` : size;
  return (
    <img
      src={src}
      alt={alt}
      width={typeof size === 'number' ? size : 18}
      height={typeof size === 'number' ? size : 18}
      loading="lazy"
      decoding="async"
      style={{ width: pxSize, height: pxSize }}
      className={`object-contain shrink-0 select-none ${className}`.trim()}
    />
  );
};

export const LeetCodeIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/leetcode.svg"
    alt="LeetCode"
    size={size}
    className={className}
  />
);

export const HackerRankIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/hackerrank.svg"
    alt="HackerRank"
    size={size}
    className={className}
  />
);

export const CodeChefIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/codechef.svg"
    alt="CodeChef"
    size={size}
    className={className}
  />
);

export const CodeforcesIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/codeforces.svg"
    alt="Codeforces"
    size={size}
    className={className}
  />
);

export const GitHubIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/github.svg"
    alt="GitHub"
    size={size}
    className={className}
  />
);

export const LinkedInIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/linkedin.svg"
    alt="LinkedIn"
    size={size}
    className={className}
  />
);

export const MicrosoftIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/microsoft.svg"
    alt="Microsoft"
    size={size}
    className={className}
  />
);

export const AzureIcon: React.FC<IconProps> = ({
  size = 18,
  className = '',
}) => (
  <BrandLogoImage
    src="/assets/brands/azure.svg"
    alt="Microsoft Azure"
    size={size}
    className={className}
  />
);
