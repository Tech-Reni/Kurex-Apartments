/* ==========================================================================
   KUREX APARTMENT · Interactions
   ========================================================================== */
(() => {
  'use strict';

  const K = window.KUREX || {};
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  const digits = v => String(v || '').replace(/\D/g, '');

  const waLink = msg => {
    const n = digits(K.whatsapp);
    const text = encodeURIComponent(msg);
    return n ? `https://wa.me/${n}?text=${text}` : `https://wa.me/?text=${text}`;
  };

  const openWA = msg => window.open(waLink(msg), '_blank', 'noopener');

  const fmtDate = v => v
    ? new Date(v + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  const nights = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

  const rate = Number(String(K.price ?? '').replace(/[^\d.]/g, '')) || 0;
  const money = n => (K.currency || '₦') + Math.round(n).toLocaleString('en-NG');
  const unit = K.priceUnit || '/ night';
  // "₦200K", "₦1.2M": for tight spots like the About stats
  const moneyShort = n => (K.currency || '₦') + (n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'K' : n);

  // Nights between two yyyy-mm-dd values, or 0 if not a valid range
  const stayNights = (a, b) => (a && b && b > a ? nights(a, b) : 0);

  /* ------------------------------------------------------------------
     Fill client details from config.js
     ------------------------------------------------------------------ */
  function fillDetails() {
    // WhatsApp links (any element with data-wa="message")
    $$('[data-wa]').forEach(el => {
      el.href = waLink(el.dataset.wa);
    });

    const values = {
      whatsapp: digits(K.whatsapp) ? '+' + digits(K.whatsapp) : '',
      phone: K.phone || '',
      email: K.email || '',
      address: K.address || ''
    };
    $$('[data-fill]').forEach(el => {
      const v = values[el.dataset.fill];
      if (v) { el.textContent = v; el.classList.remove('soon'); }
      else el.classList.add('soon');
    });

    // Nightly rate
    if (rate) {
      $$('[data-rate]').forEach(el => { el.textContent = money(rate); });
      $$('[data-rate-short]').forEach(el => { el.textContent = moneyShort(rate); });
    }

    $$('[data-tel]').forEach(el => { if (K.phone) el.href = 'tel:' + K.phone.replace(/[^\d+]/g, ''); });
    $$('[data-mail]').forEach(el => { if (K.email) el.href = 'mailto:' + K.email; });

    const addrText = $('[data-address-text]');
    if (addrText && K.address) {
      addrText.textContent = `We're located at ${K.address}. There's a map at the bottom of the page.`;
    }

    // Google Map
    const wrap = $('#mapWrap');
    const coords = String(K.mapCoords || '').replace(/\s/g, '');
    let src = (K.mapEmbedUrl || '').trim();
    const m = src.match(/src=["']([^"']+)["']/); // allow pasting the full <iframe> code
    if (m) src = m[1];
    // Coordinates win: the map centres on them, so the big marker below lands on the exact spot
    if (/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(coords)) {
      src = `https://maps.google.com/maps?q=${coords}&z=${K.mapZoom || 17}&output=embed`;
    }
    if (wrap && src) {
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.loading = 'lazy';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.title = 'Kurex Apartment location on Google Maps';
      wrap.replaceChildren(iframe);

      if (coords) {
        const dest = encodeURIComponent(coords);
        wrap.insertAdjacentHTML('beforeend', `
          <div class="map-marker" aria-hidden="true">
            <span class="map-marker-label">Kurex Apartment</span>
            <svg class="map-marker-pin" viewBox="0 0 64 84">
              <path d="M32 2C15.4 2 2 15.2 2 31.6 2 53.8 32 82 32 82s30-28.2 30-50.4C62 15.2 48.6 2 32 2Z" fill="#6E1A2D" stroke="url(#kgold)" stroke-width="3"/>
              <g transform="translate(17 17) scale(.3)">
                <rect x="0" y="0" width="24" height="48" rx="4" fill="#fff"/>
                <rect x="0" y="52" width="24" height="48" rx="4" fill="#fff"/>
                <polygon points="29.5,46.5 59.5,46.5 93.5,1.5 63.5,1.5" fill="#fff"/>
                <polygon points="29.5,53.5 59.5,53.5 93.5,98.5 63.5,98.5" fill="url(#kgold)"/>
              </g>
            </svg>
            <span class="map-marker-pulse"></span>
          </div>
          <div class="map-info glass">
            <strong>Kurex Apartment</strong>
            <span>${K.address ? K.address.replace(/[<>&]/g, '') : 'Ifako Gbagada, Lagos'}</span>
            <a class="btn btn-wine" href="https://www.google.com/maps/dir/?api=1&destination=${dest}" target="_blank" rel="noopener">
              <i class="ph ph-navigation-arrow"></i> Get directions
            </a>
          </div>`);
      }
    }

    // Socials
    const icons = { instagram: 'ph-instagram-logo', facebook: 'ph-facebook-logo', tiktok: 'ph-tiktok-logo', x: 'ph-x-logo' };
    const names = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', x: 'X (Twitter)' };
    const socials = K.socials || {};
    // Once any account exists, show only the real ones
    const anySocial = Object.keys(icons).some(k => socials[k]);
    $$('[data-socials]').forEach(box => {
      box.innerHTML = Object.keys(icons).filter(k => !anySocial || socials[k]).map(k => {
        const url = socials[k];
        return url
          ? `<a href="${encodeURI(url)}" target="_blank" rel="noopener" aria-label="${names[k]}"><i class="ph ${icons[k]}"></i></a>`
          : `<a href="#" class="soon" aria-label="${names[k]} (coming soon)" title="Coming soon"><i class="ph ${icons[k]}"></i></a>`;
      }).join('');
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('.socials a.soon');
      if (a) e.preventDefault();
    });

    const y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------
     Header: glass state + hide on scroll down
     ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('#header');
    const hero = $('.hero');
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const threshold = hero ? hero.offsetHeight - 100 : 60;
      header.classList.toggle('scrolled', y > threshold);
      if (!body.classList.contains('menu-open')) {
        header.classList.toggle('hide', y > lastY && y > 500);
      }
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     Mobile sidebar
     ------------------------------------------------------------------ */
  function initSidebar() {
    const burger = $('#burger');
    const sidebar = $('#sidebar');
    const scrim = $('#scrim');
    const closeBtn = $('#sidebarClose');
    if (!burger || !sidebar) return;

    const focusables = () => $$('a[href], button', sidebar);

    const open = () => {
      body.classList.add('menu-open', 'lock');
      burger.setAttribute('aria-expanded', 'true');
      sidebar.setAttribute('aria-hidden', 'false');
      $('#header').classList.remove('hide');
      setTimeout(() => closeBtn.focus({ preventScroll: true }), 350);
    };
    const close = (returnFocus = true) => {
      body.classList.remove('menu-open', 'lock');
      burger.setAttribute('aria-expanded', 'false');
      sidebar.setAttribute('aria-hidden', 'true');
      if (returnFocus) burger.focus({ preventScroll: true });
    };

    burger.addEventListener('click', open);
    closeBtn.addEventListener('click', () => close());
    scrim.addEventListener('click', () => close());
    $$('.sidebar-links a', sidebar).forEach(a => a.addEventListener('click', () => close(false)));

    document.addEventListener('keydown', e => {
      if (!body.classList.contains('menu-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = focusables();
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Close if the screen grows past the mobile breakpoint
    window.matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) close(false); });

    // Swipe right to close
    let sx = null;
    sidebar.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    sidebar.addEventListener('touchend', e => {
      if (sx !== null && e.changedTouches[0].clientX - sx > 70) close(false);
      sx = null;
    });
  }

  /* ------------------------------------------------------------------
     Scroll-spy for nav links
     ------------------------------------------------------------------ */
  function initScrollSpy() {
    const links = $$('.nav-links a');
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(l => l.classList.remove('active'));
        const link = map.get(en.target.id);
        if (link) link.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach(s => io.observe(s));
  }

  /* ------------------------------------------------------------------
     Reveal on scroll (staggered)
     ------------------------------------------------------------------ */
  function initReveal() {
    const els = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    els.forEach(el => {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const i = sibs.indexOf(el);
      el.style.transitionDelay = Math.min(i * 80, 480) + 'ms';
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
          // clear delay after reveal so hover transitions stay snappy
          setTimeout(() => { en.target.style.transitionDelay = ''; }, 1600);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ------------------------------------------------------------------
     The Home: a room-by-room tour (the duplex is booked as a whole)
     ------------------------------------------------------------------ */
  const IMG = n => `assets/img/home/k-${n}.jpg`;
  const THUMB = n => `assets/img/home/sm/k-${n}.jpg`;

  const ROOMS = [
    {
      key: 'living', name: 'Living Room', sub: 'Lounge & TV wall', icon: 'ph-couch', title: 'The Living Room',
      photos: [6523, 6524, 6530],
      desc: 'A bright, open living room with a large black sectional sofa, a TV feature wall, statement pendant lights and warm cove lighting in the ceiling. It opens onto the dining area, so everyone can stay together.',
      feats: [['ph-couch', 'Sectional sofa'], ['ph-television-simple', 'Wall-mounted TV'], ['ph-lightbulb', 'Feature lighting'], ['ph-snowflake', 'Air conditioning']]
    },
    {
      key: 'kitchen', name: 'Kitchen & Dining', sub: 'Cook & gather', icon: 'ph-cooking-pot', title: 'Kitchen & Dining',
      photos: [6534, 6533, 6531],
      desc: 'A fitted kitchen with plenty of cabinet space, a built-in oven and microwave, a cooker hood and a double-door fridge. There is a washing machine too, and a marble dining table for shared meals.',
      feats: [['ph-cooking-pot', 'Built-in oven & microwave'], ['ph-thermometer-cold', 'Double-door fridge'], ['ph-washing-machine', 'Washing machine'], ['ph-fork-knife', 'Marble dining table']]
    },
    {
      key: 'bedrooms', name: 'Bedrooms', sub: '4 bedrooms', icon: 'ph-bed', title: 'Four Bedrooms',
      photos: [6552, 6549, 6544, 6547, 6536, 6514],
      desc: 'Four calm, well-lit bedrooms with comfortable beds, fresh linen and ceiling lights. Each one has room to unwind, with air conditioning, a wall-mounted TV and generous wardrobe space.',
      feats: [['ph-bed', '4 bedrooms'], ['ph-snowflake', 'AC in the bedrooms'], ['ph-television-simple', 'Wall-mounted TVs'], ['ph-door', 'Wardrobe space']]
    },
    {
      key: 'bathrooms', name: 'Bathrooms', sub: 'Glass showers', icon: 'ph-shower', title: 'The Bathrooms',
      photos: [6553, 6539, 6521],
      desc: 'Clean, modern bathrooms finished in white tile, with walk-in glass shower enclosures, wall-hung basins and contemporary fittings.',
      feats: [['ph-shower', 'Glass shower enclosures'], ['ph-drop', 'Modern fittings'], ['ph-sparkle', 'Spotless on arrival'], ['ph-toilet', 'Guest toilet']]
    }
  ];

  function initSpaces() {
    const tabsBox = $('#spaceTabs');
    if (!tabsBox) return;

    tabsBox.innerHTML = ROOMS.map((r, i) => `
      <button class="space-tab" role="tab" id="tab-${r.key}" data-key="${r.key}"
              aria-selected="${i === 0}" aria-controls="spacePanel" tabindex="${i === 0 ? 0 : -1}">
        <span class="tab-ic"><i class="ph ${r.icon}"></i></span>
        <span>
          <strong>${r.name}</strong>
          <small>${r.sub}</small>
        </span>
      </button>`).join('');

    const tabs = $$('.space-tab', tabsBox);
    const img = $('#spaceImg');
    const thumbs = $('#spaceThumbs');
    const bodyEl = $('.space-body');
    let current = null, room = null, photo = 0;

    // Fade the big photo to a new source
    const swapImg = src => {
      if (reduceMotion) { img.src = src; return; }
      img.classList.add('fade');
      const pre = new Image();
      pre.src = src;
      const show = () => setTimeout(() => { img.src = src; requestAnimationFrame(() => img.classList.remove('fade')); }, 200);
      pre.complete ? show() : (pre.onload = show, pre.onerror = show);
    };

    const showPhoto = (i, animate = true) => {
      photo = (i + room.photos.length) % room.photos.length;
      const src = IMG(room.photos[photo]);
      animate ? swapImg(src) : (img.src = src);
      img.alt = `${room.title} at Kurex Apartment, photo ${photo + 1} of ${room.photos.length}`;
      $('#spaceChip').textContent = `${photo + 1} / ${room.photos.length} photos`;
      $$('button', thumbs).forEach((b, j) => b.setAttribute('aria-pressed', j === photo));
    };

    const render = r => {
      $('#spaceEyebrow').textContent = r.name;
      $('#spaceTitle').textContent = r.title;
      $('#spaceDesc').textContent = r.desc;
      $('#spaceFeats').innerHTML = r.feats.map(([ic, t]) => `<li><i class="ph ${ic}"></i>${t}</li>`).join('');
      thumbs.innerHTML = r.photos.map((n, j) =>
        `<button type="button" aria-label="Show photo ${j + 1}" aria-pressed="false"><img src="${THUMB(n)}" alt=""></button>`).join('');
      const priceEl = $('#spacePrice');
      priceEl.classList.toggle('soon', !rate);
      priceEl.innerHTML = rate ? `${money(rate)}<small>${unit}</small>` : '<i class="ph ph-clock"></i> Price coming soon';
    };

    thumbs.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) showPhoto($$('button', thumbs).indexOf(b));
    });

    // Swipe the big photo to move through a room's photos
    let sx = null;
    const media = $('.space-media');
    media.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    media.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showPhoto(photo + (dx < 0 ? 1 : -1));
      sx = null;
    });

    const select = (key, focus = false) => {
      const r = ROOMS.find(x => x.key === key);
      if (!r || key === current) return;
      const first = current === null;
      current = key; room = r;

      tabs.forEach(t => {
        const on = t.dataset.key === key;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      $('#spacePanel').setAttribute('aria-labelledby', 'tab-' + key);

      if (first || reduceMotion) { render(r); showPhoto(0, false); return; }

      bodyEl.classList.add('swap');
      setTimeout(() => {
        render(r);
        bodyEl.classList.remove('swap');
        showPhoto(0);
      }, 260);
    };

    tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.key)));
    tabsBox.addEventListener('keydown', e => {
      const i = tabs.findIndex(t => t.dataset.key === current);
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      if (n !== null) { e.preventDefault(); select(tabs[n].dataset.key, true); }
    });

    // Footer links ("Living Room", "Bedrooms"…) jump straight to the right tab
    $$('[data-goto]').forEach(a => a.addEventListener('click', () => select(a.dataset.goto)));

    select('living');
  }

  /* ------------------------------------------------------------------
     Dates: no past dates, check-out after check-in
     ------------------------------------------------------------------ */
  function initDates(form) {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    const iso = today.toISOString().slice(0, 10);
    const ci = form.elements.checkin, co = form.elements.checkout;
    ci.min = iso; co.min = iso;
    ci.addEventListener('change', () => {
      if (!ci.value) return;
      const next = new Date(ci.value + 'T00:00:00');
      next.setDate(next.getDate() + 1);
      next.setMinutes(next.getMinutes() - next.getTimezoneOffset());
      co.min = next.toISOString().slice(0, 10);
      if (co.value && co.value <= ci.value) co.value = '';
    });
  }

  const bookingMessage = d => {
    const n = stayNights(d.checkin, d.checkout);
    const lines = [
      'Hello Kurex Apartment! 👋',
      d.name ? `My name is ${d.name}.` : '',
      "I'd like to check availability for:",
      '',
      '• Space: Entire 4-Bedroom Duplex',
      `• Check-in: ${fmtDate(d.checkin)}`,
      `• Check-out: ${fmtDate(d.checkout)}`,
      n > 0 ? `• Nights: ${n}` : '',
      n > 0 && rate ? `• Estimated total: ${money(n * rate)} (${n} × ${money(rate)})` : '',
      `• Guests: ${d.guests}`,
      d.phone ? `• Phone: ${d.phone}` : '',
      d.email ? `• Email: ${d.email}` : '',
      d.message ? `\nNote: ${d.message}` : '',
      '',
      'Thank you!'
    ];
    return lines.filter((l, i) => l !== '' || lines[i - 1] !== '').join('\n').replace(/\n{3,}/g, '\n\n');
  };

  /* ------------------------------------------------------------------
     Hero quick-booking bar
     ------------------------------------------------------------------ */
  function initQuickBook() {
    const form = $('#quickBook');
    if (!form) return;
    initDates(form);

    // The Rate cell turns into a running total once both dates are picked
    const label = $('#qbRateLabel'), value = $('#qbRate');
    const updateRate = () => {
      if (!rate) { label.textContent = 'Entire duplex'; value.textContent = 'Price coming soon'; return; }
      const n = stayNights(form.elements.checkin.value, form.elements.checkout.value);
      label.textContent = n ? `${n} night${n > 1 ? 's' : ''} · Total` : 'Entire duplex';
      value.textContent = n ? money(n * rate) : `${money(rate)} ${unit}`;
    };
    form.addEventListener('change', updateRate);
    updateRate();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const bad = [];
      if (!d.checkin) bad.push(form.elements.checkin);
      if (!d.checkout || d.checkout <= d.checkin) bad.push(form.elements.checkout);
      $$('.field', form).forEach(f => f.classList.remove('invalid'));
      if (bad.length) {
        bad.forEach(el => el.closest('.field').classList.add('invalid'));
        bad[0].focus();
        if (bad[0].showPicker) { try { bad[0].showPicker(); } catch (_) {} }
        return;
      }
      openWA(bookingMessage(d));
    });
    form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
  }

  /* ------------------------------------------------------------------
     Contact form → WhatsApp
     ------------------------------------------------------------------ */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    const err = $('#formError');
    initDates(form);

    // Live estimate under the dates
    const est = $('#formEstimate');
    const updateEstimate = () => {
      if (!est) return;
      const n = stayNights(form.elements.checkin.value, form.elements.checkout.value);
      est.classList.toggle('has-total', !!(n && rate));
      est.innerHTML = !rate
        ? '<span><i class="ph ph-house-simple"></i> Entire 4-bedroom duplex</span><strong>Price coming soon</strong>'
        : n
          ? `<span><i class="ph ph-calculator"></i> ${n} night${n > 1 ? 's' : ''} × ${money(rate)}</span><strong>${money(n * rate)}</strong>`
          : `<span><i class="ph ph-house-simple"></i> Entire 4-bedroom duplex</span><strong>${money(rate)} ${unit}</strong>`;
    };
    form.addEventListener('change', updateEstimate);
    updateEstimate();

    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      Object.keys(d).forEach(k => { d[k] = String(d[k]).trim(); });
      const el = form.elements;
      const problems = [];
      $$('.invalid', form).forEach(x => x.classList.remove('invalid'));

      if (d.name.length < 2) problems.push([el.name, 'Please enter your name.']);
      if (digits(d.phone).length < 7) problems.push([el.phone, 'Please enter a valid phone number.']);
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) problems.push([el.email, 'That email address doesn’t look right.']);
      if (!d.checkin) problems.push([el.checkin, 'Please choose a check-in date.']);
      if (!d.checkout || d.checkout <= d.checkin) problems.push([el.checkout, 'Check-out must be after check-in.']);

      if (problems.length) {
        problems.forEach(([f]) => f.classList.add('invalid'));
        err.textContent = problems[0][1];
        problems[0][0].focus();
        return;
      }
      err.textContent = '';
      openWA(bookingMessage(d));
    });
    form.addEventListener('input', e => {
      e.target.classList.remove('invalid');
      if (!$('.invalid', form)) err.textContent = '';
    });
  }

  /* ------------------------------------------------------------------
     FAQ accordion
     ------------------------------------------------------------------ */
  function initAccordion() {
    $$('.acc-item').forEach(item => {
      const q = $('.acc-q', item);
      q.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        $$('.acc-item.open').forEach(o => {
          o.classList.remove('open');
          $('.acc-q', o).setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('open');
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Gallery lightbox
     ------------------------------------------------------------------ */
  function initLightbox() {
    const lb = $('#lightbox');
    const all = $$('.g-item');
    if (!lb || !all.length) return;
    const img = $('#lbImg'), cap = $('#lbCap');
    let idx = 0, lastFocus = null, items = all;

    // Only step through the photos the visitor can currently see
    const visible = () => all.filter(it => !it.hidden);

    const show = i => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      const thumb = $('img', it);
      const full = it.dataset.full || thumb.src;
      img.style.opacity = '0';
      const pre = new Image();
      pre.onload = pre.onerror = () => {
        img.src = full; img.alt = thumb.alt;
        cap.textContent = `${thumb.alt} · ${idx + 1} / ${items.length}`;
        img.style.transition = 'opacity .35s';
        requestAnimationFrame(() => { img.style.opacity = '1'; });
      };
      pre.src = full;
    };
    const open = it => {
      lastFocus = document.activeElement;
      items = visible();
      show(items.indexOf(it));
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      body.classList.add('lock');
      $('.lb-close', lb).focus({ preventScroll: true });
    };
    const close = () => {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      body.classList.remove('lock');
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    all.forEach(it => {
      it.setAttribute('aria-label', 'View photo: ' + $('img', it).alt);
      it.addEventListener('click', () => open(it));
    });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ------------------------------------------------------------------
     Gallery: room filters + "Show all photos"
     ------------------------------------------------------------------ */
  function initGallery() {
    const grid = $('#galleryGrid');
    if (!grid) return;
    const items = $$('.g-item', grid);
    const filters = $$('.g-filter');
    const more = $('#galleryMore');
    const PREVIEW = 12; // photos shown under "All" before "Show all"
    let filter = 'all', expanded = false;

    const apply = () => {
      items.forEach((it, i) => {
        const show = filter === 'all' ? (expanded || i < PREVIEW) : it.dataset.cat === filter;
        it.hidden = !show;
        if (show) it.classList.add('in'); // photos revealed later skip the scroll animation
      });
      filters.forEach(f => f.setAttribute('aria-pressed', f.dataset.filter === filter));
      if (more) more.parentElement.hidden = filter !== 'all' || expanded;
    };

    filters.forEach(f => f.addEventListener('click', () => { filter = f.dataset.filter; apply(); }));
    if (more) {
      $('#galleryCount').textContent = items.length;
      more.addEventListener('click', () => {
        expanded = true;
        apply();
        items[PREVIEW]?.focus({ preventScroll: true });
      });
    }
    // Leave the first screenful to the reveal animation; just hide the rest
    items.forEach((it, i) => { if (i >= PREVIEW) it.hidden = true; });
  }

  /* ------------------------------------------------------------------
     WhatsApp button: show the "Chat with us" tip once
     ------------------------------------------------------------------ */
  function initWaTip() {
    const fab = $('.wa-fab');
    const hero = $('.hero');
    if (!fab) return;
    // Wait until the visitor scrolls past the hero so the tip never covers the booking bar
    const onScroll = () => {
      if (window.scrollY < (hero ? hero.offsetHeight * 0.8 : 400)) return;
      window.removeEventListener('scroll', onScroll);
      fab.classList.add('tip');
      setTimeout(() => fab.classList.remove('tip'), 4500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  fillDetails();
  initHeader();
  initSidebar();
  initScrollSpy();
  initSpaces();
  initReveal();
  initQuickBook();
  initContactForm();
  initAccordion();
  initGallery();
  initLightbox();
  initWaTip();
})();
