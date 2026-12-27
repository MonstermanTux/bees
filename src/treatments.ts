export interface TreatmentProduct {
  id: string;
  name: string;
  active: string;
  permit: string;
  status: string;
  supersOn: boolean | null;
  supersNote: string;
  withholding: string;
  temp: string;
  stripDays: number | null;
  harvestWaitAfterEndDays: number | null;
  dose: string;
  warning?: string;
  doNotUse: boolean;
  syntheticCaution: boolean;
}

export const PRODUCTS: TreatmentProduct[] = [
  {
    id: 'formic-pro',
    name: 'Formic Pro',
    active: 'Formic acid',
    permit: 'PER95344v2',
    status: 'Emergency permit, active',
    supersOn: true,
    supersNote: 'Supers may stay on',
    withholding: 'Only harvest 2 weeks after end of treatment',
    temp: 'Daytime high 10–29.5 °C; >33 °C in first 3 days risks bee/brood/queen loss',
    stripDays: 7,
    harvestWaitAfterEndDays: 14,
    dose: '2 strips per hive, leave 7 days then remove. Colonies need at least 6 frames of bees. Full-width entrance open. Close screened/vented bottom boards.',
    doNotUse: false,
    syntheticCaution: false,
  },
  {
    id: 'api-bioxal',
    name: 'Api-Bioxal',
    active: 'Oxalic acid',
    permit: 'PER94609 / PER96496',
    status: 'Emergency permits, active',
    supersOn: true,
    supersNote: 'May be applied when supers are in place',
    withholding: '0 days',
    temp: 'None listed',
    stripDays: null,
    harvestWaitAfterEndDays: 0,
    dose: 'Broodless knockdown. Only kills phoretic mites. Max 2 treatments/year, at least 5 days apart. Use in a broodless window (swarm or 25-day queen caging/requeening).',
    doNotUse: false,
    syntheticCaution: false,
  },
  {
    id: 'aluen-cap',
    name: 'Aluen CAP',
    active: 'Oxalic acid dihydrate strips',
    permit: 'PER95790',
    status: 'Emergency permit, active',
    supersOn: true,
    supersNote: 'Supers on (AHBIC)',
    withholding: '0 days after strip removal',
    temp: 'None listed',
    stripDays: 42,
    harvestWaitAfterEndDays: 0,
    dose: '4 strips for an 8–10 frame hive (2 for a 5–6 frame nuc) for 42 days, then remove.',
    doNotUse: false,
    syntheticCaution: false,
  },
  {
    id: 'apiguard',
    name: 'Apiguard',
    active: 'Thymol',
    permit: 'Reg 65570 / PER94655',
    status: 'Registered + permit',
    supersOn: false,
    supersNote: 'Remove all honey supers',
    withholding: '0 days; may taint taste',
    temp: '15–40 °C',
    stripDays: 42,
    harvestWaitAfterEndDays: 0,
    dose: '6 weeks. Works up to 40 °C. Remove all honey supers because thymol may taint honey.',
    doNotUse: false,
    syntheticCaution: false,
  },
  {
    id: 'bayvarol',
    name: 'Bayvarol',
    active: 'Flumethrin',
    permit: 'PER95037 + Reg 94029',
    status: 'Emergency permit + registered',
    supersOn: true,
    supersNote: 'Yes, but not for comb honey; only for severe infestations threatening the colony',
    withholding: 'Not required when used as directed',
    temp: 'Not critical',
    stripDays: null,
    harvestWaitAfterEndDays: 0,
    dose: 'Synthetic pyrethroid. Avoid as first-line in SE QLD — resistance detected.',
    warning: 'Biosecurity QLD (1 Dec 2026): resistance to synthetic miticides has been detected in South East Queensland.',
    doNotUse: false,
    syntheticCaution: true,
  },
  {
    id: 'apivar',
    name: 'Apivar',
    active: 'Amitraz',
    permit: 'PER95905 + label P88615',
    status: 'Emergency permit + registered',
    supersOn: false,
    supersNote: 'No supers while strips in. PER95905: DO NOT use when honey supers are present.',
    withholding: '0 days after strip removal; no supers while strips in',
    temp: 'Not critical',
    stripDays: null,
    harvestWaitAfterEndDays: 0,
    dose: 'Amitraz synthetic. Avoid as first-line in SE QLD — resistance detected.',
    warning: 'PER95905 in force 20 Mar 2025 to 31 Mar 2027 (NSW, ACT, VIC, QLD). Biosecurity QLD: amitraz resistance detected in SE QLD.',
    doNotUse: false,
    syntheticCaution: true,
  },
  {
    id: 'apitraz',
    name: 'Apitraz',
    active: 'Amitraz',
    permit: 'PER95905',
    status: 'Emergency permit',
    supersOn: false,
    supersNote: 'No supers while strips in',
    withholding: '2 weeks after end of treatment; no supers while strips in',
    temp: 'Not critical',
    stripDays: null,
    harvestWaitAfterEndDays: 14,
    dose: 'Amitraz synthetic. Avoid as first-line in SE QLD — resistance detected.',
    warning: 'Biosecurity QLD (1 Dec 2026): amitraz resistance detected in South East Queensland.',
    doNotUse: false,
    syntheticCaution: true,
  },
  {
    id: 'apistan',
    name: 'Apistan',
    active: 'Tau-fluvalinate',
    permit: 'PERMIT EXPIRED',
    status: 'AHBIC 28 Oct 2026: NO LEGAL PERMIT OR LABEL',
    supersOn: false,
    supersNote: 'Do not use',
    withholding: '—',
    temp: '—',
    stripDays: null,
    harvestWaitAfterEndDays: null,
    dose: 'Treat as not legal until confirmed. varroa.org.au (02/02/2026) still lists it.',
    warning: 'DO NOT USE. Apistan permit expired (AHBIC, 28 Oct 2026).',
    doNotUse: true,
    syntheticCaution: true,
  },
  {
    id: 'homemade-oa-glycerin',
    name: 'Homemade oxalic + glycerin strips',
    active: 'Oxalic acid + glycerin',
    permit: 'Not legal in Australia',
    status: 'Not legal',
    supersOn: null,
    supersNote: 'Do not use',
    withholding: '—',
    temp: '—',
    stripDays: null,
    harvestWaitAfterEndDays: null,
    dose: 'Flow Hive AU article by Elizabeth Frost, NSW DPI (29 Sep 2025): homemade oxalic acid + glycerin strips are not legal in Australia.',
    warning: 'DO NOT USE. Homemade oxalic acid + glycerin strips are not legal in Australia.',
    doNotUse: true,
    syntheticCaution: false,
  },
];

export function productById(id: string): TreatmentProduct | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

/** Flow Hive / supers-on compatible picks first, then remaining options and do-not-use items. */
export const GUIDE_TREATMENT_ORDER = [
  'formic-pro',
  'aluen-cap',
  'api-bioxal',
  'bayvarol',
  'apiguard',
  'apivar',
  'apitraz',
  'apistan',
  'homemade-oa-glycerin',
] as const;

export function guideTreatments(): TreatmentProduct[] {
  return GUIDE_TREATMENT_ORDER.map((id) => {
    const product = productById(id);
    if (!product) throw new Error(`Missing treatment product: ${id}`);
    return product;
  });
}

export function stripRemovalDate(startISO: string, product: TreatmentProduct): string | null {
  if (product.stripDays == null) return null;
  const [y, m, d] = startISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + product.stripDays));
  return dt.toISOString().slice(0, 10);
}

export function harvestSafeDate(startISO: string, product: TreatmentProduct): string | null {
  if (product.doNotUse) return null;
  if (product.harvestWaitAfterEndDays == null) return null;
  const endOffset = product.stripDays ?? 0;
  const [y, m, d] = startISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + endOffset + product.harvestWaitAfterEndDays));
  return dt.toISOString().slice(0, 10);
}
