import type { User } from 'firebase/auth';
import { ArrowUpRight, CalendarCheck, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SKARDU_LOCALITIES, SOLAR_PACKAGES } from '../data/skarduSolarData';
import { createSurveyBooking, logAnalyticsEvent, signInWithGoogle, subscribeAvailability } from '../lib/firebase';
import type { SolarPackage } from '../types/solar';
import { ResilientImage } from './ResilientImage';

interface BookingCalendarSectionProps {
  user: User | null;
  onInspectPackage: (pkg: SolarPackage) => void;
  onBookingCreated?: () => void;
}

const TIME_SLOTS: Array<'09:30 AM' | '11:30 AM' | '02:00 PM' | '04:00 PM'> = [
  '09:30 AM',
  '11:30 AM',
  '02:00 PM',
  '04:00 PM',
];

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingCalendarSection({
  user,
  onInspectPackage,
  onBookingCreated,
}: BookingCalendarSectionProps) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState(() => {
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 2);
    return toDateKey(tomorrow);
  });
  const [selectedSlot, setSelectedSlot] = useState<'09:30 AM' | '11:30 AM' | '02:00 PM' | '04:00 PM'>('11:30 AM');
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, string[]>>({});
  const [pkgIndex, setPkgIndex] = useState(0);

  // Form states
  const [showBookingDrawer, setShowBookingDrawer] = useState(false);
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<string>(SKARDU_LOCALITIES[0]);
  const [systemSizeKw, setSystemSizeKw] = useState<number>(5);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  useEffect(() => {
    const unsub = subscribeAvailability(setAvailabilityMap);
    return () => unsub();
  }, []);

  const visiblePackages = useMemo(() => {
    const rotated = [
      ...SOLAR_PACKAGES.slice(pkgIndex),
      ...SOLAR_PACKAGES.slice(0, pkgIndex),
    ];
    return rotated.slice(0, 3);
  }, [pkgIndex]);

  const monthCells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; dateKey: string; isPast: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, dateKey: `empty-${i}`, isPast: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      cells.push({
        day: d,
        dateKey: toDateKey(cellDate),
        isPast: cellDate < today,
      });
    }
    return cells;
  }, [viewDate, today]);

  const bookedSlotsForSelected = availabilityMap[selectedDateKey] ?? [];

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[+\d\s-]{7,20}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid Pakistan phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }
      await createSurveyBooking(activeUser, {
        customerName: customerName.trim(),
        phone: phone.trim(),
        locality,
        systemSizeKw,
        preferredDate: selectedDateKey,
        timeSlot: selectedSlot,
        notes: notes.trim(),
      });
      await logAnalyticsEvent(activeUser, 'booking_submit', 'home', `${systemSizeKw}kW - ${selectedDateKey}`);
      setSuccessMsg(
        `Survey confirmed for ${selectedDateKey} at ${selectedSlot} in ${locality}.`
      );
      setNotes('');
      onBookingCreated?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking-calendar"
      className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: 3 System Cards + Editorial Heading + CTA (Matches Reference) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {visiblePackages.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => onInspectPackage(pkg)}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onInspectPackage(pkg);
                  }
                }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0D1F18] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#146B47]"
              >
                <ResilientImage
                  src={pkg.image}
                  alt={`${pkg.name} solar system in Skardu`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#111815] text-[11px] font-medium">
                  Detail
                </span>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="font-display text-sm font-semibold leading-tight">
                    {pkg.shortLabel}
                  </p>
                  <p className="text-[11px] text-white/80 tabular-nums mt-0.5">
                    PKR {pkg.pricePkr.toLocaleString('en-PK')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3 max-w-lg">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111815] leading-[1.12]">
                Choose the Best Solar System for Your Property!
              </h2>
              <p className="text-sm sm:text-base text-[#4B5953] leading-relaxed">
                Select a Skardu-engineered hybrid or net-metering package, or reserve a free site
                roof &amp; load audit on our live engineering calendar.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous solar systems"
                onClick={() =>
                  setPkgIndex((prev) => (prev - 1 + SOLAR_PACKAGES.length) % SOLAR_PACKAGES.length)
                }
                className="w-10 h-10 rounded-full border border-[#D4DDD8] flex items-center justify-center text-[#111815] hover:bg-[#F7F8F7] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next solar systems"
                onClick={() => setPkgIndex((prev) => (prev + 1) % SOLAR_PACKAGES.length)}
                className="w-10 h-10 rounded-full border border-[#D4DDD8] flex items-center justify-center text-[#111815] hover:bg-[#F7F8F7] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowBookingDrawer((prev) => !prev)}
              className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#111815] text-white text-sm font-medium hover:bg-[#146B47] transition-colors duration-150 cursor-pointer"
            >
              <span>{showBookingDrawer ? 'Hide Survey Form' : 'Book Site Survey'}</span>
              <span className="w-7 h-7 rounded-full bg-white text-[#111815] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
            <span className="text-xs text-[#4B5953]">
              Selected Date: <strong className="text-[#111815] tabular-nums">{selectedDateKey}</strong> ·{' '}
              <strong className="text-[#111815]">{selectedSlot}</strong>
            </span>
          </div>

          {showBookingDrawer && (
            <form
              onSubmit={handleSubmitBooking}
              className="p-6 rounded-2xl border border-[#E6EAE8] bg-[#F7F8F7] space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-semibold text-[#111815]">
                  Reserve Skardu Engineering Survey
                </h3>
                <span className="text-xs text-[#146B47] font-medium tabular-nums">
                  {selectedDateKey} · {selectedSlot}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4B5953] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tariq Hussain"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B5953] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0345-5123456"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B5953] mb-1">
                    Skardu / GB Locality
                  </label>
                  <select
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                  >
                    {SKARDU_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B5953] mb-1">
                    Target System Capacity (kW)
                  </label>
                  <select
                    value={systemSizeKw}
                    onChange={(e) => setSystemSizeKw(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                  >
                    <option value={3}>3 kW Hybrid Essentials</option>
                    <option value={5}>5 kW Skardu Pro</option>
                    <option value={10}>10 kW Commercial / Guest House</option>
                    <option value={20}>20 kW Microgrid / Cold Storage</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4B5953] mb-1">
                  Roof Type &amp; Load Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                  placeholder="Pitched CGI roof, concrete slab, water pump, or heater load details"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}
              {successMsg && (
                <p className="text-xs font-medium text-[#146B47] bg-[#E8F5EE] border border-[#B8DEC9] rounded-lg px-3 py-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="text-xs text-[#4B5953]">
                  {user
                    ? `Booking as ${user.email}`
                    : 'Submitting will prompt quick Google Sign-In to secure your booking.'}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#146B47] text-white text-sm font-medium hover:bg-[#0F5437] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{submitting ? 'Confirming...' : 'Confirm Survey Slot'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Interactive Availability Calendar Card (Matches Reference) */}
        <div className="lg:col-span-5 space-y-5">
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[#111815] leading-snug lg:text-right">
            Check Site Survey Availability On This Calendar
          </h3>

          <div className="bg-white border border-[#E6EAE8] rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                className="w-8 h-8 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center text-[#111815] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-display text-sm font-semibold text-[#111815]">
                {viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                className="w-8 h-8 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center text-[#111815] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#7A8781] mb-2">
              {WEEKDAYS.map((w, idx) => (
                <div key={`${w}-${idx}`} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {monthCells.map((cell) => {
                if (!cell.day) {
                  return <div key={cell.dateKey} className="h-9" />;
                }
                const bookedCount = (availabilityMap[cell.dateKey] ?? []).length;
                const isSelected = cell.dateKey === selectedDateKey;
                const isFull = bookedCount >= 4;
                const isLimited = bookedCount > 0 && bookedCount < 4;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    disabled={cell.isPast || isFull}
                    onClick={() => {
                      setSelectedDateKey(cell.dateKey);
                      setShowBookingDrawer(true);
                    }}
                    className={`h-9 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      cell.isPast
                        ? 'text-[#C2CBC7] cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#146B47] text-white font-semibold'
                        : isFull
                        ? 'bg-red-50 text-red-700 line-through cursor-not-allowed'
                        : isLimited
                        ? 'bg-[#E8F5EE] text-[#146B47] hover:bg-[#D5ECDF] cursor-pointer'
                        : 'text-[#111815] hover:bg-[#F2F4F3] cursor-pointer'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Accessible Legend (No hue-only) */}
            <div className="mt-5 pt-4 border-t border-[#E6EAE8] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#4B5953]">
              <span>Available: Open</span>
              <span className="text-[#146B47] font-medium">Green: Slots Filling</span>
              <span className="text-red-700">Crossed: Full</span>
            </div>

            {/* Time Slot Selector */}
            <div className="mt-4 pt-4 border-t border-[#E6EAE8]">
              <p className="text-xs font-medium text-[#4B5953] mb-2.5">
                Time Slots for {selectedDateKey}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const taken = bookedSlotsForSelected.includes(slot);
                  const active = selectedSlot === slot && !taken;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setShowBookingDrawer(true);
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-medium tabular-nums border transition-colors ${
                        taken
                          ? 'bg-[#F7F8F7] border-[#E6EAE8] text-[#9BA6A1] line-through cursor-not-allowed'
                          : active
                          ? 'bg-[#111815] border-[#111815] text-white cursor-pointer'
                          : 'bg-white border-[#D4DDD8] text-[#111815] hover:border-[#146B47] cursor-pointer'
                      }`}
                    >
                      {slot} {taken ? '(Booked)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
