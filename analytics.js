(function () {
  'use strict';

  const measurementId = 'G-X0Z62WYH9E';
  const metrikaId = 115249481;
  const consentKey = 'zernoAnalyticsConsentV1';
  const logKey = 'zernoAnalytics';
  const contactPage = /\/contacts(?:\/index\.html|\/|\.html)?$/.test(location.pathname);
  let analyticsStarted = false;

  function readConsent() {
    try {
      return localStorage.getItem(consentKey) || sessionStorage.getItem(consentKey);
    } catch (_) {
      try { return sessionStorage.getItem(consentKey); } catch (_) { return null; }
    }
  }

  function writeConsent(value) {
    try { localStorage.setItem(consentKey, value); } catch (_) {}
    try { sessionStorage.setItem(consentKey, value); } catch (_) {}
  }

  function logEvent(name) {
    try {
      const events = JSON.parse(sessionStorage.getItem(logKey) || '[]');
      const referrer = document.referrer;
      const source = referrer && new URL(referrer).origin !== location.origin
        ? referrer : (events[0]?.source || 'Direct');
      events.push({ event: name, page: location.pathname, at: new Date().toISOString(), source: source });
      sessionStorage.setItem(logKey, JSON.stringify(events));
    } catch (_) {}
  }

  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  function startAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;
    logEvent('page_view');
    if (contactPage) logEvent('contacts_visit');

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window['ga-disable-' + measurementId] = false;
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + measurementId);

    window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
    window.ym(metrikaId, 'init', {
      clickmap: false,
      trackLinks: false,
      accurateTrackBounce: true,
      webvisor: false
    });
    loadScript('https://mc.yandex.ru/metrika/tag.js?id=' + metrikaId);
    // В GA4 ключевое событие contacts_visit и цель Метрики
    // определяются по URL посещённой страницы в настройках счётчиков.
  }

  // ПР14 — отправляем только имя цели и только после согласия на аналитику.
  function goal(name, done) {
    if (!analyticsStarted || readConsent() !== 'yes' || typeof window.ym !== 'function') {
      if (done) done();
      return;
    }
    logEvent(name);
    window.ym(metrikaId, 'reachGoal', name, {}, function () {
      if (new URLSearchParams(location.search).has('_ym_debug')) console.info('PR14 goal sent: ' + name);
      if (done) done();
    });
  }
  function setupConversion() {
    document.querySelectorAll('[data-pr14-cta]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !analyticsStarted || readConsent() !== 'yes') {
          goal('cta_click'); return;
        }
        event.preventDefault();
        let navigated = false;
        function go() { if (!navigated) { navigated = true; location.assign(link.href); } }
        goal('cta_click', go); setTimeout(go, 700);
      });
    });
    const form = document.querySelector('[data-pr14-form]');
    if (form) form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) return;
      document.getElementById('visit-result').textContent = 'Выбор подтверждён. Это учебная демонстрация, бронирование не создано.';
      goal('form_submit');
    });
  }
  function setup() {
    setupConversion();
    const style = document.createElement('style');
    style.textContent = `
      #zerno-consent {position:fixed;left:16px;right:16px;bottom:16px;
        z-index:99999;max-width:620px;margin:0 auto;background:#fffaf2;color:#29241e;
        border:1px solid #d5c3a9;box-shadow:0 6px 26px #0003;border-radius:14px;
        padding:18px;font:15px/1.5 system-ui,sans-serif;box-sizing:border-box}
      #zerno-consent[hidden],#zerno-consent-settings[hidden]{display:none!important}
      #zerno-consent strong{font-size:17px}
      #zerno-consent p{margin:8px 0 14px}
      #zerno-consent .zerno-consent-actions{display:flex;flex-wrap:wrap;gap:8px}
      #zerno-consent button,#zerno-consent-settings{font:inherit;cursor:pointer;
        border-radius:8px;border:1px solid #78583e;padding:9px 13px;background:#fffaf2;color:#29241e}
      #zerno-consent button:first-child{background:#78583e;color:white}
      #zerno-consent-settings{position:fixed;right:12px;bottom:12px;z-index:99998;
        font-size:12px;box-shadow:0 2px 8px #0002}
      #zerno-consent button:focus-visible,#zerno-consent-settings:focus-visible{outline:2px solid #99754c;outline-offset:3px}
    `;
    document.head.appendChild(style);

    const banner = document.createElement('section');
    banner.id = 'zerno-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-labelledby', 'zerno-consent-title');

    const title = document.createElement('strong');
    title.id = 'zerno-consent-title';
    title.textContent = 'Аналитика сайта';
    const explanation = document.createElement('p');
    explanation.textContent = 'Google Analytics и Яндекс.Метрика собирают сведения о посещениях и взаимодействиях с сайтом и могут использовать cookies. Разрешить сбор статистики? Вы можете изменить выбор в любое время.';
    const actions = document.createElement('div');
    actions.className = 'zerno-consent-actions';

    function button(text) {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = text;
      return el;
    }
    const allow = button('Разрешить аналитику');
    const refuse = button('Отказаться');
    const settings = button('Настройки аналитики');
    settings.id = 'zerno-consent-settings';
    settings.setAttribute('aria-controls', banner.id);

    function show(showBanner) {
      banner.hidden = !showBanner;
      settings.hidden = showBanner;
      settings.setAttribute('aria-expanded', String(showBanner));
    }

    allow.addEventListener('click', function () {
      writeConsent('yes');
      startAnalytics();
      show(false);
      settings.focus();
    });
    refuse.addEventListener('click', function () {
      writeConsent('no');
      try { sessionStorage.removeItem(logKey); } catch (_) {}
      if (analyticsStarted) {
        window['ga-disable-' + measurementId] = true;
        if (typeof window.gtag === 'function') window.gtag('consent', 'update', {
          analytics_storage: 'denied', ad_storage: 'denied',
          ad_user_data: 'denied', ad_personalization: 'denied'
        });
        if (typeof window.ym === 'function') window.ym(metrikaId, 'destruct');
        location.reload();
        return;
      }
      show(false);
      settings.focus();
    });
    settings.addEventListener('click', function () {
      show(true);
      allow.focus();
    });

    actions.append(allow, refuse);
    banner.append(title, explanation, actions);
    document.body.append(banner, settings);

    const consent = readConsent();
    if (consent === 'yes') startAnalytics();
    show(consent !== 'yes' && consent !== 'no');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup, { once: true });
  } else {
    setup();
  }
})();
