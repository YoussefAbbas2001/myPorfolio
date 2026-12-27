import katex from 'katex';

/** \egp{…} \usd{…} \real{…} \mark{…} \bad{…} \good{…} give a term the ink it has in the figures. */
const inks = ['egp', 'usd', 'real', 'mark', 'bad', 'good'];
const macros = Object.fromEntries(inks.map((c) => [`\\${c}`, `\\htmlClass{k-${c}}{#1}`]));

const options = { throwOnError: true, trust: true, strict: false, macros: { ...macros, '\\E': '\\operatorname{E}', '\\Var': '\\operatorname{Var}', '\\Cov': '\\operatorname{Cov}', '\\EGP': '\\text{EGP\\,}' } } as const;

/** The formulas of one line: they part at \qquad and before an arrow, outside every brace. */
export function formulas(x: string): string[] {
  const parts = [''];
  let depth = 0;
  for (const token of x.replace(/\\(?:;|q?quad)\s*(\\Rightarrow|\\iff)\s*\\(?:;|q?quad)\s*/g, '\\qquad$1\\quad ').match(/\\(?:[a-zA-Z]+|.)|[^\\]/gs) ?? []) {
    if (token === '{' || token === '\\left' || token === '\\begin') depth++;
    if (token === '}' || token === '\\right' || token === '\\end') depth--;
    if (token === '\\qquad' && depth === 0) parts.push('');
    else parts[parts.length - 1] += token;
  }
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Rendered at build time, with MathML for screen readers. A typo stops the build. Formulas on one line go under each other on a phone. */
export const math = (x: string, display = false): string => {
  if (!display) return katex.renderToString(x, { ...options });
  const parts = formulas(x).map((p) => katex.renderToString(p, { ...options, displayMode: true }));
  return parts.length > 1 ? `<div class="d-formulas">${parts.join('')}</div>` : parts[0]!;
};
