import React from 'react';
import { Menu, Search } from 'lucide-react';

interface HeaderProps {
  title: string;
  onOpenMobileMenu?: () => void;
  onOpenCommandSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onOpenMobileMenu,
  onOpenCommandSearch,
}) => {
  return (
    <header className="h-14 md:h-16 px-4 md:px-6 bg-white dark:bg-[#0B0B0D] border-b border-neutral-200/80 dark:border-neutral-800/90 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menu"
            className="md:hidden w-10 h-10 -ml-1.5 rounded-lg flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-[17px] md:text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap truncate">
          {title}
        </h1>
      </div>

      {onOpenCommandSearch && (
        <button
          type="button"
          onClick={onOpenCommandSearch}
          aria-label="Busca rápida"
          className="md:hidden w-10 h-10 -mr-1.5 rounded-lg flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
        </button>
      )}
    </header>
  );
};

