/* Gandalf Fence: the place picker on fence-rules.html. Progressive enhancement only:
   without this file every entry stays visible, in order. Vanilla JS, nothing leaves the browser. */
(function () {
  'use strict';

  var box = document.getElementById('places');
  var picker = document.getElementById('picker');
  var select = document.getElementById('place');
  var status = document.getElementById('place-status');
  if (!box || !picker || !select || !status) return;

  var entries = Array.prototype.slice.call(box.querySelectorAll('[data-place]'));

  function find(id) {
    return entries.filter(function (el) { return el.id === id; })[0] || null;
  }

  /* show one entry, or all of them when id names no place */
  function show(id, announce) {
    var chosen = find(id);
    entries.forEach(function (el) { el.hidden = chosen !== null && el !== chosen; });
    select.value = chosen ? id : 'all';
    if (announce) {
      status.textContent = chosen ? 'Showing ' + select.options[select.selectedIndex].text + '.' : 'Showing all places.';
    }
    return chosen;
  }

  function fromHash() { return window.location.hash.slice(1); }

  box.classList.add('is-picking');
  picker.hidden = false;
  var first = show(fromHash(), false);
  if (first) first.scrollIntoView();

  select.addEventListener('change', function () {
    var chosen = show(select.value, true);
    /* the picker is sticky: if the list collapsed above the screen, bring the chosen place back into view */
    if (chosen && chosen.getBoundingClientRect().top < 0) chosen.scrollIntoView();
    var url = chosen ? '#' + chosen.id : window.location.pathname + window.location.search;
    try { window.history.replaceState(null, '', url); } catch (e) { /* some file:// setups refuse */ }
  });

  /* other hashes (the skip link, #counter) leave the choice alone */
  window.addEventListener('hashchange', function () {
    var id = fromHash();
    if (id === '' || id === 'all' || find(id)) show(id, true);
  });
})();
