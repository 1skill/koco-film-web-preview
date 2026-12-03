(() => {
  const root = document.getElementById('panel-community');
  const rows = [
    ['cup','door','umbrella','boats','bench','laundromat'],
    ['bicycle','tiles','seawall','tram','pool','hydrangea']
  ];
  root.setAttribute('aria-labelledby', 'community-title');
  const frame = (id, index) => {
    const [w,h] = index % 2 ? [1400,934] : [934,1400];
    return `<img width="${w}" height="${h}" style="--ratio:${w}/${h}"
      decoding="async" data-src="assets/community/blue/${id}.jpg" data-alt="blue_${id}" id="wall-${id}">`;
  };
  root.innerHTML = `
    <div class="kw-wall">${rows.map(row => `<div class="kw-row">${row.map(frame).join('')}</div>`).join('')}</div>
    <header class="kw-intro">
      <p class="kw-topic" data-text="topic"></p>
      <h2 id="community-title" data-text="wallHeading"></h2>
      <p class="kw-rules"><span data-text="communityCheck"></span><span data-text="communityReview"></span></p>
      <button class="download" data-download data-text="download"></button>
    </header>
    <p class="kw-credit" data-text="credit"></p>`;
})();
