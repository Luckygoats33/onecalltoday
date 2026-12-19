/*! One Call Today — shared site JS (Help Me, Pro Inquiry, Contact, GPS, listing contact) */
(function () {
  'use strict';

  var API_URL = 'https://onecalltoday-api.calluncgta-ask.workers.dev/api/contact';
  var TURNSTILE_SITEKEY = '0x4AAAAAAG28jBXMBER9mN78';
  var NOMINATIM_UA = 'OneCallToday/1.0 (will@supportwellnessglobal.com)';
  var ASK_EMAIL = 'will@supportwellnessglobal.com';
  var EMAIL_RE = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i;

  var PHASE1_TOWNS = [
    { slug: 'newport', label: 'Newport', lat: 44.6368, lon: -124.0535 },
    { slug: 'lincoln-city', label: 'Lincoln City', lat: 44.9581, lon: -124.0179 },
    { slug: 'depoe-bay', label: 'Depoe Bay', lat: 44.8084, lon: -124.0618 },
    { slug: 'toledo', label: 'Toledo', lat: 44.6215, lon: -123.9384 },
    { slug: 'south-beach', label: 'South Beach', lat: 44.6065, lon: -124.0523 },
    { slug: 'waldport', label: 'Waldport', lat: 44.4268, lon: -124.0687 },
    { slug: 'yachats', label: 'Yachats', lat: 44.3112, lon: -124.1040 },
    { slug: 'corvallis', label: 'Corvallis', lat: 44.5646, lon: -123.2620 },
    { slug: 'albany', label: 'Albany', lat: 44.6365, lon: -123.1059 },
    { slug: 'salem', label: 'Salem', lat: 44.9429, lon: -123.0351 },
    { slug: 'gleneden-beach', label: 'Gleneden Beach', lat: 44.8801, lon: -124.0337 },
    { slug: 'seal-rock', label: 'Seal Rock', lat: 44.4990, lon: -124.0832 },
    { slug: 'siletz', label: 'Siletz', lat: 44.7215, lon: -123.9198 }
  ];

  var PHASE1_DATALIST =
    '<datalist id="phase1-towns-datalist">' +
      PHASE1_TOWNS.map(function (t) {
        return '<option value="' + t.label + '"></option>';
      }).join('') +
    '</datalist>';

  var HELP_HTML =
    '<div class="modal-overlay" id="help-modal" hidden role="dialog" aria-modal="true" aria-labelledby="help-modal-title">' +
      '<div class="modal-dialog" role="document">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">&times;</button>' +
        '<div class="modal-body" data-help-form-wrap>' +
          '<h2 id="help-modal-title">Help me find a pro</h2>' +
          '<p class="modal-lead">Tell us what you need and we&rsquo;ll follow up to help connect you with local professionals.</p>' +
          '<form id="help-form" class="help-form">' +
            '<input type="text" name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<label>Trade<select name="trade" id="help-trade" required>' +
              '<option value="">Select a trade</option>' +
              '<option value="plumbing">Plumbing</option>' +
              '<option value="hvac">HVAC</option>' +
              '<option value="roofing">Roofing</option>' +
              '<option value="electrical">Electrical</option>' +
              '<option value="gutters">Gutters</option>' +
              '<option value="painting">Painting</option>' +
              '<option value="septic">Septic</option>' +
              '<option value="landscaping">Landscaping</option>' +
              '<option value="handyman">Handyman</option>' +
              '<option value="asphalt">Asphalt &amp; Driveways</option>' +
              '<option value="concrete">Concrete &amp; Hardscaping</option>' +
              '<option value="excavation">Excavation &amp; Site Prep</option>' +
              '<option value="fencing">Fencing</option>' +
              '<option value="sheds">Sheds &amp; Outdoor Structures</option>' +
              '<option value="general">General / Coastal Construction</option>' +
              '<option value="other">Other</option>' +
            '</select></label>' +
            '<label class="geo-field-label">Town or ZIP' +
              '<div class="where-input-row">' +
                '<input type="text" name="town" id="help-town" required placeholder="e.g. Newport or 97365" autocomplete="postal-code" list="phase1-towns-datalist">' +
                '<button type="button" class="btn-geo" data-geo-locate data-geo-target="help-town" aria-label="Use my location" title="Use my location">' +
                  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>' +
                '</button>' +
              '</div>' +
              '<span class="geo-msg" data-geo-msg hidden></span>' +
            '</label>' +
            '<label>Your name<input type="text" name="name" required autocomplete="name"></label>' +
            '<label>Phone <span class="opt">(or email below)</span><input type="tel" name="phone" autocomplete="tel" placeholder="(555) 555-5555"></label>' +
            '<label>Email <span class="opt">(optional if phone provided)</span><input type="email" name="email" autocomplete="email" placeholder="you@example.com"></label>' +
            '<label>Notes <span class="opt">(optional)</span><textarea name="notes" rows="3" placeholder="What needs fixing?"></textarea></label>' +
            '<div class="cf-turnstile-slot" data-turnstile-slot="help"></div>' +
            '<p class="form-error" data-form-error role="alert" hidden></p>' +
            '<button type="submit" class="btn btn-solid">Submit request</button>' +
          '</form>' +
        '</div>' +
        '<div class="modal-body" data-help-thanks hidden>' +
          '<h2>Request received</h2>' +
          '<p class="modal-lead">Thanks &mdash; we received your request and will follow up shortly. You can also browse <a href="LISTINGS_HREF">listings</a> and call featured partners direct.</p>' +
          '<button type="button" class="btn btn-solid" data-modal-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var ASK_HTML =
    '<div class="modal-overlay" id="ask-modal" hidden role="dialog" aria-modal="true" aria-labelledby="ask-modal-title">' +
      '<div class="modal-dialog" role="document">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">&times;</button>' +
        '<div class="modal-body" data-ask-form-wrap>' +
          '<h2 id="ask-modal-title">Get started with One Call Today</h2>' +
          '<p class="modal-lead">Send your details and we&rsquo;ll follow up shortly.</p>' +
          '<form id="ask-form" class="help-form">' +
            '<input type="text" name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<input type="hidden" name="form_type" id="ask-form-type" value="pro-inquiry">' +
            '<input type="hidden" name="package_price" id="ask-price" value="">' +
            '<input type="hidden" name="package_billing" id="ask-billing" value="">' +
            '<input type="hidden" name="state" id="ask-state" value="">' +
            '<input type="hidden" name="listing" id="ask-listing" value="">' +
            '<label>Your name<input type="text" name="name" required autocomplete="name"></label>' +
            '<label>Business name<input type="text" name="business" autocomplete="organization" placeholder="Your company name"></label>' +
            '<label>Email<input type="email" name="email" autocomplete="email" placeholder="you@business.com"></label>' +
            '<label>Phone <span class="opt">(optional if email provided)</span><input type="tel" name="phone" autocomplete="tel" placeholder="(555) 555-5555"></label>' +
            '<label>Package or inquiry<select name="package" id="ask-package" required>' +
              '<option value="Starter Website (Intro)">Starter Website — Intro ($997 one-time)</option>' +
              '<option value="Starter Website">Starter Website ($1,497 one-time)</option>' +
              '<option value="Growth Website">Growth Website ($2,997 one-time)</option>' +
              '<option value="Full SEO Website">Full SEO Website ($4,997 one-time)</option>' +
              '<option value="Featured Directory Listing">Featured Listing ($29/mo)</option>' +
              '<option value="Featured+ Directory Listing">Featured+ Listing ($49/mo)</option>' +
              '<option value="Free directory listing claim">Free directory listing claim</option>' +
              '<option value="General inquiry">General inquiry / Not sure yet</option>' +
            '</select></label>' +
            '<label>Current website or domain <span class="opt">(optional)</span><input type="text" name="current_website" id="ask-current-website" autocomplete="url" placeholder="e.g. yourbusiness.com"></label>' +
            '<label>Details <span class="opt">(trade, towns, or questions)</span><textarea name="message" rows="3" placeholder="Tell us your trade, service area, or questions"></textarea></label>' +
            '<div class="cf-turnstile-slot" data-turnstile-slot="ask"></div>' +
            '<p class="form-error" data-form-error role="alert" hidden></p>' +
            '<button type="submit" class="btn btn-solid">Send inquiry</button>' +
            '<p class="form-fallback-note">Prefer email? <a href="mailto:' + ASK_EMAIL + '">' + ASK_EMAIL + '</a></p>' +
          '</form>' +
        '</div>' +
        '<div class="modal-body" data-ask-thanks hidden>' +
          '<h2>Inquiry received</h2>' +
          '<p class="modal-lead">Thanks &mdash; we received your inquiry and will follow up shortly.</p>' +
          '<button type="button" class="btn btn-solid" data-modal-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var CONTACT_HTML =
    '<div class="modal-overlay" id="contact-modal" hidden role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">' +
      '<div class="modal-dialog" role="document">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">&times;</button>' +
        '<div class="modal-body">' +
          '<p class="contact-modal-kicker" id="contact-modal-trade"></p>' +
          '<h2 id="contact-modal-title"></h2>' +
          '<p class="contact-modal-town" id="contact-modal-town"></p>' +
          '<a class="btn btn-gold contact-modal-phone" id="contact-modal-phone" href="#"></a>' +
          '<p id="contact-modal-web-wrap" hidden><a id="contact-modal-web" href="#" rel="noopener" target="_blank"></a></p>' +
          '<p class="modal-lead" id="contact-modal-blurb"></p>' +
          '<button type="button" class="btn btn-outline" data-modal-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  // Turnstile loader & per-slot widget manager
  var tsLoading = false;
  var tsCallbacks = [];
  var tsWidgets = {};
  var tsTokens = {};

  function loadTurnstile(cb) {
    if (window.turnstile && typeof window.turnstile.render === 'function') {
      cb();
      return;
    }
    tsCallbacks.push(cb);
    if (tsLoading) return;
    tsLoading = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = function () {
      var cbs = tsCallbacks.slice();
      tsCallbacks = [];
      cbs.forEach(function (fn) { try { fn(); } catch (e) {} });
    };
    document.head.appendChild(s);
  }

  function mountTurnstile(slotEl, key) {
    if (!slotEl) return;
    loadTurnstile(function () {
      if (!window.turnstile || typeof window.turnstile.render !== 'function') return;
      if (tsWidgets[key] != null) {
        try {
          tsTokens[key] = '';
          window.turnstile.reset(tsWidgets[key]);
        } catch (e) {}
        return;
      }
      slotEl.innerHTML = '';
      tsTokens[key] = '';
      try {
        tsWidgets[key] = window.turnstile.render(slotEl, {
          sitekey: TURNSTILE_SITEKEY,
          theme: 'light',
          callback: function (token) { tsTokens[key] = token || ''; },
          'expired-callback': function () { tsTokens[key] = ''; },
          'error-callback': function () { tsTokens[key] = ''; }
        });
      } catch (e) {}
    });
  }

  function resetTurnstile(key) {
    tsTokens[key] = '';
    if (tsWidgets[key] != null && window.turnstile && typeof window.turnstile.reset === 'function') {
      try { window.turnstile.reset(tsWidgets[key]); } catch (e) {}
    }
  }

  function getAttribution() {
    var out = {};
    try {
      var sp = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) {
        var v = sp.get(k);
        if (v) out[k] = v;
      });
    } catch (e) {}
    return out;
  }

  function trackEvent(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) {}
  }
  window.octTrack = trackEvent;

  function depthPrefix() {
    var path = location.pathname || '';
    if (/\/oregon-coast\/[^/]+\/[^/]+/.test(path)) return '../../../';
    if (/\/oregon-coast\/[^/]+/.test(path)) return '../../';
    if (/\/states\/[^/]+\//.test(path) || /\/states\/[^/]+\.html$/.test(path)) return '../../';
    if (/\/states\//.test(path) || /\/towns\//.test(path)) return '../';
    if (/^\/(pros|guides)\/[^/]+/.test(path)) return '../../';
    if (/^\/guides\/?$/.test(path)) return '../';
    return '';
  }

  function detectPageState() {
    var m = (location.pathname || '').match(/\/states\/([a-z0-9-]+)\/?/);
    if (!m) return '';
    return m[1].replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function ensureModals() {
    var prefix = depthPrefix();
    if (!document.getElementById('phase1-towns-datalist')) {
      var dl = document.createElement('div');
      dl.innerHTML = PHASE1_DATALIST;
      document.body.appendChild(dl.firstChild);
    }
    if (!document.getElementById('help-modal')) {
      var wrap = document.createElement('div');
      wrap.innerHTML = HELP_HTML.replace('LISTINGS_HREF', prefix + 'listings');
      document.body.appendChild(wrap.firstChild);
    }
    if (!document.getElementById('ask-modal')) {
      var wrapAsk = document.createElement('div');
      wrapAsk.innerHTML = ASK_HTML;
      document.body.appendChild(wrapAsk.firstChild);
    }
    if (!document.getElementById('contact-modal')) {
      var wrap2 = document.createElement('div');
      wrap2.innerHTML = CONTACT_HTML;
      document.body.appendChild(wrap2.firstChild);
    }
  }

  function openModal(el) {
    if (!el) return;
    el.hidden = false;
    el.classList.add('is-open');
    document.documentElement.classList.add('modal-open');
    var focusable = el.querySelector('input:not([type="hidden"]):not(.hp-field), select, textarea, button');
    if (focusable) try { focusable.focus(); } catch (e) {}
  }

  function closeModal(el) {
    if (!el) return;
    el.hidden = true;
    el.classList.remove('is-open');
    if (!document.querySelector('.modal-overlay.is-open')) {
      document.documentElement.classList.remove('modal-open');
    }
  }

  function closeAll() {
    document.querySelectorAll('.modal-overlay').forEach(closeModal);
  }

  function setFormError(form, msg) {
    var box = form && form.querySelector('[data-form-error]');
    if (!box) return;
    if (!msg) {
      box.hidden = true;
      box.textContent = '';
    } else {
      box.hidden = false;
      box.textContent = msg;
    }
  }

  function postLead(payload) {
    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data || !data.ok) {
          throw new Error((data && data.error) || 'Could not send your request right now. Please try again.');
        }
        return data;
      });
    });
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad;
    var dLon = (lon2 - lon1) * toRad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function closestPhase1(lat, lon) {
    var best = null;
    var bestD = Infinity;
    PHASE1_TOWNS.forEach(function (t) {
      var d = haversineKm(lat, lon, t.lat, t.lon);
      if (d < bestD) { bestD = d; best = t; }
    });
    return bestD <= 80 ? best : null;
  }

  function setGeoMsg(btn, text, isError) {
    var root = btn.closest('.hero-search-field, .geo-field-label, label, .where-wrap') || btn.parentElement;
    var msg = root && root.querySelector('[data-geo-msg]');
    if (!msg) msg = document.querySelector('[data-geo-msg]');
    if (!msg) return;
    if (!text) {
      msg.hidden = true;
      msg.textContent = '';
      return;
    }
    msg.hidden = false;
    msg.textContent = text;
    msg.classList.toggle('is-error', !!isError);
  }

  function fillWhereInput(input, placeLabel, lat, lon) {
    if (!input) return;
    input.value = placeLabel || '';
    var match = closestPhase1(lat, lon);
    if (match) {
      var lower = (placeLabel || '').toLowerCase();
      if (lower.indexOf(match.label.toLowerCase()) !== -1 || !placeLabel) {
        input.value = match.label + ', OR';
      }
      var sel = document.getElementById('q-town-select');
      if (sel) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value === match.slug) {
            sel.selectedIndex = i;
            break;
          }
        }
      }
    }
    try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
  }

  function reverseGeocode(lat, lon) {
    var url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' +
      encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon) + '&zoom=10&addressdetails=1';
    return fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': NOMINATIM_UA
      }
    }).then(function (res) {
      if (!res.ok) throw new Error('geocode failed');
      return res.json();
    }).then(function (data) {
      var a = data.address || {};
      var city = a.city || a.town || a.village || a.hamlet || a.municipality || a.county || '';
      var state = a.state || a.region || '';
      return city && state ? (city + ', ' + state) : (city || state || data.display_name || '');
    });
  }

  function runGeolocate(btn) {
    var targetId = btn.getAttribute('data-geo-target') || 'q-town';
    var input = document.getElementById(targetId) ||
      document.querySelector('input[name="town"], input[name="q"]');
    setGeoMsg(btn, '');
    if (!window.isSecureContext && location.protocol !== 'https:') {
      setGeoMsg(btn, 'Location blocked — type a town or ZIP', true);
      return;
    }
    if (!navigator.geolocation) {
      setGeoMsg(btn, 'Location blocked — type a town or ZIP', true);
      return;
    }
    btn.disabled = true;
    btn.classList.add('is-loading');
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var lat = pos.coords.latitude;
        var lon = pos.coords.longitude;
        reverseGeocode(lat, lon)
          .then(function (label) {
            fillWhereInput(input, label, lat, lon);
            setGeoMsg(btn, '');
          })
          .catch(function () {
            var match = closestPhase1(lat, lon);
            fillWhereInput(input, match ? match.label + ', OR' : (lat.toFixed(3) + ', ' + lon.toFixed(3)), lat, lon);
            setGeoMsg(btn, '');
          })
          .finally(function () {
            btn.disabled = false;
            btn.classList.remove('is-loading');
          });
      },
      function () {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        setGeoMsg(btn, 'Location blocked — type a town or ZIP', true);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }

  var helpLoadedAt = Date.now();
  function openHelpModal(opts) {
    var modal = document.getElementById('help-modal');
    if (!modal) return;
    var formWrap = modal.querySelector('[data-help-form-wrap]');
    var thanks = modal.querySelector('[data-help-thanks]');
    var form = document.getElementById('help-form');
    if (formWrap) formWrap.hidden = false;
    if (thanks) thanks.hidden = true;
    if (form) {
      setFormError(form, '');
      if (opts && opts.trade && opts.trade !== 'all') {
        var tradeSel = form.querySelector('select[name="trade"]');
        if (tradeSel) {
          for (var i = 0; i < tradeSel.options.length; i++) {
            if (tradeSel.options[i].value === opts.trade) {
              tradeSel.selectedIndex = i;
              break;
            }
          }
        }
      }
      if (opts && opts.town && opts.town !== 'all') {
        var townIn = form.querySelector('input[name="town"]');
        if (townIn) townIn.value = opts.town;
      }
    }
    helpLoadedAt = Date.now();
    mountTurnstile(modal.querySelector('[data-turnstile-slot="help"]'), 'help');
    openModal(modal);
  }
  window.openHelpMe = openHelpModal;

  function wireHelp() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-help-open]');
      if (!btn) return;
      e.preventDefault();
      openHelpModal({
        trade: btn.getAttribute('data-help-trade') || '',
        town: btn.getAttribute('data-help-town') || ''
      });
    });

    var form = document.getElementById('help-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        setFormError(form, '');
        var fd = new FormData(form);
        var trade = (fd.get('trade') || '').toString().trim();
        var town = (fd.get('town') || '').toString().trim();
        var name = (fd.get('name') || '').toString().trim();
        var phone = (fd.get('phone') || '').toString().trim();
        var email = (fd.get('email') || '').toString().trim();
        var notes = (fd.get('notes') || '').toString().trim();
        var website = (fd.get('website') || '').toString();

        if (!trade) { setFormError(form, 'Please select a trade.'); return; }
        if (!town) { setFormError(form, 'Please enter your town or ZIP code.'); return; }
        if (!name) { setFormError(form, 'Please enter your name.'); return; }
        if (!phone && !email) { setFormError(form, 'Please enter a phone number or email address.'); return; }
        if (email && !EMAIL_RE.test(email)) { setFormError(form, 'Please enter a valid email address.'); return; }
        if (phone && phone.replace(/\D/g, '').length < 7) { setFormError(form, 'Please enter a valid phone number.'); return; }

        var submitBtn = form.querySelector('button[type="submit"]');
        var origLabel = submitBtn ? submitBtn.textContent : 'Submit request';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

        postLead({
          form_type: 'help-me',
          form_name: 'Help Me',
          trade: trade,
          town: town,
          name: name,
          phone: phone,
          email: email,
          notes: notes,
          message: notes,
          website: website,
          _loaded_at: helpLoadedAt,
          cf_turnstile_token: tsTokens.help || '',
          source: location.pathname,
          page_url: location.href,
          referrer: document.referrer || '',
          attribution: getAttribution()
        }).then(function () {
          var modal = document.getElementById('help-modal');
          var formWrap = modal.querySelector('[data-help-form-wrap]');
          var thanks = modal.querySelector('[data-help-thanks]');
          form.reset();
          resetTurnstile('help');
          trackEvent('help_me_submit', { trade: trade, town: town });
          if (formWrap) formWrap.hidden = true;
          if (thanks) thanks.hidden = false;
        }).catch(function (err) {
          setFormError(form, (err && err.message) || 'Could not send your request. Please try again.');
          resetTurnstile('help');
        }).finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
        });
      });
    }
  }

  function matchPackageOption(sel, rawPkg) {
    if (!sel || !rawPkg) return;
    var target = rawPkg.toLowerCase();
    for (var i = 0; i < sel.options.length; i++) {
      var val = sel.options[i].value.toLowerCase();
      if (val === target || val.indexOf(target) === 0 || target.indexOf(val) === 0) {
        sel.selectedIndex = i;
        return;
      }
    }
    // Add custom option if not found
    var opt = document.createElement('option');
    opt.value = rawPkg;
    opt.textContent = rawPkg;
    sel.appendChild(opt);
    sel.value = rawPkg;
  }

  var askLoadedAt = Date.now();
  function wireAsk() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-ask-open]');
      if (!btn) return;
      e.preventDefault();
      var pkg = btn.getAttribute('data-ask-package') || 'Featured Directory Listing';
      var formType = btn.getAttribute('data-ask-form-type') || 'pro-inquiry';
      var price = btn.getAttribute('data-ask-price') || '';
      var billing = btn.getAttribute('data-ask-billing') || '';
      var st = btn.getAttribute('data-ask-state') || detectPageState();
      var listing = btn.getAttribute('data-ask-listing') || '';
      var modal = document.getElementById('ask-modal');
      if (!modal) return;
      var formWrap = modal.querySelector('[data-ask-form-wrap]');
      var thanks = modal.querySelector('[data-ask-thanks]');
      var form = document.getElementById('ask-form');
      if (formWrap) formWrap.hidden = false;
      if (thanks) thanks.hidden = true;
      if (form) setFormError(form, '');
      var sel = document.getElementById('ask-package');
      matchPackageOption(sel, pkg);
      var stIn = document.getElementById('ask-state');
      if (stIn) stIn.value = st;
      var liIn = document.getElementById('ask-listing');
      if (liIn) liIn.value = listing;
      var ftIn = document.getElementById('ask-form-type');
      if (ftIn) ftIn.value = formType;
      var prIn = document.getElementById('ask-price');
      if (prIn) prIn.value = price;
      var blIn = document.getElementById('ask-billing');
      if (blIn) blIn.value = billing;
      var title = document.getElementById('ask-modal-title');
      if (title) {
        title.textContent = st && pkg.toLowerCase().indexOf('featured') === 0
          ? 'Get Featured in ' + st
          : 'Inquire about ' + pkg;
      }
      askLoadedAt = Date.now();
      mountTurnstile(modal.querySelector('[data-turnstile-slot="ask"]'), 'ask');
      openModal(modal);
    });

    var form = document.getElementById('ask-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        setFormError(form, '');
        var fd = new FormData(form);
        var name = (fd.get('name') || '').toString().trim();
        var business = (fd.get('business') || '').toString().trim();
        var email = (fd.get('email') || '').toString().trim();
        var phone = (fd.get('phone') || '').toString().trim();
        var pkg = (fd.get('package') || 'General inquiry').toString().trim();
        var state = (fd.get('state') || '').toString().trim();
        var listing = (fd.get('listing') || '').toString().trim();
        var formType = (fd.get('form_type') || 'pro-inquiry').toString().trim() || 'pro-inquiry';
        var pkgPrice = (fd.get('package_price') || '').toString().trim();
        var pkgBilling = (fd.get('package_billing') || '').toString().trim();
        var currentWebsite = (fd.get('current_website') || '').toString().trim();
        var message = (fd.get('message') || '').toString().trim();
        var website = (fd.get('website') || '').toString();

        if (!name) { setFormError(form, 'Please enter your name.'); return; }
        if (!email && !phone) { setFormError(form, 'Please enter an email address or phone number.'); return; }
        if (email && !EMAIL_RE.test(email)) { setFormError(form, 'Please enter a valid email address.'); return; }
        if (phone && phone.replace(/\D/g, '').length < 7) { setFormError(form, 'Please enter a valid phone number.'); return; }

        var submitBtn = form.querySelector('button[type="submit"]');
        var origLabel = submitBtn ? submitBtn.textContent : 'Send inquiry';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

        postLead({
          form_type: formType,
          form_name: (formType === 'website-package' ? 'Website Package: ' : 'Pro Inquiry: ') + pkg,
          name: name,
          business: business,
          email: email,
          phone: phone,
          package: pkg,
          plan: pkg,
          package_price: pkgPrice,
          package_billing: pkgBilling,
          current_website: currentWebsite,
          state: state,
          listing: listing,
          message: message,
          website: website,
          _loaded_at: askLoadedAt,
          cf_turnstile_token: tsTokens.ask || '',
          source: location.pathname,
          page_url: location.href,
          referrer: document.referrer || '',
          attribution: getAttribution()
        }).then(function () {
          var modal = document.getElementById('ask-modal');
          var formWrap = modal.querySelector('[data-ask-form-wrap]');
          var thanks = modal.querySelector('[data-ask-thanks]');
          form.reset();
          resetTurnstile('ask');
          trackEvent('pro_inquiry_submit', { form_type: formType, package: pkg, billing_type: pkgBilling || 'unspecified' });
          if (formWrap) formWrap.hidden = true;
          if (thanks) thanks.hidden = false;
        }).catch(function (err) {
          setFormError(form, (err && err.message) || 'Could not send your inquiry. Please try again.');
          resetTurnstile('ask');
        }).finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
        });
      });
    }
  }

  function wireInlineContact() {
    var form = document.getElementById('contact-page-form');
    if (!form) return;
    var loadedAt = Date.now();
    mountTurnstile(form.querySelector('[data-turnstile-slot="contact"]'), 'contact');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setFormError(form, '');
      var fd = new FormData(form);
      var topic = (fd.get('package') || 'General inquiry').toString().trim();
      var name = (fd.get('name') || '').toString().trim();
      var business = (fd.get('business') || '').toString().trim();
      var email = (fd.get('email') || '').toString().trim();
      var phone = (fd.get('phone') || '').toString().trim();
      var message = (fd.get('message') || '').toString().trim();
      var website = (fd.get('website') || '').toString();

      if (!name) { setFormError(form, 'Please enter your name.'); return; }
      if (!email && !phone) { setFormError(form, 'Please enter an email address or phone number.'); return; }
      if (email && !EMAIL_RE.test(email)) { setFormError(form, 'Please enter a valid email address.'); return; }
      if (phone && phone.replace(/\D/g, '').length < 7) { setFormError(form, 'Please enter a valid phone number.'); return; }
      if (!message) { setFormError(form, 'Please enter a short message.'); return; }

      var submitBtn = form.querySelector('button[type="submit"]');
      var origLabel = submitBtn ? submitBtn.textContent : 'Send message';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

      postLead({
        form_type: 'pro-inquiry',
        form_name: 'Contact: ' + topic,
        name: name,
        business: business,
        email: email,
        phone: phone,
        package: topic,
        plan: topic,
        message: message,
        website: website,
        _loaded_at: loadedAt,
        cf_turnstile_token: tsTokens.contact || '',
        source: location.pathname,
        page_url: location.href,
        referrer: document.referrer || '',
        attribution: getAttribution()
      }).then(function () {
        form.reset();
        resetTurnstile('contact');
        var wrap = document.querySelector('[data-contact-form-wrap]');
        var thanks = document.querySelector('[data-contact-thanks]');
        if (wrap) wrap.hidden = true;
        if (thanks) thanks.hidden = false;
      }).catch(function (err) {
        setFormError(form, (err && err.message) || 'Could not send your message. Please try again.');
        resetTurnstile('contact');
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
      });
    });
  }

  function readListingData(article) {
    var name = article.getAttribute('data-name') || (article.querySelector('h3') && article.querySelector('h3').textContent.trim()) || '';
    var phone = article.getAttribute('data-phone') || '';
    var website = article.getAttribute('data-website') || '';
    var trade = article.getAttribute('data-trade-label') || '';
    var town = article.getAttribute('data-town-label') || '';
    var blurb = article.getAttribute('data-blurb') || '';
    if (!phone) {
      var tel = article.querySelector('a[href^="tel:"]');
      if (tel) phone = tel.getAttribute('href').replace(/^tel:/, '');
    }
    if (!website) {
      var ext = article.querySelector('a[href^="http"]');
      if (ext) website = ext.getAttribute('href');
    }
    return { name: name, phone: phone, website: website, trade: trade, town: town, blurb: blurb };
  }

  function formatPhoneDisplay(raw) {
    var digits = (raw || '').replace(/\D/g, '');
    if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1);
    if (digits.length === 10) return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
    return raw;
  }

  function wireListingContact() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-contact-open]');
      if (!btn) return;
      var article = btn.closest('article.listing');
      if (!article) return;
      e.preventDefault();
      var d = readListingData(article);
      var modal = document.getElementById('contact-modal');
      if (!modal) return;
      var t = document.getElementById('contact-modal-title');
      var tr = document.getElementById('contact-modal-trade');
      var tn = document.getElementById('contact-modal-town');
      var ph = document.getElementById('contact-modal-phone');
      var ww = document.getElementById('contact-modal-web-wrap');
      var wl = document.getElementById('contact-modal-web');
      var bl = document.getElementById('contact-modal-blurb');
      if (t) t.textContent = d.name;
      if (tr) tr.textContent = d.trade;
      if (tn) tn.textContent = d.town;
      if (ph) {
        if (d.phone) {
          ph.hidden = false;
          ph.href = 'tel:' + d.phone;
          ph.textContent = 'Call ' + formatPhoneDisplay(d.phone);
        } else {
          ph.hidden = true;
        }
      }
      if (ww && wl) {
        if (d.website) {
          ww.hidden = false;
          wl.href = d.website;
          wl.textContent = d.website.replace(/^https?:\/\//, '').replace(/\/$/, '');
        } else {
          ww.hidden = true;
        }
      }
      if (bl) bl.textContent = d.blurb;
      openModal(modal);
    });
  }

  function wireModalChrome() {
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-modal-close]')) {
        var overlay = e.target.closest('.modal-overlay');
        closeModal(overlay);
      } else if (e.target.classList && e.target.classList.contains('modal-overlay')) {
        closeModal(e.target);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  function wireNavToggle() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false);
    });
  }

  function wireGeolocate() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-geo-locate]');
      if (!btn) return;
      e.preventDefault();
      runGeolocate(btn);
    });
  }


  function ensureMobileStickyBar() {
    var path = location.pathname || '/';
    if (/\/admin\b|\/privacy|\/terms/.test(path)) return;
    if (document.getElementById('oct-mobile-sticky')) return;
    var prefix = depthPrefix();
    var onListings = /\/listings(\.html)?$/.test(path);
    var findHref = onListings ? '#filter-state' : (prefix + 'listings');
    var bar = document.createElement('div');
    bar.id = 'oct-mobile-sticky';
    bar.className = 'mobile-sticky-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Quick actions');
    bar.innerHTML =
      '<a class="msb-btn msb-find" href="' + findHref + '">Find a Pro</a>' +
      '<button type="button" class="msb-btn msb-help" data-help-open>Help Me</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-mobile-sticky');
  }


  function slugifyPro(s) {
    return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72);
  }

  function sendProEvent(eventType, info) {
    try {
      var slug = (info && info.pro_slug) ? String(info.pro_slug).toLowerCase() : slugifyPro(info && info.pro_name);
      if (!slug || slug.length < 2) return;
      var payload = JSON.stringify({
        event_type: eventType,
        pro_slug: slug,
        pro_name: (info && info.pro_name) || slug,
        trade: (info && info.trade) || '',
        town: (info && info.town) || '',
        page_path: (location.pathname || '/')
      });
      var endpoint = 'https://onecalltoday-api.calluncgta-ask.workers.dev/api/event';
      if (navigator.sendBeacon) {
        var sent = navigator.sendBeacon(endpoint, new Blob([payload], { type: 'text/plain;charset=UTF-8' }));
        if (sent) return;
      }
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: payload, keepalive: true, mode: 'cors' }).catch(function () {});
    } catch (err) {}
  }

  function trackProfileView() {
    var body = document.body;
    if (!body) return;
    var slug = body.getAttribute('data-pro-profile');
    if (!slug) return;
    sendProEvent('profile_view', {
      pro_slug: slug,
      pro_name: body.getAttribute('data-pro-name') || slug,
      trade: body.getAttribute('data-pro-trade') || '',
      town: body.getAttribute('data-pro-town') || ''
    });
  }

  function wireConversionEvents() {
    document.addEventListener('click', function (e) {
      var quoteBtn = e.target.closest('[data-quote-open]');
      if (quoteBtn) {
        e.preventDefault();
        e.stopPropagation();
        var biz = quoteBtn.getAttribute('data-quote-business') || '';
        var tr = quoteBtn.getAttribute('data-quote-trade') || '';
        var tw = quoteBtn.getAttribute('data-quote-town') || '';
        var qSlug = quoteBtn.getAttribute('data-pro-slug') || (quoteBtn.closest('article.listing') ? quoteBtn.closest('article.listing').id : '') || slugifyPro(biz);
        trackEvent('listing_quote_click', { business: biz, trade: tr, town: tw });
        sendProEvent('quote_click', { pro_slug: qSlug, pro_name: biz, trade: tr, town: tw });
        openHelpModal({ trade: tr, town: tw, business: biz });
        return;
      }
      var telLink = e.target.closest('a[href^="tel:"]');
      if (telLink) {
        var art = telLink.closest('article.listing');
        var bizName = art ? (art.getAttribute('data-name') || (art.querySelector('h3') ? art.querySelector('h3').textContent.trim() : '')) : (document.getElementById('contact-modal-title') ? document.getElementById('contact-modal-title').textContent.trim() : '');
        var trName = art ? (art.getAttribute('data-trade') || '') : '';
        var twName = art ? (art.getAttribute('data-town') || '') : '';
        var cSlug = telLink.getAttribute('data-pro-slug') || (art ? art.id : '') || (document.body ? document.body.getAttribute('data-pro-profile') : '') || slugifyPro(bizName);
        var cName = bizName || (document.body ? document.body.getAttribute('data-pro-name') : '') || cSlug;
        var cTrade = trName || (document.body ? document.body.getAttribute('data-pro-trade') : '') || '';
        var cTown = twName || (document.body ? document.body.getAttribute('data-pro-town') : '') || '';
        trackEvent('listing_call_click', { business: cName, trade: cTrade, town: cTown, phone: telLink.getAttribute('href') });
        sendProEvent('call_click', { pro_slug: cSlug, pro_name: cName, trade: cTrade, town: cTown });
      }
    });

    var heroForm = document.querySelector('form.hero-search');
    if (heroForm) {
      heroForm.addEventListener('submit', function () {
        var trEl = heroForm.querySelector('[name="trade"]');
        var twEl = heroForm.querySelector('[name="town"]');
        trackEvent('hero_search', {
          trade: trEl ? trEl.value : 'all',
          town: twEl ? twEl.value.trim() : ''
        });
      });
    }
  }


  // ——— Phase 3: Inline Quick-Quote strips + Listing Claim modal ———
  var inlineLoadedAt = {};

  function slugifyName(s) {
    return String(s || '').toLowerCase().replace(/&amp;/g, 'and').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function lazyMountTurnstile(slotEl, key) {
    if (!slotEl || slotEl.getAttribute('data-ts-mounted')) return;
    slotEl.setAttribute('data-ts-mounted', '1');
    mountTurnstile(slotEl, key);
  }

  function wireInlineQuotes() {
    var forms = Array.prototype.slice.call(document.querySelectorAll('form[data-inline-quote]'));
    if (!forms.length) return;
    forms.forEach(function (form, idx) {
      var key = 'inline-' + idx;
      form.setAttribute('data-ts-key', key);
      inlineLoadedAt[key] = Date.now();
      var slot = form.querySelector('[data-turnstile-slot="inline-quote"]');
      var start = function () { lazyMountTurnstile(slot, key); };
      if ('IntersectionObserver' in window && slot) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { start(); io.disconnect(); }
          });
        }, { rootMargin: '300px 0px' });
        io.observe(slot);
      }
      form.addEventListener('focusin', start);
      form.addEventListener('pointerdown', start);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        setFormError(form, '');
        start();
        var fd = new FormData(form);
        var name = (fd.get('name') || '').toString().trim();
        var phone = (fd.get('phone') || '').toString().trim();
        var email = (fd.get('email') || '').toString().trim();
        var message = (fd.get('message') || '').toString().trim();
        var trade = (fd.get('trade') || form.getAttribute('data-trade') || '').toString().trim();
        var town = (fd.get('town') || form.getAttribute('data-town') || '').toString().trim();
        var business = (fd.get('business') || form.getAttribute('data-business') || '').toString().trim();
        var website = (fd.get('website') || '').toString();

        if (!name) { setFormError(form, 'Please enter your name.'); return; }
        if (!phone && !email) { setFormError(form, 'Please enter a phone number or email address (email gets an instant confirmation).'); return; }
        if (email && !EMAIL_RE.test(email)) { setFormError(form, 'Please enter a valid email address.'); return; }
        if (phone && phone.indexOf('@') !== -1) {
          if (!email && EMAIL_RE.test(phone)) { email = phone; phone = ''; }
        }
        if (phone && phone.replace(/\D/g, '').length < 7) { setFormError(form, 'Please enter a valid phone number.'); return; }

        var submitBtn = form.querySelector('button[type="submit"]');
        var origLabel = submitBtn ? submitBtn.textContent : 'Request Free Quote';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

        postLead({
          form_type: 'inline-quote',
          form_name: 'Inline Quick Quote',
          trade: trade,
          town: town,
          business: business,
          name: name,
          phone: phone,
          email: email,
          message: message,
          notes: message,
          website: website,
          _loaded_at: inlineLoadedAt[key] || Date.now(),
          cf_turnstile_token: tsTokens[key] || '',
          source: location.pathname,
          page_url: location.href,
          referrer: document.referrer || '',
          attribution: getAttribution()
        }).then(function () {
          trackEvent('inline_quote_submit', { trade: trade, town: town, business: business });
          var body = document.body;
          var proSlug = form.getAttribute('data-pro-slug') || (body && body.getAttribute('data-pro-profile')) || '';
          if (proSlug) {
            var proName = business || (body && body.getAttribute('data-pro-name')) || proSlug;
            sendProEvent('quote_click', { pro_slug: proSlug, pro_name: proName, trade: trade, town: town });
            sendProEvent('inline_quote_submit', { pro_slug: proSlug, pro_name: proName, trade: trade, town: town });
          }
          var fields = form.querySelector('[data-iqs-fields]');
          var ok = form.querySelector('[data-iqs-success]');
          if (fields) fields.hidden = true;
          if (ok) ok.hidden = false;
          form.reset();
        }).catch(function (err) {
          setFormError(form, (err && err.message) || 'Could not send your request right now. Please try again.');
          resetTurnstile(key);
        }).finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
        });
      });
    });
  }

  var CLAIM_HTML =
    '<div class="modal-overlay" id="claim-modal" hidden role="dialog" aria-modal="true" aria-labelledby="claim-modal-title">' +
      '<div class="modal-dialog" role="document">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">&times;</button>' +
        '<div class="modal-body" data-claim-form-wrap>' +
          '<h2 id="claim-modal-title">Claim &amp; upgrade this listing</h2>' +
          '<p class="modal-lead">Own this business? Tell us what you&rsquo;d like and we&rsquo;ll follow up about your listing.</p>' +
          '<p class="claim-summary" data-claim-summary></p>' +
          '<form id="claim-form" class="help-form">' +
            '<input type="text" name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<input type="hidden" name="business" id="claim-business" value="">' +
            '<input type="hidden" name="ccb" id="claim-ccb" value="">' +
            '<input type="hidden" name="town" id="claim-town" value="">' +
            '<input type="hidden" name="trade" id="claim-trade" value="">' +
            '<label>Business name<input type="text" name="business_display" id="claim-business-display" autocomplete="organization" required></label>' +
            '<label>Owner name<input type="text" name="name" required autocomplete="name"></label>' +
            '<label>Email<input type="email" name="email" autocomplete="email" placeholder="you@business.com"></label>' +
            '<label>Phone <span class="opt">(optional if email provided)</span><input type="tel" name="phone" autocomplete="tel"></label>' +
            '<label>What would you like?<select name="package" id="claim-interest" required>' +
              '<option value="Featured Listing">Featured Listing</option>' +
              '<option value="Featured+ Exclusive">Featured+ Exclusive</option>' +
              '<option value="Website + Featured Bundle">Website + Featured Bundle</option>' +
              '<option value="Update Listing Info">Update Listing Info</option>' +
            '</select></label>' +
            '<label>Details <span class="opt">(optional)</span><textarea name="message" rows="2" placeholder="Anything we should know or update?"></textarea></label>' +
            '<div class="cf-turnstile-slot" data-turnstile-slot="claim"></div>' +
            '<p class="form-error" data-form-error role="alert" hidden></p>' +
            '<button type="submit" class="btn btn-solid">Send claim request</button>' +
          '</form>' +
        '</div>' +
        '<div class="modal-body" data-claim-thanks hidden>' +
          '<h2>Claim request received</h2>' +
          '<p class="modal-lead">Thanks &mdash; we received your claim request and will follow up using the contact info you provided. If you entered an email, check your inbox for a confirmation.</p>' +
          '<button type="button" class="btn btn-solid" data-modal-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var claimLoadedAt = 0;

  function ensureClaimModal() {
    if (document.getElementById('claim-modal')) return;
    if (!document.querySelector('[data-claim-open]')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = CLAIM_HTML;
    document.body.appendChild(wrap.firstChild);
  }

  function setHidden(id, v) { var el = document.getElementById(id); if (el) el.value = v || ''; }

  function wireClaim() {
    ensureClaimModal();
    var modal = document.getElementById('claim-modal');
    if (!modal) return;
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-claim-open]');
      if (!btn) return;
      e.preventDefault();
      var biz = btn.getAttribute('data-claim-business') || '';
      var ccb = btn.getAttribute('data-claim-ccb') || '';
      var town = btn.getAttribute('data-claim-town') || '';
      var trade = btn.getAttribute('data-claim-trade') || '';
      setHidden('claim-business', biz);
      setHidden('claim-ccb', ccb);
      setHidden('claim-town', town);
      setHidden('claim-trade', trade);
      var disp = document.getElementById('claim-business-display');
      if (disp) disp.value = biz;
      var sum = modal.querySelector('[data-claim-summary]');
      if (sum) {
        var bits = [biz];
        if (ccb) bits.push('CCB #' + ccb);
        if (town) bits.push(town);
        sum.textContent = bits.filter(Boolean).join(' · ');
      }
      var fw = modal.querySelector('[data-claim-form-wrap]');
      var th = modal.querySelector('[data-claim-thanks]');
      if (fw) fw.hidden = false;
      if (th) th.hidden = true;
      var form = document.getElementById('claim-form');
      if (form) setFormError(form, '');
      claimLoadedAt = Date.now();
      mountTurnstile(modal.querySelector('[data-turnstile-slot="claim"]'), 'claim');
      trackEvent('listing_claim_open', { business: biz, town: town, trade: trade });
      openModal(modal);
      if (disp) try { disp.blur(); } catch (e2) {}
    });

    var form = document.getElementById('claim-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setFormError(form, '');
      var fd = new FormData(form);
      var biz = (fd.get('business_display') || fd.get('business') || '').toString().trim();
      var name = (fd.get('name') || '').toString().trim();
      var email = (fd.get('email') || '').toString().trim();
      var phone = (fd.get('phone') || '').toString().trim();
      var interest = (fd.get('package') || '').toString().trim();
      var message = (fd.get('message') || '').toString().trim();
      var ccb = (document.getElementById('claim-ccb') || {}).value || '';
      var town = (document.getElementById('claim-town') || {}).value || '';
      var trade = (document.getElementById('claim-trade') || {}).value || '';
      var website = (fd.get('website') || '').toString();
      if (!biz) { setFormError(form, 'Please enter the business name.'); return; }
      if (!name) { setFormError(form, 'Please enter the owner name.'); return; }
      if (!email && !phone) { setFormError(form, 'Please enter an email address or phone number.'); return; }
      if (email && !EMAIL_RE.test(email)) { setFormError(form, 'Please enter a valid email address.'); return; }
      if (phone && phone.replace(/\D/g, '').length < 7) { setFormError(form, 'Please enter a valid phone number.'); return; }
      if (!interest) { setFormError(form, 'Please choose what you would like.'); return; }
      var submitBtn = form.querySelector('button[type="submit"]');
      var origLabel = submitBtn ? submitBtn.textContent : 'Send claim request';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
      postLead({
        form_type: 'listing-claim',
        form_name: 'Listing Claim',
        business: biz,
        ccb: ccb,
        town: town,
        trade: trade,
        package: interest,
        name: name,
        email: email,
        phone: phone,
        message: message,
        website: website,
        _loaded_at: claimLoadedAt || Date.now(),
        cf_turnstile_token: tsTokens.claim || '',
        source: location.pathname,
        page_url: location.href,
        referrer: document.referrer || '',
        attribution: getAttribution()
      }).then(function () {
        trackEvent('listing_claim_submit', { business: biz, interest: interest });
        form.reset();
        resetTurnstile('claim');
        var fw = modal.querySelector('[data-claim-form-wrap]');
        var th = modal.querySelector('[data-claim-thanks]');
        if (fw) fw.hidden = true;
        if (th) th.hidden = false;
      }).catch(function (err) {
        setFormError(form, (err && err.message) || 'Could not send your request right now. Please try again.');
        resetTurnstile('claim');
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
      });
    });
  }

  function init() {
    ensureModals();
    ensureMobileStickyBar();
    wireModalChrome();
    wireNavToggle();
    wireHelp();
    wireAsk();
    wireInlineContact();
    wireListingContact();
    wireConversionEvents();
    trackProfileView();
    wireGeolocate();
    wireInlineQuotes();
    wireClaim();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
