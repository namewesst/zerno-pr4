const themeBtn = document.querySelector('.theme-toggle');
const navBtn = document.querySelector('.nav-toggle');
const nav = document.getElementById('main-nav');
const storedTheme = localStorage.getItem('theme');
function applyTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  themeBtn.setAttribute('aria-pressed', String(dark));
}
applyTheme(storedTheme === 'dark');
themeBtn.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  applyTheme(dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
});
navBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  navBtn.setAttribute('aria-expanded', String(open));
});
let clicks = Number(sessionStorage.getItem('clicks') || 0);
let likes = Number(sessionStorage.getItem('likes') || 0);
let lastLike = 0, recent = [];
function refresh() {
  const c = document.querySelector('#clicks');
  const l = document.querySelector('#likes');
  if (c) c.textContent = clicks;
  if (l) l.textContent = likes;
}
refresh();
document.addEventListener('click', event => {
  if (!event.target.closest('button,a')) return;
  clicks++;
  sessionStorage.setItem('clicks', clicks);
  refresh();
});
const like = document.querySelector('#like-btn');
if (like) like.addEventListener('click', () => {
  const now = Date.now();
  recent = recent.filter(t => now - t < 3000);
  recent.push(now);
  const output = document.querySelector('#activity-message');
  if (now - lastLike < 350 || recent.length >= 5) {
    output.textContent = 'Слишком частые нажатия. Сделайте небольшую паузу.';
    return;
  }
  lastLike = now;
  likes++;
  sessionStorage.setItem('likes', likes);
  output.textContent = 'Спасибо за оценку!';
  refresh();
});
