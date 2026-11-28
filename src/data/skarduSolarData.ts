import type { SkarduProject, SolarEquipment, SolarPackage, Testimonial } from '../types/solar';

export const IMAGES = {
  heroResidence: '/src/assets/images/hero_skardu_solar_1795796389750.jpg',
  inverterRoom: '/src/assets/images/solar_inverter_room_1795796390177.jpg',
  rooftopSystem: '/src/assets/images/solar_rooftop_system_1795796390499.jpg',
  converterHardware: '/src/assets/images/solar_converter_hardware_1795796391591.jpg',
  valleyMicrogrid: '/src/assets/images/skardu_valley_microgrid_1795796392147.jpg',
  installationDetail: '/src/assets/images/solar_installation_detail_1795796392416.jpg',
} as const;

export const SKARDU_LOCALITIES = [
  'Satellite Town, Skardu',
  'Yadgar Chowk / Main Bazaar',
  'Hussainabad, Skardu',
  'Upper Kachura',
  'Lower Kachura',
  'Shigar Valley',
  'Gamba Skardu',
  'Alamdar Chowk',
  'Khaplu, Ghanche',
  'Kharmang Valley',
] as const;

export const SOLAR_PACKAGES: SolarPackage[] = [
  {
    id: 'pkg-3kw-hybrid',
    name: '3kW Hybrid Essentials',
    shortLabel: '3kW Hybrid',
    capacityKw: 3,
    category: 'hybrid',
    pricePkr: 560000,
    panelsSpec: '6x 585W N-Type Bifacial',
    inverterSpec: '3.6kW IP65 MPPT Hybrid Inverter',
    batterySpec: '5.12kWh LiFePO4 (-20°C Rated)',
    monthlyUnitsKwh: 390,
    dailySavingsPkr: 620,
    warrantyYears: 25,
    image: IMAGES.rooftopSystem,
    highlights: [
      'Runs lights, fans, refrigerator, Wi-Fi & 1x inverter heater',
      'Zero winter load-shedding changeover (<10ms UPS switch)',
      'Heavy-gauge galvanized snow-load roof framing',
    ],
  },
  {
    id: 'pkg-5kw-skardu-pro',
    name: '5kW Skardu Pro',
    shortLabel: '5kW Skardu Pro',
    capacityKw: 5,
    category: 'hybrid',
    pricePkr: 895000,
    panelsSpec: '10x 585W N-Type Bifacial',
    inverterSpec: '6kW Dual-MPPT Hybrid Inverter',
    batterySpec: '10.24kWh Modular LiFePO4 Bank',
    monthlyUnitsKwh: 680,
    dailySavingsPkr: 1120,
    warrantyYears: 25,
    image: IMAGES.inverterRoom,
    highlights: [
      'Powers full household + water pump + 2x DC inverter AC/heating units',
      'Dual-MPPT tracking optimizes low-angle winter sun in Baltistan',
      'Includes AC/DC SPD surge protection & copper earthing',
    ],
  },
  {
    id: 'pkg-10kw-resort',
    name: '10kW Guest House & Commercial',
    shortLabel: '10kW Commercial',
    capacityKw: 10,
    category: 'hybrid',
    pricePkr: 1680000,
    panelsSpec: '18x 585W N-Type Bifacial',
    inverterSpec: '10kW 3-Phase Hybrid MPPT Inverter',
    batterySpec: '15.36kWh High-Cycle LiFePO4 Rack',
    monthlyUnitsKwh: 1380,
    dailySavingsPkr: 2450,
    warrantyYears: 25,
    image: IMAGES.heroResidence,
    highlights: [
      'Engineered for Skardu guest houses, clinics & retail plazas',
      '3-phase balanced load + net-metering export readiness',
      'Remote Wi-Fi telemetry & automated diesel generator sync',
    ],
  },
  {
    id: 'pkg-20kw-microgrid',
    name: '20kW Off-Grid & Cold Storage',
    shortLabel: '20kW Microgrid',
    capacityKw: 20,
    category: 'offgrid',
    pricePkr: 3250000,
    panelsSpec: '36x 585W N-Type Bifacial',
    inverterSpec: '2x 10kW Parallel 3-Phase Inverters',
    batterySpec: '30.72kWh Sub-Zero Lithium Rack',
    monthlyUnitsKwh: 2780,
    dailySavingsPkr: 4850,
    warrantyYears: 25,
    image: IMAGES.valleyMicrogrid,
    highlights: [
      'Built for apricot cold storage, orchards & remote lodges',
      'Pure sine-wave motor start surge capacity for compressors',
      'Full site civil foundation & lightning arrestor grid',
    ],
  },
];

export const SOLAR_EQUIPMENT: SolarEquipment[] = [
  {
    id: 'eq-hybrid-inverter',
    name: '6kW Dual-MPPT Hybrid Inverter',
    category: 'inverter',
    categoryLabel: 'Hybrid Inverters',
    pricePkr: 245000,
    ratingSpec: '6,000W · 97.6% Max Efficiency · Dual MPPT',
    efficiency: '97.6%',
    coldWeatherRating: '-25°C to +60°C (IP65)',
    description:
      'Pure sine-wave hybrid inverter supporting grid tie, battery storage, and generator input with <10ms UPS transfer for Skardu winter fluctuations.',
    image: IMAGES.inverterRoom,
  },
  {
    id: 'eq-mppt-converter',
    name: 'MPPT DC-DC Solar Converter & Charge Controller',
    category: 'converter',
    categoryLabel: 'MPPT Converters',
    pricePkr: 68000,
    ratingSpec: '100A · 12V/24V/48V Auto-Sync · Buck-Boost',
    efficiency: '98.4%',
    coldWeatherRating: '-20°C Thermal Derating Guard',
    description:
      'High-frequency DC-DC voltage converter and MPPT controller engineered to stabilize PV string voltages during snow reflection and cloud transitions.',
    image: IMAGES.converterHardware,
  },
  {
    id: 'eq-lifepo4-battery',
    name: '5.12kWh LiFePO4 Lithium Battery Module',
    category: 'battery',
    categoryLabel: 'LiFePO4 Batteries',
    pricePkr: 285000,
    ratingSpec: '51.2V 100Ah · 6,000+ Cycles · Built-in BMS',
    efficiency: '96.0% Round-Trip',
    coldWeatherRating: 'Self-Heating Sub-Zero BMS (-20°C)',
    description:
      'Wall or rack-mounted lithium iron phosphate module with integrated low-temperature charging protection designed specifically for Gilgit-Baltistan winters.',
    image: IMAGES.inverterRoom,
  },
  {
    id: 'eq-bifacial-panel',
    name: '585W N-Type TOPCon Bifacial Panel',
    category: 'panel',
    categoryLabel: 'Bifacial Panels',
    pricePkr: 26500,
    ratingSpec: '585Wp · 22.6% Module Efficiency · 5400Pa Snow Load',
    efficiency: '22.6%',
    coldWeatherRating: '-40°C Rated · Dual-Glass Anti-PID',
    description:
      'Dual-glass N-Type TOPCon monocrystalline module capturing reflected alpine snow albedo for up to 18% additional winter yield in Skardu.',
    image: IMAGES.rooftopSystem,
  },
  {
    id: 'eq-surge-tools',
    name: 'DC/AC SPD Protection & MC4 Precision Tool Kit',
    category: 'tool',
    categoryLabel: 'Smart Meters & Tools',
    pricePkr: 44500,
    ratingSpec: '1000V DC SPD · Wi-Fi Smart Meter · True-RMS Clamp',
    efficiency: 'UL / IEC Certified',
    coldWeatherRating: 'UV-Stabilized IP67 Enclosure',
    description:
      'Complete solar installer safety and telemetry bundle: Type-2 DC/AC surge arresters, 6mm² TUV PV cabling, Wi-Fi energy logger, and MC4 crimping tools.',
    image: IMAGES.installationDetail,
  },
  {
    id: 'eq-stepdown-converter',
    name: '48V to 12V/24V Industrial DC Converter',
    category: 'converter',
    categoryLabel: 'MPPT Converters',
    pricePkr: 22500,
    ratingSpec: '60A Isolated · 720W Continuous · IP67 Cast',
    efficiency: '95.8%',
    coldWeatherRating: '-30°C Sealed Aluminum',
    description:
      'Step-down DC converter for powering 12V/24V CCTV security networks, telecom repeaters, and DC lighting circuits directly from 48V solar battery banks.',
    image: IMAGES.converterHardware,
  },
];

export const SKARDU_PROJECTS: SkarduProject[] = [
  {
    id: 'proj-kachura-resort',
    title: 'Upper Kachura Alpine Lodge Microgrid',
    locality: 'Upper Kachura, Skardu',
    capacityKw: 15,
    systemType: '15kW Hybrid + 30kWh LiFePO4',
    annualSavingsPkr: 1420000,
    summary:
      'Replaced costly diesel backup generators across 14 luxury guest cabins with silent bifacial solar and sub-zero lithium storage.',
    image: IMAGES.valleyMicrogrid,
  },
  {
    id: 'proj-satellite-clinic',
    title: 'Satellite Town Medical & Diagnostic Center',
    locality: 'Satellite Town, Skardu',
    capacityKw: 10,
    systemType: '10kW 3-Phase Hybrid',
    annualSavingsPkr: 980000,
    summary:
      'Uninterrupted pure sine-wave power for ultrasound, lab analyzers, and vaccine cold-chain refrigerators through winter voltage drops.',
    image: IMAGES.rooftopSystem,
  },
  {
    id: 'proj-shigar-coldstorage',
    title: 'Shigar Valley Apricot Cold Storage',
    locality: 'Shigar, Gilgit-Baltistan',
    capacityKw: 20,
    systemType: '20kW Off-Grid Industrial Array',
    annualSavingsPkr: 1860000,
    summary:
      'Heavy-duty dual-MPPT compressor drive array keeping agricultural harvests chilled without grid dependency.',
    image: IMAGES.installationDetail,
  },
  {
    id: 'proj-hussainabad-villa',
    title: 'Hussainabad Timber & Stone Residence',
    locality: 'Hussainabad, Skardu',
    capacityKw: 6,
    systemType: '6kW Hybrid + 10kWh Storage',
    annualSavingsPkr: 540000,
    summary:
      'Architectural flush-mounted black monocrystalline roof array delivering 94% annual electricity bill reduction.',
    image: IMAGES.heroResidence,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Tariq Hussain',
    role: 'Owner, Karakoram View Lodge',
    locality: 'Upper Kachura, Skardu',
    quote:
      'We used to burn over PKR 95,000 a month on diesel and grid power during peak tourist season. Green Energy installed a 15kW hybrid array that runs silently every night.',
    beforeBillPkr: 95000,
    afterBillPkr: 6400,
    initials: 'TH',
  },
  {
    id: 't2',
    name: 'Dr. Saima Batool',
    role: 'Director, Baltistan Diagnostic Lab',
    locality: 'Satellite Town, Skardu',
    quote:
      'Lab analyzers cannot tolerate voltage swings. Their 10kW hybrid inverter and surge protection eliminated equipment downtime completely and cut our monthly electricity cost by 89%.',
    beforeBillPkr: 68000,
    afterBillPkr: 7200,
    initials: 'SB',
  },
  {
    id: 't3',
    name: 'Agha Ali Kazmi',
    role: 'Agri-Cold Storage Operator',
    locality: 'Shigar Valley, GB',
    quote:
      'Even in January snow glare, the bifacial panels and cold-rated LiFePO4 batteries hold charge cleanly. Their engineers handled mounting, wiring, and protection tools professionally.',
    beforeBillPkr: 142000,
    afterBillPkr: 11500,
    initials: 'AK',
  },
  {
    id: 't4',
    name: 'Zulfiqar Abbas',
    role: 'Homeowner',
    locality: 'Hussainabad, Skardu',
    quote:
      'The online quotation matched our final invoice to the rupee. Having a local Skardu team who knows high-altitude snow loads gave our family real peace of mind.',
    beforeBillPkr: 34000,
    afterBillPkr: 2800,
    initials: 'ZA',
  },
  {
    id: 't5',
    name: 'Fida Muhammad',
    role: 'Plaza Manager',
    locality: 'Yadgar Chowk, Skardu',
    quote:
      'Bought both our 10kW inverter setup and DC-DC converters from Green Energy. Fast commissioning, clean conduit work, and live monitoring on our phones.',
    beforeBillPkr: 82000,
    afterBillPkr: 8900,
    initials: 'FM',
  },
];

export const SOLAR_GLOSSARY = [
  {
    term: 'Hybrid Inverter & MPPT',
    summary:
      'Combines solar PV DC-to-AC conversion with battery charging and grid/generator blending. Dual Maximum Power Point Tracking (MPPT) extracts peak power even under partial mountain shading.',
  },
  {
    term: 'DC-DC Solar Converters',
    summary:
      'Step-up or step-down solid-state power converters (48V to 12V/24V) used for telecom repeaters, DC solar water pumps, and off-grid lighting circuits without AC conversion losses.',
  },
  {
    term: 'N-Type Bifacial TOPCon',
    summary:
      'High-efficiency monocrystalline solar cells that harvest sunlight on both front and rear glass faces—boosting winter output in Skardu by reflecting light off snow.',
  },
  {
    term: 'LiFePO4 Sub-Zero Storage',
    summary:
      'Lithium Iron Phosphate battery banks rated for 6,000+ cycles with thermal BMS protection so batteries charge safely during freezing Baltistan nights.',
  },
  {
    term: 'Net-Metering & Export Credit',
    summary:
      'Bi-directional metering allows surplus daytime solar units to export back to the utility grid, offsetting evening or winter grid imports.',
  },
  {
    term: 'Surge Protection (SPD) & Earthing',
    summary:
      'Type-2 AC/DC surge arresters, DC circuit breakers, and pure copper earthing pits protect sensitive inverters from lightning and mountain grid spikes.',
  },
];
