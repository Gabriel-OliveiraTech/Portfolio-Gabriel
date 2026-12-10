// Certificações e roadmap de estudos gerados a partir de data/certs.json.
// Para atualizar, edite só o JSON (guia: docs/certificacoes.md).
(() => {
  const list = document.querySelector(".certs");
  const road = document.querySelector(".road");
  const counter = document.getElementById("aws-count");
  if (!list || !road) return;

  // Cor de cada emissor (borda do card e trilha do roadmap).
  // Mudar uma cor: troque o código. Emissor novo: inclua uma linha aqui (ex.: github: "#e2e8f0")
  // e use o mesmo nome no campo "provider" do data/certs.json. Sem cor definida, usa o laranja padrão.
  const COLORS = {
    aws: "#f59e0b", azure: "#3b82f6", oci: "#ef4444", gcp: "#34a853",
    finops: "#2dd4bf", hashicorp: "#a78bfa", cncf: "#60a5fa",
  };
  const T = {
    pt: { valid: "Válida até", verify: "Verificar", next: "próxima meta", error: "Não foi possível carregar as certificações." },
    en: { valid: "Valid until", verify: "Verify", next: "next goal", error: "Could not load the certifications." },
  };
  const EXT = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';

  // Cria elementos sem montar HTML a partir de texto (os dados nunca viram código)
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else el.setAttribute(k, v);
    }
    kids.flat().forEach((k) => k != null && el.append(k));
    return el;
  };
  const text = (v, lang) => (v && typeof v === "object" ? v[lang] ?? v.pt : v);
  const initials = (s) => s.replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  let data = [];

  function certCard(c, t, lang) {
    const name = text(c.name, lang);
    const badge = c.badge
      ? h("img", { src: c.badge, width: 72, height: 72, alt: "", loading: "lazy", decoding: "async" })
      : h("span", { class: "cert-mono mono", "aria-hidden": "true" }, initials(c.issuer));
    const verify = c.verifyUrl
      ? h("a", { class: "verify", href: c.verifyUrl, target: "_blank", rel: "noopener", "aria-label": `${t.verify} ${name}` }, t.verify)
      : null;
    if (verify) verify.insertAdjacentHTML("beforeend", EXT);
    return h("li", { class: `cert ${c.provider || ""}`, style: `--c: ${COLORS[c.provider] || "var(--accent)"}` },
      h("div", { class: `cert-badge${c.badge ? "" : " placeholder"}` }, badge),
      h("div", { class: "cert-body" },
        h("span", { class: "issuer" }, [c.issuer, c.year].filter(Boolean).join(" · ")),
        h("strong", {}, name),
        h("div", { class: "cert-foot" },
          c.validUntil ? h("span", { class: "valid mono" }, `${t.valid} ${c.validUntil}`) : null,
          verify)));
  }

  function goalStep(c, i, t, lang) {
    return h("li", { class: `step${i === 0 ? " next" : ""}`, style: `--c: ${COLORS[c.provider] || "var(--accent)"}` },
      h("span", { class: "step-num mono" }, String(i + 1).padStart(2, "0")),
      i === 0 ? h("span", { class: "step-tag mono" }, t.next) : null,
      h("div", { class: "step-body" },
        h("span", { class: "issuer" }, [c.issuer, c.code].filter(Boolean).join(" · ")),
        h("strong", {}, text(c.name, lang)),
        c.goal ? h("p", {}, text(c.goal, lang)) : null));
  }

  function render(animate = false) {
    const lang = document.documentElement.lang === "en" ? "en" : "pt";
    const t = T[lang];
    const earned = data.filter((c) => c.status === "earned");
    const goals = data.filter((c) => c.status === "goal");

    list.replaceChildren(...earned.map((c) => certCard(c, t, lang)));
    road.replaceChildren(...goals.map((c, i) => goalStep(c, i, t, lang)));
    road.closest(".roadmap").hidden = goals.length === 0;   // sem metas, some o bloco inteiro
    road.style.setProperty("--steps", Math.max(1, Math.min(goals.length, 4)));

    if (counter) {
      const n = earned.filter((c) => c.provider === "aws" && c.kind === "certification").length;
      counter.textContent = `${n}x`;
    }
    if (animate) window.revealItems?.([...list.children, ...road.children]);
  }

  fetch("data/certs.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((json) => {
      data = Array.isArray(json.certifications) ? json.certifications : [];
      data.forEach((c, i) => {
        if (!c.name || !c.issuer || !["earned", "goal"].includes(c.status)) console.warn(`certs.json: item ${i + 1} incompleto ou com status inválido`, c);
      });
      render(true);
      document.addEventListener("langchange", () => render(false));
    })
    .catch((err) => {
      console.error("certs.json:", err);
      const lang = document.documentElement.lang === "en" ? "en" : "pt";
      list.replaceChildren(h("li", { class: "cert-error" }, T[lang].error));
    });
})();
