'use client';

import { motion, useReducedMotion } from 'motion/react';

interface Particle {
  left: string;
  top: string;
  size: number;
  drift: number;
  duration: number;
  delay: number;
}

const PARTICLES: Particle[] = [
  { left: '8%', top: '18%', size: 6, drift: 36, duration: 14, delay: 0 },
  { left: '22%', top: '72%', size: 4, drift: 28, duration: 18, delay: 2 },
  { left: '36%', top: '30%', size: 3, drift: 24, duration: 12, delay: 1 },
  { left: '52%', top: '82%', size: 5, drift: 40, duration: 20, delay: 3 },
  { left: '66%', top: '14%', size: 4, drift: 30, duration: 16, delay: 0.5 },
  { left: '78%', top: '58%', size: 7, drift: 34, duration: 19, delay: 4 },
  { left: '90%', top: '28%', size: 3, drift: 26, duration: 13, delay: 1.5 },
  { left: '14%', top: '48%', size: 3, drift: 22, duration: 15, delay: 2.5 },
];

function renderParticle(particle: Particle) {
  const style = { left: particle.left, top: particle.top, width: particle.size, height: particle.size };
  const animate = { y: [0, -particle.drift, 0], x: [0, particle.drift / 2, 0] };
  const transition = {
    duration: particle.duration,
    delay: particle.delay,
    repeat: Infinity,
    ease: 'easeInOut' as const,
  };
  return <motion.span key={particle.left} className="absolute rounded-full bg-primary/40" style={style} animate={animate} transition={transition} />;
}

export function FloatingParticles() {
  const isReduced = useReducedMotion();
  if (isReduced) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {PARTICLES.map(renderParticle)}
    </div>
  );
}
