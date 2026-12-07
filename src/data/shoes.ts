export interface ShoeTheme {
  bgA: string;
  bgB: string;
  bgDeep: string;
  glow: string;
  ink: string;
  sub: string;
  esp: string;
  gold: string;
  burnt: string;
  tip: string;
  pale: string;
  sh: string;
  disc: string;
  keyInk: string;
  hexS: string;
}

export interface ShoeModel {
  num: string;
  name: string;
  model: string;
  isNew: boolean;
  isDark?: boolean;
  w: number;
  h: number;
  bbox: [number, number, number, number];
  url: string;
  sheet: boolean;
  tagline: string;
  weightGrams: number;
  dropMm: number;
  energyReturn: string;
  theme: ShoeTheme;
}

export const SHEET_A =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_111544_6033edfa-72b6-4565-bea5-98af606a7577.png';
export const SHEET_B =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_071531_25726926-dfbe-42fd-9a1b-4d359b7cbfd6.png';
export const SINGLE_VOLT =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_064931_d6df0d15-119a-4b3c-92ab-fa3f5edaa476.png';

export const SHOES: ShoeModel[] = [
  {
    num: '01',
    name: 'Glacier',
    model: 'Polar Glide',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.3516, 0.0582, 0.6364, 0.4401],
    url: SHEET_A,
    sheet: true,
    tagline: 'Crisp sub-zero mesh engineered for cold-weather tempo sessions.',
    weightGrams: 214,
    dropMm: 8,
    energyReturn: '84%',
    theme: {
      bgA: '#9AA8BD', bgB: '#E2E8F1', bgDeep: '#6F7F99', glow: '#F2F6FB',
      ink: '#1E2A44', sub: '#3E4E6A', esp: '#1E2A44', gold: '#A9C3E6',
      burnt: '#5E7690', tip: '#7FA6D6', pale: '#EEF2F8', sh: '#1E2A44',
      disc: '#EAF0F7', keyInk: '#1E2A44', hexS: '#1E2A44',
    },
  },
  {
    num: '02',
    name: 'Aqua',
    model: 'Wave Shift',
    isNew: true,
    w: 3504,
    h: 2336,
    bbox: [0.6815, 0.5214, 0.9823, 0.9264],
    url: SHEET_B,
    sheet: true,
    tagline: 'Hydro-wicking upper channels airflow across coastal humidity.',
    weightGrams: 210,
    dropMm: 8,
    energyReturn: '86%',
    theme: {
      bgA: '#7DB4D6', bgB: '#DDEFF8', bgDeep: '#4C8DB8', glow: '#F0FAFF',
      ink: '#12304A', sub: '#2D5470', esp: '#12304A', gold: '#6FE0DE',
      burnt: '#1E6E74', tip: '#3CC1C0', pale: '#EAF6FC', sh: '#12304A',
      disc: '#E6F4FA', keyInk: '#12304A', hexS: '#12304A',
    },
  },
  {
    num: '03',
    name: 'Olive',
    model: 'Moss Trail',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.3482, 0.0539, 0.6501, 0.4572],
    url: SHEET_B,
    sheet: true,
    tagline: 'Reinforced mudguard weave paired with high-traction lug geometry.',
    weightGrams: 226,
    dropMm: 6,
    energyReturn: '81%',
    theme: {
      bgA: '#BFAF78', bgB: '#EFE6C6', bgDeep: '#9A8A50', glow: '#FBF6E2',
      ink: '#33300F', sub: '#57532A', esp: '#33300F', gold: '#D9D08A',
      burnt: '#5F6A2E', tip: '#A3B04E', pale: '#F8F3DE', sh: '#3D3510',
      disc: '#F3EEDB', keyInk: '#33300F', hexS: '#33300F',
    },
  },
  {
    num: '04',
    name: 'Volt',
    model: 'Volt Surge',
    isNew: false,
    isDark: true,
    w: 2048,
    h: 1360,
    bbox: [0.166, 0.0824, 0.832, 0.9294],
    url: SINGLE_VOLT,
    sheet: false,
    tagline: 'High-visibility reflective yarn calibrated for night-track sprints.',
    weightGrams: 205,
    dropMm: 8,
    energyReturn: '88%',
    theme: {
      bgA: '#2B2D2A', bgB: '#4A4D47', bgDeep: '#1A1B19', glow: '#5E625A',
      ink: '#F1F0E6', sub: '#B9BBAE', esp: '#1E1E1E', gold: '#C8F04A',
      burnt: '#C8F04A', tip: '#C8F04A', pale: '#E4F5A8', sh: '#000000',
      disc: '#ECEDE6', keyInk: '#1E1E1E', hexS: '#C8F04A',
    },
  },
  {
    num: '05',
    name: 'Sandstone',
    model: 'Dune Pacer',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.016, 0.0557, 0.3168, 0.4572],
    url: SHEET_B,
    sheet: true,
    tagline: 'Dust-shielded open knit built for long desert tarmac miles.',
    weightGrams: 218,
    dropMm: 8,
    energyReturn: '83%',
    theme: {
      bgA: '#D2A47A', bgB: '#F4DEC4', bgDeep: '#B07E52', glow: '#FFF0DE',
      ink: '#3B2416', sub: '#6A4630', esp: '#3B2416', gold: '#E8BE8C',
      burnt: '#7A4A2A', tip: '#C98A55', pale: '#FBEBDA', sh: '#5A3418',
      disc: '#F6ECE2', keyInk: '#3B2416', hexS: '#3B2416',
    },
  },
  {
    num: '06',
    name: 'Ember',
    model: 'Aero Drift',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.0297, 0.0591, 0.3162, 0.4392],
    url: SHEET_A,
    sheet: true,
    tagline: 'Signature flagship runner balancing plush cushioning and snap.',
    weightGrams: 218,
    dropMm: 8,
    energyReturn: '85%',
    theme: {
      bgA: '#EC8961', bgB: '#FBCDAA', bgDeep: '#CD5C34', glow: '#FFE2C8',
      ink: '#2A1A14', sub: '#5A3426', esp: '#3A1D0E', gold: '#F6A35C',
      burnt: '#C2461A', tip: '#FF8A3C', pale: '#FCE4D4', sh: '#78280E',
      disc: '#F4E9E2', keyInk: '#2A1A14', hexS: '#3A1D0E',
    },
  },
  {
    num: '07',
    name: 'Coral',
    model: 'Reef Dash',
    isNew: true,
    w: 3504,
    h: 2336,
    bbox: [0.0291, 0.5248, 0.3162, 0.9084],
    url: SHEET_A,
    sheet: true,
    tagline: 'Featherweight monofilament midfoot cage with explosive toe-off.',
    weightGrams: 208,
    dropMm: 7,
    energyReturn: '87%',
    theme: {
      bgA: '#E9705F', bgB: '#FCCBC0', bgDeep: '#C94A3C', glow: '#FFE4DC',
      ink: '#4A1410', sub: '#7A2C24', esp: '#4A1410', gold: '#FF9C88',
      burnt: '#B8322A', tip: '#FF6F5B', pale: '#FDE3DC', sh: '#7A1E14',
      disc: '#FAEAE6', keyInk: '#4A1410', hexS: '#4A1410',
    },
  },
  {
    num: '08',
    name: 'Rose',
    model: 'Bloom Rise',
    isNew: true,
    w: 3504,
    h: 2336,
    bbox: [0.3482, 0.5214, 0.6501, 0.9255],
    url: SHEET_B,
    sheet: true,
    tagline: 'Anatomical heel bevel softens impact during recovery runs.',
    weightGrams: 215,
    dropMm: 9,
    energyReturn: '84%',
    theme: {
      bgA: '#E99CB1', bgB: '#FBDDE6', bgDeep: '#CC6F8A', glow: '#FFF0F4',
      ink: '#4A1626', sub: '#7A3A4E', esp: '#4A1626', gold: '#F7A9BE',
      burnt: '#D0607A', tip: '#E57D98', pale: '#FDEAF0', sh: '#6E2238',
      disc: '#FBEFF3', keyInk: '#4A1626', hexS: '#4A1626',
    },
  },
  {
    num: '09',
    name: 'Burgundy',
    model: 'Ruby Pulse',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.6809, 0.0539, 0.9823, 0.4572],
    url: SHEET_B,
    sheet: true,
    tagline: 'Dual-zone carbon torsion spine tuned for marathon cadence.',
    weightGrams: 212,
    dropMm: 8,
    energyReturn: '86%',
    theme: {
      bgA: '#B5586B', bgB: '#EDB5C0', bgDeep: '#8E3446', glow: '#F8DDE3',
      ink: '#3A0E18', sub: '#5E2232', esp: '#3A0E18', gold: '#F3C3C8',
      burnt: '#6E1F2E', tip: '#D9707F', pale: '#F6DCE1', sh: '#4A0E1C',
      disc: '#F6E8EB', keyInk: '#3A0E18', hexS: '#3A0E18',
    },
  },
  {
    num: '10',
    name: 'Lavender',
    model: 'Lilac Float',
    isNew: false,
    w: 3504,
    h: 2336,
    bbox: [0.6747, 0.0591, 0.9623, 0.4401],
    url: SHEET_A,
    sheet: true,
    tagline: 'Ultra-plush nitrogen foam stack for effortless daily mileage.',
    weightGrams: 216,
    dropMm: 10,
    energyReturn: '85%',
    theme: {
      bgA: '#AA97DD', bgB: '#E8DFF8', bgDeep: '#8670C4', glow: '#F6F1FF',
      ink: '#2A1E52', sub: '#4C3E7A', esp: '#2A1E52', gold: '#C9B8F2',
      burnt: '#6A4FB8', tip: '#9A80E0', pale: '#F1ECFC', sh: '#2A1E52',
      disc: '#F1ECFA', keyInk: '#2A1E52', hexS: '#2A1E52',
    },
  },
  {
    num: '11',
    name: 'Navy',
    model: 'Dusk Racer',
    isNew: false,
    isDark: true,
    w: 3504,
    h: 2336,
    bbox: [0.3527, 0.524, 0.6364, 0.9092],
    url: SHEET_A,
    sheet: true,
    tagline: 'Gold-threaded midfoot lockdown tuned for twilight tempo efforts.',
    weightGrams: 209,
    dropMm: 8,
    energyReturn: '87%',
    theme: {
      bgA: '#22305E', bgB: '#3E5191', bgDeep: '#141D3E', glow: '#5468A8',
      ink: '#F4EFE2', sub: '#B9C0D8', esp: '#1D2C5A', gold: '#F4C430',
      burnt: '#F4C430', tip: '#F4C430', pale: '#F4D35E', sh: '#05091A',
      disc: '#E9ECF4', keyInk: '#1D2C5A', hexS: '#F4C430',
    },
  },
  {
    num: '12',
    name: 'Panda',
    model: 'Mono Flux',
    isNew: true,
    w: 3504,
    h: 2336,
    bbox: [0.016, 0.5231, 0.3168, 0.9264],
    url: SHEET_B,
    sheet: true,
    tagline: 'Minimalist monochrome weave with carbon-black outsole traction.',
    weightGrams: 214,
    dropMm: 8,
    energyReturn: '85%',
    theme: {
      bgA: '#A9A9A9', bgB: '#EFEFEF', bgDeep: '#858585', glow: '#FFFFFF',
      ink: '#151515', sub: '#444444', esp: '#151515', gold: '#E6E6E6',
      burnt: '#151515', tip: '#5A5A5A', pale: '#F4F4F4', sh: '#111111',
      disc: '#F2F2F2', keyInk: '#151515', hexS: '#151515',
    },
  },
];

export const START_IDX = 5; // #06 Ember (Aero Drift)

export const SIZES = [
  { us: '7', eu: '40', uk: '6', cm: '25.0' },
  { us: '7.5', eu: '40.5', uk: '6.5', cm: '25.5' },
  { us: '8', eu: '41', uk: '7', cm: '26.0' },
  { us: '8.5', eu: '42', uk: '7.5', cm: '26.5' },
  { us: '9', eu: '42.5', uk: '8', cm: '27.0' },
  { us: '9.5', eu: '43', uk: '8.5', cm: '27.5' },
  { us: '10', eu: '44', uk: '9', cm: '28.0' },
  { us: '10.5', eu: '44.5', uk: '9.5', cm: '28.5' },
  { us: '11', eu: '45', uk: '10', cm: '29.0' },
  { us: '11.5', eu: '45.5', uk: '10.5', cm: '29.5' },
  { us: '12', eu: '46', uk: '11', cm: '30.0' },
  { us: '13', eu: '47.5', uk: '12', cm: '31.0' },
];

export function proxyUrl(resultUrl: string, width: number): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(resultUrl)}&w=${width}&q=85`;
}

export function shoeAr(shoe: ShoeModel): number {
  const [x0, y0, x1, y1] = shoe.bbox;
  const bw = x1 - x0;
  const bh = y1 - y0;
  return (bw * shoe.w) / (bh * shoe.h);
}

export const BOX_AR = Math.max(...SHOES.map(shoeAr));
