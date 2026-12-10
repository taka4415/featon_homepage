(function () {
  const dialog = document.getElementById('privacy-modal');
  const openBtn = document.getElementById('open-privacy-btn');
  const closeX = document.getElementById('close-privacy-x');
  const closeBtn = document.getElementById('close-privacy-btn');

  if (openBtn && dialog) {
    openBtn.addEventListener('click', () => {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    });
  }
  if (closeX && dialog) {
    closeX.addEventListener('click', () => dialog.close());
  }
  if (closeBtn && dialog) {
    closeBtn.addEventListener('click', () => dialog.close());
  }
  if (dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  const revealBtn = document.getElementById('reveal-answer-btn');
  const riddleAnswer = document.getElementById('riddle-answer');
  if (revealBtn && riddleAnswer) {
    revealBtn.addEventListener('click', () => {
      revealBtn.classList.add('hidden');
      riddleAnswer.classList.remove('hidden');
      riddleAnswer.focus({ preventScroll: true });
    });
  }

  const canvas = document.getElementById('paint-canvas');
  const paletteBtns = Array.from(document.querySelectorAll('[data-paint-color]'));
  const clearBtn = document.getElementById('clear-paint-btn');
  if (canvas && paletteBtns.length) {
    const paintSurface = canvas.parentElement;
    let ctx = null;
    const strokes = [];
    let activeColor = null;
    let currentStroke = null;

    function drawStroke(stroke, start = 0) {
      const first = stroke.points[start];
      ctx.beginPath();
      if (stroke.points.length === 1) {
        ctx.fillStyle = stroke.color;
        ctx.arc(first.x, first.y, stroke.width / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(first.x, first.y);
      for (let i = start + 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }

    function syncCanvasSize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const stroke of strokes) drawStroke(stroke);
      }
    }

    function updateUI() {
      for (const btn of paletteBtns) {
        const isSelected = btn.getAttribute('data-paint-color') === activeColor;
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.classList.toggle('ring-2', isSelected);
        btn.classList.toggle('ring-ink', isSelected);
        btn.classList.toggle('ring-offset-2', isSelected);
        btn.classList.toggle('scale-110', isSelected);
      }
      paintSurface.classList.toggle('paint-active', Boolean(activeColor));
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', strokes.length === 0 && !activeColor);
      }
    }

    for (const btn of paletteBtns) {
      btn.addEventListener('click', () => {
        if (!ctx) {
          ctx = canvas.getContext('2d');
          if (!ctx) return;
          new ResizeObserver(syncCanvasSize).observe(paintSurface);
          window.addEventListener('resize', syncCanvasSize);
        }
        const color = btn.getAttribute('data-paint-color');
        currentStroke = null;
        activeColor = activeColor === color ? null : color;
        syncCanvasSize();
        updateUI();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        currentStroke = null;
        strokes.length = 0;
        ctx?.clearRect(0, 0, canvas.clientWidth + 1, canvas.clientHeight + 1);
        updateUI();
      });
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    paintSurface.addEventListener('pointerdown', (e) => {
      if (!activeColor || currentStroke || !e.isPrimary || e.button !== 0) return;
      if (e.target.closest('a, button')) return;
      e.preventDefault();
      paintSurface.setPointerCapture(e.pointerId);
      syncCanvasSize();
      currentStroke = { pointerId: e.pointerId, color: activeColor, width: 6, points: [getPos(e)] };
      strokes.push(currentStroke);
      drawStroke(currentStroke);
      updateUI();
    });

    paintSurface.addEventListener('pointermove', (e) => {
      if (currentStroke?.pointerId !== e.pointerId) return;
      currentStroke.points.push(getPos(e));
      drawStroke(currentStroke, currentStroke.points.length - 2);
    });

    const endStroke = (e) => {
      if (currentStroke?.pointerId === e.pointerId) currentStroke = null;
    };
    paintSurface.addEventListener('pointerup', endStroke);
    paintSurface.addEventListener('pointercancel', endStroke);
    paintSurface.addEventListener('lostpointercapture', endStroke);
  }
})();
