(function () {
  const layers = Array.from(document.querySelectorAll(".layer"));
  const dots = Array.from(document.querySelectorAll("nav.dots span"));
  const next = document.getElementById("next");
  const openBtn = document.getElementById("openBtn");
  const seal = document.getElementById("seal");
  const audio = document.getElementById("song");
  const mute = document.getElementById("mute");
  const film = document.getElementById("film");
  const filmPh = document.getElementById("filmPh");
  let step = 0;
  const labels = [
    "",
    "Continue · Sige",
    "Reveal · Kuskusin",
    "Continue · Sige",
    "Open the note · Buksan",
    "Watch",
    ""
  ];

  function show(i) {
    step = i;
    layers.forEach(function (el, n) { el.classList.toggle("is-on", n === i); });
    dots.forEach(function (el, n) { el.classList.toggle("on", n === i); });
    if (i === 0 || i === layers.length - 1 || (i === 2 && !window.__scratched)) next.classList.add("is-hidden");
    else next.classList.remove("is-hidden");
    next.textContent = labels[i] || "Continue · Sige";
    if (i === 5 && film) {
      film.currentTime = 0;
      film.play().catch(function () {});
    } else if (film) {
      film.pause();
    }
    if (i === 2) setupScratch();
  }

  function startMusic() {
    if (!audio) return;
    const p = audio.play();
    if (p && p.catch) p.catch(function () {});
    document.body.classList.add("is-open");
  }

  function openEnvelope() {
    document.body.classList.add("is-opening");
    startMusic();
    setTimeout(function () { show(1); }, 700);
  }

  if (openBtn) openBtn.addEventListener("click", openEnvelope);
  if (seal) seal.addEventListener("click", openEnvelope);

  next.addEventListener("click", function () {
    if (step === 2 && !window.__scratched) return;
    if (step < layers.length - 1) show(step + 1);
  });

  mute.addEventListener("click", function () {
    if (!audio) return;
    if (audio.paused) { audio.play().catch(function () {}); mute.textContent = "Music"; }
    else { audio.pause(); mute.textContent = "Muted"; }
  });

  if (film) {
    film.addEventListener("ended", function () { show(6); });
    film.addEventListener("loadeddata", function () {
      if (filmPh) filmPh.hidden = true;
    });
    film.addEventListener("error", function () {
      if (filmPh) filmPh.hidden = false;
    });
  }

  function setupScratch() {
    const canvas = document.getElementById("scratch");
    if (!canvas || canvas.__ready) return;
    canvas.__ready = true;
    const ctx = canvas.getContext("2d");
    const wrap = canvas.parentElement;
    function size() {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(r.width * dpr);
      canvas.height = Math.floor(r.height * dpr);
      canvas.style.width = r.width + "px";
      canvas.style.height = r.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, "#c08960");
      g.addColorStop(0.5, "#f6e4c0");
      g.addColorStop(1, "#8a5a3b");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = "rgba(74,44,28,.7)";
      ctx.font = "italic 16px Playfair, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Scratch here ✨", r.width / 2, r.height / 2);
    }
    size();
    let drawing = false, cleared = 0, total = 0;
    function scratch(x, y) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    function pos(e) {
      const r = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    function sample() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let empty = 0;
      for (let i = 3; i < data.length; i += 16) if (data[i] < 20) empty++;
      if (empty / (data.length / 16) > 0.45) {
        window.__scratched = true;
        canvas.style.opacity = "0";
        setTimeout(function () { canvas.style.pointerEvents = "none"; }, 400);
        next.classList.remove("is-hidden");
      }
    }
    function start(e) { drawing = true; const p = pos(e); scratch(p.x, p.y); e.preventDefault(); }
    function move(e) { if (!drawing) return; const p = pos(e); scratch(p.x, p.y); e.preventDefault(); }
    function end() { if (drawing) { drawing = false; sample(); } }
    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);
  }

  window.__go = show;
  show(0);
})();
