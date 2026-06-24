/**
 * Neo-Brutalist Subtle Background Animation
 * Injects a background canvas and renders drifting, theme-reactive geometric shapes
 * with responsive mouse repulsion physics.
 */
(function () {
  // Respect user preference for reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    return;
  }

  // Create and inject background canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  // Handle high-DPI (Retina) scaling and resizing
  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Mouse coordinate tracking for interactive repulsion
  const mouse = { x: -1000, y: -1000, radius: 160 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // Theme-specific opacity-aware accent colors
  // Light Mode Colors (Subtle pastel accents and neutral black)
  const colorsLight = [
    'rgba(255, 230, 0, 0.12)',   // yellow
    'rgba(255, 102, 196, 0.12)',  // pink
    'rgba(57, 255, 20, 0.12)',    // green
    'rgba(0, 240, 255, 0.12)',    // cyan
    'rgba(255, 94, 0, 0.12)',     // orange
    'rgba(0, 0, 0, 0.06)'          // neutral dark line
  ];

  // Dark Mode Colors (Glowing accents with slightly higher opacity)
  const colorsDark = [
    'rgba(255, 230, 0, 0.20)',   // yellow
    'rgba(255, 102, 196, 0.20)',  // pink
    'rgba(57, 255, 20, 0.20)',    // green
    'rgba(0, 240, 255, 0.20)',    // cyan
    'rgba(255, 94, 0, 0.20)',     // orange
    'rgba(255, 255, 255, 0.08)'    // neutral light line
  ];

  class Shape {
    constructor() {
      this.reset(true);
    }

    reset(initialSetup = false) {
      this.size = Math.random() * 25 + 15; // sizes: 15px to 40px
      
      if (initialSetup) {
        // Distribute randomly across the entire viewport initially
        this.x = Math.random() * width;
        this.y = Math.random() * height;
      } else {
        // Spawn slightly off screen on a random side to simulate entering the viewport
        const side = Math.floor(Math.random() * 4);
        const margin = this.size * 2;
        if (side === 0) { // Top
          this.x = Math.random() * width;
          this.y = -margin;
        } else if (side === 1) { // Right
          this.x = width + margin;
          this.y = Math.random() * height;
        } else if (side === 2) { // Bottom
          this.x = Math.random() * width;
          this.y = height + margin;
        } else { // Left
          this.x = -margin;
          this.y = Math.random() * height;
        }
      }

      // Drift velocities (extremely slow and non-distracting)
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      // Prevent particles from standing completely still
      if (Math.abs(this.vx) < 0.04) this.vx = 0.06 * (Math.random() > 0.5 ? 1 : -1);
      if (Math.abs(this.vy) < 0.04) this.vy = 0.06 * (Math.random() > 0.5 ? 1 : -1);

      // Angle and rotation
      this.angle = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.003;

      // Shape Type: 0: Circle, 1: Square, 2: Plus (+), 3: Star (✦), 4: Triangle
      this.type = Math.floor(Math.random() * 5);
      
      // Select color index
      this.colorIndex = Math.floor(Math.random() * 6);

      // Offset positions from mouse repulsion
      this.offsetX = 0;
      this.offsetY = 0;
    }

    update() {
      // Apply constant drift
      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.rotationSpeed;

      // Repulsion logic when mouse is nearby
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.hypot(dx, dy);

      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius; // 0 to 1
        const targetOffsetX = (dx / dist) * force * 50; // push up to 50px away
        const targetOffsetY = (dy / dist) * force * 50;

        // Smoothly interpolate offset to prevent sudden jumps
        this.offsetX += (targetOffsetX - this.offsetX) * 0.08;
        this.offsetY += (targetOffsetY - this.offsetY) * 0.08;
      } else {
        // Smoothly return to center position
        this.offsetX += (0 - this.offsetX) * 0.05;
        this.offsetY += (0 - this.offsetY) * 0.05;
      }

      // Check boundary conditions: reset if shape drifts too far off screen
      const margin = this.size * 3;
      if (
        this.x < -margin ||
        this.x > width + margin ||
        this.y < -margin ||
        this.y > height + margin
      ) {
        this.reset(false);
      }
    }

    draw(isDark) {
      const color = isDark ? colorsDark[this.colorIndex] : colorsLight[this.colorIndex];
      ctx.strokeStyle = color;
      ctx.lineWidth = isDark ? 2.5 : 2; // slightly bolder lines in dark mode
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.save();
      ctx.translate(this.x + this.offsetX, this.y + this.offsetY);
      ctx.rotate(this.angle);

      ctx.beginPath();
      switch (this.type) {
        case 0: // Circle
          ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
          break;
        case 1: // Square
          ctx.rect(-this.size / 2, -this.size / 2, this.size, this.size);
          break;
        case 2: // Plus (+)
          ctx.moveTo(-this.size / 2, 0);
          ctx.lineTo(this.size / 2, 0);
          ctx.moveTo(0, -this.size / 2);
          ctx.lineTo(0, this.size / 2);
          break;
        case 3: // 4-pointed Neo-Brutalist Star (✦)
          ctx.moveTo(0, -this.size / 2);
          // Top right curve inward
          ctx.quadraticCurveTo(0, 0, this.size / 2, 0);
          // Bottom right curve inward
          ctx.quadraticCurveTo(0, 0, 0, this.size / 2);
          // Bottom left curve inward
          ctx.quadraticCurveTo(0, 0, -this.size / 2, 0);
          // Top left curve inward
          ctx.quadraticCurveTo(0, 0, 0, -this.size / 2);
          ctx.closePath();
          break;
        case 4: // Triangle
          ctx.moveTo(0, -this.size / 2);
          ctx.lineTo(this.size / 2, this.size / 2);
          ctx.lineTo(-this.size / 2, this.size / 2);
          ctx.closePath();
          break;
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // Create an adaptive number of shapes based on display resolution/dimensions
  const baseArea = 1920 * 1080;
  const currentArea = width * height;
  const shapesCount = Math.max(10, Math.min(30, Math.floor((currentArea / baseArea) * 20)));
  
  const shapes = [];
  for (let i = 0; i < shapesCount; i++) {
    shapes.push(new Shape());
  }

  // Optimized animation loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Dynamic dark mode check
    const isDark = document.body.classList.contains('dark-mode');

    for (let i = 0; i < shapes.length; i++) {
      shapes[i].update();
      shapes[i].draw(isDark);
    }

    requestAnimationFrame(animate);
  }

  // Launch animation
  animate();
})();
