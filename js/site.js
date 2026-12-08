// BORDEL — interactions de la page

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // --- Nav mobile ------------------------------------------------------
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.setAttribute("data-open", String(!open));
      document.body.style.overflow = !open ? "hidden" : "";
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        links.setAttribute("data-open", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // --- Scrollspy ---------------------------------------------------------
  var navAnchors = document.querySelectorAll(".nav-links a[href^='#']");
  var sections = [];
  navAnchors.forEach(function (a) {
    var sec = document.getElementById(a.getAttribute("href").slice(1));
    if (sec) sections.push({ el: sec, link: a });
  });
  if (sections.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sections.forEach(function (s) { s.link.removeAttribute("aria-current"); });
        var hit = sections.find(function (s) { return s.el === entry.target; });
        if (hit) hit.link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    sections.forEach(function (s) { spy.observe(s.el); });
  }

  // --- Reveal ------------------------------------------------------------
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && "IntersectionObserver" in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); ro.unobserve(e.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  // --- Événements : vignette qui suit la souris ----------------------------
  var peek = document.querySelector(".event-peek");
  var rows = document.querySelectorAll(".event-row");
  if (peek && rows.length && canHover && !reduceMotion) {
    var px = 0, py = 0, tx = 0, ty = 0, peekOn = false;
    document.addEventListener("mousemove", function (e) { tx = e.clientX + 40; ty = e.clientY; });
    (function peekTick() {
      px += (tx - px) * 0.14; py += (ty - py) * 0.14;
      peek.style.transform = "translate(" + px + "px," + py + "px) translate(-50%,-50%)" +
        (peekOn ? " scale(1) rotate(0deg)" : " scale(0.85) rotate(-4deg)");
      requestAnimationFrame(peekTick);
    })();
    rows.forEach(function (row, i) {
      row.addEventListener("mouseenter", function () {
        peek.className = "event-peek is-on " + (row.getAttribute("data-category") || "");
        peek.querySelector(".peek-label").textContent = row.querySelector(".event-type").textContent;
        peek.querySelector(".peek-num").textContent = String(i + 1).padStart(2, "0");
        var src = row.getAttribute("data-poster");
        peek.style.backgroundImage = src ? 'url("' + src + '")' : "";
        if (src) peek.classList.add("has-poster");
        peekOn = true;
      });
      row.addEventListener("mouseleave", function () { peek.classList.remove("is-on"); peekOn = false; });
    });
  }

  // --- Filtres (scopés à leur section) -------------------------------------
  document.querySelectorAll(".filters").forEach(function (group) {
    var scope = group.closest("section");
    if (!scope) return;
    var buttons = group.querySelectorAll(".filter-btn");
    var items = scope.querySelectorAll("[data-category]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        var target = btn.getAttribute("data-filter");
        items.forEach(function (it) {
          it.style.display = (target === "tout" || it.getAttribute("data-category") === target) ? "" : "none";
        });
      });
    });
  });

  // --- Boutique : drag horizontal ---------------------------------------------
  var track = document.querySelector(".shop-track");
  if (track) {
    var down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
    });
    track.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) { moved = true; track.classList.add("is-dragging"); try { track.setPointerCapture(e.pointerId); } catch (err) {} }
      track.scrollLeft = startScroll - dx;
    });
    function endDrag() { down = false; setTimeout(function () { track.classList.remove("is-dragging"); }, 30); }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", endDrag);
    track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  // --- Boutique : tuiles qui s'inclinent sous le curseur ----------------------
  if (canHover && !reduceMotion) {
    document.querySelectorAll(".product").forEach(function (card) {
      var vis = card.querySelector(".product-visual");
      card.addEventListener("mousemove", function (e) {
        var r = vis.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        vis.style.transform = "rotateY(" + ((x - 0.5) * 14) + "deg) rotateX(" + ((0.5 - y) * 14) + "deg) scale(1.02)";
        vis.style.setProperty("--mx", (x * 100) + "%");
        vis.style.setProperty("--my", (y * 100) + "%");
      });
      card.addEventListener("mouseleave", function () { vis.style.transform = "rotateY(0) rotateX(0) scale(1)"; });
    });
  }

  // --- Paiement : produits et billetterie ------------------------------------
  // Les liens viennent du CMS (content/boutique.json et content/evenements.json).
  // Lien rempli : le bouton ouvre directement la page de paiement.
  // Lien vide : une fenêtre propose de commander ou réserver par mail.
  var backdrop = document.querySelector(".modal-backdrop");
  var mt = backdrop && backdrop.querySelector("[data-modal-title]");
  var mx2 = backdrop && backdrop.querySelector("[data-modal-text]");
  var ml = backdrop && backdrop.querySelector("[data-modal-link]");

  function openFallback(name, kind) {
    if (!backdrop) return;
    mt.textContent = name;
    mx2.textContent = kind === "billet"
      ? "La billetterie en ligne pour cet événement arrive. Écris-nous pour réserver ta place, on te confirme rapidement."
      : "La vente en ligne arrive bientôt. En attendant, écris-nous pour réserver \u00ab " + name + " \u00bb.";
    ml.href = "mailto:contact@bordel-bordeaux.fr?subject=" + encodeURIComponent((kind === "billet" ? "Réservation " : "Commande ") + name);
    backdrop.setAttribute("data-open", "true");
  }

  document.querySelectorAll("[data-buy]").forEach(function (t) {
    t.addEventListener("click", function (e) {
      if (t.getAttribute("data-checkout")) return;      // lien de paiement : le navigateur l'ouvre
      e.preventDefault();
      if (t.closest(".product.is-soldout")) return;
      openFallback(t.getAttribute("data-buy"), "produit");
    });
  });

  document.querySelectorAll(".event-row").forEach(function (row) {
    row.addEventListener("click", function (e) {
      var mode = row.getAttribute("data-mode");
      if (mode === "open" && row.getAttribute("data-ticket")) return;   // lien de billetterie
      e.preventDefault();
      if (mode === "open") openFallback(row.getAttribute("data-event"), "billet");
    });
  });

  if (backdrop) {
    function closeModal() { backdrop.setAttribute("data-open", "false"); }
    backdrop.querySelector(".modal-close").addEventListener("click", closeModal);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }
})();
