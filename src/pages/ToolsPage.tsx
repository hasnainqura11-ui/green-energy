import { ArrowUpRight, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { SOLAR_EQUIPMENT } from '../data/skarduSolarData';
import { formatPkr } from '../lib/calculator';
import type { SolarEquipment } from '../types/solar';

interface ToolsPageProps {
  onPayEquipmentOrder: (amountPkr: number, summaryTitle: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | SolarEquipment['category']; label: string }> = [
  { id: 'all', label: 'All Hardware' },
  { id: 'inverter', label: 'Hybrid Inverters' },
  { id: 'converter', label: 'DC Converters' },
  { id: 'battery', label: 'LiFePO4 Storage' },
  { id: 'panel', label: 'Bifacial Panels' },
  { id: 'tool', label: 'Meters & Tools' },
];

export function ToolsPage({ onPayEquipmentOrder }: ToolsPageProps) {
  const [category, setCategory] = useState<'all' | SolarEquipment['category']>('all');
  const [cart, setCart] = useState<Array<{ item: SolarEquipment; qty: number }>>([]);

  const filtered = SOLAR_EQUIPMENT.filter((e) =>
    category === 'all' ? true : e.category === category
  );

  const addToBundle = (item: SolarEquipment) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const removeFromBundle = (id: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== id));
  };

  const bundleTotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.pricePkr * entry.qty, 0),
    [cart]
  );

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E6EAE8] pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-[#146B47]">
            Converters, Inverters, Batteries &amp; Installer Tools
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111815]">
            Solar Power Converters &amp; Precision Hardware
          </h1>
          <p className="text-sm sm:text-base text-[#4B5953] leading-relaxed">
            Shop individual MPPT hybrid inverters, 48V-to-12V/24V DC-DC converters, sub-zero
            LiFePO4 modules, and certified solar installation &amp; surge protection kits in Skardu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F8F7] rounded-xl">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === c.id
                  ? 'bg-white text-[#111815] shadow-xs'
                  : 'text-[#4B5953] hover:text-[#111815]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E6EAE8] rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 bg-[#F7F8F7]">
                  <ResilientImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4B5953]">
                    <span>{item.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#146B47] tabular-nums">{item.efficiency}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#111815]">
                    {item.name}
                  </h2>
                  <p className="text-xs font-mono text-[#4B5953] tabular-nums">
                    {item.ratingSpec}
                  </p>
                  <p className="text-sm text-[#4B5953] leading-relaxed">{item.description}</p>
                  <p className="text-xs text-[#111815]">
                    Cold Rating: <span className="text-[#4B5953]">{item.coldWeatherRating}</span>
                  </p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-[#E6EAE8] flex items-center justify-between gap-4">
                <span className="font-mono text-base font-semibold text-[#111815] tabular-nums">
                  {formatPkr(item.pricePkr)}
                </span>
                <button
                  type="button"
                  onClick={() => addToBundle(item)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Order</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Equipment Order / Deposit Summary Panel */}
        <aside className="lg:col-span-4 bg-[#F7F8F7] border border-[#E6EAE8] rounded-2xl p-6 space-y-5 sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-[#111815] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#146B47]" />
              <span>Equipment Order</span>
            </h3>
            <span className="text-xs font-mono text-[#4B5953] tabular-nums">
              {cart.reduce((s, i) => s + i.qty, 0)} units
            </span>
          </div>

          {cart.length === 0 ? (
            <p className="text-xs text-[#4B5953] leading-relaxed py-4">
              Add inverters, DC-DC converters, LiFePO4 modules, or tool kits to reserve stock at our
              Skardu warehouse.
            </p>
          ) : (
            <div className="space-y-3">
              {cart.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E6EAE8] rounded-xl p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111815] truncate">{item.name}</p>
                    <p className="text-[11px] font-mono text-[#4B5953] tabular-nums mt-0.5">
                      {qty} × {formatPkr(item.pricePkr)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFromBundle(item.id)}
                    className="text-[#4B5953] hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <div className="pt-3 border-t border-[#D4DDD8] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#4B5953]">
                  <span>Total Hardware Value</span>
                  <span className="font-mono font-semibold text-[#111815] tabular-nums">
                    {formatPkr(bundleTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#146B47] font-medium">
                  <span>Booking Deposit (20%)</span>
                  <span className="font-mono tabular-nums">
                    {formatPkr(Math.round(bundleTotal * 0.2))}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onPayEquipmentOrder(
                    Math.round(bundleTotal * 0.2),
                    `Equipment Stock Reservation (${cart.length} item types)`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#146B47] text-white text-xs font-medium hover:bg-[#0F5437] transition-colors cursor-pointer"
              >
                <span>Pay 20% Stock Deposit</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
