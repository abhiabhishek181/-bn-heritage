import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UI_COPY } from '../data/defaults';
import { Language } from '../types';

interface TopBarProps {
  lang: Language;
  hotelName: string;
  onBookStay: () => void;
  onOpenAdmin: () => void;
  onNavigateSection: (id: string) => void;
}

export function TopBar({
  lang,
  hotelName,
  onBookStay,
  onOpenAdmin,
  onNavigateSection,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[lang];

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E2DFD7] no-print">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLink('top');
          }}
          className="font-display text-2xl md:text-[28px] font-semibold tracking-tight text-[#114232] whitespace-nowrap shrink-0"
        >
          {hotelName}
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5A5F66]"
        >
          <button
            type="button"
            onClick={() => handleLink('rooms')}
            className="hover:text-[#114232] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#A68646]"
          >
            {copy.navRooms}
          </button>
          <button
            type="button"
            onClick={() => handleLink('events')}
            className="hover:text-[#114232] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#A68646]"
          >
            {copy.navEvents}
          </button>
          <button
            type="button"
            onClick={() => handleLink('location')}
            className="hover:text-[#114232] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#A68646]"
          >
            {copy.navLocation}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="hover:text-[#114232] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#A68646]"
          >
            {copy.navAdmin}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookStay}
            className="px-4 sm:px-5 py-2.5 text-sm font-medium bg-[#114232] text-[#FAF9F6] hover:bg-[#0B2E22] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#114232]"
          >
            {copy.bookNow}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 text-[#17191C] hover:text-[#114232] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2DFD7] bg-[#FAF9F6] px-5 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('rooms')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#17191C] hover:text-[#114232] cursor-pointer"
          >
            {copy.navRooms}
          </button>
          <button
            type="button"
            onClick={() => handleLink('events')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#17191C] hover:text-[#114232] cursor-pointer"
          >
            {copy.navEvents}
          </button>
          <button
            type="button"
            onClick={() => handleLink('location')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#17191C] hover:text-[#114232] cursor-pointer"
          >
            {copy.navLocation}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#17191C] hover:text-[#114232] cursor-pointer"
          >
            {copy.navAdmin}
          </button>
        </div>
      )}
    </header>
  );
}
