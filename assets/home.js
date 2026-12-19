
/* ===== NAME ANIMATION =====
   Letters drop in unlit. A stickman fixes them, the name lights up, a light line appears under it,
   he sprints to its right end, jumps off, opens a glider and glides out.
   Click the name (or press Esc) to skip. Skipped entirely for prefers-reduced-motion. */
(function () {
  const h1 = document.querySelector(".hero-text h1");
  if (!h1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement; root.classList.add("nm-pre");
  let started = false, stop = false;
  const sleep = ms => new Promise(r => stop ? r() : setTimeout(r, ms));
  const tween = (ms, fn) => new Promise(res => {
    if (stop) { fn(1); return res(); }
    const t0 = performance.now();
    (function f(n) {
      if (stop) { fn(1); return res(); }
      const t = ms > 0 ? Math.min(1, (n - t0) / ms) : 1;
      fn(t); t < 1 ? requestAnimationFrame(f) : res();
    })(t0);
  });
  // Motion curve: accelerate out of rest, then hold a steady pace
  const ease = t => { const a = .22; return (t < a ? t * t / (2 * a) : t - a / 2) / (1 - a / 2); };

  async function run() {
    if (started) return; started = true;
    const text = h1.textContent.trim();
    h1.setAttribute("aria-label", text); h1.textContent = "";
    const letters = [];
    text.split(" ").forEach((word, wi, arr) => {
      const w = document.createElement("span"); w.className = "nm-w"; w.setAttribute("aria-hidden", "true");
      [...word].forEach(ch => { const s = document.createElement("span"); s.className = "nm-l"; s.textContent = ch; s.style.opacity = 0; w.appendChild(s); letters.push(s); });
      h1.appendChild(w); if (wi < arr.length - 1) h1.appendChild(document.createTextNode(" "));
    });
    letters.forEach((l, i) => l.style.setProperty("--i", i));
    const probe = document.createElement("span"); probe.className = "nm-probe"; h1.appendChild(probe);
    root.classList.remove("nm-pre");

    const fs = parseFloat(getComputedStyle(h1).fontSize), hr = h1.getBoundingClientRect(), n = letters.length;
    const slot = letters.map(l => { const r = l.getBoundingClientRect(); return r.left - hr.left + r.width / 2; });
    const base = probe.getBoundingClientRect().top - hr.top;
    const line = document.querySelector(".nm-base");   // static base line (in the HTML)
    const L0 = letters[0].getBoundingClientRect().left - hr.left, R0 = letters[n - 1].getBoundingClientRect().right - hr.left;
    if (line) { line.style.left = L0 + "px"; line.style.width = (R0 - L0) + "px"; }
    const ground = line ? line.getBoundingClientRect().top - hr.top : base + fs * .28; // feet stand on the line
    const LIFT = ground - base;
    const tops = letters.map(l => l.getBoundingClientRect().top);
    const wrapped = Math.max(...tops) - Math.min(...tops) > fs * .5; // name wrapped (small phones)
    const A = 0, B = text.indexOf(" "), swap = !wrapped && B > 0;
    const st = letters.map(() => ({ dx: 0, dy: 0, r: 0 }));
    const apply = i => { const s = st[i]; letters[i].style.transform = `translate(${s.dx}px,${s.dy}px) rotate(${s.r}deg)`; };
    if (swap) { st[A].dx = slot[B] - slot[A]; st[B].dx = slot[A] - slot[B]; }
    const light = () => h1.classList.add("lit");

    // 1. Letters drop in random order, unlit (V and P land in each other's slot)
    const order = [...Array(n).keys()].sort(() => Math.random() - .5);
    const drops = order.map((i, k) => {
      const s = st[i], from = -(hr.top + fs * 2);
      const a = letters[i].animate([
        { opacity: 0, transform: `translate(${s.dx}px,${from}px) rotate(${s.r - 40}deg)` },
        { offset: .6, opacity: 1, transform: `translate(${s.dx}px,10px) rotate(${s.r + 6}deg)` },
        { offset: .8, transform: `translate(${s.dx}px,-7px) rotate(${s.r}deg)` },
        { opacity: 1, transform: `translate(${s.dx}px,0) rotate(${s.r}deg)` }
      ], { duration: 950, delay: 150 + k * 70, fill: "both", easing: "cubic-bezier(.2,.8,.25,1)" });
      return a.finished.then(() => { letters[i].style.opacity = 1; apply(i); a.cancel(); }).catch(() => {});
    });
    const skip = () => { stop = true; h1.getAnimations({ subtree: true }).forEach(a => a.finish()); };
    h1.addEventListener("click", skip); addEventListener("keydown", e => e.key === "Escape" && skip());
    await Promise.all(drops);
    if (!swap) light();

    if (swap) {
      // 2. The stickman (SVG; limbs rotated each frame by pose())
      const mh = Math.max(46, fs * .85), mw = mh * 40 / 64;
      const man = document.createElement("div"); man.className = "nm-man";
      man.innerHTML = `<svg viewBox="0 0 40 64" width="${mw}" height="${mh}" aria-hidden="true"><g class="b">
        <g class="ch"><path d="M-8 -14Q20 -58 48 -14Q38 -20 28 -14Q20 -20 12 -14Q2 -20 -8 -14Z"/><line class="str" x1="-6" y1="-13" x2="11" y2="4"/><line class="str" x1="46" y1="-13" x2="29" y2="4"/></g>
        <g class="gl" style="display:none"><polygon points="-16,-4 20,-36 56,-4 20,-12"/><line class="str" x1="6" y1="-9" x2="11" y2="4"/><line class="str" x1="34" y1="-9" x2="29" y2="4"/></g>
        <g class="ll"><line x1="20" y1="38" x2="20" y2="61"/></g><g class="lr"><line x1="20" y1="38" x2="20" y2="61"/></g>
        <line x1="20" y1="16" x2="20" y2="40" style="stroke-width:7"/>
        <g class="al"><line x1="20" y1="20" x2="20" y2="38"/></g><g class="ar"><line x1="20" y1="20" x2="20" y2="38"/></g>
        <circle cx="20" cy="8" r="7.5"/></g></svg>`;
      const q = s => man.querySelector(s);
      const P = { b: q(".b"), ll: q(".ll"), lr: q(".lr"), al: q(".al"), ar: q(".ar") }, ch = q(".ch"), gl = q(".gl");
      let mx = slot[A], dir = 1, bob = 0, oy = hr.top + base + mh * 2, rot = 0, carry = -1; // oy = height above ground
      // Arms swing opposite their same-side leg (natural gait); up raises them overhead
      const pose = ({ leg = 0, up = 0, sw = 0, sq = 0 }) => {
        P.ll.setAttribute("transform", `rotate(${leg + 28 * sq} 20 38)`);
        P.lr.setAttribute("transform", `rotate(${-leg - 28 * sq} 20 38)`);
        P.al.setAttribute("transform", `rotate(${up * 150 - sw * (1 - up)} 20 20)`);
        P.ar.setAttribute("transform", `rotate(${-up * 150 + sw * (1 - up)} 20 20)`);
        P.b.setAttribute("transform", `translate(0 ${3 * sq})`);
        man.style.transform = `translate(${mx - mw / 2}px,${ground - mh * 61 / 64 - bob - oy}px) scaleX(${dir}) rotate(${rot}deg)`;
      };
      pose({ up: 1 }); h1.appendChild(man);
      const follow = ph => { if (carry < 0) return; const s = st[carry]; s.dx = mx - slot[carry]; s.dy = LIFT - .9 * mh - bob; s.r = Math.sin(ph) * 4; apply(carry); };

      // Effects: dust puffs at takeoff and speed streaks behind a runner
      const fx = (cls, css) => { const e = document.createElement("span"); e.className = "nm-fx " + cls; Object.assign(e.style, css); h1.appendChild(e); return e; };
      const puff = (x, y, count, spread) => {
        for (let i = 0; i < count; i++) {
          const d = fx("nm-dust", { left: x - 4 + "px", top: y - 6 + "px" });
          const dx = (Math.random() * 2 - 1) * spread, dy = -(4 + Math.random() * 10);
          d.animate([{ transform: "translate(0,0) scale(.4)", opacity: .8 }, { transform: `translate(${dx}px,${dy}px) scale(1.7)`, opacity: 0 }],
            { duration: 380 + Math.random() * 220, easing: "ease-out", fill: "forwards" }).onfinish = () => d.remove();
        }
      };
      const trail = () => {
        const len = 12 + Math.random() * 22, x = mx - dir * mw * .45, y = ground - mh * (.2 + Math.random() * .55);
        const e = fx("nm-speed", { width: len + "px", left: (dir > 0 ? x - len : x) + "px", top: y + "px" });
        e.animate([{ opacity: .9, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${-dir * (16 + Math.random() * 14)}px)` }],
          { duration: 260 + Math.random() * 140, easing: "ease-out", fill: "forwards" }).onfinish = () => e.remove();
      };

      // Gait: stride timing follows time (not distance), so the legs keep a steady rhythm
      const gait = async (to, { v, hz, up = 0, leg = 34, arm = 30, lean = 0, trails = false }) => {
        const from = mx, d = to - from; if (Math.abs(d) < 2) return; dir = Math.sign(d);
        const ms = Math.abs(d) / v * 1000;
        await tween(ms, t => {
          mx = from + d * ease(t);
          const T = t * ms / 1000, ph = 2 * Math.PI * hz * T, s = Math.sin(ph);
          const fade = Math.min(1, (1 - t) / .12);   // ease the stride out so the hand-off is smooth
          bob = Math.abs(s) * (trails ? 3.5 : 2) * fade; rot = lean * fade;   // two small bounces per full stride
          pose({ leg: leg * s * fade, sw: arm * s * fade, up }); follow(ph);
          if (trails && Math.random() < .45) trail();
        });
        bob = 0; rot = 0;
      };
      const walk = (to, up = 0) => gait(to, { v: fs * 1.6, hz: 1.5, up });
      const grab = async i => {                                    // crouch, then lift the letter overhead
        const s = st[i], r0 = s.r; carry = i; letters[i].style.zIndex = 5;
        await tween(150, t => pose({ sq: t }));
        await tween(250, t => { pose({ sq: 1 - t, up: t }); s.dy = (LIFT - .9 * mh) * t; s.r = r0 * (1 - t); apply(i); });
      };
      const setDown = async (i, x) => {
        const s = st[i];
        await tween(180, t => { pose({ sq: t * .8, up: 1 - t }); s.dy = (LIFT - .9 * mh) * (1 - t * t); s.r = 0; apply(i); });
        carry = -1; s.dx = x - slot[i]; s.dy = s.r = 0; apply(i); letters[i].style.zIndex = "";
        await tween(80, t => pose({ sq: .8 * (1 - t) }));
      };
      const fetchTo = async (i, x) => { await walk(slot[i] + st[i].dx, 0); await grab(i); await walk(x, 1); await setDown(i, x); };

      // 3. Parachute down onto the P (which is sitting in V's spot)
      await sleep(300);
      const oy0 = oy;
      await tween(1500, t => {
        const e = 1 - (1 - t) * (1 - t);
        oy = oy0 * (1 - e); mx = slot[A] + Math.sin(t * 5) * 10 * (1 - t); rot = Math.sin(t * 5 + 1) * 6 * (1 - t);
        pose({ up: 1, leg: 10 * Math.sin(t * 6) });
      });
      mx = slot[A]; rot = 0; oy = 0;
      await tween(300, t => { ch.setAttribute("transform", `translate(0 ${-14 * t}) scale(1 ${1 - t})`); pose({ up: 1 - t }); });
      ch.style.display = "none";

      // 4. Swap V and P using the middle of the name as a parking spot
      const mid = (slot[A] + slot[B]) / 2;
      await fetchTo(B, mid);
      await fetchTo(A, slot[A]);
      await fetchTo(B, slot[B]);

      // 5. The name lights up; the base line is the runway
      light();
      await sleep(180);
      const R = letters[n - 1].getBoundingClientRect().right - hr.left;

      // 6. Run to the edge, then one continuous flight: push off, fall, glider opens, glide away
      await gait(R, { v: fs * 4.6, hz: 2.1, leg: 44, arm: 42, lean: 9, trails: true });
      puff(mx, ground, 7, 16);
      const grav = fs * 9, far = innerWidth - hr.left + mw * 4;
      let vx = fs * 4.6 * 1.12, vy = fs * 2.6, gO = 0, fT = 0, last = performance.now();
      await new Promise(res => {
        const step = now => {
          if (stop) { mx = far; return res(); }
          const dt = Math.min(.034, (now - last) / 1000); last = now; fT += dt;
          // Every value eases from the previous frame, so nothing jumps: the glider opens about half a second in
          gO += ((fT > .5 ? 1 : 0) - gO) * Math.min(1, dt * 3);
          const c = 1 + 3.2 * gO;                         // air drag rises as the glider opens
          vy += (-grav - c * vy) * dt;                    // gravity pulls him down
          vx += (-1.2 * (vx - fs * 4 * gO)) * dt;         // forward speed settles into a glide
          mx += vx * dt; oy += vy * dt;
          if (fT < .6 && Math.random() < .4) trail();
          const armIn = Math.min(1, fT / .3);
          rot = 6 * gO + Math.sin(fT * 4) * 2 * gO;
          pose({
            up: armIn * (gO + (1 - gO) * (.5 + .3 * Math.sin(fT * 16))),   // arms flail, then hold the glider
            leg: (1 - gO) * 22 * Math.sin(fT * 16) + gO * (12 + 3 * Math.sin(fT * 6))
          });
          gl.style.display = gO > .01 ? "" : "none";
          gl.setAttribute("transform", `translate(20 -4) scale(${gO}) translate(-20 4)`);
          if (mx > far) return res();
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      man.remove();
    }
    letters.forEach(l => { l.style.transform = ""; l.style.opacity = ""; l.style.zIndex = ""; });
  }
  document.fonts.ready.then(run); setTimeout(run, 1800);
})();
