import type { User } from 'firebase/auth';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  LogOut,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SKARDU_LOCALITIES } from '../data/skarduSolarData';
import { calculateSolarComparison, formatPkr } from '../lib/calculator';
import {
  cancelBooking,
  fetchAnalyticsSummary,
  getUserProfile,
  isUserAdmin,
  sendSupportMessage,
  signInWithGoogle,
  signOutUser,
  subscribeAllSupportThreads,
  subscribeChatMessages,
  subscribeLeads,
  subscribePayments,
  subscribeQuotations,
  subscribeUserBookings,
  updateBookingStatusAdmin,
  updateLeadStatusAdmin,
  updateUserProfile,
} from '../lib/firebase';
import { downloadPaymentReceiptPdf, downloadQuotationPdf } from '../lib/pdfGenerator';
import type {
  AnalyticsEventRecord,
  BookingRecord,
  LeadRecord,
  PaymentRecord,
  QuotationRecord,
  SupportMessageRecord,
  SupportThreadRecord,
} from '../types/solar';

interface PortalPageProps {
  user: User | null;
  onStartDepositPayment: (quotation: QuotationRecord) => void;
}

export function PortalPage({ user, onStartDepositPayment }: PortalPageProps) {
  const adminMode = isUserAdmin(user);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'quotations' | 'bookings' | 'payments' | 'admin'
  >('overview');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [threads, setThreads] = useState<SupportThreadRecord[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<SupportMessageRecord[]>([]);
  const [adminReply, setAdminReply] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsEventRecord[]>([]);

  // Profile fields
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<string>(SKARDU_LOCALITIES[0]);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    void getUserProfile(user.uid).then((prof) => {
      if (prof) {
        setDisplayName(prof.displayName || user.displayName || '');
        setPhone(prof.phone || '');
        setLocality(prof.locality || SKARDU_LOCALITIES[0]);
      }
    });

    const unsubBookings = subscribeUserBookings(user, adminMode, setBookings);
    const unsubQuotes = subscribeQuotations(user, adminMode, setQuotations);
    const unsubPayments = subscribePayments(user, adminMode, setPayments);
    const unsubLeads = subscribeLeads(user, adminMode, setLeads);
    void fetchAnalyticsSummary(user).then(setAnalytics);

    let unsubThreads: (() => void) | undefined;
    if (adminMode) {
      unsubThreads = subscribeAllSupportThreads(setThreads);
    }

    return () => {
      unsubBookings();
      unsubQuotes();
      unsubPayments();
      unsubLeads();
      unsubThreads?.();
    };
  }, [user, adminMode]);

  useEffect(() => {
    if (!selectedChatId) return;
    const unsub = subscribeChatMessages(selectedChatId, setChatMessages);
    return () => unsub();
  }, [selectedChatId]);

  const analyticsCounts = useMemo(() => {
    const counts = {
      pageViews: 0,
      calculatorRuns: 0,
      quoteDownloads: 0,
      bookingsSubmitted: 0,
      leadsSubmitted: 0,
      paymentsCompleted: 0,
    };
    analytics.forEach((ev) => {
      if (ev.eventType === 'page_view') counts.pageViews += 1;
      if (ev.eventType === 'calculator_run') counts.calculatorRuns += 1;
      if (ev.eventType === 'quote_download') counts.quoteDownloads += 1;
      if (ev.eventType === 'booking_submit') counts.bookingsSubmitted += 1;
      if (ev.eventType === 'lead_submit') counts.leadsSubmitted += 1;
      if (ev.eventType === 'payment_complete') counts.paymentsCompleted += 1;
    });
    return counts;
  }, [analytics]);

  const totalRevenuePkr = useMemo(
    () => payments.reduce((sum, p) => sum + (p.amountPkr || 0), 0),
    [payments]
  );

  if (!user) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-lg mx-auto bg-white border border-[#E6EAE8] rounded-3xl p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-semibold text-[#146B47]">Green Energy Client Portal</p>
          <h1 className="font-display text-3xl font-semibold text-[#111815]">
            Sign In to Access Your Solar Quotations &amp; Bookings
          </h1>
          <p className="text-sm text-[#4B5953] leading-relaxed">
            Securely review saved online quotations, re-download PDFs, track Skardu site survey
            appointments, and download verified payment receipts.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-6 rounded-full bg-[#111815] text-white text-sm font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
          >
            Continue with Google Account
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(false);
    await updateUserProfile(user.uid, {
      displayName: displayName.trim() || user.displayName || 'Client',
      phone: phone.trim(),
      locality,
    });
    setProfileSaved(true);
  };

  const handleReDownloadQuote = (q: QuotationRecord) => {
    const input = {
      monthlyBillPkr: q.monthlyBillPkr,
      propertyType: q.propertyType,
      backupHours: q.batteryKwh > 0 ? 6 : 0,
      netMetering: q.netMetering,
      tariffRatePkr: 38,
    };
    const result = calculateSolarComparison(input);
    downloadQuotationPdf({
      quotationRef: q.quotationId.toUpperCase(),
      customerName: q.customerName,
      phone: q.phone,
      locality: q.locality,
      input,
      result,
    });
  };

  const handleAdminChatReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChatId || !adminReply.trim()) return;
    await sendSupportMessage(user, selectedChatId, adminReply.trim(), 'support');
    setAdminReply('');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-[#E6EAE8] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#146B47]">
            {adminMode ? 'Verified Admin & Engineering Console' : 'Client Solar Portal'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#111815] mt-1">
            Welcome, {displayName || user.displayName || user.email}
          </h1>
          <p className="text-xs text-[#4B5953] mt-1">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void signOutUser()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D4DDD8] text-xs font-medium text-[#111815] hover:border-[#111815] cursor-pointer self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F8F7] rounded-xl w-fit">
        {[
          { id: 'overview', label: 'Profile & Summary' },
          { id: 'quotations', label: `Quotations (${quotations.length})` },
          { id: 'bookings', label: `Surveys (${bookings.length})` },
          { id: 'payments', label: `Payments (${payments.length})` },
          ...(adminMode ? [{ id: 'admin', label: 'Admin & Analytics' }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-[#111815] shadow-xs'
                : 'text-[#4B5953] hover:text-[#111815]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview & Profile */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-[#E6EAE8] rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#111815]">
              Skardu Client Profile
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4B5953] mb-1">Full Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4B5953] mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0345-XXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4B5953] mb-1">
                  Skardu / GB Locality
                </label>
                <select
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                >
                  {SKARDU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              {profileSaved && (
                <p className="text-xs text-[#146B47] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Profile updated in Firestore.</span>
                </p>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
              >
                Save Profile
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-1">
              <FileText className="w-5 h-5 text-[#146B47] mb-2" />
              <p className="text-xs text-[#4B5953]">Saved Quotations</p>
              <p className="font-mono text-2xl font-semibold tabular-nums">{quotations.length}</p>
            </div>
            <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-1">
              <Calendar className="w-5 h-5 text-[#146B47] mb-2" />
              <p className="text-xs text-[#4B5953]">Site Survey Bookings</p>
              <p className="font-mono text-2xl font-semibold tabular-nums">{bookings.length}</p>
            </div>
            <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-1">
              <CreditCard className="w-5 h-5 text-[#146B47] mb-2" />
              <p className="text-xs text-[#4B5953]">Verified Payments</p>
              <p className="font-mono text-2xl font-semibold tabular-nums">
                {formatPkr(totalRevenuePkr)}
              </p>
            </div>
            <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-1">
              <BarChart3 className="w-5 h-5 text-[#146B47] mb-2" />
              <p className="text-xs text-[#4B5953]">Tracked Activity Events</p>
              <p className="font-mono text-2xl font-semibold tabular-nums">{analytics.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quotations */}
      {activeTab === 'quotations' && (
        <div className="space-y-4">
          {quotations.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#E6EAE8] bg-white text-center text-sm text-[#4B5953]">
              No saved quotations yet. Use the Electric vs. Solar Calculator to generate and download
              your first quotation.
            </div>
          ) : (
            quotations.map((q) => (
              <div
                key={q.quotationId}
                className="bg-white border border-[#E6EAE8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#4B5953]">
                    <span className="font-mono font-semibold text-[#111815]">
                      {q.quotationId.toUpperCase()}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.locality}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#146B47] font-medium capitalize">
                      {q.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="font-display text-base font-semibold text-[#111815]">
                    {q.recommendedKw} kWp ({q.panelsCount} Panels · {q.batteryKwh} kWh Storage)
                  </p>
                  <p className="text-xs text-[#4B5953] tabular-nums">
                    Investment: {formatPkr(q.estimatedCostPkr)} · Annual Savings:{' '}
                    {formatPkr(q.annualSavingsPkr)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReDownloadQuote(q)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4DDD8] text-xs font-medium text-[#111815] hover:border-[#111815] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  {q.status !== 'deposit_paid' && (
                    <button
                      type="button"
                      onClick={() => onStartDepositPayment(q)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#146B47] text-white text-xs font-medium hover:bg-[#0F5437] cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay 10% Deposit</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#E6EAE8] bg-white text-center text-sm text-[#4B5953]">
              No site survey appointments scheduled yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.bookingId}
                className="bg-white border border-[#E6EAE8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#4B5953]">
                    <span className="font-mono font-semibold text-[#111815] tabular-nums">
                      {b.preferredDate} · {b.timeSlot}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize font-medium text-[#146B47]">{b.status}</span>
                  </div>
                  <p className="font-display text-base font-semibold text-[#111815]">
                    {b.customerName} — {b.systemSizeKw} kW Survey ({b.locality})
                  </p>
                  <p className="text-xs text-[#4B5953]">Phone: {b.phone}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {adminMode ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void updateBookingStatusAdmin(b.bookingId, 'confirmed')}
                        className="px-3.5 py-1.5 rounded-full bg-[#E8F5EE] text-[#146B47] text-xs font-medium cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateBookingStatusAdmin(b.bookingId, 'completed')}
                        className="px-3.5 py-1.5 rounded-full bg-[#111815] text-white text-xs font-medium cursor-pointer"
                      >
                        Complete
                      </button>
                    </>
                  ) : (
                    b.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void cancelBooking(b.bookingId)}
                        className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Payments */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#E6EAE8] bg-white text-center text-sm text-[#4B5953]">
              No deposit or hardware payments recorded yet.
            </div>
          ) : (
            payments.map((p) => (
              <div
                key={p.paymentId}
                className="bg-white border border-[#E6EAE8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#4B5953]">
                    <span className="font-mono font-semibold text-[#111815]">
                      {p.referenceCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase">{p.method.replace('_', ' ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#146B47] font-medium capitalize">{p.status}</span>
                  </div>
                  <p className="font-mono text-lg font-semibold text-[#111815] tabular-nums">
                    {formatPkr(p.amountPkr)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadPaymentReceiptPdf(
                      p,
                      displayName || user.displayName || 'Client',
                      user.email || ''
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4DDD8] text-xs font-medium text-[#111815] hover:border-[#111815] cursor-pointer self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Receipt PDF</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Admin & Analytics Console */}
      {activeTab === 'admin' && adminMode && (
        <div className="space-y-10">
          {/* Analytics Metrics */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#111815] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#146B47]" />
              <span>Conversion &amp; Funnel Analytics</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Page Views', val: analyticsCounts.pageViews },
                { label: 'Calculator Runs', val: analyticsCounts.calculatorRuns },
                { label: 'Quote PDFs', val: analyticsCounts.quoteDownloads },
                { label: 'Survey Bookings', val: analyticsCounts.bookingsSubmitted },
                { label: 'Lead Inquiries', val: analyticsCounts.leadsSubmitted },
                { label: 'Paid Deposits', val: analyticsCounts.paymentsCompleted },
              ].map((m) => (
                <div key={m.label} className="p-4 rounded-2xl border border-[#E6EAE8] bg-white">
                  <p className="text-xs text-[#4B5953]">{m.label}</p>
                  <p className="font-mono text-2xl font-semibold text-[#111815] tabular-nums mt-1">
                    {m.val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Leads Management */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#111815]">
              Lead Capture Pipeline ({leads.length})
            </h3>
            <div className="space-y-3">
              {leads.map((l) => (
                <div
                  key={l.leadId}
                  className="bg-white border border-[#E6EAE8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#111815]">
                      {l.name} · <span className="text-[#4B5953] font-normal">{l.phone}</span>
                    </p>
                    <p className="text-xs text-[#4B5953]">
                      {l.locality} · {l.serviceInterest}{' '}
                      {l.monthlyBillPkr ? `· Bill ${formatPkr(l.monthlyBillPkr)}` : ''}
                    </p>
                    {l.message && <p className="text-xs text-[#2A3530]">{l.message}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(['new', 'contacted', 'qualified'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => void updateLeadStatusAdmin(l.leadId, st)}
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${
                          l.status === st
                            ? 'bg-[#146B47] text-white'
                            : 'bg-[#F7F8F7] text-[#4B5953] hover:text-[#111815]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Support Desk */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#111815] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#146B47]" />
              <span>Live Support Inbox ({threads.length})</span>
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-2">
                {threads.map((th) => (
                  <button
                    key={th.chatId}
                    type="button"
                    onClick={() => setSelectedChatId(th.chatId)}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                      selectedChatId === th.chatId
                        ? 'border-[#146B47] bg-[#F1F7F4]'
                        : 'border-[#E6EAE8] bg-white hover:border-[#C5D1CB]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#111815]">{th.userName}</p>
                    <p className="text-xs text-[#4B5953] truncate mt-0.5">{th.lastMessage}</p>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6EAE8] rounded-2xl p-5 flex flex-col h-80">
                {!selectedChatId ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-[#4B5953]">
                    Select a client thread to reply.
                  </div>
                ) : (
                  <>
                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                      {chatMessages.map((m) => (
                        <div
                          key={m.messageId}
                          className={`p-3 rounded-xl text-xs max-w-[85%] ${
                            m.senderRole === 'support'
                              ? 'ml-auto bg-[#146B47] text-white'
                              : 'bg-[#F7F8F7] text-[#111815]'
                          }`}
                        >
                          <p className="font-semibold text-[10px] opacity-80">{m.senderName}</p>
                          <p className="mt-0.5">{m.text}</p>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={handleAdminChatReply}
                      className="pt-3 mt-3 border-t border-[#E6EAE8] flex gap-2"
                    >
                      <input
                        type="text"
                        value={adminReply}
                        onChange={(e) => setAdminReply(e.target.value)}
                        placeholder="Reply as Green Energy Engineering..."
                        className="flex-1 px-3.5 py-2 text-xs border border-[#D4DDD8] rounded-full focus:outline-none focus:border-[#146B47]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#111815] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
