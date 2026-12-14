(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.site-header');
    var nav = header && header.querySelector('nav');
    if (!header || !nav) return;

    header.classList.add('menu-enhanced');
    var current = location.pathname.toLowerCase();
    var currentPage = current.split('/').pop();
    var isHome =
      current.endsWith('index.html') ||
      current.endsWith('/') ||
      !currentPage ||
      currentPage === 'index.html' ||
      (!current.includes('universo') &&
        !current.includes('personagens') &&
        !current.includes('lugares') &&
        !current.includes('amostra'));
    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var universe =
      '<div class="nav-dropdown"><a class="nav-universe" href="universo.html">Universo <i class="bi bi-chevron-down" aria-hidden="true"></i></a><div class="nav-submenu"><a href="universo.html">Visão geral</a><a href="personagens.html">Personagens</a><a href="lugares.html">Lugares</a></div></div>';

    nav.innerHTML = isHome
      ? '<a href="#livro">O livro</a><a href="#book-trailer">Trailer</a>' +
        universe +
        '<a href="#avaliacoes">Avaliações</a><a href="#autor">Autor</a><a href="amostra.html">Ler amostra</a>'
      : '<a href="index.html">Início</a>' + universe + '<a href="amostra.html">Ler amostra</a>';

    if (/universo|personagens|lugares/.test(current)) {
      var dropdown = nav.querySelector('.nav-dropdown');
      if (dropdown) dropdown.classList.add('current');
    }

    nav.querySelectorAll('a').forEach(function (link) {
      if (
        currentPage &&
        currentPage !== 'index.html' &&
        link.href.toLowerCase().endsWith(currentPage)
      ) {
        link.setAttribute('aria-current', 'page');
      }
    });

    /* Mobile Drawer */
    var toggle = document.createElement('button');
    toggle.className = 'menu-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'mobile-menu');
    toggle.setAttribute('aria-label', 'Abrir menu de navegação');
    toggle.innerHTML =
      '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span><b>Menu</b>';

    var menu = document.createElement('div');
    menu.className = 'mobile-menu';
    menu.id = 'mobile-menu';
    menu.hidden = true;

    function addLink(href, label) {
      var link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      if (currentPage && href === currentPage) {
        link.setAttribute('aria-current', 'page');
      }
      menu.appendChild(link);
    }

    if (isHome) {
      addLink('#livro', 'O livro');
      addLink('#book-trailer', 'Trailer');
    } else {
      addLink('index.html', 'Início');
    }

    var mobileUniverse = document.createElement('details');
    mobileUniverse.className = 'mobile-universe';
    mobileUniverse.open = /universo|personagens|lugares/.test(current);

    var summary = document.createElement('summary');
    summary.innerHTML = 'Universo <i class="bi bi-chevron-down" aria-hidden="true"></i>';
    mobileUniverse.appendChild(summary);

    [
      ['universo.html', 'Visão geral'],
      ['personagens.html', 'Personagens'],
      ['lugares.html', 'Lugares']
    ].forEach(function (item) {
      var link = document.createElement('a');
      link.href = item[0];
      link.textContent = item[1];
      if (current.endsWith(item[0])) {
        link.className = 'active';
        link.setAttribute('aria-current', 'page');
      }
      mobileUniverse.appendChild(link);
    });
    menu.appendChild(mobileUniverse);

    if (isHome) {
      addLink('#citacoes', 'Citações');
      addLink('#avaliacoes', 'Avaliações');
      addLink('#autor', 'Autor');
    } else {
      addLink('amostra.html', 'Ler amostra');
    }

    var actionsBox = document.createElement('div');
    actionsBox.className = 'mobile-menu-actions';

    var buy = header.querySelector('.header-buy');
    if (buy) {
      var mobileBuy = buy.cloneNode(true);
      mobileBuy.className = 'mobile-buy';
      mobileBuy.innerHTML =
        '<i class="bi bi-amazon" aria-hidden="true"></i> Comprar Livro na Amazon <i class="bi bi-arrow-up-right" aria-hidden="true"></i>';
      actionsBox.appendChild(mobileBuy);
    }

    if (!current.includes('amostra')) {
      var mobileSample = document.createElement('a');
      mobileSample.className = 'mobile-sample';
      mobileSample.href = 'amostra.html';
      mobileSample.innerHTML =
        '<i class="bi bi-book" aria-hidden="true"></i> Ler 2 capítulos grátis';
      actionsBox.appendChild(mobileSample);
    }

    menu.appendChild(actionsBox);
    header.append(toggle, menu);

    function closeMenu(restoreFocus) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu de navegação');
      menu.hidden = true;
      header.classList.remove('menu-open');
      document.body.classList.remove('menu-locked');
      if (restoreFocus) toggle.focus();
    }

    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Abrir menu de navegação' : 'Fechar menu de navegação');
      menu.hidden = open;
      header.classList.toggle('menu-open', !open);
      document.body.classList.toggle('menu-locked', !open);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) closeMenu(false);
    });

    /* Scroll progress & Header elevation */
    var lastScroll = -1;
    function updateScrollState() {
      var top = window.scrollY || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - window.innerHeight;
      header.classList.toggle('is-scrolled', top > 12);
      if (top !== lastScroll) {
        document.documentElement.style.setProperty(
          '--scroll-progress',
          height > 0 ? Math.min(top / height, 1) : 0
        );
        lastScroll = top;
      }
    }
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });

    /* Sticky mobile action bar */
    var floatingBar = document.querySelector('.mobile-floating-bar, .mobile-floating-buy');
    var opening = document.querySelector('.hero, .subpage-hero, .sample-hero');
    var endSection = document.querySelector('.closing-banner, .closing, .sample-cta, footer');

    if (floatingBar && opening && 'IntersectionObserver' in window) {
      var openingVisible = true;
      var endVisible = false;

      function syncFloatingBar() {
        floatingBar.classList.toggle('is-visible', !openingVisible && !endVisible);
      }

      var buyObserver = new IntersectionObserver(
        function (entries) {
          openingVisible = entries[0].isIntersecting;
          syncFloatingBar();
        },
        { threshold: 0.05 }
      );
      buyObserver.observe(opening);

      if (endSection) {
        var endObserver = new IntersectionObserver(
          function (entries) {
            endVisible = entries[0].isIntersecting;
            syncFloatingBar();
          },
          { threshold: 0.1 }
        );
        endObserver.observe(endSection);
      }
    }

    /* Scroll reveal */
    if (!reducedMotion && 'IntersectionObserver' in window) {
      var targets = document.querySelectorAll(
        '.book-intro, .book-facts, .book-trailer-copy, .book-trailer-video, .verse-inner, .romance-heading, .romance-quote, .romance-image, .adventure-card, .universe-explore-grid a, .review-grid blockquote, .featured-quotes-box, .author-heading, .author-bio, .closing, .universe-card-grid a, .main-character, .secondary-grid article, .villain-card, .servas-card, .character-grid article, .others-grid article, .place-card'
      );
      targets.forEach(function (element, index) {
        element.classList.add('reveal');
        element.style.setProperty('--reveal-delay', Math.min((index % 3) * 40, 80) + 'ms');
      });

      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px 140px 0px' }
      );

      function revealVisibleNow() {
        var vh = window.innerHeight || document.documentElement.clientHeight;
        targets.forEach(function (element) {
          if (element.classList.contains('is-revealed')) return;
          var rect = element.getBoundingClientRect();
          if (rect.top <= vh + 140) {
            element.classList.add('is-revealed');
            revealObserver.unobserve(element);
          }
        });
      }

      targets.forEach(function (element) {
        revealObserver.observe(element);
      });
      window.addEventListener('scroll', revealVisibleNow, { passive: true });
      window.addEventListener('hashchange', function () {
        setTimeout(revealVisibleNow, 50);
      });
      revealVisibleNow();
    }

    /* Illustration Lightbox with Prev / Next & Touch Swipe */
    var lightbox = document.getElementById('art-lightbox');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.adventure-card'));
    var activeIndex = 0;

    if (lightbox && cards.length) {
      var lbImg = lightbox.querySelector('img');
      var lbCounter = lightbox.querySelector('.art-lightbox-counter');
      var lbClose = lightbox.querySelector('.art-lightbox-close');
      var lbPrev = lightbox.querySelector('.art-lightbox-prev');
      var lbNext = lightbox.querySelector('.art-lightbox-next');
      var lastTrigger = null;
      var touchStartX = 0;

      function renderSlide(index) {
        activeIndex = (index + cards.length) % cards.length;
        var card = cards[activeIndex];
        var img = card.querySelector('img');
        if (!img) return;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        if (lbCounter) {
          lbCounter.textContent = activeIndex + 1 + ' / ' + cards.length;
        }
      }

      function openLightbox(card) {
        lastTrigger = card;
        renderSlide(cards.indexOf(card));
        lightbox.hidden = false;
        document.body.classList.add('lightbox-open');
        lbClose.focus();
      }

      function closeLightbox() {
        if (lightbox.hidden) return;
        lightbox.hidden = true;
        lbImg.removeAttribute('src');
        document.body.classList.remove('lightbox-open');
        if (lastTrigger) lastTrigger.focus();
      }

      cards.forEach(function (card) {
        card.addEventListener('click', function () {
          openLightbox(card);
        });
        card.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openLightbox(card);
          }
        });
      });

      if (lbPrev) {
        lbPrev.addEventListener('click', function () {
          renderSlide(activeIndex - 1);
        });
      }

      if (lbNext) {
        lbNext.addEventListener('click', function () {
          renderSlide(activeIndex + 1);
        });
      }

      lbClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', function (event) {
        if (event.target === lightbox) closeLightbox();
      });

      lightbox.addEventListener(
        'touchstart',
        function (event) {
          touchStartX = event.changedTouches[0].clientX;
        },
        { passive: true }
      );

      lightbox.addEventListener(
        'touchend',
        function (event) {
          var deltaX = event.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            renderSlide(activeIndex + (deltaX < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );

      document.addEventListener('keydown', function (event) {
        if (lightbox.hidden) return;
        if (event.key === 'Escape') {
          closeLightbox();
          return;
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          renderSlide(activeIndex - 1);
          return;
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          renderSlide(activeIndex + 1);
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && (!lightbox || lightbox.hidden)) {
        closeMenu(true);
      }
    });

    /* Sample Reader Controls (Papel / Sépia / Noturno + Font Size) */
    var sampleBook = document.querySelector('.sample-book');
    var readerToolbar = document.querySelector('.reader-toolbar');
    if (sampleBook && readerToolbar) {
      var fontSize = 1.05;
      var savedSize = null;
      var savedTheme = null;

      try {
        savedSize = parseFloat(localStorage.getItem('ezequiel_reader_size'));
        savedTheme = localStorage.getItem('ezequiel_reader_theme');
      } catch (e) {
        /* ignore storage blocks */
      }

      if (savedSize >= 0.9 && savedSize <= 1.45) {
        fontSize = savedSize;
      }
      sampleBook.style.setProperty('--reader-font-size', fontSize.toFixed(2) + 'rem');

      function applyReaderTheme(theme) {
        sampleBook.classList.toggle('is-night', theme === 'night');
        sampleBook.classList.toggle('is-sepia', theme === 'sepia');
        readerToolbar.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
          btn.setAttribute('aria-pressed', String(btn.dataset.themeToggle === theme));
        });
        try {
          localStorage.setItem('ezequiel_reader_theme', theme);
        } catch (e) {
          /* ignore */
        }
      }

      if (savedTheme === 'night' || savedTheme === 'sepia' || savedTheme === 'paper') {
        applyReaderTheme(savedTheme);
      }

      readerToolbar.addEventListener('click', function (event) {
        var fontBtn = event.target.closest('[data-font-action]');
        if (fontBtn) {
          var action = fontBtn.dataset.fontAction;
          fontSize =
            action === 'increase'
              ? Math.min(fontSize + 0.08, 1.45)
              : Math.max(fontSize - 0.08, 0.9);
          sampleBook.style.setProperty('--reader-font-size', fontSize.toFixed(2) + 'rem');
          try {
            localStorage.setItem('ezequiel_reader_size', fontSize.toFixed(2));
          } catch (e) {
            /* ignore */
          }
          return;
        }

        var themeBtn = event.target.closest('[data-theme-toggle]');
        if (themeBtn) {
          applyReaderTheme(themeBtn.dataset.themeToggle);
        }
      });
    }
  });
}());
