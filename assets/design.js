// one menu open at a time, closed by clicking away or Escape
const menus = [...document.querySelectorAll('.bar details')];
document.addEventListener('click', e => menus.forEach(m => m.contains(e.target) || (m.open = false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(m => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } }); });
menus.forEach(m => m.addEventListener('toggle', () => m.open && menus.forEach(o => o === m || (o.open = false))));
// briefing map: a pin puts its mission on the board
const pins = [...document.querySelectorAll('.pin[data-m]')], cards = [...document.querySelectorAll('.card')];
const pick = id => { cards.forEach(c => c.hidden = c.dataset.m !== id); pins.forEach(p => p.setAttribute('aria-pressed', p.dataset.m === id)); document.querySelectorAll('.route').forEach(r => r.classList.toggle('on', r.dataset.m === id)); };
pins.forEach(p => p.addEventListener('click', () => pick(p.dataset.m))); if (pins[0]) pick(pins[0].dataset.m);
// lists: filter by group and text, sort by a stat
const list = document.querySelector('.guns');
if (list) {
  const rows = [...list.children], first = [...rows], f = document.querySelector('#flt'), count = document.querySelector('#count'), sort = document.querySelector('#sort'); let tag = '';
  rows.forEach(r => r.v = JSON.parse(r.dataset.v || '{}'));
  const show = () => { let n = 0; rows.forEach(r => { r.hidden = (tag && r.dataset.t !== tag) || !r.dataset.n.includes(f.value.trim().toLowerCase()); n += !r.hidden; }); count.textContent = n; };
  document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { tag = b.dataset.pick; document.querySelectorAll('[data-pick]').forEach(o => o.setAttribute('aria-pressed', o === b)); show(); }));
  sort?.addEventListener('change', () => { const k = sort.value, low = ['Cost', 'Weight', 'Intel needed'].includes(k); (k ? [...rows].sort((a, b) => k === 'name' ? a.dataset.n.localeCompare(b.dataset.n, 'en', { numeric: true }) : low ? (a.v[k] ?? 0) - (b.v[k] ?? 0) : (b.v[k] ?? 0) - (a.v[k] ?? 0)) : first).forEach(r => list.append(r)); });
  f.addEventListener('input', show); show();
}
// search: names, nicknames and groups, best match first
const box = document.querySelector('#q'), hits = document.querySelector('#hits'), full = document.querySelector('#found'); let index;
const load = async () => index ??= await (await fetch('/search.json')).json();
const find = async text => { const w = text.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return []; const all = await load(), t = w.join(' ');
  return all.filter(x => { const s = (x[0] + ' ' + x[2] + ' ' + x[4]).toLowerCase(); return w.every(k => s.includes(k)); }).sort((a, b) => rank(a, t) - rank(b, t)); };
const rank = (x, t) => { const n = x[0].toLowerCase(); return (n === t ? 0 : n.startsWith(t) ? 1 : n.includes(t) ? 2 : 3) - (x[2] === 'List' ? .5 : 0); };
const draw = (el, r) => el.replaceChildren(...r.map(x => { const li = document.createElement('li'), a = document.createElement('a'), i = new Image(), b = document.createElement('b'), g = document.createElement('small'); a.href = x[1]; i.src = x[3]; i.alt = ''; b.textContent = x[0]; g.textContent = x[2]; a.append(i, b, g); li.append(a); return li; }));
box.addEventListener('input', async () => { const v = box.value, r = await find(v); if (v !== box.value) return; draw(hits, r.slice(0, 8)); hits.hidden = !r.length; });
document.addEventListener('click', e => { if (!box.form.contains(e.target)) hits.hidden = true; });
if (full) { box.value = new URLSearchParams(location.search).get('q') || ''; find(box.value).then(r => { draw(full, r.slice(0, 200)); document.querySelector('#n').textContent = r.length + ' found'; }); }
if (document.body.classList.contains('random')) load().then(x => location.replace(x[Math.floor(Math.random() * x.length)][1]));
// mission map: tick kinds on and off
document.querySelectorAll('[data-kind]').forEach(c => c.addEventListener('change', () => document.querySelectorAll(`[data-k="${c.dataset.kind}"]`).forEach(m => m.hidden = !c.checked)));
