// Заполните реальные идентификаторы после создания счётчиков.
const measurementId = '';
const metrikaId = 0;
const contactPage = /\/(contacts(?:\/index\.html|\/|\.html))$/.test(location.pathname);
const events = JSON.parse(sessionStorage.getItem('zernoAnalytics') || '[]');
function track(name) {
  events.push({event:name, page:location.pathname, at:new Date().toISOString(),
    source:document.referrer && new URL(document.referrer).origin !== location.origin
      ? document.referrer : (events[0]?.source || 'Direct')});
  sessionStorage.setItem('zernoAnalytics', JSON.stringify(events));
  console.info('[analytics demo]', name, location.pathname);
}
track('page_view');
if (contactPage) track('contacts_visit');
// Внешние счётчики включаются только после согласия пользователя на аналитику.
if (localStorage.getItem('analyticsConsent') === 'yes') {
  if (/^G-[A-Z0-9]+$/.test(measurementId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){dataLayer.push(arguments);};
    gtag('js', new Date());
    gtag('config', measurementId);
    if (contactPage) gtag('event','contacts_visit');
  }
  if (Number.isInteger(metrikaId) && metrikaId > 0) {
    window.ym = window.ym || function(){(ym.a=ym.a||[]).push(arguments);};
    ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.append(script);
    ym(metrikaId,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true});
    if (contactPage) ym(metrikaId,'reachGoal','contacts_visit');
  }
}
