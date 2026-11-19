/* shell.js: the behaviour every screen's app shell shares (the only script the baseline ships).
   Load it at the end of <body>:  <script src="shell.js"></script>  (from the same folder as the web styles).
   - Navigation (CMP-11): with a mouse, the icon rail opens over the page on hover or keyboard focus and closes when the
     pointer leaves or on Escape. It opens on hover only where (hover: hover) and (pointer: fine) match, the same on a touch
     screen that has a mouse; it never opens or stays open while a control in the main area has the keyboard focus (ACC-11,
     WCAG 2.4.11). Touch alone: the fixed labelled rail and nothing opens.
   - Account menus (ACC-10) and the theme switch (FND-15), which sits in the account menu as a menu item with
     data-theme-toggle and role="menuitemcheckbox". The older form, a button with id="theme" holding an svg, it shows the mode it
     will switch to (a moon in light, a sun in dark; PrimeIcons) and remembers the choice for the session.
   It holds behaviour only, no layout: the shell's markup is in the implementation guide and sheet/app-shell.html.
   Taken from the behaviour the baseline's test pages had carried since 16 Nov 2026 (tools/fixtures/). */
(function () {
  // Navigation (CMP-11), mouse only: the icon rail opens over the page about 150 ms after the pointer or keyboard focus enters it,
  // and closes about 300 ms after it leaves, or on Escape. It opens on hover only where (hover: hover) and (pointer: fine) match,
  // the same on a touch screen that has a mouse. It never opens while a control in the main area has the keyboard focus, and it
  // closes as soon as such a control takes the focus, so it never covers the focused control (ACC-11, WCAG 2.4.11; 18 Nov 2026).
  // Touch alone: the fixed labelled rail, on phones the tab bar, and nothing opens.
  (function () {
    var shell = document.querySelector('.app-shell'), side = shell && shell.querySelector('.sidebar');
    if (!side) return;
    var mouse = window.matchMedia('(min-width: 48em) and (hover: hover) and (pointer: fine)'), timer,
        main = shell.querySelector('.main') || document.querySelector('main');
    function busy() { var a = document.activeElement; return !!(main && a && main.contains(a) && a.matches(':focus-visible')); }
    function later(on, ms) { clearTimeout(timer); timer = setTimeout(function () { shell.classList.toggle('nav-expanded', on && mouse.matches && !busy()); }, ms); }
    side.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') later(true, 150); });
    side.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') later(false, 300); });
    side.addEventListener('focusin', function (e) { if (mouse.matches && e.target.matches(':focus-visible')) later(true, 0); });   // keyboard focus only
    side.addEventListener('focusout', function (e) { if (!side.contains(e.relatedTarget)) later(false, 0); });
    if (main) main.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { clearTimeout(timer); shell.classList.remove('nav-expanded'); } });   // gives way to the focused control
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { clearTimeout(timer); shell.classList.remove('nav-expanded'); } });
    mouse.addEventListener('change', function () { if (!mouse.matches) shell.classList.remove('nav-expanded'); });
  })();
  // Account menus (ACC-10): a button with aria-haspopup="menu" opens the .profile-menu beside it; Escape or a tap outside closes it
  // and returns the focus to the button.
  document.querySelectorAll('[aria-haspopup="menu"]').forEach(function (btn) {
    var menu = btn.parentNode.querySelector('.profile-menu');
    if (!menu) return;
    function set(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var f = menu.querySelector('[role^="menuitem"]'); if (f) f.focus(); } }
    set(false);
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(menu.hidden); });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) set(false); });
  });
  // Theme switch (FND-15): every [data-theme-toggle] (a menu item with role="menuitemcheckbox"), or the older button#theme.
  (function () {
    var root = document.documentElement, key = 'baseline.theme', toggles = document.querySelectorAll('[data-theme-toggle]');
    try { if (sessionStorage.getItem(key) === 'dark') root.setAttribute('data-theme', 'dark'); } catch (e) {}
    function show() { var dark = root.getAttribute('data-theme') === 'dark'; toggles.forEach(function (t) { t.setAttribute('aria-checked', dark ? 'true' : 'false'); var s = t.querySelector('.switch-mark'); if (s) s.textContent = dark ? 'On' : 'Off'; }); }
    toggles.forEach(function (t) { t.addEventListener('click', function () { var dark = root.getAttribute('data-theme') !== 'dark'; if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme'); try { sessionStorage.setItem(key, dark ? 'dark' : 'light'); } catch (e) {} show(); }); });
    show();
  })();
  (function () {
  var root = document.documentElement, key = 'baseline.theme', themeBtn = document.getElementById('theme');
  if (!themeBtn) return;
  // the switch shows the mode it will switch to: a moon in the light theme, a sun in the dark theme (PrimeIcons moon and sun)
  function themeIcon() { themeBtn.querySelector('svg').innerHTML = root.getAttribute('data-theme') === 'dark' ? '<path d="M12,17.75A5.75,5.75,0,1,1,17.75,12,5.76,5.76,0,0,1,12,17.75Zm0-10A4.25,4.25,0,1,0,16.25,12,4.26,4.26,0,0,0,12,7.75Z"/><path d="M12,5a.76.76,0,0,1-.75-.75V2.75a.75.75,0,0,1,1.5,0v1.5A.76.76,0,0,1,12,5Z"/><path d="M12,22a.76.76,0,0,1-.75-.75v-1.5a.75.75,0,0,1,1.5,0v1.5A.76.76,0,0,1,12,22Z"/><path d="M21.25,12.75h-1.5a.75.75,0,0,1,0-1.5h1.5a.75.75,0,0,1,0,1.5Z"/><path d="M4.25,12.75H2.75a.75.75,0,0,1,0-1.5h1.5a.75.75,0,0,1,0,1.5Z"/><path d="M6.5,7.25A.74.74,0,0,1,6,7L4.91,6A.75.75,0,1,1,6,4.91L7,6A.75.75,0,0,1,7,7,.74.74,0,0,1,6.5,7.25Z"/><path d="M18.56,19.31a.74.74,0,0,1-.53-.22L17,18A.75.75,0,0,1,18,17L19.09,18a.75.75,0,0,1,0,1.06A.74.74,0,0,1,18.56,19.31Z"/><path d="M17.5,7.25A.74.74,0,0,1,17,7,.75.75,0,0,1,17,6L18,4.91A.75.75,0,1,1,19.09,6L18,7A.74.74,0,0,1,17.5,7.25Z"/><path d="M5.44,19.31a.74.74,0,0,1-.53-.22.75.75,0,0,1,0-1.06L6,17A.75.75,0,0,1,7,18L6,19.09A.74.74,0,0,1,5.44,19.31Z"/>' : '<path d="M12.09,20.66A8.68,8.68,0,0,1,11,20.59,8.8,8.8,0,0,1,3.41,13a8.71,8.71,0,0,1,6.83-9.67,1.23,1.23,0,0,1,1.27.48,1.27,1.27,0,0,1,.05,1.4,5.3,5.3,0,0,0-.66,3.47,5.24,5.24,0,0,0,4.38,4.38h0a5.19,5.19,0,0,0,3.47-.67,1.27,1.27,0,0,1,1.4.07,1.21,1.21,0,0,1,.48,1.26A8.7,8.7,0,0,1,12.09,20.66ZM10,5a7.25,7.25,0,1,0,9,9,6.74,6.74,0,0,1-9.61-5A6.75,6.75,0,0,1,10,5Z"/>'; }
  try { if (sessionStorage.getItem(key) === 'dark') root.setAttribute('data-theme', 'dark'); } catch (e) {}
  themeIcon();
  themeBtn.onclick = function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    themeIcon();
    try { sessionStorage.setItem(key, dark ? 'dark' : 'light'); } catch (e) {}
  };
  })();
})();
