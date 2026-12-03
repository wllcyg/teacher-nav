export type ElementCategory =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble'
  | 'lanthanide'
  | 'actinide';

export interface ElementCategoryMeta {
  id: ElementCategory;
  label: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  textColor: string;
}

export const ELEMENT_CATEGORIES: ElementCategoryMeta[] = [
  { id: 'alkali', label: '碱金属', cardBg: 'bg-rose-50/90', cardBorder: 'border-rose-200', badgeBg: 'bg-rose-100 text-rose-700', textColor: 'text-rose-800' },
  { id: 'alkaline', label: '碱土金属', cardBg: 'bg-amber-50/90', cardBorder: 'border-amber-200', badgeBg: 'bg-amber-100 text-amber-800', textColor: 'text-amber-900' },
  { id: 'transition', label: '过渡金属', cardBg: 'bg-sky-50/85', cardBorder: 'border-sky-200', badgeBg: 'bg-sky-100 text-sky-700', textColor: 'text-sky-900' },
  { id: 'post-transition', label: '其他金属', cardBg: 'bg-teal-50/85', cardBorder: 'border-teal-200', badgeBg: 'bg-teal-100 text-teal-700', textColor: 'text-teal-900' },
  { id: 'metalloid', label: '类金属', cardBg: 'bg-lime-50/85', cardBorder: 'border-lime-200', badgeBg: 'bg-lime-100 text-lime-800', textColor: 'text-lime-900' },
  { id: 'nonmetal', label: '非金属', cardBg: 'bg-emerald-50/90', cardBorder: 'border-emerald-200', badgeBg: 'bg-emerald-100 text-emerald-800', textColor: 'text-emerald-900' },
  { id: 'halogen', label: '卤素', cardBg: 'bg-cyan-50/90', cardBorder: 'border-cyan-200', badgeBg: 'bg-cyan-100 text-cyan-800', textColor: 'text-cyan-900' },
  { id: 'noble', label: '稀有气体', cardBg: 'bg-purple-50/85', cardBorder: 'border-purple-200', badgeBg: 'bg-purple-100 text-purple-700', textColor: 'text-purple-900' },
  { id: 'lanthanide', label: '镧系元素', cardBg: 'bg-indigo-50/80', cardBorder: 'border-indigo-200', badgeBg: 'bg-indigo-100 text-indigo-700', textColor: 'text-indigo-900' },
  { id: 'actinide', label: '锕系元素', cardBg: 'bg-fuchsia-50/80', cardBorder: 'border-fuchsia-200', badgeBg: 'bg-fuchsia-100 text-fuchsia-700', textColor: 'text-fuchsia-900' },
];

export interface ElementDetail {
  summary: string;
  state: string;
  density: string;
  meltingPoint: string;
  boilingPoint: string;
  solubility: string;
  radius: string;
  valence: string;
  chemicalProps: string[];
  existence: string[];
  preparation?: {
    title: string;
    equation: string;
    method: string;
  };
  uses: { title: string; desc: string }[];
  allotropes?: string;
  compounds: string;
  relations: string;
  dailyLife: string;
  mnemonic?: string;
}

export interface ChemicalElement {
  number: number;
  symbol: string;
  name: string;
  enName: string;
  mass: string;
  neutrons: number;
  category: ElementCategory;
  period: number;
  groupLabel: string;
  gridRow: number;
  gridCol: number;
  shells: number[];
  config: string;
  juniorKey: boolean;
  detail: ElementDetail;
}

type RawTuple = [
  number,
  string,
  string,
  string,
  string,
  ElementCategory,
  number,
  string,
  number,
  number,
  number[],
  string,
];

// 118 个化学元素标准数据（IUPAC 相对原子质量与标准中文命名，基态电子层分布）
const RAW_ELEMENTS: RawTuple[] = [
  [1, 'H', '氢', 'Hydrogen', '1.008', 'nonmetal', 1, '第 IA 族', 1, 1, [1], '1s¹'],
  [2, 'He', '氦', 'Helium', '4.003', 'noble', 1, '第 0 族 (18)', 1, 18, [2], '1s²'],
  [3, 'Li', '锂', 'Lithium', '6.941', 'alkali', 2, '第 IA 族', 2, 1, [2, 1], '[He] 2s¹'],
  [4, 'Be', '铍', 'Beryllium', '9.012', 'alkaline', 2, '第 IIA 族', 2, 2, [2, 2], '[He] 2s²'],
  [5, 'B', '硼', 'Boron', '10.81', 'metalloid', 2, '第 IIIA 族', 2, 13, [2, 3], '[He] 2s² 2p¹'],
  [6, 'C', '碳', 'Carbon', '12.01', 'nonmetal', 2, '第 IVA 族', 2, 14, [2, 4], '[He] 2s² 2p²'],
  [7, 'N', '氮', 'Nitrogen', '14.01', 'nonmetal', 2, '第 VA 族', 2, 15, [2, 5], '[He] 2s² 2p³'],
  [8, 'O', '氧', 'Oxygen', '16.00', 'nonmetal', 2, '第 VIA 族', 2, 16, [2, 6], '1s² 2s² 2p⁴'],
  [9, 'F', '氟', 'Fluorine', '19.00', 'halogen', 2, '第 VIIA 族', 2, 17, [2, 7], '[He] 2s² 2p⁵'],
  [10, 'Ne', '氖', 'Neon', '20.18', 'noble', 2, '第 0 族 (18)', 2, 18, [2, 8], '[He] 2s² 2p⁶'],
  [11, 'Na', '钠', 'Sodium', '22.99', 'alkali', 3, '第 IA 族', 3, 1, [2, 8, 1], '[Ne] 3s¹'],
  [12, 'Mg', '镁', 'Magnesium', '24.31', 'alkaline', 3, '第 IIA 族', 3, 2, [2, 8, 2], '[Ne] 3s²'],
  [13, 'Al', '铝', 'Aluminum', '26.98', 'post-transition', 3, '第 IIIA 族', 3, 13, [2, 8, 3], '[Ne] 3s² 3p¹'],
  [14, 'Si', '硅', 'Silicon', '28.09', 'metalloid', 3, '第 IVA 族', 3, 14, [2, 8, 4], '[Ne] 3s² 3p²'],
  [15, 'P', '磷', 'Phosphorus', '30.97', 'nonmetal', 3, '第 VA 族', 3, 15, [2, 8, 5], '[Ne] 3s² 3p³'],
  [16, 'S', '硫', 'Sulfur', '32.06', 'nonmetal', 3, '第 VIA 族', 3, 16, [2, 8, 6], '[Ne] 3s² 3p⁴'],
  [17, 'Cl', '氯', 'Chlorine', '35.45', 'halogen', 3, '第 VIIA 族', 3, 17, [2, 8, 7], '[Ne] 3s² 3p⁵'],
  [18, 'Ar', '氩', 'Argon', '39.95', 'noble', 3, '第 0 族 (18)', 3, 18, [2, 8, 8], '[Ne] 3s² 3p⁶'],
  [19, 'K', '钾', 'Potassium', '39.10', 'alkali', 4, '第 IA 族', 4, 1, [2, 8, 8, 1], '[Ar] 4s¹'],
  [20, 'Ca', '钙', 'Calcium', '40.08', 'alkaline', 4, '第 IIA 族', 4, 2, [2, 8, 8, 2], '[Ar] 4s²'],
  [21, 'Sc', '钪', 'Scandium', '44.96', 'transition', 4, '第 IIIB 族', 4, 3, [2, 8, 9, 2], '[Ar] 3d¹ 4s²'],
  [22, 'Ti', '钛', 'Titanium', '47.87', 'transition', 4, '第 IVB 族', 4, 4, [2, 8, 10, 2], '[Ar] 3d² 4s²'],
  [23, 'V', '钒', 'Vanadium', '50.94', 'transition', 4, '第 VB 族', 4, 5, [2, 8, 11, 2], '[Ar] 3d³ 4s²'],
  [24, 'Cr', '铬', 'Chromium', '52.00', 'transition', 4, '第 VIB 族', 4, 6, [2, 8, 13, 1], '[Ar] 3d⁵ 4s¹'],
  [25, 'Mn', '锰', 'Manganese', '54.94', 'transition', 4, '第 VIIB 族', 4, 7, [2, 8, 13, 2], '[Ar] 3d⁵ 4s²'],
  [26, 'Fe', '铁', 'Iron', '55.85', 'transition', 4, '第 VIII 族', 4, 8, [2, 8, 14, 2], '[Ar] 3d⁶ 4s²'],
  [27, 'Co', '钴', 'Cobalt', '58.93', 'transition', 4, '第 VIII 族', 4, 9, [2, 8, 15, 2], '[Ar] 3d⁷ 4s²'],
  [28, 'Ni', '镍', 'Nickel', '58.69', 'transition', 4, '第 VIII 族', 4, 10, [2, 8, 16, 2], '[Ar] 3d⁸ 4s²'],
  [29, 'Cu', '铜', 'Copper', '63.55', 'transition', 4, '第 IB 族', 4, 11, [2, 8, 18, 1], '[Ar] 3d¹⁰ 4s¹'],
  [30, 'Zn', '锌', 'Zinc', '65.38', 'transition', 4, '第 IIB 族', 4, 12, [2, 8, 18, 2], '[Ar] 3d¹⁰ 4s²'],
  [31, 'Ga', '镓', 'Gallium', '69.72', 'post-transition', 4, '第 IIIA 族', 4, 13, [2, 8, 18, 3], '[Ar] 3d¹⁰ 4s² 4p¹'],
  [32, 'Ge', '锗', 'Germanium', '72.63', 'metalloid', 4, '第 IVA 族', 4, 14, [2, 8, 18, 4], '[Ar] 3d¹⁰ 4s² 4p²'],
  [33, 'As', '砷', 'Arsenic', '74.92', 'metalloid', 4, '第 VA 族', 4, 15, [2, 8, 18, 5], '[Ar] 3d¹⁰ 4s² 4p³'],
  [34, 'Se', '硒', 'Selenium', '78.97', 'nonmetal', 4, '第 VIA 族', 4, 16, [2, 8, 18, 6], '[Ar] 3d¹⁰ 4s² 4p⁴'],
  [35, 'Br', '溴', 'Bromine', '79.90', 'halogen', 4, '第 VIIA 族', 4, 17, [2, 8, 18, 7], '[Ar] 3d¹⁰ 4s² 4p⁵'],
  [36, 'Kr', '氪', 'Krypton', '83.80', 'noble', 4, '第 0 族 (18)', 4, 18, [2, 8, 18, 8], '[Ar] 3d¹⁰ 4s² 4p⁶'],
  [37, 'Rb', '铷', 'Rubidium', '85.47', 'alkali', 5, '第 IA 族', 5, 1, [2, 8, 18, 8, 1], '[Kr] 5s¹'],
  [38, 'Sr', '锶', 'Strontium', '87.62', 'alkaline', 5, '第 IIA 族', 5, 2, [2, 8, 18, 8, 2], '[Kr] 5s²'],
  [39, 'Y', '钇', 'Yttrium', '88.91', 'transition', 5, '第 IIIB 族', 5, 3, [2, 8, 18, 9, 2], '[Kr] 4d¹ 5s²'],
  [40, 'Zr', '锆', 'Zirconium', '91.22', 'transition', 5, '第 IVB 族', 5, 4, [2, 8, 18, 10, 2], '[Kr] 4d² 5s²'],
  [41, 'Nb', '铌', 'Niobium', '92.91', 'transition', 5, '第 VB 族', 5, 5, [2, 8, 18, 12, 1], '[Kr] 4d⁴ 5s¹'],
  [42, 'Mo', '钼', 'Molybdenum', '95.95', 'transition', 5, '第 VIB 族', 5, 6, [2, 8, 18, 13, 1], '[Kr] 4d⁵ 5s¹'],
  [43, 'Tc', '锝', 'Technetium', '(98)', 'transition', 5, '第 VIIB 族', 5, 7, [2, 8, 18, 13, 2], '[Kr] 4d⁵ 5s²'],
  [44, 'Ru', '钌', 'Ruthenium', '101.1', 'transition', 5, '第 VIII 族', 5, 8, [2, 8, 18, 15, 1], '[Kr] 4d⁷ 5s¹'],
  [45, 'Rh', '铑', 'Rhodium', '102.9', 'transition', 5, '第 VIII 族', 5, 9, [2, 8, 18, 16, 1], '[Kr] 4d⁸ 5s¹'],
  [46, 'Pd', '钯', 'Palladium', '106.4', 'transition', 5, '第 VIII 族', 5, 10, [2, 8, 18, 18], '[Kr] 4d¹⁰'],
  [47, 'Ag', '银', 'Silver', '107.9', 'transition', 5, '第 IB 族', 5, 11, [2, 8, 18, 18, 1], '[Kr] 4d¹⁰ 5s¹'],
  [48, 'Cd', '镉', 'Cadmium', '112.4', 'transition', 5, '第 IIB 族', 5, 12, [2, 8, 18, 18, 2], '[Kr] 4d¹⁰ 5s²'],
  [49, 'In', '铟', 'Indium', '114.8', 'post-transition', 5, '第 IIIA 族', 5, 13, [2, 8, 18, 18, 3], '[Kr] 4d¹⁰ 5s² 5p¹'],
  [50, 'Sn', '锡', 'Tin', '118.7', 'post-transition', 5, '第 IVA 族', 5, 14, [2, 8, 18, 18, 4], '[Kr] 4d¹⁰ 5s² 5p²'],
  [51, 'Sb', '锑', 'Antimony', '121.8', 'metalloid', 5, '第 VA 族', 5, 15, [2, 8, 18, 18, 5], '[Kr] 4d¹⁰ 5s² 5p³'],
  [52, 'Te', '碲', 'Tellurium', '127.6', 'metalloid', 5, '第 VIA 族', 5, 16, [2, 8, 18, 18, 6], '[Kr] 4d¹⁰ 5s² 5p⁴'],
  [53, 'I', '碘', 'Iodine', '126.9', 'halogen', 5, '第 VIIA 族', 5, 17, [2, 8, 18, 18, 7], '[Kr] 4d¹⁰ 5s² 5p⁵'],
  [54, 'Xe', '氙', 'Xenon', '131.3', 'noble', 5, '第 0 族 (18)', 5, 18, [2, 8, 18, 18, 8], '[Kr] 4d¹⁰ 5s² 5p⁶'],
  [55, 'Cs', '铯', 'Cesium', '132.9', 'alkali', 6, '第 IA 族', 6, 1, [2, 8, 18, 18, 8, 1], '[Xe] 6s¹'],
  [56, 'Ba', '钡', 'Barium', '137.3', 'alkaline', 6, '第 IIA 族', 6, 2, [2, 8, 18, 18, 8, 2], '[Xe] 6s²'],
  [57, 'La', '镧', 'Lanthanum', '138.9', 'lanthanide', 6, '镧系 (IIIB)', 8, 4, [2, 8, 18, 18, 9, 2], '[Xe] 5d¹ 6s²'],
  [58, 'Ce', '铈', 'Cerium', '140.1', 'lanthanide', 6, '镧系', 8, 5, [2, 8, 18, 19, 9, 2], '[Xe] 4f¹ 5d¹ 6s²'],
  [59, 'Pr', '镨', 'Praseodymium', '140.9', 'lanthanide', 6, '镧系', 8, 6, [2, 8, 18, 21, 8, 2], '[Xe] 4f³ 6s²'],
  [60, 'Nd', '钕', 'Neodymium', '144.2', 'lanthanide', 6, '镧系', 8, 7, [2, 8, 18, 22, 8, 2], '[Xe] 4f⁴ 6s²'],
  [61, 'Pm', '钷', 'Promethium', '(145)', 'lanthanide', 6, '镧系', 8, 8, [2, 8, 18, 23, 8, 2], '[Xe] 4f⁵ 6s²'],
  [62, 'Sm', '钐', 'Samarium', '150.4', 'lanthanide', 6, '镧系', 8, 9, [2, 8, 18, 24, 8, 2], '[Xe] 4f⁶ 6s²'],
  [63, 'Eu', '铕', 'Europium', '152.0', 'lanthanide', 6, '镧系', 8, 10, [2, 8, 18, 25, 8, 2], '[Xe] 4f⁷ 6s²'],
  [64, 'Gd', '钆', 'Gadolinium', '157.3', 'lanthanide', 6, '镧系', 8, 11, [2, 8, 18, 25, 9, 2], '[Xe] 4f⁷ 5d¹ 6s²'],
  [65, 'Tb', '铽', 'Terbium', '158.9', 'lanthanide', 6, '镧系', 8, 12, [2, 8, 18, 27, 8, 2], '[Xe] 4f⁹ 6s²'],
  [66, 'Dy', '镝', 'Dysprosium', '162.5', 'lanthanide', 6, '镧系', 8, 13, [2, 8, 18, 28, 8, 2], '[Xe] 4f¹⁰ 6s²'],
  [67, 'Ho', '钬', 'Holmium', '164.9', 'lanthanide', 6, '镧系', 8, 14, [2, 8, 18, 29, 8, 2], '[Xe] 4f¹¹ 6s²'],
  [68, 'Er', '铒', 'Erbium', '167.3', 'lanthanide', 6, '镧系', 8, 15, [2, 8, 18, 30, 8, 2], '[Xe] 4f¹² 6s²'],
  [69, 'Tm', '铥', 'Thulium', '168.9', 'lanthanide', 6, '镧系', 8, 16, [2, 8, 18, 31, 8, 2], '[Xe] 4f¹³ 6s²'],
  [70, 'Yb', '镱', 'Ytterbium', '173.0', 'lanthanide', 6, '镧系', 8, 17, [2, 8, 18, 32, 8, 2], '[Xe] 4f¹⁴ 6s²'],
  [71, 'Lu', '镥', 'Lutetium', '175.0', 'lanthanide', 6, '镧系', 8, 18, [2, 8, 18, 32, 9, 2], '[Xe] 4f¹⁴ 5d¹ 6s²'],
  [72, 'Hf', '铪', 'Hafnium', '178.5', 'transition', 6, '第 IVB 族', 6, 4, [2, 8, 18, 32, 10, 2], '[Xe] 4f¹⁴ 5d² 6s²'],
  [73, 'Ta', '钽', 'Tantalum', '180.9', 'transition', 6, '第 VB 族', 6, 5, [2, 8, 18, 32, 11, 2], '[Xe] 4f¹⁴ 5d³ 6s²'],
  [74, 'W', '钨', 'Tungsten', '183.8', 'transition', 6, '第 VIB 族', 6, 6, [2, 8, 18, 32, 12, 2], '[Xe] 4f¹⁴ 5d⁴ 6s²'],
  [75, 'Re', '铼', 'Rhenium', '186.2', 'transition', 6, '第 VIIB 族', 6, 7, [2, 8, 18, 32, 13, 2], '[Xe] 4f¹⁴ 5d⁵ 6s²'],
  [76, 'Os', '锇', 'Osmium', '190.2', 'transition', 6, '第 VIII 族', 6, 8, [2, 8, 18, 32, 14, 2], '[Xe] 4f¹⁴ 5d⁶ 6s²'],
  [77, 'Ir', '铱', 'Iridium', '192.2', 'transition', 6, '第 VIII 族', 6, 9, [2, 8, 18, 32, 15, 2], '[Xe] 4f¹⁴ 5d⁷ 6s²'],
  [78, 'Pt', '铂', 'Platinum', '195.1', 'transition', 6, '第 VIII 族', 6, 10, [2, 8, 18, 32, 17, 1], '[Xe] 4f¹⁴ 5d⁹ 6s¹'],
  [79, 'Au', '金', 'Gold', '197.0', 'transition', 6, '第 IB 族', 6, 11, [2, 8, 18, 32, 18, 1], '[Xe] 4f¹⁴ 5d¹⁰ 6s¹'],
  [80, 'Hg', '汞', 'Mercury', '200.6', 'transition', 6, '第 IIB 族', 6, 12, [2, 8, 18, 32, 18, 2], '[Xe] 4f¹⁴ 5d¹⁰ 6s²'],
  [81, 'Tl', '铊', 'Thallium', '204.4', 'post-transition', 6, '第 IIIA 族', 6, 13, [2, 8, 18, 32, 18, 3], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹'],
  [82, 'Pb', '铅', 'Lead', '207.2', 'post-transition', 6, '第 IVA 族', 6, 14, [2, 8, 18, 32, 18, 4], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²'],
  [83, 'Bi', '铋', 'Bismuth', '209.0', 'post-transition', 6, '第 VA 族', 6, 15, [2, 8, 18, 32, 18, 5], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³'],
  [84, 'Po', '钋', 'Polonium', '(209)', 'post-transition', 6, '第 VIA 族', 6, 16, [2, 8, 18, 32, 18, 6], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴'],
  [85, 'At', '砹', 'Astatine', '(210)', 'halogen', 6, '第 VIIA 族', 6, 17, [2, 8, 18, 32, 18, 7], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵'],
  [86, 'Rn', '氡', 'Radon', '(222)', 'noble', 6, '第 0 族 (18)', 6, 18, [2, 8, 18, 32, 18, 8], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶'],
  [87, 'Fr', '钫', 'Francium', '(223)', 'alkali', 7, '第 IA 族', 7, 1, [2, 8, 18, 32, 18, 8, 1], '[Rn] 7s¹'],
  [88, 'Ra', '镭', 'Radium', '(226)', 'alkaline', 7, '第 IIA 族', 7, 2, [2, 8, 18, 32, 18, 8, 2], '[Rn] 7s²'],
  [89, 'Ac', '锕', 'Actinium', '(227)', 'actinide', 7, '锕系 (IIIB)', 9, 4, [2, 8, 18, 32, 18, 9, 2], '[Rn] 6d¹ 7s²'],
  [90, 'Th', '钍', 'Thorium', '232.0', 'actinide', 7, '锕系', 9, 5, [2, 8, 18, 32, 18, 10, 2], '[Rn] 6d² 7s²'],
  [91, 'Pa', '镤', 'Protactinium', '231.0', 'actinide', 7, '锕系', 9, 6, [2, 8, 18, 32, 20, 9, 2], '[Rn] 5f² 6d¹ 7s²'],
  [92, 'U', '铀', 'Uranium', '238.0', 'actinide', 7, '锕系', 9, 7, [2, 8, 18, 32, 21, 9, 2], '[Rn] 5f³ 6d¹ 7s²'],
  [93, 'Np', '镎', 'Neptunium', '(237)', 'actinide', 7, '锕系', 9, 8, [2, 8, 18, 32, 22, 9, 2], '[Rn] 5f⁴ 6d¹ 7s²'],
  [94, 'Pu', '钚', 'Plutonium', '(244)', 'actinide', 7, '锕系', 9, 9, [2, 8, 18, 32, 24, 8, 2], '[Rn] 5f⁶ 7s²'],
  [95, 'Am', '镅', 'Americium', '(243)', 'actinide', 7, '锕系', 9, 10, [2, 8, 18, 32, 25, 8, 2], '[Rn] 5f⁷ 7s²'],
  [96, 'Cm', '锔', 'Curium', '(247)', 'actinide', 7, '锕系', 9, 11, [2, 8, 18, 32, 25, 9, 2], '[Rn] 5f⁷ 6d¹ 7s²'],
  [97, 'Bk', '锫', 'Berkelium', '(247)', 'actinide', 7, '锕系', 9, 12, [2, 8, 18, 32, 27, 8, 2], '[Rn] 5f⁹ 7s²'],
  [98, 'Cf', '锎', 'Californium', '(251)', 'actinide', 7, '锕系', 9, 13, [2, 8, 18, 32, 28, 8, 2], '[Rn] 5f¹⁰ 7s²'],
  [99, 'Es', '锿', 'Einsteinium', '(252)', 'actinide', 7, '锕系', 9, 14, [2, 8, 18, 32, 29, 8, 2], '[Rn] 5f¹¹ 7s²'],
  [100, 'Fm', '镄', 'Fermium', '(257)', 'actinide', 7, '锕系', 9, 15, [2, 8, 18, 32, 30, 8, 2], '[Rn] 5f¹² 7s²'],
  [101, 'Md', '钔', 'Mendelevium', '(258)', 'actinide', 7, '锕系', 9, 16, [2, 8, 18, 32, 31, 8, 2], '[Rn] 5f¹³ 7s²'],
  [102, 'No', '锘', 'Nobelium', '(259)', 'actinide', 7, '锕系', 9, 17, [2, 8, 18, 32, 32, 8, 2], '[Rn] 5f¹⁴ 7s²'],
  [103, 'Lr', '铹', 'Lawrencium', '(266)', 'actinide', 7, '锕系', 9, 18, [2, 8, 18, 32, 32, 8, 3], '[Rn] 5f¹⁴ 7s² 7p¹'],
  [104, 'Rf', '𬬻', 'Rutherfordium', '(267)', 'transition', 7, '第 IVB 族', 7, 4, [2, 8, 18, 32, 32, 10, 2], '[Rn] 5f¹⁴ 6d² 7s²'],
  [105, 'Db', '𬭊', 'Dubnium', '(268)', 'transition', 7, '第 VB 族', 7, 5, [2, 8, 18, 32, 32, 11, 2], '[Rn] 5f¹⁴ 6d³ 7s²'],
  [106, 'Sg', '𬭳', 'Seaborgium', '(269)', 'transition', 7, '第 VIB 族', 7, 6, [2, 8, 18, 32, 32, 12, 2], '[Rn] 5f¹⁴ 6d⁴ 7s²'],
  [107, 'Bh', '𬭛', 'Bohrium', '(270)', 'transition', 7, '第 VIIB 族', 7, 7, [2, 8, 18, 32, 32, 13, 2], '[Rn] 5f¹⁴ 6d⁵ 7s²'],
  [108, 'Hs', '𬭶', 'Hassium', '(277)', 'transition', 7, '第 VIII 族', 7, 8, [2, 8, 18, 32, 32, 14, 2], '[Rn] 5f¹⁴ 6d⁶ 7s²'],
  [109, 'Mt', '鿏', 'Meitnerium', '(278)', 'transition', 7, '第 VIII 族', 7, 9, [2, 8, 18, 32, 32, 15, 2], '[Rn] 5f¹⁴ 6d⁷ 7s²'],
  [110, 'Ds', '𫟼', 'Darmstadtium', '(281)', 'transition', 7, '第 VIII 族', 7, 10, [2, 8, 18, 32, 32, 17, 1], '[Rn] 5f¹⁴ 6d⁹ 7s¹'],
  [111, 'Rg', '𬬭', 'Roentgenium', '(282)', 'transition', 7, '第 IB 族', 7, 11, [2, 8, 18, 32, 32, 18, 1], '[Rn] 5f¹⁴ 6d¹⁰ 7s¹'],
  [112, 'Cn', '鿔', 'Copernicium', '(285)', 'transition', 7, '第 IIB 族', 7, 12, [2, 8, 18, 32, 32, 18, 2], '[Rn] 5f¹⁴ 6d¹⁰ 7s²'],
  [113, 'Nh', '鿭', 'Nihonium', '(286)', 'post-transition', 7, '第 IIIA 族', 7, 13, [2, 8, 18, 32, 32, 18, 3], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹'],
  [114, 'Fl', '𫓧', 'Flerovium', '(289)', 'post-transition', 7, '第 IVA 族', 7, 14, [2, 8, 18, 32, 32, 18, 4], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²'],
  [115, 'Mc', '镆', 'Moscovium', '(290)', 'post-transition', 7, '第 VA 族', 7, 15, [2, 8, 18, 32, 32, 18, 5], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³'],
  [116, 'Lv', '𫟷', 'Livermorium', '(293)', 'post-transition', 7, '第 VIA 族', 7, 16, [2, 8, 18, 32, 32, 18, 6], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴'],
  [117, 'Ts', '鿬', 'Tennessine', '(294)', 'halogen', 7, '第 VIIA 族', 7, 17, [2, 8, 18, 32, 32, 18, 7], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵'],
  [118, 'Og', '鿫', 'Oganesson', '(294)', 'noble', 7, '第 0 族 (18)', 7, 18, [2, 8, 18, 32, 32, 18, 8], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶'],
];

// 初中课标核心与常见元素精编详情（确保与人教版教材一致）
const CURATED_DETAILS: Record<number, Partial<ElementDetail>> = {
  1: {
    summary: '宇宙中含量最丰富、相对原子质量最小的元素，单质氢气是最轻的气体。',
    state: '常温下为无色、无味的气体',
    density: '0.0899 g/L（标准状况，最轻气体）',
    meltingPoint: '-259.16 ℃',
    boilingPoint: '-252.87 ℃',
    solubility: '难溶于水',
    radius: '0.037 nm',
    valence: '+1、-1、0',
    chemicalProps: ['具有可燃性，在空气中燃烧产生淡蓝色火焰，生成水', '具有还原性，高温下能还原氧化铜', '与氧气混合点燃可能发生爆炸，点燃前须验纯'],
    existence: ['宇宙中丰度第一，恒星主要由氢核聚变供能', '地球上主要以化合态存在于水 (H₂O) 及有机物中'],
    preparation: { title: '实验室制取氢气', equation: 'Zn + H₂SO₄ = ZnSO₄ + H₂↑', method: '固液常温型装置；排水法或向下排空气法收集' },
    uses: [
      { title: '清洁高能燃料', desc: '燃烧热值高且产物只有水，用于火箭推进与氢能源电池' },
      { title: '冶炼金属', desc: '利用还原性冶炼高纯度金属钨等' },
      { title: '化工原料', desc: '用于合成氨及充灌高空探空气球' },
    ],
    compounds: '水 (H₂O)、过氧化氢 (H₂O₂)、盐酸 (HCl)、甲烷 (CH₄)',
    relations: '位于第 IA 族，但属于非金属；既可显 +1 价，也可显 -1 价。',
    dailyLife: '氢燃料电池公交车、日常饮用水、植物光合作用原料。',
    mnemonic: '氢最轻、可燃爆，验纯之后再点着；燃烧生成水无污染。',
  },
  2: {
    summary: '第二号元素，最轻的稀有气体，化学性质极其稳定。',
    state: '无色、无味气体',
    density: '0.1785 g/L',
    meltingPoint: '-272.2 ℃',
    boilingPoint: '-268.9 ℃',
    solubility: '极微溶于水',
    radius: '0.031 nm',
    valence: '0',
    chemicalProps: ['最外层已达 2 电子稳定结构，化学性质极不活泼', '在通常条件下几乎不与任何物质反应'],
    existence: ['在空气中体积分数极低，主要从天然气中分离提取'],
    uses: [
      { title: '安全飞艇充气', desc: '密度远小于空气且不可燃，替代氢气更安全' },
      { title: '低温超导冷却', desc: '液氦沸点极低，用于核磁共振及超导磁体冷却' },
    ],
    compounds: '极难形成稳定化合物',
    relations: '第 0 族首个元素，虽只有 2 个最外层电子，但属稳定结构。',
    dailyLife: '庆典氦气球、医院 MRI 核磁共振液氦冷却。',
    mnemonic: '氦气球比氢气安全，因为性质稳定不可燃。',
  },
  6: {
    summary: '构成生命有机物的核心骨架元素，单质同素异形体多样且用途极广。',
    state: '常温下为固体（金刚石无色透明，石墨深灰不透明）',
    density: '金刚石 3.51 g/cm³ / 石墨 2.26 g/cm³',
    meltingPoint: '约 3550 ℃（升华）',
    boilingPoint: '约 4827 ℃',
    solubility: '不溶于水',
    radius: '0.077 nm',
    valence: '+2、+4、-4、0',
    chemicalProps: ['常温下化学性质稳定（古字画能长久保存）', '点燃可燃：氧气充足生成 CO₂，不足生成 CO', '高温下具有还原性，能还原氧化铜或氧化铁'],
    existence: ['以单质（金刚石、石墨）及化合态（煤、石油、碳酸盐、二氧化碳）广泛存在'],
    preparation: { title: '实验室制取二氧化碳', equation: 'CaCO₃ + 2HCl = CaCl₂ + H₂O + CO₂↑', method: '固液常温型装置；向上排空气法收集（能溶于水）' },
    uses: [
      { title: '金刚石裁玻璃/钻头', desc: '天然存在最硬物质，用于切割与精密加工' },
      { title: '石墨作电极/铅笔芯', desc: '质软、有滑腻感且导电性优良' },
      { title: '活性炭吸附除味', desc: '疏松多孔结构，用于净水与防毒面具' },
    ],
    allotropes: '金刚石、石墨、C₆₀（足球烯）物理性质差异源于碳原子排列方式不同',
    compounds: '二氧化碳 (CO₂)、一氧化碳 (CO)、碳酸钙 (CaCO₃)、甲烷 (CH₄)',
    relations: '第 IVA 族核心非金属，最外层 4 个电子，既不易得也不易失电子。',
    dailyLife: '铅笔芯、净水器活性炭滤芯、碳酸饮料气泡。',
    mnemonic: '常温稳、高温活；碳原子排列不同，金刚石硬石墨软。',
  },
  7: {
    summary: '空气中体积分数约占 78% 的元素，是植物生长不可或缺的三大营养元素之一。',
    state: '常温下为无色、无味气体',
    density: '1.251 g/L（略小于空气）',
    meltingPoint: '-210.0 ℃',
    boilingPoint: '-195.8 ℃',
    solubility: '难溶于水',
    radius: '0.070 nm',
    valence: '-3、+2、+4、+5',
    chemicalProps: ['氮气分子内存在稳定三键，常温下化学性质很不活泼', '不支持燃烧，也不能供给呼吸', '高温高压催化剂条件下可与氢气合成氨气'],
    existence: ['空气中含量最多的气体（约 78%）', '动植物蛋白质与核酸的组成元素'],
    uses: [
      { title: '食品充氮防腐', desc: '充入膨化食品袋排净氧气，延长保质期' },
      { title: '制造氮肥与硝酸', desc: '工业合成氨用于生产尿素、碳酸氢铵等化肥' },
      { title: '液氮冷冻保存', desc: '医疗冷冻治疗与生物样本超低温储存' },
    ],
    compounds: '氨气 (NH₃)、硝酸 (HNO₃)、尿素 [CO(NH₂)₂]、硝酸铵 (NH₄NO₃)',
    relations: '与磷同属第 VA 族，均是植物必需的氮磷钾营养元素。',
    dailyLife: '薯片包装袋里的保护气、农田氮肥。',
    mnemonic: '空气七八是氮气，性质稳定作保护；植物缺氮叶发黄。',
  },
  8: {
    summary: '地球上含量最丰富的非金属元素，地壳中约占 48.6%，是生命呼吸之源。',
    state: '常温下为无色、无味的气体',
    density: '1.429 g/L（略大于空气）',
    meltingPoint: '-218.8 ℃',
    boilingPoint: '-183.0 ℃',
    solubility: '不易溶于水',
    radius: '0.066 nm',
    valence: '-2、-1、0',
    chemicalProps: ['化学性质比较活泼，具有强氧化性', '能支持燃烧（使带火星木条复燃），但本身不可燃', '能与木炭、硫、铁丝、磷等多种物质发生化合反应'],
    existence: ['空气中：约占体积的 21%', '水圈中：水中溶解氧及水分子本身含氧', '地壳中：含量第一（约 48.6%），以氧化物和硅酸盐为主'],
    preparation: { title: '实验室制取氧气', equation: '2KMnO₄ =△= K₂MnO₄ + MnO₂ + O₂↑', method: '固固加热型（或双氧水 MnO₂ 催化）；排水法或向上排空气法收集' },
    uses: [
      { title: '供给呼吸', desc: '医疗急救、高空飞行与潜水供氧' },
      { title: '支持燃烧', desc: '氧炔焰焊接切割金属、火箭液氧助燃' },
      { title: '工业冶炼', desc: '炼钢吹氧提高炉温、加快氧化反应' },
    ],
    allotropes: '氧气 (O₂) 与臭氧 (O₃) 是氧元素的两种常见单质',
    compounds: '水 (H₂O)、二氧化碳 (CO₂)、过氧化氢 (H₂O₂)、四氧化三铁 (Fe₃O₄)',
    relations: '与硫、硒同属第 VIA 族，最外层均为 6 个电子，化学性质相似。',
    dailyLife: '植物光合作用释放氧气、鱼缸增氧泵、医院吸氧。',
    mnemonic: '地壳氧第一，空气二一占；助燃不自燃，木条复燃验。',
  },
  11: {
    summary: '非常活泼的碱金属，质软可用小刀切割，须保存在煤油或石蜡油中。',
    state: '银白色固体金属，质软',
    density: '0.97 g/cm³（比水轻）',
    meltingPoint: '97.8 ℃',
    boilingPoint: '883 ℃',
    solubility: '与水剧烈反应',
    radius: '0.186 nm',
    valence: '+1',
    chemicalProps: ['最外层 1 个电子极易失去，还原性极强', '浮、熔、游、响、红：投入水中剧烈反应生成 NaOH 和 H₂', '在空气中加热燃烧发出黄色火焰，生成过氧化钠'],
    existence: ['自然界无游离态，主要以氯化钠 (NaCl) 形式存在于海水与盐矿中'],
    uses: [
      { title: '高压钠灯', desc: '透雾能力强，用于公路与广场夜间照明' },
      { title: '核反应堆导热剂', desc: '钠钾合金导热性好、熔点低' },
      { title: '制取氯碱化工产品', desc: '食盐水电解制烧碱、氯气与氢气' },
    ],
    compounds: '氯化钠 (NaCl)、氢氧化钠 (NaOH)、碳酸钠 (Na₂CO₃)、碳酸氢钠 (NaHCO₃)',
    relations: '与锂、钾同属第 IA 族碱金属，从上到下金属性逐渐增强。',
    dailyLife: '食盐调味与生理盐水、小苏打发酵蒸馒头。',
    mnemonic: '钠浮水熔球游，嘶嘶响酚酞红；焰色亮黄要记清。',
  },
  12: {
    summary: '银白色轻金属，燃烧时发出耀眼白光，是叶绿素分子的核心金属。',
    state: '银白色固体金属',
    density: '1.74 g/cm³',
    meltingPoint: '650 ℃',
    boilingPoint: '1090 ℃',
    solubility: '不溶于水',
    radius: '0.160 nm',
    valence: '+2',
    chemicalProps: ['在空气中点燃剧烈燃烧，发出耀眼白光，生成白色固体氧化镁', '能与稀盐酸、稀硫酸迅速反应产生大量氢气气泡', '能与二氧化碳反应（故镁着火不能用 CO₂ 灭火）'],
    existence: ['海水中富含镁离子，地壳中以菱镁矿、白云石形式存在'],
    uses: [
      { title: '照明弹与烟花', desc: '燃烧发出极强白光，用于信号弹与烟火' },
      { title: '航空航天轻合金', desc: '镁铝合金密度小、强度高，用于笔记本外壳与飞机部件' },
    ],
    compounds: '氧化镁 (MgO)、氯化镁 (MgCl₂)、硫酸镁 (MgSO₄)',
    relations: '第 IIA 族典型金属，金属性强于铝、弱于钠。',
    dailyLife: '绿色植物叶绿素核心原子、运动防滑镁粉（碳酸镁）。',
    mnemonic: '镁条燃烧耀白光，放热冒烟成白灰。',
  },
  13: {
    summary: '地壳中含量最多的金属元素（约 7.73%），表面易形成致密氧化膜而抗腐蚀。',
    state: '银白色有金属光泽的固体',
    density: '2.70 g/cm³（轻金属）',
    meltingPoint: '660.3 ℃',
    boilingPoint: '2470 ℃',
    solubility: '不溶于水',
    radius: '0.143 nm',
    valence: '+3',
    chemicalProps: ['常温下表面迅速生成致密 Al₂O₃ 保护膜，阻止内部继续氧化', '既能与酸反应产生氢气，也能与强碱溶液反应', '高温下可发生铝热反应，焊接钢轨'],
    existence: ['地壳含量第三的元素（氧硅铝），主要矿物为铝土矿'],
    uses: [
      { title: '易拉罐与铝箔', desc: '延展性极佳且轻便耐腐蚀' },
      { title: '高压输电线与铝合金门窗', desc: '导电导热性好、质轻强度高' },
    ],
    compounds: '氧化铝 (Al₂O₃)、氢氧化铝 [Al(OH)₃ 胃药成分]、明矾',
    relations: '第 IIIA 族代表元素，常见化合价为 +3 价。',
    dailyLife: '家用铝锅、铝合金门窗、饮料易拉罐、烧烤锡纸（实为铝箔）。',
    mnemonic: '地壳金属铝第一，表面致密氧化皮，切忌钢丝球刷洗。',
  },
  14: {
    summary: '地壳中含量第二的元素（约 26.3%），是现代半导体芯片与光导纤维的基石。',
    state: '灰黑色有金属光泽的硬脆固体',
    density: '2.33 g/cm³',
    meltingPoint: '1414 ℃',
    boilingPoint: '3265 ℃',
    solubility: '不溶于水',
    radius: '0.117 nm',
    valence: '+4、-4',
    chemicalProps: ['常温下性质不活泼，不与一般酸（除氢氟酸外）反应', '高温下能与氧气反应生成二氧化硅'],
    existence: ['地壳中以二氧化硅（石英、沙子）和硅酸盐形式大量存在'],
    uses: [
      { title: '计算机芯片与太阳能电池', desc: '高纯单晶硅是最重要的半导体材料' },
      { title: '光导纤维与玻璃', desc: '二氧化硅用于制造光纤、水晶与建筑玻璃' },
    ],
    compounds: '二氧化硅 (SiO₂)、硅酸钠 (Na₂SiO₃ 水玻璃)',
    relations: '位于金属与非金属分界线附近，呈典型半导体特性。',
    dailyLife: '手机处理器芯片、玻璃窗、海滩沙子、干燥剂硅胶。',
    mnemonic: '氧硅铝铁地壳排，芯片光纤硅撑台。',
  },
  15: {
    summary: '有白磷和红磷等重要同素异形体，白磷着火点仅 40 ℃ 易自燃，红磷用于测定空气含氧量。',
    state: '固体（白磷蜡状固体，红磷暗红色粉末）',
    density: '白磷 1.82 / 红磷 2.34 g/cm³',
    meltingPoint: '白磷 44.1 ℃',
    boilingPoint: '280.5 ℃',
    solubility: '不溶于水（白磷保存在冷水中）',
    radius: '0.110 nm',
    valence: '-3、+3、+5',
    chemicalProps: ['白磷和红磷在空气中燃烧都生成白色固体五氧化二磷，产生大量白烟', '白磷着火点极低（约 40 ℃），可用来演示水中燃烧条件实验'],
    existence: ['主要以磷酸盐矿石及生物骨骼、牙齿、DNA 形式存在'],
    uses: [
      { title: '测定空气中氧气含量', desc: '红磷燃烧消耗氧气且产物为固体，使集气瓶内压强减小' },
      { title: '安全火柴与磷肥', desc: '火柴盒侧面涂层含红磷，磷酸二氢铵等作化肥' },
    ],
    allotropes: '白磷（剧毒、易自燃）与红磷（无毒、着火点约 240 ℃）',
    compounds: '五氧化二磷 (P₂O₅)、磷酸 (H₃PO₄)、磷酸钙 [Ca₃(PO₄)₂]',
    relations: '与氮同属第 VA 族，是生物体和农作物核心营养元素之一。',
    dailyLife: '火柴盒摩擦面、农业磷肥、人体骨骼与牙齿。',
    mnemonic: '红磷测氧冒白烟，五氧化二磷是固体。',
  },
  16: {
    summary: '俗称硫磺，黄色晶体，燃烧时在空气和氧气中呈现不同颜色火焰。',
    state: '淡黄色脆性固体',
    density: '2.07 g/cm³',
    meltingPoint: '115.2 ℃',
    boilingPoint: '444.6 ℃',
    solubility: '不溶于水，微溶于酒精',
    radius: '0.104 nm',
    valence: '-2、+4、+6',
    chemicalProps: ['在空气中燃烧发出微弱淡蓝色火焰，在纯氧中发出明亮蓝紫色火焰', '燃烧生成有刺激性气味的二氧化硫气体（实验时瓶底应放少量水吸收）'],
    existence: ['火山口附近有游离态单质硫，另有黄铁矿、石膏等含硫矿物'],
    uses: [
      { title: '制造硫酸与化肥', desc: '化工之母硫酸的核心原料' },
      { title: '黑火药与橡胶硫化', desc: '增强橡胶弹性与耐磨性' },
    ],
    compounds: '二氧化硫 (SO₂)、三氧化硫 (SO₃)、硫酸 (H₂SO₄)、硫酸铜 (CuSO₄)',
    relations: '与氧同属第 VIA 族，但常见显 +4、+6 价及 -2 价。',
    dailyLife: '温泉硫磺皂、硫酸型酸雨防治（脱硫处理）。',
    mnemonic: '硫在空气淡蓝焰，纯氧燃烧蓝紫亮，刺激气体水吸收。',
  },
  17: {
    summary: '黄绿色有刺激性气味的有毒气体，与钠组成食盐，广泛应用于自来水消毒。',
    state: '常温下为黄绿色气体',
    density: '3.21 g/L（比空气重约 2.5 倍）',
    meltingPoint: '-101.5 ℃',
    boilingPoint: '-34.0 ℃',
    solubility: '1 体积水约溶解 2 体积氯气',
    radius: '0.099 nm',
    valence: '-1、+1、+5、+7',
    chemicalProps: ['非常活泼的非金属单质，易得 1 个电子达到稳定结构', '能与氢气混合光照爆炸生成氯化氢', '溶于水部分反应生成盐酸和具有漂白杀菌作用的次氯酸'],
    existence: ['自然界全以化合态存在，主要为海水与盐湖中的氯化物'],
    uses: [
      { title: '自来水杀菌消毒', desc: '次氯酸与二氧化氯杀灭水中细菌病毒' },
      { title: '聚氯乙烯 (PVC) 与盐酸', desc: '制造塑料管材、漂白粉及工业盐酸' },
    ],
    compounds: '氯化钠 (NaCl)、盐酸 (HCl)、次氯酸钠 (NaClO，84消毒液有效成分)',
    relations: '第 VIIA 族典型卤素，非金属性极强。',
    dailyLife: '家用 84 消毒液（切勿与洁厕灵混用，会产生有毒氯气）、食盐。',
    mnemonic: '84 莫混洁厕灵，氯气黄绿有毒气。',
  },
  19: {
    summary: '活泼碱金属，金属性比钠更强，是植物生长所需的三大营养元素之一（促进抗倒伏）。',
    state: '银白色软金属',
    density: '0.86 g/cm³',
    meltingPoint: '63.5 ℃',
    boilingPoint: '759 ℃',
    solubility: '与水剧烈反应甚至起火',
    radius: '0.227 nm',
    valence: '+1',
    chemicalProps: ['与水反应比钠更剧烈，产生的氢气常被反应热引燃（透过蓝色钴玻璃看呈紫色焰色）', '保存在煤油中隔绝空气与水'],
    existence: ['存在于钾盐矿（光卤石）及草木灰（主要成分 K₂CO₃）中'],
    uses: [
      { title: '农业钾肥', desc: '促进植物茎秆健壮，增强抗病虫害与抗倒伏能力' },
      { title: '人体电解质平衡', desc: '维持神经肌肉正常兴奋性' },
    ],
    compounds: '碳酸钾 (K₂CO₃)、氯化钾 (KCl)、硝酸钾 (KNO₃ 复合肥)、高锰酸钾 (KMnO₄)',
    relations: '第 IA 族第四周期元素，金属性：K > Na > Li。',
    dailyLife: '香蕉富含钾元素、农村草木灰作钾肥。',
    mnemonic: '氮长叶、磷促果、钾抗倒伏壮茎秆。',
  },
  20: {
    summary: '人体中含量最多的金属元素，构成骨骼与牙齿，也是石灰石和大理石的主要成分。',
    state: '银白色固体金属',
    density: '1.55 g/cm³',
    meltingPoint: '842 ℃',
    boilingPoint: '1484 ℃',
    solubility: '与水反应生成微溶的氢氧化钙',
    radius: '0.197 nm',
    valence: '+2',
    chemicalProps: ['能与冷水缓慢反应生成氢氧化钙并放出氢气', '氧化钙（生石灰）遇水剧烈放热生成熟石灰'],
    existence: ['广泛存在于石灰石、大理石、方解石、石膏及人体骨骼中'],
    uses: [
      { title: '建筑材料与干燥剂', desc: '碳酸钙作建材、氧化钙作食品干燥剂、氢氧化钙刷墙' },
      { title: '改良酸性土壤', desc: '农业常用熟石灰中和酸性土壤' },
    ],
    compounds: '碳酸钙 (CaCO₃)、氧化钙 (CaO 生石灰)、氢氧化钙 [Ca(OH)₂ 熟石灰/澄清石灰水]',
    relations: '第 IIA 族第四周期碱土金属，与碳、氧形成著名的“钙三角”转化。',
    dailyLife: '钙片补钙、自热火锅发热包里的生石灰、石灰水刷树干防虫。',
    mnemonic: '生石灰 CaO 吸水热，熟石灰 Ca(OH)₂ 碱涂墙；石灰石 CaCO₃ 造房子。',
  },
  26: {
    summary: '当今世界年产量最高、应用最广泛的金属，纯铁呈银白色，铁粉呈黑色。',
    state: '银白色固体金属（铁粉为黑色）',
    density: '7.86 g/cm³',
    meltingPoint: '1538 ℃',
    boilingPoint: '2862 ℃',
    solubility: '不溶于水',
    radius: '0.126 nm',
    valence: '+2、+3',
    chemicalProps: ['在纯氧中剧烈燃烧，火星四射，生成黑色固体四氧化三铁', '与稀盐酸/稀硫酸发生置换反应生成浅绿色亚铁盐溶液和氢气', '在潮湿空气中同时接触氧气和水易生锈（Fe₂O₃·xH₂O）', '能置换出硫酸铜溶液中的铜（湿法炼铜）'],
    existence: ['地壳含量仅次于铝的第二金属（约 4.75%），主要矿石为赤铁矿 (Fe₂O₃) 和磁铁矿 (Fe₃O₄)'],
    preparation: { title: '工业高炉炼铁原理', equation: 'Fe₂O₃ + 3CO =高温= 2Fe + 3CO₂', method: '以焦炭和赤铁矿为原料，一氧化碳高温还原氧化铁' },
    uses: [
      { title: '生铁与钢制造', desc: '含碳量不同分为生铁（2%~4.3%）和钢（0.03%~2%），用于桥梁、机械、汽车' },
      { title: '食品双吸剂', desc: '还原铁粉吸收氧气和水分防止食品变质' },
    ],
    compounds: '氧化铁 (Fe₂O₃ 铁锈主要成分)、四氧化三铁 (Fe₃O₄)、硫酸亚铁 (FeSO₄)',
    relations: '第 VIII 族过渡金属，形成 +2（亚铁，浅绿色）和 +3（铁离子，黄色）两种常见价态。',
    dailyLife: '炒菜铁锅（补铁预防缺铁性贫血）、磁铁、暖宝宝发热铁粉。',
    mnemonic: '纯氧烧铁火星射，生成黑固 Fe₃O₄；铁锈红色疏松状，防锈涂油刷漆镀。',
  },
  29: {
    summary: '唯一呈紫红色的常见金属，导电导热性仅次于银，人类最早大规模使用的金属之一。',
    state: '紫红色固体金属',
    density: '8.96 g/cm³',
    meltingPoint: '1085 ℃',
    boilingPoint: '2562 ℃',
    solubility: '不溶于水',
    radius: '0.128 nm',
    valence: '+1、+2',
    chemicalProps: ['金属活动性排在氢之后，不与稀盐酸、稀硫酸反应', '加热时与氧气反应生成黑色氧化铜 (2Cu + O₂ =△= 2CuO)', '在潮湿空气中与 O₂、CO₂、H₂O 缓慢生成绿色铜绿 [Cu₂(OH)₂CO₃]'],
    existence: ['自然界存在少量单质铜，主要为黄铜矿、孔雀石等'],
    uses: [
      { title: '电线电缆与散热器', desc: '优良的导电与导热性能，性价比极高' },
      { title: '青铜与黄铜合金', desc: '铜锡合金（青铜）用于文物与精密零件，铜锌合金（黄铜）作乐器与阀门' },
    ],
    compounds: '氧化铜 (CuO 黑色)、硫酸铜 (CuSO₄ 白色粉末，遇水变蓝)、氢氧化铜 [Cu(OH)₂ 蓝色沉淀]',
    relations: '第 IB 族金属，常见 Cu²⁺ 水溶液呈蓝色。',
    dailyLife: '家用铜芯电线、古代青铜器、波尔多液农药（硫酸铜配制）。',
    mnemonic: '紫红铜、黑氧化铜、蓝铜离子溶液；铜排氢后不溶稀酸。',
  },
  30: {
    summary: '银白色略带蓝灰色的金属，活动性介于铝和铁之间，是实验室制取氢气的首选金属。',
    state: '蓝白色固体金属',
    density: '7.14 g/cm³',
    meltingPoint: '419.5 ℃',
    boilingPoint: '907 ℃',
    solubility: '不溶于水',
    radius: '0.134 nm',
    valence: '+2',
    chemicalProps: ['与稀硫酸、稀盐酸反应速率适中且平稳，最适合实验室制取氢气', '表面易形成致密碱式碳酸锌薄膜保护内部', '能与硫酸亚铁、硫酸铜等盐溶液发生置换反应'],
    existence: ['主要矿物为闪锌矿 (ZnS) 和菱锌矿'],
    preparation: { title: '实验室制氢气常用反应', equation: 'Zn + H₂SO₄ = ZnSO₄ + H₂↑', method: '锌粒与稀硫酸反应速率适中、便于收集' },
    uses: [
      { title: '钢铁镀锌防锈', desc: '白铁皮镀锌利用牺牲阳极或隔绝空气防锈' },
      { title: '干电池外壳与黄铜', desc: '普通锌锰干电池负极材料' },
    ],
    compounds: '硫酸锌 (ZnSO₄)、氧化锌 (ZnO)、氯化锌 (ZnCl₂)',
    relations: '第 IIB 族元素，金属活动性：Mg > Al > Zn > Fe。',
    dailyLife: '5 号/7 号干电池外壳、镀锌铁皮水管、儿童补锌口服液。',
    mnemonic: '实验室制氢用锌粒，速率适中不快不慢。',
  },
  47: {
    summary: '导电性与导热性最好的金属，呈银白色光亮金属光泽。',
    state: '银白色固体金属',
    density: '10.49 g/cm³',
    meltingPoint: '961.8 ℃',
    boilingPoint: '2162 ℃',
    solubility: '不溶于水',
    radius: '0.144 nm',
    valence: '+1',
    chemicalProps: ['化学性质很不稳定中偏极稳定：不与氧气在普通条件下反应，不与稀酸反应', '遇硫化物会发黑（生成硫化银）'],
    existence: ['自然界有游离态单质银及辉银矿'],
    uses: [
      { title: '精密电子触点与镜面镀层', desc: '导电率所有金属第一' },
      { title: '硝酸银试剂', desc: '用于检验溶液中的氯离子（生成不溶于稀硝酸的白色氯化银沉淀）' },
    ],
    compounds: '硝酸银 (AgNO₃)、氯化银 (AgCl 白色沉淀)',
    relations: '与铜、金同属第 IB 族贵金属，金属活动性极弱。',
    dailyLife: '银饰品、保温瓶胆内壁镀银、抗菌银离子敷料。',
    mnemonic: '导电导热银第一，AgNO₃ 验氯白沉淀。',
  },
  53: {
    summary: '唯一在常温下呈紫黑色固体的卤素单质，易升华，淀粉遇碘单质变蓝。',
    state: '紫黑色片状晶体',
    density: '4.93 g/cm³',
    meltingPoint: '113.7 ℃',
    boilingPoint: '184.3 ℃',
    solubility: '微溶于水，易溶于酒精（碘酒）',
    radius: '0.133 nm',
    valence: '-1、+1、+5、+7',
    chemicalProps: ['加热极易升华产生紫色蒸气', '单质碘 (I₂) 遇淀粉溶液立即变蓝色（用于检验淀粉或碘）'],
    existence: ['海带、紫菜等海藻中富含碘元素（化合态）'],
    uses: [
      { title: '医用碘酒与碘伏', desc: '皮肤外伤高效杀菌消毒' },
      { title: '加碘食盐', desc: '食盐中加入碘酸钾 (KIO₃) 预防地方性甲状腺肿（大脖子病）' },
    ],
    compounds: '碘酸钾 (KIO₃)、碘化钾 (KI)',
    relations: '第 VIIA 族卤素，非金属性：F > Cl > Br > I。',
    dailyLife: '加碘盐、伤口消毒碘伏、检验米饭土豆淀粉实验。',
    mnemonic: '缺碘大脖子，食盐加 KIO₃；单质碘遇淀粉变蓝。',
  },
  79: {
    summary: '延展性最好的金属，化学性质极其稳定，“真金不怕火炼”。',
    state: '金黄色固体金属',
    density: '19.32 g/cm³',
    meltingPoint: '1064.2 ℃',
    boilingPoint: '2970 ℃',
    solubility: '不溶于水及单一强酸',
    radius: '0.144 nm',
    valence: '+1、+3',
    chemicalProps: ['高温下也不与氧气反应（真金不怕火炼）', '不与稀盐酸、稀硫酸或单一硝酸反应，仅能溶于王水（浓硝酸与浓盐酸 1:3 混合液）'],
    existence: ['自然界主要以游离态单质形式存在于砂金或岩金矿中'],
    uses: [
      { title: '航天防辐射涂层与芯片键合线', desc: '耐腐蚀且导电稳定' },
      { title: '黄金饰品与货币储备', desc: '1 克黄金可拉成数千米细丝或压成极薄金箔' },
    ],
    compounds: '氯金酸 (HAuCl₄)',
    relations: '金属活动性顺序表最末位贵金属，最不活泼。',
    dailyLife: '黄金首饰、手机主板镀金接口、航天器金色隔热膜。',
    mnemonic: '真金不怕火炼，活动性顺序排最后。',
  },
  80: {
    summary: '常温下唯一呈液态的金属，俗称水银，蒸气有剧毒。',
    state: '银白色液态金属',
    density: '13.53 g/cm³',
    meltingPoint: '-38.83 ℃',
    boilingPoint: '356.7 ℃',
    solubility: '不溶于水',
    radius: '0.151 nm',
    valence: '+1、+2',
    chemicalProps: ['加热可与氧气缓慢化合生成红色氧化汞（拉瓦锡测定空气成分实验）', '氧化汞受热又可分解回汞和氧气', '易挥发且汞蒸气有毒，洒落时可用硫粉覆盖处理'],
    existence: ['主要矿石为朱砂（硫化汞 HgS）'],
    uses: [
      { title: '血压计与传统体温计', desc: '热膨胀均匀且不浸润玻璃（正逐步被电子产品替代）' },
      { title: '荧光灯与科学史经典实验', desc: '托里拆利大气压实验与拉瓦锡空气成分实验' },
    ],
    compounds: '氧化汞 (HgO)、硫化汞 (HgS 朱砂)',
    relations: '第 IIB 族唯一常温液态金属。',
    dailyLife: '水银体温计打碎后需立即通风，并撒硫磺粉防止汞蒸气中毒。',
    mnemonic: '常温唯一液金属，拉瓦锡用它测空气。',
  },
};

const CATEGORY_LABEL_MAP = Object.fromEntries(ELEMENT_CATEGORIES.map((c) => [c.id, c.label])) as Record<
  ElementCategory,
  string
>;

const JUNIOR_KEY_SET = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 29, 30, 47, 53, 79, 80]);

function buildFallbackDetail(
  num: number,
  name: string,
  enName: string,
  category: ElementCategory,
  period: number,
  groupLabel: string,
  shells: number[],
): ElementDetail {
  const catLabel = CATEGORY_LABEL_MAP[category];
  const outer = shells[shells.length - 1];
  const isMetal = category !== 'nonmetal' && category !== 'halogen' && category !== 'noble' && category !== 'metalloid';
  return {
    summary: `第 ${num} 号元素${name}（${enName}），位于第 ${period} 周期 ${groupLabel}，属于${catLabel}。`,
    state: category === 'noble' ? '常温下为无色气体' : isMetal ? '常温下为固体金属' : '常温下多为固体或气体',
    density: '视具体单质晶型与同素异形体而定',
    meltingPoint: '参考标准物性手册',
    boilingPoint: '参考标准物性手册',
    solubility: isMetal ? '一般不溶于水' : '随分子极性而异',
    radius: '随周期数增大而递变',
    valence: category === 'noble' ? '0（稳定结构）' : isMetal ? `+1 ~ +${Math.min(4, outer)}` : '常见多种价态',
    chemicalProps: [
      `最外层电子数为 ${outer}，决定了它在化学反应中的得失电子倾向。`,
      `属于${catLabel}，符合元素周期表中同族相似、同周期递变的规律。`,
    ],
    existence: [
      num > 92 ? '人工核反应合成的放射性元素，半衰期较短，仅用于科研。' : '在自然界中以特定矿物或痕量形式存在。',
    ],
    uses: [
      { title: '科研与特种材料', desc: num > 92 ? '主要用于核物理与超重元素性质探索' : '在合金、催化、电子或特种工业中具有专业用途' },
    ],
    compounds: `常见的${name}氧化物或盐类化合物`,
    relations: `位于第 ${period} 周期 ${groupLabel}，与同族上下元素性质递变相似。`,
    dailyLife: num > 92 ? '属于实验室人工合成超重元素，日常生活中不直接接触。' : '常作为工业特种合金或高新技术材料成分间接服务生活。',
  };
}

export const ELEMENTS: ChemicalElement[] = RAW_ELEMENTS.map(
  ([num, symbol, name, enName, mass, category, period, groupLabel, gridRow, gridCol, shells, config]) => {
    const parsedMass = Number(mass.replace(/[()]/g, ''));
    const neutrons = Number.isFinite(parsedMass) ? Math.max(0, Math.round(parsedMass) - num) : num;
    const base = buildFallbackDetail(num, name, enName, category, period, groupLabel, shells);
    const curated = CURATED_DETAILS[num] || {};
    return {
      number: num,
      symbol,
      name,
      enName,
      mass,
      neutrons,
      category,
      period,
      groupLabel,
      gridRow,
      gridCol,
      shells,
      config,
      juniorKey: JUNIOR_KEY_SET.has(num),
      detail: { ...base, ...curated } as ElementDetail,
    };
  },
);
