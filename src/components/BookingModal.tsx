import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  FORMAT_INR,
  QR_SCANNER_PATH,
  STATUS_LABELS,
} from '../data/defaults';
import {
  createBookingWithStatus,
  subscribeBookingStatus,
} from '../lib/hotelApi';
import {
  BookingStatusType,
  EventPackage,
  HotelSettings,
  Language,
  PaymentMethod,
  Room,
  SavedLocalBooking,
} from '../types';

interface BookingModalProps {
  open: boolean;
  lang: Language;
  mode: 'room' | 'event';
  selectedRoom: Room | null;
  selectedEvent: EventPackage | null;
  rooms: Room[];
  events: EventPackage[];
  settings: HotelSettings;
  defaultCheckIn: string;
  defaultCheckOut: string;
  defaultGuests: number;
  onClose: () => void;
  onBookingCreated: (booking: SavedLocalBooking) => void;
}

function calcNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(60, diff));
}

export function BookingModal({
  open,
  lang,
  mode,
  selectedRoom,
  selectedEvent,
  rooms,
  events,
  settings,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests,
  onClose,
  onBookingCreated,
}: BookingModalProps) {
  const [step, setStep] = useState<'details' | 'payment' | 'confirmed'>('details');
  const [bookingType, setBookingType] = useState<'room' | 'event'>(mode);
  const [roomId, setRoomId] = useState<string>(selectedRoom?.id || rooms[0]?.id || '');
  const [eventId, setEventId] = useState<string>(selectedEvent?.id || events[0]?.id || '');

  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestsCount, setGuestsCount] = useState(defaultGuests);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi_qr');
  const [payOption, setPayOption] = useState<'advance' | 'full'>('advance');
  const [utrNumber, setUtrNumber] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<SavedLocalBooking | null>(null);
  const [liveStatus, setLiveStatus] = useState<BookingStatusType>('pending_verification');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep('details');
    setErrorMsg('');
    setConfirmedBooking(null);
    setLiveStatus('pending_verification');
    setUtrNumber('');
    setPaymentMethod('upi_qr');
    setBookingType(mode);
    setCheckIn(defaultCheckIn);
    setCheckOut(defaultCheckOut);
    setGuestsCount(mode === 'event' ? 100 : defaultGuests);
    setRoomsCount(1);
    if (selectedRoom) setRoomId(selectedRoom.id);
    else if (rooms[0]) setRoomId(rooms[0].id);
    if (selectedEvent) setEventId(selectedEvent.id);
    else if (events[0]) setEventId(events[0].id);
  }, [open, mode, selectedRoom, selectedEvent, rooms, events, defaultCheckIn, defaultCheckOut, defaultGuests]);

  // Real-time status watcher so guest receipt updates live when owner confirms
  useEffect(() => {
    if (!confirmedBooking?.bookingId) return;
    const unsubscribe = subscribeBookingStatus(
      confirmedBooking.bookingId,
      (mirror) => {
        if (mirror?.status) {
          setLiveStatus(mirror.status);
        }
      },
    );
    return unsubscribe;
  }, [confirmedBooking?.bookingId]);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === roomId) || rooms[0] || null,
    [rooms, roomId],
  );
  const activeEvent = useMemo(
    () => events.find((e) => e.id === eventId) || events[0] || null,
    [events, eventId],
  );

  const nights = bookingType === 'room' ? calcNights(checkIn, checkOut) : 1;

  const totalAmount = useMemo(() => {
    if (bookingType === 'room' && activeRoom) {
      return activeRoom.pricePerNight * nights * roomsCount;
    }
    if (bookingType === 'event' && activeEvent) {
      return activeEvent.startingPrice;
    }
    return 0;
  }, [bookingType, activeRoom, activeEvent, nights, roomsCount]);

  const advancePercent = Math.max(10, Math.min(100, settings.advancePercent || 30));
  const payableNow = useMemo(() => {
    if (paymentMethod === 'pay_at_hotel') return 0;
    if (payOption === 'full') return totalAmount;
    return Math.round((totalAmount * advancePercent) / 100);
  }, [paymentMethod, payOption, totalAmount, advancePercent]);

  if (!open) return null;

  const activeItemName =
    bookingType === 'room'
      ? activeRoom?.name || 'Hotel Room'
      : activeEvent?.name || 'Event Venue';
  const activeItemId =
    bookingType === 'room'
      ? activeRoom?.id || 'deluxe-heritage'
      : activeEvent?.id || 'marriage-party';

  const validateDetails = (): boolean => {
    setErrorMsg('');
    if (guestName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return false;
    }
    const phoneDigits = guestPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || guestPhone.trim().length > 16) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return false;
    }
    if (!checkIn) {
      setErrorMsg('Please choose your check-in / event date.');
      return false;
    }
    if (bookingType === 'room' && checkOut <= checkIn) {
      setErrorMsg('Check-out date must be after check-in date.');
      return false;
    }
    return true;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDetails()) return;
    setStep('payment');
  };

  const handleSubmitBooking = async () => {
    setErrorMsg('');
    if (paymentMethod === 'upi_qr' && utrNumber.trim().length < 6) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया भुगतान के बाद कम से कम 6 अंकों का UTR / रेफरेंस नंबर दर्ज करें।'
          : 'Please enter your UTR / UPI Transaction Reference ID (min 6 characters) after scanning the QR code.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createBookingWithStatus({
        bookingType,
        itemId: activeItemId,
        itemName: activeItemName,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim(),
        checkIn,
        checkOut: bookingType === 'room' ? checkOut : checkIn,
        nights,
        roomsCount: bookingType === 'room' ? roomsCount : 1,
        guestsCount,
        specialRequests,
        totalAmount,
        advancePaid: payableNow,
        paymentMethod,
        utrNumber: paymentMethod === 'upi_qr' ? utrNumber.trim() : '',
      });
      setConfirmedBooking(saved);
      setLiveStatus(saved.status);
      onBookingCreated(saved);
      setStep('confirmed');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to save booking right now.';
      setErrorMsg(
        msg.includes('permission')
          ? 'Booking could not be saved due to validation or permission settings. Please verify phone number and UTR reference.'
          : 'Something went wrong saving your booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyBookingId = () => {
    if (!confirmedBooking) return;
    navigator.clipboard?.writeText(confirmedBooking.bookingId).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const whatsappHref = confirmedBooking
    ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Namaste ${settings.hotelName}! I have submitted a booking.\nBooking ID: ${confirmedBooking.bookingId}\nGuest: ${confirmedBooking.guestName} (${confirmedBooking.guestPhone})\nFor: ${confirmedBooking.itemName}\nDates: ${confirmedBooking.checkIn}${confirmedBooking.bookingType === 'room' ? ` to ${confirmedBooking.checkOut}` : ''}\nTotal: ${FORMAT_INR(confirmedBooking.totalAmount)}\nPaid Now: ${FORMAT_INR(confirmedBooking.advancePaid)}${confirmedBooking.utrNumber ? `\nUTR: ${confirmedBooking.utrNumber}` : '\nPayment: Pay at Hotel'}`,
      )}`
    : '#';

  const statusMeta = STATUS_LABELS[liveStatus] || STATUS_LABELS.pending_verification;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-[#FAF9F6] border border-[#E2DFD7] w-full max-w-2xl my-auto max-h-[92vh] overflow-y-auto shadow-xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E2DFD7] px-6 py-4 flex items-center justify-between gap-4 no-print">
          <div>
            <p className="text-xs text-[#A68646] font-medium">
              {settings.hotelName} · Rajgir
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-2xl font-semibold text-[#17191C]"
            >
              {step === 'details' &&
                (lang === 'hi' ? 'अपनी बुकिंग विवरण भरें' : 'Reservation Details')}
              {step === 'payment' &&
                (lang === 'hi' ? 'UPI QR स्कैन कर पेमेंट करें' : 'Online Payment via UPI QR')}
              {step === 'confirmed' &&
                (lang === 'hi' ? 'बुकिंग प्राप्त हो गई!' : 'Booking Received')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 text-[#5A5F66] hover:text-[#17191C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          {/* STEP 1: DETAILS */}
          {step === 'details' && (
            <form onSubmit={handleProceedToPayment} className="space-y-6">
              {/* Toggle Room vs Event */}
              <div className="grid grid-cols-2 border border-[#E2DFD7] bg-[#F1EFEA] p-1 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setBookingType('room');
                    setGuestsCount(2);
                  }}
                  className={`py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    bookingType === 'room'
                      ? 'bg-white text-[#114232] shadow-xs'
                      : 'text-[#5A5F66]'
                  }`}
                >
                  {lang === 'hi' ? 'रूम बुकिंग' : 'Room Stay'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookingType('event');
                    setGuestsCount(100);
                  }}
                  className={`py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    bookingType === 'event'
                      ? 'bg-white text-[#114232] shadow-xs'
                      : 'text-[#5A5F66]'
                  }`}
                >
                  {lang === 'hi' ? 'मैरिज / पार्टी / कॉन्फ्रेंस' : 'Events & Banquet'}
                </button>
              </div>

              {/* Select Room or Event Package */}
              {bookingType === 'room' ? (
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#5A5F66]">
                    Select Room Type
                  </span>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm text-[#17191C] focus:outline-none focus:border-[#114232]"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id} disabled={!r.available}>
                        {r.name} — {FORMAT_INR(r.pricePerNight)} / night
                        {!r.available ? ' (Unavailable)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#5A5F66]">
                    Select Event Package
                  </span>
                  <select
                    value={eventId}
                    onChange={(e) => setEventId(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm text-[#17191C] focus:outline-none focus:border-[#114232]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id} disabled={!ev.available}>
                        {ev.eventType} — {FORMAT_INR(ev.startingPrice)} ({ev.capacity})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {/* Dates & Counts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#5A5F66]">
                    {bookingType === 'room' ? 'Check-In Date' : 'Event Date'}
                  </span>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                  />
                </label>

                {bookingType === 'room' ? (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Check-Out Date
                    </span>
                    <input
                      type="date"
                      required
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                ) : (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Expected Guests
                    </span>
                    <input
                      type="number"
                      min={10}
                      max={1500}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                )}
              </div>

              {bookingType === 'room' && (
                <div className="grid grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Number of Rooms
                    </span>
                    <select
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(Number(e.target.value))}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Room' : 'Rooms'}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Total Guests
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                </div>
              )}

              {/* Guest Info */}
              <div className="pt-4 border-t border-[#E2DFD7] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      placeholder="e.g. Rahul Kumar"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5A5F66]">
                      Mobile Number *
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={16}
                      placeholder="+91 9876543210"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm tabular-nums focus:outline-none focus:border-[#114232]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#5A5F66]">
                    Email Address (Optional)
                  </span>
                  <input
                    type="email"
                    maxLength={120}
                    placeholder="rahul@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#E2DFD7] text-sm focus:outline-none focus:border-[#114232]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#5A5F66]">
                    Special Requests / Decor Notes (Optional)
                  </span>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Early check-in, extra mattress, stage decor preference..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full p-3 bg-white border border-[#E2DFD7] text-sm focus:outline-none focus:border-[#114232]"
                  />
                </label>
              </div>

              {/* Price Summary */}
              <div className="bg-white border border-[#E2DFD7] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5A5F66]">
                    {bookingType === 'room'
                      ? `${activeItemName} · ${nights} night${nights > 1 ? 's' : ''} × ${roomsCount} room${roomsCount > 1 ? 's' : ''}`
                      : `${activeItemName} (Base package)`}
                  </p>
                  <p className="text-2xl font-semibold text-[#114232] tabular-nums mt-0.5">
                    {FORMAT_INR(totalAmount)}
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {lang === 'hi' ? 'पेमेंट पर आगे बढ़ें' : 'Continue to Payment'}
                </button>
              </div>

              {errorMsg && (
                <p className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-4 py-3">
                  {errorMsg}
                </p>
              )}
            </form>
          )}

          {/* STEP 2: QR SCANNER PAYMENT */}
          {step === 'payment' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5F66] hover:text-[#114232] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Details
              </button>

              {/* Payment Mode Switch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi_qr')}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    paymentMethod === 'upi_qr'
                      ? 'bg-white border-[#114232]'
                      : 'bg-[#F1EFEA] border-[#E2DFD7]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#17191C]">
                    <QrCode className="w-4 h-4 text-[#114232]" />
                    Pay Online via UPI QR
                  </div>
                  <p className="text-xs text-[#5A5F66] mt-1">
                    Scan with PhonePe, GPay, Paytm or BHIM
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay_at_hotel')}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    paymentMethod === 'pay_at_hotel'
                      ? 'bg-white border-[#114232]'
                      : 'bg-[#F1EFEA] border-[#E2DFD7]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#17191C]">
                    <ShieldCheck className="w-4 h-4 text-[#114232]" />
                    Reserve &amp; Pay at Hotel
                  </div>
                  <p className="text-xs text-[#5A5F66] mt-1">
                    Submit booking request, settle at reception
                  </p>
                </button>
              </div>

              {paymentMethod === 'upi_qr' && (
                <div className="bg-white border border-[#E2DFD7] p-5 sm:p-6 space-y-5">
                  {/* Advance vs Full */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F1EFEA]">
                    <div>
                      <p className="text-xs text-[#5A5F66]">Amount to pay now</p>
                      <p className="text-2xl font-semibold text-[#114232] tabular-nums">
                        {FORMAT_INR(payableNow)}
                      </p>
                      <p className="text-xs text-[#5A5F66] tabular-nums">
                        Total booking value: {FORMAT_INR(totalAmount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 p-1 bg-[#F1EFEA]">
                      <button
                        type="button"
                        onClick={() => setPayOption('advance')}
                        className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          payOption === 'advance'
                            ? 'bg-white text-[#114232] shadow-xs'
                            : 'text-[#5A5F66]'
                        }`}
                      >
                        {advancePercent}% Advance
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayOption('full')}
                        className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          payOption === 'full'
                            ? 'bg-white text-[#114232] shadow-xs'
                            : 'text-[#5A5F66]'
                        }`}
                      >
                        Full Amount
                      </button>
                    </div>
                  </div>

                  {/* Exact Attached UPI QR Code Display */}
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-56 sm:w-60 shrink-0 bg-white border border-[#E2DFD7] p-3 text-center space-y-2">
                      <img
                        src={QR_SCANNER_PATH}
                        alt="Hotel BN Heritage official UPI payment QR code"
                        className="w-full h-auto object-contain mx-auto"
                      />
                      <a
                        href={QR_SCANNER_PATH}
                        download="Hotel-BN-Heritage-Payment-QR.jpeg"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#114232] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Save QR Image
                      </a>
                    </div>

                    <div className="space-y-4 flex-1 w-full">
                      <div className="space-y-1.5 text-sm text-[#17191C]">
                        <p className="font-semibold">How to complete payment</p>
                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#5A5F66] leading-relaxed">
                          <li>
                            Open PhonePe, Google Pay, Paytm, or any UPI app and
                            scan this QR code.
                          </li>
                          <li>
                            Pay{' '}
                            <span className="font-semibold text-[#17191C] tabular-nums">
                              {FORMAT_INR(payableNow)}
                            </span>{' '}
                            to <span className="font-semibold text-[#17191C]">{settings.payeeName}</span>.
                          </li>
                          <li>
                            Enter the 12-digit UTR / Transaction ID below and
                            confirm your booking.
                          </li>
                        </ol>
                      </div>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-[#17191C]">
                          UTR / UPI Transaction Reference Number *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={40}
                          placeholder="e.g. 435812904567"
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value)}
                          className="w-full h-11 px-3 bg-[#FAF9F6] border border-[#114232]/40 text-sm font-mono tabular-nums focus:outline-none focus:border-[#114232]"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'pay_at_hotel' && (
                <div className="bg-white border border-[#E2DFD7] p-6 space-y-2">
                  <p className="text-sm font-semibold text-[#17191C]">
                    Pay {FORMAT_INR(totalAmount)} directly at the Hotel BN Heritage reception
                  </p>
                  <p className="text-xs text-[#5A5F66] leading-relaxed">
                    Your reservation request will be sent immediately to the
                    hotel owner. Our front desk will confirm room availability
                    over phone or live status update.
                  </p>
                </div>
              )}

              {errorMsg && (
                <p className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-4 py-3">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitBooking}
                className="w-full h-12 bg-[#114232] text-[#FAF9F6] text-sm font-semibold hover:bg-[#0B2E22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Confirming Reservation...'
                  : paymentMethod === 'upi_qr'
                    ? `Confirm Payment & Book (${FORMAT_INR(payableNow)})`
                    : 'Submit Reservation Request'}
              </button>
            </div>
          )}

          {/* STEP 3: INSTANT PRINTABLE RECEIPT & LIVE STATUS */}
          {step === 'confirmed' && confirmedBooking && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E2DFD7] p-6 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2DFD7]">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[#114232]">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-semibold">
                        {liveStatus === 'confirmed'
                          ? 'Your Booking is Confirmed!'
                          : 'Booking Submitted to Front Desk'}
                      </span>
                    </div>
                    <p className="text-xs text-[#5A5F66] leading-relaxed max-w-md">
                      {liveStatus === 'confirmed'
                        ? 'Hotel BN Heritage has verified and confirmed your reservation. See you in Rajgir!'
                        : 'The hotel owner has received your booking notification. Status updates automatically here once verified.'}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 text-xs font-medium border whitespace-nowrap self-start ${statusMeta.tone}`}
                  >
                    {lang === 'hi' ? statusMeta.hi : statusMeta.en}
                  </span>
                </div>

                {/* Booking ID Highlight */}
                <div className="bg-[#F1EFEA] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5A5F66]">Booking Reference ID</p>
                    <p className="font-mono text-2xl font-medium text-[#114232] tabular-nums">
                      {confirmedBooking.bookingId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyBookingId}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2DFD7] text-xs font-medium text-[#17191C] hover:border-[#114232] cursor-pointer no-print"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Copied' : 'Copy ID'}
                  </button>
                </div>

                {/* Summary Rows */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
                  <div>
                    <dt className="text-xs text-[#5A5F66]">Guest Name</dt>
                    <dd className="font-medium text-[#17191C] mt-0.5">
                      {confirmedBooking.guestName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A5F66]">Mobile</dt>
                    <dd className="font-medium text-[#17191C] tabular-nums mt-0.5">
                      {confirmedBooking.guestPhone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A5F66]">
                      {confirmedBooking.bookingType === 'room' ? 'Room Reserved' : 'Event Package'}
                    </dt>
                    <dd className="font-medium text-[#17191C] mt-0.5">
                      {confirmedBooking.itemName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A5F66]">Dates</dt>
                    <dd className="font-medium text-[#17191C] tabular-nums mt-0.5">
                      {confirmedBooking.checkIn}
                      {confirmedBooking.bookingType === 'room' &&
                        ` → ${confirmedBooking.checkOut} (${confirmedBooking.nights}N)`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A5F66]">Total Amount</dt>
                    <dd className="font-semibold text-[#114232] tabular-nums mt-0.5">
                      {FORMAT_INR(confirmedBooking.totalAmount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A5F66]">Payment Details</dt>
                    <dd className="font-medium text-[#17191C] tabular-nums mt-0.5">
                      {confirmedBooking.paymentMethod === 'upi_qr'
                        ? `${FORMAT_INR(confirmedBooking.advancePaid)} via UPI QR`
                        : 'Pay at Hotel'}
                    </dd>
                    {confirmedBooking.utrNumber && (
                      <dd className="text-xs font-mono text-[#5A5F66] mt-0.5">
                        UTR: {confirmedBooking.utrNumber}
                      </dd>
                    )}
                  </div>
                </dl>

                <p className="text-xs text-[#5A5F66] pt-4 border-t border-[#F1EFEA]">
                  {settings.address} · Front Desk: {settings.phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E2DFD7] text-sm font-medium text-[#17191C] hover:border-[#114232] cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Receipt
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22]"
                  >
                    Notify Hotel on WhatsApp
                  </a>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#5A5F66] hover:text-[#17191C] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
