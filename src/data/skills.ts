import data from './skills.json';

export interface SkillGroup {
  title: string;
  items: string[];
}

/** Content lives in skills.json, editable in the admin at /admin. */
export const skills: SkillGroup[] = data.groups;
