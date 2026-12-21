/**
 * PrimeServ — form.js
 * Validação, máscara de telefone BR e envio real via Netlify Forms.
 * A confirmação de sucesso só aparece se o servidor responder OK.
 */
(function () {
  "use strict";

  var form = document.getElementById("form-orcamento");
  if (!form) return;

  var cfg = (window.PRIMESERV_CONFIG && window.PRIMESERV_CONFIG.form) || {};
  var endpoint = cfg.endpoint || "/";
  var status = document.getElementById("form-status");
  var submitBtn = form.querySelector(".form__submit");
  var label = submitBtn.querySelector(".btn__label");
  var renderedAt = Date.now(); // proteção básica: envios rápidos demais são bots
  var sending = false;

  /* ---------- Máscara de telefone brasileiro ---------- */
  var tel = form.elements["telefone"];
  function maskPhone(value) {
    var d = value.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  tel.addEventListener("input", function () { tel.value = maskPhone(tel.value); });

  /* ---------- Regras de validação ---------- */
  var rules = {
    nome: function (v) {
      v = v.trim();
      if (!v) return "Informe seu nome completo.";
      if (v.length < 5 || v.indexOf(" ") === -1) return "Digite nome e sobrenome.";
      return "";
    },
    empresa: function (v) { return v.trim().length < 2 ? "Informe o nome da empresa." : ""; },
    telefone: function (v) {
      var d = v.replace(/\D/g, "");
      if (!d) return "Informe um telefone ou WhatsApp.";
      if (d.length < 10 || d.length > 11) return "Digite o telefone com DDD, ex.: (11) 99999-9999.";
      if (/^(\d)\1+$/.test(d) || +d.slice(0, 2) < 11) return "Telefone inválido. Confira o DDD e o número.";
      if (d.length === 11 && d[2] !== "9") return "Celulares com 11 dígitos começam com 9 após o DDD.";
      return "";
    },
    email: function (v) {
      v = v.trim();
      if (!v) return "Informe seu e-mail.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Digite um e-mail válido, ex.: nome@empresa.com.br.";
    },
    servico: function (v) { return v ? "" : "Selecione o serviço de interesse."; },
    mensagem: function (v) {
      v = v.trim();
      if (!v) return "Descreva brevemente a sua necessidade.";
      return v.length < 10 ? "Conte um pouco mais (mínimo de 10 caracteres)." : "";
    },
    privacidade: function (_v, el) { return el.checked ? "" : "Confirme a ciência da política de privacidade para continuar."; }
  };

  function fieldOf(el) { return el.closest(".field"); }
  function errorEl(el) { return document.getElementById("e-" + ({ nome: "nome", empresa: "empresa", telefone: "tel", email: "email", servico: "servico", mensagem: "msg", privacidade: "priv" }[el.name])); }

  function validate(el) {
    var rule = rules[el.name];
    if (!rule) return true;
    var msg = rule(el.value, el);
    var box = errorEl(el);
    fieldOf(el).classList.toggle("has-error", !!msg);
    if (msg) { el.setAttribute("aria-invalid", "true"); } else { el.removeAttribute("aria-invalid"); }
    if (box) box.textContent = msg;
    return !msg;
  }

  var controls = Array.prototype.slice.call(form.elements).filter(function (el) { return rules[el.name]; });
  controls.forEach(function (el) {
    el.addEventListener("blur", function () { if (el.value || el.type === "checkbox" || el.dataset.touched) validate(el); el.dataset.touched = "1"; });
    var evt = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
    el.addEventListener(evt, function () { if (el.dataset.touched || fieldOf(el).classList.contains("has-error")) validate(el); });
  });

  /* ---------- Status ---------- */
  function showStatus(type, html) {
    status.className = "form__status is-" + type;
    status.innerHTML = html;
    status.focus();
  }
  function clearStatus() { status.className = "form__status"; status.textContent = ""; }

  function setLoading(on) {
    sending = on;
    form.classList.toggle("is-loading", on);
    submitBtn.disabled = on;
    submitBtn.setAttribute("aria-busy", String(on));
    label.textContent = on ? "Enviando…" : "Enviar solicitação";
  }

  /* ---------- Envio ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    clearStatus();

    // Valida todos os campos e foca o primeiro com erro
    var firstInvalid = null;
    controls.forEach(function (el) { el.dataset.touched = "1"; if (!validate(el) && !firstInvalid) firstInvalid = el; });
    if (firstInvalid) { firstInvalid.focus(); return; }

    // Honeypot preenchido ou envio rápido demais → descarta sem aviso de sucesso
    if (form.elements["bot-field"].value || Date.now() - renderedAt < 3000) {
      showStatus("error", "Não foi possível enviar agora. Aguarde alguns segundos e tente novamente.");
      return;
    }

    var data = new URLSearchParams(new FormData(form));
    data.set("form-name", cfg.name || "orcamento");

    setLoading(true);
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: data.toString(),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        controls.forEach(function (el) { delete el.dataset.touched; });
        showStatus("ok", "<strong>Solicitação enviada.</strong> Recebemos seus dados e nossa equipe entrará em contato pelo telefone ou e-mail informado.");
      })
      .catch(function () {
        showStatus("error", "Não foi possível enviar sua solicitação agora. Seus dados foram mantidos — tente novamente em instantes ou use os canais da seção <a href=\"#contato\">Contato</a>.");
      })
      .then(function () { clearTimeout(timer); setLoading(false); });
  });
})();
