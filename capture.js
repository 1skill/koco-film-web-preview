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
      <button class="kc-device-switch" type="button" aria-pressed="false"><span aria-hidden="true" class="kc-phone-icon"></span><span class="kc-switch-label" data-text="normal"></span><span aria-hidden="true" class="kc-switch-icon">⇄</span></button>
    </div>`;
  const toggle = root.querySelector('button');
  const duo = root.querySelector('.kc-duo');
  const phone = root.querySelector('.kc-iphone');
  let normal = false;
  let currentStage = -1;
  function setDevice() {
    root.classList.toggle('kc-normal', normal);
    toggle.setAttribute('aria-pressed', String(normal));
    duo.setAttribute('aria-hidden', String(normal));
    phone.setAttribute('aria-hidden', String(!normal));
    const label = root.querySelector('.kc-switch-label');
    label.dataset.text = normal ? 'backDuo' : 'normal';
    label.textContent = t(label.dataset.text);
  }
  toggle.addEventListener('click', () => { normal = !normal; setDevice(); });
  window.kocoCapture = function(stage) {
    if (stage === currentStage) return;
    currentStage = stage;
    const low = stage === 1;
    root.classList.toggle('kc-waist', low);
    duo.dataset.label = low ? 'duo1' : 'duo0';
    duo.setAttribute('aria-label', t(duo.dataset.label));
  };
  setDevice();
  window.kocoCapture(0);
})();
