// ============ Theme toggle (dark / light) ============
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

function applyTheme(theme) {
  if (theme === 'dark') {
    htmlEl.setAttribute('data-theme', 'dark');
  } else {
    htmlEl.removeAttribute('data-theme');
  }
}

// Respect a previously saved choice, otherwise fall back to system preference.
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) {
  applyTheme(savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  applyTheme('dark');
}

themeToggle.addEventListener('click', () => {
  const isDark = htmlEl.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('portfolio-theme', next);
});

// ============ Mobile nav toggle ============
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close mobile menu after clicking a link
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

// ============ Tool icon fallback ============
// If a brand icon fails to load from the CDN, swap it for a simple
// initials badge so the layout never shows a broken image.
document.querySelectorAll('.tool-icon-img').forEach(img => {
  img.addEventListener('error', () => {
    const fallback = document.createElement('div');
    fallback.className = 'tool-fallback';
    const name = img.dataset.name || '?';
    fallback.textContent = name.slice(0, 2).toUpperCase();
    img.replaceWith(fallback);
  }, { once: true });
});

// ============ Scroll reveal ============
// Mark sections/cards for a gentle fade-up on first view, staggering
// items that share a parent grid so groups animate in sequence.
const revealTargets = document.querySelectorAll(
  '.section-title, .about-text, .timeline-item, .project-card, .edu-card, .tags-group, .cert-card, .tool-item'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const staggerCounters = new WeakMap();
revealTargets.forEach(el => {
  const parent = el.parentElement;
  const count = staggerCounters.get(parent) || 0;
  el.style.transitionDelay = `${Math.min(count * 70, 420)}ms`;
  staggerCounters.set(parent, count + 1);
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => observer.observe(el));

// ============ Back to top button ============
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
