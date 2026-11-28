import type { User } from 'firebase/auth';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { SKARDU_LOCALITIES } from '../data/skarduSolarData';
import { createLeadInquiry, logAnalyticsEvent, signInWithGoogle } from '../lib/firebase';

interface LeadCaptureSectionProps {
  user: User | null;
}

const SERVICE_OPTIONS = [
  'Complete Residential Hybrid Solar',
  'Guest House / Hotel Solar Microgrid',
  'Hybrid Inverter & DC Converter Supply',
  'Commercial / Cold Storage Solar Array',
  'Net-Metering & Technical Audit',
];

export function LeadCaptureSection({ user }: LeadCaptureSectionProps) {
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [locality, setLocality] = useState<string>(SKARDU_LOCALITIES[0]);
  const [monthlyBillPkr, setMonthlyBillPkr] = useState<string>('35000');
  const [serviceInterest, setServiceInterest] = useState<string>(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittedRef('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{7,20}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }
      const created = await createLeadInquiry(activeUser, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || activeUser.email || undefined,
        locality,
        monthlyBillPkr: Number(monthlyBillPkr) || 0,
        serviceInterest,
        message: message.trim(),
      });
      await logAnalyticsEvent(
        activeUser,
        'lead_submit',
        'home',
        `${locality} - ${serviceInterest}`
      );
      setSubmittedRef(created.leadId);
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="lead-capture" className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="bg-[#0D1F18] text-white rounded-3xl p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-semibold tracking-wide text-[#9FE0BE]">
            Direct Skardu Solar Engineering Desk
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-white">
            Request a Custom Engineering Proposal
          </h2>
          <p className="text-sm sm:text-base text-[#C6E0D4] leading-relaxed">
            Share your Skardu locality, monthly electricity bill, or inverter/converter hardware
            requirements. Our local engineering desk responds within 2 business hours.
          </p>

          <div className="pt-4 border-t border-white/15 grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-[#9FE0BE] font-mono text-xl font-semibold tabular-nums">180+</p>
              <p className="text-xs text-[#C6E0D4] mt-1">Installations across Skardu &amp; GB</p>
            </div>
            <div>
              <p className="text-[#9FE0BE] font-mono text-xl font-semibold tabular-nums">25 Yr</p>
              <p className="text-xs text-[#C6E0D4] mt-1">Tier-1 panel output warranty</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white text-[#111815] rounded-2xl p-6 sm:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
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
                placeholder="0345-XXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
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
            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-1">
                Avg. Monthly Bill (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={monthlyBillPkr}
                onChange={(e) => setMonthlyBillPkr(e.target.value)}
                placeholder="35000"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-1">
                Service / Equipment Needed
              </label>
              <select
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4B5953] mb-1">
              Project Notes (Optional)
            </label>
            <textarea
              rows={2}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your roof space, converter/inverter needs, or winter heating load..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}
          {submittedRef && (
            <p className="text-xs text-[#146B47] bg-[#E8F5EE] border border-[#B8DEC9] rounded-lg px-3 py-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Inquiry logged ({submittedRef}). Our Skardu solar specialist will contact you soon.
              </span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <span className="text-xs text-[#4B5953]">
              {user ? `Signed in as ${user.email}` : 'Includes 1-click Google verification on submit'}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#111815] text-white text-sm font-medium hover:bg-[#146B47] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Submitting...' : 'Request Proposal'}</span>
              <span className="w-7 h-7 rounded-full bg-white text-[#111815] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
