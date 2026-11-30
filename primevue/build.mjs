// Bundles the gallery (offline: nothing is loaded from a network) into dist/. Run: npm install && npm run build, then open gallery.html.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['src/gallery.mjs'], bundle: true, outfile: 'dist/gallery.js', logLevel: 'warning',
  alias: { vue: 'vue/dist/vue.esm-bundler.js' },   // the build that compiles the gallery's templates in the browser
  define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' } });
cpSync('node_modules/primeicons/primeicons.css', 'dist/primeicons.css');
cpSync('node_modules/primeicons/fonts', 'dist/fonts', { recursive: true });
// the baseline's app shell, copied beside the gallery with the little script its frames need (view from the address, theme from the board)
const frame = `<script>(function(){var v=location.hash.slice(1),r=document.documentElement,t='light';
function theme(){if(t==='dark')r.setAttribute('data-theme','dark');else r.removeAttribute('data-theme');}
addEventListener('message',function(e){if(e.data&&e.data.theme){t=e.data.theme;theme();}});
addEventListener('load',function(){theme();var s=document.querySelector('.app-shell');
s.classList.toggle('nav-folded',v==='folded');
if(v==='menu'){var b=Array.prototype.find.call(document.querySelectorAll('[data-menu-button]'),function(x){return x.getClientRects().length});if(b)b.click();}});})();</script>`;
for (const n of ['sign-in', 'conversation', 'task-list', 'bed-plate', 'bed-plate-public', 'filters', 'table', 'attention', 'alerts', 'masking', 'measures']) writeFileSync('dist/' + n + '.html', readFileSync('../sheet/' + n + '.html', 'utf8').replaceAll('../web/', '../../web/').replace('src="sample.js"', 'src="../../sheet/sample.js"').replace('</body>', () => frame.replace("var s=document.querySelector('.app-shell');", "var s=document.querySelector('.app-shell');if(!s)return;") + '</body>'));
writeFileSync('dist/app-shell.html', readFileSync('../sheet/app-shell.html', 'utf8').replaceAll('../web/', '../../web/').replace('src="sample.js"', 'src="../../sheet/sample.js"').replace('</body>', () => frame + '</body>'));
// the sign-in frame takes a logo kept outside the repository, where BOARD_LOGO names one
const logo = process.env.BOARD_LOGO;
if (logo && existsSync(logo)) { cpSync(logo, 'dist/logo.png'); writeFileSync('dist/sign-in.html', readFileSync('dist/sign-in.html', 'utf8').replace('<span class="sign-in__logo-text">Product logo</span>', '<img src="logo.png" alt="Product logo">')); }
console.log('built dist/gallery.js and dist/app-shell.html');
