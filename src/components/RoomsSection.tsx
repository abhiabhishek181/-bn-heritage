import { useState } from 'react';
import { BedDouble, Check } from 'lucide-react';
import { FORMAT_INR, UI_COPY } from '../data/defaults';
import { Language, Room, RoomCategory } from '../types';

interface RoomsSectionProps {
  lang: Language;
  rooms: Room[];
  onBookRoom: (room: Room) => void;
}

const FILTER_OPTIONS: Array<'All' | RoomCategory> = [
  'All',
  'Deluxe',
  'Family',
  'Suite',
];

function RoomCard({
  room,
  lang,
  onBook,
}: {
  room: Room;
  lang: Language;
  onBook: (room: Room) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[lang];
  const displayName = lang === 'hi' && room.nameHi ? room.nameHi : room.name;
  const displayDesc =
    lang === 'hi' && room.descriptionHi ? room.descriptionHi : room.description;
  const hasDiscount =
    typeof room.originalPrice === 'number' &&
    room.originalPrice > room.pricePerNight;

  return (
    <article className="group bg-white border border-[#E2DFD7] flex flex-col h-full transition-colors hover:border-[#A68646]/70">
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full bg-[#F1EFEA] overflow-hidden">
        {!imgFailed && room.imageUrl ? (
          <img
            src={room.imageUrl}
            alt={`${room.name} at Hotel BN Heritage Rajgir`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#E9F0ED] to-[#F1EFEA] text-[#114232] gap-2 p-6 text-center">
            <BedDouble className="w-8 h-8 opacity-60" />
            <span className="font-display text-xl font-medium">{displayName}</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#5A5F66]">
              {room.category}
              <span aria-hidden="true"> · </span>
              {room.areaSqFt} sq ft
              <span aria-hidden="true"> · </span>
              Up to {room.maxGuests} guests
            </p>
            <h3 className="font-display text-2xl sm:text-[28px] font-semibold leading-tight text-[#17191C]">
              {displayName}
            </h3>
            <p className="text-xs text-[#5A5F66]">
              {room.bedType}
              <span aria-hidden="true"> · </span>
              {room.totalRooms} rooms in property
            </p>
          </div>

          <p className="text-sm text-[#5A5F66] leading-relaxed">{displayDesc}</p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 pt-1 border-t border-[#F1EFEA]">
            {room.amenities.slice(0, 4).map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs text-[#17191C]"
              >
                <Check className="w-3.5 h-3.5 text-[#114232] shrink-0" />
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Price + Action */}
        <div className="pt-5 border-t border-[#E2DFD7] flex items-end justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-[#114232] tabular-nums">
                {FORMAT_INR(room.pricePerNight)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#5A5F66] line-through tabular-nums">
                  {FORMAT_INR(room.originalPrice!)}
                </span>
              )}
            </div>
            <p className="text-xs text-[#5A5F66] mt-0.5">{copy.perNight}</p>
          </div>

          <button
            type="button"
            disabled={!room.available}
            onClick={() => onBook(room)}
            className={`px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              room.available
                ? 'bg-[#114232] text-[#FAF9F6] hover:bg-[#0B2E22]'
                : 'bg-[#E2DFD7] text-[#5A5F66] cursor-not-allowed'
            }`}
          >
            {room.available ? copy.bookRoom : copy.soldOut}
          </button>
        </div>
      </div>
    </article>
  );
}

export function RoomsSection({ lang, rooms, onBookRoom }: RoomsSectionProps) {
  const [filter, setFilter] = useState<'All' | RoomCategory>('All');
  const copy = UI_COPY[lang];

  const filteredRooms =
    filter === 'All'
      ? rooms
      : rooms.filter((room) => room.category === filter);

  return (
    <section id="rooms" className="py-20 lg:py-28 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Header + Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E2DFD7] pb-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-wide text-[#A68646]">
              {copy.roomsKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#17191C] leading-tight text-balance">
              {copy.roomsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
              {copy.roomsSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter rooms by category"
            className="flex items-center gap-1 p-1 bg-[#F1EFEA] self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="tab"
                aria-selected={filter === opt}
                onClick={() => setFilter(opt)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === opt
                    ? 'bg-white text-[#114232] shadow-xs'
                    : 'text-[#5A5F66] hover:text-[#17191C]'
                }`}
              >
                {opt === 'All' ? copy.all : opt}
              </button>
            ))}
          </div>
        </div>

        {/* Rooms 2-Column Editorial Grid */}
        {filteredRooms.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#E2DFD7] text-sm text-[#5A5F66]">
            No rooms available in this category right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                lang={lang}
                onBook={onBookRoom}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
