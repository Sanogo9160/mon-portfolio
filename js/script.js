/*
 Portfolio — Mah Rokiatou Dite Koyan SANOGO
*/

(function () {
  "use strict";

  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const backToTop = document.getElementById("backToTop");
  const currentYear = document.getElementById("currentYear");
  const copyEmailBtn = document.getElementById("copyEmail");
  const scrollProgress = document.getElementById("scrollProgress");

  const navLinks = document.querySelectorAll(".nav-menu a[href^='#']");

  /*
    Important :
    On ne suit que les sections qui existent dans le menu.
    La section #profil reste visible, mais ne perturbe pas l'onglet actif.
  */
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const revealElements = document.querySelectorAll(".reveal");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalTags = document.getElementById("modalTags");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ticking = false;
  let lastFocusedElement = null;

  /* ---------- Année dynamique ---------- */
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  /* ---------- Image fallback ---------- */
  function setupImageFallback(img, fallbackEl) {
    if (!img || !fallbackEl) return;

    const showPhoto = () => {
      img.hidden = false;
      fallbackEl.hidden = true;
    };

    const showFallback = () => {
      img.hidden = true;
      fallbackEl.hidden = false;
    };

    img.addEventListener("load", showPhoto);
    img.addEventListener("error", showFallback);

    if (img.complete) {
      img.naturalWidth > 0 ? showPhoto() : showFallback();
    }
  }

  setupImageFallback(
    document.getElementById("profilePhoto"),
    document.getElementById("profileFallback")
  );

  /* ---------- Menu mobile ---------- */
  function openMenu() {
    if (!navToggle || !navMenu) return;

    navMenu.classList.add("is-open");
    navToggle.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Fermer le menu");
    document.body.classList.add("menu-open");
  }

  function closeMenu() {
    if (!navToggle || !navMenu) return;

    navMenu.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Ouvrir le menu");
    document.body.classList.remove("menu-open");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      navMenu.classList.contains("is-open") ? closeMenu() : openMenu();
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navMenu.contains(event.target);
      const clickedToggle = navToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle && navMenu.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  /* ---------- Header, back-to-top, progression et menu actif ---------- */
  function setActiveLink(currentId) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentId}`;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveLink() {
    if (!sections.length || !navLinks.length) return;

    const headerHeight = header ? header.offsetHeight : 90;
    const scrollPosition = window.scrollY + headerHeight + 80;

    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        currentId = section.id;
      }
    });

    const isAtBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

    if (isAtBottom) {
      currentId = sections[sections.length - 1].id;
    }

    setActiveLink(currentId);
  }

  function updateScrollProgress() {
    if (!scrollProgress) return;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

    scrollProgress.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
  }

  function updateChrome() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    if (backToTop) {
      backToTop.classList.toggle("is-visible", window.scrollY > 500);
    }

    updateScrollProgress();
    updateActiveLink();
    ticking = false;
  }

  function requestUpdateChrome() {
    if (!ticking) {
      window.requestAnimationFrame(updateChrome);
      ticking = true;
    }
  }

  window.addEventListener("scroll", requestUpdateChrome, { passive: true });
  window.addEventListener("resize", requestUpdateChrome);
  updateChrome();

  /* ---------- Halo souris élégant ---------- */
  if (!reduceMotion) {
    window.addEventListener(
      "pointermove",
      (event) => {
        const x = `${event.clientX}px`;
        const y = `${event.clientY}px`;

        document.documentElement.style.setProperty("--mouse-x", x);
        document.documentElement.style.setProperty("--mouse-y", y);
      },
      { passive: true }
    );
  }

  /* ---------- Smooth scroll ---------- */
  document.querySelectorAll("a[href^='#']").forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();

      const headerHeight = header ? header.offsetHeight : 90;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top,
        behavior: reduceMotion ? "auto" : "smooth",
      });

      if (sections.includes(target)) {
        setActiveLink(target.id);
      }
    });
  });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "auto" : "smooth",
      });

      setActiveLink("accueil");
    });
  }

  /* ---------- Reveal on scroll avec stagger ---------- */
  revealElements.forEach((element, index) => {
    const delay = Math.min(index * 55, 420);
    element.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  if (reduceMotion) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.13,
        rootMargin: "0px 0px -45px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Effet tilt léger sur les cartes ---------- */
  function setupTiltCards() {
    if (reduceMotion) return;

    const tiltCards = document.querySelectorAll(
      ".feature, .skill-card, .project-card, .timeline-card, .mini-card, .profile-card"
    );

    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = ((y / rect.height) - 0.5) * -4;
        const rotateY = ((x / rect.width) - 0.5) * 4;

        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  setupTiltCards();

  /* ---------- Boutons légèrement magnétiques ---------- */
  function setupMagneticButtons() {
    if (reduceMotion) return;

    const magneticItems = document.querySelectorAll(".btn, .icon-btn, .filter-btn, .project-card__link");

    magneticItems.forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;

        item.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
      });

      item.addEventListener("pointerleave", () => {
        item.style.transform = "";
      });
    });
  }

  setupMagneticButtons();

  /* ---------- Filtres projets ---------- */
  function filterProjects(filter) {
    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "")
        .split(/\s+/)
        .map((category) => category.trim())
        .filter(Boolean);

      const shouldShow = filter === "all" || categories.includes(filter);

      if (reduceMotion) {
        card.classList.toggle("is-hidden", !shouldShow);
        return;
      }

      card.classList.add("is-changing");

      window.setTimeout(() => {
        card.classList.toggle("is-hidden", !shouldShow);
        card.classList.remove("is-changing");

        if (shouldShow) {
          card.classList.remove("is-visible");
          window.requestAnimationFrame(() => {
            card.classList.add("is-visible");
          });
        }
      }, 170);
    });
  }

  filterButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      button.classList.contains("is-active") ? "true" : "false"
    );

    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        btn.classList.remove("is-active");
        btn.setAttribute("aria-pressed", "false");
      });

      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");

      filterProjects(filter);
    });
  });

  /* ---------- Modal projets ---------- */
  function openModal(trigger) {
    if (!modal || !modalTitle || !modalSubtitle || !modalDesc || !modalTags) return;

    lastFocusedElement = trigger;

    const title = trigger.dataset.title || "Projet";
    const subtitle = trigger.dataset.subtitle || "Détails du projet";
    const desc = trigger.dataset.desc || "";
    const tags = (trigger.dataset.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    modalTitle.textContent = title;
    modalSubtitle.textContent = subtitle;
    modalDesc.textContent = desc;

    modalTags.innerHTML = "";

    tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const closeButton = modal.querySelector(".modal__close");
    if (closeButton) closeButton.focus();
  }

  function closeModal() {
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll(".js-project").forEach((button) => {
    button.addEventListener("click", () => openModal(button));
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((element) => {
      element.addEventListener("click", closeModal);
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  /* ---------- Copier email ---------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    document.execCommand("copy");
    textarea.remove();
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "mahrokiatou9160@gmail.com";
      const originalHTML = copyEmailBtn.innerHTML;

      try {
        await copyText(email);
        copyEmailBtn.innerHTML = '<i class="fa-solid fa-check"></i> Email copié';
      } catch (error) {
        copyEmailBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Copie impossible';
      }

      window.setTimeout(() => {
        copyEmailBtn.innerHTML = originalHTML;
      }, 1800);
    });
  }

  /* ---------- Clavier ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeModal();
    }
  });
})();