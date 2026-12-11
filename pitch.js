'use strict';
/* Tampilan 2D pertandingan: lapangan, 22 pemain mengikuti formasi, bola bergerak */
const Pitch = (() => {
  const LINES = [0.06, 0.22, 0.42, 0.62];

  const layout = (form, away) =>
    FORM[form].flatMap((n, i) =>
      Array.from({ length: n }, (_, j) => {
        const x = away ? 1 - LINES[i] : LINES[i];
        return { bx: x, by: (j + 1) / (n + 1), x, y: (j + 1) / (n + 1), gk: i === 0 };
      }));

  function start(cv, colors, forms) {
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const sides = [layout(forms[0], false), layout(forms[1], true)];
    const ball = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let flash = 0, t = 0, run = true;

    function field() {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 ? '#1f6b3e' : '#1a5e36';
        ctx.fillRect((i * W) / 10, 0, W / 10 + 1, H);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.beginPath(); ctx.moveTo(W / 2, 8); ctx.lineTo(W / 2, H - 8); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 52, 0, 7); ctx.stroke();
      [8, W - 8].forEach((x, i) => {
        const d = i ? -1 : 1;
        ctx.strokeRect(i ? x - 96 : x, H / 2 - 100, 96, 200);
        ctx.strokeRect(i ? x - 36 : x, H / 2 - 50, 36, 100);
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.fillRect(i ? x : x - 6, H / 2 - 36, 6 * d + (i ? 6 : 0), 72);
      });
    }

    function dot(p, color, n) {
      const x = p.x * W, y = p.y * H;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath(); ctx.ellipse(x + 2, y + 9, 9, 3.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = p.gk ? '#f4d03f' : color;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.stroke();
    }

    function frame() {
      if (!run || !cv.isConnected) return;
      t += 0.05;
      ball.x += (ball.tx - ball.x) * 0.07;
      ball.y += (ball.ty - ball.y) * 0.07;
      ctx.clearRect(0, 0, W, H);
      field();
      sides.forEach((s, k) => s.forEach((p, i) => {
        const pull = p.gk ? 0.03 : 0.3;
        p.x += (p.bx + (ball.x - 0.5) * pull + Math.sin(t + i) * 0.006 - p.x) * 0.08;
        p.y += (p.by + (ball.y - 0.5) * 0.16 + Math.cos(t * 1.1 + i) * 0.008 - p.y) * 0.08;
        dot(p, colors[k]);
      }));
      const bx = ball.x * W, by = ball.y * H;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, 7); ctx.fill(); ctx.stroke();
      if (flash > 0) {
        ctx.fillStyle = `rgba(244,208,63,${flash * 0.18})`;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = Math.min(1, flash * 1.5);
        ctx.fillStyle = '#f4d03f';
        ctx.font = '800 64px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GOL!', W / 2, H / 2 + 22);
        ctx.globalAlpha = 1;
        flash -= 0.012;
      }
      requestAnimationFrame(frame);
    }
    frame();

    return {
      move(poss) {
        ball.tx = poss === 0 ? 0.4 + Math.random() * 0.4 : 0.6 - Math.random() * 0.4;
        ball.ty = 0.15 + Math.random() * 0.7;
      },
      shoot(side, goal) {
        ball.tx = side === 0 ? 0.985 : 0.015;
        ball.ty = 0.5 + (Math.random() - 0.5) * 0.14;
        if (goal) flash = 1;
        setTimeout(() => { ball.tx = 0.5; ball.ty = 0.5; }, goal ? 1300 : 700);
      },
      stop() { run = false; },
    };
  }
  return { start };
})();
