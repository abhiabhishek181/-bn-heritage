import { useState } from 'react';
import { HERO_IMAGE, UI_COPY } from '../data/defaults';
import { Language } from '../types';

interface HeroSectionProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  checkIn: string;
  checkOut: string;
  guests: number;
  onChangeCheckIn: (val: string) => void;
  onChangeCheckOut: (val: string) => void;
  onChangeGuests: (val: number) => void;
  onFindRooms: () => void;
  onOpenMyBookings: () => void;
  savedCount: number;
}

export function HeroSection({
  lang,
  onChangeLang,
  checkIn,
  checkOut,
  guests,
  onChangeCheckIn,
  onChangeCheckOut,
  onChangeGuests,
  onFindRooms,
  onOpenMyBookings,
  savedCount,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[lang];

  return (
    <section id="top" className="relative w-full">
      {/* Full-bleed Hero Photography */}
      <div className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-end bg-[#0B2E22] overflow-hidden">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Hotel BN Heritage grand sandstone facade nestled in the green hills of Rajgir at twilight"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B2E22] via-[#114232] to-[#1D352B]" />
        )}

        {/* Measured Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-14 lg:pb-16">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#E7D8B6]">
              {copy.heroMeta}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold leading-[1.08] text-white text-balance">
              {copy.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
              {copy.heroSubtitle}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onFindRooms}
                className="px-7 py-3.5 bg-[#FAF9F6] text-[#114232] text-sm font-semibold hover:bg-[#EFECE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy.bookNow}
              </button>
              <span className="text-sm text-white/85">{copy.payViaQr}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Full-Width Reservation & Language Bar below Hero */}
      <div className="bg-white border-b border-[#E2DFD7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <label className="lg:col-span-3 block space-y-1.5">
              <span className="text-xs font-medium text-[#5A5F66] block">
                {copy.checkIn}
              </span>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => onChangeCheckIn(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm text-[#17191C] tabular-nums focus:outline-none focus:border-[#114232]"
              />
            </label>

            <label className="lg:col-span-3 block space-y-1.5">
              <span className="text-xs font-medium text-[#5A5F66] block">
                {copy.checkOut}
              </span>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => onChangeCheckOut(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm text-[#17191C] tabular-nums focus:outline-none focus:border-[#114232]"
              />
            </label>

            <label className="lg:col-span-2 block space-y-1.5">
              <span className="text-xs font-medium text-[#5A5F66] block">
                {copy.guests}
              </span>
              <select
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="w-full h-11 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm text-[#17191C] tabular-nums focus:outline-none focus:border-[#114232]"
              >
                {[1, 2, 3, 4, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </label>

            <div className="lg:col-span-2">
              <button
                type="button"
                onClick={onFindRooms}
                className="w-full h-11 px-5 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy.checkAvailability}
              </button>
            </div>

            <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-4 h-11">
              <button
                type="button"
                onClick={onOpenMyBookings}
                className="text-xs font-medium text-[#114232] hover:text-[#0B2E22] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy.myBookings}
                {savedCount > 0 ? ` (${savedCount})` : ''}
              </button>

              <div
                role="group"
                aria-label="Language switch"
                className="flex items-center border border-[#E2DFD7] bg-[#FAF9F6]"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'en'
                      ? 'bg-[#114232] text-[#FAF9F6]'
                      : 'text-[#5A5F66] hover:text-[#17191C]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('hi')}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'hi'
                      ? 'bg-[#114232] text-[#FAF9F6]'
                      : 'text-[#5A5F66] hover:text-[#17191C]'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
