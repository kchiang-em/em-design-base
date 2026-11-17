// Reads the product's task register (ui-tasks.md, guides/CONFORMANCE.md) and compares a journey with its row (UX-2).
// The register is the one source of budgets: a journey never carries its own budget, so the guard's check of the
// register (it exists, every row has a task, a role and a target time) and this check read the same numbers.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

/** Find ui-tasks.md at the project root or in docs/, as the guard does. */
export function findRegister(projectDir) {
  for (const p of [join(projectDir, 'ui-tasks.md'), join(projectDir, 'docs', 'ui-tasks.md')]) if (existsSync(p)) return p;
  return null;
}

/** Parse the register's table into rows keyed by its column titles. */
export function readRegister(path) {
  const lines = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim().startsWith('|'));
  const head = lines.findIndex((l) => /\bTask\b/i.test(l) && /\bSteps\b/i.test(l));
  if (head < 0) throw new Error(`[UX-2] ${path}: no table with Task and Steps columns`);
  const titles = cells(lines[head]).map((t) => t.toLowerCase());
  return lines.slice(head + 2).map((l) => {
    const c = cells(l);
    const row = {};
    titles.forEach((t, i) => { row[t] = c[i] ?? ''; });
    return row;
  });
}

/** "5", "≤ 5", "5 steps" give 5. Anything without a number gives null. */
export function parseSteps(text) {
  const m = String(text).match(/\d+/);
  return m ? Number(m[0]) : null;
}

/** "60 s", "20s", "2 min", "1.5 min" in seconds; "not set" or blank gives null. */
export function parseTarget(text) {
  const m = String(text).match(/(\d+(?:\.\d+)?)\s*(s|sec|seconds?|min|minutes?)\b/i);
  if (!m) return null;
  return /^m/i.test(m[2]) ? Number(m[1]) * 60 : Number(m[1]);
}

/** Compare a finished journey with its register row. The verdict is the register's, not the script's. */
export function checkBudget(result, registerPath) {
  const row = readRegister(registerPath).find((r) => r.task === result.task);
  if (!row) {
    return { clause: 'UX-2', pass: false, name: result.task, detail: `no row named "${result.task}" in ${registerPath}` };
  }
  const budget = parseSteps(row.steps);
  const target = parseTarget(row['target time']);
  const problems = [];
  if (budget === null) problems.push('the register sets no step budget');
  else if (result.stepCount > budget) problems.push(`${result.stepCount} steps, budget ${budget}`);
  let time = 'target time not set (the product owner sets it; not a pass)';
  if (target !== null) {
    if (!result.klmModels) time = `KLM does not model ${result.device}: time it with users (UX-12)`;
    else if (result.klmSeconds > target) problems.push(`KLM estimate ${result.klmSeconds} s, target ${target} s`);
    else time = `KLM estimate ${result.klmSeconds} s within ${target} s`;
  }
  return {
    clause: 'UX-2',
    name: result.task,
    pass: problems.length === 0 && budget !== null,
    detail: problems.length
      ? `over budget: ${problems.join('; ')}`
      : `${result.stepCount} of ${budget} steps; ${time}; KLM estimate ${result.klmSeconds} s`,
    budget,
    target,
    result,
  };
}
