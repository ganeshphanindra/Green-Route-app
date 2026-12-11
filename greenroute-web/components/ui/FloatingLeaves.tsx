'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const FloatingLeaves: React.FC = () => {
  const leaves = [
    { id: 1, left: '10%', size: 28, duration: 14, delay: 0 },
    { id: 2, left: '25%', size: 36, duration: 18, delay: 2 },
    { id: 3, left: '45%', size: 24, duration: 12, delay: 4 },
    { id: 4, left: '60%', size: 32, duration: 16, delay: 1 },
    { id: 5, left: '78%', size: 40, duration: 20, delay: 3 },
    { id: 6, left: '90%', size: 26, duration: 15, delay: 5 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Background radial glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-500/15 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl" />

      {/* Floating Animated Leaf Particles */}
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          initial={{ y: '105vh', opacity: 0, rotate: 0 }}
          animate={{
            y: '-10vh',
            opacity: [0, 0.7, 0.8, 0.4, 0],
            rotate: [0, 90, 180, 270, 360],
            x: [0, 15, -15, 10, 0],
          }}
          transition={{
            duration: leaf.duration,
            repeat: Infinity,
            delay: leaf.delay,
            ease: 'linear',
          }}
          style={{
            left: leaf.left,
            width: leaf.size,
            height: leaf.size,
          }}
          className="absolute text-emerald-400/40 dark:text-emerald-300/30"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M17 8C8 10 59 16.17 3.83 12 1.95 7.83 3.83 5.95 5.95 5.95 12 8 17 8 17 8M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};
