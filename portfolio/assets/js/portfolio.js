(() => {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const glyph = document.querySelector(".theme-glyph");
  const key = "adrien-portfolio-theme";
  let stored;
  try {
    stored = localStorage.getItem(key);
  } catch {
    /* storage is optional */
  }
  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (toggle && glyph) {
      const isDark = theme === "dark";
      toggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      glyph.textContent = isDark ? "☼" : "☾";
    }
  }
  applyTheme(stored === "light" ? "light" : "dark");
  toggle?.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      localStorage.setItem(key, theme);
    } catch {
      /* storage is optional */
    }
  });
  const image = document.querySelector(".avatar img");
  function imageFallback() {
    image?.classList.add("is-hidden");
    if (image?.parentElement) image.parentElement.textContent = "AB";
  }
  image?.addEventListener("error", imageFallback, { once: true });
  if (image?.complete && !image.naturalWidth) imageFallback();
  const links = [...document.querySelectorAll(".site-nav a")].filter(
    (link) => link.hash && link.pathname === location.pathname && link.origin === location.origin,
  );
  const sections = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting)
            links.forEach((link) => {
              if (link.hash === "#" + entry.target.id)
                link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            });
        });
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
  }
})();
