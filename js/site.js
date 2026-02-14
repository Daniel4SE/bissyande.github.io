(function() {
  "use strict";

  // Mark JS presence (used only for progressive enhancement).
  try {
    document.documentElement.classList.add("js");
  } catch (e) {
    // no-op
  }

  function prefersReducedMotion() {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function ensureLayer() {
    if (!document.body) return null;
    var existing = document.getElementById("particles-js");
    if (existing) return existing;

    var layer = document.createElement("div");
    layer.id = "particles-js";
    layer.setAttribute("aria-hidden", "true");
    document.body.insertBefore(layer, document.body.firstChild);
    return layer;
  }

  function startNetworkBackground() {
    if (prefersReducedMotion()) return;

    var layer = ensureLayer();
    if (!layer) return;

    var canvas = layer.querySelector("canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      layer.appendChild(canvas);
    }

    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0;
    var h = 0;
    var particles = [];
    var rafId = 0;
    var mouse = { x: null, y: null };

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function makeParticles() {
      // Denser field to match the reference vibe.
      // Keep a safe clamp since we draw O(n^2) links.
      var count = Math.max(90, Math.min(160, Math.round((w * h) / 9000)));
      var speed = 0.18;
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-speed, speed),
          vy: rand(-speed, speed),
          r: rand(2.0, 3.8)
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = layer.clientWidth || window.innerWidth || 1;
      h = layer.clientHeight || window.innerHeight || 1;

      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
    }

    function update() {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      var maxDist = 240;
      var baseLineAlpha = 0.26;
      var baseNodeAlpha = 0.38;
      var mx = mouse.x;
      var my = mouse.y;

      // Links
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var a = particles[i];
          var b = particles[j];

          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > maxDist) continue;

          var t = 1 - dist / maxDist;
          var alpha = baseLineAlpha * t;
          if (mx != null && my != null) {
            var dax = a.x - mx;
            var day = a.y - my;
            var dbx = b.x - mx;
            var dby = b.y - my;
            var da = Math.sqrt(dax * dax + day * day);
            var db = Math.sqrt(dbx * dbx + dby * dby);
            if (da < 260 || db < 260) alpha += 0.10 * t;
          }

          ctx.strokeStyle = "rgba(17, 17, 17, " + alpha.toFixed(4) + ")";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Nodes
      for (var k = 0; k < particles.length; k++) {
        var p = particles[k];
        ctx.fillStyle = "rgba(17, 17, 17, " + baseNodeAlpha.toFixed(4) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      rafId = window.requestAnimationFrame(loop);
      if (document.visibilityState === "hidden") return;
      update();
      draw();
    }

    function onMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function onMouseLeave() {
      mouse.x = null;
      mouse.y = null;
    }

    // Init
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });

    // Start animation.
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startNetworkBackground);
  } else {
    startNetworkBackground();
  }
})();
