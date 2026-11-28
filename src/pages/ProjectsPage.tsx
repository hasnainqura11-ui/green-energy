import { ArrowUpRight } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { SKARDU_PROJECTS } from '../data/skarduSolarData';
import { formatPkr } from '../lib/calculator';

interface ProjectsPageProps {
  onBookSurvey: () => void;
}

export function ProjectsPage({ onBookSurvey }: ProjectsPageProps) {
  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6EAE8] pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-[#146B47]">
            Verified Gilgit-Baltistan Case Studies
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111815]">
            Skardu &amp; Baltistan Solar Installations
          </h1>
          <p className="text-sm sm:text-base text-[#4B5953] leading-relaxed">
            Real-world performance across Upper Kachura hospitality lodges, Satellite Town clinics,
            and Shigar agricultural cold storage facilities.
          </p>
        </div>

        <button
          type="button"
          onClick={onBookSurvey}
          className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#111815] text-white text-sm font-medium hover:bg-[#146B47] transition-colors cursor-pointer shrink-0 self-start md:self-auto"
        >
          <span>Schedule Your Site Survey</span>
          <span className="w-7 h-7 rounded-full bg-white text-[#111815] flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {SKARDU_PROJECTS.map((proj) => (
          <article
            key={proj.id}
            className="bg-white border border-[#E6EAE8] rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-72 bg-[#0D1F18]">
                <ResilientImage
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <p className="text-xs text-[#9FE0BE]">{proj.locality}</p>
                  <h2 className="font-display text-2xl font-semibold mt-0.5">{proj.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Capacity</span>
                    <span className="font-mono font-semibold text-[#111815] tabular-nums">
                      {proj.capacityKw} kWp
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Architecture</span>
                    <span className="font-semibold text-[#111815] truncate block">
                      {proj.systemType}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F8F7]">
                    <span className="text-[#4B5953] block">Annual Savings</span>
                    <span className="font-mono font-semibold text-[#146B47] tabular-nums">
                      {formatPkr(proj.annualSavingsPkr)}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-[#4B5953] leading-relaxed">{proj.summary}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
