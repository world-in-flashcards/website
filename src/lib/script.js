/** The language tag a native name needs for its script's own letterforms: Han characters differ by country. */
const BY_COUNTRY = { JPN: 'ja', CHN: 'zh-Hans', TWN: 'zh-Hant', HKG: 'zh-Hant-HK', MAC: 'zh-Hant-MO', KOR: 'ko', PRK: 'ko' };
const BY_LANGUAGE = {
  Arabic: 'ar', Persian: 'fa', Dari: 'prs', Pashto: 'ps', Urdu: 'ur', Hebrew: 'he', Serbian: 'sr', Bulgarian: 'bg',
  Macedonian: 'mk', Russian: 'ru', Ukrainian: 'uk', Hindi: 'hi', Marathi: 'mr', Nepali: 'ne', Bengali: 'bn', Thai: 'th',
};

export function languageTag(country, languages = '') {
  return BY_COUNTRY[country] ?? BY_LANGUAGE[languages.split(' / ')[0]];
}

/** Text with the web addresses in it made links, in the form `Linked` takes. */
export const linked = (text) =>
  text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:)\]])/).filter(Boolean).map((part) => (/^https?:\/\//.test(part) ? [part, part] : part));
