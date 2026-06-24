/* =========================================================================
   Giovana Bobak — script.js
   -------------------------------------------------------------------------
   1. Menu mobile (abrir/fechar)
   2. Revelar os projetos ao rolar a página
   3. Carrossel automático (um projeto por vez, indicadores em barra,
      sem setas, sempre rodando)
   4. Filtro de categorias do portfólio (integrado ao carrossel)
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* 1. MENU MOBILE -------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks  = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 2. REVELAR PROJETOS AO ROLAR ------------------------------------- */
  const projects = document.querySelectorAll(".project");

  if ("IntersectionObserver" in window && projects.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    projects.forEach(project => observer.observe(project));
  } else {
    projects.forEach(project => project.classList.add("is-visible"));
  }

  /* 3. CARROSSEL AUTOMÁTICO DE PROJETOS -------------------------------
     Mostra um projeto por vez e avança sozinho. Sem setas — a navegação
     manual é feita clicando nas barrinhas abaixo do carrossel.
  --------------------------------------------------------------------- */
  const track     = document.getElementById("projectsGrid");
  const dotsWrap  = document.getElementById("carouselDots");
  const AUTOPLAY_MS = 3000;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (track && dotsWrap) {

    let currentIndex = 0;
    let autoplayTimer = null;

    const getVisibleSlides = () =>
      Array.from(track.children).filter(el => el.style.display !== "none");

    const buildDots = () => {
      const visible = getVisibleSlides();
      dotsWrap.innerHTML = "";
      visible.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.className = "carousel__dot";
        dot.setAttribute("aria-label", `Ir para o projeto ${i + 1}`);
        dot.addEventListener("click", () => goTo(i, true));
        dotsWrap.appendChild(dot);
      });
      updateDots();
    };

    const updateDots = () => {
      const dots = dotsWrap.querySelectorAll(".carousel__dot");
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === currentIndex));
    };

    const goTo = (index, isManual) => {
      const visible = getVisibleSlides();
      if (!visible.length) return;
      currentIndex = (index + visible.length) % visible.length;
      track.scrollTo({
        left: visible[currentIndex].offsetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
      updateDots();
      if (isManual) restartAutoplay();
    };

    const startAutoplay = () => {
      stopAutoplay();
      autoplayTimer = setInterval(() => goTo(currentIndex + 1, false), AUTOPLAY_MS);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) clearInterval(autoplayTimer);
      autoplayTimer = null;
    };

    const restartAutoplay = () => { stopAutoplay(); startAutoplay(); };

    // se a pessoa arrastar manualmente, mantém os indicadores sincronizados
    let scrollTicking = false;
    track.addEventListener("scroll", () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        const visible = getVisibleSlides();
        let closest = 0;
        let closestDist = Infinity;
        visible.forEach((slide, i) => {
          const dist = Math.abs(slide.offsetLeft - track.scrollLeft);
          if (dist < closestDist) { closestDist = dist; closest = i; }
        });
        currentIndex = closest;
        updateDots();
        scrollTicking = false;
      });
    });

    buildDots();
    startAutoplay();

    track.addEventListener("carousel:refresh", () => {
      currentIndex = 0;
      buildDots();
      restartAutoplay();
    });

    // recalcula posições depois que fontes/imagens carregarem
    window.addEventListener("load", () => goTo(currentIndex, false));
    window.addEventListener("resize", () => goTo(currentIndex, false));
  }

  /* 4. FILTRO DE CATEGORIAS ------------------------------------------- */
  const filterButtons = document.querySelectorAll(".filter");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const categoria = button.dataset.categoria;

      filterButtons.forEach(b => b.classList.remove("is-active"));
      button.classList.add("is-active");

      projects.forEach(project => {
        const categorias = (project.dataset.categoria || "").split(" ");
        const mostrar = categoria === "todos" || categorias.includes(categoria);
        project.style.display = mostrar ? "" : "none";
      });

      // recria os indicadores para a nova lista de projetos visíveis e reinicia
      if (track) {
        track.scrollTo({ left: 0, behavior: "auto" });
        const event = new CustomEvent("carousel:refresh");
        track.dispatchEvent(event);
      }
    });
  });

});