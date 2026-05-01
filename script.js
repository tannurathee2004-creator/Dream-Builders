/* ══════════════════════════════════════════════════════
   Dream Builder — script.js
   Floating bricks, scroll animations, form validation
   ══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Floating Bricks Engine ──────────────────────── */
  const bricksContainer = document.getElementById('floatingBricks');
  const BRICK_COUNT = 18;
  const brickColors = [
    'rgba(0, 212, 255, 0.35)',   // electric blue
    'rgba(255, 107, 53, 0.3)',   // soft orange
    'rgba(192, 192, 192, 0.2)',  // silver
    'rgba(0, 212, 255, 0.2)',
    'rgba(255, 140, 90, 0.2)'
  ];

  function createBricks() {
    for (let i = 0; i < BRICK_COUNT; i++) {
      const brick = document.createElement('div');
      brick.classList.add('brick');

      // Random dimensions (brick aspect ratio ≈ 2:1)
      const w = 30 + Math.random() * 60;           // 30–90 px
      const h = w * (0.4 + Math.random() * 0.2);   // height ~40-60 % of width

      // Random position
      const left = Math.random() * 100;             // 0–100 vw
      const startY = 100 + Math.random() * 30;      // start below viewport

      // Random speed & rotation
      const duration = 12 + Math.random() * 18;     // 12–30 s
      const delay = Math.random() * -30;             // stagger start
      const rotateStart = Math.random() * 360;
      const rotateDelta = -30 + Math.random() * 60;

      brick.style.cssText = `
        width: ${w}px;
        height: ${h}px;
        left: ${left}%;
        bottom: -${h + 10}px;
        background: ${brickColors[i % brickColors.length]};
        border: 1px solid rgba(255,255,255,0.06);
        transform: rotate(${rotateStart}deg);
        animation: brickFloat ${duration}s ${delay}s linear infinite;
        --rotate-start: ${rotateStart}deg;
        --rotate-end: ${rotateStart + rotateDelta}deg;
      `;
      bricksContainer.appendChild(brick);
    }

    // Inject keyframes once
    if (!document.getElementById('brickKeyframes')) {
      const style = document.createElement('style');
      style.id = 'brickKeyframes';
      style.textContent = `
        @keyframes brickFloat {
          0% {
            transform: translateY(0) rotate(var(--rotate-start));
            opacity: 0;
          }
          5% { opacity: 0.15; }
          90% { opacity: 0.15; }
          100% {
            transform: translateY(-120vh) rotate(var(--rotate-end));
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
  createBricks();


  /* ── 2. Navbar Scroll Effect ────────────────────────── */
  const navbar = document.getElementById('navbar');

  function handleNavScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });


  /* ── 3. Mobile Menu Toggle ──────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });


  /* ── 4. Active Nav Highlight ────────────────────────── */
  const sections = document.querySelectorAll('.section, .hero');
  const navAnchors = navLinks.querySelectorAll('a');

  function highlightNav() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  }
  window.addEventListener('scroll', highlightNav, { passive: true });


  /* ── 5. Scroll Reveal (IntersectionObserver) ────────── */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));


  /* ── 6. Counter Animation ───────────────────────────── */
  const statNumbers = document.querySelectorAll('.stat-number');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = +el.getAttribute('data-target');
        animateCounter(el, target);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => counterObserver.observe(el));

  function animateCounter(el, target) {
    const duration = 2000; // ms
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }


  /* ── 7. Contact Form Validation ─────────────────────── */
  const form       = document.getElementById('contactForm');
  const nameInput  = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const msgInput   = document.getElementById('message');
  const submitBtn  = document.getElementById('btnSubmit');

  const nameErr  = document.getElementById('nameError');
  const emailErr = document.getElementById('emailError');
  const msgErr   = document.getElementById('messageError');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, errSpan, message) {
    input.classList.add('error');
    errSpan.textContent = message;
  }
  function clearError(input, errSpan) {
    input.classList.remove('error');
    errSpan.textContent = '';
  }

  // Live clear errors on input
  [nameInput, emailInput, msgInput].forEach((inp, i) => {
    const errSpan = [nameErr, emailErr, msgErr][i];
    inp.addEventListener('input', () => clearError(inp, errSpan));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    // Name
    if (nameInput.value.trim().length < 2) {
      setError(nameInput, nameErr, 'Please enter your full name.');
      valid = false;
    } else { clearError(nameInput, nameErr); }

    // Email
    if (!emailRegex.test(emailInput.value.trim())) {
      setError(emailInput, emailErr, 'Please enter a valid email address.');
      valid = false;
    } else { clearError(emailInput, emailErr); }

    // Message
    if (msgInput.value.trim().length < 10) {
      setError(msgInput, msgErr, 'Message must be at least 10 characters.');
      valid = false;
    } else { clearError(msgInput, msgErr); }

    if (!valid) return;

    // Simulate submission
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.classList.remove('loading');
      submitBtn.classList.add('success');

      // Reset after delay
      setTimeout(() => {
        submitBtn.classList.remove('success');
        submitBtn.disabled = false;
        form.reset();
      }, 2500);
    }, 1500);
  });

});

/* ══════════════════════════════════════════════════════
   CHATBOT WIDGET TOGGLE
   ══════════════════════════════════════════════════════ */
(function () {
  const widget = document.getElementById('chatbotWidget');
  const toggleBtn = document.getElementById('chatbotToggle');
  const closeBtn = document.getElementById('chatbotClose');

  if (!widget || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    widget.classList.toggle('open');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      widget.classList.remove('open');
    });
  }
})();
