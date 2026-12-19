(() => {
const $ = id => document.getElementById(id);
const root = document.documentElement;

/* theme */
$('theme').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
};

/* scroll reveal */
if ('IntersectionObserver' in window) {
  root.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* search with Tab completion: the list lives in the page, nothing is sent while typing */
const SITES = ['youtube.com','google.com','github.com','gmail.com','wikipedia.org','whatsapp.com',
  'instagram.com','facebook.com','reddit.com','amazon.in','linkedin.com','netflix.com','x.com','stackoverflow.com','rust-lang.org'];
const q = $('q'), status = $('status'), tab = $('tab');
let match = '';

function suggest() {
  const v = q.value.toLowerCase();
  match = v ? SITES.find(s => s.startsWith(v) && s !== v) || '' : '';
  $('typed').textContent = q.value;
  $('rest').textContent = match.slice(v.length);
  tab.hidden = !match;
}
function open(url, label) {
  status.textContent = 'Opening ' + label + ' … ';
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.textContent = 'Not opened? Click here.';
  status.append(a);
  a.click();
}
function accept() {
  const site = match;
  q.value = site; suggest();
  open('https://' + site, site);
}
q.addEventListener('input', suggest);
q.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && match) { e.preventDefault(); accept(); }
  if (e.key === 'Escape') { match = ''; $('rest').textContent = ''; tab.hidden = true; }
});
tab.onclick = accept;
$('search').addEventListener('submit', e => {
  e.preventDefault();
  const v = q.value.trim();
  if (!v) return;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) open('https://' + v, v);
  else open('https://duckduckgo.com/?q=' + encodeURIComponent(v), 'search');
});

/* inspect element demo */
const stage = $('stage'), menu = $('menu'), pick = $('pick'), code = $('code');
let picking = false, target = null;

function show(el) {
  stage.querySelectorAll('.hot').forEach(n => n.classList.remove('hot'));
  const c = el.cloneNode(true);
  c.removeAttribute('class');
  const r = el.getBoundingClientRect();
  code.textContent = (el === stage ? '<div id="stage">…</div>' : c.outerHTML) +
    '\n' + Math.round(r.width) + ' × ' + Math.round(r.height) + ' px';
  el.classList.add('hot');
}
function setPicking(on) { picking = on; pick.setAttribute('aria-pressed', on); }

pick.onclick = () => setPicking(!picking);
stage.addEventListener('pointerover', e => picking && show(e.target));
stage.addEventListener('click', e => { if (picking) { show(e.target); setPicking(false); } });
stage.addEventListener('contextmenu', e => {
  e.preventDefault();
  target = e.target;
  menu.hidden = false;
  menu.style.left = Math.min(e.clientX, innerWidth - menu.offsetWidth - 8) + 'px';
  menu.style.top = Math.min(e.clientY, innerHeight - menu.offsetHeight - 8) + 'px';
  menu.firstElementChild.focus();
});
menu.onclick = () => { show(target); menu.hidden = true; };
document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) menu.hidden = true; });
addEventListener('scroll', () => menu.hidden = true, { passive: true });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && (e.shiftKey || e.altKey) && e.code === 'KeyI') {
    e.preventDefault();
    setPicking(!picking);
    $('inspect').scrollIntoView({ block: 'center' });
  }
  if (e.key === 'Escape') { menu.hidden = true; setPicking(false); }
});
})();
