// ============================================================
// AKWASI AGYEMANG — PORTFOLIO SCRIPTS
// Handles: mobile nav, light/dark theme, scroll reveal,
// and validated contact form.
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initTheme();
  initReveal();
  initContactForm();
  setYear();
});

/* ---------- Mobile hamburger nav ---------- */
function initNav() {
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("active", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Light / dark mode toggle ---------- */
function initTheme() {
  const toggle = document.querySelector(".theme-toggle");
  const root = document.documentElement;
  const stored = getStoredTheme();

  if (stored) {
    root.setAttribute("data-theme", stored);
  } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }
  updateToggleIcon(toggle, root.getAttribute("data-theme"));

  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    setStoredTheme(next);
    updateToggleIcon(toggle, next);
  });
}

function updateToggleIcon(toggle, theme) {
  if (!toggle) return;
  toggle.textContent = theme === "dark" ? "☀" : "☾";
  toggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
}

// Uses an in-memory variable as a fallback since this file may be
// opened directly (file://) where storage access can be restricted.
let themeMemory = null;
function getStoredTheme() {
  try {
    return localStorage.getItem("akwasi-theme") || themeMemory;
  } catch (e) {
    return themeMemory;
  }
}
function setStoredTheme(value) {
  themeMemory = value;
  try {
    localStorage.setItem("akwasi-theme", value);
  } catch (e) {
    /* ignore */
  }
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- Footer year ---------- */
function setYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- Contact form validation ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("form-status");

  const fields = {
    name: {
      el: form.querySelector("#name"),
      validate: (v) => v.trim().length >= 2,
      message: "Please enter your full name (at least 2 characters).",
    },
    email: {
      el: form.querySelector("#email"),
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: "Please enter a valid email address.",
    },
    subject: {
      el: form.querySelector("#subject"),
      validate: (v) => v.trim().length >= 3,
      message: "Please enter a short subject.",
    },
    message: {
      el: form.querySelector("#message"),
      validate: (v) => v.trim().length >= 10,
      message: "Please write a message of at least 10 characters.",
    },
  };

  Object.values(fields).forEach(({ el }) => {
    if (!el) return;
    el.addEventListener("blur", () => validateField(el, fields));
    el.addEventListener("input", () => {
      const group = el.closest(".form-group");
      if (group && group.classList.contains("invalid")) {
        validateField(el, fields);
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let allValid = true;

    Object.values(fields).forEach(({ el }) => {
      if (!el) return;
      const valid = validateField(el, fields);
      if (!valid) allValid = false;
    });

    if (!allValid) {
      showStatus(status, "error", "Please fix the highlighted fields before sending.");
      return;
    }

    // This site is hosted on Netlify, so submissions go straight to
    // Netlify Forms (the form is marked data-netlify="true" in the HTML).
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const data = new FormData(form);

    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString(),
    })
      .then(() => {
        showStatus(
          status,
          "success",
          "Thanks, your message has been sent! Akwasi will get back to you soon."
        );
        form.reset();
      })
      .catch(() => {
        showStatus(
          status,
          "error",
          "Something went wrong sending your message. Please try again or reach out on WhatsApp."
        );
      })
      .finally(() => {
        if (submitBtn) submitBtn.disabled = false;
      });
  });

  function validateField(el, allFields) {
    const key = el.id;
    const rule = allFields[key];
    const group = el.closest(".form-group");
    const errorEl = group ? group.querySelector(".form-error") : null;
    const valid = rule.validate(el.value);

    if (group) group.classList.toggle("invalid", !valid);
    if (errorEl) errorEl.textContent = valid ? "" : rule.message;

    return valid;
  }

  function showStatus(el, type, text) {
    if (!el) return;
    el.textContent = text;
    el.className = `form-status ${type}`;
  }
}
