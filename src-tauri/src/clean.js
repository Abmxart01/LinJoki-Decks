(() => {
  window.open = () => null;
  let css = 'ins.adsbygoogle,[id^="google_ads"],[id^="div-gpt-ad"],iframe[src*="doubleclick"],iframe[src*="googlesyndication"],[class*="ad-slot"],[class*="ad-container"],[class*="cookie-banner"],[class*="cookie-consent"],.fc-consent-root,video[autoplay]{display:none!important}';
  if (CLEAN) css += 'body>header,body>footer,aside{display:none!important}';
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  });
  document.addEventListener('play', e => { if (e.target.autoplay) e.target.pause(); }, true);
})();
