import data from './skills.json';

export interface SkillGroup {
  /** Icon name from config/icon-set.ts. */
  icon?: string;
  title: string;
  items: string[];
}

/** Content lives in skills.json, editable in the admin at /admin. */
export const skills: SkillGroup[] = data.groups;
