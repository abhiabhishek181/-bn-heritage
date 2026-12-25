# Security Spec — Hotel BN Heritage (Rajgir)

## 1. Data Invariants
1. **PII Isolation**: Guest phone numbers, emails, names, and UTR payment references live strictly in `/bookings/{bookingId}` and can only be read by verified admins or the authenticated user matching `userId`. Public status lookups use the stripped `/booking_status/{bookingId}` collection with zero PII.
2. **Owner/Admin Privilege**: Only verified admins (`request.auth.token.email_verified == true && request.auth.token.email == 'abhiabhishek18102006@gmail.com'` or UID present in `/admins/{uid}`) may list all bookings, confirm/reject bookings, edit room/event pricing, or update hotel settings.
3. **Booking Integrity**: New bookings must start with `status == 'pending_verification'`, `ownerRead == false`, server timestamp `createdAt == request.time`, `updatedAt == request.time`, and atomically create a matching `/booking_status/{bookingId}` document.
4. **No Self-Confirmation**: Guests cannot set `status: 'confirmed'` or modify an existing booking's `status`, `totalAmount`, or `ownerRead`.
5. **Path & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` and has size <= 128. Every string and list has explicit max bounds.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated `list` on `/bookings` — must return `PERMISSION_DENIED`.
2. Unauthenticated `get` on `/bookings/BNH-10001` — must return `PERMISSION_DENIED`.
3. Guest creating booking with `status: 'confirmed'` — must return `PERMISSION_DENIED`.
4. Guest creating booking with extra shadow field `isVerified: true` — must return `PERMISSION_DENIED`.
5. Guest creating booking with `ownerRead: true` — must return `PERMISSION_DENIED`.
6. Guest creating booking with forged past `createdAt` timestamp — must return `PERMISSION_DENIED`.
7. Guest creating booking without matching `/booking_status/{bookingId}` atomic write — must return `PERMISSION_DENIED`.
8. Unverified email spoof `email: 'abhiabhishek18102006@gmail.com', email_verified: false` updating `/rooms/deluxe` — must return `PERMISSION_DENIED`.
9. Non-admin updating `pricePerNight` on `/rooms/deluxe` — must return `PERMISSION_DENIED`.
10. Non-admin writing to `/admins/attacker` to escalate privileges — must return `PERMISSION_DENIED`.
11. `list` query on `/booking_status` to scrape booking IDs — must return `PERMISSION_DENIED`.
12. Creating a booking with `guestPhone: '123'` or oversized `specialRequests` (>500 chars) or junk ID `'a'.repeat(200)` — must return `PERMISSION_DENIED`.
