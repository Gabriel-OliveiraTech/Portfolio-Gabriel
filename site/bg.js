// Fundo: diagrama de arquitetura cloud "vivo".
// Componentes (EC2, RDS, ALB, Lambda, S3, ECS...) agrupados em Regiões/VPCs, ligados por
// conexões ortogonais com pacotes de dados trafegando. A camada estática é desenhada uma vez
// num canvas fora da tela; a cada quadro só os pacotes e o destaque do mouse são redesenhados.
(() => {
  const cv = document.querySelector(".arch-bg");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  const RGB = { blue: "56,189,248", orange: "245,158,11", violet: "167,139,250", green: "52,211,153", text: "148,163,184" };
  const TYPES = {
    ec2: "orange", ecs: "orange", lambda: "orange",
    rds: "violet", s3: "green",
    alb: "blue", cloud: "blue", users: "blue",
  };
  const INNER = ["ec2", "ecs", "lambda", "rds", "alb", "s3", "ec2", "rds"];
  const OUTER = ["cloud", "users", "s3"];
  const REGION = ["us-east-1", "sa-east-1", "us-west-2", "eu-west-1"];
  const VPC = ["vpc-prod", "vpc-shared", "vpc-dev", "subnet-private", "subnet-public", "ecs-cluster", "az-a", "az-b"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  let W = 0, H = 0, TH = 0, dpr = 1, layer, nodes = [], edges = [], packets = [];
  let mouse = null, lastSpawn = 0, lastFrame = 0;

  // ---------- Layout ----------
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; TH = Math.max(H, 820);
    cv.width = W * dpr; cv.height = H * dpr;

    const cell = W < 640 ? 118 : 150;
    const cols = Math.max(3, Math.floor(W / cell)), rows = Math.max(4, Math.floor(TH / cell));
    const cw = W / cols, ch = TH / rows;
    const BW = 3, BH = 2;
    nodes = []; edges = [];
    const groups = [], blocks = [];

    for (let by = 0; by + BH <= rows; by += BH) {
      const shift = (by / BH) % 2 ? 1 : 0;               // desloca blocos em linhas alternadas
      for (let bx = -shift; bx < cols; bx += BW) {
        const x0 = Math.max(0, bx), x1 = Math.min(cols, bx + BW);
        if (x1 - x0 < 2) continue;
        const cells = [];
        for (let y = by; y < by + BH; y++) for (let x = x0; x < x1; x++) cells.push([x, y]);
        cells.sort(() => Math.random() - 0.5);
        const block = { nodes: [] };
        const grouped = Math.random() < 0.62;
        const count = grouped ? 2 + Math.floor(Math.random() * 3) : (Math.random() < 0.6 ? 1 : 0);
        for (let i = 0; i < count && i < cells.length; i++) {
          const [cx, cy] = cells[i];
          const n = {
            x: Math.round((cx + 0.5) * cw + (Math.random() - 0.5) * cw * 0.25),
            y: Math.round((cy + 0.5) * ch + (Math.random() - 0.5) * ch * 0.25),
            type: grouped ? pick(INNER) : pick(OUTER), edges: [],
          };
          nodes.push(n); block.nodes.push(n);
        }
        if (grouped && block.nodes.length) {
          const region = Math.random() < 0.4;
          groups.push({ x: x0 * cw + 14, y: by * ch + 14, w: (x1 - x0) * cw - 28, h: BH * ch - 28,
            label: region ? pick(REGION) : pick(VPC), region });
          const ordered = [...block.nodes].sort((a, b) => a.x - b.x || a.y - b.y);
          for (let i = 1; i < ordered.length; i++) link(ordered[i - 1], ordered[i]);
        }
        blocks.push({ bx: x0, by, ...block });
      }
    }
    // Conexões entre blocos vizinhos (tráfego entre VPCs/regiões)
    for (const b of blocks) {
      if (!b.nodes.length) continue;
      const right = blocks.find((o) => o.by === b.by && o.bx > b.bx && o.nodes.length);
      const below = blocks.find((o) => o.by === b.by + BH && Math.abs(o.bx - b.bx) <= 2 && o.nodes.length);
      if (right && Math.random() < 0.55) link(pick(b.nodes), pick(right.nodes));
      if (below && Math.random() < 0.4) link(pick(b.nodes), pick(below.nodes));
    }
    drawLayer(groups);
    packets = [];
  }

  function link(a, b) {
    if (a === b) return;
    const mx = Math.round((a.x + b.x) / 2);
    const pts = a.y === b.y ? [a, b] : [{ x: a.x, y: a.y }, { x: mx, y: a.y }, { x: mx, y: b.y }, { x: b.x, y: b.y }];
    const segs = []; let len = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y); segs.push(l); len += l; }
    const e = { a, b, pts, segs, len };
    edges.push(e); a.edges.push(e); b.edges.push(e);
  }

  function pointAt(e, d) {
    for (let i = 0; i < e.segs.length; i++) {
      if (d <= e.segs[i] || i === e.segs.length - 1) {
        const p = e.pts[i], q = e.pts[i + 1], t = e.segs[i] ? Math.min(1, d / e.segs[i]) : 0;
        return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
      }
      d -= e.segs[i];
    }
    return e.pts[e.pts.length - 1];
  }

  // ---------- Camada estática ----------
  function drawLayer(groups) {
    layer = document.createElement("canvas");
    layer.width = W * dpr; layer.height = TH * dpr;
    const g = layer.getContext("2d");
    g.scale(dpr, dpr);
    g.font = '500 10px "JetBrains Mono", ui-monospace, monospace';

    for (const gr of groups) {
      g.setLineDash(gr.region ? [6, 6] : [3, 5]);
      g.strokeStyle = `rgba(${gr.region ? RGB.blue : RGB.violet},${gr.region ? 0.2 : 0.16})`;
      g.lineWidth = 1;
      g.beginPath(); g.roundRect(gr.x, gr.y, gr.w, gr.h, 12); g.stroke();
      g.setLineDash([]);
      g.fillStyle = `rgba(${RGB.text},.55)`;
      g.fillText(gr.label, gr.x + 12, gr.y + 18);
    }
    g.lineWidth = 1;
    for (const e of edges) { g.strokeStyle = `rgba(${RGB.blue},.13)`; path(g, e); }
    for (const n of nodes) node(g, n, 0.32);
  }

  function path(g, e) {
    g.beginPath(); g.moveTo(e.pts[0].x, e.pts[0].y);
    for (let i = 1; i < e.pts.length; i++) g.lineTo(e.pts[i].x, e.pts[i].y);
    g.stroke();
  }

  function node(g, n, alpha) {
    const c = RGB[TYPES[n.type]], s = 34;
    g.fillStyle = "#0b1120";
    g.strokeStyle = `rgba(${c},${alpha})`;
    g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(n.x - s / 2, n.y - s / 2, s, s, 8); g.fill(); g.stroke();
    icon(g, n.type, n.x, n.y, c, Math.min(1, alpha * 1.6));
  }

  function icon(g, t, x, y, c, a) {
    g.save();
    g.strokeStyle = g.fillStyle = `rgba(${c},${a})`;
    g.lineWidth = 1.4; g.lineCap = g.lineJoin = "round";
    g.beginPath();
    switch (t) {
      case "ec2": // chip
        g.rect(x - 6, y - 6, 12, 12);
        for (const d of [-3, 3]) { g.moveTo(x + d, y - 9); g.lineTo(x + d, y - 6); g.moveTo(x + d, y + 6); g.lineTo(x + d, y + 9);
          g.moveTo(x - 9, y + d); g.lineTo(x - 6, y + d); g.moveTo(x + 6, y + d); g.lineTo(x + 9, y + d); }
        break;
      case "ecs": // containers
        g.rect(x - 8, y - 8, 7, 7); g.rect(x + 1, y - 8, 7, 7); g.rect(x - 8, y + 1, 7, 7); g.rect(x + 1, y + 1, 7, 7);
        break;
      case "lambda":
        g.font = '700 16px "JetBrains Mono", monospace'; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("λ", x, y + 1);
        break;
      case "rds": // cilindro
        g.ellipse(x, y - 6, 8, 3, 0, 0, Math.PI * 2);
        g.moveTo(x - 8, y - 6); g.lineTo(x - 8, y + 6); g.ellipse(x, y + 6, 8, 3, 0, Math.PI, 0, true); g.lineTo(x + 8, y - 6);
        g.moveTo(x - 8, y); g.ellipse(x, y, 8, 3, 0, Math.PI, 0, true);
        break;
      case "s3": // bucket
        g.ellipse(x, y - 6, 8, 2.6, 0, 0, Math.PI * 2);
        g.moveTo(x - 8, y - 6); g.lineTo(x - 5.5, y + 8); g.lineTo(x + 5.5, y + 8); g.lineTo(x + 8, y - 6);
        break;
      case "alb": // balanceador: entrada única distribuída para 3 destinos
        g.moveTo(x - 9, y); g.lineTo(x - 3, y);
        g.moveTo(x - 3, y); g.lineTo(x + 4, y - 6); g.moveTo(x - 3, y); g.lineTo(x + 4, y); g.moveTo(x - 3, y); g.lineTo(x + 4, y + 6);
        g.stroke(); g.beginPath();
        for (const d of [-6, 0, 6]) { g.moveTo(x + 8.5, y + d); g.arc(x + 6.5, y + d, 2, 0, Math.PI * 2); }
        g.moveTo(x - 1.5, y); g.arc(x - 3.5, y, 2, 0, Math.PI * 2);
        g.fill();
        break;
      case "cloud":
        g.moveTo(x - 7, y + 5); g.arc(x - 6, y + 1, 4, Math.PI * 0.5, Math.PI * 1.5); g.arc(x, y - 3, 5, Math.PI, 0);
        g.arc(x + 6, y + 1, 4, Math.PI * 1.5, Math.PI * 0.5); g.closePath();
        break;
      case "users":
        g.arc(x, y - 4, 3.5, 0, Math.PI * 2); g.moveTo(x - 7, y + 8); g.quadraticCurveTo(x - 7, y + 1, x, y + 1); g.quadraticCurveTo(x + 7, y + 1, x + 7, y + 8);
        break;
    }
    if (t !== "lambda" && t !== "alb") g.stroke();
    g.restore();
  }

  // ---------- Quadro ----------
  function frame(now) {
    if (!reduce) requestAnimationFrame(frame);
    if (now - lastFrame < 32) return;                       // ~30 fps é suficiente para o fundo
    const dt = Math.min(64, now - lastFrame || 16); lastFrame = now;

    const off = reduce ? 0 : -((scrollY * 0.12) % TH);      // parallax suave
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(layer, 0, off, W, TH);
    if (off + TH < H) ctx.drawImage(layer, 0, off + TH, W, TH);

    // Destaque dos componentes perto do mouse
    let hot = [];
    if (mouse) {
      const my = ((mouse.y - off) % TH + TH) % TH;
      hot = nodes.filter((n) => Math.hypot(n.x - mouse.x, n.y - my) < 170);
    }
    for (const copy of [off, off + TH]) {
      if (copy > H || copy + TH < 0) continue;
      ctx.save(); ctx.translate(0, copy);
      for (const n of hot) {
        ctx.strokeStyle = `rgba(${RGB.orange},.45)`; ctx.lineWidth = 1.2;
        n.edges.forEach((e) => path(ctx, e));
      }
      for (const n of hot) node(ctx, n, 0.85);
      for (const p of packets) {
        const q = pointAt(p.e, p.d);
        ctx.fillStyle = `rgba(${p.c},.16)`; ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(${p.c},.95)`; ctx.beginPath(); ctx.arc(q.x, q.y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (reduce) return;
    // Tráfego: novos pacotes de tempos em tempos, mais nas conexões em destaque
    if (now - lastSpawn > 220 && edges.length) {
      lastSpawn = now;
      const pool = hot.length && Math.random() < 0.6 ? hot.flatMap((n) => n.edges) : edges;
      if (pool.length && packets.length < 40) {
        const e = pick(pool);
        packets.push({ e, d: 0, v: 0.05 + Math.random() * 0.05, c: Math.random() < 0.35 ? RGB.orange : RGB.blue });
      }
    }
    packets = packets.filter((p) => (p.d += p.v * dt) < p.e.len);
  }

  // ---------- Eventos ----------
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // no celular a barra de endereço muda a altura ao rolar: só recria se a mudança for real
      if (innerWidth !== W || Math.abs(innerHeight - H) > 160) { build(); if (reduce) frame(performance.now()); }
    }, 200);
  });
  if (fine) {
    addEventListener("pointermove", (e) => { mouse = { x: e.clientX, y: e.clientY }; if (reduce) frame(performance.now() + 64); }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse = null; });
  }

  const start = () => { build(); requestAnimationFrame(frame); cv.classList.add("ready"); };
  // Espera a fonte mono para os rótulos (sem bloquear a página)
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 600 }) : setTimeout(start, 100)));
})();
