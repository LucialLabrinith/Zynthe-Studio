import React from 'react';

export type ButtonShape =
  | 'chamfer'
  | 'arch'
  | 'ticket'
  | 'wing'
  | 'wing-rev'
  | 'octagon'
  | 'ribbon'
  | 'step'
  | 'leaf'
  | 'crest';

const SHAPE_CLASSES: Record<ButtonShape, string> = {
  chamfer: 'btn-shape-chamfer',
  arch: 'rounded-tl-2xl rounded-br-2xl rounded-tr-[3px] rounded-bl-[3px]',
  ticket: 'btn-shape-ticket',
  wing: 'btn-shape-wing px-7',
  'wing-rev': 'btn-shape-wing-rev px-7',
  octagon: 'btn-shape-octagon',
  ribbon: 'btn-shape-ribbon pl-7 pr-5',
  step: 'btn-shape-step pr-7',
  leaf: 'rounded-tr-2xl rounded-bl-2xl rounded-tl-[2px] rounded-br-[2px]',
  crest: 'rounded-full',
};

interface StudioButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shape?: ButtonShape;
  variant?: 'primary' | 'gold' | 'outline' | 'ghost';
  children: React.ReactNode;
}

export const StudioButton: React.FC<StudioButtonProps> = ({
  shape = 'chamfer',
  variant = 'primary',
  className = '',
  children,
  ...rest
}) => {
  const baseVariant =
    variant === 'primary'
      ? 'bg-[#14171A] text-[#FAF8F5] hover:bg-[#8C6E33] dark:bg-[#FAF8F5] dark:text-[#0b0c0e] dark:hover:bg-[#D8C7A5]'
      : variant === 'gold'
      ? 'bg-[#A58B55] text-[#FFFFFF] hover:bg-[#8C6E33] dark:bg-[#D8C7A5] dark:text-[#0b0c0e] dark:hover:bg-[#F3F1EC]'
      : variant === 'outline'
      ? 'border border-[#14171A]/25 dark:border-[#D8C7A5]/45 bg-[#FFFFFF] dark:bg-[#121418] text-[#14171A] dark:text-[#FAF8F5] hover:border-[#A58B55] dark:hover:border-[#D8C7A5]'
      : 'bg-transparent text-[#14171A] dark:text-[#FAF8F5] hover:text-[#A58B55] dark:hover:text-[#D8C7A5]';

  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A] min-h-[42px] px-5 py-2.5 ${SHAPE_CLASSES[shape]} ${baseVariant} ${className}`}
    >
      {children}
    </button>
  );
};
