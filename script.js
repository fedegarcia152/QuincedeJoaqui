document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  /* =========================================================
     1. GENERAR LÍNEA DEL TIEMPO DE 0 A 13 AÑOS (14 y 15 están en HTML)
     ========================================================= */
  const timelineContainer = document.getElementById("timeline-items");

  for (let age = 0; age <= 13; age++) {
    const side = age % 2 === 0 ? "left" : "right";
    const label = age === 0 ? "0 Años · Recién nacida" : age === 1 ? "1 Añito" : `${age} Años`;

    const article = document.createElement("article");
    article.className = `timeline-item ${side} reveal-item`;
    article.innerHTML = `
      <div class="timeline-dot">${age}</div>
      <div class="timeline-card">
        <span class="age-pill">${label}</span>
        <div class="photo-frame">
          <img src="${age}.jfif" alt="Joaqui a los ${age} años" loading="lazy" />
        </div>
      </div>
    `;
    timelineContainer.appendChild(article);
  }

  /* =========================================================
     2. PARED DE TRIÁNGULOS CON RELIEVE Y CAMBIO PLATEADO AL SCROLL
     ========================================================= */
 /* =========================================================
     2. PARED DE TRIÁNGULOS CON RELIEVE 3D Y CAMBIO PLATEADO AL SCROLL
     ========================================================= */
  const canvas = document.getElementById("triangle-bg");
  const ctx = canvas.getContext("2d");
  const scrollState = { silverMix: 0 };
  let triangles = [];

  function hash2D(r, c, salt = 0) {
    const n = Math.sin(r * 127.1 + c * 311.7 + salt * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function buildTriangleGrid() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Tamaño de facetas grande para que se note bien el relieve tipo pirámide
    const cellSize = width < 600 ? 105 : 145;
    const cols = Math.ceil(width / cellSize) + 2;
    const rows = Math.ceil(height / cellSize) + 2;
    const points = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const jitterX = (hash2D(r, c, 1) - 0.5) * cellSize * 0.52;
        const jitterY = (hash2D(r, c, 2) - 0.5) * cellSize * 0.52;
        row.push({
          x: (c - 0.5) * cellSize + jitterX,
          y: (r - 0.5) * cellSize + jitterY
        });
      }
      points.push(row);
    }

    triangles = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const p1 = points[r][c];
        const p2 = points[r][c + 1];
        const p3 = points[r + 1][c];
        const p4 = points[r + 1][c + 1];

        // Alterna la diagonal para evitar patrones repetitivos
        if ((r + c) % 2 === 0) {
          triangles.push(createFacet(p1, p2, p3, r, c, 1));
          triangles.push(createFacet(p2, p4, p3, r, c, 2));
        } else {
          triangles.push(createFacet(p1, p2, p4, r, c, 3));
          triangles.push(createFacet(p1, p4, p3, r, c, 4));
        }
      }
    }

    drawTriangles();
  }

  function createFacet(a, b, c, r, cIdx, variant) {
    const cx = (a.x + b.x + c.x) / 3;
    const cy = (a.y + b.y + c.y) / 3;

    // Luz simulada desde arriba-izquierda con variación por faceta
    const nx = (b.y - a.y);
    const ny = -(b.x - a.x);
    const len = Math.hypot(nx, ny) || 1;
    const lightDir = (nx / len) * -0.6 + (ny / len) * -0.8;
    const randomRelief = (hash2D(r, cIdx, variant * 11) - 0.5) * 0.7;

    // Valor entre 0 (sombra marcada) y 1 (luz alta)
    const intensity = Math.max(0, Math.min(1, 0.52 + lightDir * 0.35 + randomRelief));

    return {
      a,
      b,
      c,
      cx,
      cy,
      intensity,
      angle: hash2D(r, cIdx, variant * 23) * Math.PI * 2
    };
  }

  function lerp(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function getFacetRGB(intensity, silverMix) {
    // Escala de relieve Rosa Pastel (sombra rosa vieja/malva suave -> luz rosa pastel luminosa)
    const pinkShadow = { r: 222, g: 162, b: 186 };
    const pinkMid    = { r: 247, g: 205, b: 222 };
    const pinkLight  = { r: 255, g: 242, b: 247 };

    // Escala de relieve Plateado (sombra gris metálico -> luz plateada brillante)
    const silvShadow = { r: 156, g: 164, b: 177 };
    const silvMid    = { r: 214, g: 220, b: 229 };
    const silvLight  = { r: 252, g: 253, b: 255 };

    let pColor;
    let sColor;

    if (intensity < 0.5) {
      const k = intensity * 2;
      pColor = {
        r: lerp(pinkShadow.r, pinkMid.r, k),
        g: lerp(pinkShadow.g, pinkMid.g, k),
        b: lerp(pinkShadow.b, pinkMid.b, k)
      };
      sColor = {
        r: lerp(silvShadow.r, silvMid.r, k),
        g: lerp(silvShadow.g, silvMid.g, k),
        b: lerp(silvShadow.b, silvMid.b, k)
      };
    } else {
      const k = (intensity - 0.5) * 2;
      pColor = {
        r: lerp(pinkMid.r, pinkLight.r, k),
        g: lerp(pinkMid.g, pinkLight.g, k),
        b: lerp(pinkMid.b, pinkLight.b, k)
      };
      sColor = {
        r: lerp(silvMid.r, silvLight.r, k),
        g: lerp(silvMid.g, silvLight.g, k),
        b: lerp(silvMid.b, silvLight.b, k)
      };
    }

    // Mantiene predominio rosa pastel incluso al avanzar el scroll
    const mix = silverMix * 0.68;

    return {
      r: lerp(pColor.r, sColor.r, mix),
      g: lerp(pColor.g, sColor.g, mix),
      b: lerp(pColor.b, sColor.b, mix)
    };
  }

  function drawTriangles() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, width, height);

    const mix = scrollState.silverMix;

    for (let i = 0; i < triangles.length; i++) {
      const t = triangles[i];
      const base = getFacetRGB(t.intensity, mix);

      // Degradado sutil dentro de cada cara para acentuar el volumen
      const lightShift = 18;
      const darkShift = -20;

      const r1 = Math.min(255, Math.max(0, base.r + lightShift));
      const g1 = Math.min(255, Math.max(0, base.g + lightShift));
      const b1 = Math.min(255, Math.max(0, base.b + lightShift));

      const r2 = Math.min(255, Math.max(0, base.r + darkShift));
      const g2 = Math.min(255, Math.max(0, base.g + darkShift));
      const b2 = Math.min(255, Math.max(0, base.b + darkShift));

      const grad = ctx.createLinearGradient(
        t.cx - Math.cos(t.angle) * 55,
        t.cy - Math.sin(t.angle) * 55,
        t.cx + Math.cos(t.angle) * 55,
        t.cy + Math.sin(t.angle) * 55
      );
      grad.addColorStop(0, `rgb(${r1}, ${g1}, ${b1})`);
      grad.addColorStop(1, `rgb(${r2}, ${g2}, ${b2})`);

      ctx.beginPath();
      ctx.moveTo(t.a.x, t.a.y);
      ctx.lineTo(t.b.x, t.b.y);
      ctx.lineTo(t.c.x, t.c.y);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();

      // Filo de arista suave para marcar bien la unión entre facetas
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.28 + mix * 0.25})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  buildTriangleGrid();
  window.addEventListener("resize", buildTriangleGrid);

  gsap.to(scrollState, {
    silverMix: 1,
    ease: "none",
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: drawTriangles
    }
  });

  /* =========================================================
     3. BOLAS DE BOLICHE PEQUEÑAS FLOTANDO CON GSAP
     ========================================================= */
  const discoLayer = document.getElementById("disco-layer");
  const ballCount = window.innerWidth < 600 ? 7 : 11;

  for (let i = 0; i < ballCount; i++) {
    const ball = document.createElement("div");
    ball.className = "disco-ball";

    const size = gsap.utils.random(22, 42);
    ball.style.width = `${size}px`;
    ball.style.height = `${size}px`;
    ball.style.left = `${gsap.utils.random(4, 92)}%`;
    ball.style.top = `${gsap.utils.random(6, 90)}%`;

    discoLayer.appendChild(ball);

    gsap.to(ball, {
      y: gsap.utils.random(-35, 35),
      x: gsap.utils.random(-25, 25),
      rotation: gsap.utils.random(-25, 25),
      duration: gsap.utils.random(3.5, 6.5),
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      delay: gsap.utils.random(0, 2)
    });
  }

  /* =========================================================
     4. ANIMACIONES DE ENTRADA CON GSAP
     ========================================================= */
  gsap.from(".hero-section", {
    opacity: 0,
    y: 28,
    duration: 1,
    ease: "power3.out"
  });

  gsap.utils.toArray(".reveal-item").forEach((item) => {
    gsap.from(item, {
      opacity: 0,
      y: 35,
      scale: 0.96,
      duration: 0.75,
      ease: "power2.out",
      scrollTrigger: {
        trigger: item,
        start: "top 86%",
        toggleActions: "play none none reverse"
      }
    });
  });

  gsap.utils.toArray(".reveal-block").forEach((block) => {
    gsap.from(block, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: block,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    });
  });

  /* =========================================================
     5. MÚSICA DE FONDO AL INTERACTUAR CON LA PÁGINA
     ========================================================= */
  const audio = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-toggle");
  let userPausedManually = false;
  let audioActivated = false;

  function updateMusicUI(isPlaying) {
    if (isPlaying) {
      musicBtn.classList.add("playing");
    } else {
      musicBtn.classList.remove("playing");
    }
  }

  function tryStartMusic() {
    if (audioActivated || userPausedManually) return;
    audio.volume = 0.65;
    audio
      .play()
      .then(() => {
        audioActivated = true;
        updateMusicUI(true);
        removeAutoListeners();
      })
      .catch(() => {
        // Si el navegador aún exige un toque directo, queda listo para el próximo evento
      });
  }

  function removeAutoListeners() {
    ["pointerdown", "touchstart", "click", "keydown", "wheel"].forEach((evt) => {
      window.removeEventListener(evt, tryStartMusic);
    });
  }

  ["pointerdown", "touchstart", "click", "keydown", "wheel"].forEach((evt) => {
    window.addEventListener(evt, tryStartMusic, { passive: true });
  });

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
      userPausedManually = false;
      audio.play().then(() => {
        audioActivated = true;
        updateMusicUI(true);
      });
    } else {
      userPausedManually = true;
      audio.pause();
      updateMusicUI(false);
    }
  });

  /* =========================================================
     6. CUENTA REGRESIVA AL 30/01/2027 21:30 (HORA URUGUAY -03:00)
     ========================================================= */
  const targetDate = new Date("2027-01-30T21:30:00-03:00").getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = targetDate - now;

    if (diff <= 0) {
      document.getElementById("cd-days").textContent = "00";
      document.getElementById("cd-hours").textContent = "00";
      document.getElementById("cd-mins").textContent = "00";
      document.getElementById("cd-secs").textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =========================================================
     7. CONFIRMACIÓN POR WHATSAPP (+598 98 879 251)
     ========================================================= */
  const whatsappBtn = document.getElementById("whatsapp-btn");
  const guestNameInput = document.getElementById("guest-name");

  whatsappBtn.addEventListener("click", () => {
    const name = guestNameInput.value.trim();
    const phone = "59898879251";
    const text = name
      ? `¡Hola! Soy ${name} y confirmo mi asistencia a los 15 de Joaqui el 30/01/2027. `
      : `¡Hola! Confirmo mi asistencia a los 15 de Joaqui el 30/01/2027. `;

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  /* =========================================================
     8. COPIAR CUENTA PREX (22755847)
     ========================================================= */
  const copyPrexBtn = document.getElementById("copy-prex-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  copyPrexBtn.addEventListener("click", async () => {
    const account = "22755847";
    try {
      await navigator.clipboard.writeText(account);
      copyFeedback.textContent = "¡Número de cuenta copiado! ✨";
    } catch {
      copyFeedback.textContent = "Cuenta Prex: 22755847";
    }
    setTimeout(() => {
      copyFeedback.textContent = "";
    }, 3000);
  });
});let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });