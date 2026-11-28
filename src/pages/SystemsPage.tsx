import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { SOLAR_GLOSSARY, SOLAR_PACKAGES } from '../data/skarduSolarData';
import { formatPkr } from '../lib/calculator';
import type { SolarPackage } from '../types/solar';

interface SystemsPageProps {
  onSimulatePackage: (pkg: SolarPackage) => void;
  onBookSurvey: () => void;
  onPayPackageDeposit: (pkg: SolarPackage) => void;
}

export function SystemsPage({
  onSimulatePackage,
  onBookSurvey,
  onPayPackageDeposit,
}: SystemsPageProps) {
  const [filter, setFilter] = useState<'all' | 'hybrid' | 'offgrid'>('all');

  const filtered = SOLAR_PACKAGES.filter((p) =>
    filter === 'all' ? true : p.category === filter
  );

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6EAE8] pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-[#146B47]">
            Turnkey Solar Packages · Skardu &amp; Gilgit-Baltistan
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111815]">
            Engineered Solar Systems for Mountain Climates
          </h1>
          <p className="text-sm sm:text-base text-[#4B5953] leading-relaxed">
            Every system includes N-Type TOPCon bifacial panels, snow-load galvanized framing,
            MPPT hybrid inverter architecture, and Type-2 AC/DC surge protection.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F7F8F7] rounded-xl shrink-0">
          {[
            { id: 'all', label: 'All Packages' },
            { id: 'hybrid', label: 'Hybrid' },
            { id: 'offgrid', label: 'Off-Grid' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#111815] shadow-xs'
                  : 'text-[#4B5953] hover:text-[#111815]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filtered.map((pkg) => (
          <article
            key={pkg.id}
            className="bg-white border border-[#E6EAE8] rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-64 bg-[#0D1F18]">
                <ResilientImage
                  src={pkg.image}
                  alt={pkg.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 text-white flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#9FE0BE]">
                      {pkg.capacityKw} kWp · {pkg.monthlyUnitsKwh} kWh/mo avg
                    </p>
                    <h2 className="font-display text-2xl font-semibold mt-0.5">{pkg.name}</h2>
                  </div>
                  <p className="font-mono text-lg font-semibold tabular-nums">
                    {formatPkr(pkg.pricePkr)}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Panels</span>
                    <span className="font-semibold text-[#111815] mt-0.5 block">
                      {pkg.panelsSpec}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Inverter</span>
                    <span className="font-semibold text-[#111815] mt-0.5 block">
                      {pkg.inverterSpec}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Storage</span>
                    <span className="font-semibold text-[#111815] mt-0.5 block">
                      {pkg.batterySpec}
                    </span>
                  </div>
                </div>

                <ul className="space-y-2">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-[#4B5953]">
                      <CheckCircle2 className="w-4 h-4 text-[#146B47] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E6EAE8] bg-[#F7F8F7] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onSimulatePackage(pkg)}
                className="text-xs font-medium text-[#111815] underline underline-offset-4 hover:text-[#146B47] cursor-pointer"
              >
                Compare Bill Savings
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onBookSurvey}
                  className="px-4 py-2 rounded-full border border-[#D4DDD8] bg-white text-xs font-medium text-[#111815] hover:border-[#111815] cursor-pointer"
                >
                  Book Survey
                </button>
                <button
                  type="button"
                  onClick={() => onPayPackageDeposit(pkg)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
                >
                  <span>Reserve (10%)</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Solar Industry Terminology & Engineering Glossary */}
      <section className="pt-8 border-t border-[#E6EAE8] space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111815]">
            Solar Engineering &amp; Business Glossary
          </h2>
          <p className="text-sm text-[#4B5953]">
            Understand the technical standards behind every Green Energy Skardu quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SOLAR_GLOSSARY.map((item, idx) => (
            <div
              key={item.term}
              className="p-5 rounded-2xl border border-[#E6EAE8] bg-white space-y-2"
            >
              <p className="font-mono text-xs text-[#146B47] tabular-nums">0{idx + 1}.</p>
              <h3 className="font-display text-base font-semibold text-[#111815]">{item.term}</h3>
              <p className="text-sm text-[#4B5953] leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
