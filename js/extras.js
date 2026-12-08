(function () {
  "use strict";
  // Icône O : visible sur l'accueil seulement
  var nav = document.querySelector(".site-nav");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var limit = hero ? hero.offsetHeight - 90 : 200;
    nav.classList.toggle("is-scrolled", window.scrollY > limit);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Visionneuse boutique
  var lb = document.querySelector(".lightbox");
  if (!lb) return;
  var frame = lb.querySelector(".lb-frame");
  var nameEl = lb.querySelector(".lb-name");
  var priceEl = lb.querySelector(".lb-price");
  var countEl = lb.querySelector(".lb-count");
  var buyEl = lb.querySelector(".lb-buy");
  var current = 0, list = [];

  function visibleProducts() {
    return Array.prototype.filter.call(document.querySelectorAll(".shop .product"), function (p) { return p.style.display !== "none"; });
  }
  function show(i) {
    current = (i + list.length) % list.length;
    var p = list[current];
    frame.innerHTML = "";
    var vis = p.querySelector(".product-visual").cloneNode(true);
    vis.removeAttribute("style");
    frame.appendChild(vis);
    var stage = lb.querySelector(".lb-stage");
    var img = vis.querySelector("img");
    function fit() {
      var r = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 0.8;
      frame.style.aspectRatio = String(r);
      var maxH = window.innerHeight * 0.74;
      stage.style.width = Math.min(window.innerWidth * 0.86, maxH * r, 1200) + "px";
    }
    if (img && !img.complete) img.addEventListener("load", fit, { once: true });
    fit();
    frame.style.animation = "none"; void frame.offsetWidth; frame.style.animation = "";
    nameEl.textContent = p.querySelector(".product-name").textContent;
    priceEl.textContent = p.querySelector(".product-price").textContent;
    countEl.textContent = String(current + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
    buyEl.setAttribute("data-target", p.querySelector("[data-buy]").getAttribute("data-buy"));
  }
  function open(product) {
    list = visibleProducts();
    show(list.indexOf(product));
    lb.setAttribute("data-open", "true");
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.setAttribute("data-open", "false");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".shop .product-visual").forEach(function (v) {
    v.setAttribute("role", "button");
    v.setAttribute("tabindex", "0");
    v.setAttribute("aria-label", "Agrandir l'image");
    v.addEventListener("click", function () { open(v.closest(".product")); });
    v.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(v.closest(".product")); } });
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.getAttribute("data-open") !== "true") return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  // balayage au doigt
  var sx = null;
  frame.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  frame.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    sx = null;
  });
  // bouton Acheter : relaie vers le bouton d'achat du produit (paiement ou mail)
  buyEl.addEventListener("click", function (e) {
    e.preventDefault();
    var name = buyEl.getAttribute("data-target");
    var trigger = document.querySelector('.shop [data-buy="' + name.replace(/"/g, '\\"') + '"]');
    close();
    if (trigger) trigger.click();
  });
})();
