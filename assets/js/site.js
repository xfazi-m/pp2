(function () {
    "use strict";

    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    ready(function () {
        var lenis = null;

        if (window.Lenis && window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);

            lenis = new window.Lenis({
                lerp: 0.08,
                smoothWheel: true
            });

            lenis.on("scroll", window.ScrollTrigger.update);

            window.gsap.ticker.add(function (time) {
                lenis.raf(time * 1000);
            });
            window.gsap.ticker.lagSmoothing(0);

            window.addEventListener("load", function () {
                window.ScrollTrigger.refresh();
            });
        }

        function scrollToKontakt(e) {
            var target = document.getElementById("contact-us") || document.getElementById("kontakt");
            if (!target) {
                return;
            }
            if (e) {
                e.preventDefault();
            }
            if (lenis) {
                lenis.scrollTo(target, { offset: -80, duration: 1.0 });
            } else {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            var nameInput = target.querySelector('input[name="name"]');
            if (nameInput) {
                setTimeout(function () {
                    nameInput.focus({ preventScroll: true });
                }, 650);
            }
        }

        if (window.location.hash === "#kontakt" || window.location.hash === "#contact-us") {
            setTimeout(function () {
                scrollToKontakt(null);
            }, 250);
        }

        if (window.gsap && window.ScrollTrigger) {
            var mm = window.gsap.matchMedia();

            mm.add("(min-width: 480px)", function () {
                document.querySelectorAll(".cover-description-video-box").forEach(function (box) {
                    window.gsap.fromTo(
                        box,
                        { width: "50%" },
                        {
                            width: "100%",
                            ease: "none",
                            scrollTrigger: {
                                trigger: box,
                                start: "clamp(top 95%)",
                                end: "clamp(bottom 60%)",
                                scrub: true,
                                invalidateOnRefresh: true
                            }
                        }
                    );
                });
            });

            var animatedCards = Array.prototype.slice.call(document.querySelectorAll("[data-default-animation]"));
            if (animatedCards.length) {
                animatedCards.forEach(function (el) {
                    window.gsap.set(el, { y: 100, opacity: 0 });
                });

                window.ScrollTrigger.batch(animatedCards, {
                    start: "top 90%",
                    once: true,
                    onEnter: function (batch) {
                        window.gsap.to(batch, {
                            y: 0,
                            opacity: 1,
                            duration: 1,
                            ease: "power2.out",
                            stagger: 0.1,
                            overwrite: true
                        });
                    }
                });
            }

            document.querySelectorAll("[data-heading-animation]").forEach(function (el) {
                window.gsap.fromTo(
                    el,
                    { y: 40, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.9,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: el,
                            start: "top 90%",
                            once: true
                        }
                    }
                );
            });

            if (window.matchMedia("(hover: hover)").matches) {
                document.querySelectorAll("#audience .about-item, #process .offer-card").forEach(function (item) {
                    var icon = item.querySelector(".about-item-icon, img");
                    var offerSection = item.closest(".offer-section");
                    var line = offerSection ? offerSection.querySelector(".line") : null;
                    if (!icon && !line) return;

                    var spinTween = icon
                        ? window.gsap.to(icon, {
                              rotation: 360,
                              transformOrigin: "50% 50%",
                              force3D: false,
                              duration: 0.8,
                              ease: "power2.inOut",
                              paused: true
                          })
                        : null;

                    item.addEventListener("pointerenter", function (e) {
                        if (e.pointerType === "touch") return;
                        if (spinTween && !spinTween.isActive()) {
                            spinTween.restart();
                        }
                        if (line) {
                            window.gsap.to(line, {
                                x: item.offsetLeft,
                                width: item.clientWidth,
                                duration: 1.5,
                                ease: "power4.out",
                                overwrite: true
                            });
                        }
                    });
                });
            }
        }

        if (window.Swiper) {
            document.querySelectorAll(".swiper-testimonials").forEach(function (el) {
                new window.Swiper(el, {
                    slidesPerView: 1,
                    spaceBetween: 24,
                    loop: true,
                    navigation: {
                        nextEl: ".swiper-button-next",
                        prevEl: ".swiper-button-prev"
                    },
                    breakpoints: {
                        768: { slidesPerView: 2 },
                        1024: { slidesPerView: 3 }
                    }
                });
            });
        }

        document.querySelectorAll(".w-dropdown").forEach(function (dropdown) {
            var toggle = dropdown.querySelector(".w-dropdown-toggle");
            var list = dropdown.querySelector(".w-dropdown-list");
            if (!toggle || !list) return;

            toggle.addEventListener("click", function () {
                var isOpen = dropdown.classList.toggle("is-open");
                dropdown.classList.toggle("w--open", isOpen);
                toggle.classList.toggle("w--open", isOpen);
                list.classList.toggle("w--open", isOpen);
                toggle.setAttribute("aria-expanded", String(isOpen));
                if (isOpen) {
                    list.style.display = "block";
                    list.style.height = "auto";
                } else {
                    list.style.display = "";
                    list.style.height = "";
                }
            });
        });

        var selectTrigger = document.querySelector(".project-interest-trigger");
        var selectOptions = document.getElementById("project-interest-options");
        var selectLabel = document.getElementById("project-interest-value");
        var selectInput = document.getElementById("home-project-interest");

        function closeInterestMenu() {
            if (!selectOptions || !selectTrigger) return;
            selectOptions.hidden = true;
            selectOptions.classList.remove("is-open");
            selectTrigger.setAttribute("aria-expanded", "false");
        }

        function selectInterestByIndex(idx, labelText) {
            if (!selectOptions || !selectTrigger || !selectLabel) return;
            var opts = selectOptions.querySelectorAll(".project-interest-option");
            opts.forEach(function (item, i) {
                var active = i === idx;
                item.setAttribute("aria-selected", String(active));
                item.setAttribute("data-active", String(active));
            });
            if (selectInput && selectInput.options && selectInput.options[idx]) {
                selectInput.selectedIndex = idx;
                selectInput.dispatchEvent(new Event("change", { bubbles: true }));
            }
            var isDefault = idx === 0;
            selectLabel.textContent = isDefault ? "Czego szukasz? (opcjonalnie)" : labelText;
            selectTrigger.setAttribute("data-placeholder", String(isDefault));
        }

        if (selectTrigger && selectOptions && selectLabel) {
            selectTrigger.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                var willOpen = selectOptions.hidden;
                selectOptions.hidden = !willOpen;
                selectOptions.classList.toggle("is-open", willOpen);
                selectTrigger.setAttribute("aria-expanded", String(willOpen));
            });

            selectOptions.querySelectorAll(".project-interest-option").forEach(function (opt, idx) {
                opt.addEventListener("click", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    selectInterestByIndex(idx, opt.textContent.trim());
                    closeInterestMenu();
                });
            });

            document.addEventListener("click", function (e) {
                if (!e.target.closest(".project-interest")) {
                    closeInterestMenu();
                }
            });

            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape") {
                    closeInterestMenu();
                }
            });
        }

        function ensureHeroSoundButton() {
            var controls = document.querySelectorAll(".live-video-control");
            controls.forEach(function (ctrl) {
                var parent = ctrl.parentElement;
                if (!parent) return;
                if (parent.querySelector(".live-video-sound-control")) return;

                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "live-video-sound-control";
                btn.setAttribute("aria-label", "Włącz dźwięk");
                btn.setAttribute("data-muted", "true");
                btn.textContent = "Dźwięk";
                parent.appendChild(btn);
            });
        }

        ensureHeroSoundButton();

        var navMenu = document.querySelector(".nav-menu");
        if (navMenu && !navMenu.querySelector(".nav-link-mobile-cta")) {
            var mobileCta = document.createElement("a");
            mobileCta.className = "nav-link w-nav-link nav-link-mobile-cta";
            mobileCta.href = "/#kontakt";
            mobileCta.textContent = "Rozpocznij projekt";
            navMenu.appendChild(mobileCta);
        }

        document.addEventListener("click", function (e) {
            var navBtn = e.target.closest(".w-nav-button");
            if (navBtn) {
                e.preventDefault();
                var nav = navBtn.closest(".w-nav") || document;
                var menu = nav.querySelector(".nav-menu");
                if (menu) {
                    var isOpen = menu.classList.toggle("w--open");
                    navBtn.classList.toggle("w--open", isOpen);
                    navBtn.setAttribute("aria-expanded", String(isOpen));
                }
                return;
            }

            if (e.target.closest(".nav-menu .nav-link")) {
                var openMenu = document.querySelector(".nav-menu.w--open");
                var openBtn = document.querySelector(".w-nav-button.w--open");
                if (openMenu) openMenu.classList.remove("w--open");
                if (openBtn) {
                    openBtn.classList.remove("w--open");
                    openBtn.setAttribute("aria-expanded", "false");
                }
            } else if (!e.target.closest(".w-nav")) {
                var outsideMenu = document.querySelector(".nav-menu.w--open");
                var outsideBtn = document.querySelector(".w-nav-button.w--open");
                if (outsideMenu) outsideMenu.classList.remove("w--open");
                if (outsideBtn) {
                    outsideBtn.classList.remove("w--open");
                    outsideBtn.setAttribute("aria-expanded", "false");
                }
            }

            var kontaktLink = e.target.closest('a[href="#kontakt"], a[href="/#kontakt"], a[href="#contact-us"], a[href="/#contact-us"]');
            if (kontaktLink) {
                var contactEl = document.getElementById("contact-us") || document.getElementById("kontakt");
                if (contactEl) {
                    scrollToKontakt(e);
                    return;
                }
            }

            var playBtn = e.target.closest(".live-video-control");
            if (playBtn) {
                var playWrap = playBtn.closest(".cover-description-video") || playBtn.parentElement;
                var playVideo = playWrap ? playWrap.querySelector("video") : null;
                if (playVideo) {
                    if (playVideo.paused) {
                        playVideo.play().catch(function () {});
                        playBtn.setAttribute("data-playing", "true");
                    } else {
                        playVideo.pause();
                        playBtn.setAttribute("data-playing", "false");
                    }
                }
                return;
            }

            var soundBtn = e.target.closest(".live-video-sound-control");
            if (soundBtn) {
                var soundWrap = soundBtn.closest(".cover-description-video") || soundBtn.parentElement;
                var soundVideo = soundWrap ? soundWrap.querySelector("video") : null;
                if (soundVideo) {
                    soundVideo.muted = !soundVideo.muted;
                    if (!soundVideo.muted) {
                        soundVideo.volume = 1;
                        soundVideo.play().catch(function () {});
                    }
                    var isMuted = soundVideo.muted;
                    soundBtn.setAttribute("data-muted", String(isMuted));
                    soundBtn.setAttribute("aria-label", isMuted ? "Włącz dźwięk" : "Wycisz");
                }
                return;
            }

            var emailLink = e.target.closest('.home-contact-email a[href^="mailto:"]');
            if (emailLink && navigator.clipboard) {
                e.preventDefault();
                var addr = (emailLink.getAttribute("href") || "").replace(/^mailto:/i, "").trim();
                var origText = emailLink.textContent;
                navigator.clipboard.writeText(addr).then(function () {
                    emailLink.textContent = "Skopiowano adres!";
                    setTimeout(function () {
                        emailLink.textContent = origText;
                    }, 2200);
                }).catch(function () {
                    window.location.href = "mailto:" + addr;
                });
                return;
            }

            if (window.innerWidth <= 767) {
                var card = e.target.closest(".home-work-item, .portfolio-card");
                if (card && !e.target.closest("a, button")) {
                    var cardLink = card.querySelector('a[href^="/cases/"]');
                    if (cardLink) {
                        window.location.href = cardLink.getAttribute("href");
                    }
                }
            }
        });

        document.querySelectorAll("form.form").forEach(function (form) {
            var submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
            var nameField = form.querySelector('input[name="name"]');
            var emailField = form.querySelector('input[name="email"]');
            var projectField = form.querySelector('textarea[name="project"]');
            var actionsBox = form.querySelector(".home-contact-actions");
            var statusBox = form.querySelector(".form-status-message");

            if (!statusBox && actionsBox) {
                statusBox = document.createElement("p");
                statusBox.className = "caption-text form-status-message";
                statusBox.style.display = "none";
                statusBox.style.marginTop = "12px";
                actionsBox.insertAdjacentElement("afterend", statusBox);
            }

            function showStatus(msg, isError) {
                if (!statusBox) return;
                statusBox.textContent = msg;
                statusBox.style.color = isError ? "#f87171" : "#4ade80";
                statusBox.style.display = "block";
            }

            function hideStatus() {
                if (statusBox) statusBox.style.display = "none";
            }

            function updateButtonState() {
                if (!submitBtn) return;
                var n = nameField ? nameField.value.trim() : "";
                var em = emailField ? emailField.value.trim() : "";
                var pr = projectField ? projectField.value.trim() : "";
                var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
                submitBtn.disabled = !(n && emailValid && pr);
            }

            form.addEventListener("input", function () {
                hideStatus();
                updateButtonState();
            });
            form.addEventListener("change", function () {
                hideStatus();
                updateButtonState();
            });
            updateButtonState();

            form.addEventListener("submit", function (e) {
                e.preventDefault();
                hideStatus();

                var originalBtnText = submitBtn ? submitBtn.textContent : "Wyślij";
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Wysyłanie...";
                }

                var formData = new FormData(form);
                var interestVal = String(formData.get("interest") || "").trim();
                if (!interestVal && selectLabel && selectTrigger && selectTrigger.getAttribute("data-placeholder") === "false") {
                    interestVal = selectLabel.textContent.trim();
                }

                var payload = {
                    name: String(formData.get("name") || "").trim(),
                    email: String(formData.get("email") || "").trim(),
                    interest: interestVal,
                    project: String(formData.get("project") || "").trim(),
                    projectUrl: String(formData.get("project-url") || "").trim()
                };

                fetch("/api/contact", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                })
                    .then(function (res) {
                        return res.json().catch(function () { return {}; }).then(function (data) {
                            if (!res.ok || data.ok === false) {
                                throw new Error(data.error || ("HTTP " + res.status));
                            }
                            return data;
                        });
                    })
                    .then(function () {
                        form.reset();
                        selectInterestByIndex(0, "Czego szukasz? (opcjonalnie)");
                        showStatus("Wiadomość została wysłana! Potwierdzenie wysłałem na Twój adres e-mail.", false);
                    })
                    .catch(function (err) {
                        showStatus(err && err.message ? err.message : "Nie udało się wysłać wiadomości. Spróbuj ponownie.", true);
                    })
                    .finally(function () {
                        if (submitBtn) {
                            submitBtn.textContent = originalBtnText || "Wyślij";
                        }
                        updateButtonState();
                    });
            });
        });
    });
})();
