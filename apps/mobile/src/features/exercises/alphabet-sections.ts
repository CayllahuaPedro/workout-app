import { normalizeSearch } from './fuzzy-search';

export interface AlphabetSection<T> {
  title: string;
  data: T[];
}

function initialOf(text: string): string {
  const first = normalizeSearch(text).charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
}

export function alphabetSections<T>(items: readonly T[], labelOf: (item: T) => string): AlphabetSection<T>[] {
  const sorted = [...items].sort((a, b) => labelOf(a).localeCompare(labelOf(b), undefined, { sensitivity: 'base' }));
  const sections: AlphabetSection<T>[] = [];
  for (const item of sorted) {
    const title = initialOf(labelOf(item));
    const last = sections.at(-1);
    if (last?.title === title) last.data.push(item);
    else sections.push({ title, data: [item] });
  }
  return sections.sort((a, b) => (a.title === '#' ? -1 : b.title === '#' ? 1 : a.title.localeCompare(b.title)));
}
