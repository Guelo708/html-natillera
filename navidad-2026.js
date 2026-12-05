(function () {
      const sceneCanvas = document.getElementById("winter-scene");
      const snowCanvas = document.getElementById("snow-canvas");
      const contributionCount = Array.from(
        document.querySelectorAll(".table-wrap tbody tr td:nth-child(2)")
      ).filter(cell => Number(cell.textContent.replace(/[^\d]/g, "")) > 0).length;
      const contributionLabel = document.getElementById("contribution-count");

      if (contributionLabel) {
        contributionLabel.textContent = contributionCount +
          (contributionCount === 1 ? " aporte" : " aportes") + " de enero a noviembre";
      }

      /* Dibuja únicamente el banco de nieve blanca pura en primer plano sobre el horizonte de pinos */
      function drawWinterBackdrop() {
        if (!sceneCanvas) return;
        const ctx = sceneCanvas.getContext("2d");
        const w = (sceneCanvas.width = window.innerWidth);
        const h = (sceneCanvas.height = window.innerHeight);
        ctx.clearRect(0, 0, w, h);

        // Banco de nieve blanca pura en el borde inferior (como foto invernal real)
        const driftRear = ctx.createLinearGradient(0, h - 52, 0, h);
        driftRear.addColorStop(0, "rgba(236, 250, 255, 0.88)");
        driftRear.addColorStop(1, "rgba(186, 234, 252, 0.94)");
        ctx.fillStyle = driftRear;
        ctx.beginPath();
        ctx.moveTo(0, h - 26);
        ctx.bezierCurveTo(w * 0.25, h - 48, w * 0.52, h - 14, w * 0.77, h - 36);
        ctx.quadraticCurveTo(w * 0.92, h - 46, w, h - 22);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        const driftFront = ctx.createLinearGradient(0, h - 32, 0, h);
        driftFront.addColorStop(0, "#ffffff");
        driftFront.addColorStop(0.75, "#f2fbff");
        driftFront.addColorStop(1, "#dcf3fd");
        ctx.fillStyle = driftFront;
        ctx.beginPath();
        ctx.moveTo(0, h - 12);
        ctx.bezierCurveTo(w * 0.22, h - 30, w * 0.48, h - 8, w * 0.74, h - 24);
        ctx.quadraticCurveTo(w * 0.9, h - 32, w, h - 14);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      }

      drawWinterBackdrop();

      if (!snowCanvas) {
        window.addEventListener("resize", drawWinterBackdrop);
        return;
      }

      const ctx = snowCanvas.getContext("2d");
      let width = 0;
      let height = 0;
      let flakes = [];

      function createFlake(randomY) {
        const layer = Math.random();
        // Tres planos ópticos reales: lejanos nítidos, medios suaves, cercanos desenfocados (bokeh de foto)
        if (layer < 0.58) {
          return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -10,
            r: 1.0 + Math.random() * 1.4,
            speedY: 0.65 + Math.random() * 0.75,
            swayAmp: 0.35,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.55 + Math.random() * 0.4,
            bokeh: false
          };
        }
        if (layer < 0.88) {
          return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -14,
            r: 2.3 + Math.random() * 1.8,
            speedY: 1.15 + Math.random() * 0.95,
            swayAmp: 0.65,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.7 + Math.random() * 0.28,
            bokeh: false
          };
        }
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -24,
          r: 6 + Math.random() * 7,
          speedY: 1.6 + Math.random() * 1.2,
          swayAmp: 0.9,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.26 + Math.random() * 0.24,
          bokeh: true
        };
      }

      function resizeSnow() {
        drawWinterBackdrop();
        width = snowCanvas.width = window.innerWidth;
        height = snowCanvas.height = window.innerHeight;
        const count = Math.min(130, Math.max(48, Math.floor(width / 11)));
        flakes = Array.from({ length: count }, () => createFlake(true));
      }

      let tick = 0;
      function renderSnow() {
        tick += 0.015;
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
          f.y += f.speedY;
          f.x += Math.sin(tick + f.phase) * f.swayAmp;

          if (f.y > height + f.r + 4) {
            Object.assign(f, createFlake(false));
          }
          if (f.x > width + f.r) f.x = -f.r;
          if (f.x < -f.r) f.x = width + f.r;

          if (f.bokeh) {
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
            g.addColorStop(0, "rgba(255, 255, 255, " + f.alpha + ")");
            g.addColorStop(0.55, "rgba(232, 248, 255, " + (f.alpha * 0.45) + ")");
            g.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 255, 255, " + f.alpha + ")";
            ctx.fill();
          }
        }
        requestAnimationFrame(renderSnow);
      }

      window.addEventListener("resize", resizeSnow);
      resizeSnow();
      requestAnimationFrame(renderSnow);
    })();
