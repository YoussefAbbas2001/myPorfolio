import data from './organizations.json';
import { findOrganization, type Organization } from '@/lib/content/org-links';

/**
 * Companies, universities, teams, competitions and publishers, with their official pages.
 * Content lives in organizations.json, editable in the admin at /admin. Names in the site's text link here on their own.
 */
export const organizations: Organization[] = data.items;

export const organization = (name: string) => findOrganization(organizations, name);
