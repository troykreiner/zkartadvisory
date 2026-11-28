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
(function () {
  const form = document.querySelector("[data-newsletter]");
  if (!form) return;
  const button = form.querySelector("button");
  const input = form.querySelector("input");
  const setState = (label, disabled, done) => {
    button.textContent = label;
    button.disabled = !!disabled;
    button.classList.toggle("done", !!done);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setState("TRY AGAIN");
    setState("...", true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) return setState("SUBSCRIBED", true, true);
      setState(res.status >= 400 && res.status < 500 ? "TRY AGAIN" : "ERROR");
    } catch {
      setState("ERROR");
    }
  });
})();

// ---------- Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
