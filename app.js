(() => {
  'use strict';
  const site = window.LK,
    $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  // The offline preview resolves the same media keys as the editable site.
  const asset = (path) => window.LK_ASSETS?.[path] || path;
  let lang = 0;
  try {
    lang = localStorage.getItem('lk-language') === 'ml' ? 1 : 0;
  } catch {}
  let heroView = 0,
    galleryView = 0,
    drawingChoice = 0,
    stage = 0,
    progress = 0,
    target = 0,
    draw = null,
    frame = 0,
    loaded = false,
    heldAt = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const positions = [0, 0.48, 1];
  const stages = [
    ['Plan', 'പ്ലാൻ'],
    ['Structure', 'ഘടന'],
    ['Finished home', 'പൂർത്തിയായ വീട്'],
  ];
  const captions = [
    ['Floor plan & veranda steps', 'ഫ്ലോർ പ്ലാനും വരാന്തപ്പടികളും'],
    ['Walls, openings & sit-out', 'ഭിത്തികളും വാതിലുകളും വരാന്തയും'],
    ['Roof, finishes & shaded veranda', 'മേൽക്കൂരയും ഫിനിഷിങ്ങും വരാന്തയും'],
  ];
  const content = (en, ml) => (lang ? ml : en),
    pick = (pair) => pair[lang],
    str = (s) => s.split('|')[lang];
  const node = (tag, txt, cls) => {
    const el = document.createElement(tag);
    if (txt !== undefined) el.textContent = txt;
    if (cls) el.className = cls;
    return el;
  };
  const button = (label, action) => {
    const b = node('button', label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  };
  const anchor = (label, url) => {
    const a = node('a', label);
    a.href = url;
    return a;
  };
  function controls(host, items, current, action) {
    host.replaceChildren(
      ...items.map((title, i) => {
        const b = button(title, () => action(i));
        b.setAttribute('aria-pressed', String(i === current));
        return b;
      }),
    );
  }
  function pressed(host, index) {
    Array.from(host.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  }
  function hero(i) {
    heroView = i;
    const item = site.media[i],
      p = $('#hero-picture');
    p.querySelector('source').srcset = asset(item.portrait || item.image);
    const img = p.querySelector('img');
    img.src = asset(item.image);
    img.alt = pick(item.alt);
    $('#hero-caption').textContent = pick(item.name);
    pressed($('#hero-tabs'), i);
  }
  function gallery(i) {
    galleryView = i;
    const item = site.media[i],
      img = $('#gallery-image');
    img.src = asset(item.image);
    img.alt = pick(item.alt);
    $('#gallery-name').textContent = pick(item.name);
    $('#gallery-text').textContent = pick(item.text);
    pressed($('#gallery-controls'), i);
  }
  function projects() {
    const grid = $('#project-grid');
    grid.replaceChildren();
    for (const i of [1, 2]) {
      const item = site.media[i],
        fig = node('figure'),
        b = button('', () => {
          gallery(i);
          $('#gallery').showModal();
        });
      b.className = 'project-open';
      b.setAttribute('aria-label', content('Explore ', 'കാണൂ: ') + pick(item.name));
      const photo = node('div', undefined, 'project-photo'),
        img = node('img');
      img.loading = 'lazy';
      img.src = asset(item.image);
      img.alt = pick(item.alt);
      photo.append(img);
      const title = node('figcaption');
      title.append(
        node('h3', pick(item.name)),
        node('span', content('Design concept', 'ഡിസൈൻ മാതൃക'), 'concept'),
      );
      b.append(photo);
      fig.append(b, title);
      grid.append(fig);
    }
    controls(
      $('#gallery-controls'),
      site.media.map((m) => pick(m.short)),
      galleryView,
      gallery,
    );
    if ($('#gallery').open) gallery(galleryView);
  }
  function services() {
    const list = $('#service-list'),
      open = list.childElementCount
        ? new Set(Array.from(list.querySelectorAll('details[open]'), (d) => d.id))
        : new Set(['service-plan']);
    list.replaceChildren();
    for (const item of site.services) {
      const d = node('details', undefined, 'service-entry');
      d.id = 'service-' + item.id;
      d.open = open.has(d.id);
      const sum = node('summary', pick(item.name));
      sum.append(node('span', undefined, 'toggle-icon'));
      const body = node('div', undefined, 'service-body');
      body.append(node('p', pick(item.body)));
      if (item.id === 'plan') {
        const opts = node('div', undefined, 'drawing-options'),
          panel = node('div');
        opts.setAttribute('role', 'group');
        opts.setAttribute('aria-label', content('Drawing type', 'ഡ്രോയിങ് തരം'));
        function select(i) {
          drawingChoice = i;
          pressed(opts, i);
          panel.replaceChildren();
          if (!i)
            panel.append(
              node(
                'p',
                content(
                  'A 2D drawing shows the room layout and how each space connects to the next.',
                  'മുറികളുടെ ക്രമീകരണവും ഓരോ ഇടവും തമ്മിൽ എങ്ങനെ ബന്ധപ്പെടുന്നു എന്നതും 2D ഡ്രോയിങ്ങിൽ കാണാം.',
                ),
              ),
            );
          else {
            const ol = node('ol', undefined, 'drawing-list');
            site.drawingItems.forEach((t) => ol.append(node('li', pick(t))));
            panel.append(ol);
          }
        }
        controls(
          opts,
          [content('2D Drawing', '2D ഡ്രോയിങ്'), content('3D Drawing', '3D ഡ്രോയിങ്')],
          drawingChoice,
          select,
        );
        select(drawingChoice);
        body.append(opts, panel);
      }
      d.append(sum, body);
      list.append(d);
    }
  }
  function contacts() {
    const box = $('#contact-links');
    box.replaceChildren(
      ...site.phones.map((p) => anchor(p[0], 'tel:' + p[1])),
      anchor(site.email, 'mailto:' + site.email),
    );
    if (/^\d{8,15}$/.test(site.whatsapp.replace(/\D/g, ''))) {
      const w = anchor(
        content('Message on WhatsApp', 'വാട്ട്‌സ്ആപ്പിൽ സന്ദേശം അയയ്ക്കൂ'),
        'https://wa.me/' + site.whatsapp.replace(/\D/g, ''),
      );
      box.append(w);
    }
    const o = site.offer,
      locale = lang ? 'ml' : 'en';
    $('#offer').hidden = !(o.enabled && o.scope[locale]);
    $('#offer').textContent = o[locale] + ' · ' + o.scope[locale];
    const s = $('#interest'),
      chosen = s.value;
    s.replaceChildren();
    s.append(
      new Option(content('Choose a service', 'സേവനം തിരഞ്ഞെടുക്കൂ'), ''),
      new Option(content('General enquiry', 'പൊതുവായ അന്വേഷണം'), 'general'),
    );
    site.services.forEach((item) => s.append(new Option(pick(item.name), item.id)));
    s.value = chosen;
    $$('.instagram').forEach((a) => (a.href = site.instagram));
  }
  function stageUI(i) {
    stage = i;
    pressed($('#stage-tabs'), i);
    $('#stage-caption').textContent = pick(captions[i]);
    const still = $('#still');
    still.src = asset('assets/images/stage-' + i + '.webp');
    still.alt = pick(captions[i]);
    $('#model').dataset.stage = String(i);
  }
  function paint(value) {
    const i = value < 0.245 ? 0 : value < 0.74 ? 1 : 2;
    if (i !== stage) stageUI(i);
    $('#plan-labels').hidden = draw ? value > 0.07 : i !== 0;
    if (draw) draw(value);
  }
  function animate() {
    frame = 0;
    progress += 0.17 * (target - progress);
    if (Math.abs(progress - target) < 0.002) progress = target;
    paint(progress);
    if (progress !== target) frame = requestAnimationFrame(animate);
  }
  function setProgress(value, snap = false) {
    target = Math.min(1, Math.max(0, value));
    if (snap || !draw || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      progress = target;
      paint(progress);
    } else if (!frame) frame = requestAnimationFrame(animate);
  }
  function chooseStage(i) {
    heldAt = window.scrollY;
    setProgress(positions[i], true);
    stageUI(i);
  }
  function fromScroll() {
    if (reduced.matches) return;
    if (heldAt !== null) {
      if (Math.abs(window.scrollY - heldAt) < 8) return;
      heldAt = null;
    }
    const sec = $('#design'),
      r = sec.getBoundingClientRect(),
      pin = $('.sequence-pin'),
      distance = sec.offsetHeight - pin.offsetHeight;
    if (distance < 20 || r.bottom < 0 || r.top > window.innerHeight) return;
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    setProgress((top - r.top) / distance);
  }
  function fallback() {
    draw = null;
    $('.draft-board').classList.remove('live');
    $('#model').dataset.renderer = 'still';
  }
  function initModel() {
    if (reduced.matches) {
      fallback();
      return;
    }
    try {
      draw = window.LKHouse.renderer($('#model'), fallback);
      draw(progress);
      $('.draft-board').classList.add('live');
      $('#model').dataset.renderer = 'webgl';
    } catch {
      fallback();
    }
  }
  function loadModel() {
    if (reduced.matches) {
      fallback();
      return;
    }
    if (loaded) return;
    loaded = true;
    if (window.LKHouse) {
      initModel();
      return;
    }
    const s = node('script');
    if (window.LK_MODEL_SOURCE) {
      s.textContent = window.LK_MODEL_SOURCE;
      document.head.append(s);
      initModel();
    } else {
      s.src = 'house.js';
      s.onload = initModel;
      s.onerror = fallback;
      document.head.append(s);
    }
  }
  function menu(open) {
    $('#mobile-nav').hidden = !open;
    const b = $('.menu-toggle');
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute(
      'aria-label',
      open ? content('Close menu', 'മെനു അടയ്ക്കൂ') : content('Open menu', 'മെനു തുറക്കൂ'),
    );
  }
  function renderLanguage() {
    document.documentElement.lang = lang ? 'ml' : 'en';
    document.title = content(
      'LK Designers & Developers | Home Design & Construction in Kerala',
      'എൽകെ ഡിസൈനേഴ്സ് & ഡെവലപ്പേഴ്സ് | കേരളത്തിലെ വീട് നിർമാണവും ഡിസൈനും',
    );
    document.querySelector('meta[name=description]').content = content(
      'Plan, build and finish your home in Kerala with LK Designers & Developers. Explore design, construction, permits and interiors.',
      'കേരളമെങ്ങും വീടിന്റെ പ്ലാൻ, നിർമാണം, പെർമിറ്റ് രേഖകൾ, ഇന്റീരിയർ ജോലികൾ എന്നിവയ്ക്ക് എൽകെ ഡിസൈനേഴ്സ് & ഡെവലപ്പേഴ്സ്.',
    );
    $$('[data-i]').forEach((el) => (el.textContent = str(el.dataset.i)));
    $$('[data-aria]').forEach((el) => el.setAttribute('aria-label', str(el.dataset.aria)));
    $$('[data-placeholder]').forEach((el) => (el.placeholder = str(el.dataset.placeholder)));
    $('#hero-title').replaceChildren();
    if (lang) $('#hero-title').textContent = 'ആദ്യ വരയിൽ നിന്ന് വീടിന്റെ താക്കോൽ കൈയിൽ കിട്ടും വരെ.';
    else {
      const h = $('#hero-title');
      h.append(
        node('span', 'Your home, from'),
        document.createTextNode(' '),
        node('span', 'the first line to'),
        document.createTextNode(' '),
        node('em', 'the final key.'),
      );
    }
    const l = $('#language');
    l.textContent = content('മലയാളം', 'English');
    l.setAttribute('lang', lang ? 'en' : 'ml');
    l.setAttribute('aria-label', content('Switch to Malayalam', 'Switch to English'));
    controls(
      $('#hero-tabs'),
      site.media.map((m) => pick(m.short)),
      heroView,
      hero,
    );
    hero(heroView);
    controls($('#stage-tabs'), stages.map(pick), stage, chooseStage);
    stageUI(stage);
    projects();
    services();
    contacts();
    const process = $('#process-list');
    process.replaceChildren(
      ...site.steps.map((s) => {
        const div = node('div');
        div.append(node('strong', s[lang]), node('p', s[2 + lang]));
        return div;
      }),
    );
    $('#status').textContent = '';
    $('#manual-copy').hidden = true;
    $$('#enquiry [required]').forEach((el) => el.setCustomValidity(''));
    menu(false);
    const b = $('.brand img');
    b.src = asset(site.logo);
  }
  $('#language').onclick = () => {
    const sec = Array.from(document.querySelectorAll('main>section')).find(
      (s) => s.getBoundingClientRect().bottom > innerHeight * 0.33,
    );
    const oldTop = sec?.getBoundingClientRect().top || 0;
    lang = 1 - lang;
    try {
      localStorage.setItem('lk-language', lang ? 'ml' : 'en');
    } catch {}
    renderLanguage();
    if (sec && window.scrollY > 80)
      window.scrollBy({ top: sec.getBoundingClientRect().top - oldTop, behavior: 'instant' });
    if (draw) draw(progress);
  };
  $('.menu-toggle').onclick = () => menu($('#mobile-nav').hidden);
  $('#mobile-nav').onclick = (e) => {
    if (e.target.closest('a')) menu(false);
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#mobile-nav').hidden) {
      menu(false);
      $('.menu-toggle').focus();
    }
  });
  $('#close-gallery').onclick = () => $('#gallery').close();
  $('#gallery').addEventListener('click', (e) => {
    if (e.target === $('#gallery')) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        e.target.close();
    }
  });
  const form = $('#enquiry'),
    status = $('#status');
  function enquiry() {
    const service = $('#interest').selectedOptions[0].text,
      location = $('#location').value.trim(),
      message = $('#message').value.trim();
    return (
      content('Hello LK Designers & Developers,', 'നമസ്കാരം എൽകെ ഡിസൈനേഴ്സ് & ഡെവലപ്പേഴ്സ്,') +
      '\n\n' +
      content('Service: ', 'സേവനം: ') +
      service +
      '\n' +
      content('Project location: ', 'നിർമാണ സ്ഥലം: ') +
      location +
      '\n\n' +
      message
    );
  }
  function valid() {
    $$('#enquiry [required]').forEach((el) =>
      el.setCustomValidity(
        el.value.trim() ? '' : content('Please complete this field.', 'ദയവായി ഈ വിവരം നൽകൂ.'),
      ),
    );
    return form.reportValidity();
  }
  form.noValidate = true;
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity?.('');
    status.textContent = '';
    $('#manual-copy').hidden = true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valid()) return;
    const body = enquiry(),
      subject = content('Home project enquiry', 'വീട് നിർമാണ അന്വേഷണം') + ' · ' + $('#location').value.trim();
    const link = anchor(
      '',
      'mailto:' +
        site.email +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body),
    );
    link.click();
    status.textContent = content(
      'Email draft requested. If your mail app did not open, copy your enquiry below.',
      'ഇമെയിൽ ഡ്രാഫ്റ്റ് തുറക്കാൻ ആവശ്യപ്പെട്ടു. മെയിൽ ആപ്പ് തുറന്നില്ലെങ്കിൽ സന്ദേശം പകർത്താം.',
    );
  });
  $('#copy').onclick = async () => {
    if (!valid()) return;
    const text = enquiry();
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {}
    if (!ok) {
      const area = $('#manual-copy');
      area.hidden = false;
      area.value = text;
      area.focus();
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      area.hidden = ok;
    }
    status.textContent = ok
      ? content(
          'Enquiry copied. You can paste it into your email.',
          'സന്ദേശം പകർത്തി. ഇമെയിലിൽ പേസ്റ്റ് ചെയ്യാം.',
        )
      : content('Select and copy the enquiry text below.', 'താഴെയുള്ള സന്ദേശം തിരഞ്ഞെടുത്ത് പകർത്തൂ.');
  };
  renderLanguage();
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadModel();
          if (loaded) obs.disconnect();
        }
      },
      { rootMargin: '220px' },
    );
    obs.observe($('#design'));
  } else loadModel();
  let queued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          fromScroll();
        });
      }
    },
    { passive: true },
  );
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      fallback();
    } else if (window.LKHouse) initModel();
    else loadModel();
  });
  new ResizeObserver(() => {
    if (draw) draw(progress);
  }).observe($('.draft-board'));
  fromScroll();
})();
