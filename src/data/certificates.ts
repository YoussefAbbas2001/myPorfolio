import data from './certificates.json';

export interface Certificate {
  title: string;
  issuer: string;
  /** Path under /public */
  image: string;
}

export interface CertificateGroup {
  id: string;
  /** Icon name from config/icon-set.ts. */
  icon?: string;
  title: string;
  items: Certificate[];
}

/** Content lives in certificates.json, editable in the admin at /admin. */
export const certificateGroups: CertificateGroup[] = data.groups;
