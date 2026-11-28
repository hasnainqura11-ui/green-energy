import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { TESTIMONIALS } from '../data/skarduSolarData';
import { formatPkr } from '../lib/calculator';

export function TestimonialsCarousel() {
  const [startIndex, setStartIndex] = useState(0);

  const visibleItems = [0, 1, 2, 3].map(
    (offset) => TESTIMONIALS[(startIndex + offset) % TESTIMONIALS.length]
  );

  const rotations = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

  return (
    <section className="py-16 lg:py-24 overflow-hidden">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111815]">
            The Words of Our Clients!
          </h2>
          <p className="text-sm text-[#4B5953] leading-relaxed">
            From family homes in Hussainabad to eco-resorts in Upper Kachura and cold storage
            facilities in Shigar, Gilgit-Baltistan clients share their measured savings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch py-2">
          {visibleItems.map((item, idx) => (
            <article
              key={`${item.id}-${startIndex}`}
              className={`bg-white border border-[#E6EAE8] rounded-2xl p-6 flex flex-col justify-between transition-transform duration-200 hover:rotate-0 ${rotations[idx % rotations.length]}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#4B5953]">
                  <span className="font-medium text-[#111815]">{item.locality}</span>
                  <span className="font-mono text-[11px] text-[#146B47] tabular-nums">
                    -{Math.round(((item.beforeBillPkr - item.afterBillPkr) / item.beforeBillPkr) * 100)}% bill
                  </span>
                </div>
                <p className="text-sm text-[#2A3530] leading-relaxed">{item.quote}</p>
              </div>

              <div className="pt-5 mt-5 border-t border-[#E6EAE8] space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#4B5953] tabular-nums">
                  <span>Before: {formatPkr(item.beforeBillPkr)}</span>
                  <span className="text-[#146B47] font-semibold">
                    After: {formatPkr(item.afterBillPkr)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#0D1F18] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111815] truncate">{item.name}</p>
                    <p className="text-xs text-[#4B5953] truncate">{item.role}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous testimonials"
            onClick={() =>
              setStartIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
            }
            className="w-10 h-10 rounded-full border border-[#D4DDD8] flex items-center justify-center text-[#111815] hover:bg-[#F7F8F7] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next testimonials"
            onClick={() => setStartIndex((prev) => (prev + 1) % TESTIMONIALS.length)}
            className="w-10 h-10 rounded-full border border-[#D4DDD8] flex items-center justify-center text-[#111815] hover:bg-[#F7F8F7] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
