import data from './experience.json';

export interface ExperienceItem {
  title: string;
  org: string;
  kind: string;
  start: string;
  end: string;
  points: string[];
  /** Logo image under /public (e.g. /logos/acme-saico.webp). Empty shows the organisation's initials. */
  logo?: string;
}

/** Content lives in experience.json, editable in the admin at /admin. */
export const experience: ExperienceItem[] = data.items;
export const education: { school: string; degree: string; detail: string; year: string; logo?: string } = data.education;
export const highlights: { icon?: string; value: string; label: string }[] = data.highlights;
