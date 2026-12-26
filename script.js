/* ==========================================================================
   CORE — Site oficial
   JavaScript opcional e leve. Sem bibliotecas, sem requisições externas.
   O conteúdo e todos os links funcionam mesmo com JavaScript desativado.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------- menu mobile */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');

  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });

    // Fecha o menu ao tocar em um link ou fora dele.
    header.querySelectorAll('.nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (event) {
      if (header.classList.contains('is-open') && !header.contains(event.target)) {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('is-open')) {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------- animação de entrada */
  var reveals = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* -------------------------------------------- link ativo no menu */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          var active = link.getAttribute('href') === id;
          link.classList.toggle('is-active', active);
          if (active) { link.setAttribute('aria-current', 'true'); }
          else { link.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px' });

    sections.forEach(function (section) { activeObserver.observe(section); });
  }

  /* -------------------------------- imagens de interface opcionais
     Se o usuário adicionar capturas reais em assets/ (ver assets/README.md),
     elas substituem automaticamente as ilustrações em CSS. */
  document.querySelectorAll('.shot').forEach(function (shot) {
    var img = shot.querySelector('.shot-img');
    if (!img) return;

    function show() { shot.classList.add('has-shot', 'shot-resolved'); }
    function hide() { shot.classList.remove('has-shot'); shot.classList.add('shot-resolved'); }

    if (img.complete) {
      if (img.naturalWidth > 0) { show(); } else { hide(); }
    } else {
      img.addEventListener('load', show);
      img.addEventListener('error', hide);
    }
  });
})();

/* ==========================================================================
   Spotlight do cursor + nav fixo com estado ao rolar
   Efeitos discretos, desativados em telas sensíveis ao toque e com movimento
   reduzido. Nada disso é necessário para o conteúdo ou os links funcionarem.
   ========================================================================== */

(function () {
  'use strict';

  /* Nav fixo: muda de estado depois que a página começa a rolar. */
  var header = document.querySelector('.site-header');
  if (header) {
    var updateHeader = function () {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  var spot = document.querySelector('.cursor-spotlight');
  if (!spot || !window.matchMedia) return;
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var x = window.innerWidth / 2;
  var y = window.innerHeight / 2;
  var targetX = x;
  var targetY = y;
  var frameId = null;

  function place() {
    spot.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
  }

  function animate() {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;
    place();
    if (Math.abs(targetX - x) > 0.4 || Math.abs(targetY - y) > 0.4) {
      frameId = requestAnimationFrame(animate);
    } else {
      frameId = null;
    }
  }

  place();

  window.addEventListener('pointermove', function (event) {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (reduced) {
      x = targetX;
      y = targetY;
      place();
      return;
    }
    if (!frameId) { frameId = requestAnimationFrame(animate); }
  }, { passive: true });
})();

/* ==========================================================================
   Nav que desliza, barra de carregamento e menu que nasce do botão
   ========================================================================== */

(function () {
  'use strict';

  /* Barra de carregamento: desaparece quando a página termina. */
  var bar = document.querySelector('.load-bar');
  var barFill = bar && bar.querySelector('span');
  if (bar && barFill) {
    requestAnimationFrame(function () { barFill.style.width = '55%'; });
    function finish() {
      barFill.style.width = '100%';
      setTimeout(function () { bar.classList.add('done'); }, 420);
    }
    if (document.readyState === 'complete') { finish(); }
    else { window.addEventListener('load', finish, { once: true }); }
    setTimeout(function () { bar.classList.add('done'); }, 2500);
  }

  /* Indicador que desliza entre os links do menu. */
  var nav = document.querySelector('.nav');
  var indicator = document.querySelector('.nav-indicator');
  if (nav && indicator) {
    function moveTo(link) {
      if (!link) return;
      indicator.style.width = link.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
      indicator.classList.add('on');
    }
    function toActive() { moveTo(nav.querySelector('a.is-active') || nav.querySelector('a')); }

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('mouseenter', function () { moveTo(link); });
    });
    nav.addEventListener('mouseleave', toActive);
    nav.addEventListener('focusin', function (event) {
      if (event.target.tagName === 'A') { moveTo(event.target); }
    });
    nav.addEventListener('focusout', toActive);
    window.addEventListener('resize', toActive);

    /* Acompanha a classe is-active aplicada pelo observer de seções. */
    if ('MutationObserver' in window) {
      var observer = new MutationObserver(toActive);
      nav.querySelectorAll('a').forEach(function (link) {
        observer.observe(link, { attributes: true, attributeFilter: ['class'] });
      });
    }
    toActive();
  }

  /* Menu de ações que nasce do botão. */
  var quick = document.querySelector('.quick-menu');
  var quickToggle = quick && quick.querySelector('.quick-toggle');
  if (quick && quickToggle) {
    function setOpen(open) {
      quick.classList.toggle('open', open);
      quickToggle.setAttribute('aria-expanded', String(open));
      quickToggle.setAttribute('aria-label', open ? 'Fechar menu de ações' : 'Abrir menu de ações');
    }
    quickToggle.addEventListener('click', function () { setOpen(!quick.classList.contains('open')); });
    quick.querySelectorAll('.quick-item').forEach(function (item) {
      item.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('click', function (event) {
      if (quick.classList.contains('open') && !quick.contains(event.target)) { setOpen(false); }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && quick.classList.contains('open')) {
        setOpen(false);
        quickToggle.focus();
      }
    });
    var toTop = quick.querySelector('[data-to-top]');
    if (toTop) {
      toTop.addEventListener('click', function () {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }
})();

/* ==========================================================================
   Versão automática
   Consulta o release mais recente de coreenterprise/CORE-Updates. Se falhar
   (sem internet, limite da API etc.), os valores escritos no HTML permanecem.
   ========================================================================== */

(function () {
  'use strict';

  var API = 'https://api.github.com/repos/coreenterprise/CORE-Updates/releases/latest';

  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function dateLong(iso) {
    try {
      return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
    } catch (e) { return iso; }
  }

  function dateShort(iso) {
    try {
      return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
        .format(new Date(iso)).replace('.', '').toUpperCase();
    } catch (e) { return iso; }
  }

  function sizeMB(bytes) {
    return (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB';
  }

  function notesFromMarkdown(body) {
    return String(body || '').split(/\r?\n/)
      .filter(function (line) { return /^\s*-\s+/.test(line); })
      .slice(0, 6)
      .map(function (line) {
        return esc(line.replace(/^\s*-\s+/, '').replace(/\*\*/g, '').replace(/`/g, '').trim());
      });
  }

  function applyVersion(ver, release) {
    document.querySelectorAll('[data-version]').forEach(function (el) {
      switch (el.getAttribute('data-version')) {
        case 'plain':  el.textContent = ver; break;
        case 'v':      el.textContent = 'v' + ver; break;
        case 'label':  el.textContent = 'VERSÃO ESTÁVEL ' + ver; break;
        case 'hero':   el.textContent = 'Baixar CORE ' + ver; break;
        case 'big':    el.innerHTML = ver + ' <small>/ V4</small>'; break;
        case 'side':   el.textContent = 'v' + ver + ' · Windows 11'; break;
        case 'mock':   el.textContent = 'CORE v' + ver; break;
        case 'footer': el.textContent = 'v' + ver + ' · BUILD ESTÁVEL'; break;
      }
    });

    /* Mantém o nome acessível do logo alinhado à versão exibida. */
    var brand = document.querySelector('.brand');
    if (brand) { brand.setAttribute('aria-label', 'CORE v' + ver + ' — início'); }

    var dateEl = document.querySelector('[data-date]');
    if (dateEl && release.published_at) {
      dateEl.textContent = 'Publicada em ' + dateLong(release.published_at);
    }

    var setup = (release.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); })[0];
    var zip = (release.assets || []).filter(function (a) { return /\.zip$/i.test(a.name); })[0];
    var setupLink = setup && setup.browser_download_url;
    var zipLink = zip && zip.browser_download_url;

    if (setupLink) {
      document.querySelectorAll('[data-download="setup"]').forEach(function (a) { a.href = setupLink; });
      var setupSize = document.querySelector('[data-size="setup"]');
      if (setupSize && setup.size) { setupSize.textContent = sizeMB(setup.size); }
    }
    if (zipLink) {
      document.querySelectorAll('[data-download="zip"]').forEach(function (a) { a.href = zipLink; });
      var zipSize = document.querySelector('[data-size="zip"]');
      if (zipSize && zip.size) { zipSize.textContent = sizeMB(zip.size); }
    }

    var sha = zip && zip.digest ? String(zip.digest).replace(/^sha256:/i, '') : '';
    if (/^[a-f0-9]{64}$/i.test(sha)) {
      var shaEl = document.querySelector('[data-sha]');
      if (shaEl) { shaEl.innerHTML = '<b>SHA-256 do ZIP</b><br>' + sha; }
    }

    if (release.html_url) {
      document.querySelectorAll('[data-release]').forEach(function (a) { a.href = release.html_url; });
    }

    var live = document.querySelector('[data-live]');
    if (live) { live.classList.add('on'); }

    /* Novo release: cria uma entrada no histórico sem apagar as anteriores. */
    var logs = document.querySelectorAll('.log');
    var exists = Array.prototype.some.call(logs, function (log) {
      var v = log.querySelector('.log-ver');
      return v && v.textContent.trim() === 'v' + ver;
    });

    if (!exists && logs.length) {
      var latest = logs[0].cloneNode(true);
      latest.open = true;
      logs[0].open = false;

      var vEl = latest.querySelector('.log-ver');
      if (vEl) { vEl.textContent = 'v' + ver; }
      var dEl = latest.querySelector('.log-date');
      if (dEl && release.published_at) { dEl.textContent = dateShort(release.published_at); }
      var tEl = latest.querySelector('.log-title');
      if (tEl) { tEl.textContent = release.name || ('CORE ' + ver); }
      var bodyEl = latest.querySelector('.log-body ul');
      var items = notesFromMarkdown(release.body);
      if (bodyEl && items.length) {
        bodyEl.innerHTML = items.map(function (item) { return '<li>' + item + '</li>'; }).join('');
      }

      logs[0].parentNode.insertBefore(latest, logs[0]);
    }
  }

  fetch(API, { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) { throw new Error('GitHub API: ' + response.status); }
      return response.json();
    })
    .then(function (release) {
      var ver = String(release.tag_name || '').replace(/^v/i, '');
      if (/^\d+\.\d+\.\d+/.test(ver)) { applyVersion(ver, release); }
    })
    .catch(function () { /* falha silenciosa: mantém os dados do HTML */ });
})();

/* ==========================================================================
   Efeitos visuais: luz nos cartões, inclinação, linhas de energia e parallax.
   A luz grande que segue o cursor está no bloco do spotlight.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.matchMedia) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (mouse) {
    document.querySelectorAll('.feature,.plan,.fact,.shot,.version-panel,.log,.about-mark,.cta-box').forEach(function (card) {
      card.classList.add('fx');
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
  if (reduced) return;

  var device = document.querySelector('.device');
  if (device && mouse) {
    device.addEventListener('pointermove', function (e) {
      var r = device.getBoundingClientRect();
      device.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
      device.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
    });
    device.addEventListener('pointerleave', function () {
      device.style.setProperty('--rx', '0deg');
      device.style.setProperty('--ry', '0deg');
    });
  }

  /* pulsos vermelhos correndo por algumas linhas do horizonte */
  var svg = document.querySelector('.horizon > svg');
  if (svg) {
    Array.prototype.slice.call(svg.querySelectorAll('path')).forEach(function (path, i) {
      if (i % 5) return;
      var copy = path.cloneNode();
      copy.setAttribute('class', 'flow');
      copy.setAttribute('pathLength', '1000');
      copy.style.animationDelay = -(i * 0.37) + 's';
      svg.appendChild(copy);
    });
  }

  var stage = document.querySelector('.plans-stage');
  var giant = document.querySelector('.giant');
  if (stage && giant) {
    var parallax = function () {
      var top = stage.getBoundingClientRect().top;
      var t = Math.max(0, Math.min(1, top / window.innerHeight));
      giant.style.setProperty('--py', (t * 80) + 'px');
    };
    window.addEventListener('scroll', parallax, { passive: true });
    parallax();
  }
})();
