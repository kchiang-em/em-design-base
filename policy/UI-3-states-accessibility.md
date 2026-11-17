# UI-3 Control states and accessibility

Draft key: UI-3 · Clause prefix: `ACC` · Version 3 (draft, 16 Nov 2026) · Policy owner: the role EE-1 GOV-18 names

Version 1 is the text of 11 Nov 2026. Version 2 follows the Glass aurora palette of UI-2 version 3: the focus ring and the pressed primary button are described by the primary colour, not by "navy" (ACC-3, ACC-5). No rule changes; chosen by the policy owner on 15 Nov 2026 (SCP-11, EE-1 GOV-18). Version 3, of 16 Nov 2026, makes the navigation's focus ring the same in the light and dark themes (ACC-5); it was approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18), with its palette restore, which the dev lead proposed.

Open items: none.

## Purpose

Every control should respond the same way in every EncoreMed product, and every product should be usable by everyone, with any input method.

## Clauses

**ACC-1 Five control states.** [Evidence: test] *Must.* Every interactive control has five states: default, hover, pressed, disabled and keyboard focus (ACC-2 to ACC-5).

**ACC-2 Hover.** [Evidence: test] *Must.* On pointer devices only: a darker border or fill. Touch platforms have no hover; the other states still apply.

**ACC-3 Pressed is mint-teal.** [Evidence: test] *Must.* The pressed state uses the brand accent, so a tap or click reads as registered: background `#E8F7F2`, text and icon `#0B7258` (5.3:1), and a 3px ring of the soft brand green (`#4FAA91` at 55%); on dark surfaces, mint (`#9CD9BC`). A primary button keeps its primary colour and darkens, with the mint ring. A destructive (red) button darkens to the deeper red, never mint, so it is never read as success. The pressed state never uses the status green (FND-3).

**ACC-4 Disabled.** [Evidence: test] *Must.* 55% opacity, or the component's own disabled colours. A disabled control is not interactive.

**ACC-5 Keyboard focus.** [Evidence: test] *Must.* A double ring around the control: a 2px white inner ring and a 2px outer ring in the primary colour. The primary ring shows on light surfaces and the white ring on dark ones, so the indicator reaches at least 3:1 on both. It is shown only for keyboard, switch or assistive focus, and no other style of a control (for example the active navigation item) may hide it. On the navigation, which is dark in both themes, the outer ring is a mid blue (`#7FA9D3`) in both, so the ring looks the same in light and dark. Pressed (mint-teal) and focus (navy) are never mixed.

**ACC-6 Contrast.** [Evidence: automated check, test] *Must.*
- **Text:** at least 4.5:1 against its background (WCAG AA). This includes placeholders, helper text, captions, subtitles, table headings, white text on brand colours, and text in the pressed state. Text in a disabled control is exempt.
- **Non-text:** the focus indicator (ACC-5), icons that carry meaning, status dots, and the borders that identify a control (text fields, dropdown triggers, checkboxes) have at least 3:1 against the surface they sit on (WCAG 1.4.11).

**ACC-7 Not colour alone.** [Evidence: test] *Must.* Status is never conveyed by colour alone: status messages carry an icon and a text label.

**ACC-8 Operable without a pointer.** [Evidence: test] *Must.* Every control can be reached and operated without a pointer, has an accessible name, and shows its focus (ACC-5).

**ACC-9 Target size.** [Evidence: test] *Must.* Every control is large enough to hit with the input the user has, as WCAG 2.2 and the platform guidelines require:
- **Touch** (phones and tablets, whatever the screen width): the tappable area is at least 44×44 on the web and iOS (WCAG 2.5.5; the iOS platform guidelines) and at least 48×48 dp on Android (the Android platform guidelines). A control whose visible size is smaller (a 32 compact button, a 32×32 page button, an 18×18 checkbox) extends its tappable area to that size without changing how it looks.
- **Mouse:** every target is at least 24×24, or has enough space around it that a 24-wide circle centred on it touches no other target (WCAG 2.5.8). Links inside a sentence are exempt, as WCAG allows.
- Neighbouring tappable areas never overlap.

Decide by the input, not the screen width: a tablet at desktop width still gets touch-sized targets. On the web, a screen with any touch input (`any-pointer: coarse`) gets touch-sized targets.

**ACC-10 Menus, dropdowns and dialogs.** [Evidence: test] *Must.* They close on an outside tap and on Escape (or the platform back action), and return focus to the control that opened them.

**ACC-11 WCAG 2.2 Level AA.** [Evidence: test] *Must.* Every product meets WCAG 2.2 at Level AA. Native and desktop apps apply it as the W3C's guidance on applying WCAG to non-web software (WCAG2ICT) describes. The clauses in this policy are the baseline's way of meeting it; where WCAG asks for more, WCAG applies. Criteria that most often affect these products:
- text resizes to 200% and reflows at a width of 320 CSS pixels without loss of content (1.4.4, 1.4.10);
- status messages such as toasts and saved confirmations are announced to screen readers without taking focus (4.1.3);
- a focused control is never hidden behind a sticky header, footer or panel (2.4.11);
- anything done by dragging can also be done with single taps or clicks (2.5.7);
- sign-in allows pasting and password managers and never asks the user to solve a puzzle or remember a code (3.3.8);
- information the user already entered in a process is filled in or selectable, not asked for again (3.3.7);
- help (contact, support link) is in the same place on every screen that offers it (3.2.6);
- time limits can be turned off, adjusted or extended, and content that moves on its own can be paused (2.2.1, 2.2.2).

**ACC-12 Typing never rebuilds the field; nothing flashes.** [Evidence: test] *Must.* While the user types into a field, that field stays the same element: it keeps its focus, caret, text selection and focus ring, and the results, counts and lists around it update in place. When a tap, pick or toggle redraws part of the screen, nothing visibly flashes or re-opens: focus returns to the same control with its focus ring already shown, and an open dropdown panel or sheet stays open without replaying its opening animation.
