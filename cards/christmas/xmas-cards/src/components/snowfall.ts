const preferenceKey = 'mery-christmas-snow';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
}

export function mountSnowfall(button: HTMLButtonElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) {
    button.disabled = true;
    return;
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let preference: boolean | undefined;
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved !== null) preference = saved === 'on';
  } catch {
    // Snow remains available when storage is disabled.
  }

  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let flakes: Flake[] = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const density = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = width * density;
    canvas.height = height * density;
    context!.setTransform(density, 0, 0, density, 0, 0);
    flakes = Array.from({ length: Math.min(64, Math.max(19, Math.round(width / 22))) }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.65 + depth * 1.55,
        speed: 9 + depth * 26,
        drift: 5 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.19 + depth * 0.21,
      };
    });
  }

  function draw(time: number) {
    const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    context!.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.y += flake.speed * elapsed;
      if (flake.y > height + 5) flake.y = -5;
      const x = flake.x + Math.sin(time / 3300 + flake.phase) * flake.drift;
      context!.beginPath();
      context!.arc(x, flake.y, flake.radius, 0, Math.PI * 2);
      context!.fillStyle = `rgba(255, 253, 244, ${flake.opacity})`;
      context!.fill();
      context!.strokeStyle = 'rgba(126, 109, 71, .15)';
      context!.lineWidth = 0.6;
      context!.stroke();
    }
    frame = requestAnimationFrame(draw);
  }

  function active() {
    return preference ?? !motion.matches;
  }

  function update() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    const enabled = active();
    canvas.hidden = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Turn snowfall off' : 'Turn snowfall on';
    if (enabled && !document.hidden) {
      resize();
      frame = requestAnimationFrame(draw);
    }
  }

  button.addEventListener('click', () => {
    preference = !active();
    try {
      localStorage.setItem(preferenceKey, preference ? 'on' : 'off');
    } catch {
      // The current page still reflects the chosen setting.
    }
    update();
  });
  window.addEventListener('resize', () => {
    if (active() && !document.hidden) resize();
  });
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
  update();
}
