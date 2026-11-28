/**
 * Dirty Dozen Security Rule Verification Spec
 * Verifies that all 12 adversarial attack vectors from security_spec.md
 * are blocked by firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  expectedOutcome: 'PERMISSION_DENIED';
  guardRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Privilege Injection on users',
    collection: 'users',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: "data.keys().hasOnly(['uid', 'displayName', 'email', 'phone', 'locality', 'createdAt', 'updatedAt'])",
  },
  {
    id: 2,
    name: 'Cross-User Booking Spoof',
    collection: 'bookings',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'incoming().userId == request.auth.uid',
  },
  {
    id: 3,
    name: 'Oversized Document ID Poisoning',
    collection: 'bookings',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: "isValidId(bookingId) -> id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$')",
  },
  {
    id: 4,
    name: 'Client Timestamp Forgery',
    collection: 'quotations',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 5,
    name: 'Unverified Email Bypass',
    collection: 'leads',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'request.auth.token.email_verified == true',
  },
  {
    id: 6,
    name: 'Terminal State Tampering on payments',
    collection: 'payments',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'allow update: if isAdmin()',
  },
  {
    id: 7,
    name: 'Support Role Spoofing in chat messages',
    collection: 'support_chats/{chatId}/messages',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: "incoming().senderRole == 'customer'",
  },
  {
    id: 8,
    name: 'Cross-Thread Message Injection',
    collection: 'support_chats/{chatId}/messages',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'get(/databases/$(database)/documents/support_chats/$(chatId)).data.userId == request.auth.uid',
  },
  {
    id: 9,
    name: 'Blanket List Scraping on bookings',
    collection: 'bookings',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'allow list: if isVerifiedUser() && (isAdmin() || resource.data.userId == request.auth.uid)',
  },
  {
    id: 10,
    name: 'PII Leak Attempt on users',
    collection: 'users',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'allow get: if isValidId(userId) && (isOwner(userId) || isAdmin())',
  },
  {
    id: 11,
    name: 'Array Exhaustion on availability',
    collection: 'availability',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: "data.bookedSlots.size() <= 4 && data.bookedSlots.hasOnly(['09:30 AM', '11:30 AM', '02:00 PM', '04:00 PM'])",
  },
  {
    id: 12,
    name: 'Negative Amount Poisoning on payments',
    collection: 'payments',
    expectedOutcome: 'PERMISSION_DENIED',
    guardRule: 'data.amountPkr is number && data.amountPkr > 0 && data.amountPkr <= 50000000',
  },
];
