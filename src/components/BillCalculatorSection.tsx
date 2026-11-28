import type { User } from 'firebase/auth';
import { Download, FileText, CreditCard, CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SKARDU_LOCALITIES } from '../data/skarduSolarData';
import { calculateSolarComparison, formatPkr } from '../lib/calculator';
import { logAnalyticsEvent, makeSafeId, saveQuotation, signInWithGoogle } from '../lib/firebase';
import { downloadBillComparisonPdf, downloadQuotationPdf } from '../lib/pdfGenerator';
import type { CalculatorInput, PropertyType, QuotationRecord } from '../types/solar';

interface BillCalculatorSectionProps {
  user: User | null;
  initialMonthlyBill?: number;
  onStartDepositPayment: (quotation: QuotationRecord) => void;
}

const PROPERTY_TABS: Array<{ id: PropertyType; label: string }> = [
  { id: 'residential', label: 'Residential' },
  { id: 'guesthouse', label: 'Guest House' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'agriculture', label: 'Cold Storage / Farm' },
];

export function BillCalculatorSection({
  user,
  initialMonthlyBill = 32000,
  onStartDepositPayment,
}: BillCalculatorSectionProps) {
  const [monthlyBillPkr, setMonthlyBillPkr] = useState(initialMonthlyBill);
  const [propertyType, setPropertyType] = useState<PropertyType>('residential');
  const [backupHours, setBackupHours] = useState(6);
  const [netMetering, setNetMetering] = useState(true);
  const [tariffRatePkr, setTariffRatePkr] = useState(38);

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<string>(SKARDU_LOCALITIES[0]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const input: CalculatorInput = useMemo(
    () => ({
      monthlyBillPkr,
      propertyType,
      backupHours,
      netMetering,
      tariffRatePkr,
    }),
    [monthlyBillPkr, propertyType, backupHours, netMetering, tariffRatePkr]
  );

  const result = useMemo(() => calculateSolarComparison(input), [input]);

  // 10-year comparison chart milestones (Year 1, 3, 5, 7, 10)
  const chartMilestones = useMemo(() => {
    const years = [1, 3, 5, 7, 10];
    return years
      .map((yr) => result.projections.find((p) => p.year === yr))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [result.projections]);

  const maxChartValue = useMemo(() => {
    return Math.max(
      1,
      ...chartMilestones.flatMap((m) => [m.gridCumulativePkr, m.solarCumulativePkr])
    );
  }, [chartMilestones]);

  const persistQuoteIfSignedIn = async (
    status: 'draft' | 'downloaded'
  ): Promise<QuotationRecord | null> => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
    }
    const saved = await saveQuotation(activeUser, {
      customerName: customerName.trim() || activeUser.displayName || 'Skardu Client',
      phone: phone.trim() || '0345-0000000',
      locality,
      propertyType,
      monthlyBillPkr,
      recommendedKw: result.recommendedKw,
      panelsCount: result.panelsCount,
      inverterModel: result.inverterModel,
      batteryKwh: result.batteryKwh,
      estimatedCostPkr: result.totalCostPkr,
      annualSavingsPkr: result.annualSavingsPkr,
      paybackYears: result.paybackYears,
      netMetering,
      status,
    });
    await logAnalyticsEvent(
      activeUser,
      status === 'downloaded' ? 'quote_download' : 'calculator_run',
      'calculator',
      `${result.recommendedKw}kW - ${formatPkr(monthlyBillPkr)}`
    );
    return saved;
  };

  const handleDownloadQuotation = async () => {
    setErrorMsg('');
    setNotice('');
    setBusyAction('quote');
    try {
      const refCode = makeSafeId('GEQ').toUpperCase();
      downloadQuotationPdf({
        quotationRef: refCode,
        customerName: customerName.trim() || user?.displayName || 'Skardu Client',
        phone: phone.trim() || 'Provided at Survey',
        locality,
        input,
        result,
      });

      if (user) {
        await persistQuoteIfSignedIn('downloaded');
        setNotice(`Quotation ${refCode} downloaded and saved to your Client Portal.`);
      } else {
        setNotice(`Quotation ${refCode} downloaded as PDF. Sign in anytime to archive quotes.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate quotation PDF.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadComparison = () => {
    setErrorMsg('');
    setNotice('');
    downloadBillComparisonPdf(
      customerName.trim() || user?.displayName || 'Skardu Client',
      locality,
      input,
      result
    );
    if (user) {
      void logAnalyticsEvent(
        user,
        'calculator_run',
        'calculator',
        `Comparison PDF - ${result.recommendedKw}kW`
      );
    }
    setNotice('Electric vs. Solar Bill Comparison PDF downloaded.');
  };

  const handleSaveAndPayDeposit = async () => {
    setErrorMsg('');
    setNotice('');
    if (customerName.trim().length < 2) {
      setErrorMsg('Enter your name before reserving an online quotation deposit.');
      return;
    }
    if (!/^[+\d\s-]{7,20}$/.test(phone.trim())) {
      setErrorMsg('Enter a valid phone number so our Skardu team can coordinate delivery.');
      return;
    }
    setBusyAction('deposit');
    try {
      const saved = await persistQuoteIfSignedIn('draft');
      if (saved) {
        onStartDepositPayment(saved);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save quotation.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section
      id="bill-calculator"
      className="bg-[#F7F8F7] border-y border-[#E6EAE8] py-16 lg:py-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#146B47]">
              Electric vs. Solar Bill Comparison &amp; Online Quotation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111815]">
              Compare Your Monthly Grid Bill Against Skardu Solar Yield
            </h2>
          </div>
          <p className="text-sm text-[#4B5953] max-w-md leading-relaxed">
            Adjust your current monthly electricity bill, winter backup hours, and net-metering
            preference to calculate exact savings and download an itemized PDF quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Interactive Controls & Client Info */}
          <div className="lg:col-span-5 bg-white border border-[#E6EAE8] rounded-2xl p-6 sm:p-7 space-y-6">
            <div>
              <label className="block text-xs font-medium text-[#4B5953] mb-2">
                Property Category
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F7F8F7] rounded-xl">
                {PROPERTY_TABS.map((tab) => {
                  const active = propertyType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPropertyType(tab.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#111815] shadow-xs'
                          : 'text-[#4B5953] hover:text-[#111815]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="bill-input" className="text-xs font-medium text-[#4B5953]">
                  Current Monthly Electric Bill (PKR)
                </label>
                <span className="font-mono text-sm font-semibold text-[#111815] tabular-nums">
                  {formatPkr(monthlyBillPkr)}
                </span>
              </div>
              <input
                id="bill-range"
                type="range"
                min={5000}
                max={350000}
                step={1000}
                value={Math.min(350000, monthlyBillPkr)}
                onChange={(e) => setMonthlyBillPkr(Number(e.target.value))}
                className="w-full accent-[#146B47] cursor-pointer"
              />
              <div className="flex items-center gap-3">
                <input
                  id="bill-input"
                  type="number"
                  min={3000}
                  max={2000000}
                  value={monthlyBillPkr}
                  onChange={(e) => setMonthlyBillPkr(Number(e.target.value) || 3000)}
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
                <div className="shrink-0 text-xs text-[#4B5953] tabular-nums">
                  ~{result.monthlyUnitsKwh} kWh/mo
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="tariff-input" className="text-xs font-medium text-[#4B5953]">
                    Grid Tariff (PKR/kWh)
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {tariffRatePkr}
                  </span>
                </div>
                <input
                  id="tariff-input"
                  type="number"
                  min={12}
                  max={90}
                  value={tariffRatePkr}
                  onChange={(e) => setTariffRatePkr(Number(e.target.value) || 38)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="backup-range" className="text-xs font-medium text-[#4B5953]">
                    Battery Backup (Hrs)
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {backupHours} hrs
                  </span>
                </div>
                <input
                  id="backup-range"
                  type="range"
                  min={0}
                  max={14}
                  step={2}
                  value={backupHours}
                  onChange={(e) => setBackupHours(Number(e.target.value))}
                  className="w-full accent-[#146B47] mt-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7F8F7] border border-[#E6EAE8]">
              <div>
                <p className="text-xs font-semibold text-[#111815]">
                  Bi-Directional Net Metering
                </p>
                <p className="text-[11px] text-[#4B5953]">
                  Export surplus daytime solar units to grid
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={netMetering}
                onClick={() => setNetMetering((v) => !v)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  netMetering
                    ? 'bg-[#146B47] text-white'
                    : 'bg-white border border-[#D4DDD8] text-[#4B5953]'
                }`}
              >
                {netMetering ? 'Enabled' : 'Off-Grid'}
              </button>
            </div>

            {/* Client Details for Online Quotation PDF */}
            <div className="pt-4 border-t border-[#E6EAE8] space-y-3">
              <p className="text-xs font-semibold text-[#111815]">
                Quotation Recipient Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
                />
              </div>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DDD8] rounded-xl focus:outline-none focus:border-[#146B47]"
              >
                {SKARDU_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right Panel: Real-Time Comparison Dashboard + Chart + Downloads */}
          <div className="lg:col-span-7 space-y-6">
            {/* Monthly Bill Comparison Highlight */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E6EAE8] rounded-2xl p-5">
                <p className="text-xs text-[#4B5953]">Current Grid Bill / Mo</p>
                <p className="font-mono text-2xl font-semibold text-[#111815] tabular-nums mt-1.5">
                  {formatPkr(result.monthlyGridBillPkr)}
                </p>
                <p className="text-[11px] text-[#4B5953] mt-1">Without solar offset</p>
              </div>

              <div className="bg-[#0D1F18] text-white rounded-2xl p-5">
                <p className="text-xs text-[#B6D4C5]">Solar Net Bill / Mo</p>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-1.5">
                  {formatPkr(result.monthlySolarNetBillPkr)}
                </p>
                <p className="text-[11px] text-[#9FE0BE] mt-1 tabular-nums">
                  Saves {formatPkr(result.monthlySavingsPkr)} every month
                </p>
              </div>

              <div className="bg-white border border-[#E6EAE8] rounded-2xl p-5">
                <p className="text-xs text-[#4B5953]">Recommended System</p>
                <p className="font-mono text-2xl font-semibold text-[#146B47] tabular-nums mt-1.5">
                  {result.recommendedKw} kWp
                </p>
                <p className="text-[11px] text-[#4B5953] mt-1 tabular-nums">
                  Payback in ~{result.paybackYears} years
                </p>
              </div>
            </div>

            {/* 10-Year Cumulative Cost Visual Comparison Chart */}
            <div className="bg-white border border-[#E6EAE8] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#111815]">
                    Cumulative Electricity Spend: Grid vs. Green Energy Solar
                  </h3>
                  <p className="text-xs text-[#4B5953]">
                    Includes 8.5% annual utility tariff escalation over 10 years
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#4B5953]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#D4DDD8] inline-block" />
                    Grid-Only Cost
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#146B47] inline-block" />
                    Solar Total Cost
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3 sm:gap-5 pt-4 items-end h-52 border-b border-[#E6EAE8] pb-3">
                {chartMilestones.map((m) => {
                  const gridH = Math.max(10, Math.round((m.gridCumulativePkr / maxChartValue) * 148));
                  const solarH = Math.max(10, Math.round((m.solarCumulativePkr / maxChartValue) * 148));
                  return (
                    <div key={m.year} className="flex flex-col items-center gap-2">
                      <div className="flex items-end gap-1.5 h-40">
                        <div
                          title={`Year ${m.year} Grid: ${formatPkr(m.gridCumulativePkr)}`}
                          style={{ height: `${gridH}px` }}
                          className="w-4 sm:w-6 rounded-t-md bg-[#D4DDD8] transition-all duration-200"
                        />
                        <div
                          title={`Year ${m.year} Solar: ${formatPkr(m.solarCumulativePkr)}`}
                          style={{ height: `${solarH}px` }}
                          className="w-4 sm:w-6 rounded-t-md bg-[#146B47] transition-all duration-200"
                        />
                      </div>
                      <span className="text-xs font-medium text-[#111815] tabular-nums">
                        Yr {m.year}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 text-xs">
                <div>
                  <span className="text-[#4B5953] block">Bifacial Panels</span>
                  <span className="font-mono font-semibold text-[#111815] tabular-nums">
                    {result.panelsCount} × {result.panelWattage}W
                  </span>
                </div>
                <div>
                  <span className="text-[#4B5953] block">LiFePO4 Storage</span>
                  <span className="font-mono font-semibold text-[#111815] tabular-nums">
                    {result.batteryKwh} kWh
                  </span>
                </div>
                <div>
                  <span className="text-[#4B5953] block">Turnkey Quote</span>
                  <span className="font-mono font-semibold text-[#111815] tabular-nums">
                    {formatPkr(result.totalCostPkr)}
                  </span>
                </div>
                <div>
                  <span className="text-[#4B5953] block">25-Yr Net Benefit</span>
                  <span className="font-mono font-semibold text-[#146B47] tabular-nums">
                    {formatPkr(result.twentyFiveYearSavingsPkr)}
                  </span>
                </div>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {errorMsg}
              </p>
            )}
            {notice && (
              <p className="text-xs font-medium text-[#146B47] bg-[#E8F5EE] border border-[#B8DEC9] rounded-xl px-4 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{notice}</span>
              </p>
            )}

            {/* Download & Payment CTA Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleDownloadQuotation}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#111815] text-white text-sm font-medium hover:bg-[#146B47] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>
                  {busyAction === 'quote' ? 'Generating PDF...' : 'Download Online Quotation'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadComparison}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#D4DDD8] text-[#111815] text-sm font-medium hover:border-[#111815] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download Bill Comparison</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleSaveAndPayDeposit}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#146B47] text-white text-sm font-medium hover:bg-[#0F5437] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {busyAction === 'deposit' ? 'Saving Quote...' : 'Save & Pay 10% Deposit'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
