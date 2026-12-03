(() => {
  const root = document.querySelector('#capture');
  if (!root) return;
  root.innerHTML = `
    <div class="kc-bg kc-bg-eye" aria-hidden="true"></div><div class="kc-bg kc-bg-low" aria-hidden="true"></div><div class="kc-shade" aria-hidden="true"></div>
    <div class="kc-product">
      <div class="kc-visual">
        <div class="kc-duo" role="img" aria-label="Duo 横向外屏，取景器中是一辆停在黄墙前的红色轿车">
          <div class="kc-lid"><div class="kc-exterior"><div class="kc-photo kc-eye-window"></div></div></div>
          <div class="kc-deck"><div class="kc-deck-screen"><div class="kc-photo kc-low-window"></div></div></div>
        </div>
        <div class="kc-iphone" role="img" aria-label="普通 iPhone 竖屏 Koco 取景界面"><div class="kc-iphone-screen"><div class="kc-photo kc-phone-window"></div></div></div>
      </div>
      <button class="kc-device-switch" type="button" aria-pressed="false"><span aria-hidden="true" class="kc-phone-icon"></span><span class="kc-switch-label">普通 iPhone 也能拍</span><span aria-hidden="true" class="kc-switch-icon">⇄</span></button>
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
    root.querySelector('.kc-switch-label').textContent = normal ? '切回 Duo 外屏取景' : '普通 iPhone 也能拍';
  }
  toggle.addEventListener('click', () => { normal = !normal; setDevice(); });
  window.kocoCapture = function(stage) {
    if (stage === currentStage) return;
    currentStage = stage;
    const low = stage === 1;
    root.classList.toggle('kc-waist', low);
    duo.setAttribute('aria-label', low ? 'Duo 半折腰平取景，黑猫和前轮进入近景' : 'Duo 横向外屏，红色轿车停在黄墙前');
  };
  setDevice();
  window.kocoCapture(0);
})();
