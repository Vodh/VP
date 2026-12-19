/* Shared layout code for every page. Edit content in data.js, not here. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ext = (url, text, cls = "sl", label = "") => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener"${label ? ` aria-label="${esc(label)}"` : ""}>${esc(text)}</a>`;
  const P = DATA.person, links = DATA.socialLinks;

  $$("[data-bind]").forEach(el => { const v = P[el.dataset.bind]; if (v) el.textContent = v; });
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
  $$("[data-social]").forEach(el => {
    const m = el.dataset.social;
    if (m === "primary") el.innerHTML = links.filter(l => l.primary).map(l => ext(l.url, l.label, "sl", `${l.label} profile of ${P.name}`)).join("");
    if (m === "big") el.innerHTML = links.filter(l => l.primary).map((l, i) => ext(l.url, l.label, "btn" + (i ? "" : " primary"))).join("") + (P.email ? `<a class="btn" href="mailto:${esc(P.email)}">Email me</a>` : "");
    if (m === "subtle") el.innerHTML = links.filter(l => !l.primary).map(l => ext(l.url, l.label)).join("");
  });

  const star = s => s ? '<span class="badge star" title="Starred">★ Starred</span>' : "";
  const tagBadge = t => t ? `<span class="badge">${esc(t)}</span>` : "";
  // Starred first, original order kept otherwise
  const byStar = arr => arr.map((x, i) => ({ x, i })).sort((a, b) => (b.x.starred ? 1 : 0) - (a.x.starred ? 1 : 0) || a.i - b.i).map(o => o.x);

  const card = p => `<article class="project reveal">${p.visual === "life" ? '<div class="life" id="life" role="img" aria-label="Animated grid showing a cellular automaton"></div>' : p.image ? `<img src="${esc(p.image)}" alt="Preview of ${esc(p.title)}" loading="lazy">` : ""}<div class="pbody"><div>${star(p.starred)}${tagBadge(p.tag)}${p.status ? `<span class="badge">${esc(p.status)}</span>` : ""}</div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${(p.tech || []).length ? `<ul class="tags" aria-label="Technologies">${p.tech.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<div class="row plinks">${p.github ? ext(p.github, "GitHub repository", "sl", p.title + " GitHub repository") : ""}${p.demo ? ext(p.demo, "Live demo", "sl", p.title + " live demo") : ""}</div></div></article>`;

  const certCard = c => `<article class="panel reveal">${star(c.starred)}${c.image ? `<img class="cert-img" src="${esc(c.image)}" alt="${esc(c.name)} certificate" loading="lazy">` : ""}<h3>${esc(c.name)}</h3>${c.note ? `<p>${esc(c.note)}</p>` : ""}<p>${esc(c.issuer)}${c.date ? ", " + esc(c.date) : ""}</p>${c.url ? ext(c.url, "View credential", "sl", c.name + " credential") : ""}</article>`;

  function initLife() {
  // Game of Life preview: a tiny wrapping grid that steps slowly, only while visible
  const box = $("#life");
  if (box) {
    const R = 10, C = 18; let g, gen = 0, timer;
    box.innerHTML = "<i></i>".repeat(R * C);
    const cells = $$("i", box);
    const seed = () => {
      g = Array.from({ length: R }, () => Array(C).fill(0));
      [[1,2],[2,3],[3,1],[3,2],[3,3],[6,11],[6,12],[6,13],[2,13],[2,14],[3,13],[3,14]].forEach(([r, c]) => g[r][c] = 1);
      gen = 0;
    };
    const draw = () => g.forEach((row, r) => row.forEach((v, c) => cells[r * C + c].classList.toggle("on", !!v)));
    const step = () => {
      g = g.map((row, r) => row.map((v, c) => {
        let n = 0;
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) n += g[(r + i + R) % R][(c + j + C) % C];
        return n === 3 || (v && n === 2) ? 1 : 0;
      }));
      if (++gen > 90) seed();
      draw();
    };
    seed(); draw();
    if (!reduce && "IntersectionObserver" in window)
      new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(step, 700); }).observe(box);
  }
  }

  function markReveal() {
    if (reduce || !("IntersectionObserver" in window)) return $$(".reveal").forEach(e => e.classList.add("in"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    $$(".reveal:not(.in)").forEach(e => io.observe(e));
  }

  // Home: starred projects only (max 3)
  const home = $("#home-out");
  if (home) {
    const list = byStar(DATA.projects).filter(p => p.starred).slice(0, 3);
    home.innerHTML = list.length ? list.map(card).join("") : '<p>No starred projects yet. Set starred: true in data.js.</p>';
    if ($("#life")) initLife();
  }

  // Projects page: tag filter buttons + all projects, starred first
  const out = $("#projects-out"), fbox = $("#tag-filter");
  if (out) {
    const draw = f => {
      const list = byStar(DATA.projects).filter(p => !f || p.tag === f || p.status === f);
      out.innerHTML = list.length ? list.map(card).join("") : '<p>No projects with this tag yet.</p>';
      if ($("#life")) initLife();
      markReveal();
    };
    if (fbox) {
      fbox.innerHTML = ["All", "AI-assisted", "Hand-coded", "Completed"].map((o, i) => `<button class="btn" type="button" aria-pressed="${i === 0}" data-f="${o === "All" ? "" : o}">${o}</button>`).join("");
      fbox.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        $$("button", fbox).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        draw(b.dataset.f);
      });
    }
    draw("");
  }

  // About page: skills, learning, hobbies
  const skills = $("#skills-out");
  if (skills) {
    skills.innerHTML = DATA.skills.map(g => `<div class="panel reveal"><h3>${esc(g.group)}</h3><ul>${g.items.map(s => `<li><span>${esc(s.name)}</span>${s.level ? `<em>${esc(s.level)}</em>` : ""}</li>`).join("")}</ul></div>`).join("") +
      (DATA.learningItems.length ? `<div class="panel reveal"><h3>Currently learning</h3><ul>${DATA.learningItems.map(s => `<li><span><span class="dot" aria-hidden="true"></span>${esc(s.name)}</span><em>${esc(s.note)}</em></li>`).join("")}</ul></div>` : "");
  }
  const hob = $("#hobbies-out");
  if (hob) hob.innerHTML = DATA.hobbies.map(h => `<div class="panel reveal"><h3>${esc(h.name)}</h3>${h.url ? `<p>${ext(h.url, h.note || "View", "sl", h.name + " page")}</p>` : h.note ? `<p>${esc(h.note)}</p>` : ""}</div>`).join("");

  // Certificates page: starred first, images from the data folder
  const certs = $("#certs-out");
  if (certs) {
    const list = byStar(DATA.certifications);
    certs.innerHTML = list.length ? list.map(certCard).join("") : '<p>No certificates yet. Add an image to the data folder and an entry in data.js.</p>';
  }

  // Home summary: starred certificates, skills, hobbies
  const hc = $("#home-certs");
  if (hc) hc.innerHTML = byStar(DATA.certifications).filter(c => c.starred).slice(0, 3).map(certCard).join("") || '<p>No starred certificates yet.</p>';
  const hsk = $("#home-skills");
  if (hsk) hsk.innerHTML = '<ul class="tags">' + DATA.skills.flatMap(g => g.items).map(s => `<li>${esc(s.name)}</li>`).join("") + '</ul>';
  const hh = $("#home-hobbies");
  if (hh) hh.textContent = DATA.hobbies.map(h => h.name).join(", ");

  markReveal();
})();
