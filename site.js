/* Mammon site script: shared by every page; each part runs only where its section exists. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !!G && !reduce;
  if (G) G.registerPlugin(...[ST, window.SplitText].filter(Boolean));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const fmt = (n, d = 2) => n.toLocaleString(window.MAMMON_LOCALE || "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", () => ST && ST.update());
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  const goTo = (hash) => {
    const el = hash === "#top" ? document.body : $(hash);
    if (!el) return;
    if (lenis) lenis.scrollTo(hash === "#top" ? 0 : el, { offset: -70, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    e.preventDefault(); closeMenu(); goTo(a.getAttribute("href"));
  });

  /* ---------- forge, then the opening sequence ---------- */
  const forge = $("#forge");
  let introStarted = false;
  function finishForge() {
    if (!forge) return intro();
    if (forge.classList.contains("done")) return;
    forge.classList.add("done"); store.set("mammon-forged", "1");
    intro();
  }
  if (!forge) requestAnimationFrame(intro);
  else if (reduce || store.get("mammon-forged") === "1") { forge.classList.add("done"); requestAnimationFrame(intro); }
  else { $("#forgeSkip").onclick = finishForge; setTimeout(finishForge, 2750); }

  function intro() {
    if (introStarted) return; introStarted = true;
    if (!motion || !$(".hero-word")) return;
    const word = $(".hero-word .sheen");
    word.innerHTML = [...word.textContent].map((c) => `<span class="char">${c}</span>`).join("");
    const tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero-word .char", { yPercent: 115, rotate: 6, opacity: 0, duration: 1.3, stagger: 0.06 })
      .from(".hero-copy .label", { y: 16, opacity: 0, duration: 0.8 }, 0.35);
    if (window.SplitText) {
      const sp = new SplitText("#heroTitle", { type: "lines", mask: "lines" });
      tl.from(sp.lines, { yPercent: 105, duration: 1.1, stagger: 0.09 }, 0.45);
    } else tl.from("#heroTitle", { y: 30, opacity: 0, duration: 1 }, 0.45);
    tl.from(".hero-copy .lede, .hero-ctas, .hero-fine", { y: 24, opacity: 0, filter: "blur(6px)", duration: 1, stagger: 0.08 }, 0.65)
      .from(".court-live", { clipPath: "inset(0 0 100% 0 round 14px)", y: 40, duration: 1.3, ease: "expo.inOut" }, 0.5)
      .from(".nav .wrap > *", { y: -14, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.3);
  }

  /* ---------- navigation ---------- */
  const nav = $("#nav"), prog = $(".nav-progress");
  let lastY = 0, menuOpen = false;       // declared before the first onScroll: a page opened already scrolled (#anchor) calls it at once
  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("is-solid", y > 30);
    nav.classList.toggle("is-hidden", y > 700 && y > lastY + 4 && !menuOpen);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const pill = $(".nav-pill"), links = $$(".nav-links a");
  function markPage() {
    const on = links.find((a) => a.getAttribute("aria-current") === "page");
    if (on && pill) { pill.style.opacity = 1; pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft}px)`; }
  }
  markPage(); addEventListener("resize", markPage); document.fonts && document.fonts.ready.then(markPage);

  /* mobile menu */
  const menuBtn = $(".menu-btn"), sheet = $("#sheetMenu");
  function openMenu() { menuOpen = true; sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false"); menuBtn.setAttribute("aria-expanded", "true"); menuBtn.setAttribute("aria-label", "Close menu"); lenis && lenis.stop(); $$("a", sheet).forEach((a, i) => (a.style.transitionDelay = `${0.12 + i * 0.05}s`)); }
  function closeMenu() { if (!menuOpen) return; menuOpen = false; sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Open menu"); lenis && lenis.start(); $$("a", sheet).forEach((a) => (a.style.transitionDelay = "0s")); }
  menuBtn.onclick = () => (menuOpen ? closeMenu() : openMenu());
  addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); closeDialog(); } });

  /* ---------- cursor + magnetic + spotlights ---------- */
  if (fine && !reduce) {
    const ring = $(".cursor"), dot = $(".cursor-dot");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("pointermove", (e) => { if (!ring.classList.contains("on")) { ring.classList.add("on"); dot.classList.add("on"); rx = e.clientX; ry = e.clientY; } mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; });
    (function follow() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); })();
    document.addEventListener("pointerover", (e) => ring.classList.toggle("is-hover", !!e.target.closest("a, button, [data-tilt], .tab, .qa button")));
    $$("[data-magnetic]").forEach((el) => {
      const inner = $(".magnet", el) || el;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
        const dx = (x - r.width / 2) / r.width, dy = (y - r.height / 2) / r.height;
        el.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`; inner.style.transform = `translate(${dx * 6}px, ${dy * 5}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; inner.style.transform = ""; });
      inner.style.transition = el.style.transition = "transform .45s cubic-bezier(.16,1,.3,1), border-color .35s, color .35s, box-shadow .35s";
    });
  }
  $$("[data-spot], [data-tilt]").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
    if (el.hasAttribute("data-tilt") && fine && !reduce) {
      const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${dx * 6}deg) rotateX(${-dy * 6}deg)`;
    }
  }));
  $$("[data-tilt]").forEach((el) => el.addEventListener("pointerleave", () => { el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; el.style.transform = ""; setTimeout(() => (el.style.transition = ""), 600); }));

  /* ---------- hero: the sigil burning behind the name ---------- */
  (function sigil() {
    if (!$("#heroCanvas") || typeof SIGIL_EDGE === "undefined") return;
    const cv = $("#heroCanvas"), ctx = cv.getContext("2d"), hero = $(".hero");
    let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), small = false;
    const pts = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function build() {
      pts.length = 0; seed = 7;
      const step = small ? 2 : 1;
      SIGIL_EDGE.forEach(([x, y], i) => { if (i % step) return; const gold = rnd() < 0.09; pts.push({ x: x / 1000, y: y / 1000, z: (rnd() - 0.5) * 0.03, c: gold ? [255, 214, 140] : [220 + rnd() * 35, 40 + rnd() * 70, 25 + rnd() * 20], s: 1.1 + rnd() * 1.1, ph: rnd() * 6.28 }); });
      SIGIL_FILL.forEach(([x, y], i) => { if (i % step) return; pts.push({ x: x / 1000, y: y / 1000, z: (rnd() - 0.5) * 0.05, c: [196 + rnd() * 40, 30 + rnd() * 40, 30], s: 0.8 + rnd() * 0.6, ph: rnd() * 6.28 }); });
    }
    let slot = { cy: 0, r: 0 };
    function measure() { const wr = $(".hero-word .sheen").getBoundingClientRect(), hr = hero.getBoundingClientRect(), top = wr.top - hr.top, navH = 76, space = Math.max(120, top - navH - 12); slot = { cx: wr.left - hr.left + wr.width / 2, cy: navH + space / 2, r: Math.min(W * 0.3, space / 2 / 1.36) };
      const sr = $(".sigil-slot").getBoundingClientRect();
      if (sr.width) slot.desk = { cx: sr.left - hr.left + sr.width / 2, cy: sr.top - hr.top + sr.height / 2, r: sr.width / 2 / 1.34 }; }
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); measure(); const s = W <= 900; if (s !== small || !pts.length) { small = s; build(); } }
    size(); addEventListener("resize", size); document.fonts && document.fonts.ready.then(size);
    let px = 0, py = 0, tx = 0, ty = 0, fade = 0;
    addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    let visible = true; new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hero);
    const t0 = performance.now();
    function frame(now) {
      const t = (now - t0) / 1000;
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      fade = Math.min(1, Math.max(0, window.scrollY / (H * 0.9)));
      ctx.clearRect(0, 0, W, H);
      const d = slot.desk || { cx: W * 0.7, cy: H * 0.5, r: Math.min(W * 0.23, H * 0.31) };
      const cx = small ? slot.cx : d.cx, cy = small ? slot.cy : d.cy;
      const R = (small ? slot.r : d.r) * (1 + fade * 0.25);
      ctx.globalAlpha = 1 - fade * 0.85;
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      core.addColorStop(0, "rgba(255,110,50,.2)"); core.addColorStop(0.6, "rgba(196,30,42,.07)"); core.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = core; ctx.fillRect(0, 0, W, H);
      const ay = Math.sin(t * 0.3) * 0.32 + px * 0.6, ax = Math.sin(t * 0.23) * 0.1 - py * 0.4;
      const cY = Math.cos(ay), sY = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
      const proj = (x, y, z) => { const X = x * cY + z * sY, Z = -x * sY + z * cY, Y = y * cX - Z * sX, Z2 = y * sX + Z * cX, f = 3.2 / (3.2 + Z2); return [cx + X * R * f, cy - Y * R * f, f]; };
      ctx.globalCompositeOperation = "lighter";
      for (const [rr, a] of [[1.13, 0.45], [1.27, 0.18]]) {
        ctx.strokeStyle = `rgba(233,180,76,${a})`; ctx.lineWidth = 1; ctx.beginPath();
        for (let k = 0; k <= 120; k++) { const th = (k / 120) * Math.PI * 2, [X, Y] = proj(Math.cos(th) * rr, Math.sin(th) * rr, 0); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
        ctx.stroke();
      }
      for (const p of pts) {
        const [X, Y, f] = proj(p.x, p.y, p.z), r = Math.hypot(p.x, p.y);
        const wave = Math.max(0, Math.sin(r * 9 - t * 2.2)) ** 14;
        const a = (0.5 + 0.3 * Math.sin(t * 2 + p.ph) + wave * 0.9) * f;
        ctx.fillStyle = `rgba(${p.c[0] | 0},${(p.c[1] + wave * 120) | 0},${(p.c[2] + wave * 60) | 0},${Math.min(1, a)})`;
        const s = p.s * (1 + wave * 1.4) * f; ctx.fillRect(X - s / 2, Y - s / 2, s, s);
      }
      for (let k = 0; k < 3; k++) {
        const th = t * 0.6 + k * 2.1, [ox, oy] = proj(Math.cos(th) * 1.27, Math.sin(th) * 1.27, 0);
        const rg = ctx.createRadialGradient(ox, oy, 0, ox, oy, 16); rg.addColorStop(0, "rgba(255,220,140,.9)"); rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(ox, oy, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    }
    if (reduce) { frame(performance.now()); return; }
    (function loop(now) { requestAnimationFrame(loop); if (visible && !document.hidden) frame(now); })(performance.now());
  })();

  /* ---------- hero: the court at work (simulated training account, labelled as such) ---------- */
  (function court() {
    const tape = $("#tape");
    if (!tape) return;
    const pxEl = $("#btcPx"), chEl = $("#btcChg"), pnlEl = $("#pnl"), eqEl = $("#acctEq"), pctEl = $("#acctPct"), panel = $(".court-live");
    const START = 1000;
    let price = 86621.08, open = 84806.2, pnl = 38.6, hist = [];
    for (let i = 0; i < 60; i++) hist.push(price - (60 - i) * 22 + Math.sin(i / 3) * 120);
    const who = [["Vassago", "reads BTC", "momentum up", "gold"], ["Stolas", "votes", "BUY 71%", "gain"], ["Marchosias", "checks risk", "16/16 pass", "gain"],
      ["Belial", "places order", "SOL buy", "gold"], ["Furcas", "closes trade", "+$4.12", "gain", 4.12], ["Orobas", "reads ETH", "breakout", "gold"],
      ["Haagenti", "books result", "+$2.30", "gain", 2.3], ["Bune", "votes", "BUY 64%", "gain"], ["Vepar", "closes trade", "+$6.85", "gain", 6.85],
      ["Marchosias", "vetoes", "stop too wide", "ash"], ["Zepar", "closes trade", "+$3.40", "gain", 3.4], ["Focalor", "reads JUP", "volume rising", "gold"]];
    const colors = { gold: "var(--gold)", gain: "var(--gain)", ash: "var(--ash)" };
    let k = 0;
    const money = (v) => "US$ " + fmt(v);
    function show() {
      pnlEl.textContent = "+$" + fmt(pnl);
      eqEl.textContent = money(START + pnl);
      pctEl.textContent = "+" + fmt((pnl / START) * 100) + "%";
    }
    function burst(v) {
      if (reduce || !panel) return;
      const b = document.createElement("span");
      b.className = "coin-pop"; b.textContent = "+$" + fmt(v);
      b.style.left = 40 + Math.random() * 45 + "%"; b.style.top = "86px";
      panel.appendChild(b); setTimeout(() => b.remove(), 1700);
      eqEl.classList.remove("pop"); void eqEl.offsetWidth; eqEl.classList.add("pop");
    }
    function line(item, animate) {
      const [name, verb, val, tone, won] = item, d = new Date();
      const li = document.createElement("li");
      li.innerHTML = `<span class="t">${d.toTimeString().slice(0, 8)}</span><span><b>${name}</b> ${verb}</span><span class="v" style="color:${colors[tone]}">${val}</span>`;
      tape.prepend(li);
      while (tape.children.length > 9) tape.lastChild.remove();
      if (animate && motion) G.from(li, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: 0.6, ease: "expo.out" });
      if (animate && won) { pnl += won; show(); burst(won); }
    }
    for (let i = 0; i < 6; i++) line(who[(k++) % who.length], false);
    const area = $("#spkArea"), lineP = $("#spkLine");
    function spark() {
      const lo = Math.min(...hist), hi = Math.max(...hist), sx = 300 / (hist.length - 1), sy = (v) => 50 - ((v - lo) / (hi - lo || 1)) * 44;
      const d = hist.map((v, i) => `${i ? "L" : "M"}${(i * sx).toFixed(1)},${sy(v).toFixed(1)}`).join("");
      lineP.setAttribute("d", d); area.setAttribute("d", d + "L300,54L0,54Z");
    }
    function tick() {
      price += (Math.random() - 0.4) * 22; hist.push(price); hist.shift();
      pxEl.textContent = fmt(price);
      const ch = ((price - open) / open) * 100; chEl.textContent = (ch >= 0 ? "+" : "") + ch.toFixed(2) + "%"; chEl.className = "chg mono " + (ch >= 0 ? "gain" : "loss");
      pnl = Math.max(pnl + (Math.random() - 0.3) * 0.5, 1); show();
      spark();
    }
    spark(); tick();
    if (!reduce) { setInterval(tick, 1100); setInterval(() => line(who[(k++) % who.length], true), 1900); }
  })();

  /* ---------- numbers that count ---------- */
  $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count, suf = el.dataset.suffix || "";
    const set = (v) => (el.innerHTML = Math.round(v) + (suf ? `<small>${suf}</small>` : ""));
    if (!motion || !ST) return set(to);
    set(0);
    const o = { v: 0 };
    ST.create({ trigger: el, start: "top 88%", once: true, onEnter: () => G.to(o, { v: to, duration: to ? 1.6 : 0.4, ease: "expo.out", onUpdate: () => set(o.v) }) });
  });

  /* ---------- anatomy of a trade ---------- */
  const anat = !$("#anatSvg") ? null : (function buildAnatomy() {
    const svg = $("#anatSvg"), NS = "http://www.w3.org/2000/svg";
    const M = innerWidth <= 900;     // phones: a tall plate with large labels
    if (M) { svg.setAttribute("viewBox", "0 0 640 900"); svg.classList.add("tall"); $("#stage").classList.add("tall"); }
    const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
    let s = 42; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const N = 44, ENTRY_AT = 29, c = [];
    let p = 85150;
    for (let i = 0; i < N; i++) {
      const o = p;
      let cl;
      if (i <= ENTRY_AT) cl = o + (r() - 0.47) * 230 + (i > 22 ? 40 : 0);
      else cl = o + (r() - 0.22) * 260;
      const hi = Math.max(o, cl) + r() * 110, lo = Math.min(o, cl) - r() * 110;
      c.push({ o, cl, hi, lo }); p = cl;
    }
    const entry = c[ENTRY_AT].cl, stop = Math.round(entry * 0.982), target = Math.round(entry * 1.036);
    // the last candles reach the target
    for (let i = ENTRY_AT + 1; i < N; i++) {
      const k = (i - ENTRY_AT) / (N - 1 - ENTRY_AT), want = entry + (target - entry) * Math.pow(k, 1.15) + (r() - 0.5) * 120;
      const o = c[i - 1].cl, cl = i === N - 1 ? target + 40 : want;
      c[i] = { o, cl, hi: Math.max(o, cl) + r() * 90, lo: Math.min(o, cl) - r() * 90 };
    }
    const lo = Math.min(stop, ...c.map((x) => x.lo)) - 150, hi = Math.max(target, ...c.map((x) => x.hi)) + 150;
    const X0 = M ? 92 : 56, X1 = M ? 620 : 600, Y0 = M ? 70 : 56, Y1 = M ? 400 : 280, cw = (X1 - X0) / N;
    const y = (v) => Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0), x = (i) => X0 + i * cw + cw / 2;
    for (let k = 0; k <= 4; k++) { const v = lo + ((hi - lo) * k) / 4; el("line", { x1: X0, x2: X1, y1: y(v), y2: y(v), class: "gridl" }); const t = el("text", { x: X0 - 8, y: y(v) + 3, "text-anchor": "end", class: "ax" }); t.textContent = Math.round(v).toLocaleString(window.MAMMON_LOCALE || "en-US"); }
    const defs = el("defs", {}), clip = el("clipPath", { id: "reveal" }, defs), clipR = el("rect", { x: X0, y: 0, width: 0, height: 440 }, clip);
    const cg = el("g", { "clip-path": "url(#reveal)" });
    c.forEach((k, i) => { const up = k.cl >= k.o, cls = "cdl " + (up ? "up" : "dn"); el("line", { x1: x(i), x2: x(i), y1: y(k.hi), y2: y(k.lo), class: cls, "stroke-width": 1 }, cg); el("rect", { x: x(i) - cw * 0.32, y: y(Math.max(k.o, k.cl)), width: cw * 0.64, height: Math.max(1.5, Math.abs(y(k.o) - y(k.cl))), class: cls }, cg); });
    // seers' reads on the chart
    const reads = el("g", { opacity: 0 });
    (M ? [[11, "volume"], [20, "momentum"], [28, "average"]] : [[12, "volume rising"], [21, "momentum turns up"], [27, "holds the average"]]).forEach(([i, txt]) => {
      el("circle", { cx: x(i), cy: y(c[i].hi) - 12, r: 3.5, fill: "#ffd98a" }, reads);
      const t = el("text", { x: x(i), y: y(c[i].hi) - 22, "text-anchor": "middle", class: "mk-label", fill: "#ffd98a" }, reads); t.textContent = txt;
    });
    // entry / stop / target
    const levels = el("g", {});
    const lvl = (v, cls, label, color) => { const l = el("line", { x1: x(ENTRY_AT), x2: X1, y1: y(v), y2: y(v), class: cls, "stroke-width": 1.2, "stroke-dasharray": "5 4", "pathLength": 1 }, levels); const t = el("text", { x: X1 - 2, y: y(v) - 6, "text-anchor": "end", class: "mk-label", fill: color, opacity: 0 }, levels); t.textContent = `${label} ${Math.round(v).toLocaleString(window.MAMMON_LOCALE || "en-US")}`; return [l, t]; };
    const L = [lvl(target, "mk-target", "target", "#41d98a"), lvl(entry, "mk-entry", "entry", "#e9b44c"), lvl(stop, "mk-stop", "stop", "#ff4752")];
    const entryDot = el("circle", { cx: x(ENTRY_AT), cy: y(entry), r: 0, fill: "#e9b44c" });
    // bottom strip: votes, checks, order
    const strip = el("g", { transform: M ? "translate(0,440)" : "translate(0,312)" });
    el("line", { x1: 24, x2: 616, y1: 0, y2: 0, class: "gridl" }, strip);
    const lab = (tx, ty, txt) => { const t = el("text", { x: tx, y: ty, class: "ax" }, strip); t.textContent = txt; return t; };
    if (M) { lab(24, 26, "WAR ROOM VOTE"); lab(24, 236, "RISK DESK"); lab(24, 346, "ORDER"); } else { lab(24, 22, "WAR ROOM VOTE"); lab(256, 22, "RISK DESK"); lab(444, 22, "ORDER"); }
    const voters = [["Vassago", 1], ["Stolas", 1], ["Orobas", 1], ["Bune", 1], ["Amon", 0], ["Sitri", -1]];
    const bars = voters.map(([n, v], i) => {
      const g = el("g", { class: "vote-row", transform: M ? `translate(24,${48 + i * 28})` : `translate(24,${36 + i * 14})` }, strip);
      const t = el("text", { x: 0, y: 8 }, g); t.textContent = n;
      el("rect", { x: M ? 130 : 62, y: M ? -2 : 1, width: M ? 330 : 130, height: M ? 16 : 8, rx: 3, fill: "rgba(239,230,211,.06)" }, g);
      const b = el("rect", { x: M ? 130 : 62, y: M ? -2 : 1, width: 0, height: M ? 16 : 8, rx: 3, fill: v > 0 ? "#41d98a" : v < 0 ? "#ff4752" : "#9b9081" }, g);
      const tag = el("text", { x: M ? 480 : 200, y: M ? 12 : 8, fill: v > 0 ? "#41d98a" : v < 0 ? "#ff4752" : "#9b9081", opacity: 0 }, g); tag.textContent = v > 0 ? "BUY" : v < 0 ? "SELL" : "WAIT";
      return [b, tag, (v > 0 ? 130 : v < 0 ? 70 : 40) * (M ? 2.54 : 1)];
    });
    const checks = [];
    for (let i = 0; i < 16; i++) { const cxp = M ? 24 + (i % 8) * 40 : 256 + (i % 8) * 20, cyp = M ? 252 + Math.floor(i / 8) * 40 : 36 + Math.floor(i / 8) * 20; checks.push(el("rect", { x: cxp, y: cyp, width: M ? 30 : 14, height: M ? 30 : 14, rx: 3, class: "check" }, strip)); }
    const riskTxt = el("text", { x: M ? 360 : 256, y: M ? 296 : 96, class: "stamp", fill: "#9b9081" }, strip); riskTxt.textContent = "0 / 16 passed";
    const stamp = el("g", { opacity: 0 }, strip);
    const s1 = el("text", { x: M ? 24 : 444, y: M ? 382 : 48, class: "stamp", fill: "#ffd98a" }, stamp); s1.textContent = "BUY 0.0060 BTC";
    const s2 = el("text", { x: M ? 24 : 444, y: M ? 410 : 66, class: "ax" }, stamp); s2.textContent = `entry ${Math.round(entry).toLocaleString(window.MAMMON_LOCALE || "en-US")}`;
    const s3 = el("text", { x: M ? 300 : 444, y: M ? 410 : 80, class: "ax" }, stamp); s3.textContent = "stop held on Binance";
    const result = el("g", { opacity: 0 }, strip);
    const r1 = el("text", { x: M ? 24 : 444, y: M ? 446 : 100, class: "stamp", fill: "#41d98a" }, result); r1.textContent = `TARGET HIT +$${fmt(0.006 * (target - entry))}`;
    const hitRing = el("circle", { cx: x(N - 1), cy: y(target), r: 0, fill: "none", stroke: "#41d98a", "stroke-width": 1.5 });
    return { clipR, X0, cw, ENTRY_AT, N, reads, L, entryDot, bars, checks, riskTxt, stamp, result, hitRing };
  })();

  function anatomyFinal() {
    const a = anat;
    a.clipR.setAttribute("width", 640); a.reads.setAttribute("opacity", 1);
    a.L.forEach(([l, t]) => { l.style.strokeDashoffset = 0; t.setAttribute("opacity", 1); });
    a.entryDot.setAttribute("r", 4.5);
    a.bars.forEach(([b, tag, w]) => { b.setAttribute("width", w); tag.setAttribute("opacity", 1); });
    a.checks.forEach((c) => c.setAttribute("fill", "#e9b44c")); a.riskTxt.textContent = "16 / 16 passed"; a.riskTxt.setAttribute("fill", "#41d98a");
    a.stamp.setAttribute("opacity", 1); a.result.setAttribute("opacity", 1); a.hitRing.setAttribute("r", 9);
    $$(".step").forEach((s) => s.classList.add("is-on"));
  }

  if (!anat) { /* not on this page */ }
  else if (!motion || !ST) anatomyFinal();
  else {
    const a = anat, steps = $$(".step");
    a.L.forEach(([l]) => { l.style.strokeDasharray = "1"; l.style.strokeDashoffset = "1"; });
    const tl = G.timeline({ defaults: { ease: "none" } });
    const w = (i) => (i * a.cw).toFixed(1);
    tl.to(a.clipR, { attr: { width: w(a.ENTRY_AT + 1) }, duration: 1 }, 0).to(a.reads, { attr: { opacity: 1 }, duration: 0.3 }, 0.6);
    a.bars.forEach(([b, tag, wd], i) => { tl.to(b, { attr: { width: wd }, duration: 0.35, ease: "power2.out" }, 1 + i * 0.1).to(tag, { attr: { opacity: 1 }, duration: 0.1 }, 1.3 + i * 0.1); });
    a.checks.forEach((c, i) => tl.to(c, { attr: { fill: "#e9b44c" }, duration: 0.05, onUpdate() {} }, 2 + i * 0.055));
    const riskObj = { n: 0 };
    tl.to(riskObj, { n: 16, duration: 0.9, onUpdate: () => { a.riskTxt.textContent = `${Math.round(riskObj.n)} / 16 passed`; a.riskTxt.setAttribute("fill", riskObj.n > 15.5 ? "#41d98a" : "#9b9081"); } }, 2);
    tl.to(a.entryDot, { attr: { r: 4.5 }, duration: 0.2, ease: "back.out(3)" }, 3);
    a.L.forEach(([l, t], i) => { tl.to(l, { strokeDashoffset: 0, duration: 0.5 }, 3.05 + i * 0.1).to(t, { attr: { opacity: 1 }, duration: 0.2 }, 3.4 + i * 0.1); });
    tl.to(a.stamp, { attr: { opacity: 1 }, duration: 0.2 }, 3.3);
    tl.to(a.clipR, { attr: { width: w(a.N) }, duration: 0.8 }, 4).to(a.hitRing, { attr: { r: 9 }, duration: 0.2, ease: "back.out(3)" }, 4.75).to(a.result, { attr: { opacity: 1 }, duration: 0.2 }, 4.8);
    tl.to({}, { duration: 0.25 });
    const setStep = (p) => { const i = Math.min(4, Math.floor(p * 5.2)); steps.forEach((s, k) => s.classList.toggle("is-on", k <= i)); steps.forEach((s, k) => G.set($(".bar", s), { scaleX: k < i ? 1 : k === i ? (p * 5.2 - i) : 0 })); };
    { const mm = G.matchMedia(); mm.add("(min-width: 901px)", () => { ST.create({ trigger: "#anat", start: "top top", end: "+=2600", pin: true, scrub: 0.8, animation: tl, onUpdate: (st) => setStep(st.progress) }); }); mm.add("(max-width: 900px)", () => { ST.create({ trigger: "#stage", start: "top 75%", end: "bottom 25%", scrub: 0.8, animation: tl }); steps.forEach((s) => s.classList.add("is-on")); }); }
  }

  /* ---------- headings that rise line by line ---------- */
  if (motion && ST && window.SplitText) {
    $$("[data-split]").forEach((h) => {
      const sp = new SplitText(h, { type: "lines", mask: "lines" });
      G.from(sp.lines, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
    });
    $$(".sec-head .lede, .sec-head .label").forEach((el) => G.from(el, { y: 20, opacity: 0, filter: "blur(6px)", duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
    ST.batch(".terms > div, .rite, .platform, .plan, .qa, .fact, .risk-grid > div, .signin-steps li, .update-flow li", { start: "top 90%", once: true, onEnter: (b) => G.from(b, { y: 34, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }) });
  }

  /* ---------- the court slides sideways ---------- */
  if (motion && ST) {
    if ($("#courtTrack")) G.matchMedia().add("(min-width: 901px)", () => {
      const track = $("#courtTrack");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
      G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#court", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
    });
  }

  /* ---------- the app window grows into view; tabs switch footage ---------- */

  // the shop: pick an office, see it
  const officeBtns = $$(".office-list button"), officeImg = $("#officeImg");
  officeBtns.forEach((btn) => btn.addEventListener("click", () => {
    officeBtns.forEach((o) => o.setAttribute("aria-pressed", String(o === btn)));
    const src = `media/office-${btn.dataset.office}.jpg`;
    if (officeImg.getAttribute("src") === src) return;
    officeImg.classList.add("is-fading");
    const next = new Image();
    next.onload = () => { officeImg.src = src; officeImg.alt = `${btn.dataset.name}: the penthouse office seen from above`; $("#officeName").textContent = btn.dataset.name; $("#officeDesc").textContent = btn.dataset.desc; requestAnimationFrame(() => officeImg.classList.remove("is-fading")); };
    next.src = src;
  }));

  const screen = $("#screen");
  if (screen) {
  const vids = $$("video", screen), tabs = $$(".tab"), cap = $("#caption"), url = $("#screenUrl");
  if (motion && ST) G.fromTo(screen, { scale: 0.86, borderRadius: 28, y: 40 }, { scale: 1, borderRadius: 18, y: 0, ease: "none", scrollTrigger: { trigger: screen, start: "top 95%", end: "top 35%", scrub: 0.6 } });
  let screenVisible = false;
  new IntersectionObserver((e) => { screenVisible = e[0].isIntersecting; const on = vids.find((v) => v.classList.contains("is-on")); if (on) { if (screenVisible && !reduce) on.play().catch(() => {}); else on.pause(); } }, { threshold: 0.25 }).observe(screen);
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.setAttribute("aria-selected", x === t ? "true" : "false"));
    vids.forEach((v) => { const on = v.dataset.key === t.dataset.key; if (on) { v.preload = "auto"; v.style.zIndex = 2; v.classList.remove("is-on"); void v.offsetWidth; v.classList.add("is-on"); if (screenVisible && !reduce) v.play().catch(() => {}); } else { v.style.zIndex = 1; setTimeout(() => { if (!v.classList.contains("is-on")) v.pause(); }, 900); } });
    setTimeout(() => vids.forEach((v) => { if (v.dataset.key !== t.dataset.key) v.classList.remove("is-on"); }), 900);
    url.innerHTML = t.dataset.url; cap.textContent = t.dataset.cap;
    setTimeout(() => window.MAMMON_MEDIA_NOTE && window.MAMMON_MEDIA_NOTE(), 950);
    if (motion) G.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 });
  }));
  $(".tabs").addEventListener("keydown", (e) => { if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return; const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"); const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); n.click(); });

  }

  /* ---------- the covenant lights up word by word; the coin turns ---------- */
  // the coin gets a gold edge with real thickness, so it never vanishes when it turns side-on
  (function rim() { const coin = $("#coin"); if (!coin) return; const back = $(".back", coin); for (let i = 0; i < 12; i++) { const r = document.createElement("i"); r.className = "rim"; r.style.transform = `translateZ(${(i - 5.5) * 1.6}px)`; coin.insertBefore(r, back); } $$(".face", coin).forEach((f, i) => (f.style.transform = (i ? "rotateY(180deg) " : "") + "translateZ(10px)")); })();
  const vow = $("#vow");
  if (vow) {
  const golden = new Set(["never", "one", "tap.", "nunca", "toque."]);
  vow.innerHTML = vow.textContent.split(" ").map((w) => `<span class="w${golden.has(w.toLowerCase()) ? " gold" : ""}">${w}</span>`).join(" ");
  const words = $$(".w", vow);
  if (motion && ST) {
    ST.create({ trigger: vow, start: "top 80%", end: "bottom 45%", scrub: true, onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => w.classList.toggle("lit", i < n)); } });
    G.fromTo("#coin", { rotateY: -30, rotateX: 8 }, { rotateY: 330, rotateX: -6, ease: "none", scrollTrigger: { trigger: "#safety", start: "top bottom", end: "bottom top", scrub: 1 } });
    G.to("#coin", { y: -14, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
  } else words.forEach((w) => w.classList.add("lit"));
  }

  /* ---------- how it works: the steps light up in order; the Solana path runs only while visible ---------- */
  const flowItems = $$("#flow li");
  if (reduce || !("IntersectionObserver" in window)) flowItems.forEach((li) => li.classList.add("on"));
  else if ($("#flow")) new IntersectionObserver((es, o) => es.forEach((e) => { if (!e.isIntersecting) return; flowItems.forEach((li, i) => setTimeout(() => li.classList.add("on"), i * 140)); o.disconnect(); }), { threshold: 0.2 }).observe($("#flow"));
  const pipe = $("#pipe");
  if (pipe) {
    const svg = $("svg", pipe);
    if (reduce) svg.pauseAnimations && svg.pauseAnimations();
    else new IntersectionObserver((es) => es.forEach((e) => { pipe.classList.toggle("run", e.isIntersecting); if (svg.pauseAnimations) e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations(); }), { threshold: 0.15 }).observe(pipe);
  }
  if (motion && ST && $("#closeSeal")) {
    G.from("#closeSeal", { scale: 0.6, opacity: 0, filter: "blur(10px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".closing", start: "top 75%", once: true } });
  }

  /* ---------- questions ---------- */
  $$(".qa button").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    $$(".qa button").forEach((x) => x.setAttribute("aria-expanded", "false"));
    b.setAttribute("aria-expanded", open ? "false" : "true");
    setTimeout(() => ST && ST.refresh(), 520);
  }));

  /* ---------- checkout notice ---------- */
  const veil = $("#veil"), dlg = $("#dialog");
  let lastFocus = null;
  function openDialog(plan) {
    lastFocus = document.activeElement;
    $("#dlgTitle").textContent = (window.MAMMON_T || String)("Billing opens after the closed beta");
    veil.classList.add("open"); dlg.classList.add("open"); dlg.setAttribute("aria-hidden", "false"); lenis && lenis.stop();
    setTimeout(() => $("#dlgClose").focus(), 60);
  }
  function closeDialog() { if (!dlg || !dlg.classList.contains("open")) return; veil.classList.remove("open"); dlg.classList.remove("open"); dlg.setAttribute("aria-hidden", "true"); lenis && lenis.start(); lastFocus && lastFocus.focus(); }
  if (dlg) {
  $("#dlgClose").onclick = closeDialog; veil.onclick = closeDialog;
  $$("[data-checkout]").forEach((b) => b.addEventListener("click", () => {
    b.classList.add("is-loading"); b.setAttribute("aria-busy", "true");
    setTimeout(() => { b.classList.remove("is-loading"); b.removeAttribute("aria-busy"); openDialog(b.dataset.checkout); }, 650);
  }));
  dlg.addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); $("#dlgClose").focus(); } });

  }

  /* ---------- send feedback from the site (cloud function "site-feedback"; no account) ---------- */
  (function siteFeedback() {
    const form = $("#sfForm");
    if (!form) return;
    const URL_FN = "https://rlvnhzdqwaabtlwfhsjo.supabase.co/functions/v1/site-feedback";
    const T = (x) => (window.MAMMON_T || String)(x);
    const msg = $("#sfMsg"), send = $("#sfSend"), copy = $("#sfCopy"), thumbs = $("#sfThumbs"), pick = $(".sf-pick");
    let photos = [], online = true;
    const say = (text, tone) => { msg.textContent = T(text); msg.className = "sf-msg" + (tone ? " " + tone : ""); };

    // Some hosts (a page shown inside another app) block sending forms to other addresses: find out first.
    fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ping" }) })
      .then((r) => { if (!r.ok) throw new Error(); })
      .catch(() => {
        online = false;
        send.hidden = true; copy.hidden = false; pick.hidden = true;
        $(".sf-hint").textContent = "";
        say("This copy of the site cannot send messages. Write it here, copy it, and send it from the app: Help & Feedback.", "err");
      });

    function shrink(file) {
      return new Promise((resolve, reject) => {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error("Use a JPG, PNG or WEBP image."));
        const url = URL.createObjectURL(file), img = new Image();
        img.onload = () => {
          const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", 0.82));     // re-encoded: smaller, no hidden location data
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("This image could not be opened.")); };
        img.src = url;
      });
    }
    function draw() {
      thumbs.innerHTML = photos.map((p, i) => `<figure><img src="${p}" alt=""><button type="button" data-rm="${i}" aria-label="${T("Remove photo")} ${i + 1}">&times;</button></figure>`).join("");
      $$("[data-rm]", thumbs).forEach((b) => (b.onclick = () => { photos.splice(+b.dataset.rm, 1); draw(); }));
      pick.hidden = !online || photos.length >= 3;
    }
    $("#sfPhotos").addEventListener("change", async (e) => {
      for (const f of [...e.target.files]) {
        if (photos.length >= 3) { say("At most 3 photos per message.", "err"); break; }
        try { photos.push(await shrink(f)); } catch (err) { say(err.message, "err"); }
      }
      e.target.value = ""; draw();
    });

    const fields = () => Object.fromEntries(new FormData(form));
    function check(f) {
      if ((f.title || "").trim().length < 3) { say("Write a short title (3 characters or more).", "err"); form.title.focus(); return false; }
      if ((f.description || "").trim().length < 10) { say("Describe what happened (10 characters or more).", "err"); form.description.focus(); return false; }
      if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { say("Type a valid e-mail, or leave it empty.", "err"); form.email.focus(); return false; }
      return true;
    }
    copy.addEventListener("click", async () => {
      const f = fields();
      if (!check(f)) return;
      const text = `${f.title}\n\n${f.description}${f.email ? `\n\n${f.email}` : ""}`;
      try { await navigator.clipboard.writeText(text); say("Copied. Paste it in the app: Help & Feedback.", "ok"); }
      catch (e) { form.description.select(); say("Select the text and copy it, then paste it in the app: Help & Feedback.", "err"); }
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!online) return;
      const f = fields();
      if (!check(f)) return;
      send.disabled = true; say("Sending…");
      try {
        const r = await fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          kind: f.kind, title: f.title, description: f.description, email: f.email || undefined, website: f.website,
          language: window.MAMMON_LOCALE || "en-US", photos: photos.length ? photos : undefined }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || "The message could not be sent. Try again in a moment.");
        form.reset(); photos = []; draw();
        say(d.ticket ? `${T("Message sent. Ticket")} #${d.ticket}. ${T("Thank you: the team reads every one.")}` : "Message sent.", "ok");
      } catch (err) { say(err.message, "err"); }
      finally { send.disabled = false; }
    });
  })();

  /* ---------- closed beta: 50 seats, opened in stages (5, 10, 20, 30, 40, 50) ---------- */
  const dots = $(".seat-dots");
  if (dots) dots.innerHTML = Array.from({ length: 50 }, (_, i) => `<i class="${i < 5 ? "st1" : i < 10 ? "st2" : ""}"></i>`).join("");

  addEventListener("load", () => ST && ST.refresh());
})();
