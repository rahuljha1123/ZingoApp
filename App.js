import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Switch,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const { width, height } = Dimensions.get('window');

const GOOGLE_API_KEY = 'AIzaSyCWa-nnTzyG4cBNS4FFwayubiectMHLzQI';

// ─── TRANSLATIONS ─────────────────────────────────────────
const T = {
  en: {
    // Splash / Language
    selectLanguage: 'Select Language',
    continueBtn: 'Continue →',
    madeForBharat: 'Made for Bharat 🇮🇳',
    tagline: 'Apka Safar, Apki Marzi',
    // Login
    enterMobile: 'Enter your mobile number',
    otpWillBeSent: "We'll send you a verification code",
    sendOTP: 'Send OTP →',
    terms: "By continuing, you agree to Zingo's",
    termsOfService: 'Terms of Service',
    privacyPolicy: '& Privacy Policy',
    invalidNumber: 'Invalid Number',
    invalidNumberMsg: 'Please enter a valid 10-digit mobile number',
    // OTP
    verifyNumber: 'Verify your number',
    otpSentTo: 'OTP sent to',
    verifyAndContinue: 'Verify & Continue →',
    resendOTPIn: 'Resend OTP in',
    resendOTP: 'Resend OTP',
    invalidOTP: 'Invalid OTP',
    invalidOTPMsg: 'Please enter the 6-digit OTP',
    // Home
    goodMorning: 'Good morning 👋',
    whereToQ: 'WHERE TO?',
    searchDestination: 'Search destination...',
    pickup: 'PICKUP',
    change: 'Change ›',
    addHome: 'Add Home',
    addWork: 'Add Work',
    setHomeMsg: 'Go to Profile → Saved Places to set your home.',
    setWorkMsg: 'Go to Profile → Saved Places to set your work.',
    findingLocation: 'Finding your location...',
    // Search
    whereToTitle: 'Where to?',
    from: 'FROM',
    to: 'TO',
    nearbyPlaces: 'Nearby Places',
    loadingNearby: 'Loading nearby places...',
    searchResults: 'Search Results',
    noResultsFound: 'No results found',
    tryDifferent: 'Try a different search term',
    searchError: 'Search Error',
    retry: 'Retry',
    gettingLocation: 'Getting location...',
    // Pickup selector
    setPickupLocation: 'Set pickup location',
    movePin: '🗺️  Move Pin',
    searchPlace: '🔍  Search Place',
    searchPickupLocation: 'Search pickup location...',
    confirmPickup: 'Confirm Pickup Location ✓',
    yourPickupLocation: 'Your pickup location',
    // Ride options
    chooseRide: 'Choose a ride',
    cheapest: 'CHEAPEST',
    popular: 'POPULAR',
    driversNearby: 'drivers nearby',
    applyPromoCode: 'Apply promo code',
    enterPromoCode: 'Enter promo code',
    apply: 'Apply',
    cash: 'Cash',
    cashSub: 'Pay driver directly',
    book: 'Book',
    fareBreakdown: 'Fare Breakdown',
    baseFare: 'Base fare',
    distance: 'Distance',
    time: 'Time',
    surge: 'Surge',
    promoDiscount: 'Promo discount',
    total: 'Total',
    gotIt: 'Got it',
    details: 'Details ›',
    promoApplied: '🎉 Promo Applied!',
    youSave: 'You save',
    invalidCode: 'Invalid Code',
    invalidCodeMsg: 'This promo code is not valid or expired.',
    changeDestination: '✏️ Change destination',
    // Finding driver
    findingYour: 'Finding your',
    lookingForDrivers: 'Looking for nearby drivers',
    cancelRide: 'Cancel Ride',
    cancel: '✕ Cancel',
    fare: 'Fare',
    // Driver found
    driverFound: '🎉 Driver Found!',
    arrivingIn: 'Arriving in',
    min: 'min',
    rides: 'rides',
    dropOff: 'Drop off',
    sos: '🆘 SOS',
    sosAlert: 'Emergency alert sent!',
    tripStarted: 'Trip Started →',
    // Active ride
    rideInProgress: 'Ride in Progress',
    goingTo: 'Going to',
    endRide: 'End Ride',
    // Payment
    tripSummary: 'Trip Summary',
    droppedAt: 'Dropped at',
    cashPayment: 'Cash Payment',
    cashPaymentSub: 'Pay directly to the driver',
    confirm: 'Confirm',
    selected: 'SELECTED',
    paymentReceived: 'Payment Received!',
    paidInCash: 'paid in Cash',
    // Rating
    rateYourRide: 'Rate your ride',
    howWasTrip: 'How was your trip with',
    whatWentWell: 'What went well?',
    submitRating: 'Submit Rating →',
    skip: 'Skip',
    thanksForRiding: 'Thanks for riding!',
    seeYouNextZingo: 'See you on your next Zingo',
    pleaseSelectStars: 'Please select stars',
    ratingTags: ['Safe driving', 'On time', 'Friendly', 'Clean vehicle', 'Good route'],
    // My Rides
    myRides: 'My Rides',
    allRides: 'All',
    completed: 'Completed',
    cancelled: 'Cancelled',
    total_spent: 'Total',
    noRidesYet: 'No rides yet',
    startFirstRide: 'Book your first Zingo ride!',
    // Profile
    savedPlacesTitle: 'Saved Places',
    home: 'Home',
    work: 'Work',
    tapToSet: 'Tap to set location',
    referAndEarn: 'Refer & Earn ₹50',
    shareCode: 'Share code',
    share: 'Share',
    zingoWallet: '⚡ Zingo Wallet',
    addMoney: '+ Add',
    addMoneyMsg: 'Add money for faster payments',
    walletComingSoon: 'Coming soon!',
    // Saved Place Editor
    setLocation: 'Set',
    location: 'location',
    searchLabel: '🔍  Search',
    pinOnMap: '🗺️  Pin on Map',
    moveMapToSet: 'Move map to set location',
    setAs: 'Set as',
    // Settings
    settings: 'Settings',
    notifications: 'NOTIFICATIONS',
    pushNotifications: 'Push Notifications',
    rideAlertsAndUpdates: 'Ride alerts and updates',
    rideUpdates: 'Ride Updates',
    offersAndPromos: 'Offers & Promos',
    safety: 'SAFETY',
    emergencyContacts: 'Emergency Contacts',
    contactsAdded: '2 contacts added',
    privacyPolicyLabel: 'Privacy Policy',
    payment: 'PAYMENT',
    paymentMethods: 'Payment Methods',
    applyPromo: 'Apply Promo Code',
    account: 'ACCOUNT',
    language: 'Language',
    shareZingo: 'Share Zingo',
    logOut: 'Log Out',
    logOutConfirm: 'Are you sure?',
    appearance: 'APPEARANCE',
    darkMode: 'Dark Mode',
    darkModeSub: 'Switch to dark theme',
    footerText: '⚡ Zingo — Made for Bharat',
    footerSub: 'Darbhanga, Bihar • v1.0.0 Beta',
    // Tab labels
    tabHome: 'Home',
    tabRides: 'My Rides',
    tabProfile: 'Profile',
    tabSettings: 'Settings',
  },
  hi: {
    // Splash / Language
    selectLanguage: 'भाषा चुनें',
    continueBtn: 'आगे बढ़ें →',
    madeForBharat: 'भारत के लिए बना 🇮🇳',
    tagline: 'आपका सफर, आपकी मर्ज़ी',
    // Login
    enterMobile: 'अपना मोबाइल नंबर डालें',
    otpWillBeSent: 'हम आपको एक सत्यापन कोड भेजेंगे',
    sendOTP: 'OTP भेजें →',
    terms: 'जारी रखकर आप Zingo की',
    termsOfService: 'सेवा शर्तें',
    privacyPolicy: 'और गोपनीयता नीति',
    invalidNumber: 'गलत नंबर',
    invalidNumberMsg: 'कृपया 10 अंकों का मोबाइल नंबर डालें',
    // OTP
    verifyNumber: 'नंबर सत्यापित करें',
    otpSentTo: 'OTP भेजा गया',
    verifyAndContinue: 'सत्यापित करें और आगे बढ़ें →',
    resendOTPIn: 'OTP फिर भेजें',
    resendOTP: 'OTP फिर भेजें',
    invalidOTP: 'गलत OTP',
    invalidOTPMsg: 'कृपया 6 अंकों का OTP डालें',
    // Home
    goodMorning: 'नमस्ते 👋',
    whereToQ: 'कहाँ जाना है?',
    searchDestination: 'गंतव्य खोजें...',
    pickup: 'पिकअप',
    change: 'बदलें ›',
    addHome: 'घर जोड़ें',
    addWork: 'काम जोड़ें',
    setHomeMsg: 'प्रोफ़ाइल → सेव स्थान पर जाएं और घर सेट करें।',
    setWorkMsg: 'प्रोफ़ाइल → सेव स्थान पर जाएं और काम सेट करें।',
    findingLocation: 'आपकी लोकेशन ढूंढ रहे हैं...',
    // Search
    whereToTitle: 'कहाँ जाना है?',
    from: 'से',
    to: 'तक',
    nearbyPlaces: 'नज़दीकी स्थान',
    loadingNearby: 'नज़दीकी स्थान लोड हो रहे हैं...',
    searchResults: 'खोज परिणाम',
    noResultsFound: 'कोई परिणाम नहीं मिला',
    tryDifferent: 'कोई अलग शब्द खोजें',
    searchError: 'खोज त्रुटि',
    retry: 'फिर कोशिश करें',
    gettingLocation: 'लोकेशन मिल रही है...',
    // Pickup selector
    setPickupLocation: 'पिकअप स्थान सेट करें',
    movePin: '🗺️  पिन हिलाएं',
    searchPlace: '🔍  स्थान खोजें',
    searchPickupLocation: 'पिकअप स्थान खोजें...',
    confirmPickup: 'पिकअप स्थान कन्फर्म करें ✓',
    yourPickupLocation: 'आपका पिकअप स्थान',
    // Ride options
    chooseRide: 'सवारी चुनें',
    cheapest: 'सस्ता',
    popular: 'लोकप्रिय',
    driversNearby: 'ड्राइवर पास में',
    applyPromoCode: 'प्रोमो कोड लगाएं',
    enterPromoCode: 'प्रोमो कोड डालें',
    apply: 'लगाएं',
    cash: 'नकद',
    cashSub: 'ड्राइवर को सीधे दें',
    book: 'बुक करें',
    fareBreakdown: 'किराया विवरण',
    baseFare: 'आधार किराया',
    distance: 'दूरी',
    time: 'समय',
    surge: 'सर्ज',
    promoDiscount: 'प्रोमो छूट',
    total: 'कुल',
    gotIt: 'ठीक है',
    details: 'विवरण ›',
    promoApplied: '🎉 प्रोमो लागू!',
    youSave: 'आप बचाते हैं',
    invalidCode: 'गलत कोड',
    invalidCodeMsg: 'यह प्रोमो कोड मान्य नहीं है।',
    changeDestination: '✏️ गंतव्य बदलें',
    // Finding driver
    findingYour: 'खोज रहे हैं आपका',
    lookingForDrivers: 'नज़दीकी ड्राइवर ढूंढ रहे हैं',
    cancelRide: 'सवारी रद्द करें',
    cancel: '✕ रद्द करें',
    fare: 'किराया',
    // Driver found
    driverFound: '🎉 ड्राइवर मिल गया!',
    arrivingIn: 'आ रहे हैं',
    min: 'मिनट में',
    rides: 'सवारियां',
    dropOff: 'उतरने का स्थान',
    sos: '🆘 SOS',
    sosAlert: 'आपातकालीन अलर्ट भेज दिया!',
    tripStarted: 'यात्रा शुरू →',
    // Active ride
    rideInProgress: 'सवारी चल रही है',
    goingTo: 'जा रहे हैं',
    endRide: 'सवारी खत्म करें',
    // Payment
    tripSummary: 'यात्रा सारांश',
    droppedAt: 'उतारा गया',
    cashPayment: 'नकद भुगतान',
    cashPaymentSub: 'ड्राइवर को सीधे दें',
    confirm: 'कन्फर्म करें',
    selected: 'चुना गया',
    paymentReceived: 'भुगतान प्राप्त हुआ!',
    paidInCash: 'नकद भुगतान किया',
    // Rating
    rateYourRide: 'सवारी को रेट करें',
    howWasTrip: 'के साथ यात्रा कैसी रही?',
    whatWentWell: 'क्या अच्छा रहा?',
    submitRating: 'रेटिंग जमा करें →',
    skip: 'छोड़ें',
    thanksForRiding: 'सवारी के लिए धन्यवाद!',
    seeYouNextZingo: 'अगली Zingo सवारी में मिलेंगे',
    pleaseSelectStars: 'कृपया स्टार चुनें',
    ratingTags: ['सुरक्षित ड्राइविंग', 'समय पर', 'मिलनसार', 'साफ वाहन', 'अच्छा रास्ता'],
    // My Rides
    myRides: 'मेरी सवारियां',
    allRides: 'सभी',
    completed: 'पूर्ण',
    cancelled: 'रद्द',
    total_spent: 'कुल',
    noRidesYet: 'अभी तक कोई सवारी नहीं',
    startFirstRide: 'अपनी पहली Zingo सवारी बुक करें!',
    // Profile
    savedPlacesTitle: 'सेव स्थान',
    home: 'घर',
    work: 'काम',
    tapToSet: 'स्थान सेट करने के लिए टैप करें',
    referAndEarn: 'रेफर करें और ₹50 पाएं',
    shareCode: 'कोड शेयर करें',
    share: 'शेयर',
    zingoWallet: '⚡ Zingo वॉलेट',
    addMoney: '+ जोड़ें',
    addMoneyMsg: 'तेज़ भुगतान के लिए पैसे जोड़ें',
    walletComingSoon: 'जल्द आ रहा है!',
    // Saved Place Editor
    setLocation: 'सेट करें',
    location: 'स्थान',
    searchLabel: '🔍  खोजें',
    pinOnMap: '🗺️  नक्शे पर पिन करें',
    moveMapToSet: 'स्थान सेट करने के लिए नक्शा हिलाएं',
    setAs: 'सेट करें',
    // Settings
    settings: 'सेटिंग्स',
    notifications: 'सूचनाएं',
    pushNotifications: 'पुश सूचनाएं',
    rideAlertsAndUpdates: 'सवारी अलर्ट और अपडेट',
    rideUpdates: 'सवारी अपडेट',
    offersAndPromos: 'ऑफर और प्रोमो',
    safety: 'सुरक्षा',
    emergencyContacts: 'आपातकालीन संपर्क',
    contactsAdded: '2 संपर्क जोड़े गए',
    privacyPolicyLabel: 'गोपनीयता नीति',
    payment: 'भुगतान',
    paymentMethods: 'भुगतान तरीके',
    applyPromo: 'प्रोमो कोड लगाएं',
    account: 'खाता',
    language: 'भाषा',
    shareZingo: 'Zingo शेयर करें',
    logOut: 'लॉग आउट',
    logOutConfirm: 'क्या आप सुनिश्चित हैं?',
    appearance: 'दिखावट',
    darkMode: 'डार्क मोड',
    darkModeSub: 'डार्क थीम पर स्विच करें',
    footerText: '⚡ Zingo — भारत के लिए बना',
    footerSub: 'दरभंगा, बिहार • v1.0.0 बीटा',
    // Tab labels
    tabHome: 'होम',
    tabRides: 'सवारियां',
    tabProfile: 'प्रोफ़ाइल',
    tabSettings: 'सेटिंग्स',
  },
};

// ─── APP CONTEXT (dark mode + saved places + language) ────
const AppContext = createContext(null);
function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
function useLang() {
  const { language } = useApp();
  return T[language] || T.en;
}

function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState({ home: null, work: null });
  const [language, setLanguage] = useState('en'); // 'en' | 'hi'
  const toggleDark = () => setDarkMode(d => !d);
  const setSavedPlace = (key, place) => setSavedPlaces(p => ({ ...p, [key]: place }));
  return (
    <AppContext.Provider value={{ darkMode, toggleDark, savedPlaces, setSavedPlace, language, setLanguage }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── COLORS ───────────────────────────────────────────────
const LIGHT = {
  primary: '#F5C500',
  dark: '#1A1A2E',
  white: '#FFFFFF',
  gray: '#8A8A8A',
  lightGray: '#F4F4F4',
  success: '#2ECC71',
  danger: '#E74C3C',
  border: '#E0E0E0',
  bg: '#FFFFFF',
  cardBg: '#FFFFFF',
  text: '#1A1A2E',
  subtext: '#8A8A8A',
  inputBg: '#F4F4F4',
};
const DARK_THEME = {
  primary: '#F5C500',
  dark: '#F5C500',
  white: '#1A1A2E',
  gray: '#888',
  lightGray: '#2A2A3E',
  success: '#2ECC71',
  danger: '#E74C3C',
  border: '#333355',
  bg: '#12121F',
  cardBg: '#1E1E30',
  text: '#FFFFFF',
  subtext: '#AAAACC',
  inputBg: '#2A2A3E',
};
// Default export for non-themed legacy usage
const COLORS = LIGHT;
function useTheme() {
  const ctx = useContext(AppContext);
  return ctx?.darkMode ? DARK_THEME : LIGHT;
}

// ─── MOCK DATA ────────────────────────────────────────────
const MOCK_DRIVERS = {
  bike: { name: 'Raju Kumar', rating: 4.8, rides: 1243, vehicle: 'Hero Splendor', plate: 'BR-05-AB-1234', emoji: '🏍️', eta: '2 min' },
  auto: { name: 'Mohan Das', rating: 4.6, rides: 876, vehicle: 'Bajaj Auto', plate: 'BR-05-CD-5678', emoji: '🛺', eta: '4 min' },
  erickshaw: { name: 'Suresh Yadav', rating: 4.7, rides: 532, vehicle: 'Mahindra E-Rik', plate: 'BR-05-EF-9012', emoji: '⚡', eta: '5 min' },
};

const MOCK_RIDES = [
  { id: 1, date: 'Today, 9:30 AM', from: 'Home', to: 'DMCH Hospital', vehicle: '🏍️', fare: 25, status: 'completed', driver: 'Raju Kumar', rating: 5 },
  { id: 2, date: 'Yesterday, 6:15 PM', from: 'Laheriasarai Market', to: 'Home', vehicle: '🛺', fare: 45, status: 'completed', driver: 'Mohan Das', rating: 4 },
  { id: 3, date: '28 Apr, 11:00 AM', from: 'Railway Station', to: 'Lalit Narayan University', vehicle: '⚡', fare: 20, status: 'completed', driver: 'Suresh Yadav', rating: 5 },
  { id: 4, date: '27 Apr, 8:45 AM', from: 'Home', to: 'Railway Station', vehicle: '🏍️', fare: 30, status: 'cancelled', driver: 'N/A', rating: 0 },
  { id: 5, date: '25 Apr, 3:00 PM', from: 'DMCH Hospital', to: 'Laheriasarai Market', vehicle: '🛺', fare: 35, status: 'completed', driver: 'Raju Kumar', rating: 4 },
];

// ─── HELPERS ──────────────────────────────────────────────
const FARE_CONFIG = {
  bike:       { base: 15, perKm: 8,  perMin: 0.5, min: 25, surge: 1.0, label: 'Bike' },
  auto:       { base: 20, perKm: 12, perMin: 0.8, min: 35, surge: 1.0, label: 'Auto' },
  erickshaw:  { base: 10, perKm: 6,  perMin: 0.3, min: 20, surge: 1.0, label: 'E-Rickshaw' },
};

// Returns { total, base, distCharge, timeCharge, surge, breakdown }
function calculateFareDetailed(distanceKm, durationMin, type, surgeMultiplier = 1.0) {
  const cfg = FARE_CONFIG[type];
  const dist = parseFloat(distanceKm) || 3;
  const dur  = parseFloat(durationMin) || (dist * 3);
  const base = cfg.base;
  const distCharge = +(cfg.perKm * dist).toFixed(0);
  const timeCharge = +(cfg.perMin * dur).toFixed(0);
  const subtotal = base + distCharge + timeCharge;
  const surge = surgeMultiplier;
  const total = Math.max(Math.round(subtotal * surge), cfg.min);
  return { total, base, distCharge, timeCharge, surge, subtotal };
}

function calculateFare(distanceKm, type) {
  return calculateFareDetailed(distanceKm, null, type).total;
}

function estimateDistance(loc1, loc2) {
  if (!loc1 || !loc2) return 3;
  const R = 6371;
  const dLat = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
  const dLon = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((loc1.latitude * Math.PI) / 180) * Math.cos((loc2.latitude * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

// Fetch real road distance + duration from Google Distance Matrix API
async function getRoadDistance(origin, destination) {
  try {
    const orig = `${origin.latitude},${origin.longitude}`;
    const dest = `${destination.latitude},${destination.longitude}`;
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${orig}&destinations=${dest}&mode=driving&units=metric&key=${GOOGLE_API_KEY}`
    );
    const data = await res.json();
    const el = data.rows?.[0]?.elements?.[0];
    if (el?.status === 'OK') {
      return {
        distanceKm: (el.distance.value / 1000).toFixed(1),
        durationMin: Math.ceil(el.duration.value / 60),
        distanceText: el.distance.text,
        durationText: el.duration.text,
      };
    }
  } catch (e) {}
  // fallback to straight-line
  const d = estimateDistance(origin, destination);
  return { distanceKm: d, durationMin: Math.ceil(d * 3), distanceText: `${d} km`, durationText: `${Math.ceil(d * 3)} mins` };
}

// Promo codes
const PROMO_CODES = {
  'ZINGO10': { discount: 10, type: 'flat',    label: '₹10 off' },
  'FIRST50': { discount: 50, type: 'percent', label: '50% off (max ₹30)' },
  'SAVE20':  { discount: 20, type: 'flat',    label: '₹20 off' },
};

function applyPromo(fare, code) {
  const promo = PROMO_CODES[code?.toUpperCase()];
  if (!promo) return { discount: 0, final: fare, label: null };
  let discount = 0;
  if (promo.type === 'flat') discount = Math.min(promo.discount, fare - 5);
  if (promo.type === 'percent') discount = Math.min(Math.round(fare * promo.discount / 100), 30);
  return { discount, final: fare - discount, label: promo.label };
}

// Fetch nearby places of interest using Places API Nearby Search
const PLACE_TYPE_ICONS = {
  hospital: '🏥', train_station: '🚉', airport: '✈️', university: '🎓',
  shopping_mall: '🛍️', restaurant: '🍽️', bus_station: '🚌', park: '🌳',
  school: '🏫', market: '🛒', transit_station: '🚏', point_of_interest: '📍',
};
async function getNearbyPlaces(lat, lon) {
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lon}&radius=5000&type=point_of_interest&key=${GOOGLE_API_KEY}`
    );
    const data = await res.json();
    if (data.status === 'OK' && data.results) {
      return data.results.slice(0, 6).map(p => {
        const type = p.types?.find(t => PLACE_TYPE_ICONS[t]) || 'point_of_interest';
        return {
          place_id: p.place_id,
          icon: PLACE_TYPE_ICONS[type] || '📍',
          main_text: p.name,
          secondary_text: p.vicinity,
          display_name: `${p.name}, ${p.vicinity}`,
          latitude: p.geometry.location.lat,
          longitude: p.geometry.location.lng,
        };
      });
    }
  } catch (e) {}
  return [];
}

async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${GOOGLE_API_KEY}`
    );
    const data = await res.json();
    if (data.results && data.results[0]) {
      return data.results[0].formatted_address;
    }
  } catch (e) {}
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

// ─── LANGUAGE SELECT ──────────────────────────────────────
function LanguageSelectScreen({ navigation }) {
  const { setLanguage, language } = useApp();
  const [selected, setSelected] = useState(language);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);
  const langs = [
    { id: 'en', label: 'English', native: 'English', flag: '🇬🇧', sub: 'Continue in English' },
    { id: 'hi', label: 'हिंदी', native: 'Hindi', flag: '🇮🇳', sub: 'हिंदी में जारी रखें' },
  ];
  const t = T[selected];
  const handleContinue = () => {
    setLanguage(selected);
    navigation.replace('Login');
  };
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
      <StatusBar style="light" />
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], alignItems: 'center', width: '100%' }}>
        {/* Logo */}
        <View style={styles.logoCircle}><Text style={styles.logoEmoji}>⚡</Text></View>
        <Text style={styles.logoText}>ZINGO</Text>
        <Text style={{ color: COLORS.primary, fontSize: 13, letterSpacing: 1, marginTop: 4, marginBottom: 40, opacity: 0.9 }}>
          {t.tagline}
        </Text>

        {/* Language picker */}
        <Text style={{ color: COLORS.white, fontSize: 20, fontWeight: '900', marginBottom: 24, letterSpacing: 0.5 }}>
          {t.selectLanguage}
        </Text>

        {langs.map(l => (
          <TouchableOpacity key={l.id} onPress={() => setSelected(l.id)}
            style={{
              width: '100%', flexDirection: 'row', alignItems: 'center', gap: 16,
              backgroundColor: selected === l.id ? COLORS.primary : 'rgba(255,255,255,0.08)',
              borderRadius: 16, padding: 20, marginBottom: 14,
              borderWidth: 2, borderColor: selected === l.id ? COLORS.primary : 'rgba(255,255,255,0.15)',
            }}>
            <Text style={{ fontSize: 32 }}>{l.flag}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: selected === l.id ? COLORS.dark : COLORS.white }}>{l.label}</Text>
              <Text style={{ fontSize: 12, color: selected === l.id ? COLORS.dark : 'rgba(255,255,255,0.5)', marginTop: 2 }}>{l.sub}</Text>
            </View>
            <View style={{
              width: 24, height: 24, borderRadius: 12, borderWidth: 2,
              borderColor: selected === l.id ? COLORS.dark : 'rgba(255,255,255,0.4)',
              backgroundColor: selected === l.id ? COLORS.dark : 'transparent',
              alignItems: 'center', justifyContent: 'center',
            }}>
              {selected === l.id && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity onPress={handleContinue}
          style={{ width: '100%', backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 12, elevation: 6 }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: COLORS.dark }}>{t.continueBtn}</Text>
        </TouchableOpacity>

        <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, marginTop: 32 }}>{t.madeForBharat}</Text>
      </Animated.View>
    </View>
  );
}

// ─── SPLASH ───────────────────────────────────────────────
function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => navigation.replace('LanguageSelect'), 2500);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={styles.splashContainer}>
      <StatusBar style="light" />
      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoCircle}><Text style={styles.logoEmoji}>⚡</Text></View>
        <Text style={styles.logoText}>ZINGO</Text>
        <Text style={styles.tagline}>Apka Safar, Apki Marzi</Text>
      </Animated.View>
      <Animated.Text style={[styles.madeIn, { opacity: fadeAnim }]}>Made for Bharat 🇮🇳</Animated.Text>
    </View>
  );
}

// ─── LOGIN ────────────────────────────────────────────────
function LoginScreen({ navigation }) {
  const t = useLang();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSendOTP = () => {
    if (phone.length !== 10) { Alert.alert(t.invalidNumber, t.invalidNumberMsg); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); navigation.navigate('OTP', { phone }); }, 1500);
  };
  return (
    <KeyboardAvoidingView style={styles.loginContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar style="dark" />
      <View style={styles.loginHeader}>
        <Text style={styles.loginLogo}>⚡ ZINGO</Text>
        <Text style={styles.loginTitle}>{t.enterMobile}</Text>
        <Text style={styles.loginSubtitle}>{t.otpWillBeSent}</Text>
      </View>
      <View style={styles.inputContainer}>
        <View style={styles.phoneRow}>
          <View style={styles.countryCode}><Text style={styles.countryCodeText}>🇮🇳 +91</Text></View>
          <TextInput style={styles.phoneInput} placeholder="10-digit mobile number" placeholderTextColor={COLORS.gray} keyboardType="phone-pad" maxLength={10} value={phone} onChangeText={setPhone} />
        </View>
        <TouchableOpacity style={[styles.otpButton, { opacity: phone.length === 10 ? 1 : 0.5 }]} onPress={handleSendOTP} disabled={loading}>
          {loading ? <ActivityIndicator color={COLORS.dark} /> : <Text style={styles.otpButtonText}>{t.sendOTP}</Text>}
        </TouchableOpacity>
      </View>
      <Text style={styles.termsText}>{t.terms} <Text style={styles.termsLink}>{t.termsOfService}</Text> <Text style={styles.termsLink}>{t.privacyPolicy}</Text></Text>
    </KeyboardAvoidingView>
  );
}

// ─── OTP ──────────────────────────────────────────────────
function OTPScreen({ navigation, route }) {
  const t = useLang();
  const { phone } = route.params;
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  useEffect(() => {
    const interval = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(interval);
  }, []);
  const handleVerify = () => {
    if (otp.length !== 6) { Alert.alert(t.invalidOTP, t.invalidOTPMsg); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); navigation.replace('MainTabs'); }, 1500);
  };
  return (
    <KeyboardAvoidingView style={styles.loginContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar style="dark" />
      <View style={styles.loginHeader}>
        <Text style={styles.loginLogo}>⚡ ZINGO</Text>
        <Text style={styles.loginTitle}>{t.verifyNumber}</Text>
        <Text style={styles.loginSubtitle}>{t.otpSentTo} +91 {phone}</Text>
      </View>
      <View style={styles.inputContainer}>
        <TextInput style={styles.otpInput} placeholder="Enter 6-digit OTP" placeholderTextColor={COLORS.gray} keyboardType="number-pad" maxLength={6} value={otp} onChangeText={setOtp} textAlign="center" />
        <TouchableOpacity style={[styles.otpButton, { opacity: otp.length === 6 ? 1 : 0.5 }]} onPress={handleVerify} disabled={loading}>
          {loading ? <ActivityIndicator color={COLORS.dark} /> : <Text style={styles.otpButtonText}>{t.verifyAndContinue}</Text>}
        </TouchableOpacity>
        <TouchableOpacity disabled={timer > 0} onPress={() => setTimer(30)} style={styles.resendRow}>
          <Text style={styles.resendText}>{timer > 0 ? `${t.resendOTPIn} ${timer}s` : t.resendOTP}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── PICKUP LOCATION SELECTOR (pin map + search) ──────────
function PickupPinSelector({ currentLocation, onConfirm, onClose }) {
  const C = useTheme();
  const t = useLang();
  const [tab, setTab] = useState('map'); // 'map' | 'search'
  // --- Map tab state ---
  const [pinLocation, setPinLocation] = useState(currentLocation);
  const [address, setAddress] = useState('Your current location');
  const [loadingAddr, setLoadingAddr] = useState(false);
  const mapRef = useRef(null);
  const pinBounce = useRef(new Animated.Value(0)).current;
  // --- Search tab state ---
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [fetchingPlace, setFetchingPlace] = useState(false);
  const debounceTimer = useRef(null);

  const handleRegionChange = () => {
    Animated.timing(pinBounce, { toValue: -8, duration: 100, useNativeDriver: true }).start();
  };
  const handleRegionChangeComplete = async (region) => {
    Animated.spring(pinBounce, { toValue: 0, friction: 4, useNativeDriver: true }).start();
    const newLoc = { latitude: region.latitude, longitude: region.longitude };
    setPinLocation(newLoc);
    setLoadingAddr(true);
    const addr = await reverseGeocode(region.latitude, region.longitude);
    setAddress(addr);
    setLoadingAddr(false);
  };

  const searchPickup = (text) => {
    setQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (text.length < 2) { setResults([]); return; }
    setSearching(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const lat = currentLocation?.latitude;
        const lon = currentLocation?.longitude;
        const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&location=${lat},${lon}&radius=50000&components=country%3Ain&language=en&key=${GOOGLE_API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.predictions) {
          setResults(data.predictions.map(p => ({
            place_id: p.place_id,
            main_text: p.structured_formatting?.main_text || p.description,
            secondary_text: p.structured_formatting?.secondary_text || '',
            display_name: p.description,
          })));
        }
      } catch (e) {}
      setSearching(false);
    }, 400);
  };

  const selectSearchResult = async (place) => {
    setFetchingPlace(true);
    try {
      const res = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=geometry&key=${GOOGLE_API_KEY}`);
      const data = await res.json();
      if (data.result?.geometry?.location) {
        const loc = { latitude: data.result.geometry.location.lat, longitude: data.result.geometry.location.lng };
        onConfirm({ ...loc, display_name: place.display_name });
        return;
      }
    } catch (e) {}
    setFetchingPlace(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={C.bg === '#12121F' ? 'light' : 'dark'} />
      {/* Top bar */}
      <View style={[styles.pinSelectorTopBar, { backgroundColor: C.cardBg, borderBottomColor: C.border, borderBottomWidth: 1 }]}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: C.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.pinSelectorTitle, { color: C.text }]}>{t.setPickupLocation}</Text>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', marginHorizontal: 16, marginTop: 12, marginBottom: 8, backgroundColor: C.lightGray, borderRadius: 12, padding: 4 }}>
        {[{ id: 'map', label: t.movePin }, { id: 'search', label: t.searchPlace }].map(tab => (
          <TouchableOpacity key={tab.id} onPress={() => setTab(tab.id)}
            style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: tab.id === tab ? C.primary : 'transparent' }}>
            <Text style={{ fontWeight: '800', fontSize: 13, color: tab.id === tab ? COLORS.dark : C.subtext }}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'map' ? (
        <>
          <MapView
            ref={mapRef}
            style={{ flex: 1 }}
            provider={PROVIDER_GOOGLE}
            initialRegion={{ latitude: currentLocation.latitude, longitude: currentLocation.longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 }}
            onRegionChange={handleRegionChange}
            onRegionChangeComplete={handleRegionChangeComplete}
          />
          <View style={styles.centerPinContainer} pointerEvents="none">
            <Animated.View style={{ transform: [{ translateY: pinBounce }] }}>
              <Text style={styles.centerPinEmoji}>📍</Text>
            </Animated.View>
            <View style={styles.centerPinShadow} />
          </View>
          <View style={[styles.pinAddressCard, { backgroundColor: C.cardBg }]}>
            <View style={styles.pinAddressRow}>
              <View style={styles.pinAddressIcon}><Text style={{ fontSize: 20 }}>📍</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.pinAddressLabel, { color: C.subtext }]}>{t.pickup}</Text>
                {loadingAddr
                  ? <ActivityIndicator size="small" color={COLORS.primary} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
                  : <Text style={[styles.pinAddressValue, { color: C.text }]} numberOfLines={2}>{address}</Text>
                }
              </View>
            </View>
            <TouchableOpacity style={styles.confirmPinButton} onPress={() => onConfirm({ ...pinLocation, display_name: address })}>
              <Text style={styles.confirmPinButtonText}>{t.confirmPickup}</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={{ flex: 1, backgroundColor: C.bg }}>
          <View style={{ marginHorizontal: 16, marginBottom: 8, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: C.inputBg, paddingHorizontal: 14 }}>
            <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
            <TextInput
              style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: C.text }}
              placeholder={t.searchPickupLocation}
              placeholderTextColor={C.subtext}
              value={query}
              onChangeText={searchPickup}
              autoFocus
            />
            {searching && <ActivityIndicator size="small" color={COLORS.primary} />}
          </View>
          {fetchingPlace && (
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center', zIndex: 99 }}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 12 }}>{t.gettingLocation}</Text>
            </View>
          )}
          <ScrollView keyboardShouldPersistTaps="handled">
            {results.map((place, i) => (
              <TouchableOpacity key={i} style={[styles.resultRow, { backgroundColor: C.cardBg, borderBottomColor: C.border }]} onPress={() => selectSearchResult(place)}>
                <View style={[styles.resultIconBox, { backgroundColor: C.lightGray }]}><Text style={{ fontSize: 20 }}>📍</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.resultName, { color: C.text }]} numberOfLines={1}>{place.main_text}</Text>
                  <Text style={[styles.resultSub, { color: C.subtext }]} numberOfLines={1}>{place.secondary_text}</Text>
                </View>
                <Text style={{ color: C.subtext, fontSize: 18 }}>›</Text>
              </TouchableOpacity>
            ))}
            {query.length >= 2 && results.length === 0 && !searching && (
              <View style={styles.noResults}>
                <Text style={[styles.noResultsText, { color: C.text }]}>{t.noResultsFound}</Text>
                <Text style={[styles.noResultsSub, { color: C.subtext }]}>{t.tryDifferent}</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ─── SEARCH SHEET ─────────────────────────────────────────
function SearchSheet({ onClose, onSelect, currentLocation, pickupAddress }) {
  const C = useTheme();
  const t = useLang();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [searching, setSearching] = useState(false);
  const [fetchingPlace, setFetchingPlace] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const debounceTimer = useRef(null);

  useEffect(() => {
    Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }).start();
    // Fetch nearby places based on current pickup location
    (async () => {
      if (currentLocation?.latitude) {
        const places = await getNearbyPlaces(currentLocation.latitude, currentLocation.longitude);
        setNearbyPlaces(places);
      }
      setLoadingNearby(false);
    })();
  }, []);

  const close = () => {
    Animated.timing(slideAnim, { toValue: height, duration: 250, useNativeDriver: true }).start(() => onClose());
  };

  const doSearch = async (text) => {
    if (text.length < 2) { setResults([]); setSearchError(null); return; }
    setSearching(true);
    setSearchError(null);
    try {
      const lat = currentLocation?.latitude || 26.1542;
      const lon = currentLocation?.longitude || 85.8918;
      // Note: pipe character must NOT be encoded in the types param for Google Places API
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&location=${lat},${lon}&radius=50000&components=country%3Ain&language=en&key=${GOOGLE_API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      console.log('Places API status:', data.status, data.error_message || '');
      if (data.status === 'REQUEST_DENIED') {
        const msg = data.error_message || '';
        if (msg.includes('not authorized') || msg.includes('Places API')) {
          setSearchError('Places API not enabled. Go to Google Cloud Console → Enable "Places API".');
        } else if (msg.includes('API key')) {
          setSearchError('Invalid API key. Check the key in your app.');
        } else {
          setSearchError(`Denied: ${msg || 'Check API key & enabled APIs in Google Cloud Console.'}`);
        }
        setResults([]);
      } else if (data.status === 'OVER_QUERY_LIMIT') {
        setSearchError('API quota exceeded. Try again later.');
        setResults([]);
      } else if (data.status === 'ZERO_RESULTS') {
        setResults([]);
      } else if (data.status === 'OK' && data.predictions) {
        setResults(data.predictions.map(p => ({
          place_id: p.place_id,
          display_name: p.description,
          main_text: p.structured_formatting?.main_text || p.description,
          secondary_text: p.structured_formatting?.secondary_text || '',
        })));
      }
    } catch (e) {
      setSearchError('Network error. Please check your connection.');
      setResults([]);
    }
    setSearching(false);
  };

  const searchPlaces = (text) => {
    setQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (text.length < 2) { setResults([]); setSearchError(null); return; }
    setSearching(true);
    debounceTimer.current = setTimeout(() => doSearch(text), 400);
  };

  const getPlaceDetails = async (place) => {
    setFetchingPlace(true);
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=geometry,name,formatted_address&key=${GOOGLE_API_KEY}`
      );
      const data = await res.json();
      if (data.result?.geometry?.location) {
        setFetchingPlace(false);
        return {
          ...place,
          latitude: data.result.geometry.location.lat,
          longitude: data.result.geometry.location.lng,
        };
      }
    } catch (e) {}
    setFetchingPlace(false);
    return place;
  };

  const popularPlaces = nearbyPlaces;

  return (
    <Animated.View style={[styles.searchOverlay, { backgroundColor: C.bg, transform: [{ translateY: slideAnim }] }]}>
      <StatusBar style={C.bg === '#12121F' ? 'light' : 'dark'} />
      <View style={[styles.searchTopBar, { backgroundColor: C.cardBg, borderBottomColor: C.border, borderBottomWidth: 1 }]}>
        <TouchableOpacity onPress={close} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: C.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.searchTopTitle, { color: C.text }]}>{t.whereToTitle}</Text>
      </View>

      {/* FROM / TO */}
      <View style={[styles.fromToContainer, { backgroundColor: C.cardBg, borderColor: C.border, borderWidth: 1 }]}>
        <View style={styles.fromToRow}>
          <View style={styles.dotGreen} />
          <View style={styles.fromBox}>
            <Text style={[styles.fromBoxLabel, { color: C.subtext }]}>{t.from}</Text>
            <Text style={[styles.fromBoxValue, { color: C.text }]} numberOfLines={1}>📍 {pickupAddress || t.yourPickupLocation}</Text>
          </View>
        </View>
        <View style={[styles.fromToDivider, { backgroundColor: C.border }]} />
        <View style={styles.fromToRow}>
          <View style={styles.dotRed} />
          <View style={[styles.fromBox, styles.toBox]}>
            <Text style={[styles.fromBoxLabel, { color: C.subtext }]}>{t.to}</Text>
            <TextInput
              style={[styles.toInput, { color: C.text }]}
              placeholder={t.searchDestination}
              placeholderTextColor={C.subtext}
              value={query}
              onChangeText={searchPlaces}
              autoFocus
            />
            {searching && <ActivityIndicator size="small" color={COLORS.primary} style={{ position: 'absolute', right: 12 }} />}
          </View>
        </View>
      </View>

      {fetchingPlace && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', zIndex: 99 }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ marginTop: 12, color: COLORS.primary, fontWeight: '700' }}>{t.gettingLocation}</Text>
        </View>
      )}

      <ScrollView style={styles.searchResults} keyboardShouldPersistTaps="handled">
        {query.length === 0 && (
          <>
            <Text style={[styles.searchSectionTitle, { color: C.subtext }]}>
              {loadingNearby ? t.loadingNearby : t.nearbyPlaces}
            </Text>
            {loadingNearby
              ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
              : popularPlaces.length === 0
                ? <Text style={[styles.noResultsSub, { textAlign: 'center', marginTop: 16, color: C.subtext }]}>{t.noResultsFound}</Text>
                : popularPlaces.map((p, i) => (
                  <TouchableOpacity key={i} style={[styles.resultRow, { backgroundColor: C.cardBg, borderBottomColor: C.border }]} onPress={() => { close(); setTimeout(() => onSelect(p), 300); }}>
                    <View style={[styles.resultIconBox, { backgroundColor: C.lightGray }]}><Text style={{ fontSize: 20 }}>{p.icon}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.resultName, { color: C.text }]} numberOfLines={1}>{p.main_text}</Text>
                      <Text style={[styles.resultSub, { color: C.subtext }]} numberOfLines={1}>{p.secondary_text}</Text>
                    </View>
                    <Text style={[styles.resultArrow, { color: C.subtext }]}>›</Text>
                  </TouchableOpacity>
                ))
            }
          </>
        )}

        {query.length >= 2 && results.length > 0 && (
          <>
            <Text style={[styles.searchSectionTitle, { color: C.subtext }]}>{t.searchResults}</Text>
            {results.map((place, i) => (
              <TouchableOpacity key={i} style={[styles.resultRow, { backgroundColor: C.cardBg, borderBottomColor: C.border }]} onPress={async () => {
                const detailed = await getPlaceDetails(place);
                close();
                setTimeout(() => onSelect(detailed), 300);
              }}>
                <View style={[styles.resultIconBox, { backgroundColor: C.lightGray }]}><Text style={{ fontSize: 20 }}>📍</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.resultName, { color: C.text }]} numberOfLines={1}>{place.main_text}</Text>
                  <Text style={[styles.resultSub, { color: C.subtext }]} numberOfLines={1}>{place.secondary_text}</Text>
                </View>
                <Text style={[styles.resultArrow, { color: C.subtext }]}>›</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {searchError && (
          <View style={styles.noResults}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>⚠️</Text>
            <Text style={[styles.noResultsText, { color: C.text }]}>{t.searchError}</Text>
            <Text style={[styles.noResultsSub, { textAlign: 'center', marginHorizontal: 16, color: C.subtext }]}>{searchError}</Text>
            <TouchableOpacity onPress={() => doSearch(query)} style={{ marginTop: 16, backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 }}>
              <Text style={{ fontWeight: '800', color: COLORS.dark, fontSize: 14 }}>{t.retry}</Text>
            </TouchableOpacity>
          </View>
        )}

        {query.length >= 2 && results.length === 0 && !searching && !searchError && (
          <View style={styles.noResults}>
            <Text style={[styles.noResultsText, { color: C.text }]}>{t.noResultsFound}</Text>
            <Text style={[styles.noResultsSub, { color: C.subtext }]}>{t.tryDifferent}</Text>
          </View>
        )}
      </ScrollView>
    </Animated.View>
  );
}

// ─── FARE BREAKDOWN MODAL ─────────────────────────────────
function FareBreakdownModal({ visible, onClose, fareDetails, rideName, distanceText, durationText, promoDiscount }) {
  const t = useLang();
  if (!fareDetails) return null;
  return (
    <View style={{ display: visible ? 'flex' : 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', zIndex: 100 }}>
      <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
        <Text style={{ fontSize: 18, fontWeight: '900', color: COLORS.dark, marginBottom: 4 }}>{t.fareBreakdown} — {rideName}</Text>
        <Text style={{ fontSize: 13, color: COLORS.gray, marginBottom: 20 }}>{distanceText} • {durationText}</Text>
        {[
          { label: t.baseFare, value: `₹${fareDetails.base}` },
          { label: `${t.distance} (${distanceText})`, value: `₹${fareDetails.distCharge}` },
          { label: `${t.time} (${durationText})`, value: `₹${fareDetails.timeCharge}` },
          ...(fareDetails.surge > 1 ? [{ label: `${t.surge} (×${fareDetails.surge})`, value: `+${Math.round((fareDetails.surge - 1) * fareDetails.subtotal)}` }] : []),
          ...(promoDiscount > 0 ? [{ label: t.promoDiscount, value: `-₹${promoDiscount}`, green: true }] : []),
        ].map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
            <Text style={{ fontSize: 14, color: COLORS.gray }}>{row.label}</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: row.green ? COLORS.success : COLORS.dark }}>{row.value}</Text>
          </View>
        ))}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: COLORS.dark }}>{t.total}</Text>
          <Text style={{ fontSize: 16, fontWeight: '900', color: COLORS.primary }}>₹{Math.max(5, fareDetails.total - promoDiscount)}</Text>
        </View>
        <TouchableOpacity style={{ backgroundColor: COLORS.dark, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 }} onPress={onClose}>
          <Text style={{ color: COLORS.white, fontWeight: '800', fontSize: 15 }}>{t.gotIt}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── RIDE OPTIONS SHEET ───────────────────────────────────
function RideOptionsSheet({ destination, currentLocation, pickupAddress, onClose, onBook }) {
  const t = useLang();
  const slideAnim = useRef(new Animated.Value(500)).current;
  const [selectedRide, setSelectedRide] = useState('bike');
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(true);
  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState(null);
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }).start();
    // Fetch real road distance
    (async () => {
      if (currentLocation && destination?.latitude) {
        const info = await getRoadDistance(currentLocation, destination);
        setRouteInfo(info);
      }
      setLoadingRoute(false);
    })();
  }, []);

  const distanceKm = routeInfo?.distanceKm || estimateDistance(currentLocation, destination);
  const durationMin = routeInfo?.durationMin || Math.ceil(distanceKm * 3);
  const distanceText = routeInfo?.distanceText || `${distanceKm} km`;
  const durationText = routeInfo?.durationText || `${durationMin} mins`;

  const rides = [
    { id: 'bike',      emoji: '🏍️', name: 'Bike',        desc: 'Fastest, cheapest',   fareDetails: calculateFareDetailed(distanceKm, durationMin, 'bike'),      eta: `${Math.max(2, Math.ceil(durationMin * 0.9))} min`, drivers: 8 },
    { id: 'auto',      emoji: '🛺',  name: 'Auto',        desc: 'Comfortable, covered', fareDetails: calculateFareDetailed(distanceKm, durationMin, 'auto'),      eta: `${Math.max(4, Math.ceil(durationMin * 1.0))} min`, drivers: 5 },
    { id: 'erickshaw', emoji: '⚡',  name: 'E-Rickshaw',  desc: 'Eco-friendly, smooth', fareDetails: calculateFareDetailed(distanceKm, durationMin, 'erickshaw'), eta: `${Math.max(5, Math.ceil(durationMin * 1.1))} min`, drivers: 3 },
  ];

  const selectedRideData = rides.find(r => r.id === selectedRide);
  const baseFare = selectedRideData?.fareDetails?.total || 0;
  const promo = promoResult || { discount: 0, final: baseFare };
  const finalFare = Math.max(5, baseFare - promo.discount);

  const handleApplyPromo = () => {
    const result = applyPromo(baseFare, promoCode);
    if (result.label) {
      setPromoResult(result);
      Alert.alert(t.promoApplied, `${result.label} — ${t.youSave} ₹${result.discount}`);
    } else {
      setPromoResult(null);
      Alert.alert(t.invalidCode, t.invalidCodeMsg);
    }
  };

  return (
    <Animated.View style={[styles.rideOptionsSheet, { transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.sheetHandle} />

      <View style={styles.rideOptionsHeader}>
        <View style={styles.routeSummary}>
          <View style={styles.routeSummaryLeft}>
            <View style={styles.dotGreenSm} />
            <View style={styles.routeSummaryLine} />
            <View style={styles.dotRedSm} />
          </View>
          <View style={styles.routeSummaryRight}>
            <Text style={styles.routeSummaryText} numberOfLines={1}>{pickupAddress || t.yourPickupLocation}</Text>
            <Text style={styles.routeSummaryDest} numberOfLines={1}>
              {destination?.main_text || destination?.display_name?.split(',')[0] || ''}
            </Text>
          </View>
          <View style={styles.distanceBadge}>
            {loadingRoute
              ? <ActivityIndicator size="small" color={COLORS.primary} />
              : <><Text style={styles.distanceBadgeText}>{distanceText}</Text><Text style={{ fontSize: 10, color: COLORS.gray, textAlign: 'center' }}>{durationText}</Text></>
            }
          </View>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.changeDestBtn}>
          <Text style={styles.changeDestText}>{t.changeDestination}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.rideOptionsTitle}>{t.chooseRide}</Text>

      {rides.map((ride, i) => (
        <TouchableOpacity
          key={ride.id}
          style={[styles.rideOptionCard, selectedRide === ride.id && styles.rideOptionCardActive]}
          onPress={() => { setSelectedRide(ride.id); setPromoResult(null); setPromoCode(''); }}
          activeOpacity={0.8}>
          {selectedRide === ride.id && <View style={styles.selectedDot} />}
          <Text style={styles.rideOptionEmoji}>{ride.emoji}</Text>
          <View style={styles.rideOptionMiddle}>
            <View style={styles.rideOptionNameRow}>
              <Text style={styles.rideOptionName}>{ride.name}</Text>
              {i === 0 && <View style={styles.bestValueBadge}><Text style={styles.bestValueText}>{t.cheapest}</Text></View>}
              {i === 1 && <View style={[styles.bestValueBadge, { backgroundColor: '#E3F2FD' }]}><Text style={[styles.bestValueText, { color: '#1565C0' }]}>{t.popular}</Text></View>}
            </View>
            <Text style={styles.rideOptionDesc}>{ride.desc}</Text>
            <Text style={styles.rideOptionDrivers}>🟢 {ride.drivers} {t.driversNearby}</Text>
          </View>
          <View style={styles.rideOptionRight}>
            <Text style={styles.rideOptionFare}>₹{ride.fareDetails.total}</Text>
            <Text style={styles.rideOptionEta}>⏱ {ride.eta}</Text>
            {selectedRide === ride.id && (
              <TouchableOpacity onPress={() => setShowBreakdown(true)}>
                <Text style={{ fontSize: 11, color: COLORS.primary, fontWeight: '700', marginTop: 2 }}>{t.details}</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      ))}

      {/* Promo Code */}
      {!showPromoInput ? (
        <TouchableOpacity onPress={() => setShowPromoInput(true)} style={styles.paymentRow}>
          <Text style={styles.paymentRowEmoji}>🏷️</Text>
          <Text style={[styles.paymentRowText, { flex: 1 }]}>
            {promoResult ? `Promo: ${promoResult.label}` : t.applyPromoCode}
          </Text>
          {promoResult
            ? <Text style={{ color: COLORS.success, fontWeight: '800', fontSize: 13 }}>-₹{promoResult.discount}</Text>
            : <Text style={styles.paymentRowChange}>Add ›</Text>
          }
        </TouchableOpacity>
      ) : (
        <View style={{ flexDirection: 'row', marginHorizontal: 0, gap: 8, marginBottom: 8 }}>
          <TextInput
            style={{ flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '700', color: COLORS.dark, letterSpacing: 1 }}
            placeholder={t.enterPromoCode}
            placeholderTextColor={COLORS.gray}
            value={promoCode}
            onChangeText={setPromoCode}
            autoCapitalize="characters"
          />
          <TouchableOpacity style={{ backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' }} onPress={handleApplyPromo}>
            <Text style={{ fontWeight: '800', color: COLORS.dark }}>{t.apply}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ justifyContent: 'center', paddingHorizontal: 4 }} onPress={() => { setShowPromoInput(false); setPromoCode(''); setPromoResult(null); }}>
            <Text style={{ color: COLORS.gray, fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.paymentRow}>
        <Text style={styles.paymentRowEmoji}>💵</Text>
        <Text style={styles.paymentRowText}>{t.cash}</Text>
      </View>

      <TouchableOpacity
        style={styles.bookRideButton}
        onPress={() => onBook(selectedRide, finalFare, { distanceKm, durationMin, distanceText, durationText })}>
        <Text style={styles.bookRideButtonText}>
          {t.book} {selectedRideData?.emoji} {selectedRideData?.name} · ₹{finalFare}
          {promo.discount > 0 ? ` (${t.youSave} ₹${promo.discount})` : ''}
        </Text>
      </TouchableOpacity>

      <FareBreakdownModal
        visible={showBreakdown}
        onClose={() => setShowBreakdown(false)}
        fareDetails={selectedRideData?.fareDetails}
        rideName={selectedRideData?.name}
        distanceText={distanceText}
        durationText={durationText}
        promoDiscount={promo.discount}
      />
    </Animated.View>
  );
}

// ─── HOME SCREEN ──────────────────────────────────────────
function HomeScreen({ navigation }) {
  const C = useTheme();
  const t = useLang();
  const { savedPlaces } = useApp();
  const [location, setLocation] = useState(null);
  const [pickupLocation, setPickupLocation] = useState(null);
  const [pickupAddress, setPickupAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [showStopSearch, setShowStopSearch] = useState(false);
  const [showPinSelector, setShowPinSelector] = useState(false);
  const [destination, setDestination] = useState(null);
  const [stops, setStops] = useState([]); // [{id, place}]
  const [activeStopId, setActiveStopId] = useState(null);
  const [showRideOptions, setShowRideOptions] = useState(false);
  const [nearbyChips, setNearbyChips] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Location Required', 'Zingo needs your location to find rides near you.'); return; }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
      setPickupLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      setLoading(false);
      const places = await getNearbyPlaces(loc.coords.latitude, loc.coords.longitude);
      setNearbyChips(places.slice(0, 4));
    })();
  }, []);

  const handleDestinationSelect = (place) => {
    setDestination(place);
    setShowSearch(false);
    setTimeout(() => setShowRideOptions(true), 400);
  };

  const handleStopSelect = (place) => {
    setStops(prev => [...prev, { id: Date.now().toString(), place }]);
    setShowStopSearch(false);
  };

  const removeStop = (id) => {
    setStops(prev => prev.filter(s => s.id !== id));
    setActiveStopId(null);
  };

  const moveStop = (id, dir) => {
    setStops(prev => {
      const idx = prev.findIndex(s => s.id === id);
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  };

  const recentreToGPS = () => {
    if (location) {
      mapRef.current?.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      }, 600);
      // Also reset pickup to GPS
      setPickupLocation({ latitude: location.latitude, longitude: location.longitude });
      reverseGeocode(location.latitude, location.longitude).then(addr => setPickupAddress(addr));
    }
  };

  const handlePickupConfirm = (newPickup) => {
    setPickupLocation({ latitude: newPickup.latitude, longitude: newPickup.longitude });
    setPickupAddress(newPickup.display_name);
    setShowPinSelector(false);
    mapRef.current?.animateToRegion({
      latitude: newPickup.latitude,
      longitude: newPickup.longitude,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    }, 800);
  };

  const handleBook = (vehicleId, fare, routeInfo) => {
    setShowRideOptions(false);
    navigation.navigate('FindingDriver', {
      vehicle: vehicleId,
      destination: destination?.main_text || destination?.display_name?.split(',')[0] || 'Destination',
      location: pickupLocation,
      fare,
      distanceKm: routeInfo?.distanceKm,
      durationMin: routeInfo?.durationMin,
      distanceText: routeInfo?.distanceText,
      durationText: routeInfo?.durationText,
    });
  };

  // Build polyline waypoints through all stops
  const routeWaypoints = [
    pickupLocation,
    ...stops.filter(s => s.place?.latitude).map(s => ({ latitude: s.place.latitude, longitude: s.place.longitude })),
    ...(destination?.latitude ? [{ latitude: destination.latitude, longitude: destination.longitude }] : []),
  ].filter(Boolean);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>{t.findingLocation}</Text>
      </View>
    );
  }

  if (showPinSelector) {
    return (
      <PickupPinSelector
        currentLocation={pickupLocation}
        onConfirm={handlePickupConfirm}
        onClose={() => setShowPinSelector(false)}
      />
    );
  }

  return (
    <View style={styles.homeContainer}>
      <StatusBar style="dark" />

      {/* Google Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: pickupLocation.latitude,
          longitude: pickupLocation.longitude,
          latitudeDelta: 0.012,
          longitudeDelta: 0.012,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={() => setActiveStopId(null)}>

        {/* Pickup marker — draggable */}
        <Marker
          coordinate={pickupLocation}
          draggable
          onDragEnd={async (e) => {
            const coords = e.nativeEvent.coordinate;
            setPickupLocation(coords);
            const addr = await reverseGeocode(coords.latitude, coords.longitude);
            setPickupAddress(addr);
          }}>
          <View style={styles.pickupMarker}>
            <Text style={{ fontSize: 28 }}>📍</Text>
            <View style={styles.pickupMarkerLabel}>
              <Text style={styles.pickupMarkerLabelText}>Pickup</Text>
            </View>
          </View>
        </Marker>

        {/* Stop markers */}
        {stops.map((s, i) => s.place?.latitude && (
          <Marker key={s.id} coordinate={{ latitude: s.place.latitude, longitude: s.place.longitude }}>
            <View style={styles.stopMapMarker}>
              <Text style={styles.stopMapMarkerText}>{i + 1}</Text>
            </View>
          </Marker>
        ))}

        {/* Destination marker */}
        {destination?.latitude && (
          <Marker coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}>
            <View style={styles.destMarker}><Text style={{ fontSize: 28 }}>🏁</Text></View>
          </Marker>
        )}

        {/* Route polyline through all waypoints */}
        {routeWaypoints.length >= 2 && (
          <Polyline
            coordinates={routeWaypoints}
            strokeColor={COLORS.primary}
            strokeWidth={3}
            lineDashPattern={[6, 4]}
          />
        )}
      </MapView>

      {/* ── GPS recenter button (blue dot style) ── */}
      <TouchableOpacity style={styles.gpsButton} onPress={recentreToGPS} activeOpacity={0.8}>
        <View style={styles.gpsButtonRing}>
          <View style={styles.gpsButtonDot} />
        </View>
      </TouchableOpacity>

      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Text style={styles.topBarLogo}>⚡ ZINGO</Text>
          <Text style={styles.topBarGreeting}>{t.goodMorning}</Text>
        </View>
        <TouchableOpacity style={styles.notifButton}>
          <Text style={{ fontSize: 20 }}>🔔</Text>
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Where to card */}
      {!showRideOptions && (
        <View style={styles.whereToCard}>

          {/* ── Pickup row ── */}
          <View style={styles.routeColumn}>

            {/* Pickup */}
            <View style={styles.routeRowOuter}>
              <View style={styles.routeLineCol}>
                <View style={styles.dotGreenSm} />
                <View style={[styles.routeConnector, { backgroundColor: COLORS.border }]} />
              </View>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowPinSelector(true)}>
                <Text style={styles.pickupRowLabel}>{t.pickup}</Text>
                <Text style={styles.pickupRowValue} numberOfLines={1}>{pickupAddress || t.yourPickupLocation}</Text>
              </TouchableOpacity>
              <Text style={styles.pickupRowEdit}>{t.change}</Text>
            </View>

            {/* ── Stops ── */}
            {stops.map((stop, i) => (
              <View key={stop.id} style={styles.routeRowOuter}>
                <View style={styles.routeLineCol}>
                  <View style={styles.stopDotSm}>
                    <Text style={styles.stopDotSmText}>{i + 1}</Text>
                  </View>
                  <View style={[styles.routeConnector, { backgroundColor: COLORS.border }]} />
                </View>
                <TouchableOpacity
                  style={[styles.stopRow, activeStopId === stop.id && styles.stopRowActive]}
                  onLongPress={() => setActiveStopId(activeStopId === stop.id ? null : stop.id)}
                  onPress={() => { if (activeStopId) setActiveStopId(null); }}
                  delayLongPress={400}>
                  <Text style={styles.stopRowValue} numberOfLines={1}>
                    {stop.place.main_text || stop.place.display_name?.split(',')[0]}
                  </Text>
                  {activeStopId === stop.id ? (
                    <View style={styles.stopActions}>
                      <TouchableOpacity onPress={() => moveStop(stop.id, -1)} style={styles.stopActionBtn} disabled={i === 0}>
                        <Text style={[styles.stopActionText, i === 0 && { opacity: 0.3 }]}>↑</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => moveStop(stop.id, 1)} style={styles.stopActionBtn} disabled={i === stops.length - 1}>
                        <Text style={[styles.stopActionText, i === stops.length - 1 && { opacity: 0.3 }]}>↓</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => removeStop(stop.id)} style={[styles.stopActionBtn, { backgroundColor: '#FEE2E2' }]}>
                        <Text style={[styles.stopActionText, { color: COLORS.danger }]}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text style={styles.stopHoldHint}>Hold to reorder</Text>
                  )}
                </TouchableOpacity>
              </View>
            ))}

            {/* ── Add stop button ── */}
            {stops.length < 3 && (
              <View style={styles.routeRowOuter}>
                <View style={styles.routeLineCol}>
                  <View style={{ width: 1, flex: 1, backgroundColor: COLORS.border }} />
                </View>
                <TouchableOpacity style={styles.addStopBtn} onPress={() => setShowStopSearch(true)}>
                  <Text style={styles.addStopBtnText}>＋ Add a stop</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ── Destination ── */}
            <View style={styles.routeRowOuter}>
              <View style={styles.routeLineCol}>
                <View style={styles.dotRedSm} />
              </View>
              <TouchableOpacity style={styles.whereToInnerBox} onPress={() => setShowSearch(true)} activeOpacity={0.85}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.whereToBoxLabel}>{t.whereToQ}</Text>
                  <Text style={[styles.whereToBoxValueInner, !destination && { color: COLORS.gray }]} numberOfLines={1}>
                    {destination
                      ? (destination.main_text || destination.display_name?.split(',')[0])
                      : t.searchDestination}
                  </Text>
                </View>
                <View style={styles.whereToBoxArrow}>
                  <Text style={styles.whereToBoxArrowText}>🔍</Text>
                </View>
              </TouchableOpacity>
            </View>

          </View>

          {/* ── Quick chips ── */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickRow} contentContainerStyle={{ paddingHorizontal: 4, gap: 8 }}>
            {savedPlaces.home && (
              <TouchableOpacity style={styles.quickChip} onPress={() => handleDestinationSelect({ ...savedPlaces.home, main_text: t.home, icon: '🏠' })}>
                <Text style={styles.quickChipEmoji}>🏠</Text>
                <Text style={styles.quickChipLabel}>{t.home}</Text>
              </TouchableOpacity>
            )}
            {!savedPlaces.home && (
              <TouchableOpacity style={[styles.quickChip, { borderStyle: 'dashed', borderWidth: 1.5, borderColor: COLORS.gray }]} onPress={() => Alert.alert(t.addHome, t.setHomeMsg)}>
                <Text style={styles.quickChipEmoji}>🏠</Text>
                <Text style={[styles.quickChipLabel, { color: COLORS.gray }]}>{t.addHome}</Text>
              </TouchableOpacity>
            )}
            {savedPlaces.work && (
              <TouchableOpacity style={styles.quickChip} onPress={() => handleDestinationSelect({ ...savedPlaces.work, main_text: t.work, icon: '💼' })}>
                <Text style={styles.quickChipEmoji}>💼</Text>
                <Text style={styles.quickChipLabel}>{t.work}</Text>
              </TouchableOpacity>
            )}
            {!savedPlaces.work && (
              <TouchableOpacity style={[styles.quickChip, { borderStyle: 'dashed', borderWidth: 1.5, borderColor: COLORS.gray }]} onPress={() => Alert.alert(t.addWork, t.setWorkMsg)}>
                <Text style={styles.quickChipEmoji}>💼</Text>
                <Text style={[styles.quickChipLabel, { color: COLORS.gray }]}>{t.addWork}</Text>
              </TouchableOpacity>
            )}
            {nearbyChips.map((p, i) => (
              <TouchableOpacity key={i} style={styles.quickChip} onPress={() => handleDestinationSelect(p)}>
                <Text style={styles.quickChipEmoji}>{p.icon}</Text>
                <Text style={styles.quickChipLabel} numberOfLines={1}>{p.main_text.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {showSearch && (
        <SearchSheet onClose={() => setShowSearch(false)} onSelect={handleDestinationSelect} currentLocation={pickupLocation} pickupAddress={pickupAddress} />
      )}
      {showStopSearch && (
        <SearchSheet onClose={() => setShowStopSearch(false)} onSelect={handleStopSelect} currentLocation={pickupLocation} pickupAddress={pickupAddress} />
      )}

      {showRideOptions && destination && (
        <RideOptionsSheet
          destination={destination}
          currentLocation={pickupLocation}
          pickupAddress={pickupAddress}
          onClose={() => { setShowRideOptions(false); setDestination(null); }}
          onBook={handleBook}
        />
      )}
    </View>
  );
}

// ─── MY RIDES ─────────────────────────────────────────────
function MyRidesScreen() {
  const t = useLang();
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? MOCK_RIDES : MOCK_RIDES.filter(r => r.status === filter);
  const totalSpent = MOCK_RIDES.filter(r => r.status === 'completed').reduce((s, r) => s + r.fare, 0);
  return (
    <View style={styles.screenContainer}>
      <StatusBar style="dark" />
      <View style={styles.screenHeader}>
        <Text style={styles.screenTitle}>{t.myRides}</Text>
        <View style={styles.totalSpentBadge}><Text style={styles.totalSpentText}>{t.total_spent}: ₹{totalSpent}</Text></View>
      </View>
      <View style={styles.filterRow}>
        {[{ id: 'all', label: t.allRides }, { id: 'completed', label: t.completed }, { id: 'cancelled', label: t.cancelled }].map(f => (
          <TouchableOpacity key={f.id} style={[styles.filterTab, filter === f.id && styles.filterTabActive]} onPress={() => setFilter(f.id)}>
            <Text style={[styles.filterTabText, filter === f.id && styles.filterTabTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {filtered.map(ride => (
          <TouchableOpacity key={ride.id} style={styles.rideCard} onPress={() => Alert.alert('Ride Details', `From: ${ride.from}\nTo: ${ride.to}\nDriver: ${ride.driver}\nFare: ₹${ride.fare}`)}>
            <View style={styles.rideCardTop}>
              <View style={styles.rideVehicleBadge}><Text style={styles.rideVehicleEmoji}>{ride.vehicle}</Text></View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rideDate}>{ride.date}</Text>
                <View style={[styles.rideStatusBadge, ride.status === 'completed' ? styles.rideStatusCompleted : styles.rideStatusCancelled]}>
                  <Text style={[styles.rideStatusText, { color: ride.status === 'completed' ? COLORS.success : COLORS.danger }]}>{ride.status === 'completed' ? `✓ ${t.completed}` : `✕ ${t.cancelled}`}</Text>
                </View>
              </View>
              <Text style={styles.rideFare}>₹{ride.fare}</Text>
            </View>
            <View style={styles.rideRoute}>
              <View style={styles.rideRouteLeft}>
                <View style={styles.routeDotGreen} />
                <View style={styles.routeLine} />
                <View style={styles.routeDotRed} />
              </View>
              <View style={styles.rideRouteRight}>
                <Text style={styles.rideLocationText}>{ride.from}</Text>
                <Text style={styles.rideLocationText}>{ride.to}</Text>
              </View>
            </View>
            {ride.status === 'completed' && (
              <>
                <View style={styles.rideCardBottom}>
                  <Text style={styles.rideDriver}>👤 {ride.driver}</Text>
                  <View style={styles.rideRatingRow}>{[1,2,3,4,5].map(s => <Text key={s} style={{ fontSize: 12, color: s <= ride.rating ? COLORS.primary : COLORS.border }}>★</Text>)}</View>
                </View>
                <TouchableOpacity style={styles.rebookButton} onPress={() => Alert.alert('Rebook', `Rebooking to ${ride.to}`)}><Text style={styles.rebookButtonText}>↻ Rebook this ride</Text></TouchableOpacity>
              </>
            )}
          </TouchableOpacity>
        ))}
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🚗</Text>
            <Text style={styles.emptyTitle}>No rides yet</Text>
            <Text style={styles.emptySub}>Your {filter} rides will appear here</Text>
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

// ─── SAVED PLACE EDITOR MODAL ────────────────────────────
function SavedPlaceEditor({ placeKey, currentLocation, onSave, onClose }) {
  const C = useTheme();
  const label = placeKey === 'home' ? 'Home' : 'Work';
  const emoji = placeKey === 'home' ? '🏠' : '💼';
  const [tab, setTab] = useState('search');
  // Search tab
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);
  // Map tab
  const [pinLocation, setPinLocation] = useState(currentLocation || { latitude: 26.1542, longitude: 85.8918 });
  const [pinAddress, setPinAddress] = useState('');
  const [loadingAddr, setLoadingAddr] = useState(false);
  const pinBounce = useRef(new Animated.Value(0)).current;

  const searchPlaces = (text) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.length < 2) { setResults([]); return; }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const lat = currentLocation?.latitude || 26.1542;
        const lon = currentLocation?.longitude || 85.8918;
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&location=${lat},${lon}&radius=50000&components=country%3Ain&language=en&key=${GOOGLE_API_KEY}`);
        const data = await res.json();
        if (data.predictions) setResults(data.predictions.map(p => ({
          place_id: p.place_id,
          main_text: p.structured_formatting?.main_text || p.description,
          secondary_text: p.structured_formatting?.secondary_text || '',
          display_name: p.description,
        })));
      } catch (e) {}
      setSearching(false);
    }, 400);
  };

  const selectResult = async (place) => {
    try {
      const res = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=geometry&key=${GOOGLE_API_KEY}`);
      const data = await res.json();
      if (data.result?.geometry?.location) {
        onSave({ latitude: data.result.geometry.location.lat, longitude: data.result.geometry.location.lng, display_name: place.display_name, main_text: place.main_text });
        return;
      }
    } catch (e) {}
    onSave({ ...place });
  };

  const handleRegionChange = () => Animated.timing(pinBounce, { toValue: -8, duration: 100, useNativeDriver: true }).start();
  const handleRegionChangeComplete = async (region) => {
    Animated.spring(pinBounce, { toValue: 0, friction: 4, useNativeDriver: true }).start();
    setPinLocation({ latitude: region.latitude, longitude: region.longitude });
    setLoadingAddr(true);
    const addr = await reverseGeocode(region.latitude, region.longitude);
    setPinAddress(addr);
    setLoadingAddr(false);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 52, backgroundColor: C.cardBg, borderBottomWidth: 1, borderBottomColor: C.border }}>
          <TouchableOpacity onPress={onClose} style={{ marginRight: 12 }}>
            <Text style={{ fontSize: 22, color: C.text }}>←</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: '900', color: C.text }}>{emoji} Set {label} location</Text>
        </View>

        {/* Tabs */}
        <View style={{ flexDirection: 'row', margin: 16, backgroundColor: C.lightGray, borderRadius: 12, padding: 4 }}>
          {[{ id: 'search', label: '🔍  Search' }, { id: 'map', label: '🗺️  Pin on Map' }].map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: tab === t.id ? COLORS.primary : 'transparent' }}>
              <Text style={{ fontWeight: '800', fontSize: 13, color: tab === t.id ? COLORS.dark : C.subtext }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'search' ? (
          <View style={{ flex: 1 }}>
            <View style={{ marginHorizontal: 16, marginBottom: 8, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: C.inputBg, paddingHorizontal: 14 }}>
              <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
              <TextInput style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: C.text }} placeholder={`Search ${label} location...`} placeholderTextColor={C.subtext} value={query} onChangeText={searchPlaces} autoFocus />
              {searching && <ActivityIndicator size="small" color={COLORS.primary} />}
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {results.map((place, i) => (
                <TouchableOpacity key={i} onPress={() => selectResult(place)}
                  style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.cardBg }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.lightGray, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Text style={{ fontSize: 18 }}>{emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.text }} numberOfLines={1}>{place.main_text}</Text>
                    <Text style={{ fontSize: 12, color: C.subtext, marginTop: 2 }} numberOfLines={1}>{place.secondary_text}</Text>
                  </View>
                  <Text style={{ color: C.subtext, fontSize: 18 }}>›</Text>
                </TouchableOpacity>
              ))}
              {query.length >= 2 && results.length === 0 && !searching && (
                <View style={{ alignItems: 'center', marginTop: 40 }}>
                  <Text style={{ fontSize: 40, marginBottom: 8 }}>🔍</Text>
                  <Text style={{ color: C.text, fontWeight: '700' }}>No results found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <MapView style={{ flex: 1 }} provider={PROVIDER_GOOGLE}
              initialRegion={{ ...pinLocation, latitudeDelta: 0.005, longitudeDelta: 0.005 }}
              onRegionChange={handleRegionChange} onRegionChangeComplete={handleRegionChangeComplete} />
            <View style={styles.centerPinContainer} pointerEvents="none">
              <Animated.View style={{ transform: [{ translateY: pinBounce }] }}>
                <Text style={{ fontSize: 36 }}>{emoji}</Text>
              </Animated.View>
              <View style={styles.centerPinShadow} />
            </View>
            <View style={[styles.pinAddressCard, { backgroundColor: C.cardBg }]}>
              <View style={styles.pinAddressRow}>
                <View style={styles.pinAddressIcon}><Text style={{ fontSize: 20 }}>{emoji}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.pinAddressLabel, { color: C.subtext }]}>{label} location</Text>
                  {loadingAddr
                    ? <ActivityIndicator size="small" color={COLORS.primary} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
                    : <Text style={[styles.pinAddressValue, { color: C.text }]} numberOfLines={2}>{pinAddress || 'Move map to set location'}</Text>}
                </View>
              </View>
              <TouchableOpacity style={styles.confirmPinButton} onPress={() => onSave({ ...pinLocation, display_name: pinAddress || `${label} location` })}>
                <Text style={styles.confirmPinButtonText}>Set as {label} ✓</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

// ─── PROFILE ──────────────────────────────────────────────
function ProfileScreen() {
  const C = useTheme();
  const { savedPlaces, setSavedPlace } = useApp();
  const [name, setName] = useState('Amit Kumar');
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [editingPlace, setEditingPlace] = useState(null); // 'home' | 'work' | null

  return (
    <ScrollView style={[styles.screenContainer, { backgroundColor: C.bg }]} showsVerticalScrollIndicator={false}>
      <StatusBar style={C.bg === '#12121F' ? 'light' : 'dark'} />

      {editingPlace && (
        <SavedPlaceEditor
          placeKey={editingPlace}
          currentLocation={null}
          onSave={(place) => { setSavedPlace(editingPlace, place); setEditingPlace(null); }}
          onClose={() => setEditingPlace(null)}
        />
      )}

      <View style={[styles.profileHeader, { backgroundColor: C.cardBg }]}>
        <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>{name.charAt(0)}</Text></View>
        {editing ? (
          <View style={styles.editNameRow}>
            <TextInput style={[styles.editNameInput, { color: C.text, borderColor: C.border, backgroundColor: C.inputBg }]} value={tempName} onChangeText={setTempName} autoFocus />
            <TouchableOpacity style={styles.saveNameButton} onPress={() => { setName(tempName); setEditing(false); }}><Text style={styles.saveNameButtonText}>Save</Text></TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => { setTempName(name); setEditing(true); }}><Text style={[styles.profileName, { color: C.text }]}>{name} ✏️</Text></TouchableOpacity>
        )}
        <Text style={[styles.profilePhone, { color: C.subtext }]}>+91 98765 43210</Text>
        <Text style={[styles.profileRating, { color: C.subtext }]}>⭐ 4.9 Rider Rating</Text>
      </View>

      <View style={styles.statsRow}>
        {[{ label: 'Total Rides', value: '5', emoji: '🚗' }, { label: 'KM Travelled', value: '42', emoji: '📍' }, { label: 'Saved', value: '₹180', emoji: '💰' }].map((s, i) => (
          <View key={i} style={[styles.statCard, { backgroundColor: C.cardBg }]}>
            <Text style={styles.statEmoji}>{s.emoji}</Text>
            <Text style={[styles.statValue, { color: C.text }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: C.subtext }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.walletCard, { backgroundColor: C.cardBg }]}>
        <View style={styles.walletLeft}>
          <Text style={[styles.walletLabel, { color: C.text }]}>⚡ Zingo Wallet</Text>
          <Text style={[styles.walletBalance, { color: C.text }]}>₹0.00</Text>
          <Text style={[styles.walletSub, { color: C.subtext }]}>Add money for faster payments</Text>
        </View>
        <TouchableOpacity style={styles.addMoneyButton} onPress={() => Alert.alert('Wallet', 'Coming soon!')}><Text style={styles.addMoneyText}>+ Add</Text></TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: C.subtext }]}>Saved Places</Text>
      <View style={[styles.savedPlacesCard, { backgroundColor: C.cardBg, borderColor: C.border }]}>
        {[
          { key: 'home', emoji: '🏠', label: 'Home' },
          { key: 'work', emoji: '💼', label: 'Work' },
        ].map((p, i, arr) => {
          const saved = savedPlaces[p.key];
          return (
            <TouchableOpacity key={i}
              style={[styles.savedPlaceRow, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.border }]}
              onPress={() => setEditingPlace(p.key)}>
              <View style={[styles.savedPlaceIconBig, { backgroundColor: saved ? COLORS.primary + '22' : C.lightGray }]}>
                <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.savedPlaceRowLabel, { color: C.text }]}>{p.label}</Text>
                <Text style={[styles.savedPlaceRowAddress, { color: C.subtext }]} numberOfLines={1}>
                  {saved ? (saved.display_name || saved.main_text || 'Set') : 'Tap to set location'}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: saved ? COLORS.primary : C.subtext, fontWeight: '700', fontSize: 13 }}>
                  {saved ? 'Edit ›' : 'Add ›'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.referralCard, { backgroundColor: C.cardBg }]}>
        <Text style={styles.referralEmoji}>🎁</Text>
        <View style={{ flex: 1 }}><Text style={[styles.referralTitle, { color: C.text }]}>Refer & Earn ₹50</Text><Text style={[styles.referralSub, { color: C.subtext }]}>Share code: AMIT50</Text></View>
        <TouchableOpacity style={styles.shareButton} onPress={() => Alert.alert('Share', 'Sharing!')}><Text style={styles.shareButtonText}>Share</Text></TouchableOpacity>
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────
function SettingsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(true);
  const [rideUpdates, setRideUpdates] = useState(true);
  const [promos, setPromos] = useState(false);
  const SettingRow = ({ emoji, label, sub, onPress, rightElement }) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
      <View style={styles.settingRowIcon}><Text style={{ fontSize: 20 }}>{emoji}</Text></View>
      <View style={{ flex: 1 }}><Text style={styles.settingRowLabel}>{label}</Text>{sub && <Text style={styles.settingRowSub}>{sub}</Text>}</View>
      {rightElement || <Text style={styles.settingRowArrow}>›</Text>}
    </TouchableOpacity>
  );
  return (
    <ScrollView style={styles.screenContainer} showsVerticalScrollIndicator={false}>
      <StatusBar style="dark" />
      <View style={styles.screenHeader}><Text style={styles.screenTitle}>Settings</Text></View>
      <Text style={styles.settingsSectionHeader}>NOTIFICATIONS</Text>
      <View style={styles.settingsCard}>
        <SettingRow emoji="🔔" label="Push Notifications" sub="Ride alerts and updates" rightElement={<Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: COLORS.primary }} thumbColor={COLORS.white} />} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="🚗" label="Ride Updates" rightElement={<Switch value={rideUpdates} onValueChange={setRideUpdates} trackColor={{ true: COLORS.primary }} thumbColor={COLORS.white} />} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="🎁" label="Offers & Promos" rightElement={<Switch value={promos} onValueChange={setPromos} trackColor={{ true: COLORS.primary }} thumbColor={COLORS.white} />} />
      </View>
      <Text style={styles.settingsSectionHeader}>SAFETY</Text>
      <View style={styles.settingsCard}>
        <SettingRow emoji="👥" label="Emergency Contacts" sub="2 contacts added" onPress={() => Alert.alert('Emergency', 'Manage contacts')} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="🔒" label="Privacy Policy" onPress={() => Alert.alert('Privacy', 'Opening...')} />
      </View>
      <Text style={styles.settingsSectionHeader}>PAYMENT</Text>
      <View style={styles.settingsCard}>
        <SettingRow emoji="💳" label="Payment Methods" onPress={() => Alert.alert('Payments', 'Manage methods')} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="🏷️" label="Apply Promo Code" onPress={() => Alert.alert('Promo', 'Enter code')} />
      </View>
      <Text style={styles.settingsSectionHeader}>ACCOUNT</Text>
      <View style={styles.settingsCard}>
        <SettingRow emoji="🌐" label="Language" sub="English" onPress={() => Alert.alert('Language', 'Hindi coming soon!')} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="📤" label="Share Zingo" onPress={() => Alert.alert('Share', 'Sharing Zingo!')} />
        <View style={styles.settingDivider} />
        <SettingRow emoji="🚪" label="Log Out" onPress={() => Alert.alert('Log Out', 'Are you sure?', [{ text: 'Cancel' }, { text: 'Log Out', style: 'destructive', onPress: () => navigation.replace('Login') }])} />
      </View>
      <View style={styles.settingsFooter}>
        <Text style={styles.settingsFooterText}>⚡ Zingo — Made for Bharat</Text>
        <Text style={styles.settingsFooterSub}>Darbhanga, Bihar • v1.0.0 Beta</Text>
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── FINDING DRIVER ───────────────────────────────────────
function FindingDriverScreen({ navigation, route }) {
  const t = useLang();
  const { vehicle, destination, location, fare, distanceKm, durationMin, distanceText, durationText } = route.params;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const [dots, setDots] = useState('');
  const driver = MOCK_DRIVERS[vehicle];
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.timing(rotateAnim, { toValue: 1, duration: 2000, useNativeDriver: true })).start();
    const dotsInterval = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    const timer = setTimeout(() => navigation.replace('DriverFound', { vehicle, destination, location, fare, distanceKm, durationMin, distanceText, durationText }), 3000);
    return () => { clearTimeout(timer); clearInterval(dotsInterval); };
  }, []);
  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={styles.findingContainer}>
      <StatusBar style="light" />
      <TouchableOpacity style={styles.cancelTopButton} onPress={() => navigation.replace('MainTabs')}><Text style={styles.cancelTopText}>{t.cancel}</Text></TouchableOpacity>
      <View style={styles.findingAnimContainer}>
        <Animated.View style={[styles.pulseRing, styles.pulseRing3, { transform: [{ scale: pulseAnim }] }]} />
        <Animated.View style={[styles.pulseRing, styles.pulseRing2, { transform: [{ scale: pulseAnim }] }]} />
        <Animated.View style={[styles.pulseRing, styles.pulseRing1]} />
        <View style={styles.findingIconCircle}><Text style={styles.findingEmoji}>{driver.emoji}</Text></View>
        <Animated.View style={[styles.rotatingRing, { transform: [{ rotate: spin }] }]} />
      </View>
      <Text style={styles.findingTitle}>{t.findingYour} {vehicle}{dots}</Text>
      <Text style={styles.findingSubtitle}>{t.lookingForDrivers}</Text>
      <View style={styles.findingInfoRow}>
        <View style={styles.findingInfoCard}><Text style={styles.findingInfoEmoji}>📍</Text><Text style={styles.findingInfoLabel}>{t.to}</Text><Text style={styles.findingInfoValue} numberOfLines={1}>{destination}</Text></View>
        <View style={styles.findingInfoCard}><Text style={styles.findingInfoEmoji}>📏</Text><Text style={styles.findingInfoLabel}>{t.distance}</Text><Text style={styles.findingInfoValue}>{distanceText || `${distanceKm} km`}</Text></View>
        <View style={styles.findingInfoCard}><Text style={styles.findingInfoEmoji}>💰</Text><Text style={styles.findingInfoLabel}>{t.fare}</Text><Text style={styles.findingInfoValue}>₹{fare}</Text></View>
      </View>
      <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.replace('MainTabs')}><Text style={styles.cancelButtonText}>{t.cancelRide}</Text></TouchableOpacity>
    </View>
  );
}

// ─── DRIVER FOUND ─────────────────────────────────────────
function DriverFoundScreen({ navigation, route }) {
  const { vehicle, destination, location, fare, distanceKm, durationMin, distanceText, durationText } = route.params;
  const driver = MOCK_DRIVERS[vehicle];
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [eta, setEta] = useState(parseInt(driver.eta));
  useEffect(() => {
    Animated.spring(slideAnim, { toValue: 0, friction: 6, useNativeDriver: true }).start();
    const interval = setInterval(() => setEta(e => e > 0 ? e - 1 : 0), 10000);
    return () => clearInterval(interval);
  }, []);
  const driverLocation = { latitude: location.latitude + 0.003, longitude: location.longitude + 0.002 };
  return (
    <View style={styles.homeContainer}>
      <StatusBar style="dark" />
      <MapView style={styles.map} provider={PROVIDER_GOOGLE} initialRegion={{ latitude: location.latitude + 0.0015, longitude: location.longitude + 0.001, latitudeDelta: 0.008, longitudeDelta: 0.008 }}>
        <Marker coordinate={location}><View style={styles.userMarker}><Text style={{ fontSize: 20 }}>📍</Text></View></Marker>
        <Marker coordinate={driverLocation}><View style={styles.driverMapMarker}><Text style={{ fontSize: 22 }}>{driver.emoji}</Text></View></Marker>
        <Polyline coordinates={[driverLocation, location]} strokeColor={COLORS.primary} strokeWidth={3} lineDashPattern={[8, 4]} />
      </MapView>
      <Animated.View style={[styles.driverCard, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.driverCardHeader}>
          <View><Text style={styles.driverFoundLabel}>🎉 Driver Found!</Text><Text style={styles.driverEta}>Arriving in {eta} min</Text></View>
          <View style={styles.etaBadge}><Text style={styles.etaBadgeText}>{eta}m</Text></View>
        </View>
        <View style={styles.divider} />
        <View style={styles.driverInfo}>
          <View style={styles.driverAvatar}><Text style={styles.driverAvatarText}>{driver.name.charAt(0)}</Text></View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{driver.name}</Text>
            <View style={styles.driverRatingRow}><Text style={styles.driverRating}>⭐ {driver.rating}</Text><Text style={styles.driverRides}>• {driver.rides} rides</Text></View>
            <Text style={styles.driverVehicle}>{driver.vehicle} • {driver.plate}</Text>
          </View>
          <View style={styles.driverActions}>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('📞', `Calling ${driver.name}...`)}><Text style={styles.actionButtonEmoji}>📞</Text></TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('💬', `Chat with ${driver.name}`)}><Text style={styles.actionButtonEmoji}>💬</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.tripDetails}>
          <View style={styles.tripDetailRow}><Text style={styles.tripDetailEmoji}>📍</Text><View style={{ flex: 1 }}><Text style={styles.tripDetailLabel}>Drop off</Text><Text style={styles.tripDetailValue}>{destination}</Text></View></View>
          <View style={styles.tripDetailRow}><Text style={styles.tripDetailEmoji}>💰</Text><View style={{ flex: 1 }}><Text style={styles.tripDetailLabel}>Fare</Text><Text style={styles.tripDetailValue}>₹{fare} • Cash</Text></View></View>
        </View>
        <View style={styles.driverCardButtons}>
          <TouchableOpacity style={styles.sosButton} onPress={() => Alert.alert('🆘 SOS', 'Emergency alert sent!')}><Text style={styles.sosButtonText}>🆘 SOS</Text></TouchableOpacity>
          <TouchableOpacity style={styles.startTripButton} onPress={() => navigation.replace('ActiveRide', { vehicle, destination, location, driver, fare, distanceKm, durationMin, distanceText, durationText })}><Text style={styles.startTripButtonText}>Trip Started →</Text></TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

// ─── ACTIVE RIDE ──────────────────────────────────────────
function ActiveRideScreen({ navigation, route }) {
  const { vehicle, destination, location, driver, fare, distanceKm, durationMin, distanceText, durationText } = route.params;
  const [elapsed, setElapsed] = useState(0);
  const slideAnim = useRef(new Animated.Value(300)).current;
  useEffect(() => {
    Animated.spring(slideAnim, { toValue: 0, friction: 6, useNativeDriver: true }).start();
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);
  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const movingLocation = { latitude: location.latitude + 0.001, longitude: location.longitude + 0.001 };
  return (
    <View style={styles.homeContainer}>
      <StatusBar style="dark" />
      <MapView style={styles.map} provider={PROVIDER_GOOGLE} initialRegion={{ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }}>
        <Marker coordinate={location}><View style={styles.userMarker}><Text style={{ fontSize: 20 }}>🏠</Text></View></Marker>
        <Marker coordinate={movingLocation}><View style={styles.driverMapMarker}><Text style={{ fontSize: 22 }}>{driver.emoji}</Text></View></Marker>
        <Polyline coordinates={[location, movingLocation]} strokeColor={COLORS.success} strokeWidth={4} />
      </MapView>
      <View style={styles.activeRideTopBar}>
        <View style={styles.activeRideBadge}><View style={styles.liveIndicator} /><Text style={styles.activeRideText}>Ride in Progress</Text></View>
        <Text style={styles.activeRideTimer}>{formatTime(elapsed)}</Text>
      </View>
      <Animated.View style={[styles.activeRideCard, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.driverInfoSmall}>
          <View style={styles.driverAvatarSmall}><Text style={styles.driverAvatarText}>{driver.name.charAt(0)}</Text></View>
          <View><Text style={styles.driverName}>{driver.name}</Text><Text style={styles.driverVehicle}>{driver.vehicle} • {driver.plate}</Text></View>
          <View style={{ flex: 1 }} />
          <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('📞', `Calling ${driver.name}...`)}><Text style={styles.actionButtonEmoji}>📞</Text></TouchableOpacity>
        </View>
        <View style={styles.divider} />
        <View style={styles.tripDetailRow}><Text style={styles.tripDetailEmoji}>📍</Text><View style={{ flex: 1 }}><Text style={styles.tripDetailLabel}>Going to</Text><Text style={styles.tripDetailValue}>{destination}</Text></View></View>
        <View style={styles.activeRideButtons}>
          <TouchableOpacity style={styles.sosButton} onPress={() => Alert.alert('🆘 SOS', 'Emergency alert sent!')}><Text style={styles.sosButtonText}>🆘 SOS</Text></TouchableOpacity>
          <TouchableOpacity style={styles.endRideButton} onPress={() => navigation.replace('Payment', { vehicle, destination, driver, elapsed, fare, distanceKm, durationMin, distanceText, durationText })}><Text style={styles.endRideButtonText}>End Ride</Text></TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

// ─── PAYMENT ──────────────────────────────────────────────
function PaymentScreen({ navigation, route }) {
  const { vehicle, destination, driver, elapsed, fare, distanceKm, durationMin, distanceText, durationText } = route.params;
  const [paid, setPaid] = useState(false);
  const checkAnim = useRef(new Animated.Value(0)).current;
  const displayDistance = distanceText || `${(elapsed / 60 * 5).toFixed(1)} km`;
  const displayDuration = durationText || `${Math.max(1, Math.floor(elapsed / 60))} min`;
  const handlePay = () => {
    setPaid(true);
    Animated.spring(checkAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
    setTimeout(() => navigation.replace('Rating', { vehicle, destination, driver }), 2000);
  };
  if (paid) {
    return (
      <View style={styles.paidContainer}>
        <StatusBar style="light" />
        <Animated.View style={[styles.checkCircle, { transform: [{ scale: checkAnim }] }]}><Text style={styles.checkEmoji}>✓</Text></Animated.View>
        <Text style={styles.paidTitle}>Payment Received!</Text>
        <Text style={styles.paidSubtitle}>₹{fare} paid in Cash</Text>
      </View>
    );
  }
  return (
    <View style={styles.paymentContainer}>
      <StatusBar style="dark" />
      <Text style={styles.paymentTitle}>Trip Summary</Text>
      <View style={styles.tripStatsRow}>
        <View style={styles.tripStatCard}><Text style={styles.tripStatEmoji}>📍</Text><Text style={styles.tripStatValue}>{displayDistance}</Text><Text style={styles.tripStatLabel}>Distance</Text></View>
        <View style={styles.tripStatCard}><Text style={styles.tripStatEmoji}>⏱️</Text><Text style={styles.tripStatValue}>{displayDuration}</Text><Text style={styles.tripStatLabel}>Duration</Text></View>
        <View style={styles.tripStatCard}><Text style={styles.tripStatEmoji}>💰</Text><Text style={styles.tripStatValue}>₹{fare}</Text><Text style={styles.tripStatLabel}>Fare</Text></View>
      </View>
      <View style={styles.paymentDestBox}><Text style={styles.paymentDestEmoji}>🏁</Text><View><Text style={styles.tripDetailLabel}>Dropped at</Text><Text style={styles.tripDetailValue}>{destination}</Text></View></View>
      <View style={styles.paymentDriverRow}>
        <View style={styles.driverAvatarSmall}><Text style={styles.driverAvatarText}>{driver.name.charAt(0)}</Text></View>
        <View><Text style={styles.driverName}>{driver.name}</Text><Text style={styles.driverVehicle}>{driver.vehicle}</Text></View>
        <View style={{ flex: 1 }} />
        <Text style={styles.driverRating}>⭐ {driver.rating}</Text>
      </View>
      <View style={styles.divider} />
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightGray, borderRadius: 16, padding: 20, marginBottom: 24, gap: 16 }}>
        <Text style={{ fontSize: 40 }}>💵</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: COLORS.dark }}>Cash Payment</Text>
          <Text style={{ fontSize: 13, color: COLORS.gray, marginTop: 2 }}>Pay ₹{fare} directly to the driver</Text>
        </View>
        <View style={{ backgroundColor: COLORS.success, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ color: COLORS.white, fontWeight: '800', fontSize: 12 }}>SELECTED</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.payButton} onPress={handlePay}><Text style={styles.payButtonText}>Confirm ₹{fare} Cash →</Text></TouchableOpacity>
    </View>
  );
}

// ─── RATING ───────────────────────────────────────────────
function RatingScreen({ navigation, route }) {
  const { driver } = route.params;
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start(); }, []);
  if (submitted) {
    return (
      <View style={styles.paidContainer}>
        <StatusBar style="light" />
        <Text style={{ fontSize: 64 }}>🎉</Text>
        <Text style={styles.paidTitle}>Thanks for riding!</Text>
        <Text style={styles.paidSubtitle}>See you on your next Zingo</Text>
      </View>
    );
  }
  return (
    <Animated.View style={[styles.ratingContainer, { opacity: fadeAnim }]}>
      <StatusBar style="dark" />
      <Text style={styles.ratingTitle}>Rate your ride</Text>
      <Text style={styles.ratingSubtitle}>How was your trip with {driver.name}?</Text>
      <View style={styles.ratingDriverAvatar}><Text style={styles.ratingDriverAvatarText}>{driver.name.charAt(0)}</Text></View>
      <Text style={styles.driverName}>{driver.name}</Text>
      <Text style={styles.driverVehicle}>{driver.vehicle}</Text>
      <View style={styles.starsRow}>
        {[1,2,3,4,5].map(s => <TouchableOpacity key={s} onPress={() => setRating(s)}><Text style={[styles.star, s <= rating && styles.starActive]}>★</Text></TouchableOpacity>)}
      </View>
      {rating >= 4 && (
        <View style={styles.tagsContainer}>
          <Text style={styles.tagsTitle}>What went well?</Text>
          <View style={styles.tagsRow}>
            {['Safe driving', 'On time', 'Friendly', 'Clean vehicle', 'Good route'].map(tag => (
              <TouchableOpacity key={tag} style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]} onPress={() => setSelectedTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag])}>
                <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextActive]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
      <TouchableOpacity style={styles.submitRatingButton} onPress={() => { if (rating === 0) { Alert.alert('Rate', 'Please select stars'); return; } setSubmitted(true); setTimeout(() => navigation.replace('MainTabs'), 2000); }}>
        <Text style={styles.submitRatingText}>Submit Rating →</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.replace('MainTabs')} style={styles.skipRating}><Text style={styles.skipRatingText}>Skip</Text></TouchableOpacity>
    </Animated.View>
  );
}

// ─── TABS ─────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.dark,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused }) => {
          const icons = { Home: focused ? '🏠' : '🏡', Rides: focused ? '🚗' : '🚙', Profile: focused ? '👤' : '👥', Settings: focused ? '⚙️' : '🔧' };
          return <Text style={{ fontSize: 22 }}>{icons[route.name]}</Text>;
        },
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Rides" component={MyRidesScreen} options={{ title: 'My Rides' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// ─── APP ──────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OTP" component={OTPScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="FindingDriver" component={FindingDriverScreen} />
        <Stack.Screen name="DriverFound" component={DriverFoundScreen} />
        <Stack.Screen name="ActiveRide" component={ActiveRideScreen} />
        <Stack.Screen name="Payment" component={PaymentScreen} />
        <Stack.Screen name="Rating" component={RatingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    </AppProvider>
  );
}

// ─── STYLES ───────────────────────────────────────────────
const styles = StyleSheet.create({
  splashContainer: { flex: 1, backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  logoContainer: { alignItems: 'center' },
  logoCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16, elevation: 10 },
  logoEmoji: { fontSize: 48 },
  logoText: { fontSize: 48, fontWeight: '900', color: COLORS.primary, letterSpacing: 8 },
  tagline: { fontSize: 14, color: COLORS.white, marginTop: 8, letterSpacing: 1, opacity: 0.7 },
  madeIn: { position: 'absolute', bottom: 40, color: COLORS.white, opacity: 0.4, fontSize: 12 },
  loginContainer: { flex: 1, backgroundColor: COLORS.white, paddingHorizontal: 24, paddingTop: 80 },
  loginHeader: { marginBottom: 48 },
  loginLogo: { fontSize: 22, fontWeight: '900', color: COLORS.dark, letterSpacing: 3, marginBottom: 32 },
  loginTitle: { fontSize: 28, fontWeight: '800', color: COLORS.dark, marginBottom: 8 },
  loginSubtitle: { fontSize: 15, color: COLORS.gray },
  inputContainer: { gap: 16 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, overflow: 'hidden' },
  countryCode: { backgroundColor: COLORS.lightGray, paddingHorizontal: 14, paddingVertical: 16, borderRightWidth: 1.5, borderRightColor: COLORS.border },
  countryCodeText: { fontSize: 15, fontWeight: '600', color: COLORS.dark },
  phoneInput: { flex: 1, paddingHorizontal: 16, paddingVertical: 16, fontSize: 16, color: COLORS.dark },
  otpInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingVertical: 18, fontSize: 24, fontWeight: '700', color: COLORS.dark, letterSpacing: 8 },
  otpButton: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 12, alignItems: 'center', elevation: 4 },
  otpButtonText: { fontSize: 16, fontWeight: '800', color: COLORS.dark },
  resendRow: { alignItems: 'center', paddingVertical: 8 },
  resendText: { color: COLORS.gray, fontSize: 14 },
  termsText: { position: 'absolute', bottom: 40, alignSelf: 'center', fontSize: 12, color: COLORS.gray, textAlign: 'center', paddingHorizontal: 24 },
  termsLink: { color: COLORS.dark, fontWeight: '700', textDecorationLine: 'underline' },
  tabBar: { height: 65, paddingBottom: 10, paddingTop: 8, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border, elevation: 10 },
  tabBarLabel: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, gap: 16 },
  loadingText: { color: COLORS.gray, fontSize: 14 },
  homeContainer: { flex: 1, backgroundColor: COLORS.white },
  map: { flex: 1, width: '100%' },
  topBar: { position: 'absolute', top: 55, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, padding: 14, elevation: 5 },
  topBarLeft: { gap: 2 },
  topBarLogo: { fontSize: 16, fontWeight: '900', color: COLORS.dark, letterSpacing: 2 },
  topBarGreeting: { fontSize: 12, color: COLORS.gray },
  notifButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.danger },
  userMarker: { alignItems: 'center' },
  destMarker: { alignItems: 'center' },

  // Pickup pin
  pickupMarker: { alignItems: 'center' },
  pickupMarkerLabel: { backgroundColor: COLORS.dark, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: -2 },
  pickupMarkerLabelText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },

  // Pin selector
  pinSelectorContainer: { flex: 1 },
  pinSelectorTopBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, flexDirection: 'row', alignItems: 'center', paddingTop: 55, paddingHorizontal: 16, paddingBottom: 16, backgroundColor: COLORS.white, gap: 12, elevation: 5 },
  pinSelectorTitle: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  centerPinContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 80, alignItems: 'center', justifyContent: 'center' },
  centerPinEmoji: { fontSize: 40 },
  centerPinShadow: { width: 12, height: 4, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.2)', marginTop: -4 },
  pinAddressCard: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 36, elevation: 10 },
  pinAddressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  pinAddressIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  pinAddressLabel: { fontSize: 11, fontWeight: '800', color: COLORS.gray, letterSpacing: 1 },
  pinAddressValue: { fontSize: 15, fontWeight: '700', color: COLORS.dark, marginTop: 4 },
  confirmPinButton: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 14, alignItems: 'center', elevation: 4 },
  confirmPinButtonText: { fontSize: 16, fontWeight: '900', color: COLORS.dark },

  // Where to card
  whereToCard: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 24, elevation: 10 },
  pickupRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  pickupRowLabel: { fontSize: 10, fontWeight: '800', color: COLORS.gray, letterSpacing: 1 },
  pickupRowValue: { fontSize: 13, fontWeight: '600', color: COLORS.dark, marginTop: 2, flex: 1 },
  pickupRowEdit: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  pickupDivider: { height: 1, backgroundColor: COLORS.border, marginBottom: 12 },
  whereToBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark, borderRadius: 16, padding: 16, marginBottom: 14 },
  whereToBoxLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  whereToBoxDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.primary },
  whereToBoxLabel: { fontSize: 10, fontWeight: '800', color: COLORS.gray, letterSpacing: 1 },
  whereToBoxValue: { fontSize: 16, fontWeight: '700', color: COLORS.white, marginTop: 2 },
  whereToBoxArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  whereToBoxArrowText: { fontSize: 18 },
  quickRow: { flexGrow: 0 },
  quickChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.lightGray, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  quickChipEmoji: { fontSize: 16 },
  quickChipLabel: { fontSize: 13, fontWeight: '700', color: COLORS.dark },

  // Search
  searchOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.white, zIndex: 999 },
  searchTopBar: { flexDirection: 'row', alignItems: 'center', paddingTop: 55, paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  backButtonText: { fontSize: 20, fontWeight: '700', color: COLORS.dark },
  searchTopTitle: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  fromToContainer: { marginHorizontal: 16, backgroundColor: COLORS.lightGray, borderRadius: 16, padding: 16, marginBottom: 16 },
  fromToRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dotGreen: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.success },
  dotRed: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.danger },
  fromBox: { flex: 1 },
  fromBoxLabel: { fontSize: 10, fontWeight: '800', color: COLORS.gray, letterSpacing: 1 },
  fromBoxValue: { fontSize: 14, fontWeight: '700', color: COLORS.dark, marginTop: 2 },
  toBox: { flex: 1 },
  toInput: { fontSize: 14, fontWeight: '700', color: COLORS.dark, padding: 0, marginTop: 2 },
  fromToDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12, marginLeft: 24 },
  searchResults: { flex: 1, paddingHorizontal: 16 },
  searchSectionTitle: { fontSize: 12, fontWeight: '800', color: COLORS.gray, letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F5F5F5', gap: 12 },
  resultIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  resultName: { fontSize: 15, fontWeight: '700', color: COLORS.dark },
  resultSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  resultArrow: { fontSize: 20, color: COLORS.gray },
  noResults: { alignItems: 'center', paddingTop: 60, gap: 8 },
  noResultsText: { fontSize: 16, fontWeight: '700', color: COLORS.dark },
  noResultsSub: { fontSize: 13, color: COLORS.gray },

  // Ride options
  rideOptionsSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, elevation: 20 },
  sheetHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  rideOptionsHeader: { marginBottom: 16 },
  routeSummary: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  routeSummaryLeft: { alignItems: 'center', gap: 2 },
  dotGreenSm: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success },
  routeSummaryLine: { width: 2, height: 20, backgroundColor: COLORS.border },
  dotRedSm: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.danger },
  routeSummaryRight: { flex: 1 },
  routeSummaryText: { fontSize: 12, color: COLORS.gray },
  routeSummaryDest: { fontSize: 14, fontWeight: '800', color: COLORS.dark },
  distanceBadge: { backgroundColor: COLORS.lightGray, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  distanceBadgeText: { fontSize: 12, fontWeight: '800', color: COLORS.dark },
  changeDestBtn: { alignSelf: 'flex-start' },
  changeDestText: { fontSize: 13, color: COLORS.gray, fontWeight: '600' },
  rideOptionsTitle: { fontSize: 18, fontWeight: '900', color: COLORS.dark, marginBottom: 12 },
  rideOptionCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.border, marginBottom: 10, gap: 12, position: 'relative' },
  rideOptionCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFFBEB' },
  selectedDot: { position: 'absolute', top: 14, right: 14, width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  rideOptionEmoji: { fontSize: 34 },
  rideOptionMiddle: { flex: 1 },
  rideOptionNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rideOptionName: { fontSize: 16, fontWeight: '800', color: COLORS.dark },
  bestValueBadge: { backgroundColor: '#E8F5E9', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  bestValueText: { fontSize: 9, fontWeight: '900', color: '#2E7D32', letterSpacing: 0.5 },
  rideOptionDesc: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  rideOptionDrivers: { fontSize: 11, color: COLORS.gray, marginTop: 4 },
  rideOptionRight: { alignItems: 'flex-end', gap: 4 },
  rideOptionFare: { fontSize: 20, fontWeight: '900', color: COLORS.dark },
  rideOptionEta: { fontSize: 12, color: COLORS.gray },
  paymentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, marginBottom: 8 },
  paymentRowEmoji: { fontSize: 18 },
  paymentRowText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.dark },
  paymentRowChange: { fontSize: 13, color: COLORS.gray, fontWeight: '600' },
  bookRideButton: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 16, alignItems: 'center', elevation: 4 },
  bookRideButtonText: { fontSize: 16, fontWeight: '900', color: COLORS.dark },

  // Screens
  screenContainer: { flex: 1, backgroundColor: COLORS.white },
  screenHeader: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  screenTitle: { fontSize: 28, fontWeight: '900', color: COLORS.dark },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },

  // My Rides
  totalSpentBadge: { backgroundColor: COLORS.lightGray, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  totalSpentText: { fontSize: 12, fontWeight: '700', color: COLORS.dark },
  filterRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 8, marginBottom: 16 },
  filterTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.lightGray },
  filterTabActive: { backgroundColor: COLORS.dark },
  filterTabText: { fontSize: 13, fontWeight: '700', color: COLORS.gray },
  filterTabTextActive: { color: COLORS.white },
  rideCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: COLORS.white, borderRadius: 16, padding: 16, elevation: 2, borderWidth: 1, borderColor: COLORS.border },
  rideCardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  rideVehicleBadge: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  rideVehicleEmoji: { fontSize: 22 },
  rideDate: { fontSize: 12, color: COLORS.gray, marginBottom: 4 },
  rideStatusBadge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  rideStatusCompleted: { backgroundColor: '#E8F5E9' },
  rideStatusCancelled: { backgroundColor: '#FFEBEE' },
  rideStatusText: { fontSize: 11, fontWeight: '700' },
  rideFare: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  rideRoute: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  rideRouteLeft: { alignItems: 'center', paddingTop: 4 },
  routeDotGreen: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success },
  routeLine: { width: 2, height: 24, backgroundColor: COLORS.border, marginVertical: 2 },
  routeDotRed: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.danger },
  rideRouteRight: { flex: 1, gap: 16 },
  rideLocationText: { fontSize: 14, fontWeight: '600', color: COLORS.dark },
  rideCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  rideDriver: { fontSize: 12, color: COLORS.gray },
  rideRatingRow: { flexDirection: 'row' },
  rebookButton: { backgroundColor: COLORS.lightGray, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  rebookButtonText: { fontSize: 13, fontWeight: '700', color: COLORS.dark },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.dark },
  emptySub: { fontSize: 14, color: COLORS.gray },

  // Profile
  profileHeader: { alignItems: 'center', paddingTop: 60, paddingBottom: 24, backgroundColor: COLORS.dark },
  profileAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  profileAvatarText: { fontSize: 40, fontWeight: '900', color: COLORS.dark },
  editNameRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 4 },
  editNameInput: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: 8, color: COLORS.white, fontSize: 20, fontWeight: '800', minWidth: 150, textAlign: 'center' },
  saveNameButton: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  saveNameButtonText: { fontWeight: '800', color: COLORS.dark, fontSize: 13 },
  profileName: { fontSize: 22, fontWeight: '900', color: COLORS.white, marginBottom: 4 },
  profilePhone: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 8 },
  profileRating: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  statsRow: { flexDirection: 'row', margin: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.lightGray, borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: 20, fontWeight: '900', color: COLORS.dark },
  statLabel: { fontSize: 11, color: COLORS.gray, textAlign: 'center' },
  walletCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.dark, borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center' },
  walletLeft: { flex: 1 },
  walletLabel: { fontSize: 13, color: COLORS.primary, fontWeight: '700', marginBottom: 4 },
  walletBalance: { fontSize: 28, fontWeight: '900', color: COLORS.white, marginBottom: 4 },
  walletSub: { fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  addMoneyButton: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  addMoneyText: { fontWeight: '900', color: COLORS.dark, fontSize: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.dark, marginHorizontal: 16, marginBottom: 8 },
  savedPlacesCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  savedPlaceRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  savedPlaceIconBig: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  savedPlaceRowLabel: { fontSize: 15, fontWeight: '700', color: COLORS.dark },
  savedPlaceRowAddress: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  referralCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: '#FFF9E0', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: COLORS.primary },
  referralEmoji: { fontSize: 28 },
  referralTitle: { fontSize: 15, fontWeight: '800', color: COLORS.dark },
  referralSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  shareButton: { backgroundColor: COLORS.dark, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  shareButtonText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },

  // Settings
  settingsSectionHeader: { fontSize: 12, fontWeight: '800', color: COLORS.gray, letterSpacing: 1, marginHorizontal: 24, marginBottom: 8, marginTop: 20 },
  settingsCard: { marginHorizontal: 16, backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  settingRowIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  settingRowLabel: { fontSize: 15, fontWeight: '700', color: COLORS.dark },
  settingRowSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  settingRowArrow: { fontSize: 20, color: COLORS.gray },
  settingDivider: { height: 1, backgroundColor: COLORS.border, marginLeft: 68 },
  settingsFooter: { alignItems: 'center', marginTop: 32, gap: 4 },
  settingsFooterText: { fontSize: 14, fontWeight: '800', color: COLORS.dark },
  settingsFooterSub: { fontSize: 12, color: COLORS.gray },

  // Finding driver
  findingContainer: { flex: 1, backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  cancelTopButton: { position: 'absolute', top: 55, right: 24 },
  cancelTopText: { color: COLORS.white, opacity: 0.6, fontSize: 15 },
  findingAnimContainer: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  pulseRing: { position: 'absolute', borderRadius: 100 },
  pulseRing1: { width: 120, height: 120, backgroundColor: COLORS.primary, opacity: 0.15 },
  pulseRing2: { width: 150, height: 150, backgroundColor: COLORS.primary, opacity: 0.08 },
  pulseRing3: { width: 180, height: 180, backgroundColor: COLORS.primary, opacity: 0.04 },
  findingIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  findingEmoji: { fontSize: 36 },
  rotatingRing: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', opacity: 0.5 },
  findingTitle: { fontSize: 24, fontWeight: '900', color: COLORS.white, marginBottom: 8 },
  findingSubtitle: { fontSize: 15, color: COLORS.white, opacity: 0.6, marginBottom: 40 },
  findingInfoRow: { flexDirection: 'row', gap: 12, marginBottom: 40 },
  findingInfoCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  findingInfoEmoji: { fontSize: 24 },
  findingInfoLabel: { fontSize: 11, color: COLORS.white, opacity: 0.6 },
  findingInfoValue: { fontSize: 13, fontWeight: '800', color: COLORS.white },
  cancelButton: { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 40 },
  cancelButtonText: { color: COLORS.white, fontSize: 15, fontWeight: '700' },

  // Driver found
  driverMapMarker: { backgroundColor: COLORS.primary, borderRadius: 20, padding: 4, elevation: 4 },
  driverCard: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, elevation: 10 },
  driverCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  driverFoundLabel: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  driverEta: { fontSize: 13, color: COLORS.gray, marginTop: 2 },
  etaBadge: { backgroundColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  etaBadgeText: { fontSize: 16, fontWeight: '900', color: COLORS.dark },
  driverInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  driverAvatarSmall: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  driverAvatarText: { fontSize: 20, fontWeight: '900', color: COLORS.dark },
  driverDetails: { flex: 1 },
  driverName: { fontSize: 16, fontWeight: '800', color: COLORS.dark },
  driverRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  driverRating: { fontSize: 13, fontWeight: '700', color: COLORS.dark },
  driverRides: { fontSize: 12, color: COLORS.gray },
  driverVehicle: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  driverActions: { flexDirection: 'row', gap: 8 },
  actionButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  actionButtonEmoji: { fontSize: 18 },
  tripDetails: { gap: 12 },
  tripDetailRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tripDetailEmoji: { fontSize: 20 },
  tripDetailLabel: { fontSize: 12, color: COLORS.gray },
  tripDetailValue: { fontSize: 14, fontWeight: '700', color: COLORS.dark },
  driverCardButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  sosButton: { flex: 1, backgroundColor: '#FEE2E2', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  sosButtonText: { fontSize: 15, fontWeight: '800', color: COLORS.danger },
  startTripButton: { flex: 2, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  startTripButtonText: { fontSize: 15, fontWeight: '900', color: COLORS.dark },
  activeRideTopBar: { position: 'absolute', top: 55, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.dark, borderRadius: 16, padding: 14, elevation: 5 },
  activeRideBadge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },
  activeRideText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  activeRideTimer: { color: COLORS.primary, fontWeight: '900', fontSize: 16 },
  activeRideCard: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, elevation: 10 },
  driverInfoSmall: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  activeRideButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  endRideButton: { flex: 2, backgroundColor: COLORS.dark, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  endRideButtonText: { fontSize: 15, fontWeight: '900', color: COLORS.white },

  // Payment
  paymentContainer: { flex: 1, backgroundColor: COLORS.white, paddingHorizontal: 24, paddingTop: 60 },
  paymentTitle: { fontSize: 28, fontWeight: '900', color: COLORS.dark, marginBottom: 24 },
  tripStatsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  tripStatCard: { flex: 1, backgroundColor: COLORS.lightGray, borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  tripStatEmoji: { fontSize: 24 },
  tripStatValue: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  tripStatLabel: { fontSize: 11, color: COLORS.gray },
  paymentDestBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.lightGray, borderRadius: 14, padding: 16, marginBottom: 16 },
  paymentDestEmoji: { fontSize: 24 },
  paymentDriverRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  paymentMethodTitle: { fontSize: 16, fontWeight: '800', color: COLORS.dark, marginBottom: 12 },
  paymentMethodsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  paymentMethodCard: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  paymentMethodCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFF9E0' },
  paymentMethodEmoji: { fontSize: 28 },
  paymentMethodLabel: { fontSize: 14, fontWeight: '800', color: COLORS.gray },
  paymentMethodSub: { fontSize: 11, color: COLORS.gray, textAlign: 'center' },
  payButton: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 14, alignItems: 'center', elevation: 6 },
  payButtonText: { fontSize: 18, fontWeight: '900', color: COLORS.dark },
  paidContainer: { flex: 1, backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center', gap: 16 },
  checkCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center' },
  checkEmoji: { fontSize: 48, color: COLORS.white, fontWeight: '900' },
  paidTitle: { fontSize: 28, fontWeight: '900', color: COLORS.white },
  paidSubtitle: { fontSize: 16, color: COLORS.white, opacity: 0.7 },

  // Rating
  ratingContainer: { flex: 1, backgroundColor: COLORS.white, paddingHorizontal: 24, paddingTop: 60, alignItems: 'center' },
  ratingTitle: { fontSize: 28, fontWeight: '900', color: COLORS.dark, marginBottom: 8 },
  ratingSubtitle: { fontSize: 15, color: COLORS.gray, marginBottom: 32, textAlign: 'center' },
  ratingDriverAvatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  ratingDriverAvatarText: { fontSize: 36, fontWeight: '900', color: COLORS.dark },
  starsRow: { flexDirection: 'row', gap: 8, marginVertical: 24 },
  star: { fontSize: 48, color: COLORS.border },
  starActive: { color: COLORS.primary },
  tagsContainer: { width: '100%', marginBottom: 24 },
  tagsTitle: { fontSize: 15, fontWeight: '700', color: COLORS.dark, marginBottom: 12, textAlign: 'center' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tag: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  tagActive: { borderColor: COLORS.primary, backgroundColor: '#FFF9E0' },
  tagText: { fontSize: 13, color: COLORS.gray, fontWeight: '600' },
  tagTextActive: { color: COLORS.dark },
  submitRatingButton: { width: '100%', backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 14, alignItems: 'center', elevation: 4 },
  submitRatingText: { fontSize: 16, fontWeight: '900', color: COLORS.dark },
  skipRating: { marginTop: 16 },
  skipRatingText: { color: COLORS.gray, fontSize: 14 },

  // ── GPS recenter button ──────────────────────────────────
  gpsButton: {
    position: 'absolute',
    bottom: 230,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  gpsButtonRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2.5,
    borderColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsButtonDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#4285F4',
  },

  // ── Multi-stop route column ──────────────────────────────
  routeColumn: { paddingBottom: 4 },
  routeRowOuter: { flexDirection: 'row', alignItems: 'stretch', minHeight: 48 },
  routeLineCol: { width: 28, alignItems: 'center', paddingTop: 10 },
  routeConnector: { width: 2, flex: 1, marginTop: 4 },

  // ── Stop dot on route line ───────────────────────────────
  stopDotSm: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    elevation: 2,
  },
  stopDotSmText: { color: COLORS.white, fontSize: 9, fontWeight: '900' },
  dotRedSm: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.danger, marginTop: 10 },

  // ── Stop row ────────────────────────────────────────────
  stopRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 4,
    marginBottom: 2,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  stopRowActive: {
    borderColor: '#FF9500',
    backgroundColor: '#FFF8EE',
  },
  stopRowValue: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.dark },
  stopHoldHint: { fontSize: 10, color: COLORS.gray, fontStyle: 'italic' },
  stopActions: { flexDirection: 'row', gap: 4 },
  stopActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopActionText: { fontSize: 16, fontWeight: '900', color: COLORS.dark },

  // ── Add stop button ──────────────────────────────────────
  addStopBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 4,
    marginBottom: 2,
  },
  addStopBtnText: { fontSize: 13, fontWeight: '700', color: '#4285F4' },

  // ── Destination box inside route column ──────────────────
  whereToInnerBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: COLORS.dark,
    borderRadius: 12,
    marginBottom: 4,
  },
  whereToBoxValueInner: { fontSize: 15, fontWeight: '700', color: COLORS.white, marginTop: 2 },

  // ── Stop marker on map ───────────────────────────────────
  stopMapMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    elevation: 5,
  },
  stopMapMarkerText: { color: COLORS.white, fontSize: 13, fontWeight: '900' },
});