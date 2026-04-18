/* ============================================
   NEXUS TRADE — Main JavaScript
   Silicon Valley Fintech Dashboard
   ============================================ */

'use strict';

// ─── Stock Data ───────────────────────────────
const STOCKS_DATA = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.25, change: 2.34, changePct: 1.25, volume: '52.3M', mktCap: '2.95T', color: '#3b82f6', history: [175,178,181,179,184,187,185,188,186,189,191,190,189] },
  { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 374.60, change: -1.82, changePct: -0.48, volume: '21.1M', mktCap: '2.78T', color: '#8b5cf6', history: [360,365,368,371,370,374,372,376,378,375,373,374,374] },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', price: 141.80, change: 3.15, changePct: 2.27, volume: '18.7M', mktCap: '1.76T', color: '#06b6d4', history: [130,133,136,135,138,139,140,138,141,142,140,141,141] },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'E-Commerce', price: 183.92, change: 4.21, changePct: 2.34, volume: '34.5M', mktCap: '1.91T', color: '#f59e0b', history: [168,172,175,174,178,180,179,182,184,183,185,184,183] },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Semiconductors', price: 875.40, change: -12.30, changePct: -1.39, volume: '47.8M', mktCap: '2.16T', color: '#10b981', history: [820,835,848,856,870,880,875,878,882,876,868,872,875] },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', price: 248.50, change: 6.70, changePct: 2.77, volume: '89.4M', mktCap: '791B', color: '#ef4444', history: [215,220,225,230,235,240,238,244,248,246,250,249,248] },
  { symbol: 'META', name: 'Meta Platforms', sector: 'Social Media', price: 504.25, change: 8.92, changePct: 1.80, volume: '15.3M', mktCap: '1.28T', color: '#ec4899', history: [475,480,485,490,492,496,498,500,502,503,505,504,504] },
  { symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Finance', price: 196.78, change: -0.45, changePct: -0.23, volume: '9.2M', mktCap: '566B', color: '#14b8a6', history: [192,193,195,196,197,196,198,197,196,197,197,196,196] },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Finance', price: 272.34, change: 1.56, changePct: 0.58, volume: '6.8M', mktCap: '551B', color: '#f97316', history: [265,266,268,270,271,272,271,273,272,273,272,272,272] },
  { symbol: 'UNH', name: 'UnitedHealth Group', sector: 'Healthcare', price: 523.10, change: -4.20, changePct: -0.80, volume: '3.1M', mktCap: '480B', color: '#6366f1', history: [530,528,527,526,524,525,523,524,522,523,523,523,523] },
];

const NEWS_DATA = [
  { id:1, category:'Markets', color:'#3b82f6', emoji:'📈', title:'S&P 500 Hits All-Time High as Tech Stocks Surge Amid Strong Earnings', time:'2h ago', source:'Bloomberg', read:'3 min' },
  { id:2, category:'Crypto', color:'#f59e0b', emoji:'₿', title:'Bitcoin Crosses $72,000 as Institutional Demand Continues to Climb', time:'4h ago', source:'CoinDesk', read:'4 min' },
  { id:3, category:'Tech', color:'#8b5cf6', emoji:'🤖', title:'NVIDIA Reports Record Revenue on AI Chip Demand, Raises Full-Year Guidance', time:'5h ago', source:'Reuters', read:'5 min' },
  { id:4, category:'Economy', color:'#10b981', emoji:'🏦', title:'Fed Signals Potential Rate Cut in Q2 as Inflation Cools to 2.8%', time:'7h ago', source:'WSJ', read:'4 min' },
  { id:5, category:'Earnings', color:'#ec4899', emoji:'💰', title:'Apple Q1 2024 Earnings Beat Expectations with $119.6B in Revenue', time:'9h ago', source:'CNBC', read:'6 min' },
  { id:6, category:'IPO', color:'#06b6d4', emoji:'🚀', title:'Reddit Files for IPO at $748M Valuation in Highly Anticipated Public Offering', time:'12h ago', source:'FT', read:'5 min' },
];

// ─── State ────────────────────────────────────
let watchlist = JSON.parse(localStorage.getItem('nx_watchlist') || '[]');
let priceChart, volumeChart, pieChart, miniCharts = {};
let livePrices = {};
let currentFilter = 'all';

// ─── Utilities ────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', minimumFractionDigits:2 }).format(n);
}
function formatBig(n) {
  if (n >= 1e12) return (n/1e12).toFixed(2) + 'T';
  if (n >= 1e9) return (n/1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n/1e6).toFixed(1) + 'M';
  return n;
}

// ─── Loading Screen ───────────────────────────
function initLoading() {
  const screen = $('#loading-screen');
  if (!screen) return;
  setTimeout(() => {
    screen.classList.add('hidden');
    document.body.style.overflow = '';
  }, 1900);
}

// ─── Theme ────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('nx_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcons(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('nx_theme', next);
  updateThemeIcons(next);
  if (priceChart) updateChartColors();
}

function updateThemeIcons(theme) {
  $$('.theme-icon').forEach(el => {
    el.textContent = theme === 'dark' ? '☀️' : '🌙';
  });
}

function updateChartColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  Chart.defaults.color = isDark ? '#94a3b8' : '#475569';
  Chart.defaults.borderColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)';
}

// ─── Navbar ───────────────────────────────────
function initNavbar() {
  const navbar = $('.navbar');
  if (!navbar) return;

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    const btt = $('#back-to-top');
    if (btt) btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  // Hamburger
  const hamburger = $('.hamburger');
  const mobileMenu = $('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      const isOpen = mobileMenu.classList.contains('active');
      hamburger.querySelectorAll('span')[0].style.transform = isOpen ? 'rotate(45deg) translateY(7px)' : '';
      hamburger.querySelectorAll('span')[1].style.opacity = isOpen ? '0' : '1';
      hamburger.querySelectorAll('span')[2].style.transform = isOpen ? 'rotate(-45deg) translateY(-7px)' : '';
    });
  }

  // User dropdown
  const avatar = $('.user-avatar');
  const dropdown = $('#user-dropdown');
  if (avatar && dropdown) {
    avatar.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => dropdown.classList.remove('open'));
  }

  // Active link
  const current = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

// ─── Ticker ───────────────────────────────────
function initTicker() {
  const track = $('.ticker-track');
  if (!track) return;

  const items = STOCKS_DATA.map(s => {
    const up = s.changePct >= 0;
    return `<div class="ticker-item">
      <span class="ticker-symbol">${s.symbol}</span>
      <span class="ticker-price mono">$${s.price.toFixed(2)}</span>
      <span class="ticker-change ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(s.changePct).toFixed(2)}%</span>
    </div>`;
  }).join('');

  track.innerHTML = items + items; // duplicate for infinite scroll
}

// ─── Live Price Simulation ────────────────────
function startLivePrices() {
  STOCKS_DATA.forEach(s => { livePrices[s.symbol] = s.price; });

  setInterval(() => {
    STOCKS_DATA.forEach(s => {
      const change = (Math.random() - 0.48) * 0.5;
      livePrices[s.symbol] = Math.max(1, livePrices[s.symbol] + change);
    });
    updateLivePriceUI();
    updateTickerPrices();
  }, 2000);
}

function updateLivePriceUI() {
  $$('[data-live-price]').forEach(el => {
    const sym = el.dataset.livePrice;
    if (livePrices[sym]) {
      const prev = parseFloat(el.textContent.replace('$',''));
      const current = livePrices[sym];
      el.textContent = '$' + current.toFixed(2);
      el.style.color = current > prev ? 'var(--accent-green)' : current < prev ? 'var(--accent-red)' : '';
      setTimeout(() => { el.style.color = ''; }, 800);
    }
  });
}

function updateTickerPrices() {
  $$('.ticker-item').forEach(el => {
    const sym = el.querySelector('.ticker-symbol')?.textContent;
    const stock = STOCKS_DATA.find(s => s.symbol === sym);
    if (stock && livePrices[sym]) {
      const priceEl = el.querySelector('.ticker-price');
      if (priceEl) priceEl.textContent = '$' + livePrices[sym].toFixed(2);
    }
  });
}

// ─── Ripple Effect ────────────────────────────
function addRipple(e) {
  const btn = e.currentTarget;
  const circle = document.createElement('span');
  circle.classList.add('ripple');
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  circle.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
}

function initRipples() {
  $$('.btn-primary, .btn-secondary, .btn-nav-primary').forEach(btn => {
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.addEventListener('click', addRipple);
  });
}

// ─── Scroll Reveal ────────────────────────────
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal').forEach(el => observer.observe(el));
}

// ─── Counter Animation ────────────────────────
function animateCounter(el, target, duration = 2000, prefix = '', suffix = '') {
  const start = 0;
  const startTime = performance.now();
  const isFloat = target % 1 !== 0;

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (target - start) * eased;
    el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function initCounters() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, 1800, prefix, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  $$('[data-count]').forEach(el => observer.observe(el));
}

// ─── Toast Notifications ─────────────────────
function showToast(message, type = 'info') {
  const container = getOrCreateToastContainer();
  const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-text">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function getOrCreateToastContainer() {
  let c = $('.toast-container');
  if (!c) {
    c = document.createElement('div');
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  return c;
}

// ─── Watchlist ────────────────────────────────
function saveWatchlist() {
  localStorage.setItem('nx_watchlist', JSON.stringify(watchlist));
}

function addToWatchlist(symbol) {
  if (watchlist.includes(symbol)) {
    showToast(`${symbol} is already in watchlist`, 'info');
    return;
  }
  watchlist.push(symbol);
  saveWatchlist();
  showToast(`${symbol} added to watchlist ✨`, 'success');
  updateWatchlistBtns();
  renderSidebarWatchlist();
}

function removeFromWatchlist(symbol) {
  watchlist = watchlist.filter(s => s !== symbol);
  saveWatchlist();
  showToast(`${symbol} removed from watchlist`, 'info');
  updateWatchlistBtns();
  renderSidebarWatchlist();
  renderWatchlistPage();
}

function updateWatchlistBtns() {
  $$('[data-watchlist-btn]').forEach(btn => {
    const sym = btn.dataset.watchlistBtn;
    const inList = watchlist.includes(sym);
    btn.classList.toggle('added', inList);
    btn.innerHTML = inList ? '★' : '☆';
    btn.dataset.tooltip = inList ? 'Remove from watchlist' : 'Add to watchlist';
  });
}

function renderSidebarWatchlist() {
  const container = $('#sidebar-watchlist');
  if (!container) return;
  if (!watchlist.length) {
    container.innerHTML = '<div style="padding:12px;font-size:0.78rem;color:var(--text-muted);">No stocks saved yet</div>';
    return;
  }
  container.innerHTML = watchlist.slice(0,5).map(sym => {
    const s = STOCKS_DATA.find(x => x.symbol === sym);
    if (!s) return '';
    const up = s.changePct >= 0;
    return `<div class="watchlist-item">
      <div class="stock-logo" style="background:${s.color}">${sym.charAt(0)}</div>
      <div class="watchlist-item-info">
        <div class="watchlist-symbol">${sym}</div>
        <div class="watchlist-name">${s.name}</div>
      </div>
      <div>
        <div class="watchlist-price mono">$${s.price.toFixed(2)}</div>
        <div class="watchlist-change ${up ? 'text-green' : 'text-red'}">${up ? '+' : ''}${s.changePct.toFixed(2)}%</div>
      </div>
    </div>`;
  }).join('');
}

function renderWatchlistPage() {
  const grid = $('#watchlist-grid');
  if (!grid) return;
  if (!watchlist.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">📭</div>
      <h3>Your watchlist is empty</h3>
      <p style="margin-top:8px">Add stocks from the <a href="dashboard.html" style="color:var(--accent-blue)">dashboard</a> to track them here.</p>
    </div>`;
    return;
  }
  grid.innerHTML = watchlist.map(sym => {
    const s = STOCKS_DATA.find(x => x.symbol === sym);
    if (!s) return '';
    const up = s.changePct >= 0;
    return `<div class="watchlist-card">
      <button class="remove-btn" onclick="removeFromWatchlist('${sym}')" data-tooltip="Remove">✕</button>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <div class="stock-logo" style="background:${s.color};width:42px;height:42px;border-radius:12px;font-size:1rem">${sym.charAt(0)}</div>
        <div>
          <div style="font-weight:700;font-size:1.1rem;font-family:var(--font-display)">${sym}</div>
          <div style="font-size:0.78rem;color:var(--text-muted)">${s.name}</div>
        </div>
      </div>
      <canvas id="wl-chart-${sym}" height="60"></canvas>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px">
        <div class="mono" style="font-size:1.4rem;font-weight:600">$${s.price.toFixed(2)}</div>
        <span class="pill ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(s.changePct).toFixed(2)}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:0.75rem;color:var(--text-muted)">
        <span>Vol: ${s.volume}</span><span>Cap: ${s.mktCap}</span>
      </div>
    </div>`;
  }).join('');

  // Draw mini sparklines
  setTimeout(() => {
    watchlist.forEach(sym => {
      const s = STOCKS_DATA.find(x => x.symbol === sym);
      const canvas = $(`#wl-chart-${sym}`);
      if (!canvas || !s) return;
      drawSparkline(canvas, s.history, s.color, s.changePct >= 0);
    });
  }, 50);
}

// ─── Chart.js Setup ───────────────────────────
function initChartDefaults() {
  if (!window.Chart) return;
  Chart.defaults.font.family = "'DM Sans', sans-serif";
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.07)';
}

function drawSparkline(canvas, data, color, isUp) {
  if (!window.Chart) return;
  const ctx = canvas.getContext('2d');
  const lineColor = isUp ? '#10b981' : '#ef4444';
  const gradColor = isUp ? 'rgba(16,185,129,' : 'rgba(239,68,68,';

  const grad = ctx.createLinearGradient(0,0,0,canvas.offsetHeight||60);
  grad.addColorStop(0, gradColor + '0.3)');
  grad.addColorStop(1, gradColor + '0)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_,i) => i),
      datasets: [{ data, borderColor: lineColor, backgroundColor: grad, borderWidth: 1.5, pointRadius: 0, fill: true, tension: 0.4 }]
    },
    options: {
      responsive: true, animation: { duration: 800 },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false } }
    }
  });
}

function initPriceChart() {
  const canvas = $('#price-chart');
  if (!canvas || !window.Chart) return;

  const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Now'];
  const data = [165, 170, 178, 175, 183, 187, 185, 189, 186, 191, 194, 192, 189];

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0,0,0,300);
  grad.addColorStop(0, 'rgba(59,130,246,0.25)');
  grad.addColorStop(1, 'rgba(59,130,246,0)');

  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'AAPL Price',
        data, borderColor: '#3b82f6', backgroundColor: grad,
        borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 7,
        pointBackgroundColor: '#3b82f6', pointBorderColor: '#fff', pointBorderWidth: 2,
        fill: true, tension: 0.4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1000, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,18,32,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1,
          titleColor: '#94a3b8', bodyColor: '#f8fafc', padding: 12,
          callbacks: { label: (ctx) => ' $' + ctx.parsed.y.toFixed(2) }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 11 }, callback: v => '$' + v } }
      }
    }
  });
}

function initVolumeChart() {
  const canvas = $('#volume-chart');
  if (!canvas || !window.Chart) return;

  const ctx = canvas.getContext('2d');
  volumeChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{
        label: 'Volume (M)',
        data: [45,52,38,61,55,70,65,48,72,59,66,53],
        backgroundColor: STOCKS_DATA.map((_, i) => i % 2 === 0 ? 'rgba(59,130,246,0.7)' : 'rgba(59,130,246,0.4)'),
        borderRadius: 6, borderSkipped: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1000 },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + ctx.parsed.y + 'M' } } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { size: 11 } } }
      }
    }
  });
}

function initPieChart() {
  const canvas = $('#portfolio-pie');
  if (!canvas || !window.Chart) return;

  pieChart = new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Technology', 'Finance', 'Healthcare', 'E-Commerce', 'Energy'],
      datasets: [{
        data: [42, 22, 15, 14, 7],
        backgroundColor: ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#06b6d4'],
        borderWidth: 0, hoverOffset: 8
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '72%',
      animation: { animateRotate: true, duration: 1200 },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed}%` } }
      }
    }
  });
}

function initAnalyticsCharts() {
  initAreaChart();
  initBarChart2();
  initRadarChart();
  initDonutChart2();
}

function initAreaChart() {
  const canvas = $('#analytics-area');
  if (!canvas || !window.Chart) return;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ctx = canvas.getContext('2d');
  const g1 = ctx.createLinearGradient(0,0,0,300);
  g1.addColorStop(0,'rgba(59,130,246,0.3)'); g1.addColorStop(1,'rgba(59,130,246,0)');
  const g2 = ctx.createLinearGradient(0,0,0,300);
  g2.addColorStop(0,'rgba(16,185,129,0.3)'); g2.addColorStop(1,'rgba(16,185,129,0)');

  new Chart(ctx, {
    type:'line',
    data:{
      labels:months,
      datasets:[
        { label:'Portfolio Value', data:[100,108,115,112,120,130,128,135,142,138,150,155], borderColor:'#3b82f6', backgroundColor:g1, borderWidth:2.5, pointRadius:3, fill:true, tension:0.4 },
        { label:'Benchmark', data:[100,104,110,108,115,120,118,124,130,127,135,138], borderColor:'#10b981', backgroundColor:g2, borderWidth:2, pointRadius:3, fill:true, tension:0.4 }
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:'#94a3b8', padding:20 } }, tooltip:{ mode:'index' } },
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>v+'%' } }
      }
    }
  });
}

function initBarChart2() {
  const canvas = $('#analytics-bar');
  if (!canvas || !window.Chart) return;
  new Chart(canvas.getContext('2d'), {
    type:'bar',
    data:{
      labels: STOCKS_DATA.slice(0,6).map(s=>s.symbol),
      datasets:[
        { label:'Gain/Loss %', data: STOCKS_DATA.slice(0,6).map(s=>s.changePct),
          backgroundColor: STOCKS_DATA.slice(0,6).map(s=>s.changePct>=0 ? 'rgba(16,185,129,0.7)' : 'rgba(239,68,68,0.7)'),
          borderRadius:6, borderSkipped:false }
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display:false } },
      scales:{ x:{ grid:{ display:false } }, y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>v+'%' } } }
    }
  });
}

function initRadarChart() {
  const canvas = $('#analytics-radar');
  if (!canvas || !window.Chart) return;
  new Chart(canvas.getContext('2d'), {
    type:'radar',
    data:{
      labels:['Momentum','Value','Quality','Growth','Volatility','Sentiment'],
      datasets:[{
        label:'AAPL', data:[80,65,90,75,40,85],
        borderColor:'#3b82f6', backgroundColor:'rgba(59,130,246,0.1)', borderWidth:2, pointRadius:4
      },{
        label:'NVDA', data:[95,50,85,98,65,90],
        borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.1)', borderWidth:2, pointRadius:4
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:'#94a3b8' } } },
      scales:{ r:{ grid:{ color:'rgba(255,255,255,0.08)' }, ticks:{ display:false }, pointLabels:{ color:'#94a3b8', font:{ size:11 } } } }
    }
  });
}

function initDonutChart2() {
  const canvas = $('#analytics-donut');
  if (!canvas || !window.Chart) return;
  new Chart(canvas.getContext('2d'), {
    type:'doughnut',
    data:{
      labels:STOCKS_DATA.slice(0,5).map(s=>s.symbol),
      datasets:[{ data:[30,25,20,15,10], backgroundColor:['#3b82f6','#8b5cf6','#10b981','#f59e0b','#06b6d4'], borderWidth:0, hoverOffset:8 }]
    },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'68%',
      plugins:{ legend:{ position:'right', labels:{ color:'#94a3b8', padding:16, font:{size:11} } } }
    }
  });
}

// ─── Dashboard ────────────────────────────────
function renderMetricCards() {
  const container = $('#metric-cards');
  if (!container) return;

  const metrics = [
    { label:'Portfolio Value', value:'$248,350', change:'+12.4%', up:true, icon:'💼', accent:'--grad-blue' },
    { label:'Today\'s P&L', value:'+$3,240', change:'+1.32%', up:true, icon:'📈', accent:'--grad-green' },
    { label:'Total Return', value:'+$48,350', change:'+24.1%', up:true, icon:'🏆', accent:'--grad-purple' },
    { label:'Risk Score', value:'3.2 / 10', change:'-0.3 Low', up:true, icon:'🛡️', accent:'--grad-blue' },
  ];

  container.innerHTML = metrics.map(m => `
    <div class="metric-card reveal">
      <div class="metric-header">
        <span class="metric-label">${m.label}</span>
        <span class="metric-icon">${m.icon}</span>
      </div>
      <div class="metric-value">${m.value}</div>
      <div class="metric-change ${m.up ? 'up' : 'down'}">${m.up ? '▲' : '▼'} ${m.change}</div>
    </div>
  `).join('');
}

function renderStockTable(filter = 'all') {
  const tbody = $('#stocks-tbody');
  if (!tbody) return;

  let stocks = [...STOCKS_DATA];
  if (filter === 'gainers') stocks = stocks.filter(s => s.changePct > 0);
  if (filter === 'losers') stocks = stocks.filter(s => s.changePct < 0);

  tbody.innerHTML = stocks.map(s => {
    const up = s.changePct >= 0;
    const inWatch = watchlist.includes(s.symbol);
    return `<tr onclick="openStockModal('${s.symbol}')">
      <td>
        <div class="stock-info">
          <div class="stock-logo" style="background:${s.color}">${s.symbol.charAt(0)}</div>
          <div>
            <div class="stock-name">${s.symbol}</div>
            <div class="stock-sector">${s.sector}</div>
          </div>
        </div>
      </td>
      <td class="stock-price-mono mono" data-live-price="${s.symbol}">$${s.price.toFixed(2)}</td>
      <td><span class="pill ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(s.changePct).toFixed(2)}%</span></td>
      <td class="mono text-${up ? 'green' : 'red'}">${up ? '+' : ''}${s.change.toFixed(2)}</td>
      <td class="mono">${s.volume}</td>
      <td class="mono">${s.mktCap}</td>
      <td><canvas class="mini-chart" id="mini-${s.symbol}" width="80" height="32"></canvas></td>
      <td>
        <button class="add-watch-btn ${inWatch ? 'added' : ''}" data-watchlist-btn="${s.symbol}" data-tooltip="${inWatch ? 'Remove from watchlist' : 'Add to watchlist'}"
          onclick="event.stopPropagation(); ${inWatch ? 'removeFromWatchlist' : 'addToWatchlist'}('${s.symbol}')">
          ${inWatch ? '★' : '☆'}
        </button>
      </td>
    </tr>`;
  }).join('');

  // Draw mini sparklines
  setTimeout(() => {
    stocks.forEach(s => {
      const canvas = $(`#mini-${s.symbol}`);
      if (canvas) drawSparkline(canvas, s.history, s.color, s.changePct >= 0);
    });
  }, 50);
}

// ─── Stock Modal ──────────────────────────────
function openStockModal(symbol) {
  const s = STOCKS_DATA.find(x => x.symbol === symbol);
  if (!s) return;
  const modal = $('#stock-modal');
  if (!modal) return;

  const up = s.changePct >= 0;
  const body = $('#stock-modal-body');
  body.innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div class="stock-logo" style="background:${s.color};width:52px;height:52px;border-radius:14px;font-size:1.2rem">${s.symbol.charAt(0)}</div>
      <div>
        <div style="font-family:var(--font-display);font-size:1.4rem;font-weight:800">${s.symbol}</div>
        <div style="color:var(--text-muted)">${s.name} · ${s.sector}</div>
      </div>
      <div style="margin-left:auto;text-align:right">
        <div class="mono" style="font-size:1.8rem;font-weight:700">$${s.price.toFixed(2)}</div>
        <span class="pill ${up ? 'up' : 'down'}" style="font-size:0.875rem">${up ? '▲' : '▼'} ${Math.abs(s.changePct).toFixed(2)}%</span>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">
      ${[['Volume', s.volume], ['Market Cap', s.mktCap], ['Change', (up?'+':'')+s.change.toFixed(2)]].map(([l,v]) => `
        <div style="background:var(--bg-secondary);border-radius:12px;padding:14px;text-align:center">
          <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em">${l}</div>
          <div class="mono" style="font-weight:600;margin-top:6px">${v}</div>
        </div>`).join('')}
    </div>
    <canvas id="modal-chart" height="100"></canvas>
    <div style="display:flex;gap:10px;margin-top:20px">
      <button class="btn-primary" style="flex:1" onclick="addToWatchlist('${s.symbol}');closeModal()">
        ${watchlist.includes(s.symbol) ? '★ In Watchlist' : '☆ Add to Watchlist'}
      </button>
    </div>`;

  modal.classList.add('active');
  setTimeout(() => {
    const canvas = $('#modal-chart');
    if (canvas) drawSparkline(canvas, [...s.history, s.price, s.price+s.change], s.color, up);
  }, 50);
}

function closeModal() {
  $$('.modal-overlay').forEach(m => m.classList.remove('active'));
}

// ─── Search ───────────────────────────────────
function initSearch() {
  const input = $('#stock-search');
  if (!input) return;

  input.addEventListener('input', debounce((e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) { renderStockTable(currentFilter); return; }

    const filtered = STOCKS_DATA.filter(s =>
      s.symbol.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.sector.toLowerCase().includes(q)
    );

    const tbody = $('#stocks-tbody');
    if (!tbody) return;
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state"><div class="empty-state-icon">🔍</div><div>No stocks found for "${q}"</div></td></tr>`;
      return;
    }

    // Temporarily override for filtered render
    const origData = STOCKS_DATA.splice(0);
    STOCKS_DATA.push(...filtered);
    renderStockTable('all');
    STOCKS_DATA.splice(0, STOCKS_DATA.length, ...origData);
  }, 300));
}

// ─── Filter Tabs ──────────────────────────────
function initFilters() {
  $$('.filter-btn[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      $$('.filter-btn[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderStockTable(currentFilter);
    });
  });
}

// ─── Forms Validation ─────────────────────────
function initLoginForm() {
  const form = $('#login-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const email = form.querySelector('[name=email]');
    const pass = form.querySelector('[name=password]');

    clearErrors(form);
    if (!email.value || !isValidEmail(email.value)) { showError(email, 'Please enter a valid email'); valid = false; }
    if (!pass.value || pass.value.length < 6) { showError(pass, 'Password must be at least 6 characters'); valid = false; }

    if (valid) {
      const btn = form.querySelector('[type=submit]');
      btn.textContent = 'Signing in...';
      btn.disabled = true;
      setTimeout(() => {
        showToast('Login successful! Welcome back 👋', 'success');
        window.location.href = 'dashboard.html';
      }, 1200);
    }
  });
}

function initSignupForm() {
  const form = $('#signup-form');
  if (!form) return;

  const passInput = form.querySelector('[name=password]');
  if (passInput) {
    passInput.addEventListener('input', () => {
      updateStrengthMeter(passInput.value);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    clearErrors(form);

    const name = form.querySelector('[name=name]');
    const email = form.querySelector('[name=email]');
    const pass = form.querySelector('[name=password]');
    const confirm = form.querySelector('[name=confirm]');

    if (!name?.value?.trim()) { showError(name, 'Name is required'); valid = false; }
    if (!email?.value || !isValidEmail(email.value)) { showError(email, 'Valid email required'); valid = false; }
    if (!pass?.value || pass.value.length < 8) { showError(pass, 'Password must be 8+ characters'); valid = false; }
    if (confirm?.value !== pass?.value) { showError(confirm, 'Passwords do not match'); valid = false; }

    if (valid) {
      const btn = form.querySelector('[type=submit]');
      btn.textContent = 'Creating account...';
      btn.disabled = true;
      setTimeout(() => {
        showToast('Account created successfully! 🎉', 'success');
        window.location.href = 'login.html';
      }, 1200);
    }
  });
}

function updateStrengthMeter(pass) {
  const fill = document.querySelector('.strength-fill');
  if (!fill) return;
  let strength = 0;
  if (pass.length >= 8) strength++;
  if (/[A-Z]/.test(pass)) strength++;
  if (/[0-9]/.test(pass)) strength++;
  if (/[^A-Za-z0-9]/.test(pass)) strength++;
  const pct = (strength / 4) * 100;
  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
  fill.style.width = pct + '%';
  fill.style.background = colors[strength - 1] || '#ef4444';
}

function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors(form);
    const name = form.querySelector('[name=name]');
    const email = form.querySelector('[name=email]');
    const message = form.querySelector('[name=message]');
    let valid = true;

    if (!name?.value?.trim()) { showError(name, 'Name required'); valid = false; }
    if (!email?.value || !isValidEmail(email.value)) { showError(email, 'Valid email required'); valid = false; }
    if (!message?.value?.trim() || message.value.trim().length < 20) { showError(message, 'Message must be at least 20 characters'); valid = false; }

    if (valid) {
      const btn = form.querySelector('[type=submit]');
      btn.textContent = 'Sending...'; btn.disabled = true;
      setTimeout(() => {
        showToast('Message sent successfully! We\'ll reply within 24h 🚀', 'success');
        form.reset(); btn.textContent = 'Send Message'; btn.disabled = false;
      }, 1000);
    }
  });
}

function showError(input, msg) {
  if (!input) return;
  input.classList.add('error');
  const err = input.closest('.form-group')?.querySelector('.form-error');
  if (err) { err.textContent = msg; err.classList.add('show'); }
}

function clearErrors(form) {
  form.querySelectorAll('.form-input').forEach(i => i.classList.remove('error'));
  form.querySelectorAll('.form-error').forEach(e => e.classList.remove('show'));
}

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

// ─── Password Toggle ──────────────────────────
function initPasswordToggles() {
  $$('.input-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁️' : '🙈';
    });
  });
}

// ─── Card hover magnetic effect ──────────────
function initMagneticCards() {
  $$('.feature-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });
}

// ─── Chart Tab Switching ──────────────────────
function initChartTabs() {
  $$('.chart-tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.chart-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabGroup.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const period = tab.dataset.period;
        if (period && priceChart) updatePriceChartData(period);
      });
    });
  });
}

function updatePriceChartData(period) {
  const datasets = {
    '1D': [185,187,186,188,189,187,188,189,190,188,189,190,189],
    '1W': [182,183,185,184,186,188,189,190,188,189,190,191,189],
    '1M': [175,178,181,179,184,187,185,188,186,189,191,190,189],
    '3M': [155,162,168,172,175,179,182,185,183,188,190,189,189],
    '1Y': [130,140,150,158,165,172,178,183,187,190,192,191,189],
  };
  if (datasets[period] && priceChart) {
    priceChart.data.datasets[0].data = datasets[period];
    priceChart.update('active');
  }
}

// ─── Notification Bell ────────────────────────
function initNotifications() {
  const btn = $('.notification-btn');
  const dropdown = $('#notif-dropdown');
  if (!btn || !dropdown) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });
  document.addEventListener('click', () => dropdown.classList.remove('open'));
}

// ─── Back to Top ──────────────────────────────
function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ─── News Rendering ───────────────────────────
function renderNews() {
  const grid = $('#news-grid');
  if (!grid) return;
  grid.innerHTML = NEWS_DATA.map(n => `
    <div class="news-card reveal">
      <div class="news-img">${n.emoji}</div>
      <div class="news-body">
        <div class="news-category" style="color:${n.color}">${n.category}</div>
        <div class="news-title">${n.title}</div>
        <div class="news-meta">
          <span>${n.source}</span>
          <span>·</span>
          <span>${n.time}</span>
          <span>·</span>
          <span>${n.read} read</span>
        </div>
      </div>
    </div>
  `).join('');
  setTimeout(initReveal, 50);
}

// ─── Mini Charts for Hero ─────────────────────
function initHeroChart() {
  const canvas = $('#hero-mini-chart');
  if (!canvas || !window.Chart) return;
  const data = [165,168,172,170,175,178,182,180,185,188,186,189,192];
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0,0,0,80);
  grad.addColorStop(0,'rgba(59,130,246,0.3)');
  grad.addColorStop(1,'rgba(59,130,246,0)');
  new Chart(ctx, {
    type:'line',
    data:{
      labels: data.map((_,i)=>i),
      datasets:[{ data, borderColor:'#3b82f6', backgroundColor:grad, borderWidth:2, pointRadius:0, fill:true, tension:0.4 }]
    },
    options:{
      responsive:false, animation:{duration:1500},
      plugins:{legend:{display:false},tooltip:{enabled:false}},
      scales:{x:{display:false},y:{display:false}}
    }
  });
}

// ─── Progress Bars (animate on reveal) ───────
function initProgressBars() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const fill = e.target.querySelector('.progress-fill');
        if (fill) fill.style.width = fill.dataset.width || '0%';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  $$('.progress-bar').forEach(el => observer.observe(el));
}

// ─── Init ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoading();
  initTheme();
  initNavbar();
  initTicker();
  initReveal();
  initCounters();
  initRipples();
  initBackToTop();
  initPasswordToggles();
  initSearch();
  initFilters();
  initMagneticCards();
  initChartTabs();
  initNotifications();
  initProgressBars();

  // Page-specific
  const page = location.pathname.split('/').pop() || 'index.html';

  if (page === '' || page === 'index.html') {
    startLivePrices();
    initHeroChart();
  }

  if (page === 'dashboard.html') {
    initChartDefaults();
    renderMetricCards();
    renderStockTable();
    renderSidebarWatchlist();
    setTimeout(() => {
      initPriceChart();
      initVolumeChart();
      initPieChart();
    }, 100);
    startLivePrices();
    setTimeout(initReveal, 200);
  }

  if (page === 'analytics.html') {
    initChartDefaults();
    setTimeout(initAnalyticsCharts, 100);
  }

  if (page === 'watchlist.html') {
    renderWatchlistPage();
  }

  if (page === 'news.html') {
    renderNews();
  }

  if (page === 'login.html') {
    initLoginForm();
  }

  if (page === 'signup.html') {
    initSignupForm();
  }

  if (page === 'contact.html') {
    initContactForm();
  }
});
