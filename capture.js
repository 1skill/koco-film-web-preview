(() => {
  const root = document.querySelector('#capture');
  if (!root) return;
  root.innerHTML = `
    <div class="kc-bg kc-bg-eye" aria-hidden="true"></div><div class="kc-bg kc-bg-low" aria-hidden="true"></div><div class="kc-shade" aria-hidden="true"></div>
    <div class="kc-product">
      <div class="kc-visual">
        <div class="kc-duo" role="img" data-label="duo0">
          <div class="kc-lid"><div class="kc-exterior"><div class="kc-photo kc-eye-window"></div></div></div>
          <div class="kc-deck"><div class="kc-deck-screen"><div class="kc-photo kc-low-window"></div></div></div>
        </div>
        <div class="kc-iphone" role="img" data-label="phoneAlt"><div class="kc-iphone-screen"><div class="kc-photo kc-phone-window"></div></div></div>
      </div>
    </div>`;
  const toggle = document.querySelector('.kc-device-switch');
  const duo = root.querySelector('.kc-duo');
  const phone = root.querySelector('.kc-iphone');
  let normal = false;
  let currentStage = -1;
  function setDevice() {
    root.classList.toggle('kc-normal', normal);
    toggle.setAttribute('aria-pressed', String(normal));
    duo.setAttribute('aria-hidden', String(normal));
    phone.setAttribute('aria-hidden', String(!normal));
    toggle.textContent = t(normal ? 'backDuo' : 'normal');
    const stage = Math.max(0,currentStage);
    document.querySelector('#mode').textContent = t((normal ? 'phone' : 'mode') + stage);
    document.querySelector('#headline').innerHTML = t(normal && stage ? 'lowTitle' : 'hero' + stage);
    for (const [index,id] of ['camera','waist'].entries()) {
      const marker = document.querySelector('.track [data-label="' + id + '"]');
      if (marker) marker.setAttribute('aria-label',t(normal ? 'phone' + index : id));
    }
    if (['camera','waist'].includes(document.body.dataset.scene)) {
      document.querySelector('#sceneName').textContent = t(normal ? 'phone' + stage : document.body.dataset.scene);
    }
  }
  toggle.addEventListener('click', () => { normal = !normal; setDevice(); });
  window.kocoCapture = function(stage) {
    currentStage = stage;
    root.classList.toggle('kc-waist', Boolean(stage));
    duo.dataset.label = 'duo' + stage;
    duo.setAttribute('aria-label', t(duo.dataset.label));
    setDevice();
  };
  window.kocoCapture(0);
})();
