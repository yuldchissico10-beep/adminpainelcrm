import React from 'react';

interface HeaderProps {
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="h-16 px-6 bg-white dark:bg-[#0B0B0D] border-b border-neutral-200/80 dark:border-neutral-800/90 flex items-center justify-between gap-4 shrink-0">
      <h1 className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap truncate">
        {title}
      </h1>
    </header>
  );
};

