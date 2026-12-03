(() => {
  const mount = document.getElementById('films');
  if (!mount) return;
  const directory = 'assets/films/';
  const rolls = [
    {id: 'porto400', name: 'Porto 400', text: '一道窗光，让肤色和阴影一起柔和下来。'},
    {id: 'cine500t', name: 'Cine 500T', text: '雨夜的倒影，留住街灯的颜色。'},
    {id: 'ccd', name: 'CCD', text: '直闪照亮面孔，也把鲜明的颜色留在画面里。'},
    {id: 'verdan500', name: 'Verdan 500', text: '看看同一张照片里的绿色和暗部如何变化。'},
    {id: 'push1600', name: 'Push 1600', text: '对照原片，观察高光与阴影的层次。'}
  ];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rollImage = (id, alt = '') => `<img src="${directory}${id}.webp" alt="${alt}" decoding="async">`;
  mount.innerHTML = `
    <section class="kf-reveal" id="film-wall" aria-labelledby="kf-wall-title">
      <div class="kf-pinned">
        <div class="kf-head">
          <span class="kf-label">FILM LIBRARY</span>
          <h2 id="kf-wall-title">今天，装哪一卷？</h2>
        </div>
        <div class="kf-theater">
          <button type="button" class="kf-case" aria-label="打开胶卷仓">
            <span class="kf-cavity"></span>
            <img class="kf-case-roll" src="${directory}porto400.webp" alt="">
            <img class="kf-door" src="${directory}upright_door.webp" alt="">
          </button>
          <div class="kf-shelf" aria-label="选择胶卷查看样片" inert>
            ${rolls.map((r,i)=>`<button class="kf-stock" type="button" data-roll="${i}" aria-label="查看 ${r.name} 样片">${rollImage(r.id)}<span>${r.name}</span></button>`).join('')}
          </div>
        </div>
        <p class="kf-instruction">下滑或轻点，打开胶卷仓</p>
      </div>
    </section>
    <section class="kf-detail" id="film-detail" aria-labelledby="kf-detail-title">
      <div class="kf-detail-head">
        <div><span class="kf-label">FILM STUDY</span><h2 id="kf-detail-title">Porto 400</h2></div>
        <p class="kf-note"></p>
      </div>
      <div class="kf-pair"></div>
      <div class="kf-switch" role="group" aria-label="切换对比图">
        <button type="button" data-view="iphone" aria-pressed="false">原片</button>
        <button type="button" data-view="koco" aria-pressed="true">胶卷效果</button>
      </div>
    </section>
    <section class="kf-access" id="film-access" aria-labelledby="kf-access-title">
      <div class="kf-access-layout">
        <div class="kf-access-copy">
          <span class="kf-label">THE DAILY ROLL</span>
          <h2 id="kf-access-title">下一卷，<br>从这里开始。</h2>
          <dl><dt>每日免费胶卷</dt><dd>打开 Koco，看看今天可以免费拍哪一卷。</dd>
          <dt>打卡兑换</dt><dd>把拍照变成日常，积累打卡进度，兑换新胶卷。</dd>
          <dt>胶卷持续上新</dt><dd>胶卷墙里，陆续遇见新的色彩。</dd></dl>
          <a href="films-info.html">了解胶卷规则</a>
        </div>
        <figure class="kf-print">
          <img class="kf-daily-photo" src="assets/community/lead.jpg" alt="街头骑车人经过一排彩色房屋" loading="lazy">
          <figcaption><span>Golden 200</span><span>彩色负片 · 样片</span></figcaption>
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
    instruction.textContent = open ? '选择一卷，查看成片' : '打开胶卷仓';
  };
  door.onclick = () => window.showScene(3);
  function selectRoll(index) {
    const roll = rolls[index];
    detail.querySelector('h2').textContent = roll.name;
    detail.querySelector('.kf-note').textContent = roll.text;
    detail.querySelector('.kf-pair').innerHTML = ['iphone','koco'].map(view => `
      <figure data-mode="${view}"><img loading="lazy" src="${directory}${roll.id}-${view}.webp" alt="${roll.name} 样片，${view === 'koco' ? '应用胶卷效果' : 'iPhone 原片'}"><figcaption>${view === 'koco' ? roll.name + ' · 胶卷效果' : 'iPhone · 原片'}</figcaption></figure>`).join('');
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
