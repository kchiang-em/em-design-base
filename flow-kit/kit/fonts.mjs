// The typefaces a check measures with, carried by flow-kit itself, so a check measures the same text widths on any runner
// (Jean Soon, 18 Nov 2026: every test is self-contained). Before, the baseline's font files were never present, so a design
// fell back to whatever Arial substitute the runner had, which differs between machines (GitHub-hosted x64, the green arm64
// runners, a laptop).
//
// The baseline's components.css loads web/fonts/PublicSans-Regular.woff2, PublicSans-Bold.woff2 and manrope-600.woff2 and does
// not bundle them (its note says where to download them). flow-kit puts files at those three names before the first page
// opens (Chromium reads a font by its content, whatever the name says). FLOWKIT_TYPEFACE chooses which:
//
//   baseline (default)       Public Sans 400 and 700 and Manrope 600 from the pinned @fontsource packages (Latin subset), the
//                            baseline's own typefaces (FND-5), pinned by package-lock.json with their integrity hashes. The
//                            default since 18 Nov 2026, after the designs that failed in it were fixed (record: spec/_reviews/
//                            public-sans-design-fix-2026-11-18.md). The few characters the Latin subset lacks (CJK letters of
//                            a language name, a small triangle) still come from a system face, as before.
//   arial-metrics            Liberation Sans 2.1.5 Regular and Bold (SIL Open Font License), kept in flow-kit/fonts/: the very
//                            files GitHub's ubuntu runners used as Arial, which every result until 18 Nov 2026 was measured
//                            with, so results are unchanged, now on any runner. A missing Manrope 600 fell back to Arial,
//                            whose nearest face to 600 is the bold one. The few characters Liberation Sans lacks (5 CJK
//                            letters of a language name and one small triangle, 18 Nov 2026) still come from a system face.
//                            Kept to compare a result with the earlier ones.
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const FONT_DIR = join(here, '..', '..', 'web', 'fonts');
const require = createRequire(import.meta.url);
const own = (f) => join(here, '..', 'fonts', f);
export const TYPEFACES = {
  'arial-metrics': [
    [own('LiberationSans-Regular.ttf'), 'PublicSans-Regular.woff2'],
    [own('LiberationSans-Bold.ttf'), 'PublicSans-Bold.woff2'],
    [own('LiberationSans-Bold.ttf'), 'manrope-600.woff2'],
  ],
  baseline: [
    ['@fontsource/public-sans/files/public-sans-latin-400-normal.woff2', 'PublicSans-Regular.woff2'],
    ['@fontsource/public-sans/files/public-sans-latin-700-normal.woff2', 'PublicSans-Bold.woff2'],
    ['@fontsource/manrope/files/manrope-latin-600-normal.woff2', 'manrope-600.woff2'],
  ],
};
export const TYPEFACE = process.env.FLOWKIT_TYPEFACE || 'baseline';
export const FONTS = TYPEFACES[TYPEFACE];
if (!FONTS) throw new Error(`FLOWKIT_TYPEFACE must be one of ${Object.keys(TYPEFACES).join(', ')}: ${TYPEFACE}`);

/**
 * How the browser draws text, fixed here rather than taken from the runner's fontconfig (18 Nov 2026). Glyph hinting changes
 * the width of a line by a character or so; GitHub's ubuntu runners and a plain Debian or Ubuntu container draw with hinting
 * off, while the green runners' image hints, and a line of 90 characters measured 91 there. Pass to chromium.launch().
 */
export const LAUNCH_OPTIONS = { args: ['--font-render-hinting=none'] };

let done = false;
/** Put the chosen typefaces into web/fonts/ once per process (a file already there with other content is replaced). */
export function ensureFonts() {
  if (done) return;
  mkdirSync(FONT_DIR, { recursive: true });
  for (const [from, to] of FONTS) {
    const src = from.startsWith('@') ? require.resolve(from) : from;
    const dest = join(FONT_DIR, to);
    if (!existsSync(dest) || !readFileSync(dest).equals(readFileSync(src))) copyFileSync(src, dest);
  }
  done = true;
}
