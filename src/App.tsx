import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AdminPanel } from './components/AdminPanel';
import { BookingModal } from './components/BookingModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MyBookingsDrawer } from './components/MyBookingsDrawer';
import { RoomsSection } from './components/RoomsSection';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_EVENTS,
  DEFAULT_ROOMS,
  DEFAULT_SETTINGS,
} from './data/defaults';
import { auth, testConnection } from './lib/firebase';
import {
  getLocalBookings,
  loadEvents,
  loadRooms,
  loadSettings,
  verifyAdminAccess,
} from './lib/hotelApi';
import {
  EventPackage,
  HotelSettings,
  Language,
  Room,
  SavedLocalBooking,
} from './types';

function formatIsoOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function HotelApp() {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<'public' | 'admin'>('public');

  const [rooms, setRooms] = useState<Room[]>(DEFAULT_ROOMS);
  const [events, setEvents] = useState<EventPackage[]>(DEFAULT_EVENTS);
  const [settings, setSettings] = useState<HotelSettings>(DEFAULT_SETTINGS);

  const [checkIn, setCheckIn] = useState(() => formatIsoOffset(1));
  const [checkOut, setCheckOut] = useState(() => formatIsoOffset(2));
  const [guests, setGuests] = useState(2);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingMode, setBookingMode] = useState<'room' | 'event'>('room');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventPackage | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedBookings, setSavedBookings] = useState<SavedLocalBooking[]>(() =>
    getLocalBookings(),
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshCatalog = useCallback(async () => {
    const [loadedRooms, loadedEvents, loadedSettings] = await Promise.all([
      loadRooms(),
      loadEvents(),
      loadSettings(),
    ]);
    setRooms(loadedRooms);
    setEvents(loadedEvents);
    setSettings(loadedSettings);
  }, []);

  useEffect(() => {
    testConnection().catch(() => undefined);
    refreshCatalog().catch(() => undefined);
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const allowed = await verifyAdminAccess(nextUser);
        setIsAdmin(allowed);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleNavigateSection = (id: string) => {
    if (view !== 'public') {
      setView('public');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const openRoomBooking = (room?: Room) => {
    setBookingMode('room');
    setSelectedRoom(room || rooms[0] || null);
    setSelectedEvent(null);
    setBookingOpen(true);
  };

  const openEventBooking = (pkg: EventPackage) => {
    setBookingMode('event');
    setSelectedEvent(pkg);
    setSelectedRoom(null);
    setBookingOpen(true);
  };

  const handleBookingCreated = (entry: SavedLocalBooking) => {
    setSavedBookings((prev) => [
      entry,
      ...prev.filter((item) => item.bookingId !== entry.bookingId),
    ]);
  };

  if (view === 'admin') {
    return (
      <AdminPanel
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        rooms={rooms}
        events={events}
        settings={settings}
        onExit={() => setView('public')}
        onRefreshCatalog={refreshCatalog}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#17191C] flex flex-col">
      <TopBar
        lang={lang}
        hotelName={settings.hotelName}
        onBookStay={() => openRoomBooking()}
        onOpenAdmin={() => setView('admin')}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          onChangeLang={setLang}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          onChangeCheckIn={setCheckIn}
          onChangeCheckOut={setCheckOut}
          onChangeGuests={setGuests}
          onFindRooms={() => handleNavigateSection('rooms')}
          onOpenMyBookings={() => setDrawerOpen(true)}
          savedCount={savedBookings.length}
        />

        <RoomsSection
          lang={lang}
          rooms={rooms}
          onBookRoom={(room) => openRoomBooking(room)}
        />

        <EventsSection
          lang={lang}
          events={events}
          onBookEvent={(pkg) => openEventBooking(pkg)}
        />

        <LocationSection lang={lang} settings={settings} />
      </main>

      <Footer
        settings={settings}
        onNavigateSection={handleNavigateSection}
        onOpenMyBookings={() => setDrawerOpen(true)}
        onOpenAdmin={() => setView('admin')}
      />

      <BookingModal
        open={bookingOpen}
        lang={lang}
        mode={bookingMode}
        selectedRoom={selectedRoom}
        selectedEvent={selectedEvent}
        rooms={rooms}
        events={events}
        settings={settings}
        defaultCheckIn={checkIn}
        defaultCheckOut={checkOut}
        defaultGuests={guests}
        onClose={() => setBookingOpen(false)}
        onBookingCreated={handleBookingCreated}
      />

      <MyBookingsDrawer
        open={drawerOpen}
        lang={lang}
        savedBookings={savedBookings}
        onClose={() => {
          setSavedBookings(getLocalBookings());
          setDrawerOpen(false);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HotelApp />
    </ErrorBoundary>
  );
}
