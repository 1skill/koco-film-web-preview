// Set the production URL here when the App Store listing is ready.
const APP_STORE_URL = '';
const one = selector => document.querySelector(selector);
const ids = ['camera','waist','chamber','chamber-open','film-wall','film-detail','film-access','film-ownership','community'];
const panels = ['.journey','.journey','#panel-film-wall','#panel-film-wall','#panel-film-wall','#panel-film-detail','#panel-film-access','#panel-film-ownership','#panel-community'].map(one);
const headings = ['.intro','.intro','.kf-head','.kf-head','.kf-head','.kf-detail-head','.kf-access-copy','.kf-insert','.kw-intro'].map(one);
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
  anchor.style.top = (finish * 150) + 'svh';
  marker.append(anchor);
  one('#segments').append(marker);
  const button = document.createElement('button');
  button.dataset.label = id;
  button.onclick = () => showScene(i);
  one('.track').append(button);
  return marker;
});
const imageGroups = [null,null,'.kf-case,.kf-cover,[data-roll=porto400]', '.kf-case,.kf-cover,[data-roll=porto400]', '.kf-shelf','.kf-pair','#panel-film-access .kf-print','#panel-film-ownership .kf-print',null];
const decodedCapture = new Set();
function decodeCapture(names, priority) {
  for (const name of names) {
    if (decodedCapture.has(name)) continue;
    decodedCapture.add(name);
    const image = new Image();
    image.fetchPriority = priority;
    image.src = 'assets/capture/' + name;
    image.decode().catch(() => decodedCapture.delete(name));
  }
}
function prepare(i) {
  if (i === 1) {
    one('#capture').classList.add('kc-low-ready');
    decodeCapture(['deck.webp','street-low.jpg'], 'auto');
  }
  const selector = imageGroups[i];
  if (!selector) return;
  for (const group of document.querySelectorAll(selector)) {
    group.classList.add('prepared');
    for (const img of group.querySelectorAll('img[data-src]')) {
      img.loading = 'eager';
      img.src = img.dataset.src;
      delete img.dataset.src;
      img.decode().catch(() => {});
    }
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
decodeCapture(['outer.webp','street-eye.jpg'], 'high');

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
const insertPhoto = one('#panel-film-ownership .kf-daily-photo');
const scroller = one('.kf-scroll');
const rack = one('.kf-shelf');
function centerShelf() { scroller.scrollLeft = (rack.offsetWidth - scroller.clientWidth)/2; }
const wall = one('.kw-wall');
const tile = one('#wall-bicycle');
let travel = 0;
let wallTiles = [];
function drawWall(distance) {
  let x = Math.min(travel, Math.max(0,(distance - (8 + finish)) * segmentHeight));
  if (reduced.matches && x < travel) {
    x = Math.floor(x / stage.clientWidth) * stage.clientWidth;
  }
  wall.style.transform = 'translateX(' + -x + 'px)';
  if (distance < 7) return;
  const margin = stage.clientWidth * .5;
  for (const {img,left,right} of wallTiles) {
    if (img.dataset.src && right >= x-margin && left <= x+stage.clientWidth+margin) {
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
  }
}
const theater = one('.kf-theater');
new ResizeObserver(() => {
  const stockHeight = one('[data-roll=porto400] img').offsetHeight;
  if (stockHeight) theater.style.setProperty('--can-zoom',one('.kf-case').offsetHeight * .77 / stockHeight);
}).observe(theater);
function measure() {
  segmentHeight = markers[0].getBoundingClientRect().height;
  const origin = stage.getBoundingClientRect();
  if (current !== 4) centerShelf();
  wall.style.transform = '';
  travel = Math.max(0,wall.offsetWidth - stage.clientWidth);
  stage.parentElement.style.setProperty('--wall-travel',travel + 'px');
  wallTiles = [...wall.querySelectorAll('img')].map(img => ({
    img,left:img.offsetLeft,right:img.offsetLeft+img.offsetWidth
  }));
  photoPath = [dailyPhoto,insertPhoto,tile].map(img => {
    const box = img.getBoundingClientRect();
    return {x:box.x + box.width/2 - origin.x, y:box.y + box.height/2 - origin.y,
      w:img.offsetWidth, h:img.offsetHeight};
  });
}
function movePrint(i,p) {
  const traveling = p > 0 && p < 1;
  shared.hidden = !traveling;
  for (const photo of [dailyPhoto,insertPhoto,tile]) photo.style.opacity = traveling ? '0' : '1';
  if (!traveling) return;
  if (!shared.hasAttribute('src')) shared.src = insertPhoto.currentSrc || insertPhoto.src || insertPhoto.dataset.src;
  const a = photoPath[i === 8 ? 1 : 0];
  const b = photoPath[i === 8 ? 2 : 1];
  const mix = key => a[key] + (b[key] - a[key])*p;
  shared.style.width = mix('w') + 'px';
  shared.style.height = mix('h') + 'px';
  shared.style.transform = `translate(${mix('x') - mix('w')/2}px,${mix('y') - mix('h')/2}px) rotate(${1.6-(i === 8 ? 1.6*p : 0)}deg)`;
}
function setScene(index) {
  current = index;
  document.body.dataset.scene = ids[index];
  panels.forEach(panel => panel.inert = panel !== panels[index]);
  const waist = Number(index === 1);
  one('.hero').dataset.stage = waist;
  one('#sceneName').textContent = t(ids[index]);
  window.kocoCapture(waist);
  window.showFilmShelf(ids[index]);
  [...one('.track').children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  one('#prev').disabled = index === 0;
  one('#next').disabled = index === ids.length-1;
  document.querySelectorAll('.top nav a').forEach((a,i) => {
    if (i === (index < 2 ? 0 : index < 8 ? 1 : 2)) a.setAttribute('aria-current','location');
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
  stage.style.setProperty('--door',i === 3 ? p : Number(i > 3));
  const zoom = i === 4 ? p : Number(i > 4);
  stage.style.setProperty('--shelf',zoom);
  stage.style.setProperty('--rack-alpha',interval(zoom,.18,.95));
  stage.style.setProperty('--case-fade',interval(zoom,0,.48));
  if (i < 4 || (i === 4 && p < 1)) centerShelf();
  drawWall(distance);
  movePrint(i,i === 7 || i === 8 ? p : 0);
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
