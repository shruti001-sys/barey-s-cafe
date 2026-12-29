// Interactive glowing honeycomb background.
(function () {
  const canvas = document.getElementById('honeycomb-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const colors = ['#ffb020', '#ff5e7e', '#2de1c2', '#a855f7', '#38bdf8'];

  let width, height, hexes = [];
  const radius = 38;
  const dx = radius * Math.sqrt(3);
  const dy = radius * 1.5;

  function init() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    hexes = [];
    const cols = Math.ceil(width / dx) + 2;
    const rows = Math.ceil(height / dy) + 2;

    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const x = c * dx + (r % 2 !== 0 ? dx / 2 : 0);
        const y = r * dy;
        hexes.push({
          x, y,
          scale: 1,
          targetScale: 1,
          glow: 0,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }
  }

  function drawHex(x, y, r, glow, color) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const px = x + r * Math.cos(angle);
      const py = y + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    if (glow > 0.02) {
      ctx.save();
      ctx.shadowBlur = 22 * glow;
      ctx.shadowColor = color;
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.min(0.65, glow * 0.7);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = glow * 0.9;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(255, 176, 32, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function trigger(mx, my, power = 1) {
    hexes.forEach(h => {
      const dist = Math.hypot(h.x - mx, h.y - my);
      if (dist < radius * 2.2) {
        const strength = (1 - dist / (radius * 2.2)) * power;
        h.glow = Math.max(h.glow, strength);
        h.targetScale = Math.max(h.targetScale, 1 + 0.16 * strength);
        h.color = colors[Math.floor(Math.random() * colors.length)];
      }
    });
  }

  window.addEventListener('mousemove', e => trigger(e.clientX, e.clientY, 0.85));
  window.addEventListener('click', e => trigger(e.clientX, e.clientY, 1.4));
  window.addEventListener('resize', init);

  function animate() {
    ctx.clearRect(0, 0, width, height);
    hexes.forEach(h => {
      h.glow *= 0.94;
      h.scale += (h.targetScale - h.scale) * 0.2;
      h.targetScale += (1 - h.targetScale) * 0.1;
      drawHex(h.x, h.y, radius * h.scale - 2, h.glow, h.color);
    });
    requestAnimationFrame(animate);
  }

  init();
  animate();
})();
