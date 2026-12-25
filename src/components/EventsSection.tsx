import { useState } from 'react';
import { Check } from 'lucide-react';
import { EVENT_HALL_IMAGE, FORMAT_INR, UI_COPY } from '../data/defaults';
import { EventPackage, Language } from '../types';

interface EventsSectionProps {
  lang: Language;
  events: EventPackage[];
  onBookEvent: (pkg: EventPackage) => void;
}

export function EventsSection({ lang, events, onBookEvent }: EventsSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[lang];

  const marriagePkg =
    events.find((e) => e.eventType === 'Marriage Party') || events[0];
  const otherEvents = events.filter((e) => e.id !== marriagePkg?.id);

  return (
    <section
      id="events"
      className="py-20 lg:py-28 bg-[#F1EFEA] border-y border-[#E2DFD7]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium tracking-wide text-[#A68646]">
            {copy.eventsKicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#17191C] leading-tight text-balance">
            {copy.eventsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
            {copy.eventsSubtitle}
          </p>
        </div>

        {/* Featured Split Showcase — Marriage Party */}
        {marriagePkg && (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E2DFD7]">
            <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-[420px] bg-[#0B2E22] overflow-hidden">
              {!imgFailed ? (
                <img
                  src={EVENT_HALL_IMAGE}
                  alt="Hotel BN Heritage grand courtyard and banquet lawn prepared for marriage parties"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0B2E22] to-[#114232]" />
              )}
            </div>

            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="text-xs font-medium text-[#5A5F66]">
                  01. {marriagePkg.eventType}
                  <span aria-hidden="true"> · </span>
                  {marriagePkg.capacity}
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#17191C] leading-tight">
                  {lang === 'hi' && marriagePkg.nameHi
                    ? marriagePkg.nameHi
                    : marriagePkg.name}
                </h3>
                <p className="text-sm text-[#5A5F66] leading-relaxed">
                  {lang === 'hi' && marriagePkg.descriptionHi
                    ? marriagePkg.descriptionHi
                    : marriagePkg.description}
                </p>
                <ul className="space-y-2.5 pt-2">
                  {marriagePkg.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 text-sm text-[#17191C]"
                    >
                      <Check className="w-4 h-4 text-[#114232] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-[#E2DFD7] flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5A5F66]">{copy.startingFrom}</p>
                  <p className="text-2xl font-semibold text-[#114232] tabular-nums mt-0.5">
                    {FORMAT_INR(marriagePkg.startingPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!marriagePkg.available}
                  onClick={() => onBookEvent(marriagePkg)}
                  className="px-6 py-3 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:bg-[#E2DFD7] disabled:text-[#5A5F66]"
                >
                  {copy.bookEvent}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Events Grid: Birthday, Anniversary, Conference */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {otherEvents.map((pkg, idx) => (
            <article
              key={pkg.id}
              className="bg-white border border-[#E2DFD7] p-7 flex flex-col justify-between gap-7"
            >
              <div className="space-y-4">
                <p className="text-xs font-medium text-[#5A5F66]">
                  0{idx + 2}. {pkg.eventType}
                  <span aria-hidden="true"> · </span>
                  {pkg.duration}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#17191C] leading-snug">
                  {lang === 'hi' && pkg.nameHi ? pkg.nameHi : pkg.name}
                </h3>
                <p className="text-xs font-medium text-[#114232]">
                  Capacity: {pkg.capacity}
                </p>
                <p className="text-sm text-[#5A5F66] leading-relaxed">
                  {lang === 'hi' && pkg.descriptionHi
                    ? pkg.descriptionHi
                    : pkg.description}
                </p>
                <ul className="space-y-2 pt-2 border-t border-[#F1EFEA]">
                  {pkg.highlights.slice(0, 3).map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#17191C]"
                    >
                      <Check className="w-3.5 h-3.5 text-[#114232] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-[#E2DFD7] flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5A5F66]">{copy.startingFrom}</p>
                  <p className="text-xl font-semibold text-[#114232] tabular-nums mt-0.5">
                    {FORMAT_INR(pkg.startingPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!pkg.available}
                  onClick={() => onBookEvent(pkg)}
                  className="px-4 py-2.5 border border-[#114232] text-[#114232] text-xs font-semibold hover:bg-[#114232] hover:text-[#FAF9F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:border-[#E2DFD7] disabled:text-[#5A5F66]"
                >
                  {copy.bookEvent}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
