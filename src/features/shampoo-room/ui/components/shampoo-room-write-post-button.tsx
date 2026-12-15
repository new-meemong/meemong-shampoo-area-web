'use client';

import type * as React from 'react';

import PlusIcon from '@/assets/icons/community-plus.svg';
import { cn } from '@/shared/lib/utils';

interface ShampooRoomWritePostButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

export default function ShampooRoomWritePostButton({
  className,
  ...props
}: ShampooRoomWritePostButtonProps) {
  return (
    <button
      className={cn(
        'flex items-center justify-center rounded-full bg-[#3f4651] gap-1 text-white text-sm font-semibold px-4 active:bg-[#333333] touch-manipulation shadow-heavy disabled:pointer-events-none h-11',
        className,
      )}
      type="button"
      {...props}
    >
      <PlusIcon />
      글쓰기
    </button>
  );
}
