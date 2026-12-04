(function () {
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG"]);
  let savedDoc = null;
  let isApplying = false;
  let observer = null;

  function getDirectText(el) {
    let txt = "";
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) txt += n.nodeValue;
    });
    return txt;
  }

  function setDirectText(el, newText) {
    const textNodes = [];
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) textNodes.push(n);
    });
    if (textNodes.length === 1) {
      if (textNodes[0].nodeValue !== newText) {
        textNodes[0].nodeValue = newText;
      }
    } else if (textNodes.length === 0 && newText.trim()) {
      el.insertBefore(document.createTextNode(newText), el.firstChild);
    } else if (textNodes.length > 1) {
      if (textNodes[0].nodeValue !== newText) {
        textNodes[0].nodeValue = newText;
      }
      for (let i = 1; i < textNodes.length; i++) {
        textNodes[i].nodeValue = "";
      }
    }
  }

  function syncNodes(savedEl, liveEl) {
    if (!savedEl || !liveEl) return;
    if (SKIP_TAGS.has(savedEl.tagName) || SKIP_TAGS.has(liveEl.tagName)) return;

    if (liveEl.id === "project-interest-value" && liveEl.getAttribute("data-user-selected") === "true") {
      return;
    }
    if (liveEl.tagName === "BUTTON" && liveEl.getAttribute("data-sent") === "true") {
      return;
    }
    if (liveEl.tagName === "A" && liveEl.getAttribute("data-copied") === "true") {
      return;
    }

    if (
      savedEl.tagName === "FOOTER" ||
      (savedEl.classList && savedEl.classList.contains("xfazi-brand")) ||
      (savedEl.classList && savedEl.classList.contains("footer-logo-box")) ||
      (savedEl.classList && savedEl.classList.contains("migrated-public-page"))
    ) {
      if (liveEl.className !== savedEl.className) {
        liveEl.className = savedEl.className;
      }
      const sig = savedEl.innerHTML.length + ":" + (savedEl.textContent || "").trim().length;
      if (liveEl.dataset.plSynced !== sig || liveEl.textContent.trim() !== savedEl.textContent.trim()) {
        liveEl.innerHTML = savedEl.innerHTML;
        liveEl.dataset.plSynced = sig;
      }
      liveEl.querySelectorAll('a[href^="/"]').forEach((a) => {
        a.dataset.plHrefOverride = "1";
      });
      return;
    }

    if (
      savedEl.classList &&
      (savedEl.classList.contains("home-work-actions") ||
        savedEl.classList.contains("nav-menu") ||
        savedEl.classList.contains("content-case-grid"))
    ) {
      const targetLen = savedEl.children.length;
      const nonCtaChildren = Array.from(liveEl.children).filter(
        (c) => !c.classList.contains("nav-link-mobile-cta")
      );
      for (let idx = targetLen; idx < nonCtaChildren.length; idx++) {
        nonCtaChildren[idx].remove();
      }
      if (savedEl.classList.contains("nav-menu") && !liveEl.querySelector(".nav-link-mobile-cta")) {
        const cta = document.createElement("a");
        cta.className = "nav-link w-nav-link nav-link-mobile-cta";
        cta.href = "/#kontakt";
        cta.textContent = "Rozpocznij projekt";
        liveEl.appendChild(cta);
      }
    }

    if (liveEl.tagName === "VIDEO" && !savedEl.hasAttribute("poster") && liveEl.hasAttribute("poster")) {
      liveEl.removeAttribute("poster");
    }

    if (
      savedEl.classList &&
      (savedEl.classList.contains("home-work-image") || savedEl.classList.contains("portfolio-card-image-box"))
    ) {
      if (liveEl.className !== savedEl.className) {
        liveEl.className = savedEl.className;
      }
      const savedVideo = savedEl.querySelector("video");
      if (savedVideo && !liveEl.querySelector("video")) {
        const liveImg = liveEl.querySelector("img.portfolio-card-image");
        const vClone = savedVideo.cloneNode(true);
        vClone.muted = true;
        vClone.loop = true;
        vClone.playsInline = true;
        vClone.autoplay = true;
        vClone.disablePictureInPicture = true;
        vClone.disableRemotePlayback = true;
        if (liveImg) {
          liveImg.replaceWith(vClone);
        } else {
          liveEl.insertBefore(vClone, liveEl.firstChild);
        }
        vClone.play().catch(() => {});
      }
    }

    if (
      savedEl.classList &&
      savedEl.classList.contains("plans-card-content-box") &&
      savedEl.querySelector("ul.list") &&
      !liveEl.querySelector("ul.list")
    ) {
      liveEl.appendChild(savedEl.querySelector("ul.list").cloneNode(true));
    }

    if (savedEl.id === "home-project-interest" && liveEl.id === "home-project-interest") {
      if (liveEl.options.length !== savedEl.options.length) {
        liveEl.innerHTML = savedEl.innerHTML;
      }
    }
    if (savedEl.id === "project-interest-options" && liveEl.id === "project-interest-options") {
      const savedOpts = Array.from(savedEl.querySelectorAll(".project-interest-option"));
      let liveOpts = Array.from(liveEl.querySelectorAll(".project-interest-option"));
      if (liveOpts.length < savedOpts.length) {
        for (let i = liveOpts.length; i < savedOpts.length; i++) {
          liveEl.appendChild(savedOpts[i].cloneNode(true));
        }
        liveOpts = Array.from(liveEl.querySelectorAll(".project-interest-option"));
      }
      savedOpts.forEach((so, i) => {
        const opt = liveOpts[i];
        if (!opt) return;
        const label = so.textContent.trim();
        if (opt.textContent.trim() !== label) {
          opt.textContent = label;
        }
        if (!opt.dataset.plBound) {
          opt.dataset.plBound = "true";
          opt.addEventListener("click", () => {
            const applySelection = () => {
              isApplying = true;
              try {
                const valEl = document.getElementById("project-interest-value");
                const trig = document.querySelector(".project-interest-trigger");
                const sel = document.getElementById("home-project-interest");
                if (valEl) {
                  valEl.setAttribute("data-user-selected", "true");
                  if (i === 0 && sel && sel.options[0]) {
                    valEl.textContent = sel.options[0].textContent.trim();
                  } else {
                    valEl.textContent = label;
                  }
                }
                if (trig) {
                  trig.setAttribute("data-placeholder", i === 0 ? "true" : "false");
                  trig.setAttribute("aria-expanded", "false");
                }
                if (sel && sel.options[i]) sel.selectedIndex = i;
                liveOpts.forEach((o, j) => {
                  o.setAttribute("aria-selected", String(j === i));
                  o.setAttribute("data-active", String(j === i));
                });
                liveEl.hidden = true;
              } finally {
                isApplying = false;
              }
            };
            applySelection();
            requestAnimationFrame(applySelection);
          });
        }
      });
      return;
    }

    const savedChildren = Array.from(savedEl.children).filter((c) => !SKIP_TAGS.has(c.tagName));
    const liveChildren = Array.from(liveEl.children).filter((c) => !SKIP_TAGS.has(c.tagName));

    if (savedEl.classList && savedEl.classList.contains("blog-page-heading-box")) {
      if (liveEl.innerHTML.trim() !== savedEl.innerHTML.trim()) {
        liveEl.innerHTML = savedEl.innerHTML;
      }
      return;
    }
    if (savedEl.classList && savedEl.classList.contains("blog-page-cover") && savedChildren.length < liveChildren.length) {
      liveChildren.forEach((lc, i) => {
        if (i < savedChildren.length) {
          if (lc.style.display === "none") lc.style.display = "";
          syncNodes(savedChildren[i], lc);
        } else {
          lc.style.display = "none";
        }
      });
      return;
    }

    if (liveEl.hasAttribute("data-heading-animation")) {
      const norm = (s) => s.replace(/\s+/g, "");
      if (liveChildren.length > savedChildren.length && norm(liveEl.textContent) === norm(savedEl.textContent)) {
        return;
      }
      if (norm(liveEl.textContent) !== norm(savedEl.textContent)) {
        liveEl.innerHTML = savedEl.innerHTML;
      }
      return;
    }

    const savedText = getDirectText(savedEl);
    const liveText = getDirectText(liveEl);
    if (savedText.trim() !== liveText.trim()) {
      setDirectText(liveEl, savedText);
    }

    if (savedEl.tagName === "A" && liveEl.tagName === "A") {
      const sh = savedEl.getAttribute("href");
      if (sh) {
        if (liveEl.getAttribute("href") !== sh) {
          liveEl.setAttribute("href", sh);
        }
        if (
          liveEl.closest(".home-work-item, .portfolio-card, .nav-menu, .navbar, .footer, .home-hero-actions, .home-contact-actions") ||
          sh.startsWith("/cases/") ||
          sh === "/" ||
          sh === "/portfolio" ||
          sh === "/cennik" ||
          sh === "/przebieg-pracy" ||
          sh === "/kontakt" ||
          sh === "/#kontakt" ||
          sh === "#kontakt" ||
          sh.startsWith("/polityka-") ||
          sh === "/regulamin" ||
          sh.startsWith("https://marcinminor.pl")
        ) {
          liveEl.dataset.plHrefOverride = "1";
        }
      }
      ["target", "rel", "aria-label"].forEach((attr) => {
        const sv = savedEl.getAttribute(attr);
        if (sv !== null && liveEl.getAttribute(attr) !== sv) {
          liveEl.setAttribute(attr, sv);
        }
      });
    }
    if (savedEl.tagName === "IMG" && liveEl.tagName === "IMG") {
      const ss = savedEl.getAttribute("src");
      if (ss && ss.startsWith("/assets/") && liveEl.getAttribute("src") !== ss) {
        liveEl.setAttribute("src", ss);
        liveEl.removeAttribute("srcset");
        liveEl.removeAttribute("sizes");
      }
    }
    if ((savedEl.tagName === "INPUT" || savedEl.tagName === "TEXTAREA") && savedEl.tagName === liveEl.tagName) {
      const sp = savedEl.getAttribute("placeholder");
      if (sp !== null && liveEl.getAttribute("placeholder") !== sp) {
        liveEl.setAttribute("placeholder", sp);
      }
    }

    if (savedEl.classList && savedEl.classList.contains("content-case-grid")) {
      const reactChildren = liveChildren.filter((c) => !c.hasAttribute("data-pl-extra"));
      if (savedChildren.length > reactChildren.length) {
        const extraCount = savedChildren.length - reactChildren.length;
        const existingExtras = liveChildren.filter((c) => c.hasAttribute("data-pl-extra"));
        if (existingExtras.length !== extraCount) {
          existingExtras.forEach((el) => el.remove());
          const firstReact = liveEl.firstChild;
          for (let i = 0; i < extraCount; i++) {
            const clone = savedChildren[i].cloneNode(true);
            clone.setAttribute("data-pl-extra", "true");
            clone.querySelectorAll("a[href]").forEach((a) => {
              a.dataset.plHrefOverride = "1";
            });
            liveEl.insertBefore(clone, firstReact);
          }
        }
        const pairLen = Math.min(savedChildren.length - extraCount, reactChildren.length);
        for (let i = 0; i < pairLen; i++) {
          if (savedChildren[extraCount + i].tagName === reactChildren[i].tagName) {
            syncNodes(savedChildren[extraCount + i], reactChildren[i]);
          }
        }
        return;
      }
    }

    if (
      (savedEl.tagName === "UL" ||
        savedEl.tagName === "OL" ||
        savedEl.getAttribute("role") === "list" ||
        (savedEl.classList && savedEl.classList.contains("nav-menu"))) &&
      savedChildren.length < liveChildren.length
    ) {
      liveChildren.forEach((lc, i) => {
        if (i < savedChildren.length) {
          if (lc.style.display === "none") lc.style.display = "";
          syncNodes(savedChildren[i], lc);
        } else {
          lc.style.display = "none";
        }
      });
      return;
    }

    if (savedEl.tagName === "MAIN" && liveEl.tagName === "MAIN") {
      const savedById = new Map();
      savedChildren.forEach((sc) => {
        if (sc.id) savedById.set(sc.id, sc);
      });
      liveChildren.forEach((lc, idx) => {
        if (lc.tagName === "SECTION" && lc.id) {
          const match = savedById.get(lc.id);
          if (!match) {
            lc.style.display = "none";
          } else {
            if (lc.style.display === "none") lc.style.display = "";
            syncNodes(match, lc);
          }
        } else if (savedChildren[idx] && savedChildren[idx].tagName === lc.tagName) {
          syncNodes(savedChildren[idx], lc);
        }
      });
      return;
    }

    const len = Math.min(savedChildren.length, liveChildren.length);
    for (let i = 0; i < len; i++) {
      if (savedChildren[i].tagName === liveChildren[i].tagName) {
        syncNodes(savedChildren[i], liveChildren[i]);
      }
    }
  }

  function initContactForm() {
    document.querySelectorAll("form.form").forEach((form) => {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        const updateBtnState = () => {
          const nameEl = form.querySelector('[name="name"]');
          const emailEl = form.querySelector('[name="email"]');
          const projEl = form.querySelector('[name="project"]');
          const ready =
            nameEl && nameEl.value.trim().length > 0 &&
            emailEl && emailEl.value.trim().includes("@") &&
            projEl && projEl.value.trim().length > 0;
          if (submitBtn.getAttribute("data-sent") === "true" && ready) {
            submitBtn.removeAttribute("data-sent");
            submitBtn.textContent = "Wyślij";
          }
          if (submitBtn.getAttribute("data-sent") !== "true") {
            submitBtn.disabled = !ready;
            if (ready) {
              submitBtn.removeAttribute("disabled");
            }
          }
        };
        if (!form.dataset.plFormBound) {
          form.dataset.plFormBound = "true";
          form.addEventListener("input", updateBtnState);
          form.addEventListener("change", updateBtnState);
          form.addEventListener(
            "submit",
            async (e) => {
              e.preventDefault();
              e.stopImmediatePropagation();
              if (!form.checkValidity()) {
                form.reportValidity();
                return;
              }
              const data = {
                name: form.querySelector('[name="name"]')?.value.trim() || "",
                email: form.querySelector('[name="email"]')?.value.trim() || "",
                interest: document.getElementById("project-interest-value")?.textContent.trim() || "",
                project: form.querySelector('[name="project"]')?.value.trim() || "",
                projectUrl: form.querySelector('[name="project-url"]')?.value.trim() || "",
              };

              isApplying = true;
              try {
                submitBtn.disabled = true;
                submitBtn.textContent = "Wysyłanie...";
              } finally {
                isApplying = false;
              }

              let ok = false;
              try {
                const res = await fetch("/api/contact", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(data),
                });
                const payload = await res.json().catch(() => ({}));
                ok = Boolean(res.ok && payload.ok);
              } catch (_) {
                ok = false;
              }

              isApplying = true;
              try {
                if (ok) {
                  form.reset();
                  const valEl = document.getElementById("project-interest-value");
                  const sel = document.getElementById("home-project-interest");
                  const trig = document.querySelector(".project-interest-trigger");
                  if (valEl) {
                    valEl.removeAttribute("data-user-selected");
                    if (sel && sel.options[0]) valEl.textContent = sel.options[0].textContent.trim();
                  }
                  if (trig) trig.setAttribute("data-placeholder", "true");
                  submitBtn.setAttribute("data-sent", "true");
                  submitBtn.disabled = false;
                  submitBtn.removeAttribute("disabled");
                  submitBtn.textContent = "Wiadomość została wysłana";
                } else {
                  submitBtn.disabled = false;
                  submitBtn.removeAttribute("disabled");
                  submitBtn.textContent = "Spróbuj ponownie";
                }
              } finally {
                isApplying = false;
              }
            },
            true
          );
        }
        updateBtnState();
      }
    });
  }

  function initCopyEmail() {
    document.querySelectorAll('.home-contact-email a[href^="mailto:"]').forEach((link) => {
      if (link.dataset.plCopyBound) return;
      link.dataset.plCopyBound = "true";
      link.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const email = link.getAttribute("href").replace(/^mailto:/i, "").trim() || link.textContent.trim();
        const copyText = (txt) => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(txt).catch(() => {});
          }
          const ta = document.createElement("textarea");
          ta.value = txt;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          ta.remove();
          return Promise.resolve();
        };
        copyText(email).then(() => {
          isApplying = true;
          try {
            link.setAttribute("data-copied", "true");
            link.textContent = "Skopiowano adres!";
          } finally {
            isApplying = false;
          }
          setTimeout(() => {
            isApplying = true;
            try {
              link.removeAttribute("data-copied");
              link.textContent = email;
            } finally {
              isApplying = false;
            }
          }, 2000);
        });
      }, true);
    });
  }

  function scrollToKontakt(instant) {
    const target = document.getElementById("kontakt") || document.getElementById("contact-us");
    if (target) {
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 40);
      window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
      return true;
    }
    return false;
  }

  function initLinkOverrides() {
    if (window.__plLinkFixBound) return;
    window.__plLinkFixBound = true;
    if (window.location.hash === "#kontakt") {
      setTimeout(() => scrollToKontakt(false), 250);
      window.addEventListener("load", () => setTimeout(() => scrollToKontakt(false), 150));
    }
    document.addEventListener(
      "click",
      (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.target && e.target.closest ? e.target.closest('a[data-pl-href-override="1"][href], .home-work-item a[href], .portfolio-card a[href], a[href="#kontakt"], a[href="/#kontakt"]') : null;
        if (!link) return;
        const href = link.getAttribute("href");
        if (!href) return;
        if (href === "#kontakt" || href === "/#kontakt") {
          if (scrollToKontakt(false)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const nameInput = document.querySelector('#contact-us [name="name"], form.form [name="name"]');
            if (nameInput) {
              setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
            }
            if (window.location.hash !== "#kontakt") {
              history.replaceState(null, "", window.location.pathname + "#kontakt");
            }
            return;
          }
        }
        if (href.startsWith("#")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (link.getAttribute("target") === "_blank" || /^https?:\/\//i.test(href)) {
          window.open(href, link.getAttribute("target") || "_blank", "noopener,noreferrer");
        } else {
          window.location.assign(href);
        }
      },
      true
    );
  }

  function observeBody() {
    if (!observer || !document.body) return;
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  function applySavedHtml() {
    if (!savedDoc || !document.body || isApplying) return;
    isApplying = true;
    if (observer) observer.disconnect();
    try {
      document.documentElement.lang = "pl";
      if (savedDoc.title && document.title !== savedDoc.title) {
        document.title = savedDoc.title;
      }
      if (savedDoc.head) {
        const sDesc = savedDoc.head.querySelector('meta[name="description"]');
        const lDesc = document.head.querySelector('meta[name="description"]');
        if (sDesc && lDesc && lDesc.content !== sDesc.content) lDesc.content = sDesc.content;
        const sCan = savedDoc.head.querySelector('link[rel="canonical"]');
        const lCan = document.head.querySelector('link[rel="canonical"]');
        if (sCan && lCan && lCan.href !== sCan.href) lCan.href = sCan.href;
        savedDoc.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach((sm) => {
          const attr = sm.hasAttribute("property") ? "property" : "name";
          const lm = document.head.querySelector(`meta[${attr}="${sm.getAttribute(attr)}"]`);
          if (lm && lm.content !== sm.content) lm.content = sm.content;
        });
      }
      initLinkOverrides();
      syncNodes(savedDoc.body, document.body);
      initContactForm();
      initCopyEmail();
      ensureHeroSoundButton();
    } finally {
      isApplying = false;
      observeBody();
    }
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(() => {
      if (isApplying || !savedDoc) return;
      applySavedHtml();
    });
    observeBody();
  }

  fetch(window.location.href, { cache: "no-store" })
    .then((r) => r.text())
    .then((html) => {
      savedDoc = new DOMParser().parseFromString(html, "text/html");
      if (document.body) {
        applySavedHtml();
        startObserver();
      } else {
        document.addEventListener("DOMContentLoaded", () => {
          applySavedHtml();
          startObserver();
        });
      }
      window.addEventListener("load", applySavedHtml);
    })
    .catch(() => {});

  const HERO_ICON_MUTED = '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" x2="17" y1="9" y2="15"/><line x1="17" x2="23" y1="9" y2="15"/></svg>';
  const HERO_ICON_SOUND = '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

  function ensureHeroSoundButton() {
    const box = document.querySelector(".cover-description-video-box");
    if (!box || box.querySelector(".live-video-sound-control")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "live-video-sound-control";
    btn.setAttribute("data-video-sound", "true");
    btn.setAttribute("aria-label", "Włącz dźwięk");
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = HERO_ICON_MUTED;
    box.appendChild(btn);
  }

  document.addEventListener("click", (e) => {
    const heroSoundBtn = e.target.closest(".live-video-sound-control");
    if (heroSoundBtn) {
      const box = heroSoundBtn.closest(".cover-description-video-box");
      const video = box ? box.querySelector("video") : null;
      if (video) {
        video.muted = !video.muted;
        if (!video.muted && video.paused) {
          video.play().catch(() => {});
        }
        heroSoundBtn.setAttribute("aria-pressed", String(!video.muted));
        heroSoundBtn.setAttribute("aria-label", video.muted ? "Włącz dźwięk" : "Wycisz dźwięk");
        heroSoundBtn.innerHTML = video.muted ? HERO_ICON_MUTED : HERO_ICON_SOUND;
      }
      return;
    }

    const navBtn = e.target.closest(".w-nav-button");
    if (navBtn) {
      const nav = navBtn.closest(".w-nav");
      const navMenu = nav ? nav.querySelector(".nav-menu, .w-nav-menu") : null;
      if (navMenu) {
        if (!navMenu.querySelector(".nav-link-mobile-cta")) {
          const cta = document.createElement("a");
          cta.className = "nav-link w-nav-link nav-link-mobile-cta";
          cta.href = "/#kontakt";
          cta.textContent = "Rozpocznij projekt";
          navMenu.appendChild(cta);
        }
        const isOpen = navMenu.classList.toggle("w--open");
        navBtn.classList.toggle("w--open", isOpen);
      }
      return;
    }

    if (e.target.closest(".nav-menu.w--open .nav-link") || !e.target.closest(".navbar")) {
      document.querySelectorAll(".nav-menu.w--open, .w-nav-button.w--open").forEach((el) => {
        el.classList.remove("w--open");
      });
    }

    const isMobileOrTouch =
      window.matchMedia("(max-width: 991px)").matches ||
      window.matchMedia("(hover: none)").matches;
    if (isMobileOrTouch && !e.target.closest("a, button")) {
      const card = e.target.closest(".home-work-item, .portfolio-card");
      if (card) {
        const link =
          card.querySelector(".home-work-actions a[href]") ||
          card.querySelector("a[href^='/cases/']");
        const href = link ? link.getAttribute("href") : null;
        if (href) {
          window.location.href = href;
        }
      }
    }
  });
})();
