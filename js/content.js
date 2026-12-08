// BORDEL — affiche les événements et la boutique à partir des fichiers du CMS
// content/evenements.json et content/boutique.json, puis lance les interactions.

(function () {
  "use strict";

  var ARROW = '<svg class="arr" viewBox="0 0 16 12" aria-hidden="true"><path d="M0 6h13M8.5 1.5 13 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>';
  var ZOOM = '<span class="zoom-hint" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M1 5V1h4M13 9v4H9M9 1h4v4M5 13H1V9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>';
  var JOURS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  var MAX_PASSES = 4; // nombre d'événements passés gardés en bas de la liste

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parseDate(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dd(n) { return String(n).padStart(2, "0"); }
  function formatDate(debut, fin, heure) {
    if (!debut) return "À venir";
    if (fin && fin > debut) {
      var memeMois = fin.getMonth() === debut.getMonth() && fin.getFullYear() === debut.getFullYear();
      return (memeMois ? dd(debut.getDate()) : dd(debut.getDate()) + "." + dd(debut.getMonth() + 1)) +
        " – " + dd(fin.getDate()) + "." + dd(fin.getMonth() + 1);
    }
    var txt = JOURS[debut.getDay()] + " " + dd(debut.getDate()) + "." + dd(debut.getMonth() + 1);
    return heure ? txt + " · " + heure : txt;
  }

  // ---------- Événements ----------
  function renderEvents(list) {
    var el = document.getElementById("liste-evenements");
    if (!el) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var items = (list || []).filter(function (e) { return e && e.titre; }).map(function (e) {
      var debut = parseDate(e.date_debut), fin = parseDate(e.date_fin);
      var fini = fin || debut;
      return { e: e, debut: debut, fin: fin, passe: !!(fini && fini < today) };
    });
    var avenir = items.filter(function (x) { return !x.passe; })
      .sort(function (a, b) { return (a.debut || 0) - (b.debut || 0); });
    var passes = items.filter(function (x) { return x.passe; })
      .sort(function (a, b) { return b.debut - a.debut; }).slice(0, MAX_PASSES);

    if (!avenir.length && !passes.length) {
      el.innerHTML = '<li class="content-empty">Le prochain programme arrive bientôt.</li>';
      return;
    }

    el.innerHTML = avenir.concat(passes).map(function (x) {
      var e = x.e;
      var expo = /expo/i.test(e.type || "");
      var mode, statut;
      if (x.passe) { mode = "past"; statut = "Terminé"; }
      else if (/complet/i.test(e.billetterie || "")) { mode = "full"; statut = "Complet"; }
      else if (/libre/i.test(e.billetterie || "")) { mode = "free"; statut = "Entrée libre"; }
      else { mode = "open"; statut = "Réserver " + ARROW; }
      var lien = mode === "open" && e.lien_billetterie ? e.lien_billetterie : "";
      var href = lien ? esc(lien) + '" target="_blank" rel="noopener' : "#";
      return '<li><a href="' + href + '" class="event-row' + (x.passe ? " is-past" : "") + '"' +
        ' data-category="' + (expo ? "expo" : "soiree") + '"' +
        ' data-mode="' + mode + '"' +
        ' data-ticket="' + esc(lien) + '"' +
        ' data-event="' + esc(e.titre) + '"' +
        (e.affiche ? ' data-poster="' + esc(e.affiche) + '"' : "") + '>' +
        '<span class="event-date">' + esc(formatDate(x.debut, x.fin, e.heure)) + '</span>' +
        '<span class="event-name">' + esc(e.titre) + '</span>' +
        '<span class="event-type">' + (expo ? "Expo" : "Soirée") + '</span>' +
        '<span class="event-status' + (mode === "open" ? " event-buy" : "") + '">' + statut + '</span>' +
        '</a></li>';
    }).join("");
  }

  // ---------- Boutique ----------
  function renderShop(list) {
    var el = document.getElementById("liste-boutique");
    if (!el) return;
    var items = (list || []).filter(function (p) { return p && p.nom; });
    if (!items.length) {
      el.innerHTML = '<p class="content-empty">De nouvelles pièces arrivent bientôt.</p>';
      return;
    }
    el.innerHTML = items.map(function (p) {
      var photo = /photo/i.test(p.categorie || "");
      var lien = p.epuise ? "" : (p.lien_paiement || "");
      var visual = p.image
        ? '<div class="product-visual has-img"><img src="' + esc(p.image) + '" alt="' + esc(p.nom) + '" loading="lazy" decoding="async"><span class="sheen"></span>' + ZOOM + '<span class="tag">' + (photo ? "Photo" : "Merch") + '</span></div>'
        : '<div class="product-visual' + (photo ? "" : " merch") + '"><span class="sheen"></span>' + ZOOM + '<span class="tag">' + (photo ? "Photo" : "Merch") + '</span><span class="placeholder">Visuel à venir</span></div>';
      return '<article class="product' + (p.epuise ? " is-soldout" : "") + '" data-category="' + (photo ? "photos" : "merch") + '">' +
        visual +
        '<div class="product-body"><span class="product-name">' + esc(p.nom) + '</span><span class="product-price">' + esc(p.prix) + '</span></div>' +
        (p.description ? '<p class="product-desc">' + esc(p.description) + '</p>' : "") +
        '<a href="' + (lien ? esc(lien) + '" target="_blank" rel="noopener' : "#") + '" class="product-cta" data-checkout="' + esc(lien) + '" data-buy="' + esc(p.nom) + '">' +
        (p.epuise ? "Épuisé" : "Acheter " + ARROW) + '</a>' +
        '</article>';
    }).join("");
  }

  // ---------- Chargement ----------
  function load(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url + " : " + r.status);
      return r.json();
    }).catch(function (err) {
      console.warn("Contenu non chargé", err);
      return null;
    });
  }
  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = resolve;
      document.body.appendChild(s);
    });
  }

  Promise.all([load("content/evenements.json"), load("content/boutique.json")]).then(function (res) {
    renderEvents(res[0] || []);
    renderShop(res[1] || []);
    // les interactions se branchent une fois le contenu en place
    return loadScript("js/site.js").then(function () { return loadScript("js/extras.js"); });
  });
})();
