/**
 * Turns the names of organizations into links to their pages, in finished HTML.
 *
 * It works on HTML rather than on each component, so text from JSON, MDX or a new page all get the same links.
 * An element can say how its content is treated with `data-orgs`:
 *   once   link the first mention of each organization, counting from here
 *   each   link every mention (short fields in a list, such as the issuer of each certificate)
 *   off    leave the names alone (cards that are one big link, texts that scripts rewrite)
 * Without the attribute, an element follows its parent. Outside any `data-orgs`, nothing changes.
 */
export interface Organization {
  id: string;
  /** Every way the name is written. The first one is the main name. */
  names: string[];
  website?: string;
  linkedin?: string;
  facebook?: string;
  youtube?: string;
  instagram?: string;
  /** For names that are also ordinary words ("Penguin"): linked only in `each` fields, never in running text. */
  fieldsOnly?: boolean;
}

export const orgPages = ['website', 'linkedin', 'facebook', 'youtube', 'instagram'] as const;
export type OrgPage = (typeof orgPages)[number];

/** The page a name links to: the website, or the first social page for those without one. */
export function mainPage(org: Organization): string | undefined {
  for (const page of orgPages) if (org[page]) return org[page];
  return undefined;
}

export const findOrganization = (orgs: Organization[], name: string) => orgs.find((o) => o.names.includes(name));

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A name as it can appear in HTML, where "&" and "'" may be written as entities. */
const namePattern = (name: string) => escapeRegExp(name).replace(/&/g, '&(?:amp;|#38;)?').replace(/'/g, "(?:'|&#39;|&#x27;|’)");
const plain = (s: string) => s.replace(/&(amp|#38);/g, '&').replace(/&#39;|&#x27;|’/g, "'");

// A comment, a whole script/style/textarea/template, or one tag. Attribute values may contain ">".
const TOKEN = /<!--[\s\S]*?-->|<(script|style|textarea|template)\b[\s\S]*?<\/\1\s*>|<\/?[a-zA-Z][^\s/>]*(?:"[^"]*"|'[^']*'|[^'">])*>/g;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
/** A link inside these would be invalid, break a control or clutter a heading. */
const SKIP = new Set(['a', 'button', 'summary', 'label', 'select', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'svg', 'nav', 'iframe', 'canvas', 'output', 'noscript']);

type Mode = 'once' | 'each' | 'off';
interface Scope {
  tag: string;
  mode: Mode;
  seen: Set<string>;
}

export function linkOrganizations(html: string, orgs: Organization[]): string {
  const byName = new Map(orgs.flatMap((o) => (mainPage(o) ? o.names.map((n) => [n, o] as const) : [])));
  if (byName.size === 0) return html;
  // Longest first, so "MATE ROV Competition" wins over "MATE ROV".
  const names = [...byName.keys()].sort((a, b) => b.length - a.length).map(namePattern);
  const nameRe = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${names.join('|')})(?![\\p{L}\\p{N}_])`, 'gu');

  const stack: Scope[] = [{ tag: '', mode: 'off', seen: new Set() }];
  const linkText = (text: string) => {
    const { mode, seen } = stack[stack.length - 1]!;
    if (mode === 'off' || !text.trim()) return text;
    return text.replace(nameRe, (match) => {
      const org = byName.get(plain(match))!;
      if (mode === 'once' && (org.fieldsOnly || seen.has(org.id))) return match;
      seen.add(org.id);
      return `<a class="org-link" href="${escapeHtml(mainPage(org)!)}" target="_blank" rel="noopener">${match}</a>`;
    });
  };

  let out = '';
  let last = 0;
  for (const token of html.matchAll(TOKEN)) {
    out += linkText(html.slice(last, token.index)) + token[0];
    last = token.index + token[0].length;
    const name = /^<(\/?)([a-zA-Z][^\s/>]*)/.exec(token[0]);
    if (!name || token[1]) continue;
    const tag = name[2]!.toLowerCase();
    if (name[1]) {
      // Close the nearest open element of this name, along with any inside it whose end tag was left out.
      const at = stack.findLastIndex((s) => s.tag === tag);
      if (at > 0) stack.length = at;
    } else if (!VOID.has(tag) && !token[0].endsWith('/>')) {
      const parent = stack[stack.length - 1]!;
      const asked = /\sdata-orgs="(once|each|off)"/.exec(token[0])?.[1] as Mode | undefined;
      const mode = SKIP.has(tag) ? 'off' : (asked ?? parent.mode);
      stack.push({ tag, mode, seen: asked === 'once' ? new Set() : parent.seen });
    }
  }
  return out + linkText(html.slice(last));
}
