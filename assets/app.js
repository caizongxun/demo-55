(function () {
  'use strict';

  var THEME_KEY = 'kineta_theme_v1';
  var VALID_THEMES = ['chalk', 'marley', 'terracotta'];

  function applyTheme(theme) {
    var t = VALID_THEMES.indexOf(theme) !== -1 ? theme : 'chalk';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-set') === t ? 'true' : 'false');
    });
  }

  function initThemes() {
    var saved = 'chalk';
    try {
      saved = localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute('data-theme') || 'chalk';
    } catch (e) {
      saved = document.documentElement.getAttribute('data-theme') || 'chalk';
    }
    applyTheme(saved);
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'));
      });
    });
  }

  /* Mobile Drawer */
  function initMobileDrawer() {
    var openBtn = document.getElementById('mobileMenuOpen');
    var closeBtn = document.getElementById('mobileMenuClose');
    var drawer = document.getElementById('mobileDrawer');
    if (!openBtn || !closeBtn || !drawer) return;

    function setOpen(isOpen) {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    drawer.addEventListener('click', function (e) { if (e.target === drawer) setOpen(false); });
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  /* Hero Style & Tempo Spotlight */
  var SPOTLIGHTS = {
    contemporary: {
      title: 'Contemporary Floorwork',
      desc: 'Release technique, spiral momentum, and grounded inversions across sprung Marley floors.',
      bpm: '96 – 114 BPM',
      shoes: 'Barefoot or Grippy Socks',
      intensity: 75,
      intensityText: '75% · Dynamic Flow',
      filterKey: 'contemporary'
    },
    ballet: {
      title: 'Ballet Conditioning',
      desc: 'Architectural barre alignment, turnout strength, and center adagio for posture and control.',
      bpm: '72 – 108 BPM',
      shoes: 'Canvas Ballet Slippers',
      intensity: 65,
      intensityText: '65% · Precision Core',
      filterKey: 'ballet'
    },
    street: {
      title: 'Hip-Hop & Street Groove',
      desc: 'Foundational bounce, isolations, and high-energy musicality phrases taught in 8-count progressions.',
      bpm: '92 – 126 BPM',
      shoes: 'Clean Indoor Sneakers',
      intensity: 90,
      intensityText: '90% · High Cardio',
      filterKey: 'street'
    },
    jazz: {
      title: 'Commercial Jazz & Heels',
      desc: 'Sharp lines, weight transfers, stage presence, and camera-ready choreography combinations.',
      bpm: '104 – 128 BPM',
      shoes: 'Jazz Shoes or Studio Heels',
      intensity: 82,
      intensityText: '82% · Performance Pace',
      filterKey: 'jazz'
    }
  };

  var schedFilter = { day: 'all', style: 'all', level: 'all' };

  function applyScheduleFilter() {
    var cards = document.querySelectorAll('[data-class-id]');
    var countEl = document.getElementById('scheduleCount');
    var visible = 0;
    cards.forEach(function (card) {
      var dOk = schedFilter.day === 'all' || card.getAttribute('data-day') === schedFilter.day;
      var sOk = schedFilter.style === 'all' || card.getAttribute('data-style') === schedFilter.style;
      var lOk = schedFilter.level === 'all' || card.getAttribute('data-level') === schedFilter.level;
      var show = dOk && sOk && lOk;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (countEl) {
      countEl.textContent = 'Showing ' + visible + ' of ' + cards.length + ' weekly studio classes';
    }
  }

  function setScheduleStyleFilter(styleKey) {
    schedFilter.style = styleKey;
    document.querySelectorAll('[data-sched-style]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sched-style') === styleKey ? 'true' : 'false');
    });
    applyScheduleFilter();
  }

  function initSpotlight() {
    var tabs = document.querySelectorAll('[data-spot-key]');
    var activeFilterKey = 'contemporary';

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-spot-key');
        var d = SPOTLIGHTS[key];
        if (!d) return;
        activeFilterKey = d.filterKey;
        tabs.forEach(function (b) { b.setAttribute('aria-pressed', b === tab ? 'true' : 'false'); });
        document.getElementById('spotTitle').textContent = d.title;
        document.getElementById('spotDesc').textContent = d.desc;
        document.getElementById('spotBpm').textContent = d.bpm;
        document.getElementById('spotShoes').textContent = d.shoes;
        document.getElementById('spotIntensityText').textContent = d.intensityText;
        document.getElementById('spotIntensityBar').style.width = d.intensity + '%';
      });
    });

    var jumpBtn = document.getElementById('spotJumpSchedule');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', function () {
        setScheduleStyleFilter(activeFilterKey);
        var sec = document.getElementById('schedule');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  /* Booking Dossier Hydration */
  function attachToBooking(payload, scroll) {
    document.getElementById('dossierSource').textContent = payload.source;
    document.getElementById('dossierClass').textContent = payload.className;
    document.getElementById('dossierSlot').textContent = payload.slot;
    document.getElementById('dossierInstructor').textContent = payload.instructor;
    document.getElementById('dossierPass').textContent = payload.passText;
    document.getElementById('dossierStudio').textContent = payload.studio;

    var selPass = document.getElementById('bookPassOption');
    if (selPass && payload.passSelect) {
      for (var i = 0; i < selPass.options.length; i++) {
        if (selPass.options[i].value === payload.passSelect) {
          selPass.selectedIndex = i;
          break;
        }
      }
    }
    var selStyle = document.getElementById('bookFocus');
    if (selStyle && payload.focusSelect) {
      for (var j = 0; j < selStyle.options.length; j++) {
        if (selStyle.options[j].value === payload.focusSelect) {
          selStyle.selectedIndex = j;
          break;
        }
      }
    }
    if (scroll) {
      var bookSec = document.getElementById('book');
      if (bookSec) bookSec.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* Weekly Schedule Controls & Hold Spot */
  function initSchedule() {
    document.querySelectorAll('[data-sched-day]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        schedFilter.day = btn.getAttribute('data-sched-day');
        document.querySelectorAll('[data-sched-day]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        applyScheduleFilter();
      });
    });

    document.querySelectorAll('[data-sched-style]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setScheduleStyleFilter(btn.getAttribute('data-sched-style'));
      });
    });

    document.querySelectorAll('[data-sched-level]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        schedFilter.level = btn.getAttribute('data-sched-level');
        document.querySelectorAll('[data-sched-level]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        applyScheduleFilter();
      });
    });

    document.querySelectorAll('[data-hold-class]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        attachToBooking({
          source: 'Live Schedule (' + btn.getAttribute('data-hold-class') + ')',
          className: btn.getAttribute('data-c-title'),
          slot: btn.getAttribute('data-c-time'),
          instructor: btn.getAttribute('data-c-inst'),
          passText: 'Single Intro Trial ($22) or 3-Class Pack ($49)',
          studio: btn.getAttribute('data-c-room'),
          passSelect: 'Single Drop-In Trial ($22)',
          focusSelect: btn.getAttribute('data-c-focus')
        }, true);
      });
    });
  }

  /* Level & Class Pass Builder */
  var PASS_LEVELS = {
    new: { label: 'Open / Beginner Foundations', mix: '1 × Groove Foundations + 1 × Ballet Conditioning' },
    returning: { label: 'Open / Intermediate Flow', mix: '2 × Contemporary Floorwork + 1 × Street Groove' },
    company: { label: 'Int / Adv Choreography Lab', mix: '2 × Int/Adv Choreo + 1 × Ballet Alignment + Open Floor' }
  };

  var PASS_FREQ = {
    light: { title: 'Drop-In 5-Class Pack', price: '$125 ($25 / class · 90-day expiry)', select: '3-Class Intro Pack ($49)' },
    mover: { title: 'Mover 10-Class Pack', price: '$210 ($21 / class · 4-month expiry)', select: 'Mover 10-Class Pack ($210)' },
    unlimited: { title: 'Unlimited Loft Membership', price: '$189 / month (Unlimited classes + open rehearsal)', select: 'Unlimited Monthly ($189/mo)' }
  };

  var PASS_FOCUS = {
    cardio: { inst: 'Devon Park (Street)', room: 'Studio A · Marley Loft', focus: 'Hip-Hop & Street Groove' },
    alignment: { inst: 'Camille Laurent (Ballet)', room: 'Studio B · Double Barre', focus: 'Ballet Conditioning' },
    choreo: { inst: 'Nadia Benali (Contemporary)', room: 'Studio A · Marley Loft', focus: 'Contemporary Floorwork' },
    flex: { inst: 'Nadia Benali (Contemporary)', room: 'Studio C · Daylight Floor', focus: 'Contemporary Floorwork' }
  };

  var passState = { level: 'returning', focus: 'choreo', freq: 'mover', window: 'Evening Prime (18:00–21:00)' };
  var currentPass = null;

  function updatePassBuilder() {
    var lv = PASS_LEVELS[passState.level];
    var fr = PASS_FREQ[passState.freq];
    var fc = PASS_FOCUS[passState.focus];
    if (!lv || !fr || !fc) return;

    currentPass = {
      source: 'Class Pass Builder',
      className: lv.label,
      slot: passState.window,
      instructor: fc.inst,
      passText: fr.title + ' — ' + fr.price,
      studio: fc.room,
      passSelect: fr.select,
      focusSelect: fc.focus
    };

    document.getElementById('passTitle').textContent = fr.title;
    document.getElementById('passPrice').textContent = fr.price;
    document.getElementById('passPlacement').textContent = lv.label;
    document.getElementById('passMix').textContent = lv.mix;
    document.getElementById('passLead').textContent = fc.inst;
    document.getElementById('passWindowOut').textContent = passState.window;
  }

  function initPassBuilder() {
    var map = [
      ['data-pass-level', 'level'],
      ['data-pass-focus', 'focus'],
      ['data-pass-freq', 'freq'],
      ['data-pass-window', 'window']
    ];
    map.forEach(function (pair) {
      var btns = document.querySelectorAll('[' + pair[0] + ']');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          passState[pair[1]] = btn.getAttribute(pair[0]);
          btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
          updatePassBuilder();
        });
      });
    });
    updatePassBuilder();

    var loadBtn = document.getElementById('loadPassBtn');
    if (loadBtn) {
      loadBtn.addEventListener('click', function () {
        if (currentPass) attachToBooking(currentPass, true);
      });
    }
  }

  /* Faculty Quick-Select & Footwear Switcher */
  var GEAR = {
    barefoot: {
      title: 'Barefoot & Studio Socks (Contemporary / Floorwork)',
      note: 'Optimal friction for sliding turns, inversions, and floor transitions on our Harlequin Marley surface.',
      bullets: [
        'Bring cotton crew socks for sliding floorwork warm-ups.',
        'Lightweight knee pads recommended for intermediate floor combinations.',
        'No body lotions or oils on feet prior to class to preserve floor grip.'
      ]
    },
    ballet: {
      title: 'Soft Canvas Slippers & Jazz Shoes (Barre / Alignment)',
      note: 'Split-sole canvas slippers allow full foot articulation and metatarsal strengthening at the double oak barre.',
      bullets: [
        'Form-fitting layers help instructors spot pelvic and ribcage alignment.',
        'Loaner stretch bands and cork blocks are stocked in Studio B.',
        'Rosin is not needed on our matte Marley dance surface.'
      ]
    },
    sneakers: {
      title: 'Clean Indoor-Only Sneakers (Street / Commercial)',
      note: 'Preserve our sprung studio floors by switching into clean, non-marking indoor sneakers at the loft cubbies.',
      bullets: [
        'Flat, flexible soles pivot smoothly without gripping the Marley.',
        'Street shoes worn outside must stay on the entry bench rack.',
        'Filtered chilled water and cotton towels are complimentary.'
      ]
    }
  };

  function initFacultyAndGear() {
    document.querySelectorAll('[data-book-inst]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        attachToBooking({
          source: 'Faculty Request',
          className: btn.getAttribute('data-inst-style'),
          slot: 'Next Available Studio Slot',
          instructor: btn.getAttribute('data-book-inst'),
          passText: '3-Class Intro Pack ($49) or Drop-In ($22)',
          studio: btn.getAttribute('data-inst-room'),
          passSelect: '3-Class Intro Pack ($49)',
          focusSelect: btn.getAttribute('data-inst-focus')
        }, true);
      });
    });

    var gearBtns = document.querySelectorAll('[data-gear-key]');
    function renderGear(key) {
      var g = GEAR[key];
      if (!g) return;
      document.getElementById('gearTitle').textContent = g.title;
      document.getElementById('gearNote').textContent = g.note;
      document.getElementById('gearList').innerHTML = g.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('');
    }
    gearBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-gear-key');
        gearBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderGear(key);
      });
    });
    renderGear('barefoot');
  }

  /* Booking Form Validation & Deterministic Pass Code */
  function initBookingForm() {
    var form = document.getElementById('trialBookingForm');
    var status = document.getElementById('bookingStatus');
    var resetBtn = document.getElementById('resetBookingBtn');
    if (!form || !status) return;

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        attachToBooking({
          source: 'Direct Intro Inquiry',
          className: '3-Class Intro Discovery',
          slot: 'Flexible Weekly Schedule',
          instructor: 'Any Resident Choreographer',
          passText: '3-Class Intro Pack ($49 · valid 30 days)',
          studio: 'Studios A, B & C · Wythe Ave'
        }, false);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('dancerName').value || '').trim();
      var email = (document.getElementById('dancerEmail').value || '').trim();
      var passOpt = document.getElementById('bookPassOption').value;
      var focus = document.getElementById('bookFocus').value;
      var agreed = document.getElementById('bookWaiver').checked;
      var clsName = document.getElementById('dossierClass').textContent;
      var studio = document.getElementById('dossierStudio').textContent;

      status.className = 'form-status is-visible';
      if (name.length < 2 || email.indexOf('@') === -1 || !agreed) {
        status.classList.add('form-status--error');
        status.innerHTML = '<strong>Please complete required fields:</strong> Enter your full name, a valid email address, and acknowledge our clean indoor footwear &amp; studio floor policy.';
        return;
      }

      var hash = 0;
      var seed = name + email + passOpt + clsName;
      for (var i = 0; i < seed.length; i++) {
        hash = ((hash << 5) - hash) + seed.charCodeAt(i);
        hash |= 0;
      }
      var ref = 'KN-' + (1000 + (Math.abs(hash) % 9000));
      status.classList.add('form-status--success');
      status.innerHTML =
        '<strong>Studio Spot Reserved</strong><br>' +
        'Dancer: <strong>' + name.replace(/</g, '&lt;') + '</strong> · Selection: <em>' + clsName + '</em> (' + focus + ')<br>' +
        'Pass: <strong>' + passOpt + '</strong> · Room: ' + studio + '<br>' +
        'Loft check-in instructions sent to <strong>' + email.replace(/</g, '&lt;') + '</strong>. Arrive 10 minutes early for floor warm-up.<br>' +
        '<span class="ref-badge">' + ref + '</span>';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    initMobileDrawer();
    initSpotlight();
    initSchedule();
    initPassBuilder();
    initFacultyAndGear();
    initBookingForm();
  });
})();
