export const SHEET_W = 1376;
export const SHEET_H = 768;

export const MODELS_SHEET_A = '/src/assets/images/models_a.png';
export const MODELS_SHEET_B = '/src/assets/images/models_b.png';
export const PRODUCTS_SHEET_A = '/src/assets/images/products_a.png';
export const PRODUCTS_SHEET_B = '/src/assets/images/products_b.png';

export const ALL_SHEETS = [
  MODELS_SHEET_A,
  MODELS_SHEET_B,
  PRODUCTS_SHEET_A,
  PRODUCTS_SHEET_B,
] as const;

export type Department =
  | 'All'
  | 'Agbada'
  | 'Iro & Buba'
  | 'Aso-Oke'
  | 'Ankara'
  | 'Adire'
  | 'Accessories';

export const DEPARTMENTS: Exclude<Department, 'All'>[] = [
  'Agbada',
  'Iro & Buba',
  'Aso-Oke',
  'Ankara',
  'Adire',
  'Accessories',
];

export interface SpriteBox {
  sheet: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface RunwayLook {
  index: number;
  number: string;
  title: string;
  silhouette: 'Menswear' | 'Womenswear';
  craft: string;
  origin: string;
  note: string;
  department: Exclude<Department, 'All' | 'Accessories'>;
  sprite: SpriteBox;
}

export interface RunwayItem {
  id: string;
  lookIndex: number;
  lookNumber: string;
  name: string;
  price: number;
  category: Exclude<Department, 'All'>;
  fabric: string;
  origin: string;
  sizes: string[];
  sprite: SpriteBox;
}

export const RUNWAY_LOOKS: RunwayLook[] = [
  {
    index: 0,
    number: '01',
    title: 'Eko Indigo Grand Agbada',
    silhouette: 'Menswear',
    craft: 'Gold Geometric Embroidery',
    origin: 'Lagos',
    note: 'Three-piece sweeping midnight indigo Agbada finished with hand-couched metallic gold motifs and a structured Yoruba Fila.',
    department: 'Agbada',
    sprite: { sheet: MODELS_SHEET_A, x0: 30, y0: 64, x1: 268, y1: 700 },
  },
  {
    index: 1,
    number: '02',
    title: 'Iseyin Emerald Iro & Buba',
    silhouette: 'Womenswear',
    craft: 'Hand-Loomed Aso-Oke',
    origin: 'Iseyin, Oyo',
    note: 'Architectural flared peplum Buba paired with a column wrapper, pleated emerald-gold Gele, and polished coral strands.',
    department: 'Iro & Buba',
    sprite: { sheet: MODELS_SHEET_A, x0: 320, y0: 64, x1: 512, y1: 703 },
  },
  {
    index: 2,
    number: '03',
    title: 'Kano Burgundy Velvet Agbada',
    silhouette: 'Menswear',
    craft: 'Antique Gold Dagi Stitch',
    origin: 'Kano',
    note: 'Heavyweight silk-pile wine velvet draped over tailored Sokoto trousers with northern ceremonial gold bullion embroidery.',
    department: 'Agbada',
    sprite: { sheet: MODELS_SHEET_A, x0: 578, y0: 64, x1: 804, y1: 698 },
  },
  {
    index: 3,
    number: '04',
    title: 'Zaria Terracotta Ankara Gown',
    silhouette: 'Womenswear',
    craft: 'Sculpted Wax-Resist Print',
    origin: 'Kaduna',
    note: 'Architectural puffed-shoulder column dress in burnt rust and ochre wax-resist cotton, belted with hammered bronze.',
    department: 'Ankara',
    sprite: { sheet: MODELS_SHEET_A, x0: 873, y0: 64, x1: 1059, y1: 702 },
  },
  {
    index: 4,
    number: '05',
    title: 'Victoria Sapphire Brocade Agbada',
    silhouette: 'Menswear',
    craft: 'Lustrous Guinea Damask',
    origin: 'Lagos Island',
    note: 'Sovereign sapphire damask brocade animated by dense silver-thread chest embroidery and crisp folded cape sleeves.',
    department: 'Agbada',
    sprite: { sheet: MODELS_SHEET_A, x0: 1121, y0: 64, x1: 1348, y1: 701 },
  },
  {
    index: 5,
    number: '06',
    title: 'Abeokuta Plum Adire Bubu',
    silhouette: 'Womenswear',
    craft: 'Hand-Dyed Resist Silk',
    origin: 'Abeokuta, Ogun',
    note: 'Fluid aubergine mulberry silk dyed by master artisans in Abeokuta, crowned with a hand-beaded gold collar.',
    department: 'Adire',
    sprite: { sheet: MODELS_SHEET_B, x0: 32, y0: 64, x1: 251, y1: 734 },
  },
  {
    index: 6,
    number: '07',
    title: 'Ikoyi Olive Tailored Agbada',
    silhouette: 'Menswear',
    craft: 'Minimalist Bronze Stitch',
    origin: 'Ikoyi, Lagos',
    note: 'Contemporary sharp-shouldered forest olive wool-silk Agbada detailed with tonal antique-bronze linear needlework.',
    department: 'Agbada',
    sprite: { sheet: MODELS_SHEET_B, x0: 308, y0: 64, x1: 525, y1: 734 },
  },
  {
    index: 7,
    number: '08',
    title: 'Benin Crimson Lace Ensemble',
    silhouette: 'Womenswear',
    craft: 'Guipure Lace & Edo Coral',
    origin: 'Benin City, Edo',
    note: 'Boned crimson French guipure lace corset blouse and flared mermaid wrapper styled with tiered royal coral beads.',
    department: 'Iro & Buba',
    sprite: { sheet: MODELS_SHEET_B, x0: 602, y0: 64, x1: 787, y1: 735 },
  },
  {
    index: 8,
    number: '09',
    title: 'Ogun Espresso Aso-Oke Agbada',
    silhouette: 'Menswear',
    craft: 'Strip-Woven Metallic Loom',
    origin: 'Ijebu-Ode, Ogun',
    note: 'Rich espresso narrow-strip Aso-Oke interwoven with vertical champagne-gold lurex threads and recessed tonal embroidery.',
    department: 'Aso-Oke',
    sprite: { sheet: MODELS_SHEET_B, x0: 850, y0: 64, x1: 1088, y1: 735 },
  },
  {
    index: 9,
    number: '10',
    title: 'Saffron Draped Aso-Oke Gown',
    silhouette: 'Womenswear',
    craft: 'Ochre & Indigo Strip Weave',
    origin: 'Ibadan, Oyo',
    note: 'One-shoulder hand-loomed saffron and indigo evening gown featuring a sweeping floor-length draped cape sleeve.',
    department: 'Aso-Oke',
    sprite: { sheet: MODELS_SHEET_B, x0: 1126, y0: 64, x1: 1332, y1: 733 },
  },
];

export const RUNWAY_ITEMS: RunwayItem[] = [
  // Look 01
  {
    id: 'look-01-a',
    lookIndex: 0,
    lookNumber: '01',
    name: 'Eko Indigo Grand Agbada',
    price: 1250000,
    category: 'Agbada',
    fabric: 'Heavyweight polished cotton-silk with gold thread',
    origin: 'Lagos',
    sizes: ['M', 'L', 'XL', 'XXL', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 22, y0: 50, x1: 254, y1: 404 },
  },
  {
    id: 'look-01-b',
    lookIndex: 0,
    lookNumber: '01',
    name: 'Gold-Crest Yoruba Fila',
    price: 145000,
    category: 'Accessories',
    fabric: 'Structured indigo Aso-Oke with gold embroidery',
    origin: 'Lagos',
    sizes: ['22"', '22.5"', '23"', '23.5"'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 56, y0: 530, x1: 221, y1: 690 },
  },
  // Look 02
  {
    id: 'look-02-a',
    lookIndex: 1,
    lookNumber: '02',
    name: 'Emerald Peplum Buba',
    price: 680000,
    category: 'Iro & Buba',
    fabric: 'Hand-loomed emerald supernet Aso-Oke',
    origin: 'Iseyin, Oyo',
    sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 296, y0: 64, x1: 530, y1: 288 },
  },
  {
    id: 'look-02-b',
    lookIndex: 1,
    lookNumber: '02',
    name: 'Emerald Gold Auto-Gele',
    price: 165000,
    category: 'Accessories',
    fabric: 'Pleated metallic-stripe handwoven Aso-Oke',
    origin: 'Iseyin, Oyo',
    sizes: ['One Size'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 302, y0: 512, x1: 524, y1: 706 },
  },
  // Look 03
  {
    id: 'look-03-a',
    lookIndex: 2,
    lookNumber: '03',
    name: 'Burgundy Velvet Agbada',
    price: 1480000,
    category: 'Agbada',
    fabric: 'Silk-blend velvet with antique gold bullion',
    origin: 'Kano',
    sizes: ['M', 'L', 'XL', 'XXL', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 571, y0: 50, x1: 805, y1: 406 },
  },
  {
    id: 'look-03-b',
    lookIndex: 2,
    lookNumber: '03',
    name: 'Crested Suede Loafers',
    price: 340000,
    category: 'Accessories',
    fabric: 'Italian calf suede, gold crest stitch, leather sole',
    origin: 'Lagos',
    sizes: ['41', '42', '43', '44', '45'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 575, y0: 516, x1: 802, y1: 689 },
  },
  // Look 04
  {
    id: 'look-04-a',
    lookIndex: 3,
    lookNumber: '04',
    name: 'Terracotta Ankara Gown',
    price: 590000,
    category: 'Ankara',
    fabric: 'Sculpted premium wax-resist cotton, silk lining',
    origin: 'Kaduna',
    sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 869, y0: 48, x1: 1057, y1: 408 },
  },
  {
    id: 'look-04-b',
    lookIndex: 3,
    lookNumber: '04',
    name: 'Hammered Bronze Belt',
    price: 210000,
    category: 'Accessories',
    fabric: 'Hand-forged brass with aged bronze patina',
    origin: 'Benin City, Edo',
    sizes: ['S/M', 'M/L'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 851, y0: 564, x1: 1075, y1: 666 },
  },
  // Look 05
  {
    id: 'look-05-a',
    lookIndex: 4,
    lookNumber: '05',
    name: 'Sapphire Brocade Agbada',
    price: 1180000,
    category: 'Agbada',
    fabric: 'Heavy Guinea damask with silver geometric embroidery',
    origin: 'Lagos Island',
    sizes: ['M', 'L', 'XL', 'XXL', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 1122, y0: 50, x1: 1356, y1: 406 },
  },
  {
    id: 'look-05-b',
    lookIndex: 4,
    lookNumber: '05',
    name: 'Silver-Trim Damask Fila',
    price: 135000,
    category: 'Accessories',
    fabric: 'Sapphire brocade with braided silver piping',
    origin: 'Lagos Island',
    sizes: ['22"', '22.5"', '23"', '23.5"'],
    sprite: { sheet: PRODUCTS_SHEET_A, x0: 1152, y0: 532, x1: 1325, y1: 689 },
  },
  // Look 06
  {
    id: 'look-06-a',
    lookIndex: 5,
    lookNumber: '06',
    name: 'Plum Silk Adire Bubu',
    price: 760000,
    category: 'Adire',
    fabric: 'Hand-dyed mulberry silk with glass-bead neckline',
    origin: 'Abeokuta, Ogun',
    sizes: ['One Size', 'Petite', 'Tall'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 38, y0: 44, x1: 241, y1: 443 },
  },
  {
    id: 'look-06-b',
    lookIndex: 5,
    lookNumber: '06',
    name: 'Velvet Beaded Clutch',
    price: 285000,
    category: 'Accessories',
    fabric: 'Aubergine silk velvet, ornate brass-bead clasp',
    origin: 'Lagos',
    sizes: ['One Size'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 29, y0: 552, x1: 250, y1: 701 },
  },
  // Look 07
  {
    id: 'look-07-a',
    lookIndex: 6,
    lookNumber: '07',
    name: 'Olive Tailored Agbada',
    price: 1320000,
    category: 'Agbada',
    fabric: 'Tropical wool-silk blend with bronze stitchwork',
    origin: 'Ikoyi, Lagos',
    sizes: ['M', 'L', 'XL', 'XXL', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 285, y0: 45, x1: 535, y1: 441 },
  },
  {
    id: 'look-07-b',
    lookIndex: 6,
    lookNumber: '07',
    name: 'Bronze-Thread Mules',
    price: 310000,
    category: 'Accessories',
    fabric: 'Full-grain olive calfskin with metallic scroll stitch',
    origin: 'Lagos',
    sizes: ['41', '42', '43', '44', '45'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 288, y0: 566, x1: 538, y1: 707 },
  },
  // Look 08
  {
    id: 'look-08-a',
    lookIndex: 7,
    lookNumber: '08',
    name: 'Crimson Lace Corset',
    price: 820000,
    category: 'Iro & Buba',
    fabric: 'Hand-appliquéd French guipure lace, silk boning',
    origin: 'Benin City, Edo',
    sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 569, y0: 42, x1: 809, y1: 338 },
  },
  {
    id: 'look-08-b',
    lookIndex: 7,
    lookNumber: '08',
    name: 'Royal Edo Coral Collar',
    price: 940000,
    category: 'Accessories',
    fabric: 'Four-tier natural red cylindrical coral, gold clasp',
    origin: 'Benin City, Edo',
    sizes: ['16"', '18"'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 589, y0: 468, x1: 788, y1: 728 },
  },
  // Look 09
  {
    id: 'look-09-a',
    lookIndex: 8,
    lookNumber: '09',
    name: 'Espresso Aso-Oke Agbada',
    price: 1560000,
    category: 'Aso-Oke',
    fabric: 'Hand-loomed espresso cotton with champagne gold weave',
    origin: 'Ijebu-Ode, Ogun',
    sizes: ['M', 'L', 'XL', 'XXL', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 839, y0: 44, x1: 1104, y1: 440 },
  },
  {
    id: 'look-09-b',
    lookIndex: 8,
    lookNumber: '09',
    name: 'Striped Loom Fila',
    price: 155000,
    category: 'Accessories',
    fabric: 'Matching narrow-strip espresso and gold Aso-Oke',
    origin: 'Ijebu-Ode, Ogun',
    sizes: ['22"', '22.5"', '23"', '23.5"'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 860, y0: 535, x1: 1069, y1: 706 },
  },
  // Look 10
  {
    id: 'look-10-a',
    lookIndex: 9,
    lookNumber: '10',
    name: 'Saffron Cape Aso-Oke Gown',
    price: 980000,
    category: 'Aso-Oke',
    fabric: 'Saffron and indigo strip-woven cotton-silk Aso-Oke',
    origin: 'Ibadan, Oyo',
    sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 1185, y0: 43, x1: 1339, y1: 442 },
  },
  {
    id: 'look-10-b',
    lookIndex: 9,
    lookNumber: '10',
    name: 'Saffron Gold Auto-Gele',
    price: 170000,
    category: 'Accessories',
    fabric: 'Sculpted metallic saffron pleated Aso-Oke',
    origin: 'Ibadan, Oyo',
    sizes: ['One Size'],
    sprite: { sheet: PRODUCTS_SHEET_B, x0: 1125, y0: 519, x1: 1353, y1: 718 },
  },
];

// Depth stops from d = -1 (exiting right past the rail) to d = 5 (entering from the left haze)
export const KX = [1.2, 0.744, 0.496, 0.346, 0.235, 0.15, 0.085] as const;
export const KF = [1.14, 0.89, 0.777, 0.704, 0.651, 0.616, 0.59] as const;
export const KH = [1.18, 0.832, 0.574, 0.436, 0.334, 0.258, 0.19] as const;
export const KB = [0, 0, 1.5, 4, 8, 12, 17] as const;
export const KO = [1, 1, 1, 1, 0.86, 0.5, 0] as const;

export function formatNaira(amount: number): string {
  return '₦' + amount.toLocaleString('en-NG');
}

export function wrap(x: number, n: number): number {
  return ((x % n) + n) % n;
}

export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}
