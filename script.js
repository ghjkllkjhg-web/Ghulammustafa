/* ========================================
   GHULAM MUSTAFA — PREMIUM PORTFOLIO JS
   (Animation system rebuilt — single source of truth)
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Navbar scroll effect ── */
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });


  /* ── 2. Animated particle stars in background ── */
  const canvas = document.createElement('canvas');
  const ctx    = canvas.getContext('2d');
  const bgEl   = document.getElementById('bgCanvas');

  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0.6;';
  bgEl.appendChild(canvas);

  let W, H, stars = [];
  const STAR_COUNT = 120;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    stars = Array.from({ length: STAR_COUNT }, () => createStar());
  }

  function createStar() {
    const colors = [
      'rgba(148, 163, 184, ',
      'rgba(59, 130, 246, ',
      'rgba(139, 92, 246, ',
      'rgba(6, 182, 212, ',
    ];
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.4 + 0.3,
      vx:   (Math.random() - 0.5) * 0.15,
      vy:   (Math.random() - 0.5) * 0.15,
      alpha: Math.random() * 0.5 + 0.2,
      pulse: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function drawStars() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].x - stars[j].x;
        const dy = stars[i].y - stars[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(stars[i].x, stars[i].y);
          ctx.lineTo(stars[j].x, stars[j].y);
          ctx.strokeStyle = `rgba(59, 130, 246, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    stars.forEach(s => {
      s.pulse += 0.018;
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H;
      if (s.y > H) s.y = 0;

      const a = s.alpha * (0.65 + 0.35 * Math.sin(s.pulse));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `${s.color}${a})`;
      ctx.fill();

      if (s.r > 1) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `${s.color}${a * 0.15})`;
        ctx.fill();
      }
    });
    requestAnimationFrame(drawStars);
  }

  initCanvas();
  requestAnimationFrame(drawStars);
  window.addEventListener('resize', initCanvas);


  /* ── 3. Cursor glow follower (skipped for reduced-motion / touch) ── */
  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cursorGlow = document.createElement('div');
    cursorGlow.style.cssText = `
      position: fixed;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 3;
      background: radial-gradient(circle, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.04) 40%, transparent 70%);
      transform: translate(-50%, -50%);
      will-change: transform;
      mix-blend-mode: screen;
    `;
    document.body.appendChild(cursorGlow);

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let glowX = mouseX, glowY = mouseY;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateGlow() {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      cursorGlow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateGlow);
    }
    animateGlow();
  }


  /* ── 4. Typed role subtitle effect ── */
  const roles = [
    'Full Stack Web Developer',
    'Next.js & React Specialist',
    'WordPress Expert',
    'UI/UX Design Enthusiast',
    'Performance Optimizer',
  ];

  const roleEl = document.getElementById('roleTag');
  if (roleEl) {
    let ri = 0, ci = 0, deleting = false;
    const TYPE_SPEED = 65;
    const DELETE_SPEED = 35;
    const PAUSE_END = 2000;
    const PAUSE_START = 400;

    function typeRole() {
      const current = roles[ri];
      if (!deleting) {
        roleEl.textContent = current.slice(0, ci + 1);
        ci++;
        if (ci === current.length) {
          deleting = true;
          setTimeout(typeRole, PAUSE_END);
          return;
        }
        const variance = Math.random() * 40;
        setTimeout(typeRole, TYPE_SPEED + variance);
      } else {
        roleEl.textContent = current.slice(0, ci - 1);
        ci--;
        if (ci === 0) {
          deleting = false;
          ri = (ri + 1) % roles.length;
          setTimeout(typeRole, PAUSE_START);
          return;
        }
        setTimeout(typeRole, DELETE_SPEED);
      }
    }
    setTimeout(typeRole, 1200);
  }


  /* ── 5. UNIFIED SCROLL-REVEAL SYSTEM ──
     Single source of truth for every [data-aos] element on the page.
     CSS holds the hidden state + transition; this just toggles one
     class the moment an element enters the viewport. No race
     conditions, no duplicate observers, no mismatched delays. ── */
  const revealEls = document.querySelectorAll('[data-aos]');

  revealEls.forEach(el => {
    const delay = parseInt(el.getAttribute('data-aos-delay'), 10) || 0;
    el.style.transitionDelay = `${delay}ms`;
  });

  if (prefersReducedMotion || revealEls.length === 0) {
    revealEls.forEach(el => el.classList.add('aos-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 100px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('aos-visible'));
  }


  /* ── 6. Tech icon 3D tilt on hover ── */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.tech-icon').forEach(icon => {
      icon.addEventListener('mousemove', e => {
        const rect = icon.getBoundingClientRect();
        const cx = rect.left + rect.width  / 2;
        const cy = rect.top  + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width  / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        icon.style.transform = `perspective(500px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg) translateY(-4px) scale(1.06)`;
      });
      icon.addEventListener('mouseleave', () => {
        icon.style.transform = '';
      });
    });
  }


  /* ── 7. Premium button ripple effect ── */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 1.8;

      ripple.style.cssText = `
        position: absolute;
        width: ${size}px; height: ${size}px;
        border-radius: 50%;
        background: rgba(255,255,255,0.25);
        left: ${e.clientX - rect.left - size/2}px;
        top:  ${e.clientY - rect.top  - size/2}px;
        transform: scale(0);
        animation: ripple-anim 0.7s ease-out forwards;
        pointer-events: none;
        z-index: 3;
      `;
      if (!document.getElementById('rippleStyle')) {
        const style = document.createElement('style');
        style.id = 'rippleStyle';
        style.textContent = `@keyframes ripple-anim { to { transform:scale(1); opacity:0; } }`;
        document.head.appendChild(style);
      }
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 800);
    });
  });


  /* ── 8. Hamburger toggle (mobile) ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('mobile-open');
      hamburger.classList.toggle('active', isOpen);

      const spans = hamburger.querySelectorAll('span');
      if (isOpen) {
        spans[0].style.cssText = 'transform: translateY(7px) rotate(45deg);';
        spans[1].style.cssText = 'opacity: 0; transform: scaleX(0);';
        spans[2].style.cssText = 'transform: translateY(-7px) rotate(-45deg);';
      } else {
        spans.forEach(s => s.style.cssText = '');
      }
    });

    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        hamburger.classList.remove('active');
        hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
      });
    });

    document.addEventListener('click', e => {
      if (!navbar.contains(e.target)) {
        navLinks.classList.remove('mobile-open');
        hamburger.classList.remove('active');
        hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
      }
    });
  }


  /* ── 9. Active nav link on scroll ── */
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');
  const ctaBanner = document.querySelector('.ft-cta-banner');

  function updateActiveLink() {
    const scrollY = window.scrollY + 120;

    if (ctaBanner) {
      const ctaRect = ctaBanner.getBoundingClientRect();
      const isInCtaBanner = ctaRect.top <= 120 && ctaRect.bottom >= 120;

      if (isInCtaBanner) {
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#contact');
        });
        return;
      }
    }

    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${sec.id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();


  /* ── 10. Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 82;
        window.scrollTo({
          top: target.offsetTop - offset,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    });
  });

});


/* =====================================================
   AMBIENT / HOVER MICRO-INTERACTIONS
   (these don't control entrance reveals — that's handled
   entirely by the unified observer above)
   ===================================================== */

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── Why Choose Me: mouse-follow section glow ── */
const wcSection = document.querySelector('.why-choose');
if (wcSection && fineHover && !reducedMotionQuery.matches) {
  const wcMouseGlow = document.createElement('div');
  wcMouseGlow.style.cssText = `
    position: absolute;
    width: 700px;
    height: 700px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 1;
    background: radial-gradient(circle, rgba(59,130,246,0.055) 0%, rgba(6,182,212,0.025) 35%, transparent 65%);
    transform: translate(-50%, -50%);
    transition: left 0.12s ease-out, top 0.12s ease-out, opacity 0.3s ease;
    opacity: 0;
    will-change: left, top;
  `;
  wcSection.appendChild(wcMouseGlow);

  wcSection.addEventListener('mousemove', e => {
    const rect = wcSection.getBoundingClientRect();
    wcMouseGlow.style.left    = (e.clientX - rect.left) + 'px';
    wcMouseGlow.style.top     = (e.clientY - rect.top)  + 'px';
    wcMouseGlow.style.opacity = '1';
  });
  wcSection.addEventListener('mouseleave', () => {
    wcMouseGlow.style.opacity = '0';
  });
}

/* ── Why Choose Me: experience badge subtle tilt ── */
const wcExpBadge = document.querySelector('.wc-exp-badge');
if (wcExpBadge && fineHover) {
  wcExpBadge.addEventListener('mousemove', e => {
    const rect = wcExpBadge.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    wcExpBadge.style.transform = `perspective(500px) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg) translateY(-4px)`;
  });
  wcExpBadge.addEventListener('mouseleave', () => {
    wcExpBadge.style.transform = '';
  });
}

/* ── Why Choose Me: tech card subtle tilt ── */
const wcTechCard = document.querySelector('.wc-tech-card');
if (wcTechCard && fineHover) {
  wcTechCard.addEventListener('mousemove', e => {
    const rect = wcTechCard.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    wcTechCard.style.transform = `perspective(500px) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg) translateY(-4px)`;
  });
  wcTechCard.addEventListener('mouseleave', () => {
    wcTechCard.style.transform = '';
  });
}


/* =====================================================
   PROJECTS SECTION — micro-interactions
   ===================================================== */

/* ── Subtle 3D tilt on project image wrap ── */
if (fineHover) {
  document.querySelectorAll('.pj-image-wrap').forEach(wrap => {
    let rafId = null;

    wrap.addEventListener('mousemove', e => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = wrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        wrap.style.transform = `perspective(1200px) rotateX(${-dy * 3.5}deg) rotateY(${dx * 3.5}deg) translateY(-8px)`;
      });
    });

    wrap.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      wrap.style.transform = '';
    });
  });
}

/* ── Tech-pill stagger reveal inside each project card ── */
if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
  const pjPillsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const pills = entry.target.querySelectorAll('.pj-pill');
        pills.forEach((pill, idx) => {
          pill.style.opacity = '0';
          pill.style.transform = 'translateY(15px)';
          pill.style.transition = `opacity 0.5s var(--ease) ${idx * 0.08}s, transform 0.5s var(--ease) ${idx * 0.08}s`;
          requestAnimationFrame(() => {
            pill.style.opacity = '1';
            pill.style.transform = 'translateY(0)';
          });
        });
        pjPillsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.pj-tech').forEach(tech => pjPillsObserver.observe(tech));
}


/* =====================================================
   FOOTER — interactions
   ===================================================== */

/* ── Auto-update copyright year ── */
const ftYear = document.getElementById('ftYear');
if (ftYear) {
  ftYear.textContent = new Date().getFullYear();
}

/* ── Back to top button ── */
const ftBackTop = document.getElementById('ftBackTop');
if (ftBackTop) {
  ftBackTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
    });
  });

  const toggleBackTop = () => {
    ftBackTop.style.opacity = window.scrollY > 400 ? '1' : '0.5';
  };
  window.addEventListener('scroll', toggleBackTop, { passive: true });
  toggleBackTop();
}

/* ── Scroll progress bar ── */
const ftScrollProgress = document.getElementById('ftScrollProgress');
if (ftScrollProgress) {
  const updateScrollProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    ftScrollProgress.style.width = `${progress}%`;
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();
}

/* ── CTA banner mouse-follow parallax glow ── */
const ftCtaBanner = document.querySelector('.ft-cta-banner');
const ftCtaGlow = document.querySelector('.ft-cta-glow');
if (ftCtaBanner && ftCtaGlow && fineHover) {
  ftCtaBanner.addEventListener('mousemove', e => {
    const rect = ftCtaBanner.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ftCtaGlow.style.transform = `translate(calc(${x}px - 50%), calc(${y}px - 50%))`;
  });
  ftCtaBanner.addEventListener('mouseleave', () => {
    ftCtaGlow.style.transform = 'translate(-50%, -50%)';
  });
}

/* ── Footer mouse-follow section glow ── */
const ftSection = document.querySelector('.footer');
if (ftSection && fineHover && !reducedMotionQuery.matches) {
  const ftMouseGlow = document.createElement('div');
  ftMouseGlow.style.cssText = `
    position: absolute;
    width: 600px; height: 600px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 1;
    background: radial-gradient(circle, rgba(59,130,246,0.045) 0%, rgba(139,92,246,0.02) 35%, transparent 65%);
    transform: translate(-50%, -50%);
    transition: left 0.15s ease-out, top 0.15s ease-out, opacity 0.3s ease;
    opacity: 0;
    will-change: left, top;
  `;
  ftSection.appendChild(ftMouseGlow);

  ftSection.addEventListener('mousemove', e => {
    const rect = ftSection.getBoundingClientRect();
    ftMouseGlow.style.left = (e.clientX - rect.left) + 'px';
    ftMouseGlow.style.top = (e.clientY - rect.top) + 'px';
    ftMouseGlow.style.opacity = '1';
  });
  ftSection.addEventListener('mouseleave', () => {
    ftMouseGlow.style.opacity = '0';
  });
}

/* ── Social icon magnetic effect ── */
if (fineHover) {
  document.querySelectorAll('.ft-social-link').forEach(link => {
    link.addEventListener('mousemove', e => {
      const rect = link.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      link.style.transform = `translate(${x * 0.25}px, ${y * 0.25 - 4}px) scale(1.05)`;
    });
    link.addEventListener('mouseleave', () => {
      link.style.transform = '';
    });
  });
}

/* ── Contact item subtle hover lift ── */
document.querySelectorAll('.ft-contact-item').forEach(item => {
  item.addEventListener('mouseenter', () => {
    item.style.transform = 'translateX(4px)';
    item.style.transition = 'transform 0.35s var(--ease)';
  });
  item.addEventListener('mouseleave', () => {
    item.style.transform = '';
  });
});
