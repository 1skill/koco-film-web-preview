// Set the production URL here when the App Store listing is ready.
const APP_STORE_URL = '';
const one = selector => document.querySelector(selector);
const ids = ['camera','waist','chamber','film-wall','film-detail','film-access','community'];
const panels = ['.journey','.journey','#panel-film-wall','#panel-film-wall','#panel-film-detail','#panel-film-access','#panel-community'].map(one);
const headings = ['.intro','.intro','.kf-head','.kf-head','.kf-detail-head','.kf-access-copy','.kw-intro'].map(one);
const stage = one('#stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.min(1, Math.max(0, n));
const interval = (n, start, end) => clamp((n - start) / (end - start));
const finish = .72;
const links = [
  ['devices','devices.html'], ['rules','films-info.html'],
  ['communityRules','https://willll.com/community-rules.html'],
  ['privacy','https://willll.com/privacy.html'], ['terms','terms.html'],
  ['support','https://willll.com/support.html']
];
for (const nav of document.querySelectorAll('.footer-links,.info-links')) {
  for (const [key, href] of links) {
    const a = document.createElement('a');
    a.href = href;
    a.dataset.text = key;
    nav.append(a);
  }
}
const markers = ids.map((id,i) => {
  const marker = document.createElement('div');
  marker.dataset.index = i;
  const anchor = document.createElement('span');
  anchor.id = id;
  anchor.style.top = (finish * 100) + '%';
  marker.append(anchor);
  one('#segments').append(marker);
  const button = document.createElement('button');
  button.dataset.label = id;
  button.onclick = () => showScene(i);
  one('.track').append(button);
  return marker;
});
const imageGroups = [null,null,'.kf-case','.kf-shelf','.kf-pair','.kf-print','.kw-wall'];
const decodedCapture = new Set();
function decodeCapture(names, priority) {
  for (const name of names) {
    if (decodedCapture.has(name)) continue;
    decodedCapture.add(name);
    const image = new Image();
    image.fetchPriority = priority;
    image.src = 'assets/capture/' + name + '.webp';
    image.decode().catch(() => decodedCapture.delete(name));
  }
}
function prepare(i) {
  if (i === 1) decodeCapture(['deck','waist'], 'auto');
  const selector = imageGroups[i];
  if (!selector) return;
  const group = one(selector);
  group.classList.add('prepared');
  for (const img of group.querySelectorAll('img[data-src]')) {
    img.loading = 'eager';
    img.src = img.dataset.src;
    delete img.dataset.src;
    img.decode().catch(() => {});
  }
}
const nearby = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const i = Number(entry.target.dataset.index);
    prepare(i);
    prepare(i + 1);
  }
});
markers.forEach(marker => nearby.observe(marker));
decodeCapture(['outer','street'], 'high');

let current = -1;
let preparedSegment = -1;
let segmentHeight;
let photoPath;
const shared = document.createElement('img');
shared.alt = '';
shared.className = 'shared-photo';
shared.hidden = true;
stage.append(shared);
const dailyPhoto = one('.kf-daily-photo');
const tile = one('.kw-lead img');
function measure() {
  segmentHeight = markers[0].getBoundingClientRect().height;
  const origin = stage.getBoundingClientRect();
  photoPath = [dailyPhoto,tile].map((img,i) => {
    const box = img.getBoundingClientRect();
    const scale = i ? 1.06 : 1;
    return {x:box.x + box.width/2 - origin.x, y:box.y + box.height/2 - origin.y,
      w:img.offsetWidth * scale, h:img.offsetHeight * scale};
  });
  shared.style.width = photoPath[0].w + 'px';
  shared.style.height = photoPath[0].h + 'px';
}
function movePrint(p) {
  const traveling = p > 0 && p < 1;
  shared.hidden = !traveling;
  dailyPhoto.style.opacity = tile.style.opacity = traveling ? '0' : '1';
  if (!traveling) return;
  if (!shared.hasAttribute('src')) shared.src = dailyPhoto.src;
  const [a,b] = photoPath;
  const mix = key => a[key] + (b[key] - a[key])*p;
  shared.style.transform = `translate(${mix('x')-a.w/2}px,${mix('y')-a.h/2}px) rotate(${1.6-6.6*p}deg) scale(${mix('w')/a.w},${mix('h')/a.h})`;
}
function setScene(index) {
  current = index;
  document.body.dataset.scene = ids[index];
  panels.forEach(panel => panel.inert = panel !== panels[index]);
  const waist = Number(index === 1);
  window.kocoCapture(waist);
  one('.hero').dataset.stage = waist;
  one('#headline').innerHTML = t('hero'+waist);
  one('#mode').textContent = t('mode'+waist);
  window.showFilmShelf(index === 3);
  one('#kf-wall-title').textContent = t(index === 3 ? 'wallTitle' : 'openTitle');
  one('#sceneName').textContent = t(ids[index]);
  [...one('.track').children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  one('#prev').disabled = index === 0;
  one('#next').disabled = index === ids.length-1;
  document.querySelectorAll('.top nav a').forEach((a,i) => {
    if (i === (index < 2 ? 0 : index < 6 ? 1 : 2)) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
const uniquePanels = [...new Set(panels)];
function render() {
  const distance = Math.max(0, scrollY / segmentHeight);
  const i = Math.min(ids.length-1, Math.floor(distance));
  const prev = Math.max(0,i-1);
  const p = reduced.matches || !i ? 1 : clamp((distance-i)/finish);
  if (i !== preparedSegment) {
    preparedSegment = i;
    prepare(prev);
    prepare(i);
    prepare(i+1);
  }
  const active = p < .5 ? prev : i;
  if (active !== current) {
    const navigating = current >= 0;
    setScene(active);
    if (navigating && location.hash !== '#' + ids[active]) {
      history.replaceState({scene:active},'', '#' + ids[active]);
    }
  }

  const outgoing = 1 - interval(p, 0, .5);
  const incoming = interval(p, .5, 1);
  for (const panel of uniquePanels) {
    const alpha = panel === panels[i] && panel === panels[prev] ? 1 :
      panel === panels[i] ? incoming : panel === panels[prev] ? outgoing : 0;
    panel.classList.toggle('visible',alpha > 0);
    panel.style.opacity = alpha;
  }
  const titleOpacity = p < .5 ? 1-interval(p,.05,.42) : interval(p,.55,.9);
  for (const h of new Set(headings)) h.style.opacity = h === headings[active] ? titleOpacity : 0;
  stage.style.setProperty('--camera-progress',reduced.matches ? 1 : clamp(distance/finish));
  stage.style.setProperty('--fold',i === 1 ? p : Number(i > 1));
  stage.style.setProperty('--door',i === 2 ? interval(p,.24,1) : Number(i > 2));
  stage.style.setProperty('--shelf',i === 3 ? p : Number(i > 3));
  stage.style.setProperty('--case-opacity',i === 3 ? outgoing : Number(i < 3));
  stage.style.setProperty('--shelf-opacity',i === 3 ? incoming : Number(i > 3));
  stage.style.setProperty('--comparison',i === 4 ? interval(p,.25,.96) : 1);
  movePrint(i === 6 ? p : 0);
}
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {pending = false; render();});
}
function land(i) {
  prepare(i);
  scrollTo({top:Math.ceil((i + finish)*segmentHeight),behavior:'instant'});
  render();
}
function showScene(i) {
  if (!ids[i]) return;
  const hash = '#' + ids[i];
  if (location.hash !== hash || current !== i) {
    history.replaceState({y:scrollY},'', '#' + ids[current]);
    history.pushState({scene:i},'',hash);
  }
  land(i);
}
window.showScene = showScene;
function restore() {
  if (Number.isFinite(history.state?.y)) {
    scrollTo({top:history.state.y,behavior:'instant'});
  } else {
    const i = ids.indexOf(location.hash.slice(1));
    if (i >= 0) land(i);
  }
  render();
}
one('#next').onclick = () => showScene(current+1);
one('#prev').onclick = () => showScene(current-1);
document.querySelectorAll('.top a').forEach(a => a.onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showScene(ids.indexOf(a.hash.slice(1)));
});
history.scrollRestoration = 'manual';
window.addEventListener('popstate',restore);
window.addEventListener('hashchange',restore);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',() => {measure(); schedule();});
reduced.addEventListener('change',schedule);
function translate() {
  document.documentElement.lang = language;
  localize();
  window.translateFilm();
  if (current >= 0) setScene(current);
  measure();
}
one('#language').onclick = () => {
  language = language === 'en' ? 'zh-Hans' : 'en';
  try {localStorage.setItem('koco-language',language);} catch {}
  translate();
  render();
};
one('#info').onclick = () => one('#infoPanel').showModal();
document.querySelectorAll('[data-download]').forEach(button => button.onclick = () => {
  if (APP_STORE_URL) location.assign(APP_STORE_URL);
  else one('#downloadPanel').showModal();
});
translate();
restore();
