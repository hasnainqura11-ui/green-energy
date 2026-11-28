import type { User } from 'firebase/auth';
import { ArrowUpRight } from 'lucide-react';
import { BillCalculatorSection } from '../components/BillCalculatorSection';
import { BookingCalendarSection } from '../components/BookingCalendarSection';
import { LeadCaptureSection } from '../components/LeadCaptureSection';
import { ResilientImage } from '../components/ResilientImage';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { IMAGES, SKARDU_PROJECTS, SOLAR_EQUIPMENT } from '../data/skarduSolarData';
import { formatPkr } from '../lib/calculator';
import type { PageRoute, QuotationRecord, SolarPackage } from '../types/solar';

interface HomePageProps {
  user: User | null;
  onNavigate: (route: PageRoute) => void;
  onInspectPackage: (pkg: SolarPackage) => void;
  onStartDepositPayment: (quotation: QuotationRecord) => void;
  onScrollToBooking: () => void;
}

const STAGGERED_EQUIPMENT = [
  {
    id: 'eq-hybrid-inverter',
    title: 'Hybrid Inverters',
    image: IMAGES.inverterRoom,
    offsetClass: 'lg:mt-8 lg:h-[320px]',
  },
  {
    id: 'eq-mppt-converter',
    title: 'MPPT Converters',
    image: IMAGES.converterHardware,
    offsetClass: 'lg:mt-4 lg:h-[360px]',
  },
  {
    id: 'eq-lifepo4-battery',
    title: 'LiFePO4 Storage',
    image: IMAGES.rooftopSystem,
    offsetClass: 'lg:mt-0 lg:h-[410px]',
  },
  {
    id: 'eq-bifacial-panel',
    title: 'Bifacial Panels',
    image: IMAGES.valleyMicrogrid,
    offsetClass: 'lg:mt-4 lg:h-[360px]',
  },
  {
    id: 'eq-surge-tools',
    title: 'Smart Meters & Tools',
    image: IMAGES.installationDetail,
    offsetClass: 'lg:mt-8 lg:h-[320px]',
  },
];

export function HomePage({
  user,
  onNavigate,
  onInspectPackage,
  onStartDepositPayment,
  onScrollToBooking,
}: HomePageProps) {
  return (
    <div>
      {/* 1. Editorial Hero Section (Modeled on Uploaded Design Reference) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#0D1F18] min-h-[540px] lg:min-h-[620px] flex flex-col justify-between p-7 sm:p-10 lg:p-14">
          <ResilientImage
            src={IMAGES.heroResidence}
            alt="Modern Skardu residence powered by monocrystalline solar panels beneath Karakoram peaks"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/45 to-black/30" />

          {/* Top Row inside Hero: Location Marker + Top-Right Value Prop */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="text-xs font-medium text-white/85 tracking-wide">
              Skardu, Gilgit-Baltistan · Solar Installations &amp; Converters
            </div>
            <p className="text-sm sm:text-base text-white/95 max-w-xs sm:text-right leading-relaxed">
              Get ready for energy independence. Reserve your Skardu site survey and switch to
              year-round solar resilience.
            </p>
          </div>

          {/* Bottom Row inside Hero: Bold Headline + Signature Circular Callout Diagram */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pt-14">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold text-white leading-[1.06] tracking-tight max-w-xl">
                Power Your Skardu Home Today!
              </h1>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#bill-calculator"
                  className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-white text-[#111815] text-sm font-medium hover:bg-[#E8F5EE] transition-colors"
                >
                  <span>Compare Bills &amp; Quote</span>
                  <span className="w-7 h-7 rounded-full bg-[#111815] text-white flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('tools')}
                  className="px-5 py-3 rounded-full border border-white/35 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Converters &amp; Tools
                </button>
              </div>
            </div>

            {/* Signature Circular Callout Graphic (Matches Reference Hero Circle + 3 Node Labels) */}
            <div className="lg:col-span-5 flex items-center lg:justify-end">
              <div className="relative flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end gap-9 text-right text-xs font-medium text-white/95">
                  <div className="flex items-center gap-2.5">
                    <span>High-Altitude Yield</span>
                    <span className="w-8 h-px bg-white/70" />
                    <span className="w-2 h-2 rounded-full bg-white ring-2 ring-white/40" />
                  </div>
                  <div className="flex items-center gap-2.5 mr-4">
                    <span>Hybrid Converters</span>
                    <span className="w-8 h-px bg-white/70" />
                    <span className="w-2 h-2 rounded-full bg-white ring-2 ring-white/40" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span>Sub-Zero LiFePO4</span>
                    <span className="w-8 h-px bg-white/70" />
                    <span className="w-2 h-2 rounded-full bg-white ring-2 ring-white/40" />
                  </div>
                </div>

                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-white/80 overflow-hidden shadow-2xl shrink-0 bg-[#0D1F18]">
                  <ResilientImage
                    src={IMAGES.inverterRoom}
                    alt="Hybrid solar inverter and modular lithium battery control alcove"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Packages & Live Survey Availability Calendar */}
      <BookingCalendarSection user={user} onInspectPackage={onInspectPackage} />

      {/* 3. Staggered 5-Card Solar Converters, Inverters & Tools Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
          <p className="lg:col-span-5 text-sm text-[#4B5953] leading-relaxed max-w-md">
            Every system pairs Tier-1 monocrystalline arrays with industrial MPPT inverters,
            DC-DC step-down converters, surge protection, and precision installation tools.
          </p>
          <h2 className="lg:col-span-7 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111815] lg:text-right leading-[1.12]">
            Solar Converters, Inverters and Energy Tools
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5 items-start">
          {STAGGERED_EQUIPMENT.map((card) => {
            const matched = SOLAR_EQUIPMENT.find((e) => e.id === card.id);
            return (
              <div
                key={card.id}
                onClick={() => onNavigate('tools')}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onNavigate('tools');
                  }
                }}
                className={`group relative h-[280px] rounded-2xl overflow-hidden bg-[#0D1F18] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#146B47] ${card.offsetClass}`}
              >
                <ResilientImage
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-display text-base font-medium leading-snug">{card.title}</p>
                  {matched && (
                    <p className="text-[11px] text-white/80 tabular-nums mt-0.5">
                      From {formatPkr(matched.pricePkr)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="px-6 py-2.5 rounded-full border border-[#D4DDD8] bg-white text-sm font-medium text-[#111815] hover:border-[#111815] transition-colors cursor-pointer"
          >
            See All Equipment &amp; Tools
          </button>
        </div>
      </section>

      {/* 4. Interactive Electric vs Solar Bill Calculator & Online Quotation Builder */}
      <BillCalculatorSection
        user={user}
        onStartDepositPayment={onStartDepositPayment}
      />

      {/* 5. Skardu & Baltistan Regional Projects Asymmetric Bento Grid */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111815] max-w-md leading-[1.12]">
            Powering Skardu Homes, Resorts &amp; Orchards
          </h2>
          <div className="space-y-4 max-w-sm">
            <p className="text-sm text-[#4B5953] leading-relaxed">
              Verified installations engineered for snow loads, glacial reflection, and reliable
              backup across Skardu, Shigar, Kachura, and Khaplu.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full border border-[#D4DDD8] bg-white text-sm font-medium text-[#111815] hover:border-[#111815] transition-colors cursor-pointer"
            >
              <span>More Info</span>
              <span className="w-7 h-7 rounded-full bg-[#111815] text-white flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Tall Card */}
          <div
            onClick={() => onNavigate('projects')}
            className="md:col-span-4 relative h-[360px] md:h-[460px] rounded-2xl overflow-hidden bg-[#0D1F18] group cursor-pointer"
          >
            <ResilientImage
              src={SKARDU_PROJECTS[0].image}
              alt={SKARDU_PROJECTS[0].title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs text-[#9FE0BE]">{SKARDU_PROJECTS[0].locality}</p>
              <p className="font-display text-lg font-semibold mt-0.5">
                {SKARDU_PROJECTS[0].title}
              </p>
            </div>
          </div>

          {/* Center Stacked Pair */}
          <div className="md:col-span-4 grid grid-rows-2 gap-5 h-[460px]">
            {[SKARDU_PROJECTS[1], SKARDU_PROJECTS[3]].map((proj) => (
              <div
                key={proj.id}
                onClick={() => onNavigate('projects')}
                className="relative rounded-2xl overflow-hidden bg-[#0D1F18] group cursor-pointer"
              >
                <ResilientImage
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-[11px] text-[#9FE0BE]">{proj.locality}</p>
                  <p className="font-display text-base font-semibold">{proj.title}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Tall Card */}
          <div
            onClick={() => onNavigate('projects')}
            className="md:col-span-4 relative h-[360px] md:h-[460px] rounded-2xl overflow-hidden bg-[#0D1F18] group cursor-pointer"
          >
            <ResilientImage
              src={SKARDU_PROJECTS[2].image}
              alt={SKARDU_PROJECTS[2].title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs text-[#9FE0BE]">{SKARDU_PROJECTS[2].locality}</p>
              <p className="font-display text-lg font-semibold mt-0.5">
                {SKARDU_PROJECTS[2].title}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials Tilted Editorial Carousel */}
      <TestimonialsCarousel />

      {/* 7. Lead Capture Form */}
      <LeadCaptureSection user={user} />

      {/* Quick Anchor CTA bar */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 flex justify-center">
        <button
          type="button"
          onClick={onScrollToBooking}
          className="text-xs font-medium text-[#4B5953] hover:text-[#111815] underline underline-offset-4 cursor-pointer"
        >
          Jump back to Site Survey Calendar
        </button>
      </div>
    </div>
  );
}
