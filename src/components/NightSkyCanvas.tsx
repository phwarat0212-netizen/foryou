import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface NightSkyHandle {
  burstHearts: (x?: number, y?: number, count?: number) => void;
  launchFireworkSalvo: (count?: number) => void;
}

interface NightSkyCanvasProps {
  celebrating: boolean;
  onFireworkPop?: () => void;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  hue: string;
}

interface BokehOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vr: number;
  kind: 'heart' | 'sparkle' | 'dot';
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

const HEART_COLORS = ['#FFB6C8', '#FF8FB1', '#FFD6E0', '#FFE1A8', '#FFF4EC', '#F7C6FF'];
const FIREWORK_PALETTES = [
  ['#FFB6C8', '#FFE1A8', '#FFF8F2'],
  ['#FF9EBB', '#FFD1DC', '#F5D0FF'],
  ['#FFE1A8', '#FFC6A8', '#FFF7E8'],
  ['#C8C6FF', '#FFB6C8', '#FFF8F2'],
  ['#B8E8FC', '#FFE1A8', '#FFD6E0'],
];

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(0, s * 0.4, -s * 1.1, -s * 0.15, -s * 1.1, -s * 0.7);
  ctx.bezierCurveTo(-s * 1.1, -s * 1.35, -s * 0.2, -s * 1.4, 0, -s * 0.65);
  ctx.bezierCurveTo(s * 0.2, -s * 1.4, s * 1.1, -s * 1.35, s * 1.1, -s * 0.7);
  ctx.bezierCurveTo(s * 1.1, -s * 0.15, 0, s * 0.4, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  const outer = size;
  const inner = size * 0.32;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 4) * i;
    if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const NightSkyCanvas = forwardRef<NightSkyHandle, NightSkyCanvasProps>(
  ({ celebrating, onFireworkPop }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const celebratingRef = useRef(celebrating);
    const onFireworkPopRef = useRef(onFireworkPop);

    const stateRef = useRef<{
      width: number;
      height: number;
      stars: Star[];
      bokeh: BokehOrb[];
      shootingStars: ShootingStar[];
      particles: FloatingParticle[];
      rockets: Rocket[];
      nextShootingStarAt: number;
      nextFireworkAt: number;
    }>({
      width: 0,
      height: 0,
      stars: [],
      bokeh: [],
      shootingStars: [],
      particles: [],
      rockets: [],
      nextShootingStarAt: 0,
      nextFireworkAt: 0,
    });

    useEffect(() => {
      celebratingRef.current = celebrating;
      if (celebrating) {
        stateRef.current.nextFireworkAt = performance.now() + 180;
      }
    }, [celebrating]);

    useEffect(() => {
      onFireworkPopRef.current = onFireworkPop;
    }, [onFireworkPop]);

    const spawnHeartBurst = (originX?: number, originY?: number, count = 14): void => {
      const s = stateRef.current;
      const x = originX ?? s.width * (0.35 + Math.random() * 0.3);
      const y = originY ?? s.height * 0.72;

      for (let i = 0; i < count; i++) {
        const isHeart = Math.random() < 0.72;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
        const speed = 1.6 + Math.random() * 3.8;
        s.particles.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 1.1,
          size: isHeart ? 11 + Math.random() * 14 : 6 + Math.random() * 8,
          alpha: 1,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.85,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          rotation: (Math.random() - 0.5) * 0.8,
          vr: (Math.random() - 0.5) * 1.4,
          kind: isHeart ? 'heart' : 'sparkle',
        });
      }
    };

    const spawnRocket = (targetX?: number): void => {
      const s = stateRef.current;
      if (s.width === 0 || s.height === 0) return;
      const x = targetX ?? s.width * (0.14 + Math.random() * 0.72);
      const targetY = s.height * (0.14 + Math.random() * 0.34);
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      s.rockets.push({
        x,
        y: s.height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.2 + Math.random() * 3.4),
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    useImperativeHandle(ref, () => ({
      burstHearts: (x, y, count) => spawnHeartBurst(x, y, count),
      launchFireworkSalvo: (count = 3) => {
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            spawnRocket();
          }, i * 240);
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = stateRef.current;

      const initBackdrop = (w: number, h: number): void => {
        const starCount = Math.min(130, Math.max(55, Math.floor((w * h) / 11500)));
        const hues = ['#FFF8F2', '#FFE6EC', '#FFE8C2', '#E9E2FF'];
        s.stars = Array.from({ length: starCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h * 0.88,
          radius: 0.6 + Math.random() * 1.65,
          alpha: 0.28 + Math.random() * 0.65,
          twinkleSpeed: 0.8 + Math.random() * 2.1,
          phase: Math.random() * Math.PI * 2,
          hue: hues[Math.floor(Math.random() * hues.length)],
        }));

        const bokehColors = [
          'rgba(255, 182, 200, 0.08)',
          'rgba(255, 225, 168, 0.075)',
          'rgba(218, 186, 255, 0.07)',
        ];
        s.bokeh = Array.from({ length: 14 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 34 + Math.random() * 76,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(0.08 + Math.random() * 0.14),
          alpha: 0.55 + Math.random() * 0.45,
          color: bokehColors[Math.floor(Math.random() * bokehColors.length)],
        }));
      };

      const resize = (): void => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        s.width = w;
        s.height = h;
        initBackdrop(w, h);
      };

      resize();
      window.addEventListener('resize', resize);

      s.nextShootingStarAt = performance.now() + 2600 + Math.random() * 3000;
      s.nextFireworkAt = performance.now() + 400;

      let animId = 0;
      let prevTime = performance.now();

      const explodeRocket = (rocket: Rocket): void => {
        const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
        const count = 44 + Math.floor(Math.random() * 24);
        const heartShaped = Math.random() < 0.28;

        for (let i = 0; i < count; i++) {
          let vx: number;
          let vy: number;
          if (heartShaped) {
            const t = (Math.PI * 2 * i) / count;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            const scale = 0.19 + Math.random() * 0.05;
            vx = hx * scale;
            vy = hy * scale;
          } else {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
            const speed = 1.6 + Math.random() * 3.8;
            vx = Math.cos(angle) * speed;
            vy = Math.sin(angle) * speed;
          }

          s.particles.push({
            x: rocket.x,
            y: rocket.y,
            vx,
            vy,
            size: heartShaped ? 3.2 : 2.2 + Math.random() * 2.2,
            alpha: 1,
            life: 0,
            maxLife: 1.2 + Math.random() * 0.9,
            color: palette[Math.floor(Math.random() * palette.length)],
            rotation: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 2,
            kind: Math.random() < 0.18 ? 'sparkle' : 'dot',
          });
        }
        onFireworkPopRef.current?.();
      };

      const render = (now: number): void => {
        const dt = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;

        const w = s.width;
        const h = s.height;
        ctx.clearRect(0, 0, w, h);

        // Soft drifting bokeh orbs
        for (const orb of s.bokeh) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          if (orb.y + orb.radius < -20) {
            orb.y = h + orb.radius + 10;
            orb.x = Math.random() * w;
          }
          if (orb.x < -orb.radius) orb.x = w + orb.radius;
          if (orb.x > w + orb.radius) orb.x = -orb.radius;

          const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
          grad.addColorStop(0, orb.color);
          grad.addColorStop(1, 'rgba(255, 182, 200, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Twinkling stars
        const timeSec = now / 1000;
        for (const star of s.stars) {
          const twinkle = 0.5 + 0.5 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
          const alpha = star.alpha * (0.45 + twinkle * 0.55);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = star.hue;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius * (0.85 + twinkle * 0.3), 0, Math.PI * 2);
          ctx.fill();

          if (star.radius > 1.45 && twinkle > 0.78) {
            drawFourPointStar(ctx, star.x, star.y, star.radius * 2.8, 0, star.hue, alpha * 0.7);
          }
        }
        ctx.globalAlpha = 1;

        // Shooting stars
        if (now >= s.nextShootingStarAt) {
          const startX = Math.random() * w * 0.75 + w * 0.1;
          const startY = Math.random() * h * 0.28;
          s.shootingStars.push({
            x: startX,
            y: startY,
            vx: -(4.2 + Math.random() * 2.5),
            vy: 2.2 + Math.random() * 1.6,
            length: 70 + Math.random() * 65,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.4,
          });
          s.nextShootingStarAt = now + (celebratingRef.current ? 3500 : 5200) + Math.random() * 5500;
        }

        for (let i = s.shootingStars.length - 1; i >= 0; i--) {
          const st = s.shootingStars[i];
          st.life += dt;
          st.x += st.vx * 60 * dt;
          st.y += st.vy * 60 * dt;
          const progress = st.life / st.maxLife;
          if (progress >= 1) {
            s.shootingStars.splice(i, 1);
            continue;
          }
          const alpha = Math.sin(progress * Math.PI) * 0.78;
          const lenNorm = Math.hypot(st.vx, st.vy);
          const tx = st.x - (st.vx / lenNorm) * st.length;
          const ty = st.y - (st.vy / lenNorm) * st.length;
          const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
          grad.addColorStop(0, `rgba(255, 245, 238, ${alpha})`);
          grad.addColorStop(1, 'rgba(255, 190, 210, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }

        // Fireworks launcher in celebration mode
        if (celebratingRef.current && now >= s.nextFireworkAt) {
          spawnRocket();
          if (Math.random() < 0.35) {
            window.setTimeout(() => spawnRocket(), 180);
          }
          s.nextFireworkAt = now + 780 + Math.random() * 880;
        }

        // Update rockets
        for (let i = s.rockets.length - 1; i >= 0; i--) {
          const r = s.rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx * 60 * dt;
          r.y += r.vy * 60 * dt;
          r.vy += 0.08 * 60 * dt;

          // Draw trail
          for (let j = 0; j < r.trail.length; j++) {
            const pt = r.trail[j];
            const ratio = (j + 1) / r.trail.length;
            ctx.globalAlpha = ratio * 0.72;
            ctx.fillStyle = r.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, ratio * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          if (r.y <= r.targetY || r.vy >= -0.8) {
            explodeRocket(r);
            s.rockets.splice(i, 1);
          }
        }

        // Update particles (hearts, sparkles, firework dots)
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            s.particles.splice(i, 1);
            continue;
          }

          const progress = p.life / p.maxLife;
          p.x += p.vx * 60 * dt;
          p.y += p.vy * 60 * dt;
          p.rotation += p.vr * dt;

          if (p.kind === 'dot') {
            p.vx *= 0.975;
            p.vy *= 0.975;
            p.vy += 0.055 * 60 * dt;
            const fade = (1 - progress) * (0.85 + 0.15 * Math.sin(now * 0.02 + i));
            ctx.globalAlpha = Math.max(0, fade);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - progress * 0.45), 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'heart') {
            p.vx *= 0.985;
            p.vy -= 0.02 * 60 * dt;
            p.x += Math.sin(p.life * 4 + i) * 0.35;
            const fade = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;
            drawHeart(ctx, p.x, p.y, p.size, p.rotation, p.color, fade * 0.92);
          } else {
            p.vx *= 0.975;
            p.vy += 0.02 * 60 * dt;
            const fade = (1 - progress) * (0.7 + 0.3 * Math.sin(now * 0.025 + i));
            drawFourPointStar(ctx, p.x, p.y, p.size * (1 - progress * 0.3), p.rotation, p.color, fade);
          }
        }
        ctx.globalAlpha = 1;

        animId = window.requestAnimationFrame(render);
      };

      animId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(animId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
  }
);

NightSkyCanvas.displayName = 'NightSkyCanvas';

export default NightSkyCanvas;
