import { HotelSettings } from '../types';

interface FooterProps {
  settings: HotelSettings;
  onNavigateSection: (id: string) => void;
  onOpenMyBookings: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  onNavigateSection,
  onOpenMyBookings,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="bg-[#114232] text-[#FAF9F6] no-print">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="md:col-span-5 space-y-3">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
              {settings.hotelName}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {settings.address}
            </p>
            <p className="text-xs text-[#E7D8B6]">
              1.5 km from Main Market · 5.0 km from Rajgir Ropeway
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#E7D8B6]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('rooms')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Rooms &amp; Suites
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('events')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Marriage, Parties &amp; Conferences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('location')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Location &amp; Distances
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenMyBookings}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Track Booking Status
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#E7D8B6]">
              Front Desk &amp; Reservations
            </h3>
            <p className="text-sm text-white/85 tabular-nums">{settings.phone}</p>
            <p className="text-sm text-white/85 break-all">{settings.email}</p>
            <p className="text-xs text-white/70">
              Check-In {settings.checkInTime} · Check-Out {settings.checkOutTime}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-xs text-[#E7D8B6] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Owner Admin Panel
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/65">
          <p>© {new Date().getFullYear()} {settings.hotelName}, Rajgir. All rights reserved.</p>
          <p>Direct UPI QR Payment &amp; Instant Reservation Desk</p>
        </div>
      </div>
    </footer>
  );
}
