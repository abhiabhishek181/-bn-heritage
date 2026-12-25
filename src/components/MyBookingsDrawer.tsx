import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { FORMAT_INR, STATUS_LABELS } from '../data/defaults';
import { lookupBookingStatus } from '../lib/hotelApi';
import { BookingStatusMirror, Language, SavedLocalBooking } from '../types';

interface MyBookingsDrawerProps {
  open: boolean;
  lang: Language;
  savedBookings: SavedLocalBooking[];
  onClose: () => void;
}

export function MyBookingsDrawer({
  open,
  lang,
  savedBookings,
  onClose,
}: MyBookingsDrawerProps) {
  const [lookupId, setLookupId] = useState('');
  const [searching, setSearching] = useState(false);
  const [lookupResult, setLookupResult] = useState<BookingStatusMirror | null>(null);
  const [lookupError, setLookupError] = useState('');

  if (!open) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) return;
    setSearching(true);
    try {
      const res = await lookupBookingStatus(cleaned);
      if (!res) {
        setLookupError('No booking found with that Reference ID. Please check and try again.');
      } else {
        setLookupResult(res);
      }
    } catch {
      setLookupError('Could not look up booking status right now.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Track your bookings"
    >
      <div className="bg-[#FAF9F6] w-full max-w-md h-full border-l border-[#E2DFD7] flex flex-col">
        <div className="px-6 py-5 bg-white border-b border-[#E2DFD7] flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#17191C]">
            {lang === 'hi' ? 'अपनी बुकिंग ट्रैक करें' : 'Track Your Booking'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking tracker"
            className="p-2 text-[#5A5F66] hover:text-[#17191C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-8">
          {/* Live Status Lookup by ID */}
          <form onSubmit={handleLookup} className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#5A5F66]">
                Check live confirmation by Booking ID
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. BNH-12345A"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  className="flex-1 h-11 px-3 bg-white border border-[#E2DFD7] text-sm font-mono uppercase focus:outline-none focus:border-[#114232]"
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="px-4 h-11 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Search className="w-4 h-4" />
                  Check
                </button>
              </div>
            </label>

            {lookupError && (
              <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 px-3 py-2">
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="bg-white border border-[#E2DFD7] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-[#114232]">
                    {lookupResult.bookingId}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-medium border ${
                      (STATUS_LABELS[lookupResult.status] || STATUS_LABELS.pending_verification).tone
                    }`}
                  >
                    {lang === 'hi'
                      ? (STATUS_LABELS[lookupResult.status] || STATUS_LABELS.pending_verification).hi
                      : (STATUS_LABELS[lookupResult.status] || STATUS_LABELS.pending_verification).en}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#17191C]">
                  {lookupResult.itemName}
                </p>
                <p className="text-xs text-[#5A5F66] tabular-nums">
                  {lookupResult.checkIn}
                  {lookupResult.bookingType === 'room' ? ` → ${lookupResult.checkOut}` : ''}
                </p>
              </div>
            )}
          </form>

          {/* Saved Bookings on This Device */}
          <div className="space-y-4 pt-6 border-t border-[#E2DFD7]">
            <h3 className="text-xs font-semibold text-[#5A5F66]">
              Recent Bookings on This Device ({savedBookings.length})
            </h3>
            {savedBookings.length === 0 ? (
              <p className="text-sm text-[#5A5F66] bg-white border border-[#E2DFD7] p-5">
                You have not made any bookings on this device yet.
              </p>
            ) : (
              <div className="space-y-3">
                {savedBookings.map((b) => {
                  const meta = STATUS_LABELS[b.status] || STATUS_LABELS.pending_verification;
                  return (
                    <div
                      key={b.bookingId}
                      className="bg-white border border-[#E2DFD7] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-[#114232]">
                          {b.bookingId}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[11px] font-medium border ${meta.tone}`}
                        >
                          {lang === 'hi' ? meta.hi : meta.en}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#17191C]">
                        {b.itemName}
                      </p>
                      <p className="text-xs text-[#5A5F66] tabular-nums">
                        {b.checkIn}
                        {b.bookingType === 'room' ? ` → ${b.checkOut}` : ''} ·{' '}
                        {FORMAT_INR(b.totalAmount)}
                      </p>
                      {b.utrNumber && (
                        <p className="text-xs font-mono text-[#5A5F66]">
                          UTR: {b.utrNumber}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setLookupId(b.bookingId);
                          lookupBookingStatus(b.bookingId)
                            .then((res) => setLookupResult(res))
                            .catch(() => undefined);
                        }}
                        className="text-xs font-medium text-[#114232] hover:underline cursor-pointer"
                      >
                        Refresh Live Status
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
