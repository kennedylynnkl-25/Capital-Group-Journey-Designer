/* Added to every Marketing Hub page when it is shown inside the Journey Designer's illustrative browser.
   - Hides the actions that would send a table back into the design (update the brief, request a variant):
     on this tab the hub is for exploring only.
   - Tells the designer which hub page is open, so the address bar and the feature list can follow along.
   - Takes back / forward / go commands from the designer's browser buttons. */
(function () {
  if (window.parent === window) return;
  var HIDE = ['Update the brief', 'Request a variant'];
  function tidy() {
    Array.prototype.forEach.call(document.querySelectorAll('a, button'), function (el) {
      if (HIDE.indexOf(el.textContent.replace(/\s+/g, ' ').trim()) < 0) return;
      var next = el.nextElementSibling;
      if (next && /^Lands in /.test(next.textContent.trim())) next.style.display = 'none';
      el.style.display = 'none';
    });
  }
  function tell() {
    var path = location.pathname.split('/').pop() || 'index.html';
    window.parent.postMessage({hub: 'page', path: path, search: location.search, title: document.title.split('|')[0].trim()}, '*');
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.hubNav === 'back') history.back();
    else if (d.hubNav === 'forward') history.forward();
    else if (d.hubNav === 'go' && /^[a-z0-9-]+\.html(\?[^#]*)?$/i.test(d.href || '')) location.href = d.href;
  });
  function ready() { tidy(); tell(); setTimeout(tidy, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
