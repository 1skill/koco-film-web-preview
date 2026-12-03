(() => {
  const root = document.getElementById('community');
  if (!root) return;

  const frames = [
    ['lead', '骑过街角', '骑车的人经过粉色和浅蓝色的街屋'],
    ['crossing', '雨中的斑马线', '红伞穿过雨后发亮的斑马线'],
    ['blue-stairs', '拾级而上', '蓝色台阶和墙上的花盆'],
    ['bus-stop', '同一站', '站台上等车的乘客'],
    ['night-window', '经过那扇窗', '入夜后仍亮着灯的临街餐馆'],
    ['red-car', '停靠', '红色轿车停在金黄色的墙前'],
    ['narrow-street', '向巷子深处', '午后树影下的安静小巷']
  ];

  root.setAttribute('aria-labelledby', 'community-title');
  root.innerHTML = `
    <div class="kw-wrap">
      <header class="kw-intro">
        <p class="kw-topic">社区主题 <span>／</span> 路过</p>
        <h2 id="community-title">同一主题，<br>世界各地的视角。</h2>
      </header>
      <div class="kw-wall">${frames.map(([id, title, alt]) => `
        <figure class="kw-frame kw-${id}">
          <img loading="lazy" decoding="async" src="assets/community/${id}.jpg" width="1320" height="880" alt="${alt}">
          <figcaption>${title}</figcaption>
        </figure>`).join('')}
      </div>
      <p class="kw-credit">主题墙预览 · 图片选自 Koco 内置胶卷样片</p>
    </div>`;

  root.querySelector('.kw-intro').insertAdjacentHTML('beforeend','<button class="download" data-download>下载 Koco Film</button>');
})();