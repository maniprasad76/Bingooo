import { DEFAULT_PRINT_AREAS, type GarmentStyle, type PrintAreas } from './printAreas';

export interface MeasurementRow {
  size: string;
  chest: string;
  length?: string;
  height?: string;
  shoulder?: string;
  sleeve?: string;
}

export interface StudioGarmentColor {
  id: string;
  name: string;
  hex: string;
  textContrast: string;
  frontImageUrl: string;
  backImageUrl?: string;
  isActive: boolean;
}

export interface StudioGarmentConfig {
  id: string;
  name: string;
  shortName?: string;
  style: GarmentStyle;
  price: number;
  compareAtPrice: number | null;
  description: string;
  isActive: boolean;
  sizes: string[];
  activeSizes: string[];
  sizeMeasurements: {
    in: MeasurementRow[];
    cm?: MeasurementRow[];
  };
  colors: StudioGarmentColor[];
  printAreas?: PrintAreas;
}

export const STUDIO_MOCKUP_BY_STYLE: Record<GarmentStyle, { FRONT: string; BACK: string }> = {
  tshirt: {
    FRONT: '/studio/tshirt-front.png',
    BACK: '/studio/tshirt-back.png',
  },
  hoodie: {
    FRONT: '/studio/hoodie-front.png',
    BACK: '/studio/hoodie-back.png',
  },
  polo: {
    FRONT: '/studio/polo-front.png',
    BACK: '/studio/polo-back.png',
  },
};

export const DEFAULT_MEASUREMENTS_BY_STYLE: Record<
  GarmentStyle,
  { in: MeasurementRow[]; cm: MeasurementRow[] }
> = {
  tshirt: {
    in: [
      { size: 'XS', chest: '40', length: '27', shoulder: '19', sleeve: '8' },
      { size: 'S', chest: '42', length: '27.5', shoulder: '20', sleeve: '8.5' },
      { size: 'M', chest: '44', length: '28', shoulder: '21', sleeve: '9' },
      { size: 'L', chest: '46', length: '28.5', shoulder: '22', sleeve: '9.5' },
      { size: 'XL', chest: '48', length: '29', shoulder: '23', sleeve: '10' },
      { size: 'XXL', chest: '50', length: '29.5', shoulder: '24', sleeve: '10.5' },
    ],
    cm: [
      { size: 'XS', chest: '102', length: '69', shoulder: '48', sleeve: '20' },
      { size: 'S', chest: '107', length: '70', shoulder: '51', sleeve: '22' },
      { size: 'M', chest: '112', length: '71', shoulder: '53', sleeve: '23' },
      { size: 'L', chest: '117', length: '72', shoulder: '56', sleeve: '24' },
      { size: 'XL', chest: '122', length: '74', shoulder: '58', sleeve: '25' },
      { size: 'XXL', chest: '127', length: '75', shoulder: '61', sleeve: '27' },
    ],
  },
  hoodie: {
    in: [
      { size: 'XS', chest: '40', height: '24.5' },
      { size: 'S', chest: '42', height: '25' },
      { size: 'M', chest: '44', height: '26' },
      { size: 'L', chest: '46', height: '27' },
      { size: 'XL', chest: '48', height: '28' },
      { size: 'XXL', chest: '50', height: '29' },
    ],
    cm: [
      { size: 'XS', chest: '102', height: '62' },
      { size: 'S', chest: '107', height: '64' },
      { size: 'M', chest: '112', height: '66' },
      { size: 'L', chest: '117', height: '69' },
      { size: 'XL', chest: '122', height: '71' },
      { size: 'XXL', chest: '127', height: '74' },
    ],
  },
  polo: {
    in: [
      { size: 'S', chest: '38', length: '27', shoulder: '17', sleeve: '8.5' },
      { size: 'M', chest: '40', length: '28', shoulder: '17.5', sleeve: '9' },
      { size: 'L', chest: '42', length: '29', shoulder: '18', sleeve: '9.5' },
      { size: 'XL', chest: '44', length: '30', shoulder: '18.5', sleeve: '10' },
      { size: 'XXL', chest: '46', length: '31', shoulder: '19', sleeve: '10.5' },
      { size: '36', chest: '36', length: '26', shoulder: '16', sleeve: '8' },
      { size: '38', chest: '38', length: '27', shoulder: '17', sleeve: '8.5' },
      { size: '40', chest: '40', length: '28', shoulder: '17.5', sleeve: '9' },
      { size: '42', chest: '42', length: '29', shoulder: '18', sleeve: '9.5' },
      { size: '44', chest: '44', length: '30', shoulder: '18.5', sleeve: '10' },
      { size: '46', chest: '46', length: '31', shoulder: '19', sleeve: '10.5' },
    ],
    cm: [
      { size: 'S', chest: '97', length: '68', shoulder: '43', sleeve: '22' },
      { size: 'M', chest: '102', length: '71', shoulder: '44', sleeve: '23' },
      { size: 'L', chest: '107', length: '74', shoulder: '46', sleeve: '24' },
      { size: 'XL', chest: '112', length: '76', shoulder: '47', sleeve: '25' },
      { size: 'XXL', chest: '117', length: '79', shoulder: '48', sleeve: '27' },
      { size: '36', chest: '91', length: '66', shoulder: '41', sleeve: '20' },
      { size: '38', chest: '97', length: '68', shoulder: '43', sleeve: '22' },
      { size: '40', chest: '102', length: '71', shoulder: '44', sleeve: '23' },
      { size: '42', chest: '107', length: '74', shoulder: '46', sleeve: '24' },
      { size: '44', chest: '112', length: '76', shoulder: '47', sleeve: '25' },
      { size: '46', chest: '117', length: '79', shoulder: '48', sleeve: '27' },
    ],
  },
};

export const FALLBACK_STUDIO_GARMENTS: StudioGarmentConfig[] = [
  {
    id: 'oversized',
    name: 'Oversized T-Shirt (240 GSM)',
    shortName: 'OVERSIZED',
    style: 'tshirt',
    description: '240 GSM Loopknit French Terry Cotton · Drop-Shoulder Fit',
    price: 699,
    compareAtPrice: 1399,
    isActive: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    activeSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeMeasurements: DEFAULT_MEASUREMENTS_BY_STYLE.tshirt,
    colors: [
      { id: 'black', name: 'Black', hex: '#171717', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'white', name: 'White', hex: '#FFFFFF', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'beige', name: 'Beige', hex: '#D8C8B1', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
    ],
    printAreas: DEFAULT_PRINT_AREAS.tshirt,
  },
  {
    id: 'hoodie',
    name: 'Heavyweight Hoodie (430 GSM)',
    shortName: 'HOODIE',
    style: 'hoodie',
    description: '430 GSM Heavyweight Drop-Shoulder Brushed Fleece Hoodie',
    price: 849,
    compareAtPrice: 1699,
    isActive: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    activeSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeMeasurements: DEFAULT_MEASUREMENTS_BY_STYLE.hoodie,
    colors: [
      { id: 'black', name: 'Black', hex: '#171717', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'white', name: 'White', hex: '#FFFFFF', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'beige', name: 'Beige', hex: '#D8C8B1', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'red', name: 'Red', hex: '#E6321C', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
    ],
    printAreas: DEFAULT_PRINT_AREAS.hoodie,
  },
  {
    id: 'tshirt',
    name: 'Classic T-Shirt (240 GSM)',
    shortName: 'T-SHIRT',
    style: 'tshirt',
    description: '100% Combed Cotton Classic Crewneck',
    price: 699,
    compareAtPrice: 1399,
    isActive: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    activeSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeMeasurements: DEFAULT_MEASUREMENTS_BY_STYLE.tshirt,
    colors: [
      { id: 'black', name: 'Black', hex: '#171717', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'white', name: 'White', hex: '#FFFFFF', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'beige', name: 'Beige', hex: '#D8C8B1', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'red', name: 'Red', hex: '#E6321C', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
    ],
    printAreas: DEFAULT_PRINT_AREAS.tshirt,
  },
  {
    id: 'polo',
    name: 'Classic Piqué Polo (220 GSM)',
    shortName: 'POLO',
    style: 'polo',
    description: '220 GSM Honeycomb Matty Cotton · Structured Collar Fit',
    price: 699,
    compareAtPrice: 1399,
    isActive: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    activeSizes: ['S', 'M', 'L', 'XL', 'XXL'],
    sizeMeasurements: DEFAULT_MEASUREMENTS_BY_STYLE.polo,
    colors: [
      { id: 'black', name: 'Black', hex: '#171717', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'white', name: 'White', hex: '#FFFFFF', textContrast: '#171717', frontImageUrl: '', backImageUrl: '', isActive: true },
      { id: 'teal', name: 'Ocean Teal', hex: '#0F3540', textContrast: '#FFFFFF', frontImageUrl: '', backImageUrl: '', isActive: true },
    ],
    printAreas: DEFAULT_PRINT_AREAS.polo,
  },
];

/** Fill in standard style measurements if admin saved a garment without chart rows yet. */
export function resolveGarmentMeasurements(garment: StudioGarmentConfig): {
  in: MeasurementRow[];
  cm: MeasurementRow[];
} {
  const defaults = DEFAULT_MEASUREMENTS_BY_STYLE[garment.style] || DEFAULT_MEASUREMENTS_BY_STYLE.tshirt;
  const hasIn = Array.isArray(garment.sizeMeasurements?.in) && garment.sizeMeasurements.in.length > 0;
  const hasCm = Array.isArray(garment.sizeMeasurements?.cm) && garment.sizeMeasurements.cm.length > 0;
  return {
    in: hasIn ? garment.sizeMeasurements.in : defaults.in,
    cm: hasCm ? garment.sizeMeasurements.cm! : defaults.cm,
  };
}
