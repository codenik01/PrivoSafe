(() => {
const $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('sky'), g = cv.getContext('2d'), story = $('story'), chapters = all('.ch');
const WORDS = ['ad pixel','cookie','fbclid','utm_source','tracker','fingerprint script','gclid','beacon'];
let W, H, scene = 0, col = {};
const dots = Array.from({ length: innerWidth < 720 ? 36 : 80 }, (_, i) => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, a: Math.random() * 7, s: .4 + Math.random(), i }));

function paint() {
  const c = getComputedStyle(root);
  col = { fg: c.getPropertyValue('--fg'), red: c.getPropertyValue('--red'), mute: c.getPropertyValue('--mute') };
}
function size() {
  const d = devicePixelRatio || 1;
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
}
function frame(t) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H * .36, R = Math.min(W, H) * .19;
  g.textAlign = 'center'; g.font = '12px system-ui';
  for (const p of dots) {
    let tx, ty, alpha = .8;
    const a = p.a + t * .00012 * p.s, room = p.i % 4;
    if (scene === 0) { tx = cx + Math.cos(a) * W * .48 * p.s; ty = H / 2 + Math.sin(a * 1.3) * H * .42 * p.s; alpha = .55; }
    else if (scene === 1) { const r = R * (1.25 + p.s * .7); tx = cx + Math.cos(a) * r; ty = cy + Math.sin(a) * r; alpha = .5; }
    else if (scene === 2) { tx = W * (.14 + room * .24) + Math.cos(a * 5) * 28 * p.s; ty = cy + Math.sin(a * 5) * 28 * p.s; }
    else if (scene === 3) { tx = (p.i + .5) / dots.length * W; ty = cy + R + Math.sin(p.i) * 14; alpha = .25; }
    else { tx = cx; ty = cy; alpha = 0; }
    const k = calm ? 1 : .035;
    p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
    p.o = (p.o ?? .5) + (alpha - (p.o ?? .5)) * k * 2;
    g.globalAlpha = p.o;
    g.fillStyle = scene < 2 && p.i % 3 === 0 ? col.red : col.mute;
    g.beginPath(); g.arc(p.x, p.y, 1.5 + p.s * 2, 0, 7); g.fill();
    if (scene < 2 && p.i % 5 === 0) g.fillText(WORDS[p.i % WORDS.length], p.x, p.y - 10);
  }
  g.globalAlpha = 1;
  if (scene === 1 || scene === 4) {
    const beat = calm ? 0 : Math.sin(t * .002) * 6;
    g.strokeStyle = col.red; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + beat, 0, 7); g.stroke();
  }
  if (scene === 1 || scene >= 3) {
    g.fillStyle = col.fg; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
    g.fillText('you', cx, cy + 30);
  }
  if (scene === 2) {
    g.fillStyle = col.fg;
    ['Personal','Work','Shopping','Banking'].forEach((n, i) => g.fillText(n, W * (.14 + i * .24), cy + 66));
  }
  if (!calm) requestAnimationFrame(frame);
}
function scroll() {
  $('progress').style.transform = `scaleX(${scrollY / (root.scrollHeight - innerHeight || 1)})`;
  let n = 0;
  chapters.forEach((c, i) => { if (c.getBoundingClientRect().top < innerHeight / 2) n = i; });
  scene = Math.max(0, n - 1);
  all('.say').forEach((el, i) => el.classList.toggle('on', i === n - 1));
  if (calm) requestAnimationFrame(frame);
}

$('theme').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  paint(); scroll();
};
matchMedia('(prefers-color-scheme:dark)').onchange = () => { paint(); scroll(); };
addEventListener('scroll', scroll, { passive: true });
addEventListener('resize', () => { size(); scroll(); });
paint(); size(); scroll();
if (!calm) requestAnimationFrame(frame);

if ('IntersectionObserver' in window) {
  root.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .05 });
  all('.reveal').forEach(el => io.observe(el));
}

const SITES = ['youtube.com','google.com','github.com','gmail.com','wikipedia.org','whatsapp.com','instagram.com','reddit.com','amazon.in','linkedin.com'];
const q = $('q'), tab = $('tab');
let match = '';
function suggest() {
  const v = q.value.toLowerCase();
  match = v ? SITES.find(s => s.startsWith(v) && s !== v) || '' : '';
  $('typed').textContent = q.value; $('rest').textContent = match.slice(v.length); tab.hidden = !match;
}
function go(url) { window.open(url, '_blank', 'noopener,noreferrer'); $('status').textContent = 'Opening in a new tab.'; }
function accept() { q.value = match; suggest(); go('https://' + q.value); }
q.oninput = suggest;
q.onkeydown = e => { if (e.key === 'Tab' && !e.shiftKey && match) { e.preventDefault(); accept(); } };
tab.onclick = accept;
$('search').onsubmit = e => {
  e.preventDefault();
  const v = q.value.trim();
  if (v) go(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) ? 'https://' + v : 'https://duckduckgo.com/?q=' + encodeURIComponent(v));
};
})();