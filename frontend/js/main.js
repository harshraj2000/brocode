/**
 * BROCODE Digital — Interactive Studio Controller (ES Module)
 * Lazy-loads the Three.js 3D sculpture, manages navigation, reveals,
 * modals, expandable inquiry form, and Spring Boot API submission.
 */
import { initHero3D } from "./scene3d.js?v=4";
import { initCinematicMotion } from "./motion.js?v=2";

(function () {
  "use strict";

  const config = window.BROCODE_CONFIG || {};
  const data = window.BROCODE_DATA || {};

  // Lazy-initialize 3D Hero & GSAP Cinematic Motion after first paint
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => initHero3D("hero3dCanvasWrap"), { timeout: 600 });
  } else {
    setTimeout(() => initHero3D("hero3dCanvasWrap"), 60);
  }
  initCinematicMotion();

  /* ------------------------------------------------------------------------
     1. Sticky Header, Scroll Progress & Mobile Drawer
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  function revealPassedElements() {
    const cutoff = window.innerHeight + 60;
    revealEls.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      if (el.getBoundingClientRect().top < cutoff) {
        el.classList.add("is-visible");
      }
    });
  }

  let ticking = false;
  function updateScrollUI() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 24);
    if (scrollProgress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, y / h)) : 0})`;
    }
    updateActiveNavByPosition();
    revealPassedElements();
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  function setMobileMenu(open, restoreFocus = false) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.classList.toggle("open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
    if (!open && restoreFocus) mobileMenuBtn.focus();
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      setMobileMenu(!mobileDrawer.classList.contains("open"));
    });
  }

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 960 && mobileDrawer && mobileDrawer.classList.contains("open")) {
        setMobileMenu(false);
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     2. Active Nav State & Scroll Reveals
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const targets = navLinks
    .map((link) => {
      const href = link.getAttribute("href");
      const el = href && href.startsWith("#") ? document.querySelector(href) : null;
      return el ? { href, el } : null;
    })
    .filter(Boolean);

  function setActiveNav(href) {
    navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === href));
  }

  // Deterministic scroll-position spy (never gets stuck on wrong nav pill)
  function updateActiveNavByPosition() {
    const contactEl = document.getElementById("contact");
    if (contactEl && contactEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      setActiveNav("");
      return;
    }
    const probeY = window.innerHeight * 0.36;
    let activeHref = "#home";
    for (const item of targets) {
      const rect = item.el.getBoundingClientRect();
      if (rect.top <= probeY) {
        activeHref = item.href;
      }
    }
    setActiveNav(activeHref);
  }

  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  window.addEventListener("hashchange", () => setTimeout(revealPassedElements, 120));
  updateScrollUI();

  /* ------------------------------------------------------------------------
     3. Accessible Modal System
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalEyebrow = document.getElementById("modalEyebrow");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");
  let lastFocused = null;

  function openModal({ eyebrow, title, bodyHtml, footerHtml }) {
    if (!modalBackdrop) return;
    lastFocused = document.activeElement;
    modalEyebrow.textContent = eyebrow || "";
    modalTitle.textContent = title || "";
    modalBody.innerHTML = bodyHtml || "";
    modalFooter.innerHTML = footerHtml || "";
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    const modalOpen = modalBackdrop && modalBackdrop.classList.contains("open");
    const menuOpen = mobileDrawer && mobileDrawer.classList.contains("open");
    if (e.key === "Escape") {
      if (modalOpen) closeModal();
      else if (menuOpen) setMobileMenu(false, true);
      return;
    }
    if (e.key === "Tab" && modalOpen) {
      const dialog = document.getElementById("modalDialog");
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])')
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Service Modals
  document.querySelectorAll("[data-service-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = data.services && data.services[btn.getAttribute("data-service-modal")];
      if (!item) return;
      openModal({
        eyebrow: `0${item.code.replace(/^0/, "")} — ${item.title}`,
        title: item.title,
        bodyHtml: `
          <p>${escapeHtml(item.description)}</p>
          <div class="modal-section-title">Deliverables</div>
          <ul class="modal-list">${item.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
          <div class="tag-row">${item.stack.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}</div>
        `,
        footerHtml: `
          <button type="button" class="btn-minimal" data-modal-close>Close</button>
          <button type="button" class="btn-solid" data-prefill-service="${escapeHtml(item.inquiryValue)}">Start Project</button>
        `,
      });
    });
  });

  // Concept Project Modals
  document.querySelectorAll("[data-project-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = data.projects && data.projects[btn.getAttribute("data-project-modal")];
      if (!item) return;
      openModal({
        eyebrow: item.badge,
        title: item.title,
        bodyHtml: `
          <p>${escapeHtml(item.summary)}</p>
          <div class="modal-section-title">Core Features</div>
          <ul class="modal-list">${item.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
          <div class="tag-row">${item.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
          <div class="modal-disclaimer">${escapeHtml(item.disclaimer)}</div>
        `,
        footerHtml: `
          <button type="button" class="btn-minimal" data-modal-close>Close</button>
          <button type="button" class="btn-solid" data-prefill-service="${escapeHtml(item.inquiryValue)}">Build Similar</button>
        `,
      });
    });
  });

  // Legal Modals
  document.querySelectorAll("[data-legal-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const doc = data.legal && data.legal[btn.getAttribute("data-legal-modal")];
      if (!doc) return;
      openModal({
        eyebrow: `BROCODE Digital • ${doc.updated}`,
        title: doc.title,
        bodyHtml: doc.sections
          .map((s) => `<div class="modal-section-title">${escapeHtml(s.heading)}</div><p>${escapeHtml(s.body)}</p>`)
          .join(""),
        footerHtml: `<button type="button" class="btn-solid" data-modal-close>Done</button>`,
      });
    });
  });

  if (modalFooter) {
    modalFooter.addEventListener("click", (e) => {
      if (e.target.closest("[data-modal-close]")) {
        closeModal();
        return;
      }
      const prefill = e.target.closest("[data-prefill-service]");
      if (prefill) {
        const val = prefill.getAttribute("data-prefill-service");
        closeModal();
        revealInquiryPanel(val);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Expandable Minimal Inquiry Form & Spring Boot Integration
     ------------------------------------------------------------------------ */
  const openInquiryBtn = document.getElementById("openInquiryBtn");
  const inquiryPanel = document.getElementById("inquiryPanel");
  const form = document.getElementById("inquiryForm");
  const submitBtn = document.getElementById("submitBtn");
  const submitBtnLabel = document.getElementById("submitBtnLabel");
  const formFeedback = document.getElementById("formFeedback");
  const whatsappBtn = document.getElementById("whatsappBtn");
  const channelNote = document.getElementById("channelNote");

  function revealInquiryPanel(prefillService) {
    if (inquiryPanel) {
      inquiryPanel.hidden = false;
    }
    if (prefillService) {
      const select = document.getElementById("service");
      if (select) {
        select.value = prefillService;
        setFieldError("service", "");
      }
    }
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      (inquiryPanel || contactEl).scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => {
      const nameInput = document.getElementById("fullName");
      if (nameInput) nameInput.focus({ preventScroll: true });
    }, 320);
  }

  if (openInquiryBtn) {
    openInquiryBtn.addEventListener("click", () => revealInquiryPanel());
  }

  // Contact Config Binding
  const c = config.contact || {};
  const footerEmail = document.getElementById("footerEmail");
  if (footerEmail && c.email) footerEmail.href = `mailto:${c.email}`;

  if (c.instagramUrl) {
    const fi = document.getElementById("footerInstagram");
    if (fi) { fi.href = c.instagramUrl; fi.target = "_blank"; fi.rel = "noopener noreferrer"; }
  }
  if (c.linkedinUrl) {
    const fl = document.getElementById("footerLinkedin");
    if (fl) { fl.href = c.linkedinUrl; fl.target = "_blank"; fl.rel = "noopener noreferrer"; }
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      if (c.whatsappNumber && c.whatsappNumber.trim() !== "") {
        const digits = c.whatsappNumber.replace(/\D/g, "");
        const text = encodeURIComponent(c.whatsappPrefill || "Hi BROCODE Digital!");
        window.open(`https://wa.me/${digits}?text=${text}`, "_blank", "noopener,noreferrer");
      } else if (channelNote) {
        channelNote.textContent = "Set contact.whatsappNumber in js/config.js to enable direct WhatsApp chat.";
      }
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^\+?[0-9\s\-()]{10,18}$/;

  function setFieldError(id, msg) {
    const el = document.getElementById(id);
    const err = document.getElementById("err-" + id);
    if (el) el.classList.toggle("is-invalid", Boolean(msg));
    if (err) err.textContent = msg || "";
  }

  function showFeedback(type, html) {
    if (!formFeedback) return;
    formFeedback.className = `form-feedback show ${type}`;
    formFeedback.innerHTML = html;
  }

  function setSubmitting(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    if (loading) {
      submitBtnLabel.textContent = "Sending...";
      if (!document.getElementById("submitSpinner")) {
        const s = document.createElement("span");
        s.className = "spinner";
        s.id = "submitSpinner";
        submitBtn.prepend(s);
      }
    } else {
      submitBtnLabel.textContent = "Send Inquiry";
      const s = document.getElementById("submitSpinner");
      if (s) s.remove();
    }
  }

  if (form) {
    ["fullName", "email", "phone", "service", "budget", "description"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => setFieldError(id, ""));
      el.addEventListener("change", () => setFieldError(id, ""));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (formFeedback) formFeedback.className = "form-feedback";

      const payload = {
        fullName: document.getElementById("fullName").value.trim(),
        companyName: document.getElementById("companyName").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        service: document.getElementById("service").value,
        budget: document.getElementById("budget").value,
        description: document.getElementById("description").value.trim(),
      };

      let firstInvalid = null;
      const check = (id, cond, msg) => {
        setFieldError(id, cond ? msg : "");
        if (cond && !firstInvalid) firstInvalid = id;
      };

      check("fullName", payload.fullName.length < 2, "Enter your name.");
      check("email", !emailRegex.test(payload.email), "Enter a valid email.");
      check("phone", !phoneRegex.test(payload.phone) || payload.phone.replace(/\D/g, "").length < 10, "Enter a valid phone number.");
      check("service", !payload.service, "Select a service.");
      check("budget", !payload.budget, "Select a budget range.");
      check("description", payload.description.length < 15, "Share at least 15 characters about your project.");

      if (firstInvalid) {
        document.getElementById(firstInvalid)?.focus();
        showFeedback("error", "Please complete the highlighted fields.");
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch(config.apiEndpoint || "http://localhost:8080/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          form.reset();
          showFeedback("success", "<strong>Received.</strong> We'll be in touch shortly.");
        } else {
          let msg = "Unable to submit right now.";
          try {
            const body = await res.json();
            if (body?.message) msg = escapeHtml(body.message);
            if (body?.errors) {
              Object.entries(body.errors).forEach(([k, v]) => setFieldError(k, String(v)));
            }
          } catch (_) {}
          showFeedback("error", msg);
        }
      } catch (_) {
        showFeedback(
          "info",
          "<strong>Validated — backend offline in preview mode.</strong> Connect the Spring Boot + PostgreSQL API in <code>backend/</code> to persist inquiries."
        );
      } finally {
        setSubmitting(false);
      }
    });
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
