import type { User } from 'firebase/auth';
import { BillCalculatorSection } from '../components/BillCalculatorSection';
import type { QuotationRecord } from '../types/solar';

interface CalculatorPageProps {
  user: User | null;
  initialMonthlyBill?: number;
  onStartDepositPayment: (quotation: QuotationRecord) => void;
}

export function CalculatorPage({
  user,
  initialMonthlyBill,
  onStartDepositPayment,
}: CalculatorPageProps) {
  return (
    <div className="space-y-0">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <p className="text-xs font-semibold text-[#146B47]">
          Skardu Solar Financial &amp; Technical Estimator
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111815] mt-2">
          Electric vs. Solar Bill Calculator &amp; Online Quotation
        </h1>
        <p className="text-sm sm:text-base text-[#4B5953] mt-3 max-w-2xl leading-relaxed">
          Calibrated for Gilgit-Baltistan irradiance (~5.2 peak sun hours/day) and local snow-load
          structural requirements. Download your quotation or bill comparison PDF instantaneously.
        </p>
      </div>

      <BillCalculatorSection
        user={user}
        initialMonthlyBill={initialMonthlyBill}
        onStartDepositPayment={onStartDepositPayment}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-display text-xl font-semibold text-[#111815] mb-5">
          Sizing Methodology &amp; Skardu Tariff Assumptions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#4B5953]">
          <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-2">
            <h3 className="font-display font-semibold text-[#111815]">
              01. High-Altitude Irradiance
            </h3>
            <p className="leading-relaxed">
              Skardu sits at ~2,228m elevation where cooler ambient temperatures increase panel
              voltage efficiency. Calculations apply a conservative 130–135 kWh/kWp monthly average
              to account for winter snow reflection and cloud days.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-2">
            <h3 className="font-display font-semibold text-[#111815]">
              02. Sub-Zero Battery Reserve
            </h3>
            <p className="leading-relaxed">
              Battery autonomy sizing uses 5.12kWh modular LiFePO4 packs with low-temperature BMS
              protection, preserving 80% usable depth of discharge across 6,000+ charge cycles.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-2">
            <h3 className="font-display font-semibold text-[#111815]">
              03. Tariff Escalation Model
            </h3>
            <p className="leading-relaxed">
              Cumulative 10-year and 25-year projections factor in an 8.5% annual grid electricity
              tariff increase versus fixed solar hardware investment plus routine year-12 battery
              maintenance reserve.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
