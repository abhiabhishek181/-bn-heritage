import { MapPin, Phone, Star } from 'lucide-react';
import { GUEST_REVIEWS, LANDMARKS, UI_COPY } from '../data/defaults';
import { HotelSettings, Language } from '../types';

interface LocationSectionProps {
  lang: Language;
  settings: HotelSettings;
}

export function LocationSection({ lang, settings }: LocationSectionProps) {
  const copy = UI_COPY[lang];

  return (
    <section id="location" className="py-20 lg:py-28 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Prime Location + Distance Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wide text-[#A68646]">
                {copy.locationKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#17191C] leading-tight text-balance">
                {copy.locationTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
                {copy.locationSubtitle}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2DFD7] space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#114232] shrink-0 mt-1" />
                <p className="text-sm text-[#17191C] leading-relaxed">
                  {settings.address}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#114232] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="text-sm font-medium text-[#114232] hover:underline tabular-nums"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            {/* Key Summary Row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E2DFD7]">
              <div>
                <p className="text-2xl font-semibold text-[#114232] tabular-nums">
                  1.5 km
                </p>
                <p className="text-xs text-[#5A5F66] mt-1">Main Market</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-[#114232] tabular-nums">
                  5.0 km
                </p>
                <p className="text-xs text-[#5A5F66] mt-1">Rajgir Ropeway</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-[#114232] tabular-nums flex items-center gap-1">
                  4.8
                  <Star className="w-4 h-4 fill-[#A68646] text-[#A68646]" />
                </p>
                <p className="text-xs text-[#5A5F66] mt-1">Guest Rating</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E2DFD7]">
            <div className="px-6 py-4 border-b border-[#E2DFD7] flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                {lang === 'hi' ? 'प्रमुख स्थानों से दूरी' : 'Nearby Distances'}
              </h3>
              <span className="text-xs text-[#5A5F66]">
                Check-In {settings.checkInTime} · Check-Out {settings.checkOutTime}
              </span>
            </div>
            <div className="divide-y divide-[#F1EFEA]">
              {LANDMARKS.map((lm) => (
                <div
                  key={lm.name}
                  className="px-6 py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#17191C]">
                      {lang === 'hi' ? lm.nameHi : lm.name}
                    </p>
                    <p className="text-xs text-[#5A5F66] mt-0.5">{lm.time}</p>
                  </div>
                  <span className="text-sm font-semibold text-[#114232] tabular-nums whitespace-nowrap">
                    {lm.distance}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Attributable Guest Impressions */}
        <div className="pt-16 border-t border-[#E2DFD7] space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#17191C]">
              {copy.reviewsTitle}
            </h3>
            <p className="text-sm text-[#5A5F66] tabular-nums">
              Rated 4.8 / 5 based on verified family stays &amp; hosted events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {GUEST_REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="bg-white border border-[#E2DFD7] p-7 flex flex-col justify-between gap-6"
              >
                <p className="text-sm text-[#17191C] leading-relaxed">
                  “{review.quote}”
                </p>
                <footer className="pt-4 border-t border-[#F1EFEA]">
                  <p className="text-sm font-semibold text-[#17191C]">
                    {review.name}
                  </p>
                  <p className="text-xs text-[#5A5F66] mt-0.5">
                    {review.context}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
