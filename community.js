(() => {
  const root = document.getElementById('panel-community');
  if (!root) return;

  const frames = ['lead','crossing','blue-stairs','bus-stop','night-window','red-car','narrow-street'];

  root.setAttribute('aria-labelledby', 'community-title');
  root.innerHTML = `
    <div class="kw-wrap">
      <header class="kw-intro">
        <p class="kw-topic" data-text="topic"></p>
        <h2 id="community-title" data-text="wallHeading"></h2><p class="kw-rules"><span data-text="communityCheck"></span><span data-text="communityReview"></span></p>
      </header>
      <div class="kw-wall">${frames.map((id, i) => `
        <figure class="kw-frame kw-${id}">
          <img loading="lazy" decoding="async" data-src="${id === 'red-car' ? 'assets/capture/street-eye.jpg' : 'assets/community/' + id + '.jpg'}" width="1320" height="880" data-alt="alt${i}">
          <figcaption data-text="frame${i}"></figcaption>
        </figure>`).join('')}
      </div>
      <p class="kw-credit" data-text="credit"></p>
    </div>`;

  root.querySelector('.kw-intro').insertAdjacentHTML('beforeend','<button class="download" data-download data-text="download"></button>');
})();