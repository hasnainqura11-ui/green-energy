import type { PageRoute } from '../types/solar';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E6EAE8] bg-white pt-14 pb-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E6EAE8]">
          <div className="md:col-span-5 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#111815]">
              Green Energy — Skardu, Gilgit-Baltistan
            </h3>
            <p className="text-sm text-[#4B5953] leading-relaxed max-w-md">
              Turnkey high-altitude solar installations, hybrid MPPT inverters, DC-DC converters,
              and sub-zero LiFePO4 battery banks engineered for homes, guest houses, and cold
              storage across Baltistan.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="text-sm font-medium text-[#111815] underline underline-offset-4 hover:text-[#146B47] transition-colors cursor-pointer"
            >
              Calculate Bill Savings &amp; Download Quote
            </button>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#111815]">Systems</h4>
            <ul className="space-y-2.5 text-sm text-[#4B5953]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('systems')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  3kW–20kW Hybrid
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('systems')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  Net-Metering Systems
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  Skardu Case Studies
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#111815]">Equipment &amp; Tools</h4>
            <ul className="space-y-2.5 text-sm text-[#4B5953]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  MPPT Converters
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  LiFePO4 Batteries
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  SPD &amp; Solar Tools
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-semibold text-[#111815]">Skardu Office</h4>
            <p className="text-sm text-[#4B5953] leading-relaxed">
              Yadgar Chowk, Main Aliabad Road, Skardu 16100, Gilgit-Baltistan
            </p>
            <p className="text-sm text-[#4B5953]">Mon – Sat · 09:00 AM – 06:00 PM</p>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="text-sm font-medium text-[#146B47] hover:underline cursor-pointer"
            >
              Client Portal &amp; Account
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4B5953]">
          <p>Copyright © {new Date().getFullYear()} Green Energy Skardu. All rights reserved.</p>
          <p>Built for Gilgit-Baltistan Clean Energy Resilience.</p>
        </div>
      </div>
    </footer>
  );
}
