// ---------- Testimonials carousel ----------
// Auto-advances every 7s. On desktop, click a quote or a dot to jump.
// On mobile (<768px), swipe; it snaps to the nearest quote.
(function () {
  const track = document.querySelector("[data-track]");
  const dotsEl = document.querySelector("[data-dots]");
  if (!track || !dotsEl) return;

  const slides = Array.from(track.children);
  const INTERVAL = 7000;
  let index = 0;
  let timer = null;
  let userScrolling = false;
  const isMobile = () => window.innerWidth < 768;

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Show testimonial " + (i + 1));
    b.innerHTML = "&nbsp;";
    b.addEventListener("click", () => { if (!isMobile()) jump(i); });
    dotsEl.appendChild(b);
    return b;
  });

  function setActive(i) {
    index = i;
    dots.forEach((d, j) => d.classList.toggle("active", j === i));
  }
  function scrollTo(i) {
    if (!userScrolling) track.scrollTo({ left: i * track.clientWidth });
  }
  function start() {
    clearInterval(timer);
    timer = setInterval(() => {
      const next = (index + 1) % slides.length;
      setActive(next);
      scrollTo(next);
    }, INTERVAL);
  }
  function jump(i) {
    setActive(i);
    scrollTo(i);
    start();
  }

  track.addEventListener("click", () => { if (!isMobile()) jump((index + 1) % slides.length); });

  // Mobile swipe: pause autoplay while swiping, resume when it settles.
  let settle = null;
  track.addEventListener("scroll", () => {
    if (!isMobile()) return;
    userScrolling = true;
    clearInterval(timer);
    clearTimeout(settle);
    settle = setTimeout(() => {
      setActive(Math.round(track.scrollLeft / track.clientWidth));
      userScrolling = false;
      start();
    }, 150);
  }, { passive: true });

  window.addEventListener("resize", () => { if (!isMobile()) userScrolling = false; });

  setActive(0);
  start();
})();

// ---------- Newsletter form ----------
// Posts { email } as JSON to /api/subscribe (see api/subscribe.js).
// States: idle -> loading -> success | error. Messages show under the form.
(function () {
  const form = document.querySelector("[data-newsletter]");
  if (!form) return;
  const button = form.querySelector("button");
  const input = form.querySelector("input");
  const status = document.getElementById("newsletter-status");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const MESSAGES = {
    invalid: "PLEASE ENTER A VALID EMAIL ADDRESS.",
    rejected: "THAT EMAIL COULDN'T BE ADDED. PLEASE TRY ANOTHER.",
    error: "SOMETHING WENT WRONG. PLEASE TRY AGAIN.",
    offline: "YOU APPEAR TO BE OFFLINE. PLEASE TRY AGAIN.",
    success: "THANK YOU. YOU'RE ON THE LIST.",
    already: "YOU'RE ALREADY ON THE LIST. THANK YOU.",
  };

  function setState(state, message) {
    form.dataset.state = state;
    const busy = state === "loading";
    const done = state === "success";
    button.textContent = busy ? "SUBSCRIBING…" : done ? "SUBSCRIBED" : "SUBSCRIBE";
    button.disabled = busy || done;
    input.disabled = done;
    form.setAttribute("aria-busy", busy ? "true" : "false");
    input.setAttribute("aria-invalid", state === "error" && message === MESSAGES.invalid ? "true" : "false");
    status.textContent = message || "";
    status.classList.toggle("is-error", state === "error");
    status.classList.toggle("is-success", done);
  }

  // Clear an error as soon as the visitor starts fixing it.
  input.addEventListener("input", () => {
    if (form.dataset.state === "error") setState("idle");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.dataset.state === "loading" || form.dataset.state === "success") return;
    const email = input.value.trim();
    if (!EMAIL_RE.test(email)) {
      setState("error", MESSAGES.invalid);
      input.focus();
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return setState("success", data.already ? MESSAGES.already : MESSAGES.success);
      if (data.error === "invalid_email") return setState("error", MESSAGES.invalid);
      if (res.status >= 400 && res.status < 500) return setState("error", MESSAGES.rejected);
      setState("error", MESSAGES.error);
    } catch {
      setState("error", navigator.onLine === false ? MESSAGES.offline : MESSAGES.error);
    }
  });

  setState("idle");
})();

// ---------- Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
