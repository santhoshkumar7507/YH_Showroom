export type BikeId =
  | 'yzf-r15-v4'
  | 'r15m'
  | 'mt-15-v2'
  | 'yzf-r3'
  | 'mt-03'
  | 'fz-s-fi-v4'
  | 'aerox-155';

export type BikeCategory =
  | 'R-Series'
  | 'MT-Series'
  | 'FZ Street'
  | 'Maxi-Scooter';

export type FilterCategory = 'All' | BikeCategory;

export type FinishId =
  | 'racing-blue'
  | 'cyan-storm'
  | 'metallic-grey'
  | 'racing-red'
  | 'intensity-white'
  | 'ice-fluo'
  | 'dark-knight';

export type LightingId = 'studio' | 'sunset' | 'night';

export interface SpecRow {
  label: string;
  value: string;
}

export interface AnchorPoint {
  x: number;
  y: number;
}

export interface BikeColorVariant {
  finishId: FinishId;
  name: string;
  swatch: string;
  swatchAccent?: string;
  image: string;
  hueFilter: string;
}

export interface Bike {
  id: BikeId;
  name: string;
  shortName: string;
  numeral: string;
  category: BikeCategory;
  badgeText: string;
  tagline: string;
  summary: string;
  price: number;
  priceFormatted: string;
  power: string;
  torque: string;
  weight: string;
  engineCC: string;
  image: string;
  fallbackImage: string;
  defaultFinish: FinishId;
  hasCustomMask: boolean;
  rearTyre: AnchorPoint;
  frontTyre: AnchorPoint;
  headlight: AnchorPoint;
  specs: SpecRow[];
  variants: BikeColorVariant[];
  slotIndex: number;
  accent: 'blue' | 'cyan' | 'red';
}

export interface FinishOption {
  id: FinishId;
  name: string;
  swatch: string;
  rgb: [number, number, number];
  panelRgb: [number, number, number];
  trimRgb: [number, number, number];
}

export interface LightingOption {
  id: LightingId;
  name: string;
}

export interface MenuLink {
  id: string;
  label: string;
  hasDropdown?: boolean;
}

export const FILTER_CATEGORIES: FilterCategory[] = [
  'All',
  'R-Series',
  'MT-Series',
  'FZ Street',
  'Maxi-Scooter',
];

export const MENU_LINKS: MenuLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'lineup', label: 'Lineup', hasDropdown: true },
  { id: 'bikes', label: 'Showroom' },
  { id: 'riders', label: 'Gallery' },
  { id: 'types', label: 'Series' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'blogs', label: 'Reels' },
  { id: 'contact', label: 'Contact' },
];

export const FINISHES: FinishOption[] = [
  {
    id: 'racing-blue',
    name: 'Racing Blue',
    swatch: '#0057E7',
    rgb: [0.02, 0.34, 0.91],
    panelRgb: [0.02, 0.34, 0.91],
    trimRgb: [0.08, 0.12, 0.2],
  },
  {
    id: 'cyan-storm',
    name: 'Cyan Storm',
    swatch: '#00C8E8',
    rgb: [0.0, 0.78, 0.91],
    panelRgb: [0.0, 0.78, 0.91],
    trimRgb: [0.18, 0.2, 0.24],
  },
  {
    id: 'racing-red',
    name: 'Metallic Red',
    swatch: '#D60024',
    rgb: [0.84, 0.0, 0.14],
    panelRgb: [0.84, 0.0, 0.14],
    trimRgb: [0.08, 0.09, 0.12],
  },
  {
    id: 'intensity-white',
    name: 'Intensity White',
    swatch: '#EDF2F7',
    rgb: [0.92, 0.94, 0.96],
    panelRgb: [0.92, 0.94, 0.96],
    trimRgb: [0.85, 0.04, 0.16],
  },
  {
    id: 'ice-fluo',
    name: 'Ice Fluo-Vermillion',
    swatch: '#FF4E1A',
    rgb: [1.0, 0.31, 0.1],
    panelRgb: [0.82, 0.85, 0.88],
    trimRgb: [1.0, 0.31, 0.1],
  },
  {
    id: 'metallic-grey',
    name: 'Metallic Grey',
    swatch: '#6B7A90',
    rgb: [0.42, 0.48, 0.56],
    panelRgb: [0.42, 0.48, 0.56],
    trimRgb: [0.0, 0.38, 0.95],
  },
  {
    id: 'dark-knight',
    name: 'Dark Knight',
    swatch: '#1F242D',
    rgb: [0.12, 0.14, 0.18],
    panelRgb: [0.12, 0.14, 0.18],
    trimRgb: [0.65, 0.55, 0.24],
  },
];

export const LIGHTING_LOOKS: LightingOption[] = [
  { id: 'studio', name: 'Studio' },
  { id: 'sunset', name: 'Sunset' },
  { id: 'night', name: 'Night' },
];

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#0A0E17"/>
      <circle cx="400" cy="250" r="180" fill="#0066FF" opacity="0.14"/>
      <circle cx="240" cy="340" r="72" fill="none" stroke="#00D4FF" stroke-width="8"/>
      <circle cx="560" cy="340" r="72" fill="none" stroke="#00D4FF" stroke-width="8"/>
      <path d="M240 340 L340 230 L470 230 L560 340 M340 230 L315 180 M470 230 L520 190" stroke="#F4F7FC" stroke-width="10" fill="none" stroke-linecap="round"/>
      <text x="400" y="96" text-anchor="middle" fill="#F4F7FC" font-family="sans-serif" font-weight="900" font-size="34" letter-spacing="6">YAMAHA</text>
    </svg>`
  );

export const BIKES: Bike[] = [
  {
    id: 'yzf-r15-v4',
    name: 'YZF-R15 V4',
    shortName: 'R15 V4',
    numeral: 'R15',
    category: 'R-Series',
    badgeText: 'R-SERIES',
    tagline: 'Track DNA. Street Dominance.',
    summary:
      'Born from YZR-M1 MotoGP aerodynamics with VVA technology, USD front forks, and traction control.',
    price: 184000,
    priceFormatted: '₹1,84,000',
    power: '18.4 PS',
    torque: '14.2 Nm',
    weight: '141 kg',
    engineCC: '155cc',
    image: '/images/bike-yzf-r15-v4.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'racing-blue',
    hasCustomMask: true,
    rearTyre: { x: 0.23, y: 0.86 },
    frontTyre: { x: 0.78, y: 0.86 },
    headlight: { x: 0.75, y: 0.34 },
    accent: 'red',
    slotIndex: 0,
    variants: [
      { finishId: 'racing-blue', name: 'Racing Blue', swatch: '#0057E7', image: '/images/bike-yzf-r15-v4.png', hueFilter: 'none' },
      { finishId: 'intensity-white', name: 'Intensity White', swatch: '#F1F5F9', swatchAccent: '#E60023', image: '/images/bike-yzf-r15-v4-white.png', hueFilter: 'none' },
      { finishId: 'racing-red', name: 'Metallic Red', swatch: '#D60024', image: '/images/bike-yzf-r15-v4-red.png', hueFilter: 'none' },
      { finishId: 'dark-knight', name: 'Dark Knight', swatch: '#1F242D', swatchAccent: '#D4A843', image: '/images/bike-yzf-r15-v4-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '155cc, Liquid-cooled, SOHC, VVA' },
      { label: 'Max Power', value: '18.4 PS @ 10,000 rpm' },
      { label: 'Max Torque', value: '14.2 Nm @ 7,500 rpm' },
      { label: 'Gearbox', value: '6-Speed w/ Assist & Slipper' },
      { label: 'Kerb Weight', value: '141 kg' },
      { label: 'Fuel Capacity', value: '11 L' },
      { label: 'Seat Height', value: '815 mm' },
      { label: 'Electronics', value: 'TCS, Dual-channel ABS, Track Mode' },
    ],
  },
  {
    id: 'r15m',
    name: 'R15M',
    shortName: 'R15M',
    numeral: 'M15',
    category: 'R-Series',
    badgeText: 'R-SERIES FLAGSHIP',
    tagline: 'Pure M-Spec Track Weapon.',
    summary:
      'Equipped with a quick shifter, colour TFT cluster with turn-by-turn nav, carbon-weave styling, and golden forks.',
    price: 198000,
    priceFormatted: '₹1,98,000',
    power: '18.4 PS',
    torque: '14.2 Nm',
    weight: '141 kg',
    engineCC: '155cc',
    image: '/images/bike-r15m.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'metallic-grey',
    hasCustomMask: true,
    rearTyre: { x: 0.22, y: 0.86 },
    frontTyre: { x: 0.78, y: 0.86 },
    headlight: { x: 0.74, y: 0.34 },
    accent: 'red',
    slotIndex: 1,
    variants: [
      { finishId: 'metallic-grey', name: 'Metallic Grey', swatch: '#64748B', swatchAccent: '#0057E7', image: '/images/bike-r15m.png', hueFilter: 'none' },
      { finishId: 'racing-blue', name: 'Monster Energy Blue', swatch: '#0057E7', image: '/images/bike-r15m-blue.png', hueFilter: 'none' },
      { finishId: 'racing-red', name: 'Icon Red Edition', swatch: '#D60024', image: '/images/bike-r15m-red.png', hueFilter: 'none' },
      { finishId: 'intensity-white', name: 'Icon White', swatch: '#F1F5F9', image: '/images/bike-r15m-white.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '155cc, Liquid-cooled, SOHC, VVA' },
      { label: 'Max Power', value: '18.4 PS @ 10,000 rpm' },
      { label: 'Max Torque', value: '14.2 Nm @ 7,500 rpm' },
      { label: 'Quick Shifter', value: 'Standard (Up-shift)' },
      { label: 'Instrument Cluster', value: 'Full Colour TFT + Y-Connect' },
      { label: 'Kerb Weight', value: '141 kg' },
      { label: 'Fuel Capacity', value: '11 L' },
      { label: 'Brakes', value: '282 mm Front / 220 mm Rear ABS' },
    ],
  },
  {
    id: 'mt-15-v2',
    name: 'MT-15 V2',
    shortName: 'MT-15 V2',
    numeral: 'MT15',
    category: 'MT-Series',
    badgeText: 'HYPER NAKED',
    tagline: 'Master of Torque. Urban Predator.',
    summary:
      'Aggressive bi-functional LED eye, lightweight Deltabox frame, golden USD forks, and instant street agility.',
    price: 169000,
    priceFormatted: '₹1,69,000',
    power: '18.4 PS',
    torque: '14.1 Nm',
    weight: '141 kg',
    engineCC: '155cc',
    image: '/images/bike-mt-15-v2.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'cyan-storm',
    hasCustomMask: true,
    rearTyre: { x: 0.22, y: 0.87 },
    frontTyre: { x: 0.78, y: 0.87 },
    headlight: { x: 0.72, y: 0.34 },
    accent: 'cyan',
    slotIndex: 2,
    variants: [
      { finishId: 'ice-fluo', name: 'Ice Fluo-Vermillion (White + Orange)', swatch: '#F4F6F9', swatchAccent: '#FF4E1A', image: '/images/bike-mt-15-v2-ice-fluo.png', hueFilter: 'none' },
      { finishId: 'cyan-storm', name: 'Cyan Storm', swatch: '#00C8E8', swatchAccent: '#334155', image: '/images/bike-mt-15-v2.png', hueFilter: 'none' },
      { finishId: 'racing-red', name: 'Crimson Red', swatch: '#D60024', swatchAccent: '#1F242D', image: '/images/bike-mt-15-v2-red.png', hueFilter: 'none' },
      { finishId: 'dark-knight', name: 'Metallic Black', swatch: '#1F242D', image: '/images/bike-mt-15-v2-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '155cc, Liquid-cooled, VVA' },
      { label: 'Max Power', value: '18.4 PS @ 10,000 rpm' },
      { label: 'Max Torque', value: '14.1 Nm @ 7,500 rpm' },
      { label: 'Chassis', value: 'Deltabox Frame, Aluminium Swingarm' },
      { label: 'Suspension', value: '37 mm USD Front Forks' },
      { label: 'Kerb Weight', value: '141 kg' },
      { label: 'Fuel Capacity', value: '10 L' },
      { label: 'Seat Height', value: '810 mm' },
    ],
  },
  {
    id: 'yzf-r3',
    name: 'YZF-R3',
    shortName: 'R3',
    numeral: 'R3',
    category: 'R-Series',
    badgeText: 'TWIN-CYLINDER',
    tagline: 'Supersport Precision. Twin Thrill.',
    summary:
      'High-revving 321cc parallel-twin engine wrapped in a wind-tunnel sculpted fairing built for apexes.',
    price: 465000,
    priceFormatted: '₹4,65,000',
    power: '42.0 PS',
    torque: '29.5 Nm',
    weight: '169 kg',
    engineCC: '321cc',
    image: '/images/bike-yzf-r3.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'racing-blue',
    hasCustomMask: false,
    rearTyre: { x: 0.21, y: 0.86 },
    frontTyre: { x: 0.79, y: 0.86 },
    headlight: { x: 0.75, y: 0.34 },
    accent: 'red',
    slotIndex: 3,
    variants: [
      { finishId: 'racing-blue', name: 'Icon Blue', swatch: '#0057E7', image: '/images/bike-yzf-r3.png', hueFilter: 'none' },
      { finishId: 'metallic-grey', name: 'Yamaha Black', swatch: '#1F242D', image: '/images/bike-yzf-r3-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '321cc, Twin-cyl, Liquid-cooled, DOHC' },
      { label: 'Max Power', value: '42.0 PS @ 10,750 rpm' },
      { label: 'Max Torque', value: '29.5 Nm @ 9,000 rpm' },
      { label: 'Gearbox', value: '6-Speed Constant Mesh' },
      { label: 'Suspension', value: 'KYB 37 mm USD Forks' },
      { label: 'Kerb Weight', value: '169 kg' },
      { label: 'Fuel Capacity', value: '14 L' },
      { label: 'Seat Height', value: '780 mm' },
    ],
  },
  {
    id: 'mt-03',
    name: 'MT-03',
    shortName: 'MT-03',
    numeral: 'MT03',
    category: 'MT-Series',
    badgeText: 'DARK SIDE OF JAPAN',
    tagline: 'Raw Twin Torque. Zero Compromise.',
    summary:
      'Stripped-back parallel-twin hyper naked with massive midrange punch, aggressive mass-forward stance, and cyan accents.',
    price: 460000,
    priceFormatted: '₹4,60,000',
    power: '42.0 PS',
    torque: '29.5 Nm',
    weight: '167 kg',
    engineCC: '321cc',
    image: '/images/bike-mt-03.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'cyan-storm',
    hasCustomMask: false,
    rearTyre: { x: 0.22, y: 0.86 },
    frontTyre: { x: 0.78, y: 0.86 },
    headlight: { x: 0.73, y: 0.34 },
    accent: 'cyan',
    slotIndex: 4,
    variants: [
      { finishId: 'cyan-storm', name: 'Midnight Cyan', swatch: '#00C8E8', image: '/images/bike-mt-03.png', hueFilter: 'none' },
      { finishId: 'metallic-grey', name: 'Midnight Black', swatch: '#1F242D', image: '/images/bike-mt-03-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '321cc, Twin-cyl, Liquid-cooled, DOHC' },
      { label: 'Max Power', value: '42.0 PS @ 10,750 rpm' },
      { label: 'Max Torque', value: '29.5 Nm @ 9,000 rpm' },
      { label: 'Frame', value: 'Diamond Steel Tubular Frame' },
      { label: 'Suspension', value: 'KYB 37 mm Inverted Forks' },
      { label: 'Kerb Weight', value: '167 kg' },
      { label: 'Fuel Capacity', value: '14 L' },
      { label: 'Seat Height', value: '780 mm' },
    ],
  },
  {
    id: 'fz-s-fi-v4',
    name: 'FZ-S FI V4',
    shortName: 'FZ-S V4',
    numeral: 'FZ',
    category: 'FZ Street',
    badgeText: 'LORD OF THE STREETS',
    tagline: 'Muscular Everyday Street Presence.',
    summary:
      'Refined Blue Core 149cc engine with Traction Control System, LED lighting, wide rear tyre, and effortless daily control.',
    price: 130000,
    priceFormatted: '₹1,30,000',
    power: '12.4 PS',
    torque: '13.3 Nm',
    weight: '136 kg',
    engineCC: '149cc',
    image: '/images/bike-fz-s-fi-v4.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'racing-blue',
    hasCustomMask: false,
    rearTyre: { x: 0.22, y: 0.87 },
    frontTyre: { x: 0.78, y: 0.87 },
    headlight: { x: 0.72, y: 0.36 },
    accent: 'blue',
    slotIndex: 5,
    variants: [
      { finishId: 'racing-blue', name: 'Dark Matte Blue', swatch: '#0057E7', image: '/images/bike-fz-s-fi-v4.png', hueFilter: 'none' },
      { finishId: 'racing-red', name: 'Majesty Red', swatch: '#D60024', image: '/images/bike-fz-s-fi-v4-red.png', hueFilter: 'none' },
      { finishId: 'intensity-white', name: 'Pearl Ice White', swatch: '#F1F5F9', image: '/images/bike-fz-s-fi-v4-white.png', hueFilter: 'none' },
      { finishId: 'metallic-grey', name: 'Matte Black', swatch: '#1F242D', image: '/images/bike-fz-s-fi-v4-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '149cc, Air-cooled, Blue Core FI' },
      { label: 'Max Power', value: '12.4 PS @ 7,250 rpm' },
      { label: 'Max Torque', value: '13.3 Nm @ 5,500 rpm' },
      { label: 'Safety', value: 'Traction Control & Single-channel ABS' },
      { label: 'Connectivity', value: 'Yamaha Y-Connect Bluetooth' },
      { label: 'Kerb Weight', value: '136 kg' },
      { label: 'Fuel Capacity', value: '13 L' },
      { label: 'Seat Height', value: '790 mm' },
    ],
  },
  {
    id: 'aerox-155',
    name: 'Aerox 155',
    shortName: 'Aerox 155',
    numeral: '155',
    category: 'Maxi-Scooter',
    badgeText: 'MAXI-SCOOTER',
    tagline: 'Supersport DNA in Scooter Form.',
    summary:
      'Liquid-cooled R15-derived 155cc VVA engine, 14-inch wide tyres, 24.5L under-seat storage, and sharp aero styling.',
    price: 148000,
    priceFormatted: '₹1,48,000',
    power: '15.0 PS',
    torque: '13.9 Nm',
    weight: '126 kg',
    engineCC: '155cc',
    image: '/images/bike-aerox-155.png',
    fallbackImage: FALLBACK_SVG,
    defaultFinish: 'racing-blue',
    hasCustomMask: false,
    rearTyre: { x: 0.24, y: 0.87 },
    frontTyre: { x: 0.77, y: 0.87 },
    headlight: { x: 0.72, y: 0.35 },
    accent: 'blue',
    slotIndex: 6,
    variants: [
      { finishId: 'racing-blue', name: 'Racing Blue', swatch: '#0057E7', image: '/images/bike-aerox-155.png', hueFilter: 'none' },
      { finishId: 'cyan-storm', name: 'Ice Fluo Cyan', swatch: '#00C8E8', image: '/images/bike-aerox-155-cyan.png', hueFilter: 'none' },
      { finishId: 'metallic-grey', name: 'Metallic Black', swatch: '#1F242D', image: '/images/bike-aerox-155-black.png', hueFilter: 'none' },
    ],
    specs: [
      { label: 'Engine', value: '155cc, Liquid-cooled, SOHC, VVA' },
      { label: 'Max Power', value: '15.0 PS @ 8,000 rpm' },
      { label: 'Max Torque', value: '13.9 Nm @ 6,500 rpm' },
      { label: 'Transmission', value: 'V-Belt Automatic (CVT)' },
      { label: 'Storage', value: '24.5 L Under-Seat Bay' },
      { label: 'Kerb Weight', value: '126 kg' },
      { label: 'Fuel Capacity', value: '5.5 L' },
      { label: 'Wheels', value: '14-inch Wide Sports Tyres' },
    ],
  },
];

export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}

export function getBikeById(id: BikeId): Bike {
  return BIKES.find((b) => b.id === id) || BIKES[0];
}

export function getFinishById(id: FinishId): FinishOption {
  return FINISHES.find((f) => f.id === id) || FINISHES[0];
}

export interface HeroMessage {
  range: [number, number];
  align: 'center' | 'left' | 'right';
  kicker?: string;
  headline: string;
  body: string;
}

export const HERO_MESSAGES: HeroMessage[] = [
  {
    range: [0, 0.16],
    align: 'center',
    kicker: 'YAMAHA // Blue Square',
    headline: 'Revs Your Heart',
    body: 'Track DNA. Street Dominance. Scroll to enter the showroom.',
  },
  {
    range: [0.18, 0.42],
    align: 'left',
    headline: 'Born on the Circuit',
    body: 'From the MotoGP paddock straight to Indian tarmac—every R-Series machine carries pure YZR-M1 engineering.',
  },
  {
    range: [0.46, 0.7],
    align: 'right',
    headline: 'Dark Side of Japan',
    body: 'Sharp torque, aggressive stance, and unmistakable cyan lighting—meet the MT-15 V2 and MT-03 streetfighters.',
  },
  {
    range: [0.74, 1.0],
    align: 'left',
    headline: 'Own Every Road',
    body: 'Supersports, hyper-nakeds, FZ streetfighters, and the Aerox 155 maxi-scooter—built to rev your heart.',
  },
];

export const OFFERS = [
  'Ex-showroom starting at ₹1,30,000',
  'Easy EMI from ₹3,499 a month',
  '100% genuine Yamaha parts',
  'New: YZF-R3 & MT-03 Twin-Cylinder now open for booking',
  'Y-Connect smart telemetry on select models',
];

export interface DoorType {
  id: string;
  name: string;
  description: string;
  bikeIds: BikeId[];
  stretch: number;
}

export const DOOR_TYPES: DoorType[] = [
  {
    id: 'r-series',
    name: 'R-Series',
    description: 'Full-faired track weapons engineered with MotoGP aerodynamics.',
    bikeIds: ['yzf-r15-v4', 'r15m', 'yzf-r3'],
    stretch: 112,
  },
  {
    id: 'mt-series',
    name: 'MT-Series',
    description: 'Master of Torque. Stripped-back agility with a menacing stance.',
    bikeIds: ['mt-15-v2', 'mt-03'],
    stretch: 120,
  },
  {
    id: 'fz-street',
    name: 'FZ Street',
    description: 'Lord of the streets—muscular styling and refined daily reliability.',
    bikeIds: ['fz-s-fi-v4'],
    stretch: 118,
  },
  {
    id: 'maxi-scooter',
    name: 'Maxi-Scooter',
    description: 'Supersport VVA heart wrapped in effortless urban practicality.',
    bikeIds: ['aerox-155'],
    stretch: 110,
  },
];

export interface EngineeringCaption {
  range: [number, number];
  headline: string;
  body: string;
}

export const ENGINEERING_CAPTIONS: EngineeringCaption[] = [
  {
    range: [0, 0.34],
    headline: 'Deltabox Precision',
    body: 'Track-derived rigidity and balanced mass keep every corner razor sharp.',
  },
  {
    range: [0.34, 0.67],
    headline: 'Variable Valve Actuation',
    body: 'Strong low-end torque in traffic, relentless top-end rush on open tarmac.',
  },
  {
    range: [0.67, 1.0],
    headline: 'Track DNA. Street Dominance.',
    body: 'Blue Core efficiency meets MotoGP-inspired aerodynamics in one machine.',
  },
];

export interface ReelItem {
  id: string;
  tag: string;
  duration: string;
  title: string;
  location: string;
  story: string;
  image: string;
  bikeId: BikeId;
  matchLabel: 'Filmed on' | 'Closest match';
}

export const REELS: ReelItem[] = [
  {
    id: 'r15m-apex',
    tag: 'Track day',
    duration: '0:19',
    title: 'Carving apexes on R15M',
    location: 'Kari Motor Speedway',
    story: 'Quick-shifting through corners on the R15M with the TFT lap timer glowing under track lights.',
    image: '/images/bike-r15m.png',
    bikeId: 'r15m',
    matchLabel: 'Filmed on',
  },
  {
    id: 'mt15-night',
    tag: 'Night run',
    duration: '0:15',
    title: 'Cyan glow after dark',
    location: 'Downtown loop',
    story: 'Rolling through empty city intersections on the MT-15 V2—torque on tap in every gear.',
    image: '/images/bike-mt-15-v2.png',
    bikeId: 'mt-15-v2',
    matchLabel: 'Filmed on',
  },
  {
    id: 'r3-twin',
    tag: 'Twin sound',
    duration: '0:21',
    title: '321cc parallel-twin scream',
    location: 'East Coast Highway',
    story: 'Redlining the YZF-R3 past 10,750 rpm down a coastal straight at dawn.',
    image: '/images/bike-yzf-r3.png',
    bikeId: 'yzf-r3',
    matchLabel: 'Filmed on',
  },
  {
    id: 'mt03-street',
    tag: 'Hyper naked',
    duration: '0:16',
    title: 'Dark Side of Japan',
    location: 'Blue Square Paddock',
    story: 'Close-up walkaround of the MT-03 exposed frame, cyan alloys, and twin-cylinder heart.',
    image: '/images/bike-mt-03.png',
    bikeId: 'mt-03',
    matchLabel: 'Filmed on',
  },
];

export const GALLERY_ROOMS = [
  { id: 'r-series', label: 'R-Series', subtitle: 'Supersport racing DNA', progress: 0.14 },
  { id: 'mt-series', label: 'MT-Series', subtitle: 'Dark Side of Japan', progress: 0.38 },
  { id: 'street', label: 'FZ & Maxi', subtitle: 'Urban command', progress: 0.62 },
  { id: 'trust', label: 'Blue Square', subtitle: 'Revs Your Heart', progress: 0.88 },
];

export const GALLERY_PHOTOS = [
  { s: 8, side: -3.9, caption: 'YZF-R15 V4: MotoGP-inspired aerodynamics', image: '/images/bike-yzf-r15-v4.png' },
  { s: 17, side: -3.9, caption: 'R15M: Quick-shifter precision & colour TFT', image: '/images/bike-r15m.png' },
  { s: 28, side: 3.9, caption: 'MT-15 V2: Cyan Storm urban predator', image: '/images/bike-mt-15-v2.png' },
  { s: 36, side: -3.9, caption: 'YZF-R3: Twin-cylinder circuit poise', image: '/images/bike-yzf-r3.png' },
  { s: 47, side: -3.9, caption: 'MT-03: Raw midrange street torque', image: '/images/bike-mt-03.png' },
  { s: 55, side: 3.9, caption: 'Aerox 155: Maxi-scooter performance', image: '/images/bike-aerox-155.png' },
];

export const TRUST_PROMISES = [
  '100% genuine Yamaha parts',
  'Certified Blue Square technicians',
  'Delivery across India',
  'Easy EMI & exchange options',
];
