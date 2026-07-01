/* ==========================================================================
   Cafe Ozeis - Client-Side Interactive Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Mobile Menu Toggle ---
  const menuToggle = document.getElementById('menuToggle');
  const navLinksWrapper = document.getElementById('navLinksWrapper');

  if (menuToggle && navLinksWrapper) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !isExpanded);
      navLinksWrapper.classList.toggle('active');
    });

    // Close mobile drawer when clicking any link
    const navLinks = navLinksWrapper.querySelectorAll('.nav-link, .nav-btn');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        navLinksWrapper.classList.remove('active');
      });
    });
  }

  // --- 2. Shrinking Header Fallback (for older browsers) ---
  const header = document.querySelector('.header');
  const checkHeaderScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  // Register scroll event only if native Scroll-Driven Animations are not supported
  const supportsScrollAnimations = window.CSS && CSS.supports('animation-timeline', 'scroll()');
  if (!supportsScrollAnimations) {
    window.addEventListener('scroll', checkHeaderScroll, { passive: true });
    checkHeaderScroll(); // Initial run
  }

  // --- 3. Scroll-Spy (Highlight active link in navbar) ---
  const sections = document.querySelectorAll('section[id]');
  const navLinksList = document.querySelectorAll('.nav-link');

  const highlightNav = () => {
    let scrollY = window.scrollY;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100; // offset for sticky nav
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinksList.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightNav, { passive: true });

  // --- 4. Menu Section Interactive Tabs ---
  const tabButtons = document.querySelectorAll('.menu-tab-btn');
  const panels = document.querySelectorAll('.menu-panel');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetPanelId = button.getAttribute('aria-controls');

      // Update active state of buttons
      tabButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-selected', 'true');

      // Show target panel with fading animation
      panels.forEach(panel => {
        if (panel.id === targetPanelId) {
          panel.style.display = 'grid';
          // Force layout reflow to allow transition trigger
          panel.offsetHeight;
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
          panel.style.display = 'none';
        }
      });
    });
  });

  // --- 5. Scroll Animation Fallback (Intersection Observer) ---
  if (!supportsScrollAnimations) {
    const revealCallback = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          // Once animated, we don't need to observe it anymore
          observer.unobserve(entry.target);
        }
      });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
      root: null, // viewport
      threshold: 0.15 // trigger when 15% of the element is visible
    });

    document.querySelectorAll('.reveal-on-scroll').forEach(section => {
      revealObserver.observe(section);
    });
  }

  // --- 6. Reservation Form Handling & Client-Side Validation ---
  const reservationForm = document.getElementById('reservationForm');
  const formMessage = document.getElementById('formStatusMessage');

  // Set min date input to today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  if (reservationForm && formMessage) {
    reservationForm.addEventListener('submit', (event) => {
      event.preventDefault();

      // Perform validation check
      if (!reservationForm.checkValidity()) {
        formMessage.textContent = 'Mohon periksa kembali formulir Anda. Pastikan semua kolom wajib diisi dengan benar.';
        formMessage.className = 'form-message error';

        // Focus the first invalid element
        const firstInvalid = reservationForm.querySelector(':invalid');
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      // Gather Form Data for mock response
      const name = document.getElementById('name').value;
      const guests = document.getElementById('guests').value;
      const date = document.getElementById('date').value;
      const time = document.getElementById('time').value;

      // Generate a mock booking code
      const bookingCode = 'OZE-' + Math.floor(1000 + Math.random() * 9000);

      // Format date into human-readable Indonesian format
      const formattedDate = new Date(date).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Show mock success message
      formMessage.innerHTML = `
        <strong>Reservasi Berhasil Diajukan!</strong><br>
        Terima kasih, Kak <strong>${name}</strong>. Tempat untuk <strong>${guests} orang</strong> pada hari <strong>${formattedDate} jam ${time} WIB</strong> telah diamankan.<br>
        Kode booking Anda: <strong>${bookingCode}</strong>. Detail reservasi telah kami kirimkan ke nomor WhatsApp Anda.
      `;
      formMessage.className = 'form-message success';

      // Reset form fields
      reservationForm.reset();
    });
  }
});