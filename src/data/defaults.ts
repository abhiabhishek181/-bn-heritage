import { EventPackage, HotelSettings, Language, Room } from '../types';

export const ADMIN_BOOTSTRAP_EMAIL = 'abhiabhishek18102006@gmail.com';
export const QR_SCANNER_PATH = '/assets/aistudio/QR_CODE_6bac1cff.jpeg';

export const HERO_IMAGE = '/src/assets/images/hero_bn_heritage_1798039440321.jpg';
export const EVENT_HALL_IMAGE = '/src/assets/images/event_marriage_hall_1798039441530.jpg';

export const DEFAULT_SETTINGS: HotelSettings = {
  hotelName: 'Hotel BN Heritage',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'reservations@hotelbnheritage.in',
  address: 'Main Station Road, Near Venu Vana, Rajgir, Nalanda, Bihar 803116',
  upiId: 'Scan QR Code above to pay',
  payeeName: 'Hotel BN Heritage Rajgir',
  checkInTime: '12:00 PM',
  checkOutTime: '11:00 AM',
  advancePercent: 30,
};

export const DEFAULT_ROOMS: Room[] = [
  {
    id: 'deluxe-heritage',
    name: 'Deluxe Heritage Room',
    nameHi: 'डीलक्स हेरिटेज रूम',
    category: 'Deluxe',
    pricePerNight: 2800,
    originalPrice: 3400,
    maxGuests: 2,
    bedType: '1 King Bed',
    areaSqFt: 280,
    totalRooms: 12,
    amenities: ['Free High-Speed Wi-Fi', 'AC & Climate Control', 'Smart LED TV', '24x7 Hot Water', 'Tea & Coffee Maker'],
    description:
      'Refined sandstone-accented room with crisp ivory linens, teak craftsmanship, and tranquil views suited for couples and business travelers visiting Rajgir.',
    descriptionHi:
      'आरामदायक किंग बेड, सागौन की कारीगरी और शांत माहौल वाला आकर्षक रूम — कपल्स और यात्रियों के लिए सर्वोत्तम।',
    imageUrl: '/src/assets/images/room_deluxe_1798039440452.jpg',
    available: true,
    featured: false,
    sortOrder: 1,
  },
  {
    id: 'super-deluxe-balcony',
    name: 'Super Deluxe Balcony Room',
    nameHi: 'सुपर डीलक्स बालकनी रूम',
    category: 'Deluxe',
    pricePerNight: 3800,
    originalPrice: 4500,
    maxGuests: 3,
    bedType: '1 King Bed + Lounge Chair',
    areaSqFt: 350,
    totalRooms: 8,
    amenities: ['Private Hill-View Balcony', 'Complimentary Breakfast', 'Free Wi-Fi', 'AC & Mini Fridge', 'Room Service'],
    description:
      'Sunlit corner room opening to a private balcony facing Rajgir’s green hills, complete with an armchair reading nook and generous floor space.',
    descriptionHi:
      'राजगीर की हरी-भरी पहाड़ियों की ओर खुलने वाली निजी बालकनी के साथ विशाल और हवादार कमरा।',
    imageUrl: '/src/assets/images/room_super_deluxe_1798039441409.jpg',
    available: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'family-heritage-suite',
    name: 'Family Heritage Suite',
    nameHi: 'फैमिली हेरिटेज सुइट',
    category: 'Family',
    pricePerNight: 5200,
    originalPrice: 6200,
    maxGuests: 4,
    bedType: '2 Queen Beds + Sofa Lounge',
    areaSqFt: 520,
    totalRooms: 6,
    amenities: ['Two Queen Beds', 'Seating Parlor', 'Complimentary Breakfast', 'Wardrobe & Safe', 'Parking Included'],
    description:
      'Generously proportioned suite with twin queen beds and a sunlit living corner crafted for families, pilgrimage groups, and wedding guests.',
    descriptionHi:
      'दो क्वीन बेड और सोफा लाउंज के साथ विशाल फैमिली सुइट — परिवारों और शादी के मेहमानों के लिए आदर्श।',
    imageUrl: '/src/assets/images/room_family_suite_1798039437959.jpg',
    available: true,
    featured: false,
    sortOrder: 3,
  },
  {
    id: 'royal-heritage-suite',
    name: 'Royal Heritage Suite',
    nameHi: 'रॉयल हेरिटेज सुइट',
    category: 'Suite',
    pricePerNight: 7500,
    originalPrice: 9000,
    maxGuests: 3,
    bedType: 'Carved Canopy King Bed',
    areaSqFt: 680,
    totalRooms: 4,
    amenities: ['Private Sitting Parlor', 'Breakfast & Evening Tea', 'Heritage Jali Alcove', 'Rain Shower Bath', 'Priority Check-In'],
    description:
      'Signature suite pairing a carved four-poster king bed with a separate velvet-appointed parlor, ideal for bridal stays, anniversaries, and VIP guests.',
    descriptionHi:
      'अलग सिटिंग पार्लर और राजसी सजावट वाला हमारा सबसे प्रीमियम सुइट — ब्राइडल स्टे, एनिवर्सरी और VIP मेहमानों के लिए।',
    imageUrl: '/src/assets/images/room_royal_suite_1798039441969.jpg',
    available: true,
    featured: true,
    sortOrder: 4,
  },
];

export const DEFAULT_EVENTS: EventPackage[] = [
  {
    id: 'marriage-party',
    name: 'Grand Marriage & Reception Venue',
    nameHi: 'मैरिज पार्टी एवं रिसेप्शन लॉन',
    eventType: 'Marriage Party',
    startingPrice: 125000,
    capacity: 'Up to 600 guests',
    duration: 'Full Day & Evening',
    highlights: [
      'Open Heritage Lawn + AC Banquet Hall',
      'Bridal & Groom Suite Complimentary',
      'Custom Mandap, Floral & Lighting Setup',
      'In-house Catering & Valet Parking',
    ],
    description:
      'Host unforgettable weddings and receptions across our illuminated sandstone courtyard and climate-controlled grand banquet hall in central Rajgir.',
    descriptionHi:
      'भव्य लॉन, एसी बैंक्वेट हॉल, कस्टम मंडप सजावट, कैटरिंग और वैलेट पार्किंग के साथ यादगार शादियों का आयोजन।',
    available: true,
    sortOrder: 1,
  },
  {
    id: 'birthday-party',
    name: 'Birthday Celebration Hall',
    nameHi: 'बर्थडे पार्टी सेलिब्रेशन हॉल',
    eventType: 'Birthday Party',
    startingPrice: 22000,
    capacity: '30 – 150 guests',
    duration: '5 Hours',
    highlights: [
      'Themed Stage & Balloon Decor Options',
      'Live Sound System & DJ Floor',
      'Multi-Cuisine Veg & Non-Veg Buffet',
      'Dedicated Event Coordinator',
    ],
    description:
      'Warm, joyful indoor hall designed for milestone birthdays and family gatherings with curated buffet spreads and acoustic ambiance.',
    descriptionHi:
      'सजावट, डीजे/साउंड सिस्टम और स्वादिष्ट बुफे मेनू के साथ बच्चों व बड़ों के जन्मदिन की शानदार व्यवस्था।',
    available: true,
    sortOrder: 2,
  },
  {
    id: 'anniversary-party',
    name: 'Anniversary Dinner & Gala',
    nameHi: 'एनिवर्सरी पार्टी एवं गाला डिनर',
    eventType: 'Anniversary',
    startingPrice: 28000,
    capacity: '20 – 120 guests',
    duration: '4 – 6 Hours',
    highlights: [
      'Candlelight Courtyard or AC Hall',
      'Personalized Stage & Cake Table',
      'Curated Heritage Dining Menu',
      'Optional Couple Suite Upgrade',
    ],
    description:
      'Celebrate silver, golden, or intimate anniversaries with warm lantern lighting, refined floral styling, and dedicated hospitality service.',
    descriptionHi:
      'कैंडललाइट कोर्टयार्ड, फ्लोरल स्टेज, केक टेबल और विशेष डिनर मेनू के साथ आपकी वर्षगांठ को बनाएं खास।',
    available: true,
    sortOrder: 3,
  },
  {
    id: 'conference-hall',
    name: 'Executive Conference Hall',
    nameHi: 'कॉन्फ्रेंस एवं बिज़नेस मीटिंग हॉल',
    eventType: 'Conference',
    startingPrice: 18000,
    capacity: '25 – 180 delegates',
    duration: 'Full Day (8 Hours)',
    highlights: [
      'HD Projector, Screen & Collar Mics',
      'High-Speed Dedicated Fiber Wi-Fi',
      'Theatre, Classroom & U-Shape Seating',
      'Tea/Coffee Breaks & Executive Lunch',
    ],
    description:
      'Sound-insulated seminar and conference hall engineered for corporate offsites, medical meets, school reunions, and institutional events in Rajgir.',
    descriptionHi:
      'प्रोजेक्टर, साउंड सिस्टम, हाई-स्पीड वाई-फाई और लंच/चाय की सुविधा सहित आधुनिक कॉन्फ्रेंस हॉल।',
    available: true,
    sortOrder: 4,
  },
];

export const LANDMARKS = [
  { name: 'Rajgir Main Market', nameHi: 'राजगीर मेन मार्केट', distance: '1.5 km', time: '5 min drive' },
  { name: 'Rajgir Ropeway (Vishwa Shanti Stupa)', nameHi: 'राजगीर रोपवे (विश्व शांति स्तूप)', distance: '5.0 km', time: '12 min drive' },
  { name: 'Rajgir Railway Station', nameHi: 'राजगीर रेलवे स्टेशन', distance: '1.2 km', time: '4 min drive' },
  { name: 'Brahmakund Hot Springs', nameHi: 'ब्रह्मकुंड गर्म जल कुंड', distance: '2.8 km', time: '8 min drive' },
  { name: 'Venu Vana Park', nameHi: 'वेणु वन पार्क', distance: '2.1 km', time: '6 min drive' },
  { name: 'Nalanda University Ruins', nameHi: 'नालंदा विश्वविद्यालय खंडहर', distance: '13 km', time: '22 min drive' },
];

export const GUEST_REVIEWS = [
  {
    name: 'Rajeshwari Prasad',
    context: 'Hosted Daughter’s Wedding · Patna',
    quote:
      'We booked 22 rooms and the main courtyard lawn for our daughter’s reception. Every guest praised the cleanliness, lighting, and warm staff from check-in to departure.',
  },
  {
    name: 'Ankit Verma',
    context: 'Family Pilgrimage Stay · Gaya',
    quote:
      'Staying just five minutes from Rajgir Main Market and a short drive to the Ropeway saved us hours in traffic. The Family Suite was spotless and genuinely spacious.',
  },
  {
    name: 'Dr. Kavita Sinha',
    context: 'Regional Medical Conference · Bihar Sharif',
    quote:
      'Our 90-delegate conference ran right on schedule. Sound quality, tea breaks, and lunch service matched hotels twice the price.',
  },
];

export const FORMAT_INR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const STATUS_LABELS: Record<
  string,
  { en: string; hi: string; tone: string }
> = {
  pending_verification: {
    en: 'Pending Verification',
    hi: 'सत्यापन लंबित',
    tone: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  confirmed: {
    en: 'Confirmed',
    hi: 'कन्फर्म',
    tone: 'text-emerald-900 bg-emerald-50 border-emerald-200',
  },
  checked_in: {
    en: 'Checked In',
    hi: 'चेक-इन हो गया',
    tone: 'text-sky-900 bg-sky-50 border-sky-200',
  },
  completed: {
    en: 'Completed',
    hi: 'पूर्ण',
    tone: 'text-stone-700 bg-stone-100 border-stone-200',
  },
  cancelled: {
    en: 'Cancelled',
    hi: 'रद्द',
    tone: 'text-rose-900 bg-rose-50 border-rose-200',
  },
};

export const UI_COPY: Record<
  Language,
  {
    navRooms: string;
    navEvents: string;
    navLocation: string;
    navAdmin: string;
    bookNow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroMeta: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    checkAvailability: string;
    myBookings: string;
    roomsKicker: string;
    roomsTitle: string;
    roomsSubtitle: string;
    perNight: string;
    bookRoom: string;
    soldOut: string;
    eventsKicker: string;
    eventsTitle: string;
    eventsSubtitle: string;
    bookEvent: string;
    startingFrom: string;
    locationKicker: string;
    locationTitle: string;
    locationSubtitle: string;
    reviewsTitle: string;
    payViaQr: string;
    all: string;
  }
> = {
  en: {
    navRooms: 'Rooms',
    navEvents: 'Events',
    navLocation: 'Location',
    navAdmin: 'Admin',
    bookNow: 'Book a Stay',
    heroTitle: 'Refined Heritage Stays & Celebrations in Rajgir',
    heroSubtitle:
      'Set in a prime location 1.5 km from Main Market and 5 km from Rajgir Ropeway, crafted for restful stays, weddings, anniversaries, birthdays, and conferences.',
    heroMeta: '4.8 / 5 Guest Rating · 1.5 km from Main Market · 5 km from Ropeway',
    checkIn: 'Check-In',
    checkOut: 'Check-Out',
    guests: 'Guests',
    checkAvailability: 'Find Rooms',
    myBookings: 'Track Booking',
    roomsKicker: 'Accommodations',
    roomsTitle: 'Rooms & Suites',
    roomsSubtitle:
      'Thoughtfully appointed rooms with transparent rates, instant QR payment booking, and live confirmation from our front desk.',
    perNight: 'per night',
    bookRoom: 'Book Room',
    soldOut: 'Unavailable',
    eventsKicker: 'Celebrations & Gatherings',
    eventsTitle: 'Marriage, Parties & Conferences',
    eventsSubtitle:
      'From grand wedding receptions under warm courtyard lights to milestone birthdays, anniversaries, and executive conferences.',
    bookEvent: 'Reserve Venue',
    startingFrom: 'Starting from',
    locationKicker: 'Prime Location',
    locationTitle: 'Heart of Rajgir',
    locationSubtitle:
      'Easy access from Rajgir Railway Station, Main Market, hot springs, and the Vishwa Shanti Stupa Ropeway.',
    reviewsTitle: 'Guest Impressions',
    payViaQr: 'Direct UPI QR Payment · Instant Booking ID',
    all: 'All Rooms',
  },
  hi: {
    navRooms: 'कमरे',
    navEvents: 'इवेंट्स',
    navLocation: 'लोकेशन',
    navAdmin: 'एडमिन',
    bookNow: 'रूम बुक करें',
    heroTitle: 'राजगीर में शाही ठहराव और भव्य आयोजनों का संगम',
    heroSubtitle:
      'मेन मार्केट से 1.5 कि.मी. और रोपवे से 5 कि.मी. प्राइम लोकेशन पर स्थित — रूम बुकिंग, मैरिज पार्टी, बर्थडे, एनिवर्सरी और कॉन्फ्रेंस के लिए।',
    heroMeta: '4.8 / 5 गेस्ट रेटिंग · मेन मार्केट 1.5 कि.मी. · रोपवे 5 कि.मी.',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'मेहमान',
    checkAvailability: 'रूम देखें',
    myBookings: 'बुकिंग ट्रैक करें',
    roomsKicker: 'ठहराव',
    roomsTitle: 'हमारे कमरे और सुइट्स',
    roomsSubtitle:
      'आरामदायक कमरे, स्पष्ट किराया, UPI QR द्वारा आसान ऑनलाइन पेमेंट और तुरंत बुकिंग कन्फर्मेशन।',
    perNight: 'प्रति रात',
    bookRoom: 'बुक करें',
    soldOut: 'उपलब्ध नहीं',
    eventsKicker: 'उत्सव एवं आयोजन',
    eventsTitle: 'शादी, पार्टी और कॉन्फ्रेंस हॉल',
    eventsSubtitle:
      'मैरिज पार्टी, बर्थडे पार्टी, एनिवर्सरी और बिज़नेस कॉन्फ्रेंस के लिए शानदार लॉन और एसी बैंक्वेट हॉल।',
    bookEvent: 'हॉल बुक करें',
    startingFrom: 'शुरुआती शुल्क',
    locationKicker: 'प्राइम लोकेशन',
    locationTitle: 'राजगीर के केंद्र में',
    locationSubtitle:
      'रेलवे स्टेशन, मेन मार्केट, ब्रह्मकुंड और विश्व शांति स्तूप रोपवे से आसान दूरी पर।',
    reviewsTitle: 'मेहमानों के अनुभव',
    payViaQr: 'डायरेक्ट UPI QR पेमेंट · तुरंत बुकिंग आईडी',
    all: 'सभी कमरे',
  },
};
