const COLORS = ['#1463ff', '#2dcf8f', '#ffbf5e', '#ff7468', '#8f7dff'];

export function fireConfetti(durationMs = 3000) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) {
    return;
  }

  const context = canvas.getContext('2d');
  if (!context) {
    return;
  }

  const pieces = [];
  const pieceCount = Math.max(120, Math.floor(window.innerWidth / 10));

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();

  for (let i = 0; i < pieceCount; i += 1) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      width: 6 + Math.random() * 6,
      height: 8 + Math.random() * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      speedY: 1.8 + Math.random() * 2.8,
      speedX: -1.5 + Math.random() * 3,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 0.05 + Math.random() * 0.07
    });
  }

  const startTime = performance.now();
  let animationFrameId = 0;

  const drawFrame = (now) => {
    const elapsed = now - startTime;

    context.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach((piece) => {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.tilt += piece.tiltSpeed;

      if (piece.y > canvas.height + 20) {
        piece.y = -20;
        piece.x = Math.random() * canvas.width;
      }

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(Math.sin(piece.tilt));
      context.fillStyle = piece.color;
      context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      context.restore();
    });

    if (elapsed < durationMs) {
      animationFrameId = window.requestAnimationFrame(drawFrame);
    } else {
      context.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationFrameId);
    }
  };

  window.addEventListener('resize', resize);
  animationFrameId = window.requestAnimationFrame(drawFrame);
}
