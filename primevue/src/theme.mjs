// The baseline's colours and scales as a PrimeVue 4 theme (styled mode, Aura as the base). A REFERENCE BUILD: the policies are
// framework-neutral and say what the user sees; this file is one way to get that result with PrimeVue.
//
// Every value is var(--token) from ../web/tokens.css, so the colours cannot drift from the baseline's and the dark theme follows
// by itself (tokens-dark.css redefines the same tokens under data-theme="dark"). PrimeVue's own dark switch is therefore off.
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const v = (n) => `var(--${n})`;
const mix = (a, b) => `color-mix(in srgb, ${v(a)}, ${v(b)})`;

// a palette PrimeVue reads by step (50 to 950), filled from the baseline's scales
const brand = { 50: v('brand-50'), 100: v('brand-100'), 200: mix('brand-100', 'brand-300'), 300: v('brand-300'), 400: v('brand-400'), 500: v('brand-500'),
  600: v('brand-600'), 700: v('brand-700'), 800: v('brand-800'), 900: v('brand-900'), 950: v('brand-950') };
const status = (k, [a, b, c, d]) => ({ 50: v(`${k}-${a}`), 100: mix(`${k}-${a}`, `${k}-${b}`), 200: mix(`${k}-${a}`, `${k}-${b}`), 300: v(`${k}-${b}`), 400: mix(`${k}-${b}`, `${k}-${c}`),
  500: v(`${k}-${c}`), 600: v(`${k}-${c}`), 700: v(`${k}-${d}`), 800: v(`${k}-${d}`), 900: v(`${k}-${d}`), 950: v(`${k}-${d}`) });
const danger = status('danger', [50, 300, 600, 700]), warning = status('warning', [50, 400, 600, 700]), success = status('success', [50, 500, 600, 700]);
const info = { 50: v('info-50'), 100: v('info-100'), 200: v('info-100'), 300: mix('info-100', 'info-600'), 400: mix('info-100', 'info-600'), 500: v('info-600'), 600: v('info-600'), 700: v('info-600'), 800: v('info-600'), 900: v('info-600'), 950: v('info-600') };
// surfaces by role: 0 is what cards and fields sit on, the high steps are the ink
const surface = { 0: v('surface'), 50: v('surface-subtle'), 100: v('surface-muted'), 200: v('border'), 300: v('border-strong'), 400: v('border-control'),
  500: v('ink-500'), 600: v('ink-600'), 700: v('ink-700'), 800: mix('ink-700', 'ink-900'), 900: v('ink-900'), 950: v('brand-950') };

// the double focus ring of ACC-5, drawn as a shadow on every component that has a ring of its own
const ring = { width: '0', style: 'none', color: 'transparent', offset: '0', shadow: v('focus-ring') };
const severities = ['primary', 'secondary', 'info', 'success', 'warn', 'help', 'danger', 'contrast'];

// FND-8 spacing: fixed pixels on the 4px scale, never rem (which grows with the user's text size). Aura writes its gaps and paddings in
// rem, some off the scale (0.375rem is 6, 1.125rem is 18); every one is rewritten here, from Aura's own values, to the nearest step of the
// scale as the baseline's --space-* token. The theme's own values below win over these.
const STEPS = { 2: '2xs', 4: 'xs', 8: 'sm', 12: 'md', 16: 'lg', 20: 'xl', 24: '2xl', 32: '3xl' };
const snap = (px) => Object.keys(STEPS).map(Number).reduce((best, s) => (Math.abs(s - px) < Math.abs(best - px) || (Math.abs(s - px) === Math.abs(best - px) && s > best) ? s : best));
const onScale = (str) => str.replace(/(-?[\d.]+)rem/g, (m, n) => { const px = parseFloat(n) * 16; return px <= 0 || px > 40 ? m : `var(--space-${STEPS[snap(px)]})`; });
const SPACING_KEY = /^(gap|padding|paddingX|paddingY|verticalGap|horizontalGap)$/;
const spacingOf = (node) => Object.fromEntries(Object.entries(node).flatMap(([k, val]) => {
  if (val && typeof val === 'object') { const sub = spacingOf(val); return Object.keys(sub).length ? [[k, sub]] : []; }
  return typeof val === 'string' && SPACING_KEY.test(k) && /rem/.test(val) ? [[k, onScale(val)]] : [];
}));
const deepMerge = (a, b) => { const o = { ...a }; for (const [k, val] of Object.entries(b)) o[k] = val && typeof val === 'object' && !Array.isArray(val) && a[k] && typeof a[k] === 'object' ? deepMerge(a[k], val) : val; return o; };

export const tokens = {
  primitive: {
    borderRadius: { none: '0', xs: v('radius-sm'), sm: v('radius-sm'), md: v('radius-md'), lg: v('radius-lg'), xl: v('radius-xl') },
    red: danger, rose: danger, orange: warning, amber: warning, yellow: warning, green: success, emerald: success, sky: info, blue: info,
  },
  semantic: {
    transitionDuration: v('control-transition'),
    primary: brand,
    focusRing: ring,
    iconSize: v('icon-sm'),
    formField: {
      paddingX: v('field-padding-x'),
      paddingY: `calc((${v('field-h')} - ${v('text-base')} * ${v('leading-ui')} - 2px) / 2)`,   // a field is --field-h high (FND-9)
      borderRadius: v('control-radius'),
      focusRing: { ...ring, shadow: v('field-ring-focus') },
      transitionDuration: v('control-transition'),
    },
    content: { borderRadius: v('radius-lg') },
    overlay: { select: { borderRadius: v('radius-md'), shadow: v('shadow-md') }, popover: { borderRadius: v('radius-md'), padding: v('space-md'), shadow: v('shadow-md') }, modal: { borderRadius: v('radius-xl'), padding: v('space-xl'), shadow: v('shadow-lg') } },
    colorScheme: { light: {
      surface,
      primary: { color: v('btn-primary-bg'), contrastColor: v('btn-primary-fg'), hoverColor: v('btn-primary-bg-hover'), activeColor: v('btn-primary-bg-pressed') },
      highlight: { background: v('brand-50'), focusBackground: v('brand-100'), color: v('brand-700'), focusColor: v('brand-800') },
      formField: { background: v('field-bg'), disabledBackground: v('surface-muted'), borderColor: v('field-border'), hoverBorderColor: v('field-border-hover'), focusBorderColor: v('field-border-focus'),
        invalidBorderColor: v('field-border-error'), color: v('field-fg'), disabledColor: v('ink-500'), placeholderColor: v('ink-500') },
      text: { color: v('ink-700'), hoverColor: v('ink-900'), mutedColor: v('ink-500'), hoverMutedColor: v('ink-600') },
      content: { background: v('surface'), hoverBackground: v('surface-subtle'), borderColor: v('border'), color: v('ink-700'), hoverColor: v('ink-900') },
      overlay: { select: { background: v('surface'), borderColor: v('border'), color: v('ink-700') }, popover: { background: v('surface'), borderColor: v('border'), color: v('ink-700') }, modal: { background: v('surface'), borderColor: v('border'), color: v('ink-700') } },
    } },
  },
  components: {
    // CMP-1: buttons are pills (an icon-only one is a circle); the secondary button is white with a light-blue border; every severity carries the focus ring
    button: {
      root: { borderRadius: v('radius-pill'), iconOnlyWidth: v('btn-primary-h'), sm: { iconOnlyWidth: v('control-h-sm') }, lg: { iconOnlyWidth: v('btn-primary-h') }, label: { fontWeight: v('weight-bold') }, focusRing: ring },
      colorScheme: { light: {
        root: { ...Object.fromEntries(severities.map((k) => [k, { focusRing: ring }])),
          // the solid red button takes the baseline's colours: white in the light theme, dark text on light red in the dark one (ACC-6)
          danger: { focusRing: ring, background: v('btn-danger-bg'), borderColor: v('btn-danger-bg'), color: v('btn-danger-fg'), hoverBackground: v('btn-danger-bg-hover'), hoverBorderColor: v('btn-danger-bg-hover'), hoverColor: v('btn-danger-fg'), activeBackground: v('btn-danger-bg-pressed'), activeBorderColor: v('btn-danger-bg-pressed'), activeColor: v('btn-danger-fg') } },
        outlined: { secondary: { background: v('btn-secondary-bg'), borderColor: v('btn-secondary-border'), hoverBorderColor: v('btn-secondary-border-hover'), activeBorderColor: v('btn-secondary-border-pressed'),
          color: v('btn-secondary-fg'), hoverColor: v('btn-secondary-fg-hover'), activeColor: v('btn-secondary-fg-pressed'), hoverBackground: v('btn-secondary-bg'), activeBackground: v('btn-secondary-bg-pressed') } },
      } },
    },
    // CMP-28: the segmented control is a pill outside and inside
    selectbutton: { root: { borderRadius: v('radius-pill') } },
    togglebutton: { root: { borderRadius: v('radius-pill') }, colorScheme: { light: { root: { background: 'transparent', hoverBackground: 'transparent', borderColor: 'transparent' } } } },
    checkbox: { root: { focusRing: ring } }, radiobutton: { root: { focusRing: ring } }, toggleswitch: { root: { focusRing: ring } },
    // a card is solid and shadowed (FND-20)
    card: { root: { background: v('surface'), borderRadius: v('radius-card'), shadow: v('shadow-card') }, body: { padding: v('panel-padding'), gap: v('space-lg') }, caption: { gap: v('space-xs') }, title: { fontSize: v('text-md'), fontWeight: v('weight-bold') } },
    // a table on a card shows the card through: no fill on the header or the rows, a hairline between rows
    datatable: {
      headerCell: { background: 'transparent', hoverBackground: v('surface-subtle'), borderColor: v('border'), color: v('ink-600'), hoverColor: v('ink-900'), padding: `${v('space-sm')} ${v('space-lg')}` },
      columnTitle: { fontWeight: v('weight-bold') },
      row: { background: 'transparent', hoverBackground: v('surface-subtle'), color: v('ink-700'), hoverColor: v('ink-900'), selectedBackground: v('brand-50'), selectedColor: v('brand-700') },
      bodyCell: { borderColor: v('border'), padding: `${v('space-md')} ${v('space-lg')}` },
    },
    // FND-2, FND-3: a status tag is a pill of the status tint with its dark text
    tag: { root: { borderRadius: v('radius-pill'), fontSize: v('text-xs'), fontWeight: v('weight-bold') }, colorScheme: { light: {
      danger: { background: v('danger-50'), color: v('danger-700') }, warn: { background: v('warning-50'), color: v('warning-700') }, success: { background: v('success-50'), color: v('success-700') },
      info: { background: v('info-50'), color: v('info-600') }, secondary: { background: v('surface-muted'), color: v('ink-600') } } } },
  },
};

export const options = { prefix: 'p', darkModeSelector: false, cssLayer: false };
export default definePreset(Aura, { ...tokens, components: deepMerge(spacingOf(Aura.components), tokens.components) });
