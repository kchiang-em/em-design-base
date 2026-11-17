// A key task as an executable journey: it counts the steps the way UX-2 defines them and estimates the time
// with the Keystroke-Level Model (klm.mjs).
//
// UX-2 counting: a step is one click, tap or key press that the user must make to move on (choosing,
// confirming, navigating). Typing a value into a field counts as one step for that field.
//
// The count is checked twice. The script declares each step through this class, and the browser reports
// every real click and key press it receives. If the two counts differ, the script did something the count
// does not include (for example a raw page.click), and finish() throws instead of reporting a wrong count.

import { seconds, compact } from './klm.mjs';

const HOOK = `(() => {
  if (window.__flowkitHooked) return;
  window.__flowkitHooked = true;
  const NON_TEXT = ['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file', 'image'];
  const isText = (el) => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' ||
    (el.tagName === 'INPUT' && !NON_TEXT.includes((el.type || 'text').toLowerCase())));
  const name = (el) => !el ? '' : (el.id || el.getAttribute('name') || el.getAttribute('aria-label') || el.tagName.toLowerCase());
  const send = (ev) => { try { window.__flowkitEvent(ev); } catch (e) {} };
  // One user action can fire two clicks: clicking a label also clicks its control. That second click is recognised by
  // what it is (the control of the label just clicked), never by how soon it follows: a script clicks faster than a person.
  let lastLabel = null;
  addEventListener('click', (e) => {
    if (!e.isTrusted || e.detail === 0) return; // detail 0: a click a key press caused, counted as the key press
    if (lastLabel && lastLabel.control === e.target) { lastLabel = null; return; }
    lastLabel = e.target.closest ? e.target.closest('label') : null;
    send({ kind: 'click', target: name(e.target) });
  }, true);
  addEventListener('keydown', (e) => {
    if (!e.isTrusted || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    const typing = isText(e.target) && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete');
    send({ kind: typing ? 'type' : 'key', key: e.key, field: name(e.target) });
  }, true);
})();`;

export class Journey {
  /** Attach to a page before its first navigation, so every document the journey visits is observed. */
  static async attach(page, { task, device = 'mouse and keyboard' } = {}) {
    const j = new Journey(page, task, device);
    await page.exposeBinding('__flowkitEvent', (_src, ev) => { if (j.recording) j.events.push(ev); });
    await page.addInitScript(HOOK);
    return j;
  }

  constructor(page, task, device) {
    this.page = page;
    this.task = task;
    this.device = device;
    this.steps = [];
    this.events = [];
    this.recording = false;
    this.hand = 'mouse';
  }

  /** Start counting. Call it at the task's start point (the "Starts at" of its register row). */
  async start() {
    await this.page.evaluate(HOOK); // the current document may predate the init script
    this.events = [];
    this.steps = [];
    this.hand = 'mouse';
    this.recording = true;
  }

  #record(kind, label, ops) {
    this.steps.push({ n: this.steps.length + 1, kind, label, ops });
  }

  #to(hand, ops) {
    if (this.hand !== hand) ops.push('H');
    this.hand = hand;
  }

  /** One click or tap: choosing, confirming or navigating. */
  async click(locator, label, { think = true } = {}) {
    const ops = think ? ['M'] : [];
    this.#to('mouse', ops);
    ops.push('P', 'B', 'B');
    await locator.click();
    this.#record('click', label, ops);
  }

  /** Typing a value into one field: one step, timed per keystroke. */
  async type(locator, text, label, { think = true } = {}) {
    const ops = think ? ['M'] : [];
    this.#to('keyboard', ops);
    for (let i = 0; i < text.length; i++) ops.push('K');
    await locator.pressSequentially(text);
    this.#record('type', label, ops);
  }

  /** One key press that moves the task on (Enter to choose or submit, Escape, an arrow). */
  async press(key, label, { think = false } = {}) {
    const ops = think ? ['M'] : [];
    this.#to('keyboard', ops);
    ops.push('K');
    await this.page.keyboard.press(key);
    this.#record('key', label, ops);
  }

  /** Steps the browser saw: clicks, non-typing keys, and one per run of typing in a field. No timing is involved. */
  observed() {
    let count = 0;
    let lastField = null;
    for (const ev of this.events) {
      if (ev.kind === 'type') {
        if (ev.field !== lastField) count++;
        lastField = ev.field;
      } else {
        count++;
        lastField = null;
      }
    }
    return count;
  }

  /** Stop counting and return the result. Throws when the declared and observed counts differ. */
  async finish() {
    // Let the last browser events arrive: a round trip to the page comes back only after the events it sent before it,
    // and a navigation the last step started is waited for first.
    await this.page.waitForLoadState('load').catch(() => {});
    await this.page.evaluate(() => 0).catch(() => {});
    await this.page.waitForTimeout(30);
    this.recording = false;
    const ops = this.steps.flatMap((s) => s.ops);
    const observed = this.observed();
    if (observed !== this.steps.length) {
      throw new Error(`[UX-2] ${this.task}: the script declared ${this.steps.length} step(s) but the browser saw ${observed}. ` +
        'Drive every user action through the Journey (click, type, press) so the count is true.');
    }
    return {
      task: this.task,
      device: this.device,
      stepCount: this.steps.length,
      observed,
      klmSeconds: seconds(ops),
      klmModels: this.device === 'mouse and keyboard',
      steps: this.steps.map((s) => ({ ...s, ops: compact(s.ops) })),
    };
  }
}
