/* SIBEC LMS — client-side app logic
 * Local-only prototype: persists users / videos / sessions in localStorage.
 * Demonstrates the requirements from the SIBEC LMS spec:
 *   - Three user types: guest, member, admin
 *   - Guest: limited videos, 10-day trial, no downloads, no community
 *   - Member: all premium content for 1 year, downloads
 *   - Admin: upload videos, manage users, approve members, payments, analytics
 */

(function (global) {
  'use strict';

  // ---------- storage keys ----------
  var KEYS = {
    USERS: 'sibec_users',
    SESSION: 'sibec_session',
    VIDEOS: 'sibec_videos',
    PAYMENTS: 'sibec_payments',
    NOTICES: 'sibec_notices',
    INIT: 'sibec_seeded_v1'
  };

  // ---------- seed data ----------
  function seed() {
    if (localStorage.getItem(KEYS.INIT)) return;

    var users = [
      {
        id: 'u-admin',
        role: 'admin',
        name: 'SIBEC Admin',
        email: 'admin@sibec.org',
        password: 'admin123',
        status: 'active',
        createdAt: Date.now()
      },
      {
        id: 'u-demo-member',
        role: 'member',
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        password: 'member123',
        company: 'Kumar Trading Co',
        category: 'Retail',
        city: 'Chennai',
        country: 'India',
        mobile: '+91 90000 11111',
        membershipId: 'SIBEC-2026-0001',
        status: 'active',
        membershipExpiresAt: Date.now() + 365 * 24 * 3600 * 1000,
        createdAt: Date.now()
      },
      {
        id: 'u-demo-guest',
        role: 'guest',
        name: 'Aisha Khan',
        email: 'aisha@example.com',
        password: 'guest123',
        company: 'Khan Tech Studio',
        city: 'Dubai',
        country: 'UAE',
        mobile: '+971 50 000 0000',
        whatsapp: '+971 50 000 0000',
        wantsMember: 'Yes',
        howKnow: ['LinkedIn'],
        status: 'active',
        trialStart: Date.now(),
        trialDays: 10,
        createdAt: Date.now()
      }
    ];

    var videos = [
      {
        id: 'v-001',
        title: 'Welcome to SIBEC Forum',
        description: 'Founder\'s welcome — what SIBEC is, who it\'s for, and how the platform works.',
        category: 'Onboarding',
        duration: '4:12',
        access: 'free',
        url: '',
        downloadable: false,
        createdAt: Date.now()
      },
      {
        id: 'v-002',
        title: 'Building a B2B Brand from Zero',
        description: 'Strategy session on positioning, messaging, and channel choices for early-stage B2B founders.',
        category: 'Marketing',
        duration: '32:08',
        access: 'free',
        url: '',
        downloadable: false,
        createdAt: Date.now()
      },
      {
        id: 'v-003',
        title: 'Closing Enterprise Deals — Expert Panel',
        description: 'Recorded panel with three SIBEC veteran members on enterprise sales motions.',
        category: 'Sales',
        duration: '48:55',
        access: 'premium',
        url: '',
        downloadable: true,
        createdAt: Date.now()
      },
      {
        id: 'v-004',
        title: 'Cashflow Mastery for SMBs',
        description: 'Practical playbook for cashflow forecasting and runway planning.',
        category: 'Finance',
        duration: '27:30',
        access: 'premium',
        url: '',
        downloadable: true,
        createdAt: Date.now()
      },
      {
        id: 'v-005',
        title: 'Hiring Your First Ten — Founders Roundtable',
        description: 'Event recording from the SIBEC Founders Roundtable in Bangalore.',
        category: 'Operations',
        duration: '1:02:18',
        access: 'premium',
        url: '',
        downloadable: true,
        createdAt: Date.now()
      },
      {
        id: 'v-006',
        title: 'Negotiation Tactics — Live Workshop',
        description: 'Live expert workshop on B2B negotiation patterns and counter-offers.',
        category: 'Workshop',
        duration: '54:12',
        access: 'premium',
        url: '',
        downloadable: true,
        createdAt: Date.now()
      }
    ];

    var payments = [
      { id: 'p-001', userId: 'u-demo-member', amount: 12000, currency: 'INR', plan: 'Annual Membership', status: 'paid', date: Date.now() - 6 * 24 * 3600 * 1000 }
    ];

    var notices = [
      { id: 'n-001', title: 'Welcome to SIBEC LMS', body: 'Premium content drops every Thursday — keep an eye on the dashboard.', createdAt: Date.now(), audience: 'all' }
    ];

    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
    localStorage.setItem(KEYS.PAYMENTS, JSON.stringify(payments));
    localStorage.setItem(KEYS.NOTICES, JSON.stringify(notices));
    localStorage.setItem(KEYS.INIT, '1');
  }

  // ---------- helpers ----------
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
  function uid(prefix) { return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 9); }
  function days(ms) { return Math.floor(ms / (24 * 3600 * 1000)); }
  function fmtDate(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }
  function fmtMoney(n, ccy) { return (ccy || 'INR') + ' ' + (n || 0).toLocaleString(); }

  // ---------- session ----------
  function session() { return read(KEYS.SESSION, null); }
  function setSession(s) {
    if (!s) localStorage.removeItem(KEYS.SESSION);
    else localStorage.setItem(KEYS.SESSION, JSON.stringify(s));
  }
  function logout() { setSession(null); window.location.href = 'index.html'; }

  // ---------- users ----------
  function getUsers() { return read(KEYS.USERS, []); }
  function saveUsers(arr) { write(KEYS.USERS, arr); }
  function findUser(email) {
    return getUsers().find(function (u) { return u.email && u.email.toLowerCase() === String(email).toLowerCase(); });
  }
  function updateUser(id, patch) {
    var users = getUsers();
    var idx = users.findIndex(function (u) { return u.id === id; });
    if (idx >= 0) {
      users[idx] = Object.assign({}, users[idx], patch);
      saveUsers(users);
      return users[idx];
    }
    return null;
  }

  // ---------- auth ----------
  function login(email, password) {
    var u = findUser(email);
    if (!u) return { ok: false, msg: 'No account found for this email.' };
    if (u.password !== password) return { ok: false, msg: 'Incorrect password.' };
    if (u.status === 'pending') return { ok: false, msg: 'Your account is pending admin approval.' };
    if (u.status === 'rejected') return { ok: false, msg: 'Your application was not approved. Contact support.' };
    if (u.status === 'suspended') return { ok: false, msg: 'Your account is suspended.' };
    var sess = { id: u.id, role: u.role, name: u.name, email: u.email, loginAt: Date.now() };
    setSession(sess);
    return { ok: true, user: u };
  }

  function registerMember(form) {
    if (findUser(form.email)) return { ok: false, msg: 'An account already exists for this email.' };
    if (form.password !== form.confirmPassword) return { ok: false, msg: 'Passwords do not match.' };
    if (!form.acceptTerms) return { ok: false, msg: 'You must accept the Terms & Privacy Policy.' };

    var u = {
      id: uid('u'),
      role: 'member',
      name: form.fullName,
      email: form.email,
      mobile: form.mobile,
      company: form.company,
      category: form.category,
      city: form.city,
      country: form.country,
      website: form.website,
      membershipId: form.membershipId || ('SIBEC-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000)),
      password: form.password,
      status: 'pending',  // member registrations need admin approval
      createdAt: Date.now()
    };
    var users = getUsers();
    users.push(u);
    saveUsers(users);
    return { ok: true, user: u };
  }

  function registerGuest(form) {
    if (findUser(form.email)) return { ok: false, msg: 'An account already exists for this email.' };
    if (form.password !== form.confirmPassword) return { ok: false, msg: 'Passwords do not match.' };
    if (!form.acceptTerms) return { ok: false, msg: 'You must accept the trial terms to continue.' };

    var u = {
      id: uid('u'),
      role: 'guest',
      name: form.fullName,
      email: form.email,
      mobile: form.phone,
      whatsapp: form.whatsapp,
      city: form.city,
      country: form.country,
      company: form.company,
      website: form.website,
      wantsMember: form.wantsMember,
      howKnow: form.howKnow || [],
      password: form.password,
      status: 'active',
      trialStart: Date.now(),
      trialDays: 10,
      createdAt: Date.now()
    };
    var users = getUsers();
    users.push(u);
    saveUsers(users);
    return { ok: true, user: u };
  }

  // ---------- access control ----------
  // Trial expiry in days remaining (negative if expired)
  function trialDaysLeft(user) {
    if (!user || user.role !== 'guest' || !user.trialStart) return null;
    var elapsed = Date.now() - user.trialStart;
    return user.trialDays - days(elapsed);
  }
  function trialExpired(user) {
    var left = trialDaysLeft(user);
    return left !== null && left <= 0;
  }
  function membershipDaysLeft(user) {
    if (!user || user.role !== 'member' || !user.membershipExpiresAt) return null;
    return days(user.membershipExpiresAt - Date.now());
  }
  function canWatch(user, video) {
    if (!user || !video) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'member') {
      if (user.status !== 'active') return false;
      var ml = membershipDaysLeft(user);
      if (ml !== null && ml < 0) return false;
      return true;
    }
    if (user.role === 'guest') {
      if (trialExpired(user)) return false;
      // Guests can only watch FREE videos during the 10-day trial
      return video.access === 'free';
    }
    return false;
  }
  function canDownload(user, video) {
    if (!user || !video || !video.downloadable) return false;
    if (user.role === 'admin') return true;
    // Guests cannot download (per requirements)
    if (user.role === 'guest') return false;
    if (user.role === 'member') {
      var ml = membershipDaysLeft(user);
      return user.status === 'active' && (ml === null || ml >= 0);
    }
    return false;
  }

  // ---------- videos ----------
  function getVideos() { return read(KEYS.VIDEOS, []); }
  function saveVideos(arr) { write(KEYS.VIDEOS, arr); }
  function addVideo(v) {
    var videos = getVideos();
    videos.unshift(Object.assign({ id: uid('v'), createdAt: Date.now() }, v));
    saveVideos(videos);
  }
  function deleteVideo(id) {
    saveVideos(getVideos().filter(function (v) { return v.id !== id; }));
  }

  // ---------- payments / notices ----------
  function getPayments() { return read(KEYS.PAYMENTS, []); }
  function addPayment(p) {
    var arr = getPayments();
    arr.unshift(Object.assign({ id: uid('p'), date: Date.now(), status: 'paid' }, p));
    write(KEYS.PAYMENTS, arr);
  }

  function getNotices() { return read(KEYS.NOTICES, []); }
  function addNotice(n) {
    var arr = getNotices();
    arr.unshift(Object.assign({ id: uid('n'), createdAt: Date.now() }, n));
    write(KEYS.NOTICES, arr);
  }

  // ---------- analytics ----------
  function analytics() {
    var users = getUsers();
    var videos = getVideos();
    var payments = getPayments();
    return {
      totalUsers: users.length,
      members: users.filter(function (u) { return u.role === 'member' && u.status === 'active'; }).length,
      guests: users.filter(function (u) { return u.role === 'guest'; }).length,
      pending: users.filter(function (u) { return u.status === 'pending'; }).length,
      videos: videos.length,
      premiumVideos: videos.filter(function (v) { return v.access === 'premium'; }).length,
      revenue: payments.filter(function (p) { return p.status === 'paid'; }).reduce(function (s, p) { return s + (p.amount || 0); }, 0)
    };
  }

  // ---------- UI: footer + topbar injection ----------
  function renderFooter() {
    var year = new Date().getFullYear();
    var html =
      '<footer class="site-footer">' +
        '<div class="powered">' +
          '<span class="shield">SS</span>' +
          'Powered By Smart Shield Cyber Security &amp; AI' +
        '</div>' +
        '<div class="copy">© ' + year + ' SIBEC Forum · Built on Smart Shield Cyber Security &amp; AI infrastructure</div>' +
      '</footer>';
    var node = document.createElement('div');
    node.innerHTML = html;
    document.body.appendChild(node.firstChild);
  }

  function renderTopbar(opts) {
    opts = opts || {};
    var sess = session();
    var rightHtml = '';
    if (sess) {
      rightHtml =
        '<a href="' + (sess.role === 'admin' ? 'admin.html' : 'dashboard.html') + '">Dashboard</a>' +
        '<a href="#" onclick="SIBEC.logout();return false;">Sign out</a>';
    } else {
      rightHtml =
        '<a href="index.html">Sign in</a>' +
        '<a href="trial.html">Free trial</a>' +
        '<a href="register.html" class="cta">Become a member</a>';
    }
    var html =
      '<div class="topbar">' +
        '<a class="brand-link" href="' + (sess ? (sess.role === 'admin' ? 'admin.html' : 'dashboard.html') : 'index.html') + '">' +
          '<div class="brand-mark">SI</div>' +
          '<div class="brand-text">SIBEC<small>Business Forum · LMS</small></div>' +
        '</a>' +
        '<nav class="topnav">' + rightHtml + '</nav>' +
      '</div>';
    var node = document.createElement('div');
    node.innerHTML = html;
    document.body.insertBefore(node.firstChild, document.body.firstChild);
  }

  // ---------- toast ----------
  function toast(msg, kind) {
    var wrap = document.getElementById('toast');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast';
      document.body.appendChild(wrap);
    }
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, 3500);
  }

  // ---------- guard ----------
  function requireAuth(allowedRoles) {
    var s = session();
    if (!s) { window.location.href = 'index.html'; return null; }
    if (allowedRoles && allowedRoles.indexOf(s.role) === -1) {
      window.location.href = (s.role === 'admin') ? 'admin.html' : 'dashboard.html';
      return null;
    }
    var users = getUsers();
    return users.find(function (u) { return u.id === s.id; }) || null;
  }

  // ---------- categories list (used in registration form) ----------
  var BUSINESS_CATEGORIES = [
    'Retail', 'Manufacturing', 'IT / Software', 'Consulting', 'Marketing & Advertising',
    'Finance & Banking', 'Real Estate', 'Healthcare', 'Education', 'Hospitality',
    'Logistics & Supply Chain', 'Construction', 'Media & Entertainment', 'Legal Services',
    'Import / Export', 'E-commerce', 'Other'
  ];

  var COUNTRIES = [
    'India', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Bahrain', 'Kuwait',
    'United States', 'United Kingdom', 'Canada', 'Australia', 'Singapore', 'Malaysia',
    'Sri Lanka', 'Bangladesh', 'Pakistan', 'Other'
  ];

  // ---------- expose ----------
  global.SIBEC = {
    // bootstrap
    seed: seed,
    renderFooter: renderFooter,
    renderTopbar: renderTopbar,
    toast: toast,

    // session / auth
    session: session,
    login: login,
    logout: logout,
    registerMember: registerMember,
    registerGuest: registerGuest,
    requireAuth: requireAuth,

    // users
    getUsers: getUsers,
    updateUser: updateUser,
    findUser: findUser,

    // videos
    getVideos: getVideos,
    addVideo: addVideo,
    deleteVideo: deleteVideo,

    // access
    canWatch: canWatch,
    canDownload: canDownload,
    trialDaysLeft: trialDaysLeft,
    trialExpired: trialExpired,
    membershipDaysLeft: membershipDaysLeft,

    // payments / notices / analytics
    getPayments: getPayments,
    addPayment: addPayment,
    getNotices: getNotices,
    addNotice: addNotice,
    analytics: analytics,

    // helpers + ref data
    fmtDate: fmtDate,
    fmtMoney: fmtMoney,
    BUSINESS_CATEGORIES: BUSINESS_CATEGORIES,
    COUNTRIES: COUNTRIES
  };

  // run seed on first load
  if (typeof window !== 'undefined') seed();
})(window);
