import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { formatPkr } from '../lib/calculator';
import type { SolarPackage } from '../types/solar';
import { ResilientImage } from './ResilientImage';

interface PackageDetailModalProps {
  pkg: SolarPackage | null;
  onClose: () => void;
  onCalculateSystem: (pkg: SolarPackage) => void;
  onBookSurvey: () => void;
}

export function PackageDetailModal({
  pkg,
  onClose,
  onCalculateSystem,
  onBookSurvey,
}: PackageDetailModalProps) {
  if (!pkg) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${pkg.name} Specifications`}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E6EAE8] rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl">
        <div className="relative h-56 bg-[#0D1F18]">
          <ResilientImage
            src={pkg.image}
            alt={pkg.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specifications"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#111815] flex items-center justify-center hover:bg-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#9FE0BE] font-medium">{pkg.capacityKw} kWp Package</p>
              <h3 className="font-display text-2xl font-semibold">{pkg.name}</h3>
            </div>
            <p className="font-mono text-lg font-semibold tabular-nums">
              {formatPkr(pkg.pricePkr)}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F7F8F7] border border-[#E6EAE8]">
              <span className="text-[#4B5953] block">Solar Array</span>
              <span className="font-semibold text-[#111815] mt-0.5 block">{pkg.panelsSpec}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F8F7] border border-[#E6EAE8]">
              <span className="text-[#4B5953] block">Inverter / MPPT</span>
              <span className="font-semibold text-[#111815] mt-0.5 block">{pkg.inverterSpec}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F8F7] border border-[#E6EAE8]">
              <span className="text-[#4B5953] block">Battery Bank</span>
              <span className="font-semibold text-[#111815] mt-0.5 block">{pkg.batterySpec}</span>
            </div>
          </div>

          <ul className="space-y-2">
            {pkg.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-[#4B5953]">
                <CheckCircle2 className="w-4 h-4 text-[#146B47] shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E6EAE8]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onCalculateSystem(pkg);
              }}
              className="px-4 py-2.5 rounded-full border border-[#D4DDD8] text-xs font-medium text-[#111815] hover:border-[#111815] cursor-pointer"
            >
              Simulate in Bill Calculator
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookSurvey();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
            >
              <span>Book Site Survey</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
