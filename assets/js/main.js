/**
 * SIAM — interaction layer.
 *
 * Progressive enhancement only: every page, link and contact route works
 * without this file. This script adds the theme switch, navigation,
 * reveal animations, filtering, dialogs, lightbox and the mailto composer.
 */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  function on(element, event, handler, options) {
    if (element) element.addEventListener(event, handler, options);
  }

  function all(selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  /* ---------------------------------------------------------------- */
  /* Theme                                                             */
  /* ---------------------------------------------------------------- */

  var themeToggle = doc.querySelector('[data-theme-toggle]');
  var themeMeta = doc.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);

    if (persist) {
      try {
        localStorage.setItem('siam-theme', next);
      } catch (error) {
        /* storage can be unavailable in private modes */
      }
    }

    if (themeToggle) {
      var goingTo = next === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', 'Switch to ' + goingTo + ' theme');
      themeToggle.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
      themeToggle.setAttribute('title', 'Switch to ' + goingTo + ' theme');
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', next === 'light' ? '#f4f1ea' : '#07090c');
    }
  }

  applyTheme(html.getAttribute('data-theme') || 'dark', false);

  on(themeToggle, 'click', function () {
    applyTheme(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
  });

  /* ---------------------------------------------------------------- */
  /* Header, dropdown, mobile navigation                               */
  /* ---------------------------------------------------------------- */

  var header = doc.querySelector('[data-header]');
  var backToTop = doc.querySelector('[data-back-to-top]');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 560);
  }

  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  on(backToTop, 'click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  all('[data-dropdown]').forEach(function (root) {
    var toggle = root.querySelector('[data-dropdown-toggle]');
    var menu = root.querySelector('[data-dropdown-menu]');

    function setOpen(open) {
      root.classList.toggle('is-open', open);
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    on(toggle, 'click', function (event) {
      event.stopPropagation();
      setOpen(!root.classList.contains('is-open'));
    });

    on(doc, 'click', function (event) {
      if (!root.contains(event.target)) setOpen(false);
    });

    on(root, 'keydown', function (event) {
      if (event.key === 'Escape') {
        setOpen(false);
        if (toggle) toggle.focus();
      }
    });

    all('a', menu).forEach(function (link) {
      on(link, 'click', function () {
        setOpen(false);
      });
    });
  });

  var navToggle = doc.querySelector('[data-nav-toggle]');
  var mobileNav = doc.querySelector('[data-mobile-nav]');

  function setNav(open) {
    if (!mobileNav || !navToggle) return;
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    doc.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      var first = mobileNav.querySelector('a');
      if (first) window.setTimeout(function () { first.focus(); }, 60);
    }
  }

  on(navToggle, 'click', function () {
    setNav(!mobileNav.classList.contains('is-open'));
  });

  all('a', mobileNav).forEach(function (link) {
    on(link, 'click', function () {
      setNav(false);
    });
  });

  on(doc, 'keydown', function (event) {
    if (event.key === 'Escape' && mobileNav && mobileNav.classList.contains('is-open')) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });

  on(window, 'resize', function () {
    if (window.innerWidth > 1080 && mobileNav && mobileNav.classList.contains('is-open')) {
      setNav(false);
    }
  });

  /* ---------------------------------------------------------------- */
  /* Reveal on scroll                                                  */
  /* ---------------------------------------------------------------- */

  var revealItems = all('[data-reveal]');

  if (window.__siamRevealTimer) {
    window.clearTimeout(window.__siamRevealTimer);
    window.__siamRevealTimer = null;
  }

  if (revealItems.length) {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      revealItems.forEach(function (item) {
        item.classList.add('is-revealed');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Tilt on the hero portrait                                         */
  /* ---------------------------------------------------------------- */

  if (!reduceMotion && finePointer) {
    all('[data-tilt]').forEach(function (frame) {
      on(frame, 'pointermove', function (event) {
        var box = frame.getBoundingClientRect();
        var x = (event.clientX - box.left) / box.width - 0.5;
        var y = (event.clientY - box.top) / box.height - 0.5;
        frame.style.transform =
          'perspective(900px) rotateX(' + (-y * 4).toFixed(2) + 'deg) rotateY(' +
          (x * 5).toFixed(2) + 'deg)';
      });

      on(frame, 'pointerleave', function () {
        frame.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Generic filter + search bars                                      */
  /* ---------------------------------------------------------------- */

  function initFilter(root) {
    var container = root.parentElement;
    if (!container) return;

    var grid = container.querySelector('[data-filter-grid]') ||
      (root.nextElementSibling && root.nextElementSibling.matches('.project-grid, .gallery-grid, .photo-grid')
        ? root.nextElementSibling
        : null) ||
      container.querySelector('.project-grid, .gallery-grid, .photo-grid');

    if (!grid) return;

    var items = all('[data-category]', grid);
    var chips = all('[data-filter]', root);
    var search = root.querySelector('[data-filter-search]');
    var count = root.querySelector('[data-filter-count]');
    var empty = container.querySelector('[data-filter-empty]');
    var unit = root.getAttribute('data-filter-unit') || 'items';
    var activeCategory = 'all';

    function apply() {
      var query = search ? search.value.trim().toLowerCase() : '';
      var visible = 0;

      items.forEach(function (item) {
        var category = item.getAttribute('data-category') || '';
        var haystack = item.getAttribute('data-search') || item.textContent.toLowerCase();
        var matchesCategory = activeCategory === 'all' || category === activeCategory;
        var matchesQuery = !query || haystack.indexOf(query) !== -1;
        var show = matchesCategory && matchesQuery;

        item.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });

      if (count) count.textContent = visible + ' ' + unit;
      if (empty) empty.hidden = visible !== 0;
    }

    chips.forEach(function (chip) {
      on(chip, 'click', function () {
        activeCategory = chip.getAttribute('data-filter');
        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        apply();
      });
    });

    on(search, 'input', apply);
    apply();
  }

  all('[data-filter-root]').forEach(initFilter);

  /* ---------------------------------------------------------------- */
  /* Projects dialog                                                   */
  /* ---------------------------------------------------------------- */

  var projectsDialog = doc.getElementById('project-modal');
  var projects = [];

  var projectsData = doc.getElementById('projects-data');
  if (projectsData) {
    try {
      projects = JSON.parse(projectsData.textContent);
    } catch (error) {
      projects = [];
    }
  }

  function detailLink(url, label, iconPath) {
    var link = doc.createElement('a');
    link.className = 'cta cta--small cta--ghost';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML =
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      iconPath +
      '</svg>';
    link.appendChild(doc.createTextNode(' ' + label));
    return link;
  }

  function openProject(id) {
    var project = projects.filter(function (item) { return item.id === id; })[0];
    if (!project || !projectsDialog) return;

    var image = projectsDialog.querySelector('[data-project-image]');
    var title = projectsDialog.querySelector('[data-project-title]');
    var category = projectsDialog.querySelector('[data-project-category]');
    var year = projectsDialog.querySelector('[data-project-year]');
    var subtitle = projectsDialog.querySelector('[data-project-subtitle]');
    var description = projectsDialog.querySelector('[data-project-description]');
    var stack = projectsDialog.querySelector('[data-project-stack]');
    var stackNote = projectsDialog.querySelector('[data-project-stack-note]');
    var actions = projectsDialog.querySelector('[data-project-actions]');

    if (image) {
      image.src = project.image || '';
      image.alt = project.imageAlt || '';
    }
    if (title) title.textContent = project.title || '';
    if (category) category.textContent = project.category || '';
    if (year) year.textContent = project.year || '';
    if (subtitle) subtitle.textContent = project.subtitle || '';
    if (description) description.textContent = project.longDescription || project.description || '';

    if (stack) {
      stack.textContent = '';
      (project.stack || []).forEach(function (item) {
        var tag = doc.createElement('span');
        tag.className = 'tag';
        tag.textContent = item;
        stack.appendChild(tag);
      });
      if (!project.stack || !project.stack.length) {
        var unknown = doc.createElement('span');
        unknown.className = 'tag';
        unknown.textContent = 'Stack not published';
        stack.appendChild(unknown);
      }
    }

    if (stackNote) {
      stackNote.textContent = project.stackNote || 'Stack details are taken from the source repository or portfolio where available.';
    }

    if (actions) {
      actions.textContent = '';
      if (project.live) {
        actions.appendChild(
          detailLink(project.live, 'Open live site', '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>')
        );
      }
      if (project.repo) {
        actions.appendChild(
          detailLink(project.repo, 'View repository', '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.8-2.4 4.6-4.6 4.9.3.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/>')
        );
      }
      if (!project.live && !project.repo) {
        var unavailable = doc.createElement('p');
        unavailable.className = 'sheet__note';
        unavailable.textContent = 'No public link is available for this project at the moment.';
        actions.appendChild(unavailable);
      }
    }

    openDialog(projectsDialog);
  }

  all('[data-project-open]').forEach(function (button) {
    on(button, 'click', function () {
      openProject(button.getAttribute('data-project-open'));
    });
  });

  /* ---------------------------------------------------------------- */
  /* Certificate dialog                                                */
  /* ---------------------------------------------------------------- */

  var certificateDialog = doc.getElementById('certificate-modal');

  all('[data-certificate-open]').forEach(function (button) {
    on(button, 'click', function () {
      if (!certificateDialog) return;

      var title = certificateDialog.querySelector('[data-cert-title]');
      var issuer = certificateDialog.querySelector('[data-cert-issuer]');
      var description = certificateDialog.querySelector('[data-cert-description]');
      var link = certificateDialog.querySelector('[data-cert-link]');

      if (title) title.textContent = button.getAttribute('data-cert-title') || '';
      if (issuer) issuer.textContent = button.getAttribute('data-cert-issuer') || '';
      if (description) description.textContent = button.getAttribute('data-cert-description') || '';
      if (link) link.href = button.getAttribute('data-cert-url') || '#';

      openDialog(certificateDialog);
    });
  });

  /* ---------------------------------------------------------------- */
  /* Field-note dialog                                                 */
  /* ---------------------------------------------------------------- */

  var insightDialog = doc.getElementById('insight-modal');
  var insights = [];
  var insightsData = doc.getElementById('insights-data');

  if (insightsData) {
    try {
      insights = JSON.parse(insightsData.textContent);
    } catch (error) {
      insights = [];
    }
  }

  function openInsight(id) {
    var insight = insights.filter(function (item) { return item.id === id; })[0];
    if (!insight || !insightDialog) return;

    var title = insightDialog.querySelector('[data-insight-title]');
    var category = insightDialog.querySelector('[data-insight-category]');
    var meta = insightDialog.querySelector('[data-insight-meta]');
    var body = insightDialog.querySelector('[data-insight-body]');

    if (title) title.textContent = insight.title || '';
    if (category) category.textContent = insight.category || '';
    if (meta) meta.textContent = [insight.dateLabel, insight.readTime].filter(Boolean).join(' · ');

    if (body) {
      body.textContent = '';
      (insight.body || []).forEach(function (paragraph) {
        var p = doc.createElement('p');
        p.textContent = paragraph;
        body.appendChild(p);
      });
    }

    openDialog(insightDialog);
  }

  all('[data-insight-open]').forEach(function (button) {
    on(button, 'click', function () {
      openInsight(button.getAttribute('data-insight-open'));
    });
  });

  /* ---------------------------------------------------------------- */
  /* Dialog close behaviour                                             */
  /* ---------------------------------------------------------------- */

  all('dialog').forEach(function (dialog) {
    all('[data-modal-close]', dialog).forEach(function (button) {
      on(button, 'click', function () {
        closeDialog(dialog);
      });
    });

    on(dialog, 'click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  /* ---------------------------------------------------------------- */
  /* Lightbox                                                          */
  /* ---------------------------------------------------------------- */

  var lightbox = doc.getElementById('lightbox');
  var lightboxImage = lightbox ? lightbox.querySelector('[data-lightbox-image]') : null;
  var lightboxCaption = lightbox ? lightbox.querySelector('[data-lightbox-caption]') : null;
  var lightboxItems = [];
  var lightboxIndex = 0;

  function renderLightbox() {
    var item = lightboxItems[lightboxIndex];
    if (!item) return;

    if (lightboxImage) {
      lightboxImage.src = item.getAttribute('data-lightbox-src') || '';
      lightboxImage.alt = item.getAttribute('data-lightbox-alt') || '';
    }

    if (lightboxCaption) {
      var title = item.getAttribute('data-lightbox-title') || '';
      var caption = item.getAttribute('data-lightbox-caption') || '';
      lightboxCaption.textContent = caption ? title + ' — ' + caption : title;
    }
  }

  function stepLightbox(direction) {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  }

  all('[data-lightbox-src]').forEach(function (trigger) {
    on(trigger, 'click', function () {
      var gallery = trigger.closest('.gallery-grid, .photo-grid') || trigger.parentElement;
      lightboxItems = all('[data-lightbox-src]', gallery).filter(function (item) {
        return !item.classList.contains('is-hidden');
      });
      lightboxIndex = Math.max(0, lightboxItems.indexOf(trigger));
      renderLightbox();
      openDialog(lightbox);
    });
  });

  if (lightbox) {
    on(lightbox.querySelector('[data-lightbox-prev]'), 'click', function () { stepLightbox(-1); });
    on(lightbox.querySelector('[data-lightbox-next]'), 'click', function () { stepLightbox(1); });
    on(lightbox.querySelector('[data-lightbox-close]'), 'click', function () { closeDialog(lightbox); });
    on(lightbox, 'keydown', function (event) {
      if (event.key === 'ArrowLeft') stepLightbox(-1);
      if (event.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Copy-to-clipboard                                                 */
  /* ---------------------------------------------------------------- */

  function fallbackCopy(text) {
    var area = doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    doc.body.appendChild(area);
    area.select();
    try {
      doc.execCommand('copy');
    } catch (error) {
      /* nothing else to try */
    }
    doc.body.removeChild(area);
  }

  all('[data-copy-target]').forEach(function (button) {
    on(button, 'click', function () {
      var target = doc.querySelector(button.getAttribute('data-copy-target'));
      if (!target) return;

      var text = 'value' in target ? target.value : target.textContent;
      var done = function () {
        var original = button.textContent;
        button.textContent = 'Copied';
        window.setTimeout(function () { button.textContent = original; }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  });

  /* ---------------------------------------------------------------- */
  /* Contact form — composes a mailto draft, nothing is submitted      */
  /* ---------------------------------------------------------------- */

  var contactForm = doc.querySelector('[data-contact-form]');

  on(contactForm, 'submit', function (event) {
    event.preventDefault();

    if (typeof contactForm.reportValidity === 'function' && !contactForm.reportValidity()) {
      return;
    }

    var data = new FormData(contactForm);
    var name = String(data.get('name') || '').trim();
    var email = String(data.get('email') || '').trim();
    var subject = String(data.get('subject') || '').trim();
    var message = String(data.get('message') || '').trim();
    var recipient = contactForm.getAttribute('data-email') || 'ksiam3409@gmail.com';

    var body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
    var href =
      'mailto:' + recipient +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    var status = contactForm.querySelector('[data-form-status]');
    if (status) status.textContent = 'Opening your email app with the message ready to send…';

    window.location.href = href;
  });

  /* ---------------------------------------------------------------- */
  /* Footer year                                                       */
  /* ---------------------------------------------------------------- */

  all('[data-year]').forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });
}());
