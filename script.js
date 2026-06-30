// ============================================
// DESI BITES — shared interactions
// ============================================

// JS confirmed working — release the no-js safety net (see styles.css)
document.documentElement.classList.remove('no-js');

// Navbar scroll state
const navbar = document.querySelector('.navbar');
const onScroll = () => {
  if (!navbar) return;
  if (window.scrollY > 60) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll);
onScroll();

// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.textContent = isOpen ? '✕' : '☰';
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.textContent = '☰';
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

// Scroll reveal via IntersectionObserver
const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

// Animated counters
const counters = document.querySelectorAll('[data-count]');
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = el.getAttribute('data-count');
    // Only animate values that are a single clean number (+ optional suffix).
    // Values like "₹200–400" or "10AM–11PM" contain multiple numeric groups —
    // animating those produces garbage intermediate digits, so just set them directly.
    const cleanMatch = target.match(/^([^\d]*)(\d+(\.\d+)?)([^\d]*)$/);
    if (!cleanMatch) {
      el.textContent = target;
      counterIO.unobserve(el);
      return;
    }
    const prefix = cleanMatch[1];
    const numeric = parseFloat(cleanMatch[2]);
    const isDecimal = cleanMatch[2].includes('.');
    const suffix = cleanMatch[4];
    let current = 0;
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      current = numeric * eased;
      el.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
    counterIO.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(el => counterIO.observe(el));

// Menu category filters (menu.html)
const filterBtns = document.querySelectorAll('.filter-btn');
const menuCategories = document.querySelectorAll('.menu-category');
if (filterBtns.length) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const target = btn.getAttribute('data-filter');
      menuCategories.forEach(cat => {
        if (target === 'all' || cat.getAttribute('data-cat') === target) {
          cat.style.display = '';
        } else {
          cat.style.display = 'none';
        }
      });
    });
  });
}

// Reservation form (demo confirmation, no backend)
const resForm = document.querySelector('.res-form');
if (resForm) {
  resForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = resForm.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = 'Confirmed ✓';
    btn.style.background = '#3a7d44';
    setTimeout(() => {
      resForm.reset();
      btn.textContent = original;
      btn.style.background = '';
    }, 2600);
  });
}

// Magnetic buttons (subtle) — float buttons only.
// NOTE: this used to also target .btn, but an inline transform set via JS
// has higher specificity than CSS, so it was silently cancelling the
// .btn:hover { transform: translateY(-2px) } lift effect on every mousemove.
document.querySelectorAll('.float-btn').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.12}px, ${y * 0.25}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});
