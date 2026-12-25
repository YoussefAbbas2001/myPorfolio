/** What the order of projects and labs depends on. */
export interface WorkOrder {
  main: boolean;
  date: Date;
}

/** Sorts the main work before everything else, and each of the two groups newest first. */
export function byMainThenNewest(a: { data: WorkOrder }, b: { data: WorkOrder }): number {
  return Number(b.data.main) - Number(a.data.main) || b.data.date.valueOf() - a.data.date.valueOf();
}
