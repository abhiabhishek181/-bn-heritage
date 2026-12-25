import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Database,
  LogOut,
  MessageCircle,
  Phone,
  Save,
  Trash2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  FORMAT_INR,
  QR_SCANNER_PATH,
  STATUS_LABELS,
} from '../data/defaults';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import {
  adminDeleteBooking,
  adminSaveEvent,
  adminSaveRoom,
  adminSaveSettings,
  adminSeedCatalog,
  adminUpdateBooking,
  subscribeAllBookings,
} from '../lib/hotelApi';
import { playDeskBellChime } from '../lib/sound';
import {
  BookingRecord,
  BookingStatusType,
  EventPackage,
  HotelSettings,
  Room,
} from '../types';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  rooms: Room[];
  events: EventPackage[];
  settings: HotelSettings;
  onExit: () => void;
  onRefreshCatalog: () => Promise<void>;
}

type AdminTab = 'bookings' | 'rooms' | 'events' | 'settings';
type BookingFilter =
  | 'all'
  | 'unread'
  | 'pending_verification'
  | 'confirmed'
  | 'cancelled'
  | 'room'
  | 'event';

export function AdminPanel({
  user,
  authReady,
  isAdmin,
  rooms,
  events,
  settings,
  onExit,
  onRefreshCatalog,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('bookings');
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [streamError, setStreamError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveAlert, setLiveAlert] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');

  // Editable draft states
  const [roomDrafts, setRoomDrafts] = useState<Room[]>(rooms);
  const [eventDrafts, setEventDrafts] = useState<EventPackage[]>(events);
  const [settingsDraft, setSettingsDraft] = useState<HotelSettings>(settings);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const knownBookingIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    setRoomDrafts(rooms);
  }, [rooms]);
  useEffect(() => {
    setEventDrafts(events);
  }, [events]);
  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Live Firestore Listener for Owner Notifications
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setBookings([]);
      setLoadingBookings(false);
      knownBookingIdsRef.current = null;
      return;
    }

    setLoadingBookings(true);
    setStreamError('');

    const unsubscribe = subscribeAllBookings(
      (list) => {
        setBookings(list);
        setLoadingBookings(false);

        const nextIds = new Set(list.map((b) => b.bookingId));
        if (knownBookingIdsRef.current !== null) {
          const newlyArrived = list.filter(
            (b) => !knownBookingIdsRef.current!.has(b.bookingId),
          );
          if (newlyArrived.length > 0) {
            const first = newlyArrived[0];
            setLiveAlert(
              `New Booking: ${first.guestName} — ${first.itemName} (${first.bookingId})`,
            );
            if (soundEnabled) {
              playDeskBellChime();
            }
          }
        }
        knownBookingIdsRef.current = nextIds;
      },
      (err) => {
        setLoadingBookings(false);
        setStreamError(err.message);
      },
    );

    return unsubscribe;
  }, [authReady, isAdmin, soundEnabled]);

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 2600);
  };

  const unreadCount = useMemo(
    () => bookings.filter((b) => !b.ownerRead).length,
    [bookings],
  );
  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'pending_verification').length,
    [bookings],
  );
  const confirmedRevenue = useMemo(
    () =>
      bookings
        .filter((b) => ['confirmed', 'checked_in', 'completed'].includes(b.status))
        .reduce((acc, b) => acc + (b.advancePaid || 0), 0),
    [bookings],
  );

  const filteredBookings = useMemo(() => {
    switch (filter) {
      case 'unread':
        return bookings.filter((b) => !b.ownerRead);
      case 'pending_verification':
      case 'confirmed':
      case 'cancelled':
        return bookings.filter((b) => b.status === filter);
      case 'room':
      case 'event':
        return bookings.filter((b) => b.bookingType === filter);
      default:
        return bookings;
    }
  }, [bookings, filter]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google.',
      );
    }
  };

  const handleStatusChange = async (
    booking: BookingRecord,
    status: BookingStatusType,
  ) => {
    setSavingKey(booking.bookingId);
    try {
      await adminUpdateBooking(booking, {
        status,
        ownerRead: true,
        adminNote: noteDrafts[booking.bookingId] ?? booking.adminNote,
      });
      showFeedback(`Updated ${booking.bookingId} → ${STATUS_LABELS[status]?.en || status}`);
    } catch (err) {
      showFeedback(
        err instanceof Error ? 'Failed to update booking.' : 'Update failed.',
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveNote = async (booking: BookingRecord) => {
    setSavingKey(booking.bookingId);
    try {
      await adminUpdateBooking(booking, {
        ownerRead: true,
        adminNote: noteDrafts[booking.bookingId] ?? booking.adminNote,
      });
      showFeedback(`Saved note on ${booking.bookingId}`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleMarkRead = async (booking: BookingRecord) => {
    await adminUpdateBooking(booking, { ownerRead: true });
  };

  const handleMarkAllRead = async () => {
    const unread = bookings.filter((b) => !b.ownerRead);
    for (const b of unread) {
      await adminUpdateBooking(b, { ownerRead: true });
    }
    showFeedback('All booking alerts marked as read.');
  };

  const handleDeleteBooking = async (bookingId: string) => {
    setSavingKey(bookingId);
    try {
      await adminDeleteBooking(bookingId);
      showFeedback(`Deleted booking ${bookingId}`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveRoomDraft = async (room: Room) => {
    setSavingKey(room.id);
    try {
      await adminSaveRoom(room);
      await onRefreshCatalog();
      showFeedback(`Saved live price for ${room.name}`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveEventDraft = async (pkg: EventPackage) => {
    setSavingKey(pkg.id);
    try {
      await adminSaveEvent(pkg);
      await onRefreshCatalog();
      showFeedback(`Saved package ${pkg.eventType}`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveSettingsDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey('settings');
    try {
      await adminSaveSettings(settingsDraft);
      await onRefreshCatalog();
      showFeedback('Saved hotel settings.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleSeedDefaults = async () => {
    setSavingKey('seed');
    try {
      await adminSeedCatalog();
      await onRefreshCatalog();
      showFeedback('Default rooms, events & settings synced to database.');
    } finally {
      setSavingKey(null);
    }
  };

  // Sign-In Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6 text-sm text-[#5A5F66]">
        Checking owner session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2DFD7] p-8 space-y-6">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5F66] hover:text-[#114232] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Hotel Website
          </button>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A68646]">
              Owner Management Console
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#114232]">
              {settings.hotelName} Admin
            </h1>
            <p className="text-sm text-[#5A5F66] leading-relaxed">
              Sign in with the authorized hotel owner Google account to view
              live room &amp; event bookings, verify UPI QR payments, and
              customize room prices.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-2">
              <p className="font-semibold">
                Signed in as {user.email} — not authorized for Admin access.
              </p>
              <p>
                Authorized owner account: <span className="font-mono">{ADMIN_BOOTSTRAP_EMAIL}</span>
              </p>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="underline font-medium cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 px-3 py-2">
              {authError}
            </p>
          )}

          {!user && (
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full h-12 bg-[#114232] text-[#FAF9F6] text-sm font-semibold hover:bg-[#0B2E22] transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#17191C]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2DFD7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5F66] hover:text-[#114232] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Website
            </button>
            <span className="text-[#E2DFD7]" aria-hidden="true">|</span>
            <h1 className="font-display text-2xl font-semibold text-[#114232] truncate">
              {settings.hotelName} Admin
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? 'Mute booking bell' : 'Enable booking bell'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E2DFD7] text-xs font-medium text-[#17191C] hover:border-[#114232] cursor-pointer whitespace-nowrap"
            >
              {soundEnabled ? (
                <>
                  <Bell className="w-3.5 h-3.5 text-[#114232]" />
                  Bell On
                </>
              ) : (
                <>
                  <BellOff className="w-3.5 h-3.5 text-[#5A5F66]" />
                  Muted
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5A5F66] hover:text-[#17191C] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Live Incoming Booking Toast */}
        {liveAlert && (
          <div className="bg-[#114232] text-[#FAF9F6] px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <Bell className="w-4 h-4 text-[#E7D8B6] shrink-0" />
              <span>{liveAlert}</span>
            </div>
            <button
              type="button"
              onClick={() => setLiveAlert(null)}
              className="text-xs underline text-[#E7D8B6] cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {actionFeedback && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 text-sm font-medium">
            {actionFeedback}
          </div>
        )}

        {/* Summary KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2DFD7] p-5">
            <p className="text-xs text-[#5A5F66]">Total Bookings</p>
            <p className="text-3xl font-semibold text-[#17191C] tabular-nums mt-1">
              {bookings.length}
            </p>
          </div>
          <div className="bg-white border border-[#E2DFD7] p-5">
            <p className="text-xs text-[#5A5F66]">Unread New Alerts</p>
            <p className="text-3xl font-semibold text-[#114232] tabular-nums mt-1">
              {unreadCount}
            </p>
          </div>
          <div className="bg-white border border-[#E2DFD7] p-5">
            <p className="text-xs text-[#5A5F66]">Pending Verification</p>
            <p className="text-3xl font-semibold text-amber-800 tabular-nums mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="bg-white border border-[#E2DFD7] p-5">
            <p className="text-xs text-[#5A5F66]">Confirmed Advance Paid</p>
            <p className="text-3xl font-semibold text-[#114232] tabular-nums mt-1">
              {FORMAT_INR(confirmedRevenue)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DFD7] pb-3">
          <div className="flex items-center gap-1 p-1 bg-[#F1EFEA]">
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'bookings'
                  ? 'bg-white text-[#114232] shadow-xs'
                  : 'text-[#5A5F66] hover:text-[#17191C]'
              }`}
            >
              Bookings{unreadCount > 0 ? ` (${unreadCount} new)` : ''}
            </button>
            <button
              type="button"
              onClick={() => setTab('rooms')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'rooms'
                  ? 'bg-white text-[#114232] shadow-xs'
                  : 'text-[#5A5F66] hover:text-[#17191C]'
              }`}
            >
              Room Prices
            </button>
            <button
              type="button"
              onClick={() => setTab('events')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'events'
                  ? 'bg-white text-[#114232] shadow-xs'
                  : 'text-[#5A5F66] hover:text-[#17191C]'
              }`}
            >
              Event Packages
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'settings'
                  ? 'bg-white text-[#114232] shadow-xs'
                  : 'text-[#5A5F66] hover:text-[#17191C]'
              }`}
            >
              Settings &amp; QR
            </button>
          </div>

          {tab === 'bookings' && unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#114232] hover:underline cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all alerts read
            </button>
          )}
        </div>

        {/* TAB 1: LIVE BOOKINGS */}
        {tab === 'bookings' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ['all', 'All'],
                  ['unread', `Unread (${unreadCount})`],
                  ['pending_verification', 'Pending'],
                  ['confirmed', 'Confirmed'],
                  ['cancelled', 'Cancelled'],
                  ['room', 'Rooms'],
                  ['event', 'Events'],
                ] as Array<[BookingFilter, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    filter === key
                      ? 'bg-[#114232] text-[#FAF9F6] border-[#114232]'
                      : 'bg-white text-[#5A5F66] border-[#E2DFD7] hover:border-[#114232]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {streamError && (
              <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 p-4 font-mono break-words">
                {streamError}
              </p>
            )}

            {loadingBookings ? (
              <div className="bg-white border border-[#E2DFD7] p-12 text-center text-sm text-[#5A5F66]">
                Listening for live bookings...
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-white border border-[#E2DFD7] p-12 text-center space-y-2">
                <p className="text-base font-medium text-[#17191C]">
                  No bookings match this filter yet
                </p>
                <p className="text-xs text-[#5A5F66]">
                  Whenever a guest submits a room or event booking on your
                  website, it will appear here instantaneously.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => {
                  const statusMeta =
                    STATUS_LABELS[b.status] || STATUS_LABELS.pending_verification;
                  const guestWa = `https://wa.me/${b.guestPhone.replace(/\D/g, '').length === 10 ? '91' : ''}${b.guestPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Namaste ${b.guestName}, this is ${settings.hotelName}, Rajgir regarding your booking ${b.bookingId} (${b.itemName}). Status: ${statusMeta.en}.`,
                  )}`;

                  return (
                    <article
                      key={b.bookingId}
                      className={`bg-white border p-5 sm:p-6 space-y-5 ${
                        !b.ownerRead ? 'border-[#114232]' : 'border-[#E2DFD7]'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-sm font-semibold text-[#114232]">
                              {b.bookingId}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 text-xs font-medium border ${statusMeta.tone}`}
                            >
                              {statusMeta.en}
                            </span>
                            {!b.ownerRead && (
                              <span className="text-xs font-semibold text-[#114232]">
                                New Alert
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                            {b.guestName} — {b.itemName}
                          </h3>
                          <p className="text-xs text-[#5A5F66] tabular-nums">
                            {b.bookingType === 'room' ? 'Room Stay' : 'Event Booking'} ·{' '}
                            {b.checkIn}
                            {b.bookingType === 'room' ? ` → ${b.checkOut} (${b.nights}N, ${b.roomsCount} room)` : ''} ·{' '}
                            {b.guestsCount} guests
                          </p>
                        </div>

                        <div className="text-left lg:text-right shrink-0">
                          <p className="text-xl font-semibold text-[#114232] tabular-nums">
                            {FORMAT_INR(b.totalAmount)}
                          </p>
                          <p className="text-xs text-[#5A5F66] tabular-nums">
                            Paid: {FORMAT_INR(b.advancePaid)} ({b.paymentMethod === 'upi_qr' ? 'UPI QR' : 'Pay at Hotel'})
                          </p>
                          {b.utrNumber && (
                            <p className="text-xs font-mono text-[#17191C] mt-0.5">
                              UTR: {b.utrNumber}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Contact & Special Requests */}
                      <div className="flex flex-wrap items-center gap-5 pt-4 border-t border-[#F1EFEA] text-xs">
                        <a
                          href={`tel:${b.guestPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 font-medium text-[#114232] hover:underline tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {b.guestPhone}
                        </a>
                        <a
                          href={guestWa}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-[#114232] hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp Guest
                        </a>
                        {b.guestEmail && (
                          <span className="text-[#5A5F66]">{b.guestEmail}</span>
                        )}
                      </div>

                      {b.specialRequests && (
                        <p className="text-xs text-[#5A5F66] bg-[#FAF9F6] px-3.5 py-2.5 border border-[#F1EFEA]">
                          Request: {b.specialRequests}
                        </p>
                      )}

                      {/* Admin Note + Actions */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pt-3 border-t border-[#F1EFEA]">
                        <div className="lg:col-span-5 flex gap-2">
                          <input
                            type="text"
                            maxLength={300}
                            placeholder="Internal note (e.g. Room 204 assigned)"
                            value={noteDrafts[b.bookingId] ?? b.adminNote}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [b.bookingId]: e.target.value,
                              }))
                            }
                            className="flex-1 h-9 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-xs focus:outline-none focus:border-[#114232]"
                          />
                          <button
                            type="button"
                            disabled={savingKey === b.bookingId}
                            onClick={() => handleSaveNote(b)}
                            className="px-3 h-9 border border-[#E2DFD7] text-xs font-medium hover:border-[#114232] cursor-pointer"
                          >
                            Save
                          </button>
                        </div>

                        <div className="lg:col-span-7 flex flex-wrap lg:justify-end gap-2">
                          {!b.ownerRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkRead(b)}
                              className="px-3 h-9 border border-[#E2DFD7] text-xs font-medium text-[#17191C] hover:border-[#114232] cursor-pointer"
                            >
                              Mark Read
                            </button>
                          )}
                          {b.status === 'pending_verification' && (
                            <button
                              type="button"
                              disabled={savingKey === b.bookingId}
                              onClick={() => handleStatusChange(b, 'confirmed')}
                              className="inline-flex items-center gap-1 px-3.5 h-9 bg-[#114232] text-[#FAF9F6] text-xs font-semibold hover:bg-[#0B2E22] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Verify &amp; Confirm
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              disabled={savingKey === b.bookingId}
                              onClick={() => handleStatusChange(b, 'checked_in')}
                              className="px-3 h-9 bg-[#114232] text-[#FAF9F6] text-xs font-medium hover:bg-[#0B2E22] cursor-pointer"
                            >
                              Check In
                            </button>
                          )}
                          {b.status === 'checked_in' && (
                            <button
                              type="button"
                              disabled={savingKey === b.bookingId}
                              onClick={() => handleStatusChange(b, 'completed')}
                              className="px-3 h-9 bg-[#17191C] text-white text-xs font-medium cursor-pointer"
                            >
                              Complete Stay
                            </button>
                          )}
                          {b.status !== 'cancelled' && b.status !== 'completed' && (
                            <button
                              type="button"
                              disabled={savingKey === b.bookingId}
                              onClick={() => handleStatusChange(b, 'cancelled')}
                              className="px-3 h-9 border border-rose-200 text-rose-800 text-xs font-medium hover:bg-rose-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Delete booking"
                            disabled={savingKey === b.bookingId}
                            onClick={() => handleDeleteBooking(b.bookingId)}
                            className="px-2.5 h-9 border border-[#E2DFD7] text-[#5A5F66] hover:text-rose-800 hover:border-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOMIZE ROOM PRICES & INVENTORY */}
        {tab === 'rooms' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#5A5F66]">
                Update nightly rates, total inventory, or availability — changes
                publish immediately to the live guest website.
              </p>
              <button
                type="button"
                disabled={savingKey === 'seed'}
                onClick={handleSeedDefaults}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E2DFD7] bg-white text-xs font-medium hover:border-[#114232] cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                {savingKey === 'seed' ? 'Syncing...' : 'Sync Default Catalog'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {roomDrafts.map((room, idx) => (
                <div
                  key={room.id}
                  className="bg-white border border-[#E2DFD7] p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F1EFEA]">
                    <div>
                      <p className="text-xs text-[#5A5F66]">
                        {room.category} · ID: {room.id}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                        {room.name}
                      </h3>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#17191C] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={room.available}
                        onChange={(e) => {
                          const next = [...roomDrafts];
                          next[idx] = { ...room, available: e.target.checked };
                          setRoomDrafts(next);
                        }}
                        className="accent-[#114232] w-4 h-4"
                      />
                      Available for Booking
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <label className="space-y-1">
                      <span className="text-xs text-[#5A5F66]">Price / Night (₹)</span>
                      <input
                        type="number"
                        min={500}
                        value={room.pricePerNight}
                        onChange={(e) => {
                          const next = [...roomDrafts];
                          next[idx] = {
                            ...room,
                            pricePerNight: Number(e.target.value),
                          };
                          setRoomDrafts(next);
                        }}
                        className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm font-semibold tabular-nums focus:outline-none focus:border-[#114232]"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="text-xs text-[#5A5F66]">Strike Price (₹)</span>
                      <input
                        type="number"
                        min={0}
                        value={room.originalPrice ?? 0}
                        onChange={(e) => {
                          const next = [...roomDrafts];
                          next[idx] = {
                            ...room,
                            originalPrice: Number(e.target.value),
                          };
                          setRoomDrafts(next);
                        }}
                        className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="text-xs text-[#5A5F66]">Total Rooms</span>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={room.totalRooms}
                        onChange={(e) => {
                          const next = [...roomDrafts];
                          next[idx] = {
                            ...room,
                            totalRooms: Number(e.target.value),
                          };
                          setRoomDrafts(next);
                        }}
                        className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="text-xs text-[#5A5F66]">Max Guests</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={room.maxGuests}
                        onChange={(e) => {
                          const next = [...roomDrafts];
                          next[idx] = {
                            ...room,
                            maxGuests: Number(e.target.value),
                          };
                          setRoomDrafts(next);
                        }}
                        className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingKey === room.id}
                      onClick={() => handleSaveRoomDraft(room)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#114232] text-[#FAF9F6] text-xs font-semibold hover:bg-[#0B2E22] cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingKey === room.id ? 'Saving...' : 'Save Room Changes'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EVENT PACKAGES */}
        {tab === 'events' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {eventDrafts.map((pkg, idx) => (
              <div
                key={pkg.id}
                className="bg-white border border-[#E2DFD7] p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1EFEA]">
                  <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                    {pkg.eventType}
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pkg.available}
                      onChange={(e) => {
                        const next = [...eventDrafts];
                        next[idx] = { ...pkg, available: e.target.checked };
                        setEventDrafts(next);
                      }}
                      className="accent-[#114232] w-4 h-4"
                    />
                    Active
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Starting Price (₹)</span>
                  <input
                    type="number"
                    min={1000}
                    value={pkg.startingPrice}
                    onChange={(e) => {
                      const next = [...eventDrafts];
                      next[idx] = {
                        ...pkg,
                        startingPrice: Number(e.target.value),
                      };
                      setEventDrafts(next);
                    }}
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm font-semibold tabular-nums focus:outline-none focus:border-[#114232]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs text-[#5A5F66]">Capacity</span>
                    <input
                      type="text"
                      value={pkg.capacity}
                      onChange={(e) => {
                        const next = [...eventDrafts];
                        next[idx] = { ...pkg, capacity: e.target.value };
                        setEventDrafts(next);
                      }}
                      className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-xs focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#5A5F66]">Duration</span>
                    <input
                      type="text"
                      value={pkg.duration}
                      onChange={(e) => {
                        const next = [...eventDrafts];
                        next[idx] = { ...pkg, duration: e.target.value };
                        setEventDrafts(next);
                      }}
                      className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-xs focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={savingKey === pkg.id}
                    onClick={() => handleSaveEventDraft(pkg)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#114232] text-[#FAF9F6] text-xs font-semibold hover:bg-[#0B2E22] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingKey === pkg.id ? 'Saving...' : 'Save Package'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: SETTINGS & QR */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettingsDraft}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-8 bg-white border border-[#E2DFD7] p-6 space-y-5">
              <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                Hotel Details &amp; Payment Settings
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Hotel Name</span>
                  <input
                    type="text"
                    value={settingsDraft.hotelName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, hotelName: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Payee Name (shown with QR)</span>
                  <input
                    type="text"
                    value={settingsDraft.payeeName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, payeeName: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Reception Phone</span>
                  <input
                    type="text"
                    value={settingsDraft.phone}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">WhatsApp Number (with 91)</span>
                  <input
                    type="text"
                    value={settingsDraft.whatsapp}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Email</span>
                  <input
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, email: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Advance Payment (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={settingsDraft.advancePercent}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        advancePercent: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Check-In Time</span>
                  <input
                    type="text"
                    value={settingsDraft.checkInTime}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, checkInTime: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#5A5F66]">Check-Out Time</span>
                  <input
                    type="text"
                    value={settingsDraft.checkOutTime}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, checkOutTime: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-xs text-[#5A5F66]">Hotel Address</span>
                <textarea
                  rows={2}
                  value={settingsDraft.address}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, address: e.target.value })
                  }
                  className="w-full p-3 bg-[#FAF9F6] border border-[#E2DFD7] text-sm"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingKey === 'settings'}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#114232] text-[#FAF9F6] text-xs font-semibold hover:bg-[#0B2E22] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingKey === 'settings' ? 'Saving...' : 'Save Settings'}
                </button>
                <button
                  type="button"
                  disabled={savingKey === 'seed'}
                  onClick={handleSeedDefaults}
                  className="px-4 py-2.5 border border-[#E2DFD7] text-xs font-medium hover:border-[#114232] cursor-pointer"
                >
                  Initialize Default Catalog
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E2DFD7] p-6 space-y-3 text-center">
              <h3 className="font-display text-2xl font-semibold text-[#17191C]">
                Active Payment QR
              </h3>
              <img
                src={QR_SCANNER_PATH}
                alt="Active UPI QR scanner shown to guests at checkout"
                className="w-52 mx-auto border border-[#E2DFD7] p-2 bg-white"
              />
              <p className="text-xs text-[#5A5F66] leading-relaxed">
                This QR code is shown to guests inside the online payment step.
                All submitted UTR numbers arrive live under the Bookings tab.
              </p>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
