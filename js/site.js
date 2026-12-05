/*! One Call Today — shared site JS (Help Me, GPS, Ask First, listing contact) */
(function () {
  'use strict';

  var NOMINATIM_UA = 'OneCallToday/1.0 (will@supportwellnessglobal.com)';
  var ASK_EMAIL = 'will@supportwellnessglobal.com';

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
    { slug: 'seal-rock', label: 'Seal Rock', lat: 44.4990, lon: -124.0832 }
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
          '<p class="modal-lead">Tell us what you need. We&rsquo;ll follow up and point you to the right local professionals.</p>' +
          '<form id="help-form" class="help-form" novalidate>' +
            '<label>Trade<select name="trade" required>' +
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
              '<option value="general">General / Construction</option>' +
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
            '<label>Phone<input type="tel" name="phone" required autocomplete="tel" placeholder="(555) 555-5555"></label>' +
            '<label>Notes <span class="opt">(optional)</span><textarea name="notes" rows="3" placeholder="What needs fixing?"></textarea></label>' +
            '<button type="submit" class="btn btn-solid">Submit request</button>' +
          '</form>' +
        '</div>' +
        '<div class="modal-body" data-help-thanks hidden>' +
          '<h2>Thanks. We got it.</h2>' +
          '<p class="modal-lead">We&rsquo;ll follow up and help you connect with a pro. You can also browse <a href="LISTINGS_HREF">listings</a> and call featured partners direct.</p>' +
          '<button type="button" class="btn btn-solid" data-modal-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var ASK_HTML =
    '<div class="modal-overlay" id="ask-modal" hidden role="dialog" aria-modal="true" aria-labelledby="ask-modal-title">' +
      '<div class="modal-dialog" role="document">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">&times;</button>' +
        '<div class="modal-body" data-ask-form-wrap>' +
          '<h2 id="ask-modal-title">Ask about a package</h2>' +
          '<p class="modal-lead">Send a quick question. We&rsquo;ll open your email app with the details filled in.</p>' +
          '<form id="ask-form" class="help-form" novalidate>' +
            '<label>Your name<input type="text" name="name" required autocomplete="name"></label>' +
            '<label>Business name<input type="text" name="business" required autocomplete="organization"></label>' +
            '<label>Email<input type="email" name="email" required autocomplete="email"></label>' +
            '<label>Phone<input type="tel" name="phone" autocomplete="tel" placeholder="(555) 555-5555"></label>' +
            '<label>Package<select name="package" id="ask-package" required>' +
              '<option value="Featured">Featured ($29/mo)</option>' +
              '<option value="Featured+">Featured+ ($49/mo)</option>' +
              '<option value="Growth">Growth website</option>' +
              '<option value="Full SEO">Full SEO website</option>' +
              '<option value="Starter">Starter website</option>' +
              '<option value="Not sure">Not sure yet</option>' +
            '</select></label>' +
            '<label>Your question<textarea name="message" rows="4" required placeholder="What would you like to know?"></textarea></label>' +
            '<button type="submit" class="btn btn-solid">Open email</button>' +
          '</form>' +
        '</div>' +
        '<div class="modal-body" data-ask-thanks hidden>' +
          '<h2>Thanks. Your email draft is ready.</h2>' +
          '<p class="modal-lead">If your email app did not open, write us at <a href="mailto:will@supportwellnessglobal.com">will@supportwellnessglobal.com</a>.</p>' +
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

  function depthPrefix() {
    var path = location.pathname || '';
    if (/\/states\/[^/]+\//.test(path) || /\/states\/[^/]+\.html$/.test(path)) return '../../';
    if (/\/states\//.test(path) || /\/towns\//.test(path)) return '../';
    return '';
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
      wrap.innerHTML = HELP_HTML.replace('LISTINGS_HREF', prefix + 'listings.html');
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
    var focusable = el.querySelector('button, [href], input, select, textarea');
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
    if (!msg) {
      msg = document.querySelector('[data-geo-msg]');
    }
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
      var label = city && state ? (city + ', ' + state) : (city || state || data.display_name || '');
      return label;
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
        setGeoMsg(btn, 'Location blocked — type a town or ZIP', true);
        btn.disabled = false;
        btn.classList.remove('is-loading');
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  }

  function bindGeo() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-geo-locate]');
      if (!btn) return;
      e.preventDefault();
      runGeolocate(btn);
    });
  }

  function bindHelp() {
    document.querySelectorAll('.btn-help, [data-help-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var modal = document.getElementById('help-modal');
        var formWrap = modal && modal.querySelector('[data-help-form-wrap]');
        var thanks = modal && modal.querySelector('[data-help-thanks]');
        if (formWrap) formWrap.hidden = false;
        if (thanks) thanks.hidden = true;
        var form = document.getElementById('help-form');
        if (form) form.reset();
        var msg = modal && modal.querySelector('[data-geo-msg]');
        if (msg) { msg.hidden = true; msg.textContent = ''; }
        openModal(modal);
      });
    });

    var form = document.getElementById('help-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var modal = document.getElementById('help-modal');
        var formWrap = modal.querySelector('[data-help-form-wrap]');
        var thanks = modal.querySelector('[data-help-thanks]');
        if (formWrap) formWrap.hidden = true;
        if (thanks) thanks.hidden = false;
      });
    }
  }

  function bindAsk() {
    document.querySelectorAll('[data-ask-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var modal = document.getElementById('ask-modal');
        var formWrap = modal && modal.querySelector('[data-ask-form-wrap]');
        var thanks = modal && modal.querySelector('[data-ask-thanks]');
        if (formWrap) formWrap.hidden = false;
        if (thanks) thanks.hidden = true;
        var form = document.getElementById('ask-form');
        if (form) form.reset();
        var pkg = btn.getAttribute('data-ask-package') || 'Growth';
        var sel = document.getElementById('ask-package');
        if (sel) {
          for (var i = 0; i < sel.options.length; i++) {
            if (sel.options[i].value === pkg) { sel.selectedIndex = i; break; }
          }
        }
        var title = document.getElementById('ask-modal-title');
        if (title) title.textContent = 'Ask about ' + pkg;
        openModal(modal);
      });
    });

    var form = document.getElementById('ask-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        var pkg = (fd.get('package') || 'package').toString();
        var subject = 'One Call Today — question about ' + pkg;
        var body =
          'Name: ' + (fd.get('name') || '') + '\n' +
          'Business: ' + (fd.get('business') || '') + '\n' +
          'Email: ' + (fd.get('email') || '') + '\n' +
          'Phone: ' + (fd.get('phone') || '') + '\n' +
          'Package: ' + pkg + '\n\n' +
          'Question:\n' + (fd.get('message') || '');
        var mailto = 'mailto:' + ASK_EMAIL +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
        window.location.href = mailto;
        var modal = document.getElementById('ask-modal');
        var formWrap = modal.querySelector('[data-ask-form-wrap]');
        var thanks = modal.querySelector('[data-ask-thanks]');
        if (formWrap) formWrap.hidden = true;
        if (thanks) thanks.hidden = false;
      });
    }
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
      var web = article.querySelector('.meta-row a[href^="http"]');
      if (web) website = web.getAttribute('href');
    }
    if (!trade) {
      var spans = article.querySelectorAll('.meta-row > span');
      if (spans[0]) trade = spans[0].textContent.trim();
    }
    if (!town) {
      var spans2 = article.querySelectorAll('.meta-row > span');
      if (spans2[1]) town = spans2[1].textContent.trim();
    }
    if (!blurb) {
      var b = article.querySelector('.blurb');
      if (b) blurb = b.textContent.trim();
    }
    return { name: name, phone: phone, website: website, trade: trade, town: town, blurb: blurb };
  }

  function openContact(article) {
    var d = readListingData(article);
    var modal = document.getElementById('contact-modal');
    document.getElementById('contact-modal-title').textContent = d.name;
    document.getElementById('contact-modal-trade').textContent = d.trade || 'Featured pro';
    document.getElementById('contact-modal-town').textContent = d.town || '';
    var phoneA = document.getElementById('contact-modal-phone');
    var telHref = d.phone ? (d.phone.indexOf('tel:') === 0 ? d.phone : 'tel:' + d.phone.replace(/[^\d+]/g, '')) : '#';
    var telLabel = '';
    var existing = article.querySelector('a[href^="tel:"]');
    telLabel = existing ? existing.textContent.trim() : d.phone;
    phoneA.href = telHref;
    phoneA.textContent = telLabel || 'Call now';
    phoneA.style.display = d.phone ? '' : 'none';
    var webWrap = document.getElementById('contact-modal-web-wrap');
    var webA = document.getElementById('contact-modal-web');
    if (d.website) {
      webWrap.hidden = false;
      webA.href = d.website;
      try { webA.textContent = new URL(d.website).hostname.replace(/^www\./, ''); }
      catch (e) { webA.textContent = d.website; }
    } else {
      webWrap.hidden = true;
    }
    document.getElementById('contact-modal-blurb').textContent = d.blurb || '';
    openModal(modal);
  }

  function ensureListingActions(article) {
    if (article.querySelector('.listing-actions')) return;
    var d = readListingData(article);
    if (!d.phone && !d.website) return;
    var row = document.createElement('div');
    row.className = 'listing-actions';
    if (d.phone) {
      var tel = d.phone.indexOf('tel:') === 0 ? d.phone : 'tel:' + d.phone.replace(/[^\d+]/g, '');
      var call = document.createElement('a');
      call.className = 'btn btn-gold';
      call.href = tel;
      call.textContent = 'Call now';
      call.setAttribute('aria-label', 'Call ' + (d.name || 'this pro'));
      row.appendChild(call);
    }
    if (d.website) {
      var web = document.createElement('a');
      web.className = 'btn btn-outline';
      web.href = d.website;
      web.rel = 'noopener';
      web.target = '_blank';
      web.textContent = 'Website';
      web.setAttribute('aria-label', 'Open website for ' + (d.name || 'this pro'));
      row.appendChild(web);
    }
    var source = article.querySelector('.source');
    if (source) article.insertBefore(row, source);
    else article.appendChild(row);
  }

  function bindListingContacts() {
    document.querySelectorAll('article.listing.is-featured, article.listing.is-featured-plus').forEach(function (article) {
      ensureListingActions(article);
      article.classList.add('is-clickable');
      article.setAttribute('tabindex', '0');
      article.setAttribute('role', 'button');
      article.setAttribute('aria-label', 'Contact ' + ((article.querySelector('h3') && article.querySelector('h3').textContent.trim()) || 'this pro'));
      article.addEventListener('click', function (e) {
        if (e.target.closest('a, button, .listing-actions')) return;
        openContact(article);
      });
      article.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a, button')) return;
          e.preventDefault();
          openContact(article);
        }
      });
      article.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function (e) { e.stopPropagation(); });
      });
    });
  }

  function bindMobileNav() {
    var header = document.querySelector('.site-header .header-inner');
    var nav = document.querySelector('.site-header nav.nav, .site-header .nav');
    if (!header || !nav) return;
    if (!nav.id) nav.id = 'site-nav';
    var btn = header.querySelector('.nav-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-toggle';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', nav.id);
      btn.setAttribute('aria-label', 'Open menu');
      btn.innerHTML = '<span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span>';
      header.insertBefore(btn, nav);
    } else {
      btn.setAttribute('aria-controls', nav.id);
    }
    if (btn.getAttribute('data-nav-bound') === '1') return;
    btn.setAttribute('data-nav-bound', '1');
    function setOpen(open) {
      document.documentElement.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!document.documentElement.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a, .btn-help')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.matchMedia('(min-width: 861px)').matches) setOpen(false);
    });
  }

  function bindModalChrome() {
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-modal-close]');
      if (closer) {
        closeModal(closer.closest('.modal-overlay'));
        return;
      }
      if (e.target.classList && e.target.classList.contains('modal-overlay')) {
        closeModal(e.target);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  function init() {
    ensureModals();
    bindModalChrome();
    bindHelp();
    bindAsk();
    bindGeo();
    bindListingContacts();
    bindMobileNav();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Host routing: state subdomains + Oregon Coast hub */
(function () {
  'use strict';
  var host = (location.hostname || '').toLowerCase();
  var path = location.pathname || '/';
  var STATE_SLUGS = {'alabama':1, 'alaska':1, 'arizona':1, 'arkansas':1, 'california':1, 'colorado':1, 'connecticut':1, 'delaware':1, 'florida':1, 'georgia':1, 'hawaii':1, 'idaho':1, 'illinois':1, 'indiana':1, 'iowa':1, 'kansas':1, 'kentucky':1, 'louisiana':1, 'maine':1, 'maryland':1, 'massachusetts':1, 'michigan':1, 'minnesota':1, 'mississippi':1, 'missouri':1, 'montana':1, 'nebraska':1, 'nevada':1, 'new-hampshire':1, 'new-jersey':1, 'new-mexico':1, 'new-york':1, 'north-carolina':1, 'north-dakota':1, 'ohio':1, 'oklahoma':1, 'oregon':1, 'pennsylvania':1, 'rhode-island':1, 'south-carolina':1, 'south-dakota':1, 'tennessee':1, 'texas':1, 'utah':1, 'vermont':1, 'virginia':1, 'washington':1, 'west-virginia':1, 'wisconsin':1, 'wyoming':1};

  // Oregon Coast regional hub (unchanged behavior)
  if (host.indexOf('oregoncoast.') === 0) {
    var canon = document.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; document.head.appendChild(canon); }
    canon.href = 'https://oregoncoast.onecalltoday.com' + path;
    if (document.title.indexOf('Oregon Coast') === -1) {
      document.title = document.title.replace(/One Call Today/, 'One Call Today Oregon Coast hub');
      if (document.title.indexOf('Oregon Coast') === -1) document.title += ' · Oregon Coast hub';
    }
    var bar = document.querySelector('.top-bar');
    if (bar) bar.textContent = 'Oregon Coast hub · Part of the nationwide One Call Today directory';
    var eb = document.querySelector('.hero .hero-eyebrow');
    if (eb && !/Oregon Coast/.test(eb.textContent)) eb.textContent = 'Oregon Coast hub';
    return;
  }

  // State subdomain: {slug}.onecalltoday.com → /states/{slug}/
  var m = host.match(/^([a-z0-9-]+)\.onecalltoday\.com$/);
  if (!m) return;
  var slug = m[1];
  if (slug === 'www' || slug === 'oregoncoast' || slug === 'cards') return;
  if (!STATE_SLUGS[slug]) return;

  var canon2 = document.querySelector('link[rel="canonical"]');
  if (!canon2) { canon2 = document.createElement('link'); canon2.rel = 'canonical'; document.head.appendChild(canon2); }
  // Prefer subdomain root as canonical for hub pages
  if (path === '/' || path === '/index.html' || path === '/states/' + slug + '/' || path === '/states/' + slug + '/index.html') {
    canon2.href = 'https://' + slug + '.onecalltoday.com/';
  } else {
    canon2.href = 'https://' + slug + '.onecalltoday.com' + path;
  }

  // On static Kinsta same docroot: redirect apex path to state hub folder
  if (path === '/' || path === '/index.html') {
    location.replace('/states/' + slug + '/');
    return;
  }
})();
