import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AnalyticsEventRecord,
  BookingRecord,
  LeadRecord,
  PaymentMethod,
  PaymentRecord,
  PropertyType,
  QuotationRecord,
  SupportMessageRecord,
  SupportThreadRecord,
  UserProfileRecord,
} from '../types/solar';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'hasnainqura11@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function makeSafeId(prefix: string): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function isUserAdmin(user: User | null): boolean {
  return Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(cred.user);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: clampStr(user.displayName || 'Skardu Client', 120),
        email: clampStr(user.email || '', 180),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfileRecord | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfileRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfile(
  uid: string,
  payload: { displayName: string; phone?: string; locality?: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampStr(payload.displayName, 120) || 'Client',
      phone: clampStr(payload.phone, 32),
      locality: clampStr(payload.locality, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAvailability(
  onUpdate: (slotsMap: Record<string, string[]>) => void
): Unsubscribe {
  const path = 'availability';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const next: Record<string, string[]> = {};
      snap.forEach((docSnap) => {
        const data = docSnap.data() as { dateKey?: string; bookedSlots?: string[] };
        if (data.dateKey && Array.isArray(data.bookedSlots)) {
          next[data.dateKey] = data.bookedSlots;
        }
      });
      onUpdate(next);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createSurveyBooking(
  user: User,
  input: {
    customerName: string;
    phone: string;
    locality: string;
    systemSizeKw: number;
    preferredDate: string;
    timeSlot: '09:30 AM' | '11:30 AM' | '02:00 PM' | '04:00 PM';
    notes?: string;
  }
): Promise<BookingRecord> {
  const bookingId = makeSafeId('bk');
  const bookingPath = `bookings/${bookingId}`;
  try {
    const availRef = doc(db, 'availability', input.preferredDate);
    const availSnap = await getDoc(availRef);
    const existingSlots: string[] = availSnap.exists()
      ? ((availSnap.data().bookedSlots as string[]) ?? [])
      : [];

    const nextSlots = existingSlots.includes(input.timeSlot)
      ? existingSlots
      : [...existingSlots, input.timeSlot].slice(0, 4);

    const batch = writeBatch(db);
    const bookingData: Record<string, unknown> = {
      bookingId,
      userId: user.uid,
      customerName: clampStr(input.customerName, 120),
      phone: clampStr(input.phone, 32),
      locality: clampStr(input.locality, 120),
      systemSizeKw: Math.max(1, Math.min(500, Number(input.systemSizeKw) || 5)),
      preferredDate: clampStr(input.preferredDate, 10),
      timeSlot: input.timeSlot,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.notes && input.notes.trim()) {
      bookingData.notes = clampStr(input.notes, 500);
    }

    batch.set(doc(db, 'bookings', bookingId), bookingData);
    batch.set(availRef, {
      dateKey: clampStr(input.preferredDate, 10),
      bookedSlots: nextSlots,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return bookingData as unknown as BookingRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, bookingPath);
  }
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingStatusAdmin(
  bookingId: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserBookings(
  user: User,
  adminMode: boolean,
  onData: (rows: BookingRecord[]) => void
): Unsubscribe {
  const path = 'bookings';
  const q = adminMode
    ? query(collection(db, path), orderBy('createdAt', 'desc'))
    : query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as BookingRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveQuotation(
  user: User,
  payload: {
    customerName: string;
    phone: string;
    locality: string;
    propertyType: PropertyType;
    monthlyBillPkr: number;
    recommendedKw: number;
    panelsCount: number;
    inverterModel: string;
    batteryKwh: number;
    estimatedCostPkr: number;
    annualSavingsPkr: number;
    paybackYears: number;
    netMetering: boolean;
    status: 'draft' | 'downloaded';
  }
): Promise<QuotationRecord> {
  const quotationId = makeSafeId('qt');
  const path = `quotations/${quotationId}`;
  try {
    const data = {
      quotationId,
      userId: user.uid,
      customerName: clampStr(payload.customerName, 120),
      phone: clampStr(payload.phone, 32),
      locality: clampStr(payload.locality, 120),
      propertyType: payload.propertyType,
      monthlyBillPkr: Math.max(1000, Math.min(50_000_000, Math.round(payload.monthlyBillPkr))),
      recommendedKw: Math.max(1, Math.min(1000, Number(payload.recommendedKw))),
      panelsCount: Math.max(1, Math.min(2000, Math.round(payload.panelsCount))),
      inverterModel: clampStr(payload.inverterModel, 140),
      batteryKwh: Math.max(0, Math.min(2000, Number(payload.batteryKwh))),
      estimatedCostPkr: Math.max(1, Math.min(500_000_000, Math.round(payload.estimatedCostPkr))),
      annualSavingsPkr: Math.max(0, Math.min(500_000_000, Math.round(payload.annualSavingsPkr))),
      paybackYears: Math.max(0.5, Math.min(30, Number(payload.paybackYears))),
      netMetering: Boolean(payload.netMetering),
      status: payload.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'quotations', quotationId), data);
    return data as unknown as QuotationRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeQuotations(
  user: User,
  adminMode: boolean,
  onData: (rows: QuotationRecord[]) => void
): Unsubscribe {
  const path = 'quotations';
  const q = adminMode
    ? query(collection(db, path), orderBy('createdAt', 'desc'))
    : query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as QuotationRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordPaymentAndUpdateQuotation(
  user: User,
  payload: {
    amountPkr: number;
    method: PaymentMethod;
    referenceCode: string;
    quotationId?: string;
    bookingId?: string;
  }
): Promise<PaymentRecord> {
  const paymentId = makeSafeId('pay');
  const path = `payments/${paymentId}`;
  try {
    const batch = writeBatch(db);
    const paymentData: Record<string, unknown> = {
      paymentId,
      userId: user.uid,
      amountPkr: Math.max(1, Math.min(50_000_000, Math.round(payload.amountPkr))),
      method: payload.method,
      referenceCode: clampStr(payload.referenceCode, 64),
      status: 'verified',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.quotationId) {
      paymentData.quotationId = clampStr(payload.quotationId, 128);
    }
    if (payload.bookingId) {
      paymentData.bookingId = clampStr(payload.bookingId, 128);
    }

    batch.set(doc(db, 'payments', paymentId), paymentData);

    if (payload.quotationId) {
      batch.update(doc(db, 'quotations', payload.quotationId), {
        status: 'deposit_paid',
        lastPaymentId: paymentId,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return paymentData as unknown as PaymentRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePayments(
  user: User,
  adminMode: boolean,
  onData: (rows: PaymentRecord[]) => void
): Unsubscribe {
  const path = 'payments';
  const q = adminMode
    ? query(collection(db, path), orderBy('createdAt', 'desc'))
    : query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as PaymentRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createLeadInquiry(
  user: User,
  payload: {
    name: string;
    phone: string;
    email?: string;
    locality: string;
    monthlyBillPkr?: number;
    serviceInterest: string;
    message?: string;
  }
): Promise<LeadRecord> {
  const leadId = makeSafeId('ld');
  const path = `leads/${leadId}`;
  try {
    const data: Record<string, unknown> = {
      leadId,
      userId: user.uid,
      name: clampStr(payload.name, 120),
      phone: clampStr(payload.phone, 32),
      locality: clampStr(payload.locality, 120),
      serviceInterest: clampStr(payload.serviceInterest, 120),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.email && payload.email.trim()) {
      data.email = clampStr(payload.email, 180);
    }
    if (payload.monthlyBillPkr !== undefined && Number.isFinite(payload.monthlyBillPkr)) {
      data.monthlyBillPkr = Math.max(0, Math.min(50_000_000, Math.round(payload.monthlyBillPkr)));
    }
    if (payload.message && payload.message.trim()) {
      data.message = clampStr(payload.message, 600);
    }

    await setDoc(doc(db, 'leads', leadId), data);
    return data as unknown as LeadRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeLeads(
  user: User,
  adminMode: boolean,
  onData: (rows: LeadRecord[]) => void
): Unsubscribe {
  const path = 'leads';
  const q = adminMode
    ? query(collection(db, path), orderBy('createdAt', 'desc'))
    : query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as LeadRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateLeadStatusAdmin(
  leadId: string,
  status: 'new' | 'contacted' | 'qualified'
): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function ensureCustomerChatThread(user: User): Promise<string> {
  const chatId = `chat_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const path = `support_chats/${chatId}`;
  try {
    const ref = doc(db, 'support_chats', chatId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        chatId,
        userId: user.uid,
        userName: clampStr(user.displayName || 'Skardu Client', 120),
        userEmail: clampStr(user.email || '', 180),
        status: 'open',
        lastMessage: 'Thread started with Green Energy Skardu Engineering.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function sendSupportMessage(
  user: User,
  chatId: string,
  text: string,
  senderRole: 'customer' | 'support'
): Promise<void> {
  const messageId = makeSafeId('msg');
  const msgPath = `support_chats/${chatId}/messages/${messageId}`;
  try {
    const trimmed = clampStr(text, 1000);
    if (!trimmed) return;
    const batch = writeBatch(db);
    batch.set(doc(db, 'support_chats', chatId, 'messages', messageId), {
      messageId,
      chatId,
      senderId: user.uid,
      senderName: clampStr(
        senderRole === 'support' ? 'Green Energy Support' : user.displayName || 'Client',
        120
      ),
      senderRole,
      text: trimmed,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'support_chats', chatId), {
      lastMessage: clampStr(trimmed, 500),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, msgPath);
  }
}

export function subscribeChatMessages(
  chatId: string,
  onData: (rows: SupportMessageRecord[]) => void
): Unsubscribe {
  const path = `support_chats/${chatId}/messages`;
  const q = query(collection(db, 'support_chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as SupportMessageRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllSupportThreads(
  onData: (rows: SupportThreadRecord[]) => void
): Unsubscribe {
  const path = 'support_chats';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as SupportThreadRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function logAnalyticsEvent(
  user: User | null,
  eventType: AnalyticsEventRecord['eventType'],
  page: string,
  metadataLabel?: string
): Promise<void> {
  if (!user || !user.emailVerified) return;
  const eventId = makeSafeId('ev');
  const path = `analytics_events/${eventId}`;
  try {
    const data: Record<string, unknown> = {
      eventId,
      userId: user.uid,
      eventType,
      page: clampStr(page, 64),
      createdAt: serverTimestamp(),
    };
    if (metadataLabel) {
      data.metadataLabel = clampStr(metadataLabel, 140);
    }
    await setDoc(doc(db, 'analytics_events', eventId), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAnalyticsSummary(user: User): Promise<AnalyticsEventRecord[]> {
  const path = 'analytics_events';
  try {
    const q = isUserAdmin(user)
      ? query(collection(db, path), orderBy('createdAt', 'desc'))
      : query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AnalyticsEventRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
