import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
  colored?: boolean;
}

export const LeetCodeIcon: React.FC<IconProps> = ({ size = 18, className = '', colored = false, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    <path 
      fill={colored ? '#FFA116' : 'currentColor'}
      d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863 0-.713.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.645 1.837-.645s1.357.178 1.824.645l2.697 2.607c.27.272.72.272.99 0l1.317-1.332c.27-.272.27-.72 0-.992L16.2 5.922c-1.042-1.04-2.5-1.622-4.053-1.622-1.554 0-3.012.582-4.054 1.622L3.774 10.3c-2.14 2.14-2.14 5.614 0 7.754l4.319 4.38c1.042 1.04 2.5 1.622 4.054 1.622 1.553 0 3.011-.582 4.053-1.622l4.319-4.38c.27-.272.27-.72 0-.992l-1.317-1.332c-.27-.272-.72-.272-.99 0z" 
    />
    <path 
      fill={colored ? '#FFA116' : 'currentColor'}
      d="M21.7 12h-8.8c-.38 0-.7.32-.7.7s.32.7.7.7h8.8c.38 0 .7-.32.7-.7s-.32-.7-.7-.7z" 
    />
  </svg>
);

export const HackerRankIcon: React.FC<IconProps> = ({ size = 18, className = '', colored = false, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    <path 
      fill={colored ? '#2EC866' : 'currentColor'}
      d="M12 0L1.608 6v12L12 24l10.392-6V6L12 0zm3.674 17.582h-2.296v-4.144h-2.756v4.144H8.326V6.418h2.296v4.321h2.756V6.418h2.296v11.164z" 
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
);

export const CodeforcesIcon: React.FC<IconProps> = ({ size = 18, className = '', colored = false, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    <path 
      fill={colored ? '#1F8ACB' : 'currentColor'}
      d="M4.5 7.5A1.5 1.5 0 0 0 3 9v9a1.5 1.5 0 0 0 3 0V9a1.5 1.5 0 0 0-1.5-1.5z" 
    />
    <path 
      fill={colored ? '#F3C200' : 'currentColor'}
      d="M12 3a1.5 1.5 0 0 0-1.5 1.5v13.5a1.5 1.5 0 0 0 3 0V4.5A1.5 1.5 0 0 0 12 3z" 
    />
    <path 
      fill={colored ? '#D9534F' : 'currentColor'}
      d="M19.5 12a1.5 1.5 0 0 0-1.5 1.5v4.5a1.5 1.5 0 0 0 3 0v-4.5a1.5 1.5 0 0 0-1.5-1.5z" 
    />
  </svg>
);
