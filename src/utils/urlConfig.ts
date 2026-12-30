import { CountdownConfig } from '../types';
import { getDefaultLetter, getDefaultTargetYear } from '../data/messages';

const DEFAULT_TO = 'ที่รัก';
const DEFAULT_FROM = 'เค้า';
const DEFAULT_SUBTITLE = 'อีกไม่นานก็ข้ามปีไปด้วยกันแล้วนะ';

export function loadConfigFromUrl(): CountdownConfig {
  const params = new URLSearchParams(window.location.search);
  const defaultYear = getDefaultTargetYear();

  const rawYear = Number(params.get('year'));
  const year =
    Number.isInteger(rawYear) && rawYear >= 2025 && rawYear <= 2100 ? rawYear : defaultYear;

  const to = (params.get('to') || '').trim().slice(0, 40) || DEFAULT_TO;
  const from = (params.get('from') || '').trim().slice(0, 40) || DEFAULT_FROM;
  const subtitle = (params.get('sub') || '').trim().slice(0, 100) || DEFAULT_SUBTITLE;
  const letter = (params.get('msg') || '').trim().slice(0, 600) || getDefaultLetter(to, year);

  return { to, from, subtitle, letter, year };
}

export function buildShareUrl(config: CountdownConfig): string {
  const url = new URL(window.location.origin + window.location.pathname);
  const defaultYear = getDefaultTargetYear();

  if (config.to.trim() && config.to.trim() !== DEFAULT_TO) {
    url.searchParams.set('to', config.to.trim());
  }
  if (config.from.trim() && config.from.trim() !== DEFAULT_FROM) {
    url.searchParams.set('from', config.from.trim());
  }
  if (config.subtitle.trim() && config.subtitle.trim() !== DEFAULT_SUBTITLE) {
    url.searchParams.set('sub', config.subtitle.trim());
  }
  if (
    config.letter.trim() &&
    config.letter.trim() !== getDefaultLetter(config.to.trim() || DEFAULT_TO, config.year)
  ) {
    url.searchParams.set('msg', config.letter.trim());
  }
  if (config.year !== defaultYear) {
    url.searchParams.set('year', String(config.year));
  }

  return url.toString();
}
