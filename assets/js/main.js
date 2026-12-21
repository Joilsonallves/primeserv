/**
 * PrimeServ — main.js
 * Interações gerais: config → DOM, menu mobile, seção ativa, animações, ano do rodapé.
 * JavaScript puro, sem dependências.
 */
(function () {
  "use strict";

  var cfg = window.PRIMESERV_CONFIG || {};
  var contact = cfg.contact || {};
  var social = cfg.social || {};
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */
  function digits(str) { return String(str || "").replace(/\D/g, ""); }
  function isSafeUrl(url) { return /^https?:\/\//i.test(url || ""); }
  function pendingText() { return "A preencher"; }

  function setPending(el) {
    el.textContent = pendingText();
    el.classList.add("is-pending");
  }

  function makeLink(href, text) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    return a;
  }

  /* ---------- Canonical configurável ---------- */
  if (cfg.siteUrl && isSafeUrl(cfg.siteUrl)) {
    var link = document.createElement("link");
    link.rel = "canonical";
    link.href = cfg.siteUrl.replace(/\/+$/, "") + "/";
    document.head.appendChild(link);
  }

  /* ---------- Contatos (seção + rodapé) ---------- */
  function contactContent(key) {
    var v = contact[key];
    if (!v) return null;
    if (key === "phone" && digits(v).length >= 8) return makeLink("tel:+55" + digits(v).replace(/^55/, ""), v);
    if (key === "whatsapp" && digits(v).length >= 10) {
      var msg = encodeURIComponent(contact.whatsappMessage || "");
      return makeLink("https://wa.me/" + digits(v) + (msg ? "?text=" + msg : ""), "Conversar pelo WhatsApp");
    }
    if (key === "email" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return makeLink("mailto:" + v, v);
    return document.createTextNode(v); // address, hours
  }

  document.querySelectorAll("[data-contact]").forEach(function (card) {
    var key = card.getAttribute("data-contact");
    var out = card.querySelector(".contact-value");
    if (!out) return;

    if (key === "social") {
      var shown = 0;
      card.querySelectorAll("[data-social]").forEach(function (li) {
        var url = social[li.getAttribute("data-social")];
        if (isSafeUrl(url)) {
          li.querySelector("a").href = url;
          li.hidden = false;
          shown++;
        }
      });
      if (shown) { out.remove(); } else { setPending(out); }
      return;
    }

    var node = contactContent(key);
    if (node) { out.appendChild(node); } else { setPending(out); }
  });

  document.querySelectorAll("[data-footer-contact]").forEach(function (li) {
    var key = li.getAttribute("data-footer-contact");
    var node = contactContent(key);
    if (node) {
      li.appendChild(node);
    } else {
      var label = { phone: "Telefone", email: "E-mail", address: "Endereço" }[key];
      li.textContent = label + ": " + pendingText();
      li.classList.add("is-pending");
    }
  });

  /* ---------- Fundação (só quando confirmada) ---------- */
  if (cfg.foundedConfirmed && cfg.foundedYear) {
    document.querySelectorAll("[data-founded]").forEach(function (el) { el.hidden = false; });
    document.querySelectorAll("[data-founded-year]").forEach(function (el) { el.textContent = cfg.foundedYear; });
  }

  /* ---------- Política de privacidade ---------- */
  if (cfg.links && cfg.links.privacyPolicy) {
    document.querySelectorAll("[data-privacy-link]").forEach(function (a) { a.href = cfg.links.privacyPolicy; });
  }

  /* ---------- WhatsApp flutuante (só com número configurado) ---------- */
  var wa = document.getElementById("wa-float");
  if (wa && digits(contact.whatsapp).length >= 10) {
    var m = encodeURIComponent(contact.whatsappMessage || "");
    wa.href = "https://wa.me/" + digits(contact.whatsapp) + (m ? "?text=" + m : "");
    wa.hidden = false;
  }

  /* ---------- Ano do rodapé ---------- */
  var year = document.getElementById("ano");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: sombra ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile acessível ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");
  var desktop = window.matchMedia("(min-width: 1024px)");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (toggle.getAttribute("aria-expanded") === "true" && !e.target.closest(".site-header")) setMenu(false);
  });
  (desktop.addEventListener ? desktop.addEventListener.bind(desktop, "change") : desktop.addListener.bind(desktop))(function () { setMenu(false); });

  /* ---------- Seção ativa no menu ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var map = {};
  links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("is-active"); l.removeAttribute("aria-current"); });
        var active = map[entry.target.id];
        if (active) { active.classList.add("is-active"); active.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
    // Contato também ativa quando o rodapé/form estão visíveis? Mantemos só seções do menu.
  }

  /* ---------- Animações de entrada ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + "ms"; // escalonamento discreto
      io.observe(el);
    });
  }

  /* ---------- Cards: pré-seleciona o serviço no formulário ---------- */
  document.querySelectorAll("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () {
      var select = document.getElementById("f-servico");
      if (select) {
        select.value = a.getAttribute("data-service");
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  });
})();
