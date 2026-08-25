/* ============================================================
   LA VIDA DE GABO — JavaScript
   1. Mariposas amarillas en el hero (canvas)
   2. Animaciones de aparición al hacer scroll (IntersectionObserver)
   3. Contadores animados en las estadísticas
   4. Menú hamburguesa en móvil
   5. Botón "volver arriba"
   ============================================================ */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 0. Entrada a Macondo ---------- */
(function introOverlay() {
  const overlay = document.getElementById("introOverlay");
  const enterButton = document.getElementById("enterMacondo");
  if (!overlay || !enterButton) return;

  document.body.classList.add("intro-active");
  let closed = false;

  function finishIntro() {
    if (closed) return;
    closed = true;
    document.body.classList.remove("intro-active");
    overlay.classList.add("is-leaving");
    window.setTimeout(() => { overlay.hidden = true; }, reducedMotion ? 0 : 950);
    document.getElementById("inicio")?.focus({ preventScroll: true });
  }

  function closeIntro(withZoom = false) {
    if (closed) return;
    if (withZoom && !reducedMotion) {
      document.querySelector(".intro-book")?.classList.add("is-zooming");
      window.setTimeout(finishIntro, 700);
      return;
    }
    finishIntro();
  }

  enterButton.addEventListener("click", () => closeIntro(true));
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeIntro();
    if (event.key !== "Tab") return;
    event.preventDefault();
    enterButton.focus();
  });
  enterButton.focus();
  window.setTimeout(() => closeIntro(true), reducedMotion ? 0 : 6500);
})();

/* ---------- 1. Mariposas amarillas (el guiño a Mauricio Babilonia) ---------- */
(function butterflies() {
  const canvas = document.getElementById("butterflies");
  if (!canvas || reducedMotion) return;

  const ctx = canvas.getContext("2d");
  let width, height, flock = [];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
  }

  function makeButterfly() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size: 5 + Math.random() * 8,          // tamaño del ala
      angle: Math.random() * Math.PI * 2,   // dirección de vuelo
      speed: 0.25 + Math.random() * 0.55,
      flap: Math.random() * Math.PI * 2,    // fase del aleteo
      flapSpeed: 0.12 + Math.random() * 0.12,
      drift: (Math.random() - 0.5) * 0.02,  // giro suave
      alpha: 0.5 + Math.random() * 0.5
    };
  }

  function draw(b) {
    const wing = Math.abs(Math.sin(b.flap)); // 0 = alas cerradas, 1 = abiertas
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle + Math.PI / 2);
    ctx.globalAlpha = b.alpha;
    ctx.fillStyle = "#f2c14e";

    // Ala izquierda y derecha (elipses que se pliegan con el aleteo)
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        side * b.size * 0.55 * wing, 0,
        b.size * 0.6 * Math.max(wing, 0.25), b.size,
        side * 0.5, 0, Math.PI * 2
      );
      ctx.fill();
    }

    // Cuerpo
    ctx.globalAlpha = b.alpha * 0.9;
    ctx.fillStyle = "#b58a2a";
    ctx.beginPath();
    ctx.ellipse(0, 0, b.size * 0.14, b.size * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    for (const b of flock) {
      b.flap += b.flapSpeed;
      b.angle += b.drift + Math.sin(b.flap * 0.3) * 0.01;
      b.x += Math.cos(b.angle) * b.speed;
      b.y += Math.sin(b.angle) * b.speed - 0.08; // tienden a subir

      // Reaparecen por el lado contrario al salir
      if (b.x < -20) b.x = width + 20;
      if (b.x > width + 20) b.x = -20;
      if (b.y < -20) b.y = height + 20;
      if (b.y > height + 20) b.y = -20;

      draw(b);
    }
    requestAnimationFrame(step);
  }

  resize();
  const count = Math.min(26, Math.max(10, Math.floor(width / 60)));
  flock = Array.from({ length: count }, makeButterfly);
  window.addEventListener("resize", resize);
  step();
})();

/* ---------- 2. Aparición al hacer scroll ---------- */
(function scrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target); // solo anima una vez
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((el) => observer.observe(el));
})();

/* ---------- 3. Contadores animados ---------- */
(function counters() {
  const nums = document.querySelectorAll(".stat-num[data-count]");
  if (!nums.length) return;

  function animate(el) {
    const target = parseInt(el.dataset.count, 10);
    if (reducedMotion) { el.textContent = target; return; }

    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cúbico
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  nums.forEach((el) => observer.observe(el));
})();

/* ---------- 4. Menú hamburguesa ---------- */
(function mobileMenu() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });

  // Cierra el menú al elegir un enlace
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
})();

/* ---------- 5. Botón "volver arriba" ---------- */
(function toTop() {
  const btn = document.getElementById("toTop");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 600);
  }, { passive: true });
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    window.history.pushState(null, "", "#inicio");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    document.getElementById("inicio")?.focus({ preventScroll: true });
  });
})();

/* ---------- 6. Tema, filtros y modal de obras ---------- */
(function enhancedInteractions() {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("theme");
  const initialTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function setTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    if (!themeToggle) return;
    const dark = theme === "dark";
    themeToggle.textContent = dark ? "☀" : "🌙";
    themeToggle.setAttribute("aria-label", dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
  }
  setTheme(initialTheme);
  themeToggle?.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (filter !== "all" && !reducedMotion) {
        button.classList.remove("is-animating", "is-launching");
        void button.offsetWidth;
        button.classList.add("is-animating");
        if (filter === "personal") button.classList.add("is-launching");
        window.setTimeout(() => button.classList.remove("is-animating", "is-launching"), 1100);
      }
      document.querySelectorAll(".timeline-item").forEach((item) => {
        item.classList.toggle("is-hidden", filter !== "all" && item.dataset.category !== filter);
      });
    });
  });

  const modal = document.getElementById("obraModal");
  const modalClose = document.getElementById("obraModalClose");
  const modalFields = {
    title: document.getElementById("obraModalTitle"),
    year: document.getElementById("obraModalYear"),
    genre: document.getElementById("obraModalGenre"),
    synopsis: document.getElementById("obraModalSynopsis"),
    quote: document.getElementById("obraModalQuote"),
    link: document.getElementById("obraModalLink")
  };
  const obras = {
    cien: ["Cien años de soledad", "1967", "Novela · Realismo mágico", "La saga de los Buendía atraviesa siete generaciones en Macondo, donde la historia, la memoria y lo maravilloso conviven como parte de la vida cotidiana.", "“Muchos años después, frente al pelotón de fusilamiento...”", "https://es.wikipedia.org/wiki/Cien_a%C3%B1os_de_soledad"],
    coronel: ["El coronel no tiene quien le escriba", "1961", "Novela corta · Espera y dignidad", "Un coronel retirado espera una pensión que nunca llega, mientras sostiene su dignidad y la esperanza de un futuro distinto.", "“La ilusión no se come”, dijo la mujer.", "https://es.wikipedia.org/wiki/El_coronel_no_tiene_quien_le_escriba"],
    cronica: ["Crónica de una muerte anunciada", "1981", "Crónica · Polifonía social", "Un crimen anunciado se reconstruye desde las voces contradictorias de un pueblo que supo lo que ocurriría y no logró impedirlo.", "“El día en que lo iban a matar...”", "https://es.wikipedia.org/wiki/Cr%C3%B3nica_de_una_muerte_anunciada"],
    colera: ["El amor en los tiempos del cólera", "1985", "Novela · Amor y tiempo", "Florentino Ariza espera más de medio siglo para reencontrarse con Fermina Daza en una historia sobre la persistencia del deseo.", "“Era inevitable: el olor de las almendras amargas...”", "https://es.wikipedia.org/wiki/El_amor_en_los_tiempos_del_c%C3%B3lera"],
    vivir: ["Vivir para contarla", "2002", "Memorias · Autobiografía", "Gabo narra su infancia, sus años de periodista y el nacimiento de las historias que terminarían formando su universo literario.", "“La vida no es la que uno vivió, sino la que uno recuerda.”", "https://es.wikipedia.org/wiki/Vivir_para_contarla"],
    putas: ["Memoria de mis putas tristes", "2004", "Novela · Vejez y memoria", "Un nonagenario revisa su vida y sus deseos en una meditación sobre la soledad, la vejez y la posibilidad de un amor tardío.", "“El sexo es el consuelo que le queda a uno cuando ya no le alcanza el amor.”", "https://es.wikipedia.org/wiki/Memorias_de_mis_putas_tristes"]
  };
  let modalReturnFocus = null;

  function openModal(id, trigger) {
    const obra = obras[id];
    if (!modal || !obra) return;
    modalReturnFocus = trigger;
    [modalFields.title.textContent, modalFields.year.textContent, modalFields.genre.textContent,
      modalFields.synopsis.textContent, modalFields.quote.textContent, modalFields.link.href] = obra;
    modal.showModal();
    modalClose.focus();
  }
  function closeModal() {
    if (!modal?.open) return;
    modal.close();
    modalReturnFocus?.focus();
  }
  document.querySelectorAll(".obra-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger.closest("[data-obra]").dataset.obra, trigger));
  });
  document.querySelectorAll("[data-obra]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) return;
      openModal(card.dataset.obra, card.querySelector(".obra-trigger"));
    });
  });
  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
  window.closeObraModal = closeModal;
})();

/* ---------- 7. Foco y Escape en superficies superpuestas ---------- */
(function focusManagement() {
  const selectors = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]';
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (document.getElementById("obraModal")?.open) window.closeObraModal?.();
      else if (window.closeChat?.()) return;
      else if (window.closeGameWin?.()) return;
      return;
    }
    if (event.key !== "Tab") return;
    const container = document.getElementById("obraModal")?.open ? document.getElementById("obraModal")
      : document.getElementById("chatWindow")?.classList.contains("open") ? document.getElementById("chatWindow")
      : document.getElementById("gameWin")?.classList.contains("show") ? document.getElementById("gameWin") : null;
    if (!container) return;
    const focusable = [...container.querySelectorAll(selectors)];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();
