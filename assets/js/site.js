// No libraries. Text from the spreadsheet is untrusted: it is only ever inserted
// with textContent, never as HTML, and links must be plain http(s) addresses.
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var btn = document.querySelector('.menu'), nav = document.getElementById('nav');
  btn.hidden = false;
  btn.addEventListener('click', function () {
    btn.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  });

  // Event status, using today's date in India.
  var today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  document.querySelectorAll('.event').forEach(function (e) {
    var b = e.querySelector('.badge'), r = e.querySelector('[data-register]');
    var over = e.dataset.end < today;
    if (over) { if (r) r.hidden = true; return; }
    b.textContent = e.dataset.start <= today ? 'On now' : 'Upcoming';
    b.hidden = false;
  });

  var table = document.getElementById('members');
  if (!table) return;
  var body = table.tBodies[0], q = document.getElementById('q'), count = document.getElementById('count');
  document.querySelector('.find').hidden = false;

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function filter() {
    var words = norm(q.value).split(' ').filter(Boolean), n = 0;
    Array.prototype.forEach.call(body.rows, function (r) {
      var t = norm(r.cells[0].textContent + ' ' + r.cells[1].textContent);
      var hit = words.every(function (w) { return t.indexOf(w) >= 0; });
      r.hidden = !hit; if (hit) n++;
    });
    count.textContent = words.length ? n + (n === 1 ? ' match' : ' matches') : n + ' members';
  }
  q.addEventListener('input', filter);
  filter();

  function parseCSV(s) {
    var rows = [], row = [], f = '', quoted = false;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (quoted) {
        if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else quoted = false; } else f += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function safeLink(u) {
    try { var x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') && !x.username ? x.href : ''; }
    catch (e) { return ''; }
  }
  function render(csv) {
    var rows = parseCSV(csv.replace(/^\uFEFF/, ''));
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    var iNum = head.indexOf('number'), iName = head.indexOf('name');
    if (iNum < 0 || iName < 0) throw new Error('Members sheet needs "number" and "name" columns');
    var get = function (r, k) { var i = head.indexOf(k); return i < 0 ? '' : (r[i] || '').trim().slice(0, 300); };
    var frag = document.createDocumentFragment(), n = 0;
    rows.slice(0, 5000).forEach(function (r) {
      if (!get(r, 'name')) return;
      var tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td'), c = document.createElement('td');
      a.textContent = get(r, 'number'); c.textContent = get(r, 'type');
      var href = safeLink(get(r, 'homepage')), el = b;
      if (href) { el = document.createElement('a'); el.href = href; el.target = '_blank'; el.rel = 'noopener noreferrer nofollow'; b.appendChild(el); }
      el.textContent = get(r, 'name');
      if (get(r, 'affiliation')) { var s = document.createElement('span'); s.className = 'aff'; s.textContent = get(r, 'affiliation'); b.appendChild(s); }
      tr.append(a, b, c); frag.appendChild(tr); n++;
    });
    if (!n) throw new Error('Members sheet is empty');
    body.replaceChildren(frag); filter();
  }
  var src = table.dataset.sheet;
  if (/^https:\/\/docs\.google\.com\/spreadsheets\//.test(src)) {
    fetch(src, { credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(render)
      .catch(function (e) { console.warn('Showing the built-in members list:', e.message); });
  }
})();
