import type { MiteMethod } from './types';
import { monthDay } from './dates';

export const NVMMP_METHODS: MiteMethod[] = ['Alcohol Wash', 'Soapy Water', 'Sugar Shake'];

export function isNvmmpCountMethod(method: MiteMethod): boolean {
  return NVMMP_METHODS.includes(method);
}

export function isSummerThreshold(dateISO: string): boolean {
  const { month } = monthDay(dateISO);
  return month === 12 || month === 1 || month === 2;
}

export function mitesPer300(miteCount: number, beesSampled: number): number {
  if (beesSampled <= 0) return miteCount;
  return (miteCount / beesSampled) * 300;
}

export type NvmmpBand = 'clear' | 'plan' | 'treat' | 'not-nvmmp';

export interface NvmmpResult {
  band: NvmmpBand;
  label: string;
  detail: string;
  per300: number;
  season: string;
}

export function nvmmpStatus(
  dateISO: string,
  method: MiteMethod,
  miteCount: number,
  beesSampled: number,
): NvmmpResult {
  const per300 = mitesPer300(miteCount, beesSampled);
  const summer = isSummerThreshold(dateISO);
  const season = summer ? 'Summer 1 Dec–28/29 Feb' : '1 Mar–30 Nov';
  const planMax = summer ? 8 : 4;
  const treatAt = summer ? 9 : 5;

  if (!isNvmmpCountMethod(method)) {
    const why =
      method === 'CO2'
        ? 'CO₂ is not an NVMMP 300-bee count method (alcohol wash, soapy water wash, sugar shake). USDA-ARS EasyCheck average efficacy was 16.0%.'
        : 'Sticky mats show presence or absence only and are not used to determine mite threshold levels.';
    return {
      band: 'not-nvmmp',
      label: 'Not an NVMMP count',
      detail: why,
      per300,
      season,
    };
  }

  if (per300 <= 0) {
    return {
      band: 'clear',
      label: 'No mites in sample',
      detail: `${season}: 0 mites per 300 bees is below the plan band.`,
      per300,
      season,
    };
  }
  if (per300 < treatAt) {
    return {
      band: 'plan',
      label: `Plan (${Math.round(per300 * 10) / 10}/300)`,
      detail: `${season}: 1–${planMax} mites per 300 bees = plan.`,
      per300,
      season,
    };
  }
  return {
    band: 'treat',
    label: `Treat (${Math.round(per300 * 10) / 10}/300)`,
    detail: `${season}: ${treatAt}+ mites per 300 bees = treat.`,
    per300,
    season,
  };
}
