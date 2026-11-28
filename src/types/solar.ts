export type PageRoute = 'home' | 'systems' | 'tools' | 'calculator' | 'projects' | 'portal';

export type PropertyType = 'residential' | 'guesthouse' | 'commercial' | 'agriculture';

export type PaymentMethod = 'jazzcash' | 'easypaisa' | 'bank_ibft' | 'card';

export interface SolarPackage {
  id: string;
  name: string;
  shortLabel: string;
  capacityKw: number;
  category: 'hybrid' | 'ongrid' | 'offgrid';
  pricePkr: number;
  panelsSpec: string;
  inverterSpec: string;
  batterySpec: string;
  monthlyUnitsKwh: number;
  dailySavingsPkr: number;
  warrantyYears: number;
  image: string;
  highlights: string[];
}

export interface SolarEquipment {
  id: string;
  name: string;
  category: 'inverter' | 'converter' | 'battery' | 'panel' | 'tool';
  categoryLabel: string;
  pricePkr: number;
  ratingSpec: string;
  efficiency: string;
  coldWeatherRating: string;
  description: string;
  image: string;
}

export interface SkarduProject {
  id: string;
  title: string;
  locality: string;
  capacityKw: number;
  systemType: string;
  annualSavingsPkr: number;
  summary: string;
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  locality: string;
  quote: string;
  beforeBillPkr: number;
  afterBillPkr: number;
  initials: string;
}

export interface CalculatorInput {
  monthlyBillPkr: number;
  propertyType: PropertyType;
  backupHours: number;
  netMetering: boolean;
  tariffRatePkr: number;
}

export interface YearlyProjection {
  year: number;
  gridCumulativePkr: number;
  solarCumulativePkr: number;
  netSavingsPkr: number;
}

export interface CalculatorResult {
  monthlyUnitsKwh: number;
  recommendedKw: number;
  panelsCount: number;
  panelWattage: number;
  inverterModel: string;
  batteryKwh: number;
  equipmentCostPkr: number;
  installationCostPkr: number;
  totalCostPkr: number;
  monthlyGridBillPkr: number;
  monthlySolarNetBillPkr: number;
  monthlySavingsPkr: number;
  annualSavingsPkr: number;
  paybackYears: number;
  twentyFiveYearSavingsPkr: number;
  annualCo2Kg: number;
  projections: YearlyProjection[];
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  locality?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  bookingId: string;
  userId: string;
  customerName: string;
  phone: string;
  locality: string;
  systemSizeKw: number;
  preferredDate: string;
  timeSlot: '09:30 AM' | '11:30 AM' | '02:00 PM' | '04:00 PM';
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuotationRecord {
  quotationId: string;
  userId: string;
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
  lastPaymentId?: string;
  status: 'draft' | 'downloaded' | 'deposit_paid';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  paymentId: string;
  userId: string;
  quotationId?: string;
  bookingId?: string;
  amountPkr: number;
  method: PaymentMethod;
  referenceCode: string;
  status: 'pending' | 'verified' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeadRecord {
  leadId: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  locality: string;
  monthlyBillPkr?: number;
  serviceInterest: string;
  message?: string;
  status: 'new' | 'contacted' | 'qualified';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportThreadRecord {
  chatId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'open' | 'resolved';
  lastMessage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportMessageRecord {
  messageId: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'support';
  text: string;
  createdAt?: unknown;
}

export interface AnalyticsEventRecord {
  eventId: string;
  userId: string;
  eventType: 'page_view' | 'calculator_run' | 'quote_download' | 'booking_submit' | 'lead_submit' | 'payment_complete';
  page: string;
  metadataLabel?: string;
  createdAt?: unknown;
}
