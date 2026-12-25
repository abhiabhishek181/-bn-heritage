import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  DEFAULT_EVENTS,
  DEFAULT_ROOMS,
  DEFAULT_SETTINGS,
} from '../data/defaults';
import {
  BookingRecord,
  BookingStatusMirror,
  BookingStatusType,
  EventPackage,
  HotelSettings,
  PaymentMethod,
  Room,
  SavedLocalBooking,
} from '../types';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_BOOKINGS_KEY = 'bnh_my_bookings_v1';

export function getLocalBookings(): SavedLocalBooking[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalBooking(entry: SavedLocalBooking) {
  try {
    const current = getLocalBookings();
    const updated = [entry, ...current.filter((b) => b.bookingId !== entry.bookingId)].slice(0, 20);
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function updateLocalBookingStatus(bookingId: string, status: BookingStatusType) {
  try {
    const current = getLocalBookings();
    const updated = current.map((b) =>
      b.bookingId === bookingId ? { ...b, status } : b,
    );
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
}

export function generateBookingId(): string {
  const digits = Math.floor(10000 + Math.random() * 90000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix = chars[Math.floor(Math.random() * chars.length)];
  return `BNH-${digits}${suffix}`;
}

export function checkIsUserAdmin(
  user: { uid: string; email?: string | null; emailVerified?: boolean } | null,
): boolean {
  if (!user) return false;
  return Boolean(
    user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase(),
  );
}

export async function verifyAdminAccess(
  user: { uid: string; email?: string | null; emailVerified?: boolean } | null,
): Promise<boolean> {
  if (!user) return false;
  if (checkIsUserAdmin(user)) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function loadRooms(): Promise<Room[]> {
  try {
    const q = query(
      collection(db, 'rooms'),
      where('pricePerNight', '>=', 0),
      limit(30),
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_ROOMS;
    const loaded: Room[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Room;
      loaded.push({ ...data, id: docSnap.id });
    });
    loaded.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    return loaded;
  } catch (error) {
    console.warn('Falling back to default rooms:', error);
    return DEFAULT_ROOMS;
  }
}

export async function loadEvents(): Promise<EventPackage[]> {
  try {
    const q = query(
      collection(db, 'events'),
      where('startingPrice', '>=', 0),
      limit(20),
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_EVENTS;
    const loaded: EventPackage[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as EventPackage;
      loaded.push({ ...data, id: docSnap.id });
    });
    loaded.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    return loaded;
  } catch (error) {
    console.warn('Falling back to default events:', error);
    return DEFAULT_EVENTS;
  }
}

export async function loadSettings(): Promise<HotelSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'hotel'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<HotelSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export interface CreateBookingPayload {
  bookingType: 'room' | 'event';
  itemId: string;
  itemName: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  guestsCount: number;
  specialRequests: string;
  totalAmount: number;
  advancePaid: number;
  paymentMethod: PaymentMethod;
  utrNumber: string;
}

export async function createBookingWithStatus(
  payload: CreateBookingPayload,
): Promise<SavedLocalBooking> {
  const bookingId = generateBookingId();
  const userId = auth.currentUser?.uid ?? 'guest';

  const cleanPhone = payload.guestPhone.trim().slice(0, 16);
  const cleanName = payload.guestName.trim().slice(0, 100);
  const cleanEmail = payload.guestEmail.trim().slice(0, 120);
  const cleanUtr =
    payload.paymentMethod === 'upi_qr'
      ? payload.utrNumber.trim().slice(0, 40)
      : '';
  const cleanRequests = payload.specialRequests.trim().slice(0, 500);
  const safeTotal = Math.max(500, Math.min(20000000, Math.round(payload.totalAmount)));
  const safeAdvance = Math.max(0, Math.min(safeTotal, Math.round(payload.advancePaid)));

  const bookingRef = doc(db, 'bookings', bookingId);
  const statusRef = doc(db, 'booking_status', bookingId);

  const batch = writeBatch(db);
  batch.set(bookingRef, {
    bookingId,
    userId,
    bookingType: payload.bookingType,
    itemId: payload.itemId.slice(0, 64),
    itemName: payload.itemName.slice(0, 120),
    guestName: cleanName,
    guestPhone: cleanPhone,
    guestEmail: cleanEmail,
    checkIn: payload.checkIn.slice(0, 20),
    checkOut: payload.checkOut.slice(0, 20),
    nights: Math.max(1, Math.min(60, Math.round(payload.nights))),
    roomsCount: Math.max(1, Math.min(50, Math.round(payload.roomsCount))),
    guestsCount: Math.max(1, Math.min(1500, Math.round(payload.guestsCount))),
    specialRequests: cleanRequests,
    totalAmount: safeTotal,
    advancePaid: safeAdvance,
    paymentMethod: payload.paymentMethod,
    utrNumber: cleanUtr,
    status: 'pending_verification',
    ownerRead: false,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(statusRef, {
    bookingId,
    bookingType: payload.bookingType,
    itemName: payload.itemName.slice(0, 120),
    checkIn: payload.checkIn.slice(0, 20),
    checkOut: payload.checkOut.slice(0, 20),
    status: 'pending_verification',
    paymentMethod: payload.paymentMethod,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }

  const saved: SavedLocalBooking = {
    bookingId,
    bookingType: payload.bookingType,
    itemName: payload.itemName,
    guestName: cleanName,
    guestPhone: cleanPhone,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    nights: payload.nights,
    roomsCount: payload.roomsCount,
    guestsCount: payload.guestsCount,
    totalAmount: safeTotal,
    advancePaid: safeAdvance,
    paymentMethod: payload.paymentMethod,
    utrNumber: cleanUtr,
    status: 'pending_verification',
    createdAtIso: new Date().toISOString(),
  };

  saveLocalBooking(saved);
  return saved;
}

export async function lookupBookingStatus(
  bookingId: string,
): Promise<BookingStatusMirror | null> {
  const cleanId = bookingId.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{4,32}$/.test(cleanId)) return null;
  try {
    const snap = await getDoc(doc(db, 'booking_status', cleanId));
    if (!snap.exists()) return null;
    return snap.data() as BookingStatusMirror;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `booking_status/${cleanId}`);
  }
}

export function subscribeBookingStatus(
  bookingId: string,
  onUpdate: (mirror: BookingStatusMirror | null) => void,
): Unsubscribe {
  const ref = doc(db, 'booking_status', bookingId);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as BookingStatusMirror;
        updateLocalBookingStatus(bookingId, data.status);
        onUpdate(data);
      } else {
        onUpdate(null);
      }
    },
    (error) => {
      console.warn('Status listener error:', error);
    },
  );
}

export function subscribeAllBookings(
  onUpdate: (bookings: BookingRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'bookings'),
    orderBy('createdAt', 'desc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: BookingRecord[] = [];
      snap.forEach((docSnap) => {
        list.push(docSnap.data() as BookingRecord);
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function adminUpdateBooking(
  booking: BookingRecord,
  patch: {
    status?: BookingStatusType;
    ownerRead?: boolean;
    adminNote?: string;
    advancePaid?: number;
  },
): Promise<void> {
  const bookingRef = doc(db, 'bookings', booking.bookingId);
  const statusRef = doc(db, 'booking_status', booking.bookingId);

  const nextStatus = patch.status ?? booking.status;
  const nextRead = patch.ownerRead ?? booking.ownerRead;
  const nextNote = (patch.adminNote ?? booking.adminNote ?? '').slice(0, 300);
  const nextAdvance = Math.max(
    0,
    Math.min(booking.totalAmount, Math.round(patch.advancePaid ?? booking.advancePaid)),
  );

  const batch = writeBatch(db);
  batch.update(bookingRef, {
    status: nextStatus,
    ownerRead: nextRead,
    adminNote: nextNote,
    advancePaid: nextAdvance,
    updatedAt: serverTimestamp(),
  });

  if (patch.status) {
    batch.update(statusRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `bookings/${booking.bookingId}`,
    );
  }
}

export async function adminDeleteBooking(bookingId: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'bookings', bookingId));
  batch.delete(doc(db, 'booking_status', bookingId));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `bookings/${bookingId}`);
  }
}

export async function adminSaveRoom(room: Room, isNew = false): Promise<void> {
  const ref = doc(db, 'rooms', room.id);
  const existing = isNew ? null : await getDoc(ref);
  try {
    if (!existing || !existing.exists()) {
      await setDoc(ref, {
        id: room.id,
        name: room.name.trim().slice(0, 100),
        nameHi: (room.nameHi || room.name).trim().slice(0, 120),
        category: room.category,
        pricePerNight: Math.max(500, Math.round(room.pricePerNight)),
        originalPrice: Math.max(0, Math.round(room.originalPrice ?? 0)),
        maxGuests: Math.max(1, Math.min(20, Math.round(room.maxGuests))),
        bedType: room.bedType.trim().slice(0, 60),
        areaSqFt: Math.max(80, Math.round(room.areaSqFt)),
        totalRooms: Math.max(0, Math.min(200, Math.round(room.totalRooms))),
        amenities: room.amenities.slice(0, 12).map((a) => a.trim().slice(0, 60)).filter(Boolean),
        description: room.description.trim().slice(0, 500),
        descriptionHi: (room.descriptionHi || room.description).trim().slice(0, 600),
        imageUrl: room.imageUrl.trim().slice(0, 300),
        available: room.available,
        featured: Boolean(room.featured),
        sortOrder: room.sortOrder ?? 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          name: room.name.trim().slice(0, 100),
          nameHi: (room.nameHi || room.name).trim().slice(0, 120),
          category: room.category,
          pricePerNight: Math.max(500, Math.round(room.pricePerNight)),
          originalPrice: Math.max(0, Math.round(room.originalPrice ?? 0)),
          maxGuests: Math.max(1, Math.min(20, Math.round(room.maxGuests))),
          bedType: room.bedType.trim().slice(0, 60),
          areaSqFt: Math.max(80, Math.round(room.areaSqFt)),
          totalRooms: Math.max(0, Math.min(200, Math.round(room.totalRooms))),
          amenities: room.amenities.slice(0, 12).map((a) => a.trim().slice(0, 60)).filter(Boolean),
          description: room.description.trim().slice(0, 500),
          descriptionHi: (room.descriptionHi || room.description).trim().slice(0, 600),
          imageUrl: room.imageUrl.trim().slice(0, 300),
          available: room.available,
          featured: Boolean(room.featured),
          sortOrder: room.sortOrder ?? 1,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}`);
  }
}

export async function adminSaveEvent(pkg: EventPackage): Promise<void> {
  const ref = doc(db, 'events', pkg.id);
  const existing = await getDoc(ref);
  try {
    if (!existing.exists()) {
      await setDoc(ref, {
        id: pkg.id,
        name: pkg.name.trim().slice(0, 100),
        nameHi: (pkg.nameHi || pkg.name).trim().slice(0, 120),
        eventType: pkg.eventType,
        startingPrice: Math.max(1000, Math.round(pkg.startingPrice)),
        capacity: pkg.capacity.trim().slice(0, 60),
        duration: pkg.duration.trim().slice(0, 60),
        highlights: pkg.highlights.slice(0, 12).map((h) => h.trim().slice(0, 60)).filter(Boolean),
        description: pkg.description.trim().slice(0, 500),
        descriptionHi: (pkg.descriptionHi || pkg.description).trim().slice(0, 600),
        available: pkg.available,
        sortOrder: pkg.sortOrder ?? 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          name: pkg.name.trim().slice(0, 100),
          nameHi: (pkg.nameHi || pkg.name).trim().slice(0, 120),
          eventType: pkg.eventType,
          startingPrice: Math.max(1000, Math.round(pkg.startingPrice)),
          capacity: pkg.capacity.trim().slice(0, 60),
          duration: pkg.duration.trim().slice(0, 60),
          highlights: pkg.highlights.slice(0, 12).map((h) => h.trim().slice(0, 60)).filter(Boolean),
          description: pkg.description.trim().slice(0, 500),
          descriptionHi: (pkg.descriptionHi || pkg.description).trim().slice(0, 600),
          available: pkg.available,
          sortOrder: pkg.sortOrder ?? 1,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${pkg.id}`);
  }
}

export async function adminSaveSettings(settings: HotelSettings): Promise<void> {
  try {
    await setDoc(
      doc(db, 'settings', 'hotel'),
      {
        hotelName: settings.hotelName.trim().slice(0, 100),
        phone: settings.phone.trim().slice(0, 24),
        whatsapp: settings.whatsapp.trim().slice(0, 24),
        email: settings.email.trim().slice(0, 120),
        address: settings.address.trim().slice(0, 250),
        upiId: settings.upiId.trim().slice(0, 100),
        payeeName: settings.payeeName.trim().slice(0, 100),
        checkInTime: settings.checkInTime.trim().slice(0, 30),
        checkOutTime: settings.checkOutTime.trim().slice(0, 30),
        advancePercent: Math.max(0, Math.min(100, Math.round(settings.advancePercent))),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/hotel');
  }
}

export async function adminSeedCatalog(): Promise<void> {
  for (const room of DEFAULT_ROOMS) {
    await adminSaveRoom(room);
  }
  for (const pkg of DEFAULT_EVENTS) {
    await adminSaveEvent(pkg);
  }
  await adminSaveSettings(DEFAULT_SETTINGS);
}

export async function adminDeleteRoom(roomId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'rooms', roomId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rooms/${roomId}`);
  }
}
