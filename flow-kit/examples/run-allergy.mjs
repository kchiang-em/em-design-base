// Runs the allergy example against the self-test fixture and prints the report and a conformance evidence line.
// A product runs its own copy against its own screens: node examples/run-allergy.mjs <base URL> <path to ui-tasks.md>
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { report, evidenceLine, LAUNCH_OPTIONS } from '../kit/index.mjs';
import { allergyChecks } from './allergy.flow.mjs';
import { serve } from '../selftest/server.mjs';

const [baseArg, registerArg] = process.argv.slice(2);
const server = baseArg ? null : await serve();
const base = baseArg || server.base;
const register = registerArg || fileURLToPath(new URL('../selftest/ui-tasks.md', import.meta.url));

const browser = await chromium.launch(LAUNCH_OPTIONS);
try {
  // The fixture loads the baseline's components.css, whose font files the package does not ship (FND-5,
  // guides/IMPLEMENTATION.md section 4). A product has them; against a product, nothing is ignored.
  const ignore = server ? [{ pattern: /\/web\/fonts\//, reason: 'baseline font files, not shipped with the package' }] : [];
  const results = await allergyChecks({ browser, base, register, ignore });
  for (const r of results.filter((x) => x.clause === 'UX-2' && x.result)) {
    console.log(`\n${r.name} (budget ${r.budget ?? 'not set'}):`);
    for (const s of r.result.steps) console.log(`  ${s.n}. ${s.label}  [${s.ops}]`);
    console.log(`  = ${r.result.stepCount} steps (browser saw ${r.result.observed}), KLM estimate ${r.result.klmSeconds} s`);
  }
  const failed = report(results, { title: `flow-kit: allergy key tasks on ${base}` });
  console.log(`\nEvidence for ui-conformance.md: ${evidenceLine(results)}`);
  process.exitCode = failed ? 1 : 0;
} finally {
  await browser.close();
  if (server) await server.close();
}
