/* =============================
   WhatsApp & Helpers
============================= */
const WA_NUMBER = "5491111223344"; // +54 9 + número
const baseWA = (text) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
const el = (id) => document.getElementById(id);

// Set enlaces WhatsApp
const defaultMsg = "Hola! Quiero hacer una consulta 👋";
["wa-menu", "wa-hero", "wa-contacto", "wa-footer", "wa-float"].forEach((id) => {
  const t = el(id);
  if (t) t.href = baseWA(defaultMsg);
});

// Producto → mensaje prellenado
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".product-btn");
  if (!btn) return;
  const name = btn.dataset.product || "Producto";
  const msg = `Hola! Quiero consultar por: *${name}*. ¿Hay stock y precio?`;
  window.open(baseWA(msg), "_blank", "noopener");
});

// Año footer
el("year").textContent = new Date().getFullYear();

/* =============================
   Menú responsive
============================= */
const navToggle = el("navToggle");
const navLinks = el("navLinks");
navToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a[href^='#']").forEach((a) => {
  a.addEventListener("click", () => navLinks.classList.remove("open"));
});

/* =============================
   Carrusel multi-instancia
   - #carousel-products: 3/2/1 por vista (paginación por grupo)
   - #carousel-promos: 1 por vista
============================= */
function itemsPerViewFor(root) {
  const w = root.clientWidth;
  if (root.id === "carousel-promos") return 1; // promos siempre 1
  // productos: 3/2/1
  if (w >= 980) return 3;
  if (w >= 720) return 2;
  return 1;
}

function initCarousel(rootSelector, { auto = true, intervalMs = 4000 } = {}) {
  const root = document.querySelector(rootSelector);
  if (!root) return;
  const track = root.querySelector(".carousel-track");
  const slides = Array.from(track.children);
  const prevBtn = root.querySelector(".prev");
  const nextBtn = root.querySelector(".next");
  const dotsContainer = root.querySelector(".carousel-dots");

  let pageIndex = 0;
  let timer = null;
  let pages = 1;
  let ipv = itemsPerViewFor(root);

  function computePages() {
    ipv = itemsPerViewFor(root);
    pages = Math.max(1, Math.ceil(slides.length / ipv));
    pageIndex = Math.min(pageIndex, pages - 1);
  }

  function renderDots() {
    dotsContainer.innerHTML = "";
    for (let i = 0; i < pages; i++) {
      const d = document.createElement("div");
      d.className = "dot" + (i === pageIndex ? " active" : "");
      d.addEventListener("click", () => {
        pageIndex = i;
        update();
        restart();
      });
      dotsContainer.appendChild(d);
    }
  }

  function update() {
    const viewportWidth = root.clientWidth; // desplazamos por “página” (ancho visible)
    track.style.transform = `translateX(-${pageIndex * viewportWidth}px)`;
    // actualizar dots activos
    Array.from(dotsContainer.children).forEach((d, i) =>
      d.classList.toggle("active", i === pageIndex)
    );
  }

  function nextPage() {
    pageIndex = (pageIndex + 1) % pages;
    update();
  }
  function prevPage() {
    pageIndex = (pageIndex - 1 + pages) % pages;
    update();
  }

  function start() {
    if (auto) {
      timer = setInterval(nextPage, intervalMs);
    }
  }
  function stop() {
    clearInterval(timer);
  }
  function restart() {
    stop();
    start();
  }

  // Eventos
  nextBtn.addEventListener("click", () => {
    nextPage();
    restart();
  });
  prevBtn.addEventListener("click", () => {
    prevPage();
    restart();
  });

  // Pausa en hover/touch
  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);
  track.addEventListener("touchstart", stop, { passive: true });
  track.addEventListener("touchend", start);

  // Recompute en resize
  window.addEventListener("resize", () => {
    const oldPages = pages;
    computePages();
    if (pages !== oldPages) renderDots();
    update();
  });

  // Init
  computePages();
  renderDots();
  update();
  start();
}

// Iniciar ambos carruseles
initCarousel("#carousel-products", { auto: true, intervalMs: 4000 });
initCarousel("#carousel-promos", { auto: true, intervalMs: 4000 });

/* =============================
   Menú activo por sección
============================= */
const sections = document.querySelectorAll("section[id]");
const links = document.querySelectorAll(".nav-link");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === "#" + id)
        );
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
);
sections.forEach((s) => sectionObserver.observe(s));

/* =============================
   Scroll Reveal
============================= */
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));
