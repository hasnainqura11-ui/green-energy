import type { User } from 'firebase/auth';
import { CheckCircle2, CreditCard, Download, Lock, X } from 'lucide-react';
import { useState } from 'react';
import { formatPkr } from '../lib/calculator';
import { logAnalyticsEvent, recordPaymentAndUpdateQuotation, signInWithGoogle } from '../lib/firebase';
import { downloadPaymentReceiptPdf } from '../lib/pdfGenerator';
import type { PaymentMethod, PaymentRecord } from '../types/solar';

interface PaymentModalProps {
  open: boolean;
  user: User | null;
  amountPkr: number;
  title: string;
  quotationId?: string;
  bookingId?: string;
  onClose: () => void;
  onSuccess?: (payment: PaymentRecord) => void;
}

const METHODS: Array<{ id: PaymentMethod; label: string; detail: string }> = [
  { id: 'jazzcash', label: 'JazzCash Mobile Wallet', detail: 'Instant mobile account verification' },
  { id: 'easypaisa', label: 'Easypaisa Wallet', detail: 'Telenor / Easypaisa merchant pay' },
  { id: 'bank_ibft', label: 'Bank Transfer / IBFT', detail: 'HBL · Meezan · KCBL Skardu' },
  { id: 'card', label: 'Debit / Credit Card', detail: 'Visa / Mastercard 3DS Gateway' },
];

export function PaymentModal({
  open,
  user,
  amountPkr,
  title,
  quotationId,
  bookingId,
  onClose,
  onSuccess,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('jazzcash');
  const [accountRef, setAccountRef] = useState('');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedPayment, setCompletedPayment] = useState<PaymentRecord | null>(null);
  const [sandboxNotice, setSandboxNotice] = useState(false);

  if (!open) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (accountRef.trim().length < 4) {
      setErrorMsg('Please enter your mobile wallet number, IBFT reference, or last 4 card digits.');
      return;
    }

    setProcessing(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }

      const intentRes = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountPkr,
          method,
          customerEmail: activeUser.email || '',
          description: title,
        }),
      });
      if (!intentRes.ok) {
        throw new Error('Could not initialize payment intent.');
      }
      const intentData = (await intentRes.json()) as {
        intentId: string;
        referenceCode: string;
        signature: string;
        sandboxMode?: boolean;
      };
      setSandboxNotice(Boolean(intentData.sandboxMode));

      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intentId: intentData.intentId,
          signature: intentData.signature,
        }),
      });
      if (!confirmRes.ok) {
        throw new Error('Payment gateway verification failed.');
      }

      const saved = await recordPaymentAndUpdateQuotation(activeUser, {
        amountPkr,
        method,
        referenceCode: intentData.referenceCode,
        quotationId,
        bookingId,
      });

      await logAnalyticsEvent(
        activeUser,
        'payment_complete',
        'checkout',
        `${method} - ${formatPkr(amountPkr)}`
      );

      setCompletedPayment(saved);
      onSuccess?.(saved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment failed. Please retry.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secure Payment Checkout"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E6EAE8] rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#146B47]">Green Energy Skardu Checkout</p>
            <h3 className="font-display text-xl font-semibold text-[#111815] mt-0.5">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment window"
            className="w-9 h-9 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center text-[#4B5953] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completedPayment ? (
          <div className="space-y-5 py-2">
            <div className="p-4 rounded-xl bg-[#E8F5EE] border border-[#B8DEC9] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#146B47] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#111815]">
                  Deposit Verified &amp; Recorded
                </p>
                <p className="text-xs text-[#4B5953] mt-1 tabular-nums">
                  Reference: <strong>{completedPayment.referenceCode}</strong> ·{' '}
                  {formatPkr(completedPayment.amountPkr)}
                </p>
                {sandboxNotice && (
                  <p className="text-[11px] text-[#4B5953] mt-1">
                    Processed in sandbox verification mode. Live merchant keys can be attached in
                    server environment variables.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  downloadPaymentReceiptPdf(
                    completedPayment,
                    user?.displayName || 'Skardu Client',
                    user?.email || ''
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Receipt PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full border border-[#D4DDD8] text-xs font-medium text-[#111815] hover:bg-[#F7F8F7] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-5">
            <div className="p-4 rounded-xl bg-[#F7F8F7] border border-[#E6EAE8] flex items-center justify-between">
              <span className="text-xs font-medium text-[#4B5953]">Payable Deposit Amount</span>
              <span className="font-mono text-lg font-semibold text-[#111815] tabular-nums">
                {formatPkr(amountPkr)}
              </span>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#4B5953]">
                Select Payment Method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {METHODS.map((m) => {
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#146B47] bg-[#F1F7F4]'
                          : 'border-[#E6EAE8] bg-white hover:border-[#C5D1CB]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#111815]">{m.label}</p>
                      <p className="text-[11px] text-[#4B5953] mt-0.5">{m.detail}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-1.5">
                {method === 'card'
                  ? 'Cardholder Name / Last 4 Digits (Sandbox)'
                  : method === 'bank_ibft'
                  ? 'Sender Bank & IBFT Account Reference'
                  : 'Mobile Wallet Number (03XX-XXXXXXX)'}
              </label>
              <input
                type="text"
                required
                value={accountRef}
                onChange={(e) => setAccountRef(e.target.value)}
                placeholder={
                  method === 'card'
                    ? 'e.g. Tariq Hussain · 4242'
                    : method === 'bank_ibft'
                    ? 'e.g. HBL Skardu · 884120'
                    : 'e.g. 0345-5123456'
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#4B5953]">
                <Lock className="w-3.5 h-3.5 text-[#146B47]" />
                <span>HMAC-signed server verification</span>
              </span>
              <button
                type="submit"
                disabled={processing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#146B47] text-white text-sm font-medium hover:bg-[#0F5437] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>{processing ? 'Verifying...' : `Pay ${formatPkr(amountPkr)}`}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
