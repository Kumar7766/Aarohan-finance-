import React from 'react';
import { cn } from '../../lib/utils';

interface AarohanLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const AarohanLogo: React.FC<AarohanLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}) => {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;
  const textClass =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
      ? 'text-2xl'
      : 'text-[18px]';

  return (
    <div className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={variant === 'light' ? '#145CE5' : '#0B2454'}
        />
        <path
          d="M10 28L17.5 14L22.5 22L28 12"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 12H28.5V17"
          stroke="#93C5FD"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 31.5H30"
          stroke="#3278F6"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-bold tracking-tight whitespace-nowrap',
            textClass,
            variant === 'light' ? 'text-white' : 'text-[#0B2454]'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Aarohan Finance
        </span>
        {showTagline && (
          <span
            className={cn(
              'text-[11px] font-medium mt-1 whitespace-nowrap',
              variant === 'light' ? 'text-blue-200' : 'text-[#718096]'
            )}
          >
            Your Trusted Financial Partner
          </span>
        )}
      </div>
    </div>
  );
};
