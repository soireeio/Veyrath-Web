(() => {
  "use strict";
  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const locale = () => root.lang === "en" ? "en" : "tr";

  // Scroll progress and a restrained return-to-top control.
  const progress = doc.querySelector(".scroll-progress span");
  const topButton = doc.createElement("button");
  topButton.className = "back-to-top";
  topButton.type = "button";
  topButton.setAttribute("aria-label", "Yukarı çık");
  topButton.textContent = "↑";
  doc.body.append(topButton);
  let scrollQueued = false;
  const updateScrollUI = () => {
    const max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    if (progress) progress.style.width = (ratio * 100).toFixed(2) + "%";
    topButton.classList.toggle("is-visible", window.scrollY > 620);
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();
  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  // Reveal content only when it enters the viewport; no animation on reduced-motion devices.
  const revealTargets = doc.querySelectorAll(
    ".hero .eyebrow,.hero h1,.hero-sub,.hero p,.hero-actions,.hero-meta,.hero-scroll," +
    "section.content .section-head,section.content .panel,section.content .myth-card," +
    "section.content .character-card,section.content .lore-card,section.content .story-prose," +
    "section.content .roadmap-card,section.content .history-item,section.content .gallery figure," +
    "section.content .faq-item,section.content .support .panel,.atlas-visual,.atlas-detail"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("has-motion");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal-item");
      element.style.setProperty("--reveal-order", String(index % 4));
      revealObserver.observe(element);
    });
  }

  // Keep section navigation state in sync with the page.
  const navLinks = [...doc.querySelectorAll("#primary-nav a[href^='#']")];
  const sectionLinks = navLinks
    .map(link => ({ link, section: doc.querySelector(link.getAttribute("href")) }))
    .filter(item => item.section);
  if ("IntersectionObserver" in window && sectionLinks.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(({ link, section }) => {
          if (section === entry.target) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-22% 0px -68% 0px", threshold: 0 });
    sectionLinks.forEach(({ section }) => navObserver.observe(section));
  }

  // Nine-region conceptual atlas: labels remain generic until official region lore is published.
  const atlasButtons = [...doc.querySelectorAll("[data-region]")];
  const atlasTitle = doc.querySelector("#atlas-selection-title");
  const atlasText = doc.querySelector("#atlas-selection-text");
  const setRegion = value => {
    const number = String(value).padStart(2, "0");
    const isEn = locale() === "en";
    if (atlasTitle) atlasTitle.textContent = isEn ? "REGION " + number : "BÖLGE " + number;
    if (atlasText) atlasText.textContent = isEn
      ? "This region's name and detailed geography have not been officially revealed. Its place in the world will be explored through the journey."
      : "Bu bölgenin adı ve ayrıntılı coğrafyası henüz açıklanmadı. Dünyadaki yeri yolculuk sırasında keşfedilecek.";
    atlasButtons.forEach(button => {
      const active = Number(button.dataset.region) === Number(value);
      button.setAttribute("aria-pressed", String(active));
    });
  };
  atlasButtons.forEach(button => button.addEventListener("click", () => setRegion(button.dataset.region)));
  if (atlasButtons.length) setRegion(1);
  window.addEventListener("veyrath:languagechange", () => {
    const selected = atlasButtons.find(button => button.getAttribute("aria-pressed") === "true");
    if (selected) setRegion(selected.dataset.region);
    topButton.setAttribute("aria-label", locale() === "en" ? "Back to top" : "Yukarı çık");
  });

  // Subtle desktop pointer depth and card lighting; disabled on touch and reduced-motion devices.
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const hero = doc.querySelector(".hero");
    hero?.addEventListener("pointermove", event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty("--hero-shift-x", (x * -13).toFixed(1) + "px");
      hero.style.setProperty("--hero-shift-y", (y * -8).toFixed(1) + "px");
    }, { passive: true });
    hero?.addEventListener("pointerleave", () => {
      hero.style.setProperty("--hero-shift-x", "0px");
      hero.style.setProperty("--hero-shift-y", "0px");
    });
    doc.querySelectorAll(".panel,.myth-card,.character-card,.lore-card,.roadmap-card,.gallery figure").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--pointer-x", (event.clientX - rect.left) + "px");
        card.style.setProperty("--pointer-y", (event.clientY - rect.top) + "px");
      }, { passive: true });
    });
  }
})();