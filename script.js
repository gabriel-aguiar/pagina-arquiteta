/* =========================================================================
   [Nome da Arquiteta] — script.js
   -------------------------------------------------------------------------
   1. Menu mobile (abrir/fechar)
   2. Revelar os projetos ao rolar a página
   3. Filtro de categorias do portfólio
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

  /* 3. FILTRO DE CATEGORIAS ------------------------------------------- */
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
    });
  });

});