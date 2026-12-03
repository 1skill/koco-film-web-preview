(() => {
  const mount = document.querySelector('#films');
  const rows = [
    ['golden200','c200','cine500t','chroma64','triax400','instant800'],
    ['gritneg','ccd','porto400','velva50','peel100c'],
    ['twin250','vesta100','electra100','nature1600','pastel400','dusk200','ember400'],
    ['verdan500','push1600']
  ];
  const paired = ['porto400','cine500t','ccd'];
  const coming = rows[3];
  const limited = ['dusk200','ember400'];
  const image = (path, cls='') => `<img class="${cls}" decoding="async" data-src="assets/${path}" alt="">`;
  const can = id => image('films/roll/roll-' + id + '.webp','kf-can');
  function stock(id) {
    const badge = limited.includes(id) ? '<small data-text="limited"></small>' : '';
    return `<button class="kf-stock" type="button" data-roll="${id}">${can(id)}<span data-text="${id}"></span>${badge}</button>`;
  }
  function print(withRoll) {
    return `<figure class="kf-print">${image('community/blue/bicycle.jpg','kf-daily-photo')}<figcaption><i data-text="golden200"></i><span data-text="negative"></span></figcaption>${withRoll ? can('golden200') : ''}</figure>`;
  }
  mount.innerHTML = `
    <section id="panel-film-wall" aria-labelledby="kf-wall-title">
      <header class="kf-head"><span class="kf-label" data-text="library"></span><h2 id="kf-wall-title"></h2></header>
      <div class="kf-theater">
        <div class="kf-case"><div class="kf-cavity"></div></div>
        <div class="kf-scroll"><div class="kf-shelf" data-label="chooseAlt">
          ${rows.map((row,i) => `<div class="kf-row">${i===3 ? '<strong data-text="coming"></strong>' : ''}${row.map(stock).join('')}</div>`).join('')}
        </div></div>
        <button class="kf-cover" type="button"><img class="kf-door" data-src="assets/films/upright_door.webp" alt=""></button>
      </div>
      <button type="button" class="kf-instruction"></button>
    </section>
    <section class="kf-detail" id="panel-film-detail" aria-labelledby="kf-detail-title">
      <header class="kf-detail-head"><span class="kf-label" data-text="study"></span><div class="kf-name"><h2 id="kf-detail-title"></h2><a class="kf-link" data-text="filmLink"></a></div><p class="kf-note"></p></header>
      <div class="kf-pair"></div>
      <div class="kf-switch" role="group" data-label="compare">
        <button type="button" data-view="iphone" data-text="iphoneCaption"></button>
        <button type="button" data-view="koco" data-text="effect"></button>
      </div>
    </section>
    <section class="kf-access" id="panel-film-access" aria-labelledby="kf-access-title">
      <div class="kf-access-copy"><span class="kf-label" data-text="daily"></span><h2 id="kf-access-title" data-text="accessTitle"></h2>
        <p data-text="free"></p><p data-text="check"></p><p data-text="new"></p><a href="films-info.html" data-text="learn"></a>
      </div>${print(true)}
    </section>
    <section class="kf-access" id="panel-film-ownership" aria-labelledby="kf-own-title">
      <article class="kf-insert"><span class="kf-label" data-text="insert"></span><h2 id="kf-own-title" data-text="ownership"></h2>
        <ul>${[1,2,3,4].map(i=>`<li data-text="own${i}"></li>`).join('')}</ul>
      </article>${print(false)}
    </section>`;
  for (const img of mount.querySelectorAll('.kf-daily-photo')) img.dataset.alt = 'blue_bicycle';
  const shelf = mount.querySelector('.kf-shelf');
  const scroller = shelf.parentElement;
  const door = mount.querySelector('.kf-cover');
  const action = mount.querySelector('.kf-instruction');
  const detail = mount.querySelector('.kf-detail');
  const pair = detail.querySelector('.kf-pair');
  const switches = detail.querySelector('.kf-switch');
  const link = detail.querySelector('.kf-link');
  let selected = 'porto400';
  let scene;
  window.showFilmShelf = id => {
    scene = id;
    const wall = id === 'film-wall';
    scroller.inert = !wall;
    scroller.classList.toggle('browse',wall);
    door.hidden = wall;
    action.style.visibility = wall ? 'hidden' : '';
    const key = id === 'chamber-open' ? 'insideAction' : 'chamber';
    door.setAttribute('aria-label',t(key));
    action.textContent = t(key);
    mount.querySelector('#kf-wall-title').textContent = t(wall ? 'wallTitle' : id === 'chamber-open' ? 'insideTitle' : 'openTitle');
  };
  action.onclick = door.onclick = () => window.showScene(scene === 'chamber-open' ? 4 : 3);
  const source = () => paired.includes(selected) || coming.includes(selected) ? selected : 'porto400';
  window.translateFilm = () => {
    const sampleOnly = coming.includes(selected);
    detail.querySelector('h2').textContent = t(selected);
    const note = t(sampleOnly ? 'sampleOnly' : selected === source() ? 'comparisonHint' : 'fallback');
    detail.querySelector('.kf-note').textContent = limited.includes(selected) ? t('limited') + ' · ' + note : note;
    link.hidden = sampleOnly;
    if (!sampleOnly) link.href = 'https://willll.com/films/' + selected + '.html';
    else link.removeAttribute('href');
    for (const img of pair.querySelectorAll('img')) img.alt = t(img.classList.contains('original') ? 'iphoneAlt' : 'effectAlt',t(source()));
    for (const b of shelf.querySelectorAll('button')) {
      const id = b.dataset.roll;
      const status = coming.includes(id) ? 'coming' : limited.includes(id) ? 'limited' : null;
      b.setAttribute('aria-label',[t('sample',t(id)),status && t(status)].filter(Boolean).join(' · '));
    }
  };
  function split(value) {
    pair.style.setProperty('--split', value + '%');
    const range = pair.querySelector('input');
    if (range) range.value = value;
    for (const b of switches.children) b.setAttribute('aria-pressed',String(Number(value) === (b.dataset.view === 'iphone' ? 100 : 0)));
  }
  function selectRoll(id) {
    selected = id;
    const preview = coming.includes(id);
    const path = 'films/' + source();
    pair.innerHTML = image(path + '-koco.webp','effect') + (preview ? '' :
      image(path + '-iphone.webp','original') + '<span class="kf-divider" aria-hidden="true">↔</span><input type="range" min="0" max="100" value="50" data-label="compare">');
    switches.hidden = preview;
    const range = pair.querySelector('input');
    if (range) {
      range.setAttribute('aria-label',t('compare'));
      range.oninput = () => split(range.value);
    }
    split(50);
    for (const b of shelf.querySelectorAll('button')) b.setAttribute('aria-pressed', String(id === b.dataset.roll));
    window.translateFilm();
  }
  // Wait for a horizontal gesture before capturing. Vertical pans stay native.
  let drag = null;
  pair.onpointerdown = event => {
    if (!pair.querySelector('input') || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,locked:false};
  };
  function splitAt(x) {
    const box = pair.getBoundingClientRect();
    split(Math.round(100 * Math.min(1,Math.max(0,(x - box.left)/box.width))));
  }
  pair.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.locked) {
      const dx = Math.abs(event.clientX - drag.x);
      const dy = Math.abs(event.clientY - drag.y);
      if (Math.max(dx,dy) < 5) return;
      if (dy > dx) { drag = null; return; }
      drag.locked = true;
      pair.setPointerCapture(event.pointerId);
    }
    splitAt(event.clientX);
  };
  pair.onpointerup = event => {
    if (drag?.id === event.pointerId) splitAt(event.clientX);
    drag = null;
  };
  pair.onpointercancel = pair.onlostpointercapture = () => { drag = null; };
  pair.onpointerleave = () => { if (!drag?.locked) drag = null; };
  switches.onclick = e => {
    const mode = e.target.closest('button')?.dataset.view;
    if (!mode) return;
    const input = pair.querySelector('input');
    input.value = mode === 'iphone' ? 100 : 0;
    split(input.value);
  };
  shelf.onclick = e => {
    const button = e.target.closest('[data-roll]');
    if (!button) return;
    selectRoll(button.dataset.roll);
    window.showScene(5);
  };
  selectRoll(selected);
})();
