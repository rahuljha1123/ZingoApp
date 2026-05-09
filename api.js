// ═══════════════════════════════════════════════════════════════
//  ZINGO API SERVICE LAYER  —  api.js
//  Drop this file next to App.js in your ZingoRider folder.
//
//  USAGE IN APP.JS:
//    import * as API from './api';
//    const result = await API.sendOTP('9876543210');
//
//  HOW TO WIRE A REAL BACKEND:
//  1. Set BASE_URL to your deployed server
//  2. Replace the mock return inside each function with a real fetch()
//  3. Every function already has the exact endpoint + payload documented
//
//  BACKEND STACK RECOMMENDATION:
//    • Node.js + Express  (fastest to build)
//    • PostgreSQL          (rides, users, drivers)
//    • Redis              (OTP store, live locations, sessions)
//    • Supabase           (free hosted Postgres + auth + realtime)
//    • Razorpay           (payments)
//    • Firebase FCM       (push notifications)
//    • Socket.io          (real-time driver tracking)
// ═══════════════════════════════════════════════════════════════

// ─── BASE CONFIG ──────────────────────────────────────────────
// TODO: Replace with your real backend URL before going live
const BASE_URL = 'https://api.zingo.in/v1';

// Auth token stored in memory (use expo-secure-store in production)
let _authToken = null;
export const setAuthToken = (token) => { _authToken = token; };
export const getAuthToken = () => _authToken;
export const clearAuthToken = () => { _authToken = null; };

// ─── CORE FETCH WRAPPER ───────────────────────────────────────
// Handles auth headers, JSON parsing, and error formatting
// Every API function below calls this internally.
async function zingoFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers || {}),
  };
  if (_authToken) {
    headers['Authorization'] = `Bearer ${_authToken}`;
  }
  try {
    const res = await fetch(url, { ...options, headers });
    const json = await res.json();
    if (!res.ok) {
      return { success: false, error: json.message || `Error ${res.status}`, status: res.status };
    }
    return { success: true, data: json };
  } catch (err) {
    return { success: false, error: 'Network error. Please check your connection.' };
  }
}

// ═══════════════════════════════════════════════════════════════
//  1. AUTHENTICATION
// ═══════════════════════════════════════════════════════════════

/**
 * Send OTP to rider's mobile number via SMS (Twilio / MSG91 / 2Factor)
 *
 * Endpoint : POST /auth/send-otp
 * Body     : { phone: "9876543210", countryCode: "+91" }
 * Response : { success: true, expiresIn: 60 }
 *
 * USED IN   : LoginScreen → handleSendOTP()
 *
 * TODO: Connect to MSG91 or 2Factor for Indian SMS OTPs.
 *       Store OTP in Redis with 60s TTL on the backend.
 */
export async function sendOTP(phone) {
  // ── MOCK (remove when backend is ready) ──────────────────────
  await _delay(1200);
  console.log(`[API] sendOTP → +91 ${phone}`);
  return { success: true, expiresIn: 60 };
  // ── REAL IMPLEMENTATION ──────────────────────────────────────
  // return zingoFetch('/auth/send-otp', {
  //   method: 'POST',
  //   body: JSON.stringify({ phone, countryCode: '+91' }),
  // });
}

/**
 * Verify OTP and get auth tokens
 *
 * Endpoint : POST /auth/verify-otp
 * Body     : { phone: "9876543210", otp: "123456" }
 * Response : {
 *   success  : true,
 *   token    : "eyJhbGciOiJIUzI1NiIs...",
 *   refreshToken: "...",
 *   isNewUser: false,
 *   user     : { id, name, phone, profilePhoto }
 * }
 *
 * USED IN   : OTPScreen → handleVerify()
 *
 * TODO: On success, store token with setAuthToken(result.data.token)
 *       and save refreshToken to expo-secure-store.
 */
export async function verifyOTP(phone, otp) {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(1200);
  if (otp.length !== 6) return { success: false, error: 'Invalid OTP' };
  const fakeToken = 'mock_token_' + Date.now();
  setAuthToken(fakeToken);
  return {
    success: true,
    token: fakeToken,
    refreshToken: 'mock_refresh_' + Date.now(),
    isNewUser: false,
    user: { id: 'user_001', name: 'Rider', phone },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // const res = await zingoFetch('/auth/verify-otp', {
  //   method: 'POST',
  //   body: JSON.stringify({ phone, otp }),
  // });
  // if (res.success) setAuthToken(res.data.token);
  // return res;
}

/**
 * Refresh expired auth token using refresh token
 *
 * Endpoint : POST /auth/refresh
 * Body     : { refreshToken: "..." }
 * Response : { token: "new_jwt", refreshToken: "new_refresh" }
 *
 * USED IN   : App startup / token expiry interceptor
 */
export async function refreshToken(currentRefreshToken) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, token: 'refreshed_token_' + Date.now() };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/auth/refresh', {
  //   method: 'POST',
  //   body: JSON.stringify({ refreshToken: currentRefreshToken }),
  // });
}

/**
 * Log out the current rider (invalidates token on server)
 *
 * Endpoint : POST /auth/logout
 * Body     : {}
 * Response : { success: true }
 *
 * USED IN   : SettingsScreen → Log Out
 */
export async function logout() {
  // ── MOCK ─────────────────────────────────────────────────────
  clearAuthToken();
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // const res = await zingoFetch('/auth/logout', { method: 'POST' });
  // clearAuthToken();
  // return res;
}

/**
 * Delete account permanently
 *
 * Endpoint : DELETE /auth/account
 * Response : { success: true }
 *
 * USED IN   : SettingsScreen → Delete Account
 */
export async function deleteAccount() {
  // ── MOCK ─────────────────────────────────────────────────────
  clearAuthToken();
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/auth/account', { method: 'DELETE' });
}

// ═══════════════════════════════════════════════════════════════
//  2. USER PROFILE
// ═══════════════════════════════════════════════════════════════

/**
 * Fetch the logged-in rider's full profile
 *
 * Endpoint : GET /user/profile
 * Response : {
 *   id, name, phone, email, profilePhoto,
 *   rating, totalRides, totalKm, totalSaved,
 *   savedPlaces: { home: {...}, work: {...} },
 *   wallet: { balance: 0 },
 *   fcmToken
 * }
 *
 * USED IN   : ProfileScreen (on mount), AppProvider
 */
export async function getProfile() {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(400);
  return {
    success: true,
    data: {
      id: 'user_001',
      name: 'Amit Kumar',
      phone: '+91 98765 43210',
      email: null,
      profilePhoto: null,
      rating: 4.9,
      totalRides: 5,
      totalKm: 42,
      totalSaved: 180,
      savedPlaces: { home: null, work: null },
      wallet: { balance: 0 },
      fcmToken: null,
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/user/profile');
}

/**
 * Update rider's name or email
 *
 * Endpoint : PUT /user/profile
 * Body     : { name?: string, email?: string }
 * Response : { success: true, user: { id, name, email } }
 *
 * USED IN   : ProfileScreen → edit name
 */
export async function updateProfile(data) {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(600);
  return { success: true, data };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/user/profile', {
  //   method: 'PUT',
  //   body: JSON.stringify(data),
  // });
}

/**
 * Upload a new profile photo
 *
 * Endpoint : POST /user/photo  (multipart/form-data)
 * Body     : FormData with field "photo" (JPEG/PNG)
 * Response : { success: true, photoUrl: "https://..." }
 *
 * USED IN   : ProfileScreen → profile photo upload (future)
 *
 * TODO: Use expo-image-picker to select the photo,
 *       then send as FormData.
 */
export async function uploadProfilePhoto(imageUri) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, photoUrl: imageUri };
  // ── REAL ─────────────────────────────────────────────────────
  // const formData = new FormData();
  // formData.append('photo', { uri: imageUri, type: 'image/jpeg', name: 'photo.jpg' });
  // return zingoFetch('/user/photo', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'multipart/form-data' },
  //   body: formData,
  // });
}

// ═══════════════════════════════════════════════════════════════
//  3. SAVED PLACES
// ═══════════════════════════════════════════════════════════════

/**
 * Save or update a Home/Work location for the rider
 *
 * Endpoint : PUT /user/saved-places
 * Body     : { key: "home" | "work", place: { latitude, longitude, display_name } }
 * Response : { success: true }
 *
 * USED IN   : SavedPlaceEditor (ProfileScreen modal) → onSave()
 */
export async function updateSavedPlace(key, place) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/user/saved-places', {
  //   method: 'PUT',
  //   body: JSON.stringify({ key, place }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  4. RIDE HISTORY
// ═══════════════════════════════════════════════════════════════

/**
 * Fetch rider's past rides with pagination
 *
 * Endpoint : GET /rides/history?page=1&limit=20&status=all
 * Response : {
 *   rides: [
 *     { id, date, from, to, vehicleType, fare, status,
 *       driverName, driverRating, distanceKm, durationMin }
 *   ],
 *   total, page, hasMore
 * }
 *
 * USED IN   : MyRidesScreen (replaces MOCK_RIDES)
 */
export async function getRideHistory(page = 1, status = 'all') {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(500);
  return {
    success: true,
    data: {
      rides: [
        { id: 1, date: 'Today, 9:30 AM', from: 'Home', to: 'DMCH Hospital', vehicleType: 'bike', vehicle: '🏍️', fare: 25, status: 'completed', driver: 'Raju Kumar', rating: 5 },
        { id: 2, date: 'Yesterday, 6:15 PM', from: 'Laheriasarai Market', to: 'Home', vehicleType: 'auto', vehicle: '🛺', fare: 45, status: 'completed', driver: 'Mohan Das', rating: 4 },
        { id: 3, date: '28 Apr, 11:00 AM', from: 'Railway Station', to: 'LN University', vehicleType: 'erickshaw', vehicle: '⚡', fare: 20, status: 'completed', driver: 'Suresh Yadav', rating: 5 },
        { id: 4, date: '27 Apr, 8:45 AM', from: 'Home', to: 'Railway Station', vehicleType: 'bike', vehicle: '🏍️', fare: 30, status: 'cancelled', driver: 'N/A', rating: 0 },
        { id: 5, date: '25 Apr, 3:00 PM', from: 'DMCH Hospital', to: 'Laheriasarai Market', vehicleType: 'auto', vehicle: '🛺', fare: 35, status: 'completed', driver: 'Raju Kumar', rating: 4 },
      ],
      total: 5, page, hasMore: false,
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/history?page=${page}&limit=20&status=${status}`);
}

/**
 * Get details of a single ride by ID
 *
 * Endpoint : GET /rides/:rideId
 * Response : { id, status, driver, rider, route, fare, timeline, receipt }
 *
 * USED IN   : MyRidesScreen → tap on ride card
 */
export async function getRideDetails(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { id: rideId } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}`);
}

// ═══════════════════════════════════════════════════════════════
//  5. BOOKING A RIDE
// ═══════════════════════════════════════════════════════════════

/**
 * Find available drivers near a location for a given vehicle type
 *
 * Endpoint : POST /rides/find-drivers
 * Body     : {
 *   pickup    : { latitude, longitude },
 *   vehicleType: "bike" | "auto" | "erickshaw"
 * }
 * Response : {
 *   available : true,
 *   drivers   : [{ id, name, rating, rides, vehicle, plate, eta, latitude, longitude }],
 *   surge     : 1.0
 * }
 *
 * USED IN   : FindingDriverScreen (replaces MOCK_DRIVERS + setTimeout)
 *
 * TODO: On success, pick the best driver from the list (lowest ETA)
 *       and pass to bookRide().
 */
export async function findNearbyDrivers(pickup, vehicleType) {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(2800); // simulates the 3-second "finding" animation
  const MOCK = {
    bike: { id: 'drv_001', name: 'Raju Kumar', rating: 4.8, rides: 1243, vehicle: 'Hero Splendor', plate: 'BR-05-AB-1234', emoji: '🏍️', eta: '2 min', latitude: pickup.latitude + 0.003, longitude: pickup.longitude + 0.002 },
    auto: { id: 'drv_002', name: 'Mohan Das', rating: 4.6, rides: 876, vehicle: 'Bajaj Auto', plate: 'BR-05-CD-5678', emoji: '🛺', eta: '4 min', latitude: pickup.latitude + 0.004, longitude: pickup.longitude - 0.002 },
    erickshaw: { id: 'drv_003', name: 'Suresh Yadav', rating: 4.7, rides: 532, vehicle: 'Mahindra E-Rik', plate: 'BR-05-EF-9012', emoji: '⚡', eta: '5 min', latitude: pickup.latitude - 0.003, longitude: pickup.longitude + 0.001 },
  };
  return { success: true, data: { available: true, drivers: [MOCK[vehicleType]], surge: 1.0 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/rides/find-drivers', {
  //   method: 'POST',
  //   body: JSON.stringify({ pickup, vehicleType }),
  // });
}

/**
 * Create a confirmed ride booking
 *
 * Endpoint : POST /rides/book
 * Body     : {
 *   driverId    : "drv_001",
 *   vehicleType : "bike",
 *   pickup      : { latitude, longitude, address },
 *   destination : { latitude, longitude, address },
 *   stops       : [{ latitude, longitude, address }],   ← multi-stop
 *   fareEstimate: 35,
 *   distanceKm  : "3.2",
 *   durationMin : 12,
 *   promoCode   : "ZINGO10" | null
 * }
 * Response : {
 *   success : true,
 *   rideId  : "ride_abc123",
 *   status  : "confirmed",
 *   driver  : { id, name, rating, vehicle, plate, phone, latitude, longitude }
 * }
 *
 * USED IN   : FindingDriverScreen → after driver is found
 *
 * TODO: After booking, subscribe to the WebSocket channel
 *       connectRideSocket(rideId) for live driver location updates.
 */
export async function bookRide(bookingData) {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(500);
  return {
    success: true,
    data: {
      rideId: 'ride_' + Date.now(),
      status: 'confirmed',
      driver: bookingData.driver,
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/rides/book', {
  //   method: 'POST',
  //   body: JSON.stringify(bookingData),
  // });
}

/**
 * Cancel an active ride
 *
 * Endpoint : POST /rides/:rideId/cancel
 * Body     : { reason?: string }
 * Response : { success: true, cancellationFee: 0 }
 *
 * USED IN   : FindingDriverScreen → "Cancel Ride" button
 *           : DriverFoundScreen → SOS or manual cancel
 *
 * TODO: Show cancellation fee warning if beyond free window (5 mins).
 */
export async function cancelRide(rideId, reason = '') {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { cancellationFee: 0 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/cancel`, {
  //   method: 'POST',
  //   body: JSON.stringify({ reason }),
  // });
}

/**
 * Mark a ride as started (driver confirms pickup)
 *
 * Endpoint : POST /rides/:rideId/start
 * Response : { success: true, startedAt: "ISO timestamp" }
 *
 * USED IN   : DriverFoundScreen → "Trip Started" button
 */
export async function startRide(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { startedAt: new Date().toISOString() } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/start`, { method: 'POST' });
}

/**
 * Mark a ride as completed (driver confirms drop-off)
 *
 * Endpoint : POST /rides/:rideId/complete
 * Body     : { actualDistanceKm, actualDurationMin }
 * Response : { success: true, finalFare, completedAt }
 *
 * USED IN   : ActiveRideScreen → "End Ride" button
 */
export async function completeRide(rideId, actualData) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { finalFare: actualData.fare, completedAt: new Date().toISOString() } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/complete`, {
  //   method: 'POST',
  //   body: JSON.stringify(actualData),
  // });
}

/**
 * Submit a star rating + tags for a completed ride
 *
 * Endpoint : POST /rides/:rideId/rate
 * Body     : { rating: 5, tags: ["On time", "Friendly"], comment?: string }
 * Response : { success: true }
 *
 * USED IN   : RatingScreen → Submit Rating
 */
export async function rateRide(rideId, rating, tags, comment = '') {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(400);
  console.log(`[API] rateRide → rideId: ${rideId}, rating: ${rating}, tags: ${tags}`);
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/rate`, {
  //   method: 'POST',
  //   body: JSON.stringify({ rating, tags, comment }),
  // });
}

/**
 * Rebook a previous ride (same pickup/drop, new booking)
 *
 * Endpoint : POST /rides/:rideId/rebook
 * Response : { success: true, newRideId }
 *
 * USED IN   : MyRidesScreen → "Rebook this ride" button
 */
export async function rebookRide(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { newRideId: 'ride_' + Date.now() } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/rebook`, { method: 'POST' });
}

// ═══════════════════════════════════════════════════════════════
//  6. REAL-TIME DRIVER TRACKING
// ═══════════════════════════════════════════════════════════════

/**
 * Poll driver's live location during a ride
 * (Use this until WebSocket is set up — poll every 3s)
 *
 * Endpoint : GET /rides/:rideId/driver-location
 * Response : { latitude, longitude, heading, speed, etaSeconds }
 *
 * USED IN   : DriverFoundScreen, ActiveRideScreen
 *
 * EXAMPLE USAGE:
 *   const interval = setInterval(async () => {
 *     const res = await API.getDriverLocation(rideId);
 *     if (res.success) updateDriverMarker(res.data);
 *   }, 3000);
 *   return () => clearInterval(interval);
 */
export async function getDriverLocation(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return {
    success: true,
    data: {
      latitude: 26.1542 + (Math.random() - 0.5) * 0.002,
      longitude: 85.8918 + (Math.random() - 0.5) * 0.002,
      heading: Math.random() * 360,
      speed: 25 + Math.random() * 15,
      etaSeconds: 120,
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/driver-location`);
}

/**
 * Get current ride status (polling fallback if WebSocket is down)
 *
 * Endpoint : GET /rides/:rideId/status
 * Response : {
 *   status: "searching" | "confirmed" | "arriving" | "started" | "completed" | "cancelled",
 *   driver: { ... },
 *   etaSeconds: 90
 * }
 *
 * USED IN   : FindingDriverScreen, DriverFoundScreen
 */
export async function getRideStatus(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { status: 'confirmed', etaSeconds: 120 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/status`);
}

/**
 * Connect to real-time WebSocket for ride updates
 * Replaces polling when your backend has Socket.io set up.
 *
 * EVENTS received from server:
 *   "driver_location"  → { latitude, longitude, heading }
 *   "ride_status"      → { status, etaSeconds }
 *   "driver_arrived"   → {}
 *   "ride_started"     → {}
 *   "ride_completed"   → { finalFare }
 *   "ride_cancelled"   → { reason }
 *
 * USED IN   : DriverFoundScreen, ActiveRideScreen
 *
 * EXAMPLE USAGE:
 *   const socket = API.connectRideSocket(rideId, {
 *     onDriverLocation: (loc) => setDriverCoords(loc),
 *     onStatusChange: (s) => handleStatus(s),
 *     onArrived: () => Alert.alert('Driver arrived!'),
 *   });
 *   return () => socket.disconnect();
 *
 * TODO: npm install socket.io-client, then uncomment below.
 */
export function connectRideSocket(rideId, callbacks = {}) {
  // ── MOCK — returns a fake socket object ──────────────────────
  console.log(`[API] connectRideSocket → rideId: ${rideId} (mock, no real WS)`);
  return { disconnect: () => {} };
  // ── REAL (Socket.io) ─────────────────────────────────────────
  // import io from 'socket.io-client';
  // const socket = io(BASE_URL, {
  //   auth: { token: _authToken },
  //   transports: ['websocket'],
  // });
  // socket.emit('join_ride', { rideId });
  // socket.on('driver_location', (loc) => callbacks.onDriverLocation?.(loc));
  // socket.on('ride_status', (s) => callbacks.onStatusChange?.(s));
  // socket.on('driver_arrived', () => callbacks.onArrived?.());
  // socket.on('ride_started', () => callbacks.onStarted?.());
  // socket.on('ride_completed', (d) => callbacks.onCompleted?.(d));
  // socket.on('ride_cancelled', (d) => callbacks.onCancelled?.(d));
  // return socket;
}

// ═══════════════════════════════════════════════════════════════
//  7. PAYMENTS
// ═══════════════════════════════════════════════════════════════

/**
 * Validate a promo / discount code before booking
 *
 * Endpoint : POST /payments/promo/validate
 * Body     : { code: "ZINGO10", rideId?: string, fare: 45 }
 * Response : {
 *   valid      : true,
 *   discount   : 10,
 *   type       : "flat" | "percent",
 *   label      : "₹10 off",
 *   finalFare  : 35
 * }
 *
 * USED IN   : RideOptionsSheet → handleApplyPromo()
 *
 * NOTE: The app currently has local PROMO_CODES validation.
 *       Replace that with this API call for server-side validation.
 */
export async function validatePromoCode(code, fare) {
  // ── MOCK ─────────────────────────────────────────────────────
  const LOCAL_PROMOS = {
    'ZINGO10': { discount: 10, type: 'flat', label: '₹10 off' },
    'FIRST50': { discount: Math.min(Math.round(fare * 0.5), 30), type: 'percent', label: '50% off (max ₹30)' },
    'SAVE20':  { discount: 20, type: 'flat', label: '₹20 off' },
  };
  const promo = LOCAL_PROMOS[code?.toUpperCase()];
  if (!promo) return { success: false, error: 'Invalid promo code' };
  return { success: true, data: { valid: true, ...promo, finalFare: fare - promo.discount } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/payments/promo/validate', {
  //   method: 'POST',
  //   body: JSON.stringify({ code, fare }),
  // });
}

/**
 * Initiate a Razorpay UPI / card payment order
 * Called just before showing Razorpay checkout.
 *
 * Endpoint : POST /payments/initiate
 * Body     : { rideId, amount, currency: "INR", method: "upi" | "card" | "wallet" }
 * Response : {
 *   orderId   : "order_abc123",    ← pass to Razorpay SDK
 *   keyId     : "rzp_live_xxx",   ← your Razorpay key
 *   amount    : 3500,             ← in paise (₹35 = 3500)
 *   currency  : "INR"
 * }
 *
 * USED IN   : PaymentScreen → handlePay() when method = "upi" | "card"
 *
 * TODO:
 *  1. npm install react-native-razorpay
 *  2. Call this to get orderId
 *  3. Open Razorpay checkout with orderId
 *  4. On success call verifyPayment() with paymentId + signature
 */
export async function initiatePayment(rideId, amount, method = 'upi') {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(300);
  return {
    success: true,
    data: {
      orderId: 'order_' + Date.now(),
      keyId: 'rzp_test_REPLACE_WITH_YOUR_KEY',
      amount: amount * 100, // paise
      currency: 'INR',
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/payments/initiate', {
  //   method: 'POST',
  //   body: JSON.stringify({ rideId, amount, currency: 'INR', method }),
  // });
}

/**
 * Verify Razorpay payment signature (server-side validation)
 * Called after Razorpay checkout success callback.
 *
 * Endpoint : POST /payments/verify
 * Body     : {
 *   rideId            : "ride_abc",
 *   orderId           : "order_abc",
 *   paymentId         : "pay_abc",     ← from Razorpay callback
 *   signature         : "abc123"       ← from Razorpay callback
 * }
 * Response : { success: true, receipt: { ... } }
 *
 * USED IN   : PaymentScreen → after Razorpay checkout success
 */
export async function verifyPayment(rideId, orderId, paymentId, signature) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { verified: true } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/payments/verify', {
  //   method: 'POST',
  //   body: JSON.stringify({ rideId, orderId, paymentId, signature }),
  // });
}

/**
 * Record a confirmed cash payment (no gateway needed)
 *
 * Endpoint : POST /payments/cash-confirm
 * Body     : { rideId, amount }
 * Response : { success: true }
 *
 * USED IN   : PaymentScreen → handlePay() when method = "cash"
 */
export async function confirmCashPayment(rideId, amount) {
  // ── MOCK ─────────────────────────────────────────────────────
  await _delay(400);
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/payments/cash-confirm', {
  //   method: 'POST',
  //   body: JSON.stringify({ rideId, amount }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  8. WALLET
// ═══════════════════════════════════════════════════════════════

/**
 * Get rider's Zingo Wallet balance and recent transactions
 *
 * Endpoint : GET /wallet
 * Response : { balance: 0, currency: "INR", transactions: [...] }
 *
 * USED IN   : ProfileScreen → walletCard
 */
export async function getWallet() {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { balance: 0, currency: 'INR', transactions: [] } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/wallet');
}

/**
 * Initiate a wallet top-up via Razorpay
 *
 * Endpoint : POST /wallet/topup
 * Body     : { amount: 200 }
 * Response : { orderId, keyId, amount (paise), currency }
 *
 * USED IN   : ProfileScreen → "Add" button on walletCard
 *
 * TODO: Same flow as initiatePayment — open Razorpay,
 *       then call verifyWalletTopup() on success.
 */
export async function topUpWallet(amount) {
  // ── MOCK ─────────────────────────────────────────────────────
  return {
    success: true,
    data: {
      orderId: 'order_wallet_' + Date.now(),
      keyId: 'rzp_test_REPLACE_WITH_YOUR_KEY',
      amount: amount * 100,
      currency: 'INR',
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/wallet/topup', {
  //   method: 'POST',
  //   body: JSON.stringify({ amount }),
  // });
}

/**
 * Verify wallet top-up payment
 *
 * Endpoint : POST /wallet/verify
 * Body     : { orderId, paymentId, signature }
 * Response : { success: true, newBalance: 200 }
 */
export async function verifyWalletTopup(orderId, paymentId, signature) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { newBalance: 200 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/wallet/verify', {
  //   method: 'POST',
  //   body: JSON.stringify({ orderId, paymentId, signature }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  9. NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Register or refresh the device's Firebase FCM push token
 * Call this on app startup after login.
 *
 * Endpoint : POST /notifications/register
 * Body     : { fcmToken: "ExponentPushToken[xxx]", platform: "android" }
 * Response : { success: true }
 *
 * USED IN   : App.js → after verifyOTP() succeeds
 *
 * TODO:
 *  1. npm install expo-notifications
 *  2. const token = await Notifications.getExpoPushTokenAsync()
 *  3. Call registerFCMToken(token.data)
 *
 * NOTIFICATION TYPES your backend should send:
 *   "driver_found"      → { driverName, eta }
 *   "driver_arriving"   → {}
 *   "ride_started"      → {}
 *   "ride_completed"    → { fare }
 *   "promo_available"   → { code, label }
 */
export async function registerFCMToken(fcmToken) {
  // ── MOCK ─────────────────────────────────────────────────────
  console.log(`[API] registerFCMToken → ${fcmToken}`);
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/notifications/register', {
  //   method: 'POST',
  //   body: JSON.stringify({ fcmToken, platform: 'android' }),
  // });
}

/**
 * Fetch in-app notification list (bell icon)
 *
 * Endpoint : GET /notifications?page=1&limit=20
 * Response : {
 *   notifications: [{ id, type, title, body, read, createdAt }],
 *   unreadCount: 2
 * }
 *
 * USED IN   : NotificationsScreen (future) + bell badge on HomeScreen
 */
export async function getNotifications() {
  // ── MOCK ─────────────────────────────────────────────────────
  return {
    success: true,
    data: {
      notifications: [
        { id: 1, type: 'promo', title: '🎉 First 10 rides free!', body: 'Use code ZINGO10 on your next ride', read: false, createdAt: new Date().toISOString() },
        { id: 2, type: 'info', title: '⚡ Zingo launched in Darbhanga!', body: 'Book your first ride now', read: true, createdAt: new Date().toISOString() },
      ],
      unreadCount: 1,
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/notifications?page=1&limit=20');
}

/**
 * Mark a notification as read
 *
 * Endpoint : PATCH /notifications/:id/read
 * Response : { success: true }
 */
export async function markNotificationRead(notificationId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/notifications/${notificationId}/read`, { method: 'PATCH' });
}

// ═══════════════════════════════════════════════════════════════
//  10. SAFETY — SOS
// ═══════════════════════════════════════════════════════════════

/**
 * Trigger an SOS alert during a ride
 * Sends rider's live location to emergency contacts + Zingo ops.
 *
 * Endpoint : POST /safety/sos
 * Body     : {
 *   rideId   : "ride_abc",
 *   latitude : 26.1542,
 *   longitude: 85.8918,
 *   message  : "Emergency" | custom
 * }
 * Response : { success: true, alertId, contactsNotified }
 *
 * USED IN   : DriverFoundScreen → 🆘 SOS button
 *           : ActiveRideScreen  → 🆘 SOS button
 *
 * TODO: Also trigger device vibration + loud alert sound.
 */
export async function sendSOS(rideId, latitude, longitude, message = 'Emergency') {
  // ── MOCK ─────────────────────────────────────────────────────
  console.log(`[API] 🆘 SOS triggered → rideId: ${rideId}, lat: ${latitude}, lon: ${longitude}`);
  return { success: true, data: { alertId: 'sos_' + Date.now(), contactsNotified: 2 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/safety/sos', {
  //   method: 'POST',
  //   body: JSON.stringify({ rideId, latitude, longitude, message }),
  // });
}

/**
 * Fetch rider's emergency contacts
 *
 * Endpoint : GET /safety/emergency-contacts
 * Response : { contacts: [{ name, phone, relation }] }
 *
 * USED IN   : SettingsScreen → Emergency Contacts
 */
export async function getEmergencyContacts() {
  // ── MOCK ─────────────────────────────────────────────────────
  return {
    success: true,
    data: {
      contacts: [
        { id: 1, name: 'Maa', phone: '9876543211', relation: 'Mother' },
        { id: 2, name: 'Bhai', phone: '9876543212', relation: 'Brother' },
      ],
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/safety/emergency-contacts');
}

/**
 * Add or update emergency contacts
 *
 * Endpoint : PUT /safety/emergency-contacts
 * Body     : { contacts: [{ name, phone, relation }] }
 * Response : { success: true }
 */
export async function updateEmergencyContacts(contacts) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/safety/emergency-contacts', {
  //   method: 'PUT',
  //   body: JSON.stringify({ contacts }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  11. DRIVER CALLING (in-app masked call)
// ═══════════════════════════════════════════════════════════════

/**
 * Initiate an in-app masked call to driver
 * Returns a masked number so neither party sees real numbers.
 *
 * Endpoint : POST /rides/:rideId/call-driver
 * Response : { maskedNumber: "+91-800-XXXXXXX", expiresIn: 300 }
 *
 * USED IN   : DriverFoundScreen → 📞 button
 *           : ActiveRideScreen  → 📞 button
 *
 * TODO: Use Exotel or Knowlarity for masked calling in India.
 *       They give you a bridge number that connects both parties.
 */
export async function initiateDriverCall(rideId) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { maskedNumber: '+91-8004567890', expiresIn: 300 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch(`/rides/${rideId}/call-driver`, { method: 'POST' });
}

// ═══════════════════════════════════════════════════════════════
//  12. REFERRAL
// ═══════════════════════════════════════════════════════════════

/**
 * Get the rider's referral code and earnings
 *
 * Endpoint : GET /referral
 * Response : { code: "AMIT50", earned: 150, pending: 50, referrals: 3 }
 *
 * USED IN   : ProfileScreen → referralCard
 */
export async function getReferralInfo() {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { code: 'AMIT50', earned: 150, pending: 50, referrals: 3 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/referral');
}

/**
 * Apply a referral code during signup
 *
 * Endpoint : POST /referral/apply
 * Body     : { code: "AMIT50" }
 * Response : { success: true, reward: 50 }
 */
export async function applyReferralCode(code) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { reward: 50 } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/referral/apply', {
  //   method: 'POST',
  //   body: JSON.stringify({ code }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  13. APP CONFIG (remote config)
// ═══════════════════════════════════════════════════════════════

/**
 * Fetch dynamic app configuration from server
 * Use this to change fare rates, surge zones, feature flags
 * without releasing a new app update.
 *
 * Endpoint : GET /config
 * Response : {
 *   fareConfig        : { bike: {...}, auto: {...}, erickshaw: {...} },
 *   surgeActive       : false,
 *   surgeMultiplier   : 1.0,
 *   surgeZones        : [...],
 *   maintenanceMode   : false,
 *   minimumAppVersion : "1.0.0",
 *   features          : { walletEnabled: false, chatEnabled: true }
 * }
 *
 * USED IN   : App.js → on startup, before any booking
 *
 * TODO: Cache this in AsyncStorage with a 15-min TTL.
 */
export async function getAppConfig() {
  // ── MOCK ─────────────────────────────────────────────────────
  return {
    success: true,
    data: {
      fareConfig: {
        bike:      { base: 15, perKm: 8,  perMin: 0.5, min: 25 },
        auto:      { base: 20, perKm: 12, perMin: 0.8, min: 35 },
        erickshaw: { base: 10, perKm: 6,  perMin: 0.3, min: 20 },
      },
      surgeActive: false,
      surgeMultiplier: 1.0,
      maintenanceMode: false,
      minimumAppVersion: '1.0.0',
      features: { walletEnabled: false, chatEnabled: false },
    },
  };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/config');
}

// ═══════════════════════════════════════════════════════════════
//  14. BUG REPORT / FEEDBACK
// ═══════════════════════════════════════════════════════════════

/**
 * Submit a bug report or feedback from the user
 *
 * Endpoint : POST /support/feedback
 * Body     : { type: "bug" | "feedback", message, rideId?, appVersion }
 * Response : { success: true, ticketId }
 *
 * USED IN   : SettingsScreen → "Report a Bug" / "Chat with Support"
 */
export async function submitFeedback(type, message, rideId = null) {
  // ── MOCK ─────────────────────────────────────────────────────
  return { success: true, data: { ticketId: 'ticket_' + Date.now() } };
  // ── REAL ─────────────────────────────────────────────────────
  // return zingoFetch('/support/feedback', {
  //   method: 'POST',
  //   body: JSON.stringify({ type, message, rideId, appVersion: '1.0.0' }),
  // });
}

// ═══════════════════════════════════════════════════════════════
//  UTILITY
// ═══════════════════════════════════════════════════════════════

/** Internal delay helper for mocks */
function _delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * SUMMARY OF ALL API ENDPOINTS
 * ─────────────────────────────────────────────────────────────
 *
 *  AUTH
 *    POST   /auth/send-otp
 *    POST   /auth/verify-otp
 *    POST   /auth/refresh
 *    POST   /auth/logout
 *    DELETE /auth/account
 *
 *  USER
 *    GET    /user/profile
 *    PUT    /user/profile
 *    POST   /user/photo
 *    PUT    /user/saved-places
 *
 *  RIDES
 *    POST   /rides/find-drivers
 *    POST   /rides/book
 *    GET    /rides/history
 *    GET    /rides/:id
 *    POST   /rides/:id/cancel
 *    POST   /rides/:id/start
 *    POST   /rides/:id/complete
 *    POST   /rides/:id/rate
 *    POST   /rides/:id/rebook
 *    GET    /rides/:id/status
 *    GET    /rides/:id/driver-location
 *    POST   /rides/:id/call-driver
 *
 *  PAYMENTS
 *    POST   /payments/promo/validate
 *    POST   /payments/initiate
 *    POST   /payments/verify
 *    POST   /payments/cash-confirm
 *
 *  WALLET
 *    GET    /wallet
 *    POST   /wallet/topup
 *    POST   /wallet/verify
 *
 *  NOTIFICATIONS
 *    POST   /notifications/register
 *    GET    /notifications
 *    PATCH  /notifications/:id/read
 *
 *  SAFETY
 *    POST   /safety/sos
 *    GET    /safety/emergency-contacts
 *    PUT    /safety/emergency-contacts
 *
 *  REFERRAL
 *    GET    /referral
 *    POST   /referral/apply
 *
 *  SUPPORT
 *    POST   /support/feedback
 *
 *  CONFIG
 *    GET    /config
 *
 *  WEBSOCKET
 *    wss://api.zingo.in  (Socket.io)
 *    Events: join_ride, driver_location, ride_status,
 *            driver_arrived, ride_started, ride_completed,
 *            ride_cancelled
 * ─────────────────────────────────────────────────────────────
 */
