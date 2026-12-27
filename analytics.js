// Public GA4 web stream ID for the three tendeu courses. An empty ID disables collection.
(() => {
  'use strict';
  const measurementId = '';
  const courses = {
    '/tendeu/': 'Дифференциалдық теңдеулер',
    '/tendeu/komplekstik-taldau/': 'Комплекстік талдау',
    '/tendeu/olimpiada/': 'Олимпиадалық есептер'
  };
  const path = location.pathname.replace(/index\.html$/, '');
  const course = courses[path];
  if (location.origin !== 'https://waezsxrdcfvgbh05.github.io' ||
      !course || !/^G-[A-Z0-9]{6,14}$/.test(measurementId)) return;

  const key = 'tendeu.ga4.consent.v1';
  const disable = 'ga-disable-' + measurementId;
  let enabled = false;
  let started = false;
  let previous = '';

  // The course uses hash navigation. Only allow known screens and numeric IDs.
  // Switching solution modes is still a visit to the same problem.
  function screenInfo() {
    const [section, sub, number] = location.hash.slice(1).split('/');
    if (section === 'problems') {
      if (/^([1-9]|[12][0-9]|30)$/.test(number)) {
        const level = Number(number) > 15 ? 2 : 1;
        return {route: 'problems/' + level + '/' + number, label: '№' + number + ' есеп', problem: Number(number)};
      }
      const level = sub === '2' ? 2 : 1;
      return {route: 'problems/' + level, label: 'Есептер · ' + level + '-деңгей'};
    }
    if (section === 'topic' && /^([1-9]|1[0-5])$/.test(sub))
      return {route: 'topic/' + sub, label: 'Теория · №' + sub};
    if (section === 'practice') return {route: 'practice', label: 'Жаттығу'};
    if (section === 'exam') return {route: 'exam', label: 'Емтихан'};
    if (section === 'results') return {route: 'results', label: 'Нәтиже'};
    return {route: 'home', label: 'Басты бет'};
  }

  function gtag() { window.dataLayer.push(arguments); }

  function trackScreen() {
    if (!enabled || document.visibilityState !== 'visible') return;
    const screen = screenInfo();
    const url = location.origin + path + '#' + screen.route;
    if (previous === url) return;
    const fields = {
      page_title: course + ' · ' + screen.label,
      page_location: url,
      page_referrer: previous,
      content_group: course
    };
    previous = url;
    if (!started) {
      started = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = gtag;
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      gtag('js', new Date());
      gtag('config', measurementId, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_domain: 'none', cookie_path: '/tendeu/', cookie_prefix: 'tendeu',
        cookie_flags: 'SameSite=Lax;Secure', cookie_expires: 15552000
      });
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
      document.head.appendChild(script);
    }
    gtag('set', fields);
    gtag('event', 'page_view', {...fields, send_to: measurementId});
    if (screen.problem) {
      gtag('event', 'problem_open', {
        ...fields, send_to: measurementId, problem_number: screen.problem
      });
    }
  }

  function readChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      if (record?.until > Date.now() && typeof record.allow === 'boolean') return record.allow;
    } catch { /* Storage may be disabled by the visitor. */ }
    return null;
  }

  function init() {
    const panel = document.createElement('section');
    panel.className = 'wrap';
    panel.setAttribute('aria-label', 'Сайт статистикасы');
    panel.id = 'stats-choice';
    panel.innerHTML = '<div class="card row" style="margin-top:16px;padding:16px;gap:14px">' +
      '<div style="flex:1 1 360px"><strong>Сайт статистикасы</strong>' +
      '<p class="small" style="margin-top:4px">Келіссең, Google Analytics cookie файлдары арқылы үш сайттағы кіру санын, ашылған есептерді және оқу уақытын өлшейді. Жауаптарың мен бағаларың жіберілмейді. Таңдауыңды беттің төменгі жағынан өзгерте аласың. ' +
      '<a href="https://policies.google.com/technologies/partner-sites?hl=kk" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">Толығырақ</a></p></div>' +
      '<div class="row" style="gap:8px"><button type="button" class="btn sm secondary">Бас тарту</button>' +
      '<button type="button" class="btn sm secondary">Келісемін</button></div></div>';
    const [reject, accept] = panel.querySelectorAll('button');
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'textlink';
    settings.setAttribute('aria-controls', panel.id);
    document.querySelector('main').before(panel);
    document.querySelector('.bottom').appendChild(settings);

    function showChoice(open) {
      panel.hidden = !open;
      settings.setAttribute('aria-expanded', String(open));
    }
    function applyChoice(choice) {
      const wasEnabled = enabled;
      enabled = choice === true;
      window[disable] = !enabled;
      settings.textContent = 'Статистика · ' + (enabled ? 'қосулы' : 'өшірулі');
      showChoice(choice === null);
      if (enabled) {
        if (started && !wasEnabled) gtag('consent', 'update', {analytics_storage: 'granted'});
        trackScreen();
      } else {
        previous = '';
        if (started && wasEnabled) gtag('consent', 'update', {analytics_storage: 'denied'});
        try {
          for (const pair of document.cookie.split(';')) {
            const name = pair.trim().split('=')[0];
            if (/^tendeu_+ga(?:_|$)/.test(name))
              document.cookie = name + '=; Path=/tendeu/; Max-Age=0; Secure; SameSite=Lax';
          }
        } catch { /* Cookies may be blocked by the browser. */ }
      }
    }
    function choose(allow) {
      try {
        localStorage.setItem(key, JSON.stringify({allow, until: Date.now() + 180 * 86400000}));
      } catch { /* The choice still applies to this page. */ }
      applyChoice(allow);
    }
    settings.onclick = () => {
      showChoice(true);
      reject.focus({preventScroll: true});
      panel.scrollIntoView({block: 'center'});
    };
    reject.onclick = () => choose(false);
    accept.onclick = () => choose(true);
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) applyChoice(readChoice());
    });
    window.addEventListener('hashchange', trackScreen);
    document.addEventListener('visibilitychange', trackScreen);
    window.addEventListener('pageshow', e => {
      if (e.persisted) applyChoice(readChoice());
    });
    applyChoice(readChoice());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
