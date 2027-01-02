/* La pantalla. Las reglas están en route.js y los textos, en texts.js. */
(() => {
  const $ = (id) => document.getElementById(id);
  const { route, settle, WAIT } = window.Route;
  const { PEOPLE, NOTICES, ENTRY, PROOF, ARRIVALS } = window.Office;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const safe = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fromHash = () => ({ '#es': 'es', '#en': 'en' })[location.hash];
  let language = fromHash() || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');
  let t = window.Texts[language];
  let clients = window.Office.clients();
  let routed = 0; // cuántos avisos se han repartido ya
  let chosen = null;
  let change = '';
  let fresh = new Set();
  let timer = 0;

  /* La bandeja y el reparto */
  const place = (to) => to || t.inReview;
  function board() {
    const card = (n) => `<button class="notice${fresh.has(n.id) ? ' fresh' : ''}" data-notice="${n.id}" aria-pressed="${n.id === chosen}">${safe(n.name)}</button>`;
    const waiting = NOTICES.slice(routed);
    const done = NOTICES.slice(0, routed).map((n) => ({ ...n, ...route(n, clients) }));
    $('inbox').innerHTML = `<h3>${t.inbox} <b>${waiting.length}</b></h3>${waiting.map((n) => `<p class="notice">${safe(n.name)}</p>`).join('') || `<p class="soft">${t.empty}</p>`}`;
    $('lanes').innerHTML = [...PEOPLE, null].map((who) => {
      const own = done.filter(({ to }) => to === who);
      return `<div class="lane${who ? '' : ' review'}"><h3>${who || t.review} <b>${own.length}</b></h3><div>${own.map(card).join('')}</div></div>`;
    }).join('');
    const ok = done.filter(({ to }) => to).length;
    $('status').textContent = routed < NOTICES.length ? t.ready(NOTICES.length) : t.summary(ok, done.length - ok);
    $('run').textContent = routed ? t.again : t.run;
  }
  function detail() {
    const notice = NOTICES.find(({ id }) => id === chosen);
    $('detail').hidden = !notice;
    if (!notice) return;
    const { steps, to, reason, client } = route(notice, clients);
    const nameOf = (id) => safe(clients.find((c) => c.id === id).name);
    $('detail').innerHTML = `<div><h3>${t.noticeSays}</h3><dl><div><dt>${t.taxId}</dt><dd>${notice.taxId || `<i>${t.notGiven}</i>`}</dd></div><div><dt>${t.name}</dt><dd>${safe(notice.name)}</dd></div></dl></div>
      <div><h3>${t.tried}</h3><ol class="steps">${steps.map(({ rule, result, found }) => `<li class="${result}"><b>${t.rules[rule]}</b><span>${t.results[result]((found || []).map(nameOf))}</span></li>`).join('')}</ol>
      <p class="verdict${to ? '' : ' hand'}">${t.verdict[reason](to, client && safe(client.name))}</p></div>`;
  }
  function start() {
    clearTimeout(timer);
    fresh = new Set();
    if (routed) {
      routed = 0;
      chosen = null;
      change = '';
      clients = window.Office.clients();
      render();
      return;
    }
    const next = () => {
      routed = still.matches ? NOTICES.length : routed + 1;
      fresh = new Set([NOTICES[routed - 1].id]);
      if (routed === NOTICES.length) chosen = 3;
      board();
      if (routed < NOTICES.length) timer = setTimeout(next, 420);
      else detail();
    };
    next();
  }

  /* El directorio */
  function directory() {
    const pick = (client, field, label) => `<select data-client="${client.id}" data-field="${field}" aria-label="${label}"><option value="">${t.nobody}</option>${PEOPLE.map((p) => `<option${client[field] === p ? ' selected' : ''}>${p}</option>`).join('')}</select>`;
    $('directory').innerHTML = `<thead><tr>${t.cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${clients.map((c) => `<tr><th scope="row">${c.name}<small>${c.taxId}</small></th>
      <td data-label="${t.cols[1]}"><input data-client="${c.id}" data-field="aliases" value="${safe(c.aliases.join(', '))}" aria-label="${t.aliasLabel(c.name)}" /></td>
      <td data-label="${t.cols[2]}">${pick(c, 'lead', t.leadLabel(c.name))}</td><td data-label="${t.cols[3]}">${pick(c, 'backup', t.backupLabel(c.name))}</td></tr>`).join('')}</tbody>`;
  }
  function edit(id, field, value) {
    clearTimeout(timer);
    const before = NOTICES.map((n) => route(n, clients).to);
    clients = clients.map((c) => (c.id === id ? { ...c, [field]: field === 'aliases' ? value.split(',').map((a) => a.trim()).filter(Boolean) : value } : c));
    const moved = NOTICES.map((n, i) => ({ n, from: before[i], to: route(n, clients).to })).filter(({ from, to }) => from !== to);
    routed = NOTICES.length;
    fresh = new Set(moved.map(({ n }) => n.id));
    if (moved.length) chosen = moved[0].n.id;
    change = moved.length ? () => moved.map(({ n, from, to }) => t.moved(n.name, place(from), place(to))).join(' ') : () => t.notMoved;
    $('change').textContent = change();
    board();
    detail();
  }

  /* El que espera */
  const FROM = -12;
  const UNTIL = 72;
  const at = (hour) => `${(100 * (hour - FROM)) / (UNTIL - FROM)}%`;
  let arrival = 'next';
  let hour = 0;
  let ticking = 0;
  function waiting() {
    const proof = { ...PROOF, at: ARRIVALS[arrival] };
    const result = settle(ENTRY, [proof].filter((p) => p.at <= hour), hour, clients0);
    const who = route(PROOF, clients0).to;
    const here = proof.at <= hour;
    const ends = result.state === 'waiting' ? hour : result.at;
    const [head, text] = t.wait[result.state](result.state === 'waiting' ? result.left : who, result.at);
    const slip = (n, head, text, note, kind) => `<div class="slip ${kind}"><h3><b>${n}</b>${head}</h3><p>${text}</p><small>${note}</small></div>`;
    const ref = `<strong class="ref">${ENTRY.ref}</strong>`;
    $('pair').innerHTML = slip(1, t.first, t.firstText(ref), t.firstNote, 'unknown')
      + slip(2, t.second, t.secondText(ref, `<strong>${PROOF.name}</strong>`), here ? t.secondNote : t.notHere, here ? 'known' : 'away');
    $('track').innerHTML = `<i class="bar ${result.state}" style="left:${at(0)};width:calc(${at(ends)} - ${at(0)})"></i><em style="left:${at(WAIT)}"><span>${t.limit}</span></em>
      <b class="one" style="left:${at(0)}">1</b><b class="two${here ? '' : ' away'}" style="left:${at(proof.at)}">2</b><u style="left:${at(hour)}"></u>${[0, 24, 48, 72].map((h) => `<small style="left:${at(h)}">${t.hoursAxis(h)}</small>`).join('')}`;
    $('passed').textContent = t.passed(hour);
    $('hour').value = hour;
    $('outcome').className = result.state;
    $('outcome').innerHTML = `<strong>${head}</strong><p>${text}${result.state === 'handed' && here ? ` ${t.lateNote(who, proof.at)}` : ''}</p>`;
    $('without').innerHTML = `<b>${t.without}:</b> ${t.withoutText[arrival]}`;
    document.querySelectorAll('[data-arrival]').forEach((b) => { b.textContent = t.arrivals[b.dataset.arrival]; b.setAttribute('aria-pressed', b.dataset.arrival === arrival); });
  }
  const clients0 = window.Office.clients(); // este ejemplo no depende de lo que se cambie arriba
  function play(next) {
    clearInterval(ticking);
    arrival = next;
    const end = { before: 6, next: 30, late: 66 }[next];
    hour = still.matches ? end : 0;
    waiting();
    if (!still.matches) ticking = setInterval(() => { hour += 1; waiting(); if (hour >= end) clearInterval(ticking); }, 110);
  }

  /* Lo que falló */
  const mark = (good, text) => `<span class="mark ${good ? 'good' : 'bad'}"><i aria-hidden="true">${good ? '✓' : '✕'}</i>${text}</span>`;
  function failures() {
    const subject = window.Failures.subject($('subject').value);
    const verdict = (ok) => mark(ok, ok ? t.yes : t.no);
    $('subject-result').innerHTML = `<div><dt>${t.before}</dt><dd>${verdict(subject.before)}</dd></div><div><dt>${t.now}</dt><dd>${verdict(subject.now)}</dd></div>`;
    const copies = Number($('copies').value);
    const { before, now } = window.Failures.repeated(copies);
    $('copies-value').textContent = copies;
    $('copies-result').innerHTML = `<div><dt>${t.before}</dt><dd>${mark(before === 1, t.delivered(before))}</dd></div><div><dt>${t.now}</dt><dd>${mark(now === 1, t.delivered(now))}</dd></div>`;
  }

  function render() {
    t = window.Texts[language];
    document.documentElement.lang = language;
    document.getElementById('more').href = `https://carmenhat.github.io/#${language}`;
    document.title = t.docTitle;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
    document.querySelectorAll('[data-language]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.language === language));
    $('how').innerHTML = t.how.map(([head, text]) => `<div><h3>${head}</h3><p>${text}</p></div>`).join('');
    $('change').textContent = change ? change() : '';
    board(); detail(); directory(); waiting(); failures();
  }

  $('whole').open = innerWidth > 620; // en el móvil, la tabla entera se abre si hace falta
  $('run').addEventListener('click', start);
  $('lanes').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-notice]');
    if (!button) return;
    chosen = Number(button.dataset.notice);
    fresh = new Set();
    board();
    detail();
    document.querySelector(`[data-notice="${chosen}"]`).focus({ preventScroll: true });
  });
  $('directory').addEventListener('change', ({ target }) => edit(target.dataset.client, target.dataset.field, target.value));
  document.querySelectorAll('[data-try]').forEach((b) => b.addEventListener('click', () => { edit(...b.dataset.try.split('|')); directory(); }));
  document.querySelectorAll('[data-arrival]').forEach((b) => b.addEventListener('click', () => play(b.dataset.arrival)));
  $('hour').addEventListener('input', () => { clearInterval(ticking); hour = Number($('hour').value); waiting(); });
  $('subject').addEventListener('input', failures);
  $('copies').addEventListener('input', failures);
  document.querySelectorAll('[data-language]').forEach((b) => b.addEventListener('click', () => {
    language = b.dataset.language;
    try { history.replaceState(null, '', `#${language}`); } catch { /* en algunas vistas previas no se puede */ }
    render();
  }));
  addEventListener('hashchange', () => { if (fromHash()) { language = fromHash(); render(); } });
  render();
})();
