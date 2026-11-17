// Keystroke-Level Model (KLM): a design-time estimate of how long an expert takes to do a task without errors.
// UX-2 names it as the way to estimate a new flow's time before it is timed with users (UX-12).
//
// Operator times: Card, Moran and Newell, "The keystroke-level model for user performance time with interactive
// systems", Communications of the ACM 23(7), 1980; and The Psychology of Human-Computer Interaction, 1983.
// These are the published averages. They model mouse and keyboard only. Touch, scanning and gloved use are not
// modelled here, so an estimate for those devices is reported as such and is not a pass.

export const OPERATORS = {
  K: { seconds: 0.28, what: 'one keystroke (average non-secretary typist, about 40 words a minute; the published range is 0.08 to 1.2)' },
  P: { seconds: 1.1, what: 'point with the mouse at a target' },
  B: { seconds: 0.1, what: 'press or release the mouse button (a click is B B)' },
  H: { seconds: 0.4, what: 'move a hand between the keyboard and the mouse' },
  M: { seconds: 1.35, what: 'prepare mentally (decide, recall, look for the target)' },
};

/** Sum the operators of a list like ['M', 'P', 'B', 'B']. */
export function seconds(ops) {
  let total = 0;
  for (const op of ops) {
    const o = OPERATORS[op];
    if (!o) throw new Error(`KLM: unknown operator "${op}"`);
    total += o.seconds;
  }
  return Math.round(total * 100) / 100;
}

/** Compress a list of operators for reading: ['K','K','K'] becomes 'K×3'. */
export function compact(ops) {
  const out = [];
  for (let i = 0; i < ops.length; ) {
    let j = i;
    while (j < ops.length && ops[j] === ops[i]) j++;
    out.push(j - i > 2 ? `${ops[i]}×${j - i}` : ops.slice(i, j).join(' '));
    i = j;
  }
  return out.join(' ');
}
