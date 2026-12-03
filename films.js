(() => {
  const mount = document.getElementById('films');
  if (!mount) return;
  const directory = 'assets/films/';
  const rolls = ['porto400', 'cine500t', 'ccd', 'verdan500', 'push1600'];
  const rollImage = (id, alt = '') => `<img loading="lazy" data-src="${directory}${id}.webp" alt="${alt}" decoding="async">`;
  mount.innerHTML = `
    <section class="kf-reveal" id="panel-film-wall" aria-labelledby="kf-wall-title">
      <div class="kf-pinned">
        <div class="kf-head">
          <span class="kf-label" data-text="library"></span>
          <h2 id="kf-wall-title"></h2>
        </div>
        <div class="kf-theater">
          <button type="button" class="kf-case" data-label="chamber">
            <span class="kf-cavity"></span>
            <img class="kf-case-roll" decoding="async" data-src="${directory}porto400.webp" alt="">
            <img class="kf-door" decoding="async" data-src="${directory}upright_door.webp" alt="">
          </button>
          <div class="kf-shelf" data-label="chooseAlt" inert>
            ${rolls.map((r,i)=>`<button class="kf-stock" type="button" data-roll="${i}" >${rollImage(r)}<span data-text="${r}"></span></button>`).join('')}
          </div>
        </div>
        <p class="kf-instruction"></p>
      </div>
    </section>
    <section class="kf-detail" id="panel-film-detail" aria-labelledby="kf-detail-title">
      <div class="kf-detail-head">
        <div><span class="kf-label" data-text="study"></span><h2 id="kf-detail-title"></h2></div>
        <p class="kf-note"></p>
      </div>
      <div class="kf-pair"></div>
      <div class="kf-switch" role="group" data-label="compare">
        <button type="button" data-view="iphone" aria-pressed="false" data-text="original"></button>
        <button type="button" data-view="koco" aria-pressed="true" data-text="effect"></button>
      </div>
    </section>
    <section class="kf-access" id="panel-film-access" aria-labelledby="kf-access-title">
      <div class="kf-access-layout">
        <div class="kf-access-copy">
          <span class="kf-label" data-text="daily"></span>
          <h2 id="kf-access-title" data-text="accessTitle"></h2>
          <dl><dt data-text="free"></dt><dd data-text="freeBody"></dd>
          <dt data-text="check"></dt><dd data-text="checkBody"></dd>
          <dt data-text="new"></dt><dd data-text="newBody"></dd></dl>
          <a href="films-info.html" data-text="learn"></a>
        </div>
        <figure class="kf-print">
          <img class="kf-daily-photo" decoding="async" data-src="assets/community/lead.jpg" data-alt="leadAlt" loading="lazy">
          <figcaption><span data-text="golden200"></span><span data-text="negative"></span></figcaption>
          ${rollImage('golden200')}
        </figure>
      </div>
    </section>`;
  const reveal = mount.querySelector('.kf-reveal');
  const shelf = mount.querySelector('.kf-shelf');
  const door = mount.querySelector('.kf-case');
  const instruction = mount.querySelector('.kf-instruction');
  const detail = mount.querySelector('.kf-detail');
  const switchGroup = mount.querySelector('.kf-switch');
  window.showFilmShelf = open => {
    shelf.inert = !open;
    door.inert = open;
    reveal.classList.toggle('kf-open', open);
    instruction.textContent = t(open ? 'choose' : 'chamber');
  };
  door.onclick = () => window.showScene(3);
  let selected = 0;
  window.translateFilm = () => {
    const name = t(rolls[selected]);
    detail.querySelector('h2').textContent = name;
    detail.querySelector('.kf-note').textContent = t('note' + selected);
    detail.querySelectorAll('[data-mode]').forEach(figure => {
      const effect = figure.dataset.mode === 'koco';
      figure.querySelector('img').alt = t(effect ? 'effectAlt' : 'iphoneAlt', name);
      figure.querySelector('figcaption').textContent = t(effect ? 'effectCaption' : 'iphoneCaption', name);
    });
    shelf.querySelectorAll('button').forEach((b,i) => b.setAttribute('aria-label', t('sample', t(rolls[i]))));
  };
  function selectRoll(index) {
    selected = index;
    detail.querySelector('.kf-pair').innerHTML = ['iphone','koco'].map(view => `
      <figure data-mode="${view}"><img loading="lazy" decoding="async" data-src="${directory}${rolls[index]}-${view}.webp" alt=""><figcaption></figcaption></figure>`).join('');
    window.translateFilm();
    shelf.querySelectorAll('button').forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
    setMode('koco');
  }
  function setMode(mode) {
    detail.dataset.view = mode;
    switchGroup.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view === mode)));
  }
  shelf.addEventListener('click', event => {
    const button = event.target.closest('[data-roll]');
    if (!button) return;
    selectRoll(Number(button.dataset.roll));
    window.showScene(4);
  });
  switchGroup.addEventListener('click',event => {
    const button = event.target.closest('[data-view]');
    if (button) setMode(button.dataset.view);
  });
  selectRoll(0);
  window.showFilmShelf(false);
})();
