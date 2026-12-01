(function () {
  const gate = document.querySelector(".gate");
  const openBtn = document.getElementById("open");
  const pressBtn = document.getElementById("press");
  const audio = document.getElementById("song");
  const chip = document.getElementById("musicChip");
  const surprise = document.getElementById("surprise");
  const words = Array.from(document.querySelectorAll("#surprise .word"));
  const logo = document.getElementById("endLogo");

  function openGate() {
    document.body.classList.add("is-open");
    gate.classList.add("is-gone");
    const play = audio.play();
    if (play && play.catch) play.catch(function () {});
    updateChip();
    // let the first chapter animate
    requestAnimationFrame(function () {
      observeChapters();
    });
  }

  function updateChip() {
    chip.textContent = audio.paused ? "Music · off" : "Music · on";
    chip.setAttribute("aria-pressed", audio.paused ? "false" : "true");
  }

  openBtn.addEventListener("click", openGate);

  chip.addEventListener("click", function () {
    if (audio.paused) audio.play().catch(function () {});
    else audio.pause();
    updateChip();
  });
  audio.addEventListener("play", updateChip);
  audio.addEventListener("pause", updateChip);

  function observeChapters() {
    const root = document.getElementById("story");
    const chapters = document.querySelectorAll(".chapter");
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) e.target.classList.add("in");
        });
      },
      { root: root, threshold: 0.45 }
    );
    chapters.forEach(function (c) { io.observe(c); });

    const almost = document.getElementById("almost");
    const almostIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            setTimeout(function () {
              pressBtn.classList.add("is-ready");
            }, 1600);
          }
        });
      },
      { root: root, threshold: 0.7 }
    );
    if (almost) almostIo.observe(almost);
  }

  function heartXY(n, scale) {
    const xs = [], ys = [];
    for (let i = 0; i < n; i++) {
      const t = (Math.PI * 2 * i) / n;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      xs.push(x * scale + (Math.random() - 0.5) * scale * 0.12);
      ys.push(y * scale + (Math.random() - 0.5) * scale * 0.12);
    }
    return { xs: xs, ys: ys };
  }

  let fwRunning = false;

  function startFireworks() {
    const canvas = document.getElementById("fw");
    if (!canvas || fwRunning) return;
    fwRunning = true;
    const ctx = canvas.getContext("2d", { alpha: true });
    const particles = [];
    let cssW = 0, cssH = 0, dpr = 1;
    const started = performance.now();
    let last = started;
    let next = 0;
    let timer = 0;

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, surprise.clientWidth || window.innerWidth);
      const h = Math.max(1, surprise.clientHeight || window.innerHeight);
      const tw = Math.floor(w * dpr);
      const th = Math.floor(h * dpr);
      cssW = w;
      cssH = h;
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    }

    function spawnBurst(cx, cy, scale, n) {
      const pts = heartXY(n, scale);
      const life0 = 1.7;
      for (let i = 0; i < n; i++) {
        const speed = 18 + scale * 1.1;
        const vx = (pts.xs[i] / Math.max(scale, 1)) * speed + (Math.random() - 0.5) * 8;
        const vy = (pts.ys[i] / Math.max(scale, 1)) * speed + (Math.random() - 0.5) * 8;
        const life = life0 + Math.random() * 0.7;
        particles.push({
          x: cx + pts.xs[i],
          y: cy + pts.ys[i],
          vx: vx,
          vy: vy,
          life: life,
          max: life,
          size: 1.6 + Math.random() * 2.2,
          kind: Math.random() < 0.22 ? "heart" : "spark",
          bright: 0.75 + Math.random() * 0.35
        });
      }
    }

    // CSS-pixel plan: modest hearts in the sky/crown band, not on her eyes
    const plan = [
      [0.05, 0.50, 0.09, 5.6, 170],
      [0.90, 0.30, 0.08, 4.8, 120],
      [1.70, 0.70, 0.07, 5.0, 130],
      [2.50, 0.50, 0.07, 6.2, 190],
      [3.40, 0.36, 0.09, 5.2, 130],
      [4.30, 0.64, 0.08, 5.4, 140],
      [5.40, 0.48, 0.08, 5.8, 160],
      [6.60, 0.58, 0.07, 5.0, 130]
    ];

    function drawHeart(x, y, s, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s / 16, s / 16);
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = (Math.PI * 2 * i) / 60;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 220, 160," + a + ")";
      ctx.fill();
      ctx.restore();
    }

    function tick(now) {
      const rawDt = (now - last) / 1000;
      const dt = window.__fwSeeking ? 0.016 : Math.min(0.05, Math.max(0, rawDt));
      last = now;
      const elapsed = (now - started) / 1000;
      const w = cssW;
      const h = cssH;
      while (next < plan.length && elapsed >= plan[next][0]) {
        const p = plan[next++];
        spawnBurst(p[1] * w, p[2] * h, p[3], p[4]);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const faceY = h * 0.20; // hairline / above the eyes
      function onFace(x, y) {
        const dx = (x - w * 0.42) / (w * 0.38);
        const dy = (y - h * 0.34) / (h * 0.22);
        return dx * dx + dy * dy < 1;
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += 16 * dt; // slight rise then fall: start vy often negative at top lobes
        p.vx *= 0.988;
        p.vy *= 0.988;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y > faceY + 28 || onFace(p.x, p.y)) {
          if (p.life <= 0 || p.y > faceY + 36 || onFace(p.x, p.y)) {
            particles.splice(i, 1);
            continue;
          }
        }
        if (p.y > faceY || onFace(p.x, p.y)) continue;
        const born = 1 - p.life / p.max;
        const fade = Math.min(1, born * 8) * Math.pow(p.life / p.max, 0.55) * p.bright;
        if (fade < 0.04) continue;
        if (p.kind === "heart") {
          drawHeart(p.x, p.y, p.size * 2.6, fade);
        } else {
          const r = p.size * 2.4;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, "rgba(255, 240, 210," + fade + ")");
          g.addColorStop(0.45, "rgba(255, 200, 130," + fade * 0.75 + ")");
          g.addColorStop(1, "rgba(255, 170, 80, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      window.__fwDebug = { elapsed: elapsed, n: particles.length, w: w, h: h, dpr: dpr, next: next };
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!window.__fwSeeking && (elapsed < 12 || particles.length)) {
        timer = setTimeout(function () { tick(performance.now()); }, 16);
      } else if (!window.__fwSeeking) {
        fwRunning = false;
      }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    // first heart appears with the photo
    spawnBurst(0.50 * cssW, 0.09 * cssH, 5.8, 180);
    tick(performance.now());
    window.__fwStep = function (ms) {
      last = started + ms - 16;
      tick(started + ms);
    };
    window.__fwSeek = function (targetMs) {
      if (timer) { clearTimeout(timer); timer = 0; }
      particles.length = 0;
      next = 0;
      last = started;
      spawnBurst(0.50 * cssW, 0.09 * cssH, 5.8, 180);
      const target = started + targetMs;
      window.__fwSeeking = true;
      let guard = 0;
      while (last < target && guard < 3000) {
        tick(Math.min(target, last + 16));
        guard++;
      }
      window.__fwSeeking = false;
    };
  }
  window.startFireworks = startFireworks;

  function showSurprise() {
    surprise.classList.add("is-on", "is-photo");
    surprise.setAttribute("aria-hidden", "false");
    // photo fades in, then heart fireworks above her head, then the lines
    setTimeout(startFireworks, 650);
    const times = [1100, 2300, 3800, 5200, 6800];
    words.forEach(function (el, i) {
      setTimeout(function () { el.classList.add("show"); }, times[i] || 800 * (i + 1));
    });
    setTimeout(function () { if (logo) logo.classList.add("show"); }, 8500);
  }

  pressBtn.addEventListener("click", showSurprise);
})();
