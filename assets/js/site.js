document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    if (typeof Lenis !== "undefined") {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    const videoBox = document.querySelector(".cover-description-video-box");
    if (videoBox) {
      gsap.fromTo(
        videoBox,
        { width: "78%" },
        {
          width: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: videoBox,
            start: "top 85%",
            end: "top 25%",
            scrub: true,
          },
        }
      );
    }

    const revealSelectors = [
      ".about-item",
      ".home-work-item",
      ".price-card",
      ".work-item",
      ".blog-card",
      ".case-item",
      ".dropdown.w-dropdown",
    ];
    revealSelectors.forEach((sel) => {
      const els = document.querySelectorAll(sel);
      els.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: (idx % 3) * 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );
      });
    });

    document.querySelectorAll("h1, h2").forEach((heading) => {
      gsap.fromTo(
        heading,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 92%",
            once: true,
          },
        }
      );
    });
  }

  if (typeof Swiper !== "undefined" && document.querySelector(".blog-swiper")) {
    new Swiper(".blog-swiper", {
      slidesPerView: 1,
      spaceBetween: 24,
      navigation: {
        prevEl: ".blog-swiper-previous-arrow",
        nextEl: ".blog-swiper-next-arrow",
      },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 32 },
      },
    });
  }

  document.querySelectorAll(".w-dropdown-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const dropdown = toggle.closest(".w-dropdown");
      const list = dropdown ? dropdown.querySelector(".w-dropdown-list") : null;
      if (!list) return;
      const isOpen = list.classList.contains("w--open");
      toggle.classList.toggle("w--open", !isOpen);
      list.classList.toggle("w--open", !isOpen);
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  const trigger = document.querySelector(".project-interest-trigger");
  const menu = document.querySelector(".project-interest-menu");
  const valueLabel = document.getElementById("project-interest-value");
  const nativeSelect = document.getElementById("home-project-interest");

  function selectInterestOption(idx) {
    if (!menu || !trigger) return;
    const options = menu.querySelectorAll(".project-interest-option");
    const option = options[idx];
    if (!option) return;
    if (valueLabel) valueLabel.textContent = option.textContent.trim();
    trigger.setAttribute("data-placeholder", idx === 0 ? "true" : "false");
    options.forEach((opt, i) => {
      opt.setAttribute("aria-selected", String(i === idx));
      opt.setAttribute("data-active", String(i === idx));
    });
    if (nativeSelect && nativeSelect.options[idx]) {
      nativeSelect.selectedIndex = idx;
    }
  }

  if (trigger && menu) {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    menu.querySelectorAll(".project-interest-option").forEach((option, idx) => {
      option.addEventListener("click", () => {
        selectInterestOption(idx);
        menu.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !trigger.contains(e.target)) {
        menu.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll("[data-project-interest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-project-interest");
      if (nativeSelect) {
        const idx = Array.from(nativeSelect.options).findIndex((o) => o.value === val);
        if (idx >= 0) selectInterestOption(idx);
      }
    });
  });

  document.querySelectorAll(".w-nav-button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nav = btn.closest(".w-nav");
      const navMenu = nav ? nav.querySelector(".w-nav-menu") : null;
      if (!navMenu) return;
      const isOpen = navMenu.classList.toggle("w--open");
      btn.classList.toggle("w--open", isOpen);
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  document.querySelectorAll(".live-video-control").forEach((ctrl) => {
    ctrl.addEventListener("click", () => {
      const box = ctrl.closest(".cover-description-video-box, .w-background-video");
      const video = box ? box.querySelector("video") : null;
      if (!video) return;
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    });
  });

  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let status = form.querySelector(".local-form-status");
      if (!status) {
        status = document.createElement("div");
        status.className = "local-form-status";
        status.style.cssText =
          "margin-top:16px;padding:12px 16px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;font-size:14px;";
        form.appendChild(status);
      }
      status.textContent = "Dziękujemy! Wiadomość została wysłana (tryb lokalny).";
      form.reset();
    });
  });
});
