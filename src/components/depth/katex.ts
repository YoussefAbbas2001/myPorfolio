import katex from 'katex';

/** \egp{…} \usd{…} \real{…} \mark{…} \bad{…} \good{…} give a term the ink it has in the figures. */
const inks = ['egp', 'usd', 'real', 'mark', 'bad', 'good'];
const macros = Object.fromEntries(inks.map((c) => [`\\${c}`, `\\htmlClass{k-${c}}{#1}`]));

/** Rendered at build time, with MathML for screen readers. A typo stops the build. */
export const math = (x: string, display = false): string => katex.renderToString(x, { displayMode: display, throwOnError: true, trust: true, strict: false, macros: { ...macros, '\\E': '\\operatorname{E}', '\\Var': '\\operatorname{Var}', '\\Cov': '\\operatorname{Cov}', '\\EGP': '\\text{EGP\\,}' } });
