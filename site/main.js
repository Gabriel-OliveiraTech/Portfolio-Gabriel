// Tradução PT/EN. O HTML já vem em português; o texto original é guardado
// na primeira troca, então só o inglês precisa ficar aqui.
const EN = {
  "nav.about": "About",
  "nav.exp": "Experience",
  "nav.projects": "Projects",
  "nav.certs": "Certifications",
  "nav.contact": "Contact",

  "hero.role": "Cloud Engineer · Solutions Architecture · Cloud Operations",
  "hero.lead": "I design, build and run cloud solutions (AWS, Azure, GCP and OCI, with a focus on AWS) with high availability, Terraform automation and Well-Architected and FinOps best practices.",
  "hero.stat1": "AWS Certified",
  "hero.stat2": "years in IT",
  "hero.stat3": "Azure Administrator",
  "hero.cta1": "See projects",
  "hero.cta2": "Download résumé (PDF)",

  "about.title": "About me",
  "about.photo.alt": "Gabriel smiling at AWS Summit São Paulo 2025, with the AWS logo in the background and the event badge",
  "about.photo.cap": "AWS Summit São Paulo · Aug 13, 2025",
  "about.p1": "Cloud professional with about 3 years in IT, experienced in designing, implementing and running solutions in multicloud environments (AWS, Azure, GCP and OCI), with a focus on AWS.",
  "about.p2": "I work on troubleshooting, high availability, monitoring and change management, grounded in the Well-Architected Framework, FinOps and Terraform automation. I keep growing through hands-on labs and cloud challenges.",
  "about.p3": "This website is one of my projects: it runs from a private S3 bucket behind CloudFront, all provisioned with Terraform.",
  "about.skills": "Skills",
  "about.sk2": "AWS services",
  "about.sk3": "Architecture & security",
  "about.sk3v": "Well-Architected Framework · High availability · IAM and least privilege",
  "about.sk4": "IaC & automation",

  "exp.title": "Experience",
  "exp.1.when": "Dec 2025 – Jun 2026",
  "exp.1.role": "Public Cloud Support Analyst (Jr)",
  "exp.1.a": "Provisioned and configured multicloud resources (AWS, GCP and Azure) for customer and project needs.",
  "exp.1.b": "Standardized runbooks and procedures, speeding up resolution of recurring tickets and onboarding of new analysts.",
  "exp.1.c": "Wrote, reviewed and executed change requests with a focus on security, traceability and lower risk in production.",
  "exp.2.when": "Apr 2024 – Dec 2025",
  "exp.2.role": "Cloud Infrastructure Analyst",
  "exp.2.a": "Helped the company earn two AWS Service Delivery designations (EC2 for Windows Server and Systems Manager).",
  "exp.2.b": "Designed and implemented AWS and OCI architectures (AWS focus) based on the Well-Architected Framework.",
  "exp.2.c": "Built cost calculators (FinOps) that backed sales proposals and generated savings for customers.",
  "exp.3.when": "Feb 2023 – Apr 2024",
  "exp.3.role": "IT Infrastructure Intern",
  "exp.3.a": "User support and ticket management through ITSM, focused on first-contact resolution.",
  "exp.3.b": "Mapped and documented process flows and technical procedures, reducing team rework.",

  "proj.title": "Projects & Labs",
  "proj.1.t": "ECS app with Terraform, ALB and HTTPS",
  "proj.1.d": "React + Node.js app on ECS (EC2) with an Auto Scaling Group across 2 AZs, ALB, Multi-AZ RDS PostgreSQL, Secrets Manager, ACM + Route 53 and remote state in S3.",
  "proj.2.t": "Private access with SSM + EC2 Instance Connect",
  "proj.2.d": "SSH into a private EC2 instance with no public IP and no open port 22, through a bastion host, SSM and short-lived keys, with the tunnel automated by script.",
  "proj.3.t": "AWS SSO session monitor",
  "proj.3.d": "Linux tool that watches IAM Identity Center tokens, warns before they expire and offers renewal, with multi-profile support.",
  "proj.4.t": "Automatic Bastion Host start/stop",
  "proj.4.d": "Serverless solution with Lambda and EventBridge schedules that starts and stops the instance outside working hours to save cost.",
  "proj.5.t": "Zero-downtime ECS",
  "proj.5.d": "Instance customization through a Launch Template and a rolling update with Auto Scaling Group instance refresh, with zero downtime.",
  "proj.6.t": "Cross-region VPC Peering",
  "proj.6.d": "Connected São Paulo and N. Virginia, linking EC2 and RDS PostgreSQL, with a cost analysis of inter-region traffic (FinOps).",
  "proj.7.t": "CDN with CloudFront",
  "proj.7.d": "CloudFront routing to Elastic Beanstalk and S3 with OAC, a Route 53 domain and automated deploy via Shell Script.",
  "proj.8.t": "This portfolio",
  "proj.8.d": "Static site in a private S3 bucket, served by CloudFront with OAC and HTTPS, provisioned and published with Terraform.",
  "proj.all": "See all repositories on GitHub",
  "tag.security": "Security",

  "cert.title": "Certifications & Education",
  "edu.title": "Education",
  "edu.degree": "Associate degree in Systems Analysis and Development · UNINTER · Sep 2022 – Feb 2025",
  "edu.lang": "Languages",
  "edu.langv": "Portuguese (native) · English: technical reading, conversation in progress",

  "contact.title": "Let's talk",
  "contact.p": "I'm open to Cloud Engineering, Solutions Architecture and Cloud Operations opportunities. The fastest way to reach me is LinkedIn or email.",
  "about.sk1v": "AWS (focus) · Azure · GCP · OCI · Cloud Migration",
  "about.sk4v": "Terraform · Shell Script · Docker · ECS · microservices basics",
  "about.sk5": "Observability",
  "about.sk6": "Operations",
  "about.sk6v": "Troubleshooting · Incident Management · Change management · ITSM · Runbooks · Technical documentation",
  "exp.1.d": "Troubleshot AWS services (EC2, VPC, EBS, S3 and more), restoring environments and preventing recurrence.",
  "exp.2.d": "Automated infrastructure provisioning with Terraform, speeding up delivery and standardizing deployments.",
  "exp.3.c": "Took part in automation projects that removed repetitive manual tasks.",
  "proj.0.t": "AWS Service Delivery Program",
  "proj.0.d": "Took part in two AWS SDP projects (EC2 for Windows Server and Systems Manager), writing technical documentation and organizing evidence for the partner's technical maturity validation.",
  "proj.0.when": "Jan – Jun 2025",
  "proj.9.t": "Elastic Beanstalk + ALB with Docker",
  "proj.9.d": "Dockerized environment with EB CLI and Docker Compose, automated build and deploy, and image tagging in ECR.",
  "tag.gov": "Governance",
  "skip": "Skip to content",
  "hero.status": "Open to new opportunities",
  "hero.photo": "Photo of Gabriel Andrade de Oliveira",
  "proj.10.t": "CI/CD pipeline with CodePipeline and ECS",
  "proj.10.d": "A GitHub pull request triggers CodePipeline with CodeBuild and tests; merging into main builds, packages and deploys to ECS through CodeDeploy, with images in ECR, migrations on RDS and credentials in Secrets Manager.",
  "proj.11.t": "Global monitoring with Route 53 Health Checks",
  "proj.11.d": "Health checks from Oregon, N. Virginia and N. California probe the application (ALB → ECS); a failure raises a CloudWatch alarm and an email alert through SNS.",
  "proj.12.t": "Serverless API with SAM",
  "proj.12.d": "API provisioned with SAM CLI and CloudFormation: CloudFront in front of API Gateway, Lambda functions and an RDS Serverless database.",
  "proj.13.t": "Alarms and auto scaling",
  "proj.13.d": "A high-CPU CloudWatch alarm triggers Elastic Beanstalk Auto Scaling and notifies the team by SMS and email through an SNS topic.",
  "proj.14.t": "SQL Server to RDS migration",
  "proj.14.d": "A .bak backup from SQL Server on EC2 (Docker) uploaded to S3 and restored on RDS using an Option Group and an IAM role for native backup.",
  "proj.15.t": "Azure Storage: Blob and File Share",
  "proj.15.d": "Storage Account with a public Blob container and a File Share mounted over SMB on a Windows VM (RDP) and on a local Ubuntu machine.",
  "tag.migration": "Migration",
  "filter.label": "Filter projects by category",
  "filter.all": "All",
  "filter.net": "Networking & Security",
  "filter.auto": "Serverless & Automation",
  "filter.obs": "Observability",
  "filter.data": "Data",
  "filter.pro": "Professional",
  "filter.count": "projects shown",
  "lb.label": "Enlarged diagram",
  "lb.close": "Close",
  "diag.2": "Enlarge architecture diagram: Private access with SSM and EC2 Instance Connect",
  "diag.9": "Enlarge architecture diagram: Elastic Beanstalk with ALB and Docker",
  "diag.6": "Enlarge architecture diagram: VPC Peering between São Paulo and N. Virginia",
  "diag.10": "Enlarge architecture diagram: CI/CD pipeline with CodePipeline and ECS",
  "diag.11": "Enlarge architecture diagram: Route 53 health checks in three regions",
  "diag.12": "Enlarge architecture diagram: Serverless API with API Gateway and Lambda",
  "diag.13": "Enlarge architecture diagram: CloudWatch alarm with SNS and Auto Scaling",
  "diag.14": "Enlarge architecture diagram: SQL Server to RDS migration",
  "diag.15": "Enlarge architecture diagram: Azure Storage with Blob and File Share",
  "car.label": "Projects",
  "car.prev": "Previous projects",
  "car.next": "Next projects",
  "car.of": "of",
  "road.title": "Study roadmap",
  "road.sub": "Upcoming certifications, in priority order.",
  "rec.title": "Recommendations",
  "rec.1": "Extremely competent, a great professional to work with on a team, always ready to help. […] I had the opportunity to work together on implementing a solution that sent Zabbix alert notifications via WhatsApp, centralizing alerts and making NOC escalation more efficient.",
  "rec.1.role": "Monitoring & Observability Analyst",
  "rec.1.ctx": "Worked with Gabriel at FNC IT Solutions",
  "rec.2": "[…] Gabriel ended up helping me with several tasks and sharing a lot of knowledge with me day to day. […] Besides being a very friendly person who is easy to work with, Gabriel is extremely dedicated and committed.",
  "rec.2.role": "Cloud Support · Cloud Analyst",
  "rec.2.ctx": "Worked with Gabriel at Claranet, on the Public Cloud team",
  "rec.3": "One of his main strengths is his constant desire to learn. […] He learns fast, and his analytical thinking lets him understand technologies and processes easily, quickly adapting to new scenarios.",
  "rec.3.role": "Cloud Analyst · DevOps · SRE",
  "rec.3.ctx": "Worked with Gabriel at Claranet, on the Public Cloud team",
  "rec.note": "Excerpts from public LinkedIn recommendations (translated from Portuguese).",
  "rec.all": "Read them in full on LinkedIn",
  "footer": "Hosted on S3 + CloudFront · built with Terraform",
};

const nodes = document.querySelectorAll("[data-i18n]");
const PT = {};
nodes.forEach((el) => { PT[el.dataset.i18n] = el.textContent; });

function setLang(lang) {
  const dict = lang === "en" ? EN : PT;
  nodes.forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text !== undefined) el.textContent = text;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    if (!el.dataset.ptAlt) el.dataset.ptAlt = el.alt;
    el.alt = lang === "en" ? EN[el.dataset.i18nAlt] : el.dataset.ptAlt;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const label = el.getAttribute("aria-label");
    if (!el.dataset.ptAria) el.dataset.ptAria = label;
    el.setAttribute("aria-label", lang === "en" ? EN[el.dataset.i18nAria] : el.dataset.ptAria);
  });
  document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
  localStorage.setItem("lang", lang);
  document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}

const saved = localStorage.getItem("lang");
const initial = saved || (navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en");
setLang(initial);

document.getElementById("lang-toggle").addEventListener("click", () => {
  setLang(document.documentElement.lang === "en" ? "pt" : "en");
  updateCarousel();
});

document.getElementById("year").textContent = new Date().getFullYear();

// Menu mobile
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
navLinks.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navLinks.classList.contains("open")) {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.focus();
  }
});

// Item ativo na navegação conforme a seção visível
const sections = [...document.querySelectorAll("main section[id]")];
const linkFor = (id) => navLinks.querySelector(`a[href="#${id}"]`);
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.querySelectorAll("a").forEach((a) => { a.classList.remove("active"); a.removeAttribute("aria-current"); });
    const link = linkFor(entry.target.id);
    if (link) { link.classList.add("active"); link.setAttribute("aria-current", "true"); }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => navObserver.observe(s));

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lightbox = document.getElementById("lightbox");

// Carrossel de projetos
const track = document.getElementById("proj-grid");
const carousel = track.closest(".carousel");
const carCount = document.querySelector(".car-count");
const visibleCards = () => [...track.children].filter((c) => !c.hidden);
const step = () => {
  const c = visibleCards()[0];
  return c ? c.offsetWidth + parseFloat(getComputedStyle(track).columnGap) : track.clientWidth;
};
function updateCarousel() {
  const n = visibleCards().length;
  const s = step();
  const per = Math.max(1, Math.round((track.clientWidth + 1) / s));
  const first = Math.min(n, Math.round(track.scrollLeft / s) + 1);
  const last = Math.min(n, first + per - 1);
  const max = track.scrollWidth - track.clientWidth;
  const of = document.documentElement.lang === "en" ? EN["car.of"] : "de";
  carCount.textContent = n ? `${first === last ? first : `${first}–${last}`} ${of} ${n}` : "";
  carousel.querySelectorAll("[data-dir]").forEach((b) => { b.hidden = max <= 2; });
}
function slide(dir) {
  const max = track.scrollWidth - track.clientWidth;
  let left = track.scrollLeft + dir * step();
  if (dir > 0 && track.scrollLeft >= max - 4) left = 0;          // fim → volta ao início
  else if (dir < 0 && track.scrollLeft <= 4) left = max;          // início → vai para o fim
  track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
}
carousel.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => slide(+b.dataset.dir)));
let carTick = false;
track.addEventListener("scroll", () => {
  if (!carTick) { carTick = true; requestAnimationFrame(() => { updateCarousel(); carTick = false; }); }
}, { passive: true });
// Recalcula quando o tamanho do carrossel muda (inclui a primeira renderização)
new ResizeObserver(() => updateCarousel()).observe(track);

// Rotação automática: só sem reduced-motion, visível na tela, sem mouse/foco por cima e não pausada
let hovering = false, focused = false, onScreen = false;
// Mouse em cima pausa; toque não gera "hover", então só conta para mouse/caneta
carousel.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") hovering = true; });
carousel.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") hovering = false; });
// Qualquer interação (toque, arrastar, roda do mouse, teclado, setas) pausa por 12 s após o último gesto
const IDLE_MS = 12000;
let lastInteraction = 0;
const touched = () => { lastInteraction = Date.now(); };
["pointerdown", "touchstart", "touchmove", "wheel", "keydown"].forEach((ev) =>
  carousel.addEventListener(ev, touched, { passive: true }));
carousel.addEventListener("focusin", () => { focused = true; });
carousel.addEventListener("focusout", (e) => { if (!carousel.contains(e.relatedTarget)) focused = false; });
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.4 }).observe(carousel);
if (!reduceMotion) {
  setInterval(() => {
    if (!hovering && !focused && onScreen && !document.hidden && !lightbox.open
        && Date.now() - lastInteraction > IDLE_MS) slide(1);
  }, 5000);
}

// Filtros de projetos por categoria
const filterBtns = document.querySelectorAll(".filters button");
const projCards = document.querySelectorAll("#proj-grid > .card");
const filterStatus = document.getElementById("filter-status");
filterBtns.forEach((btn) => btn.addEventListener("click", () => {
  const f = btn.dataset.filter;
  filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  let shown = 0;
  projCards.forEach((card) => {
    const match = f === "all" || card.dataset.cat.split(" ").includes(f);
    card.hidden = !match;
    card.classList.remove("pop");
    if (match) {
      shown++;
      card.classList.add("in");
      if (!reduceMotion) { void card.offsetWidth; card.classList.add("pop"); }
    }
  });
  const en = document.documentElement.lang === "en";
  filterStatus.textContent = `${shown} ${en ? EN["filter.count"] : "projetos exibidos"}`;
  track.scrollTo({ left: 0, behavior: "auto" });
  updateCarousel();
}));

// Lightbox dos diagramas
const lbImg = lightbox.querySelector("img");
const lbCap = lightbox.querySelector("figcaption");
document.querySelectorAll(".thumb").forEach((btn) => btn.addEventListener("click", () => {
  lbImg.src = btn.dataset.full;
  lbImg.alt = btn.querySelector("img").alt.replace(/^(Ampliar diagrama|Enlarge architecture diagram)[^:]*:\s*/, "");
  lbCap.textContent = btn.closest(".card").querySelector("h3").textContent;
  lightbox.showModal();
}));
lightbox.querySelector(".lb-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

// ===== Animações (todas desligadas com prefers-reduced-motion) =====

if (!reduceMotion) {
  // Revelação escalonada: título de cada seção e itens dos grupos
  const groups = [".section > h2", "#proj-grid > .card", ".timeline > li", ".about > *", ".edu > *", ".recs > .rec", ".contact .cta"];
  const items = [];
  groups.forEach((sel) => {
    const parents = new Map();
    document.querySelectorAll(sel).forEach((el) => {
      const n = parents.get(el.parentElement) || 0;
      parents.set(el.parentElement, n + 1);
      el.style.setProperty("--i", Math.min(n, 8));
      el.classList.add("stagger");
      items.push(el);
    });
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.04, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el) => io.observe(el));
  // Itens criados depois do carregamento (ex.: certificações do certs.js) entram na mesma animação
  window.revealItems = (els) => els.forEach((el, n) => {
    el.style.setProperty("--i", Math.min(n % 6, 8));
    el.classList.add("stagger");
    io.observe(el);
  });

  // Digitação do "whoami"
  const typed = document.getElementById("typed");
  const word = typed.textContent;
  typed.textContent = "";
  [...word].forEach((ch, i) => setTimeout(() => { typed.textContent += ch; }, 500 + i * 90));

  // Barra de progresso e linha do tempo acompanhando o scroll
  const bar = document.querySelector(".progress");
  const tl = document.querySelector(".timeline");
  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
    tl.style.setProperty("--draw", p.toFixed(3));
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  // Primeiro cálculo só quando o navegador estiver ocioso: no carregamento ele forçava o layout (~100 ms no celular).
  // No topo da página a barra já começa vazia, então não há diferença visível.
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 200)))(() => requestAnimationFrame(onScroll), { timeout: 1000 });

  // Holofote que segue o mouse nos cards
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}
