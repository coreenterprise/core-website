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

    function show() { shot.classList.add('has-shot'); }
    function hide() { shot.classList.remove('has-shot'); }

    if (img.complete) {
      if (img.naturalWidth > 0) { show(); } else { hide(); }
    } else {
      img.addEventListener('load', show);
      img.addEventListener('error', hide);
    }
  });
})();
