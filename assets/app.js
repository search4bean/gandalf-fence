/* Gandalf Fence, shared page script. Vanilla JS, no dependencies, nothing leaves the browser.
   Loaded with `defer` from every page. Edit CONFIG before launch (see handoff.md). */
(function () {
  'use strict';

  var CONFIG = window.GF_CONFIG = {
    brand: 'Gandalf Fence',
    // Placeholder number (555-01xx is reserved for fiction). Replace both lines together.
    phone: '(805) 555-0167',
    phoneHref: 'tel:+18055550167',
    email: 'info@gandalffence.com',
    // Formspree form IDs: create two forms at formspree.io and paste the IDs here.
    contactFormId: 'YOUR_CONTACT_FORM_ID',
    estimateFormId: 'YOUR_ESTIMATE_FORM_ID',
    thanksPage: 'thanks.html'
  };

  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* phone and email injection: <a data-phone-href data-phone>, <span data-phone>, <a data-email> */
  function injectContacts() {
    all('[data-phone]').forEach(function (el) { el.textContent = CONFIG.phone; });
    all('[data-phone-href]').forEach(function (el) { el.setAttribute('href', CONFIG.phoneHref); });
    all('[data-email]').forEach(function (el) {
      el.textContent = CONFIG.email;
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + CONFIG.email);
    });
  }

  /* forms: fill the Formspree action from CONFIG while it is still a placeholder,
     point _next at the absolute thank-you URL, and pre-check the Zone 0 box on ?topic=zone0 */
  function initForms() {
    all('form[data-form]').forEach(function (form) {
      var kind = form.getAttribute('data-form');
      var id = kind === 'estimate' ? CONFIG.estimateFormId : CONFIG.contactFormId;
      var action = form.getAttribute('action') || '';
      if (action.indexOf('YOUR_') !== -1 && id.indexOf('YOUR_') === -1) {
        form.setAttribute('action', 'https://formspree.io/f/' + id);
      }
      var next = form.querySelector('input[name="_next"]');
      if (next) {
        var base = window.location.href.replace(/[^\/]*$/, '');
        next.value = base + CONFIG.thanksPage;
      }
    });
    var params = new URLSearchParams(window.location.search);
    if (params.get('topic') === 'zone0') {
      var box = document.getElementById('zone0');
      if (box) {
        box.checked = true;
        var note = document.getElementById('zone0-note');
        if (note) note.hidden = false;
        try { box.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
      }
    }
  }

  /* mobile nav: <button class="nav-toggle" aria-controls="navlinks"> opens <ul class="nav-links" id="navlinks">
     inside <header class="site-header">. Escape or a click outside closes it; widening the window resets it. */
  function initNav() {
    var toggle = document.querySelector('.site-header .nav-toggle');
    var links = document.getElementById(toggle ? toggle.getAttribute('aria-controls') : '') || document.querySelector('.nav-links');
    if (!toggle || !links) return;
    function isOpen() { return links.classList.contains('open'); }
    function setOpen(open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    }
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!isOpen());
    });
    document.addEventListener('click', function (e) {
      if (toggle.contains(e.target)) return;
      if (isOpen() && !links.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 1020px)');
      var reset = function () { if (wide.matches && isOpen()) setOpen(false); };
      if (wide.addEventListener) wide.addEventListener('change', reset);
      else if (wide.addListener) wide.addListener(reset);
    }
  }

  /* mark the current page in the nav */
  function markCurrent() {
    var here = window.location.pathname.split('/').pop() || 'index.html';
    all('.nav-links a[href], .foot-list a[href]').forEach(function (a) {
      var href = a.getAttribute('href').split('?')[0].split('#')[0];
      if (href === here) a.setAttribute('aria-current', 'page');
    });
  }

  function setYear() {
    var y = String(new Date().getFullYear());
    all('[data-year]').forEach(function (el) { el.textContent = y; });
  }

  injectContacts();
  initForms();
  initNav();
  markCurrent();
  setYear();
})();
