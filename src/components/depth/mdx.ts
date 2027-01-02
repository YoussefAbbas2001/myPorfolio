/** Components available inside chapters without importing them. Every file in labs/ is one too, under its own name: <DragLab /> */
import Box from './Box.astro';
import Check from './Check.astro';
import Derive from './Derive.astro';
import Eq from './Eq.astro';
import Evidence from './Evidence.astro';
import Extra from './Extra.astro';
import F from './F.astro';
import M from './M.astro';
import Pre from './Pre.astro';
import Predict from './Predict.astro';
import Step from './Step.astro';
import T from './T.astro';
import Table from './Table.astro';

const labs = Object.fromEntries(Object.entries(import.meta.glob<{ default: typeof Box }>('./labs/*.astro', { eager: true })).map(([path, file]) => [path.replace(/^.*\/|\.astro$/g, ''), file.default]));
export const chapterComponents = { Box, Check, Derive, Eq, Evidence, Extra, F, M, Predict, Step, T, pre: Pre, table: Table, ...labs };
