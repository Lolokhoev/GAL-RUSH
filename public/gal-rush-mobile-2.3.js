(() => {
'use strict';

const readPrefs = () => {
  try {
    const value = JSON.parse(localStorage.getItem('galrush_expansion_prefs_v1') || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
};

const patterns = {
  move: [9],
  wall: [16, 28, 16],
  invalid: [22]
};

function feedback(kind = 'move') {
  if (readPrefs().vibration === false) return false;
  if (!('vibrate' in navigator)) return false;
  try {
    return navigator.vibrate(patterns[kind] || patterns.move);
  } catch {
    return false;
  }
}

const style = document.createElement('style');
style.id = 'gr-mobile-2-3-style';
style.textContent = `
html,body{overscroll-behavior-y:none;-webkit-tap-highlight-color:transparent}
canvas{touch-action:none!important;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#boardWrap,.board-wrap{touch-action:none;overscroll-behavior:contain}
@media(max-width:700px){
  html,body{width:100%;min-height:100%;overflow-x:hidden}
  body{padding-bottom:env(safe-area-inset-bottom)}
  .app{width:100%!important;min-height:100dvh;box-sizing:border-box;padding-bottom:max(8px,env(safe-area-inset-bottom))!important}
  #boardWrap,.board-wrap{width:100%;max-width:100%;margin-inline:auto;touch-action:none}
  canvas{max-width:100%;height:auto;touch-action:none!important}
  button,.action,.mini-btn,.icon-btn{touch-action:manipulation}
}
`;
document.head.appendChild(style);

window.GALRUSH_MOBILE = Object.freeze({
  feedback,
  get vibrationEnabled() { return readPrefs().vibration !== false; }
});

if (window.Capacitor?.isNativePlatform?.() && screen.orientation?.lock) {
  screen.orientation.lock('portrait').catch(() => {});
}
})();
