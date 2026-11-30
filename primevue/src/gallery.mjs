import { createApp, ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import ChartJS from 'chart.js/auto';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice'; import ConfirmationService from 'primevue/confirmationservice';
import Tooltip from 'primevue/tooltip';
import Theme, { options } from './theme.mjs';
import Button from 'primevue/button'; import InputText from 'primevue/inputtext'; import Password from 'primevue/password'; import Textarea from 'primevue/textarea'; import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select'; import MultiSelect from 'primevue/multiselect'; import DatePicker from 'primevue/datepicker'; import Checkbox from 'primevue/checkbox'; import RadioButton from 'primevue/radiobutton';
import ToggleSwitch from 'primevue/toggleswitch'; import SelectButton from 'primevue/selectbutton'; import Tag from 'primevue/tag'; import Badge from 'primevue/badge'; import Chip from 'primevue/chip';
import Message from 'primevue/message'; import Toast from 'primevue/toast'; import Dialog from 'primevue/dialog'; import ConfirmDialog from 'primevue/confirmdialog'; import Drawer from 'primevue/drawer';
import Menu from 'primevue/menu'; import Tabs from 'primevue/tabs'; import TabList from 'primevue/tablist'; import Tab from 'primevue/tab'; import TabPanels from 'primevue/tabpanels'; import TabPanel from 'primevue/tabpanel';
import Breadcrumb from 'primevue/breadcrumb'; import Paginator from 'primevue/paginator'; import DataTable from 'primevue/datatable'; import Column from 'primevue/column'; import Card from 'primevue/card'; import Panel from 'primevue/panel';
import ProgressBar from 'primevue/progressbar'; import MeterGroup from 'primevue/metergroup'; import Timeline from 'primevue/timeline'; import Stepper from 'primevue/stepper'; import StepList from 'primevue/steplist'; import Step from 'primevue/step';
import Chart from 'primevue/chart'; import Knob from 'primevue/knob'; import Slider from 'primevue/slider'; import AutoComplete from 'primevue/autocomplete'; import Listbox from 'primevue/listbox'; import InputMask from 'primevue/inputmask'; import InputOtp from 'primevue/inputotp';
import ToggleButton from 'primevue/togglebutton'; import SplitButton from 'primevue/splitbutton'; import Accordion from 'primevue/accordion'; import AccordionPanel from 'primevue/accordionpanel'; import AccordionHeader from 'primevue/accordionheader'; import AccordionContent from 'primevue/accordioncontent';
import Fieldset from 'primevue/fieldset'; import Popover from 'primevue/popover'; import Tree from 'primevue/tree';
import Avatar from 'primevue/avatar'; import Skeleton from 'primevue/skeleton'; import Divider from 'primevue/divider'; import Toolbar from 'primevue/toolbar'; import { useToast } from 'primevue/usetoast'; import { useConfirm } from 'primevue/useconfirm';

// A field as wide as its longest option (no ellipsis, no truncation): a hidden sizer holds every option's text, so the browser, in the page's own
// typeface, makes the wrapper as wide as the longest one; `extra` is the room the field's padding, chip and icons need.
const Fit = { props: { options: Array, extra: { type: String, default: '5.5rem' } }, template: '<div class="g-fit"><slot /><div class="g-sizer" aria-hidden="true" :style="{ paddingInline: extra }"><span v-for="o in options" :key="o">{{ o }}</span></div></div>' };


// A filter bar: each dropdown is as wide as its longest option. While they all fit on one line they are shown; when they do not, they are
// consolidated into one Filters button that opens a menu holding every dropdown, with Apply and Clear all. A hidden copy of the inline bar,
// laid out by the browser in the real typeface, is measured against the space available, so nothing is estimated.
const FilterBar = { components: { Fit, SelectButton, Select, MultiSelect, DatePicker, ToggleSwitch, Button, Toolbar, Popover, Badge, InputText }, props: { wards: Array, roles: Array, name: String },
  template: `
  <div class="g-fbar" ref="root" :data-visual="name">
    <Toolbar class="g-filters" aria-label="Filters"><template #start>
      <span class="g-search"><i class="pi pi-search" aria-hidden="true" /><InputText placeholder="Search patient, bed or task" aria-label="Search" /></span>
      <SelectButton v-model="f.scope" :options="['My patients','Ward']" :allow-empty="false" aria-label="Whose tasks" />
      <Button data-filters-button severity="secondary" outlined aria-haspopup="dialog" aria-label="Filters" @click="open($event)"><template #default><i class="pi pi-filter p-button-icon" /><span class="p-button-label">Filters</span><Badge v-if="count" :value="count" /></template></Button>
    </template>
    <template #end><div class="g-end"><span class="g-cap" aria-live="polite">{{ count ? count + ' filter' + (count > 1 ? 's' : '') + ' on' : 'No filters on' }}</span>
      <Button icon="pi pi-filter-slash" severity="secondary" outlined :disabled="!count" aria-label="Clear all filters" @click="clearAll" /></div></template></Toolbar>

    <Popover ref="pop" :dismissable="false" class="g-fmenu"><div class="g-fmenu__body" role="dialog" aria-label="Filters">
      <div class="g-fmenu__head"><strong>Filters</strong><Button icon="pi pi-times" severity="secondary" text aria-label="Close filters" @click="pop.hide()" /></div>
      <div class="g-field"><label class="g-label" for="fm-ward">Ward</label><Select input-id="fm-ward" v-model="d.ward" :options="wards" filter show-clear filter-placeholder="Search wards" placeholder="Ward" /></div>
      <div class="g-field"><label class="g-label" for="fm-roles">Roles</label><MultiSelect input-id="fm-roles" v-model="d.roles" :options="roles" filter show-clear filter-placeholder="Search roles" :max-selected-labels="0" selected-items-label="{0} selected" placeholder="Roles" /></div>
      <div class="g-field"><label class="g-label" for="fm-date">Date</label><DatePicker input-id="fm-date" v-model="d.date" placeholder="DD/MM/YYYY" date-format="dd/mm/yy" show-icon show-button-bar /></div>
      <label class="g-switch"><ToggleSwitch v-model="d.overdue" /> Overdue only</label>
      <div class="g-fmenu__foot"><Button label="Clear all" severity="secondary" outlined @click="clearAll(true)" /><Button label="Apply" icon="pi pi-check" @click="apply" /></div>
    </div></Popover>
  </div>`,
  setup() {
    const blank = () => ({ ward: null, roles: [], date: null, overdue: false });
    const f = reactive({ scope: 'My patients', ...blank() }), d = reactive(blank()), pop = ref(null), root = ref(null);
    const count = computed(() => [f.ward, f.roles.length, f.date, f.overdue].filter(Boolean).length);
    return { f, d, pop, root, count,
      open: (e) => { Object.assign(d, { ward: f.ward, roles: [...f.roles], date: f.date, overdue: f.overdue }); pop.value.toggle(e); },
      apply: () => { Object.assign(f, { ward: d.ward, roles: [...d.roles], date: d.date, overdue: d.overdue }); pop.value.hide(); },
      clearAll: (menu) => { Object.assign(f, blank()); Object.assign(d, blank()); if (menu === true) pop.value.hide(); } };
  } };


const PagerDemo = { components: { Paginator, SelectButton }, data: () => ({ rows: 10, first: 0, total: 120, sizes: [5, 10, 20] }),
  computed: { from() { return this.first + 1; }, to() { return Math.min(this.first + this.rows, this.total); } },
  template: `<div class="g-pager" data-pagination>
    <span class="g-pager__rep">Showing {{ from }}–{{ to }} of {{ total }}</span>
    <span class="g-pager__rows"><span class="g-label" id="rows-l">Rows</span><SelectButton v-model="rows" :options="sizes" :allow-empty="false" aria-labelledby="rows-l" data-page-size @update:model-value="first = 0" /></span>
    <Paginator v-model:first="first" :rows="rows" :total-records="total" :page-link-size="3" template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink" />
  </div>`, };

// The window a row's arrow opens: the row as a small dashboard, the shape of each fact drawn before it is said (LAY-5).
const PatientDashboard = { components: { Knob, ProgressBar, Chart, Tag, Avatar, Timeline }, props: { row: Object },
  template: `
  <div class="g-dash" v-if="row">
    <div class="g-dash__head"><Avatar icon="pi pi-user" shape="circle" aria-hidden="true" /><div><strong>{{ row.name }}</strong><div class="g-cap">MRN {{ row.mrn }} · {{ row.bed }}</div></div><Tag :severity="row.sev" :value="row.status" :icon="'pi ' + row.statusIcon" /></div>
    <div class="g-dash__tiles">
      <div class="g-dash__tile"><span class="g-label">Early warning score</span><Knob :model-value="row.score" :min="0" :max="20" readonly :size="84" :stroke-width="9" class="g-knob" /><span class="g-cap">{{ row.score >= 7 ? 'High: act now' : row.score >= 5 ? 'Medium: review' : 'Low' }}</span></div>
      <div class="g-dash__tile"><span class="g-label">Tasks done</span><div class="g-t36">{{ row.done }} <small>of {{ row.total }}</small></div><ProgressBar :value="row.load" :show-value="false" :aria-label="row.done + ' of ' + row.total + ' tasks done'" /></div>
      <div class="g-dash__tile"><span class="g-label">Next task</span><span class="g-tile"><i :class="'pi ' + row.nextIcon" /></span><strong>{{ row.next }}</strong><Tag :severity="row.due === 'Now' ? 'danger' : 'secondary'" :value="row.due" :icon="row.due === 'Now' ? 'pi pi-exclamation-circle' : 'pi pi-clock'" /></div>
    </div>
    <div class="g-dash__panes">
      <div class="g-dash__pane"><span class="g-label">Score, last six observations</span><div class="g-chart g-chart--sm"><Chart type="line" :data="lineD" :options="lineO" /></div></div>
      <div class="g-dash__pane"><span class="g-label">Vital signs against their normal range</span>
        <div class="g-col g-col--tight" v-for="v in vitals" :key="v.n"><div class="g-row"><span class="g-tile g-tile--sm"><i :class="'pi ' + v.icon" /></span><strong>{{ v.n }}</strong><span class="g-cap">{{ v.v }} {{ v.u }}</span><Tag :severity="v.r.inside ? 'success' : 'warn'" :value="v.r.inside ? 'Normal' : 'Outside'" :icon="'pi ' + (v.r.inside ? 'pi-check' : 'pi-exclamation-triangle')" /></div>
          <div class="g-range"><span class="g-range__band" :style="{ left: v.r.lo + '%', width: (v.r.hi - v.r.lo) + '%' }" /><span class="g-range__mark" :style="{ left: v.r.at + '%' }" /></div></div></div>
    </div>
    <div class="g-dash__panes">
      <div class="g-dash__pane"><span class="g-label">Tasks</span><ul class="g-icons"><li v-for="t in row.tasks" :key="t[1]"><span class="g-tile g-tile--sm"><i :class="'pi ' + t[0]" /></span><span class="g-grow">{{ t[1] }}</span><Tag :severity="t[3] === 'Done' ? 'success' : t[3] === 'Due' ? 'warn' : 'secondary'" :value="t[2] + ' · ' + t[3]" /></li></ul></div>
      <div class="g-dash__pane"><span class="g-label">Today</span><Timeline :value="row.events"><template #opposite="{ item }">{{ item[0] }}</template><template #content="{ item }">{{ item[1] }}</template></Timeline></div>
    </div>
  </div>`,
  setup(props) {
    const p = readPalette(), s = props.row.ews, last = s.length - 1;
    const lineD = { labels: s.map((_, k) => k + 1), datasets: [{ data: s, borderColor: p.c[0], backgroundColor: alpha(p.c[0], 0.14), fill: true, tension: 0.3, borderWidth: 3, pointRadius: s.map((_, k) => (k === last ? 7 : 3)), pointBackgroundColor: s.map((_, k) => (k === last ? p.c[0] : p.surface)), pointBorderColor: p.c[0], pointBorderWidth: 2 }] };
    const lineO = { responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: p.ink }, grid: { display: false }, border: { display: false } }, y: { min: 0, max: 12, ticks: { color: p.ink, stepSize: 3 }, grid: { color: p.grid }, border: { display: false } } } };
    const v = props.row.vitals;
    const vitals = [{ n: 'Heart rate', icon: 'pi-heart', v: v.hr, u: 'bpm', r: rangeOf(v.hr, 40, 140, 60, 100) }, { n: 'Oxygen', icon: 'pi-cloud', v: v.spo2, u: '%', r: rangeOf(v.spo2, 85, 100, 94, 100) },
      { n: 'Temperature', icon: 'pi-sun', v: v.temp, u: '°C', r: rangeOf(v.temp, 35, 40, 36.1, 37.2) }, { n: 'Breathing', icon: 'pi-arrow-right-arrow-left', v: v.rr, u: '/min', r: rangeOf(v.rr, 8, 32, 12, 20) }];
    return { lineD, lineO, vitals };
  } };

// A table that never cuts a word and never scrolls sideways. Headers are centred. A single word stays on one line; text of two or more words may
// wrap to a second line and no further (each cell is as wide as half its text, so two lines hold it). When the columns cannot all fit, each row is
// simplified to its key columns and ends with a right-aligned arrow button that shows the row's full details. A hidden copy of the full table, laid out
// by the browser in the real typeface, is measured against the room available, so nothing is estimated.
const font = () => { const c = getComputedStyle(document.body); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
const ctx = document.createElement('canvas').getContext('2d');
const textMin = (text, px, weight = 400) => { ctx.font = `${weight} ${px}px "Public Sans", Arial, sans-serif`; const words = String(text).split(/\s+/).filter(Boolean), w = (t) => ctx.measureText(t).width;
  const longest = Math.max(...words.map(w)); return words.length < 2 ? Math.ceil(w(text)) + 1 : Math.ceil(Math.max(longest, w(text) / 2 + 6)) + 1; };
const DataGrid = { components: { DataTable, Column, Tag, Avatar, ProgressBar, Button, Dialog, PatientDashboard }, props: { cols: Array, rows: Array },
  template: `
  <div class="g-dg" ref="root">
    <DataTable :value="rows" row-hover :class="{ 'g-dg--compact': compact }" aria-label="Patients">
      <Column v-for="c in shown" :key="c.k" :header-style="{ minWidth: hmin[c.k] + 'px' }"><template #header><span class="g-th"><i :class="'pi ' + c.icon" aria-hidden="true" />{{ c.h }}</span></template>
        <template #body="{ data }"><div class="g-cell" :class="{ 'g-cell--word': !/\\s/.test(String(data[c.k])) || c.type !== 'text' }" :style="{ minWidth: cmin(c, data) + 'px' }">
          <div v-if="c.type === 'person'" class="g-person"><Avatar icon="pi pi-user" shape="circle" aria-hidden="true" /><div><strong>{{ data.name }}</strong><div class="g-cap">MRN {{ data.mrn }} · {{ data.bed }}</div></div></div>
          <Tag v-else-if="c.type === 'tag'" :severity="data.sev" :value="data.status" :icon="'pi ' + data.statusIcon" />
          <div v-else-if="c.type === 'meter'" class="g-meterbox"><ProgressBar :value="data.load" :show-value="false" class="g-meter" :aria-label="data.done + ' of ' + data.total + ' tasks done'" /><span class="g-cap">{{ data.done }} of {{ data.total }}</span></div>
          <svg v-else-if="c.type === 'spark'" class="g-svg" viewBox="0 0 96 32" role="img" :aria-label="'Score trend, latest ' + data.ews[data.ews.length - 1]"><polyline :points="line(data.ews)" /><circle :cx="end(data.ews)[0]" :cy="end(data.ews)[1]" r="3.5" /></svg>
          <span v-else>{{ data[c.k] }}</span></div></template></Column>
      <Column v-if="compact" header="" header-style="width:4.5rem"><template #body="{ data }"><div class="g-go"><Button icon="pi pi-arrow-right" size="small" severity="secondary" outlined :aria-label="'Show details of ' + data.name" @click="open(data)" /></div></template></Column>
    </DataTable>
    <div class="g-dg__measure" inert aria-hidden="true" ref="measure"><DataTable :value="rows"><Column v-for="c in cols" :key="c.k" :header-style="{ minWidth: hmin[c.k] + 'px' }"><template #header><span class="g-th"><i :class="'pi ' + c.icon" aria-hidden="true" />{{ c.h }}</span></template><template #body="{ data }"><div class="g-cell" :style="{ minWidth: cmin(c, data) + 'px' }"><span v-if="c.type === 'text'">{{ data[c.k] }}</span><span v-else class="g-ph" :style="{ width: vis(c) + 'px' }" /></div></template></Column></DataTable></div>
    <Dialog v-model:visible="show" modal dismissable-mask :header="sel ? sel.name + ', details' : ''" :style="{ width: '48rem', maxWidth: '94vw' }"><PatientDashboard v-if="show" :row="sel" /><dl class="g-facts g-facts--one" v-if="false"><div v-for="c in cols" :key="c.k"><dt>{{ c.h }}</dt><dd><template v-if="c.type === 'tag'"><Tag :severity="sel.sev" :value="sel.status" :icon="'pi ' + sel.statusIcon" /></template><template v-else-if="c.type === 'meter'"><ProgressBar :value="sel.load" :show-value="false" /></template><template v-else-if="c.type === 'spark'"><svg class="g-svg" viewBox="0 0 96 32"><polyline :points="line(sel.trend)" /><circle :cx="end(sel.trend)[0]" :cy="end(sel.trend)[1]" r="3.5" /></svg></template><template v-else-if="c.type === 'person'">{{ sel.name }}, {{ sel.bed }}</template><template v-else-if="c.type === 'tile'"><span class="g-tile g-tile--sm"><i :class="'pi ' + sel.icon" /></span></template><template v-else>{{ sel[c.k] }}</template></dd></div></dl></Dialog>
  </div>`,
  setup(props) {
    const root = ref(null), measure = ref(null), compact = ref(false), show = ref(false), sel = ref(null);
    const VIS = { person: 200, tag: 110, meter: 150, spark: 96 };
    const vis = (c) => VIS[c.type] || 80;
    const hmin = computed(() => Object.fromEntries(props.cols.map((c) => [c.k, textMin(c.h, 14, 700) + 32])));
    const cmin = (c, row) => c.type === 'text' ? textMin(row[c.k], 15) : (VIS[c.type] || 80);
    const shown = computed(() => (compact.value ? props.cols.filter((c) => c.key) : props.cols));
    const pts = (s) => s.map((v, k) => [4 + (k * 88) / (s.length - 1), 28 - ((v - Math.min(...s)) / (Math.max(...s) - Math.min(...s) || 1)) * 24]);
    const check = () => { if (!root.value || !measure.value) return; const t = measure.value.querySelector('table'); compact.value = !!t && t.scrollWidth + 0.5 > root.value.clientWidth || (t && t.getBoundingClientRect().width > root.value.clientWidth + 0.5); };
    let ro; onMounted(() => { ro = new ResizeObserver(check); ro.observe(root.value); document.fonts.ready.then(check); nextTick(check); });
    onBeforeUnmount(() => ro && ro.disconnect());
    return { root, measure, compact, shown, show, sel, hmin, cmin, vis, open: (r) => { sel.value = r; show.value = true; },
      line: (s) => pts(s).map((q) => q.map((n) => Math.round(n * 10) / 10).join(',')).join(' '), end: (s) => pts(s)[s.length - 1] };
  } };


const template = `
<div class="g-app">
  <div class="g-wrap g-wrap--top">
    <div class="g-head"><h1>Component gallery</h1>
      <div class="g-row"><Button :label="dark ? 'Light theme' : 'Dark theme'" icon="pi pi-moon" severity="secondary" outlined @click="flip" /></div></div>
  </div>
  <div class="g-scroll"><div class="g-wrap">
  <h2 class="g-h">1 · Visual first: summary, charts, tables</h2>

  <div class="g-cstats">
    <Card v-for="s in stats" :key="s.label" class="g-cstat"><template #content><div class="g-cstat__row">
      <span class="g-tile g-tile--sm"><i :class="'pi ' + s.icon" /></span>
      <div class="g-cstat__txt"><span class="g-label">{{ s.label }}</span><div class="g-cstat__val">{{ s.value }} <small>{{ s.unit }}</small></div></div>
      <div class="g-cstat__vis">
        <Knob v-if="s.kind === 'ring'" :model-value="s.pct" readonly :size="52" :stroke-width="7" :show-value="false" />
        <ProgressBar v-else-if="s.kind === 'bar'" :value="s.pct" :show-value="false" :aria-label="s.label + ' as a share'" />
        <div v-else-if="s.kind === 'spark'" class="g-spark"><Chart type="line" :data="s.data" :options="sparkOpt" /></div>
        <MeterGroup v-else :value="s.parts" :max="s.max" />
      </div></div></template></Card>
  </div>

  <div class="g-grid">
    <Card class="g-sec"><template #title>Heart rate, Bed 4B-03</template><template #subtitle>07:00 to 11:00 · latest 96 bpm</template><template #content>
      <div class="g-chart"><Chart type="line" :data="lineData" :options="lineOpt" /></div></template></Card>
    <Card class="g-sec"><template #title>Overdue tasks by ward, sorted</template><template #subtitle>Today, 6 wards · most overdue first</template><template #content>
      <div class="g-chart"><Chart type="bar" :data="barData" :options="barOpt" /></div></template></Card>
    <Card class="g-sec"><template #title>Tasks by priority, per nurse</template><template #subtitle>Open tasks · 3 nurses</template><template #content>
      <div class="g-chart"><Chart type="bar" :data="stackData" :options="stackOpt" /></div></template></Card>
    <Card class="g-sec"><template #title>Task status mix</template><template #subtitle>22 open tasks · four parts</template><template #content>
      <div class="g-chart"><Chart type="doughnut" :data="donutData" :options="donutOpt" /></div></template></Card>
    <Card class="g-sec"><template #title>Competency profile</template><template #subtitle>Ward 4B team average, 0 to 5</template><template #content>
      <div class="g-chart"><Chart type="radar" :data="radarData" :options="radarOpt" /></div></template></Card>
    <Card class="g-sec"><template #title>A value against its normal range</template><template #subtitle>Laboratory result, normal 135 to 145</template><template #content>
      <div class="g-col" v-for="r in ranges" :key="r.name"><div class="g-row"><span class="g-tile g-tile--sm"><i :class="'pi ' + r.icon" /></span><strong>{{ r.name }}</strong><span class="g-cap">{{ r.value }} {{ r.unit }}</span><Tag :severity="r.sev" :value="r.flag" :icon="'pi ' + r.flagIcon" /></div>
        <div class="g-range"><span class="g-range__band" :style="{left: r.lo + '%', width: (r.hi - r.lo) + '%'}" /><span class="g-range__mark" :style="{left: r.at + '%'}" /></div></div></template></Card>
  </div>

  <Card class="g-sec"><template #title>Table, with room for every column</template><template #subtitle>Headers left-aligned · no cut text · a single word on one line · two or more words may wrap to a second line</template><template #content><DataGrid :cols="gridCols" :rows="gridRows" /></template></Card>
  <div class="g-narrow"><Card class="g-sec"><template #title>The same table in a narrow space</template><template #subtitle>The rows keep their key columns; the arrow opens the full row as a small dashboard</template><template #content><DataGrid :cols="gridCols" :rows="gridRows" /></template></Card></div>

  <h2 class="g-h">2 · Components</h2>
  <div class="g-col"><span class="g-step">The filter bar: the search, one Filters button, the count and Clear all. The dropdowns are in the menu, always.</span><FilterBar name="filter-bar" :wards="wards" :roles="roles" /></div>
  <div class="g-grid">
  <Card class="g-sec"><template #title>Buttons (CMP-1)</template><template #content>
    <div class="g-row"><Button label="Save" icon="pi pi-check" /><Button label="Cancel" severity="secondary" outlined /><Button label="Delete" severity="danger" icon="pi pi-trash" /><Button label="Remove" severity="danger" outlined /><Button label="Show more" text /></div>
    <div class="g-row"><Button label="Compact" size="small" icon="pi pi-plus" /><Button label="Compact" size="small" severity="secondary" outlined /><Button icon="pi pi-pencil" severity="secondary" outlined aria-label="Edit" /><Button icon="pi pi-trash" severity="danger" aria-label="Delete" /><Button icon="pi pi-plus" size="small" aria-label="Add" /></div>
    <div class="g-row"><Button label="Loading" loading /><Button label="Disabled" disabled /><Button label="Disabled" severity="secondary" outlined disabled /><SplitButton label="Save" :model="[{label:'Save and close'},{label:'Save as draft'}]" /><ToggleButton v-model="tog" on-label="Following" off-label="Follow" on-icon="pi pi-bell" off-icon="pi pi-bell" /></div></template></Card>

  <Card class="g-sec"><template #title>Calendar and time</template><template #content>
    <div class="g-row g-top"><DatePicker v-model="cal" inline /><div class="g-col"><DatePicker v-model="clock" time-only hour-format="24" inline /><span class="g-cap">Pick a time, 24 hour</span></div></div></template></Card>

  <Card class="g-sec"><template #title>Fields (CMP-2 to CMP-4)</template><template #content>
    <div class="g-field"><label class="g-label" for="a">Text field</label><InputText id="a" placeholder="Placeholder" /></div>
    <div class="g-field"><label class="g-label" for="c">Invalid</label><InputText id="c" invalid model-value="12" /><small>Enter a date as DD/MM/YYYY.</small></div>
    <div class="g-field"><label class="g-label" for="d">Disabled</label><InputText id="d" disabled model-value="Locked" /></div>
    <div class="g-field"><label class="g-label" for="e">Password</label><Password input-id="e" model-value="secret" :feedback="false" toggle-mask /></div>
    <div class="g-field"><label class="g-label" for="f">Number</label><InputNumber input-id="f" :model-value="3" show-buttons /></div>
    <div class="g-field"><label class="g-label" for="ph">Phone</label><InputMask id="ph" v-model="phone" mask="+60 99-999 9999" placeholder="+60 12-345 6789" /></div>
    <div class="g-field"><label class="g-label" for="ac">Find a patient</label><AutoComplete input-id="ac" v-model="ac" :suggestions="sugg" @complete="search" placeholder="Name or MRN" dropdown /></div>
    <div class="g-field"><span class="g-label">One-time code</span><InputOtp v-model="otp" :length="6" integer-only /></div>
    <div class="g-field"><label class="g-label" for="g">Notes</label><Textarea id="g" rows="3" model-value="Free text." /></div></template></Card>

  <Card class="g-sec"><template #title>Choices (CMP-5 to CMP-8, CMP-28)</template><template #content>
    <div class="g-field"><label class="g-label" for="s1">Dropdown, with search and clear</label><Select input-id="s1" v-model="sel" :options="wards" filter show-clear filter-placeholder="Search wards" placeholder="Choose a ward" /></div>
    <div class="g-field"><label class="g-label" for="s2">Multi-select, with search and clear</label><MultiSelect input-id="s2" v-model="multi" :options="roles" filter show-clear filter-placeholder="Search roles" :max-selected-labels="0" selected-items-label="{0} selected" placeholder="Choose roles" /></div>
    <div class="g-field"><span class="g-label">Pick one</span><Listbox v-model="lb" :options="['Morning','Afternoon','Night']" class="g-listbox" /></div>
    <div class="g-row"><label class="g-row"><Checkbox v-model="chk" binary /> Checked</label><label class="g-row"><Checkbox :model-value="false" binary /> Unchecked</label><label class="g-row"><Checkbox disabled binary /> Disabled</label></div>
    <div class="g-row"><label class="g-row"><RadioButton v-model="radio" value="a" /> Option A</label><label class="g-row"><RadioButton v-model="radio" value="b" /> Option B</label><label class="g-row"><ToggleSwitch v-model="sw" /> On</label></div>
    <SelectButton v-model="seg" :options="['Day','Week','Month']" :allow-empty="false" aria-label="View" />
    <div class="g-field"><span class="g-label">Range 20 to 70</span><Slider v-model="range" range /></div></template></Card>

  <Card class="g-sec"><template #title>Status and notices (CMP-13, CMP-14)</template><template #content>
    <div class="g-row"><Tag severity="danger" value="Action" icon="pi pi-exclamation-circle" /><Tag severity="warn" value="Review" icon="pi pi-clock" /><Tag severity="success" value="OK" icon="pi pi-check" /><Tag severity="info" value="Information" icon="pi pi-info-circle" /><Tag severity="secondary" value="None" /></div>
    <div class="g-row"><Badge value="3" /><Badge value="12" severity="danger" /><Badge value="2" severity="warn" /><Chip label="Ward 4B" icon="pi pi-building" /><Avatar icon="pi pi-user" shape="circle" aria-label="A person" /></div>
    <Message severity="error" icon="pi pi-times-circle">Not saved. Your entries are kept; try again.</Message>
    <Message severity="warn" icon="pi pi-exclamation-triangle">List last updated 10:42, reconnecting.</Message>
    <Message severity="success" icon="pi pi-check-circle">Saved at 10:43.</Message>
    <Message severity="info" icon="pi pi-info-circle">The record is read-only after sign-off.</Message></template></Card>

  <Card class="g-sec"><template #title>Overlays (CMP-16 to CMP-21)</template><template #content>
    <div class="g-row"><Button label="Open dialog" severity="secondary" outlined icon="pi pi-window-maximize" @click="dlg = true" /><Button label="Confirm delete" severity="danger" outlined icon="pi pi-trash" @click="ask" /><Button label="Side panel" severity="secondary" outlined icon="pi pi-align-right" @click="drawer = true" /><Button label="Toast" severity="secondary" outlined icon="pi pi-bell" @click="toast" /><Button label="Popover" severity="secondary" outlined icon="pi pi-info-circle" @click="pop.toggle($event)" /></div>
    <Popover ref="pop"><div class="g-col"><strong>Allergies</strong><span class="g-cap">Codeine: rash. No other allergy recorded.</span></div></Popover>
    <Menu :model="[{label:'Open',icon:'pi pi-folder-open'},{label:'Print',icon:'pi pi-print'},{separator:true},{label:'Delete',icon:'pi pi-trash'}]" />
    <Button label="Hover me" severity="secondary" outlined v-tooltip="'A short explanation'" /></template></Card>

  <Card class="g-sec"><template #title>Navigation (CMP-24, CMP-35, CMP-10)</template><template #content>
    <Breadcrumb :model="[{label:'Example Hospital'},{label:'Ward nursing'},{label:'My worklist'}]" />
    <Tabs value="0"><TabList><Tab value="0"><i class="pi pi-list" /> Active</Tab><Tab value="1"><i class="pi pi-history" /> History</Tab><Tab value="2"><i class="pi pi-th-large" /> All</Tab></TabList><TabPanels><TabPanel value="0">Active items.</TabPanel></TabPanels></Tabs>
    <PagerDemo />
    <Stepper value="2"><StepList><Step value="1">Verify</Step><Step value="2">Prepare</Step><Step value="3">Give</Step></StepList></Stepper></template></Card>

  <Card class="g-sec"><template #title>Grouping and trees</template><template #content>
    <Accordion value="0"><AccordionPanel value="0"><AccordionHeader>Allergies</AccordionHeader><AccordionContent>Codeine: rash.</AccordionContent></AccordionPanel><AccordionPanel value="1"><AccordionHeader>Medicines</AccordionHeader><AccordionContent>Three active orders.</AccordionContent></AccordionPanel></Accordion>
    <Fieldset legend="Contact" toggleable><span class="g-cap">Next of kin and a preferred phone number.</span></Fieldset>
    <Tree :value="tree" :expanded-keys="{'0': true}" /></template></Card>
  </div>

  <h2 class="g-h">3 · Lists, numbering and text</h2>
  <div class="g-grid">
  <Card class="g-sec"><template #title>Bullets, numbers and icon markers</template><template #content>
    <div class="g-text"><span class="g-step">Bullet list: items of one kind, one to a line</span><ul class="g-bullets"><li>Check the wristband against the chart</li><li>Confirm the allergy status</li><li>Record the observations</li></ul></div>
    <div class="g-text"><span class="g-step">Numbered list: the order matters</span><ol class="g-numbers"><li>Verify the prescription</li><li>Prepare the dose</li><li>Give and record it</li></ol></div>
    <div class="g-text"><span class="g-step">Icon list: the kind of each item is its icon</span><ul class="g-icons"><li><span class="g-tile g-tile--sm"><i class="pi pi-check-circle" /></span>Wristband matches the chart</li><li><span class="g-tile g-tile--sm g-tile--warn"><i class="pi pi-exclamation-triangle" /></span>Codeine allergy recorded</li><li><span class="g-tile g-tile--sm"><i class="pi pi-clock" /></span>Next dose due at 14:00</li></ul></div></template></Card>

  <Card class="g-sec"><template #title>Facts with icon tiles</template><template #content>
    <dl class="g-facts"><div v-for="f in facts" :key="f.k"><span class="g-tile"><i :class="'pi ' + f.icon" /></span><dt>{{ f.k }}</dt><dd>{{ f.v }}</dd><small>{{ f.s }}</small></div></dl>
    <Timeline :value="[{t:'07:15',e:'Handover accepted'},{t:'08:00',e:'Observations round done'},{t:'10:42',e:'List last updated'}]"><template #opposite="{item}">{{ item.t }}</template><template #content="{item}">{{ item.e }}</template></Timeline></template></Card>

  <Card class="g-sec"><template #title>Text and line height (FND-7)</template><template #content>
    <div class="g-text"><span class="g-step">Page title 26 · heading 1.25</span><div class="g-t26">Ward task view</div></div>
    <div class="g-text"><span class="g-step">Section heading 20 · heading 1.25</span><div class="g-t20">Patients who need attention before the afternoon round</div></div>
    <div class="g-text"><span class="g-step">Running text 16 · body 1.5</span><p class="g-body">A paragraph wraps onto several lines, so its lines are given room to breathe. Nurses read it between tasks, often standing, and never tighter than one and a half times the size of the text.</p></div>
    <div class="g-text"><span class="g-step">Long reading 16 · read 1.6</span><p class="g-read">Clinical narrative is read in full, line after line. The extra space between lines keeps the eye on the right one through a long passage.</p></div></template></Card>

  <Card class="g-sec"><template #title>Colour (FND-1 to FND-4)</template><template #content>
    <div class="g-swatch"><i v-for="c in ['brand-50','brand-100','brand-300','brand-500','brand-600','brand-800','brand-950']" :key="c" :style="{background:'var(--'+c+')'}" :title="c" /></div>
    <div class="g-swatch"><i v-for="c in ['danger-50','danger-600','warning-50','warning-600','success-50','success-600','info-50','info-600']" :key="c" :style="{background:'var(--'+c+')'}" :title="c" /></div>
    <div class="g-swatch"><i v-for="c in ['chart-1','chart-2','chart-3','chart-4','chart-5','chart-6','chart-7','chart-other']" :key="c" :style="{background:'var(--'+c+')'}" :title="c" /></div>
    <div class="g-swatch"><i v-for="c in ['ink-900','ink-700','ink-600','ink-500','ink-300','border','surface-muted','surface']" :key="c" :style="{background:'var(--'+c+')'}" :title="c" /></div></template></Card>
  </div>

  <h2 class="g-h">4 · Shell and navigation</h2>
  <Card class="g-sec" v-for="v in shells" :key="v.view"><template #title>{{ v.title }}</template><template #subtitle>{{ v.sub }}</template><template #content>
    <iframe class="g-shell" :title="v.title" :src="'dist/app-shell.html#' + v.view" :height="v.h" @load="tellTheme($event.target)" /></template></Card>
  <div class="g-grid">
  <Card class="g-sec" v-for="v in phones" :key="v.view"><template #title>{{ v.title }}</template><template #subtitle>{{ v.sub }}</template><template #content>
    <iframe class="g-shell g-shell--phone" :title="v.title" :src="'dist/app-shell.html#' + v.view" height="760" @load="tellTheme($event.target)" /></template></Card>
  </div>

  <h2 class="g-h">5 · Sign-in, conversation, tasks, beds, filters, tables and alerts</h2>
  <Card class="g-sec" :class="{ 'g-pair-card': v.pair }" v-for="v in samples" :key="v.file"><template #title>{{ v.title }}</template><template #subtitle>{{ v.sub }}</template><template #content>
    <div :class="{ 'g-pair': v.pair }"><div class="g-pair__item"><span class="g-step" v-if="v.pair">Desktop and tablet</span><iframe class="g-shell" :title="v.title" :src="'dist/' + v.file + '.html'" :height="v.pair ? Math.max(v.h, 780) : v.h" @load="tellTheme($event.target)" /></div>
    <div class="g-pair__item" v-if="v.pair"><span class="g-step">Phone</span><iframe class="g-shell g-shell--phone" :title="v.title + ', phone'" :src="'dist/' + v.file + '.html'" height="780" @load="tellTheme($event.target)" /></div>
    <div class="g-pair__item" v-if="v.pair && !['sign-in', 'bed-plate-public', 'alerts', 'masking', 'measures'].includes(v.file)"><span class="g-step">Phone, window open</span><iframe class="g-shell g-shell--phone" :title="v.title + ', phone window'" :src="'dist/' + v.file + '.html#window'" height="780" @load="tellTheme($event.target)" /></div></div></template></Card>

  <Dialog v-model:visible="dlg" modal header="Reassign a task" :style="{width:'26rem'}"><div class="g-col"><label class="g-label" for="rs">Reason (required)</label><Textarea id="rs" rows="3" /></div>
    <template #footer><Button label="Cancel" severity="secondary" outlined @click="dlg=false" /><Button label="Reassign" icon="pi pi-check" @click="dlg=false" /></template></Dialog>
  <Drawer v-model:visible="drawer" header="Details" position="right"><p>Side panel content.</p></Drawer>
  <Toast /><ConfirmDialog />
  </div></div>
</div>`;


// ---- data (invented) and chart colours read from the baseline's tokens, so the charts follow the theme (FND-17: the data palette, not the status colours)
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim();
const alpha = (c, a) => { const m = c.match(/^#([0-9a-f]{6})$/i); if (!m) return c; const n = parseInt(m[1], 16); return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`; };
const readPalette = () => ({ c: [1, 2, 3, 4, 5, 6, 7].map((k) => css('chart-' + k)), other: css('chart-other'), ink: css('ink-600'), grid: css('border'), surface: css('surface'), brand: css('chart-1') });
ChartJS.defaults.font.family = '"Public Sans", Arial, sans-serif'; ChartJS.defaults.font.size = 13;

const gridCols = [
  { k: 'name', icon: 'pi-user', h: 'Patient', type: 'person', key: true },
  { k: 'status', icon: 'pi-info-circle', h: 'Status', type: 'tag', key: true },
  { k: 'ews', icon: 'pi-chart-line', h: 'Early warning score', type: 'spark' },
  { k: 'next', icon: 'pi-list', h: 'Next task', type: 'text' },
  { k: 'due', icon: 'pi-clock', h: 'Due', type: 'text' },
  { k: 'load', icon: 'pi-check-circle', h: 'Tasks done', type: 'meter' },
];
// Early warning score: 0 to 4 low (OK), 5 or 6 medium (Review), 7 or more high (Action). The trend, the status, the next task and the dashboard all agree.
const gridRows = [
  { mrn: '000101', name: 'Example patient A', bed: 'Bed 4B-03', status: 'Action', sev: 'danger', statusIcon: 'pi-exclamation-circle', score: 9, ews: [3, 4, 4, 6, 7, 9], next: 'Escalate to doctor', nextIcon: 'pi-phone', due: 'Now', done: 3, total: 8, load: 38,
    vitals: { hr: 112, spo2: 93, temp: 38.4, rr: 24 }, tasks: [['pi-heart', 'Repeat observations', '09:30', 'Done'], ['pi-phone', 'Escalate to doctor', 'Now', 'Due'], ['pi-eraser', 'Wound dressing check', '11:00', 'Later']],
    events: [['09:30', 'Score rose to 9'], ['08:00', 'Observations round done'], ['07:15', 'Handover accepted']] },
  { mrn: '000102', name: 'Example patient B', bed: 'Bed 4B-07', status: 'Review', sev: 'warn', statusIcon: 'pi-clock', score: 5, ews: [5, 6, 5, 6, 5, 5], next: 'Repeat observations', nextIcon: 'pi-heart', due: '10:30', done: 5, total: 8, load: 63,
    vitals: { hr: 96, spo2: 95, temp: 37.6, rr: 19 }, tasks: [['pi-box', 'Medication round', '09:00', 'Done'], ['pi-heart', 'Repeat observations', '10:30', 'Due'], ['pi-user', 'Mobilise with physiotherapy', '13:00', 'Later']],
    events: [['09:00', 'Medication given'], ['08:00', 'Observations round done'], ['07:15', 'Handover accepted']] },
  { mrn: '000103', name: 'Example patient C', bed: 'Bed 4B-01', status: 'OK', sev: 'success', statusIcon: 'pi-check', score: 2, ews: [6, 5, 4, 3, 2, 2], next: 'Discharge teaching', nextIcon: 'pi-book', due: '14:00', done: 7, total: 8, load: 88,
    vitals: { hr: 78, spo2: 98, temp: 36.8, rr: 15 }, tasks: [['pi-box', 'Medication round', '09:00', 'Done'], ['pi-chart-bar', 'Fluid balance total', '11:30', 'Done'], ['pi-book', 'Discharge teaching', '14:00', 'Later']],
    events: [['11:30', 'Fluid balance recorded'], ['08:00', 'Observations round done'], ['07:15', 'Handover accepted']] },
];
const rangeOf = (v, lo, hi, nlo, nhi) => ({ lo: ((nlo - lo) / (hi - lo)) * 100, hi: ((nhi - lo) / (hi - lo)) * 100, at: Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100)), inside: v >= nlo && v <= nhi });
const people = [
  { icon: 'pi-user', mrn: '000101', name: 'Example patient A', bed: '4B-03', status: 'Action', sev: 'danger', statusIcon: 'pi-exclamation-circle', load: 80, trend: [3, 4, 4, 6, 7, 9] },
  { icon: 'pi-user', mrn: '000102', name: 'Example patient B', bed: '4B-07', status: 'Review', sev: 'warn', statusIcon: 'pi-clock', load: 55, trend: [5, 6, 5, 6, 5, 6] },
  { icon: 'pi-user', mrn: '000103', name: 'Example patient C', bed: '4B-01', status: 'OK', sev: 'success', statusIcon: 'pi-check', load: 25, trend: [8, 7, 6, 5, 4, 3] },
];
const tree = [{ key: '0', label: 'Ward 4B', icon: 'pi pi-building', children: [{ key: '0-0', label: 'Bed 4B-01', icon: 'pi pi-user' }, { key: '0-1', label: 'Bed 4B-03', icon: 'pi pi-user' }] }, { key: '1', label: 'Ward 5', icon: 'pi pi-building' }];
const facts = [{ icon: 'pi-user', k: 'Patient', v: 'Example patient A', s: 'MRN 000101 · born 1944' }, { icon: 'pi-exclamation-triangle', k: 'Allergies', v: 'Codeine: rash', s: 'no other allergy recorded' }, { icon: 'pi-gauge', k: 'Weight', v: '68 kg', s: 'weighed 14 Nov' }, { icon: 'pi-pencil', k: 'Signed by', v: 'Dr Example D', s: '09:20' }];
const ranges = [{ icon: 'pi-chart-line', name: 'Sodium', value: 131, unit: 'mmol/L', flag: 'Low', flagIcon: 'pi-arrow-down', sev: 'warn', lo: 40, hi: 60, at: 22 }, { icon: 'pi-chart-line', name: 'Potassium', value: 4.1, unit: 'mmol/L', flag: 'Normal', flagIcon: 'pi-check', sev: 'success', lo: 40, hi: 60, at: 52 }];
const stats = [
  { label: 'Tasks done', icon: 'pi-check-circle', value: '18', unit: 'of 24', basis: 'completed this shift', kind: 'ring', pct: 75 },
  { label: 'Overdue', icon: 'pi-exclamation-triangle', value: '2', unit: 'tasks', basis: 'against a limit of 5', kind: 'bar', pct: 40 },
  { label: 'Admissions', icon: 'pi-sign-in', value: '12', unit: 'today', basis: 'last 7 days, 3 to 12', kind: 'spark', series: [3, 5, 4, 7, 6, 9, 12] },
  { label: 'Open by priority', icon: 'pi-list', value: '22', unit: 'tasks', basis: 'time-critical, clinical, routine', kind: 'mix', max: 22, parts: [] },
];

// the shell is the baseline's own (sheet/app-shell.html with web/), shown in frames; the build copies it into dist/
const tellTheme = (frame) => frame.contentWindow && frame.contentWindow.postMessage({ theme: document.documentElement.dataset.theme || 'light' }, '*');
const shells = [
  { view: 'open', title: 'App shell: sidebar and top bar (CMP-11, CMP-22)', sub: 'Sections, modules, Find a page, notification badge and account menu', h: 700 },
  { view: 'folded', title: 'Sidebar folded', sub: 'The icons stay; the same shell at 60 wide', h: 700 },
];
const samples = [
  { file: 'sign-in', view: 'open', title: 'Sign-in page (CMP-59)', sub: 'A decorated panel with the logo, and the form curving over it', h: 760 },
  { file: 'conversation', view: 'open', title: 'Conversation (CMP-60)', sub: 'The chats on the left, the open one on the right; each person keeps one colour', h: 700 },
];
samples.push(
  { file: 'task-list', title: 'Tasks, open and done (CMP-54)', sub: 'A done task shows a tick, the time and who, where its button was', h: 360 },
  { file: 'bed-plate', title: 'Bed plates (CMP-42, CMP-43)', sub: 'By floor, grouped by bay, 24 beds a page by default (12 or 18 by choice)', h: 1180 },
);
samples.push(
  { file: 'filters', title: 'Search, filters and dropdowns (CMP-7, CMP-8, CMP-27)', sub: 'Chosen filters are removable chips in their own row; Clear all as an icon and with words', h: 560 },
  { file: 'table', title: 'A table that scrolls and is paged (CMP-9, CMP-10)', sub: 'Column titles held, scrollbar shown, pager under the rows', h: 440 },
);
samples.unshift({ file: 'attention', title: 'Attention (CMP-30, CMP-50)', sub: 'A strip on wide screens, quiet when nothing is pending; on a phone one row that opens a window', h: 420 });
samples.splice(samples.findIndex((s) => s.file === 'bed-plate') + 1, 0, { file: 'bed-plate-public', title: 'Bed plates, public display (CMP-42, CMP-31)', sub: 'Draft: initials or a dash, symbols without words, place states, nothing that reveals', h: 1120 });
samples.push(
  { file: 'alerts', title: 'Pop-out alert (CMP-45)', sub: 'Draft: the worst alert on a card; it opens the Attention window list', h: 300 },
  { file: 'masking', title: 'Hidden patient details (CMP-31)', sub: 'Draft: reveal one, or all by the switch', h: 780 },
  { file: 'measures', title: 'Measure bars and level chips (CMP-40, CMP-44)', sub: 'Draft: a value against its limit, and levels in words', h: 780 },
);
samples.forEach((s) => { s.pair = ['attention', 'alerts', 'bed-plate', 'bed-plate-public', 'conversation', 'filters', 'masking', 'measures', 'sign-in', 'table', 'task-list'].includes(s.file); });
const phones = [
  { view: 'phone', title: 'Phone header (FND-16)', sub: 'Logo, left-aligned title, notifications, menu button' },
  { view: 'menu', title: 'Phone menu (FND-16)', sub: 'The sidebar as a full page, with the account at its end' },
];

const App = { components: { PagerDemo, PatientDashboard, DataGrid, FilterBar, Fit, Button, InputText, Password, Textarea, InputNumber, Select, MultiSelect, DatePicker, Checkbox, RadioButton, ToggleSwitch, SelectButton, Tag, Badge, Chip, Message, Toast, Dialog, ConfirmDialog, Drawer, Menu, Tabs, TabList, Tab, TabPanels, TabPanel, Breadcrumb, Paginator, DataTable, Column, Card, Panel, ProgressBar, MeterGroup, Timeline, Stepper, StepList, Step, Avatar, Skeleton, Divider, Toolbar, Chart, Knob, Slider, AutoComplete, Listbox, InputMask, InputOtp, ToggleButton, SplitButton, Accordion, AccordionPanel, AccordionHeader, AccordionContent, Fieldset, Popover, Tree },
  template, setup() {
    const toastSvc = useToast(), confirm = useConfirm(), dark = ref(document.documentElement.dataset.theme === 'dark'), pal = ref(readPalette()), pop = ref(null);
    // the charts follow the theme however it is switched (the button, the system, a test): the palette is read again when data-theme changes
    new MutationObserver(() => { document.querySelectorAll('iframe.g-shell').forEach(tellTheme); dark.value = document.documentElement.dataset.theme === 'dark'; nextTick(() => { pal.value = readPalette(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const axis = (p, extra = {}) => ({ ticks: { color: p.ink }, grid: { color: p.grid }, border: { display: false }, ...extra });
    const legend = (p) => ({ position: 'bottom', labels: { color: p.ink, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 16 } });
    const base = (p, o = {}) => ({ responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, ...(o.plugins || {}) }, ...o });
    const lineData = computed(() => { const p = pal.value, v = [78, 82, 85, 91, 96], last = v.length - 1; return { labels: ['07:00', '08:00', '09:00', '10:00', '11:00'], datasets: [{ label: 'Heart rate', data: v, borderColor: p.c[0], backgroundColor: alpha(p.c[0], 0.14), fill: true, tension: 0.3, borderWidth: 3, pointRadius: v.map((_, k) => (k === last ? 7 : 3)), pointBackgroundColor: v.map((_, k) => (k === last ? p.c[0] : p.surface)), pointBorderColor: p.c[0], pointBorderWidth: 2 }] }; });
    const lineOpt = computed(() => { const p = pal.value; return base(p, { scales: { x: axis(p), y: axis(p, { min: 60, max: 110 }) } }); });
    const barData = computed(() => { const p = pal.value, d = [['Ward 4B', 9], ['Ward 3', 7], ['Ward 5', 5], ['ICU', 4], ['Ward 2', 3], ['Ward 6', 1]]; return { labels: d.map((x) => x[0]), datasets: [{ data: d.map((x) => x[1]), backgroundColor: p.c[0], borderRadius: 6, barThickness: 16 }] }; });
    const barOpt = computed(() => { const p = pal.value; return base(p, { indexAxis: 'y', scales: { x: axis(p), y: axis(p, { grid: { display: false }, ticks: { color: p.ink, autoSkip: false } }) } }); });
    const stackData = computed(() => { const p = pal.value, n = ['Aisha R.', 'Daniel K.', 'Priya S.']; return { labels: n, datasets: [['Time-critical', [1, 0, 0]], ['Clinical', [3, 4, 2]], ['Routine', [2, 4, 3]], ['Service', [1, 1, 1]]].map(([l, d], k) => ({ label: l, data: d, backgroundColor: p.c[k], borderRadius: 4, borderSkipped: false })) }; });
    const stackOpt = computed(() => { const p = pal.value; return base(p, { plugins: { legend: legend(p) }, scales: { x: axis(p, { stacked: true, grid: { display: false } }), y: axis(p, { stacked: true }) } }); });
    const donutData = computed(() => { const p = pal.value; return { labels: ['Done', 'On time', 'Due soon', 'Overdue'], datasets: [{ data: [9, 8, 3, 2], backgroundColor: [p.c[2], p.c[0], p.c[5], p.c[3]], borderColor: p.surface, borderWidth: 3 }] }; });
    const donutOpt = computed(() => { const p = pal.value; return base(p, { cutout: '62%', plugins: { legend: legend(p) } }); });
    const radarData = computed(() => { const p = pal.value; return { labels: ['Resuscitation', 'Wound care', 'Medication', 'Handover', 'Observations'], datasets: [{ label: 'Team', data: [4, 3, 5, 4, 5], borderColor: p.c[1], backgroundColor: alpha(p.c[1], 0.16), borderWidth: 3, pointBackgroundColor: p.c[1] }] }; });
    const radarOpt = computed(() => { const p = pal.value; return base(p, { scales: { r: { min: 0, max: 5, ticks: { display: false, stepSize: 1 }, grid: { color: p.grid }, angleLines: { color: p.grid }, pointLabels: { color: p.ink } } } }); });
    const sparkOpt = computed(() => ({ responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } }, elements: { point: { radius: 0 } }, events: [] }));
    const spark = (s) => { const p = pal.value, last = s.length - 1; return { labels: s.map((_, k) => k), datasets: [{ data: s, borderColor: p.c[0], borderWidth: 2.5, tension: 0.35, pointRadius: s.map((_, k) => (k === last ? 4 : 0)), pointBackgroundColor: p.c[0] }] }; };
    const pts = (s) => s.map((v, k) => [4 + (k * 88) / (s.length - 1), 28 - ((v - Math.min(...s)) / (Math.max(...s) - Math.min(...s) || 1)) * 24]);
    const line = (s) => pts(s).map((q) => q.map((n) => Math.round(n * 10) / 10).join(',')).join(' '), end = (s) => pts(s)[s.length - 1];
    const statsC = computed(() => stats.map((s) => (s.kind === 'spark' ? { ...s, data: spark(s.series) } : s.kind === 'mix' ? { ...s, parts: [{ label: 'Time-critical', value: 2, color: pal.value.c[0] }, { label: 'Clinical', value: 9, color: pal.value.c[1] }, { label: 'Routine', value: 11, color: pal.value.c[2] }] } : s)));
    const sugg = ref([]), wards = ['Ward 2', 'Ward 3', 'Ward 4B', 'Ward 5', 'Ward 6', 'ICU', 'Ambulatory day-surgery recovery unit'], roles = ['Doctors', 'Nurses', 'Allied health (physiotherapy, occupational therapy)', 'Pharmacists', 'Porters', 'Ward clerks'];
    return { shells, phones, samples, tellTheme,
      gridCols, gridRows, wards, roles, wardsShort: ['Ward 2', 'Ward 3', 'Ward 4B', 'Ward 5', 'ICU'], rolesShort: ['Doctors', 'Nurses', 'Allied health', 'Pharmacists', 'Porters'], line, end, people, tree, facts, ranges, stats: statsC, dark, pop, sugg, lineData, lineOpt, barData, barOpt, stackData, stackOpt, donutData, donutOpt, radarData, radarOpt, spark, sparkOpt,
      sel: ref(null), multi: ref(['Nurses']), cal: ref(new Date(2026, 10, 23)), clock: ref(new Date(2026, 10, 23, 9, 30)), chk: ref(true), radio: ref('a'), sw: ref(true), seg: ref('Week'), dlg: ref(false), drawer: ref(false), tog: ref(true),
      phone: ref(null), ac: ref(null), otp: ref(null), lb: ref('Morning'), range: ref([20, 70]),
      search: (e) => { sugg.value = ['Example patient A · 4B-03', 'Example patient B · 4B-07', 'Example patient C · 4B-01'].filter((x) => x.toLowerCase().includes((e.query || '').toLowerCase())); },
      flip: () => { dark.value = !dark.value; if (dark.value) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; nextTick(() => { pal.value = readPalette(); }); },
      toast: () => toastSvc.add({ severity: 'success', summary: 'Saved', detail: 'Saved at 10:43.', life: 6000 }),
      ask: () => confirm.require({ header: 'Delete this entry?', message: 'This cannot be undone.', acceptLabel: 'Delete', rejectLabel: 'Cancel', acceptProps: { severity: 'danger' }, rejectProps: { severity: 'secondary', outlined: true } }) };
  } };
createApp(App).use(PrimeVue, { theme: { preset: Theme, options } }).use(ToastService).use(ConfirmationService).directive('tooltip', Tooltip).mount('#app');
