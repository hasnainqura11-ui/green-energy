# Security Specification & Payload-First TDD — Green Energy Skardu

## 1. Data Invariants
1. **Owner & Identity Integrity**: Every document in `users`, `bookings`, `quotations`, `payments`, `leads`, `support_chats`, and `analytics_events` must have `userId` (or `uid`) equal to `request.auth.uid`, and `request.auth.token.email_verified == true`.
2. **No Self-Assigned Roles**: Users cannot inject `role`, `isAdmin`, or any shadow privilege fields on any document (`keys().hasOnly(...)` rejects all unknown fields). Admin privileges are strictly derived from `request.auth.token.email == 'hasnainqura11@gmail.com' && request.auth.token.email_verified == true` or `/admins/$(request.auth.uid)`.
3. **Immutable Ownership & Timestamps**: `createdAt`, `userId`, `bookingId`, `quotationId`, `paymentId`, `leadId`, `chatId`, and `eventId` are strictly immutable after creation. All `createdAt` and `updatedAt` timestamps must match `request.time`.
4. **Terminal State Locking**: Once a `booking` reaches `completed` or `cancelled`, a `quotation` reaches `deposit_paid`, a `payment` reaches `completed`, or a `support_chat` reaches `resolved`, non-admin clients cannot mutate those records.
5. **PII Isolation**: Public calendar availability lives in `/availability/{dateKey}` containing only `dateKey`, `bookedSlots` (max 4 items), and `updatedAt` with zero names, phones, or emails.
6. **Master Gate on Subcollections**: `/support_chats/{chatId}/messages/{messageId}` verifies the parent `/support_chats/{chatId}` exists via `get()` and that the sender is the thread owner or an admin, and enforces `senderRole == 'customer'` for non-admin writes.
7. **Secure List Queries**: Every `allow list` rule enforces `isAdmin() || resource.data.userId == request.auth.uid` directly in the rule (no blanket reads).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Privilege Injection (`users`)**: `{ uid: "u1", displayName: "Ali", email: "a@b.com", isAdmin: true, createdAt: serverTimestamp, updatedAt: serverTimestamp }` -> `PERMISSION_DENIED` (extra field rejected by `hasOnly`).
2. **Cross-User Booking Spoof (`bookings`)**: Signed in as `u1`, sending `userId: "u2"` -> `PERMISSION_DENIED`.
3. **Oversized Document ID Poisoning (`bookings`)**: Path ID of 300 chars or invalid chars `../admin` -> `PERMISSION_DENIED` (`isValidId`).
4. **Client Timestamp Forgery (`quotations`)**: Sending a past ISO timestamp or mismatched `createdAt != request.time` -> `PERMISSION_DENIED`.
5. **Unverified Email Bypass (`leads`)**: `email_verified: false` attempting admin read or write -> `PERMISSION_DENIED`.
6. **Terminal State Tampering (`payments`)**: Customer updating a `completed` payment back to `pending` -> `PERMISSION_DENIED`.
7. **Support Role Spoofing (`support_chats/c1/messages`)**: Customer sending `senderRole: "support"` -> `PERMISSION_DENIED`.
8. **Cross-Thread Message Injection (`support_chats/c2/messages`)**: User `u1` writing a message into `u2`'s chat thread -> `PERMISSION_DENIED`.
9. **Blanket List Scraping (`bookings` / `quotations` / `leads`)**: Authenticated non-admin calling `getDocs(collection(db, 'bookings'))` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
10. **PII Leak Attempt (`users`)**: Non-admin `u1` calling `getDoc(doc(db, 'users', 'u2'))` -> `PERMISSION_DENIED`.
11. **Array Exhaustion (`availability`)**: Writing 50 fake slot strings into `bookedSlots` -> `PERMISSION_DENIED` (`bookedSlots.size() <= 4`).
12. **Amount Poisoning (`payments`)**: Negative or zero `amountPkr: -5000` -> `PERMISSION_DENIED`.
