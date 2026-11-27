import React, { useEffect, useRef } from 'react';
import { sound } from '../lib/audio';

const COLORS = ['#c6b4ff', '#f2a3c4', '#ffffff', '#ffd7e8', '#a98cf5', '#ffe7a8'];

export default function Fireworks({ active, burst, reduced, aurora }) {
  const canvasRef = useRef(null);
  const api = useRef({ rocket: () => {}, heart: () => {} });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let particles = [];
    let rockets = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const explode = (x, y, power = 1, heart = false) => {
      const count = Math.min(110, Math.floor((heart ? 62 : 52) * power));
      for (let i = 0; i < count; i++) {
        let angle;
        let speed;
        if (heart) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          angle = Math.atan2(hy, hx);
          speed = (5 + Math.random() * 3) * Math.hypot(hx, hy) / 16;
        } else {
          angle = (i / count) * Math.PI * 2 + Math.random() * 0.18;
          speed = 1.5 + Math.random() * 4.6 * power;
        }
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.007 + Math.random() * 0.011,
          color: heart ? (i % 3 ? '#ff8fbe' : '#fff0f6') : COLORS[i % COLORS.length],
          size: 1 + Math.random() * 1.8,
        });
      }
      if (particles.length > 360) particles.splice(0, particles.length - 360);
    };

    const rocket = (x, y) => {
      if (!active || reduced) return;
      const sx = x ?? (w * (0.15 + Math.random() * 0.7));
      const tx = x ?? sx;
      const ty = y ?? (h * (0.12 + Math.random() * 0.42));
      rockets.push({ x: sx, y: h + 10, tx, ty, vx: (tx - sx) / 46, vy: -(h - ty) / 46, trail: [] });
    };

    api.current.rocket = rocket;
    api.current.heart = () => explode(w / 2, h * 0.45, 1.7, true);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      rockets = rockets.filter((r) => {
        r.x += r.vx;
        r.y += r.vy;
        r.trail.push([r.x, r.y]);
        if (r.trail.length > 11) r.trail.shift();
        ctx.strokeStyle = 'rgba(230,200,255,0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        r.trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
        if (r.y <= r.ty) {
          explode(r.tx, r.ty);
          sound.blip('launch');
          return false;
        }
        return true;
      });

      particles = particles.filter((p) => p.life > 0);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.026;
        p.vx *= 0.991;
        p.vy *= 0.991;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    if (!reduced) draw();

    const tap = (e) => {
      if (!active || reduced) return;
      const rect = canvas.getBoundingClientRect();
      rocket(e.clientX - rect.left, e.clientY - rect.top);
      sound.blip('tap');
    };
    canvas.addEventListener('pointerdown', tap);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', tap);
      window.removeEventListener('resize', resize);
      particles = [];
      rockets = [];
    };
  }, [active, reduced]);

  useEffect(() => {
    if (!active || reduced) return;
    const extras = [];
    const launch = () => {
      api.current.rocket();
      if (Math.random() > 0.75) {
        extras.push(setTimeout(() => api.current.rocket(), 280));
      }
    };
    const first = setTimeout(launch, 300);
    const loop = setInterval(launch, 1300);
    return () => {
      clearTimeout(first);
      clearInterval(loop);
      extras.forEach(clearTimeout);
    };
  }, [active, reduced]);

  useEffect(() => {
    if (!burst || reduced) return;
    api.current.heart();
    const t = setTimeout(() => api.current.rocket(), 180);
    const t2 = setTimeout(() => api.current.rocket(), 420);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [burst, reduced]);

  return <canvas className={`fireworks ${aurora ? 'aurora-on' : ''}`} ref={canvasRef} aria-hidden="true" />;
}
